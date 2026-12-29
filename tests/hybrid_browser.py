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
            viewport={"width": 1440, "height": 1050}, device_scale_factor=1
        )
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        await page.goto(Path("docs/hybrid.html").resolve().as_uri(), wait_until="load")
        await page.wait_for_timeout(2500)
        assert await page.locator("#scene canvas").count() == 1, errors
        print(
            "initial",
            await page.locator("#clock").inner_text(),
            await page.locator("#stageText").inner_text(),
            errors,
            flush=True,
        )
        await page.screenshot(path="artifacts/screenshots/hybrid-overview.png", full_page=True)
        data = await page.locator("#data").text_content()
        d = json.loads(data)["days"]["2021-02-02"]
        c = d["cycles"][0]

        async def seek(value):
            await page.locator("#timeSlider").evaluate(
                "(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}", value
            )
            await page.wait_for_timeout(600)

        await seek((c["lift"] + c["across"]) / 2)
        await page.click("#robotCamera")
        await page.wait_for_timeout(400)
        print("robot", await page.locator("#stageText").inner_text(), flush=True)
        await page.screenshot(path="artifacts/screenshots/hybrid-robot.png", full_page=True)
        await seek(c["insert"] + 100)
        await page.click("#packCamera")
        await page.wait_for_timeout(500)
        await page.screenshot(path="artifacts/screenshots/hybrid-pack.png", full_page=True)
        await seek(c["done"] + 100)
        await page.wait_for_timeout(500)
        print(
            "output",
            await page.locator("#packaged").inner_text(),
            await page.locator("#stageText").inner_text(),
            flush=True,
        )
        assert (
            int(await page.locator("#packaged").inner_text()) >= 1
            or int(await page.locator("#holding").inner_text()) >= 1
        )
        await page.locator('[data-page="alarms"]').click()
        assert await page.locator("#alarmRows tr").count() > 0
        await page.locator('[data-page="models"]').click()
        assert "Random Forest" in await page.locator("#modelCards").inner_text()
        await page.select_option("#language", "en")
        assert "Time-synchronized" in await page.locator("h1").inner_text()
        await page.locator('[data-page="overview"]').click()
        await page.select_option("#language", "tr")
        await page.click("#overviewCamera")
        before = await page.locator("#clock").inner_text()
        await page.click("#play")
        await page.wait_for_timeout(1800)
        await page.click("#play")
        after = await page.locator("#clock").inner_text()
        assert before != after, (before, after)
        assert not errors, errors
        print("hybrid browser passed", flush=True)
        await browser.close()


asyncio.run(main())
