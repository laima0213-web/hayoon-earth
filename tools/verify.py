import asyncio, json, os, threading, http.server, socketserver

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
SHOTS = '/workspace/work'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8181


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


SEED = {
    '2026-12-02': dict(mood='calm', paper='sage-grid', font='kyobo', title='조용한 화요일',
                       text='오늘은 엄마랑 도서관에 갔다. 새로 빌린 책이 재미있어서 밤까지 읽었다. 내일도 읽어야지 ♥'),
    '2026-12-05': dict(mood='proud', paper='butter', font='dunggeun', title='수학 시험 100점!',
                       text='어제 어려웠던 문제가 그대로 나왔다. 100점이라서 엄마가 아이스크림 사 주셨다.'),
    '2026-12-08': dict(mood='joy', paper='blush-check', font='ryuttung', title='체육 시간에 이겼다!',
                       text='줄넘기 이어서 100개 넘게 했다! 친구들이 박수 쳐 줘서 너무 신났다.'),
    '2026-12-11': dict(mood='tired', paper='sky-cloud', font='omyu', title='너무 피곤한 하루',
                       text='학원 세 개를 연달아 갔다. 집에 오니까 10시였다. 푹 자야겠다.'),
    '2026-12-13': dict(mood='sad', paper='starry', font='seoyun', title='친구랑 조금 서운했던 날',
                       text='쉬는 시간에 나만 빼고 이야기해서 조금 속상했다. 내일은 먼저 말 걸어 봐야지.'),
    '2026-12-14': dict(mood='blank', paper='flower-field', font='seoyun', title='그냥 그런 날',
                       text='아무 생각 없이 하루 종일 누워 있었다. 그런 날도 있는 거지 뭐.'),
    '2026-12-15': dict(mood='happy', paper='flower-field', font='seoyun', title='비밀 일기 앱이 생겼어',
                       text='나만 보는 일기 앱을 만들었다! 속지도 스티커도 마음대로 고를 수 있다. 오늘부터 매일 써 봐야지 🌸'),
}


