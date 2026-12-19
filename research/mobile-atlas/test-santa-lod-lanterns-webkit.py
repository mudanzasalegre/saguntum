import os, json, math, sys, asyncio, io, mimetypes
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image,ImageStat
from playwright.async_api import async_playwright
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:])
output.mkdir(parents=True,exist_ok=True)
origin='https://saguntum-santa-lod-fixture.invalid/'
center=[3347.5,77,-675]
def pose(distance,side):
 dx,dz=(.78,-.6258) if side=='oriente' else (-.78,.6258)
 return {'target':center,'eye':[center[0]+dx*distance*.913,center[1]+distance*.408,center[2]+dz*distance*.913],
   'mode':'orbit','fov':31,'targetLift':4,'untouched':True,'visitPose':True}
hook="""window.__qaSanta=()=>{
 const bank=low.get('plaza-mayor'),item=loaded.get('plaza-mayor');
 return {lod:!!(root.visible&&bank.visible),verts:bank.geometry.attributes.position.count,
    detail:!!item?.group.visible,native:!!item?.group.getObjectByName('Santa María · iglesia conservada'),
    slots:loaded.size};
};"""
async def run(browser,frontend,variant,plan=False):
 tag=f'{frontend}-{variant}'+('-plano' if plan else '')
 ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
 url=origin+('?atlas3d=progresivo' if frontend=='atlas' else '?qa=santa')+('&vista=plano' if plan else '')
 prefix='#' if frontend=='atlas' else '#simulador/'
 state={'quality':'1','minimap':False,'flags':{'labels':False,'cars':False,'people':False},'camera':pose(510,'oriente')}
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
 until=lambda expr:page.wait_for_function('()=>{const t=window.territoryStatus;if(!t)return false;return ('+expr+');}',timeout=40000)
 async def capture(label):
  pix=await page.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=12000)
  img=Image.open(io.BytesIO(pix)).convert('RGB');w,h=img.size
  mid=img.crop((int(w*.22),int(h*.38),int(w*.78),int(h*.66))).resize((105,105))
  assert len(mid.getcolors(105*105))>160 and max(ImageStat.Stat(mid).stddev)>9
  (output/f'{tag}-{label}.png').write_bytes(pix)
  return await page.evaluate("()=>({proof:__qaSanta(),camera:territoryStatus.camera,range:territoryStatus.range,above:territoryStatus.heightAGL,triangles:territoryStatus.triangles})")
 async def point(d,side):
  pos=pose(d,side)
  await page.evaluate('p=>__qaPose(p)',pos)
  await until(f"Math.abs(t.camera?.eye[0]-({pos['eye'][0]}))<1&&Math.abs(t.range-{d})<4")
 async def lod():await until("t.ready&&t.graphics.active==='webgl2'&&t.sectors>0&&t.aerial?.settled&&window.__qaSanta?.().lod&&!window.__qaSanta().detail")
 row={'tag':tag}
 try:
  tail='santa-maria/santa-maria-conjunto' if plan else None
  dst=url+(prefix+tail if tail else '#atlas' if frontend=='atlas' else '#simulador')
  await page.goto(dst,wait_until='domcontentloaded',timeout=25000)
  if plan:
   await until("t.ready&&t.graphics.active==='2d'&&t.selected==='santa-maria'&&t.stop==='santa-maria-conjunto'")
   await page.locator('#sim-next').evaluate('e=>e.click()')
   await until("t.stop==='santa-maria-plaza-mayor'")
  else:
   await until("t.ready&&t.graphics.active==='webgl2'")
   for side in ['oriente','poniente']:
    await point(510,side);await lod()
    row[f'510-{side}']=await capture(f'510-{side}')
    assert row[f'510-{side}']['proof']['verts']==(1041 if variant=='test' else 765)
   await point(365,'poniente');await until("t.aerial?.settled&&(window.__qaSanta?.().lod||window.__qaSanta?.().detail)")
   row['365']=await capture('365')
   await page.evaluate('''()=>{window.__santaTransition=[];const step=()=>{if(__santaTransition.length<250){__santaTransition.push(__qaSanta());requestAnimationFrame(step);}};requestAnimationFrame(step);}''')
   await page.evaluate('h=>location.hash=h',prefix+'santa-maria/santa-maria-conjunto')
   await until("t.heritage?.visit?.stop==='santa-maria-conjunto'&&window.__qaSanta?.().native&&!window.__qaSanta().lod&&window.__qaSanta().slots===1")
   await point(105,'poniente')
   await until("window.__qaSanta?.().native&&!window.__qaSanta().lod&&window.__qaSanta().slots===1")
   row['105']=await capture('105')
   row['transition']=await page.evaluate("()=>({samples:__santaTransition.length,empty:__santaTransition.filter(s=>!s.lod&&!s.detail).length,double:__santaTransition.filter(s=>s.lod&&s.detail).length})")
   assert row['transition']['samples']>2 and not row['transition']['double'] and not row['transition']['empty'],row['transition']
  assert not errors and not missing,(errors,missing)
  row['ok']=True
 except Exception as e:
  row['error']=str(e)
  try:
   row['observed']=await page.evaluate("()=>({t:window.territoryStatus,q:window.__qaSanta?.()})")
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
