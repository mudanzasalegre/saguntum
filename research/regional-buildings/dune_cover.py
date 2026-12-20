"""Estimate sparse cover on five licensed clips, without locating specimens.

The sampled regions are drawn on the source orthophotos, in source pixels.
Brightness is a proxy for the darker flecks between the pale sand clearings.
It depends on illumination, flight and substrate. Codes are a rendering aid,
not a species classification or an ecological or erosion survey.
"""
import json
from hashlib import sha256
import numpy as np
from PIL import Image
from shapely import contains_xy
from shapely.geometry import Polygon
from sheets import LANDSCAPE_SHEETS, HERE, DEST, ASSETS

STEP = 2.5
BANDS = {
    'corint-pasarela': [(252, 0), (712, 0), (652, 91), (546, 375),
                         (475, 651), (115, 651), (156, 335), (200, 154)],
    'corint-lavapies': [(266, 0), (752, 0), (651, 346), (564, 570),
                         (520, 605), (66, 605), (131, 295), (284, 340),
                         (266, 298), (148, 252)],
    'corint-norte': [(0, 0), (344, 0), (261, 202), (242, 408), (221, 581),
                      (0, 581), (0, 263), (122, 282), (136, 219), (0, 197)],
    'almarda-dunas': [(140, 0), (625, 0), (563, 340), (489, 575), (0, 575),
                      (0, 167), (136, 158), (150, 88)],
    'microrreserva-almenara': [(439, 0), (644, 0), (562, 257), (456, 588),
                                (181, 588), (287, 404), (376, 308), (407, 235)]
}


def estimate(name, outline, manifest):
    path = DEST / (name + '.jpg')
    assert sha256(path.read_bytes()).hexdigest() == manifest[name]['sha256']
    image = np.asarray(Image.open(path), dtype=np.float32)
    brightness = .33*image[:, :, 0] + .55*image[:, :, 1] + .12*image[:, :, 2]
    north = name == 'microrreserva-almenara'
    x, z, width, height, _ = LANDSCAPE_SHEETS[name]
    rows = int(height / STEP)
    cols = int(width / STEP)
    ys = np.rint(np.arange(rows+1)*STEP*image.shape[0]/height).astype(int)
    xs = np.rint(np.arange(cols+1)*STEP*image.shape[1]/width).astype(int)
    a, b = np.meshgrid((xs[1:]+xs[:-1])*.5, (ys[1:]+ys[:-1])*.5)
    inside = contains_xy(Polygon(outline), a, b)
    mask = np.zeros(inside.shape, dtype=np.uint8)
    for r, c in zip(*np.where(inside)):
        zone = brightness[ys[r]:ys[r+1], xs[c]:xs[c+1]]
        dark = np.mean(zone < (160 if north else 118))
        middle = np.mean(zone < (193 if north else 142))
        fraction = .66 * dark + .34 * middle
        mask[r, c] = sum(fraction > t for t in (.056, .19, .45))
    digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
    flat = np.pad(mask.reshape(-1), (0, -mask.size % 3)).reshape(-1, 3)
    packed = ''.join(digits[a + 4*b + 16*c] for a, b, c in flat)
    print(name, np.bincount(mask.ravel()).tolist())
    return [x, z, cols, rows, packed]


if __name__ == '__main__':
    manifest = json.loads((HERE / 'sheets.json').read_bytes())
    areas = [estimate(k, p, manifest) for k, p in BANDS.items()]
    header = '// ICV 2025 and PNOA-MA © IGN · CC BY 4.0 · research/regional-buildings/dune_cover.py\n'
    entry = 'export const duneBands=' + json.dumps(areas, separators=(',', ':')) + ';\n'
    (ASSETS.parent / 'js/dune-bands.js').write_bytes((header+entry).encode())
