import os
import re
import json
import math
import random
import ctypes
import shutil
import tkinter as tk
from tkinter import filedialog, simpledialog

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CACHE_DIR = os.path.join(BASE_DIR, "lofi_cache")
CUSTOM_MEDIA_DIR = os.path.join(BASE_DIR, "custom_playlists")
PLAYLIST_DB_PATH = os.path.join(BASE_DIR, "custom_playlists.json")
CHAPTERS_DB_PATH = os.path.join(CACHE_DIR, "playlist_chapters.json")

RAIN_CHAPTERS = [
    (0, 0, 0, "01. Wet Pavement Walk", "#89b4fa"),
    (0, 2, 48, "02. Slow Rain on a Tin Roof", "#74c7ec"),
    (0, 6, 10, "03. Drops on the Awning", "#89dceb"),
    (0, 9, 17, "04. Lazy Overcast Lunch", "#94e2d5"),
    (0, 11, 50, "05. Drizzle on the Roof Window", "#a6e3a1"),
    (0, 14, 50, "06. Fleece and Focus", "#f9e2af"),
    (0, 17, 53, "07. Chimney Smoke and Drizzle", "#fab387"),
    (0, 21, 0, "08. Thick Socks, Thin Rain", "#f38ba8"),
    (0, 24, 17, "09. Chai and Overcast", "#eba0ac"),
    (0, 27, 19, "10. Cardigan Afternoon", "#cba6f7"),
    (0, 30, 29, "11. Fogged Glass Study Hall", "#b4befe"),
    (0, 33, 26, "12. Cloudy Bookshop Browse", "#89b4fa"),
    (0, 35, 34, "13. Warm Bread, Cool Rain", "#f9e2af"),
    (0, 38, 21, "14. Pencil Case Drizzle", "#94e2d5"),
    (0, 40, 42, "15. Rain Lullaby Study", "#cba6f7"),
    (0, 43, 14, "16. Cloud Quilt Afternoon", "#74c7ec"),
    (0, 46, 24, "17. Bookmark Rain Break", "#f5c2e7"),
    (0, 49, 6, "18. Pages and Puddles", "#a6e3a1"),
    (0, 52, 5, "19. Library Corner Drizzle", "#89dceb"),
    (0, 55, 17, "20. Umbrella Stand Hum", "#fab387"),
    (0, 58, 32, "21. Rain Between Chapters", "#f38ba8"),
    (1, 1, 23, "22. Cafe Window Raindrops", "#b4befe"),
]

TOKYO_LOFI_CHAPTERS = [
    (0, 0, 0, "01. Tokyo Dawn", "#f38ba8"),
    (0, 2, 35, "02. Silent Veins", "#eba0ac"),
    (0, 4, 47, "03. Tokyo Drift", "#fab387"),
    (0, 7, 49, "04. Fading Lanterns", "#f9e2af"),
    (0, 11, 23, "05. Tokyo Bloom", "#f5c2e7"),
    (0, 13, 38, "06. Hollow Steps", "#cba6f7"),
    (0, 17, 2, "07. Tokyo Mirage", "#b4befe"),
    (0, 19, 43, "08. Vanished Glow", "#89b4fa"),
    (0, 22, 12, "09. Tokyo Shadows", "#74c7ec"),
    (0, 24, 56, "10. Broken Path", "#89dceb"),
    (0, 28, 19, "11. Tokyo Spectrum", "#94e2d5"),
    (0, 31, 0, "12. Crimson Haze", "#f38ba8"),
    (0, 33, 18, "13. Tokyo Memory", "#cba6f7"),
    (0, 35, 37, "14. Shattered Lines", "#89b4fa"),
    (0, 38, 45, "15. Tokyo Solitude", "#b4befe"),
    (0, 42, 3, "16. Blurred Horizon", "#74c7ec"),
    (0, 45, 23, "17. Tokyo Lights", "#f9e2af"),
    (0, 48, 8, "18. Withered Echo", "#fab387"),
    (0, 51, 8, "19. Tokyo Waves", "#89dceb"),
    (0, 53, 44, "20. Static Bloom", "#f5c2e7"),
    (0, 57, 7, "21. Tokyo Reverie", "#cba6f7"),
    (0, 59, 45, "22. Faint Signal", "#94e2d5"),
    (1, 2, 0, "23. Tokyo Silence", "#89b4fa"),
]

TOKYO_FUNKY_CHAPTERS = [
    (0, 0, 0, "01. Nebula Mirage", "#f9e2af"),
    (0, 2, 36, "02. 銀河の旋律", "#fab387"),
    (0, 5, 5, "03. 별들의 속삭임", "#f38ba8"),
    (0, 8, 2, "04. Orbiting Through Time", "#cba6f7"),
    (0, 10, 11, "05. 星屑の彼方", "#b4befe"),
    (0, 13, 3, "06. 우주를 떠나는 순간", "#89b4fa"),
    (0, 16, 20, "07. Celestial Drift", "#74c7ec"),
    (0, 18, 37, "08. 星影の奇跡", "#89dceb"),
    (0, 20, 19, "09. 별빛을 가르는 길", "#94e2d5"),
    (0, 24, 17, "10. Eclipsing Stars", "#a6e3a1"),
    (0, 27, 34, "11. 夢見る銀河", "#f9e2af"),
    (0, 30, 10, "12. 빛의 끝에서", "#fab387"),
    (0, 32, 11, "13. Waltz of the Comet", "#f38ba8"),
    (0, 34, 18, "14. 星屑に浮かぶ夢", "#f5c2e7"),
    (0, 36, 18, "15. 빛나는 하늘", "#cba6f7"),
    (0, 39, 19, "16. Echoes from the Void", "#b4befe"),
    (0, 40, 54, "17. 星座の誓い", "#89b4fa"),
    (0, 42, 10, "18. 미지의 별", "#74c7ec"),
    (0, 45, 41, "19. Lunar Serenade", "#94e2d5"),
    (0, 47, 18, "20. 星の旋回", "#a6e3a1"),
    (0, 48, 54, "21. 우주의 문을 열다", "#f9e2af"),
    (0, 52, 10, "22. The Silent Nebula", "#cba6f7"),
    (0, 55, 12, "23. /no stars", "#f38ba8"),
]

CHAPTER_PALETTE = ["#89b4fa", "#74c7ec", "#94e2d5", "#a6e3a1", "#f9e2af", "#fab387", "#f38ba8", "#cba6f7", "#b4befe"]


