"""Trace the bright north roof edge on three official WMS cells; does not locate the lower rim."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter1d

repo, images = Path(sys.argv[1]), Path(sys.argv[2])
rev = sys.argv[3] if len(sys.argv)>3 else '3b37df057c1051038e4f3b676ab96d4f8ebaa314'
context = json.loads(subprocess.check_output(['git','-C',str(repo),'show',rev+':dist/assets/data/horno-context.json']))
osm = context['pavilion']['mainCoordinates']
cat = next(row for row in context['coreBuildingParts'] if row['id']=='cat-8532501YJ3983S_part3-0')['coordinates'][:4]
owner_osm = next(row for row in context['coreBuildingParts'] if row['id']=='733110249')['coordinates'][:4]
assert osm == owner_osm
out = subprocess.check_output(['gdaltransform','-s_srs','EPSG:4326','-t_srs','EPSG:25830'],
    input=''.join(f'{x} {y}\n' for x,y in osm+cat),text=True)
a, b = np.array([list(map(float,row.split()[:2])) for row in out.splitlines()]).reshape(2,4,2)
delta = b-a
translation = delta.mean(axis=0)
residual = np.linalg.norm(delta-translation,axis=1)
assert .95 < translation[1] < 1.12 and max(residual) < .16
origin = np.array([738441,4393153])
A, B = (a[:2]-origin)*np.array([10,-10])
t = B-A
n = np.array([-t[1],t[0]])/np.linalg.norm(t)
offsets = np.arange(-25.,26.,1.)
lateral = np.arange(-2,3.)
stops = [.12,.22,.33,.44,.55,.66,.77,.88]
expected = {'icv-2025':([3,3,3,2,2,2,3,1],'63a8d7d9ff1b168c14549292bb068e6ff7c6662d054ffc074aca76ff702abe85'),
 'pnoa-2024':([5,6,6,4,5,5,4,4],'8a73655098c48cace2813362fe2653bd046fb2a5212727cfa24bc27b5feb0e00'),
 'pnoa-2021':([-12,-11,-13,-12,-11,-10,-11,-11],'c2685af256d2e4ae79d5dba22643d995b07198c022125e683db1196e5b6b34a4')}
results = {}
for k,(target,digest) in expected.items():
    img = images/('viario-'+k+'.jpg')
    assert sha256(img.read_bytes()).hexdigest() == digest
    z = np.asarray(Image.open(img).convert('L'),dtype=float)
    assert z.shape == (1120,880)
    peaks, gradients = [], []
    for u in stops:
        # Pixel coordinates are continuous from the upper-left image corner; array indices are centres.
        pts = A+u*t+offsets[:,None,None]*n+lateral[None,:,None]*t/np.linalg.norm(t)
        v = gaussian_filter1d(np.median(map_coordinates(z,(pts[:,:,1]-.5,pts[:,:,0]-.5),order=1),axis=1),1)
        g = np.gradient(v)
        crossing = int(np.argmax(g))
        peaks.append(int(offsets[crossing]))
        gradients.append(round(float(g[crossing]),2))
    assert peaks == target
    assert min(gradients) > 8.
    results[k] = {'signedInwardM':[p/10 for p in peaks],'maximumGradientsPerSample':gradients,
        'medianSignedInwardM':float(np.median(peaks)/10),'rasterSampleSizeM':0.1}

axis=a[1]-a[0]
normal=np.array([axis[1],-axis[0]])/np.linalg.norm(axis)
def cat_offset(u):
    v=b[1]-b[0]
    return np.linalg.solve(np.column_stack([normal,-v]),b[0]-(a[0]+u*axis))[0]
print(json.dumps(dict(commit=rev,epsg=25830,osmNorthEdge=a[:2].tolist(),catNorthEdge=b[:2].tolist(),
    catNorthSignedInwardM=[round(float(cat_offset(u)),3) for u in stops],
    catMinusOsmMeanEastNorthM=translation.round(3).tolist(),
    catVsTranslatedOsmResidualM=residual.round(3).tolist(), stationsOnEdge=stops, results=results,
    boundedClaim='photographed upper bright-plane limit, not a measure of the lower edge or a surveyed location'),
    indent=2))
