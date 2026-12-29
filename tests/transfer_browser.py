"""Real-browser regression: same product held, moved, released and delivered."""

import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def run():
    args = json.loads(os.environ.get("BROWSER_ARGS", "[]"))
    executable = os.environ.get("BROWSER_EXECUTABLE")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=executable,
            args=args
            or ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
            headless=True,
        )
        page = browser.new_page(viewport={"width": 1440, "height": 1060})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto((ROOT / "docs" / "historical.html").as_uri())
        assert page.locator("#threeViewport").is_visible()
        page.get_by_role("button", name="Robotla aktar", exact=True).click()
        tracker = page.locator("#productTracker")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('tutucusuna bağlandı')",
            timeout=40000,
        )
        assert tracker.is_visible() and "held" in tracker.get_attribute("class")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('taşınıyor')",
            timeout=40000,
        )
        assert "held" in tracker.get_attribute("class")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('Tutucu açıldı')",
            timeout=40000,
        )
        assert "held" not in tracker.get_attribute("class")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('çıkış hattına ulaştı')",
            timeout=40000,
        )
        page.wait_for_timeout(4500)
        assert tracker.is_visible() and "held" not in tracker.get_attribute("class")
        assert not errors, errors
        browser.close()
    print("PASS: direct transfer, gripping, release and retained product at exit")


if __name__ == "__main__":
    run()
