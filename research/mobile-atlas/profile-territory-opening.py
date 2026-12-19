#!/usr/bin/env python3
"""Measure a frozen local dist with real WebKit Resource Timing. Defaults to explicit 2D, no GPU context.
Set SAGUNTUM_WEBKIT_EXECUTABLE for a preinstalled WebKit. pip install playwright (or use the repo QA environment).
"""
import argparse
import asyncio
import json
import mimetypes
import os
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urlsplit
from playwright.async_api import async_playwright

ORIGIN = "https://saguntum-opening-fixture.invalid"
ASSET = "assets/data/"
FIRST_HEAVY = ("castle-visit", "theatre-visit", "theatre-plan")
COMPANIONS = ("juderia", "berenguer", "sangre", "salvador", "museo", "portic", "domus", "circo", "forum-plaza", "necropolis", "calvario")
MARKS = (
    ("const start=performance.now(),brand=", "sg:territory-open", "before"),
    ("const status={ready:false,", "sg:territory-ui", "before"),
    ("if(wantsPlan()){status.graphics=", "sg:catalogue-ready", "before"),
    ("await buildings.ready;status.ready=true", "sg:ready-for-first-frame", "after-buildings"),
    ("markRendered();if(ms>0)", "sg:first-3d-render-return", "before-first"),
    ("map.draw(focus2D,focus2D,{x:0,z:-1});window.addEventListener", "sg:plan-drawn", "after-map"),
)
INIT = """() => {
  performance.setResourceTimingBufferSize(4000);
  window.__openingLongTasks = [];
  if (PerformanceObserver.supportedEntryTypes.includes('longtask'))
    new PerformanceObserver(e=>window.__openingLongTasks.push(...e.getEntries().map(x=>[x.startTime,x.duration]))).observe({type:'longtask',buffered:true});
  if (new URL(location.href).searchParams.get('vista')==='plano') {
    window.__openingDisallowedContext=[];
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args) {
      if (/^(webgl|experimental-webgl|webgpu)/.test(type)) {window.__openingDisallowedContext.push(type);return null;}
      return get.call(this,type,...args);
    };
  }
}"""

def instrument(code):
    for needle, label, how in MARKS:
        if code.count(needle) != 1:
            raise ValueError(f"No se puede identificar de forma única el punto de medida {label}")
        mark = f'performance.mark("{label}");'
        if how == "after-buildings":
            code = code.replace(needle, needle.replace("await buildings.ready;", "await buildings.ready;" + mark))
        elif how == "after-map":
            code = code.replace(needle, needle.replace(";window", ";" + mark + "window"))
        elif how == "before-first":
            code = code.replace(needle, "if(!window.__openingFirst3D){window.__openingFirst3D=true;" + mark + "}" + needle)
        else:
            code = code.replace(needle, mark + needle)
    return code

def path_of(url):
    return unquote(urlsplit(url).path or "/").lstrip("/") or "index.html"

def editorial(name):
    return name.startswith(ASSET) and name.endswith(".json")

def files(group):
    return {ASSET + name + ".json" for name in group}

