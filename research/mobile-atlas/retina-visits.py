"""Reproduce the 375 x 664 WebKit report, plus an iPad in both orientations.

python research/mobile-atlas/retina-visits.py BASE OUT [webkit|chromium] [phone|tablet|recovery|all]
These are browser profiles on the test host, not physical iOS devices.
"""
from pathlib import Path
import sys
from urllib.parse import urlparse, parse_qs

from playwright.sync_api import sync_playwright


base, out = sys.argv[1:3]
dest = Path(out)
dest.mkdir(exist_ok=True, parents=True)
engine = sys.argv[3] if len(sys.argv) > 3 else 'webkit'
choice = sys.argv[4] if len(sys.argv) > 4 else 'all'


def check(browser, profile):
    tablet = profile == 'tablet'
    restart = profile == 'recovery'
    w, h, dpr = (820, 1110, 2) if tablet else (375, 664, 3)
    context = browser.new_context(viewport=dict(width=w, height=h),
                                  screen=dict(width=w, height=h if tablet else 812),
                                  is_mobile=True, has_touch=True, device_scale_factor=dpr)
    context.add_init_script("""
        Object.defineProperty(navigator,'deviceMemory',{value:undefined});
        Object.defineProperty(navigator,'hardwareConcurrency',{value:4});
        window.firstPage=Math.random();
        window.lost=0;
        document.addEventListener('webglcontextlost',()=>window.lost++,true);
    """)
    if restart:
        # Legacy session marker from the interrupted document, with a working GPU.
        context.add_init_script("""
          if(!sessionStorage.retryStarted){
            sessionStorage.retryStarted='yes';
            sessionStorage.setItem('saguntum-atlas-render-start-v2',JSON.stringify({
              route:location.pathname+'#atlas-document',time:Date.now(),backend:'webgl2',safe:false
            }));
          }
        """)
    page = context.new_page()
    issues = []
    page.on('pageerror', lambda e: issues.append(str(e)))
    page.on('response', lambda r: issues.append((r.status, r.url)) if r.status >= 400 else None)
    page.set_default_timeout(120000)
    initial = 'santa-maria' if restart else 'atlas'
    page.goto(base + '#' + initial, wait_until='domcontentloaded')
    token = page.evaluate('firstPage')

    def visit(place, tag, change=False):
        if change:
            page.evaluate("id=>location.hash=id", place)
        selected = 'overview' if place == 'atlas' else place
        page.wait_for_function("""id=>{
            const a=window.atlasStatus,g=a?.graphics;
            return a?.selected===id&&a.mode==='3d'&&a.ready&&g?.triangleCount>0&&g.settled&&
              document.querySelector('#loading.loaded')&&document.querySelector('#fallback').hidden;
        }""", arg=selected)
        page.wait_for_timeout(300)
        state = page.evaluate("""async()=>{
            const diag=(await import('./js/atlas-diagnostic.js')).atlasDiagnostic();
            const {modelBuilds}=atlasStatus.memoryPolicy;
            const controls=[...document.querySelectorAll('.view-toolbar button')];
            const hits=controls.every(el=>{
                const r=el.getBoundingClientRect();
                return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
            });
            return {token:firstPage,lost,diag,modelBuilds,hits,drawn:atlasStatus.nativePlaces,
                    total:new Set([...atlasStatus.nativePlaces,...atlasStatus.streetPlaces]).size};
        }""")
        diag = state['diag']
        g = diag['graphics']
        print(profile, tag, g['bufferWidth'], g['bufferHeight'], g['profile'], state['modelBuilds'],
              state['hits'], flush=True)
        assert state['token'] == token and state['lost'] == 0 and state['hits'], state
        assert state['total'] == 21 and (selected == 'overview' or selected in state['drawn']), state
        assert diag['release'] != '59' and diag['place'] == selected and g['backend'] == 'webgl2', diag
        assert g['pixelRatio'] >= 1.74 and g['bufferWidth'] > diag['viewport'][0], diag
        assert page.locator('#world canvas').count() == 1
        page.screenshot(path=dest / (profile + '-' + tag + '.jpg'), scale='css', quality=94)
        return state

    home = visit(initial, 'start')
    if restart:
        assert parse_qs(urlparse(page.url).query)['atlas3d'] == ['seguro']
        assert home['diag']['events'][-1]['reason'] == 'webgl2'
        assert home['diag']['graphics']['profile'] == 'seguro'
    else:
        pin = page.locator('#spot-castle')
        pin.wait_for(state='visible')
        box = pin.bounding_box()
        # Foot of the leader at the castle's conjunto position on the hill.
        # The old look-at was around (506,594) on tablet and (187,399) on phone.
        x, y = box['x'] + box['width']/2, box['y'] + box['height'] + 20
        px, py = (459, 452) if tablet else (161, 375)
        assert abs(x-px) < 6 and abs(y-py) < 6, (x, y)
        if not tablet:
            assert home['diag']['graphics']['bufferWidth'] == 1125
            assert home['diag']['graphics']['bufferHeight'] == 1992
            assert visit('theatre', 'theatre', True)['modelBuilds'] == home['modelBuilds']
            page.locator('#brand-home').tap()
            assert visit('atlas', 'back')['modelBuilds'] == home['modelBuilds']
            page.locator('#spot-santa-maria').tap()
        church = visit('santa-maria', 'church', tablet)
        assert church['modelBuilds'] == home['modelBuilds'] + 1
        if tablet:
            page.set_viewport_size(dict(width=h, height=w))
            page.wait_for_function('()=>atlasStatus.graphics?.bufferWidth>atlasStatus.graphics?.bufferHeight')
            assert visit('santa-maria', 'landscape')['modelBuilds'] == church['modelBuilds']
        home = church
    for place in ['plaza-mayor', 'santa-maria', 'atlas']:
        assert visit(place, place, True)['modelBuilds'] == home['modelBuilds']
    assert not issues, issues
    print('PASS', profile, flush=True)
    context.close()


with sync_playwright() as pw:
    browser = (pw.webkit.launch() if engine == 'webkit' else
               pw.chromium.launch(channel='chromium', args=['--enable-webgl', '--ignore-gpu-blocklist']))
    try:
        for device in ['phone', 'tablet', 'recovery'] if choice == 'all' else [choice]:
            check(browser, device)
    finally:
        browser.close()
