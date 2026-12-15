import os
import sys
import shutil
import subprocess

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def remove_desktop_shortcut():
    try:
        desktop = os.path.join(os.path.expanduser("~"), "Desktop")
        for fname in os.listdir(desktop):
            if "kanaflow" in fname.lower() and fname.lower().endswith((".lnk", ".bat", ".url")):
                os.remove(os.path.join(desktop, fname))
    except Exception:
        pass

def run_uninstall(silent=False):
    # Only ask for terminal input if running interactively in a real console
    if not silent and sys.stdin is not None and sys.stdin.isatty():
        ans = input("Are you sure you want to completely uninstall KanaFlow? (y/n): ").strip().lower()
        if ans != "y":
            print("Uninstall cancelled.")
            return False

    remove_desktop_shortcut()

    # Schedule clean folder deletion after Python exits so locked files don't fail
    bat_cleanup = os.path.join(os.environ.get("TEMP", os.path.expanduser("~")), "kanaflow_cleanup.bat")
    script = (
        "@echo off\r\n"
        "timeout /t 2 /nobreak >nul\r\n"
        f'rmdir /s /q "{BASE_DIR}"\r\n'
        'del "%~f0"\r\n'
    )
    with open(bat_cleanup, "w", encoding="utf-8") as f:
        f.write(script)

    subprocess.Popen(["cmd.exe", "/c", bat_cleanup], creationflags=0x08000000)
    return True

if __name__ == "__main__":
    if run_uninstall(silent=False):
        sys.exit(0)