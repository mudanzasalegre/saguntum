"""Cross-check terrain and surface on the sector-20 B4 platform (EPSG:25830).

python research/geospatial/audit_sector20_b4.py mds5.tif mdt5.tif > b4.tsv
"""
import argparse
import json
from pathlib import Path
from statistics import median
import sys
from osgeo import gdal, ogr, osr

ROOT = Path(__file__).resolve().parents[2]


def platform():
    served = ROOT / 'dist/assets/territory/b/5_-2.json'
    obj = next(b for b in json.loads(served.read_text())['buildings']
               if b['id'] == 'osm-733198264')
    p = ogr.Geometry(ogr.wkbPolygon)
    for loop in obj['rings']:
        r = ogr.Geometry(ogr.wkbLinearRing)
        for x, z in loop:
            r.AddPoint_2D(730000 + x, 4395000 - z)
        r.CloseRings()
        p.AddGeometry(r)
    if not p.IsValid():
        raise ValueError('Invalid platform footprint')
    return p


def check_grid(dataset):
    srs = osr.SpatialReference()
    srs.ImportFromEPSG(25830)
    ref = dataset.GetSpatialRef()
    x, w, skew_x, y, skew_y, h = dataset.GetGeoTransform()
    if not ref or not ref.IsSame(srs) or skew_x or skew_y or not (w == 5 and h == -5):
        raise ValueError('Expected an aligned north-up EPSG:25830 grid at 5 m')
    return x, w, y, h


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('surface')
    parser.add_argument('terrain')
    args = parser.parse_args()
    gdal.UseExceptions()
    names = [args.surface, args.terrain]
    ds = [gdal.Open(path) for path in names]
    x, w, y, h = check_grid(ds[0])
    if check_grid(ds[1]) != (x, w, y, h) or (
            ds[0].RasterXSize, ds[0].RasterYSize) != (ds[1].RasterXSize, ds[1].RasterYSize):
        raise ValueError('Surface and terrain grids must have identical alignment and dimensions')
    bands = [d.GetRasterBand(1) for d in ds]
    footprint = platform()
    usable = footprint.Buffer(-3)
    print(f'# area={footprint.GetArea():.2f} m²; centre margin=3 m', file=sys.stderr)
    print('e\tn\tmds\tmdt\tdelta')
    left, right, bottom, top = usable.GetEnvelope()
    rows = []
    for i in range(max(0, int((top-y)/h)), min(ds[0].RasterYSize, 1+int((bottom-y)/h))):
        for j in range(max(0, int((left-x)/w)), min(ds[0].RasterXSize, 1+int((right-x)/w))):
            east, north = x+(j+.5)*w, y+(i+.5)*h
            point = ogr.Geometry(ogr.wkbPoint)
            point.AddPoint_2D(east, north)
            if not usable.Contains(point):
                continue
            values = [float(b.ReadAsArray(j, i, 1, 1)[0, 0]) for b in bands]
            if any(not (-100 < v < 1000) or v == b.GetNoDataValue() for v, b in zip(values, bands)):
                continue
            a, b = values
            rows.append((a, b, a - b))
            print(f'{east:.2f}\t{north:.2f}\t{a:.2f}\t{b:.2f}\t{a-b:.2f}')
    if not rows:
        raise ValueError('No valid samples within the platform')
    print(f'# matched={len(rows)}; median MDS/MDT/delta='
          + '/'.join(f'{median(col):g}' for col in zip(*rows)), file=sys.stderr)


if __name__ == '__main__':
    main()
