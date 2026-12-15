import asyncio, json, os, threading, http.server, socketserver

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
SHOTS = '/workspace/work'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8177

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
      text='오늘은 엄마랑 도서관에 갔다. 새로 빌린 책이 재미있어서 밤까지 읽었다.\n내일도 읽어야지 ♥'),
  '2026-12-05': dict(mood='proud', paper='butter', font='dunggeun', title='수학 시험 100점!',
      text='어제 어려웠던 문제가 그대로 나왔다. 100점이라서 엄마가 아이스크림 사 주셨다.'),
  '2026-12-08': dict(mood='joy', paper='blush-check', font='ryuttung', title='체육 시간에 이겼다!',
      text='줄넘기 이어서 100개 넘게 했다! 친구들이 박수 쳐 줘서 너무 신났다.'),
  '2026-12-11': dict(mood='tired', paper='sky-cloud', font='omyu', title='너무 피곤한 하루',
      text='학원 세 개를 연달아 갔다. 집에 오니까 10시였다. 푹 자야겠다.'),
  '2026-12-13': dict(mood='sad', paper='starry', font='seoyun', title='친구랑 조금 서운했던 날',
      text='쉬는 시간에 나만 빼고 이야기해서 조금 속상했다. 내일은 먼저 말 걸어 봐야지.'),
  '2026-12-15': dict(mood='happy', paper='flower-field', font='seoyun', title='비밀 일기 앱이 생겼어',
      text='나만 보는 일기 앱을 만들었다! 속지도 스티커도 마음대로 고를 수 있다.\n오늘부터 매일 써 봐야지 🌸'),
}

