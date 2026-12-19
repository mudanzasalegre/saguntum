import os, json, math, sys, asyncio, io, mimetypes
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image,ImageStat
from playwright.async_api import async_playwright
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:])
output.mkdir(parents=True,exist_ok=True)
origin='https://saguntum-costa-frontage-fixture.invalid/'
target=[9125.723713236603,6.6,1813.6081248961377]
eye=[9207.58199392876,15.2,1793.803532445803]
def pose():
 return {'target':target,'eye':eye,'mode':'orbit','fov':40,'targetLift':4,'untouched':True,'visitPose':True}
hook="""window.__qaCosta=()=>{
 const item=loaded.get('pantalan'),path=item?.group;
 const warehouse=path?.getObjectByName('Pantalán · contexto · buildings · concrete');
 return {native:!!path?.visible,warehouse:!!warehouse,slots:loaded.size};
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
   s=p.read_text();i=s.index(' function warm(id,now){');return await r.fulfill(content_type=mime,body=s[:i]+hook+s[i:])
  if name=='js/territory.js' and not plan:
   old='  tourPanel=guidedTourPanel({places,nav,'
   s=p.read_text();assert s.count(old)==1
   return await r.fulfill(content_type=mime,body=s.replace(old,'  window.__qaPose=pose=>nav.frame(new T.Vector3().fromArray(pose.target),new T.Vector3().fromArray(pose.eye),pose.fov,true,true);\n'+old))
  return await r.fulfill(path=p,content_type=mime)
 await page.route('**/*',serve)
 until=lambda expr:page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expr+');}',timeout=50000)
 async def capture(label):
  style=await page.add_style_tag(content='#sim-location,#sim-map-box,.sim-top,.sim-foot,#sim-place-btn,#sim-settings-btn{visibility:hidden!important}')
  try:
   pix=await page.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=12000)
  finally:await style.evaluate('e=>e.remove()')
  img=Image.open(io.BytesIO(pix)).convert('RGB');w,h=img.size
  mid=img.crop((int(w*.22),int(h*.38),int(w*.78),int(h*.66))).resize((105,105))
  assert len(mid.getcolors(105*105))>160 and max(ImageStat.Stat(mid).stddev)>9
  (output/f'{tag}-{label}.png').write_bytes(pix)
  return await page.evaluate("()=>({proof:__qaCosta(),camera:territoryStatus.camera,range:territoryStatus.range,above:territoryStatus.heightAGL,triangles:territoryStatus.triangles})")
 row={'tag':tag}
 try:
  tail='pantalan-paseo/pantalan-paseo-acceso'
  dst=url+(prefix+tail if tail else '#atlas' if frontend=='atlas' else '#simulador')
  await page.goto(dst,wait_until='domcontentloaded',timeout=25000)
  if plan:
   await until("t.ready&&t.graphics.active==='2d'&&t.selected==='pantalan-paseo'&&t.stop==='pantalan-paseo-acceso'")
   await page.locator('#sim-next').evaluate('e=>e.click()')
   await until("t.selected==='pantalan-paseo'&&t.stop!=='pantalan-paseo-acceso'&&t.stop!==null")
  else:
   await until("t.ready&&t.graphics.active==='webgl2'")
   await until("t.heritage?.visit?.stop==='pantalan-paseo-acceso'&&__qaCosta().warehouse&&__qaCosta().native")
   await page.evaluate('p=>__qaPose(p)',pose())
   await until("Math.abs(t.camera?.eye[0]-9207.5819939)<0.2&&t.aerial?.settled&&__qaCosta().warehouse")
   row['frontage']=await capture('frontage')
  assert not errors and not missing,(errors,missing)
  row['ok']=True
 except Exception as e:
  row['error']=str(e)
  try:
   row['observed']=await page.evaluate("()=>({t:window.territoryStatus,q:window.__qaCosta?.()})")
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
asyncio.run(main())