async def run(browser, dist, args, frontend, route, treatment, run_id):
    mobile = args.viewport == "phone"
    dimensions = {"width": 375, "height": 664} if mobile else {"width": 1440, "height": 900}
    context = await browser.new_context(viewport=dimensions, device_scale_factor=3 if mobile else 1,
        is_mobile=mobile, has_touch=mobile, reduced_motion="reduce", service_workers="block")
    page = await context.new_page()
    await context.add_init_script(f"({INIT})()")
    held = files(FIRST_HEAVY + (COMPANIONS if args.companion_contract else ()))
    errors, unexpected, blocked, attempted = [], [], [], []
    visited = Counter()
    async def serve(r):
        if urlsplit(r.request.url).netloc != urlsplit(ORIGIN).netloc:
            blocked.append(r.request.url)
            return await r.abort()
        name = path_of(r.request.url)
        visited[name] += 1
        overlay = args.overlay if args.overlay and (args.overlay / name).is_file() else dist
        file = (overlay / name).resolve()
        if not file.is_relative_to(overlay):
            return await r.abort()
        if not file.is_file():
            unexpected.append(name)
            return await r.fulfill(status=404, body="")
        if name in held:
            attempted.append(name)
            if treatment == "503":
                return await r.fulfill(status=503, content_type="application/json", body='{"fixture":true}')
            if treatment == "delay":
                await asyncio.sleep(args.delay_ms/1000)
        content_type = "application/gzip" if name.endswith(".gz") else mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        if name == "js/territory.js":
            return await r.fulfill(status=200, content_type=content_type, body=instrument(file.read_text()))
        await r.fulfill(status=200, content_type=content_type, path=str(file))
    await context.route("**/*", serve)
    page.on("pageerror", lambda error: errors.append(str(error)))
    view = "" if args.real_3d else "vista=plano"
    if frontend == "atlas":
        view = "&".join(filter(None, ["atlas3d=progresivo", view]))
    fragment = "/".join(filter(None, ["simulador" if frontend == "sim" else "", route]))
    url = f"{ORIGIN}/" + ("?" + view if view else "") + ("#" + fragment if fragment else "")
    timed_out = None
    try:
        await page.goto(url, wait_until="domcontentloaded", timeout=25000)
        end = "sg:first-3d-render-return" if args.real_3d else "sg:plan-drawn"
        await page.wait_for_function(
            """end=>performance.getEntriesByName(end).length||
                    [...document.querySelectorAll('#sim-status,#loading-status')].some(s=>s.textContent.includes('No se pudo abrir'))""",
            arg=end, timeout=60000 if args.real_3d else 20000)
        record = await page.evaluate("""() => {
          const s=window.territoryStatus;
          return {url:location.href,
            marks:Object.fromEntries(performance.getEntriesByType('mark').filter(x=>x.name.startsWith('sg:')).map(x=>[x.name,x.startTime])),
            resources:performance.getEntriesByType('resource').map(e=>({path:new URL(e.name).pathname.slice(1),kind:e.initiatorType,start:e.startTime,end:e.responseEnd,transfer:e.transferSize,encoded:e.encodedBodySize,decoded:e.decodedBodySize})),
            longtasks:window.__openingLongTasks,
            longtaskSupported:PerformanceObserver.supportedEntryTypes.includes('longtask'),
            status:s?{ready:s.ready,mode:s.mode,selected:s.selected,stop:s.stop,backend:s.graphics?.active,issues:s.registryIssues}:null,
            planWebGLRequests:window.__openingDisallowedContext,
            label:document.querySelector('#sim-status,#loading-status')?.textContent,
            articles:document.querySelector('#sim-location:not([hidden]) h2')?.textContent,
            selectedOption:document.getElementById('sim-stop')?.value,
            links:[...document.querySelectorAll('#sim-stop-related:not([hidden]) a')].map(a=>[a.hash,a.textContent])
          };
        }""")
    except Exception as error:
        record = {}
        timed_out = str(error)
    finally:
        await context.close()
    record.update(frontend=frontend, route=route, treatment=treatment, trial=run_id,
                  errors=errors, unexpected=unexpected, blockedExternal=blocked, heavyAttempts=sorted(set(attempted)),
                  fixtureFileRequests=dict(visited), exception=timed_out)
    marks=record.get("marks",{})
    gate=marks.get("sg:catalogue-ready")
    frame=marks.get(end)
    resources=record.get("resources",[])
    completed=[x for x in resources if editorial(x["path"]) and gate is not None and x["end"]<=gate]
    before_frame=[x for x in resources if editorial(x["path"]) and frame is not None and x["start"]<frame]
    record["eagerEditorial"]={
      "files":sorted(set(x["path"] for x in completed)),
      # route.fulfill may report zeros in WebKit. Label physical file sizes as
      # such; real transfer metrics need HTTP response encoding measured separately.
      "reportedResourceTimingDecodedBytes":sum(x["decoded"] for x in completed),
      "reportedResourceTimingTransferBytes":sum(x["transfer"] for x in completed),
      "localFileBytes":sum((dist/path).stat().st_size for path in {x["path"] for x in completed}),
      "dataStartedBeforeFrame":sorted(set(x["path"] for x in before_frame)),
    }
    # Contract only for a later candidate: keep the test explicit until implementation.
    if not args.real_3d and record.get("marks"):
        assert record.get("planWebGLRequests")==[],record.get("planWebGLRequests")
    if args.expect_lazy:
        assert not timed_out and not errors and not unexpected, (record["exception"],errors,unexpected)
        assert frame is not None and record["status"]["ready"], record
        if treatment == "503" and route in ("atlas","", "santa-maria/santa-maria-reloj","juderia/juderia-berenguer"):
            assert not record["heavyAttempts"], record["heavyAttempts"]
        if route in ("theatre/teatro-conjunto","castle/foro"):
            assert record["status"]["selected"] + "/" + record["status"]["stop"] == route
        if route == "juderia/juderia-berenguer":
            assert any(row[0].endswith("berenguer/berenguer-patio-arcos") for row in record["links"]), record["links"]
    return record

async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path("dist"))
    parser.add_argument("--out", type=Path)
    parser.add_argument("--overlay", type=Path)
    parser.add_argument("--front", action="append", choices=["atlas","sim"])
    parser.add_argument("--route", action="append")
    parser.add_argument("--treatment", action="append", choices=["clear","503","delay"])
    parser.add_argument("--repeat", type=int, default=1)
    parser.add_argument("--delay-ms", type=int, default=450)
    parser.add_argument("--viewport", choices=["phone","desktop"], default="phone")
    parser.add_argument("--companion-contract", action="store_true")
    parser.add_argument("--expect-lazy", action="store_true")
    parser.add_argument("--real-3d", action="store_true", help="Uses real WebGL/WebGPU and requires a separate renderer turn.")
    args = parser.parse_args()
    args.dist=args.dist.resolve()
    if args.overlay:
        args.overlay=args.overlay.resolve()
    cases=[(front, route, treatment) for front in (args.front or ["atlas","sim"])
           for route in (args.route or [""]) for treatment in (args.treatment or ["clear","503","delay"])]
    rows=[]
    async with async_playwright() as pw:
        browser=await pw.webkit.launch(executable_path=os.environ.get("SAGUNTUM_WEBKIT_EXECUTABLE"))
        try:
            for i in range(args.repeat):
                for front,route,treatment in (cases if i%2==0 else list(reversed(cases))):
                    r=await run(browser,args.dist,args,front,route,treatment,i)
                    rows.append(r)
                    if args.out:
                        args.out.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
        finally:
            await browser.close()
    compact=[{k:r[k] for k in ("frontend","route","treatment","trial","marks","status","heavyAttempts","errors","exception") if k in r} for r in rows]
    print(json.dumps(compact,ensure_ascii=False,indent=2))

if __name__=="__main__":
    asyncio.run(main())
