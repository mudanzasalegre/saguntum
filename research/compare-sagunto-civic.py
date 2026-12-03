"""Reproducible spot check of the actual simulator. Never publishes or modifies dist."""
import argparse
import base64
import json
import math
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--base", default="http://127.0.0.1:8467/")
parser.add_argument("--out", type=Path, required=True)
parser.add_argument("--view", help="Run only one of the named poses")
parser.add_argument("--chromium", help="Path to a local Chromium executable")
parser.add_argument("--software", action="store_true", help="SwiftShader; not a GPU signoff")
args = parser.parse_args()
endpoint = urlsplit(args.base)
if endpoint.scheme != "http" or endpoint.hostname not in {"localhost", "127.0.0.1", "::1"}:
    parser.error("Use a local HTTP server serving dist.")
args.out.mkdir(parents=True, exist_ok=True)

# World coordinates (ETRS89 / UTM 30N in the atlas's local frame).
# Repeatable comparison poses, not surveyed positions of the Commons cameras.
views = {
    "01-cierre-sur-calle": ([3394, 53.8, -724], [3393, 58, -693]),
    "02-cierre-sur-alero": ([3394, 64.0, -717], [3393, 60, -693]),
    "03-retorno-sagrari": ([3392, 55.0, -708], [3379, 56, -692]),
}
if args.view and args.view not in views:
    parser.error("Unknown pose. Choose from: " + ", ".join(views))
report = {}

def capture_hook(route):
    # SwiftShader can stall on compositor screenshots for a heavy scene.
    # This local response hook reads the actual frame before it is cleared.
    response = route.fetch(max_redirects=0)
    source = response.text()
    anchor = "    markRendered();if(ms>0)samples.push(ms);"
    if source.count(anchor) != 1:
        route.fulfill(response=response)
        return
    hook = """    window.saguntoCivicCapture = () => {window.saguntoCivicCaptureNext = true;};
    if(window.saguntoCivicCaptureNext){
      delete window.saguntoCivicCaptureNext;
      try{window.saguntoCivicResult=renderer.domElement.toDataURL('image/png');}
      catch(error){window.saguntoCivicResult={error:String(error)};}
    }
"""
    route.fulfill(response=response, body=source.replace(anchor, hook+anchor, 1))


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=args.chromium,
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] if args.software else [],
    )
    try:
        for name, (eye, target) in views.items():
            if args.view and name != args.view:
                continue
            context = browser.new_context(viewport={"width": 1080, "height": 720}, device_scale_factor=1, reduced_motion="reduce")
            page = context.new_page()
            errors = []
            if args.software:
                page.route("**/js/territory.js", capture_hook)
            page.on("pageerror", lambda error: errors.append(str(error)))
            state = json.dumps({
                "camera": {"mode": "orbit", "eye": eye, "target": target, "fov": 48, "visitPose": True},
                "selected": "plaza-mayor", "solarDate": "2026-09-22", "hour": 15, "quality": "1", "flags": {"labels": False, "cars": False, "people": False},
            })
            status = None
            try:
                page.add_init_script("localStorage.setItem('saguntum-renderer-v4','webgl2'); sessionStorage.setItem('saguntum-territorial-visit'," + json.dumps(state) + ")")
                page.goto(args.base.rstrip("/") + "/#simulador/plaza-mayor", wait_until="domcontentloaded")
                page.wait_for_function(
                    """window.territoryStatus?.selected==='plaza-mayor' &&
                    territoryStatus.heritage?.loaded.includes('plaza-mayor') &&
                    territoryStatus.heritage.contexts.some(c=>c.id==='plaza-mayor' && c.buildings>0) &&
                    territoryStatus.networkSectors>0 && territoryStatus.sectors>0 && territoryStatus.triangles>0 &&
                    territoryStatus.graphics?.active!=='2d'""", timeout=120000)
                status = page.evaluate("window.territoryStatus")
                print(f"{name}: modelo y contexto 3D cargados", flush=True)
                actual = status["camera"]["eye"]
                if math.dist(actual, eye) > 0.75 or math.dist(status["camera"]["target"], target) > 0.75 or status["camera"]["fov"] != 48:
                    raise RuntimeError(f"Camera drift: wanted {eye}/{target}, got {status['camera']}")
                if status["heritage"]["failures"]:
                    raise RuntimeError(str(status["heritage"]["failures"]))
                destination = args.out / (name + ".png")
                if args.software:
                    page.evaluate("window.saguntoCivicCapture()")
                    page.wait_for_function("window.saguntoCivicResult !== undefined", timeout=90000)
                    png = page.evaluate("window.saguntoCivicResult")
                    if not isinstance(png, str) or not png.startswith("data:image/png;base64,"):
                        raise RuntimeError(f"No rendered canvas captured: {png}")
                    destination.write_bytes(base64.b64decode(png.split(",", 1)[1], validate=True))
                else:
                    page.screenshot(path=str(destination), animations="disabled", timeout=60000)
                report[name] = {"camera": status["camera"], "graphics": status["graphics"]["backend"],
                                "triangles": status["triangles"], "softwareRequested": args.software,
                                "pageErrors": errors}
            except Exception as error:
                print(f"{name}: {error}", flush=True)
                report[name] = {"error": str(error), "pageErrors": errors,
                                "status": status}
            finally:
                context.close()
    finally:
        browser.close()
        (args.out / "qa.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
if any(r.get("error") or r["pageErrors"] for r in report.values()):
    raise SystemExit("Visual QA incomplete; read qa.json.")
