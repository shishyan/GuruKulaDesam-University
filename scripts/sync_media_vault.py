#!/usr/bin/env python3
"""
Guru Kula Desam — Unified YouTube + Google Drive Media Vault Sync (v1.0)
Builds data/media_vault.json (lightweight JSON in GitHub; zero media binaries in git)
from:
  1. Live playlists & full episode lists across:
       - @guru-kula-desam (Tamil flagship — Series, Songs, Temple Histories, Podcasts)
       - @karmicgenie (Karmic Genie Show, Singularity Chronicles, 108 Counseling, Thirumurai/Thiruvarutpa, Meditation/ASMR)
       - @influenzian (Operating Manuals, Vedic Money, AI Workflows, Chess)
  2. Google Drive (`gdrive:`) master video & audio files via `rclone lsjson`, attaching
     real `drive_id` + `drive_preview_url` to matching videos/songs AND indexing direct
     Google Drive Audio Master collections.
"""
import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import time
from pathlib import Path

ROOT = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
OUT_JSON = ROOT / "data" / "media_vault.json"
SHOW_COVERS_SRC = Path("/home/shishyan/GuruKulaDesam_Local/youtube_show_covers")
SHOW_COVERS_DST = ROOT / "assets" / "img" / "shows"
YT_DLP = shutil.which("yt-dlp") or "/home/shishyan/.local/bin/yt-dlp"
RCLONE = shutil.which("rclone") or "/usr/bin/rclone"

CHANNELS = [
    {
        "key": "gkd",
        "handle": "@guru-kula-desam",
        "channel_id": "UCPqB1A_WzpLJec6q69BOO3Q",
        "name_en": "Guru Kula Desam",
        "name_ta": "குரு குல தேசம்",
        "tagline_en": "Tamil Devotional Songs, Temple Histories, Thirukkural & Vedic Series",
        "tagline_ta": "தமிழ் பக்திப் பாடல்கள், கோயில் தல வரலாறு, திருக்குறள் & புராணத் தொடர்கள்",
        "lang": "ta",
    },
    {
        "key": "karmicgenie",
        "handle": "@karmicgenie",
        "channel_id": "UCmixCKV4uTv3wIp634IRLXg",
        "name_en": "The Karmic Genie Show",
        "name_ta": "கார்மிக் ஜீனி (வேத & வாழ்வியல் தொடர்கள்)",
        "tagline_en": "108 Counseling Series, Purpose Cinema, Singularity Chronicles, Thirumurai & Meditation",
        "tagline_ta": "108 வேத ஆலோசனைத் தொடர், திருமுறை, திருவருட்பா, தியான இசை & வாழ்வியல் சிந்தனை",
        "lang": "bilingual",
    },
    {
        "key": "influenzian",
        "handle": "@influenzian",
        "channel_id": "UCcJFqC7z0f-ARNcJadKiKpQ",
        "name_en": "Influenzian",
        "name_ta": "இன்ஃப்ளூயன்சியன் (வாழ்வியல் & திறன் வழிகாட்டி)",
        "tagline_en": "Vedic Money, AI Workflows, India Operating Manuals & Chess Mastery",
        "tagline_ta": "வேதப் பொருளியல், AI திறன் வழிகாட்டி, இந்திய வாழ்வியல் கையேடுகள் & சதுரங்கம்",
        "lang": "en",
    },
]

# Optional curated show poster overrides (copied into assets/img/shows/)
CUSTOM_POSTER_MAP = {
    "PLK4_vfGaEvU4": "gkd_thala_varalaru_show_1x1.png",
    "PLWVRLsxMKt-s": "gkd_suddha_bhakti_show_1x1.png",
    "PLZY58clZ5vw0": "gkd_thiruppavai_show_1x1.png",
    "PLT6vIoS9kR0g": "gkd_thiruppavai_show_1x1.png",
    "PLTadq3TncTFE": "kg_karmic_genie_show_1x1.jpg",
    "PLL9vX_C3dLxc": "kg_singularity_chronicles_1x1.jpg",
    "PLQFyuNtnF-z4": "inf_operating_manuals_1x1.jpg",
}

