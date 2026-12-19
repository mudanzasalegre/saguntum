#!/usr/bin/env python3
"""WebKit fixture: optional guides can't prevent navigating in either viewer."""
import asyncio, json, mimetypes, os, sys, io
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image,ImageStat
from playwright.async_api import async_playwright
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:])
output.mkdir(parents=True,exist_ok=True)
origin='https://saguntum-deferred-related-fixture.invalid/'
idx='assets/territory/visit-related-v1.json'
keys=('juderia','berenguer','sangre','salvador','museo','portic','domus','circo','forum-plaza','necropolis','calvario')
guides={f'assets/data/{p}-visit.json' for p in keys}
async def run(browser,frontend,case,mode):
    candidate=case!='baseline'
    context=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
    await context.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
    page=await context.new_page();release=asyncio.Event();releaseGuides=asyncio.Event();indexStart=asyncio.Event()
    started=[];pendingGuide=set();errors=[];missing=[]
    counts={'indexCompleted':False}
    async def serve(route):
        if not route.request.url.startswith(origin):return await route.abort()
        rel=urlparse(route.request.url).path.lstrip('/') or 'index.html'
        p=overlay/rel if candidate and (overlay/rel).is_file() else base/rel
        if not p.is_file():missing.append(rel);return await route.fulfill(status=404,body='')
        if rel==idx:
            started.append(rel);indexStart.set();await release.wait()
            counts['indexCompleted']=True
            if case=='fallback':return await route.fulfill(status=503,content_type='text/plain',body='Fixture')
        if rel in guides and case=='fallback':
            pendingGuide.add(rel)
            await releaseGuides.wait()
        return await route.fulfill(path=p,content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
    await context.route('**/*',serve)
    page.on('pageerror',lambda e: errors.append(str(e)))
    modeName='2d' if mode=='plan' else 'webgl2'
    front='#' if frontend=='atlas' else '#simulador/'
    args=['atlas3d=progresivo'] if frontend=='atlas' else []
    if mode=='plan':args+=['vista=plano']
    url=origin+('?'+'&'.join(args) if args else '')+front+'diana/diana-conjunto'
    until=lambda expression:page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expression+');}',timeout=50000)
    row={'front':frontend,'case':case,'mode':modeName}
    try:
        await page.goto(url,wait_until='domcontentloaded',timeout=25000)
        await asyncio.wait_for(indexStart.wait(),15)
        assert not counts['indexCompleted']
        if not candidate:
            # Release only after observing that the loaded catalogue/guide does not exist yet
            # while the request is held. This is a dependency check, not a speed measurement.
            await page.wait_for_function("()=>!!document.getElementById('sim-world')")
            assert not await page.evaluate("()=>!!window.territoryStatus?.ready")
            release.set()
        await until(f"t.ready&&t.graphics.active==='{modeName}'&&t.selected==='diana'&&t.stop==='diana-conjunto'")
        if candidate:
            assert not counts['indexCompleted'],'the guide responded before the dependent UI was checked'
            if mode!='plan':
                p=await page.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=12000)
                im=Image.open(io.BytesIO(p)).convert('RGB');w,h=im.size
                crop=im.crop((int(w*.12),int(h*.38),int(w*.88),int(h*.82))).resize((160,120))
                colors=len(crop.getcolors(160*120))
                assert max(ImageStat.Stat(crop).stddev)>9 and colors>225
                row['paintedColors']=colors
                (output/f'{frontend}-{case}-3d-paused-index.png').write_bytes(p)
            # Change stop and back/forward while the initial stop's index is withheld.
            await page.evaluate('h=>location.hash=h',front+'diana/diana-interpretaciones')
            await until("t.stop==='diana-interpretaciones'")
            await page.go_back();await until("t.stop==='diana-conjunto'")
            await page.go_forward();await until("t.stop==='diana-interpretaciones'")
            assert await page.locator('#sim-stop-related:not([hidden]) a').count()==0
            release.set()
            if case=='fallback':
                required={'assets/data/berenguer-visit.json','assets/data/juderia-visit.json'}
                async def waitForFallback():
                    while not required.issubset(pendingGuide):await asyncio.sleep(.05)
                await asyncio.wait_for(waitForFallback(),15)
                assert await page.evaluate("()=>territoryStatus.ready")
                # Navigate to another monument while all companion reads are pending.
                await page.evaluate('h=>location.hash=h',front+'juderia/juderia-berenguer')
                await until("t.stop==='juderia-berenguer'")
                releaseGuides.set()
        expect=(front+'berenguer/berenguer-patio-arcos' if case=='fallback' else front+'necropolis/necro-conjunto' if candidate else front+'forum-plaza/forum-plaza-ciudad-baja')
        await page.wait_for_function("path=>document.querySelector('#sim-stop-related:not([hidden]) a')?.hash===path",arg=expect)
        assert (await page.locator('#sim-stop-related:not([hidden]) a').count())==1
        await page.locator('#sim-stop-related a').evaluate('a=>a.click()')
        place=expect[len(front):].split('/')[0]
        await until(f"t.selected==='{place}'")
        await page.go_back()
        await page.wait_for_function("path=>document.querySelector('#sim-stop-related:not([hidden]) a')?.hash===path",arg=expect)
        assert not errors and not missing and len(started)==1,(errors,missing,started)
        row.update(link=expect,fallbackGuides=len(pendingGuide),ok=True)
    finally:
        release.set();releaseGuides.set();await context.close()
    print(row,flush=True)
    return row
async def main():
    async with async_playwright() as pw:
        browser=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
        out=[]
        for front in ['atlas','sim']:
            for case in ['baseline','direct','fallback']:
                out.append(await run(browser,front,case,'plan'))
        (output/'plan.json').write_text(json.dumps(out,indent=2))
        for front in ['atlas','sim']:
            for case in ['direct','fallback']:
                out.append(await run(browser,front,case,'3d'))
        (output/'result.json').write_text(json.dumps(out,indent=2))
        await browser.close()
asyncio.run(main())
