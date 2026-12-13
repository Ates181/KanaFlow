import os
import shutil
import tempfile

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def get_desktop_path():
    # Checks both standard Desktop and OneDrive Desktop
    user_profile = os.environ.get("USERPROFILE", "")
    candidates = [
        os.path.join(user_profile, "Desktop"),
        os.path.join(user_profile, "OneDrive", "Desktop"),
        os.path.join(user_profile, "OneDrive", "Masaüstü"),
        os.path.join(user_profile, "Masaüstü"),
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None

def run_uninstall():
    print("========================================================")
    print("  KanaFlow - Uninstaller")
    print("========================================================\n")
    ans = input("Are you sure you want to completely remove KanaFlow and your saved progress? (Y/N): ").strip().lower()
    if ans not in ("y", "yes", "e", "evet"):
        print("\nUninstall cancelled.")
        return False

    # 1. Remove Desktop Shortcut
    desk = get_desktop_path()
    if desk:
        lnk = os.path.join(desk, "KanaFlow.lnk")
        if os.path.exists(lnk):
            try:
                os.remove(lnk)
                print("✓ Desktop shortcut removed.")
            except Exception:
                pass

    # 2. Remove temporary synthesized sound files
    temp_dir = tempfile.gettempdir()
    for snd in ("kanaflow_click.wav", "kanaflow_correct.wav", "kanaflow_wrong.wav"):
        snd_path = os.path.join(temp_dir, snd)
        if os.path.exists(snd_path):
            try:
                os.remove(snd_path)
            except Exception:
                pass
    print("✓ Temporary audio cache cleaned.")

    # 3. Remove all KanaFlow files inside the folder
    for item in os.listdir(BASE_DIR):
        if item in ("Uninstall_KanaFlow.bat", "uninstaller.py"):
            continue
        target = os.path.join(BASE_DIR, item)
        try:
            if os.path.isdir(target):
                shutil.rmtree(target)
            else:
                os.remove(target)
        except Exception:
            pass

    print("✓ Application files and profile data removed.")
    return True

if __name__ == "__main__":
    success = run_uninstall()
    if success:
        exit(0)
    else:
        input("\nPress Enter to exit...")
        exit(1)