"""Castle visit audit: run against the exact local dist with Python Playwright.
Optional PLAYWRIGHT_WEBKIT executable and CASTLE_QA_ARTIFACTS output directory.
Checks fallback on an emulated 375 px phone, not physical Safari or 3D.
Usage: python research/validate-castle-itinerary.py http://127.0.0.1:8805/
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os,sys,urllib.parse
root=Path(__file__).resolve().parents[1]
base=sys.argv[1] if len(sys.argv)>1 and not sys.argv[1].startswith('--') else 'http://127.0.0.1:8805/'
assert urllib.parse.urlsplit(base).hostname in ('127.0.0.1','localhost','::1'), 'Serve the candidate locally'
assert urllib.parse.urlsplit(base).scheme=='http'
out=Path(os.environ['CASTLE_QA_ARTIFACTS']).resolve() if os.environ.get('CASTLE_QA_ARTIFACTS') else None
if out: out.mkdir(parents=True,exist_ok=True)
data=json.loads((root/'dist/assets/data/castle-visit.json').read_text())
seq=data['stops']
assert seq[0]['id']=='conjunto'
regional=[sid for r in data['regions'] for sid in r['stopIds']]
assert len(regional)==len(set(regional)) and set(regional)=={s['id'] for s in seq[1:]}
sources={q['id'] for q in data['sources']}
asset_count=0
def check(value):
 global asset_count
 if isinstance(value,dict):
  assert all(q in sources for q in value.get('sourceIds',[]))
  for q in value.values(): check(q)
 elif isinstance(value,list):
  for q in value: check(q)
 elif isinstance(value,str) and value.startswith('./assets/'):
  asset=(root/'dist'/urllib.parse.unquote(urllib.parse.urlsplit(value).path[2:])).resolve()
  assert asset.is_relative_to(root/'dist'/'assets') and asset.is_file(),value
  asset_count+=1
check(data)
print(len(seq),'entradas; ',len(regional),'paradas regionales; ',asset_count,'referencias a archivos existentes')
with sync_playwright() as p:
 b=p.webkit.launch(executable_path=os.environ.get('PLAYWRIGHT_WEBKIT'))
 for mode in (('sim',) if '--sim' in sys.argv else ('atlas','sim')):
  try:
   c=b.new_context(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
   pg=c.new_page();err=[];http=[]
   pg.on('pageerror',lambda e:err.append(str(e)))
   pg.on('response',lambda r:http.append([r.status,r.url]) if r.status>=400 else None)
   atlas=mode=='atlas'
   frag='#castle' if atlas else '#simulador/castle'
   start=urllib.parse.urljoin(base.rstrip('/')+'/', 'index.html')+'?vista=plano'+frag
   pg.goto(start,wait_until='domcontentloaded',timeout=20000)
   host=pg.locator('#castle-panel' if atlas else '#sim-theatre-photos')
   host.locator('details.visit-photo-collection').first.wait_for(state='attached',timeout=60000)
   if pg.locator('#fallback-dismiss:visible').count(): pg.locator('#fallback-dismiss:visible').click(timeout=7000)
   start_btn=pg.locator('#castle-panel [data-castle-start]' if atlas else '#sim-next')
   start_btn.wait_for(state='visible',timeout=25000)
   if atlas: assert f'vista de conjunto y continúa con {len(regional)} paradas' in host.inner_text()
   nxt=pg.locator('#castle-panel .castle-current button.small[data-castle-next]' if atlas else '#sim-next')
   prev=pg.locator('#castle-panel .castle-current button[data-castle-prev]' if atlas else '#sim-prev')
   start_btn.click(timeout=6500)
   track=[]
   for i,s in enumerate(seq):
    if atlas:
     pg.wait_for_function("h=>location.hash===h",arg=frag+'/'+s['id'],timeout=6000)
    else:
     pg.wait_for_function("s=>window.territoryStatus?.stop===s",arg=s['id'],timeout=6500)
    track.append(s['id'])
    if i+1<len(seq): nxt.click(timeout=6500)
   for i in range(len(seq)-1,0,-1):
    prev.click(timeout=6500)
    if atlas: pg.wait_for_function("h=>location.hash===h",arg=frag+'/'+seq[i-1]['id'],timeout=6000)
    else: pg.wait_for_function("s=>window.territoryStatus?.stop===s",arg=seq[i-1]['id'],timeout=6500)
   group=host.locator('details.visit-photo-collection')
   assert group.count()>=1
   if out: (out/(mode+'-verified.json')).write_text(json.dumps({'mode':mode,'stops':track,'errors':err,'http':http},ensure_ascii=False))
   print(mode,len(track),len(err),len(http),flush=True)
   assert len(track)==len(seq) and not err and not http,(mode,len(track),err,http)
   if out: pg.screenshot(path=out/(mode+'-verified.png'),timeout=15000)
   c.close()
  except Exception as e:
   print(mode,repr(e),pg.url,pg.locator('body').inner_text()[:1000],flush=True);raise
 b.close()
