import asyncio, pathlib, os
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = pathlib.Path('/workspace/work/hayoon-diary')
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page(viewport={'width': 1024, 'height': 1024}, device_scale_factor=1)
        svg = (ROOT / 'icon.svg').read_text()
        svg = svg.replace('width="512" height="512"', 'width="1024" height="1024"', 1)
        await pg.set_content(
            f'<html><body style="margin:0;background:transparent">'
            f'<div style="width:1024px;height:1024px">{svg}</div></body></html>'
        )
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(ROOT / '_icon-1024.png'), omit_background=True)
        await b.close()


asyncio.run(main())
print('icon rendered')
