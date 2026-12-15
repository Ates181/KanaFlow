"""
Split_For_GitHub.py
Pure-Python MP3 frame-boundary splitter for KanaFlow playlists (no ffmpeg required).
Splits large 1-hour MP3s in lofi_cache/ into <20 MB track/part files inside:
  - lofi_cache/tokyo_lofi/
  - lofi_cache/japanese_bamboo/
  - lofi_cache/tokyo_funky_lofi/
so every single file stays well below GitHub's 25 MB upload limit.
"""

import os
import re
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(BASE_DIR, "lofi_cache")

TOKYO_LOFI_TRACKS = [
    (0, "01. Tokyo Dawn"),
    (2 * 60 + 35, "02. Silent Veins"),
    (4 * 60 + 47, "03. Tokyo Drift"),
    (7 * 60 + 49, "04. Fading Lanterns"),
    (11 * 60 + 23, "05. Tokyo Bloom"),
    (13 * 60 + 38, "06. Hollow Steps"),
    (17 * 60 + 2, "07. Tokyo Mirage"),
    (19 * 60 + 43, "08. Vanished Glow"),
    (22 * 60 + 12, "09. Tokyo Shadows"),
    (24 * 60 + 56, "10. Broken Path"),
    (28 * 60 + 19, "11. Tokyo Spectrum"),
    (31 * 60 + 0, "12. Crimson Haze"),
    (33 * 60 + 18, "13. Tokyo Memory"),
    (35 * 60 + 37, "14. Shattered Lines"),
    (38 * 60 + 45, "15. Tokyo Solitude"),
    (42 * 60 + 3, "16. Blurred Horizon"),
    (45 * 60 + 23, "17. Tokyo Lights"),
    (48 * 60 + 8, "18. Withered Echo"),
    (51 * 60 + 8, "19. Tokyo Waves"),
    (53 * 60 + 44, "20. Static Bloom"),
    (57 * 60 + 7, "21. Tokyo Reverie"),
    (59 * 60 + 45, "22. Faint Signal"),
    (62 * 60 + 0, "23. Tokyo Silence"),
]

TOKYO_FUNKY_TRACKS = [
    (0, "01. Nebula Mirage"),
    (2 * 60 + 36, "02. 銀河の旋律"),
    (5 * 60 + 5, "03. 별들의 속삭임"),
    (8 * 60 + 2, "04. Orbiting Through Time"),
    (10 * 60 + 11, "05. 星屑の彼方"),
    (13 * 60 + 3, "06. 우주를 떠나는 순간"),
    (16 * 60 + 20, "07. Celestial Drift"),
    (18 * 60 + 37, "08. 星影の奇跡"),
    (20 * 60 + 19, "09. 별빛을 가르는 길"),
    (24 * 60 + 17, "10. Eclipsing Stars"),
    (27 * 60 + 34, "11. 夢見る銀河"),
    (30 * 60 + 10, "12. 빛의 끝에서"),
    (32 * 60 + 11, "13. Waltz of the Comet"),
    (34 * 60 + 18, "14. 星屑に浮かぶ夢"),
    (36 * 60 + 18, "15. 빛나는 하늘"),
    (39 * 60 + 19, "16. Echoes from the Void"),
    (40 * 60 + 54, "17. 星座の誓い"),
    (42 * 60 + 10, "18. 미지의 별"),
    (45 * 60 + 41, "19. Lunar Serenade"),
    (47 * 60 + 18, "20. 星の旋回"),
    (48 * 60 + 54, "21. 우주의 문을 열다"),
    (52 * 60 + 10, "22. The Silent Nebula"),
    (55 * 60 + 12, "23. no stars"),
]

# Bitrate tables (kbps) for MPEG-1 Layer III and MPEG-2/2.5 Layer III
BITRATE_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
BITRATE_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
SRATE_TABLE = {
    3: [44100, 48000, 32000],  # MPEG 1
    2: [22050, 24000, 16000],  # MPEG 2
    0: [11025, 12000, 8000],   # MPEG 2.5
}


def _safe_filename(name):
    return re.sub(r'[\\/:*?"<>|]', "", name).strip()


def _iter_mp3_frames(data):
    """Yields (start_offset, end_offset, duration_sec) for each MPEG Layer III frame."""
    n = len(data)
    pos = 0
    if data[:3] == b"ID3" and n >= 10:
        tag_size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        pos = 10 + tag_size

    end_limit = n - 128 if (n >= 128 and data[n - 128 : n - 125] == b"TAG") else n

    while pos + 4 <= end_limit:
        if data[pos] != 0xFF or (data[pos + 1] & 0xE0) != 0xE0:
            pos += 1
            continue
        b1, b2 = data[pos + 1], data[pos + 2]
        ver = (b1 >> 3) & 0x03
        layer = (b1 >> 1) & 0x03
        br_idx = (b2 >> 4) & 0x0F
        sr_idx = (b2 >> 2) & 0x03
        pad = (b2 >> 1) & 0x01

        if ver == 1 or layer != 1 or br_idx in (0, 15) or sr_idx == 3:
            pos += 1
            continue

        sr = SRATE_TABLE[ver][sr_idx]
        if ver == 3:
            br = BITRATE_V1_L3[br_idx] * 1000
            samples = 1152
            frame_len = (144 * br) // sr + pad
        else:
            br = BITRATE_V2_L3[br_idx] * 1000
            samples = 576
            frame_len = (72 * br) // sr + pad

        if frame_len < 4 or pos + frame_len > end_limit:
            pos += 1
            continue

        # Skip Xing / Info VBR header frame cleanly if present on first frame
        yield pos, pos + frame_len, samples / float(sr)
        pos += frame_len


