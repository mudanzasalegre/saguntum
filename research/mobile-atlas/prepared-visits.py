"""Exercise real Atlas controls and the handoff in WebKit or Chromium.
python research/mobile-atlas/prepared-visits.py BASE webkit tablet
Use ?modules=packed&cache=1 when serving dist on localhost.
Append "manual" to exercise touch selection, rapid redirection and block reuse.
"""
import sys
import time
from playwright.sync_api import sync_playwright

base, engine, profile = sys.argv[1:4]
width, height, dpr = {'phone': (375, 664, 3), 'tablet': (820, 1110, 2)}[profile]
with sync_playwright() as pw:
    browser = (pw.webkit.launch() if engine == 'webkit' else
               pw.chromium.launch(channel='chromium', args=['--enable-webgl', '--ignore-gpu-blocklist']))
    context = browser.new_context(viewport=dict(width=width, height=height),
                                  screen=dict(width=width, height=height),
                                  device_scale_factor=dpr, is_mobile=True, has_touch=True)
    context.add_init_script("""
        Object.defineProperty(navigator,'deviceMemory',{value:undefined});
        Object.defineProperty(navigator,'hardwareConcurrency',{value:4});
        window.loss=0;
        document.addEventListener('webglcontextlost',()=>loss++,true);
    """)
    page = context.new_page()
    page.set_default_timeout(120000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda e: errors.append(e.text) if e.type == 'error' else None)
    page.goto(base + '#sagunto', wait_until='domcontentloaded')

    def check(place, control=None, jump=False):
        start = time.monotonic()
        if control:
            page.evaluate("id=>document.getElementById(id).click()", control)
        elif jump:
            page.evaluate("id=>location.hash=id", place)
        page.wait_for_function("""id=>{
            const a=window.atlasStatus;
            return a?.selected===id&&a.graphics?.triangleCount&&
                document.querySelector('#loading.loaded')&&document.querySelector('#fallback').hidden&&
                document.querySelector('#world').getAttribute('aria-busy')!=='true'&&
                (id==='overview'||a.nativePlaces.includes(id));
        }""", arg=place)
        duration = round(time.monotonic()-start, 2)
        page.wait_for_function("atlasStatus.graphics.settled")
        state = page.evaluate("""() => {
            const a=atlasStatus,g=a.graphics;
            return {builds:a.memoryPolicy.modelBuilds,prep:a.preparation,night:a.lighting==='night',
              size:[g.bufferWidth,g.bufferHeight],triangles:g.triangleCount,loss,
              sameCanvas:!window.mainCanvas||mainCanvas===document.querySelector('#world canvas')};
        }""")
        print(profile, place, duration, state, flush=True)
        assert not state['loss'] and state['sameCanvas'] and not state['prep']['failures']
        assert state['size'] == [width*dpr, height*dpr] and state['triangles'] > 50000
        assert not errors, errors[:2]
        return state

    def wait_for(place, ready=True):
        page.wait_for_function("""([id,ready])=>{
          const p=atlasStatus.preparation;
          return p.target===id&&(ready?p.ready:!p.ready&&p.phase!=='waiting')
        }""", arg=[place, ready])

    home = check('overview')
    page.evaluate("""() => {
       window.mainCanvas=document.querySelector('#world canvas');
       window.flashes=0;
       const loading=document.querySelector('#loading');
       new MutationObserver(()=>{if(!loading.classList.contains('loaded'))flashes++})
         .observe(loading,{attributes:true});
    }""")
    if 'manual' in sys.argv[4:]:
        def choose(place):
            page.locator('#nav-catalog').tap()
            page.locator(f'#catalog-results [data-place="{place}"]').tap()
            return check(place)

        # First visit is a genuine miss. Return by touch and repeat a
        # non-sequential choice, now using the session's last successful exit.
        assert home['prep']['target'] != 'calvario'
        first = choose('calvario')
        assert first['prep']['hits'] == 0
        choose('theatre')
        again = choose('calvario')
        wait_for('theatre')
        hit = choose('theatre')
        assert hit['prep']['hits'] == again['prep']['hits'] + 1

        # A second navigation can arrive during an on-demand district build.
        page.evaluate("""() => {
            window.redirected = false;
            const status = document.querySelector('#loading-status');
            const change = new MutationObserver(() => {
                if(!status.textContent.startsWith('Preparando las calles'))return;
                change.disconnect();
                setTimeout(()=>{redirected=true; location.hash='juderia'},10);
            });
            change.observe(status,{childList:true});
            location.hash='berenguer';
        }""")
        page.wait_for_function('redirected')
        final = check('juderia')
        assert final['builds'] == hit['builds'] + 1
        check('horno', jump=True)
        page.evaluate("document.getElementById('light-night').click()")
        port = choose('gerencia')
        assert port['night'] and page.evaluate('atlasStatus.buildings.reuse.hits>0')
        check('grau-vell', jump=True)
        choose('pantalan-paseo')
        assert page.evaluate('atlasStatus.buildings.reuse.hits>0')
        assert not page.evaluate('flashes') and not errors
        print('PASS manual catalogue, learned exit, superseded drawing and regional reuse')
        browser.close()
        sys.exit(0)

    wait_for('santa-maria')
    assert page.evaluate("atlasStatus.memoryPolicy.modelBuilds") == home['builds']
    church = check('santa-maria', 'start-tour')
    assert church['prep']['hits'] == 1
    wait_for('juderia')
    page.evaluate("document.getElementById('light-night').click()")
    plaza = check('plaza-mayor', 'tour-next')
    assert plaza['builds'] == church['builds']
    assert plaza['prep']['target'] == 'juderia' and plaza['prep']['ready']
    quarter = check('juderia', 'tour-next')
    assert quarter['prep']['hits'] == 2 and quarter['night']
    wait_for('calvario', False)
    early = check('calvario', 'tour-next')
    assert early['prep']['resumed'] == 1
    wait_for('berenguer', False)
    theatre = check('theatre', jump=True)
    assert theatre['prep']['cancelled'] and theatre['builds'] == early['builds']+1
    assert not page.evaluate('flashes') and not errors
    assert page.evaluate('mainCanvas!==null')
    print('PASS guided handoff, shared site, night, early navigation, cancellation and stable WebGL')
    browser.close()
