"""Frontage tests need the neighbouring street axes even outside the gardens.
No new road geometry is rendered. The full network already draws those lanes.
"""
from pathlib import Path
import gzip
import json

root = Path(__file__).resolve().parents[1] / "dist"


def read(name):
    path = root / "assets" / "data" / (name + ".json")
    raw = path.read_bytes() if path.exists() else gzip.decompress(Path(str(path) + ".gz").read_bytes())
    return json.loads(raw)


def edges():
    lots = [lot for site in ("begona", "economato")
            for lot in read(site + "-context")["buildings"]]
    xs, ys = zip(*(point for lot in lots for point in lot["coordinates"]))
    west, east = min(xs) - .00036, max(xs) + .00036
    south, north = min(ys) - .00028, max(ys) + .00028
    paths = []
    for road in read("port-cartography")["roads"]:
        if not road.get("name") or road.get("tunnel"):
            continue
        coords = road["coordinates"]
        section = []
        for a, b in zip(coords, coords[1:]):
            if (max(a[0], b[0]) < west or min(a[0], b[0]) > east or
                    max(a[1], b[1]) < south or min(a[1], b[1]) > north):
                section = []
                continue
            if not section:
                section = [a]
                paths.append([road["name"], section])
            section.append(b)
    return paths


if __name__ == "__main__":
    rows = (json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in edges())
    output = ("// © OpenStreetMap contributors · ODbL 1.0 · port-cartography.\n"
              "// Generated with research/port-front-streets.py for access orientation only.\n"
              "export const gardenStreets=[\n " + ",\n ".join(rows) + "\n];\n")
    (root / "js" / "port-front-streets.js").write_text(output, encoding="utf-8", newline="\n")
