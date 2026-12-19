#!/usr/bin/env python3
"""Verify the four format-only alternatives in both actual plan viewers."""
import asyncio,json,mimetypes,os,sys,threading,hashlib
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.async_api import async_playwright
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:4])
output.mkdir(parents=True,exist_ok=True)
class FailClosed(BaseHTTPRequestHandler):
    def do_GET(self):
        try:self.send_error(404)
        except (BrokenPipeError,ConnectionResetError):pass
    def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
probe=r"""async () => {
    const families=['400 25px Manrope','700 25px Manrope','400 38px Cormorant','italic 400 38px Cormorant'];
    const examples='SAGVNTVM · Plaça d’Armes · Àgora · Alqueria dels Frares · 14,8 m · 9 de desembre';
    const fonts=await Promise.all(families.map(x=>document.fonts.load(x,examples)));
    const canvas=document.createElement('canvas');canvas.width=1750;canvas.height=240;
    const c=canvas.getContext('2d');c.fillStyle='#252522';
    const rows=families.map((x,i)=>{c.font=x;c.fillText(examples,10,49+i*55);const m=c.measureText(examples);
        return {font:x,width:m.width,actualLeft:m.actualBoundingBoxLeft,actualRight:m.actualBoundingBoxRight,
                ascent:m.actualBoundingBoxAscent,descent:m.actualBoundingBoxDescent,count:fonts[i].length};});
    return {rows,raster:canvas.toDataURL()};
}"""
async def run(browser,frontend,variant):
    ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,
                                  service_workers='block',reduced_motion='reduce')
    page=await ctx.new_page();errors=[];missing=[];requests=[];blocked=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    async def serve(route):
        if not route.request.url.startswith(origin):return await route.abort()
        rel=urlparse(route.request.url).path.lstrip('/') or 'index.html'
        p=(overlay/rel).resolve() if variant!='base' and (overlay/rel).is_file() else (base/rel).resolve()
        if not p.is_relative_to(base) and not p.is_relative_to(overlay):return await route.abort()
        if not p.is_file():missing.append(rel);return await route.fulfill(status=404,body='')
        if p.suffix in ('.woff2','.ttf'):
            requests.append([p.name,p.stat().st_size])
            if variant=='fallback' and p.suffix=='.woff2':
                blocked.append(p.name);return await route.fulfill(status=404,body='')
        await route.fulfill(path=p,content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
    await ctx.route('**/*',serve)
    qs='?atlas3d=progresivo&vista=plano' if frontend=='atlas' else '?vista=plano'
    uri=qs+('#santa-maria/santa-maria-campanario' if frontend=='atlas' else '#simulador/santa-maria/santa-maria-campanario')
    label=f'{frontend}-{variant}'
    proof={'frontend':frontend,'variant':variant,'ok':False}
    try:
        await page.goto(origin+uri,wait_until='domcontentloaded',timeout=20000)
        await page.wait_for_function("()=>window.territoryStatus?.ready&&window.territoryStatus?.graphics?.active==='2d'&&window.territoryStatus?.stop==='santa-maria-campanario'",timeout=22000)
        data=await page.evaluate(probe)
        assert all(x['count']==1 and x['width']>0 for x in data['rows']),data['rows']
        seen=[name.rsplit('.',1)[1] for name,_ in requests]
        assert seen.count('ttf')==(0 if variant=='candidate' else 4),requests
        assert seen.count('woff2')==(0 if variant=='base' else 4),requests
        assert not errors and not missing,(errors,missing)
        proof.update(rows=data['rows'],fontRasterSha=hashlib.sha256(data['raster'].encode()).hexdigest(),ok=True)
    except Exception as e:
        proof['error']=repr(e)
    finally:
        proof.update(requests=requests,blocked=blocked,errors=errors,missing=missing)
        (output/(label+'.json')).write_text(json.dumps(proof,indent=2,ensure_ascii=False)+'\n')
        print(label,proof['ok'],proof.get('error',''),flush=True)
        await ctx.close()
async def main():
    async with async_playwright() as pw:
        browser=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
        for f in ('atlas','sim'):
            for v in ('base','candidate','fallback'):
                await run(browser,f,v)
        await browser.close()
    allrows=[json.loads(p.read_text()) for p in sorted(output.glob('*.json'))]
    for f in ('atlas','sim'):
        rows=[x for x in allrows if x['frontend']==f]
        assert len(rows)==3 and all(a['ok'] for a in rows),rows
        assert all(a['rows']==rows[0]['rows'] and a['fontRasterSha']==rows[0]['fontRasterSha'] for a in rows),rows
try:asyncio.run(main())
finally:server.shutdown();server.server_close()
