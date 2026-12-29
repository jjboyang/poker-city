"""Build the offline 斗牌城 prototype. Only the Python standard library is needed."""

import argparse
import base64
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
OUT = ROOT / "dist" / "斗牌城_固定座位与闲家接牌.html"
AGENT = SRC / "agent"
AGENT_OUT = OUT.with_name("斗牌城_Agent升级与晋升.html")
MIME = {".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp"}


def concatenate(directory, extension, overrides=None):
    parts = sorted((SRC / directory).glob("*." + extension))
    if not parts:
        raise ValueError(f"Missing {directory} files")
    if overrides:
        variants = {path.name: path for path in overrides.glob("*." + extension)}
        unknown = variants.keys() - {path.name for path in parts}
        if unknown:
            raise ValueError(f"Unknown arena modules: {sorted(unknown)}")
        parts = [variants.get(path.name, path) for path in parts]
    return "".join(path.read_text(encoding="utf-8") for path in parts)


def embed(match):
    path = (ASSETS / match[1]).resolve()
    if ASSETS not in path.parents or path.suffix not in MIME:
        raise ValueError(f"Unknown image: {match[1]}")
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{data}"


def build(integrated=False):
    page = (SRC / "index.template.html").read_text(encoding="utf-8")
    arena = AGENT / "arena"
    lucky = arena / "lucky"
    activity = (lucky / "entry.html").read_text(encoding="utf-8") if integrated else ""
    page = page.replace("{{activity}}", activity)
    styles = concatenate("styles", "css", arena / "styles" if integrated else None)
    scripts = concatenate("js", "js", arena / "js" if integrated else None)
    if integrated:
        styles += (arena / "settlement.css").read_text(encoding="utf-8")
        styles += concatenate("agent/arena/lucky/styles", "css")
        # Load the activity after the table helpers and before the arena boots.
        if scripts.count("/*LUCKY_CARDS*/") != 1:
            raise ValueError("Missing lucky card module slot")
        scripts = scripts.replace("/*LUCKY_CARDS*/", concatenate("agent/arena/lucky/js", "js"))
        # Keep the strict-mode directive at the start of the embedded game.
        directive = '\n"use strict";\n'
        if not scripts.startswith(directive):
            raise ValueError("Expected the arena strict-mode directive")
        bridge = (arena / "bridge.js").read_text(encoding="utf-8")
        scripts = directive + bridge + scripts[len(directive):]
    for tag, content in [("{{styles}}", styles), ("{{scripts}}", scripts)]:
        if page.count(tag) != 1:
            raise ValueError(f"Expected one {tag} in the template")
        page = page.replace(tag, content)
    return embed_assets(page)


def embed_assets(page):
    page = re.sub(r"\{\{asset:([^}]+)\}\}", embed, page)
    if "{{asset:" in page:
        raise ValueError("Unresolved image path")
    return page.encode("utf-8")


def build_agent():
    page = (AGENT / "index.template.html").read_text(encoding="utf-8")
    for path in sorted((AGENT / "styles").glob("*.css")):
        key = path.stem.split("-", 1)[1]
        tag = "{{style:" + key + "}}"
        if page.count(tag) != 1:
            raise ValueError(f"Expected one {tag} in the agent template")
        page = page.replace(tag, path.read_text(encoding="utf-8"))
    if "{{style:" in page or page.count("{{scripts}}") != 1:
        raise ValueError("Unresolved agent template")
    page = page.replace("{{scripts}}", concatenate("agent/js", "js"))
    if page.count("{{arena}}") != 1:
        raise ValueError("Expected one embedded arena")
    # Escape HTML delimiters so the nested script cannot close the outer one.
    arena = build(integrated=True).decode("utf-8")
    literal = json.dumps(arena, ensure_ascii=False).replace("<", r"\u003c")
    return embed_assets(page.replace("{{arena}}", literal))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare with dist without writing")
    parser.add_argument("--target", choices=("all", "arena", "agent"), default="all")
    args = parser.parse_args()
    for target, path, builder in [("arena", OUT, build), ("agent", AGENT_OUT, build_agent)]:
        if args.target not in ("all", target):
            continue
        html = builder()
        if args.check:
            if not path.exists() or path.read_bytes() != html:
                raise SystemExit(f"{path.name} is out of date. Run python build.py")
            print(f"Verified: {path.name} ({len(html):,} bytes)")
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(html)
            print(f"Built: {path.name} ({len(html):,} bytes)")
