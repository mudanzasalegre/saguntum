import os,json,mimetypes,sys,threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

base,overlay,output=(Path(x).resolve() for x in sys.argv[1:4])
class FailClosed(BaseHTTPRequestHandler):
 def do_GET(self):self.send_error(404)
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'

cases=[
 ('atlas-plano','?vista=plano&atlas3d=progresivo#marjal-moros/ceacv','#sim-theatre-photos','2d'),
 ('sim-plano','?vista=plano#simulador/marjal-moros/ceacv','#sim-theatre-photos','2d'),
 ('atlas-clasico-plano','?vista=plano#marjal-moros/ceacv','#marjal-stop-photos',''),
 ('atlas-ligero','?vista=ligera#marjal-moros/ceacv','main',''),
 ('atlas-webgl2','?atlas3d=progresivo#marjal-moros/ceacv','#sim-theatre-photos','webgl2'),
 ('sim-webgl2','?#simulador/marjal-moros/ceacv','#sim-theatre-photos','webgl2')]
if len(sys.argv)>4:cases=[c for c in cases if c[0] in sys.argv[4:]]
results={}
try:
 with sync_playwright() as pw:
  browser=pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for label,path,host,backend in cases:
   normal=dict(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True)
   if label=='atlas-clasico-plano':normal=dict(viewport={'width':1360,'height':920})
   ctx=browser.new_context(**(pw.devices['iPhone 13 Mini'] if label=='atlas-ligero' else normal),service_workers='block',reduced_motion='reduce')
   ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
   page=ctx.new_page();errors=[];missing=[];requests=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   def serve(r):
    if not r.request.url.startswith(origin):return r.abort()
    name=urlparse(r.request.url).path.lstrip('/') or 'index.html';requests.append(name)
    p=overlay/name if (overlay/name).is_file() else base/name
    if not p.is_file():missing.append(name);return r.fulfill(status=404,body='')
    return r.fulfill(path=p,content_type='application/gzip' if p.suffix=='.gz' else (mimetypes.guess_type(p.name)[0] or 'application/octet-stream'))
   page.route('**/*',serve)
   row={}
   try:
    page.goto(origin+path,wait_until='domcontentloaded',timeout=25000)
    if label=='atlas-ligero':
     page.get_by_role('button',name='Ver el plano',exact=True).click(timeout=20000)
    if backend:
     page.wait_for_function("(b)=>window.territoryStatus?.ready&&territoryStatus.graphics.active===b&&territoryStatus.stop==='ceacv'",arg=backend,timeout=45000)
    if backend=='webgl2':
     page.wait_for_function("()=>territoryStatus.heritage?.visit?.stop==='ceacv'",timeout=45000)
    coll=page.locator(host+' details.visit-photo-collection')
    expect(coll).to_be_visible(timeout=20000)
    if not coll.evaluate('el=>el.open'):coll.locator('summary').click()
    diagram=coll.locator('img[src$="ceacv-fotovoltaica-2021-25.webp"]')
    expect(diagram).to_have_count(1)
    expect(diagram).to_have_attribute('loading','lazy')
    expect(diagram).to_have_attribute('decoding','async')
    expect(diagram).to_have_attribute('alt','Mapa de las tres filas de paneles fotovoltaicos al noroeste de la Alqueria dels Frares, separado del Huerto Histórico.')
    diagram.scroll_into_view_if_needed(timeout=12000)
    page.wait_for_function('im=>im.complete&&im.naturalWidth===1400&&im.naturalHeight===800',arg=diagram.element_handle(),timeout=12000)
    expect(coll.get_by_role('link',name='Visita municipal a la Alqueria y a sus placas solares · abril de 2014',exact=True)).to_have_attribute('href','https://archivo.xn--puol-1oa.es/index.php/es/medio-ambiente/32012-los-alumnos-de-jardineria-visitan-el-centro-de-educacion-ambiental-de-la-comunidad-valenciana')
    def select(stop):
     if label=='atlas-ligero':page.locator('main select').first.select_option(stop)
     elif label=='atlas-clasico-plano':page.locator(f'[data-landscape-focus="{stop}"]').evaluate('e=>e.click()')
     else:page.locator('#sim-stop').select_option(stop)
    select('era')
    expect(coll.locator('img[src$="era-icv-2025.webp"]')).to_have_count(1,timeout=15000)
    expect(diagram).to_have_count(0)
    select('ceacv')
    expect(diagram).to_have_count(1,timeout=15000)
    assert requests.count('assets/data/marjal-visit.json')==1,requests
    assert not errors and not missing,(errors,missing)
    row={'ok':True,'width':1400,'height':800,'loadedGuideCount':1,'returned':'ceacv','backend':backend or '2d'}
   except Exception as e:
    row={'ok':False,'error':str(e),'errors':errors,'missing':missing}
   finally:
    results[label]=row;print(label,row.get('ok'),str(row.get('error',''))[:240],flush=True);ctx.close()
  browser.close()
finally:
 server.shutdown();server.server_close()
 output.write_text(json.dumps(results,indent=2,ensure_ascii=False)+'\n')
assert len(results)==len(cases) and all(v['ok'] for v in results.values()),results
