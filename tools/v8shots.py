import asyncio, json, os, threading, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
OUT = '/workspace/work/hayoon-diary/tools/out-v8'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8189
os.makedirs(OUT, exist_ok=True)

OLD_CSS = '''
.mood-chip{gap:2px;padding:3px 9px 3px 5px}
.mood-chip .mc-i{width:22px;height:22px}
.mood-chip.multi .mc-i{width:19px;height:19px}
.bk-mood i{width:22px;height:22px}
'''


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


async def pick(pg, ids, clear=False):
    await pg.click('.tool[data-sheet="mood"]')
    await pg.wait_for_timeout(380)
    if clear:
        await pg.click('#sheetBody .mp-clear')
        await pg.wait_for_timeout(200)
    for mid in ids:
        await pg.click(f'.mood-cell[data-id="{mid}"]')
        await pg.wait_for_timeout(120)
    await pg.click('#sheetBody .mp-done')
    await pg.wait_for_timeout(350)


async def main():
    serve()
    rep = {'console_errors': []}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3,
                                  locale='ko-KR', timezone_id='Asia/Seoul',
                                  user_agent='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        pg = await ctx.new_page()
        pg.on('console', lambda m: rep['console_errors'].append(m.text) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(400)
        for _ in range(2):
            for d in '1234':
                await pg.click(f'#keypad button[data-k="{d}"]')
            await pg.wait_for_timeout(240)
        await pg.wait_for_timeout(500)
        await pg.click('.tap[data-go="diary"]')
        await pg.wait_for_timeout(450)
        await pg.fill('#titleInput', '독감 걸려서 입원 한날')
        await pg.fill('#diaryText', '오늘 독감을 걸려서 이레아이 병원에 입원 했다. 그곳에서 지루하게 하루를 보냈다.... 줄넘기를 화, 목, 금을 가는데')
        await pg.wait_for_timeout(250)

        # NEW — 4개
        await pick(pg, ['sick', 'study', 'blank', 'coffee'])
        await pg.screenshot(path=f'{OUT}/new-4.png')
        await pg.locator('.paper-inner').screenshot(path=f'{OUT}/new-4-paper.png')

        # BEFORE — 같은 화면을 v7 크기로 되돌려서
        await pg.add_style_tag(content=OLD_CSS)
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/old-4.png')
        await pg.locator('.paper-inner').screenshot(path=f'{OUT}/old-4-paper.png')

        # BEFORE 5개
        await pick(pg, ['movie'])
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/old-5.png')
        await pg.locator('.paper-inner').screenshot(path=f'{OUT}/old-5-paper.png')

        # NEW 5개 (같은 아이콘 유지 — 오버라이드만 해제)
        await pg.evaluate("""() => {
          const t = [...document.querySelectorAll('style')].filter(s => s.textContent.includes('.mood-chip{gap:2px'));
          t.forEach(s => s.remove());
        }""")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/new-5.png')
        await pg.locator('.paper-inner').screenshot(path=f'{OUT}/new-5-paper.png')

        # 카드·공책 보기
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(400)
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(700)
        await pg.locator('.cv-card').first.screenshot(path=f'{OUT}/card.png')
        await pg.click('.nb-toggle button[data-nb="book"]')
        await pg.wait_for_timeout(450)
        await pg.locator('#bookView .bk-sheet').first.screenshot(path=f'{OUT}/book.png')

        # 데이터 정리
        await pg.click('.nb-toggle button[data-nb="card"]')
        await pg.wait_for_timeout(300)
        await pg.locator('.cv-card').first.click()
        await pg.wait_for_timeout(450)
        await pick(pg, [], clear=True)
        await pg.fill('#titleInput', '')
        await pg.fill('#diaryText', '')
        await pg.wait_for_timeout(250)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(400)

        rep['chip_new'] = await pg.evaluate("""() => {
          const ics = [...document.querySelectorAll('#moodChip .mc-i')];
          return { n: ics.length, icon: ics.length ? getComputedStyle(ics[0]).width : null };
        }""")
        print(json.dumps(rep, ensure_ascii=False))
        await b.close()


asyncio.run(main())
