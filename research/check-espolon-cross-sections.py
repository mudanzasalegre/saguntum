#!/usr/bin/env python3
"""Read the two documented Espolón strips without inferring wall heights.
Requires laspy[lazrs] and numpy. Takes the reported 2009 and 2015 ICV LAZ files.
"""
import argparse
import hashlib
import json
from pathlib import Path

import laspy
import numpy as np


SECTIONS = {"Norte": 4395446.0, "Sur": 4395440.5}
WINDOWS = {
    "trasdos": (732970.15, 732974),
    "plataforma": (732974, 732987),
    "interior_alto": (732987, 732989),
    "interior_bajo": (732990.5, 732995),
}
RETURN_E, RETURN_N = 732974.49, 4395424.70


def summary(points):
    ground = points[points[:, 3] == 2, 2]
    return {
        "returns": len(points),
        "groundReturns": len(ground),
        "groundElevationM": None if not len(ground) else [
            round(float(x), 2) for x in (ground.min(), np.median(ground), ground.max())
        ],
    }


def scan(path: Path):
    groups = {name: [] for name in SECTIONS}
    around = []
    with laspy.open(path) as reader:
        assert any(k.id == 3072 and k.tiff_tag_location == 0 and k.value_offset == 25830
                   for vlr in reader.header.vlrs for k in getattr(vlr, "geo_keys", ())), "Expected EPSG:25830 GeoKey"
        for data in reader.chunk_iterator(200_000):
            x, y = np.asarray(data.x), np.asarray(data.y)
            p = (x > 732962.8) & (x < 733001.0)
            for name, north in SECTIONS.items():
                m = p & (np.abs(y - north) <= 0.60)
                groups[name].append(np.column_stack((x[m], y[m], data.z[m], data.classification[m])))
            m = np.hypot(x - RETURN_E, y - RETURN_N) <= 1.65
            around.append(np.column_stack((x[m], y[m], data.z[m], data.classification[m])))
    sections = {}
    for name, chunks in groups.items():
        p = np.concatenate(chunks)
        p = p[np.argsort(p[:, 0])]
        sections[name] = {
            "north": SECTIONS[name],
            "stripWidthM": 1.20,
            **summary(p),
            "windows": {key: summary(p[(p[:, 0] >= lo) & (p[:, 0] < hi)])
                        for key, (lo, hi) in WINDOWS.items()},
        }
    with path.open("rb") as f:
        digest = hashlib.file_digest(f, "sha256").hexdigest()
    return {"sha256": digest, "sections": sections, "lastReturnGround": summary(np.concatenate(around))}


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("icv2009", type=Path)
    cli.add_argument("icv2015", type=Path)
    args = cli.parse_args()
    print(json.dumps({"crs": "EPSG:25830", "class": 2, "2009": scan(args.icv2009),
                      "2015": scan(args.icv2015)}, indent=2))