async def main():
    httpd = serve()
    report = {'console_errors': [], 'page_errors': [], 'checks': {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', timezone_id='Asia/Seoul',
                                  user_agent='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        pg = await ctx.new_page()
        pg.on('console', lambda m: report['console_errors'].append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: report['page_errors'].append(str(e)))

        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(600)

        # ── 1. 잠금 화면(새 디자인) + PIN 정하기 ──
        report['checks']['lock_screen'] = {
            'sub': await pg.inner_text('#lockSub'),
            'dots': await pg.locator('#lockDots i').count(),
            'keys': await pg.locator('#keypad button').count(),
        }
        await pg.screenshot(path=f'{SHOTS}/hayoon-lock-new.png')
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(250)
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(800)
        report['checks']['pin_setup_app'] = await pg.is_visible('#app')
        await pg.wait_for_timeout(1500)

        # ── 2. 거실 → 일기 ──
        await pg.click('#charDiary')
        await pg.wait_for_timeout(600)
        report['checks']['diary_enter'] = {
            'write': await pg.is_visible('#pane-write'),
            'hist': await pg.evaluate('() => history.state'),
        }

        # ── 3. 스티커 시트: 감정 탭에 10종 ──
        await pg.click('.tool[data-sheet="sticker"]')
        await pg.wait_for_timeout(400)
        total_all = await pg.locator('#sheetBody .sticker-cell').count()
        await pg.locator('#sheetBody .sticker-cats button', has_text='감정').click()
        await pg.wait_for_timeout(400)
        mood_cells = await pg.locator('#sheetBody .sticker-cell').count()
        mood_svgs = await pg.locator('#sheetBody .sticker-cell svg').count()
        await pg.screenshot(path=f'{SHOTS}/hayoon-sticker-mood.png')
        await pg.locator('#sheetBody .sticker-cell').nth(3).click()
        await pg.wait_for_timeout(500)
        added = await pg.evaluate("() => document.querySelectorAll('#layer .item').length")
        sheet_closed = await pg.evaluate("() => document.querySelector('#sheet').hidden")
        report['checks']['sticker_mood_tab'] = {
            'all': total_all, 'mood_cells': mood_cells, 'mood_svgs': mood_svgs,
            'added_to_paper': added, 'sheet_closed_after_pick': sheet_closed,
        }

        # ── 4. 손그림 탭 ──
        await pg.click('.tool[data-sheet="sticker"]')
        await pg.wait_for_timeout(350)
        await pg.locator('#sheetBody .sticker-cats button', has_text='손그림').click()
        await pg.wait_for_timeout(350)
        report['checks']['sticker_mini_tab'] = await pg.locator('#sheetBody .sticker-cell').count()
        await pg.screenshot(path=f'{SHOTS}/hayoon-sticker-mini.png')

        # ── 5. 뒤로가기 1: 시트만 닫히기 ──
        hist_before = await pg.evaluate('() => history.state')
        await pg.go_back()
        await pg.wait_for_timeout(400)
        report['checks']['back_closes_sheet_only'] = {
            'sheet_hidden': await pg.evaluate("() => document.querySelector('#sheet').hidden"),
            'still_in_write': await pg.is_visible('#pane-write'),
            'home_hidden': await pg.evaluate("() => document.querySelector('#v-home').hidden"),
        }

        # ── 6. 뒤로가기 2: 일기 → 거실 한 칸 ──
        await pg.go_back()
        await pg.wait_for_timeout(450)
        report['checks']['back_diary_to_home'] = {
            'home': await pg.is_visible('#v-home'),
            'diary_hidden': await pg.evaluate("() => document.querySelector('#v-diary').hidden"),
            'hist': await pg.evaluate('() => history.state'),
        }
        # ── 7. 뒤로가기 3: 거실에서는 앱이 닫히지 않고 안내 ──
        await pg.go_back()
        await pg.wait_for_timeout(350)
        report['checks']['back_home_guard'] = {
            'home_still': await pg.is_visible('#v-home'),
            'toast': await pg.evaluate("() => document.querySelector('#toast').hidden ? '' : document.querySelector('#toast').textContent"),
            'url': pg.url,
        }
        await pg.wait_for_timeout(1800)

        # ── 8. 예시 일기 심고 노트 리스트 확인 ──
        seed = {k: dict(v, date=k, size=18, items=[], createdAt=1, updatedAt=int(k.replace('-', '')) * 1000) for k, v in SEED.items()}
        seed_json = json.dumps(seed, ensure_ascii=False)
        await pg.add_init_script("""
            try {
              const raw = localStorage.getItem('hayoon_diary_v1');
              const db = raw ? JSON.parse(raw) : null;
              const seed = SEED_JSON;
              if (!db || !db.entries) return;
              for (const [k, v] of Object.entries(seed)) if (!db.entries[k]) db.entries[k] = v;
              localStorage.setItem('hayoon_diary_v1', JSON.stringify(db));
            } catch (e) {}
        """.replace('SEED_JSON', seed_json))
        await pg.reload(wait_until='networkidle')
        await pg.wait_for_timeout(500)
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(800)
        await pg.click('#charDiary')
        await pg.wait_for_timeout(400)
        await pg.click('.tab[data-tab="notes"]')
        await pg.wait_for_timeout(700)
        report['checks']['notes_list'] = {
            'rows': await pg.locator('.note-row').count(),
            'days': await pg.locator('.nr-day').all_inner_texts(),
            'nums': await pg.locator('.nr-num').all_inner_texts(),
            'moods': await pg.locator('.nr-mood svg').count(),
            'cal_has': await pg.locator('.cal-day.has').count(),
        }
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{SHOTS}/hayoon-notes-list.png')

        await pg.locator('.note-row').nth(1).click()
        await pg.wait_for_timeout(500)
        report['checks']['note_row_opens'] = {
            'title': await pg.input_value('#titleInput'),
            'date': await pg.inner_text('#dateChip'),
        }

        # ── 9. 다꾸 탭: 스티커 수 · 감정 10종 ──
        await pg.click('.tab[data-tab="decorate"]')
        await pg.wait_for_timeout(600)
        report['checks']['decorate'] = {
            'sticker_total': await pg.inner_text('#stickerCount'),
            'cats': await pg.locator('#stickerCats button').all_inner_texts(),
        }
        # 감정 시트 10칸
        await pg.click('.tab[data-tab="write"]')
        await pg.wait_for_timeout(300)
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(400)
        report['checks']['mood_picker'] = await pg.locator('#sheetBody .mood-cell').count()
        await pg.screenshot(path=f'{SHOTS}/hayoon-mood-picker.png')
        await pg.locator('#sheetBody .mood-cell').last.click()
        await pg.wait_for_timeout(400)
        report['checks']['blank_mood_picked'] = await pg.evaluate("() => JSON.parse(localStorage.getItem('hayoon_diary_v1')).entries['2026-12-15']?.mood || ''")

        # ── 10. 잠그기 → 잠금 화면 → 풀기 ──
        await pg.click('#lockNow')
        await pg.wait_for_timeout(500)
        report['checks']['lock_now'] = {
            'lock_visible': await pg.is_visible('#lock'),
            'sub': await pg.inner_text('#lockSub'),
        }
        await pg.screenshot(path=f'{SHOTS}/hayoon-lock-unlock.png')
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(900)
        report['checks']['unlocked'] = {
            'app': await pg.is_visible('#app'),
            'home': await pg.is_visible('#v-home'),
        }

        # ── 11. 가로 스크롤 없음 ──
        report['checks']['no_hscroll'] = await pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: innerWidth})")

        # ── 12. 준비 중 화면 → 뒤로: 다꾸 탭으로 한 칸 ──
        await pg.click('#charDiary')
        await pg.wait_for_timeout(400)
        await pg.click('.tab[data-tab="decorate"]')
        await pg.wait_for_timeout(500)
        await pg.click('#openSoon')
        await pg.wait_for_timeout(500)
        soon_visible = await pg.is_visible('#v-soon')
        await pg.go_back()
        await pg.wait_for_timeout(500)
        report['checks']['soon_back'] = {'soon_visible': soon_visible,
                                         'decorate_after': await pg.is_visible('#pane-decorate')}

        # ── 13. 헤더 ← 버튼으로 거실 한 칸 ──
        await pg.click('.icon-btn.back')
        await pg.wait_for_timeout(500)
        report['checks']['header_back_home'] = {
            'home': await pg.is_visible('#v-home'),
            'hist': await pg.evaluate('() => history.state'),
        }

        await b.close()
    httpd.shutdown()
    print(json.dumps(report, ensure_ascii=False, indent=1))


asyncio.run(main())
