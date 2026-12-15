import asyncio, os, threading, http.server, socketserver
os.environ.setdefault('LD_LIBRARY_PATH', '/workspace/tmp/libs/root/usr/lib/x86_64-linux-gnu:/workspace/tmp/libs/root/lib/x86_64-linux-gnu')
from playwright.async_api import async_playwright

ROOT = '/workspace/work/hayoon-diary'
OUT = '/workspace/work/hayoon-v7'
CHROME = '/workspace/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
os.makedirs(OUT, exist_ok=True)

PAGE = """<!doctype html><html><head><meta charset="utf-8">
<style>
body{margin:0;padding:16px;background:#fdfbf6;font-family:sans-serif}
h2{font-size:15px;margin:14px 0 8px;color:#5e7144}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.cell{background:#fffdf8;border:1px solid #ece5d8;border-radius:14px;padding:8px 4px;text-align:center}
.art{width:76px;height:76px;margin:0 auto}
.art svg{width:100%;height:100%}
.nm{font-size:11px;color:#8b8173;margin-top:4px}
</style></head><body><div id="host"></div>
<script src="moods.js"></script>
<script>
(function(){
  const host=document.getElementById('host');
  (window.MOOD_GROUPS||['감정']).forEach(function(g){
    const h=document.createElement('h2'); h.textContent=g+' ('+window.MOODS.filter(m=>(m.group||'감정')===g).length+')'; host.appendChild(h);
    const grid=document.createElement('div'); grid.className='grid';
    window.MOODS.filter(m=>(m.group||'감정')===g).forEach(function(m){
      const c=document.createElement('div'); c.className='cell';
      c.innerHTML='<div class="art">'+m.svg+'</div><div class="nm">'+m.name+' ('+m.id+')</div>';
      grid.appendChild(c);
    });
    host.appendChild(grid);
  });
})();
</script></body></html>"""


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=ROOT, **k)
        def log_message(self, *a):
            pass
    httpd = socketserver.TCPServer(('127.0.0.1', 8199), Q)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


async def main():
    with open(os.path.join(ROOT, '_preview_moods.html'), 'w', encoding='utf-8') as f:
        f.write(PAGE)
    httpd = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        ctx = await b.new_context(viewport={'width': 420, 'height': 900}, device_scale_factor=2)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8199/_preview_moods.html', wait_until='load')
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + '/preview-icons.png', full_page=True)
        print('errors:', errs or 'none')
        print('count:', await pg.evaluate('window.MOODS.length'))
        await b.close()
    httpd.shutdown()


asyncio.run(main())
