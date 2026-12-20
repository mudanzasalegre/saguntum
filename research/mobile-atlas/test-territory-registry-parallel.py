import os,sys,time,json,asyncio,mimetypes,io
from PIL import Image,ImageStat
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:])
output.mkdir(exist_ok=True,parents=True)
origin='https://saguntum-catalogue-parallel.invalid/'
slow0='assets/data/ayuntamiento-catalog.json'
slow1='assets/data/historic-context.json'
slows={slow0,slow1}
is3d=os.getenv('QA_3D')=='1'
async def run(browser,frontend,variant,treatment):
 tag=f'{frontend}-{variant}-{treatment}'
 ctx=await browser.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
 mode='webgl2' if is3d else '2d'
 scripts="localStorage.setItem('saguntum-renderer-v4','webgl2');"
 if not is3d: scripts+="const g=HTMLCanvasElement.prototype.getContext; window.__forbidden=[];HTMLCanvasElement.prototype.getContext=function(t,...a){if(/^(webgl|experimental-webgl|webgpu)/.test(t)){window.__forbidden.push(t);return null}return g.call(this,t,...a);};"
 await ctx.add_init_script(scripts)
 p=await ctx.new_page();rows={};failed=[];errors=[];t0=time.monotonic()
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('crash',lambda _: errors.append('page crashed'))
 async def serve(route):
  if not route.request.url.startswith(origin):return await route.abort()
  name=urlparse(route.request.url).path.lstrip('/') or 'index.html'
  root=overlay if variant=='test' and (overlay/name).is_file() else base
  f=(root/name).resolve()
  if not f.is_relative_to(root) or not f.is_file():failed.append(name);return await route.fulfill(status=404,body='')
  if name.startswith('assets/data/') and name.endswith('.json'):
   rows.setdefault(name,[]).append({'start':round(1000*(time.monotonic()-t0),2)})
   row=rows[name][-1]
   if treatment=='delay' and name in slows:await asyncio.sleep(.60)
   if treatment=='missing-optional' and name==slow0:
    row['released']=round(1000*(time.monotonic()-t0),2)
    return await route.fulfill(status=503,content_type='application/json',body='{}')
   row['released']=round(1000*(time.monotonic()-t0),2)
  mime='application/gzip' if name.endswith('.gz') else mimetypes.guess_type(name)[0] or 'application/octet-stream'
  if is3d and name=='js/territory.js':
   original=f.read_text();needle='markRendered();if(ms>0)';assert original.count(needle)==1
   original=original.replace(needle,"window.__parallelFrame=true;"+needle)
   return await route.fulfill(content_type=mime,body=original)
  await route.fulfill(path=f,content_type=mime)
 await ctx.route('**/*',serve)
 prefix='#' if frontend=='atlas' else '#simulador/'
 query=('?atlas3d=progresivo' if frontend=='atlas' else '?qa=r1256')+('' if is3d else '&vista=plano')
 path='santa-maria/santa-maria-portada-norte'
 outputrow={'tag':tag}
 try:
  await p.goto(origin+query+prefix+path,wait_until='domcontentloaded',timeout=20000)
  await p.wait_for_function("a=>{const t=window.territoryStatus;return !!t&&t.ready&&t.selected==='santa-maria'&&t.stop==='santa-maria-portada-norte'&&t.graphics?.active===a&&(!window.__forbidden?window.__parallelFrame===true:true)}",arg=mode,timeout=60000 if is3d else 20000)
  outputrow.update(await p.evaluate("""()=>({meters:territoryStatus.range,mode:territoryStatus.graphics.active,selected:territoryStatus.selected,stop:territoryStatus.stop,forbidden:window.__forbidden??[],issues:territoryStatus.registryIssues??[],title:document.querySelector('#sim-location:not([hidden]) h2')?.textContent})"""))
  if is3d:
   shot=await p.locator('#sim-world canvas').first.screenshot(animations='disabled',timeout=15000)
   im=Image.open(io.BytesIO(shot)).convert('RGB')
   assert max(ImageStat.Stat(im.resize((50,50))).stddev)>10, 'first rendered canvas is empty'
   (output/f'{tag}.png').write_bytes(shot)
  if treatment=='delay':
   q,r=rows[slow0][0],rows[slow1][0]
   overlap=min(q['released'],r['released'])-max(q['start'],r['start'])
   assert (overlap>=100 if variant=='test' else overlap<=0),(q,r,overlap)
   outputrow['overlapMs'] = round(overlap,2)
  assert len(rows[slow0])==len(rows[slow1])==1
  assert not errors and not failed and not outputrow['forbidden'], (errors,failed,outputrow)
  outputrow['ok']=True
 except Exception as e:
  outputrow['error']=repr(e)
 finally:
  outputrow.update(errors=errors,missing=failed,requests=rows,totalMs=round(1000*(time.monotonic()-t0),2))
  (output/f'{tag}.json').write_text(json.dumps(outputrow,ensure_ascii=False,indent=2))
  print(tag,outputrow.get('ok',False),outputrow.get('overlapMs'),outputrow.get('error','')[:300],flush=True)
  await ctx.close()
async def main():
 async with async_playwright() as pw:
  b=await pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for front in ['atlas','sim']:
   for tr in (['delay'] if is3d else ['clear','delay','missing-optional']):
    for variant in ['base','test']:await run(b,front,variant,tr)
  await b.close()
asyncio.run(main())
