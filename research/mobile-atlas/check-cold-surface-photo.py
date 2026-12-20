import os,json,asyncio,mimetypes,sys,threading,io,hashlib
from pathlib import Path
from PIL import Image,ImageStat
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.async_api import async_playwright
base,overlay,out=map(lambda x:Path(x).resolve(),sys.argv[1:]);out.mkdir(exist_ok=True,parents=True)
class Closed(BaseHTTPRequestHandler):
 def do_GET(self):self.send_error(404)
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Closed);threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
root='assets/territory/surface-photo/'
async def run(browser,front,variant):
 tag=front+'-'+variant
 ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
 await ctx.add_init_script("""localStorage.setItem('saguntum-renderer-v4','webgl2');
 window.__qaDigestCalls=0;window.__qaReleaseDigest=null;window.__qaDigestPending=true;
""")
 page=await ctx.new_page();req=[];errs=[];miss=[];served=[];phase=[];released=asyncio.Event()
 page.on('pageerror',lambda e: errs.append(str(e)))
 page.on('crash',lambda _: errs.append('page crashed'))
 async def serve(route):
  if not route.request.url.startswith(origin):return await route.abort()
  name=urlparse(route.request.url).path.lstrip('/') or 'index.html'
  if name.startswith(root):
   req.append(name[len(root):])
   if name.endswith('/index.json'):
    if variant=='503':
     served.append(503);return await route.fulfill(status=503,body='fixture')
    await released.wait()
    served.append(200)
  p=((overlay if variant!='base' and (overlay/name).is_file() else base)/name).resolve()
  if not (p.is_relative_to(base) or p.is_relative_to(overlay)) or not p.is_file():miss.append(name);return await route.fulfill(status=404,body='')
  mime='application/gzip' if name.endswith('.gz') else mimetypes.guess_type(name)[0] or 'application/octet-stream'
  if name=='js/territory.js':
   s=p.read_text();a='    markRendered();if(ms>0)samples.push(ms);'
   assert s.count(a)==1;return await route.fulfill(body=s.replace(a,a+'window.__qaPaints=(window.__qaPaints||0)+1;'),content_type=mime)
  if name=='js/territory-surface-photo.js':
   s=p.read_text();a="    const digest=await subtle.digest('SHA-256',await blob.arrayBuffer());"
   b="    if(window.__qaDigestPending){window.__qaDigestCalls++;await (window.__qaWaitDigest??=new Promise(r=>window.__qaReleaseDigest=r));}\n"+a
   assert s.count(a)==1;return await route.fulfill(body=s.replace(a,b),content_type=mime)
  return await route.fulfill(path=p,content_type=mime)
 await page.route('**/*',serve)
 row={'tag':tag}
 check=lambda expr:page.wait_for_function('()=>('+expr+')',timeout=65000)
 stat="""()=>({draws:window.__qaPaints,range:territoryStatus.detailRange,buffer:territoryStatus.graphics.viewport,
 phase:territoryStatus.photo,mode:territoryStatus.graphics.active,camera:territoryStatus.camera,stop:territoryStatus.stop,digestCalls:window.__qaDigestCalls})"""
 async def shot(label):
  pix=await page.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=12000)
  img=Image.open(io.BytesIO(pix)).convert('RGB');g=img.resize((80,80));d=ImageStat.Stat(g).stddev
  assert max(d)>10,('blank canvas',d)
  (out/(tag+'-'+label+'.png')).write_bytes(pix)
  return dict(await page.evaluate(stat),stddev8=max(d),pngSha256=hashlib.sha256(pix).hexdigest())
 try:
  qs='?atlas3d=progresivo#atlas' if front=='atlas' else '?qa=cold#simulador'
  await page.goto(origin+qs,wait_until='domcontentloaded',timeout=30000)
  await check("window.territoryStatus?.ready&&territoryStatus.graphics.active==='webgl2'&&window.__qaPaints>=7&&territoryStatus.detailRange>1250")
  assert req==['index.json'],req
  assert served==([503] if variant=='503' else []),(req,served)
  row['far']=await shot('far');row['farRequests']=req.copy();released.set()
  if variant!='503':
   await check('window.__qaPaints>=10')
   assert req==['index.json'],req
   prefix='#' if front=='atlas' else '#simulador/'
   await page.evaluate('h=>location.hash=h',prefix+'pantalan-paseo/pantalan-paseo-acceso')
   await check("territoryStatus.selected==='pantalan-paseo'&&territoryStatus.heritage?.visit?.stop==='pantalan-paseo-acceso'&&territoryStatus.photo?.grains===true&&territoryStatus.photo.cells.length>0")
   if variant=='test':
    await check('window.__qaDigestCalls>0&&territoryStatus.photo?.grainLanes===3')
    row['deferred']=await shot('deferred')
    row['networkBeforeDigest']=req.copy()
    await page.evaluate("()=>{window.__qaDigestPending=false;window.__qaReleaseDigest?.();}")
    await check('territoryStatus.photo?.grainLanes===1')
    row['near']=await shot('near')
    assert req==row['networkBeforeDigest'],(row['networkBeforeDigest'],req)
   else:row['near']=await shot('near')
  assert not errs and not miss,(errs,miss)
  row['ok']=True
 except Exception as e:
  row['error']=repr(e)
  if not page.is_closed():row['observed']=await page.evaluate('()=>({draws:window.__qaPaints,range:window.territoryStatus?.detailRange,selected:window.territoryStatus?.selected,mode:window.territoryStatus?.graphics?.active,p:window.territoryStatus?.photo})')
 finally:
  released.set();row.update(fineRequests=req,servedIndex=served,missing=miss,errors=errs)
  (out/(tag+'.json')).write_text(json.dumps(row,ensure_ascii=False,indent=2))
  print(tag,row.get('ok',False),str(row.get('error',''))[:300],flush=True);await ctx.close()
async def main():
 async with async_playwright() as pw:
  b=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for front,variant in [tuple(os.getenv('QA_CASE','atlas,test').split(','))]:
   await run(b,front,variant)
  await b.close()
try:asyncio.run(main())
finally:server.shutdown();server.server_close()
