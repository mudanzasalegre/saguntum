"""Exercise the real landscape links, overlay controls and rendered scene.

Usage: python research/mobile-atlas/landscape-navigation.py BASE OUT chromium|webkit
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

base, target, engine = sys.argv[1:4]
dest = Path(target)
dest.mkdir(exist_ok=True, parents=True)
options = {}
if engine == 'chromium':
    options = dict(channel="chromium", args=[
        '--enable-gpu', '--enable-webgl', '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader',
    ] + (['--use-angle=d3d11'] if os.name == 'nt' else []))
sizing = [(320,568), (390,844), (667,375), (844,390), (820,1180), (1440,900)]
if len(sys.argv)>4:
    sizing = [tuple(map(int, key.split('x'))) for key in sys.argv[4:]]

inspect = """() => {
 const results={},targets=document.querySelectorAll(
  '.region-switch button,#landscape-switch button,#detail-back,#editorial-hide,#landscape-step button,#landscape-select');
 for(const el of targets){
   const b=el.getBoundingClientRect();
   const hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
   results[el.id||el.dataset.region]={visible:b.width>=38&&b.height>=38&&b.top>=0&&b.bottom<=innerHeight&&!!hit&&el.contains(hit),
     size:[b.left,b.top,b.width,b.height].map(Math.round),occluder:hit?.id||hit?.className?.baseVal||hit?.className};
 }
 return {results,scroll:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight],
    stop:document.querySelector('#landscape-select').value,renderer:window.atlasStatus?.mode};
}"""
with sync_playwright() as pw:
    browser = getattr(pw, engine).launch(**options)
    report = []
    issues = []
    for w,h in sizing:
        touch = min(w,h)<900
        name = f'{engine}-{w}x{h}'
        ctx = browser.new_context(viewport=dict(width=w,height=h), has_touch=touch,
                                  is_mobile=touch and engine!='firefox', reduced_motion='reduce')
        page = ctx.new_page()
        page.on('pageerror', lambda e: issues.append((name,str(e))))
        page.set_default_timeout(12000)
        try:
            page.goto(base+'#dunas-almarda/casablanca',wait_until='domcontentloaded',timeout=65000)
            page.wait_for_function("""window.atlasStatus?.ready &&
              document.querySelector('#landscape-select')?.value==='casablanca' &&
              !document.querySelector('#loading:not(.loaded)')""",timeout=120000)
            page.wait_for_timeout(560)
            data = page.evaluate(inspect)
            report.append(data)
            page.screenshot(path=dest/(name+'.png'))
            bad = [k for k,v in data['results'].items() if not v['visible']]
            if bad or data['scroll'][:2]!=[w,h] or data['scroll'][2]>w or data['renderer']!='3d':
                issues.append((name,bad,data['scroll'],data['renderer']))
            def move(selector):
                item = page.locator('#'+selector)
                if touch: item.tap()
                else: item.click()
            def wait_stop(code):
                page.wait_for_function("""code => location.hash==='#dunas-almarda/'+code &&
                  document.querySelector('#landscape-select').value===code &&
                  document.querySelector('#landscape-focuses [aria-pressed=true]').dataset.landscapeFocus===code""",arg=code)
            move('landscape-prev')
            wait_stop('microrreserva')
            move('landscape-next')
            wait_stop('casablanca')
            page.locator('#landscape-select').select_option('pasarela')
            wait_stop('pasarela')
            move('editorial-hide')
            page.locator('#editorial-show').wait_for(state='visible')
            move('editorial-show')
            wait_stop('pasarela')
            print(name,data['renderer'],bad,data['scroll'],page.url.split('#')[-1],flush=True)
        except Exception as exc:
            issues.append((name,str(exc)[:280]))
            print(name,str(exc)[:280],flush=True)
        finally:
            ctx.close()
            (dest/'report.json').write_text(json.dumps(dict(report=report,issues=issues),indent=2),encoding='utf-8')
    browser.close()
    assert not issues, issues
