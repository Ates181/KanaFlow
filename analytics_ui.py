# analytics_ui.py
import tkinter as tk

def render_analytics_view(parent, theme, history, improved_chars, back_callback):
    for w in parent.winfo_children():
        w.destroy()

    t = theme
    parent.config(bg=t["bg"])

    # Header
    top_bar = tk.Frame(parent, bg=t["bg"])
    top_bar.pack(fill="x", padx=30, pady=15)

    tk.Label(
        top_bar, text="Session Summary & Long-Term Progress",
        font=("Segoe UI", 18, "bold"), bg=t["bg"], fg=t["fg"]
    ).pack(side="left")

    tk.Button(
        top_bar, text="← Back to Menu", font=("Segoe UI", 10, "bold"),
        bg=t["btn_bg"], fg=t["fg"], relief="flat", padx=14, pady=6,
        cursor="hand2", command=back_callback
    ).pack(side="right", padx=(0, 105))

    # Improved Marked Characters Banner
    if improved_chars:
        imp_frame = tk.Frame(parent, bg=t["card"], padx=20, pady=10)
        imp_frame.pack(fill="x", padx=30, pady=5)
        imp_text = "✨ Improved on your marked characters:  " + "   |   ".join(improved_chars)
        tk.Label(
            imp_frame, text=imp_text, font=("Segoe UI", 11, "bold"),
            bg=t["card"], fg=t["green"], wraplength=820
        ).pack()

    if not history:
        tk.Label(
            parent, text="No completed speed sessions yet. Finish a drill to see your progress graph!",
            font=("Segoe UI", 12), bg=t["bg"], fg=t["subtext"]
        ).pack(pady=80)
        return

    # Overall Speed Change Banner
    first_avg = history[0]["avg_time"]
    last_avg = history[-1]["avg_time"]
    pct_change = ((first_avg - last_avg) / first_avg) * 100

    if len(history) == 1:
        summary = f"First Session Recorded! Average Speed: {first_avg:.2f}s"
        s_color = t["accent"]
    else:
        direction = "faster" if pct_change >= 0 else "slower"
        summary = (
            f"First Game ({history[0]['date']}): {first_avg:.2f}s   →   "
            f"Latest Game ({history[-1]['date']}): {last_avg:.2f}s   |   "
            f"Overall Change: {abs(pct_change):.1f}% {direction}!"
        )
        s_color = t["green"] if pct_change >= 0 else t["red"]

    banner = tk.Frame(parent, bg=t["card"], padx=20, pady=10)
    banner.pack(fill="x", padx=30, pady=5)
    tk.Label(banner, text=summary, font=("Segoe UI", 11, "bold"), bg=t["card"], fg=s_color).pack()

    # Line Chart Canvas
    w, h = 840, 380
    canvas = tk.Canvas(parent, width=w, height=h, bg=t["card"], highlightthickness=0)
    canvas.pack(pady=15, padx=30)

    pad_l, pad_r, pad_t, pad_b = 65, 45, 40, 70
    plot_w = w - pad_l - pad_r
    plot_h = h - pad_t - pad_b

    canvas.create_line(pad_l, pad_t, pad_l, h - pad_b, fill=t["subtext"], width=2)
    canvas.create_line(pad_l, h - pad_b, w - pad_r, h - pad_b, fill=t["subtext"], width=2)

    for sec in range(0, 6):
        y = (h - pad_b) - (sec / 5.0) * plot_h
        canvas.create_line(pad_l, y, w - pad_r, y, fill=t["btn_bg"], dash=(4, 4))
        canvas.create_text(pad_l - 25, y, text=f"{sec}.0s", fill=t["subtext"], font=("Segoe UI", 9))

    recent = history[-10:]
    n = len(recent)
    points = []

    for i, item in enumerate(recent):
        x = pad_l + (plot_w / 2 if n == 1 else (i / (n - 1)) * plot_w)
        y = (h - pad_b) - (min(item["avg_time"], 5.0) / 5.0) * plot_h
        points.append((x, y, item))

    for i in range(len(points) - 1):
        canvas.create_line(points[i][0], points[i][1], points[i+1][0], points[i+1][1], fill=t["accent"], width=3)

    for idx, (x, y, item) in enumerate(points):
        canvas.create_oval(x - 6, y - 6, x + 6, y + 6, fill=t["green"], outline=t["card"], width=2)
        canvas.create_text(x, y - 16, text=f"{item['avg_time']:.2f}s", fill=t["fg"], font=("Segoe UI", 9, "bold"))
        game_no = len(history) - n + idx + 1
        canvas.create_text(x, h - pad_b + 18, text=f"Game #{game_no}", fill=t["fg"], font=("Segoe UI", 9, "bold"))
        canvas.create_text(x, h - pad_b + 36, text=item["date"], fill=t["subtext"], font=("Segoe UI", 9))