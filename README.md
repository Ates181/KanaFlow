<p align="center">
  <img src="minimize.png" width="140" alt="KanaFlow Logo" />
</p>

# KanaFlow — Complete JLPT N5 Kana, Kanji, Vocabulary & Furigana Reading Suite

**KanaFlow** is a zero-dependency, open-source desktop application built with Python and Tkinter to take learners from zero to full **JLPT N5** readiness—covering **Hiragana & Katakana (including all 66 Yōon combos)**, **110 core JLPT N5 Kanji**, **~800 JLPT N5 Vocabulary words**, and **Furigana-assisted Sentence Translations, Exam Dialogues & Context Reading Traps**.

## ✨ Key Features

* **Personalized Onboarding, Soft Streak & Study Guide:** Customize your username and starting knowledge level for Hiragana and Katakana, track a pressure-free daily **Soft Streak (`🔥`)**, and follow a built-in step-by-step JLPT N5 roadmap.
* **Complete 10-Stage Kana Curriculum (Including All 66 Yōon Combos):** Master all basic characters, Dakuten/Handakuten, small `っ/ッ` (Sokuon), and all 33 Hiragana + 33 Katakana Yōon combos (`きゃ`, `しゃ`, `ちゃ`, etc.) in 5-character micro-lessons with 30-question speed checks.
* **110 JLPT N5 Kanji with 30-Question Speed Checks & Timed Drills:** Study 5 Kanji at a time with dual On'yomi/Kun'yomi Furigana readings and visual memory hints, pass 30-question speed checks with tiered feedback (`0`, `1`, `2`, `3` mistakes + instant retry option), and take full-stage timed Kanji Speed Drills.
* **~800 JLPT N5 Core Vocabulary:** Practice Hiragana and Katakana vocabulary words unlocked progressively as you advance through stages.
* **Furigana Reading Engine & Context Reading Quiz:** Translate real Japanese sentences and JLPT N5 exam dialogues with centered **Furigana** rendered directly above Kanji (`Furigana: ON / OFF` toggle), plus test yourself on tricky **Context Reading Pairs** (e.g., `一日` reading as `ついたち` vs `いちにち`).
* **Custom Mixed Speed Drill:** Select any combination of learned **Hiragana**, **Katakana**, and **N5 Kanji** to build a personalized reflex speed drill.
* **Adaptive Reflex Speed Drill & Uncertain Highlighting:** Mark uncertain characters in yellow to boost their frequency, track your reaction speed (`1–4` keys or mouse clicks), and watch struggling characters automatically clear once you answer them fast twice in a row.
* **Independent Hard Mode & Reverse Mode:** Unlocks look-alike character traps independently once all Hiragana or Katakana stages are completed, plus a Reverse Mode (Romaji → Kana).
* **Light, Dark & OLED Pure Black Themes:** Includes a true `#000000` OLED theme for battery saving, persistent Windowed/Fullscreen modes, custom brush-stroke icons, and synthesized soft acoustic sound effects.
* **In-App Auto-Updater, Clean Uninstaller & Progress Chart:** Check for updates directly from the top bar or Settings tab without losing your saved progress (`kanaflow_profile.json`), view a multi-day progress line chart, or cleanly uninstall in one click.

## 🚀 Quick Start (1-Click Setup & Launch)

1. Download the latest **`KanaFlow-N5-v1.0.3.zip`** from the **Releases** section (or click **`<> Code` → Download ZIP**).
2. Extract the ZIP folder anywhere on your PC.
3. Double-click **`Launch_KanaFlow.bat`** once — it automatically detects Python (even if *"Add to PATH"* was unchecked during setup), generates a smooth 256×256 rounded **`KanaFlow`** shortcut on your Desktop, and launches the app silently without a terminal window (requires Python 3.8+).

## 📂 Project Structure

* `KanaFlow.py` — Main application engine, splash screen, micro-lesson flow, sound synthesizer, and adaptive weighting algorithm.
* `kana_data.py` — Complete 10-stage Hiragana & Katakana curriculum (including all 66 Yōon combos), mnemonics, and Hard Mode look-alike groups.
* `n5_content.py` — Complete 110 JLPT N5 Kanji stages with visual memory hints.
* `n5_vocab_full.py` — Comprehensive ~800 JLPT N5 core vocabulary database.
* `n5_reading.py` — JLPT N5 sentence translations, exam-style dialogues, and Context Reading Pairs with Furigana tags.
* `furigana_ui.py` — Custom zero-dependency Tkinter Canvas ruby-text renderer for Furigana above Kanji.
* `analytics_ui.py` — Custom Tkinter Canvas line chart and session improvement summary renderer.
* `Launch_KanaFlow.bat` — Smart Python detector, automatic Desktop shortcut creator, and windowless Windows launcher.
* `updater.py` & `uninstaller.py` — Background modules powering the in-app updater and clean uninstaller.

## 📝 License

Open-source under the **MIT License**.