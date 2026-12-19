"""Check line inclination in the published reduced longitudinal section; not a survey."""
import hashlib
import json
import sys
import numpy as np
from PIL import Image

with open(sys.argv[1], 'rb') as f:
    assert hashlib.file_digest(f, 'sha256').hexdigest() == 'ba52ac2717e875f5237582c1f70ad0816c8704cc57cd82211217f376d406e0ca'
image = np.asarray(Image.open(sys.argv[1]).convert('L'), dtype=np.float64)
assert image.shape == (480,640)

def line(values, x0, x1, y0, y1):
    y = np.arange(y0,y1+1)
    x = x0+values[y0:y1+1,x0:x1].argmin(axis=1)
    s,b = np.polyfit(y,x,1)
    rms = np.sqrt(np.mean((x-s*y-b)**2))
    return dict(angleDegrees=float(np.degrees(np.arctan(s))), samples=len(y), rmsPixels=float(rms),
        start=[int(x[0]),y0], end=[int(x[-1]),y1])

# A fixed vertical ruled border and a small range off the ends guard raster rotation and endpoint ambiguity.
frame = line(image,44,52,49,134)
north_tip = line(image,233,248,62,90)
assert abs(frame['angleDegrees']) < .2
assert 13.5 < north_tip['angleDegrees'] < 15.6 and north_tip['rmsPixels'] < .5
print(json.dumps(dict(frame=frame,northEndOnProjectDrawing=north_tip,metricOrAsBuilt=False),indent=2))
