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
    # Keep the legacy single-table renderer independent of the shared Agent deck.
    faces = (arena if integrated else SRC) / "faces"
    for name in ("tiny", "card"):
        marker = f"/*FACE_{name.upper()}*/\n"
        if scripts.count(marker) != 1:
            raise ValueError(f"Expected one {name} renderer slot")
        scripts = scripts.replace(marker, (faces / f"{name}.js").read_text(encoding="utf-8"))
    if integrated:
        deck_css = (arena / "deck.css").read_text(encoding="utf-8")
        page = page.replace("</head>", f"<style>{deck_css}</style></head>")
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
    if integrated:
        # Match the six shared PNGs with their smaller, same-size offline variants.
        for variant in sorted((ASSETS / "agent/arena").glob("*.webp")):
            pattern = r"{{asset:(?:match|characters|table)/" + re.escape(variant.stem) + r"\.png}}"
            page, count = re.subn(pattern, "{{asset:agent/arena/" + variant.name + "}}", page)
            if count != 1:
                raise ValueError(f"Unexpected number of references to {variant.stem}: {count}")
    return embed_assets(page)


def embed_assets(page):
    page = re.sub(r"\{\{asset:([^}]+)\}\}", embed, page)
    if "{{asset:" in page:
        raise ValueError("Unresolved image path")
    return page.encode("utf-8")


def build_speed():
    speed = AGENT / "speed"
    page = (speed / "index.template.html").read_text(encoding="utf-8")
    page = page.replace("{{styles}}", (speed / "styles.css").read_text(encoding="utf-8"))
    page = page.replace("{{scripts}}", concatenate("agent/speed/js", "js"))
    return embed_assets(page)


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
    # Escape HTML delimiters so the embedded documents cannot close the outer script.
    for key, document in [("speed", build_speed()), ("arena", build(integrated=True))]:
        slot = "{{" + key + "}}"
        if page.count(slot) != 1:
            raise ValueError(f"Expected one embedded {key} document")
        literal = json.dumps(document.decode("utf-8"), ensure_ascii=False).replace("<", r"\u003c")
        page = page.replace(slot, literal)
    return embed_assets(page)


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
