"""Lightweight alignment for local frontage details. Run after avenues.py."""
import json
from collections import defaultdict

from shapely import line_merge, union_all
from shapely.geometry import box
from avenues import ASSETS, section


def collect():
    regions = [box(2090,-1990,4840,723),box(5300,30,9760,3200),box(8700,-5840,10900,-1010)]
    source = defaultdict(list)
    for path in sorted((ASSETS/'network').glob('*.json')):
        for road in json.loads(path.read_bytes()).get('roads', []):
            if len(road['points']) < 2:
                continue
            for region in regions:
                row = section(road,region)
                if row and row.style not in ('circle','bank'):
                    source[row.style].append(row.line)
                    break
    groups = {}
    for kind,lines in sorted(source.items()):
        g = line_merge(union_all(lines,grid_size=.1)).simplify(.35)
        parts = [g] if g.geom_type=='LineString' else g.geoms
        groups[kind]=[[round(x*10) for xy in p.coords for x in xy] for p in parts if p.length>1.3]
    return groups


if __name__ == '__main__':
    out = ASSETS.parent/'js'/'frontage-axes.js'
    data = collect()
    rows = [f"  {k}:"+json.dumps(paths,separators=(',',':')) for k,paths in data.items()]
    out.write_text('// OSM · computed by research/regional-buildings/frontage_axes.py. Local decimetres.\n'
                   'export const axes={\n'+',\n'.join(rows)+'\n};\n',encoding='utf-8',newline='\n')
    print(len(data),'alignments',out.stat().st_size,'bytes')
