"""Assemble the static site with the original MP4 files. Python 3.9 or later."""

import hashlib
import json
import re
import shutil
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PARTS = ROOT / "video-parts"


def restore_video(folder, output):
    meta = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
    digest = hashlib.sha256()
    with output.open("xb") as video:
        for index in range(meta["count"]):
            block = (folder / f"{index:03}.part").read_bytes()
            digest.update(block)
            video.write(block)
    if digest.hexdigest() != meta["sha256"]:
        raise ValueError(f"Video verification failed for {output.name}")
    print(f"Verified {output.name}")


def main():
    dest = ROOT / "dist"
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        site = Path(tmp) / "site"
        shutil.copytree(ROOT / "web", site)
        for folder in sorted(PARTS.glob("*.mp4")):
            restore_video(folder, site / "media" / folder.name)
        html = (site / "index.html").read_text(encoding="utf-8")
        videos = set(re.findall(r'media/[\w.-]+\.mp4', html))
        if not videos:
            raise ValueError("The page contains no video links")
        for path in sorted(videos):
            if not (site / path).is_file():
                raise FileNotFoundError(path)
        if dest.exists():
            raise FileExistsError("Move the existing dist folder before building again")
        site.rename(dest)
    print("Ready in dist/")


if __name__ == "__main__":
    main()
