"""Optional real-browser smoke test for the generated dashboard.

Install the browser extra and a Playwright Chromium browser first. An existing
authorized executable can be selected via BROWSER_EXECUTABLE and BROWSER_ARGS.
"""

import hashlib
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def run():
    (ROOT / "artifacts" / "screenshots").mkdir(parents=True, exist_ok=True)
    args = json.loads(os.environ.get("BROWSER_ARGS", "[]"))
    executable = os.environ.get("BROWSER_EXECUTABLE")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=executable,
            args=args
            or ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
            headless=True,
        )
        page = browser.new_page(viewport={"width": 1440, "height": 960})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto((ROOT / "docs" / "historical.html").as_uri())
        page.locator(".twin-canvas").wait_for()
        assert page.locator("#threeViewport").is_visible(), "Expected an interactive 3D scene"
        page.wait_for_timeout(800)
        canvas = page.locator(".twin-canvas")
        before = hashlib.sha256(canvas.screenshot()).hexdigest()
        page.locator('[data-action="zoomIn"]').click()
        page.wait_for_timeout(250)
        after = hashlib.sha256(canvas.screenshot()).hexdigest()
        assert before != after, "Camera zoom must update rendered pixels"
        page.locator('[data-action="resetCamera"]').click()
        page.get_by_role("button", name="Üstten", exact=True).click()
        assert page.locator("#floor").is_visible()
        page.get_by_role("button", name="İnteraktif 3B", exact=True).click()
        assert page.locator("#threeViewport").is_visible()
        page.locator('button[data-asset="C6"]').click()
        assert "Konveyör 6" in page.locator("#assetDetail").inner_text()
        page.get_by_role("button", name="EN", exact=True).click()
        assert "Line overview" in page.locator("h1").inner_text()
        page.get_by_role("button", name="TR", exact=True).click()
        page.locator('button[data-asset="C4"]').click()
        assert "Çevrim sonu" in page.locator("#route").inner_text()
        assert "OUT-01" in page.locator("#route").inner_text()
        assert "Transfer robotu" in page.locator("#route").inner_text()
        page.locator('[data-action="playFlowDemo"]').click()
        assert "Besleme konveyörü" in page.locator("#flowDemoStatus").inner_text()
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('taşınıyor')",
            timeout=25000,
        )
        if os.environ.get("SAVE_PREVIEWS"):
            page.screenshot(path=ROOT / "artifacts" / "screenshots" / "robot-transfer-preview.png")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('çıkış hattına ulaştı')",
            timeout=90000,
        )
        page.locator('button[data-asset="C4"]').click()
        page.wait_for_timeout(500)
        if os.environ.get("SAVE_PREVIEWS"):
            page.screenshot(path=ROOT / "artifacts" / "screenshots" / "overview-preview.png")
        page.get_by_role("button", name="Robotla aktar", exact=True).click()
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('tutucusuna bağlandı')",
            timeout=40000,
        )
        assert "held" in page.locator("#productTracker").get_attribute("class")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('taşınıyor')",
            timeout=40000,
        )
        assert "held" in page.locator("#productTracker").get_attribute("class")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('Tutucu açıldı')",
            timeout=40000,
        )
        assert "held" not in page.locator("#productTracker").get_attribute("class")
        page.wait_for_function(
            "document.querySelector('#flowDemoStatus').innerText.includes('çıkış hattına ulaştı')",
            timeout=40000,
        )
        page.locator("#navAlarms").click()
        assert "Hareket hatası" in page.locator("#alarmDetail").inner_text()
        if os.environ.get("SAVE_PREVIEWS"):
            page.screenshot(path=ROOT / "artifacts" / "screenshots" / "alarms-preview.png")
        page.locator("#investigate").click()
        assert "HTML" in page.locator("#agentNote").inner_text()
        assert not errors, errors
        phone = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True)
        phone.goto((ROOT / "docs" / "historical.html").as_uri())
        phone.wait_for_timeout(500)
        assert phone.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        if os.environ.get("SAVE_PREVIEWS"):
            phone.screenshot(path=ROOT / "docs" / "mobile-preview.png", full_page=True)
        browser.close()
    print(
        "PASS: browser-rendered 3D, zoom, reset, views, equipment selection, TR/EN, alarms, mobile"
    )


if __name__ == "__main__":
    run()
