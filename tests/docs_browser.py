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
        page = await b.new_page(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        url = Path("docs/hybrid.html").resolve().as_uri()
        await page.goto(url, wait_until="load")
        await page.wait_for_timeout(1800)
        assert await page.locator("#scene canvas").count() == 1
        assert await page.locator("#scene").is_visible()
        await page.screenshot(
            path="artifacts/screenshots/professional-overview.png", full_page=True
        )
        await page.click("#openDocs")
        assert await page.locator("#about").is_visible()
        assert not await page.locator(".controlbar").is_visible()
        assert "219.893" in await page.locator("#docsStats").inner_text()
        assert "Random Forest" in await page.locator("#docsModels").inner_text()
        assert "59.259" in await page.locator("#docsStats").inner_text()
        await page.screenshot(path="artifacts/screenshots/professional-docs.png", full_page=True)
        await page.locator('.docs-toc a[href="#docs-models"]').click()
        await page.wait_for_timeout(800)
        assert "#docs-models" in page.url
        await page.screenshot(path="artifacts/screenshots/professional-models.png")
        await page.select_option("#language", "en")
        assert "Recorded and synthetic" in await page.locator("#docs-data h2").inner_text()
        await page.click("#docsBack")
        assert await page.locator("#overview").is_visible()
        await page.fill("#barcode", "FT202009230001")
        await page.press("#barcode", "Enter")
        await page.wait_for_timeout(500)
        assert await page.locator("#day").input_value() == "2020-09-23"
        assert await page.locator("#trackedBarcode").inner_text() == "FT202009230001"
        # direct documentation deep links work from a fresh page
        await page.goto(url + "#docs-data", wait_until="load")
        assert await page.locator("#about").is_visible()
        assert not await page.locator("#overview").is_visible()
        assert not errors, errors
        mobile = await b.new_page(
            viewport={"width": 390, "height": 844},
            device_scale_factor=1,
            is_mobile=True,
            has_touch=True,
        )
        await mobile.goto(url + "#docs-start", wait_until="load")
        await mobile.wait_for_timeout(700)
        width = await mobile.evaluate("document.documentElement.scrollWidth")
        assert width <= 391, width
        await mobile.screenshot(
            path="artifacts/screenshots/professional-docs-mobile.png", full_page=True
        )
        print("Desktop docs, direct links, English, barcode, mobile overflow passed", flush=True)
        await b.close()


asyncio.run(main())
