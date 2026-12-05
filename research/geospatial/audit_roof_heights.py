"""Audit roof heights on a ground-normalized, building-only ICV MDSnE raster.

The raster is historical evidence, not a command to alter the 3D model.
Input territorial tiles use EPSG:25830 offset x=E-730000, z=4395000-N.
"""
import argparse
import csv
import json
import math
import statistics
import sys
from pathlib import Path
from osgeo import gdal, ogr, osr

gdal.UseExceptions()
ogr.UseExceptions()
p = argparse.ArgumentParser(description=__doc__)
p.add_argument("raster", type=Path)
p.add_argument("tiles", nargs="+", type=Path)
p.add_argument("--prefix", default="")
p.add_argument("--margin", type=float, default=0.0, help="Increase the centre-to-boundary safety margin in metres")
args = p.parse_args()
ds = gdal.Open(str(args.raster))
crs = osr.SpatialReference()
crs.ImportFromEPSG(25830)
if not ds.GetSpatialRef().IsSame(crs):
    raise SystemExit("Required: EPSG:25830")
x0, dx, rx, y0, ry, dy = ds.GetGeoTransform()
if rx or ry or dx <= 0 or dy >= 0:
    raise SystemExit("Required: north-up metric raster")
band = ds.GetRasterBand(1)
pixels = band.ReadAsArray()
nodata = band.GetNoDataValue()
valid = band.GetMaskBand().ReadAsArray()
margin = max(args.margin, math.hypot(dx, dy) / 2)
out = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
out.writerow(("part", "model_m", "model_source", "fully_inside_cells", "valid_cells", "zero_cells", "min_m", "median_m", "max_m", "model_minus_median_m"))
seen = set()
for file in args.tiles:
    for building in json.loads(file.read_text())["buildings"]:
        label = building["id"]
        if not label.startswith(args.prefix) or label in seen:
            continue
        shape = ogr.Geometry(ogr.wkbPolygon)
        for outline in building["rings"]:
            ring = ogr.Geometry(ogr.wkbLinearRing)
            for x, z in outline:
                ring.AddPoint_2D(730000+x, 4395000-z)
            ring.CloseRings()
            shape.AddGeometry(ring)
        if not shape.IsValid():
            continue
        left,right,south,north = shape.GetEnvelope()
        if right<=x0 or left>=x0+dx*ds.RasterXSize or north<=y0+dy*ds.RasterYSize or south>=y0:
            continue
        seen.add(label)
        boundary=shape.Boundary()
        count=0
        values=[]
        for row in range(max(0,math.floor((north-y0)/dy)),min(ds.RasterYSize,math.ceil((south-y0)/dy))):
            for col in range(max(0,math.floor((left-x0)/dx)),min(ds.RasterXSize,math.ceil((right-x0)/dx))):
                point=ogr.Geometry(ogr.wkbPoint)
                point.AddPoint_2D(x0+(col+.5)*dx,y0+(row+.5)*dy)
                if not shape.Contains(point) or boundary.Distance(point)<margin:
                    continue
                count+=1
                value=float(pixels[row,col])
                if valid[row,col] and math.isfinite(value) and value!=nodata:
                    values.append(value)
        med=statistics.median(values) if values else None
        height=building.get("height")
        fmt=lambda n:"" if n is None else f"{n:.2f}"
        out.writerow((label,fmt(height),building.get("heightSource",""),count,len(values),sum(v==0 for v in values),
                      fmt(min(values) if values else None),fmt(med),fmt(max(values) if values else None),
                      fmt(height-med if height is not None and med is not None else None)))
