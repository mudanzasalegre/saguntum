"""Loopback smoke: WebKit with neutral desktop / iPhone 13 Mini emulation, no public writes.
python research/mobile-atlas/theatre-epoch-near.py http://127.0.0.1:8000
SAGUNTUM_WEBKIT_EXECUTABLE optionally names the headless WebKit wrapper.
"""
from pathlib import Path
import base64,os,json,sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
if sys.argv[1]=='local':
    from functools import partial
    from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
    from threading import Thread
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(Path(__file__).resolve().parents[2]/'dist')))
    Thread(target=server.serve_forever,daemon=True).start()
    base='http://127.0.0.1:'+str(server.server_port)
else:
    base=sys.argv[1].rstrip('/')
assert urlparse(base).hostname in ('127.0.0.1','localhost','::1')
artifacts=os.getenv('SAGUNTUM_QA_ARTIFACTS')
def shot(page,name):
    if artifacts: page.screenshot(path=str(Path(artifacts)/(name+'.png')),timeout=30000)
kind=sys.argv[2] if len(sys.argv)>2 else 'all'
with sync_playwright() as pw:
    browser=pw.webkit.launch(executable_path=os.getenv('SAGUNTUM_WEBKIT_EXECUTABLE'),headless=True)
    for profile in (['lite','atlas','sim','atlas-route','sim-route','sim-plan'] if kind=='all' else [kind]):
        out={'profile':profile,'webkit':browser.version}
        opts={**pw.devices['iPhone 13 Mini'],'device_scale_factor':1} if profile in ('atlas','sim','sim-plan') else pw.devices['iPhone 13 Mini'] if profile=='lite' else {'viewport':{'width':940,'height':620}}
        page=browser.new_page(**opts);errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        if profile=='atlas' and artifacts:
            # The headless compositor can omit a WebGL layer from the page screenshot.
            # Sample only a rendered frame, without changing production context options.
            page.add_init_script('''(() => {
             const orig=HTMLCanvasElement.prototype.getContext,raf=requestAnimationFrame.bind(window),ctx=new WeakMap();let armed;
             HTMLCanvasElement.prototype.getContext=function(n,...args){const c=orig.call(this,n,...args);if(/^webgl/.test(n)&&c)ctx.set(this,c);return c;};
             window.__nextTheatreImage=()=>new Promise(resolve=>{armed=resolve});
             window.requestAnimationFrame=cb=>raf(t=>{cb(t);if(!armed)return;
              const canvas=document.querySelector('#world canvas'),gl=ctx.get(canvas);
              if(!gl||gl.isContextLost()||gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null)return;
              const cap=document.createElement('canvas');cap.width=Math.min(512,canvas.width);cap.height=Math.round(cap.width*canvas.height/canvas.width);
              const g=cap.getContext('2d');g.drawImage(canvas,0,0,cap.width,cap.height);const data=g.getImageData(0,0,cap.width,cap.height).data;
              const palette=new Set();for(let i=0;i<data.length;i+=160){if(data[i+3])palette.add((data[i]<<16)+(data[i+1]<<8)+data[i+2]);}
              if(palette.size<32)return;const done=armed;armed=null;done({n:palette.size,png:cap.toDataURL('image/png')});
             });
            })()''')
        page.set_default_timeout(25000)
        def until(js): page.wait_for_function(js,timeout=140000)
        if profile=='lite':
            paths=[];page.on('request',lambda r:paths.append(urlparse(r.url).path))
            page.goto(base+'/?vista=ligera#atlas',wait_until='domcontentloaded')
            page.get_by_placeholder('Buscar un lugar').fill('Teatro')
            page.locator('[data-place=theatre]').click()
            panel=page.locator('[data-mobile-theatre-archive]')
            until("window.atlasStatus?.selected==='theatre' && atlasStatus.mode==='3d'")
            assert panel.count()==1
            assert not any('theatre-pre-reform-plan.svg' in p for p in paths)
            page.locator('#mobile-stops').select_option('teatro-media-cavea')
            until("atlasStatus.stop==='teatro-media-cavea'")
            panel.locator(':scope > summary').click()
            panel.locator('.visit-photo-collection > summary').click()
            img=panel.locator('img[src*="media-cavea-hjpd-1979"]')
            assert img.count()==1 and img.evaluate("e=>{e.loading='eager';return e.decode().then(()=>e.naturalWidth>0)}")
            assert '1979' in img.locator('xpath=ancestor::figure').inner_text()
            assert panel.locator('img[src$="theatre-pre-reform-plan.svg"]').evaluate('e=>e.decode().then(()=>e.naturalWidth>0)')
            out['mobile1979']=img.get_attribute('src');shot(page,'lite-plano-y-album')
            img.scroll_into_view_if_needed();shot(page,'lite-archivo-1979')
            page.get_by_role('button',name='Ver el plano').click()
            assert panel.evaluate('e=>e.open') and page.locator('#mobile-stops').input_value()=='teatro-media-cavea'
            page.locator('#mobile-stops').select_option('teatro-frons-scaenae')
            until("atlasStatus.stop==='teatro-frons-scaenae'")
            panel.locator(':scope > summary').click()
            assert 'Sin álbum anterior' in panel.inner_text()
            assert not panel.locator('.visit-photo-collection').count()
            page.get_by_role('link',name='‹ Todos los lugares').click()
            assert page.get_by_placeholder('Buscar un lugar').is_visible()
            assert not any('/assets/vendor/three' in p for p in paths)
            out['noThree']=True
        if profile=='atlas':
            page.goto(base+'/?atlas3d=seguro#theatre/teatro-media-cavea',wait_until='domcontentloaded')
            until("window.atlasStatus?.ready && atlasStatus.selected==='theatre' && atlasStatus.mode==='3d' && atlasStatus.graphics?.triangleCount>0")
            def asrt(era,view=None):
                until(f"atlasStatus.theatre.presentationMode==='{era}'"+(f" && atlasStatus.theatre.historicalView==='{view}'" if view else ""))
            asrt('current')
            print('Atlas current ready',flush=True);page.locator('#theatre-panel [data-visit-presentation=historical]').click();asrt('historical');print('Atlas historical ready',flush=True)
            # Start opens the overview stop (no modern close-up camera). Use its real panel control.
            page.locator('#theatre-panel [data-castle-start]').click()
            near=page.locator('#theatre-panel [data-castle-near]')
            near.click();asrt('historical','early-passage');assert near.get_attribute('aria-pressed')=='true';shot(page,'atlas-franja-historica')
            if artifacts:
                fr=page.evaluate("Promise.race([window.__nextTheatreImage(),new Promise((_,reject)=>setTimeout(()=>reject(Error('No apareció un fotograma distinguible')),18000))])")
                out['frameSampleColors']=fr['n'];(Path(artifacts)/'atlas-franja-buffer.png').write_bytes(base64.b64decode(fr['png'].split(',')[1]))
            near.click();asrt('historical','overview');assert near.get_attribute('aria-pressed')=='false'
            page.locator('#theatre-panel [data-visit-presentation=current]').click();asrt('current')
            until("atlasStatus.theatre.selected==='teatro-media-cavea'")
            out['restoredStop']='teatro-media-cavea'
            out['triangles']=page.evaluate('atlasStatus.graphics.triangleCount')
        if profile in ('atlas-route','sim-route'):
            at=profile=='atlas-route';f='#theatre' if at else '#simulador/theatre'
            guide=json.loads((Path(__file__).resolve().parents[2]/'dist/assets/data/theatre-visit.json').read_text())
            ids=[s['id'] for s in guide['stops']];assert len(ids)==16 and len(set(ids))==16
            page.goto(base+'/?vista=plano'+f,wait_until='domcontentloaded')
            if at:
                page.locator('#theatre-panel [data-castle-start]').wait_for(state='attached')
                dismiss=page.locator('#fallback-dismiss:visible')
                if dismiss.count():dismiss.click()
            start=page.locator('#theatre-panel [data-castle-start]' if at else '#sim-next')
            nxt=page.locator('#theatre-panel .castle-current button.small[data-castle-next]' if at else '#sim-next')
            prev=page.locator('#theatre-panel .castle-current button[data-castle-prev]' if at else '#sim-prev')
            start.click()
            def stop(i):
                if at: page.wait_for_function('h=>location.hash===h',arg=f+'/'+ids[i])
                else: page.wait_for_function('id=>window.territoryStatus?.stop===id',arg=ids[i])
            for i in range(len(ids)):
                stop(i)
                if i<len(ids)-1:nxt.click()
            for i in range(len(ids)-2,-1,-1):prev.click();stop(i)
            out['forward']=len(ids);out['backward']=len(ids)-1
        if profile=='sim-plan':
            page.goto(base+'/?vista=plano#simulador/theatre/teatro-media-cavea',wait_until='domcontentloaded')
            earlier=page.locator('#sim-theatre-earlier');earlier.click();until("territoryStatus.theatreEra==='historical'")
            assert page.locator('#sim-theatre-plan img').count()==2
            btn=page.get_by_role('button',name='Acercarse a la franja entre gradas')
            assert btn.is_hidden()
            page.locator('#sim-theatre-current').click();until("territoryStatus.theatreEra==='current' && territoryStatus.stop==='teatro-media-cavea'")
            out['restoredStop']='teatro-media-cavea';out['plan']=True
        if profile=='sim':
            page.goto(base+'/?recuperar=webgl2#simulador/theatre/teatro-media-cavea',wait_until='domcontentloaded')
            until("window.territoryStatus?.ready && territoryStatus.selected==='theatre' && territoryStatus.triangles>0")
            page.locator('#sim-theatre-earlier').press('Enter',timeout=90000);until("territoryStatus.theatreEra==='historical'")
            btn=page.get_by_role('button',name='Acercarse a la franja entre gradas')
            btn.press('Enter',timeout=90000);until("territoryStatus.theatreDetail==='early-passage'");shot(page,'sim-franja-historica')
            page.get_by_role('button',name='Volver al conjunto anterior').press('Enter',timeout=90000);until("!territoryStatus.theatreDetail && territoryStatus.theatreEra==='historical'")
            page.locator('#sim-theatre-current').press('Enter',timeout=90000);until("territoryStatus.theatreEra==='current' && territoryStatus.stop==='teatro-media-cavea'")
            out['restoredStop']='teatro-media-cavea';out['triangles']=page.evaluate('territoryStatus.triangles')
        assert not errors,errors
        print(json.dumps({**out,'errors':errors}),flush=True);page.close()
    browser.close()
