"""Read the source photo locally; do not download or redistribute it."""
import hashlib
import json
import sys
from pathlib import Path
from statistics import median

from PIL import Image, ImageOps

source = Path(sys.argv[1])
digest = hashlib.sha256(source.read_bytes()).hexdigest()
assert digest == 'efa658d717b598200c1a6e6230c327613e605236c81690da3fbf2c49b04fd5f6'
image = ImageOps.exif_transpose(Image.open(source)).convert('L')
assert image.size == (3456, 4608)


def peaks(x1, x2, y1, y2):
    g = {y: median(image.getpixel((x, y)) for x in range(x1, x2))
         for y in range(y1 - 5, y2 + 5)}
    ranked = sorted(((g[y - 5] - g[y + 5], y) for y in range(y1, y2)), reverse=True)
    found = []
    for contrast, y in ranked:
        if contrast < 9:
            break
        if all(abs(y - y0) >= 16 for y0, _ in found):
            found.append((y, contrast))
    return sorted(found)


centre = peaks(1575, 1615, 3025, 3280)
upper = peaks(1748, 1809, 2945, 3150)
not_a_rib = peaks(1515, 1575, 3040, 3041)
assert [y for y, _ in centre] == [3033, 3067, 3102, 3134, 3167, 3197, 3229, 3257]
assert [y for y, _ in upper] == [2976, 3007, 3043, 3078, 3109, 3139]
assert not_a_rib == [(3040, 137.5)]
print(json.dumps(dict(assetSha256=digest, exifSize=image.size, centre=centre, upper=upper,
                      fasciaShadowExcluded=not_a_rib), indent=2))
