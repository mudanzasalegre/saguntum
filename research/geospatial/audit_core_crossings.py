"""Inventory every bridge-tagged source way in the Sagunto nucleus working box."""
import json
from pathlib import Path
from collections import defaultdict

root=Path(__file__).resolve().parents[2]
bounds=json.loads((root/'research/geospatial/sagunto-core-zones.json').read_text())['bounds_xz']
directory=root/'dist/assets/network'
def inside(p):
    return bounds[0]<=p[0]<=bounds[2] and bounds[1]<=p[1]<=bounds[3]
sources=defaultdict(list)
for filename in sorted(directory.glob('*.json')):
    tile=json.loads(filename.read_text())
    for category in ('roads','rail'):
        for item in tile.get(category,[]):
            if item.get('bridge') and any(inside(p) for p in item['points']):
                key=(category,str(item.get('osm',item['id'])))
                sources[key].append({'tile':filename.stem,'record':str(item['id']),'points':item['points'],
                    'deck':item.get('deck'),'kind':item['kind'],'name':item.get('name')})
source_groups=[
 ('palancia-sant-cristofol','Sant Cristòfol–Barranc de l’Arquet','official-map',['87554149','1093754832']),
 ('palancia-torres-torres','Torres Torres–Agermanats','official-map',['163690312']),
 ('palancia-bru-vidal','Cronista Santiago Bru i Vidal','official-map',['180732779','180732782']),
 ('palancia-emili-llueca','Cronista Emili Llueca','official-map',['87552066','1124952339']),
 ('palancia-east-road','Cruce vial oriental del Palancia','map-only',['78330505','1232742061']),
 ('palancia-east-rail','Vías paralelas sobre el Palancia','aerial-map',['144777742','144777743']),
 ('estacio-pasarela','Pasarela ferroviaria de la estación','aerial-map',['419848193']),
 ('estacio-rolls','Av. dels Rolls, paso ferroviario y rampas','map-only',['78343317','568370115','568370114','78343272','78343336','1209036673']),
]
remaining=dict(sources)
groups=[]
for key,label,confidence,ids in source_groups:
    ways=[{'way':way,'network':net,'segments':remaining.pop((net,way))}
          for net,way in sorted(sources) if way in ids]
    assert len(ways)==len(ids),(key,ways)
    groups.append({'id':key,'label':label,'evidence':confidence,'ways':ways})
unmatched=[{'way':way,'network':net,'segments':segments} for (net,way),segments in sorted(remaining.items())]
paths=sum(len(v) for v in sources.values())
output={'scope':'Solo caja de auditoría de Sagunto núcleo. No incluye todo el término municipal ni pretende certificar estructuras físicas.',
        'coordinates':'EPSG:25830 en marco local x=easting−730000, z=4395000−northing','bounds':bounds,
        'sources':'OpenStreetMap contributors ODbL 1.0; rasantes de escena estimadas.',
        'counts':{'way_ids':len(sources),'tiled_records':paths,'identified_crossing_groups':len(groups),'unmatched_way_ids':len(unmatched)},
        'groups':groups,'unmatched':unmatched}
(root/'docs/sagunto-miniatura/cruces-nucleo.json').write_text(json.dumps(output,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(output['counts']))
