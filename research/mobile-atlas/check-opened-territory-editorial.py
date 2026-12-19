#!/usr/bin/env python3
"""CPU-only WebKit smoke for a local dist plus an experimental lazy-opening overlay."""
import argparse
import asyncio
import json
import mimetypes
import os
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.async_api import async_playwright

origin = "https://saguntum-opening-ui-fixture.invalid"
castle = "assets/data/castle-visit.json"
theatre = "assets/data/theatre-visit.json"
plan = "assets/data/theatre-plan.json"
lazy_index = "assets/territory/visit-opening-v1.json"

async def exercise(browser, args, frontend, scenario):
    context=await browser.new_context(viewport={"width":375,"height":664},is_mobile=True,has_touch=True,
      device_scale_factor=3,reduced_motion="reduce",service_workers="block")
    page=await context.new_page()
    seen=Counter()
    errors=[]
    missing=[]
    delay=asyncio.Event()
    await context.add_init_script("""(() => {
      const get=HTMLCanvasElement.prototype.getContext;
      window.__askedForGraphics=[];
      HTMLCanvasElement.prototype.getContext=function(type,...args) {
        if(/^(webgl|experimental-webgl|webgpu)/.test(type)){
          window.__askedForGraphics.push(type);return null;
        }
        return get.call(this,type,...args);
      };
    })()""")
    async def serve(route):
        u=urlsplit(route.request.url)
        if u.netloc!=urlsplit(origin).netloc:
            return await route.abort()
        rel=unquote(u.path or "/").lstrip("/") or "index.html"
        seen[rel]+=1
        if scenario=="race" and rel==theatre:
            await asyncio.wait_for(delay.wait(),8)
        if scenario=="retry" and rel==theatre and seen[rel]==1:
            return await route.fulfill(status=503,body="")
        if scenario=="legacy" and rel==lazy_index:
            return await route.fulfill(status=404,body="")
        root=args.overlay if (args.overlay/rel).is_file() else args.dist
        file=(root/rel).resolve()
        if not file.is_relative_to(root) or not file.is_file():
            missing.append(rel)
            return await route.fulfill(status=404,body="")
        return await route.fulfill(path=file,content_type=mimetypes.guess_type(file.name)[0] or "application/octet-stream")
    await context.route("**/*",serve)
    page.on("pageerror",lambda e: errors.append(str(e)))
    prefix="#simulador/" if frontend=="sim" else "#"
    q="?vista=plano" + ("" if frontend=="sim" else "&atlas3d=progresivo")
    def url(ref=""):
        return origin+"/"+q+(prefix+ref if ref or frontend=="sim" else "")
    async def wait_place(ref):
        return await page.wait_for_function(
            """ref=>{const [p,s]=ref.split('/'),t=window.territoryStatus;
            return t?.ready&&t.graphics?.active==='2d'&&(t.selected||'')===p&&(t.stop||'')===s;}""",
            arg=ref,timeout=10000)
    async def goto(ref):
        await page.goto(url(ref),wait_until="domcontentloaded")
        await wait_place(ref if ref else "/")
    async def change(ref):
        await page.evaluate("hash=>location.hash=hash",prefix+ref)
        await wait_place(ref)
    def photo():
        return page.locator("#sim-theatre-photos:not([hidden]) details.visit-photo-collection")
    try:
        if scenario=="navigation":
            await goto("theatre/teatro-conjunto")
            await photo().first.wait_for()
            next_btn=page.get_by_role("button",name="Parada siguiente")
            await next_btn.focus()
            await next_btn.press("Enter")
            await wait_place("theatre/teatro-aditus-oriental")
            assert (await page.evaluate("document.activeElement.id"))=="sim-next"
            await page.go_back()
            await wait_place("theatre/teatro-conjunto")
            await page.go_forward()
            await wait_place("theatre/teatro-aditus-oriental")
            old=page.get_by_role("button",name="Antes de la reforma",exact=True)
            await old.focus()
            await old.press("Enter")
            archive=page.locator("[data-theatre-archive-select]")
            await archive.wait_for()
            assert await archive.input_value()=="teatro-aditus-oriental"
            await page.get_by_text("Fuentes del Teatro anterior",exact=True).wait_for()
            await page.get_by_role("button",name="Actual",exact=True).press("Enter")
            await wait_place("theatre/teatro-aditus-oriental")
            await change("castle/conjunto")
            await page.get_by_text("Vistas y grabados del Castillo",exact=True).wait_for()
            assert seen[theatre]==1 and seen[castle]==1 and not seen[plan],seen
        elif scenario=="race":
            await goto("theatre/teatro-conjunto")
            status=page.locator('#sim-theatre-photos [role=status]')
            await status.wait_for()
            await change("castle/conjunto")
            await page.get_by_text("Vistas y grabados del Castillo",exact=True).wait_for()
            delay.set()
            await page.wait_for_function(
                "()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/theatre-visit.json')&&e.responseEnd>0)",
                timeout=5000)
            await page.wait_for_timeout(150)
            assert await photo().first.inner_text() is not None
            assert await page.get_by_text("Vistas y grabados del Castillo",exact=True).is_visible()
            assert not await page.locator("[data-theatre-archive-select]").count()
        elif scenario=="retry":
            await goto("theatre/teatro-conjunto")
            retry=page.get_by_role("button",name="Reintentar fotos y fuentes",exact=True)
            await retry.wait_for()
            await retry.focus()
            await retry.press("Enter")
            await photo().first.wait_for()
            assert await page.evaluate("document.activeElement.id")=="sim-stop"
            assert seen[theatre]==2,seen
        elif scenario=="legacy":
            await goto("")
            assert seen[castle]==1 and seen[plan]==1 and not seen[theatre],seen
            await change("castle/foro")
            assert await page.locator('#sim-stop').input_value()=="foro"
        assert not errors and not missing and (await page.evaluate("window.__askedForGraphics"))==[],(errors,missing)
        return dict(frontend=frontend,scenario=scenario,result="pass",resourceCounts={p:seen[p] for p in (castle,theatre,plan,lazy_index)})
    finally:
        delay.set()
        await context.close()

async def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist",type=Path,required=True)
    parser.add_argument("--overlay",type=Path,required=True)
    args=parser.parse_args()
    args.dist=args.dist.resolve();args.overlay=args.overlay.resolve()
    rows=[]
    async with async_playwright() as p:
        browser=await p.webkit.launch(executable_path=os.environ.get("SAGUNTUM_WEBKIT_EXECUTABLE"))
        try:
            for front in ("atlas","sim"):
                for case in ("navigation","race","retry","legacy"):
                    try: row=await exercise(browser,args,front,case)
                    except Exception as error: row=dict(frontend=front,scenario=case,result="fail",error=str(error))
                    rows.append(row)
                    print(json.dumps(row,ensure_ascii=False),flush=True)
        finally:
            await browser.close()
    if any(row["result"]!="pass" for row in rows):raise SystemExit(1)

if __name__=="__main__":
    asyncio.run(main())
