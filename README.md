<p align="center">
  <img src="minimize.png" width="140" alt="KanaFlow Logo" />
</p>

# KanaFlow — Complete JLPT N5 Kana, Kanji, Vocabulary & Furigana Reading Suite

**KanaFlow** is a zero-dependency, open-source desktop application built with Python and Tkinter to take learners from zero to full **JLPT N5** readiness—covering **Hiragana**, **Katakana**, **110 core JLPT N5 Kanji**, **~800 JLPT N5 Vocabulary words**, and **Furigana-assisted Sentence Translations & Exam Dialogues**.

## ✨ Key Features

* **Personalized Onboarding & Study Guide:** Customize your username and starting knowledge level (scratch, first 15, first 30, or all 46 basic characters) for Hiragana and Katakana, plus follow a built-in step-by-step JLPT N5 roadmap.
* **5-Character & 5-Kanji Micro-Lessons (Chunking):** Breaks stages into bite-sized 5-item lessons with visual mnemonics, dual On'yomi/Kun'yomi Furigana readings, mini checkup quizzes, and 30-question speed checks. Progress saves automatically after every chunk.
* **Complete 110 JLPT N5 Kanji & ~800 N5 Vocabulary:** Master all 110 essential N5 Kanji with memory hints and practice stage-unlocked Hiragana & Katakana vocabulary words.
* **Custom Furigana (Ruby Text) Reading Engine:** Practice real Japanese sentences and JLPT N5 exam-style dialogues with centered Hiragana Furigana rendered directly above Kanji—complete with an instant **`Furigana: ON / OFF`** toggle.
* **True Learned-Only Mixed Review:** Combines only the Hiragana, Katakana, and N5 Kanji you have genuinely completed or mastered into a single mixed recall drill.
* **Adaptive Reflex Speed Drill & Uncertain Highlighting:** Mark uncertain characters in yellow to boost their frequency, track your reaction speed (`1–4` keys or mouse clicks), and monitor your top 5 struggling characters live.
* **Independent Hard Mode & Reverse Mode:** Unlocks look-alike character traps independently once 46 basic Hiragana or 46 basic Katakana are completed, plus a Reverse Mode (Romaji → Kana).
* **Light, Dark & OLED Pure Black Themes:** Includes a true `#000000` OLED theme for battery saving, persistent Windowed/Fullscreen modes, custom brush-stroke icons, and synthesized soft acoustic sound effects.
* **Long-Term Progress Line Chart:** Tracks your session averages locally and plots a multi-day progress graph showing your overall speed improvement.

## 🚀 Quick Start (1-Click Setup & Launch)

1. Download the latest **`KanaFlow-N5-v1.0.2.zip`** from the **Releases** section (or click **`<> Code` → Download ZIP**).
2. Extract the ZIP folder anywhere on your PC.
3. Double-click **`Launch_KanaFlow.bat`** once — it automatically detects Python (even if *"Add to PATH"* was unchecked during setup), generates a smooth 256×256 rounded **`KanaFlow`** shortcut on your Desktop, and launches the app silently without a terminal window (requires Python 3.8+).

## 🔄 1-Click Auto-Updater & Clean Uninstaller

* **Update:** Double-click **`Update_KanaFlow.bat`** inside your KanaFlow folder to pull the latest features and bug fixes from GitHub while **preserving your saved progress (`kanaflow_profile.json`)**.
* **Uninstall:** Double-click **`Uninstall_KanaFlow.bat`** to cleanly remove the Desktop shortcut, temporary audio cache, and all application files in one step.

## 📂 Project Structure

* `KanaFlow.py` — Main application engine, splash screen, micro-lesson flow, sound synthesizer, and adaptive weighting algorithm.
* `kana_data.py` — Hiragana & Katakana curriculum stages, mnemonics, and Hard Mode look-alike groups.
* `n5_content.py` — Complete 110 JLPT N5 Kanji stages with visual memory hints.
* `n5_vocab_full.py` — Comprehensive ~800 JLPT N5 core vocabulary database.
* `n5_reading.py` — JLPT N5 sentence translation cards and exam-style dialogues with Furigana tags.
* `furigana_ui.py` — Custom zero-dependency Tkinter Canvas ruby-text renderer for Furigana above Kanji.
* `analytics_ui.py` — Custom Tkinter Canvas line chart and session improvement summary renderer.
* `Launch_KanaFlow.bat` — Smart Python detector, automatic Desktop shortcut creator, and windowless Windows launcher.
* `Update_KanaFlow.bat` & `updater.py` — Antivirus-safe Python auto-updater that keeps user progress intact.
* `Uninstall_KanaFlow.bat` & `uninstaller.py` — One-click clean uninstaller.

## 📝 License

Open-source under the **MIT License**.
