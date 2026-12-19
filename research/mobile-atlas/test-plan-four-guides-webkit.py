import os,json,mimetypes,sys,threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:4])
names=('ayuntamiento','trinquet-municipal','ermita-sant-cristofol','alqueria-aigua-fresca')
blocked={'assets/data/'+i+'-visit.json' for i in names}
compact=json.loads((base/'assets/territory/visit-stops.json').read_text())
class FailClosed(BaseHTTPRequestHandler):
 def do_GET(self):self.send_error(404)
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed);threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
cases=[(front,mode) for mode in ('blocked','stale','healthy','baseline-blocked','retry','detailed','native3d') for front in ('atlas','sim')]
if len(sys.argv)>4:cases=[(f,m) for f,m in cases if f+'-'+m in sys.argv[4:]]
out={}
try:
 with sync_playwright() as pw:
  b=pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for front,mode in cases:
   label=front+'-'+mode
   ctx=b.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
   ctx.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2');")
   p=ctx.new_page();errors=[];missing=[];requests=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   prefix='#' if front=='atlas' else '#simulador/'
   url=origin+('?' if mode=='native3d' else '?vista=plano&')+('atlas3d=progresivo' if front=='atlas' else '')
   def serve(r):
    if not r.request.url.startswith(origin):return r.abort()
    name=urlparse(r.request.url).path.lstrip('/') or 'index.html';requests.append(name)
    if mode in ('blocked','baseline-blocked') and name in blocked:return r.fulfill(status=503,content_type='application/json',body='{}')
    if mode=='stale' and name=='assets/territory/visit-stops.json':
     x=json.loads((base/name).read_text());x['ayuntamiento']['stops']=[s for s in x['ayuntamiento']['stops'] if s['id']!='plenos']
     return r.fulfill(content_type='application/json',body=json.dumps(x))
    f=overlay/name if mode!='baseline-blocked' and (overlay/name).is_file() else base/name
    if not f.is_file():missing.append(name);return r.fulfill(status=404,body='')
    return r.fulfill(path=f,content_type='application/gzip' if f.suffix=='.gz' else (mimetypes.guess_type(f.name)[0] or 'application/octet-stream'))
   p.route('**/*',serve)
   row={}
   def ready():
    p.wait_for_function('(mode)=>window.territoryStatus?.ready&&territoryStatus.graphics.active===mode',arg='webgl2' if mode=='native3d' else '2d',timeout=45000)
   def active(place,stop):
    p.wait_for_function('([place,stop])=>territoryStatus?.selected===place&&territoryStatus.stop===stop',arg=[place,stop],timeout=13000)
   def goto(place,stop):
    p.evaluate('h=>location.hash=h',prefix+place+'/'+stop);active(place,stop)
   try:
    p.goto(url+('#atlas' if front=='atlas' else '#simulador'),wait_until='domcontentloaded',timeout=20000)
    ready()
    count=p.evaluate('()=>territoryStatus.places')
    initial=sorted(set(requests)&blocked)
    assert count==(33 if mode=='baseline-blocked' else 37),(count,p.evaluate('()=>territoryStatus.registryIssues'))
    assert initial==(sorted(blocked) if mode in ('stale','baseline-blocked','native3d') else []),requests
    checked=[]
    if mode in ('blocked','healthy'):
     for place in names:
      for stop in compact[place]['stops']:
       sid=stop['id']
       goto(place,sid)
       expect(p.locator('#sim-visit')).to_have_attribute('href',__import__('re').compile('/'+sid+'$'))
       checked.append(place+'/'+sid)
     p.go_back(wait_until='domcontentloaded');active('alqueria-aigua-fresca','masia')
     p.go_forward(wait_until='domcontentloaded');active('alqueria-aigua-fresca','aljibe')
     p.reload(wait_until='domcontentloaded');ready();active('alqueria-aigua-fresca','aljibe')
     for place,sid in [('ayuntamiento','zaguan'),('ayuntamiento','plenos'),('trinquet-municipal','cancha'),('ermita-sant-cristofol','paisaje')]:
      p.goto(url+prefix+place+'/'+sid,wait_until='domcontentloaded');ready();active(place,sid)
    elif mode=='native3d':
     goto('ayuntamiento','zaguan')
     p.wait_for_function("()=>territoryStatus.heritage?.visit?.stop==='zaguan'&&territoryStatus.heritage.loaded.includes('ayuntamiento')",timeout=45000)
     checked.append('ayuntamiento/zaguan')
    elif mode=='stale':
     goto('ayuntamiento','plenos')
     expect(p.locator('#sim-stop option[value="plenos"]')).to_have_count(1)
    elif mode in ('retry','detailed'):
     goto('ayuntamiento','zaguan')
     link=p.locator('#sim-visit')
     if mode=='retry':
      old=p.evaluate('()=>location.hash')
      control=p.locator('#sim-retry')
      expect(control).to_be_visible(timeout=5000)
      matcher=__import__('re').compile('^'+__import__('re').escape(origin)+r'(?:\?atlas3d=progresivo)?$')
      p.route(matcher,lambda r:r.fulfill(status=200,content_type='text/html',body='<title>Retry navigation only</title>'))
      control.evaluate('e=>e.click()')
      p.wait_for_url(lambda u:'vista=plano' not in u and u.endswith(old),timeout=10000)
     else:
      linkhref=link.evaluate('e=>e.href')
      assert linkhref.endswith('#ayuntamiento/zaguan'),linkhref
      matcher=__import__('re').compile('^'+__import__('re').escape(linkhref.split('#')[0])+'$')
      p.route(matcher,lambda r:r.fulfill(status=200,content_type='text/html',body='<title>Detailed navigation only</title>'))
      link.evaluate('e=>e.click()')
      p.wait_for_url(linkhref,timeout=10000)
     checked.append(p.url.replace(origin,''))
    assert not errors and not missing,(errors,missing)
    row={'ok':True,'places':count,'initialFullGuides':initial,'checkedStops':checked,'fullGuidesAfter':sorted(set(requests)&blocked)}
   except Exception as e:
    row={'ok':False,'error':str(e),'errors':errors,'missing':missing,'requests':requests[-40:]}
   finally:
    out[label]=row;print(label,row.get('ok'),str(row.get('error',''))[:260],flush=True);ctx.close()
  b.close()
finally:
 server.shutdown();server.server_close()
 output.write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
assert len(out)==len(cases) and all(v['ok'] for v in out.values()),out
