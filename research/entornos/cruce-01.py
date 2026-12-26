"""Comprueba la continuidad, el solape y las superficies del paso del Mediodía."""
import json
from pathlib import Path
import subprocess

from shapely.geometry import Polygon, box
from shapely.ops import unary_union

here = Path(__file__).resolve().parent
result = subprocess.run(["node", str(here / "huellas-01.mjs")],
                        stdout=subprocess.PIPE, check=True)
data = json.loads(result.stdout)
layers = data["layers"]
addition = [Polygon(t) for t in layers.pop("ampliacion")]
floor = unary_union(addition)
assert abs(floor.area - 159.1181168) < .001
assert abs(sum(p.area for p in addition) - floor.area) < .00001
assert floor.geom_type == "Polygon"
owners = {key: unary_union([Polygon(t) for t in v]) for key, v in layers.items()}
owners.update({
    "templo": Polygon(data["church"]),
    "umbral": box(-22.5, -1.75, -21.5, 2.45),
    "recinto": Polygon([(-21.96, -3.05), (-23.5, -3.05), (-24.8, -2.4),
                        (-25.25, -1.15), (-25.25, 1.85), (-24.8, 3.1),
                        (-23.5, 3.75), (-21.96, 3.75)])
})
print(f"Superficie neta {floor.area:.6f} m², {len(addition)} triángulos")
for key, owner in owners.items():
    area = owner.intersection(floor).area
    # Tolerance includes the source Float32 conversion at projected corners.
    assert area < .0002, (key, area)
    print(f"{key}  {area:.8f} m²")
