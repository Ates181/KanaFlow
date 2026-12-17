<p align="center">
  <img src="/src/assets/images/minimize.png" alt="KanaFlow" width="350" />
</p>

# 🌸 KanaFlow `N5-v2.0.0` — Next-Gen Offline Desktop JLPT N5 Study Suite

> **A massive architectural leap!** Rebuilt from the ground up—migrating from its legacy Python roots to a modern **React + TypeScript + Tailwind CSS v4** and **Electron** native desktop stack. Faster, sleeker, and packed with everything you need to conquer JLPT N5 completely offline.

**KanaFlow** is a 100% local, standalone offline Japanese learning desktop application taking learners from zero to full **JLPT N5** readiness—covering **Hiragana & Katakana (including all 66 Yōon combos)**, **762 JLPT N5 Vocabulary words**, **JLPT N5 Grammar & Particles (6 stages + 35-Q Exam Quiz)**, **110 core N5 Kanji**, **Verb/Adjective Conjugations, Counters, Jukugo Compounds, Reading/Dokkai Passages, Full N5 Mock Exam**, and a built-in **Local MP3 Lofi Vinyl Player** backed by your `lofi_cache/` folder.

## ⚡ Fast Download & Quick Start

1. Click the green **`<> Code`** button at the top of this page.
2. Select **Download ZIP** and extract the ZIP folder anywhere on your PC.
3. *(Optional)* Drop your downloaded `.mp3` music files directly inside **`lofi_cache/`** (using any filenames you want).
4. Double-click **`Launch_KanaFlow.bat`** and start studying!
   - On first run on a brand-new PC (even with no Node.js installed), the launcher downloads everything needed into the folder and opens KanaFlow as a standalone desktop window.
   - After first setup, KanaFlow runs **100% offline**—even from the `KanaFlow` shortcut created on your Desktop.

## 🔥 What's New in `N5-v2.0.0`?

- **Complete Engine Rewrite:** Migrated from Python to a blazing-fast **TypeScript, React, and Electron** architecture for instant response times and smooth performance.
- **Brand-New Modern GUI:** Redesigned from scratch with **Tailwind CSS v4**—delivering a distraction-free, aesthetic, and responsive native desktop study environment.
- **Full-Stack N5 Curriculum:** Expanded into an all-in-one suite featuring 762 vocab words, 6-stage grammar drills, Dokkai reading passages, and full mock exams.

## ✨ Key Features

- **Standalone Desktop Window (No Chrome/Edge):** Opens in its own native desktop application window powered by a clean local engine. No browser tabs or internet connection required to study.
- **Brand-New PC Auto-Setup:** Double-clicking **`Launch_KanaFlow.bat`** automatically checks for Node.js, downloads portable Node.js into `runtime/node/` if missing, installs packages + standalone desktop runtime, builds the offline bundle, creates your `KanaFlow` desktop icon, and launches the app.
- **Custom MP3 Music Folder (`lofi_cache/`):** Drop your own `.mp3` files with any filenames directly inside **`lofi_cache/`** (or inside subfolders `rain`, `tokyo_lofi`, `japanese_bamboo`, `tokyo_funky_lofi`) before sharing or launching—KanaFlow discovers and plays them automatically.
- **GitHub Version Check & Updater Only:** Internet is used solely if you check for or download a newer release from GitHub (`Ates181/KanaFlow`), preserving your `lofi_cache/` music, portable `runtime/`, and saved study profile.

## 📂 Clean Project Structure

- `Launch_KanaFlow.bat` — Single-click fresh PC setup & desktop launcher.
- `electron-main.cjs` & `electron-preload.cjs` — Standalone native desktop window wrapper.
- `server.ts` — Local Express media & GitHub release updater server.
- `lofi_cache/` — Place your `.mp3` files directly here with any filenames.
- `version.txt` — Current local release tag (`N5-v2.0.0`).
- `src/` — Modular React + TypeScript + Tailwind CSS v4 application and N5 datasets.

## 📝 License

Open-source under the **MIT License**.