def _build_chapters(raw_list):
    res = []
    for i, item in enumerate(raw_list):
        h, m, s, title, color = item
        start_ms = (h * 3600 + m * 60 + s) * 1000
        if i + 1 < len(raw_list):
            nh, nm, ns = raw_list[i + 1][0], raw_list[i + 1][1], raw_list[i + 1][2]
            end_ms = (nh * 3600 + nm * 60 + ns) * 1000
        else:
            end_ms = 0  # 0 means until actual audio length
        res.append({"title": title, "start_ms": start_ms, "end_ms": end_ms, "color": color})
    return res


def parse_timestamps_to_chapters(raw_text):
    """Parses lines like '02:48 Track Name' or '1:01:23 - Track Name' into chapter tuples."""
    parsed = []
    for idx, line in enumerate(raw_text.splitlines()):
        line = line.strip()
        if not line:
            continue
        m = re.match(r"^(?:(\d+):)?(\d{1,2}):(\d{2})\s*[-–|•:]?\s*(.+)$", line)
        if m:
            h = int(m.group(1) or 0)
            mins = int(m.group(2))
            secs = int(m.group(3))
            title = m.group(4).strip()
            color = CHAPTER_PALETTE[idx % len(CHAPTER_PALETTE)]
            parsed.append((h, mins, secs, title, color))
    return _build_chapters(parsed)


BUILTIN_SPECS = [
    ("builtin_rain", "🌧️ Rainy Study Lofi", "rain", "lofi_music.mp3", "cover_rain", "#89b4fa", _build_chapters(RAIN_CHAPTERS)),
    ("builtin_tokyo", "🌃 Tokyo Lo-Fi Night", "tokyo_lofi", "tokyo_lofi.mp3", "cover_tokyo", "#f38ba8", _build_chapters(TOKYO_LOFI_CHAPTERS)),
    ("builtin_bamboo", "🎋 Japanese Bamboo", "japanese_bamboo", "japanese_bamboo.mp3", "cover_bamboo", "#a6e3a1", []),
    ("builtin_funky", "✨ 80s Tokyo Funky", "tokyo_funky_lofi", "tokyo_funky_lofi.mp3", "cover_funky", "#f9e2af", _build_chapters(TOKYO_FUNKY_CHAPTERS)),
]


def _mci(cmd):
    if not hasattr(ctypes, "windll"):
        return -1, ""
    try:
        buf = ctypes.create_unicode_buffer(512)
        err = ctypes.windll.winmm.mciSendStringW(cmd, buf, 511, 0)
        return err, buf.value.strip()
    except Exception:
        return -1, ""


def _win_short_path(path):
    if not hasattr(ctypes, "windll"):
        return path
    try:
        buf = ctypes.create_unicode_buffer(512)
        res = ctypes.windll.kernel32.GetShortPathNameW(path, buf, 512)
        if res > 0 and buf.value:
            return buf.value
    except Exception:
        pass
    return path


def _reset_process_wave_volume():
    """Ensure the process waveOut mixer isn't left attenuated from older versions."""
    if hasattr(ctypes, "windll"):
        try:
            ctypes.windll.winmm.waveOutSetVolume(0, 0xFFFFFFFF)
        except Exception:
            pass


def _find_cover_in_cache(prefix):
    for ext in (".gif", ".png"):
        p = os.path.join(CACHE_DIR, prefix + ext)
        if os.path.exists(p):
            return p
    return ""


