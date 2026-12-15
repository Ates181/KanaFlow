import tkinter as tk
import random
import time
import json
import os
import sys
import ctypes
import wave
import math
import struct
import tempfile
import threading
import subprocess
from datetime import datetime, timedelta
from kana_data import STAGES, CONFUSING_GROUPS, MNEMONICS
from n5_content import N5_KANJI_STAGES
from n5_vocab_full import FULL_N5_VOCAB as N5_VOCABULARY
from n5_reading import N5_SENTENCES, N5_DIALOGUES, N5_CONTEXT_PAIRS, N5_PASSAGES
from n5_grammar import N5_GRAMMAR_STAGES, N5_GRAMMAR_QUIZ
from analytics_ui import render_analytics_view
from furigana_ui import render_furigana_canvas
from music_player import LofiMusicManager, VinylWidget

APP_VERSION = "v1.1.0"
GITHUB_USER = "Ates181"
REPO_NAME = "KanaFlow"

ROMAJI_KANA_MAP = {
    "ichi": "いち", "hito": "ひと", "ni": "に", "futa": "ふた", "san": "さん", "mit": "みつ",
    "yon": "よん", "shi": "し", "go": "ご", "itsu": "いつ", "roku": "ろく", "mut": "むつ",
    "nana": "なな", "shichi": "しち", "hachi": "はち", "yat": "やつ", "kyuu": "きゅう", "kokono": "ここの",
    "juu": "じゅう", "too": "とお", "hyaku": "ひゃく", "sen": "せん", "man": "まん", "en": "えん",
    "nichi": "にち", "hi": "ひ", "getsu": "げつ", "tsuki": "つき", "nen": "ねん", "toshi": "とし",
    "ji": "じ", "toki": "とき", "fun": "ふん", "wa": "わ", "han": "はん", "ima": "いま", "kon": "こん",
    "nani": "なに", "nan": "なん", "ka": "か", "sui": "すい", "mizu": "みず", "moku": "もく", "ki": "き",
    "kin": "きん", "kane": "かね", "do": "ど", "tsuchi": "つち", "yama": "やま", "kawa": "かわ", "gawa": "がわ",
    "ta": "た", "da": "だ", "ten": "てん", "ame": "あめ", "hana": "はな", "sora": "そら", "kuu": "くう",
    "den": "でん", "kuruma": "くるま", "sha": "しゃ", "haru": "はる", "shun": "しゅん", "natsu": "なつ",
    "aki": "あき", "shuu": "しゅう", "fuyu": "ふゆ", "tou": "とう", "kaze": "かぜ", "fuu": "ふう",
    "umi": "うみ", "kai": "かい", "sakana": "さかな", "gyo": "ぎょ", "jin": "じん", "otoko": "おとこ",
    "dan": "だん", "onna": "おんな", "jo": "じょ", "ko": "こ", "chichi": "ちち", "fu": "ふ",
    "haha": "はは", "bo": "ぼ", "tomo": "とも", "yuu": "ゆう", "me": "め", "mimi": "みみ",
    "kuchi": "くち", "kou": "こう", "te": "て", "shu": "しゅ", "ashi": "あし",
    "soku": "そく", "ue": "うえ", "jou": "じょう", "shita": "した", "naka": "なか", "chuu": "ちゅう",
    "soto": "そと", "gai": "がい", "migi": "みぎ", "u": "う", "hidari": "ひだり", "sa": "さ",
    "mae": "まえ", "zen": "ぜん", "ato": "あと", "higashi": "ひがし", "nishi": "にし", "sei": "せい",
    "minami": "みなみ", "kita": "きた", "hoku": "ほく", "shiro": "しろ", "haku": "はく",
    "kuro": "くろ", "koku": "こく", "aka": "あか", "seki": "せき", "ao": "あお", "oo": "おお",
    "dai": "だい", "chii": "ちい", "shou": "しょう", "taka": "たか", "yasu": "やす", "an": "あん",
    "atara": "あたら", "shin": "しん", "furu": "ふる", "naga": "なが", "chou": "ちょう",
    "suku": "すく", "haya": "はや", "sou": "そう", "mei": "めい", "hiro": "ひろ", "mai": "まい",
    "aida": "あいだ", "kan": "かん", "i": "い", "ku": "く", "rai": "らい", "hai": "はい",
    "nyuu": "にゅう", "de": "で", "shutsu": "しゅつ", "ritsu": "りつ", "shoku": "しょく",
    "no": "の", "in": "いん", "mi": "み", "ken": "けん", "bun": "ぶん", "yo": "よ", "doku": "どく",
    "sho": "しょ", "bai": "ばい", "kyuu": "きゅう", "mana": "まな", "gaku": "がく",
    "saki": "さき", "sen": "せん", "kuni": "くに", "kata": "かた", "gen": "げん"
}

def romaji_to_furi(romaji_str):
    parts = [p.strip() for p in romaji_str.split("/")]
    return " ・ ".join(ROMAJI_KANA_MAP.get(p, p) for p in parts)

try:
    import winsound
except ImportError:
    winsound = None

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "kanaflow_profile.json")
MASTERY_THRESHOLD = 2.2
MAX_HISTORY_PER_CHAR = 15