# Bilingual Tamil/English classification rules for playlists
AUDIO_KEYWORDS = [
    "song", "songs", "பாடல்", "பாசுரம்", "திருப்பாவை", "திருவெம்பாவை", "திருப்பள்ளியெழுச்சி",
    "திருப்புகழ்", "தேவாரம்", "திருவாசகம்", "கவசம்", "ஸ்தோத்திர", "திருமுறை", "திருவருட்பா",
    "jukebox", "podcast", "audio", "asmr", "meditation", "sleep", "soundscape",
    "discography", "remix", "பாரதியார்", "ஐயப்பன்", "தேசப் பற்று", "தென்னாடுடைய",
    "vinayagar", "shiva", "murugar", "vishnu", "krishnar", "amman",
]
SERIES_KEYWORDS = [
    "தல வரலாறு", "பாகவதம்", "நாயன்மார்", "பெரியபுராணம்", "கதைகள்", "அறிவோம்",
    "இந்நாள்", "நன்னாள்", "நன்றி மறவோம்", "மார்கழி", "festival", "thithi",
    "counseling", "karmic genie show", "singularity", "operating manual",
    "vedic money", "career capital", "tax filing", "upi safety", "consumer rights",
    "digital identity", "chess", "திருக்குறள் — அதிகார", "podcast",
]
SHORTS_KEYWORDS = ["shorts", "60-second"]


def normalize_key(s: str) -> str:
    s = (s or "").lower()
    s = re.sub(r"\.(mp4|mp3|m4a|wav|flac|mkv|webm|opus)$", "", s)
    s = re.sub(r"[^a-z0-9\u0B80-\u0BFF]+", " ", s).strip()
    return s


def classify_playlist(channel_key: str, pid: str, title: str):
    tl = title.lower()
    is_shorts = any(k in tl for k in SHORTS_KEYWORDS)
    is_audio_eligible = any(k in tl for k in AUDIO_KEYWORDS)
    is_series = any(k in tl for k in SERIES_KEYWORDS)

    if is_shorts:
        category = "shorts"
        cat_en, cat_ta = "Shorts (60-Sec)", "குறுங்காட்சிகள்"
    elif "தல வரலாறு" in title or "temple" in tl:
        category = "thala_varalaru"
        cat_en, cat_ta = "Temple Histories (Series)", "கோயில் தல வரலாறு (தொடர்)"
    elif any(k in title for k in ["பாகவதம்", "நாயன்மார்", "கதைகள்", "அறிவோம்", "இந்நாள்", "நன்றி மறவோம்", "மார்கழி"]) or "festival" in tl:
        category = "tamil_series"
        cat_en, cat_ta = "Tamil Purana & Dharma Series", "தமிழ் புராண & அறநெறித் தொடர்கள்"
    elif any(k in title for k in ["திருக்குறள்"]) or "thirukkural" in tl:
        category = "thirukkural"
        cat_en, cat_ta = "Thirukkural Series & Audio", "திருக்குறள் தொடர் & ஒலிப்பதிவு"
    elif any(k in tl for k in ["asmr", "meditation", "sleep", "soundscape"]):
        category = "meditation_audio"
        cat_en, cat_ta = "Meditation & Sacred Soundscapes", "தியானம் & அமைதி இசை"
    elif is_audio_eligible and not (channel_key == "influenzian"):
        category = "devotional_songs"
        cat_en, cat_ta = "Tamil Devotional Songs & Chants", "தமிழ் பக்திப் பாடல்கள் & பதிகங்கள்"
    elif channel_key == "karmicgenie":
        category = "karmic_series"
        cat_en, cat_ta = "Karmic Genie Cinema & Counseling", "கார்மிக் ஜீனி தொடர்கள் & ஆலோசனை"
    elif channel_key == "influenzian":
        category = "operating_manuals"
        cat_en, cat_ta = "Practical Life, AI & Wealth Guides", "வாழ்வியல், AI & பொருளியல் வழிகாட்டி"
    else:
        category = "tamil_series" if is_series else "devotional_songs"
        cat_en, cat_ta = "Series & Collections", "தொடர்கள் & தொகுப்புகள்"

    # Determine which main portals show this playlist
    in_videos = True
    in_audio = bool(
        is_audio_eligible
        or category in ("devotional_songs", "meditation_audio", "thirukkural")
        or "podcast" in tl
        or "தல வரலாறு" in title
        or "பாகவதம்" in title
        or "நாயன்மார்" in title
        or "சுத்த பக்தி" in title
    )
    return {
        "category": category,
        "cat_en": cat_en,
        "cat_ta": cat_ta,
        "in_videos": in_videos,
        "in_audio": in_audio,
    }


