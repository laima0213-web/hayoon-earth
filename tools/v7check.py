import asyncio, json, os, threading, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
OUT = '/workspace/work/hayoon-v7'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8182
os.makedirs(OUT, exist_ok=True)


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
        await pg.wait_for_timeout(500)
        # PIN 정하기
        for _ in range(2):
            for d in '1234':
                await pg.click(f'#keypad button[data-k="{d}"]')
            await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(600)
        rep['checks']['unlocked'] = await pg.is_visible('#app')

        # 오늘 일기 열기
        await pg.click('.tap[data-go="diary"]')
        await pg.wait_for_timeout(500)
        await pg.fill('#titleInput', '날씨 아이콘 생긴 날')
        await pg.fill('#diaryText', '아침에 해가 났다.\n오후에는 비가 왔다.\n저녁엔 팝콘 먹으면서 영화 봤다!')
        await pg.wait_for_timeout(300)

        # 감정 시트 — 다중 선택
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(450)
        rep['checks']['picker'] = {
            'title': await pg.inner_text('#sheetTitle'),
            'sections': await pg.locator('#sheetBody .mp-sec').all_inner_texts(),
            'cells': await pg.locator('#sheetBody .mood-cell').count(),
            'svg_icons': await pg.locator('#sheetBody .mc-art svg').count(),
            'grid_cols': await pg.evaluate("getComputedStyle(document.querySelector('.mood-grid')).gridTemplateColumns"),
        }
        await pg.screenshot(path=f'{OUT}/local-mood-picker.png')

        for mid in ['sunny', 'excited', 'coffee', 'movie', 'video']:
            await pg.click(f'.mood-cell[data-id="{mid}"]')
            await pg.wait_for_timeout(140)
        rep['checks']['after_5'] = {
            'on': await pg.locator('.mood-cell.on').count(),
            'saved': await pg.evaluate("() => { const d=JSON.parse(localStorage.getItem('hayoon_diary_v1')); const e=Object.values(d.entries)[0]; return e ? {mood:e.mood, moods:e.moods} : null; }"),
        }
        await pg.click('.mood-cell[data-id="rainy"]')
        await pg.wait_for_timeout(250)
        rep['checks']['sixth_blocked'] = {
            'on': await pg.locator('.mood-cell.on').count(),
            'toast': await pg.inner_text('#toast'),
        }
        await pg.screenshot(path=f'{OUT}/local-mood-picked.png')
        # 하나 해제
        await pg.click('.mood-cell[data-id="rainy"]')
        await pg.wait_for_timeout(100)
        await pg.click('.mood-cell[data-id="video"]')
        await pg.wait_for_timeout(200)
        rep['checks']['toggle_off'] = await pg.locator('.mood-cell.on').count()

        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(350)
        rep['checks']['chip'] = {
            'hidden': await pg.evaluate("document.querySelector('#moodChip').hidden"),
            'icons': await pg.locator('#moodChip svg').count(),
            'title': await pg.get_attribute('#moodChip', 'title'),
        }
        await pg.screenshot(path=f'{OUT}/local-write-chip.png')

        # 스티커 두 개 붙이기
        for _ in range(2):
            await pg.click('.tool[data-sheet="sticker"]')
            await pg.wait_for_timeout(350)
            await pg.locator('#sheetBody .sticker-cell').nth(_ + 1).click()
            await pg.wait_for_timeout(350)
        rep['checks']['items'] = await pg.evaluate("document.querySelectorAll('#layer .item').length")
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(400)

        # 감정 달력 · 노트 — 카드 보기
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(700)
        rep['checks']['notes'] = {
            'toggles': await pg.locator('.nb-toggle button').all_inner_texts(),
            'card_visible': await pg.evaluate("getComputedStyle(document.querySelector('#cardView')).display"),
            'book_visible': await pg.evaluate("getComputedStyle(document.querySelector('#bookView')).display"),
            'cards': await pg.locator('.cv-card').count(),
            'card_icons': await pg.locator('.cv-card .cv-ic').count(),
            'card_icon_svgs': await pg.locator('.cv-card .cv-ic svg').count(),
            'date': await pg.inner_text('.cv-card .cv-date'),
            'title': await pg.inner_text('.cv-card .cv-title'),
            'text': await pg.inner_text('.cv-card .cv-text'),
            'radius': await pg.evaluate("getComputedStyle(document.querySelector('.cv-card')).borderRadius"),
            'cal_has': await pg.locator('.cal-day.has').count(),
        }
        await pg.screenshot(path=f'{OUT}/local-card-view.png', full_page=True)
        await pg.locator('.scroller, .notes-scroll').first.evaluate("el => el.scrollTop = 300")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/local-card-view-top.png')

        # 공책 · 목록 보기 회귀 확인
        await pg.click('.nb-toggle button[data-nb="book"]')
        await pg.wait_for_timeout(400)
        rep['checks']['book'] = {
            'sheets': await pg.locator('#bookView .bk-sheet').count(),
            'mood_icons': await pg.locator('#bookView .bk-mood svg').count(),
        }
        await pg.screenshot(path=f'{OUT}/local-book.png')
        await pg.click('.nb-toggle button[data-nb="list"]')
        await pg.wait_for_timeout(400)
        rep['checks']['list'] = {
            'rows': await pg.locator('.note-row').count(),
            'mood': await pg.locator('.nr-mood svg').count(),
        }
        await pg.click('.nb-toggle button[data-nb="card"]')
        await pg.wait_for_timeout(400)

        # 카드 클릭 → 그날 일기로
        await pg.locator('.cv-card').first.click()
        await pg.wait_for_timeout(450)
        rep['checks']['card_opens'] = {
            'pane': await pg.is_visible('#pane-write'),
            'title': await pg.input_value('#titleInput'),
        }

        # 테스트 데이터 지우기 (감정 전체 해제 + 스티커 삭제 + 글 지우기)
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(350)
        await pg.click('#sheetBody .mp-clear')
        await pg.wait_for_timeout(250)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(300)
        print('DBG', json.dumps(await pg.evaluate('''() => {
          const it = document.querySelector('#layer .item');
          const r = it ? it.getBoundingClientRect() : null;
          const box = (id) => { const el = document.getElementById(id); if (!el) return null;
            const s = getComputedStyle(el); return [s.display, s.visibility, s.opacity, el.hidden]; };
          return { rect: r ? [r.x, r.y, r.width, r.height] : null,
                   item: it ? [it.style.width, it.style.height, it.style.left, it.style.top] : null,
                   layer: box('layer'), paper: box('paper'), pane: box('pane-write'), v: box('v-diary'),
                   sheet: box('sheet'), view: document.querySelector('#v-diary').hidden };
        }'''), ensure_ascii=False))
        for _ in range(4):
            if await pg.evaluate("document.querySelectorAll('#layer .item').length") == 0:
                break
            await pg.locator('#layer .item').first.click(position={'x': 2, 'y': 2})
            await pg.wait_for_timeout(120)
            try:
                await pg.locator('#layer .item.sel .h-del').first.click()
            except Exception:
                pass
            await pg.wait_for_timeout(200)
        await pg.fill('#titleInput', '')
        await pg.fill('#diaryText', '')
        await pg.wait_for_timeout(300)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(400)
        rep['checks']['cleanup'] = {
            'entries': await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('hayoon_diary_v1')).entries).length"),
            'items': await pg.evaluate("document.querySelectorAll('#layer .item').length"),
            'chip_hidden': await pg.evaluate("document.querySelector('#moodChip').hidden"),
            'cal_has': await pg.locator('.cal-day.has').count() if await pg.is_visible('#calGrid') else 'n/a',
        }
        # 빈 카드 보기 화면
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(500)
        rep['checks']['card_empty'] = {
            'cards': await pg.locator('.cv-card').count(),
            'empty_text': (await pg.inner_text('#cardView')).replace('\n', ' '),
        }
        rep['console_errors'] = [e for e in rep['console_errors'] if 'favicon' not in e]
        print(json.dumps(rep, ensure_ascii=False, indent=1))
        await b.close()
    httpd.shutdown()


asyncio.run(main())