THEMES = {
    "light": {
        "bg": "#f0f2f5", "card": "#ffffff", "fg": "#1e1e2e",
        "btn_bg": "#e4e6eb", "btn_fg": "#1e1e2e", "btn_active": "#d8dadf",
        "accent": "#1e66f5", "green": "#40a02b", "red": "#d20f39",
        "yellow": "#df8e1d", "purple": "#8839ef", "subtext": "#5c5f77"
    },
    "dark": {
        "bg": "#181825", "card": "#242436", "fg": "#cdd6f4",
        "btn_bg": "#313244", "btn_fg": "#ffffff", "btn_active": "#45475a",
        "accent": "#89b4fa", "green": "#a6e3a1", "red": "#f38ba8",
        "yellow": "#f9e2af", "purple": "#cba6f7", "subtext": "#a6adc8"
    },
    "oled": {
        "bg": "#000000", "card": "#0a0a0a", "fg": "#ffffff",
        "btn_bg": "#161616", "btn_fg": "#ffffff", "btn_active": "#262626",
        "accent": "#3b82f6", "green": "#22c55e", "red": "#ef4444",
        "yellow": "#eab308", "purple": "#a855f7", "subtext": "#9ca3af"
    }
}
class KanaFlowApp:
    def __init__(self, root):
        self.root = root
        self.root.title(f"KanaFlow {APP_VERSION} — Complete JLPT N5 Trainer")
        self.root.geometry("1080x780")
        self.root.minsize(940, 700)
        self.root.protocol("WM_DELETE_WINDOW", self.confirm_quit_modal)

        self.profile = self.load_profile()
        self.update_soft_streak()
        self.theme = self.profile.get("theme", "light")
        self.active_tab = "lessons"
        self.hard_mode = tk.BooleanVar(value=False)
        self.reverse_mode = tk.BooleanVar(value=False)
        self.sound_enabled = tk.BooleanVar(value=self.profile.get("sound", True))
        self.auto_update_enabled = tk.BooleanVar(value=self.profile.get("auto_update", False))
        self.sounds = self.generate_soft_sounds()

        self.remote_version = None
        self.update_available = False

        global MASTERY_THRESHOLD
        MASTERY_THRESHOLD = self.profile.get("mastery_threshold", 2.2)

        self.current_char = None
        self.last_char = None
        self.start_time = 0
        self.session_times = []
        self.session_char_times = {}
        self.marked_uncertain = set()
        self.initial_marked_uncertain = set()
        self.toast_label = None
        self._toast_after_id = None
        self.modal_overlay = None

        self.container = tk.Frame(self.root)
        self.container.pack(fill="both", expand=True)

        self.is_fullscreen = self.profile.get("fullscreen", False)
        if self.is_fullscreen:
            self.root.attributes("-fullscreen", True)
        else:
            self.maximize_window()

        self.update_title_bar()
        self.set_app_icon()

        self.root.bind("<F11>", lambda e: self.set_fullscreen_mode(not self.is_fullscreen))
        self.root.bind("<Escape>", lambda e: self.handle_escape())
        self.setup_floating_close_btn()

        self.music = LofiMusicManager(self.root, self.profile, self.save_profile)
        self.vinyl_widget = VinylWidget(self.root, self.music, THEMES[self.theme])
        self.vinyl_widget.place(relx=1.0, rely=1.0, x=-18, y=-18, anchor="se")
        if self.profile.get("music_enabled", True):
            self.root.after(1200, lambda: self.music.play_current(fade_in=True))

        self.root.bind("<Motion>", self.on_mouse_move_top)
        if self.auto_update_enabled.get():
            self.root.after(2000, lambda: self.trigger_in_app_update(silent=True))
        else:
            self.root.after(2000, self.check_update_badge_async)

        self.show_splash_screen()

    def update_soft_streak(self):
        today = datetime.now().strftime("%Y-%m-%d")
        yesterday = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
        last_day = self.profile.get("last_active_date", "")
        streak = self.profile.get("streak", 0)

        if last_day == today:
            return
        elif last_day == yesterday:
            streak += 1
        else:
            streak = 1

        self.profile["streak"] = streak
        self.profile["last_active_date"] = today
        self.save_profile()

    def show_splash_screen(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])

        box = tk.Frame(self.container, bg=t["card"], padx=55, pady=40, highlightbackground=t["accent"], highlightthickness=2)
        box.place(relx=0.5, rely=0.5, anchor="center")

        tk.Label(box, text="あ  ア  漢", font=("Segoe UI", 36, "bold"), bg=t["card"], fg=t["accent"]).pack(pady=(0, 8))
        tk.Label(box, text=f"KanaFlow {APP_VERSION}", font=("Segoe UI", 28, "bold"), bg=t["card"], fg=t["fg"]).pack()
        tk.Label(box, text=f"Complete JLPT N5 Mastery Suite  •  Grammar  •  110 Kanji  •  {len(N5_VOCABULARY)} Words", font=("Segoe UI", 11), bg=t["card"], fg=t["subtext"]).pack(pady=(4, 18))

        bar_bg = tk.Frame(box, bg=t["btn_bg"], width=320, height=8)
        bar_bg.pack()
        bar_bg.pack_propagate(False)
        bar_fill = tk.Frame(bar_bg, bg=t["green"], width=10, height=8)
        bar_fill.pack(side="left")

        status_lbl = tk.Label(box, text="Initializing Kana engine...", font=("Segoe UI", 9, "italic"), bg=t["card"], fg=t["subtext"])
        status_lbl.pack(pady=(10, 0))

        def animate_bar(w=10):
            if w >= 320:
                bar_fill.config(width=320)
                status_lbl.config(text="Ready! Launching KanaFlow...", fg=t["green"])
                def finish_splash():
                    if not self.profile.get("username"):
                        self.show_welcome_screen()
                    else:
                        self.show_dashboard()
                self.root.after(260, finish_splash)
                return

            bar_fill.config(width=w)
            if w < 85:
                status_lbl.config(text="Loading Hiragana, Katakana & 66 Yōon combos...")
            elif w < 175:
                status_lbl.config(text="Indexing 110 N5 Kanji & JLPT N5 Grammar rules...")
            elif w < 260:
                status_lbl.config(text=f"Preparing {len(N5_VOCABULARY)} N5 words & Dokkai passages...")
            else:
                status_lbl.config(text="Loading Lofi Vinyl Player & exam quizzes...")

            step = random.choice([4, 6, 9, 15, 22])
            delay = random.choices([18, 28, 45, 140], weights=[40, 35, 15, 10])[0]
            self.root.after(delay, lambda: animate_bar(min(320, w + step)))

        animate_bar()

    def maximize_window(self):
        try:
            self.root.state("zoomed")
        except Exception:
            self.root.geometry("1200x820")

    def generate_soft_sounds(self):
        def make_wav_file(name, freq, duration_ms, volume=0.22):
            sample_rate = 22050
            n_samples = int(sample_rate * (duration_ms / 1000.0))
            path = os.path.join(tempfile.gettempdir(), f"kanaflow_{name}.wav")
            with wave.open(path, "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sample_rate)
                frames = bytearray()
                for i in range(n_samples):
                    t = i / sample_rate
                    envelope = math.exp(-i / (n_samples * 0.28))
                    val = int(32767 * volume * envelope * math.sin(2 * math.pi * freq * t))
                    frames.extend(struct.pack("<h", val))
                wf.writeframes(bytes(frames))
            return path

        try:
            if not getattr(tk.Button.__init__, "_kanaflow_patched", False):
                orig_btn_init = tk.Button.__init__
                app_ref = self

                def patched_btn_init(btn_self, master=None, **kw):
                    orig_cmd = kw.get("command")
                    if orig_cmd:
                        def wrapped_cmd(*args, **kwargs):
                            app_ref._cmd_played_sound = False
                            res = orig_cmd(*args, **kwargs)
                            if not app_ref._cmd_played_sound:
                                app_ref.play_sound("click")
                            return res
                        kw["command"] = wrapped_cmd
                    orig_btn_init(btn_self, master, **kw)

                patched_btn_init._kanaflow_patched = True
                tk.Button.__init__ = patched_btn_init
            return {
                "click": make_wav_file("click", 520, 45, 0.18),
                "correct": make_wav_file("correct", 784, 110, 0.22),
                "wrong": make_wav_file("wrong", 250, 140, 0.20)
            }
        except Exception:
            return {}

    def play_sound(self, kind="click"):
        if not self.sound_enabled.get() or not winsound:
            return
        self._cmd_played_sound = True
        wav_path = self.sounds.get(kind)
        if wav_path and os.path.exists(wav_path):
            try:
                winsound.PlaySound(wav_path, winsound.SND_FILENAME | winsound.SND_ASYNC)
            except Exception:
                pass
    def confirm_quit_modal(self):
        if self.modal_overlay:
            return
        t = THEMES[self.theme]
        self.play_sound("click")

        self.modal_overlay = tk.Frame(self.root, bg=t["bg"])
        self.modal_overlay.place(relx=0, rely=0, relwidth=1, relheight=1)
        self.sync_floating_btn_bg()

        box = tk.Frame(self.modal_overlay, bg=t["card"], padx=40, pady=30, highlightbackground=t["accent"], highlightthickness=2)
        box.place(relx=0.5, rely=0.5, anchor="center")

        tk.Label(box, text="Are you sure you want to quit?", font=("Segoe UI", 16, "bold"), bg=t["card"], fg=t["fg"]).pack(pady=(0, 8))
        tk.Label(box, text="All your completed progress is saved automatically.", font=("Segoe UI", 10), bg=t["card"], fg=t["subtext"]).pack(pady=(0, 22))

        btns = tk.Frame(box, bg=t["card"])
        btns.pack()

        tk.Button(
            btns, text="Cancel", font=("Segoe UI", 11, "bold"),
            bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=22, pady=8, cursor="hand2",
            command=self.close_quit_modal
        ).pack(side="left", padx=10)

        tk.Button(
            btns, text="Yes, Quit", font=("Segoe UI", 11, "bold"),
            bg=t["red"], fg="#ffffff", relief="flat", padx=22, pady=8, cursor="hand2",
            command=self.quit_cleanly
        ).pack(side="left", padx=10)

    def quit_cleanly(self):
        self.music.stop_all()
        self.root.destroy()

    def close_quit_modal(self):
        if self.modal_overlay:
            self.modal_overlay.destroy()
            self.modal_overlay = None
            self.sync_floating_btn_bg()

    def handle_escape(self):
        if self.modal_overlay:
            self.close_quit_modal()
        elif self.is_fullscreen:
            self.set_fullscreen_mode(False)

    def update_title_bar(self):
        try:
            self.root.update()
            hwnd = ctypes.windll.user32.GetParent(self.root.winfo_id())
            is_dark = 1 if self.theme in ("dark", "oled") else 0
            ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd, 20, ctypes.byref(ctypes.c_int(is_dark)), 4)
        except Exception:
            pass

    def show_toast(self, message, color_key="green", duration=3000):
        t = THEMES[self.theme]
        if self._toast_after_id:
            try:
                self.root.after_cancel(self._toast_after_id)
            except Exception:
                pass
            self._toast_after_id = None
        if self.toast_label:
            try:
                self.toast_label.destroy()
            except Exception:
                pass
        fg_c = "#1e1e2e" if color_key in ("green", "yellow") else "#ffffff"
        self.toast_label = tk.Label(
            self.root, text=message, font=("Segoe UI", 11, "bold"),
            bg=t[color_key], fg=fg_c, padx=22, pady=10
        )
        self.toast_label.place(relx=0.5, y=68, anchor="n")
        self.toast_label.lift()
        self._toast_after_id = self.root.after(duration, self.hide_toast)

    def hide_toast(self):
        self._toast_after_id = None
        if self.toast_label:
            try:
                self.toast_label.destroy()
            except Exception:
                pass
            self.toast_label = None

    def show_transition_screen(self, title, subtitle, btn_text, next_cmd, accent_key="green", extra_btn=None):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        card = tk.Frame(self.container, bg=t["card"], padx=45, pady=35)
        card.place(relx=0.5, rely=0.52, anchor="center")

        tk.Label(card, text=title, font=("Segoe UI", 22, "bold"), bg=t["card"], fg=t[accent_key]).pack(pady=(0, 10))
        tk.Label(card, text=subtitle, font=("Segoe UI", 12), bg=t["card"], fg=t["fg"], justify="center").pack(pady=(0, 25))

        btn_box = tk.Frame(card, bg=t["card"])
        btn_box.pack()

        if extra_btn:
            ex_txt, ex_cmd = extra_btn
            tk.Button(
                btn_box, text=ex_txt, font=("Segoe UI", 12, "bold"),
                bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=20, pady=12, cursor="hand2",
                command=ex_cmd
            ).pack(side="left", padx=8)

        fg_btn = "#1e1e2e" if accent_key in ("green", "yellow") else "#ffffff"
        tk.Button(
            btn_box, text=btn_text, font=("Segoe UI", 13, "bold"),
            bg=t[accent_key], fg=fg_btn, relief="flat", padx=26, pady=12, cursor="hand2",
            command=next_cmd
        ).pack(side="left", padx=8)
    def set_app_icon(self):
        try:
            icon_path = os.path.join(BASE_DIR, "icon.png")
            if not os.path.exists(icon_path):
                return
            raw = tk.PhotoImage(file=icon_path)
            factor = max(1, raw.width() // 64)
            small = raw.subsample(factor, factor)
            w, h = small.width(), small.height()
            rounded = tk.PhotoImage(width=w, height=h)
            radius = int(w * 0.24)
            for y in range(h):
                for x in range(w):
                    dx = max(radius - x, 0, x - (w - 1 - radius))
                    dy = max(radius - y, 0, y - (h - 1 - radius))
                    if dx * dx + dy * dy <= radius * radius:
                        r, g, b = small.get(x, y)
                        rounded.put(f"#{r:02x}{g:02x}{b:02x}", (x, y))
            self.root.iconphoto(True, rounded)
            self._app_icon = rounded
        except Exception:
            pass

    def load_brush_icon(self, names, size=32, fallback_color="#ef4444", is_minus=False):
        for fname in names:
            path = os.path.join(BASE_DIR, fname)
            if os.path.exists(path):
                try:
                    raw = tk.PhotoImage(file=path)
                    if raw.width() > size:
                        factor = max(1, round(raw.width() / size))
                        return raw.subsample(factor, factor)
                    return raw
                except Exception:
                    pass

        scale = 8
        big_size = size * scale
        big = tk.PhotoImage(width=big_size, height=big_size)
        r = big_size / 2.0
        cx, cy = r - 0.5, r - 0.5
        for y in range(big_size):
            for x in range(big_size):
                if (x - cx) ** 2 + (y - cy) ** 2 <= (r - 4) ** 2:
                    dx, dy = abs(x - cx), abs(y - cy)
                    if is_minus:
                        if dy <= 6.5 and dx <= r * 0.45:
                            big.put("#ffffff", (x, y))
                        else:
                            big.put(fallback_color, (x, y))
                    else:
                        if abs(dx - dy) <= 9.0 and dx <= r * 0.40:
                            big.put("#ffffff", (x, y))
                        else:
                            big.put(fallback_color, (x, y))
        return big.subsample(scale, scale)

    def minimize_app(self):
        self.play_sound("click")
        if getattr(self, "_close_anim_job", None):
            try:
                self.root.after_cancel(self._close_anim_job)
            except Exception:
                pass
            self._close_anim_job = None
        self.close_btn_visible = False
        self.close_btn_y = -45.0
        self._close_target_y = -45.0
        self.close_btn.place_forget()
        self.min_btn.place_forget()
        if self.is_fullscreen:
            self.root.attributes("-fullscreen", False)
            self.root.iconify()
            self.root.bind("<Map>", self.restore_fullscreen_on_unminimize)
        else:
            self.root.iconify()

    def restore_fullscreen_on_unminimize(self, event):
        if event.widget == self.root and self.is_fullscreen:
            self.root.unbind("<Map>")
            self.root.attributes("-fullscreen", True)

    def setup_floating_close_btn(self):
        self.close_btn_y = -45.0
        self._close_target_y = -45.0
        self._close_anim_job = None
        self.close_btn_visible = False
        self.close_img = self.load_brush_icon(("close.png", "close.png.png"), 28, "#ef4444", False)
        self.min_img = self.load_brush_icon(("minimize.png", "minimize.png.png"), 32, "#eab308", True)

        self.close_btn = tk.Label(self.root, image=self.close_img, bd=0, bg=THEMES[self.theme]["card"], cursor="hand2")
        self.close_btn.bind("<Button-1>", lambda e: self.confirm_quit_modal())

        self.min_btn = tk.Label(self.root, image=self.min_img, bd=0, bg=THEMES[self.theme]["card"], cursor="hand2")
        self.min_btn.bind("<Button-1>", lambda e: self.minimize_app())

    def animate_close_btn(self, target_y):
        if getattr(self, "_close_anim_job", None):
            try:
                self.root.after_cancel(self._close_anim_job)
            except Exception:
                pass
            self._close_anim_job = None

        self._close_target_y = float(target_y)

        def _step_anim():
            self._close_anim_job = None
            tgt = self._close_target_y
            if abs(self.close_btn_y - tgt) <= 4.0:
                self.close_btn_y = tgt
                if tgt < 0:
                    self.close_btn.place_forget()
                    self.min_btn.place_forget()
                else:
                    self.close_btn.place(relx=1.0, x=-16, y=int(tgt), anchor="ne")
                    self.min_btn.place(relx=1.0, x=-56, y=int(tgt) - 2, anchor="ne")
                    self.close_btn.lift()
                    self.min_btn.lift()
                return
            step = 5.0 if tgt > self.close_btn_y else -5.0
            self.close_btn_y += step
            self.close_btn.place(relx=1.0, x=-16, y=int(self.close_btn_y), anchor="ne")
            self.min_btn.place(relx=1.0, x=-56, y=int(self.close_btn_y) - 2, anchor="ne")
            self.close_btn.lift()
            self.min_btn.lift()
            self._close_anim_job = self.root.after(15, _step_anim)

        _step_anim()

    def sync_floating_btn_bg(self):
        if not hasattr(self, "close_btn"):
            return
        t = THEMES[self.theme]
        if self.modal_overlay:
            icon_bg = t["bg"]
        else:
            has_header = any(
                isinstance(w, tk.Frame) and w.cget("bg") == t["card"] and w.winfo_y() == 0
                for w in self.container.winfo_children()
            )
            icon_bg = t["card"] if has_header else t["bg"]
        self.close_btn.config(bg=icon_bg)
        self.min_btn.config(bg=icon_bg)

    def on_mouse_move_top(self, event):
        if not self.is_fullscreen:
            return
        try:
            rx = self.root.winfo_pointerx() - self.root.winfo_rootx()
            ry = self.root.winfo_pointery() - self.root.winfo_rooty()
            w = max(1, self.root.winfo_width())
        except Exception:
            return

        over_btn = event.widget in (self.close_btn, self.min_btn)
        if not self.close_btn_visible:
            if (ry <= 34 and rx >= w - 135) or over_btn:
                self.close_btn_visible = True
                self.sync_floating_btn_bg()
                self.animate_close_btn(12)
        else:
            if not over_btn and (ry > 78 or rx < w - 175):
                self.close_btn_visible = False
                self.animate_close_btn(-45)

    def set_fullscreen_mode(self, state):
        self.is_fullscreen = state
        self.profile["fullscreen"] = state
        self.save_profile()
        self.root.attributes("-fullscreen", state)
        if not state:
            if getattr(self, "_close_anim_job", None):
                try:
                    self.root.after_cancel(self._close_anim_job)
                except Exception:
                    pass
                self._close_anim_job = None
            self.close_btn_visible = False
            self.close_btn_y = -45.0
            self._close_target_y = -45.0
            self.close_btn.place_forget()
            self.min_btn.place_forget()
            self.maximize_window()
            self.root.after(60, self.update_title_bar)
            self.root.after(200, self.update_title_bar)
        if self.active_tab == "settings":
            self.show_dashboard()

    def load_profile(self):
        defaults = {
            "username": "", "theme": "light", "fullscreen": False, "sound": True,
            "auto_update": False, "music_enabled": True, "music_mute_in_study": False,
            "music_menu_vol": 80, "music_study_vol": 35,
            "streak": 1, "last_active_date": "",
            "mastery_threshold": 2.2, "unlocked_stages": [0, 5], "learned_chars": [],
            "stats": {}, "kanji_mastered": [], "vocab_mastered": [],
            "grammar_mastered": [], "grammar_progress": {},
            "sentences_mastered": [], "dialogues_mastered": [],
            "context_mastered": [], "passages_mastered": [], "history": []
        }
        if os.path.exists(DATA_FILE):
            try:
                with open(DATA_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                if isinstance(data, dict):
                    for k, v in defaults.items():
                        data.setdefault(k, list(v) if isinstance(v, list) else (dict(v) if isinstance(v, dict) else v))
                    unlocked = sorted(set(data.get("unlocked_stages") or []))
                    if not unlocked:
                        unlocked = [0, 5]
                    elif 4 in unlocked and 3 not in unlocked and 5 not in unlocked:
                        # Migrate legacy Stage 5 (index 4) unlock error to Stage 6 (Katakana Basics 1/3, index 5)
                        unlocked = sorted(set((5 if x == 4 else x) for x in unlocked))
                    data["unlocked_stages"] = unlocked
                    return data
            except Exception:
                pass
        return defaults

    def save_profile(self):
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(self.profile, f, ensure_ascii=False, indent=4)

    def clear_ui(self):
        for k in ("1", "2", "3", "4", "<Return>"):
            try:
                self.root.unbind(k)
            except Exception:
                pass
        for w in self.container.winfo_children():
            w.destroy()
        self.root.after(10, self.sync_floating_btn_bg)

    def is_char_learned(self, ch):
        if ch in self.profile.get("learned_chars", []):
            return True
        s = self.profile["stats"].get(ch, {"times": []})
        times = s["times"]
        return len(times) >= 2 and (sum(times[-3:]) / len(times[-3:])) <= MASTERY_THRESHOLD

    def get_all_percentages(self):
        h_tot, h_mas, k_tot, k_mas = 0, 0, 0, 0
        for st in STAGES:
            for ch in st["chars"]:
                mastered = self.is_char_learned(ch)
                if st["type"] == "hiragana":
                    h_tot += 1
                    if mastered:
                        h_mas += 1
                else:
                    k_tot += 1
                    if mastered:
                        k_mas += 1

        total_kanji = sum(len(ks["items"]) for ks in N5_KANJI_STAGES)
        kanji_mas = len(self.profile.get("kanji_mastered", []))
        total_vocab = len(N5_VOCABULARY)
        vocab_mas = len(self.profile.get("vocab_mastered", []))

        return (
            int((h_mas / h_tot) * 100),
            int((k_mas / k_tot) * 100),
            int((kanji_mas / total_kanji) * 100) if total_kanji else 0,
            int((vocab_mas / total_vocab) * 100) if total_vocab else 0
        )

    def get_n5_extra_percentages(self):
        gram_tot = len(N5_GRAMMAR_QUIZ)
        gram_mas = len(self.profile.get("grammar_mastered", []))
        read_tot = len(N5_SENTENCES) + len(N5_DIALOGUES) + len(N5_CONTEXT_PAIRS) + len(N5_PASSAGES)
        read_mas = (
            len(self.profile.get("sentences_mastered", []))
            + len(self.profile.get("dialogues_mastered", []))
            + len(self.profile.get("context_mastered", []))
            + len(self.profile.get("passages_mastered", []))
        )
        return (
            int((gram_mas / gram_tot) * 100) if gram_tot else 0,
            int((read_mas / read_tot) * 100) if read_tot else 0
        )

    def show_welcome_screen(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])

        card = tk.Frame(self.container, bg=t["card"], padx=40, pady=30)
        card.place(relx=0.5, rely=0.5, anchor="center")

        tk.Label(card, text="Welcome to KanaFlow (JLPT N5)", font=("Segoe UI", 22, "bold"), bg=t["card"], fg=t["fg"]).pack(pady=(0, 5))
        tk.Label(card, text="Customize your starting level for Hiragana & Katakana:", font=("Segoe UI", 11), bg=t["card"], fg=t["subtext"]).pack(pady=(0, 15))

        tk.Label(card, text="Your Name:", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w")
        name_entry = tk.Entry(card, font=("Segoe UI", 13), width=30, bg=t["btn_bg"], fg=t["fg"], insertbackground=t["fg"], relief="flat")
        name_entry.pack(ipady=6, pady=(4, 15))
        name_entry.focus()

        hira_var = tk.IntVar(value=0)
        kata_var = tk.IntVar(value=0)

        tk.Label(card, text="How much Hiragana do you already know?", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["accent"]).pack(anchor="w")
        h_opts = [("None (Start from scratch)", 0), ("First 15 chars (a - so)", 1), ("First 30 chars (a - ho)", 2), ("All 46 basic Hiragana", 3)]
        for txt, val in h_opts:
            tk.Radiobutton(card, text=txt, variable=hira_var, value=val, bg=t["card"], fg=t["fg"], selectcolor=t["btn_bg"], activebackground=t["card"]).pack(anchor="w")

        tk.Label(card, text="How much Katakana do you already know?", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["yellow"]).pack(anchor="w", pady=(12, 0))
        k_opts = [("None (Start from scratch)", 0), ("First 15 chars (a - so)", 1), ("First 30 chars (a - ho)", 2), ("All 46 basic Katakana", 3)]
        for txt, val in k_opts:
            tk.Radiobutton(card, text=txt, variable=kata_var, value=val, bg=t["card"], fg=t["fg"], selectcolor=t["btn_bg"], activebackground=t["card"]).pack(anchor="w")

        def finish_setup():
            name = name_entry.get().strip()
            if not name:
                self.show_toast("Please enter your name first.", "red")
                return
            unlocked = {0, 5}
            learned = set()
            for i in range(hira_var.get()):
                for ch in STAGES[i]["chars"]:
                    learned.add(ch)
            for i in range(hira_var.get() + 1):
                if i <= 4:
                    unlocked.add(i)
            for j in range(kata_var.get()):
                for ch in STAGES[j + 5]["chars"]:
                    learned.add(ch)
            for j in range(kata_var.get() + 1):
                if j + 5 <= 9:
                    unlocked.add(j + 5)

            self.profile["username"] = name
            self.profile["unlocked_stages"] = sorted(list(unlocked))
            self.profile["learned_chars"] = list(learned)
            self.save_profile()
            self.show_dashboard()

        tk.Button(
            card, text="Create Profile & Begin →", font=("Segoe UI", 12, "bold"),
            bg=t["accent"], fg="#ffffff", relief="flat", padx=25, pady=10, cursor="hand2", command=finish_setup
        ).pack(pady=(20, 5))
    def build_top_header(self, back_cmd=None):
        t = THEMES[self.theme]
        header = tk.Frame(self.container, bg=t["card"], pady=12, padx=20)
        header.pack(fill="x")

        if back_cmd:
            right_pad = 105 if self.is_fullscreen else 0
            tk.Button(header, text="← Menu", font=("Segoe UI", 10, "bold"), bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=12, pady=4, cursor="hand2", command=back_cmd).pack(side="right", padx=(0, right_pad))
        self.root.after(10, self.sync_floating_btn_bg)

        h_pct, k_pct, kj_pct, vc_pct = self.get_all_percentages()
        gr_pct, rd_pct = self.get_n5_extra_percentages()
        streak_days = self.profile.get("streak", 1)

        tk.Label(header, text=f"KanaFlow  |  {self.profile['username']}", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["accent"]).pack(side="left")

        ver_txt = f"⬆️ {self.remote_version} Available" if self.update_available and self.remote_version else f"✨ {APP_VERSION}"
        ver_fg = t["yellow"] if self.update_available else t["green"]
        tk.Button(
            header, text=ver_txt, font=("Segoe UI", 8, "bold"),
            bg=t["btn_bg"], fg=ver_fg, relief="flat", padx=8, pady=3, cursor="hand2",
            command=lambda: self.trigger_in_app_update(silent=False)
        ).pack(side="left", padx=(8, 4))

        badges = tk.Frame(header, bg=t["card"])
        badges.pack(side="left", padx=6)
        tk.Label(badges, text=f"🔥 {streak_days}d", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["yellow"], padx=6, pady=3).pack(side="left", padx=2)
        tk.Label(badges, text=f"Hira {h_pct}%", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["green"], padx=6, pady=3).pack(side="left", padx=2)
        tk.Label(badges, text=f"Kata {k_pct}%", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["yellow"], padx=6, pady=3).pack(side="left", padx=2)
        tk.Label(badges, text=f"Kanji {kj_pct}%", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["purple"], padx=6, pady=3).pack(side="left", padx=2)
        tk.Label(badges, text=f"Vocab {vc_pct}%", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["accent"], padx=6, pady=3).pack(side="left", padx=2)
        tk.Label(badges, text=f"Gram {gr_pct}%", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["green"], padx=6, pady=3).pack(side="left", padx=2)
        tk.Label(badges, text=f"Read {rd_pct}%", font=("Segoe UI", 8, "bold"), bg=t["btn_bg"], fg=t["accent"], padx=6, pady=3).pack(side="left", padx=2)

    def switch_tab(self, tab_name):
        self.play_sound("click")
        self.active_tab = tab_name
        self.show_dashboard()

    def show_dashboard(self):
        self.music.set_study_context(False)
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header()

        nav_bar = tk.Frame(self.container, bg=t["bg"])
        nav_bar.pack(fill="x", padx=35, pady=(12, 8))

        tabs = [
            ("lessons", "📖 Kana (10)"),
            ("words", f"🎌 Vocab ({len(N5_VOCABULARY)})"),
            ("grammar", "📐 Grammar (N5)"),
            ("kanji", "🈳 Kanji (110)"),
            ("reading", "💬 Reading & Exam"),
            ("mixed", "🌀 Speed Drill"),
            ("guide", "🧭 Study Guide"),
            ("settings", "⚙️ Settings")
        ]
        for key, label in tabs:
            is_active = self.active_tab == key
            tk.Button(
                nav_bar, text=label, font=("Segoe UI", 9, "bold"),
                bg=t["accent"] if is_active else t["card"],
                fg="#ffffff" if is_active else t["subtext"],
                relief="flat", padx=9, pady=7, cursor="hand2",
                command=lambda k=key: self.switch_tab(k)
            ).pack(side="left", padx=(0, 4))

        if self.active_tab == "lessons":
            self.render_lessons_tab(t)
        elif self.active_tab == "words":
            self.render_words_tab(t)
        elif self.active_tab == "grammar":
            self.render_grammar_tab(t)
        elif self.active_tab == "kanji":
            self.render_kanji_tab(t)
        elif self.active_tab == "reading":
            self.render_reading_tab(t)
        elif self.active_tab == "mixed":
            self.render_mixed_tab(t)
        elif self.active_tab == "guide":
            self.render_guide_tab(t)
        else:
            self.render_settings_tab(t)

    def render_lessons_tab(self, t):
        unlocked = self.profile.get("unlocked_stages", [0, 5])
        tk.Label(
            self.container,
            text=f"💡 Start from scratch with Stage 1 (Hiragana) & Stage 6 (Katakana). Master chars under {MASTERY_THRESHOLD}s or finish lessons to unlock the next stages.",
            font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["accent"], padx=14, pady=5
        ).pack(fill="x", padx=35, pady=(0, 4))

        stages_frame = tk.Frame(self.container, bg=t["bg"])
        stages_frame.pack(padx=35, fill="x", pady=2)

        for idx, st in enumerate(STAGES):
            if idx == 0:
                tk.Label(stages_frame, text="🌸 Track A: Hiragana Path (Stages 1–5)", font=("Segoe UI", 9, "bold"), bg=t["bg"], fg=t["green"], anchor="w").pack(fill="x", pady=(2, 1))
            elif idx == 5:
                tk.Label(stages_frame, text="⚡ Track B: Katakana Path (Stages 6–10)", font=("Segoe UI", 9, "bold"), bg=t["bg"], fg=t["yellow"], anchor="w").pack(fill="x", pady=(6, 1))

            is_open = idx in unlocked
            bg_c = t["card"] if is_open else t["btn_bg"]
            fg_c = t["fg"] if is_open else t["subtext"]

            row = tk.Frame(stages_frame, bg=bg_c, padx=14, pady=4)
            row.pack(fill="x", pady=2)
            tk.Label(row, text=f"{st['title']}  ({len(st['chars'])} chars)", font=("Segoe UI", 10, "bold"), bg=bg_c, fg=fg_c).pack(side="left")

            if is_open:
                tk.Button(
                    row, text="⚡ Speed Drill", font=("Segoe UI", 9, "bold"),
                    bg=t["green"], fg="#1e1e2e", relief="flat", padx=10, pady=2, cursor="hand2",
                    command=lambda s=idx: self.show_mark_uncertain_screen(s)
                ).pack(side="right", padx=4)
                tk.Button(
                    row, text="📖 Learn Lesson", font=("Segoe UI", 9, "bold"),
                    bg=t["accent"], fg="#ffffff", relief="flat", padx=10, pady=2, cursor="hand2",
                    command=lambda s=idx: self.start_lesson(s)
                ).pack(side="right", padx=4)
            else:
                tk.Button(
                    row, text="🔓 Unlock Now", font=("Segoe UI", 9, "bold"),
                    bg=t["btn_active"], fg=t["yellow"], relief="flat", padx=10, pady=2, cursor="hand2",
                    command=lambda s=idx: self.manual_unlock_stage(s)
                ).pack(side="right", padx=4)
                tk.Label(row, text="LOCKED 🔒", font=("Segoe UI", 9, "bold"), bg=bg_c, fg=t["subtext"]).pack(side="right", padx=8)

    def manual_unlock_stage(self, stage_idx):
        unlocked = self.profile.setdefault("unlocked_stages", [0, 5])
        if stage_idx not in unlocked:
            unlocked.append(stage_idx)
            self.save_profile()
            self.show_dashboard()

    def get_unlocked_words(self, filter_type="hiragana"):
        unlocked = self.profile.get("unlocked_stages", [0, 5])
        if filter_type == "all":
            return [w for w in N5_VOCABULARY if w["req_stage"] in unlocked]
        return [w for w in N5_VOCABULARY if w["req_stage"] in unlocked and w["type"] == filter_type]

    def render_words_tab(self, t):
        card = tk.Frame(self.container, bg=t["card"], padx=35, pady=28)
        card.pack(padx=35, pady=15, fill="x")

        if not hasattr(self, "vocab_reverse"):
            self.vocab_reverse = tk.BooleanVar(value=False)

        h_words = self.get_unlocked_words("hiragana")
        k_words = self.get_unlocked_words("katakana")
        all_unlocked = self.get_unlocked_words("all")
        tot_h = sum(1 for w in N5_VOCABULARY if w["type"] == "hiragana")
        tot_k = sum(1 for w in N5_VOCABULARY if w["type"] == "katakana")
        vc_done = len(self.profile.get("vocab_mastered", []))

        tk.Label(card, text=f"JLPT N5 Complete Vocabulary Trainer ({tot_h + tot_k} Core Words)", font=("Segoe UI", 18, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w")
        tk.Label(
            card,
            text=(
                f"Currently Unlocked: {len(h_words)} / {tot_h} Hiragana Words  •  {len(k_words)} / {tot_k} Katakana Words\n"
                f"Mastered So Far: {vc_done} / {tot_h + tot_k} words (Unlocks automatically as you progress through Kana stages!)"
            ),
            font=("Segoe UI", 11), bg=t["card"], fg=t["subtext"], justify="left"
        ).pack(anchor="w", pady=(6, 14))

        tk.Checkbutton(
            card,
            text="🔄 Reverse Recall Mode (Show English Meaning → Pick the Japanese Word)",
            variable=self.vocab_reverse,
            font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["accent"],
            selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2"
        ).pack(anchor="w", pady=(0, 18))

        btn_row = tk.Frame(card, bg=t["card"])
        btn_row.pack(anchor="w")

        tk.Button(
            btn_row, text=f"🌸 Hiragana Words ({len(h_words)}) ▶", font=("Segoe UI", 11, "bold"),
            bg=t["green"], fg="#1e1e2e", relief="flat", padx=18, pady=10, cursor="hand2",
            command=lambda: self.start_word_practice("hiragana")
        ).pack(side="left", padx=(0, 10))

        tk.Button(
            btn_row, text=f"⚡ Katakana Words ({len(k_words)}) ▶", font=("Segoe UI", 11, "bold"),
            bg=t["yellow"] if k_words else t["btn_bg"],
            fg="#1e1e2e" if k_words else t["subtext"],
            relief="flat", padx=18, pady=10, cursor="hand2",
            command=lambda: self.start_word_practice("katakana")
        ).pack(side="left", padx=(0, 10))

        tk.Button(
            btn_row, text=f"🔀 Mix All Unlocked ({len(all_unlocked)}) ▶", font=("Segoe UI", 11, "bold"),
            bg=t["accent"], fg="#ffffff", relief="flat", padx=18, pady=10, cursor="hand2",
            command=lambda: self.start_word_practice("all")
        ).pack(side="left")

    def render_grammar_tab(self, t):
        g_mastered = len(self.profile.get("grammar_mastered", []))
        total_q = len(N5_GRAMMAR_QUIZ)

        banner = tk.Frame(self.container, bg=t["card"], padx=20, pady=10)
        banner.pack(fill="x", padx=35, pady=(0, 8))

        tk.Label(
            banner,
            text=f"📐 JLPT N5 Grammar & Particles  •  Exam Quiz Progress: {g_mastered} / {total_q} Mastered",
            font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["accent"]
        ).pack(side="left")

        tk.Button(
            banner, text=f"🎯 Particle & Grammar Exam Quiz ({total_q} Qs) ▶", font=("Segoe UI", 10, "bold"),
            bg=t["green"], fg="#1e1e2e", relief="flat", padx=16, pady=6, cursor="hand2",
            command=self.start_grammar_quiz
        ).pack(side="right")

        frame = tk.Frame(self.container, bg=t["bg"])
        frame.pack(padx=35, fill="x")

        g_prog = self.profile.get("grammar_progress", {})
        for idx, g_stage in enumerate(N5_GRAMMAR_STAGES):
            row = tk.Frame(frame, bg=t["card"], padx=20, pady=10)
            row.pack(fill="x", pady=4)

            done_pts = g_prog.get(str(idx), 0)
            tot_pts = len(g_stage["items"])
            status_txt = "✓ Completed" if done_pts >= tot_pts else f"{done_pts}/{tot_pts} studied"

            tk.Label(row, text=g_stage["title"], font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["fg"]).pack(side="left")
            tk.Button(
                row, text="📖 Study Grammar ▶", font=("Segoe UI", 10, "bold"),
                bg=t["accent"], fg="#ffffff", relief="flat", padx=14, pady=5, cursor="hand2",
                command=lambda s=idx: self.start_grammar_lesson(s)
            ).pack(side="right", padx=4)
            tk.Label(row, text=status_txt, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["green"] if done_pts >= tot_pts else t["subtext"]).pack(side="right", padx=12)

    def start_grammar_lesson(self, g_idx):
        self.music.set_study_context(True)
        self.g_stage_idx = g_idx
        self.g_items = N5_GRAMMAR_STAGES[g_idx]["items"]
        self.g_item_idx = 0
        if not hasattr(self, "show_furigana"):
            self.show_furigana = self.profile.get("furigana", True)
        self.render_grammar_card()

    def toggle_grammar_furigana(self):
        self.play_sound("click")
        self.show_furigana = not self.show_furigana
        self.profile["furigana"] = self.show_furigana
        self.save_profile()
        self.render_grammar_card()

    def render_grammar_card(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        stage = N5_GRAMMAR_STAGES[self.g_stage_idx]
        item = self.g_items[self.g_item_idx]

        top_row = tk.Frame(self.container, bg=t["bg"])
        top_row.pack(pady=(12, 4))
        tk.Label(
            top_row,
            text=f"{stage['title']}   ({self.g_item_idx + 1} / {len(self.g_items)})",
            font=("Segoe UI", 13, "bold"), bg=t["bg"], fg=t["accent"]
        ).pack(side="left", padx=10)

        furi_txt = "🔤 Furigana: ON" if self.show_furigana else "🔤 Furigana: OFF"
        tk.Button(
            top_row, text=furi_txt, font=("Segoe UI", 9, "bold"),
            bg=t["accent"] if self.show_furigana else t["btn_bg"],
            fg="#ffffff" if self.show_furigana else t["fg"],
            relief="flat", padx=10, pady=4, cursor="hand2",
            command=self.toggle_grammar_furigana
        ).pack(side="left", padx=6)

        card = tk.Frame(self.container, bg=t["card"], padx=32, pady=22, width=820)
        card.pack(pady=6)

        tk.Label(card, text=item["pattern"], font=("Segoe UI", 22, "bold"), bg=t["card"], fg=t["green"]).pack(anchor="w")
        tk.Label(card, text=item["title"], font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["purple"]).pack(anchor="w", pady=(2, 10))
        tk.Label(card, text=item["explanation"], font=("Segoe UI", 11), bg=t["card"], fg=t["fg"], wraplength=750, justify="left").pack(anchor="w", pady=(0, 12))

        tk.Frame(card, bg=t["btn_bg"], height=2).pack(fill="x", pady=6)
        tk.Label(card, text="Example:", font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["subtext"]).pack(anchor="w", pady=(4, 0))
        f_canvas = render_furigana_canvas(card, [item["example_jp"]], t, show_furigana=self.show_furigana, font_size=18, max_width=750, align="left")
        f_canvas.pack(anchor="w")
        tk.Label(card, text=f"{item['example_romaji']}   —   {item['example_en']}", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["accent"], wraplength=750, justify="left").pack(anchor="w", pady=(4, 10))
        tk.Label(card, text=f"💡 Exam Tip: {item['tip']}", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["yellow"], wraplength=750, justify="left").pack(anchor="w")

        nav = tk.Frame(self.container, bg=t["bg"])
        nav.pack(pady=14)
        if self.g_item_idx > 0:
            tk.Button(nav, text="← Previous", font=("Segoe UI", 11, "bold"), bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=18, pady=8, cursor="hand2", command=lambda: self.step_grammar_card(-1)).pack(side="left", padx=10)
        if self.g_item_idx + 1 < len(self.g_items):
            tk.Button(nav, text="Next Rule →", font=("Segoe UI", 11, "bold"), bg=t["accent"], fg="#ffffff", relief="flat", padx=22, pady=8, cursor="hand2", command=lambda: self.step_grammar_card(1)).pack(side="left", padx=10)
        else:
            tk.Button(nav, text="✓ Complete Grammar Stage & Practice Quiz ▶", font=("Segoe UI", 11, "bold"), bg=t["green"], fg="#1e1e2e", relief="flat", padx=22, pady=9, cursor="hand2", command=self.finish_grammar_stage).pack(side="left", padx=10)

    def step_grammar_card(self, delta):
        self.g_item_idx += delta
        self.render_grammar_card()

    def finish_grammar_stage(self):
        g_prog = self.profile.setdefault("grammar_progress", {})
        g_prog[str(self.g_stage_idx)] = len(self.g_items)
        self.save_profile()
        self.show_transition_screen(
            "Grammar Stage Completed! 🎉",
            f"You reviewed all patterns in {N5_GRAMMAR_STAGES[self.g_stage_idx]['title']}.\nReady to test your skills on the JLPT N5 Particle & Grammar Exam Quiz?",
            "Start Exam Quiz 🎯",
            self.start_grammar_quiz,
            "green",
            extra_btn=("Back to Menu", self.show_dashboard)
        )

    def start_grammar_quiz(self):
        self.music.set_study_context(True)
        self.gq_pool = list(enumerate(N5_GRAMMAR_QUIZ))
        random.shuffle(self.gq_pool)
        self.gq_idx = 0
        self.gq_score = 0
        self.gq_answered = False
        if not hasattr(self, "show_furigana"):
            self.show_furigana = self.profile.get("furigana", True)
        self.render_grammar_quiz_ui()

    def toggle_gq_furigana(self):
        self.play_sound("click")
        self.show_furigana = not self.show_furigana
        self.profile["furigana"] = self.show_furigana
        self.save_profile()
        self.render_grammar_quiz_ui()

    def render_grammar_quiz_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        q_orig_idx, q_item = self.gq_pool[self.gq_idx]
        total = len(self.gq_pool)

        top_bar = tk.Frame(self.container, bg=t["bg"])
        top_bar.pack(pady=(12, 6))
        tk.Label(
            top_bar,
            text=f"🎯 JLPT N5 Grammar & Particle Quiz   •   Question {self.gq_idx + 1} / {total}   •   Score: {self.gq_score}",
            font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["accent"], padx=16, pady=6
        ).pack(side="left", padx=8)

        furi_txt = "🔤 Furigana: ON" if self.show_furigana else "🔤 Furigana: OFF"
        tk.Button(
            top_bar, text=furi_txt, font=("Segoe UI", 9, "bold"),
            bg=t["accent"] if self.show_furigana else t["btn_bg"],
            fg="#ffffff" if self.show_furigana else t["fg"],
            relief="flat", padx=10, pady=5, cursor="hand2",
            command=self.toggle_gq_furigana
        ).pack(side="left", padx=4)

        card = tk.Frame(self.container, bg=t["card"], padx=30, pady=18, width=820)
        card.pack(pady=6)

        f_canvas = render_furigana_canvas(card, [q_item["jp"]], t, show_furigana=self.show_furigana, font_size=21, max_width=760, align="center")
        f_canvas.pack(pady=(4, 6))
        tk.Label(card, text=f"Meaning: {q_item['en']}", font=("Segoe UI", 11, "italic"), bg=t["card"], fg=t["subtext"]).pack()

        opts = list(q_item["options"])
        if not self.gq_answered:
            random.shuffle(opts)
            self._gq_current_opts = opts
        else:
            opts = self._gq_current_opts

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=10)

        self.gq_buttons = []
        for i, opt in enumerate(opts):
            bg_c = t["btn_bg"]
            fg_c = t["btn_fg"]
            if self.gq_answered:
                if opt == q_item["answer"]:
                    bg_c, fg_c = t["green"], "#1e1e2e"
                elif opt == getattr(self, "_gq_picked", None):
                    bg_c, fg_c = t["red"], "#ffffff"
            btn = tk.Button(
                grid, text=f"{i + 1}.  {opt}", font=("Segoe UI", 13, "bold"), width=24, height=2,
                bg=bg_c, fg=fg_c, relief="flat", cursor="hand2",
                state="disabled" if self.gq_answered else "normal",
                command=lambda idx=i: self.check_grammar_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=7)
            self.gq_buttons.append(btn)

        if not self.gq_answered:
            tk.Label(self.container, text="Press keys 1–4 or click the word that fits （　）", font=("Segoe UI", 10), bg=t["bg"], fg=t["subtext"]).pack(pady=4)
            for k in range(4):
                self.root.bind(str(k + 1), lambda e, idx=k: self.check_grammar_answer(idx))
        else:
            is_ok = (self._gq_picked == q_item["answer"])
            fb_color = t["green"] if is_ok else t["red"]
            fb_prefix = "✓ Correct!" if is_ok else f"✗ Answer: {q_item['answer']}"
            tk.Label(
                self.container, text=f"{fb_prefix}  —  {q_item['explain']}",
                font=("Segoe UI", 11, "bold"), bg=t["card"], fg=fb_color, padx=18, pady=10, wraplength=780
            ).pack(pady=6)

            next_lbl = "Next Question → (Enter)" if self.gq_idx + 1 < total else "See Final Score 🎉"
            tk.Button(
                self.container, text=next_lbl, font=("Segoe UI", 12, "bold"),
                bg=t["accent"], fg="#ffffff", relief="flat", padx=24, pady=9, cursor="hand2",
                command=self.next_grammar_question
            ).pack(pady=8)
            self.root.bind("<Return>", lambda e: self.next_grammar_question())

    def check_grammar_answer(self, idx):
        if self.gq_answered or idx >= len(self._gq_current_opts):
            return
        q_orig_idx, q_item = self.gq_pool[self.gq_idx]
        picked = self._gq_current_opts[idx]
        self._gq_picked = picked
        self.gq_answered = True

        if picked == q_item["answer"]:
            self.play_sound("correct")
            self.gq_score += 1
            mastered = self.profile.setdefault("grammar_mastered", [])
            if q_orig_idx not in mastered:
                mastered.append(q_orig_idx)
                self.save_profile()
        else:
            self.play_sound("wrong")

        self.render_grammar_quiz_ui()

    def next_grammar_question(self):
        if self.gq_idx + 1 < len(self.gq_pool):
            self.gq_idx += 1
            self.gq_answered = False
            self.render_grammar_quiz_ui()
        else:
            total = len(self.gq_pool)
            pct = int((self.gq_score / total) * 100) if total else 0
            self.show_transition_screen(
                "Grammar Exam Quiz Complete! 🎉",
                f"You scored {self.gq_score} / {total} ({pct}%) on the JLPT N5 Grammar & Particles Exam Quiz!",
                "Practice Again ↻",
                self.start_grammar_quiz,
                "green" if pct >= 80 else "yellow",
                extra_btn=("Back to Menu", self.show_dashboard)
            )

    def render_kanji_tab(self, t):
        tk.Label(
            self.container,
            text="🈳 Master all 110 JLPT N5 Kanji: 5-Kanji micro-lessons + 30-question Speed Checks & Full Stage Speed Drills!",
            font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["purple"], padx=15, pady=8
        ).pack(fill="x", padx=35, pady=(0, 10))

        frame = tk.Frame(self.container, bg=t["bg"])
        frame.pack(padx=35, fill="x")

        for idx, k_stage in enumerate(N5_KANJI_STAGES):
            row = tk.Frame(frame, bg=t["card"], padx=20, pady=12)
            row.pack(fill="x", pady=5)

            tk.Label(row, text=k_stage["title"], font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["fg"]).pack(side="left")

            tk.Button(
                row, text="⚡ Kanji Speed Drill", font=("Segoe UI", 10, "bold"),
                bg=t["green"], fg="#1e1e2e", relief="flat", padx=14, pady=5, cursor="hand2",
                command=lambda s=idx: self.start_kanji_drill(s)
            ).pack(side="right", padx=5)

            tk.Button(
                row, text="📖 Learn Kanji (5-Chunks)", font=("Segoe UI", 10, "bold"),
                bg=t["purple"], fg="#1e1e2e", relief="flat", padx=14, pady=5, cursor="hand2",
                command=lambda s=idx: self.start_kanji_lesson(s)
            ).pack(side="right", padx=5)
    def render_reading_tab(self, t):
        card = tk.Frame(self.container, bg=t["card"], padx=35, pady=26)
        card.pack(padx=35, pady=15, fill="x")

        s_done = len(self.profile.get("sentences_mastered", []))
        d_done = len(self.profile.get("dialogues_mastered", []))
        c_done = len(self.profile.get("context_mastered", []))
        p_done = len(self.profile.get("passages_mastered", []))

        tk.Label(card, text="💬 JLPT N5 Reading Comprehension, Dialogues & Context Traps", font=("Segoe UI", 18, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w")
        tk.Label(
            card,
            text=(
                "Practice translating real N5 sentences and dialogues with toggleable Furigana, avoid Kanji reading traps,\n"
                "and solve full JLPT N5 Dokkai Reading Comprehension Passages with exam questions!\n\n"
                f"Progress: {s_done}/{len(N5_SENTENCES)} Sentences  •  {d_done}/{len(N5_DIALOGUES)} Dialogues  •  {c_done}/{len(N5_CONTEXT_PAIRS)} Context  •  {p_done}/{len(N5_PASSAGES)} Exam Passages"
            ),
            font=("Segoe UI", 11), bg=t["card"], fg=t["subtext"], justify="left"
        ).pack(anchor="w", pady=(8, 22))

        btn_row = tk.Frame(card, bg=t["card"])
        btn_row.pack(anchor="w")

        tk.Button(
            btn_row, text=f"📝 Sentences ({len(N5_SENTENCES)}) ▶", font=("Segoe UI", 10, "bold"),
            bg=t["accent"], fg="#ffffff", relief="flat", padx=15, pady=10, cursor="hand2",
            command=lambda: self.start_reading_session("sentences")
        ).pack(side="left", padx=(0, 10))

        tk.Button(
            btn_row, text=f"🗣️ Dialogues ({len(N5_DIALOGUES)}) ▶", font=("Segoe UI", 10, "bold"),
            bg=t["purple"], fg="#1e1e2e", relief="flat", padx=15, pady=10, cursor="hand2",
            command=lambda: self.start_reading_session("dialogues")
        ).pack(side="left", padx=(0, 10))

        tk.Button(
            btn_row, text=f"⚖️ Context Quiz ({len(N5_CONTEXT_PAIRS)}) ▶", font=("Segoe UI", 10, "bold"),
            bg=t["yellow"], fg="#1e1e2e", relief="flat", padx=15, pady=10, cursor="hand2",
            command=self.start_context_quiz
        ).pack(side="left", padx=(0, 10))

        tk.Button(
            btn_row, text=f"📖 Exam Passages / Dokkai ({len(N5_PASSAGES)}) ▶", font=("Segoe UI", 10, "bold"),
            bg=t["green"], fg="#1e1e2e", relief="flat", padx=15, pady=10, cursor="hand2",
            command=self.start_passage_session
        ).pack(side="left")

    def start_passage_session(self):
        self.music.set_study_context(True)
        self.passage_idx = 0
        self.passage_q_idx = 0
        self.passage_show_en = False
        self.passage_answered = False
        if not hasattr(self, "show_furigana"):
            self.show_furigana = self.profile.get("furigana", True)
        self.render_passage_card()

    def toggle_passage_furigana(self):
        self.play_sound("click")
        self.show_furigana = not self.show_furigana
        self.profile["furigana"] = self.show_furigana
        self.save_profile()
        self.render_passage_card()

    def toggle_passage_en(self):
        self.play_sound("click")
        self.passage_show_en = not self.passage_show_en
        self.render_passage_card()

    def render_passage_card(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        p = N5_PASSAGES[self.passage_idx]
        q_item = p["questions"][self.passage_q_idx]
        total_p = len(N5_PASSAGES)
        total_q = len(p["questions"])

        top_info = tk.Frame(self.container, bg=t["bg"])
        top_info.pack(pady=(10, 4))
        tk.Label(
            top_info,
            text=f"📖 {p['title']}   ({self.passage_idx + 1}/{total_p})   •   Question {self.passage_q_idx + 1}/{total_q}",
            font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["green"]
        ).pack(side="left", padx=8)

        furi_txt = "🔤 Furigana: ON" if self.show_furigana else "🔤 Furigana: OFF"
        tk.Button(
            top_info, text=furi_txt, font=("Segoe UI", 9, "bold"),
            bg=t["accent"] if self.show_furigana else t["btn_bg"],
            fg="#ffffff" if self.show_furigana else t["fg"],
            relief="flat", padx=10, pady=4, cursor="hand2",
            command=self.toggle_passage_furigana
        ).pack(side="left", padx=4)

        en_txt = "👁️ Hide Translation" if self.passage_show_en else "👁️ Show English Hint"
        tk.Button(
            top_info, text=en_txt, font=("Segoe UI", 9, "bold"),
            bg=t["yellow"] if self.passage_show_en else t["btn_bg"],
            fg="#1e1e2e" if self.passage_show_en else t["fg"],
            relief="flat", padx=10, pady=4, cursor="hand2",
            command=self.toggle_passage_en
        ).pack(side="left", padx=4)

        card = tk.Frame(self.container, bg=t["card"], padx=28, pady=14, width=840)
        card.pack(pady=4)

        f_canvas = render_furigana_canvas(card, p["lines"], t, show_furigana=self.show_furigana, font_size=14, max_width=780, align="left")
        f_canvas.pack(anchor="w")

        if self.passage_show_en:
            tk.Frame(card, bg=t["btn_bg"], height=2).pack(fill="x", pady=6)
            tk.Label(card, text=p["en"], font=("Segoe UI", 10, "italic"), bg=t["card"], fg=t["subtext"], wraplength=780, justify="left").pack(anchor="w")

        tk.Label(
            self.container,
            text=f"Q{self.passage_q_idx + 1}: {q_item['q']}",
            font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["fg"]
        ).pack(pady=(8, 4))

        opts = list(q_item["options"])
        if not self.passage_answered:
            random.shuffle(opts)
            self._passage_curr_opts = opts
        else:
            opts = self._passage_curr_opts

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=4)

        for i, opt in enumerate(opts):
            bg_c, fg_c = t["btn_bg"], t["btn_fg"]
            if self.passage_answered:
                if opt == q_item["answer"]:
                    bg_c, fg_c = t["green"], "#1e1e2e"
                elif opt == getattr(self, "_passage_picked", None):
                    bg_c, fg_c = t["red"], "#ffffff"
            tk.Button(
                grid, text=f"{i + 1}.  {opt}", font=("Segoe UI", 10, "bold"), width=34, height=2,
                bg=bg_c, fg=fg_c, relief="flat", cursor="hand2",
                state="disabled" if self.passage_answered else "normal",
                command=lambda idx=i: self.check_passage_answer(idx)
            ).grid(row=i // 2, column=i % 2, padx=10, pady=5)

        if not self.passage_answered:
            for k in range(4):
                self.root.bind(str(k + 1), lambda e, idx=k: self.check_passage_answer(idx))
        else:
            is_ok = (self._passage_picked == q_item["answer"])
            tk.Label(
                self.container,
                text=f"{'✓ Correct!' if is_ok else '✗ Answer: ' + q_item['answer']}  —  {q_item['explain']}",
                font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["green"] if is_ok else t["red"],
                padx=16, pady=8, wraplength=780
            ).pack(pady=6)
            btn_lbl = "Next Question →" if self.passage_q_idx + 1 < total_q else ("Next Passage →" if self.passage_idx + 1 < total_p else "Finish Passages 🎉")
            tk.Button(
                self.container, text=btn_lbl, font=("Segoe UI", 11, "bold"),
                bg=t["accent"], fg="#ffffff", relief="flat", padx=22, pady=8, cursor="hand2",
                command=self.next_passage_step
            ).pack(pady=4)
            self.root.bind("<Return>", lambda e: self.next_passage_step())

    def check_passage_answer(self, idx):
        if self.passage_answered or idx >= len(self._passage_curr_opts):
            return
        p = N5_PASSAGES[self.passage_idx]
        q_item = p["questions"][self.passage_q_idx]
        picked = self._passage_curr_opts[idx]
        self._passage_picked = picked
        self.passage_answered = True

        if picked == q_item["answer"]:
            self.play_sound("correct")
        else:
            self.play_sound("wrong")
        self.render_passage_card()

    def next_passage_step(self):
        p = N5_PASSAGES[self.passage_idx]
        if self.passage_q_idx + 1 < len(p["questions"]):
            self.passage_q_idx += 1
            self.passage_answered = False
            self.render_passage_card()
            return

        mastered = self.profile.setdefault("passages_mastered", [])
        if self.passage_idx not in mastered:
            mastered.append(self.passage_idx)
            self.save_profile()

        if self.passage_idx + 1 < len(N5_PASSAGES):
            self.passage_idx += 1
            self.passage_q_idx = 0
            self.passage_show_en = False
            self.passage_answered = False
            self.render_passage_card()
        else:
            self.show_transition_screen(
                "Dokkai Passages Complete! 🎉",
                "You completed all JLPT N5 Reading Comprehension Passages!\nYour Read % badge has been updated.",
                "Back to Menu",
                self.show_dashboard,
                "green"
            )

    def start_context_quiz(self):
        self.music.set_study_context(True)
        self.ctx_idx = 0
        self.ctx_revealed = False
        self.render_context_card()

    def render_context_card(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        pair = N5_CONTEXT_PAIRS[self.ctx_idx]
        total = len(N5_CONTEXT_PAIRS)

        tk.Label(
            self.container,
            text=f"⚖️ Context Reading Quiz: '{pair['target']}'   ({self.ctx_idx + 1} / {total})",
            font=("Segoe UI", 15, "bold"), bg=t["bg"], fg=t["yellow"]
        ).pack(pady=(14, 6))

        tk.Label(
            self.container,
            text="Read both sentences aloud in your head first, paying attention to how the reading changes!",
            font=("Segoe UI", 10, "italic"), bg=t["bg"], fg=t["subtext"]
        ).pack(pady=(0, 8))

        box = tk.Frame(self.container, bg=t["card"], padx=28, pady=16, width=820)
        box.pack(pady=4)

        tk.Label(box, text="Sentence A:", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["accent"]).pack(anchor="w")
        c_a = render_furigana_canvas(box, [pair["sentence_a"]], t, show_furigana=self.ctx_revealed, font_size=19, max_width=760, align="left")
        c_a.pack(anchor="w")
        if self.ctx_revealed:
            tk.Label(box, text=f"Reading A: {pair['reading_a']}   |   {pair['en_a']}", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["green"]).pack(anchor="w", pady=(0, 8))

        tk.Frame(box, bg=t["btn_bg"], height=2).pack(fill="x", pady=8)

        tk.Label(box, text="Sentence B:", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["purple"]).pack(anchor="w")
        c_b = render_furigana_canvas(box, [pair["sentence_b"]], t, show_furigana=self.ctx_revealed, font_size=19, max_width=760, align="left")
        c_b.pack(anchor="w")
        if self.ctx_revealed:
            tk.Label(box, text=f"Reading B: {pair['reading_b']}   |   {pair['en_b']}", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["green"]).pack(anchor="w", pady=(0, 8))
            tk.Label(box, text=f"💡 {pair['tip']}", font=("Segoe UI", 10, "bold"), bg=t["card"], fg=t["yellow"], wraplength=760, justify="left").pack(anchor="w", pady=(4, 0))

        if not self.ctx_revealed:
            tk.Button(
                self.container, text="👁️ Reveal Both Readings Together", font=("Segoe UI", 12, "bold"),
                bg=t["yellow"], fg="#1e1e2e", relief="flat", padx=24, pady=10, cursor="hand2",
                command=self.reveal_context_pair
            ).pack(pady=14)
        else:
            eval_row = tk.Frame(self.container, bg=t["bg"])
            eval_row.pack(pady=12)

            tk.Button(
                eval_row, text="↻ Practice Again Later", font=("Segoe UI", 11, "bold"),
                bg=t["red"], fg="#ffffff", relief="flat", padx=20, pady=9, cursor="hand2",
                command=lambda: self.finish_context_pair(False)
            ).pack(side="left", padx=10)

            tk.Button(
                eval_row, text="✓ Got Both Readings Right!", font=("Segoe UI", 11, "bold"),
                bg=t["green"], fg="#1e1e2e", relief="flat", padx=20, pady=9, cursor="hand2",
                command=lambda: self.finish_context_pair(True)
            ).pack(side="left", padx=10)

    def reveal_context_pair(self):
        self.play_sound("click")
        self.ctx_revealed = True
        self.render_context_card()

    def finish_context_pair(self, got_it):
        mastered = self.profile.setdefault("context_mastered", [])
        if got_it:
            self.play_sound("correct")
            if self.ctx_idx not in mastered:
                mastered.append(self.ctx_idx)
                self.save_profile()
        else:
            self.play_sound("wrong")

        if self.ctx_idx + 1 < len(N5_CONTEXT_PAIRS):
            self.ctx_idx += 1
            self.ctx_revealed = False
            self.render_context_card()
        else:
            self.show_transition_screen(
                "Context Pairs Complete! 🎉",
                "You reviewed all JLPT N5 context reading traps!",
                "Back to Menu",
                self.show_dashboard,
                "green"
            )
    def start_reading_session(self, mode):
        self.music.set_study_context(True)
        self.reading_mode = mode
        self.reading_list = list(N5_SENTENCES if mode == "sentences" else N5_DIALOGUES)
        self.reading_idx = 0
        self.reading_revealed = False
        if not hasattr(self, "show_furigana"):
            self.show_furigana = self.profile.get("furigana", True)
        self.render_reading_card()

    def toggle_furigana(self):
        self.play_sound("click")
        self.show_furigana = not self.show_furigana
        self.profile["furigana"] = self.show_furigana
        self.save_profile()
        self.render_reading_card()

    def render_reading_card(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        item = self.reading_list[self.reading_idx]
        total = len(self.reading_list)

        top_info = tk.Frame(self.container, bg=t["bg"])
        top_info.pack(pady=(14, 6))

        clean_title = "Sentence Translation" if self.reading_mode == "sentences" else item["title"].split("(")[0].strip()
        tk.Label(
            top_info,
            text=f"{clean_title}   ({self.reading_idx + 1} / {total})",
            font=("Segoe UI", 14, "bold"), bg=t["bg"], fg=t["accent"]
        ).pack(side="left", padx=12)

        furi_txt = "🔤 Furigana: ON" if self.show_furigana else "🔤 Furigana: OFF"
        tk.Button(
            top_info, text=furi_txt, font=("Segoe UI", 10, "bold"),
            bg=t["accent"] if self.show_furigana else t["btn_bg"],
            fg="#ffffff" if self.show_furigana else t["fg"],
            relief="flat", padx=12, pady=4, cursor="hand2",
            command=self.toggle_furigana
        ).pack(side="left", padx=8)

        card = tk.Frame(self.container, bg=t["card"], padx=30, pady=20, width=820)
        card.pack(pady=6)

        if self.reading_mode == "sentences":
            f_canvas = render_furigana_canvas(
                card, [item["jp"]], t, show_furigana=self.show_furigana,
                font_size=20, max_width=760, align="center"
            )
            f_canvas.pack(pady=(4, 8))
        else:
            f_canvas = render_furigana_canvas(
                card, item["lines"], t, show_furigana=self.show_furigana,
                font_size=15, max_width=760, align="left"
            )
            f_canvas.pack(pady=(4, 8))

        if not self.reading_revealed:
            tk.Label(card, text="Translate this in your mind first, then click below to check:", font=("Segoe UI", 11, "italic"), bg=t["card"], fg=t["subtext"]).pack(pady=(10, 8))
            tk.Button(
                card, text="👁️ Show Answer & Translation", font=("Segoe UI", 12, "bold"),
                bg=t["yellow"], fg="#1e1e2e", relief="flat", padx=24, pady=10, cursor="hand2",
                command=self.reveal_reading_answer
            ).pack(pady=4)
        else:
            sep = tk.Frame(card, bg=t["btn_bg"], height=2)
            sep.pack(fill="x", pady=10)

            tk.Label(card, text=f"Romaji: {item['romaji']}", font=("Segoe UI", 11, "italic"), bg=t["card"], fg=t["subtext"], wraplength=750, justify="left").pack(anchor="w", pady=2)
            tk.Label(card, text=f"Meaning: {item['en']}", font=("Segoe UI", 13, "bold"), bg=t["card"], fg=t["green"], wraplength=750, justify="left").pack(anchor="w", pady=4)
            extra = item.get("note") or item.get("question", "")
            if extra:
                tk.Label(card, text=f"💡 {extra}", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["yellow"], wraplength=750, justify="left").pack(anchor="w", pady=4)

            eval_row = tk.Frame(self.container, bg=t["bg"])
            eval_row.pack(pady=14)

            tk.Button(
                eval_row, text="↻ Need More Practice", font=("Segoe UI", 12, "bold"),
                bg=t["red"], fg="#ffffff", relief="flat", padx=22, pady=10, cursor="hand2",
                command=lambda: self.finish_reading_card(False)
            ).pack(side="left", padx=12)

            tk.Button(
                eval_row, text="✓ I Translated It Correctly!", font=("Segoe UI", 12, "bold"),
                bg=t["green"], fg="#1e1e2e", relief="flat", padx=22, pady=10, cursor="hand2",
                command=lambda: self.finish_reading_card(True)
            ).pack(side="left", padx=12)

    def reveal_reading_answer(self):
        self.play_sound("click")
        self.reading_revealed = True
        self.render_reading_card()

    def finish_reading_card(self, got_it):
        key = "sentences_mastered" if self.reading_mode == "sentences" else "dialogues_mastered"
        mastered = self.profile.setdefault(key, [])
        if got_it:
            self.play_sound("correct")
            if self.reading_idx not in mastered:
                mastered.append(self.reading_idx)
                self.save_profile()
        else:
            self.play_sound("wrong")

        if self.reading_idx + 1 < len(self.reading_list):
            self.reading_idx += 1
            self.reading_revealed = False
            self.render_reading_card()
        else:
            self.show_transition_screen(
                "Session Complete! 🎉",
                "You reviewed all items in this reading set!",
                "Back to Menu",
                self.show_dashboard,
                "green"
            )
    def render_guide_tab(self, t):
        card = tk.Frame(self.container, bg=t["card"], padx=30, pady=16)
        card.pack(padx=35, pady=6, fill="both", expand=True)

        tk.Label(card, text="🧭 Complete Zero-to-JLPT N5 Roadmap (Step-by-Step Study Guide)", font=("Segoe UI", 15, "bold"), bg=t["card"], fg=t["accent"]).pack(anchor="w", pady=(0, 8))

        steps = [
            ("Step 1: Master Hiragana & Combos (Stages 1–5)", "Start at Stage 1 and complete all basic, Dakuten, and 33 Yōon combos to reach 100% Hiragana."),
            ("Step 2: Master Katakana & Combos (Stages 6–10)", "Start at Stage 6 and complete all Katakana lessons including all 33 Yōon loanword combos."),
            (f"Step 3: Build Core Vocabulary ({len(N5_VOCABULARY)} Words)", "Practice Hiragana, Katakana, and Mixed N5 words in both Reading and Reverse Recall modes."),
            ("Step 4: Learn JLPT N5 Grammar & Particles (6 Stages + 35-Q Exam)", "Master particles (は/が/を/に/で/へ), verb tenses, adjectives, て-form, and pass the 35-Q Exam Quiz."),
            ("Step 5: Learn All 110 N5 Kanji (Kanji 110)", "Study 5 Kanji at a time with 30-question speed checks, then pass each stage's timed Speed Drill."),
            ("Step 6: Reading, Dialogues, Context Traps & Dokkai Passages", "Read 40 Sentences, 12 Dialogues, 8 Context Traps, and solve all 6 Exam Passages (Furigana ON/OFF)."),
            ("Step 7: Custom Mixed Speed Drill", "Combine Hiragana, Katakana, and Kanji together in Custom Speed Drill for exam-level reflex speed!")
        ]
        for title, desc in steps:
            row = tk.Frame(card, bg=t["btn_bg"], padx=12, pady=5)
            row.pack(fill="x", pady=3)
            tk.Label(row, text=title, font=("Segoe UI", 10, "bold"), bg=t["btn_bg"], fg=t["green"]).pack(anchor="w")
            tk.Label(row, text=desc, font=("Segoe UI", 9), bg=t["btn_bg"], fg=t["fg"], justify="left").pack(anchor="w")

    def render_mixed_tab(self, t):
        card = tk.Frame(self.container, bg=t["card"], padx=35, pady=26)
        card.pack(padx=35, pady=15, fill="x")

        if not hasattr(self, "mix_inc_hira"):
            self.mix_inc_hira = tk.BooleanVar(value=True)
            self.mix_inc_kata = tk.BooleanVar(value=True)
            self.mix_inc_kanji = tk.BooleanVar(value=True)

        tk.Label(card, text="🌀 Custom Mixed Speed Drill (Choose What to Practice)", font=("Segoe UI", 18, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w")
        tk.Label(
            card,
            text="Select which learned categories you want included in your custom reflex speed drill:",
            font=("Segoe UI", 11), bg=t["card"], fg=t["subtext"]
        ).pack(anchor="w", pady=(6, 14))

        chk_row = tk.Frame(card, bg=t["card"])
        chk_row.pack(anchor="w", pady=(0, 18))

        tk.Checkbutton(
            chk_row, text="🌸 Learned Hiragana", variable=self.mix_inc_hira,
            font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["green"], selectcolor=t["btn_bg"],
            activebackground=t["card"], cursor="hand2"
        ).pack(side="left", padx=(0, 20))

        tk.Checkbutton(
            chk_row, text="⚡ Learned Katakana", variable=self.mix_inc_kata,
            font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["yellow"], selectcolor=t["btn_bg"],
            activebackground=t["card"], cursor="hand2"
        ).pack(side="left", padx=(0, 20))

        tk.Checkbutton(
            chk_row, text="🈳 Mastered N5 Kanji", variable=self.mix_inc_kanji,
            font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["purple"], selectcolor=t["btn_bg"],
            activebackground=t["card"], cursor="hand2"
        ).pack(side="left")

        tk.Button(
            card, text="⚡ Start Custom Mixed Speed Drill ▶", font=("Segoe UI", 13, "bold"),
            bg=t["accent"], fg="#ffffff", relief="flat", padx=25, pady=12, cursor="hand2",
            command=self.start_mixed_drill
        ).pack(anchor="w")

    def set_theme(self, mode):
        self.theme = mode
        self.profile["theme"] = mode
        self.vinyl_widget.apply_theme(THEMES[mode])
        self.save_profile()
        self.update_title_bar()
        self.show_dashboard()

    def set_threshold(self, val):
        global MASTERY_THRESHOLD
        MASTERY_THRESHOLD = val
        self.profile["mastery_threshold"] = val
        self.save_profile()
        self.show_dashboard()

    def toggle_sound(self):
        self.profile["sound"] = self.sound_enabled.get()
        self.save_profile()

    def toggle_auto_update(self):
        self.profile["auto_update"] = self.auto_update_enabled.get()
        self.save_profile()

    def check_update_badge_async(self):
        def _worker():
            try:
                import updater
                status, remote_ver, _ = updater.check_for_update_status()
                if status == "update_available":
                    self.update_available = True
                    self.remote_version = remote_ver
            except Exception:
                pass
        threading.Thread(target=_worker, daemon=True).start()

    def trigger_in_app_update(self, silent=False):
        def _worker():
            try:
                import updater
                if not silent:
                    self.root.after(0, lambda: self.show_toast("Checking for updates...", "accent", 2000))
                status, remote_ver, local_ver = updater.check_for_update_status()
                if status == "up_to_date":
                    self.update_available = False
                    if not silent:
                        self.root.after(0, lambda lv=local_ver: self.show_toast(f"You are already on the latest version ({lv})! ✨", "green", 2600))
                    return
                if status == "error":
                    if not silent:
                        self.root.after(0, lambda: self.show_toast("Could not reach GitHub to check for updates.", "yellow", 3000))
                    return

                self.update_available = True
                self.remote_version = remote_ver
                if not silent:
                    self.root.after(0, lambda rv=remote_ver: self.show_toast(f"Downloading {rv}...", "accent", 2500))
                updater.run_update()
                self.save_profile()
                self.root.after(0, lambda rv=remote_ver: self.show_transition_screen(
                    "Update Installed! 🎉",
                    f"KanaFlow ({rv}) has been synced cleanly.\nClick below to restart and apply changes!",
                    "Restart Now ↻",
                    self.restart_app,
                    "green"
                ))
            except Exception as e:
                if not silent:
                    self.root.after(0, lambda err=e: self.show_toast(f"Update error: {err}", "red", 3500))

        threading.Thread(target=_worker, daemon=True).start()

    def restart_app(self):
        self.save_profile()
        os.execl(sys.executable, sys.executable, *sys.argv)

    def confirm_in_app_uninstall(self):
        self.show_transition_screen(
            "Uninstall KanaFlow? ⚠️",
            "This will remove the Desktop shortcut, audio cache, and all KanaFlow files.\nAre you sure you want to completely uninstall?",
            "Yes, Uninstall Completely",
            self.execute_in_app_uninstall,
            "red",
            extra_btn=("Cancel", self.show_dashboard)
        )

    def execute_in_app_uninstall(self):
        bat_path = os.path.join(BASE_DIR, "Uninstall_KanaFlow.bat")
        if os.path.exists(bat_path):
            subprocess.Popen(["cmd.exe", "/c", bat_path], cwd=BASE_DIR)
            self.quit_cleanly()
        else:
            try:
                import uninstaller
                uninstaller.run_uninstall()
                self.quit_cleanly()
            except Exception as e:
                self.show_toast(f"Uninstall error: {e}", "red", 3000)

    def update_username(self, new_name_var):
        new_name = new_name_var.get().strip()
        if not new_name:
            self.play_sound("wrong")
            self.show_toast("Username cannot be empty!", "red", 2500)
            return
        self.play_sound("correct")
        self.profile["username"] = new_name
        self.save_profile()
        self.show_dashboard()
        self.show_toast("Username updated! ✓", "green", 2800)
    def render_settings_tab(self, t):
        card = tk.Frame(self.container, bg=t["card"], padx=35, pady=12)
        card.pack(padx=35, pady=4, fill="x")

        tk.Label(card, text="👤 Profile Username", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w", pady=(0, 3))
        user_row = tk.Frame(card, bg=t["card"])
        user_row.pack(anchor="w", pady=(0, 8))

        name_var = tk.StringVar(value=self.profile.get("username", ""))
        tk.Entry(user_row, textvariable=name_var, font=("Segoe UI", 10), width=22, bg=t["btn_bg"], fg=t["fg"], insertbackground=t["fg"], relief="flat").pack(side="left", ipady=4, padx=(0, 8))
        tk.Button(user_row, text="Save Name ✓", font=("Segoe UI", 9, "bold"), bg=t["green"], fg="#1e1e2e", relief="flat", padx=12, pady=4, cursor="hand2", command=lambda: self.update_username(name_var)).pack(side="left")

        tk.Label(card, text="🎨 Appearance & Display", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w", pady=(2, 3))
        theme_row = tk.Frame(card, bg=t["card"])
        theme_row.pack(anchor="w", pady=(0, 8))

        for label, key in [("☀️ Light", "light"), ("🌙 Dark", "dark"), ("🖤 OLED Black", "oled")]:
            is_sel = self.theme == key
            tk.Button(theme_row, text=label, font=("Segoe UI", 9, "bold"), bg=t["accent"] if is_sel else t["btn_bg"], fg="#ffffff" if is_sel else t["fg"], relief="flat", padx=12, pady=4, cursor="hand2", command=lambda m=key: self.set_theme(m)).pack(side="left", padx=(0, 8))

        for d_lbl, d_state in [("🪟 Windowed", False), ("🖥️ Fullscreen", True)]:
            is_d = self.is_fullscreen == d_state
            tk.Button(theme_row, text=d_lbl, font=("Segoe UI", 9, "bold"), bg=t["accent"] if is_d else t["btn_bg"], fg="#ffffff" if is_d else t["fg"], relief="flat", padx=12, pady=4, cursor="hand2", command=lambda st=d_state: self.set_fullscreen_mode(st)).pack(side="left", padx=(0, 8))

        tk.Label(card, text="⚡ Drill Modes, Audio & Updates", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w", pady=(2, 2))
        tk.Checkbutton(card, text="🔄 Reverse Mode (Show Romaji 'su' → Pick Kana 'す')", variable=self.reverse_mode, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["accent"], selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2").pack(anchor="w")
        tk.Checkbutton(card, text="🔊 Subtle Key & Feedback Sound Effects", variable=self.sound_enabled, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["fg"], selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2", command=self.toggle_sound).pack(anchor="w")
        tk.Checkbutton(card, text="🔄 Auto-Update on Launch (Keeps your progress safe)", variable=self.auto_update_enabled, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["green"], selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2", command=self.toggle_auto_update).pack(anchor="w")

        unlocked = self.profile.get("unlocked_stages", [0, 5])
        h_ready = 4 in unlocked
        k_ready = 9 in unlocked
        if h_ready or k_ready:
            ready_txt = "Hiragana & Katakana" if (h_ready and k_ready) else ("Hiragana" if h_ready else "Katakana")
            tk.Checkbutton(card, text=f"🔥 Hard Mode (Look-Alike Traps Active for: {ready_txt})", variable=self.hard_mode, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["red"], selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2").pack(anchor="w")
        else:
            self.hard_mode.set(False)
            tk.Label(card, text="🔒 Hard Mode (Unlocks when all Hiragana OR Katakana stages are completed)", font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["subtext"]).pack(anchor="w")

        tk.Label(card, text="⏱ Target Mastery Speed Threshold", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["fg"]).pack(anchor="w", pady=(4, 3))
        speed_row = tk.Frame(card, bg=t["card"])
        speed_row.pack(anchor="w", pady=(0, 8))

        for lbl, sec in [("Relaxed (3.0s)", 3.0), ("Standard (2.2s)", 2.2), ("Fast Reflex (1.5s)", 1.5)]:
            is_cur = abs(MASTERY_THRESHOLD - sec) < 0.1
            tk.Button(speed_row, text=lbl, font=("Segoe UI", 9, "bold"), bg=t["green"] if is_cur else t["btn_bg"], fg="#1e1e2e" if is_cur else t["fg"], relief="flat", padx=12, pady=4, cursor="hand2", command=lambda v=sec: self.set_threshold(v)).pack(side="left", padx=(0, 8))

        tk.Label(card, text="🎵 Lofi Study Music & Vinyl Player", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["purple"]).pack(anchor="w", pady=(6, 3))

        music_chk_row = tk.Frame(card, bg=t["card"])
        music_chk_row.pack(anchor="w", pady=(0, 4))

        self.music_on_var = tk.BooleanVar(value=self.profile.get("music_enabled", True))
        self.music_mute_study_var = tk.BooleanVar(value=self.profile.get("music_mute_in_study", False))

        def on_music_toggle():
            self.profile["music_enabled"] = self.music_on_var.get()
            self.save_profile()
            if self.music_on_var.get():
                self.music.play_current(fade_in=True)
            else:
                self.music.stop_all()

        def on_mute_study_toggle():
            self.profile["music_mute_in_study"] = self.music_mute_study_var.get()
            self.save_profile()

        tk.Checkbutton(music_chk_row, text="Enable Lofi Music", variable=self.music_on_var, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["fg"], selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2", command=on_music_toggle).pack(side="left", padx=(0, 14))
        tk.Checkbutton(music_chk_row, text="Fade-Out & Pause During Lessons/Drills", variable=self.music_mute_study_var, font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["yellow"], selectcolor=t["btn_bg"], activebackground=t["card"], cursor="hand2", command=on_mute_study_toggle).pack(side="left")

        vol_row = tk.Frame(card, bg=t["card"])
        vol_row.pack(anchor="w", pady=(2, 6))

        tk.Label(vol_row, text="Menu Vol:", font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["subtext"]).pack(side="left")
        menu_scale = tk.Scale(vol_row, from_=0, to=100, orient="horizontal", length=110, showvalue=True, bg=t["card"], fg=t["fg"], highlightthickness=0, troughcolor=t["btn_bg"], command=lambda v: self.update_music_vols("music_menu_vol", v))
        menu_scale.set(self.profile.get("music_menu_vol", 80))
        menu_scale.pack(side="left", padx=(4, 14))

        tk.Label(vol_row, text="Lesson/Drill Vol:", font=("Segoe UI", 9, "bold"), bg=t["card"], fg=t["subtext"]).pack(side="left")
        study_scale = tk.Scale(vol_row, from_=0, to=100, orient="horizontal", length=110, showvalue=True, bg=t["card"], fg=t["fg"], highlightthickness=0, troughcolor=t["btn_bg"], command=lambda v: self.update_music_vols("music_study_vol", v))
        study_scale.set(self.profile.get("music_study_vol", 35))
        study_scale.pack(side="left", padx=(4, 14))

        bottom_row = tk.Frame(card, bg=t["card"])
        bottom_row.pack(anchor="w", pady=(6, 0))

        tk.Button(bottom_row, text="📈 Progress Chart", font=("Segoe UI", 9, "bold"), bg=t["accent"], fg="#ffffff", relief="flat", padx=14, pady=6, cursor="hand2", command=lambda: render_analytics_view(self.container, THEMES[self.theme], self.profile["history"], [], self.show_dashboard)).pack(side="left", padx=(0, 10))
        tk.Button(bottom_row, text="🔄 Check & Install Update", font=("Segoe UI", 9, "bold"), bg=t["green"], fg="#1e1e2e", relief="flat", padx=14, pady=6, cursor="hand2", command=lambda: self.trigger_in_app_update(silent=False)).pack(side="left", padx=(0, 10))
        tk.Button(bottom_row, text="🗑️ Uninstall App", font=("Segoe UI", 9, "bold"), bg=t["red"], fg="#ffffff", relief="flat", padx=14, pady=6, cursor="hand2", command=self.confirm_in_app_uninstall).pack(side="left")

    def update_music_vols(self, key, val):
        self.profile[key] = int(val)
        self.save_profile()
        if self.music.is_playing:
            self.music._apply_mci_volume(self.music.get_target_volume())

    def start_kanji_lesson(self, k_stage_idx):
        self.music.set_study_context(True)
        self.k_stage_idx = k_stage_idx
        all_k = N5_KANJI_STAGES[k_stage_idx]["items"]
        self.k_chunks = [all_k[i:i + 5] for i in range(0, len(all_k), 5)]

        k_prog = self.profile.setdefault("kanji_progress", {})
        saved = k_prog.get(str(k_stage_idx), 0)
        if saved >= len(self.k_chunks):
            saved = 0

        self.k_chunk_idx = saved
        self.start_kanji_chunk()

    def start_kanji_chunk(self):
        self.k_items = self.k_chunks[self.k_chunk_idx]
        self.k_index = 0
        self.render_kanji_card()

    def render_kanji_card(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        item = self.k_items[self.k_index]
        total_chunks = len(self.k_chunks)
        total_cards = len(self.k_items)

        tk.Label(
            self.container,
            text=f"Kanji Part {self.k_chunk_idx + 1}/{total_chunks}  •  Kanji {self.k_index + 1} of {total_cards}",
            font=("Segoe UI", 13, "bold"), bg=t["bg"], fg=t["subtext"]
        ).pack(pady=(20, 10))

        card = tk.Frame(self.container, bg=t["card"], width=480, height=340)
        card.pack(pady=10)
        card.pack_propagate(False)

        furi_reading = romaji_to_furi(item["romaji"])
        tk.Label(card, text=furi_reading, font=("Segoe UI", 16, "bold"), bg=t["card"], fg=t["accent"]).pack(pady=(12, 0))
        tk.Label(card, text=item["kanji"], font=("Segoe UI", 95, "bold"), bg=t["card"], fg=t["fg"]).pack(pady=(0, 0))
        tk.Label(card, text=f"{item['romaji']}   •   Meaning: {item['meaning'].upper()}", font=("Segoe UI", 14, "bold"), bg=t["card"], fg=t["purple"]).pack(pady=5)
        tk.Label(card, text=f"💡 {item['hint']}", font=("Segoe UI", 10, "italic"), bg=t["card"], fg=t["yellow"], wraplength=430).pack(pady=8)

        nav = tk.Frame(self.container, bg=t["bg"])
        nav.pack(pady=20)

        if self.k_index > 0:
            tk.Button(nav, text="← Previous", font=("Segoe UI", 11, "bold"), bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=18, pady=8, cursor="hand2", command=lambda: self.step_kanji_card(-1)).pack(side="left", padx=10)

        if self.k_index + 1 < total_cards:
            tk.Button(nav, text="Next Kanji →", font=("Segoe UI", 11, "bold"), bg=t["purple"], fg="#1e1e2e", relief="flat", padx=22, pady=8, cursor="hand2", command=lambda: self.step_kanji_card(1)).pack(side="left", padx=10)
        else:
            tk.Button(nav, text="Mini Kanji Check ✓", font=("Segoe UI", 12, "bold"), bg=t["green"], fg="#1e1e2e", relief="flat", padx=22, pady=10, cursor="hand2", command=self.start_kanji_mini_quiz).pack(side="left", padx=10)

    def step_kanji_card(self, delta):
        self.k_index += delta
        self.render_kanji_card()

    def start_kanji_mini_quiz(self):
        self.k_quiz_queue = list(self.k_items)
        random.shuffle(self.k_quiz_queue)
        self.render_kanji_mini_checkup()

    def render_kanji_mini_checkup(self):
        if not self.k_quiz_queue:
            self.show_transition_screen(
                "Mini Kanji Check Passed! 🎯",
                "Now complete a 30-question Speed Check on these 5 Kanji\nto lock them into your reflex memory!",
                "Start 30-Question Kanji Check ▶",
                self.start_kanji_30_check,
                "purple"
            )
            return

        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        item = self.k_quiz_queue[0]
        correct_str = f"{item['romaji']} ({item['meaning']})"
        tk.Label(self.container, text=f"Mini Check (Part {self.k_chunk_idx + 1}/{len(self.k_chunks)}) — Remaining: {len(self.k_quiz_queue)}", font=("Segoe UI", 13, "bold"), bg=t["bg"], fg=t["purple"]).pack(pady=(20, 5))
        tk.Label(self.container, text=item["kanji"], font=("Segoe UI", 100, "bold"), bg=t["bg"], fg=t["fg"]).pack(pady=15)

        others = [f"{x['romaji']} ({x['meaning']})" for x in self.k_items if x != item]
        opts = random.sample(others, min(3, len(others))) + [correct_str]
        random.shuffle(opts)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=10)

        def check_k_mini(pick):
            if pick == correct_str:
                self.play_sound("correct")
                self.k_quiz_queue.pop(0)
            else:
                self.play_sound("wrong")
                self.show_toast(f"Wrong! {item['kanji']} = {correct_str}", "red", 2200)
                wrong_it = self.k_quiz_queue.pop(0)
                self.k_quiz_queue.append(wrong_it)
            self.render_kanji_mini_checkup()

        for i, opt in enumerate(opts):
            tk.Button(
                grid, text=opt, font=("Segoe UI", 12, "bold"), width=24, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda o=opt: check_k_mini(o)
            ).grid(row=i // 2, column=i % 2, padx=12, pady=10)
    def start_kanji_30_check(self):
        self.k30_count = 0
        self.k30_errors = 0
        self.k30_last = None
        self.k30_pool = list(self.k_chunks[self.k_chunk_idx])
        self.render_k30_ui()
        self.next_k30_question()

    def render_k30_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.stop_k30_and_menu)

        self.k30_status = tk.Label(
            self.container, text="30-Question Kanji Check  |  Question: 1 / 30  |  Mistakes: 0",
            font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["purple"], padx=20, pady=8
        )
        self.k30_status.pack(pady=(20, 10))

        self.k30_lbl = tk.Label(self.container, text="", font=("Segoe UI", 105, "bold"), bg=t["bg"], fg=t["fg"])
        self.k30_lbl.pack(pady=10)

        self.k30_fb = tk.Label(self.container, text="Press keys 1-4 or click an answer", font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["subtext"])
        self.k30_fb.pack(pady=8)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=10)

        self.k30_buttons = []
        for i in range(4):
            btn = tk.Button(
                grid, text="", font=("Segoe UI", 12, "bold"), width=24, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda idx=i: self.check_k30_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=8)
            self.k30_buttons.append(btn)

        for k in range(4):
            self.root.bind(str(k + 1), lambda e, idx=k: self.check_k30_answer(idx))

    def stop_k30_and_menu(self):
        for k in ["1", "2", "3", "4"]:
            self.root.unbind(k)
        self.show_dashboard()

    def next_k30_question(self):
        if self.k30_count >= 30:
            for k in ["1", "2", "3", "4"]:
                self.root.unbind(k)
            self.evaluate_k30_drill()
            return

        self.k30_count += 1
        self.k30_status.config(text=f"30-Question Kanji Check  |  Question: {self.k30_count} / 30  |  Mistakes: {self.k30_errors}")

        item = random.choice(self.k30_pool)
        while item == self.k30_last and len(self.k30_pool) > 1:
            item = random.choice(self.k30_pool)
        self.k30_last = item
        self.k30_curr = item

        correct_str = f"{item['romaji']} ({item['meaning']})"
        others = [f"{x['romaji']} ({x['meaning']})" for x in self.k30_pool if x != item]
        opts = random.sample(others, min(3, len(others))) + [correct_str]
        random.shuffle(opts)

        self.k30_lbl.config(text=item["kanji"])
        for i in range(4):
            self.k30_buttons[i].config(text=opts[i])

    def check_k30_answer(self, idx):
        picked = self.k30_buttons[idx].cget("text")
        correct_str = f"{self.k30_curr['romaji']} ({self.k30_curr['meaning']})"
        t = THEMES[self.theme]

        if picked == correct_str:
            self.play_sound("correct")
            self.k30_fb.config(text="Correct! ✓", fg=t["green"])
        else:
            self.play_sound("wrong")
            self.k30_errors += 1
            self.k30_fb.config(text=f"Wrong! {self.k30_curr['kanji']} is {correct_str}", fg=t["red"])
        self.next_k30_question()

    def evaluate_k30_drill(self):
        errs = self.k30_errors
        if errs >= 4:
            self.show_transition_screen(
                "Review Needed! 🔄",
                f"You made {errs} mistakes out of 30.\nLet's review these 5 Kanji again before moving on!",
                "Review Kanji Cards →",
                self.start_kanji_chunk,
                "red",
                extra_btn=("Practice 30 Questions Again ↻", self.start_kanji_30_check)
            )
            return

        if errs == 3:
            self.show_transition_screen(
                "Are You Sure You Want to Continue? ⚠️",
                "You made 3 mistakes out of 30.\nWe recommend practicing 30 questions once more, or you can continue.",
                "Continue Anyway →",
                self.complete_kanji_chunk,
                "yellow",
                extra_btn=("Practice 30 Questions Again ↻", self.start_kanji_30_check)
            )
            return

        if errs == 2:
            self.show_transition_screen(
                "Repeat Recommended 🔄",
                "You made 2 mistakes out of 30.\nDoing one more 30-question round will make these Kanji rock-solid!",
                "Continue to Next Part →",
                self.complete_kanji_chunk,
                "yellow",
                extra_btn=("Practice 30 Questions Again ↻", self.start_kanji_30_check)
            )
            return

        title = "Part Mastered! 🌟" if errs == 0 else "Good Job! 👍"
        msg = "Flawless 30/30! Zero mistakes!" if errs == 0 else "Great work! Only 1 mistake out of 30."
        self.show_transition_screen(
            title,
            f"{msg}\nYour N5 Kanji percentage has been updated.",
            "Continue →",
            self.complete_kanji_chunk,
            "green",
            extra_btn=("Practice 30 Questions Again ↻", self.start_kanji_30_check)
        )

    def complete_kanji_chunk(self):
        mastered = self.profile.setdefault("kanji_mastered", [])
        for it in self.k_chunks[self.k_chunk_idx]:
            if it["kanji"] not in mastered:
                mastered.append(it["kanji"])

        k_prog = self.profile.setdefault("kanji_progress", {})
        if self.k_chunk_idx + 1 < len(self.k_chunks):
            self.k_chunk_idx += 1
            k_prog[str(self.k_stage_idx)] = self.k_chunk_idx
            self.save_profile()
            self.start_kanji_chunk()
        else:
            k_prog[str(self.k_stage_idx)] = 0
            self.save_profile()
            self.show_transition_screen(
                "All Kanji Parts Complete! 🎉",
                "You've mastered all Kanji in this stage.\nReady for the timed Kanji Speed Drill?",
                "Start Kanji Speed Drill ⚡",
                lambda: self.start_kanji_drill(self.k_stage_idx),
                "green"
            )
    def start_kanji_drill(self, k_stage_idx):
        self.music.set_study_context(True)
        self.k_pool = N5_KANJI_STAGES[k_stage_idx]["items"]
        self.last_kanji = None
        self.k_drill_times = []
        self.render_kanji_drill_ui()
        self.next_kanji_question()

    def render_kanji_drill_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.stop_kanji_drill)

        tk.Label(self.container, text="⚡ JLPT N5 Kanji Timed Speed Drill", font=("Segoe UI", 14, "bold"), bg=t["bg"], fg=t["purple"]).pack(pady=(16, 4))
        self.kj_speed_lbl = tk.Label(self.container, text="Average Speed: --", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["accent"], padx=14, pady=4)
        self.kj_speed_lbl.pack(pady=(0, 6))

        self.kj_lbl = tk.Label(self.container, text="", font=("Segoe UI", 105, "bold"), bg=t["bg"], fg=t["fg"])
        self.kj_lbl.pack(pady=8)

        self.kj_fb = tk.Label(self.container, text="Select reading & meaning as fast as you can (Keys 1-4)", font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["subtext"])
        self.kj_fb.pack(pady=6)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=8)

        self.kj_buttons = []
        for i in range(4):
            btn = tk.Button(
                grid, text="", font=("Segoe UI", 12, "bold"), width=24, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda idx=i: self.check_kanji_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=8)
            self.kj_buttons.append(btn)

        for k in range(4):
            self.root.bind(str(k + 1), lambda e, idx=k: self.check_kanji_answer(idx))

    def stop_kanji_drill(self):
        for k in ["1", "2", "3", "4"]:
            self.root.unbind(k)
        self.save_profile()
        self.show_dashboard()

    def next_kanji_question(self):
        item = random.choice(self.k_pool)
        while item == self.last_kanji and len(self.k_pool) > 1:
            item = random.choice(self.k_pool)
        self.last_kanji = item
        self.curr_kj_item = item

        correct_str = f"{item['romaji']} ({item['meaning']})"
        others = [f"{x['romaji']} ({x['meaning']})" for x in self.k_pool if x != item]
        opts = random.sample(others, min(3, len(others))) + [correct_str]
        random.shuffle(opts)

        self.kj_lbl.config(text=item["kanji"])
        for i in range(4):
            self.kj_buttons[i].config(text=opts[i])
        self.kj_start_time = time.time()

    def check_kanji_answer(self, idx):
        elapsed = round(min(time.time() - self.kj_start_time, 5.0), 2)
        picked = self.kj_buttons[idx].cget("text")
        correct_str = f"{self.curr_kj_item['romaji']} ({self.curr_kj_item['meaning']})"
        t = THEMES[self.theme]

        if picked == correct_str:
            self.play_sound("correct")
            self.k_drill_times.append(elapsed)
            mastered = self.profile.setdefault("kanji_mastered", [])
            if self.curr_kj_item["kanji"] not in mastered:
                mastered.append(self.curr_kj_item["kanji"])
            self.kj_fb.config(text=f"Correct! ({elapsed:.2f}s) ✓", fg=t["green"])
        else:
            self.play_sound("wrong")
            self.k_drill_times.append(5.0)
            self.kj_fb.config(text=f"Wrong! {self.curr_kj_item['kanji']} is {correct_str}", fg=t["red"])

        avg_k = sum(self.k_drill_times) / len(self.k_drill_times)
        self.kj_speed_lbl.config(text=f"Average Kanji Speed: {avg_k:.2f}s  ({len(self.k_drill_times)} answered)")
        self.next_kanji_question()
    def build_mixed_pool(self):
        items = []
        inc_h = self.mix_inc_hira.get() if hasattr(self, "mix_inc_hira") else True
        inc_k = self.mix_inc_kata.get() if hasattr(self, "mix_inc_kata") else True
        inc_kj = self.mix_inc_kanji.get() if hasattr(self, "mix_inc_kanji") else True

        for st in STAGES:
            if st["type"] == "hiragana" and not inc_h:
                continue
            if st["type"] == "katakana" and not inc_k:
                continue
            tag = "Hiragana" if st["type"] == "hiragana" else "Katakana"
            for ch, rom in st["chars"].items():
                if self.is_char_learned(ch):
                    items.append({"prompt": ch, "ans": f"{rom}  [{tag}]"})

        if inc_kj:
            mastered_k = set(self.profile.get("kanji_mastered", []))
            for ks in N5_KANJI_STAGES:
                for it in ks["items"]:
                    if it["kanji"] in mastered_k:
                        items.append({"prompt": it["kanji"], "ans": f"{it['romaji']} ({it['meaning']})"})
        return items

    def start_mixed_drill(self):
        self.music.set_study_context(True)
        self.mixed_pool = self.build_mixed_pool()
        if len(self.mixed_pool) < 4:
            self.show_toast("Select at least one category with 4+ learned items first!", "yellow", 3200)
            return
        self.last_mixed = None
        self.mix_times = []
        self.render_mixed_ui()
        self.next_mixed_question()

    def render_mixed_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.stop_mixed_drill)

        tk.Label(self.container, text="⚡ Custom Mixed Reflex Speed Drill", font=("Segoe UI", 14, "bold"), bg=t["bg"], fg=t["accent"]).pack(pady=(16, 4))
        self.mix_speed_lbl = tk.Label(self.container, text=f"Active Pool: {len(self.mixed_pool)} items  |  Avg Speed: --", font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["accent"], padx=14, pady=4)
        self.mix_speed_lbl.pack(pady=(0, 6))

        self.mix_lbl = tk.Label(self.container, text="", font=("Segoe UI", 100, "bold"), bg=t["bg"], fg=t["fg"])
        self.mix_lbl.pack(pady=8)

        self.mix_fb = tk.Label(self.container, text="Press keys 1-4 or click an answer", font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["subtext"])
        self.mix_fb.pack(pady=6)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=8)

        self.mix_buttons = []
        for i in range(4):
            btn = tk.Button(
                grid, text="", font=("Segoe UI", 12, "bold"), width=24, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda idx=i: self.check_mixed_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=8)
            self.mix_buttons.append(btn)

        for k in range(4):
            self.root.bind(str(k + 1), lambda e, idx=k: self.check_mixed_answer(idx))

    def stop_mixed_drill(self):
        for k in ["1", "2", "3", "4"]:
            self.root.unbind(k)
        self.show_dashboard()

    def next_mixed_question(self):
        item = random.choice(self.mixed_pool)
        while item == self.last_mixed and len(self.mixed_pool) > 1:
            item = random.choice(self.mixed_pool)
        self.last_mixed = item
        self.curr_mix = item

        others = list({x["ans"] for x in self.mixed_pool if x["ans"] != item["ans"]})
        opts = random.sample(others, min(3, len(others))) + [item["ans"]]
        random.shuffle(opts)

        self.mix_lbl.config(text=item["prompt"])
        for i in range(4):
            self.mix_buttons[i].config(text=opts[i])
        self.mix_start_time = time.time()

    def check_mixed_answer(self, idx):
        elapsed = round(min(time.time() - self.mix_start_time, 5.0), 2)
        picked = self.mix_buttons[idx].cget("text")
        t = THEMES[self.theme]
        if picked == self.curr_mix["ans"]:
            self.play_sound("correct")
            self.mix_times.append(elapsed)
            self.mix_fb.config(text=f"Correct! ({elapsed:.2f}s) ✓", fg=t["green"])
        else:
            self.play_sound("wrong")
            self.mix_times.append(5.0)
            self.mix_fb.config(text=f"Wrong! {self.curr_mix['prompt']} is {self.curr_mix['ans']}", fg=t["red"])

        avg_m = sum(self.mix_times) / len(self.mix_times)
        self.mix_speed_lbl.config(text=f"Active Pool: {len(self.mixed_pool)} items  |  Avg Speed: {avg_m:.2f}s")
        self.next_mixed_question()
    def start_lesson(self, stage_idx):
        self.music.set_study_context(True)
        self.active_stage_idx = stage_idx
        all_items = list(STAGES[stage_idx]["chars"].items())
        self.lesson_chunks = [all_items[i:i + 5] for i in range(0, len(all_items), 5)]

        progress_map = self.profile.setdefault("lesson_progress", {})
        saved_chunk = progress_map.get(str(stage_idx), 0)
        if saved_chunk >= len(self.lesson_chunks):
            saved_chunk = 0

        self.current_chunk_idx = saved_chunk
        self.start_chunk_cards()

    def start_chunk_cards(self):
        self.chunk_items = self.lesson_chunks[self.current_chunk_idx]
        self.lesson_index = 0
        self.render_lesson_card()

    def render_lesson_card(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        char, romaji = self.chunk_items[self.lesson_index]
        total_chunks = len(self.lesson_chunks)
        total_cards = len(self.chunk_items)

        tk.Label(
            self.container,
            text=f"Part {self.current_chunk_idx + 1}/{total_chunks}  •  Character {self.lesson_index + 1} of {total_cards}",
            font=("Segoe UI", 13, "bold"), bg=t["bg"], fg=t["subtext"]
        ).pack(pady=(20, 10))

        card = tk.Frame(self.container, bg=t["card"], width=460, height=320)
        card.pack(pady=10)
        card.pack_propagate(False)

        tk.Label(card, text=char, font=("Segoe UI", 100, "bold"), bg=t["card"], fg=t["fg"]).pack(pady=(15, 0))
        tk.Label(card, text=f"Pronunciation:  {romaji}", font=("Segoe UI", 18, "bold"), bg=t["card"], fg=t["accent"]).pack(pady=5)

        hint = MNEMONICS.get(char, "Focus on the stroke shape and sound association.")
        tk.Label(card, text=f"💡 Memory Tip: {hint}", font=("Segoe UI", 10, "italic"), bg=t["card"], fg=t["yellow"], wraplength=410).pack(pady=8)

        nav = tk.Frame(self.container, bg=t["bg"])
        nav.pack(pady=20)

        if self.lesson_index > 0:
            tk.Button(nav, text="← Previous", font=("Segoe UI", 11, "bold"), bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=18, pady=8, cursor="hand2", command=self.prev_card).pack(side="left", padx=10)

        if self.lesson_index + 1 < total_cards:
            tk.Button(nav, text="Next Character →", font=("Segoe UI", 11, "bold"), bg=t["accent"], fg="#ffffff", relief="flat", padx=22, pady=8, cursor="hand2", command=self.next_card).pack(side="left", padx=10)
        else:
            tk.Button(nav, text="Start Mini Quiz ✓", font=("Segoe UI", 12, "bold"), bg=t["green"], fg="#1e1e2e", relief="flat", padx=22, pady=10, cursor="hand2", command=self.start_mini_quiz).pack(side="left", padx=10)

    def prev_card(self):
        self.lesson_index -= 1
        self.render_lesson_card()

    def next_card(self):
        self.lesson_index += 1
        self.render_lesson_card()

    def start_mini_quiz(self):
        self.lesson_quiz_queue = list(self.chunk_items)
        random.shuffle(self.lesson_quiz_queue)
        self.render_lesson_checkup()

    def render_lesson_checkup(self):
        if not self.lesson_quiz_queue:
            self.show_transition_screen(
                "Mini Quiz Passed! 🎯",
                "Great job! Now complete a quick 30-question Speed Check\nusing these 5 characters.",
                "Start 30-Question Speed Check ▶",
                self.start_mini_speed_drill,
                "green"
            )
            return

        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        char, correct = self.lesson_quiz_queue[0]
        tk.Label(self.container, text=f"Mini Quiz (Part {self.current_chunk_idx + 1}/{len(self.lesson_chunks)}) — Remaining: {len(self.lesson_quiz_queue)}", font=("Segoe UI", 13, "bold"), bg=t["bg"], fg=t["accent"]).pack(pady=(20, 5))
        tk.Label(self.container, text=char, font=("Segoe UI", 100, "bold"), bg=t["bg"], fg=t["fg"]).pack(pady=15)

        all_vals = list(set(dict(self.chunk_items).values()))
        all_vals.remove(correct)
        opts = random.sample(all_vals, min(3, len(all_vals))) + [correct]
        random.shuffle(opts)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=10)

        def check_lesson_ans(pick):
            if pick == correct:
                self.play_sound("correct")
                self.lesson_quiz_queue.pop(0)
            else:
                self.play_sound("wrong")
                self.show_toast(f"Wrong! '{char}' is '{correct}'. Try again.", "red", 2200)
                item = self.lesson_quiz_queue.pop(0)
                self.lesson_quiz_queue.append(item)
            self.render_lesson_checkup()

        for i, opt in enumerate(opts):
            tk.Button(
                grid, text=opt, font=("Segoe UI", 16, "bold"), width=11, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda o=opt: check_lesson_ans(o)
            ).grid(row=i // 2, column=i % 2, padx=12, pady=10)
    def start_mini_speed_drill(self):
        self.mini_q_count = 0
        self.mini_errors = 0
        self.mini_last_char = None
        self.mini_pool = dict(self.lesson_chunks[self.current_chunk_idx])
        self.render_mini_drill_ui()
        self.next_mini_question()

    def render_mini_drill_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.stop_mini_and_menu)

        self.mini_status_lbl = tk.Label(
            self.container, text="30-Question Speed Check  |  Question: 1 / 30  |  Mistakes: 0",
            font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["accent"], padx=20, pady=8
        )
        self.mini_status_lbl.pack(pady=(20, 10))

        self.mini_char_lbl = tk.Label(self.container, text="", font=("Segoe UI", 105, "bold"), bg=t["bg"], fg=t["fg"])
        self.mini_char_lbl.pack(pady=10)

        self.mini_fb_lbl = tk.Label(self.container, text="Press keys 1-4 or click an answer", font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["subtext"])
        self.mini_fb_lbl.pack(pady=8)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=10)

        self.mini_buttons = []
        for i in range(4):
            btn = tk.Button(
                grid, text="", font=("Segoe UI", 17, "bold"), width=11, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda idx=i: self.check_mini_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=8)
            self.mini_buttons.append(btn)

        for k in range(4):
            self.root.bind(str(k + 1), lambda e, idx=k: self.check_mini_answer(idx))

    def stop_mini_and_menu(self):
        for k in ["1", "2", "3", "4"]:
            self.root.unbind(k)
        self.show_dashboard()

    def next_mini_question(self):
        if self.mini_q_count >= 30:
            for k in ["1", "2", "3", "4"]:
                self.root.unbind(k)
            self.evaluate_mini_drill()
            return

        self.mini_q_count += 1
        self.mini_status_lbl.config(text=f"30-Question Speed Check  |  Question: {self.mini_q_count} / 30  |  Mistakes: {self.mini_errors}")

        chars = list(self.mini_pool.keys())
        chosen = random.choice(chars)
        while chosen == self.mini_last_char and len(chars) > 1:
            chosen = random.choice(chars)
        self.mini_last_char = chosen
        self.mini_curr_char = chosen

        correct = self.mini_pool[chosen]
        all_vals = list(set(self.mini_pool.values()))
        all_vals.remove(correct)
        opts = random.sample(all_vals, min(3, len(all_vals))) + [correct]
        random.shuffle(opts)

        self.mini_char_lbl.config(text=chosen)
        for i in range(4):
            if i < len(opts):
                self.mini_buttons[i].config(text=opts[i], state="normal")
            else:
                self.mini_buttons[i].config(text="-", state="disabled")

    def check_mini_answer(self, idx):
        picked = self.mini_buttons[idx].cget("text")
        correct = self.mini_pool[self.mini_curr_char]
        t = THEMES[self.theme]

        if picked == correct:
            self.play_sound("correct")
            self.mini_fb_lbl.config(text="Correct! ✓", fg=t["green"])
        else:
            self.play_sound("wrong")
            self.mini_errors += 1
            self.mini_fb_lbl.config(text=f"Wrong! '{self.mini_curr_char}' is '{correct}'", fg=t["red"])
        self.next_mini_question()

    def evaluate_mini_drill(self):
        errs = self.mini_errors
        if errs >= 4:
            self.show_transition_screen(
                "Review Needed! 🔄",
                f"You made {errs} mistakes out of 30.\nLet's quickly review these 5 characters one more time!",
                "Review Characters Again →",
                self.start_chunk_cards,
                "red",
                extra_btn=("Practice 30 Questions Again ↻", self.start_mini_speed_drill)
            )
            return

        if errs == 3:
            self.show_transition_screen(
                "Are You Sure You Want to Continue? ⚠️",
                "You made 3 mistakes out of 30.\nWe recommend doing 30 questions once more, or you can continue.",
                "Continue Anyway →",
                self.complete_kana_chunk,
                "yellow",
                extra_btn=("Practice 30 Questions Again ↻", self.start_mini_speed_drill)
            )
            return

        if errs == 2:
            self.show_transition_screen(
                "Repeat Recommended 🔄",
                "You made 2 mistakes out of 30.\nOne more 30-question round will make these characters effortless!",
                "Continue to Next Part →",
                self.complete_kana_chunk,
                "yellow",
                extra_btn=("Practice 30 Questions Again ↻", self.start_mini_speed_drill)
            )
            return

        title = "Part Mastered! 🌟" if errs == 0 else "Good Job! 👍"
        msg = "Flawless 30/30! Zero mistakes!" if errs == 0 else "Great work! Only 1 mistake out of 30."
        self.show_transition_screen(
            title,
            f"{msg}\nYour percentage has been updated.",
            "Continue →",
            self.complete_kana_chunk,
            "green",
            extra_btn=("Practice 30 Questions Again ↻", self.start_mini_speed_drill)
        )

    def complete_kana_chunk(self):
        learned = self.profile.setdefault("learned_chars", [])
        for ch, _ in self.lesson_chunks[self.current_chunk_idx]:
            if ch not in learned:
                learned.append(ch)

        progress_map = self.profile.setdefault("lesson_progress", {})
        if self.current_chunk_idx + 1 < len(self.lesson_chunks):
            self.current_chunk_idx += 1
            progress_map[str(self.active_stage_idx)] = self.current_chunk_idx
            self.save_profile()
            self.start_chunk_cards()
        else:
            progress_map[str(self.active_stage_idx)] = 0
            next_idx = self.active_stage_idx + 1
            unlocked = self.profile.setdefault("unlocked_stages", [0, 5])
            sub = "You completed all parts of this stage!\nNext, mark any characters you want extra practice on."
            if next_idx < len(STAGES) and next_idx not in unlocked:
                unlocked.append(next_idx)
                sub += f"\n\n🔓 '{STAGES[next_idx]['title']}' is now UNLOCKED!"

            self.save_profile()
            self.show_transition_screen(
                "Stage Lesson Complete! 🎉",
                sub,
                "Proceed to Speed Drill Setup ▶",
                lambda: self.show_mark_uncertain_screen(self.active_stage_idx),
                "green"
            )
    def start_word_practice(self, filter_type="hiragana"):
        self.music.set_study_context(True)
        self.word_pool = self.get_unlocked_words(filter_type)
        if len(self.word_pool) < 4:
            msg = "Unlock Katakana stages first to practice Katakana words 🔒" if filter_type == "katakana" else "Unlock more Kana stages to practice words 🔒"
            self.show_toast(msg, "yellow", 3500)
            return
        self.word_reverse_active = bool(hasattr(self, "vocab_reverse") and self.vocab_reverse.get())
        self.last_word = None
        self.render_word_ui()
        self.next_word_question()

    def render_word_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.stop_word_practice)

        mode_tag = "Reverse Recall (Meaning → Japanese)" if self.word_reverse_active else "Word Reading (Japanese → Meaning)"
        tk.Label(self.container, text=f"🎌 JLPT N5 Vocabulary  •  {mode_tag}", font=("Segoe UI", 14, "bold"), bg=t["bg"], fg=t["accent"]).pack(pady=(20, 5))
        self.word_lbl = tk.Label(self.container, text="", font=("Segoe UI", 36 if self.word_reverse_active else 80, "bold"), bg=t["bg"], fg=t["fg"], wraplength=820)
        self.word_lbl.pack(pady=18)

        hint_txt = "Pick the matching Japanese word" if self.word_reverse_active else "Read the word and pick its pronunciation + meaning"
        self.word_fb_lbl = tk.Label(self.container, text=hint_txt, font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["subtext"])
        self.word_fb_lbl.pack(pady=8)

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=10)

        self.word_buttons = []
        for i in range(4):
            btn = tk.Button(
                grid, text="", font=("Segoe UI", 13 if self.word_reverse_active else 12, "bold"), width=24, height=2,
                bg=t["btn_bg"], fg=t["btn_fg"], relief="flat", cursor="hand2",
                command=lambda idx=i: self.check_word_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=8)
            self.word_buttons.append(btn)

        for k in range(4):
            self.root.bind(str(k + 1), lambda e, idx=k: self.check_word_answer(idx))

    def stop_word_practice(self):
        for k in ["1", "2", "3", "4"]:
            self.root.unbind(k)
        self.save_profile()
        self.show_dashboard()

    def next_word_question(self):
        item = random.choice(self.word_pool)
        while item == self.last_word and len(self.word_pool) > 1:
            item = random.choice(self.word_pool)
        self.last_word = item
        self.curr_word_item = item

        if self.word_reverse_active:
            prompt_str = item["meaning"].capitalize()
            correct_str = f"{item['word']}  ({item['romaji']})"
            others = list({f"{w['word']}  ({w['romaji']})" for w in self.word_pool if w["meaning"] != item["meaning"]})
        else:
            prompt_str = item["word"]
            correct_str = f"{item['romaji']}  ({item['meaning']})"
            others = list({f"{w['romaji']}  ({w['meaning']})" for w in self.word_pool if w != item})

        self.curr_word_correct = correct_str
        opts = random.sample(others, min(3, len(others))) + [correct_str]
        random.shuffle(opts)

        self.word_lbl.config(text=prompt_str)
        for i in range(4):
            self.word_buttons[i].config(text=opts[i])

    def check_word_answer(self, idx):
        picked = self.word_buttons[idx].cget("text")
        correct_str = self.curr_word_correct
        t = THEMES[self.theme]

        if picked == correct_str:
            self.play_sound("correct")
            mastered = self.profile.setdefault("vocab_mastered", [])
            if self.curr_word_item["word"] not in mastered:
                mastered.append(self.curr_word_item["word"])
            self.word_fb_lbl.config(text=f"Correct! {self.curr_word_item['word']} = {self.curr_word_item['romaji']} ({self.curr_word_item['meaning']}) ✓", fg=t["green"])
        else:
            self.play_sound("wrong")
            self.word_fb_lbl.config(text=f"Wrong! {self.curr_word_item['word']} is {self.curr_word_item['romaji']} ({self.curr_word_item['meaning']})", fg=t["red"])
        self.next_word_question()

    def show_mark_uncertain_screen(self, stage_idx):
        self.clear_ui()
        self.active_stage_idx = stage_idx
        self.marked_uncertain = set()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.show_dashboard)

        stage = STAGES[stage_idx]
        items = list(stage["chars"].items())
        is_large = len(items) > 16

        tk.Label(self.container, text="Click Characters You Are Unsure About (Turns Yellow)", font=("Segoe UI", 14, "bold"), bg=t["bg"], fg=t["fg"]).pack(pady=(10, 2))
        tk.Label(self.container, text="Marked characters will appear much more frequently during your endless speed drill.", font=("Segoe UI", 10), bg=t["bg"], fg=t["subtext"]).pack(pady=(0, 6))

        grid = tk.Frame(self.container, bg=t["bg"])
        grid.pack(pady=4)

        self.mark_buttons = {}
        cols = 7 if is_large else 5
        btn_w = 8
        btn_h = 2 if is_large else 3
        btn_font = ("Segoe UI", 11, "bold") if is_large else ("Segoe UI", 16, "bold")
        pad_y = 3 if is_large else 8

        for i, (char, romaji) in enumerate(items):
            short_r = "small っ" if "small" in romaji else romaji
            btn = tk.Button(
                grid, text=f"{char}\n({short_r})", font=btn_font,
                width=btn_w, height=btn_h, bg=t["card"], fg=t["fg"], relief="flat", cursor="hand2",
                command=lambda c=char: self.toggle_uncertain_char(c)
            )
            btn.grid(row=i // cols, column=i % cols, padx=5, pady=pad_y)
            self.mark_buttons[char] = btn

        nav = tk.Frame(self.container, bg=t["bg"])
        nav.pack(pady=12)

        tk.Button(
            nav, text="📖 Back to Lesson", font=("Segoe UI", 11, "bold"),
            bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=18, pady=8, cursor="hand2",
            command=lambda: self.start_lesson(stage_idx)
        ).pack(side="left", padx=10)

        tk.Button(
            nav, text="⚡ Start Endless Speed Drill ▶", font=("Segoe UI", 13, "bold"),
            bg=t["green"], fg="#1e1e2e", relief="flat", padx=25, pady=8, cursor="hand2",
            command=lambda: self.start_training(stage_idx)
        ).pack(side="left", padx=10)

    def toggle_uncertain_char(self, char):
        self.play_sound("click")
        t = THEMES[self.theme]
        if char in self.marked_uncertain:
            self.marked_uncertain.remove(char)
            self.mark_buttons[char].config(bg=t["card"], fg=t["fg"])
        else:
            self.marked_uncertain.add(char)
            self.mark_buttons[char].config(bg=t["yellow"], fg="#1e1e2e")
    def start_training(self, stage_idx):
        self.music.set_study_context(True)
        self.active_stage_idx = stage_idx
        self.initial_marked_uncertain = set(self.marked_uncertain)
        self.session_times = []
        self.session_char_times = {}
        self.current_char = None
        self.last_char = None
        self.render_training_ui()
        self.next_question()

    def get_active_pool(self):
        pool = {}
        st_type = STAGES[self.active_stage_idx]["type"]
        for i in range(self.active_stage_idx + 1):
            if STAGES[i]["type"] == st_type:
                pool.update(STAGES[i]["chars"])
        return pool

    def get_stage_mastery_count(self):
        curr_chars = STAGES[self.active_stage_idx]["chars"]
        mastered = 0
        for c in curr_chars:
            s = self.profile["stats"].get(c)
            if s and len(s["times"]) >= 2:
                if (sum(s["times"][-3:]) / len(s["times"][-3:])) <= MASTERY_THRESHOLD:
                    mastered += 1
        return mastered, len(curr_chars)

    def render_training_ui(self):
        self.clear_ui()
        t = THEMES[self.theme]
        self.container.config(bg=t["bg"])
        self.build_top_header(back_cmd=self.stop_and_show_results)

        body = tk.Frame(self.container, bg=t["bg"])
        body.pack(fill="both", expand=True, padx=30, pady=15)

        left_panel = tk.Frame(body, bg=t["bg"])
        left_panel.pack(side="left", fill="both", expand=True)

        badges_row = tk.Frame(left_panel, bg=t["bg"])
        badges_row.pack(pady=(0, 6))

        if self.is_hard_mode_applicable():
            tk.Label(badges_row, text="🔥 HARD MODE", font=("Segoe UI", 9, "bold"), bg=t["red"], fg="#ffffff", padx=10, pady=3).pack(side="left", padx=4)
        if self.reverse_mode.get():
            tk.Label(badges_row, text="🔄 REVERSE MODE", font=("Segoe UI", 9, "bold"), bg=t["accent"], fg="#ffffff", padx=10, pady=3).pack(side="left", padx=4)

        m_count, total_c = self.get_stage_mastery_count()
        self.stage_progress_label = tk.Label(
            left_panel,
            text=f"Stage Unlock Progress: {m_count} / {total_c} characters mastered (< {MASTERY_THRESHOLD}s)",
            font=("Segoe UI", 11, "bold"), bg=t["card"], fg=t["accent"], padx=15, pady=6
        )
        self.stage_progress_label.pack(pady=(0, 6))

        self.char_label = tk.Label(left_panel, text="", font=("Segoe UI", 105, "bold"), bg=t["bg"], fg=t["fg"])
        self.char_label.pack(pady=5)

        self.feedback_label = tk.Label(left_panel, text="Press keys 1-4 or click an answer", font=("Segoe UI", 12, "bold"), bg=t["bg"], fg=t["subtext"])
        self.feedback_label.pack(pady=6)

        btn_grid = tk.Frame(left_panel, bg=t["bg"])
        btn_grid.pack(pady=8)

        self.buttons = []
        for i in range(4):
            btn = tk.Button(
                btn_grid, text="", font=("Segoe UI", 16, "bold"),
                width=13, height=2, bg=t["btn_bg"], fg=t["btn_fg"],
                activebackground=t["btn_active"], relief="flat", cursor="hand2",
                command=lambda idx=i: self.check_answer(idx)
            )
            btn.grid(row=i // 2, column=i % 2, padx=12, pady=8)
            self.buttons.append(btn)

        for k in range(4):
            self.root.bind(str(k + 1), lambda e, idx=k: self.check_answer(idx))

        tk.Button(
            left_panel, text="⏹ Stop Drill & See Results", font=("Segoe UI", 12, "bold"),
            bg=t["red"], fg="#ffffff", relief="flat", padx=22, pady=10, cursor="hand2",
            command=self.stop_and_show_results
        ).pack(pady=12)

        right_panel = tk.Frame(body, bg=t["card"], width=230, padx=15, pady=15)
        right_panel.pack(side="right", fill="y", padx=(20, 0))
        right_panel.pack_propagate(False)

        tk.Label(right_panel, text="⚠ Struggling Characters", font=("Segoe UI", 12, "bold"), bg=t["card"], fg=t["red"]).pack(pady=(0, 10))
        self.struggle_container = tk.Frame(right_panel, bg=t["card"])
        self.struggle_container.pack(fill="both", expand=True)
        self.update_struggling_panel()

    def update_struggling_panel(self):
        for w in self.struggle_container.winfo_children():
            w.destroy()

        t = THEMES[self.theme]
        pool = self.get_active_pool()
        scored = []

        for char, romaji in pool.items():
            s = self.profile["stats"].get(char)
            if s and s["times"]:
                recent = s["times"][-3:]
                avg = sum(recent) / len(recent)
                penalty = avg + (s["errors"] * 0.8) + (1.5 if char in self.marked_uncertain else 0)
                if avg > MASTERY_THRESHOLD or s["errors"] > 0 or char in self.marked_uncertain:
                    scored.append((penalty, char, romaji, avg))

        scored.sort(reverse=True)
        for _, char, romaji, avg in scored[:5]:
            item = tk.Frame(self.struggle_container, bg=t["btn_bg"], pady=5, padx=10)
            item.pack(fill="x", pady=4)
            tk.Label(item, text=char, font=("Segoe UI", 20, "bold"), bg=t["btn_bg"], fg=t["fg"]).pack()
            tk.Label(item, text=f"{romaji}  ({avg:.1f}s)", font=("Segoe UI", 10, "bold"), bg=t["btn_bg"], fg=t["yellow"]).pack()
    def get_weighted_char(self):
        pool = self.get_active_pool()
        chars = list(pool.keys())
        weights = []

        for c in chars:
            s = self.profile["stats"].get(c, {"times": [], "errors": 0})
            times = s["times"]
            avg_time = (sum(times[-3:]) / len(times[-3:])) if times else 3.0
            weight = avg_time + (s["errors"] * 1.5)
            if c in self.marked_uncertain:
                weight *= 2.5
            if c in STAGES[self.active_stage_idx]["chars"]:
                weight *= 1.5
            weights.append(weight)

        chosen = random.choices(chars, weights=weights, k=1)[0]
        while chosen == self.last_char and len(chars) > 1:
            chosen = random.choices(chars, weights=weights, k=1)[0]
        return chosen

    def is_hard_mode_applicable(self):
        if not self.hard_mode.get():
            return False
        unlocked = self.profile.get("unlocked_stages", [0, 5])
        st_type = STAGES[self.active_stage_idx]["type"]
        return (st_type == "hiragana" and 4 in unlocked) or (st_type == "katakana" and 9 in unlocked)

    def next_question(self):
        pool = self.get_active_pool()
        self.current_char = self.get_weighted_char()
        self.last_char = self.current_char
        romaji_ans = pool[self.current_char]
        is_rev = self.reverse_mode.get()

        q_display = romaji_ans if is_rev else self.current_char
        self.correct_option = self.current_char if is_rev else romaji_ans

        distractors = []
        if self.is_hard_mode_applicable():
            for group in CONFUSING_GROUPS:
                if self.current_char in group:
                    for peer in group:
                        if peer != self.current_char and peer in pool:
                            opt_val = peer if is_rev else pool[peer]
                            if opt_val != self.correct_option and opt_val not in distractors:
                                distractors.append(opt_val)

        all_items = list(pool.keys()) if is_rev else list(set(pool.values()))
        if self.correct_option in all_items:
            all_items.remove(self.correct_option)
        for d in distractors:
            if d in all_items:
                all_items.remove(d)

        while len(distractors) < 3 and all_items:
            pick = random.choice(all_items)
            distractors.append(pick)
            all_items.remove(pick)

        options = distractors[:3] + [self.correct_option]
        random.shuffle(options)

        self.char_label.config(text=q_display, font=("Segoe UI", 75 if is_rev else 105, "bold"))
        for i in range(4):
            self.buttons[i].config(text=options[i], state="normal")

        self.start_time = time.time()

    def check_answer(self, idx):
        if not self.current_char:
            return
        pool = self.get_active_pool()
        elapsed = round(min(time.time() - self.start_time, 5.0), 3)
        selected = self.buttons[idx].cget("text")
        romaji = pool[self.current_char]
        t = THEMES[self.theme]

        if self.current_char not in self.profile["stats"]:
            self.profile["stats"][self.current_char] = {"times": [], "errors": 0, "streak_ok": 0}

        st = self.profile["stats"][self.current_char]
        char_times = st["times"]

        if selected == self.correct_option:
            self.play_sound("correct")
            char_times.append(elapsed)
            self.session_times.append(elapsed)
            self.session_char_times.setdefault(self.current_char, []).append(elapsed)

            if elapsed <= MASTERY_THRESHOLD:
                st["streak_ok"] = st.get("streak_ok", 0) + 1
                if st["streak_ok"] >= 2:
                    st["errors"] = 0
                    st["times"] = [elapsed, elapsed]
                    self.marked_uncertain.discard(self.current_char)
            else:
                st["streak_ok"] = 0

            self.feedback_label.config(text=f"Correct! ({elapsed:.2f}s)", fg=t["green"])
        else:
            self.play_sound("wrong")
            st["errors"] = st.get("errors", 0) + 1
            st["streak_ok"] = 0
            char_times.append(5.0)
            self.session_times.append(5.0)
            self.session_char_times.setdefault(self.current_char, []).append(5.0)
            self.feedback_label.config(text=f"Wrong! '{self.current_char}' = '{romaji}'", fg=t["red"])

        if len(st["times"]) > MAX_HISTORY_PER_CHAR:
            st["times"] = st["times"][-MAX_HISTORY_PER_CHAR:]

        self.update_struggling_panel()
        self.check_stage_unlock()
        self.next_question()

    def check_stage_unlock(self):
        m_count, total_c = self.get_stage_mastery_count()
        self.stage_progress_label.config(
            text=f"Stage Unlock Progress: {m_count} / {total_c} characters mastered (< {MASTERY_THRESHOLD}s)"
        )
        if m_count < total_c:
            return

        next_idx = self.active_stage_idx + 1
        unlocked = self.profile.setdefault("unlocked_stages", [0, 5])
        if next_idx < len(STAGES) and next_idx not in unlocked:
            unlocked.append(next_idx)
            self.save_profile()
            self.show_toast(f"Great job, {self.profile['username']}! Next stage unlocked 🎉", "green", 3500)

    def stop_and_show_results(self):
        self.music.set_study_context(False)
        for k in ["1", "2", "3", "4"]:
            self.root.unbind(k)

        improved = []
        pool = self.get_active_pool()
        for ch in self.initial_marked_uncertain:
            c_times = self.session_char_times.get(ch, [])
            if c_times and (sum(c_times) / len(c_times)) <= MASTERY_THRESHOLD:
                improved.append(f"{ch} ({pool.get(ch, '')})")

        if len(self.session_times) >= 3:
            avg = round(sum(self.session_times) / len(self.session_times), 2)
            self.profile["history"].append({"date": datetime.now().strftime("%d %b"), "avg_time": avg})

        self.save_profile()
        render_analytics_view(self.container, THEMES[self.theme], self.profile["history"], improved, self.show_dashboard)

if __name__ == "__main__":
    root = tk.Tk()
    app = KanaFlowApp(root)
    root.mainloop()