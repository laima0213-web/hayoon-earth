import asyncio, json, os
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

URL = 'https://laima0213-web.github.io/hayoon-earth/?v=7'
OUT = '/workspace/work/hayoon-v7'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
os.makedirs(OUT, exist_ok=True)


async def main():
    rep = {'console_errors': [], 'page_errors': [], 'checks': {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', timezone_id='Asia/Seoul',
                                  user_agent='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        pg = await ctx.new_page()
        pg.on('console', lambda m: rep['console_errors'].append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)))

        await pg.goto(URL, wait_until='networkidle')
        await pg.wait_for_timeout(1500)

        # 1) 잠금 화면 → PIN 정하기
        rep['checks']['lock'] = await pg.inner_text('#lockSub')
        for _ in range(2):
            for d in '1111':
                await pg.click(f'#keypad button[data-k="{d}"]')
            await pg.wait_for_timeout(320)
        await pg.wait_for_timeout(700)
        rep['checks']['home'] = await pg.is_visible('#v-home')
        await pg.screenshot(path=f'{OUT}/live-01-home.png')

        # 2) 일기 쓰기
        await pg.click('.tap[data-go="diary"]')
        await pg.wait_for_timeout(600)
        await pg.fill('#titleInput', '날씨도 기분도 여러 개')
        await pg.fill('#diaryText', '아침엔 해가 났고 오후엔 구름이 잔뜩 꼈다.\n학교 끝나고 카페에서 커피 마시고\n저녁엔 팝콘 먹으면서 영화 봤다!')
        await pg.wait_for_timeout(300)

        # 3) 감정·날씨 시트 — 다중 선택
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(500)
        rep['checks']['picker'] = {
            'title': await pg.inner_text('#sheetTitle'),
            'cells': await pg.locator('#sheetBody .mood-cell').count(),
            'sections': await pg.locator('#sheetBody .mp-sec').all_inner_texts(),
        }
        await pg.screenshot(path=f'{OUT}/live-02-mood-picker.png')
        for mid in ['sunny', 'cloudy', 'excited', 'coffee', 'movie']:
            await pg.click(f'.mood-cell[data-id="{mid}"]')
            await pg.wait_for_timeout(150)
        rep['checks']['picked'] = {
            'on': await pg.locator('.mood-cell.on').count(),
            'prev': await pg.inner_text('#sheetBody .mp-prev'),
        }
        await pg.screenshot(path=f'{OUT}/live-03-mood-picked.png')
        await pg.click('.mood-cell[data-id="game"]')
        await pg.wait_for_timeout(250)
        rep['checks']['max_blocked'] = {
            'on': await pg.locator('.mood-cell.on').count(),
            'toast': await pg.inner_text('#toast'),
        }
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(400)
        rep['checks']['chip_icons'] = await pg.locator('#moodChip svg').count()

        # 4) 일기지에 스티커 두 개 (무드 스티커 + 일상 아이콘 스티커)
        await pg.click('.tool[data-sheet="sticker"]')
        await pg.wait_for_timeout(400)
        await pg.locator('#sheetBody .sticker-cell').nth(4).click()
        await pg.wait_for_timeout(400)
        await pg.click('.tool[data-sheet="sticker"]')
        await pg.wait_for_timeout(400)
        await pg.locator('#sheetBody .sticker-cats button', has_text='일상').click()
        await pg.wait_for_timeout(350)
        await pg.locator('#sheetBody .sticker-cell').nth(2).click()
        await pg.wait_for_timeout(400)
        rep['checks']['items'] = await pg.evaluate("document.querySelectorAll('#layer .item').length")
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'{OUT}/live-04-write.png')

        # 5) 감정 달력 — 날짜 칸 아이콘
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(900)
        await pg.locator('.notes-scroll').evaluate('el => el.scrollTop = 0')
        await pg.wait_for_timeout(300)
        rep['checks']['calendar'] = {
            'has_icon': await pg.locator('.cal-day.has svg').count(),
            'day_text': await pg.inner_text('.cal-day.sel') if await pg.locator('.cal-day.sel').count() else '',
        }
        await pg.screenshot(path=f'{OUT}/live-05-calendar.png')

        # 6) 카드 모아보기
        await pg.wait_for_timeout(1800)
        rep['checks']['card'] = {
            'toggles': await pg.locator('.nb-toggle button').all_inner_texts(),
            'cards': await pg.locator('.cv-card').count(),
            'icons': await pg.locator('.cv-card .cv-ic').count(),
            'icon_svgs': await pg.locator('.cv-card .cv-ic svg').count(),
            'date': await pg.inner_text('.cv-card .cv-date'),
            'title': await pg.inner_text('.cv-card .cv-title'),
            'text': await pg.inner_text('.cv-card .cv-text'),
        }
        rep['checks']['icons_measure'] = await pg.evaluate('''() => {
          const r = document.querySelector('.cv-card .cv-icons');
          if (!r) return null;
          const c = getComputedStyle(r);
          return { n: r.children.length, rows: new Set([...r.children].map(k=>Math.round(k.getBoundingClientRect().y))).size,
                   var: c.getPropertyValue('--cv-ic'), first: getComputedStyle(r.children[0]).width,
                   rowW: r.clientWidth, cardW: r.closest('.cv-card').clientWidth };
        }''')
        card = pg.locator('.cv-card').first
        await card.scroll_into_view_if_needed()
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/live-06-card.png')
        await card.screenshot(path=f'{OUT}/live-07-card-only.png')

        # 7) 공책 · 목록 보기 회귀
        await pg.click('.nb-toggle button[data-nb="book"]')
        await pg.wait_for_timeout(500)
        rep['checks']['book'] = {
            'sheets': await pg.locator('#bookView .bk-sheet').count(),
            'mood_icons': await pg.locator('#bookView .bk-mood svg').count(),
        }
        await pg.locator('.notes-scroll').evaluate('el => el.scrollTop = 470')
        await pg.screenshot(path=f'{OUT}/live-08-book.png')
        await pg.click('.nb-toggle button[data-nb="list"]')
        await pg.wait_for_timeout(400)
        await pg.locator('.notes-scroll').evaluate('el => el.scrollTop = 400')
        await pg.screenshot(path=f'{OUT}/live-09-list.png')
        await pg.click('.nb-toggle button[data-nb="card"]')
        await pg.wait_for_timeout(400)

        # 8) 카드 → 그날 일기
        await pg.locator('.cv-card').first.click()
        await pg.wait_for_timeout(600)
        rep['checks']['card_opens'] = {
            'write': await pg.is_visible('#pane-write'),
            'title': await pg.input_value('#titleInput'),
            'chip': await pg.locator('#moodChip svg').count(),
        }

        # 9) 테스트 데이터 삭제
        await pg.click('.tool[data-sheet="mood"]')
        await pg.wait_for_timeout(400)
        await pg.click('#sheetBody .mp-clear')
        await pg.wait_for_timeout(300)
        await pg.click('#sheetBody .mp-done')
        await pg.wait_for_timeout(400)
        for _ in range(5):
            if await pg.evaluate("document.querySelectorAll('#layer .item').length") == 0:
                break
            box = await pg.locator('#layer .item').first.bounding_box()
            if not box:
                break
            await pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
            await pg.wait_for_timeout(200)
            try:
                await pg.locator('#layer .item.sel .h-del').first.click(timeout=2000)
            except Exception:
                pass
            await pg.wait_for_timeout(250)
        await pg.fill('#titleInput', '')
        await pg.fill('#diaryText', '')
        await pg.wait_for_timeout(300)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(500)
        rep['checks']['cleanup'] = {
            'entries': await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('hayoon_diary_v1')).entries).length"),
            'items': await pg.evaluate("document.querySelectorAll('#layer .item').length"),
            'chip_hidden': await pg.evaluate("document.querySelector('#moodChip').hidden"),
        }
        await pg.click('#v-diary .tab[data-tab="notes"]')
        await pg.wait_for_timeout(600)
        rep['checks']['after_cleanup'] = {
            'cards': await pg.locator('.cv-card').count(),
            'cal_icons': await pg.locator('.cal-day.has').count(),
        }
        await pg.screenshot(path=f'{OUT}/live-10-cleaned.png')

        # 10) 서비스 워커 캐시 버전
        rep['checks']['sw'] = {
            'caches': await pg.evaluate('caches.keys()'),
            'state': await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r&&r.active&&r.active.state)"),
        }
        rep['checks']['assets_v7'] = await pg.evaluate("[...document.querySelectorAll('script[src]')].map(s=>s.getAttribute('src'))")

        rep['console_errors'] = [e for e in rep['console_errors'] if 'favicon' not in e]
        print(json.dumps(rep, ensure_ascii=False, indent=1))
        await b.close()


asyncio.run(main())
