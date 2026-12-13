import urllib.request
import zipfile
import shutil
import os
import tempfile

GITHUB_USER = "Ates181"
REPO_NAME = "KanaFlow"
BRANCH = "main"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ZIP_URL = "https://github.com" + "/" + GITHUB_USER + "/" + REPO_NAME + "/archive/refs/heads/" + BRANCH + ".zip"
PROTECTED_FILES = {"kanaflow_profile.json", "icon.ico", "updater.py", "Update_KanaFlow.bat", "uninstaller.py", "Uninstall_KanaFlow.bat"}

def run_update():
    print("========================================================")
    print("  KanaFlow - Checking for Latest Version on GitHub...")
    print("========================================================\n")
    print(f"Connecting to: {ZIP_URL}")

    tmp_zip = os.path.join(tempfile.gettempdir(), "kanaflow_update.zip")
    tmp_dir = os.path.join(tempfile.gettempdir(), "kanaflow_update_extract")

    try:
        urllib.request.urlretrieve(ZIP_URL, tmp_zip)

        if os.path.exists(tmp_dir):
            shutil.rmtree(tmp_dir)

        with zipfile.ZipFile(tmp_zip, "r") as zf:
            zf.extractall(tmp_dir)

        extracted_folders = [
            os.path.join(tmp_dir, d) for d in os.listdir(tmp_dir)
            if os.path.isdir(os.path.join(tmp_dir, d))
        ]
        if not extracted_folders:
            raise RuntimeError("Downloaded archive was empty.")

        source_dir = extracted_folders[0]
        updated_count = 0

        for item in os.listdir(source_dir):
            src_path = os.path.join(source_dir, item)
            if os.path.isfile(src_path) and item not in PROTECTED_FILES:
                shutil.copy2(src_path, os.path.join(BASE_DIR, item))
                updated_count += 1

        os.remove(tmp_zip)
        shutil.rmtree(tmp_dir)

        print(f"\nSuccess! {updated_count} files updated.")
        print("Your saved progress (kanaflow_profile.json) was preserved.")
    except Exception as e:
        print(f"\nUpdate failed: {e}")

if __name__ == "__main__":
    run_update()
    input("\nPress Enter to launch KanaFlow...")