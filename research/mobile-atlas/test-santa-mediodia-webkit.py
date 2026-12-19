import os, json, math, sys, asyncio, io, mimetypes, threading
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
 def log_message(self,*_):
  pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
poses=[([3343.3457261881977, 64.52790720382957, -643.404787281423], [3346.765143083638, 64.77790720382957, -652.2502271621531]), ([3347.4773182534095, 63.52790720382958, -643.9592352011136], [3346.765143083638, 64.77790720382957, -652.2502271621531])]
def pose(n=0):
 eye,target=poses[n]
 return {'target':target,'eye':eye,'mode':'orbit','fov':34,'targetLift':4,'untouched':True,'visitPose':True}
hook="""window.__qaMediodia=()=>{
 const item=loaded.get('plaza-mayor'),path=item?.group;
 const church=path?.getObjectByName('Santa María · iglesia conservada');
 const panels=church?.children.filter(m=>m.isMesh&&m.userData.component==='portada-sur'&&['panoMediodia','juntaMediodia'].includes(m.userData.materialKind)).map(m=>[m.userData.materialKind,m.geometry.attributes.position.count/3,m.visible,m.castShadow])||[];
 return {native:!!(root.visible&&path?.visible),church:!!church,slots:loaded.size,panels};
};"""
async def run(browser,frontend,variant,plan=False):
 tag=f'{frontend}-{variant}'+('-plano' if plan else '')
 ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
 url=origin+('?atlas3d=progresivo' if frontend=='atlas' else '?qa=santa')+('&vista=plano' if plan else '')
 prefix='#' if frontend=='atlas' else '#simulador/'
 state={'quality':'1','minimap':False,'flags':{'labels':False,'cars':False,'people':False},'camera':pose()}
 key='saguntum-atlas-compatible-visit' if frontend=='atlas' else 'saguntum-territorial-visit'
 await ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');"+f'sessionStorage.setItem({json.dumps(key)},{json.dumps(json.dumps(state))});')
 page=await ctx.new_page();errors=[];missing=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 async def serve(r):
  if not r.request.url.startswith(origin):return await r.abort()
  name=urlparse(r.request.url).path.lstrip('/') or 'index.html'
  p=overlay/name if variant=='test' and (overlay/name).is_file() else base/name
  if not p.is_file():missing.append(name);return await r.fulfill(status=404,body='')
  mime='application/gzip' if p.suffix=='.gz' else (mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
  if name=='js/territory-heritage.js' and not plan:
   s=p.read_text();i=s.index(' function warm(id,now){');s=s[:i]+'let api;\n'+hook+s[i:];old=' return {places,group:root,';assert s.count(old)==1;s=s.replace(old,' return api={places,group:root,');return await r.fulfill(content_type=mime,body=s)
  if name=='js/territory.js' and not plan:
   old='  tourPanel=guidedTourPanel({places,nav,'
   s=p.read_text();assert s.count(old)==1
   return await r.fulfill(content_type=mime,body=s.replace(old,'  window.__qaPose=pose=>nav.frame(new T.Vector3().fromArray(pose.target),new T.Vector3().fromArray(pose.eye),pose.fov,true,true);\n'+old))
  return await r.fulfill(path=p,content_type=mime)
 await page.route('**/*',serve)
 until=lambda expr:page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expr+');}',timeout=55000)
 async def capture(label):
  style=await page.add_style_tag(content='#sim-location,#sim-map-box,.sim-top,.sim-foot,#sim-place-btn,#sim-settings-btn{visibility:hidden!important}')
  try:
   pix=await page.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=12000)
  finally:await style.evaluate('e=>e.remove()')
  img=Image.open(io.BytesIO(pix)).convert('RGB');w,h=img.size
  mid=img.crop((int(w*.22),int(h*.38),int(w*.78),int(h*.66))).resize((105,105))
  (output/f'{tag}-{label}.png').write_bytes(pix)
  colors=len(mid.getcolors(105*105))
  deviation=max(ImageStat.Stat(mid).stddev)
  assert len(img.getcolors(w*h))>300 and colors>35,(colors,deviation)
  proof=await page.evaluate("()=>({proof:__qaMediodia(),camera:territoryStatus.camera,range:territoryStatus.range,above:territoryStatus.heightAGL,triangles:territoryStatus.triangles})")
  proof.update(colors=colors,deviation=round(deviation,3))
  return proof
 row={'tag':tag}
 try:
  tail='santa-maria/santa-maria-portada-sur'
  dst=url+(prefix+tail if tail else '#atlas' if frontend=='atlas' else '#simulador')
  await page.goto(dst,wait_until='domcontentloaded',timeout=25000)
  if plan:
   await until("t.ready&&t.graphics.active==='2d'&&t.selected==='santa-maria'&&t.stop==='santa-maria-portada-sur'")
   await page.locator('#sim-next').evaluate('e=>e.click()')
   await until("t.selected==='santa-maria'&&t.stop==='santa-maria-portada-principal'")
  else:
   await until("t.ready&&t.graphics.active==='webgl2'")
   await until("t.heritage?.visit?.stop==='santa-maria-portada-sur'&&__qaMediodia().native&&__qaMediodia().church")
   for i in range(len(poses)):
    ph=pose(i)
    await page.evaluate('p=>__qaPose(p)',ph)
    await until(f"Math.abs(t.camera?.eye[0]-{ph['eye'][0]})<0.03&&t.aerial?.settled&&__qaMediodia().native")
    row[f'exterior{i}']=await capture(f'exterior{i}')
    p=row[f'exterior{i}']['proof']
    assert p['native'] and p['church'],p
    if variant=='test':
     assert sorted(p['panels'])==[['juntaMediodia',20,True,False],['panoMediodia',28,True,False]],p
    else:assert not p['panels'],p
   await page.locator('#sim-santa-section').evaluate('e=>e.click()')
   await until("t.heritage?.visit?.section===true&&__qaMediodia().native")
   row['section']=await capture('section')
   await page.locator('#sim-santa-section').evaluate('e=>e.click()')
   await until("t.heritage?.visit?.section===false")
   row['returned']=await capture('returned')
  assert not errors and not missing,(errors,missing)
  row['ok']=True
 except Exception as e:
  row['error']=str(e)
  try:
   row['observed']=await page.evaluate("()=>({t:window.territoryStatus,q:window.__qaMediodia?.()})")
  except Exception:pass
  row['pageErrors']=errors;row['missing']=missing
 finally:
  (output/f'{tag}.json').write_text(json.dumps(row,ensure_ascii=False,indent=2))
  print(tag,row.get('ok',False),str(row.get('error',''))[:240],flush=True);await ctx.close()
async def main():
 async with async_playwright() as pw:
  b=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for front in ['atlas','sim']:
   for variant in ['base','test']:await run(b,front,variant)
   await run(b,front,'test',True)
  await b.close()
try:
 asyncio.run(main())
finally:
 server.shutdown();server.server_close()
