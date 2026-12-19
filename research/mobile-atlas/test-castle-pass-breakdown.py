"""Measure resident state after identical Castle camera poses, not hardware FPS."""
import json,mimetypes,os,sys,threading,statistics
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
base,out,overlay=(Path(x).resolve() for x in sys.argv[1:4])
out.mkdir(parents=True,exist_ok=True)
class FailClosed(BaseHTTPRequestHandler):
 def do_GET(self):self.send_error(404)
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed);threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as pw:
  b=pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for front in ['atlas','sim']:
   for mode in ['sequential']:
    ctx=b.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
    ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
    p=ctx.new_page();errors=[];missing=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    def serve(r):
     if not r.request.url.startswith(origin):return r.abort()
     name=urlparse(r.request.url).path.lstrip('/') or 'index.html'
     file=overlay/name if (overlay/name).is_file() else base/name
     if not file.is_file():missing.append(str(file.relative_to(base)));return r.fulfill(status=404,body='')
     return r.fulfill(path=file,content_type='application/gzip' if file.suffix=='.gz' else (mimetypes.guess_type(file.name)[0] or 'application/octet-stream'))
    p.route('**/*',serve)
    label=front+'-'+mode
    start='basilica' if mode=='direct' else 'conjunto'
    url=origin+('?atlas3d=progresivo#' if front=='atlas' else '#simulador/')+'castle/'
    def sample():
     return p.evaluate("""()=>{const t=territoryStatus;return {at:Math.round(performance.now()),stop:t.stop,eye:t.camera?.eye,target:t.camera?.target,fov:t.camera?.fov,range:t.range,triangles:t.triangles,drawCalls:t.drawCalls,quality:t.quality,localQuality:t.localQuality,peripheralQuality:t.peripheralQuality,pixelRatio:t.pixelRatio,pending:t.pending,sectors:t.sectors,networkSectors:t.networkSectors,aerial:t.aerial,fabric:t.fabric,active:t.graphics.active,loaded:t.heritage?.loaded,visit:t.heritage?.visit?.stop};}""")
    def ready(stop):
      p.wait_for_function("(s)=>window.territoryStatus?.ready&&territoryStatus.graphics.active==='webgl2'&&territoryStatus.stop===s&&territoryStatus.heritage?.visit?.stop===s",arg=stop,timeout=50000)
    row={}
    try:
     p.goto(url+start,wait_until='domcontentloaded',timeout=20000)
     ready(start)
     for stop in (['acceso','foro','templo','curia','basilica'] if mode=='sequential' else []):
      p.locator('#sim-next').evaluate('e=>e.click()')
      ready(stop)
     initial=sample()
     p.evaluate('()=>__qaTakePasses()')
     frames=[]
     samples=[]
     for i in range(12):
      # It samples the public status once per ~1 sec; the controller updates
      # render statistics roughly every 900 ms. Six same-state rows = settled.
      p.wait_for_timeout(1050)
      r=sample();batch=p.evaluate('()=>__qaTakePasses()');frames.extend(dict(since=i,**f) for f in batch);samples.append(r)
     assert not errors and not missing,(errors,missing)
     assert all(x['loaded']==['castle'] and x['stop']=='basilica' for x in samples)
     row={'ok':True,'initial':initial,'samples':samples,'passFrames':frames}
    except Exception as e:
     row={'ok':False,'error':str(e),'errors':errors,'missing':missing}
    finally:
     (out/(label+'.json')).write_text(json.dumps(row,indent=2,ensure_ascii=False)+'\n')
     print(label,row.get('ok'),str(row.get('error',''))[:240],flush=True);ctx.close()
  b.close()
finally:server.shutdown();server.server_close()