def fetch_channel_playlists(handle: str):
    url = f"https://www.youtube.com/{handle}/playlists"
    out = subprocess.check_output(
        [YT_DLP, "--flat-playlist", "--dump-single-json", "--no-warnings", url],
        text=True,
        timeout=90,
    )
    data = json.loads(out)
    return data.get("entries") or []


def fetch_channel_releases(handle: str):
    url = f"https://www.youtube.com/{handle}/releases"
    try:
        out = subprocess.check_output(
            [YT_DLP, "--flat-playlist", "--dump-single-json", "--no-warnings", url],
            text=True,
            timeout=90,
            stderr=subprocess.DEVNULL,
        )
        data = json.loads(out)
        return data.get("entries") or []
    except Exception:
        return []


def fetch_playlist_items(pid: str):
    url = f"https://www.youtube.com/playlist?list={pid}"
    try:
        out = subprocess.check_output(
            [YT_DLP, "--flat-playlist", "--dump-single-json", "--no-warnings", url],
            text=True,
            timeout=90,
        )
        data = json.loads(out)
        entries = data.get("entries") or []
        clean = []
        for idx, e in enumerate(entries, start=1):
            vid = e.get("id")
            title = (e.get("title") or "").strip()
            if not vid or title in ("[Private video]", "[Deleted video]"):
                continue
            dur = e.get("duration")
            clean.append({
                "ep": idx,
                "yt_id": vid,
                "title": title,
                "duration_s": int(dur) if isinstance(dur, (int, float)) else None,
                "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
            })
        return clean
    except Exception as ex:
        print(f"  [WARN] playlist {pid} failed: {ex}")
        return []


