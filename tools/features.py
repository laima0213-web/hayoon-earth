import asyncio, json, os, threading, http.server, socketserver

os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
SHOTS = '/workspace/work'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8178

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

async def enter(pg, pin):
    for d in pin:
        await pg.click(f'#keypad button[data-k="{d}"]')
    await pg.wait_for_timeout(350)

async def unlock_first(pg, pin='1234'):
    for d in pin:
        await pg.click(f'#keypad button[data-k="{d}"]')
    await pg.wait_for_timeout(200)
    for d in pin:
        await pg.click(f'#keypad button[data-k="{d}"]')
    await pg.wait_for_timeout(800)

async def main():
    httpd = serve()
    rep = {'console_errors': [], 'page_errors': [], 'checks': {}}
    try:
        await run(rep)
    except Exception as e:
        rep['checks']['FAILED'] = str(e)[:200]
    finally:
        httpd.shutdown()
        print(json.dumps(rep, ensure_ascii=False, indent=1))

async def run(rep):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2,
                                  locale='ko-KR', accept_downloads=True)
        pg = await ctx.new_page()
        pg.on('console', lambda m: rep['console_errors'].append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: rep['page_errors'].append(str(e)))

        await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
        await pg.wait_for_timeout(600)
        await unlock_first(pg)

        # ── 사진 붙이기 ──
        await pg.click('#charDiary')
        await pg.wait_for_timeout(500)
        await pg.fill('#titleInput', '사진 붙인 날')
        async with pg.expect_file_chooser() as fc:
            await pg.click('#photoBtn')
        chooser = await fc.value
        await chooser.set_files('/workspace/work/_test-photo.png')
        await pg.wait_for_timeout(1200)
        photo_info = await pg.evaluate("""() => {
           const el = document.querySelector('#layer .item .photo-frame img');
           const it = document.querySelectorAll('#layer .item').length;
           return {items: it, hasImg: !!el, srcLen: el ? el.src.length : 0,
                   srcHead: el ? el.src.slice(0, 24) : ''};
        }""")
        await pg.click('.tool[data-sheet="mood"]'); await pg.wait_for_timeout(300)
        await pg.locator('#sheetBody .mood-cell').nth(0).click(); await pg.wait_for_timeout(300)
        await pg.click('#saveBtn'); await pg.wait_for_timeout(2200)
        await pg.screenshot(path=f'{SHOTS}/hayoon-diary-photo-check.png')
        rep['checks']['photo'] = photo_info

        # ── 비밀번호 바꾸기 ──
        await pg.click('.tab[data-tab="decorate"]'); await pg.wait_for_timeout(600)
        await pg.click('#changePinBtn'); await pg.wait_for_timeout(500)
        st0 = await pg.evaluate("() => ({lock: !document.querySelector('#lock').hidden, sub: document.querySelector('#lockSub').textContent})")
        rep['checks']['pin_step0'] = st0
        await enter(pg, '1234')                 # 지금 비밀번호
        rep['checks']['pin_step1_sub'] = await pg.inner_text('#lockSub')
        await enter(pg, '5678')                 # 새 비밀번호
        rep['checks']['pin_step2_sub'] = await pg.inner_text('#lockSub')
        await enter(pg, '5678')                 # 확인
        await pg.wait_for_timeout(900)
        rep['checks']['pin_step3_sub'] = await pg.inner_text('#lockSub')
        rep['checks']['pin_after'] = await pg.evaluate("() => ({app: !document.querySelector('#app').hidden, lock: !document.querySelector('#lock').hidden})")
        rep['checks']['pin_changed_app_visible'] = await pg.is_visible('#app')

        # ── 잠금 끄기 ──
        await pg.click('#charDiary'); await pg.wait_for_timeout(400)
        await pg.click('.tab[data-tab="decorate"]'); await pg.wait_for_timeout(500)
        await pg.click('#lockToggle'); await pg.wait_for_timeout(400)
        lock_state = await pg.evaluate("() => JSON.parse(localStorage.getItem('hayoon_diary_v1')).settings.lock")
        await pg.reload(wait_until='networkidle'); await pg.wait_for_timeout(700)
        rep['checks']['lock_off'] = {'storedLock': lock_state, 'lockHidden': await pg.is_hidden('#lock'), 'appVisible': await pg.is_visible('#app')}

        # ── 백업 내보내기 ──
        await pg.click('#charDiary'); await pg.wait_for_timeout(400)
        await pg.click('.tab[data-tab="decorate"]'); await pg.wait_for_timeout(500)
        async with pg.expect_download() as dl:
            await pg.click('#exportBtn')
        d = await dl.value
        path = '/workspace/work/_backup-test.json'
        await d.save_as(path)
        data = json.load(open(path, encoding='utf-8'))
        rep['checks']['export'] = {'name': d.suggested_filename, 'entries': len(data.get('entries', {})), 'hasSettings': 'settings' in data}

        # ── 가져오기 (다른 날짜 1건 추가) ──
        data['entries']['2026-11-20'] = {'date': '2026-11-20', 'title': '가져온 일기', 'text': '백업에서 가져왔어요',
                                         'mood': 'proud', 'paper': 'sage-grid', 'font': 'kyobo', 'size': 18,
                                         'items': [], 'createdAt': 1, 'updatedAt': 9999999999}
        json.dump(data, open('/workspace/work/_import-test.json', 'w', encoding='utf-8'), ensure_ascii=False)
        pg.once('dialog', lambda dlg: asyncio.ensure_future(dlg.accept()))
        await pg.set_input_files('#importFile', '/workspace/work/_import-test.json')
        await pg.wait_for_timeout(900)
        imp = await pg.evaluate("() => Object.keys(JSON.parse(localStorage.getItem('hayoon_diary_v1')).entries)")
        rep['checks']['import'] = imp

        # ── 서비스 워커 ──
        sw = await pg.evaluate("""async () => {
           const regs = await navigator.serviceWorker.getRegistrations();
           return regs.length ? (regs[0].active ? 'active' : 'installing') : 'none';
        }""")
        rep['checks']['service_worker'] = sw

        # ── 아이디어 추가 ──
        await pg.fill('#ideaInput', '친구랑 일기 바꿔 보기')
        await pg.click('#ideaAdd'); await pg.wait_for_timeout(400)
        rep['checks']['idea'] = await pg.evaluate("() => JSON.parse(localStorage.getItem('hayoon_diary_v1')).ideas")

        await b.close()

asyncio.run(main())
