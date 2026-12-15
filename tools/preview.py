import asyncio, json, os, hashlib, threading, http.server, socketserver

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
SHOTS = '/workspace/work'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8180
PIN = '1234'
PIN_HASH = hashlib.sha256(('hayoon-diary::' + PIN).encode()).hexdigest()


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
  '2026-12-15': dict(mood='happy', paper='sage-grid', font='omyu', title='비밀 일기 앱이 생겼어',
                     text='나만 보는 일기 앱을 만들었다!\n속지도 스티커도 마음대로 고를 수 있고,\n오늘의 감정도 골라서 붙일 수 있다.\n\n엄마가 윤이 의견도 물어보라고 했다.\n내일은 친구들한테도 자랑해야지 🌸\n오늘부터 매일매일 써 볼 거다!'),
}


async def main():
    httpd = serve()
    rep = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', timezone_id='Asia/Seoul',
                                  user_agent='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Mobile Safari/537.36')
        pg = await ctx.new_page()
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))

        seed = {k: dict(v, date=k, size=20, items=[], createdAt=1, updatedAt=int(k.replace('-', '')) * 1000) for k, v in SEED.items()}
        db = {'entries': seed, 'settings': {'pin': PIN_HASH, 'lock': True, 'font': 'omyu', 'paper': 'sage-grid', 'size': 20}, 'ideas': ['친구랑 일기 바꿔 보기']}
        await pg.add_init_script("""try{
          if (!localStorage.getItem('hayoon_diary_v1')) localStorage.setItem('hayoon_diary_v1', DBJSON);
        }catch(e){}""".replace('DBJSON', json.dumps(json.dumps(db, ensure_ascii=False))))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(900)
        await pg.evaluate("() => document.fonts.ready")

        # 1) 잠금 화면
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-preview-lock.png')
        for d in PIN:
            await pg.click(f'#keypad button[data-k="{d}"]')
        await pg.wait_for_timeout(1000)

        # 2) 거실
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{SHOTS}/hayoon-room.png')

        # 3) 일기 쓰기 (스티커 배치)
        await pg.click('#charDiary')
        await pg.wait_for_timeout(600)
        await pg.evaluate("() => document.fonts.ready")
        plan = [(2, (330, 140)), (24, (300, 560)), (42, (66, 470)), (52, (330, 645))]
        for idx, (tx, ty) in plan:
            await pg.click('.tool[data-sheet="sticker"]')
            await pg.wait_for_timeout(350)
            n = await pg.locator('#sheetBody .sticker-cell').count()
            if idx >= n:
                await pg.click('#sheetClose')
                continue
            await pg.locator('#sheetBody .sticker-cell').nth(idx).click()
            await pg.wait_for_timeout(400)
            item = pg.locator('#layer .item').last
            box = await item.bounding_box()
            rep.append(('added', idx, None if not box else (round(box['x']), round(box['y']))))
            if box:
                cx, cy = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
                await pg.mouse.move(cx, cy)
                await pg.mouse.down()
                await pg.mouse.move(tx, ty, steps=12)
                await pg.mouse.up()
                await pg.wait_for_timeout(250)
                nb = await item.bounding_box()
                rep.append(('moved', idx, None if not nb else (round(nb['x']), round(nb['y']))))
        await pg.wait_for_timeout(200)
        # 선택 해제 + 저장
        await pg.mouse.click(200, 700)
        await pg.wait_for_timeout(200)
        await pg.click('#saveBtn')
        await pg.wait_for_timeout(2200)
        await pg.evaluate("() => document.fonts.ready")
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-preview-write.png')
        rep.append('write')

        # 4) 노트 모아보기
        await pg.click('.tab[data-tab="notes"]')
        await pg.wait_for_timeout(800)
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-preview-note.png')
        rep.append('note')

        # 5) 다꾸 & 글꼴
        await pg.click('.tab[data-tab="decorate"]')
        await pg.wait_for_timeout(700)
        await pg.evaluate("() => document.fonts.ready")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{SHOTS}/hayoon-decorate.png')
        rep.append('decorate')

        # 6) 준비 중
        await pg.evaluate("() => { document.querySelectorAll('.view').forEach(v=>v.hidden=true); document.querySelector('#v-soon').hidden=false; }")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{SHOTS}/hayoon-soon.png')

        # 7) 다른 캐릭터 말풍선
        await pg.evaluate("() => { document.querySelectorAll('.view').forEach(v=>v.hidden=true); document.querySelector('#v-home').hidden=false; }")
        await pg.wait_for_timeout(300)
        await pg.click('[data-bub="bub2"]')
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{SHOTS}/hayoon-room-bubble.png')

        await b.close()
    httpd.shutdown()
    print('shots:', rep, 'errors:', errs[:5])


asyncio.run(main())
