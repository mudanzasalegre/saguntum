import os,json,mimetypes,sys,threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
base,overlay,output=(Path(x).resolve() for x in sys.argv[1:4])
class FailClosed(BaseHTTPRequestHandler):
 def do_GET(self):self.send_error(404)
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),FailClosed);threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}/'
cases=[('ceacv-touch','marjal-moros/ceacv','touch',True),
       ('ceacv-keyboard','marjal-moros/ceacv','keyboard',True),
       ('santa-keyboard','santa-maria/santa-maria-portada-sur','keyboard',False),
       ('overview-keyboard','atlas','keyboard',False),
       ('ceacv-folded','marjal-moros/ceacv','keyboard',False),
       ('ceacv-retry','marjal-moros/ceacv','keyboard',False),
       ('ceacv-compatible','marjal-moros/ceacv','keyboard',False)]
out={}
try:
 with sync_playwright() as pw:
  b=pw.webkit.launch(executable_path=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE'))
  for label,route,gesture,show_photos in cases:
   ctx=b.new_context(viewport={'width':375,'height':664},device_scale_factor=3,is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
   if label=='ceacv-folded':ctx.add_init_script("sessionStorage.setItem('saguntum-visit-panel-hidden-v1','1');")
   p=ctx.new_page();errors=[];missing=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   def serve(r):
    if not r.request.url.startswith(origin):return r.abort()
    name=urlparse(r.request.url).path.lstrip('/') or 'index.html'
    file=overlay/name if (overlay/name).is_file() else base/name
    if not file.is_file():missing.append(name);return r.fulfill(status=404,body='')
    return r.fulfill(path=file,content_type='application/gzip' if file.suffix=='.gz' else (mimetypes.guess_type(file.name)[0] or 'application/octet-stream'))
   p.route('**/*',serve)
   row={}
   try:
    p.goto(origin+'?vista=plano#'+route,wait_until='domcontentloaded',timeout=20000)
    p.wait_for_function('()=>window.atlasStatus?.mode==="2d"&&document.body.classList.contains("map-mode")',timeout=25000)
    if show_photos:expect(p.locator('#marjal-stop-photos summary')).to_be_visible(timeout=15000)
    btn=p.locator('#fallback-dismiss')
    expect(btn).to_be_visible(timeout=12000)
    before=p.evaluate('()=>location.hash')
    if gesture=='touch':btn.tap(timeout=8000)
    else:btn.focus();p.keyboard.press('Enter')
    expect(p.locator('#fallback')).not_to_be_visible()
    if label=='ceacv-folded':
     expect(p.locator('#editorial-show')).to_be_focused()
     expect(p.locator('#editorial')).to_have_attribute('inert','')
    else:
     expect(p.locator('#editorial #retry-atlas-3d')).to_be_visible()
     expect(p.locator('#editorial #atlas-streamed-3d')).to_be_visible()
    if label.startswith('overview'):
     expect(p.locator('#catalog-panel')).to_be_visible()
     expect(p.locator('#catalog-search')).to_be_focused()
    else:
     expect(p.locator('#catalog-panel')).not_to_be_visible()
    if not(label.startswith('overview') or label=='ceacv-folded'):
     x=p.evaluate("()=>document.activeElement?.outerHTML?.slice(0,320)")
     assert p.evaluate("()=>document.querySelector('#editorial').contains(document.activeElement)"),x
    if show_photos:
     coll=p.locator('#marjal-stop-photos details.visit-photo-collection')
     if not coll.evaluate('el=>el.open'):
      if gesture=='touch':coll.locator('summary').tap(timeout=10000)
      else:coll.locator('summary').focus();p.keyboard.press('Enter')
     expect(coll).to_have_attribute('open','',timeout=5000)
     item=coll.locator('img[src$="ceacv-fotovoltaica-2021-25.webp"]')
     item.scroll_into_view_if_needed(timeout=10000)
     p.wait_for_function('img=>img.complete&&img.naturalWidth===1400',arg=item.element_handle(),timeout=10000)
    assert p.evaluate('()=>location.hash')==before
    target=None
    if label in ('ceacv-retry','ceacv-compatible'):
     mode='seguro' if label=='ceacv-retry' else 'progresivo'
     control='#retry-atlas-3d' if label=='ceacv-retry' else '#atlas-streamed-3d'
     p.route('**/?atlas3d='+mode,lambda r:r.fulfill(status=200,content_type='text/html',body='<title>Navigation checked without opening a 3D context</title>'))
     target=origin+'?atlas3d='+mode+before
     p.locator(control).focus()
     p.keyboard.press('Enter')
     p.wait_for_url(target,timeout=10000)
    assert not errors and not missing,(errors,missing)
    row={'ok':True,'hash':before,'gesture':gesture,'catalogAfter':label.startswith('overview'),'focused':p.evaluate('()=>document.activeElement?.id||document.activeElement?.tagName'),'assetLoaded':show_photos,'selected3D':None if not target else mode}
   except Exception as e:
    row={'ok':False,'error':str(e),'errors':errors,'missing':missing}
   finally:
    out[label]=row;print(label,row.get('ok'),str(row.get('error',''))[:180],flush=True);ctx.close()
  b.close()
finally:
 server.shutdown();server.server_close()
 output.write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
assert len(out)==len(cases) and all(v['ok'] for v in out.values()),out