def split_by_chapters(mp3_path, out_dir, chapters):
    with open(mp3_path, "rb") as f:
        data = f.read()

    os.makedirs(out_dir, exist_ok=True)
    frames = list(_iter_mp3_frames(data))
    if not frames:
        raise RuntimeError(f"No valid MP3 frames found in {mp3_path}")

    # Skip leading Xing/Info metadata frame if present
    first_chunk = data[frames[0][0] : frames[0][1]]
    if b"Xing" in first_chunk[:64] or b"Info" in first_chunk[:64]:
        frames = frames[1:]

    cum_t = 0.0
    ch_idx = 0
    written = []
    buf = bytearray()

    def _flush(idx, chunk_bytes):
        if not chunk_bytes:
            return
        title = _safe_filename(chapters[idx][1])
        out_path = os.path.join(out_dir, f"{title}.mp3")
        with open(out_path, "wb") as out_f:
            out_f.write(chunk_bytes)
        written.append(out_path)

    for start_off, end_off, dur in frames:
        if ch_idx + 1 < len(chapters) and cum_t >= chapters[ch_idx + 1][0]:
            _flush(ch_idx, buf)
            buf = bytearray()
            ch_idx += 1
        buf.extend(data[start_off:end_off])
        cum_t += dur

    _flush(ch_idx, buf)
    return written


def split_by_max_mb(mp3_path, out_dir, prefix="Japanese Bamboo", max_mb=18):
    with open(mp3_path, "rb") as f:
        data = f.read()

    os.makedirs(out_dir, exist_ok=True)
    frames = list(_iter_mp3_frames(data))
    if not frames:
        raise RuntimeError(f"No valid MP3 frames found in {mp3_path}")

    first_chunk = data[frames[0][0] : frames[0][1]]
    if b"Xing" in first_chunk[:64] or b"Info" in first_chunk[:64]:
        frames = frames[1:]

    max_bytes = max_mb * 1024 * 1024
    part = 1
    buf = bytearray()
    written = []

    def _flush_part(p_num, chunk_bytes):
        if not chunk_bytes:
            return
        out_path = os.path.join(out_dir, f"{p_num:02d}. {prefix} (Part {p_num}).mp3")
        with open(out_path, "wb") as out_f:
            out_f.write(chunk_bytes)
        written.append(out_path)

    for start_off, end_off, _ in frames:
        frame_bytes = data[start_off:end_off]
        if buf and len(buf) + len(frame_bytes) > max_bytes:
            _flush_part(part, buf)
            buf = bytearray()
            part += 1
        buf.extend(frame_bytes)

    _flush_part(part, buf)
    return written


def main():
    jobs = [
        ("tokyo_lofi.mp3", os.path.join(CACHE_DIR, "tokyo_lofi"), TOKYO_LOFI_TRACKS, None),
        ("tokyo_funky_lofi.mp3", os.path.join(CACHE_DIR, "tokyo_funky_lofi"), TOKYO_FUNKY_TRACKS, None),
        ("japanese_bamboo.mp3", os.path.join(CACHE_DIR, "japanese_bamboo"), None, "Japanese Bamboo"),
    ]
    found_any = False
    for fname, out_dir, chapters, prefix in jobs:
        src = os.path.join(CACHE_DIR, fname)
        if not os.path.exists(src):
            sub_candidate = os.path.join(out_dir, fname)
            if os.path.exists(sub_candidate):
                src = sub_candidate
            elif os.path.isdir(out_dir):
                mp3s = [f for f in os.listdir(out_dir) if f.lower().endswith(".mp3")]
                if len(mp3s) == 1:
                    src = os.path.join(out_dir, mp3s[0])
        if not os.path.exists(src):
            print(f"[Skip] {fname} not found.")
            continue
        found_any = True
        print(f"[Splitting] {os.path.relpath(src, BASE_DIR)} ...")
        if chapters:
            files = split_by_chapters(src, out_dir, chapters)
        else:
            files = split_by_max_mb(src, out_dir, prefix=prefix, max_mb=18)
        max_sz = max(os.path.getsize(p) for p in files) / (1024 * 1024)
        print(f"  -> Created {len(files)} files in {os.path.relpath(out_dir, BASE_DIR)} (largest: {max_sz:.2f} MB)")
        print(f"  -> You can now move/delete '{os.path.basename(src)}' before uploading to GitHub.")

    if not found_any:
        print("Put tokyo_lofi.mp3, japanese_bamboo.mp3, and/or tokyo_funky_lofi.mp3 inside lofi_cache/ and run again.")


if __name__ == "__main__":
    main()
