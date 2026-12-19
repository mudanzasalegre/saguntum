#!/usr/bin/env python3
"""Compare the two pavement texture requests around the first real WebGL2 frame."""
import argparse, os, asyncio, json, mimetypes, base64, threading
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
parser.add_argument("overlay",type=Path,help="Candidate dist, or just its js/territory{,-network}.js")
parser.add_argument("out",type=Path,help="Evidence output directory")
parser.add_argument("--mode",choices=("overview","deep","plan"),action="append")
args=parser.parse_args()
root,overlay,work=(p.resolve() for p in (args.dist,args.overlay,args.out))
work.mkdir(parents=True,exist_ok=True)

class FailClosed(BaseHTTPRequestHandler):
  def do_GET(self):
    self.send_error(404)
  def log_message(self,*_):
    pass
server=ThreadingHTTPServer(("127.0.0.1",0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
fixture.ORIGIN=f"http://127.0.0.1:{server.server_port}"

async def run(browser, side, front, mode):
  context=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block')
  await context.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');performance.setResourceTimingBufferSize(4000)")
  page=await context.new_page()
  errors=[]; visits=[]; missing=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('crash',lambda _: errors.append('crash'))
  async def serve(r):
    if urlsplit(r.request.url).netloc!=urlsplit(fixture.ORIGIN).netloc:return await r.abort()
    path=fixture.path_of(r.request.url)
    visits.append(path)
    obj=overlay/path
    f=(obj if side=='candidate' and obj.is_file() else root/path).resolve()
    if not f.is_relative_to(root) and not f.is_relative_to(overlay):return await r.abort()
    if not f.is_file():missing.append(path);return await r.fulfill(status=404,body='')
    ctype='application/gzip' if path.endswith('.gz') else mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
    if path=='js/territory.js':
      code=fixture.instrument(f.read_text())
      if mode=='overview':
        mark='performance.mark("sg:first-3d-render-return");'
        code=code.replace(mark,mark+'window.__pavingFirstFrame=renderer.domElement.toDataURL();')
      return await r.fulfill(body=code,content_type=ctype)
    return await r.fulfill(path=f,content_type=ctype)
  await context.route('**/*',serve)
  prefix='#' if front=='atlas' else '#simulador/'
  home='#atlas' if front=='atlas' else '#simulador'
  detail=prefix+'santa-maria/santa-maria-campanario'
  label=f'{side}-{front}-{mode}'
  row={'side':side,'front':front,'mode':mode,'ok':False}
  async def wait(js):await page.wait_for_function(js,timeout=42000)
  try:
    opts=('?'+'&'.join(filter(None,['atlas3d=progresivo' if front=='atlas' else '', 'vista=plano' if mode=='plan' else '']))) if front=='atlas' or mode=='plan' else ''
    await page.goto(fixture.ORIGIN+'/'+opts+(detail if mode in ('deep','plan') else home),wait_until='domcontentloaded',timeout=25000)
    if mode=='plan':
      await wait("()=>window.territoryStatus?.ready&&window.territoryStatus?.stop==='santa-maria-campanario'&&window.territoryStatus?.graphics?.active==='2d'")
      assert not any('/pavements' in x for x in visits)
    else:
      await wait(r"()=>window.territoryStatus?.ready&&window.territoryStatus?.graphics?.active==='webgl2'&&performance.getEntriesByName('sg:first-3d-render-return').length&&performance.getEntriesByType('resource').filter(x=>/\/pavements(?:-detail)?\.webp$/.test(x.name)).length===2")
      row.update(await page.evaluate(r"""()=>{const marker=performance.getEntriesByName('sg:first-3d-render-return')[0].startTime;
        const resources=performance.getEntriesByType('resource').map(e=>[new URL(e.name).pathname.slice(1),e.startTime,e.responseEnd]);
        return {marker,resources,paving:resources.filter(e=>/\/pavements(?:-detail)?\.webp$/.test(e[0]))};}"""))
      if mode=='overview':
        data=await page.evaluate('()=>window.__pavingFirstFrame')
        (work/(label+'.png')).write_bytes(base64.b64decode(data.split(',',1)[1]))
        await page.evaluate('x=>location.hash=x',detail)
      await wait("()=>window.territoryStatus?.stop==='santa-maria-campanario'&&window.territoryStatus?.heritage?.visit?.stop==='santa-maria-campanario'")
      await wait(r"()=>performance.getEntriesByType('resource').some(e=>/\/assets\/network\/(?!index\.json)/.test(e.name))")
      row['tiles']=sorted(set(x for x in visits if x.startswith('assets/network/') and x!='assets/network/index.json'))
      if mode=='overview':
        await page.evaluate('x=>location.hash=x',prefix+'theatre/teatro-conjunto')
        await wait("()=>window.territoryStatus?.heritage?.visit?.stop==='teatro-conjunto'")
        await page.go_back()
        await wait("()=>window.territoryStatus?.heritage?.visit?.stop==='santa-maria-campanario'")
        await page.screenshot(path=work/(label+'-return.png'),timeout=20000)
        row['back']=True
      row['textureRequests']=[x for x in visits if '/pavements' in x and x.endswith('.webp')]
      assert len(row['textureRequests'])==2,row['textureRequests']
      assert all((x[1]>=row['marker'])==(side=='candidate' and mode=='overview') for x in row['paving']),(row['marker'],row['paving'])
    assert not errors and not missing,(errors,missing)
    row['ok']=True
  except Exception as e:
    row['error']=repr(e)
    print(label,'ERR',row['error'][:260],flush=True)
  finally:
    row.update(errors=errors,missing=missing)
    (work/(label+'.json')).write_text(json.dumps(row,indent=2))
    print(label,row['ok'],[(p,round(s-row.get('marker',0),2)) for p,s,_ in row.get('paving',[])],len(row.get('tiles',[])),flush=True)
    await context.close()
async def main():
  async with async_playwright() as pw:
    browser=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
    for mode in (args.mode or ('overview','deep','plan')):
      for front in ('atlas','sim'):
        for side in ('base','candidate'):
          await run(browser,side,front,mode)
    await browser.close()
try:asyncio.run(main())
finally:server.shutdown();server.server_close()
records=[json.loads((work/f'{side}-{front}-{mode}.json').read_text())
         for mode in (args.mode or ('overview','deep','plan'))
         for front in ('atlas','sim') for side in ('base','candidate')]
if not all(row['ok'] for row in records):
  raise SystemExit(1)
