import os
import math
import random
import ctypes
import tkinter as tk

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
AUDIO_PATH = os.path.join(BASE_DIR, "lofi_cache", "lofi_music.mp3")

CHAPTERS = [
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

CHAPTER_MS = [((h * 3600 + m * 60 + s) * 1000, title, color) for (h, m, s, title, color) in CHAPTERS]

def _mci(cmd):
    buf = ctypes.create_unicode_buffer(255)
    return ctypes.windll.winmm.mciSendStringW(cmd, buf, 254, 0), buf.value

class LofiMusicManager:
    def __init__(self, root, profile, save_callback):
        self.root = root
        self.profile = profile
        self.save_callback = save_callback
        self.current_idx = random.randrange(len(CHAPTER_MS))
        self.is_playing = False
        self.in_study_mode = False
        self.current_vol = 65
        self._fade_job = None
        self._loop_job = None

    def get_current_chapter(self):
        return CHAPTER_MS[self.current_idx]

    def sync_chapter(self):
        _, pos_s = _mci("status kanaflow_bgm position")
        pos_ms = int(pos_s) if pos_s.isdigit() else 0
        for i, (start_ms, _, _) in enumerate(CHAPTER_MS):
            if pos_ms >= start_ms:
                self.current_idx = i
        return pos_ms

    def get_target_volume(self):
        if not self.profile.get("music_enabled", True):
            return 0
        if self.in_study_mode:
            return 0 if self.profile.get("music_mute_in_study", False) else int(self.profile.get("music_study_vol", 25))
        return int(self.profile.get("music_menu_vol", 65))

    def _apply_mci_volume(self, vol):
        self.current_vol = max(0, min(100, int(vol)))
        scaled = int((self.current_vol / 100.0) * 65535)
        ctypes.windll.winmm.waveOutSetVolume(0, (scaled << 16) | scaled)
        _mci(f"setaudio kanaflow_bgm volume to {self.current_vol * 10}")

    def fade_to_volume(self, target, on_done=None):
        if self._fade_job:
            self.root.after_cancel(self._fade_job)
            self._fade_job = None

        def _step():
            diff = target - self.current_vol
            if abs(diff) <= 5:
                self._apply_mci_volume(target)
                self._fade_job = None
                if on_done:
                    on_done()
                return
            self._apply_mci_volume(self.current_vol + (5 if diff > 0 else -5))
            self._fade_job = self.root.after(35, _step)

        _step()

    def set_study_context(self, is_study):
        self.in_study_mode = is_study
        if not self.profile.get("music_enabled", True):
            return
        target = self.get_target_volume()
        if target == 0 and self.is_playing:
            self.fade_to_volume(0, lambda: (_mci("pause kanaflow_bgm"), setattr(self, "is_playing", False)))
        elif not self.is_playing and target > 0:
            if _mci("status kanaflow_bgm mode")[1] == "paused":
                self.is_playing = True
                _mci("resume kanaflow_bgm")
                self.fade_to_volume(target)
            else:
                self.play_current(fade_in=True)
        else:
            self.fade_to_volume(target)

    def play_current(self, fade_in=True, pick_random=True):
        if not self.profile.get("music_enabled", True) or not os.path.exists(AUDIO_PATH):
            return
        target = self.get_target_volume()
        if target == 0:
            return

        if pick_random:
            self.current_idx = random.choice([i for i in range(len(CHAPTER_MS)) if i != self.current_idx])

        start_ms = CHAPTER_MS[self.current_idx][0]
        _mci("close kanaflow_bgm")
        err, _ = _mci(f'open "{AUDIO_PATH}" type mpegvideo alias kanaflow_bgm')
        if err != 0:
            return

        _mci("set kanaflow_bgm time format milliseconds")
        self._apply_mci_volume(0 if fade_in else target)
        _mci(f"play kanaflow_bgm from {start_ms}")
        self.is_playing = True
        if fade_in:
            self.fade_to_volume(target)
        self._schedule_loop()

    def _schedule_loop(self):
        if self._loop_job:
            self.root.after_cancel(self._loop_job)
        self._loop_job = self.root.after(1500, self._check_loop)

    def _check_loop(self):
        if self.is_playing and _mci("status kanaflow_bgm mode")[1] == "stopped":
            self.current_idx = 0
            self.play_current(fade_in=False, pick_random=False)
            return
        self._schedule_loop()

    def toggle_play_pause(self):
        if self.is_playing:
            self.fade_to_volume(0, lambda: (_mci("pause kanaflow_bgm"), setattr(self, "is_playing", False)))
        else:
            self.profile["music_enabled"] = True
            self.save_callback()
            if _mci("status kanaflow_bgm mode")[1] == "paused":
                self.is_playing = True
                _mci("resume kanaflow_bgm")
                self.fade_to_volume(self.get_target_volume())
            else:
                self.play_current(fade_in=True)

    def next_track(self):
        self.play_current(fade_in=True, pick_random=True)

    def stop_all(self):
        self.is_playing = False
        _mci("close kanaflow_bgm")

class VinylWidget(tk.Frame):
    def __init__(self, parent, music_mgr, theme_dict):
        super().__init__(parent, bg=theme_dict["card"], padx=10, pady=6)
        self.mgr = music_mgr
        self.t = theme_dict
        self.angle = 0

        self.canvas = tk.Canvas(self, width=38, height=38, bg=self.t["card"], highlightthickness=0)
        self.canvas.pack(side="left", padx=(0, 8))

        info = tk.Frame(self, bg=self.t["card"])
        info.pack(side="left", padx=(0, 8))
        self.title_lbl = tk.Label(info, text="Lofi Study Radio", font=("Segoe UI", 9, "bold"), bg=self.t["card"], fg=self.t["fg"], width=25, anchor="w")
        self.title_lbl.pack(anchor="w")
        self.sub_lbl = tk.Label(info, text="Paused", font=("Segoe UI", 8), bg=self.t["card"], fg=self.t["subtext"], anchor="w")
        self.sub_lbl.pack(anchor="w")

        self.play_btn = tk.Button(self, text="▶", font=("Segoe UI", 10, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.toggle_play_pause)
        self.play_btn.pack(side="left", padx=2)
        self.next_btn = tk.Button(self, text="⏭", font=("Segoe UI", 10, "bold"), bg=self.t["btn_bg"], fg=self.t["fg"], relief="flat", width=3, cursor="hand2", command=self.mgr.next_track)
        self.next_btn.pack(side="left", padx=2)
        self._animate()

    def apply_theme(self, theme_dict):
        self.t = theme_dict
        self.config(bg=self.t["card"])
        self.canvas.config(bg=self.t["card"])
        for w in self.winfo_children():
            if isinstance(w, tk.Frame):
                w.config(bg=self.t["card"])
                for sub in w.winfo_children():
                    sub.config(bg=self.t["card"])
        self.title_lbl.config(fg=self.t["fg"])
        self.sub_lbl.config(fg=self.t["subtext"])
        self.play_btn.config(bg=self.t["btn_bg"], fg=self.t["fg"])
        self.next_btn.config(bg=self.t["btn_bg"], fg=self.t["fg"])

    def _animate(self):
        self.canvas.delete("all")
        _, title, color = self.mgr.get_current_chapter()
        self.canvas.create_oval(2, 2, 36, 36, fill="#111118", outline="#383848")
        self.canvas.create_oval(6, 6, 32, 32, outline="#262634")
        for off in (0, 180):
            r = math.radians(self.angle + off)
            self.canvas.create_line(19 + math.cos(r) * 8, 19 + math.sin(r) * 8, 19 + math.cos(r) * 15, 19 + math.sin(r) * 15, fill="#585b70", width=2)
        self.canvas.create_oval(12, 12, 26, 26, fill=color, outline="")
        self.canvas.create_oval(17, 17, 21, 21, fill="#111118", outline="")

        if self.mgr.is_playing:
            pos_ms = self.mgr.sync_chapter()
            _, title, _ = self.mgr.get_current_chapter()
            self.angle = (self.angle + 8) % 360
            self.play_btn.config(text="⏸")
            m, s = divmod(pos_ms // 1000, 60)
            self.sub_lbl.config(text=f"Playing • {m}:{s:02d} • Vol {self.mgr.current_vol}%", fg=self.t["green"])
        else:
            self.play_btn.config(text="▶")
            self.sub_lbl.config(text="Paused", fg=self.t["subtext"])

        self.title_lbl.config(text=title)
        self.after(80, self._animate)