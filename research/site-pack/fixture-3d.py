"""Offline regression of the immutable Git artifact (not a Sites preview or physical device).
Routes are fulfilled from Git working-tree files; no local server, browser login, or external traffic.
"""
import json,mimetypes,os,sys,hashlib
from pathlib import Path
from urllib.parse import urlparse,unquote
from playwright.sync_api import sync_playwright
base=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]);binary=os.environ.get('SAGUNTUM_WEBKIT_EXECUTABLE');origin='https://saguntum-release.invalid'
cases=[('classic-palancia','/?atlas3d=seguro#rio-palancia/urbano','rio-palancia',False,'palancia-elevation.json.gz'),('progressive-talleres','/?atlas3d=progresivo#talleres/talleres-conjunto','talleres',False,'talleres-context.json.gz'),('simulator-marjal-mobile','/#simulador/marjal-moros/estany','marjal-moros',True,'marjal-cartography.json.gz')]
cases += [('simulator-theatre-era','/#simulador/theatre/teatro-frons-scaenae','theatre',True,None),('progressive-castle','/?atlas3d=progresivo#castle/estudiantes','castle',False,None)]
if len(sys.argv)>3:cases=[c for c in cases if c[0] in sys.argv[3:]]
rows=[]
with sync_playwright() as pw:
 for name,path,place,mobile,target in cases:
  row={'test':name,'profile':'iPhone 13 mini emulation' if mobile else 'desktop 1024x768','target':target};errors=[];bad=[];responses=set();workers=[]
  browser=pw.webkit.launch(executable_path=binary)
  try:
   context=browser.new_context(viewport={'width':375 if mobile else 1024,'height':812 if mobile else 768},is_mobile=mobile,has_touch=mobile,device_scale_factor=1,service_workers='block',reduced_motion='reduce')
   def serve(route):
    u=urlparse(route.request.url)
    if u.netloc!='saguntum-release.invalid':return route.abort()
    f=(base/unquote(u.path or '/').lstrip('/')).resolve()
    if f==base:f=base/'index.html'
    if not f.is_relative_to(base):return route.abort()
    if not f.is_file():bad.append(str(f.relative_to(base)));return route.fulfill(status=404,body='')
    if f.name.endswith('.json.gz'):responses.add(f.name)
    mime='application/gzip' if f.suffix=='.gz' else (mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
    route.fulfill(status=200,content_type=mime,path=str(f))
   context.route('**/*',serve)
   p=context.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.on('worker',lambda w:workers.append(w.url.split('/')[-1]))
   p.goto(origin+path,wait_until='domcontentloaded',timeout=90000)
   expr="""arg=>{const a=window.atlasStatus,s=window.territoryStatus;return a?.ready&&a.mode==='3d'&&a.selected===arg&&a.graphics?.triangleCount>0||s?.ready&&s.selected===arg&&s.triangles>0}"""
   p.wait_for_function(expr,arg=place,timeout=150000)
   if name!='classic-palancia':
    p.wait_for_function('m=>window.territoryStatus?.heritage?.loaded?.includes(m)',arg=place,timeout=120000)
   if target and target not in responses:raise AssertionError('required data never fetched: '+target)
   row['status']=p.evaluate("""()=>{const a=window.atlasStatus,s=window.territoryStatus;return {selected:s?.selected??a?.selected,stop:s?.stop??a?.stop,mode:s?.mode??a?.mode,triangles:s?.triangles??a?.graphics?.triangleCount,loading:s?.heritage?.loading,loaded:s?.heritage?.loaded,visit:s?.heritage?.visit?.place,failures:s?.heritage?.failures,workers:s?.graphics?.workers?.patrimonio?.supported,viewport:[innerWidth,innerHeight],hash:location.hash}}""")
   p.screenshot(path=str(out.parent/(name+'.png')),timeout=30000)
   if name=='simulator-theatre-era':
    phases=[]
    for button,expected in [('#sim-theatre-earlier','historical'),('#sim-theatre-cross-section','historical'),('#sim-theatre-current','current')]:
     el=p.locator(button);el.click(timeout=45000)
     p.wait_for_function('a=>document.querySelector(a[0])?.getAttribute("aria-pressed")==="true" && window.territoryStatus?.theatreEra===a[1] && territoryStatus.triangles>0',arg=[button,expected],timeout=60000)
     phases.append([button,p.evaluate("()=>[territoryStatus.theatreEra,territoryStatus.stop,territoryStatus.triangles]")])
    row['transitions']=phases
   row['ok']=bool((not target or target in responses) and not bad and not errors)
  except Exception as e:
   row.update(ok=False,error=str(e))
   try:row['status']=p.evaluate("()=>({href:location.href,atlas:{ready:window.atlasStatus?.ready,mode:window.atlasStatus?.mode,selected:window.atlasStatus?.selected,stop:window.atlasStatus?.stop,triangles:window.atlasStatus?.graphics?.triangleCount},territory:{ready:window.territoryStatus?.ready,mode:window.territoryStatus?.mode,selected:window.territoryStatus?.selected,stop:window.territoryStatus?.stop,triangles:window.territoryStatus?.triangles},text:document.querySelector('[role=status]')?.textContent})")
   except Exception:pass
  finally:browser.close()
  row.update(packed=sorted(responses),errors=errors,missing=bad,workerScripts=workers)
  rows.append(row);out.write_text(json.dumps(rows,ensure_ascii=False,indent=2));print(json.dumps(row,ensure_ascii=False),flush=True)
raise SystemExit(0 if all(x['ok'] for x in rows) else 1)

