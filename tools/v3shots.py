import asyncio, os, json
from playwright.async_api import async_playwright
os.environ['LD_LIBRARY_PATH'] = '/workspace/work/libs/usr/lib/x86_64-linux-gnu:' + os.environ.get('LD_LIBRARY_PATH', '')
URL = 'https://laima0213-web.github.io/hayoon-earth/'
OUT = '/workspace/work'
PINHASH = '21a4a12159b2689c80972f468e66c2ab33f14269dce17c05afbd0e7f25c5c15f'

ENTRIES = {
 "2026-12-15": {"date": "2026-12-15", "title": "눈이 온 날", "mood": "joy", "paper": "sage-ruled", "font": "kyobo", "size": 18,
   "text": "아침에 일어났더니 창밖이 온통 하얬다.\n학교 가는 길에 봄이랑 눈싸움을 했다.\n내가 더 많이 맞았지만 하나도 안 추웠다.\n급식은 미역국이었는데 눈 오는 날에 딱이었다.\n오늘은 일기 쓰는 기분이 좋다.",
   "items": [{"id": "s1", "type": "sticker", "kind": "emoji", "emoji": "❄️", "w": 46, "h": 46, "x": 268, "y": 96, "rot": -8},
             {"id": "s2", "type": "sticker", "kind": "emoji", "emoji": "🍒", "w": 40, "h": 40, "x": 24, "y": 250, "rot": 6}],
   "pw": 390, "ph": 700, "createdAt": 1, "updatedAt": 1},
 "2026-12-14": {"date": "2026-12-14", "title": "그냥 그런 날", "mood": "tired", "paper": "clover-dot", "font": "kyobo", "size": 18,
   "text": "학원 세 개를 연달아 갔다.\n집에 오니까 벌써 열 시였다.\n오늘은 아무 생각도 하기 싫어서 그냥 누워 있었다.\n내일은 좀 덜 바빴으면 좋겠다.",
   "items": [{"id": "s3", "type": "sticker", "kind": "emoji", "emoji": "🌙", "w": 44, "h": 44, "x": 272, "y": 205, "rot": 4}],
   "pw": 390, "ph": 700, "createdAt": 1, "updatedAt": 1},
 "2026-12-13": {"date": "2026-12-13", "title": "친구랑 조금 서운했던 날", "mood": "sad", "paper": "cherry-edge", "font": "kyobo", "size": 18,
   "text": "쉬는 시간에 하윤이가 다른 친구랑만 놀아서 조금 서운했다.\n말을 못 하고 집에 왔는데 생각보다 마음이 무거웠다.\n내일은 먼저 말을 걸어 봐야지.",
   "items": [], "pw": 390, "ph": 700, "createdAt": 1, "updatedAt": 1},
 "2026-12-11": {"date": "2026-12-11", "title": "너무 피곤한 하루", "mood": "tired", "paper": "sage-grid", "font": "kyobo", "size": 18,
   "text": "오늘은 아침부터 몸이 무거웠다.\n그래도 수학 숙제는 다 했다. 칭찬해 주고 싶다.",
   "items": [{"id": "s4", "type": "sticker", "kind": "emoji", "emoji": "💛", "w": 40, "h": 40, "x": 252, "y": 150, "rot": -4}],
   "pw": 390, "ph": 700, "createdAt": 1, "updatedAt": 1},
}
SEED_LOCKED = {"entries": ENTRIES, "settings": {"pin": PINHASH, "lock": True, "font": "kyobo", "paper": "sage-ruled", "size": 18}, "ideas": []}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='ko-KR')
        await ctx.add_init_script("try{localStorage.setItem('hayoon_diary_v1', %s)}catch(e){}" % json.dumps(json.dumps(SEED_LOCKED, ensure_ascii=False)))
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL, wait_until='load')
        await pg.wait_for_timeout(1600)
        await pg.screenshot(path=OUT + '/hayoon-v3-mockup-lock.png')
        print('lock ok')

        for d in ['1', '1', '1', '1']:
            await pg.click('#keypad [data-k="%s"]' % d)
            await pg.wait_for_timeout(80)
        await pg.wait_for_timeout(1400)
        await pg.screenshot(path=OUT + '/hayoon-v3-mockup-room.png')
        print('room ok')

        await pg.click('.home-tabs .tab[data-tab="notes"]')
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=OUT + '/hayoon-v3-mockup-notebook.png')
        print('notebook pages', await pg.evaluate("document.querySelectorAll('#bookView .bk-sheet').length"))

        await pg.click('.tabbar:not(.home-tabs) .tab[data-tab="decorate"]')
        await pg.wait_for_timeout(600)
        await pg.evaluate("document.querySelectorAll('#fontList .font-item')[1].click()")
        await pg.wait_for_timeout(3400)  # 토스트 사라질 때까지
        await pg.scroll(ref=None, direction='up', pages=1) if False else None
        await pg.screenshot(path=OUT + '/hayoon-v3-mockup-font.png')
        print('font ok')
        print('errors:', errs or 'none')
        await b.close()

asyncio.run(main())
