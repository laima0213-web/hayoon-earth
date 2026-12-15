import asyncio, threading, functools, os, json
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
os.environ['LD_LIBRARY_PATH']='/workspace/work/libs/usr/lib/x86_64-linux-gnu:'+os.environ.get('LD_LIBRARY_PATH','')
ROOT='/workspace/work/hayoon-diary'; PORT=8946
SEED={"entries":{},"settings":{"pin":None,"lock":False,"font":"kyobo","paper":"sage-grid","size":18},"ideas":[]}
def serve():
    h=functools.partial(SimpleHTTPRequestHandler, directory=ROOT)
    srv=ThreadingHTTPServer(('127.0.0.1',PORT),h); threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    serve()
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='ko-KR')
        await ctx.add_init_script("try{localStorage.setItem('hayoon_diary_v1', %s)}catch(e){}" % json.dumps(json.dumps(SEED)))
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:%d/index.html'%PORT, wait_until='load'); await pg.wait_for_timeout(600)
        for _ in range(2):
            for d in ['1','1','2','2']:
                await pg.click('#keypad [data-k="%s"]'%d); await pg.wait_for_timeout(60)
            await pg.wait_for_timeout(600)
        await pg.wait_for_timeout(500)
        # 소파 흰 토끼 톡
        box = await pg.locator('.room-stage').bounding_box()
        await pg.mouse.click(box['x']+box['width']*0.22, box['y']+box['height']*0.50)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/workspace/work/_v3/room-soon-bubble.png')
        print('shown bubbles:', await pg.evaluate("[...document.querySelectorAll('.room-bubble.show')].map(b=>b.id)"))
        # 책상 친구 톡 → 다이어리
        await pg.mouse.click(box['x']+box['width']*0.61, box['y']+box['height']*0.52)
        await pg.wait_for_timeout(800)
        print('diary open?', await pg.evaluate("!document.getElementById('v-diary').hidden"))
        await pg.screenshot(path='/workspace/work/_v3/write.png')
        print('errors:', errs or 'none')
        await b.close()
asyncio.run(main())
