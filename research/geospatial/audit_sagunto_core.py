"""Measure checked-out coverage, never infer visual fidelity from file presence."""
import argparse
from collections import Counter
import gzip
import json
from pathlib import Path


def document(path):
    data = path.read_bytes()
    return json.loads(gzip.decompress(data) if data.startswith(b"\x1f\x8b") else data)


def inside(xz, bounds):
    x, z = xz
    lo_x, lo_z, hi_x, hi_z = bounds
    return lo_x <= x < hi_x and lo_z <= z < hi_z


def segment_intersection(a, b, c, d):
    ux, uz, vx, vz = b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]
    denom = ux * vz - uz * vx
    if abs(denom) < 1e-9:  # Collinear overlap is not counted as a crossing.
        return None
    wx, wz = c[0] - a[0], c[1] - a[1]
    t, u = (wx * vz - wz * vx) / denom, (wx * uz - wz * ux) / denom
    if 0 <= t <= 1 and 0 <= u <= 1:
        return (a[0] + t * ux, a[1] + t * uz)
    return None


def segments(row):
    return zip(row["points"], row["points"][1:])


def candidates(tiles, bounds):
    water = [edge for tile in tiles for row in tile["waterways"]
             if "palancia" in str(row.get("id", "")).lower()
             or "palancia" in str(row.get("name", "")).lower() for edge in segments(row)]
    out = {}
    for tile in tiles:
        for mode in ("roads", "rail"):
            for row in tile[mode]:
                if not row.get("bridge"):
                    continue
                parent = str(row.get("osm", row["id"]))
                for a, b in segments(row):
                    for c, d in water:
                        cross = segment_intersection(a, b, c, d)
                        if cross is None or not inside(cross, bounds):
                            continue
                        entry = out.setdefault((mode, parent), {
                            "network": mode, "source_id": parent, "name": row.get("name"),
                            "kind": row["kind"], "crossings_xz": set(),
                        })
                        entry["crossings_xz"].add(tuple(round(n, 1) for n in cross))
    return [{**entry, "crossings_xz": sorted(entry["crossings_xz"])} for _, entry in sorted(out.items())]


def audit(dist, plan):
    territory = dist / "assets" / "territory"
    world = document(territory / "world.json")
    size = world["sectorSize"]
    if (world["crs"], world["origin"], size) != (plan["crs"], plan["origin"], plan["sector_size_m"]):
        raise ValueError("Atlas coordinate frame does not match the audit plan")
    expected = {(x, z) for x in range(plan["bounds_xz"][0] // size, plan["bounds_xz"][2] // size)
                for z in range(plan["bounds_xz"][1] // size, plan["bounds_xz"][3] // size)}
    assigned = {}
    report = {}
    for zone in plan["zones"]:
        key = zone["id"]
        if key in report:
            raise ValueError(f"Duplicate zone {key}")
        report[key] = {"tiles": [], "counts": Counter()}
        for x in zone["sector_columns"]:
            for z in zone["sector_rows"]:
                if (x, z) in assigned:
                    raise ValueError(f"Overlapping zone tile {x}_{z}")
                assigned[x, z] = key
    if assigned.keys() != expected:
        raise ValueError("Zones must partition the complete selected grid")

    indexed = {tile["id"]: tile for tile in world["sectors"]}
    aerial = {}
    for pack in ("skyline", "sagunto", "puerto", "municipio"):
        for tile, rows in document(territory / "aerial-buildings" / f"{pack}.bin").items():
            if tuple(map(int, tile.split("_"))) not in expected:
                continue
            target = aerial.setdefault(tile, set())
            for row in rows:
                raw = row[0]
                bid = raw[1:] if raw.startswith(":") else f"cat-{raw}"
                if bid in target:
                    raise ValueError(f"Duplicate aerial reference {bid}")
                target.add(bid)

    fabric_blocks = {}
    ids_seen = set()
    for (x, z), key in sorted(assigned.items()):
        tile = f"{x}_{z}"
        bounds = [x * size, z * size, (x + 1) * size, (z + 1) * size]
        record = indexed.get(tile)
        buildings = document(territory / record["url"])["buildings"] if record else []
        ids = {b["id"] for b in buildings}
        if len(ids) != len(buildings) or ids_seen & ids or (record and record["count"] != len(ids)):
            raise ValueError(f"Broken detail inventory in tile {tile}")
        ids_seen.update(ids)
        if aerial.get(tile, set()) - ids:
            raise ValueError(f"Aerial inventory not linked to detail in tile {tile}")
        block = f"{x//8}_{z//8}"
        if block not in fabric_blocks:
            path = territory / "building-fabric" / f"{block}.bin"
            fabric_blocks[block] = document(path) if path.is_file() else {}
        rows = [r for r in fabric_blocks[block].get(tile, []) if r[0] in ids]
        counts = Counter(tiles=1, detail_tiles=int(record is not None), building_parts=len(ids),
                         aerial_parts=len(aerial.get(tile, set())), fabric_records=len(rows),
                         roof_profiles=sum(r[3] is not None for r in rows),
                         roof_flat_or_unknown_profiles=sum(r[3] is None for r in rows),
                         parts_with_roof_colour=sum(bool(b.get("roofColor")) for b in buildings))
        counts.update("height_" + b.get("heightSource", "unknown") for b in buildings)
        report[key]["counts"].update(counts)
        report[key]["tiles"].append({"id": tile, "bounds_xz": bounds, "counts": dict(counts)})

    network = dist / "assets" / "network"
    fronts = set(document(territory / "street-fronts" / "index.json")["tiles"])
    network_counts = {"network_tiles_intersecting_envelope": 0, "network_tiles_with_paving_pack": 0}
    left, top, right, bottom = plan["bounds_xz"]
    network_tiles = []
    for row in document(network / "index.json")["tiles"]:
        a, b, c, d = row["bounds"]
        if a >= right or c <= left or b >= bottom or d <= top:
            continue
        network_counts["network_tiles_intersecting_envelope"] += 1
        network_tiles.append(document(network / row["url"]))
        if row["id"] in fronts:
            if not (territory / "street-fronts" / (row["id"] + ".bin")).is_file():
                raise ValueError(f"Missing paving pack: {row['id']}")
            network_counts["network_tiles_with_paving_pack"] += 1

    totals = Counter()
    for zone in report.values():
        totals.update(zone["counts"])
        zone["counts"] = dict(zone["counts"])
    return {
        "schema": "saguntum-core-coverage/1",
        "bounds_xz": plan["bounds_xz"],
        "crs": world["crs"],
        "origin": world["origin"],
        "totals": dict(totals),
        "network": network_counts,
        "palancia_bridge_candidates": candidates(network_tiles, plan["bounds_xz"]),
        "zones": report,
        "limitations": [
            "Counts are Atlas building parts, not unique buildings or surveyed facade fronts.",
            "All aerial layers contribute; equality with full detail is not expected due to LOD.",
            "A roof profile is an accepted source fit from building fabric, not a survey of all ridges.",
            "Bridge candidates are mapped road/rail ways intersecting the river centreline; not a survey or a structure count.",
            "A paving pack is not proof of continuous sidewalks or a correctly modelled bridge.",
            "Photographic facade coverage and certified Unreal material binding are not measured by this script."
        ],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dist", type=Path, default=Path(__file__).resolve().parents[2] / "dist")
    parser.add_argument("--plan", type=Path, default=Path(__file__).with_name("sagunto-core-zones.json"))
    args = parser.parse_args()
    print(json.dumps(audit(args.dist, document(args.plan)), ensure_ascii=False, indent=2))
