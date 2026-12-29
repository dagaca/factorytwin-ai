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
        page = await b.new_page(viewport={"width": 1440, "height": 1000})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(Path("docs/hybrid.html").resolve().as_uri(), wait_until="load")
        await page.wait_for_timeout(1000)
        assert await page.locator("nav .nav").count() == 7
        await page.evaluate("window.__sameDocument=1")
        for name in ("production", "trace", "downtime", "quality", "alarms", "about", "overview"):
            await page.locator(f'nav [data-page="{name}"]').click()
            assert await page.locator("#" + name).is_visible()
            assert await page.locator(".page:visible").count() == 1
            assert await page.evaluate("window.__sameDocument") == 1
        await page.locator('nav [data-page="about"]').click()
        assert "219.893" in await page.locator("#docsStats").inner_text()
        assert "Docs" in await page.locator("#openDocs").inner_text()
        await page.screenshot(path="artifacts/screenshots/unified-docs-tab.png")
        await page.locator('nav [data-page="quality"]').click()
        await page.screenshot(path="artifacts/screenshots/unified-quality-tab.png")
        assert await page.locator("#qualityRows").is_visible()
        await page.locator('nav [data-page="overview"]').click()
        assert await page.locator("#scene canvas").count() == 1
        assert not errors, errors
        print("Seven separately selectable tabs, same document, Docs and quality verified")
        await b.close()


asyncio.run(main())
