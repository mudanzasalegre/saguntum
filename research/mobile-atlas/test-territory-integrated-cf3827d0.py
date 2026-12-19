#!/usr/bin/env python3
"""Same-SHA smoke for recent model/loader changes in territorial mobile WebKit."""
import asyncio, json, mimetypes, os, sys, threading
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright
base,out=map(lambda x:Path(x).resolve(),sys.argv[1:])
out.mkdir(parents=True,exist_ok=True)
class FailClosed(BaseHTTPRequestHandler):
    def do_GET(self):self.send_error(404)
    def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
targets=[
    ('santa-maria','santa-maria-campanario'), ('santa-maria','santa-maria-capillas'), ('diana','diana-conjunto'),
    ('castle','basilica'), ('castle','ciudadela'), ('theatre','teatro-conjunto'),
    ('horno','horno-entorno'), ('pantalan-paseo','pantalan-paseo-juegos'),
    ('marjal-moros','fotges'), ('santa-maria','santa-maria-campanario')
]
async def run(browser,frontend,plan):
    ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
    await ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
    page=await ctx.new_page();errors=[];missing=[];shots=[];rows=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('crash',lambda _: errors.append('page crashed'))
    async def serve(route):
        if not route.request.url.startswith(origin):return await route.abort()
        rel=urlparse(route.request.url).path.lstrip('/') or 'index.html'
        p=(base/rel).resolve()
        if not p.is_relative_to(base) or not p.is_file():missing.append(rel);return await route.fulfill(status=404,body='')
        mime='application/gzip' if rel.endswith('.gz') else mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        return await route.fulfill(path=p,content_type=mime)
    await ctx.route('**/*',serve)
    qs=['atlas3d=progresivo'] if frontend=='atlas' else []
    if plan:qs+=['vista=plano']
    prefix='#' if frontend=='atlas' else '#simulador/'
    home='#atlas' if frontend=='atlas' else '#simulador'
    backend='2d' if plan else 'webgl2'
    async def until(expr):
        await page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expr+');}',timeout=55000)
    async def goto(place,stop):
        await page.evaluate('h=>location.hash=h',prefix+place+'/'+stop)
        await until(f"t.selected==='{place}'&&t.stop==='{stop}'")
        if not plan:
            await until(f"t.graphics.active==='webgl2'&&t.heritage?.visit?.stop==='{stop}'&&t.triangles>10000")
        a=await page.evaluate("()=>({place:territoryStatus.selected,stop:territoryStatus.stop,triangles:territoryStatus.triangles,loaded:territoryStatus.heritage?.loaded,mode:territoryStatus.graphics.active})")
        if not plan:assert len(a['loaded'] or [])<=1,a
        rows.append(a);print(frontend,backend,place,stop,flush=True)
    label=frontend+'-'+backend
    try:
        await page.goto(origin+('?'+'&'.join(qs) if qs else '')+home,wait_until='domcontentloaded',timeout=30000)
        await until(f"t.ready&&t.graphics.active==='{backend}'")
        for place,stop in targets:
            await goto(place,stop)
            if stop=='santa-maria-capillas':
                await page.wait_for_function("()=>[...document.querySelectorAll('#sim-theatre-photos a')].some(a=>a.textContent.includes('Ver las capillas del Evangelio y de la Epístola'))",timeout=35000)
                rows[-1]['santaGallery']=True
            if stop=='ciudadela':
                await page.wait_for_function("""()=>!!document.querySelector('#sim-theatre-photos a[href$="modelos/tres-pouets.html"]')""",timeout=35000)
                rows[-1]['tresPouets']=True
            if place=='diana':
                await page.wait_for_function("()=>document.querySelector('#sim-stop-related:not([hidden]) a')?.hash?.endsWith('forum-plaza/forum-plaza-ciudad-baja')")
                if plan:
                    await page.locator('#sim-stop-related a').evaluate('e=>e.click()')
                    await until("t.selected==='forum-plaza'")
                    await page.go_back()
                    await until("t.stop==='diana-conjunto'")
            if place=='theatre' and not plan:
                await page.locator('#sim-theatre-earlier').evaluate('e=>e.click()')
                await until("t.heritage?.theatreEra==='historical'")
                await page.locator('#sim-theatre-current').evaluate('e=>e.click()')
                await until("t.heritage?.theatreEra==='current'&&t.heritage?.visit?.place==='theatre'")
                rows[-1]['otherEraRestored']=True
        assert not errors and not missing,(errors,missing)
        status={'ok':True}
    except Exception as e:
        status={'error':repr(e),'errors':errors,'missing':missing}
        try:status['observed']=await page.evaluate("()=>window.territoryStatus")
        except Exception:pass
    finally:
        await ctx.close()
        (out/(label+'.json')).write_text(json.dumps(dict(status,rows=rows),indent=2,ensure_ascii=False))
        print(label,status.get('ok',False),str(status.get('error',''))[:220],flush=True)

async def main():
    async with async_playwright() as pw:
        browser=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
        for plan in [True,False]:
            for frontend in ['atlas','sim']:
                await run(browser,frontend,plan)
        await browser.close()
try:asyncio.run(main())
finally:server.shutdown();server.server_close()
