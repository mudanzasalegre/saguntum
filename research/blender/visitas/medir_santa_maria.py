"""Prepare Santa María V32 measurements. Run in system Python, before Blender.

Inputs: CNIG public LAZ, local plan and context JSON. No runtime edits.
The half-metre erosion is applied to individual cadastral bodies. All points
in the fixed evaluation windows, including mixed returns, remain in the QA.
"""
from pathlib import Path
import argparse
import hashlib
import json
import sys
import numpy as np
from pyproj import Transformer
import shapely
from shapely.geometry import Polygon

ROOT = Path(__file__).resolve().parents[3]
TMP = ROOT / 'research' / 'qa-integracion'
sys.path.append(str(TMP / 'libs'))
import laspy

ORIGIN = np.array([733354.5363769531, 4395673.325500488, 59.323028564453125])
# Basis read from the two edges of the V31 terrace, not the web camera yaw.
ANGLE = 1.204754201433294
C, S = np.cos(ANGLE), np.sin(ANGLE)
BASIS = np.array([[C, S, 0], [S, -C, 0], [0, 0, 1]])
PROJ = Transformer.from_crs(4326, 25830, always_xy=True)

def read_json(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def shape(coords):
    return Polygon(np.array(PROJ.transform(*np.array(coords).T)).T - ORIGIN[:2])

def stats(x):
    return dict(n=len(x), rms=float(np.sqrt((x*x).mean())),
                median=float(np.median(x)), p95abs=float(np.quantile(np.abs(x), .95)))

def train(points, axes, seed):
    # Reserve spatially distributed observations before the regression.
    n = len(points)
    assert n >= 8
    test = np.zeros(n, bool)
    test[np.random.default_rng(seed).permutation(n)[:max(3, round(.22*n))]] = True
    D = np.column_stack([points[:, axes], np.ones(n)])
    mask = ~test
    for _ in range(4):
        coeff = np.linalg.lstsq(D[mask], points[mask, 2], rcond=None)[0]
        residual = D @ coeff - points[:, 2]
        tol = max(.07, 4.5*np.median(np.abs(residual[mask])))
        mask = (~test) & (np.abs(residual) < tol)
        assert np.count_nonzero(mask) >= D.shape[1]+1
    coeff = np.linalg.lstsq(D[mask], points[mask, 2], rcond=None)[0]
    residual = D @ coeff - points[:, 2]
    return dict(axes=axes, coefficients=coeff.tolist(), train=stats(residual[mask]),
                excludedTraining=int((~mask & ~test).sum()), holdout=stats(residual[test]),
                all=stats(residual), testIndices=np.flatnonzero(test).tolist())

# x spans transverse to the nave, t points to the apse. These rectangles
# select observed clusters. The bounding edges are not surveyed wall faces.
# name, xlo, xhi, tlo, thi, hlo, hhi, fit axis, footprint for the projection
BANDS = [
    ('spur-N1', 14.88, 19.56, -16.8, -14.8, 14.95, 15.7, 0, [14.82,19.53,-16.53,-15.10]),
    ('spur-N2', 14.88, 19.56, -4.6, -2.7, 14.95, 15.7, 0, [14.82,19.53,-4.18,-2.96]),
    ('spur-S1', -22.15,-17.10,-17,-15.35,15.10,15.8,0,[-22.03,-17.02,-16.89,-15.59]),
    ('spur-S2', -22.15,-17.10,-5.1,-3.3,15.1,15.8,0,[-22.03,-17.02,-4.74,-3.70]),
    ('spur-S3', -22.15,-17.10,6.8,8.52,15.1,15.8,0,[-22.09,-17.02,7.035,8.25]),
    ('wall-N1',13.20,14.4,-14.9,-4.55,16,16.62,1,[13.34,14.16,-15.12,-4.20]),
    ('wall-N2',13.20,14.4,-2.70,7.70,16,16.62,1,[13.23,14.06,-3.20,7.75]),
    ('wall-S1',-16.75,-15.86,-14.9,-4.55,16.05,16.67,1,[-16.65,-16.02,-15.40,-4.72]),
    ('wall-S2',-16.75,-15.86,-2.70,7.70,16.05,16.67,1,[-16.66,-16.02,-3.67,7.28]),
    ('edge-N1',18.69,19.70,-14.9,-4.55,10.05,10.68,1,[18.77,19.51,-15.12,-4.16]),
    ('edge-N2',18.69,19.70,-2.70,7.70,10.05,10.68,1,[18.68,19.42,-2.98,7.70]),
    ('edge-S1',-22.15,-21.45,-14.9,-4.55,10.08,10.65,1,[-22.04,-21.53,-15.61,-4.71]),
    ('edge-S2',-22.15,-21.45,-2.70,7.70,10.08,10.65,1,[-22.04,-21.53,-3.72,7.05]),
    ('crown-N',5.16,5.75,-14.9,7.70,22.94,23.57,1,[5.12,5.81,-15.65,8.8]),
    ('crown-S',-8.57,-8,-14.9,7.70,22.90,23.54,1,[-8.56,-7.96,-15.65,8.8]),
]
CONTEXT = ['cat-3458305YJ3935G_part3-0', 'cat-3558207YJ3935G_part4-0']

def prepare(source, destination):
    meta = read_json(ROOT/'research/blender/lidar-cnig.json')
    ref = next(x for x in meta['tiles'] if x['tile']=='733-4396')
    if hashlib.sha256(source.read_bytes()).hexdigest() != ref['sha256']:
        raise RuntimeError('Unexpected flight or source digest')
    las = laspy.read(source)
    pts = np.column_stack([np.asarray(getattr(las,j)) for j in ('x','y','z')]) - ORIGIN
    mask = (las.classification == 6) & (las.number_of_returns == 1) & (las.return_number == 1)
    mask &= (las.overlap == 0) & (las.synthetic == 0) & (las.withheld == 0)
    pts = np.unique(pts[mask & (np.abs(pts[:, :2]) < 100).all(axis=1)], axis=0)
    del las
    raw = ROOT/'dist/assets/data'
    polygon = shape(read_json(raw/'santa-maria-plan.json')['outline'])
    local = pts @ BASIS
    def select(shape, inset):
        return pts[shapely.contains_xy(shape.buffer(-inset), pts[:, 0], pts[:, 1])]
    datasets = {'temple': select(polygon, .6), 'temple_no_inset':select(polygon, 0)}
    assert len(datasets['temple']) == 6391
    records = read_json(raw/'santa-maria-context.json')['buildings']
    houses = []
    fit = {}
    for rec in records:
        p = shape(rec['coordinates'])
        q = select(p, .50)
        houses.append(q)
        if rec['id'] in CONTEXT:
            name = rec['id']
            fit[name] = train(q, [0, 1], 127 + CONTEXT.index(name))
            fit[name]['areaM2'] = float(p.area)
            datasets[name] = q
    datasets['context'] = np.vstack(houses)
    # Keep every selected position also in a broader evaluation band, before
    # applying any vertical classification, to reveal out-of-band degradation.
    for i, (name,x0,x1,z0,z1,h0,h1,axis,limits) in enumerate(BANDS):
        x,z,h = local.T
        region = (x>x0)&(x<x1)&(z>z0)&(z<z1)
        subset = region & (h>h0) & (h<h1)
        q = local[subset]
        fit[name] = train(q, [axis], 385+i)
        fit[name]['limits'] = limits
        fit[name]['cluster'] = [x0,x1,z0,z1,h0,h1]
        datasets[name] = pts[subset]
        datasets[name+'_all'] = pts[region]
    x,z,h = local.T
    south = (x>-21.49)&(x<-17.20)&(z>-3.22)&(z<6.60)
    datasets['south_deck'] = pts[south]
    fit['south_deck'] = train(local[south], [0,1], 1052)
    assert len(datasets[CONTEXT[0]])==10 and len(datasets[CONTEXT[1]])==222
    print('context',len(datasets['context']), 'temple',len(datasets['temple']))
    for k,v in fit.items():
        print(k, v['all']['n'], round(v['holdout']['rms'],4), round(v['all']['rms'],4),v['excludedTraining'])
    info = dict(citation=meta['source'], tile=ref, crs=meta['crs'], origin=ORIGIN.tolist(),
                angle=ANGLE, basis=BASIS.tolist(), fits=fit, context=CONTEXT,
                samples={k:len(v) for k,v in datasets.items()})
    destination.mkdir(parents=True,exist_ok=True)
    (destination/'sm32-input.json').write_text(json.dumps(info,indent=2,ensure_ascii=False),encoding='utf-8')
    np.savez_compressed(destination/'sm32-points.npz', **datasets)

if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('--laz',type=Path,default=Path.home()/'Downloads/PNOA_2023_VAL_733-4396_H30_NPC02.laz')
    cli.add_argument('--destination',type=Path,default=TMP/'taller')
    params = cli.parse_args()
    prepare(params.laz, params.destination)
