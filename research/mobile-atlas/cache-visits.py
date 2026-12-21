"""Browser regression for the published Atlas, cache, real guide buttons and offline revisit.
python research/mobile-atlas/cache-visits.py BASE OUT [webkit|chromium] [phone|tablet|desktop] [all]
Pass ?modules=packed&cache=1 on a local server. Full download is local only.
"""
import json
from pathlib import Path
import sys
import time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

base, output, engine, profile = sys.argv[1:5]
folder = Path(output)
folder.mkdir(exist_ok=True, parents=True)
complete = 'all' in sys.argv[5:]
assert not complete or urlparse(base).hostname in ['localhost', '127.0.0.1']
width, height, dpr = {'phone': (375, 664, 3), 'tablet': (820, 1110, 2), 'desktop': (1440, 900, 1)}[profile]
touch = profile != 'desktop'


def status(page):
    return page.evaluate("""() => {
        const a=window.atlasStatus, g=a?.graphics;
        return {selected:a?.selected,stop:a?.stop,builds:a?.memoryPolicy.modelBuilds,
           size:[g?.bufferWidth,g?.bufferHeight],mode:a?.mode,triangles:g?.triangleCount,
           hits:a?.programReuse?.reused,loss:window.lost,flashes:window.flashes};
    }""")


def check():
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
    page.set_default_timeout(120000)

    def visit(name, open_page=False):
        start = time.monotonic()
        if open_page:
            page.goto(base + '#' + name, wait_until='domcontentloaded')
        else:
            page.evaluate("name=>location.hash=name", name)
        selected = 'overview' if name == 'atlas' else name
        page.wait_for_function("""id => {
          const a=window.atlasStatus,g=a?.graphics;
          return a?.selected===id&&a.mode==='3d'&&a.ready&&g?.triangleCount>0&&g.settled&&
             document.querySelector('#loading.loaded')&&document.querySelector('#fallback').hidden&&
             (id==='overview'||a.nativePlaces.includes(id));
        }""", arg=selected)
        state = status(page)
        print(profile, name, round(time.monotonic()-start, 2), state, flush=True)
        assert not state['loss'] and not state['flashes']
        return state

    def inventory():
        return page.evaluate("""async() => {
          const cache=await caches.open('saguntum-static-v1');
          return (await cache.keys()).map(q=>new URL(q.url).pathname);
        }""")

    visit('atlas', True)
    page.wait_for_function("navigator.serviceWorker?.controller && !document.querySelector('#atlas-storage').hidden")
    token = page.evaluate("""() => {
       const launch=document.querySelector('#loading');
       new MutationObserver(()=>{if(!launch.classList.contains('loaded'))window.flashes++})
         .observe(launch,{attributes:true,attributeFilter:['class']});
       return window.token;
    }""")
    first = visit('santa-maria')
    page.locator('#layers-button').click()
    page.locator('#atlas-storage summary').click()
    page.locator('#storage-save').wait_for(state='visible')
    page.wait_for_function("!document.querySelector('#storage-save').disabled")
    page.locator('#storage-save').scroll_into_view_if_needed()
    page.screenshot(path=folder/'storage.jpg', quality=92, scale='css')
    if complete:
        page.locator('#storage-save').click()
        page.wait_for_function("document.querySelector('#storage-save').textContent.startsWith('Pausar')")
        page.locator('#storage-save').click()
        page.wait_for_function("document.querySelector('#storage-info').textContent.includes('en pausa')")
        page.locator('#storage-save').click()
        page.wait_for_function("""document.querySelector('#storage-save').hidden||
            document.querySelector('#storage-info').textContent.includes('en pausa')&&
            !document.querySelector('#storage-clear').disabled""", timeout=420000)
        print('Download', page.locator('#storage-status').inner_text(), len(inventory()))
        assert not page.locator('#storage-save').is_visible()
    page.locator('#layers-close').click()
    last = None
    for action in ['start', 'next', 'next', 'prev']:
        page.locator('[data-castle-'+action+']:visible').first.click()
        page.wait_for_function("prev=>atlasStatus.stop&&atlasStatus.stop!==prev", arg=last)
        page.wait_for_timeout(1750)
        state = status(page)
        assert state['builds'] == first['builds'] and not state['loss'] and not state['flashes'], state
        assert state['size'] == [width*dpr, height*dpr], state
        last = state['stop']
        print('guide', last, state['size'], flush=True)
    page.screenshot(path=folder/'stop.jpg', quality=94, scale='css')
    visit('theatre')
    saved = inventory()
    required = ['/js/atlas-packed.js', '/assets/data/santa-maria-context.json', '/assets/data/theatre-plan.json',
                '/assets/data/cartography.json', '/assets/data/orthophoto.jpg']
    if touch:
        # Both profiles use the same local terrain cell at the Roman theatre.
        # Have it before disconnecting, even when the image renderer is still idle.
        tile = '/assets/territory/surface-photo/7_-2'
        assert tile + '-land.webp' in saved and any(tile + suffix in saved for suffix in ('.webp', '.half.webp'))
    for _ in range(60):
        if all(asset in saved for asset in required):
            break
        page.wait_for_timeout(500)
        saved = inventory()
    print('Saved', len(saved), 'missing', sorted(set(required)-set(saved)), flush=True)
    assert set(required).issubset(saved)
    context.set_offline(True)
    again = visit('santa-maria')
    assert token == page.evaluate("window.token") and again['size'] == first['size']
    assert again['hits'] > 0 or profile=='desktop'
    if complete:
        for destination in ['horno','pantalan-paseo','grau-vell','castle']:
            visit(destination)
        # A query string on localhost used to mask a fragment routing bug.
        page.evaluate("history.replaceState(null,'',location.pathname+location.hash)")
    # Force a new document even for a hash-only route.
    page.wait_for_timeout(1100)
    page.reload(wait_until='domcontentloaded')
    assert token != page.evaluate("window.token")
    visit('santa-maria')
    page.screenshot(path=folder/'offline.jpg', scale='css', quality=94)
    assert not errors, errors[:8]
    print('PASS offline reload, same document within visits, no splash, no WebGL loss')
    (folder/'stored.json').write_text(json.dumps(saved), encoding='utf8')


with sync_playwright() as pw:
    browser = pw.webkit.launch() if engine == 'webkit' else pw.chromium.launch(
        channel='chromium', args=['--enable-webgl', '--ignore-gpu-blocklist', '--use-angle=d3d11'])
    context = browser.new_context(viewport=dict(width=width, height=height),
                                  screen=dict(width=width, height=height),
                                  is_mobile=touch, has_touch=touch, device_scale_factor=dpr)
    context.add_init_script("""window.token=Math.random(); window.lost=window.flashes=0;
        window.addEventListener('webglcontextlost',()=>window.lost++,true);""" +
        ("""Object.defineProperty(navigator,'deviceMemory',{value:undefined});
            Object.defineProperty(navigator,'hardwareConcurrency',{value:4});""" if touch else ''))
    try:
        check()
    finally:
        browser.close()
