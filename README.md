<p align="center">
  <img src="minimize.png" width="140" alt="KanaFlow Logo" />
</p>
# KanaFlow — Complete JLPT N5 Kana, Kanji, Vocabulary & Reading Suite

**KanaFlow** is a zero-dependency, open-source desktop application built with Python and Tkinter to take learners from zero to full **JLPT N5** readiness—covering **Hiragana**, **Katakana**, **110 core JLPT N5 Kanji**, **~800 JLPT N5 Vocabulary words**, **Sentence Translations**, and **Exam-Style Dialogues**.

## ✨ Key Features

* **Personalized Onboarding & Study Guide:** Set your username and starting knowledge level (scratch, first 15, first 30, or all 46 basic characters) for Hiragana and Katakana, plus follow a built-in step-by-step JLPT N5 roadmap.
* **5-Character & 5-Kanji Micro-Lessons (Chunking):** Breaks stages into bite-sized 5-item lessons with visual mnemonics, mini checkup quizzes, and 30-question speed checks. Progress saves automatically after every chunk.
* **Complete 110 JLPT N5 Kanji & ~800 N5 Vocabulary:** Master all 110 essential N5 Kanji with memory hints and practice stage-unlocked Hiragana & Katakana vocabulary words.
* **Sentence Translation & JLPT N5 Exam Dialogues:** Translate real Japanese sentences and exam-style conversations in your mind first, then reveal the Romaji, English meaning, and grammar notes to self-evaluate.
* **True Learned-Only Mixed Review:** Combines only the Hiragana, Katakana, and N5 Kanji you have genuinely completed or mastered into a single mixed recall drill.
* **Adaptive Reflex Speed Drill & Uncertain Highlighting:** Mark uncertain characters in yellow to boost their frequency, track your reaction speed (`1–4` keys or mouse clicks), and monitor your top 5 struggling characters live.
* **Independent Hard Mode & Reverse Mode:** Unlocks look-alike character traps independently once 46 basic Hiragana or 46 basic Katakana are completed, plus a Reverse Mode (Romaji → Kana).
* **Light, Dark & OLED Pure Black Themes:** Includes a true `#000000` OLED theme for battery saving, persistent Windowed/Fullscreen modes, custom brush-stroke icons, and synthesized soft acoustic sound effects.
* **Long-Term Progress Line Chart:** Tracks your session averages locally and plots a multi-day progress graph showing your overall speed improvement.

## 🚀 Quick Start (1-Click Setup & Launch)

1. Click the green **`<> Code`** button above and select **Download ZIP**.
2. Extract the ZIP folder anywhere on your PC.
3. Double-click **`Launch_KanaFlow.bat`** once — it will automatically generate a rounded-corner **`KanaFlow`** shortcut on your Desktop and launch the app silently without a terminal window (requires Python 3.8+).

## 📂 Project Structure

* `KanaFlow.py` — Main application engine, splash screen, micro-lesson flow, sound synthesizer, and adaptive weighting algorithm.
* `kana_data.py` — Hiragana & Katakana curriculum stages, mnemonics, and Hard Mode look-alike groups.
* `n5_content.py` — Complete 110 JLPT N5 Kanji stages with visual memory hints.
* `n5_vocab_full.py` — Comprehensive ~800 JLPT N5 core vocabulary database.
* `n5_reading.py` — JLPT N5 sentence translation cards and exam-style dialogues.
* `analytics_ui.py` — Custom Tkinter Canvas line chart and session improvement summary renderer.
* `Launch_KanaFlow.bat` — One-click automatic Desktop shortcut creator and windowless Windows launcher.

## 📝 License

Open-source under the **MIT License**.