async def main():
    httpd = serve()
    report = {'console_errors': [], 'page_errors': [], 'checks': {}, 'notes': []}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', timezone_id='Asia/Seoul',
                                  user_agent='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        pg = await ctx.new_page()
        pg.on('console', lambda m: report['console_errors'].append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: report['page_errors'].append(str(e)))

        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(700)

        # ── 1. 첫 실행: PIN 정하기 ──
        sub1 = await pg.inner_text('#lockSub')
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-preview-lock.png')
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(250)
        sub2 = await pg.inner_text('#lockSub')
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(900)
        report['checks']['pin_setup'] = {'sub1': sub1, 'sub2': sub2, 'app_visible': await pg.is_visible('#app')}

        # ── 2. 거실 ──
        await pg.wait_for_timeout(1600)   # 토스트가 사라진 뒤
        await pg.screenshot(path=f'{SHOTS}/hayoon-room.png')
        chars = await pg.evaluate("() => document.querySelectorAll('#roomSvg .tap').length")
        report['checks']['room_characters'] = chars
        await pg.click('#charDiary')
        await pg.wait_for_timeout(700)
        report['checks']['diary_entered'] = await pg.is_visible('#pane-write')

        # ── 3. 일기 쓰기 ──
        await pg.fill('#titleInput', '비밀 일기 앱이 생겼어')
        await pg.click('#diaryText')
        await pg.keyboard.type('나만 보는 일기 앱을 만들었다!\n속지도 스티커도 마음대로 고를 수 있다.\n오늘부터 매일 써 봐야지 🌸', delay=4)
        await pg.wait_for_timeout(300)

        await pg.click('.tool[data-sheet="paper"]')
        await pg.wait_for_timeout(300)
        paper_count = await pg.locator('#sheetBody .paper-sw').count()
        await pg.locator('#sheetBody .paper-sw').nth(1).click()   # sage-ruled
        await pg.wait_for_timeout(400)
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(300)
        mood_count = await pg.locator('#sheetBody .mood-cell').count()
        await pg.locator('#sheetBody .mood-cell').nth(1).click()   # 행복
        await pg.wait_for_timeout(400)

        added = 0
        for idx in (10, 24, 40):
            await pg.click('.tool[data-sheet="sticker"]')
            await pg.wait_for_timeout(350)
            n = await pg.locator('#sheetBody .sticker-cell').count()
            if idx < n:
                await pg.locator('#sheetBody .sticker-cell').nth(idx).click()
                await pg.wait_for_timeout(300)
                added += 1

        await pg.click('.tool[data-sheet="font"]')
        await pg.wait_for_timeout(350)
        font_count = await pg.locator('#sheetBody .font-item').count()
        await pg.locator('#sheetBody .font-item').nth(2).click()   # 오뮤 다예쁨체
        await pg.wait_for_timeout(300)
        slider = pg.locator('#sheetBody input[type=range]')
        if await slider.count():
            await slider.fill('20')
            await pg.wait_for_timeout(200)
        await pg.click('#sheetClose')
        await pg.wait_for_timeout(400)

        # 스티커 드래그
        item = pg.locator('#layer .item').first
        box = await item.bounding_box()
        if box:
            await pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
            await pg.mouse.down()
            await pg.mouse.move(box['x'] + box['width'] / 2 + 30, box['y'] + box['height'] / 2 + 90, steps=8)
            await pg.mouse.up()
            await pg.wait_for_timeout(300)
            report['notes'].append('sticker drag ok')

        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(500)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(2200)

        layout = await pg.evaluate("""() => {
          const pa = document.querySelector('#paper');
          const sc = document.querySelector('#paperScroll');
          const tb = document.querySelector('.tabbar').getBoundingClientRect();
          const rects = [...document.querySelectorAll('#layer .item')].map(e => {
            const r = e.getBoundingClientRect();
            return [Math.round(r.x), Math.round(r.y), Math.round(r.width)];
          });
          return {
            paperW: Math.round(pa.getBoundingClientRect().width),
            paperH: Math.round(pa.getBoundingClientRect().height),
            scrollH: Math.round(sc.getBoundingClientRect().height),
            tabbarBottom: Math.round(tb.bottom),
            items: rects,
            fontUsed: getComputedStyle(document.querySelector('#diaryText')).fontFamily,
            fontSize: getComputedStyle(document.querySelector('#diaryText')).fontSize
          };
        }""")
        report['checks']['write'] = dict(papers=paper_count, moods=mood_count, fonts=font_count,
                                         stickers_added=added, layout=layout)
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-preview-write.png')

        # ── 4. 예시 일기 심기 ──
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
        await pg.wait_for_timeout(600)
        for d in '1234':
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(900)
        report['checks']['unlock_again'] = await pg.is_visible('#app')

        # ── 5. 다른 캐릭터 말풍선 ──
        await pg.click('[data-bub="bub1"]')
        await pg.wait_for_timeout(500)
        report['checks']['future_bubble'] = await pg.evaluate("() => !!document.querySelector('#bub1.show')")
        await pg.screenshot(path=f'{SHOTS}/hayoon-room-bubble.png')

        # ── 6. 노트 모아보기 ──
        await pg.click('#charDiary')
        await pg.wait_for_timeout(500)
        await pg.click('.tab[data-tab="notes"]')
        await pg.wait_for_timeout(700)
        report['checks']['notes'] = dict(
            days_with_mood=await pg.locator('.cal-day.has').count(),
            cards=await pg.locator('.note-card').count())
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-preview-note.png')

        await pg.locator('.note-card').first.click()
        await pg.wait_for_timeout(500)
        report['checks']['card_opens_entry'] = await pg.input_value('#titleInput')

        await pg.click('.tab[data-tab="notes"]')
        await pg.wait_for_timeout(400)
        await pg.locator('.cal-day.has').first.click()
        await pg.wait_for_timeout(400)
        report['checks']['calendar_opens_entry'] = await pg.input_value('#titleInput')

        await pg.click('.tab[data-tab="notes"]')
        await pg.wait_for_timeout(400)
        await pg.locator('.cal-day:not(.has):not(.out)').first.click()
        await pg.wait_for_timeout(400)
        report['checks']['calendar_empty_opens_new'] = await pg.input_value('#titleInput')

        # ── 7. 다꾸 & 글꼴 ──
        await pg.click('.tab[data-tab="decorate"]')
        await pg.wait_for_timeout(600)
        report['checks']['decorate'] = dict(
            fonts=await pg.locator('#fontList .font-item').count(),
            papers=await pg.locator('#paperGrid .paper-sw').count(),
            stickers=await pg.locator('#stickerGrid .sticker-cell').count(),
            sticker_total=await pg.inner_text('#stickerCount'))
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{SHOTS}/hayoon-decorate.png')

        # ── 8. 뒤로가기 → 거실 ──
        await pg.click('.icon-btn.back')
        await pg.wait_for_timeout(400)
        report['checks']['back_to_home'] = await pg.is_visible('#v-home')

        # ── 9. 가로 스크롤 · 저장 확인 ──
        report['checks']['scroll_home'] = await pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: innerWidth})")
        await pg.click('#charDiary'); await pg.wait_for_timeout(400)
        await pg.click('.tab[data-tab="write"]'); await pg.wait_for_timeout(400)
        report['checks']['scroll_write'] = await pg.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: innerWidth, paperSw: document.querySelector('#paper').scrollWidth, paperCw: document.querySelector('#paper').clientWidth})")
        report['checks']['stored'] = await pg.evaluate("""() => {
           const db = JSON.parse(localStorage.getItem('hayoon_diary_v1'));
           return {entries: Object.keys(db.entries).length, lock: db.settings.lock,
                   pinLen: (db.settings.pin||'').length, todayItems: (db.entries['2026-12-15']?.items||[]).length,
                   todayMood: db.entries['2026-12-15']?.mood, todayFont: db.entries['2026-12-15']?.font};
        }""")

        # ── 10. 준비 중 화면 (다꾸 탭 버튼으로 이동) ──
        await pg.click('.tab[data-tab="decorate"]'); await pg.wait_for_timeout(500)
        await pg.click('#openSoon'); await pg.wait_for_timeout(500)
        report['checks']['soon_view'] = await pg.is_visible('#v-soon')
        await pg.screenshot(path=f'{SHOTS}/hayoon-soon.png')
        await pg.click('#v-soon .icon-btn.back'); await pg.wait_for_timeout(400)
        report['checks']['soon_back_home'] = await pg.is_visible('#v-home')

        await b.close()
    httpd.shutdown()
    print(json.dumps(report, ensure_ascii=False, indent=1))

asyncio.run(main())
