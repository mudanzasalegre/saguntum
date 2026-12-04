"""Compare a TSV of profiles in EPSG:25830 against local source rasters."""
import argparse
import csv
import json
import sys
import subprocess
from collections import defaultdict
from pathlib import Path
from statistics import median

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('points',type=Path)
p.add_argument('rasters',type=Path,nargs='+')
args=p.parse_args()
with args.points.open() as f:
 rows=list(csv.DictReader(f,delimiter='\t'))
if not rows:
 raise SystemExit("No hay puntos para muestrear.")
per=defaultdict(list)
for row in rows:
 per[row['perfil']].append(row)
for src in args.rasters:
 metadata=json.loads(subprocess.check_output(['gdalinfo','-json',str(src)],text=True))
 if not metadata.get('coordinateSystem',{}).get('wkt','').strip().endswith('ID["EPSG",25830]]'):
  raise SystemExit(f'{src}: se requiere EPSG:25830.')
 nodata=metadata['bands'][0].get('noDataValue')
 vals=subprocess.run(['gdallocationinfo','-geoloc','-valonly',str(src)],
                      text=True,input=''.join(f"{r['e']} {r['n']}\n" for r in rows),
                      capture_output=True,check=True)
 lines=vals.stdout.splitlines()
 if len(lines)!=len(rows):
  raise RuntimeError(f'{src}: expected {len(rows)} samples, got {len(lines)}')
 for row,line in zip(rows,lines):
  val=float(line) if line.strip() else None
  row[src.stem]=round(val,3) if val is not None and val!=nodata and -100<val<1300 else ''
for label,data in per.items():
 for src in args.rasters:
  delta=[r[src.stem]-float(r['modelo']) for r in data if r[src.stem]!='']
  if delta:
   print(f'{label:14} {src.stem:12} {len(delta):3}/{len(data):3} med {median(delta):+.2f} min {min(delta):+.2f} max {max(delta):+.2f}',file=sys.stderr)
writer=csv.DictWriter(sys.stdout, fieldnames=rows[0].keys(),delimiter='\t')
writer.writeheader()
writer.writerows(rows)
