import asyncio, os, re, threading, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
PORT = 8183
IDX = os.path.join(ROOT, 'index.html')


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
    original = open(IDX, encoding='utf-8').read()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path=CHROME)
            ctx = await b.new_context(viewport={'width': 390, 'height': 844})
            pg = await ctx.new_page()
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='networkidle')
            await pg.evaluate("navigator.serviceWorker.ready.then(()=>true)")
            await pg.wait_for_timeout(1500)
            print('cache keys:', await pg.evaluate('caches.keys()'))
            print('sw state:', await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r&&r.active&&r.active.state)"))
            print('title before:', await pg.inner_text('.home-title'))

            # 파일을 바꾼 뒤 한 번만 새로고침했을 때 바로 반영되는지
            open(IDX, 'w', encoding='utf-8').write(original.replace('하윤이의 비밀 일기</h1>', '하윤이의 비밀 일기 SWTEST</h1>', 1))
            await pg.reload(wait_until='networkidle')
            await pg.wait_for_timeout(900)
            print('title after 1 reload:', await pg.inner_text('.home-title'))

            # 캐시에 새 파일이 들어왔는지
            print('cached index has marker:', await pg.evaluate("""
              caches.open('hayoon-diary-v7').then(c => c.match(location.origin + '/index.html'))
                .then(r => r ? r.text() : '')
                .then(t => t.indexOf('SWTEST') >= 0)
            """))
            # 오프라인에서도 열리는지
            await ctx.set_offline(True)
            await pg.reload(wait_until='domcontentloaded')
            await pg.wait_for_timeout(1200)
            print('offline title:', await pg.inner_text('.home-title'))
            await ctx.set_offline(False)
            await b.close()
    finally:
        open(IDX, 'w', encoding='utf-8').write(original)
        httpd.shutdown()


asyncio.run(main())