def scan_google_drive():
    """Scan Google Drive video & audio master folders via rclone lsjson (no downloads)."""
    roots = [
        ("gdrive:GuruKulaDesam/Audio", "audio", "குரு குல தேசம் · ஆடியோ மாஸ்டர்"),
        ("gdrive:Music", "audio", "பக்தி & தியான இசை (Google Drive)"),
        ("gdrive:GuruKulaDesam/Jukeboxes", "video", "காலை நேர பக்தித் தொகுப்புகள் (Drive)"),
        ("gdrive:GuruKulaDesam/Episodes", "video", "தமிழ் தொடர் அத்தியாயங்கள் (Drive)"),
        ("gdrive:GuruKulaDesam/MahaPeriyava_Series", "video", "மகாபெரியவா தொடர் (Drive)"),
        ("gdrive:GuruKulaDesam/Margazhi_2026_30Days", "video", "மார்கழி 30 நாள் சிறப்பு (Drive)"),
        ("gdrive:Assets", "mixed", "தேவாரம் & பக்திப் பாடல் மாஸ்டர் (Drive)"),
        ("gdrive:KarmicGenie", "video", "Karmic Genie Masters (Drive)"),
        ("gdrive:Influenzian", "video", "Influenzian Masters (Drive)"),
    ]
    video_exts = (".mp4", ".mkv", ".webm", ".mov")
    audio_exts = (".mp3", ".m4a", ".wav", ".flac", ".ogg", ".opus")

    drive_videos = []
    drive_audios = []

    def scan_one(spec):
        remote_path, kind, label = spec
        try:
            out = subprocess.check_output(
                [RCLONE, "lsjson", "--recursive", "--files-only", "--fast-list", remote_path],
                text=True,
                timeout=45,
                stderr=subprocess.DEVNULL,
            )
            items = json.loads(out)
        except Exception as ex:
            print(f"  [Drive skip] {remote_path}: {ex}")
            return [], []

        vids, auds = [], []
        for it in items:
            name = it.get("Name") or ""
            nl = name.lower()
            fid = it.get("ID")
            size = it.get("Size") or 0
            path = it.get("Path") or name
            if not fid or size < 10000:
                continue
            # Skip internal production caches, raw stems, clips, and temp renders
            pl_low = path.lower()
            if any(skip in pl_low for skip in (
                "/tmp/", "/temp/", "tts_cache", "tts-cache", "cache/", "_cache",
                "clip_", "stem", "chunk_", "bg_loop", "raw_", "silent_", "scene_",
                "shot_", "beat_", "beats/", "scratch", "backup", "archive/",
                "test_", "tests/", "lipsync_", "overlay_", "draft",
            )):
                continue
            rec = {
                "drive_id": fid,
                "name": name,
                "title": re.sub(r"\.(mp4|mp3|m4a|wav|flac|mkv|webm|opus|mov)$", "", name, flags=re.I).replace("_", " ").strip(),
                "path": f"{remote_path}/{path}",
                "folder": label,
                "size_mb": round(size / (1024 * 1024), 1),
                "preview_url": f"https://drive.google.com/file/d/{fid}/preview",
                "norm": normalize_key(name),
            }
            if nl.endswith(video_exts) and size >= 2_000_000:
                vids.append(rec)
            elif nl.endswith(audio_exts) and size >= 200_000:
                # Skip tiny sound-effect files or raw dialogue beats
                if not re.match(r"^(b\d+|beat_|sfx_|ch\d+_)", nl):
                    auds.append(rec)
        return vids, auds

    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
        for vids, auds in ex.map(scan_one, roots):
            drive_videos.extend(vids)
            drive_audios.extend(auds)

    print(f"Scanned Google Drive: {len(drive_videos)} master videos, {len(drive_audios)} master audio files")
    return drive_videos, drive_audios


def copy_show_covers():
    SHOW_COVERS_DST.mkdir(parents=True, exist_ok=True)
    for fname in set(CUSTOM_POSTER_MAP.values()):
        src = SHOW_COVERS_SRC / fname
        if src.exists():
            shutil.copy2(src, SHOW_COVERS_DST / fname)


def match_drive_file(title: str, drive_index: list):
    """Token-overlap matcher linking YouTube episode/song to its Google Drive master file."""
    tn = normalize_key(title)
    if not tn:
        return None
    t_tokens = {w for w in tn.split() if len(w) >= 3}
    if not t_tokens:
        return None
    best = None
    best_score = 0.0
    for d in drive_index:
        dn = d["norm"]
        if not dn:
            continue
        d_tokens = {w for w in dn.split() if len(w) >= 3}
        if not d_tokens:
            continue
        inter = t_tokens & d_tokens
        if len(inter) < 2:
            continue
        score = len(inter) / max(1, min(len(t_tokens), len(d_tokens)))
        if score >= 0.68 and score > best_score:
            best_score = score
            best = d
    return best


