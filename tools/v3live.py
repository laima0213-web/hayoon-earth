import asyncio, os, json
from playwright.async_api import async_playwright
os.environ['LD_LIBRARY_PATH']='/workspace/work/libs/usr/lib/x86_64-linux-gnu:'+os.environ.get('LD_LIBRARY_PATH','')
URL='https://laima0213-web.github.io/hayoon-earth/'
OUT='/workspace/work/_v3'
SEED={"entries":{
 "2026-12-15":{"date":"2026-12-15","title":"눈이 온 날","mood":"joy","paper":"sage-ruled","font":"kyobo","size":18,
  "text":"아침에 일어났더니 창밖이 온통 하얬다.\n학교 가는 길에 봄이랑 눈싸움을 했다.\n내가 더 많이 맞았지만 하나도 안 추웠다.\n오늘은 일기 쓰는 기분이 좋다.",
  "items":[{"id":"s1","type":"sticker","kind":"emoji","emoji":"❄️","w":46,"h":46,"x":268,"y":96,"rot":-8}],"pw":390,"ph":700,"createdAt":1,"updatedAt":1},
 "2026-12-14":{"date":"2026-12-14","title":"그냥 그런 날","mood":"tired","paper":"clover-dot","font":"kyobo","size":18,
  "text":"학원 세 개를 연달아 갔다.\n집에 오니까 벌써 열 시였다.\n오늘은 아무 생각도 하기 싫어서 그냥 누워 있었다.","items":[],"pw":390,"ph":700,"createdAt":1,"updatedAt":1}},
 "settings":{"pin":None,"lock":False,"font":"kyobo","paper":"sage-ruled","size":18},"ideas":[]}

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='ko-KR')
        await ctx.add_init_script("try{localStorage.setItem('hayoon_diary_v1', %s)}catch(e){}" % json.dumps(json.dumps(SEED, ensure_ascii=False)))
        pg=await ctx.new_page()
        errs=[]
        pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' else None)
        await pg.goto(URL, wait_until='load'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT+'/live-lock.png')
        print('lock shown:', await pg.evaluate("!document.getElementById('lock').hidden"))
        for _ in range(2):
            for d in ['1','1','2','2']:
                await pg.click('#keypad [data-k="%s"]'%d); await pg.wait_for_timeout(60)
            await pg.wait_for_timeout(700)
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT+'/live-home.png')
        print('room stage:', await pg.evaluate("!!document.querySelector('.room-stage img.room-photo')"),
              '| photo ok:', await pg.evaluate("(function(){var i=document.querySelector('.room-photo');return i&&i.complete&&i.naturalWidth>0})()"))
        await pg.click('.home-tabs .tab[data-tab="notes"]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT+'/live-book.png')
        print('book pages:', await pg.evaluate("document.querySelectorAll('#bookView .bk-sheet').length"))
        await pg.wait_for_timeout(1200)
        print('caches:', await pg.evaluate("caches.keys()"))
        print('sw:', await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>({scope:r&&r.scope,active:r&&r.active&&r.active.state,waiting:!!(r&&r.waiting)}))"))
        print('errors:', errs or 'none')
        await b.close()
asyncio.run(main())
