import asyncio, json, os
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

URL = 'https://laima0213-web.github.io/hayoon-earth/?v=7'
OUT = '/workspace/work/hayoon-v7'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'

SEED = {"entries": {
    "2026-12-16": {"date": "2026-12-16", "title": "날씨도 기분도 여러 개",
                   "mood": "sunny", "moods": ["sunny", "cloudy", "excited", "coffee", "movie", "game", "lovely"],
                   "paper": "sage-grid", "font": "kyobo", "size": 18,
                   "text": "아침엔 해가 났고 오후엔 구름이 잔뜩 꼈다.\n학교 끝나고 카페에서 커피 마시고\n저녁엔 팝콘 먹으면서 영화 봤다!",
                   "items": [], "pw": 390, "ph": 700, "createdAt": 1, "updatedAt": 1},
    "2026-12-14": {"date": "2026-12-14", "title": "그냥 그런 날", "mood": "tired", "moods": ["tired", "rainy"],
                   "paper": "sky-cloud", "font": "seoyun", "size": 18,
                   "text": "비가 와서 하루 종일 집에 있었다.", "items": [], "pw": 390, "ph": 700,
                   "createdAt": 1, "updatedAt": 1}},
    "settings": {"pin": None, "lock": False, "font": "kyobo", "paper": "sage-grid", "size": 18}, "ideas": []}

STICKERS = None


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', timezone_id='Asia/Seoul')
        jazz = json.dumps(SEED, ensure_ascii=False)
        await ctx.add_init_script("try{localStorage.setItem('hayoon_diary_v1', %s)}catch(e){}" % json.dumps(jazz))
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL, wait_until='networkidle')
        await pg.wait_for_timeout(1500)
        # PIN 없음 → setup: 1111 두 번
        for _ in range(2):
            for d in '1111':
                await pg.click(f'#keypad button[data-k="{d}"]')
            await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(600)
        # 스티커 2개를 일기지에 붙여 저장 (앱 기능 그대로)
        await pg.click('.tap[data-go="diary"]')
        await pg.wait_for_timeout(500)
        for _ in range(2):
            await pg.click('.tool[data-sheet="sticker"]')
            await pg.wait_for_timeout(350)
            await pg.locator('#sheetBody .sticker-cell').nth(_ + 5).click()
            await pg.wait_for_timeout(350)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(600)
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(900)
        info = await pg.evaluate("""() => {
          const row = document.querySelector('.cv-card .cv-icons');
          const cs = getComputedStyle(row);
          const kids = [...row.children].map(k => { const r = k.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width)]; });
          const card = document.querySelector('.cv-card').getBoundingClientRect();
          return { count: row.children.length, rowW: row.clientWidth, padL: cs.paddingLeft, padR: cs.paddingRight,
                   cardClient: document.querySelector('.cv-card').clientWidth, cardPad: getComputedStyle(document.querySelector('.cv-card')).padding,
                   var: cs.getPropertyValue('--cv-ic'), gap: cs.gap,
                   rows: new Set(kids.map(k => k[1])).size, kids, cardW: Math.round(card.width),
                   style: getComputedStyle(document.querySelector('.cv-ic')).width };
        }""")
        print(json.dumps(info, ensure_ascii=False))
        await pg.locator('.notes-scroll').evaluate('el => el.scrollTop = 470')
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/live-11-card-7icons.png')
        await pg.locator('.notes-scroll').evaluate('el => el.scrollTop = 620')
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/live-12-card-7icons-close.png')
        print('errors:', [e for e in errs if 'favicon' not in e] or 'none')
        await b.close()


asyncio.run(main())