def main():
    t0 = time.time()
    copy_show_covers()

    # 1. Scan Google Drive masters in background while fetching YouTube playlists
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        drive_fut = pool.submit(scan_google_drive)
        ch_futs = {ch["key"]: pool.submit(fetch_channel_playlists, ch["handle"]) for ch in CHANNELS}

        raw_playlists = []
        for ch in CHANNELS:
            entries = ch_futs[ch["key"]].result()
            print(f"Channel {ch['handle']}: {len(entries)} playlists discovered")
            for idx, e in enumerate(entries):
                pid = e.get("id")
                title = (e.get("title") or "").strip()
                if not pid or not title:
                    continue
                raw_playlists.append((ch["key"], idx, pid, title))

        drive_videos, drive_audios = drive_fut.result()

    # 2. Fetch full episode/track lists for every playlist in parallel
    print(f"Fetching full episode lists for {len(raw_playlists)} playlists...")
    all_playlists = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        fut_map = {pool.submit(fetch_playlist_items, pid): (ck, idx, pid, title) for ck, idx, pid, title in raw_playlists}
        results = {}
        for fut in concurrent.futures.as_completed(fut_map):
            ck, idx, pid, title = fut_map[fut]
            results[(ck, idx)] = (ck, pid, title, fut.result())

    seen_yt_ids = set()
    drive_matched_count = 0

    for ck, idx, pid, title in raw_playlists:
        _, pid, title, items = results[(ck, idx)]
        if not items:
            continue
        meta = classify_playlist(ck, pid, title)
        # Attach Drive IDs where matched
        for item in items:
            seen_yt_ids.add(item["yt_id"])
            m_vid = match_drive_file(item["title"], drive_videos)
            if m_vid:
                item["drive_id"] = m_vid["drive_id"]
                item["drive_preview"] = m_vid["preview_url"]
                drive_matched_count += 1
            m_aud = match_drive_file(item["title"], drive_audios)
            if m_aud:
                item["drive_audio_id"] = m_aud["drive_id"]
                item["drive_audio_preview"] = m_aud["preview_url"]

        poster = f"assets/img/shows/{CUSTOM_POSTER_MAP[pid]}" if pid in CUSTOM_POSTER_MAP else items[0]["thumb"]
        total_dur = sum(i["duration_s"] or 0 for i in items)

        all_playlists.append({
            "id": pid,
            "channel": ck,
            "title": title,
            "category": meta["category"],
            "cat_en": meta["cat_en"],
            "cat_ta": meta["cat_ta"],
            "in_videos": meta["in_videos"],
            "in_audio": meta["in_audio"],
            "poster": poster,
            "count": len(items),
            "total_minutes": round(total_dur / 60) if total_dur else None,
            "yt_playlist_url": f"https://www.youtube.com/playlist?list={pid}",
            "items": items,
        })

    # 3. Also add direct Google Drive Video & Audio Master Collections
    drive_video_groups = {}
    for v in drive_videos:
        parts = v["path"].split("/")
        grp = parts[1] if len(parts) >= 3 else v["folder"]
        drive_video_groups.setdefault(grp, []).append({
            "title": v["title"],
            "drive_id": v["drive_id"],
            "drive_preview": v["preview_url"],
            "size_mb": v["size_mb"],
            "folder": v["folder"],
        })

    drive_video_albums = []
    for grp, vids in sorted(drive_video_groups.items(), key=lambda kv: -len(kv[1])):
        vids_sorted = sorted(vids, key=lambda x: x["title"].lower())
        drive_video_albums.append({
            "id": f"gdrive-video-{re.sub(r'[^a-z0-9]+', '-', grp.lower()).strip('-')}",
            "title": grp.replace("_", " "),
            "folder": vids_sorted[0]["folder"],
            "count": len(vids_sorted),
            "videos": vids_sorted[:150],
        })

    # 3. Clean Pure-Audio Collections strictly from Google Drive (zero YouTube video embeds on /audio/)
    pure_audio_buckets = {
        "devotional_songs": {
            "id": "gdrive-tamil-devotional-songs",
            "title_en": "Tamil Devotional Songs & Sacred Hymns",
            "title_ta": "தமிழ் பக்திப் பாடல்கள் & திருமுறைகள்",
            "cat_en": "Google Drive Pure Audio",
            "cat_ta": "Google Drive நேரடி ஆடியோ",
            "tracks": [],
        },
        "thirukkural_songs": {
            "id": "gdrive-thirukkural-songs",
            "title_en": "Thirukkural Musical Chapters (125 Adhikarams)",
            "title_ta": "திருக்குறள் இசைப் பாடல்கள் (125 அதிகாரங்கள்)",
            "cat_en": "Google Drive Pure Audio",
            "cat_ta": "Google Drive நேரடி ஆடியோ",
            "tracks": [],
        },
        "bharathiyar_songs": {
            "id": "gdrive-bharathiyar-songs",
            "title_en": "Mahakavi Bharathiyar Songs",
            "title_ta": "மகாகவி பாரதியார் பாடல்கள்",
            "cat_en": "Google Drive Pure Audio",
            "cat_ta": "Google Drive நேரடி ஆடியோ",
            "tracks": [],
        },
        "sacred_music": {
            "id": "gdrive-sacred-music",
            "title_en": "Sacred Instrumental & Meditation Music",
            "title_ta": "பக்தி & தியான இசைத் தொகுப்பு",
            "cat_en": "Google Drive Pure Audio",
            "cat_ta": "Google Drive நேரடி ஆடியோ",
            "tracks": [],
        },
        "tamil_podcasts": {
            "id": "gdrive-tamil-podcasts",
            "title_en": "Tamil Spiritual Podcasts (Vaikunda Ekadasi & Stories)",
            "title_ta": "தமிழ் ஆன்மீக ஆடியோ தொடர்கள் (வைகுண்ட ஏகாதசி)",
            "cat_en": "Google Drive Pure Audio",
            "cat_ta": "Google Drive நேரடி ஆடியோ",
            "tracks": [],
        },
        "global_podcasts": {
            "id": "gdrive-global-podcasts",
            "title_en": "Karmic Genie & Influenzian Audio Podcasts",
            "title_ta": "கார்மிக் ஜீனி & இன்ஃப்ளூயன்சியன் ஆடியோ தொடர்கள்",
            "cat_en": "Google Drive Pure Audio",
            "cat_ta": "Google Drive நேரடி ஆடியோ",
            "tracks": [],
        },
    }

    skip_audio_tokens = (
        "voice_only", "clause_", "act1_", "act2_", "act3_", "production_audio",
        "tamil-daily-life", "audition", "recording (", "english voice", "consent_voice",
        "background", "intro.wav", "outro.wav", "interlude", "lotus_voice",
    )

    for a in drive_audios:
        pl = a["path"].lower()
        nl = a["name"].lower()
        if any(sk in pl or sk in nl for sk in skip_audio_tokens):
            continue
        # Clean display title
        clean_title = a["title"]
        parent = a["path"].split("/")[1] if len(a["path"].split("/")) >= 3 else a["folder"]
        rec = {
            "title": clean_title,
            "album": parent.replace("_", " "),
            "drive_id": a["drive_id"],
            "drive_preview": a["preview_url"],
            "drive_download": f"https://drive.google.com/uc?export=download&id={a['drive_id']}",
            "ext": nl.rsplit(".", 1)[-1].upper() if "." in nl else "AUDIO",
            "size_mb": a["size_mb"],
        }
        if "thirukkural" in pl:
            pure_audio_buckets["thirukkural_songs"]["tracks"].append(rec)
        elif "bharathiyar" in pl:
            pure_audio_buckets["bharathiyar_songs"]["tracks"].append(rec)
        elif "devotional" in pl or "deovtional" in pl:
            pure_audio_buckets["devotional_songs"]["tracks"].append(rec)
        elif a["path"].startswith("gdrive:Music/"):
            pure_audio_buckets["sacred_music"]["tracks"].append(rec)
        elif "vaikunda" in pl or "podcast" in pl:
            pure_audio_buckets["tamil_podcasts"]["tracks"].append(rec)
        elif a["path"].startswith("gdrive:KarmicGenie/") or a["path"].startswith("gdrive:Influenzian/"):
            pure_audio_buckets["global_podcasts"]["tracks"].append(rec)

    drive_audio_albums = []
    for key in ["devotional_songs", "thirukkural_songs", "bharathiyar_songs", "sacred_music", "tamil_podcasts", "global_podcasts"]:
        b = pure_audio_buckets[key]
        # Prefer .mp3 / .m4a over huge duplicate .wav when same title exists, keep all unique titles
        seen_t = {}
        for tr in sorted(b["tracks"], key=lambda x: (0 if x["ext"] in ("MP3", "M4A", "OGG") else 1, x["title"].lower())):
            nk = normalize_key(tr["title"])
            if nk and nk not in seen_t:
                seen_t[nk] = tr
        dedup = sorted(seen_t.values(), key=lambda x: x["title"].lower())
        if dedup:
            drive_audio_albums.append({
                "id": b["id"],
                "title_en": b["title_en"],
                "title_ta": b["title_ta"],
                "title": b["title_ta"],
                "cat_en": b["cat_en"],
                "cat_ta": b["cat_ta"],
                "count": len(dedup),
                "tracks": dedup,
            })

    # 2B. Fetch official YouTube Music Releases (/releases — OLAK5uy_ square album-cover releases)
    raw_releases = fetch_channel_releases("@guru-kula-desam")
    print(f"Fetching {len(raw_releases)} YouTube Music Releases (@guru-kula-desam/releases)...")
    yt_music_releases = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
        rel_futs = {pool.submit(fetch_playlist_items, r.get("id")): (idx, r) for idx, r in enumerate(raw_releases) if r.get("id")}
        rel_res = {}
        for fut in concurrent.futures.as_completed(rel_futs):
            idx, r = rel_futs[fut]
            rel_res[idx] = (r, fut.result())

    total_release_tracks = 0
    for idx in sorted(rel_res.keys()):
        r, items = rel_res[idx]
        if not items:
            continue
        title = (r.get("title") or "").strip()
        pid = r.get("id")
        is_kural = ("திருக்குறள்" in title) or ("thirukkural" in title.lower())
        thumbs = r.get("thumbnails") or []
        cover = thumbs[-1].get("url") if thumbs else items[0]["thumb"]
        total_dur = sum(i["duration_s"] or 0 for i in items)
        total_release_tracks += len(items)
        yt_music_releases.append({
            "id": pid,
            "title": title,
            "group": "thirukkural" if is_kural else "devotional",
            "cover": cover,
            "count": len(items),
            "total_minutes": round(total_dur / 60) if total_dur else None,
            "ytm_url": f"https://music.youtube.com/playlist?list={pid}",
            "tracks": items,
        })

    payload = {
        "version": "1.1",
        "generated_at": time.strftime("%Y-%m-%d %H:%M IST"),
        "stats": {
            "channels": len(CHANNELS),
            "playlists": len(all_playlists),
            "unique_videos": len(seen_yt_ids),
            "audio_playlists": sum(1 for p in all_playlists if p["in_audio"]),
            "yt_music_releases": len(yt_music_releases),
            "yt_music_tracks": total_release_tracks,
            "drive_master_videos": len(drive_videos),
            "drive_master_audios": sum(a["count"] for a in drive_audio_albums),
            "drive_linked_episodes": drive_matched_count,
        },
        "channels": CHANNELS,
        "playlists": all_playlists,
        "yt_music_releases": yt_music_releases,
        "drive_video_albums": drive_video_albums[:30],
        "drive_audio_albums": drive_audio_albums,
    }

    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    sz_kb = round(OUT_JSON.stat().st_size / 1024, 1)
    print(
        f"SUCCESS in {time.time() - t0:.1f}s -> {OUT_JSON} ({sz_kb} KB) | "
        f"{payload['stats']}"
    )


if __name__ == "__main__":
    main()