class LofiMusicManager:
    def __init__(self, root, profile, save_callback):
        self.root = root
        self.profile = profile
        self.save_callback = save_callback

        _reset_process_wave_volume()
        os.makedirs(CACHE_DIR, exist_ok=True)
        os.makedirs(CUSTOM_MEDIA_DIR, exist_ok=True)

        self.playlists = self._load_playlists()
        self.active_playlist_id = self.profile.get("active_playlist_id", "builtin_rain")
        if not any(p["id"] == self.active_playlist_id for p in self.playlists):
            self.active_playlist_id = self.playlists[0]["id"]

        self.play_mode = self.profile.get("music_play_mode", "smart")
        self.current_idx = 0
        self.recent_history = []
        self.play_history_stack = []
        self.is_playing = False
        self.in_study_mode = False
        self.current_vol = int(self.profile.get("music_menu_vol", 80))
        self.status_hint = "Paused"
        self._opened_file = None
        self._total_file_ms = 0
        self._play_gen = 0
        self._fade_job = None
        self._loop_job = None

    def _load_external_chapters(self):
        if os.path.exists(CHAPTERS_DB_PATH):
            try:
                with open(CHAPTERS_DB_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                if isinstance(data, dict):
                    return data
            except Exception:
                pass
        return {}

    def _load_playlists(self):
        ext_chapters = self._load_external_chapters()
        result = []
        for pid, name, folder_name, mp3_name, cov_pref, color, default_chapters in BUILTIN_SPECS:
            sub_dir = os.path.join(CACHE_DIR, folder_name)
            os.makedirs(sub_dir, exist_ok=True)
            audio_p = os.path.join(CACHE_DIR, mp3_name)
            chapters = default_chapters
            if pid in ext_chapters:
                raw_ext = ext_chapters[pid]
                if isinstance(raw_ext, str):
                    chapters = parse_timestamps_to_chapters(raw_ext)
                elif isinstance(raw_ext, list):
                    chapters = _build_chapters([tuple(x) for x in raw_ext])

            tracks = []
            folder_files = sorted(
                f for f in os.listdir(sub_dir)
                if f.lower().endswith((".mp3", ".wav")) and not f.startswith(".")
            )
            single_audio = None
            if len(folder_files) > 1:
                for idx_f, fname in enumerate(folder_files):
                    title = os.path.splitext(fname)[0]
                    tracks.append({
                        "title": title,
                        "file": os.path.join(sub_dir, fname),
                        "start_ms": 0,
                        "end_ms": 0,
                        "color": CHAPTER_PALETTE[idx_f % len(CHAPTER_PALETTE)]
                    })
            elif len(folder_files) == 1:
                single_audio = os.path.join(sub_dir, folder_files[0])
            elif os.path.exists(audio_p):
                single_audio = audio_p

            if single_audio:
                if chapters:
                    for ch in chapters:
                        tracks.append({
                            "title": ch["title"], "file": single_audio,
                            "start_ms": ch["start_ms"], "end_ms": ch["end_ms"], "color": ch["color"]
                        })
                else:
                    tracks.append({"title": name, "file": single_audio, "start_ms": 0, "end_ms": 0, "color": color})

            result.append({
                "id": pid, "name": name, "builtin": True,
                "expected_folder": folder_name, "expected_file": mp3_name,
                "cover": _find_cover_in_cache(cov_pref), "color": color, "tracks": tracks
            })

        if os.path.exists(PLAYLIST_DB_PATH):
            try:
                with open(PLAYLIST_DB_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        result.extend(data)
            except Exception:
                pass
        return result

    def save_playlists(self):
        custom_only = [p for p in self.playlists if not p.get("builtin")]
        try:
            with open(PLAYLIST_DB_PATH, "w", encoding="utf-8") as f:
                json.dump(custom_only, f, indent=2, ensure_ascii=False)
        except Exception:
            pass

    def get_active_playlist(self):
        for p in self.playlists:
            if p["id"] == self.active_playlist_id:
                return p
        return self.playlists[0]

    def set_play_mode(self, mode):
        self.play_mode = mode
        self.profile["music_play_mode"] = mode
        self.save_callback()

    def switch_playlist(self, pl_id, track_idx=None):
        self.active_playlist_id = pl_id
        self.profile["active_playlist_id"] = pl_id
        self.save_callback()
        self.recent_history.clear()
        self.play_history_stack.clear()
        if track_idx is not None:
            self.current_idx = track_idx
            self.play_current(fade_in=True, auto_pick=False)
        else:
            self.current_idx = 0
            self.play_current(fade_in=True, auto_pick=(self.play_mode != "sequential"))

    def create_playlist(self, name):
        clean = name.strip()
        if not clean:
            return None
        new_pl = {
            "id": f"pl_{random.randint(10000, 99999)}", "name": clean,
            "builtin": False, "cover": "", "color": "#a6e3a1", "tracks": []
        }
        self.playlists.append(new_pl)
        self.save_playlists()
        return new_pl

    def delete_playlist(self, pl_id):
        self.playlists = [p for p in self.playlists if p["id"] != pl_id or p.get("builtin")]
        self.save_playlists()
        if self.active_playlist_id == pl_id:
            self.switch_playlist(self.playlists[0]["id"])

    def add_tracks_to_playlist(self, pl_id):
        pl = next((p for p in self.playlists if p["id"] == pl_id and not p.get("builtin")), None)
        if not pl:
            return 0
        files = filedialog.askopenfilenames(title="Select MP3/WAV Tracks", filetypes=[("Audio Files", "*.mp3 *.wav")])
        if not files:
            return 0
        added = 0
        for src in files:
            dest_path = os.path.join(CUSTOM_MEDIA_DIR, f"{pl_id}_{os.path.basename(src)}")
            try:
                shutil.copy2(src, dest_path)
                title = os.path.splitext(os.path.basename(src))[0].replace("_", " ").strip()
                pl["tracks"].append({"title": title, "file": dest_path, "start_ms": 0, "end_ms": 0, "color": "#a6e3a1"})
                added += 1
            except Exception:
                pass
        if added > 0:
            self.save_playlists()
            if self.active_playlist_id == pl_id and not self.is_playing:
                self.play_current(fade_in=True, auto_pick=False)
        return added

    def set_playlist_cover(self, pl_id):
        pl = next((p for p in self.playlists if p["id"] == pl_id), None)
        if not pl:
            return False
        img = filedialog.askopenfilename(title="Select Cover Image or GIF", filetypes=[("Images / GIF", "*.gif *.png")])
        if not img:
            return False
        dest = os.path.join(CUSTOM_MEDIA_DIR, f"cover_{pl_id}{os.path.splitext(img)[1].lower()}")
        try:
            shutil.copy2(img, dest)
            pl["cover"] = dest
            self.save_playlists()
            return True
        except Exception:
            return False

    def _pick_next_index(self):
        tracks = self.get_active_playlist().get("tracks", [])
        count = len(tracks)
        if count <= 1:
            return 0
        if self.play_mode == "sequential":
            return (self.current_idx + 1) % count
        if self.play_mode == "shuffle":
            choices = [i for i in range(count) if i != self.current_idx]
            return random.choice(choices)
        recent_5 = set(self.recent_history[-5:])
        indices = list(range(count))
        weights = [0.0 if i == self.current_idx else (0.5 if i in recent_5 else 1.0) for i in indices]
        chosen = random.choices(indices, weights=weights, k=1)[0]
        self.recent_history.append(chosen)
        if len(self.recent_history) > 10:
            self.recent_history = self.recent_history[-10:]
        return chosen

    def get_current_track(self):
        pl = self.get_active_playlist()
        tracks = pl.get("tracks", [])
        if not tracks:
            if pl.get("expected_file"):
                hint = f"Put {pl['expected_file']} or MP3s in lofi_cache/{pl.get('expected_folder', '')}"
            else:
                hint = f"{pl['name']} (Empty)"
            return {"title": hint, "file": "", "start_ms": 0, "end_ms": 0, "color": pl.get("color", "#89b4fa")}
        return tracks[self.current_idx % len(tracks)]

    def _get_raw_pos_ms(self):
        err, pos_s = _mci("status kanaflow_bgm position")
        if err == 0 and pos_s.isdigit():
            return int(pos_s)
        return 0

    def get_progress_ms(self):
        if not self._opened_file:
            return 0, 1
        pos_ms = self._get_raw_pos_ms()
        pl = self.get_active_playlist()
        tracks = pl.get("tracks", [])
        if not tracks:
            return 0, 1

        # In sequential mode on chaptered MP3s, keep current_idx synced as audio flows naturally
        if self.play_mode == "sequential" and len(tracks) > 1 and tracks[0]["file"] == self._opened_file:
            for i, tr in enumerate(tracks):
                if pos_ms >= tr["start_ms"] and (tr["end_ms"] == 0 or pos_ms < tr["end_ms"]):
                    self.current_idx = i
                    break

        tr = self.get_current_track()
        start_ms = tr.get("start_ms", 0)
        end_ms = tr.get("end_ms", 0)
        if end_ms <= start_ms:
            if self._total_file_ms <= 0:
                _, len_s = _mci("status kanaflow_bgm length")
                self._total_file_ms = int(len_s) if len_s.isdigit() else max(1, pos_ms + 1000)
            end_ms = self._total_file_ms
        elapsed = max(0, pos_ms - start_ms)
        duration = max(1, end_ms - start_ms)
        return min(elapsed, duration), duration

    def seek_ratio(self, ratio):
        if not self.is_playing or not self._opened_file:
            return
        ratio = max(0.0, min(0.99, ratio))
        tr = self.get_current_track()
        _, duration = self.get_progress_ms()
        target_ms = tr.get("start_ms", 0) + int(duration * ratio)
        err, _ = _mci(f"play kanaflow_bgm from {target_ms}")
        if err != 0:
            _mci(f"seek kanaflow_bgm to {target_ms} wait")
            _mci("play kanaflow_bgm")

    def get_target_volume(self):
        if not self.profile.get("music_enabled", True):
            return 0
        if self.in_study_mode:
            return 0 if self.profile.get("music_mute_in_study", False) else int(self.profile.get("music_study_vol", 35))
        return int(self.profile.get("music_menu_vol", 80))

    def set_user_volume(self, vol):
        val = max(0, min(100, int(vol)))
        self._play_gen += 1
        self._cancel_fade()
        key = "music_study_vol" if self.in_study_mode else "music_menu_vol"
        self.profile[key] = val
        self.save_callback()
        self._apply_mci_volume(val)

    def _apply_mci_volume(self, vol):
        self.current_vol = max(0, min(100, int(vol)))
        if self._opened_file:
            _mci(f"setaudio kanaflow_bgm volume to {self.current_vol * 10}")

    def _cancel_fade(self):
        if self._fade_job:
            try:
                self.root.after_cancel(self._fade_job)
            except Exception:
                pass
            self._fade_job = None

    def fade_to_volume(self, target, on_done=None):
        self._cancel_fade()
        my_gen = self._play_gen

        def _step():
            if my_gen != self._play_gen:
                self._fade_job = None
                return
            diff = target - self.current_vol
            if abs(diff) <= 6:
                self._apply_mci_volume(target)
                self._fade_job = None
                if on_done and my_gen == self._play_gen:
                    on_done()
                return
            self._apply_mci_volume(self.current_vol + (6 if diff > 0 else -6))
            self._fade_job = self.root.after(30, _step)

        _step()

    def set_study_context(self, is_study):
        self.in_study_mode = is_study
        if not self.profile.get("music_enabled", True):
            return
        target = self.get_target_volume()
        if target == 0 and self.is_playing:
            self._play_gen += 1
            self.fade_to_volume(0, self._pause_mci_now)
        elif not self.is_playing and target > 0:
            if self._opened_file and _mci("status kanaflow_bgm mode")[1] == "paused":
                self._play_gen += 1
                self.is_playing = True
                self.status_hint = "Playing"
                _mci("resume kanaflow_bgm")
                self.fade_to_volume(target)
                self._schedule_loop()
            else:
                self.play_current(fade_in=True, auto_pick=(self.play_mode != "sequential"))
        elif self.is_playing:
            self.fade_to_volume(target)

    def _pause_mci_now(self):
        _mci("pause kanaflow_bgm")
        self.is_playing = False
        self.status_hint = "Paused"

    def handle_focus_change(self, is_active):
        if not self.profile.get("music_enabled", True):
            return
        if not is_active:
            if self.is_playing:
                self._paused_by_bg = True
                self._play_gen += 1
                self.fade_to_volume(0, self._pause_mci_now)
        elif getattr(self, "_paused_by_bg", False):
            self._paused_by_bg = False
            target = self.get_target_volume()
            if target > 0 and self._opened_file and _mci("status kanaflow_bgm mode")[1] == "paused":
                self._play_gen += 1
                self.is_playing = True
                self.status_hint = "Playing"
                _mci("resume kanaflow_bgm")
                self.fade_to_volume(target)
                self._schedule_loop()

    def _open_mci_file(self, file_path):
        abs_p = os.path.abspath(file_path)
        short_p = _win_short_path(abs_p)
        _mci("close kanaflow_bgm")
        self._opened_file = None
        self._total_file_ms = 0

        err, _ = _mci(f'open "{short_p}" type mpegvideo alias kanaflow_bgm')
        if err != 0:
            err, _ = _mci(f'open "{short_p}" alias kanaflow_bgm')
        if err != 0:
            return False

        _mci("set kanaflow_bgm time format milliseconds")
        _, len_s = _mci("status kanaflow_bgm length")
        self._total_file_ms = int(len_s) if len_s.isdigit() else 0
        self._opened_file = abs_p
        return True

    def play_current(self, fade_in=True, auto_pick=True, push_history=True):
        self._play_gen += 1
        self._cancel_fade()

        if not self.profile.get("music_enabled", True):
            self.is_playing = False
            self.status_hint = "Muted"
            return

        target = self.get_target_volume()
        if target == 0:
            self.is_playing = False
            self.status_hint = "Muted in Study" if self.in_study_mode else "Volume 0%"
            return

        tracks = self.get_active_playlist().get("tracks", [])
        if not tracks:
            self.stop_all()
            self.status_hint = "No Audio File"
            return

        if auto_pick:
            if push_history and self.is_playing:
                self.play_history_stack.append(self.current_idx)
            self.current_idx = self._pick_next_index()

        tr = self.get_current_track()
        if not tr["file"] or not os.path.exists(tr["file"]):
            self.stop_all()
            self.status_hint = "Missing MP3"
            return

        abs_file = os.path.abspath(tr["file"])
        start_ms = max(0, int(tr.get("start_ms", 0)))

        # Avoid close+open churn when jumping between chapters in the same 1-hour MP3!
        reused = (self._opened_file == abs_file)
        if not reused:
            if not self._open_mci_file(abs_file):
                self.is_playing = False
                self._opened_file = None
                self.status_hint = "Audio Open Error"
                return

        if reused:
            _mci("stop kanaflow_bgm")
        self._apply_mci_volume(0 if fade_in else target)
        err, _ = _mci(f"play kanaflow_bgm from {start_ms}")
        if err != 0 and reused:
            # Re-open cleanly once if the existing MCI handle went stale
            if self._open_mci_file(abs_file):
                self._apply_mci_volume(0 if fade_in else target)
                err, _ = _mci(f"play kanaflow_bgm from {start_ms}")

        if err != 0:
            self.is_playing = False
            self.status_hint = "Playback Error"
            return

        self.is_playing = True
        self.status_hint = "Playing"
        if fade_in:
            self.fade_to_volume(target)
        self._schedule_loop()

    def _schedule_loop(self):
        if self._loop_job:
            try:
                self.root.after_cancel(self._loop_job)
            except Exception:
                pass
            self._loop_job = None
        if self.is_playing:
            self._loop_job = self.root.after(800, self._check_loop)

    def _check_loop(self):
        self._loop_job = None
        if not self.is_playing:
            return

        _, mode = _mci("status kanaflow_bgm mode")
        if mode in ("stopped", ""):
            self.play_current(fade_in=False, auto_pick=True, push_history=True)
            return

        # Chapter boundary handling for 1-hour split MP3 playlists
        pl = self.get_active_playlist()
        tracks = pl.get("tracks", [])
        if len(tracks) > 1 and self._opened_file:
            tr = self.get_current_track()
            end_ms = tr.get("end_ms", 0)
            if end_ms > tr.get("start_ms", 0):
                pos_ms = self._get_raw_pos_ms()
                if pos_ms >= end_ms:
                    if self.play_mode == "sequential":
                        next_i = self.current_idx + 1
                        if next_i >= len(tracks):
                            self.current_idx = 0
                            self.play_current(fade_in=False, auto_pick=False, push_history=False)
                            return
                        self.current_idx = next_i
                    else:
                        self.play_current(fade_in=False, auto_pick=True, push_history=True)
                        return

        self._schedule_loop()

    def toggle_play_pause(self):
        if self.is_playing:
            self._paused_by_bg = False
            self._play_gen += 1
            self.fade_to_volume(0, self._pause_mci_now)
        else:
            self.profile["music_enabled"] = True
            self.save_callback()
            if self._opened_file and _mci("status kanaflow_bgm mode")[1] == "paused":
                self._play_gen += 1
                self.is_playing = True
                self.status_hint = "Playing"
                _mci("resume kanaflow_bgm")
                self.fade_to_volume(self.get_target_volume())
                self._schedule_loop()
            else:
                self.play_current(fade_in=True, auto_pick=(self.play_mode != "sequential"))

    def prev_track(self):
        elapsed_ms, _ = self.get_progress_ms()
        if elapsed_ms >= 3000:
            self.play_current(fade_in=False, auto_pick=False, push_history=False)
            return
        if self.play_history_stack:
            self.current_idx = self.play_history_stack.pop()
        else:
            count = max(1, len(self.get_active_playlist().get("tracks", [])))
            self.current_idx = (self.current_idx - 1) % count
        self.play_current(fade_in=True, auto_pick=False, push_history=False)

    def next_track(self):
        self.play_current(fade_in=True, auto_pick=True, push_history=True)

    def stop_all(self):
        self._play_gen += 1
        self.is_playing = False
        self.status_hint = "Paused"
        self._cancel_fade()
        if self._loop_job:
            try:
                self.root.after_cancel(self._loop_job)
            except Exception:
                pass
            self._loop_job = None
        _mci("close kanaflow_bgm")
        self._opened_file = None
        self._total_file_ms = 0


class VinylWidget(tk.Frame):
    def __init__(self, parent, music_mgr, theme_dict):
        super().__init__(parent, bg=theme_dict["card"], padx=10, pady=6)
        self.mgr = music_mgr
        self.t = theme_dict
        self.angle = 0

        self.drawer_open = False
        self.target_drawer_width = 365
        self._curr_slide_x = self.target_drawer_width + 20
        self._anim_step = 0
        self._anim_total = 26
        self._anim_job = None
        self._close_timer = None
        self._gif_frames = []
        self._gif_idx = 0
        self._loaded_cover_path = None
        self.viewing_playlist_id = None

        self.canvas = tk.Canvas(self, width=38, height=38, bg=self.t["card"], highlightthickness=0)
        self.canvas.pack(side="left", padx=(0, 8))

        info = tk.Frame(self, bg=self.t["card"])
        info.pack(side="left", padx=(0, 6))
        self.title_lbl = tk.Label(info, text="Lofi Study Radio", font=("Segoe UI", 9, "bold"), bg=self.t["card"], fg=self.t["fg"], width=21, anchor="w")
        self.title_lbl.pack(anchor="w")
        self.sub_lbl = tk.Label(info, text="Paused", font=("Segoe UI", 8), bg=self.t["card"], fg=self.t["subtext"], anchor="w")
        self.sub_lbl.pack(anchor="w")

        self.prev_btn = tk.Button(self, text="⏮", font=("Segoe UI", 9, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.prev_track)
        self.prev_btn.pack(side="left", padx=2)
        self.play_btn = tk.Button(self, text="▶", font=("Segoe UI", 9, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.toggle_play_pause)
        self.play_btn.pack(side="left", padx=2)
        self.next_btn = tk.Button(self, text="⏭", font=("Segoe UI", 9, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.next_track)
        self.next_btn.pack(side="left", padx=2)
        self.list_btn = tk.Button(self, text="☰", font=("Segoe UI", 9, "bold"), bg=self.t["accent"], fg="#ffffff", relief="flat", width=3, cursor="hand2", command=self._open_drawer_now)
        self.list_btn.pack(side="left", padx=(4, 0))

        self.drawer = tk.Frame(self.mgr.root, bg=self.t["card"], highlightbackground=self.t["accent"], highlightthickness=1)

        self.edge_strip = tk.Frame(self.mgr.root, bg=self.t["accent"], width=6, cursor="hand2")
        self.edge_strip.place(relx=1.0, rely=1.0, x=0, y=-12, anchor="se", height=190)
        self.edge_strip.bind("<Enter>", self._open_drawer_now)
        self.edge_strip.bind("<Button-1>", self._open_drawer_now)

        self.drawer.bind("<Enter>", self._cancel_close)
        self.drawer.bind("<Leave>", self._schedule_close)

        self._animate()
        self._animate_gif()

    def _bind_hover_recursive(self, widget):
        widget.bind("<Enter>", self._cancel_close)
        widget.bind("<Leave>", self._schedule_close)
        for child in widget.winfo_children():
            self._bind_hover_recursive(child)

    def _cancel_close(self, _event=None):
        if self._close_timer:
            self.mgr.root.after_cancel(self._close_timer)
            self._close_timer = None

    def _open_drawer_now(self, _event=None):
        self._cancel_close()
        if not self.drawer_open:
            self.drawer_open = True
            self.viewing_playlist_id = self.mgr.active_playlist_id
            self._rebuild_drawer_ui()
            self._start_slide_anim(opening=True)

    def _schedule_close(self, _event=None):
        self._cancel_close()
        self._close_timer = self.mgr.root.after(350, self._check_close_drawer)

    def _check_close_drawer(self):
        try:
            rx, ry = self.mgr.root.winfo_pointerxy()
            under = self.mgr.root.winfo_containing(rx, ry)
            if under is not None:
                curr = under
                while curr is not None:
                    if curr in (self.drawer, self.edge_strip):
                        return
                    curr = curr.master
        except Exception:
            pass
        self.drawer_open = False
        self._start_slide_anim(opening=False)

    def _start_slide_anim(self, opening=True):
        if self._anim_job:
            self.mgr.root.after_cancel(self._anim_job)
            self._anim_job = None

        start_x = self._curr_slide_x
        end_x = -10 if opening else (self.target_drawer_width + 20)
        self._anim_step = 0

        def _tick():
            self._anim_step += 1
            t = min(1.0, self._anim_step / self._anim_total)
            ease = 1.0 - ((1.0 - t) ** 3)
            curr_x = int(start_x + (end_x - start_x) * ease)
            self._curr_slide_x = curr_x

            if not opening and curr_x >= self.target_drawer_width + 15:
                self.drawer.place_forget()
            else:
                self.drawer.place(relx=1.0, rely=1.0, x=curr_x, y=-10, anchor="se", width=self.target_drawer_width, height=480)
                self.drawer.lift()

            if t < 1.0:
                self._anim_job = self.mgr.root.after(10, _tick)
            else:
                self._anim_job = None

        _tick()

    def _load_cover_media(self, cover_path):
        if cover_path == self._loaded_cover_path:
            return
        self._loaded_cover_path = cover_path
        self._gif_frames = []
        self._gif_idx = 0
        if not cover_path or not os.path.exists(cover_path):
            return
        try:
            if cover_path.lower().endswith(".gif"):
                idx = 0
                while idx < 50:
                    frame = tk.PhotoImage(file=cover_path, format=f"gif -index {idx}")
                    scale = max(1, max(frame.width() // 84, frame.height() // 84))
                    if scale > 1:
                        frame = frame.subsample(scale, scale)
                    self._gif_frames.append(frame)
                    idx += 1
            else:
                img = tk.PhotoImage(file=cover_path)
                scale = max(1, max(img.width() // 84, img.height() // 84))
                if scale > 1:
                    img = img.subsample(scale, scale)
                self._gif_frames.append(img)
        except Exception:
            pass

    def _animate_gif(self):
        if self.drawer_open and self._gif_frames and hasattr(self, "cover_lbl") and self.cover_lbl.winfo_exists():
            self._gif_idx = (self._gif_idx + 1) % len(self._gif_frames)
            self.cover_lbl.config(image=self._gif_frames[self._gif_idx])
        self.after(100, self._animate_gif)

    def _on_seek_click(self, event):
        w = max(1, event.widget.winfo_width() - 16)
        ratio = (event.x - 8) / w
        self.mgr.seek_ratio(ratio)

    def _draw_seek_bar(self, elapsed_ms, duration_ms):
        if not self.drawer_open or not hasattr(self, "seek_canvas") or not self.seek_canvas.winfo_exists():
            return
        c = self.seek_canvas
        c.delete("all")
        w = c.winfo_width() or 330
        pad = 8
        bar_w = max(10, w - pad * 2)
        ratio = min(1.0, max(0.0, elapsed_ms / max(1, duration_ms)))
        fill_x = pad + int(bar_w * ratio)

        c.create_line(pad, 10, pad + bar_w, 10, fill=self.t["btn_bg"], width=4, capstyle="round")
        c.create_line(pad, 10, fill_x, 10, fill=self.t["accent"], width=4, capstyle="round")
        c.create_oval(fill_x - 6, 4, fill_x + 6, 16, fill=self.t["fg"], outline=self.t["accent"], width=2)

    def _bind_mousewheel(self, canvas, target_widget):
        def _on_wheel(event):
            canvas.yview_scroll(int(-1 * (event.delta / 120)), "units")
        target_widget.bind("<MouseWheel>", _on_wheel)
        for child in target_widget.winfo_children():
            child.bind("<MouseWheel>", _on_wheel)

    def _rebuild_drawer_ui(self):
        for w in self.drawer.winfo_children():
            w.destroy()
        self.drawer.config(bg=self.t["card"], highlightbackground=self.t["accent"])

        active_pl = self.mgr.get_active_playlist()
        tr = self.mgr.get_current_track()

        np_card = tk.Frame(self.drawer, bg=self.t["bg"], padx=12, pady=10)
        np_card.pack(fill="x")

        top_row = tk.Frame(np_card, bg=self.t["bg"])
        top_row.pack(fill="x")

        self._load_cover_media(active_pl.get("cover", ""))
        self.cover_lbl = tk.Label(top_row, bg=self.t["btn_bg"], fg=self.t["accent"], text="🎵", font=("Segoe UI", 22, "bold"), width=5, height=3)
        if self._gif_frames:
            self.cover_lbl.config(image=self._gif_frames[0], text="", width=84, height=84)
        self.cover_lbl.pack(side="left", padx=(0, 10))

        meta = tk.Frame(top_row, bg=self.t["bg"])
        meta.pack(side="left", fill="both", expand=True)

        self.drawer_title_lbl = tk.Label(meta, text=tr["title"], font=("Segoe UI", 10, "bold"), bg=self.t["bg"], fg=self.t["fg"], anchor="w", wraplength=215, justify="left")
        self.drawer_title_lbl.pack(fill="x")
        tk.Label(meta, text=active_pl["name"], font=("Segoe UI", 8, "bold"), bg=self.t["bg"], fg=self.t["accent"], anchor="w").pack(fill="x", pady=(2, 4))

        ctrl_row = tk.Frame(meta, bg=self.t["bg"])
        ctrl_row.pack(anchor="w")
        tk.Button(ctrl_row, text="⏮", font=("Segoe UI", 10, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.prev_track).pack(side="left", padx=(0, 4))
        self.drawer_play_btn = tk.Button(ctrl_row, text="⏸" if self.mgr.is_playing else "▶", font=("Segoe UI", 10, "bold"), bg=self.t["accent"], fg="#ffffff", relief="flat", width=4, cursor="hand2", command=self.mgr.toggle_play_pause)
        self.drawer_play_btn.pack(side="left", padx=(0, 4))
        tk.Button(ctrl_row, text="⏭", font=("Segoe UI", 10, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.next_track).pack(side="left", padx=(0, 6))
        tk.Button(ctrl_row, text="🖼 GIF", font=("Segoe UI", 8, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", padx=6, pady=3, cursor="hand2", command=self._pick_cover).pack(side="left")

        self.seek_canvas = tk.Canvas(np_card, height=20, bg=self.t["bg"], highlightthickness=0, cursor="hand2")
        self.seek_canvas.pack(fill="x", pady=(8, 0))
        self.seek_canvas.bind("<Button-1>", self._on_seek_click)

        time_row = tk.Frame(np_card, bg=self.t["bg"])
        time_row.pack(fill="x")
        self.time_left_lbl = tk.Label(time_row, text="0:00", font=("Segoe UI", 8), bg=self.t["bg"], fg=self.t["subtext"])
        self.time_left_lbl.pack(side="left", padx=6)
        self.time_right_lbl = tk.Label(time_row, text="0:00", font=("Segoe UI", 8), bg=self.t["bg"], fg=self.t["subtext"])
        self.time_right_lbl.pack(side="right", padx=6)

        vol_bar = tk.Frame(np_card, bg=self.t["bg"])
        vol_bar.pack(fill="x", pady=(4, 0))
        target_vol = self.mgr.get_target_volume()
        self.drawer_vol_lbl = tk.Label(vol_bar, text=f"🔊 Vol {target_vol}%", font=("Segoe UI", 8, "bold"), bg=self.t["bg"], fg=self.t["accent"])
        self.drawer_vol_lbl.pack(side="left", padx=(6, 8))

        self._suppress_vol_cb = True

        def _on_drawer_vol(v):
            if getattr(self, "_suppress_vol_cb", False):
                return
            val = int(float(v))
            self.mgr.set_user_volume(val)
            self.drawer_vol_lbl.config(text=f"🔊 Vol {val}%")

        self.d_scale = tk.Scale(vol_bar, from_=0, to=100, orient="horizontal", showvalue=False, length=210, width=8, sliderlength=14, bg=self.t["bg"], fg=self.t["fg"], highlightthickness=0, troughcolor=self.t["btn_bg"], activebackground=self.t["accent"])
        self.d_scale.set(target_vol)
        self.d_scale.update_idletasks()
        self.d_scale.config(command=_on_drawer_vol)
        self.d_scale.pack(side="left", fill="x", expand=True, padx=(0, 6))
        self.after_idle(lambda: setattr(self, "_suppress_vol_cb", False))

        mode_bar = tk.Frame(self.drawer, bg=self.t["card"], padx=10, pady=6)
        mode_bar.pack(fill="x")
        for m_key, m_lbl in [("smart", "🧠 Smart Mix"), ("shuffle", "🔀 Shuffle"), ("sequential", "🔁 In Order")]:
            is_m = (self.mgr.play_mode == m_key)
            tk.Button(mode_bar, text=m_lbl, font=("Segoe UI", 8, "bold"), bg=self.t["green"] if is_m else self.t["btn_bg"], fg="#1e1e2e" if is_m else self.t["fg"], relief="flat", padx=8, pady=3, cursor="hand2", command=lambda k=m_key: self._set_mode(k)).pack(side="left", padx=3)

        pl_hdr = tk.Frame(self.drawer, bg=self.t["card"], padx=10, pady=2)
        pl_hdr.pack(fill="x")
        tk.Label(pl_hdr, text="Playlists", font=("Segoe UI", 9, "bold"), bg=self.t["card"], fg=self.t["subtext"]).pack(side="left")
        tk.Button(pl_hdr, text="+ New Playlist", font=("Segoe UI", 8, "bold"), bg=self.t["accent"], fg="#ffffff", relief="flat", padx=7, pady=2, cursor="hand2", command=self._new_playlist).pack(side="right")

        pl_strip = tk.Frame(self.drawer, bg=self.t["card"], padx=10, pady=4)
        pl_strip.pack(fill="x")
        view_id = self.viewing_playlist_id or self.mgr.active_playlist_id
        for idx_pl, pl in enumerate(self.mgr.playlists):
            is_v = (pl["id"] == view_id)
            short_name = pl["name"].split(" (")[0]
            btn = tk.Button(
                pl_strip, text=short_name, font=("Segoe UI", 8, "bold"),
                bg=self.t["accent"] if is_v else self.t["btn_bg"],
                fg="#ffffff" if is_v else self.t["fg"],
                relief="flat", padx=6, pady=3, cursor="hand2",
                command=lambda pid=pl["id"]: self._view_playlist(pid)
            )
            btn.grid(row=idx_pl // 2, column=idx_pl % 2, sticky="ew", padx=2, pady=2)
        pl_strip.grid_columnconfigure(0, weight=1)
        pl_strip.grid_columnconfigure(1, weight=1)

        viewed_pl = next((p for p in self.mgr.playlists if p["id"] == view_id), active_pl)
        if not viewed_pl.get("builtin"):
            act_bar = tk.Frame(self.drawer, bg=self.t["card"], padx=10, pady=2)
            act_bar.pack(fill="x")
            tk.Button(act_bar, text="+ Add MP3s", font=("Segoe UI", 8, "bold"), bg=self.t["green"], fg="#1e1e2e", relief="flat", padx=8, pady=2, cursor="hand2", command=lambda pid=viewed_pl["id"]: self._add_mp3(pid)).pack(side="left")
            tk.Button(act_bar, text="🗑 Delete", font=("Segoe UI", 8, "bold"), bg=self.t["red"], fg="#ffffff", relief="flat", padx=6, pady=2, cursor="hand2", command=lambda pid=viewed_pl["id"]: self._delete_pl(pid)).pack(side="right")

        list_wrap = tk.Frame(self.drawer, bg=self.t["card"], padx=10, pady=4)
        list_wrap.pack(fill="both", expand=True)
        t_canvas = tk.Canvas(list_wrap, bg=self.t["card"], highlightthickness=0)
        t_scroll = tk.Scrollbar(list_wrap, orient="vertical", command=t_canvas.yview)
        t_inner = tk.Frame(t_canvas, bg=self.t["card"])
        t_inner.bind("<Configure>", lambda _e: t_canvas.configure(scrollregion=t_canvas.bbox("all")))
        t_canvas.create_window((0, 0), window=t_inner, anchor="nw", width=320)
        t_canvas.configure(yscrollcommand=t_scroll.set)
        t_canvas.pack(side="left", fill="both", expand=True)
        t_scroll.pack(side="right", fill="y")

        tracks = viewed_pl.get("tracks", [])
        if not tracks:
            if viewed_pl.get("builtin"):
                empty_msg = (
                    f"Put '{viewed_pl.get('expected_file')}' in lofi_cache/\n"
                    f"or split <25MB MP3s into lofi_cache/{viewed_pl.get('expected_folder')}/"
                )
            else:
                empty_msg = "No tracks yet. Click '+ Add MP3s' above."
            tk.Label(t_inner, text=empty_msg, font=("Segoe UI", 8, "italic"), bg=self.t["card"], fg=self.t["subtext"], justify="center").pack(pady=16)
        else:
            for idx, item in enumerate(tracks):
                is_curr = (viewed_pl["id"] == self.mgr.active_playlist_id and idx == self.mgr.current_idx)
                btn = tk.Button(t_inner, text=f"{'▶ ' if is_curr else '♪  '}{item['title']}", font=("Segoe UI", 8, "bold" if is_curr else "normal"), bg=self.t["accent"] if is_curr else self.t["btn_bg"], fg="#ffffff" if is_curr else self.t["fg"], anchor="w", relief="flat", padx=8, pady=4, cursor="hand2", command=lambda pid=viewed_pl["id"], i=idx: self._play_specific(pid, i))
                btn.pack(fill="x", pady=2)

        self._bind_mousewheel(t_canvas, t_canvas)
        self._bind_mousewheel(t_canvas, t_inner)
        self._bind_hover_recursive(self.drawer)

    def _set_mode(self, mode_key):
        self.mgr.set_play_mode(mode_key)
        self._rebuild_drawer_ui()

    def _view_playlist(self, pl_id):
        self.viewing_playlist_id = pl_id
        self._rebuild_drawer_ui()

    def _play_specific(self, pl_id, idx):
        self.mgr.switch_playlist(pl_id, track_idx=idx)
        self._rebuild_drawer_ui()

    def _new_playlist(self):
        name = simpledialog.askstring("New Playlist", "Enter playlist name (e.g., Japanese Jazz):", parent=self.mgr.root)
        if name:
            pl = self.mgr.create_playlist(name)
            if pl:
                self.viewing_playlist_id = pl["id"]
                self.mgr.switch_playlist(pl["id"])
                self._rebuild_drawer_ui()

    def _add_mp3(self, pl_id):
        self.mgr.add_tracks_to_playlist(pl_id)
        self._rebuild_drawer_ui()

    def _pick_cover(self):
        target_id = self.viewing_playlist_id or self.mgr.active_playlist_id
        if self.mgr.set_playlist_cover(target_id):
            self._loaded_cover_path = None
            self._rebuild_drawer_ui()

    def _delete_pl(self, pl_id):
        self.mgr.delete_playlist(pl_id)
        self.viewing_playlist_id = self.mgr.active_playlist_id
        self._rebuild_drawer_ui()

    def apply_theme(self, theme_dict):
        self.t = theme_dict
        self.config(bg=self.t["card"])
        self.canvas.config(bg=self.t["card"])
        self.edge_strip.config(bg=self.t["accent"])
        for w in self.winfo_children():
            if isinstance(w, tk.Frame):
                w.config(bg=self.t["card"])
                for sub in w.winfo_children():
                    sub.config(bg=self.t["card"])
        self.title_lbl.config(fg=self.t["fg"])
        self.sub_lbl.config(fg=self.t["subtext"])
        for btn in (self.prev_btn, self.play_btn, self.next_btn):
            btn.config(bg=self.t["btn_bg"], fg=self.t["fg"])
        self.list_btn.config(bg=self.t["accent"], fg="#ffffff")
        if self.drawer_open:
            self._rebuild_drawer_ui()

    def _animate(self):
        self.canvas.delete("all")
        tr = self.mgr.get_current_track()
        title, color = tr["title"], tr.get("color", self.t["accent"])
        self.canvas.create_oval(2, 2, 36, 36, fill="#111118", outline="#383848")
        self.canvas.create_oval(6, 6, 32, 32, outline="#262634")
        for off in (0, 180):
            r = math.radians(self.angle + off)
            self.canvas.create_line(19 + math.cos(r) * 8, 19 + math.sin(r) * 8, 19 + math.cos(r) * 15, 19 + math.sin(r) * 15, fill="#585b70", width=2)
        self.canvas.create_oval(12, 12, 26, 26, fill=color, outline="")
        self.canvas.create_oval(17, 17, 21, 21, fill="#111118", outline="")

        if self.mgr.is_playing:
            el_ms, dur_ms = self.mgr.get_progress_ms()
            tr = self.mgr.get_current_track()
            title = tr["title"]
            self.angle = (self.angle + 8) % 360
            self.play_btn.config(text="⏸")
            em, es = divmod(el_ms // 1000, 60)
            dm, ds = divmod(dur_ms // 1000, 60)
            shown_vol = self.mgr.get_target_volume()
            self.sub_lbl.config(text=f"Playing • {em}:{es:02d} • Vol {shown_vol}%", fg=self.t["green"])
            if self.drawer_open and hasattr(self, "drawer_title_lbl") and self.drawer_title_lbl.winfo_exists():
                self.drawer_title_lbl.config(text=title)
                self.drawer_play_btn.config(text="⏸")
                self.time_left_lbl.config(text=f"{em}:{es:02d}")
                self.time_right_lbl.config(text=f"{dm}:{ds:02d}")
                if hasattr(self, "drawer_vol_lbl") and self.drawer_vol_lbl.winfo_exists():
                    self.drawer_vol_lbl.config(text=f"🔊 Vol {shown_vol}%")
                self._draw_seek_bar(el_ms, dur_ms)
        else:
            self.play_btn.config(text="▶")
            status_txt = self.mgr.status_hint or "Paused"
            self.sub_lbl.config(text=status_txt, fg=self.t["subtext"])
            if self.drawer_open and hasattr(self, "drawer_play_btn") and self.drawer_play_btn.winfo_exists():
                self.drawer_play_btn.config(text="▶")

        self.title_lbl.config(text=title)
        self.after(90, self._animate)
