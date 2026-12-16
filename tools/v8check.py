import asyncio, json, os, threading, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
OUT = '/workspace/work/hayoon-diary/tools/out-v8'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8188
os.makedirs(OUT, exist_ok=True)

MEASURE = '''() => {
  const chip = document.querySelector('#moodChip');
  const ics = [...chip.querySelectorAll('.mc-i')];
  const c = getComputedStyle(chip);
  const paper = document.querySelector('.paper-inner');
  return {
    hidden: chip.hidden,
    n: ics.length,
    icon: ics.length ? getComputedStyle(ics[0]).width : null,
    icon_h: ics.length ? getComputedStyle(ics[0]).height : null,
    pill_w: Math.round(chip.getBoundingClientRect().width),
    pill_h: Math.round(chip.getBoundingClientRect().height),
    paper_w: Math.round(paper.getBoundingClientRect().width),
    rows: new Set(ics.map(i => Math.round(i.getBoundingClientRect().y))).size,
    gap: c.gap, padding: c.padding,
    bg: c.backgroundColor, shadow: c.boxShadow, border: c.borderTopWidth,
    filter: ics.length ? getComputedStyle(ics[0].querySelector('svg')).filter : null,
    overflow: chip.getBoundingClientRect().right > paper.getBoundingClientRect().right + 0.5,
  };
}'''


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
    rep = {'console_errors': [], 'page_errors': [], 'checks': {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', timezone_id='Asia/Seoul',
                                  user_agent='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        pg = await ctx.new_page()
        pg.on('console', lambda m: rep['console_errors'].append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)))

        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(400)
        for _ in range(2):
            for d in '1234':
                await pg.click(f'#keypad button[data-k="{d}"]')
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(500)
        rep['checks']['unlocked'] = await pg.is_visible('#app')

        await pg.click('.tap[data-go="diary"]')
        await pg.wait_for_timeout(450)
        await pg.fill('#titleInput', '독감 걸려서 입원 한날')
        await pg.fill('#diaryText', '오늘 독감을 걸려서 이레아이 병원에 입원 했다. 그곳에서 지루하게 하루를 보냈다.... 줄넘기를 화, 목, 금을 가는데')
        await pg.wait_for_timeout(250)

        # 감정 4개 (사진과 같은 구성)
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(400)
        for mid in ['sick', 'study', 'blank', 'coffee']:
            await pg.click(f'.mood-cell[data-id="{mid}"]')
            await pg.wait_for_timeout(120)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(350)
        rep['checks']['chip_4'] = await pg.evaluate(MEASURE)
        await pg.screenshot(path=f'{OUT}/local-write-4.png')
        await pg.locator('.paper-inner').screenshot(path=f'{OUT}/local-write-4-paper.png')
        # 칩을 누르면 감정 선택 시트가 열리는지
        await pg.click('#moodChip')
        await pg.wait_for_timeout(350)
        rep['checks']['chip_click_opens_sheet'] = await pg.evaluate("!!document.querySelector('#sheet:not([hidden]) .mood-cell')")
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(350)

        # 5개까지
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(350)
        await pg.click('.mood-cell[data-id="movie"]')
        await pg.wait_for_timeout(150)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(350)
        rep['checks']['chip_5'] = await pg.evaluate(MEASURE)
        await pg.screenshot(path=f'{OUT}/local-write-5.png')
        await pg.locator('.paper-inner').screenshot(path=f'{OUT}/local-write-5-paper.png')

        # 좁은 화면(320)에서도 넘침 없는지
        await pg.set_viewport_size({'width': 320, 'height': 720})
        await pg.wait_for_timeout(350)
        rep['checks']['chip_5_320'] = await pg.evaluate(MEASURE)
        await pg.screenshot(path=f'{OUT}/local-write-5-320.png')
        await pg.set_viewport_size({'width': 390, 'height': 844})
        await pg.wait_for_timeout(300)

        # 1개만 골랐을 때
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(350)
        await pg.click('#sheetBody .mp-clear')
        await pg.wait_for_timeout(200)
        await pg.click('.mood-cell[data-id="sick"]')
        await pg.wait_for_timeout(150)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(300)
        rep['checks']['chip_1'] = await pg.evaluate(MEASURE)
        # 다시 4개로 (저장용)
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(350)
        for mid in ['study', 'blank', 'coffee']:
            await pg.click(f'.mood-cell[data-id="{mid}"]')
            await pg.wait_for_timeout(120)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(300)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(450)

        # 감정 달력 · 노트 — 카드 보기
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(700)
        rep['checks']['card'] = await pg.evaluate('''() => {
          const r = document.querySelector('.cv-card .cv-icons');
          if (!r) return null;
          return { n: r.children.length, var: getComputedStyle(r).getPropertyValue('--cv-ic'),
                   first: getComputedStyle(r.children[0]).width,
                   rows: new Set([...r.children].map(k=>Math.round(k.getBoundingClientRect().y))).size,
                   rowW: r.clientWidth, cardW: r.closest('.cv-card').clientWidth };
        }''')
        await pg.locator('.cv-card').first.screenshot(path=f'{OUT}/local-card.png')
        await pg.screenshot(path=f'{OUT}/local-card-screen.png')

        await pg.click('.nb-toggle button[data-nb="book"]')
        await pg.wait_for_timeout(450)
        rep['checks']['book'] = await pg.evaluate('''() => {
          const m = document.querySelector('#bookView .bk-mood i');
          return m ? { w: getComputedStyle(m).width, n: document.querySelectorAll('#bookView .bk-mood i').length,
                      filter: getComputedStyle(m.querySelector('svg')).filter,
                      bg: getComputedStyle(document.querySelector('#bookView .bk-mood')).backgroundColor } : null;
        }''')
        await pg.locator('#bookView .bk-sheet').first.screenshot(path=f'{OUT}/local-book.png')

        await pg.click('.nb-toggle button[data-nb="list"]')
        await pg.wait_for_timeout(350)
        rep['checks']['list'] = await pg.evaluate('''() => {
          const m = document.querySelector('.nr-mood');
          return m ? { w: getComputedStyle(m).width } : null;
        }''')
        await pg.click('.nb-toggle button[data-nb="card"]')
        await pg.wait_for_timeout(300)

        # 테스트 데이터 지우기
        await pg.locator('.cv-card').first.click()
        await pg.wait_for_timeout(450)
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(350)
        await pg.click('#sheetBody .mp-clear')
        await pg.wait_for_timeout(200)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(300)
        await pg.fill('#titleInput', '')
        await pg.fill('#diaryText', '')
        await pg.wait_for_timeout(250)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(400)
        rep['checks']['cleanup'] = {
            'entries': await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('hayoon_diary_v1')).entries).length"),
            'chip_hidden': await pg.evaluate("document.querySelector('#moodChip').hidden"),
        }
        rep['checks']['assets'] = await pg.evaluate("[...document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src'))")
        rep['checks']['sw'] = {
            'caches': await pg.evaluate('caches.keys()'),
            'state': await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r&&r.active&&r.active.state)"),
        }
        rep['console_errors'] = [e for e in rep['console_errors'] if 'favicon' not in e]
        print(json.dumps(rep, ensure_ascii=False, indent=1))
        await b.close()


asyncio.run(main())
