"""Centro de las bandas de Tarongers, en el sistema nativo del templo.

Comparación documental de dos WMS públicos. Solo imprime perfiles agregados,
sin conservar imágenes ni incorporar píxeles al juego. Dependencias de QA
numpy, pyproj y Pillow. La resolución efectiva es la del vuelo original.
"""
from io import BytesIO
from pathlib import Path
import math
import json
from urllib.request import Request, urlopen

from PIL import Image
import numpy as np
from pyproj import Transformer

BASE = Path(__file__).resolve().parents[2] / "dist/assets/data"
model = json.loads((BASE / "santa-maria-plan.json").read_text(encoding="utf-8"))
lon, lat = model["center"]
co, si = math.cos(model["yaw"]), math.sin(model["yaw"])
meter = 111320 * math.cos(math.radians(39.679))
project = Transformer.from_crs(4326, 25830, always_xy=True)
limits = (733299, 4395650, 733351, 4395702)
params = ("?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:25830&BBOX="
          + ",".join(map(str, limits)) + "&WIDTH=800&HEIGHT=800&LAYERS=")
sources = {
    "ICV 2025": ("https://terramapas.icv.gva.es/0202_2025PVAL0015" + params
                 + "2025PVAL0015_RGB&STYLES=&FORMAT=image/jpeg"),
    "PNOA 2021": ("https://www.ign.es/wms/pnoa-historico" + params
                  + "PNOA2021&STYLES=default&FORMAT=image/jpeg")
}


def profile(data, along_x, low, high, first, last):
    values = np.arange(low, high, .05)
    x, z = np.meshgrid(values, np.arange(first, last, .10))
    if not along_x:
        x, z = z, x
    east, north = project.transform(lon + (x*co+z*si)/meter, lat - (-x*si+z*co)/111320)
    u = np.floor((east-limits[0])/.065).astype(int)
    v = np.floor((limits[3]-north)/.065).astype(int)
    signal = np.median(data[v, u], axis=0)
    # Estimate the broad peak only within a corridor located visually.
    peaks = values[signal >= np.max(signal)-1]
    return round(float(np.median(peaks)), 2), round(float(max(signal)-min(signal)), 1)


if __name__ == "__main__":
    for key, url in sources.items():
        req = Request(url, headers={"User-Agent": "SAGUNTUM geospatial review"})
        with urlopen(req, timeout=15) as result:
            image = np.asarray(Image.open(BytesIO(result.read())).convert("L"))
        assert image.shape == (800, 800)
        test = ([("X", -4.1, -3.2, -35.6, -32.5), ("X", 2, 2.75, -35.6, -32.5),
                 ("X", -2.7, -2.0, -35.7, -34.3), ("X", .5, 1.3, -35.7, -34.3),
                 ("Z", -32.45, -31.4, -3.1, 1.9), ("Z", -34.85, -34, -1.9, .45)]
                if key == "ICV 2025" else
                [("X", -4.15, -3.35, -42, -39.9), ("X", 1.9, 2.7, -42, -39.9),
                 ("Z", -44, -43, -3.3, 1.6), ("Z", -41.6, -40.5, -2, .4)])
        print(key, url)
        for axis, *bounds in test:
            peak, contrast = profile(image, axis == "X", *bounds)
            print(axis, bounds, "centro", peak, "contraste", contrast)
