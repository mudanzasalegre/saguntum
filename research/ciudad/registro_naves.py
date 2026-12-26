"""Verify simplified aerial footprints against primary cadastral geometry."""
from cnig import *
from shapely.geometry import Polygon
def aerial_registrations(rows):
    by_id={r['id']:r for r in rows}
    saved={}
    for name in ('skyline','municipio','sagunto','puerto'):
        world=load(TERRITORY/'aerial-buildings'/(name+'.bin'))
        for sector,values in world.items():
            pos=np.array(list(map(int,sector.split('_'))))*500
            for record in values:
                uid='cat-'+record[0]
                if uid not in by_id:continue
                meta=by_id[uid]
                model=meta['model']
                if model[8] or meta['folds'] or abs(meta['peak']-meta['low'])>.08:continue
                loops=[np.asarray(r).reshape((-1,2))*.5+pos for r in record[4]]
                poly=Polygon(loops[0],loops[1:])
                if not poly.is_valid or poly.area<1000:continue
                bounds=np.asarray(poly.bounds).reshape((2,2))
                centre=bounds.mean(0);span=bounds[1]-bounds[0]
                diff=np.linalg.norm(centre-meta['xy'])
                if diff<.92 or diff>5:continue
                b=next(c for c in load(TERRITORY/'b'/(meta['sector']+'.json'))['buildings'] if c['id']==uid)
                reference=Polygon(b['rings'][0],b['rings'][1:])
                iou=poly.intersection(reference).area/poly.union(reference).area
                if iou<.945 or poly.hausdorff_distance(reference)>6.25:continue
                saved[uid]=[*np.rint(centre*100).astype(int).tolist(),*np.rint(span*10).astype(int).tolist()]
                print(uid,name,saved[uid],round(iou,4))
    return dict(sorted(saved.items()))
