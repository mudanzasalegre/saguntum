"""Verifica los grupos altos y sus centros a partir del fichero de CNIG."""
from pathlib import Path
import math
import json
import numpy as np
from pyproj import Transformer

here = Path(__file__).resolve().parent
raw = np.load(here.parent/'qa-integracion/ciudad/nubes/733-4396.npy', mmap_mode='r')
mask = ((raw['x']>3200000)&(raw['x']<3280000)&(raw['z']>-590000)&
        (raw['z']<-548000)&(raw['c']==5))
cloud = raw[mask]
geo = Transformer.from_crs(25830, 4326, always_xy=True)
a, b = geo.transform(cloud['x']*.001+730000, 4395000-cloud['z']*.001)
x, z = (a+.278)*111320*math.cos(math.radians(39.679)), (39.679-b)*111320
h = cloud['y']*.001
groups = json.loads((here/'calvari-copas.json').read_text(encoding='utf8'))
for seed, i, u, v, radius, p70, count, high, p98 in groups:
    selected = (np.hypot(x-u, z-v)<=radius) & (h>=p70-1e-6)
    assert selected.sum()==high, (i, int(selected.sum()))
    upper = np.sort(h[selected])
    tip = np.interp(.98*(count-1), np.arange(count-high,count), upper)
    median = np.array([np.median(x[selected]), np.median(z[selected])])
    assert np.linalg.norm(median-[u,v])<.0001, (i, median)
    assert abs(p98-tip)<.00001
    print(i, high, median.round(4), round(tip,4))
