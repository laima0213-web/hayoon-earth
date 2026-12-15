import asyncio, json, os, threading, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
OUT = '/workspace/work/hayoon-v7'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8186

# 예전 버전(mood 하나만, moods 없음) 기록 2개
SEED = {"entries": {
    "2026-12-15": {"date": "2026-12-15", "title": "예전 기록", "mood": "happy", "paper": "sage-grid",
                   "font": "kyobo", "size": 18, "text": "예전 버전에서 쓴 일기. 감정은 하나만 있었어.",
                   "items": [], "pw": 390, "ph": 700, "createdAt": 1, "updatedAt": 1},
    "2026-12-11": {"date": "2026-12-11", "title": "마음만", "mood": "tired", "paper": "sky-cloud",
                   "font": "kyobo", "size": 18, "text": "", "items": [], "pw": 390, "ph": 700,
                   "createdAt": 1, "updatedAt": 1}},
    "settings": {"pin": None, "lock": False, "font": "kyobo", "paper": "sage-grid", "size": 18}, "ideas": []}


def serve():
    socketserver.TCPServer.allow_reuse_address = True

    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=ROOT, **k)

        def log_message(self, *a):
            pass

    httpd = socketserver.TCPServer(('127.0.0.1', PORT), Q)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


async def main():
    httpd = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR')
        await ctx.add_init_script("try{localStorage.setItem('hayoon_diary_v1', %s)}catch(e){}" % json.dumps(json.dumps(SEED, ensure_ascii=False)))
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(900)
        for _ in range(2):
            for d in '1111':
                await pg.click(f'#keypad button[data-k="{d}"]')
            await pg.wait_for_timeout(280)
        await pg.wait_for_timeout(500)
        await pg.click('.tap[data-go="diary"]')
        await pg.wait_for_timeout(400)
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(800)
        print(json.dumps(await pg.evaluate("""() => {
          const cards = [...document.querySelectorAll('.cv-card')].map(c => ({
            icons: c.querySelectorAll('.cv-ic').length,
            date: c.querySelector('.cv-date').textContent,
            title: (c.querySelector('.cv-title')||{}).textContent || '',
            text: (c.querySelector('.cv-text')||{}).textContent || '' }));
          return { cards, calHas: document.querySelectorAll('.cal-day.has').length,
                   calIcons: document.querySelectorAll('.cal-day.has svg').length };
        }"""), ensure_ascii=False))
        # 예전 기록 열어서 감정 칩 확인
        await pg.locator('.cv-card').first.click()
        await pg.wait_for_timeout(500)
        print('chip icons:', await pg.locator('#moodChip svg').count(), '| mood:', await pg.evaluate("JSON.parse(localStorage.getItem('hayoon_diary_v1')).entries['2026-12-15'].mood"))
        await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'{OUT}/local-legacy-card.png')
        print('errors:', [e for e in errs if 'favicon' not in e] or 'none')
        await b.close()
    httpd.shutdown()


asyncio.run(main())
