import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright


async def main():
    Path("artifacts/screenshots").mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(
            executable_path=os.getenv("BROWSER_EXECUTABLE") or None,
            args=json.loads(os.getenv("BROWSER_ARGS", "[]")),
            headless=True,
        )
        desktop = await b.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        errors = []
        desktop.on("pageerror", lambda e: errors.append(str(e)))
        url = Path("docs/documentation.html").resolve().as_uri()
        await desktop.goto(url, wait_until="load")
        assert "219.893" in await desktop.locator("#docsStats").inner_text()
        assert "FactoryTwin AI sistem" in await desktop.locator("#docs-start h2").inner_text()
        await desktop.screenshot(
            path="artifacts/screenshots/professional-standalone-docs.png", full_page=True
        )
        await desktop.locator('a[href="#docs-models"]').click()
        await desktop.wait_for_timeout(600)
        await desktop.screenshot(path="artifacts/screenshots/professional-models.png")
        await desktop.select_option("#language", "en")
        assert "FactoryTwin AI system" in await desktop.locator("#docs-start h2").inner_text()
        assert not errors, errors
        mobile = await b.new_page(
            viewport={"width": 390, "height": 844},
            is_mobile=True,
            has_touch=True,
            device_scale_factor=1,
        )
        await mobile.goto(url, wait_until="load")
        assert await mobile.evaluate("document.documentElement.scrollWidth") <= 391
        await mobile.screenshot(
            path="artifacts/screenshots/professional-docs-mobile.png", full_page=True
        )
        await mobile.goto(Path("docs/hybrid.html").resolve().as_uri(), wait_until="load")
        await mobile.wait_for_timeout(800)
        assert await mobile.evaluate("document.documentElement.scrollWidth") <= 391
        await mobile.screenshot(
            path="artifacts/screenshots/professional-operations-mobile.png", full_page=True
        )
        await b.close()
        print("Standalone documentation, language, desktop/mobile responsive widths passed")


asyncio.run(main())
