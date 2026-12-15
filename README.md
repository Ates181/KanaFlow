<p align="center">
  <img src="minimize.png" width="140" alt="KanaFlow Logo" />
</p>

# KanaFlow — Complete JLPT N5 Kana, Grammar, Kanji, Vocabulary & Reading Suite

**KanaFlow** is a zero-dependency, open-source desktop application built with Python and Tkinter to take learners from zero to full **JLPT N5** readiness—covering **Hiragana & Katakana (including all 66 Yōon combos)**, **762 unique JLPT N5 Vocabulary words**, **JLPT N5 Grammar & Particles (with 35-question Exam Quiz)**, **110 core JLPT N5 Kanji**, and **Furigana-assisted Sentences, Exam Dialogues, Context Traps & Dokkai Comprehension Passages**.

## ✨ Key Features

* **Zero-to-N5 Onboarding, Soft Streak & 7-Step Study Guide:** Customize your starting level (starts beginners on **Stage 1 Hiragana** and **Stage 6 Katakana**), track your daily **Soft Streak (`🔥`)**, and follow the built-in 7-step JLPT N5 roadmap.
* **Complete 10-Stage Kana Curriculum (Including All 66 Yōon Combos):** Master all basic characters, Dakuten/Handakuten, small `っ/ッ` (Sokuon), and all 33 Hiragana + 33 Katakana Yōon combos (`きゃ`, `しゃ`, `ちゃ`, etc.) in 5-character micro-lessons with 30-question speed checks.
* **JLPT N5 Grammar & Particles (`📐 Grammar (N5)`):** 6 structured grammar stages covering core particles (`は・が・を・の・も・と・に・で・へ・から・まで`), verb tenses, `い`/`な`-adjectives, `て`-form, permissions/prohibitions, and comparisons—plus a **35-question JLPT N5 Particle & Grammar Exam Quiz** with instant explanations.
* **110 JLPT N5 Kanji with 30-Question Speed Checks & Timed Drills:** Study 5 Kanji at a time with dual On'yomi/Kun'yomi Furigana readings and visual memory hints, pass 30-question speed checks with tiered feedback (`0`, `1`, `2`, `3` mistakes + instant retry option), and take full-stage timed Kanji Speed Drills.
* **762 Unique JLPT N5 Core Vocabulary Words:** Practice Hiragana, Katakana, or Mixed unlocked words in both **Word Reading (JP → Meaning)** and **Reverse Recall (Meaning → JP)** modes.
* **Furigana Reading Engine, Context Traps & Dokkai Passages:** Translate 40 N5 sentences and 12 exam dialogues with centered **Furigana** (`Furigana: ON / OFF` toggle), master 8 tricky **Context Reading Pairs** (e.g., `一日` reading as `ついたち` vs `いちにち`), and solve 6 **Dokkai Reading Comprehension Passages** with multiple-choice exam questions.
* **Custom Mixed Speed Drill:** Select any combination of learned **Hiragana**, **Katakana**, and **N5 Kanji** to build a personalized reflex speed drill.
* **Adaptive Reflex Speed Drill & Uncertain Highlighting:** Mark uncertain characters in yellow to boost their frequency, track your reaction speed (`1–4` keys or mouse clicks), and watch struggling characters automatically clear once you answer them fast twice in a row.
* **Independent Hard Mode & Reverse Mode:** Unlocks look-alike character traps independently once all Hiragana or Katakana stages are completed, plus a Reverse Mode (Romaji → Kana).
* **Light, Dark & OLED Pure Black Themes:** Includes a true `#000000` OLED theme, persistent Windowed/Fullscreen modes with jitter-free floating controls, custom brush-stroke icons, and synthesized soft acoustic sound effects.
* **Upgraded Lofi Vinyl Player (4 Built-In Playlists + Custom MP3s):** Spin up loudness-normalized built-in mixes (`Rainy Study`, `Japanese Jazz & Cafe`, `Quiet Night Piano`, `Tokyo Midnight Chill`) with chapter splitting (`playlist_chapters.json`), cover GIFs, seek bar, and Smart Mix/Shuffle/Sequential playback.
* **In-App Auto-Updater, Clean Uninstaller & Progress Chart:** Check for updates directly from the top bar or Settings tab without losing your saved progress (`kanaflow_profile.json`), view a multi-day progress line chart, or cleanly uninstall in one click.

## 🚀 Quick Start (1-Click Setup & Launch)

1. Download the latest **`KanaFlow-N5-v1.1.0.zip`** from the **Releases** section (or click **`<> Code` → Download ZIP**).
2. Extract the ZIP folder anywhere on your PC.
3. Double-click **`Launch_KanaFlow.bat`** once — it automatically detects Python (even if *"Add to PATH"* was unchecked during setup), generates a smooth 256×256 rounded **`KanaFlow`** shortcut on your Desktop, and launches the app silently without a terminal window (requires Python 3.8+).

## 📂 Project Structure

* `KanaFlow.py` — Main application engine, splash screen, micro-lesson flow, sound synthesizer, and adaptive weighting algorithm.
* `kana_data.py` — Complete 10-stage Hiragana & Katakana curriculum (including all 66 Yōon combos), mnemonics, and Hard Mode look-alike groups.
* `n5_grammar.py` — Complete 6-stage JLPT N5 Grammar & Particles curriculum plus 35-question exam quiz.
* `n5_content.py` — Complete 110 JLPT N5 Kanji stages with visual memory hints.
* `n5_vocab_full.py` — Comprehensive 762-word JLPT N5 core vocabulary database.
* `n5_reading.py` — JLPT N5 sentence translations, exam-style dialogues, Context Reading Pairs, and Dokkai comprehension passages.
* `furigana_ui.py` — Custom zero-dependency Tkinter Canvas ruby-text renderer for Furigana above Kanji.
* `analytics_ui.py` — Custom Tkinter Canvas line chart and session improvement summary renderer.
* `music_player.py` — Windows MCI Lofi Vinyl Player, 4-playlist chapter splitter, and hover drawer UI.
* `Launch_KanaFlow.bat` — Smart Python detector, automatic Desktop shortcut creator, and windowless Windows launcher.
* `updater.py`, `version.txt` & `uninstaller.py` — Background modules powering the in-app updater and clean uninstaller.

## 📝 License

Open-source under the **MIT License**.
