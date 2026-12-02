"""Run from repo root with Python Playwright and Chromium installed.

python research/validation-v64/mouse_drag.py editorial
Pass compatible or ligera to exercise the other Atlas presentations.
CHROMIUM_EXECUTABLE can point to an installed browser.
"""
import math
import mimetypes
import os
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright

mode = sys.argv[1] if len(sys.argv) > 1 else 'editorial'
root = Path('dist').resolve()
origin = 'http://localhost:4173/'
queries = {'editorial':'?atlas3d=seguro', 'compatible':'?atlas3d=progresivo', 'ligera':'?vista=ligera'}
selector = {'editorial':'#world > canvas', 'compatible':'#sim-world > canvas', 'ligera':'.model-stage canvas'}[mode]


def serve(route):
    path = (root / (unquote(urlsplit(route.request.url).path).lstrip('/') or 'index.html')).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        route.fulfill(status=404, body='')
        return
    if path == root/'js/app.js':
        # Observe the normal camera without exporting it to production.
        route.fulfill(content_type='text/javascript', body=path.read_text() + """
window.testPose=()=>({eye:camera.position.toArray(),target:controls.target.toArray()});
""")
    else:
        route.fulfill(path=str(path), content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,
        args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
    context = browser.new_context(viewport={'width':1000,'height':720}, reduced_motion='reduce')
    context.route(origin+'**', serve)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.goto(origin+queries[mode]+'#castle/antiquarium-sala', wait_until='domcontentloaded')
    canvas = page.locator(selector)
    canvas.wait_for(state='visible', timeout=120000)
    if mode == 'editorial':
        page.wait_for_function("()=>window.atlasStatus?.ready && atlasStatus.stop==='antiquarium-sala' && document.querySelector('#loading.loaded')", timeout=180000)
        hide = page.locator('#editorial-hide')
        if hide.is_visible():
            hide.click()
    elif mode == 'compatible':
        page.wait_for_function("()=>window.territoryStatus?.ready && territoryStatus.navigation?.mode==='orbit'", timeout=120000)

        # The compatible renderer flies from the regional overview into the room.
        page.wait_for_function("()=>{const n=territoryStatus.navigation; return n.visitPose && n.fov===61 && Math.hypot(...n.eye.map((v,i)=>v-n.target[i]))<30}", timeout=180000)

    def settle():
        page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))))')

    def pose():
        if mode == 'editorial':
            return page.evaluate('testPose()')
        if mode == 'compatible':
            return page.evaluate('territoryStatus.navigation')
        return canvas.evaluate('c=>c.toDataURL()')

    def canvas_point():
        return canvas.evaluate("""el=>{
            const r=el.getBoundingClientRect();
            for (const x of [.53,.60,.68,.75,.48,.34])
              for (const y of [.48,.57,.64,.41,.31])
                if (document.elementFromPoint(r.x+x*r.width,r.y+y*r.height)===el)
                  return [r.x+x*r.width,r.y+y*r.height];
            throw Error('No accessible drag start on the canvas');
        }""")

    def drag(dx,dy, button='left'):
        canvas.scroll_into_view_if_needed()
        x,y=canvas_point()
        page.mouse.move(x,y)
        page.mouse.down(button=button)
        page.mouse.move(x+dx,y+dy,steps=5)
        page.mouse.up(button=button)
        settle()

    def same_eye(a,b):
        assert math.dist(a['eye'],b['eye'])<1e-5,(a,b)

    select = page.get_by_label('Arrastre del ratón',exact=True)
    assert select.input_value()=='orbit'
    def set_drag_mode(value):
        if mode=='editorial':
            if not select.is_visible():
                page.locator('#look-pad summary').click()
        elif mode=='compatible':
            page.locator('#sim-settings-open').click()
            if not select.is_visible():
                page.locator('#sim-navigation > summary').click()
        select.select_option(value)
        if mode=='compatible':
            page.locator('#sim-settings [data-close]').click()
        elif mode=='editorial':
            page.locator('#look-pad summary').click()

    set_drag_mode('look')
    settle()
    before = pose()
    drag(67,-32)
    after = pose()
    if mode != 'ligera':
        same_eye(before,after)
        assert math.dist(before['target'],after['target'])>.1
        assert after['target'][1]>before['target'][1]
        assert abs(math.dist(before['eye'],before['target'])-math.dist(after['eye'],after['target']))<1e-6
        page.mouse.move(490,400,steps=3)
        settle()
        stopped=pose()
        same_eye(after,stopped)
        assert math.dist(after['target'],stopped['target'])<1e-5
        # A separate left drag downward can reverse pitch after the release.
        drag(-67,32)
        restored=pose()
        same_eye(before,restored)
        assert math.dist(before['target'],restored['target'])<1e-5
    else:
        assert after!=before
    set_drag_mode('orbit')
    settle()
    before=pose()
    drag(80,-45)
    after=pose()
    if mode!='ligera':
        assert math.dist(before['eye'],after['eye'])>.1,(before,after)
        assert math.dist(before['target'],after['target'])<1e-5,(before,after)
    else:
        assert after!=before
    assert not errors,errors
    print(mode,'— left drag in place, release, and orbital drag verified.',flush=True)
    browser.close()
