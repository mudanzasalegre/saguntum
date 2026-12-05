"""Index ICV portals and nearby served building parts, not certified entrances."""
import argparse
import csv
import json
from pathlib import Path
from osgeo import ogr

p = argparse.ArgumentParser(description=__doc__)
p.add_argument("portals", type=Path)
p.add_argument("streets", type=Path)
p.add_argument("tiles", type=Path, nargs="+")
p.add_argument("output", type=Path)
a = p.parse_args()
load = lambda f: json.loads(f.read_text())
def geometry(x):
    return ogr.CreateGeometryFromJson(json.dumps(x))
parts=[]
parts_seen=set()
for b in (b for file in a.tiles for b in load(file)["buildings"]):
    if not b["id"].startswith("cat-") or b["id"] in parts_seen:
        continue
    parts_seen.add(b["id"])
    rings=[[[730000+x,4395000-z] for x,z in ring]+[[730000+ring[0][0],4395000-ring[0][1]]] for ring in b["rings"]]
    g=geometry({"type":"Polygon","coordinates":rings})
    if not g.IsValid(): g=g.MakeValid()
    parts.append((b["id"],g.Boundary()))
axes={}
for f in load(a.streets)["features"]:
    m=f["properties"]
    axes.setdefault(m["id_vial"],[]).append((m["id"],geometry(f["geometry"])))
out=[]
seen=set()
for f in load(a.portals)["features"]:
    m=f["properties"]
    obj=f["geometry"]
    coords=[obj["coordinates"]] if obj["type"]=="Point" else obj["coordinates"] if obj["type"]=="MultiPoint" else []
    for e,n,*_ in coords:
        if not (732500<=e<733000 and 4395500<=n<4396000): continue
        key=(m["id"],round(e,2),round(n,2))
        if key in seen: continue
        seen.add(key)
        o=ogr.Geometry(ogr.wkbPoint);o.AddPoint_2D(e,n)
        front=sorted((x.Distance(o),i) for i,x in parts)[:2]
        same=sorted((x.Distance(o),i) for i,x in axes.get(m["id_vial"],[]))
        cell=f"{chr(65+int((e-732500)//100))}{min(5,1+int((4396000-n)//100))}"
        d1,p1=front[0];d2,p2=front[1]
        confidence="planta_lejana" if d1>4 else "varias_partes" if d2-d1<.75 else "candidato_por_cotejar"
        d_via,via=same[0] if same else (None,"")
        out.append([m["id"],m["nombre"],m["portal_label"],cell,f"{e:.2f}",f"{n:.2f}",via,f"{d_via:.2f}" if d_via is not None else "",p1,f"{d1:.2f}",p2,f"{d2:.2f}",confidence])
out.sort(key=lambda r:(r[1],r[3],float(r[4]),float(r[5]),r[0]))
with a.output.open("w") as f:
    w=csv.writer(f,delimiter="\t",lineterminator="\n")
    w.writerow(["portal_icv","via","numero","celda","e","n","eje_icv_misma_via","dist_eje_m","parte_candidata","dist_borde_m","segunda_parte","dist_segundo_borde_m","estado_asociacion"])
    w.writerows(out)
