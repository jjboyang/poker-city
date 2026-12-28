"""Build the offline 斗牌城 prototype. Only the Python standard library is needed."""

import argparse
import base64
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
OUT = ROOT / "dist" / "斗牌城_固定座位与闲家接牌.html"
MIME = {".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


def concatenate(directory, extension):
    parts = sorted((SRC / directory).glob("*." + extension))
    if not parts:
        raise ValueError(f"Missing {directory} files")
    return "".join(path.read_text(encoding="utf-8") for path in parts)


def embed(match):
    path = (ASSETS / match[1]).resolve()
    if ASSETS not in path.parents or path.suffix not in MIME:
        raise ValueError(f"Unknown image: {match[1]}")
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{data}"


def build():
    page = (SRC / "index.template.html").read_text(encoding="utf-8")
    for tag, directory, ext in [("{{styles}}", "styles", "css"), ("{{scripts}}", "js", "js")]:
        if page.count(tag) != 1:
            raise ValueError(f"Expected one {tag} in the template")
        page = page.replace(tag, concatenate(directory, ext))
    # Lucky sources share a private scope and only expose their table adapter.
    if page.count("/* {{lucky}} */") != 1:
        raise ValueError("Expected one lucky module in startup")
    parts = concatenate("lucky", "js")
    page = page.replace("/* {{lucky}} */", "const lucky=(()=>{\n" + parts + "\n})();")
    page = re.sub(r"\{\{asset:([^}]+)\}\}", embed, page)
    if "{{asset:" in page:
        raise ValueError("Unresolved image path")
    return page.encode("utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare with dist without writing")
    args = parser.parse_args()
    html = build()
    if args.check:
        if not OUT.exists() or OUT.read_bytes() != html:
            raise SystemExit("dist is out of date. Run python build.py")
        print(f"Verified: {OUT.name} ({len(html):,} bytes)")
    else:
        OUT.parent.mkdir(exist_ok=True)
        OUT.write_bytes(html)
        print(f"Built: {OUT.name} ({len(html):,} bytes)")
