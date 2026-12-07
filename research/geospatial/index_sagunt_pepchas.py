#!/usr/bin/env python3
"""Find historical PEPCHAS fiches by cadastral reference, without exporting geometry."""
import argparse
import csv
import json
import re
import sys
from urllib.parse import urlencode
from urllib.request import urlopen

LAYER = "https://services-eu1.arcgis.com/Et0t50k0BIgKUuLE/ArcGIS/rest/services/PEPCHAS/FeatureServer/0"
FIELDS = "FID,Ref_cat,CALLE,NUMERO,NUMERODUP,TOMO,Ficha"
SECTOR21 = (733000, 4395500, 733500, 4396000)


def request(options):
    with urlopen(LAYER + "/query?" + urlencode(options), timeout=30) as response:
        payload = json.load(response)
    if "error" in payload:
        raise RuntimeError(f"ArcGIS query failed: {payload['error']}")
    return payload


def rows_for_envelope(bounds):
    base = dict(where="1=1", geometry=",".join(map(str, bounds)), inSR=25830,
                spatialRel="esriSpatialRelIntersects", geometryType="esriGeometryEnvelope",
                returnGeometry="false", f="json")
    count = request(dict(base, returnCountOnly="true"))["count"]
    features = []
    for offset in range(0, count, 500):
        batch = request(dict(base, outFields=FIELDS, orderByFields="FID ASC",
                             resultOffset=offset, resultRecordCount=min(500, count-offset)))
        features.extend(row["attributes"] for row in batch["features"])
    if len(features) != count or len({row["FID"] for row in features}) != count:
        raise RuntimeError("The query did not yield a complete, stable snapshot.")
    return features


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bbox", nargs=4, type=int, default=SECTOR21,
                        metavar=("EMIN", "NMIN", "EMAX", "NMAX"))
    parser.add_argument("--ref", help="Filter by cadastral reference prefix, e.g. 32595")
    args = parser.parse_args()
    e0, n0, e1, n1 = args.bbox
    if e0 >= e1 or n0 >= n1:
        parser.error("The bounding box must have positive width and height.")
    rows = rows_for_envelope(args.bbox)
    output = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
    output.writerow(("fid", "referencia", "calle_catalogo", "numero_catalogo", "tomo", "ficha"))
    selected = 0
    for row in sorted(rows, key=lambda a: ((a["Ref_cat"] or ""), a["FID"])):
        ref = row["Ref_cat"] or ""
        if args.ref and not ref.startswith(args.ref.upper()):
            continue
        # The catalogue has filenames on non-public drive paths, not public links.
        # Retain only the printed sheet key and the volume; no raw paths or photos.
        fiche = re.search(r"[0-9]{5}-[0-9]{2}(?=\.pdf$)", row["Ficha"] or "", re.I)
        number = row["NUMERO"]
        street = re.sub(r"\s+", " ", (row["CALLE"] or "").strip())
        output.writerow((row["FID"], ref, street, f"{number if number else ''}{(row['NUMERODUP'] or '').strip()}",
                         row["TOMO"], fiche.group() if fiche else ""))
        selected += 1
    print(f"{selected} / {len(rows)} catalogue records exported; not current field observations.", file=sys.stderr)


if __name__ == "__main__":
    main()
