import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright


async def main():
    Path("artifacts/screenshots").mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(
            executable_path=os.getenv("BROWSER_EXECUTABLE") or None,
            args=json.loads(os.getenv("BROWSER_ARGS", "[]")),
            headless=True,
        )
        page = await browser.new_page(
            viewport={"width": 1440, "height": 1000}, device_scale_factor=1
        )
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(Path("docs/hybrid.html").resolve().as_uri(), wait_until="load")
        await page.wait_for_timeout(1800)
        assert await page.locator("#scene canvas").count() == 1, errors
        before = await page.locator("#clock").inner_text()
        await page.wait_for_timeout(1400)
        after = await page.locator("#clock").inner_text()
        assert before != after, (before, after)
        await page.click("#play")
        await page.screenshot(path="artifacts/screenshots/operations-overview.png", full_page=True)
        print("overview", after, await page.locator("#kpiOutput").inner_text(), errors, flush=True)
        for tab in ("production", "downtime", "quality"):
            await page.click(f'[data-page="{tab}"]')
            await page.wait_for_timeout(500)
            await page.screenshot(
                path=f"artifacts/screenshots/operations-{tab}.png", full_page=True
            )
            print(tab, await page.locator("#pageTitle").inner_text(), flush=True)
        assert await page.locator("#qualityRows tr").count() > 0
        await page.click('[data-page="downtime"]')
        assert await page.locator("#stopRows tr").count() > 0
        await page.click('[data-page="alarms"]')
        assert await page.locator("#alarmRows tr").count() > 0
        await page.screenshot(path="artifacts/screenshots/operations-alarms.png", full_page=True)
        await page.fill("#barcode", "FT202102020002")
        await page.press("#barcode", "Enter")
        await page.wait_for_timeout(700)
        assert await page.locator("#trackedBarcode").inner_text() == "FT202102020002"
        assert "Duraklat" in await page.locator("#play").inner_text()
        assert "2021-02-02" in await page.locator("#clock").inner_text()
        await page.click("#play")
        data = json.loads(await page.locator("#data").text_content())
        c = data["days"]["2021-02-02"]["cycles"][1]
        await page.locator("#timeSlider").evaluate(
            "(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}",
            c["seal"] + 100,
        )
        await page.click("#packCamera")
        await page.wait_for_timeout(600)
        await page.screenshot(path="artifacts/screenshots/operations-packing.png", full_page=True)
        await page.click("#openTrace")
        assert "FT202102020002" in await page.locator("#traceInfo").inner_text()
        await page.screenshot(path="artifacts/screenshots/operations-trace.png", full_page=True)
        await page.select_option("#language", "en")
        assert "Product" in await page.locator("#pageTitle").inner_text()
        await page.click('[data-page="overview"]')
        assert "Production control center" in await page.locator("#pageTitle").inner_text()
        assert not errors, errors
        print("All operator tabs, autoplay, barcode search, trace, bilingual passed", flush=True)
        await browser.close()


asyncio.run(main())
