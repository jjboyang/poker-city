"""Exercise the offline prototype in Chromium via Playwright."""

import os
from pathlib import Path
import subprocess
import sys

from playwright.sync_api import sync_playwright

TESTS = Path(__file__).resolve().parent
ROOT = TESTS.parent
HTML = ROOT / "dist" / "斗牌城_固定座位与闲家接牌.html"

CASES = [
    ("seats", 1280, 780),
    ("seats", 390, 844),
    ("timing", 1280, 780),
    ("insert", 1280, 780),
    ("insert", 390, 844),
    ("chat-motion", 1040, 585),
    ("interaction", 1280, 780),
    ("tactics", 1040, 585),
    ("round", 946, 531),
    ("boost", 1280, 780),
    ("boost", 390, 844),
    ("partner", 1280, 780),
    ("partner", 390, 844),
    ("seat-chat-result", 1280, 780),
    ("seat-chat-result", 390, 844),
    ("lucky", 1280, 780),
    ("rank", 1280, 780),
    ("rank", 390, 844),
    ("rank", 844, 390),
]


def run(browser, suite, width, height):
    page = browser.new_page(
        viewport={"width": width, "height": height},
        reduced_motion="no-preference" if (suite=="rank" and width!=844) or suite in ("timing", "insert", "chat-motion", "interaction", "boost", "partner") else "reduce",
        offline=True,
    )
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    try:
        page.goto(HTML.as_uri())
        page.wait_for_function("typeof deckback !== 'undefined' && !!deckback && !!view", timeout=12000)
        result = page.evaluate((TESTS / f"{suite}.js").read_text(encoding="utf-8"))
        if errors:
            raise RuntimeError(errors)
        if suite == "seats":
            result = f"{len(result['cases'])} seat combinations, {result['plays']} plays"
        elif suite == "tactics":
            result = f"{len(result)} comparisons"
        print(f"PASS {suite} {width}x{height} - {result}", flush=True)
    finally:
        page.close()


if __name__ == "__main__":
    subprocess.run([sys.executable, str(ROOT / "build.py"), "--check"], check=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
        try:
            for case in CASES:
                run(browser, *case)
        finally:
            browser.close()
