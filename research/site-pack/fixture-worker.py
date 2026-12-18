"""Use offline fixture assets to exercise the shipped heritage worker, independent of GPU capability."""
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
import json,mimetypes,sys,os
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]); seen=set();missing=[]
probe="""<meta charset=utf-8><title>Asset unit test</title><p>worker test</p>"""
with sync_playwright() as pw:
 engine=os.environ.get('SAGUNTUM_WORKER_ENGINE','webkit'); br=pw.chromium.launch(executable_path=os.environ.get('SAGUNTUM_CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']) if engine=='chromium' else pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
 try:
  ctx=br.new_context(service_workers='block');p=ctx.new_page()
  def serve(route):
   u=urlparse(route.request.url)
   if u.netloc!='saguntum-release.invalid':return route.abort()
   if u.path=='/probe.html':return route.fulfill(content_type='text/html',body=probe)
   if u.path=='/compat-check.js':return route.fulfill(content_type='text/javascript',body="""import {readAtlasDocument} from './js/atlas-runtime-json.js'; self.onmessage=async({data})=>{try{if(data.fallback)self.DecompressionStream=undefined;const x=await readAtlasDocument(data.name);postMessage({name:data.name,recordKeys:Object.keys(x),mode:data.fallback?'local-fallback':'native'});}catch(e){postMessage({error:String(e)})}};""")
   f=(root/unquote(u.path).lstrip('/')).resolve()
   if not f.is_relative_to(root) or not f.is_file():missing.append(u.path);return route.fulfill(status=404,body='')
   seen.add(u.path)
   return route.fulfill(content_type='application/gzip' if f.suffix=='.gz' else (mimetypes.guess_type(f.name)[0] or 'application/octet-stream'),path=str(f))
  ctx.route('**/*',serve);p.goto('https://saguntum-release.invalid/probe.html')
  results=p.evaluate("""async()=>{const go=(url,load)=>new Promise(resolve=>{const w=new Worker(url,{type:'module'});const done=x=>{clearTimeout(timer);w.terminate();resolve(x)};const timer=setTimeout(()=>done({error:'worker timed out'}),110000);w.onerror=e=>done({error:e.message, url:e.filename});w.onmessage=({data})=>done({id:data.id??data.name,objectCount:data.objects?.length,geometryCount:data.geometries?.length,keys:data.recordKeys,error:data.error,mode:data.mode});load(w)});const raw=await go('/compat-check.js',w=>w.postMessage({name:'marjal-elevation',fallback:true}));const native=await go('/compat-check.js',w=>w.postMessage({name:'marjal-cartography',fallback:false}));const model=await go('/js/territory-heritage-worker.js',w=>{w.postMessage({grids:{base:{width:2,height:2,bounds:[-20000,-20000,30000,30000],unit:1,data:new Int16Array(4)}}});w.postMessage({id:'marjal-moros'})});return {raw,native,model,automaticWorkerSupport:typeof OffscreenCanvas!=='undefined'&&typeof createImageBitmap!=='undefined'}}""")
  result={'results':results,'requests':sorted(x for x in seen if x.endswith('.gz') or 'pako' in x),'missing':missing};out.write_text(json.dumps(result,ensure_ascii=False,indent=2));print(result,flush=True)
  assert results['raw']['id']=='marjal-elevation' and results['raw']['mode']=='local-fallback'
  assert results['native']['id']=='marjal-cartography' and results['native']['mode']=='native'
  if results['automaticWorkerSupport']:assert (results['model']['geometryCount'] or 0)>0 and results['model']['id']=='marjal-moros',results['model']
  assert not missing
 finally:br.close()

