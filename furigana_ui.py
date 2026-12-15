# furigana_ui.py
# Custom Zero-Dependency Tkinter Canvas Renderer for Japanese Furigana (Ruby Text)

import re
import tkinter as tk
import tkinter.font as tkfont

TOKEN_PATTERN = re.compile(r"\[([^|\]]+)\|([^\]]+)\]")

def parse_furigana_segments(text):
    """Splits text like '[毎日|まいにち] [駅|えき]へ' into (base_text, furigana_or_None) tuples."""
    segments = []
    pos = 0
    for match in TOKEN_PATTERN.finditer(text):
        if match.start() > pos:
            segments.append((text[pos:match.start()], None))
        segments.append((match.group(1), match.group(2)))
        pos = match.end()
    if pos < len(text):
        segments.append((text[pos:], None))
    return segments

def render_furigana_canvas(parent, lines, theme, show_furigana=True, font_size=18, max_width=760, align="center"):
    """Renders one or multiple Japanese lines with centered Furigana ruby text above Kanji."""
    t = theme
    base_font = tkfont.Font(family="Segoe UI", size=font_size, weight="bold")
    furi_font = tkfont.Font(family="Segoe UI", size=max(9, int(font_size * 0.46)), weight="bold")

    furi_offset = int(font_size * 0.90) + 6 if show_furigana else 0
    line_height = int(font_size * 1.45) + furi_offset + 22

    # Pre-layout tokens into wrapped visual rows
    wrapped_rows = []
    for raw_line in lines:
        segments = parse_furigana_segments(raw_line)
        current_row = []
        row_w = 0

        for base_txt, furi_txt in segments:
            # Break plain segments character-by-character for clean line wrapping
            chunks = [(base_txt, furi_txt)] if furi_txt else [(ch, None) for ch in base_txt]
            for b_part, f_part in chunks:
                bw = base_font.measure(b_part)
                fw = furi_font.measure(f_part) if (f_part and show_furigana) else 0
                tok_w = max(bw, fw) + (2 if f_part else 0)

                if row_w + tok_w > max_width - 20 and current_row:
                    wrapped_rows.append((current_row, row_w))
                    current_row = []
                    row_w = 0

                current_row.append((b_part, f_part, tok_w))
                row_w += tok_w

        if current_row:
            wrapped_rows.append((current_row, row_w))

    total_h = max(75, len(wrapped_rows) * line_height + 28)
    canvas = tk.Canvas(parent, width=max_width, height=total_h, bg=t["card"], highlightthickness=0)

    for r_idx, (row_tokens, total_row_w) in enumerate(wrapped_rows):
        base_y = 10 + r_idx * line_height + (furi_offset if show_furigana else 4)
        start_x = ((max_width - total_row_w) / 2.0) if align == "center" else 10.0
        cur_x = start_x

        for b_part, f_part, tok_w in row_tokens:
            center_x = cur_x + (tok_w / 2.0)
            if f_part and show_furigana:
                canvas.create_text(
                    center_x, base_y - furi_offset,
                    text=f_part, font=furi_font, fill=t["accent"], anchor="n"
                )
            canvas.create_text(
                center_x, base_y,
                text=b_part, font=base_font, fill=t["fg"], anchor="n"
            )
            cur_x += tok_w

    return canvas