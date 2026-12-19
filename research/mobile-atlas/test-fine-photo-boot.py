#!/usr/bin/env python3
"""Exercise the territorial view while close-photo metadata is unavailable."""
import asyncio, json, mimetypes, os, sys, io, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image,ImageStat
from playwright.async_api import async_playwright
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:])
output.mkdir(parents=True,exist_ok=True)
class FailClosed(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_error(404)
    def log_message(self, *_):
        pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
idx='assets/territory/surface-photo/index.json'
fineRoot='assets/territory/surface-photo/'
async def run(browser,frontend,case):
    candidate=case!='baseline'
    context=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
    await context.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
    page=await context.new_page();release=asyncio.Event();indexStart=asyncio.Event()
    started=[];errors=[];missing=[];indexCompleted=False
    async def serve(route):
        nonlocal indexCompleted
        if not route.request.url.startswith(origin):return await route.abort()
        rel=urlparse(route.request.url).path.lstrip('/') or 'index.html'
        p=overlay/rel if candidate and (overlay/rel).is_file() else base/rel
        if not p.is_file():missing.append(rel);return await route.fulfill(status=404,body='')
        started.append(rel)
        if rel==idx:
            indexStart.set();await release.wait()
            indexCompleted=True
            if case=='fallback':return await route.fulfill(status=503,content_type='text/plain',body='Fixture')
        return await route.fulfill(path=p,content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
    await context.route('**/*',serve)
    page.on('pageerror',lambda e: errors.append(str(e)))
    pre='#' if frontend=='atlas' else '#simulador/'
    home='#atlas' if frontend=='atlas' else '#simulador'
    args=['atlas3d=progresivo'] if frontend=='atlas' else []
    if case=='plan':args+=['vista=plano']
    dest=pre+'dunas-almarda/quartell' if case=='fallback' else pre+'santa-maria/santa-maria-contrafuertes' if case=='plan' else home
    url=origin+('?'+'&'.join(args) if args else '')+dest
    until=lambda expression:page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expression+');}',timeout=55000)
    async def paint(tag):
        png=await page.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=12000)
        im=Image.open(io.BytesIO(png)).convert('RGB');w,h=im.size
        crop=im.crop((int(w*.12),int(h*.38),int(w*.88),int(h*.82))).resize((160,120))
        colors=len(crop.getcolors(160*120))
        assert colors>225 and max(ImageStat.Stat(crop).stddev)>9
        (output/f'{frontend}-{case}-{tag}.png').write_bytes(png)
        return colors
    row={'front':frontend,'case':case}
    try:
        await page.goto(url,wait_until='domcontentloaded',timeout=25000)
        if case=='plan':
            await until("t.ready&&t.graphics.active==='2d'&&t.selected==='santa-maria'&&t.stop==='santa-maria-contrafuertes'")
            assert idx not in started
        else:
            await asyncio.wait_for(indexStart.wait(),25)
            assert not indexCompleted
            if not candidate:
                assert not await page.evaluate("()=>!!window.territoryStatus?.ready")
                release.set()
            await until("t.ready&&t.graphics.active==='webgl2'")
            if candidate:
                assert not indexCompleted
                row['coarsePaintColors']=await paint('pending')
                assert not indexCompleted
            if case=='fallback':
                await until("t.selected==='dunas-almarda'&&t.stop==='quartell'&&t.detailRange<1100")
                before=set(p for p in started if 'atlas-almarda' in p)
                release.set()
                async def waitForFallback():
                    while not len(set(p for p in started if 'atlas-almarda' in p)-before):await asyncio.sleep(.075)
                await asyncio.wait_for(waitForFallback(),22)
                row['fallbackAssets']=sorted(set(p for p in started if 'atlas-almarda' in p)-before)
                row['fallbackPaintColors']=await paint('fallback')
            else:
                if candidate:
                    await page.evaluate('h=>location.hash=h',pre+'santa-maria/santa-maria-contrafuertes')
                    await until("t.selected==='santa-maria'&&t.stop==='santa-maria-contrafuertes'")
                await page.evaluate('h=>location.hash=h',pre+'marjal-moros/estany')
                await until("t.selected==='marjal-moros'&&t.stop==='estany'&&t.detailRange<110")
                if candidate:
                    assert not indexCompleted and not any(p.startswith(fineRoot) and p!=idx for p in started)
                    release.set()
                await until("t.photo?.photographedCoverage>.95&&t.photo?.sheetCount>=1")
                row['settled']=await page.evaluate("()=>({photo:territoryStatus.photo,camera:territoryStatus.camera,stop:territoryStatus.stop})")
                row['finalPaintColors']=await paint('ready')
                row['fineAssets']=sorted(set(p for p in started if p.startswith(fineRoot) and p.endswith('.webp')))
                row['grainAssets']=sorted(set(p for p in started if p.startswith(fineRoot) and p.endswith('.png')))
                assert any('10_11' in p for p in row['fineAssets']),row
                if candidate:
                    assert all('10_11' in p for p in row['fineAssets']),row
            assert started.count(idx)==1
        assert not errors and not missing,(errors,missing)
        row['ok']=True
    except Exception as e:
        row['error']=repr(e)
        row['errors']=errors;row['missing']=missing;row['started']=started
        try:row['observed']=await page.evaluate("()=>window.territoryStatus")
        except Exception:pass
    finally:
        release.set();await context.close()
    (output/f'{frontend}-{case}.json').write_text(json.dumps(row,indent=2))
    print(frontend,case,row.get('ok',False),str(row.get('error',''))[:230],flush=True)
async def main():
    async with async_playwright() as pw:
        browser=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
        for front in ['atlas','sim']:
            for case in os.environ.get('SAGUNTUM_CASES','plan,baseline,direct,fallback').split(','):
                await run(browser,front,case)
        await browser.close()
try:
    asyncio.run(main())
finally:
    server.shutdown()
    server.server_close()
