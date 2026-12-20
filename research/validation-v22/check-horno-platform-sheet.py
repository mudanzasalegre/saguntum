"""Estimate relative contour classes drawn in the 640 px architects' comparison, not as-built dimensions."""
import hashlib
import json
import sys
import numpy as np
from PIL import Image
from scipy.optimize import least_squares

path = sys.argv[1]
with open(path, 'rb') as f:
    assert hashlib.file_digest(f, 'sha256').hexdigest() == '2c09ca693c288813b8008ea792503b94f82abab70c4afc1109e0e56d52c7c418'
rgb = np.asarray(Image.open(path).convert('RGB'), dtype=np.float64)
assert rgb.shape == (480, 640, 3)
yellow = (rgb[:,:,0] > 200) & (rgb[:,:,1] > 198) & (rgb[:,:,2] < 195) & (rgb[:,:,1] - rgb[:,:,2] > 45)
theta = np.radians(np.arange(0, 360, 3))
radii = np.arange(21, 46, .2)
result = []
for level, cx, cy in [(2, 246, 148), (3, 248, 235), (4, 250, 321), (5, 248, 405)]:
    dx, dy = np.cos(theta), np.sin(theta)
    ix = np.rint(cx + dx[:,None]*radii[None,:]).astype(int)
    iy = np.rint(cy + dy[:,None]*radii[None,:]).astype(int)
    radial = np.where(yellow[iy,ix], radii[None,:], 0).max(1)
    # Omit the connector to the staircase; sectors refer to the image, not compass bearings.
    keep = ((theta < np.radians(143)) | (theta > np.radians(235))) if level == 2 else ((theta < np.radians(13)) | (theta > np.radians(72)))
    assert np.min(radial[keep]) > 25
    pts = np.c_[cx + radial[keep]*dx[keep], cy + radial[keep]*dy[keep]]

    def residual(p, n):
        x, y, r, *phase = p
        dxy = pts - (x,y)
        d = np.hypot(*dxy.T)
        if not n:
            return d-r
        orientation = np.arctan2(dxy[:,1],dxy[:,0])
        sector = (orientation-phase[0]+np.pi/n)%(2*np.pi/n)-np.pi/n
        return d-r*np.cos(np.pi/n)/np.cos(sector)

    lo, hi = [cx-3,cy-3,24], [cx+3,cy+3,44]
    circle = least_squares(residual, [cx,cy,34], bounds=(lo,hi), args=(0,))
    rms = lambda model: float(np.sqrt(np.mean(model.fun**2)))
    candidates = []
    for n in range(6,17):
        candidates += [(n, least_squares(residual, [cx,cy,34,t], bounds=(lo+[-.1],hi+[2*np.pi/n+.1]), args=(n,))) for t in np.linspace(0,2*np.pi/n,10)]
    n, polygon = min(candidates, key=lambda a:rms(a[1]))
    polygon_phase = float(polygon.x[3]%(2*np.pi/n))
    if level >= 3:
        assert n == 10 and rms(polygon) < .90*rms(circle)
    else:
        assert n != 10 and rms(circle) < .70 # even moderate overfitting can favor polygons at this resolution
    result.append(dict(level=level, peopleCirculation='not assessed', controls=len(pts),
        circlePx=round(rms(circle),3), polygonSides=n, polygonPx=round(rms(polygon),3),
        phaseRadians=round(polygon_phase,3)))
print(json.dumps(result, indent=2))
