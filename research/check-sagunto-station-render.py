"""Render the existing Atlas locally; the capture hook is not shipped to visitors."""
import argparse, base64, json
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('out',type=Path)
parser.add_argument('--chromium')
args=parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=args.chromium,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-sandbox'])
    p=browser.new_page(viewport={'width':1050,'height':750},reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    def capture(route):
        response=route.fetch()
        js=response.text()
        hook="""if(window.sagCapture){
 const spec=window.sagCapture;window.sagCapture=null;
 const [lon,lat,raise,tLon,tLat,tRaise]=spec;
 const eye=project(lon,lat),target=project(tLon,tLat);
 animation=null; camera.position.set(eye.x,terrain.meshHeightAt(eye.x,eye.z)+raise,eye.z);
 controls.target.set(target.x,terrain.meshHeightAt(target.x,target.z)+tRaise,target.z);
 camera.fov=52;camera.updateProjectionMatrix();controls.update();
 renderer.render(scene,camera);
 window.sagFrame=renderer.domElement.toDataURL('image/png');
}"""
        marker='renderer.render(scene,camera);if(!phoneDetail'
        assert js.count(marker)==1
        route.fulfill(response=response,body=js.replace(marker,hook+marker))
    p.route('**/js/app.js',capture)
    p.goto('http://127.0.0.1:8467/#salvador',wait_until='domcontentloaded')
    p.wait_for_function('window.atlasStatus?.graphics?.triangleCount > 0',timeout=150000)
    stats=p.evaluate('({graphics:atlasStatus.graphics,station:atlasStatus.saguntoStation})')
    assert stats['station']['visible'] and stats['station']['stationParts']==6,stats
    assert stats['station']['railSegments']>0 and stats['station']['bridgeSegments']>0,stats
    for name,pose in {
        'corredor-aereo':[-.2737,39.67725,174,-.27165,39.6758,0],
        'fachada-estacio':[-.27207,39.67584,5.6,-.27156,39.67577,3.8],
        'sendra-pasarela':[-.27231,39.67694,68,-.2715,39.67633,1.8],
    }.items():
        p.evaluate('(pose)=>{window.sagFrame=null;window.sagCapture=pose}',pose)
        p.wait_for_function('window.sagFrame?.startsWith("data:image/png;base64,")',timeout=70000)
        data=p.evaluate('window.sagFrame').split(',',1)[1]
        (args.out/(name+'.png')).write_bytes(base64.b64decode(data))
    assert not errors,errors
    (args.out/'qa-atlas.json').write_text(json.dumps({'graphics':stats,'errors':errors},indent=2))
    browser.close()
