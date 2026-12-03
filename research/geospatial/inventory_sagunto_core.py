"""Generate a per-record review queue in deterministic, line-oriented TSV."""
from collections import Counter
import csv
from pathlib import Path
from audit_sagunto_core import document

ROOT = Path(__file__).resolve().parents[2]

def intersects(a, b, rect):
    """Clip a segment; omit point-only contacts."""
    x0,z0,x1,z1 = rect
    dx,dz = b[0]-a[0], b[1]-a[1]
    if dx == dz == 0:
        return False
    lo,hi = 0.,1.
    for p,q in [(-dx,a[0]-x0),(dx,x1-a[0]),(-dz,a[1]-z0),(dz,z1-a[1])]:
        if p == 0:
            if q < 0:
                return False
        elif p < 0:
            lo = max(lo,q/p)
        else:
            hi = min(hi,q/p)
        if lo >= hi:
            return False
    return True

def write(path, fields, rows):
    with path.open('w',encoding='utf-8',newline='') as f:
        out=csv.writer(f,delimiter='\t',lineterminator='\n')
        out.writerow(fields)
        out.writerows(sorted(rows))

def main():
    assets=ROOT/'dist/assets'
    docs=ROOT/'docs/sagunto-miniatura'
    plan=document(ROOT/'research/geospatial/sagunto-core-zones.json')
    world=document(assets/'territory/world.json')
    assert all(world[k]==plan[p] for k,p in [('crs','crs'),('origin','origin'),('sectorSize','sector_size_m')])
    s=plan['sector_size_m']
    zones={(x,z):zone['id'] for zone in plan['zones'] for x in zone['sector_columns'] for z in zone['sector_rows']}
    x0,z0,x1,z1=plan['bounds_xz']
    assert set(zones)=={(x,z) for x in range(x0//s,x1//s) for z in range(z0//s,z1//s)}
    roofs=[]; ways=set(); building_ids=set()
    for rec in world['sectors']:
        x,z=map(int,rec['id'].split('_'))
        if (x,z) not in zones:
            continue
        for b in document(assets/'territory'/rec['url'])['buildings']:
            bid=b['id']
            if bid in building_ids:
                raise ValueError(f'duplicate building part: {bid}')
            building_ids.add(bid)
            roofs.append((zones[x,z],rec['id'],bid,b.get('usage',''),b.get('heightSource','unknown'),b.get('roofColor') or '-'))
    for t in document(assets/'network/index.json')['tiles']:
        l,h,r,d=t['bounds']
        if l>=x1 or r<=x0 or h>=z1 or d<=z0:
            continue
        data=document(assets/'network'/t['url'])
        for mode in ('roads','rail'):
            for w in data[mode]:
                points=w['points']
                for (x,z),zone in zones.items():
                    rect=(x*s,z*s,(x+1)*s,(z+1)*s)
                    if any(intersects(a,b,rect) for a,b in zip(points,points[1:])):
                        ways.add((zone,f'{x}_{z}',mode,str(w.get('osm',w['id'])),str(w['id']),w.get('name') or '',w['kind'],'yes' if w.get('bridge') else 'no'))
    write(docs/'inventario-partes.tsv',('zona','sector','parte_atlas','uso_base','fuente_altura_base','color_cubierta_base'),roofs)
    write(docs/'inventario-red.tsv',('zona','sector','red','id_fuente','id_tramo','nombre_si_disponible','tipo','puente_etiquetado'),ways)
    print(f'{len(zones)} sectores; {len(roofs)} partes; {len(ways)} relaciones tramo-sector; {len({(r[2],r[3]) for r in ways})} IDs de vía originales')
    print(Counter(r[0] for r in roofs)); print(Counter(r[0] for r in ways))

if __name__=='__main__':
    main()
