"""Verify night entry, switches, isolation and actual touch targets in both 3D viewers.

python research/mobile-atlas/night-lighting.py BASE OUT chromium|webkit [320x568,...] [webgpu]
"""
import io
import json
import os
import sys
import time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat

base, target, engine = sys.argv[1:4]
dest = Path(target)
dest.mkdir(exist_ok=True, parents=True)
options = {}
if engine == 'chromium':
    options = dict(channel="chromium", args=[
        '--enable-gpu', '--enable-webgl', '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader',
    ] + (['--use-angle=d3d11'] if os.name == 'nt' else []))
sizing = sys.argv[4] if len(sys.argv)>4 else '320x568,390x844,667x375,844x390,820x1180,1440x900'
gpu = len(sys.argv)>5 and sys.argv[5]=='webgpu'
title = 'SAGUNTUM · Sagunto y Puerto de Sagunto'
inspect = """sel => {
 const controls = Array.from(document.querySelectorAll(sel));
 const hit = el => {
   const b = el.getBoundingClientRect();
   const top = document.elementFromPoint(b.left+b.width*.5,b.top+b.height*.5);
   const id = v => v?.id||v?.className?.baseVal||v?.className||v?.nodeName;
   const good = b.width>=32 && b.height>=34 && b.left>=-.5 && b.top>=-.5
    && b.right<=innerWidth+.5 && b.bottom<=innerHeight+.5 && !!top && el.contains(top);
   return [id(el),good,[b.x,b.y,b.width,b.height].map(Math.round),id(top)];
 };
 const s=window.territoryStatus||window.atlasStatus, f=s.illumination;
 return {
   controls:controls.map(hit),view:[innerWidth,innerHeight],width:document.documentElement.scrollWidth,
   mode:s.lighting, ready:f?.ready, error:f?.error, brightness:f?.amount, lenses:f?.lenses,
   layers:f?.layers, receivers:f?.receivers, backend:s.graphics?.active, url:location.href
 };
}"""
with sync_playwright() as pw:
    browser = getattr(pw, engine).launch(**options)
    report = {}
    issues = []
    for size in sizing.split(','):
        w,h = map(int,size.split('x'))
        touch = min(w,h)<900
        name = f'{engine}-{size}'
        ctx = browser.new_context(viewport=dict(width=w,height=h), has_touch=touch,
                                  is_mobile=touch and engine!='firefox', reduced_motion='reduce')
        page = ctx.new_page()
        if gpu:
            page.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgpu')")
        phase = 'start'
        data = report[name] = {}
        downloads = []
        def issue(msg):
            issues.append((name,phase,str(msg)[:370]))
            print('FAIL',issues[-1],flush=True)
        page.on('pageerror', issue)
        page.on('console', lambda m: issue(m.text) if m.type=='error' or
                'INVALID_' in m.text or 'Se conserva la luz ambiental' in m.text else None)
        page.on('response', lambda r: issue((r.status,r.url)) if r.status>=400 else None)
        page.on('request',lambda r: downloads.append(r.url) if '/night.bin' in r.url else None)
        page.set_default_timeout(16000)
        def until(js,arg=None,timeout=30000):
            page.wait_for_function(js,arg=arg,timeout=timeout)
        def go(sel):
            item=page.locator(sel)
            if touch: item.tap()
            else: item.click()
        def checkpoint(label,sel,night,mask=15,capture=False):
            global phase
            phase=label
            a=page.evaluate(inspect,sel)
            data[label]=a
            bad=[row for row in a['controls'] if not row[1]]
            if bad or not a['controls'] or a['width']>w or a['view']!=[w,h]: issue((bad,a['view'],a['width']))
            if a['error'] or a['layers']!=mask or night and not (a['ready'] and a['receivers'] and a['brightness']>.1) or not night and a['brightness']>0:
                issue(('state',a['layers'],a['error'],a['brightness'],a.get('receivers')))
            if capture:
                # The UI gets updated immediately. On mobile the 3D canvas is
                # explicitly capped at 30 fps, even on a faster screen.
                page.evaluate('async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)}')
                raw=page.screenshot(path=dest/(name+'-'+label+'.png'),style="""
                  body:has(#world) :is(.scene-grain,.scene-shade,.topbar,.map-card,#editorial,.scene-caption,
                    .bottomline,.view-toolbar,.right-tools,.hotspot,#sector-strip,.editorial-show,#look-pad,.toast),
                  body:has(#sim-world) :is(.sim-tools,.sim-top,.sim-panel,.sim-map,#sim-markers,.sim-bottom,#sim-location)
                  {visibility:hidden!important}
                """)
                image=Image.open(io.BytesIO(raw)).convert('L')
                a['luminance']=round(ImageStat.Stat(image.crop((w//4,h//4,3*w//4,3*h//4))).mean[0],2)
                if a['luminance']<2: issue(('unlit',a['luminance']))
                page.screenshot(path=dest/(name+'-'+label+'-ui.png'))
        def atlas(mode='night'):
            until("""m=>window.atlasStatus?.ready && atlasStatus.mode==='3d' &&
                atlasStatus.lighting===m && !document.querySelector('#loading:not(.loaded)') &&
                document.querySelectorAll('[data-light][aria-pressed=true]').length===1 &&
                document.querySelector('[data-light][aria-pressed=true]')?.dataset.light===m &&
                (m!=='night'||(atlasStatus.illumination?.ready&&atlasStatus.illumination.receivers>0))""",mode,130000)
        def sim(night=True):
            until("""b=>window.territoryStatus?.ready && territoryStatus.triangles>0 &&
                territoryStatus.night===b && document.querySelector('#sim-night')?.getAttribute('aria-pressed')===String(b) &&
                (!b||territoryStatus.illumination?.ready&&territoryStatus.illumination.receivers>0)""",night,130000)
        bars='.view-toolbar button'
        tools='.sim-tools button:not([hidden])'
        def rotate(label,sel,ready):
            global w,h
            if not touch or max(w,h)>1180: return
            route=page.url
            for suffix in ['giro','regreso']:
                w,h=h,w
                page.set_viewport_size(dict(width=w,height=h))
                until('size=>innerWidth===size[0]&&innerHeight===size[1]',[w,h])
                ready()
                page.wait_for_timeout(450)
                assert page.url==route,(route,page.url)
                canvas=page.locator('#world canvas, #sim-world canvas').first.bounding_box()
                assert canvas and abs(canvas['width']-w)<1 and abs(canvas['height']-h)<1,(canvas,w,h)
                checkpoint(label+'-'+suffix,sel,True)
        try:
            t=time.monotonic()
            page.goto(base+'#atlas',wait_until='domcontentloaded',timeout=65000)
            atlas('golden')
            assert page.title()==title and not downloads,(page.title(),downloads)
            page.wait_for_timeout(500)
            checkpoint('atlas',bars,False)
            go('#light-night')
            atlas()
            page.wait_for_timeout(550)
            checkpoint('noche',bars,True,capture=True)
            if w<360:
                # The region names must fit and the camera controls must not
                # obscure the place buttons even when space is scarce.
                overlap=page.evaluate("""()=>{
                    const r=document.querySelector('.right-tools').getBoundingClientRect();
                    const bad=[...document.querySelectorAll('.hotspot')].filter(el=>{
                        const b=el.getBoundingClientRect();
                        return b.width && b.bottom>r.top && b.top<r.bottom && b.right>r.left && b.left<r.right;
                    });
                    return bad.concat([...document.querySelectorAll('.region-switch button')].filter(el=>
                      el.scrollWidth>el.clientWidth+1)).map(el=>el.id||el.textContent);
                }""")
                assert not overlap,overlap
            rotate('atlas',bars,atlas)
            assert len(downloads)==1,downloads
            go('#light-day')
            atlas('day')
            checkpoint('dia',bars,False,capture=True)
            if data['dia']['luminance']<=data['noche']['luminance']+8: issue('Cambio día/noche imperceptible en el Atlas')
            go('#light-golden')
            atlas('golden')
            page.evaluate("location.hash='#glorieta'")
            until("atlasStatus.selected==='glorieta' && !!document.querySelector('body.detail-mode')")
            page.wait_for_timeout(670)
            checkpoint('visita',bars,False)
            go('#glorieta-night')
            atlas()
            assert page.locator('#glorieta-night').get_attribute('aria-pressed')=='true'
            go('#glorieta-night')
            atlas('golden')
            go('#light-night')
            atlas()
            checkpoint('plaza',bars,True,capture=True)
            go('#layers-button')
            for layer,mask in [('monuments',3),('city',0),('monuments',12),('city',15)]:
                go('label:has([data-layer="'+layer+'"])')
                until('m=>atlasStatus.illumination.layers===m',mask)
                if mask==0: assert page.evaluate('atlasStatus.illumination.lenses')==0
            go('#layers-close')
            assert len(downloads)==1,downloads
            phase='al-simulador'
            go('.simulator-entry')
            sim()
            assert urlparse(page.url).fragment=='simulador/glorieta',page.url
            page.wait_for_timeout(500)
            checkpoint('sim',tools,True,capture=True)
            rotate('sim',tools,sim)
            if gpu: assert data['sim']['backend']=='webgpu',data['sim'].get('backend')
            # The four point lights in the Glorieta must fit on both renderers.
            # Changing the number of slots would rebuild every material.
            capacity=page.evaluate("territoryStatus.heritage.lightCapacity")
            assert capacity in (4,8),capacity
            go('#sim-night')
            sim(False)
            assert page.evaluate("territoryStatus.heritage.lightCapacity")==capacity
            checkpoint('sol',tools,False,capture=True)
            if data['sol']['luminance']<=data['sim']['luminance']+8: issue('Cambio día/noche imperceptible en el Simulador')
            go('#sim-night')
            sim()
            go('#sim-settings-open')
            for flag,mask in [('streets',14),('land',12),('heritage',0),('land',2),('streets',3),('heritage',15)]:
                go('label:has([data-flag="'+flag+'"])')
                until('m=>territoryStatus.illumination.layers===m',mask)
                if mask==0: assert page.evaluate('territoryStatus.illumination.lenses')==0
            phase='hora'
            page.locator('#sim-date').fill('2026-12-21')
            page.locator('#sim-sun-preset').select_option('noon')
            sim(False)
            page.locator('#sim-time').evaluate("e=>{e.value=18.75;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            sim()
            assert page.locator('#sim-hour').inner_text()=='18:45'
            page.locator('#sim-weather').select_option('after-rain')
            go('#sim-settings [data-close]')
            page.reload(wait_until='domcontentloaded',timeout=65000)
            sim()
            assert page.locator('#sim-hour').inner_text()=='18:45',page.locator('#sim-hour').inner_text()
            assert page.locator('#sim-weather').input_value()=='after-rain'
            checkpoint('invierno',tools,True)
            go('#sim-night')
            sim(False)
            go('#sim-night')
            sim()
            phase='al-atlas'
            go('.sim-atlas')
            atlas()
            page.wait_for_timeout(400)
            checkpoint('vuelta',bars,True)
            assert page.title()==title
            print(name,'OK',len(data),'checks',[(k,v['luminance']) for k,v in data.items() if 'luminance' in v],round(time.monotonic()-t,1),'s',flush=True)
        except Exception as exc:
            issue(str(exc)+' '+page.url)
            try: page.screenshot(path=dest/(name+'-error.png'),timeout=8000)
            except Exception: pass
        finally:
            ctx.close()
            (dest/'night.json').write_text(json.dumps(dict(report=report,issues=issues),ensure_ascii=False),encoding='utf8')
    browser.close()
    if issues: raise SystemExit(1)
