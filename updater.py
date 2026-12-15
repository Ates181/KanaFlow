import os
import re
import sys
import shutil
import zipfile
import tempfile
import urllib.request
import tkinter as tk
from tkinter import ttk

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

REPO_OWNER = "Ates181"
REPO_NAME = "KanaFlow"
BRANCH = "main"

ZIP_URL = f"https://github.com/{REPO_OWNER}/{REPO_NAME}/archive/refs/heads/{BRANCH}.zip"
VERSION_URL = f"https://raw.githubusercontent.com/{REPO_OWNER}/{REPO_NAME}/{BRANCH}/version.txt"


def parse_version_tuple(ver_str):
    cleaned = ver_str.strip()
    if cleaned.lower().startswith("n5-"):
        cleaned = cleaned[3:]
    cleaned = cleaned.lstrip("vV").strip()
    nums = []
    for part in cleaned.split("."):
        digits = "".join(ch for ch in part if ch.isdigit())
        nums.append(int(digits) if digits else 0)
    while len(nums) < 3:
        nums.append(0)
    return tuple(nums)


def get_local_version():
    v_path = os.path.join(BASE_DIR, "version.txt")
    if os.path.exists(v_path):
        try:
            with open(v_path, "r", encoding="utf-8") as f:
                val = f.read().strip()
                if val:
                    return val
        except Exception:
            pass

    main_path = os.path.join(BASE_DIR, "KanaFlow.py")
    if os.path.exists(main_path):
        try:
            with open(main_path, "r", encoding="utf-8") as f:
                head = f.read(2048)
            match = re.search(r'APP_VERSION\s*=\s*["\']([^"\']+)["\']', head)
            if match:
                return match.group(1).strip()
        except Exception:
            pass

    return "v1.0.4"


def check_for_update_status():
    local_ver = get_local_version()
    try:
        req = urllib.request.Request(VERSION_URL, headers={"User-Agent": "KanaFlow-Updater"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            remote_ver = resp.read().decode("utf-8").strip()
        if not remote_ver:
            return "error", local_ver, local_ver
        is_newer = parse_version_tuple(remote_ver) > parse_version_tuple(local_ver)
        return ("update_available" if is_newer else "up_to_date"), remote_ver, local_ver
    except Exception:
        return "error", local_ver, local_ver


def check_for_update():
    status, remote_ver, local_ver = check_for_update_status()
    return (status == "update_available"), remote_ver, local_ver


def run_update(progress_cb=None):
    tmp_dir = tempfile.mkdtemp(prefix="kanaflow_upd_")
    zip_path = os.path.join(tmp_dir, "update.zip")
    try:
        if progress_cb:
            progress_cb("Downloading update package from GitHub (0%)...", 0)

        req = urllib.request.Request(ZIP_URL, headers={"User-Agent": "KanaFlow-Updater"})
        with urllib.request.urlopen(req, timeout=45) as resp, open(zip_path, "wb") as out:
            total_bytes = int(resp.headers.get("Content-Length") or 0)
            downloaded = 0
            while True:
                chunk = resp.read(32768)
                if not chunk:
                    break
                out.write(chunk)
                downloaded += len(chunk)
                if progress_cb:
                    if total_bytes > 0:
                        pct = min(50, int((downloaded / total_bytes) * 50))
                        mb_done = downloaded / (1024 * 1024)
                        mb_tot = total_bytes / (1024 * 1024)
                        progress_cb(f"Downloading package: {mb_done:.1f} / {mb_tot:.1f} MB ({pct * 2}%)", pct)
                    else:
                        mb_done = downloaded / (1024 * 1024)
                        progress_cb(f"Downloading package: {mb_done:.1f} MB...", 25)

        if progress_cb:
            progress_cb("Extracting archive...", 55)

        extract_dir = os.path.join(tmp_dir, "extracted")
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(extract_dir)

        subfolders = [
            os.path.join(extract_dir, d)
            for d in os.listdir(extract_dir)
            if os.path.isdir(os.path.join(extract_dir, d))
        ]
        if not subfolders:
            raise RuntimeError("Downloaded archive is empty.")
        src_root = subfolders[0]

        preserve_files = {"kanaflow_profile.json", "custom_playlists.json"}
        file_pairs = []
        for root_dir, _, files in os.walk(src_root):
            rel_path = os.path.relpath(root_dir, src_root)
            dest_dir = BASE_DIR if rel_path == "." else os.path.join(BASE_DIR, rel_path)
            for fname in files:
                if rel_path == "." and fname in preserve_files:
                    continue
                file_pairs.append((os.path.join(root_dir, fname), dest_dir, fname))

        total_files = len(file_pairs)
        for idx, (src_f, dest_dir, fname) in enumerate(file_pairs, start=1):
            os.makedirs(dest_dir, exist_ok=True)
            shutil.copy2(src_f, os.path.join(dest_dir, fname))
            if progress_cb:
                pct = 55 + int((idx / max(1, total_files)) * 45)
                progress_cb(f"Installing files ({idx} / {total_files}): {fname}  ({pct}%)", pct)

        if progress_cb:
            progress_cb(f"Update Complete! ({total_files} / {total_files} files • 100%)", 100)
        return True
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def launch_gui_updater():
    win = tk.Tk()
    win.title("KanaFlow Updater")
    win.geometry("460x170")
    win.configure(bg="#1e1e2e")
    win.resizable(False, False)

    tk.Label(win, text="🔄 Updating KanaFlow...", font=("Segoe UI", 13, "bold"), bg="#1e1e2e", fg="#89b4fa").pack(pady=(18, 6))
    status_lbl = tk.Label(win, text="Checking Ates181/KanaFlow...", font=("Segoe UI", 10), bg="#1e1e2e", fg="#cdd6f4")
    status_lbl.pack(pady=(0, 10))

    bar = ttk.Progressbar(win, orient="horizontal", length=390, mode="determinate", maximum=100)
    bar.pack(pady=4)

    def _on_prog(msg, pct):
        win.after(0, lambda: (status_lbl.config(text=msg), bar.config(value=pct)))

    def _worker():
        try:
            status, remote_ver, local_ver = check_for_update_status()
            if status == "up_to_date":
                win.after(0, lambda: (status_lbl.config(text=f"Already up to date ({local_ver}).", fg="#a6e3a1"), bar.config(value=100)))
                win.after(1200, win.destroy)
                return
            run_update(progress_cb=_on_prog)
            win.after(800, win.destroy)
        except Exception as e:
            win.after(0, lambda: status_lbl.config(text=f"Error: {e}", fg="#f38ba8"))

    import threading
    threading.Thread(target=_worker, daemon=True).start()
    win.mainloop()


if __name__ == "__main__":
    launch_gui_updater()
