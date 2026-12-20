#!/usr/bin/env python3
"""Compare exact local terrain assets before activating the transport."""
import argparse, asyncio, json, os, base64, mimetypes, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from urllib.parse import urlsplit
spec=spec_from_file_location("opening_profiler",Path(__file__).with_name("profile-territory-opening.py"))
fixture=module_from_spec(spec)
spec.loader.exec_module(fixture)
from playwright.async_api import async_playwright

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("dist",type=Path,help="Frozen baseline dist used for all shared assets")
parser.add_argument("overlay",type=Path,help="Candidate dist or an overlay of new files")
parser.add_argument("out",type=Path,help="Evidence output directory")
parser.add_argument("--mode",choices=("base","candidate","fallback"),action="append")
args=parser.parse_args()
base,overlay,work=(p.resolve() for p in (args.dist,args.overlay,args.out))
work.mkdir(parents=True,exist_ok=True)

class FailClosed(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            self.send_error(404)
        except (BrokenPipeError,ConnectionResetError):
            pass
    def log_message(self,*_):
        pass
server=ThreadingHTTPServer(("127.0.0.1",0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
fixture.ORIGIN=f"http://127.0.0.1:{server.server_port}"

packed_names={'heights-row-delta-8171ac8eb67a0478.gz','heights-core-row-delta-89262405a8035eff.gz'}
storage={'heights.bin','heights-core.bin'}|packed_names
async def run(browser,frontend,mode):
    ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
    await ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
    page=await ctx.new_page()
    received=[]; faults=[]; missing=[]; errors=[]; visits=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('crash',lambda _: errors.append('page crashed'))
    async def serve(route):
        if urlsplit(route.request.url).netloc!=urlsplit(fixture.ORIGIN).netloc:
            return await route.abort()
        rel=fixture.path_of(route.request.url)
        c=(overlay/rel).resolve()
        p=c if mode!='base' and c.is_relative_to(overlay) and c.is_file() else (base/rel).resolve()
        if not p.is_relative_to(base) and not p.is_relative_to(overlay):return await route.abort()
        if not p.is_file():missing.append(rel);return await route.fulfill(status=404,body='')
        if p.name in storage:
            received.append([p.name,p.stat().st_size])
            if mode=='fallback' and p.name in packed_names:
                if p.name.startswith('heights-core'):
                    faults.append('HTTP 503 core')
                    return await route.fulfill(status=503,body='fixture')
                faults.append('bad gzip base')
                return await route.fulfill(body=bytes([0x1f,0x8b,0,0,0,0]))
        mime='application/gzip' if rel.endswith('.gz') else mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        if rel=='js/territory.js':
            code=fixture.instrument(p.read_text())
            mark='performance.mark("sg:first-3d-render-return");'
            assert code.count(mark)==1
            code=code.replace(mark,mark+'window.__gridBoot=renderer.domElement.toDataURL();')
            return await route.fulfill(body=code,content_type=mime)
        await route.fulfill(path=p,content_type=mime)
    await ctx.route('**/*',serve)
    qs='?atlas3d=progresivo' if frontend=='atlas' else ''
    home='#atlas' if frontend=='atlas' else '#simulador'
    prefix='#' if frontend=='atlas' else '#simulador/'
    async def until(expr):
        await page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expr+');}',timeout=50000)
    label=f'{frontend}-{mode}'
    row={'ok':False,'frontend':frontend,'mode':mode}
    try:
        await page.goto(fixture.ORIGIN+'/'+qs+home,wait_until='domcontentloaded',timeout=30000)
        await until("t.ready&&t.graphics.active==='webgl2'&&typeof window.__gridBoot==='string'")
        data=await page.evaluate('()=>window.__gridBoot')
        (work/(label+'.png')).write_bytes(base64.b64decode(data.split(',',1)[1]))
        start=await page.evaluate("()=>({heightAGL:territoryStatus.heightAGL, mode:territoryStatus.graphics.active, range:territoryStatus.range})")
        for place,stop in (('santa-maria','santa-maria-campanario'),('castle','ciudadela')):
            await page.evaluate('h=>location.hash=h',prefix+place+'/'+stop)
            await until(f"t.selected==='{place}'&&t.heritage?.visit?.stop==='{stop}'&&t.aerial?.settled&&t.graphics.active==='webgl2'")
            visits.append(await page.evaluate("()=>({place:territoryStatus.selected,stop:territoryStatus.stop,camera:territoryStatus.camera,range:territoryStatus.range,heightAGL:territoryStatus.heightAGL})"))
        if mode=='candidate':assert {n for n,_ in received}==packed_names and len(received)==2,received
        if mode=='base':assert {n for n,_ in received}=={'heights.bin','heights-core.bin'} and len(received)==2,received
        if mode=='fallback':assert {n for n,_ in received}==storage and len(received)==4 and len(faults)==2,(received,faults)
        assert not errors and not missing,(errors,missing)
        row.update(ok=True,opening=start)
    except Exception as e:
        row['error']=repr(e)
    finally:
        row.update(errors=errors,missing=missing,received=received,faults=faults,visits=visits)
        (work/(label+'.json')).write_text(json.dumps(row,indent=2))
        print(label,row['ok'],received,row.get('error','')[:300],flush=True);await ctx.close()
async def main():
    async with async_playwright() as pw:
        browser=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
        for mode in (args.mode or ('base','candidate','fallback')):
            for front in (['atlas','sim'] if mode!='fallback' else ['atlas']):
                await run(browser,front,mode)
        await browser.close()
try:asyncio.run(main())
finally:server.shutdown();server.server_close()
records=[json.loads((work/f'{front}-{mode}.json').read_text())
         for mode in (args.mode or ('base','candidate','fallback'))
         for front in (['atlas','sim'] if mode!='fallback' else ['atlas'])]
if not all(row['ok'] for row in records):
    raise SystemExit(1)
