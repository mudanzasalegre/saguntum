#!/usr/bin/env python3
"""Check that the regional orthophoto is optional during territorial startup.

Args: original dist, exact candidate dist (or changed-file overlay), output folder.
Requires Playwright / WebKit and Pillow. Use a single 3D test process.
"""
import os, asyncio, json, mimetypes, hashlib, io
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright
from PIL import Image,ImageStat
base,overlay,D=(Path(value).resolve() for value in __import__('sys').argv[1:])
D.mkdir(parents=True,exist_ok=True)
origin='https://saguntum-startup-map.invalid/'
ortho='assets/territory/map.jpg'
async def run(browser,front,variant,real):
 test=variant!='original'
 ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
 await ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
 page=await ctx.new_page()
 gate=asyncio.Event()
 status={'requested':False,'response':False}
 errors=[];missing=[]
 async def serve(r):
  if not r.request.url.startswith(origin):return await r.abort()
  name=urlparse(r.request.url).path.lstrip('/') or 'index.html'
  p=overlay/name if test and (overlay/name).is_file() else base/name
  if name==ortho:
   status['requested']=True
   if variant=='failure':
    status['response']=True
    return await r.fulfill(status=503,content_type='text/plain',body='Fixture')
   if variant=='hold':await gate.wait()
   status['response']=True
  if not p.is_file():missing.append(name);return await r.fulfill(status=404,body='')
  return await r.fulfill(path=p,content_type=mimetypes.guess_type(p.name)[0] or 'application/octet-stream')
 await page.route('**/*',serve)
 page.on('pageerror',lambda e: errors.append(str(e)))
 flags= ([] if real else ['vista=plano']) + (['atlas3d=progresivo'] if front=='atlas' else [])
 url=origin+('?'+'&'.join(flags) if flags else '')+('#atlas' if front=='atlas' else '#simulador')
 try:
  await page.goto(url,wait_until='domcontentloaded',timeout=30000)
  mode='webgl2' if real else '2d'
  await page.wait_for_function("(mode)=>window.territoryStatus?.ready&&window.territoryStatus?.graphics?.active===mode",arg=mode,timeout=50000)
  assert status['requested']
  assert status['response']==(variant!='hold')
  digest=lambda data:hashlib.sha256(data.encode()).hexdigest()
  canvas=page.locator('#sim-map')
  capture=lambda:canvas.evaluate('e=>e.toDataURL()')
  await page.wait_for_function("()=>/ E$/.test(document.querySelector('#sim-grid')?.textContent)")
  before=await capture()
  appearance=None
  if real:
   p=await page.locator('#sim-world canvas').first.screenshot(timeout=12000)
   im=Image.open(io.BytesIO(p)).convert('RGB');w,h=im.size
   crop=im.crop((int(w*.12),int(h*.38),int(w*.88),int(h*.82))).resize((160,120))
   appearance={'colors':len(crop.getcolors(160*120)),'deviation':max(ImageStat.Stat(crop).stddev)}
   assert appearance['colors']>225 and appearance['deviation']>9,appearance
   if variant=='hold':(D/(front+'-pending-ortho.png')).write_bytes(p)
  if variant=='hold':
   gate.set()
   await page.wait_for_function("old=>document.querySelector('#sim-map').toDataURL()!==old",arg=before,timeout=10000)
   assert status['response']
  new=await capture()
  prefix='#' if front=='atlas' else '#simulador/'
  await page.evaluate('p=>location.hash=p',prefix+'juderia/juderia-berenguer')
  await page.wait_for_function("()=>territoryStatus.selected==='juderia'&&territoryStatus.stop==='juderia-berenguer'")
  link=page.locator('#sim-stop-related a').first
  await link.evaluate('a=>a.click()')
  await page.wait_for_function("()=>territoryStatus.selected==='berenguer'&&territoryStatus.stop==='berenguer-patio-arcos'")
  if not real and test:
   await page.locator('#sim-expand').evaluate('b=>b.click()')
   await page.wait_for_function("()=>document.querySelector('#sim-expand').textContent==='Ver plano de paradas'")
   await page.keyboard.press('ArrowDown')
  assert not errors and not missing,(errors,missing)
  result={'view':front,'test':variant,'engine':mode,'painted':appearance,'before':digest(before),'after':digest(new),'navigation':'Judería → Berenguer'}
  print(json.dumps(result,ensure_ascii=False),flush=True)
  return result
 finally:
  gate.set()
  await ctx.close()
async def main():
 async with async_playwright() as pw:
  br=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  results=[]
  for front in ['atlas','sim']:
   for variant in ['original','hold','failure']:
    results.append(await run(br,front,variant,False))
   a,b,c=results[-3:]
   assert a['before']==b['after'] and b['before']==c['before']!=b['after'], (a,b,c)
  (D/'plan.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
  for front in ['atlas','sim']:
   for variant in ['hold','failure']:
    results.append(await run(br,front,variant,True))
  (D/'result.json').write_text(json.dumps(results,indent=2,ensure_ascii=False))
  await br.close()
asyncio.run(main())
