"""Transfer the 500 m Simulator fabric to the independently simplified regional Atlas rings."""
import argparse
from collections import Counter, defaultdict
import csv
import gzip
import json
import math
from pathlib import Path
import numpy as np
from pyproj import Transformer
import shapely
from shapely.geometry import LineString, Polygon
from sources import HERE, DATA, TERRITORY, REGIONS, adjacent, atlas, simulator

TF = Transformer.from_crs(4326, 25830, always_xy=True)
SCALE = 111320 * math.cos(math.radians(39.679))
UNITS = ("residential", "industrial", "agriculture", "retail", "office", "publicServices",
         "detached", "unknown", "annex", "ruins")
USES = dict(house="residential", apartments="residential", bungalow="detached", villa="detached",
            warehouse="industrial", farm="agriculture", farm_auxiliary="agriculture", garage="annex",
            garages="annex", roof="annex", shed="annex", bunker="annex", gate="annex", service="annex",
            carport="annex", parking="annex", public="publicServices", school="publicServices",
            hospital="publicServices", clinic="publicServices")
NO_DOOR = {"annex", "ruins"}


def project(pair):
    east, north = TF.transform(*pair)
    return east - 730000, 4395000 - north


def exterior(b):
    ring = b["coordinates"]
    return ring[:-1] if ring[0] == ring[-1] else ring


def center(points):
    return tuple((min(axis) + max(axis)) / 2 for axis in zip(*points))


def plane(profile, source, target):
    if not profile:
        return None
    # Change axes and ridge origin, preserving the original crown height.
    nx, nz, crest, slope = profile
    mx, mz = center(source)
    lon, lat = center(target)
    x, z = project((lon, lat))
    def dot(q):
        ax, az = project(q)
        return round(nx * (ax-x) + nz * (az-z), 6)
    return [dot((lon + 1/SCALE, lat)), dot((lon, lat - 1/111320)),
            None if crest is None else round(crest - nx*(x-mx) - nz*(z-mz), 3), slope]


def edges(points):
    for (x, z), (x1, z1) in zip(points, points[1:] + points[:1]):
        dx, dz = x1-x, z1-z
        length = math.hypot(dx, dz)
        yield x, z, dx, dz, length


def nearest(segments, vector, t):
    x, z, dx, dz, length = vector
    best, limit = None, .65**2
    for i, (a, b, u, v, size) in enumerate(segments):
        if size < .12 or abs(u*dx + v*dz) < .86*size*length:
            continue
        fx, fz = x+dx*t-a, z+dz*t-b
        s = min(1, max(0, (fx*u + fz*v) / (size*size)))
        distance = (fx-s*u)**2 + (fz-s*v)**2
        if distance < limit:
            best, limit = (i, s), distance
    return best


def compress(values):
    return values[0] if len(set(values)) == 1 else "".join(values)


def state(mask, t):
    return mask[min(len(mask)-1, int(t*len(mask)))]


def register(b, paired):
    sector, shape, row = paired
    ll = exterior(b)
    points = list(map(project, ll))
    original = shape["rings"][0]
    segments, source = list(edges(points)), list(edges(original))
    labels = row[1].split("/")
    exposure = row[5] if len(row)>5 and row[5] else ""
    masks, sky = [], []
    for edge in segments:
        n = max(1, math.ceil(edge[-1]/2))
        matches = [nearest(source, edge, (k+.5)/n) for k in range(n)]
        masks.append(compress([state(labels[m[0]], m[1]) if m and m[0] < len(labels) else "?" for m in matches]))
        match = matches[n//2]
        sky.append(exposure[match[0]] if match and match[0] < len(exposure) else "0")
    door = None
    if row[2]:
        i, s = row[2]
        m = nearest(segments, source[i], s)
        if m and state(masks[m[0]], round(m[1], 4)) == "f":
            door = [m[0], round(m[1], 4)]
    profile = None
    if row[3]:
        # A clipped/split footprint is not an excuse to extend a roof across its neighbour.
        a = Polygon(points, [[project(p) for p in ring] for ring in b.get("holes", [])])
        c = Polygon(original, shape["rings"][1:])
        if a.is_valid and c.is_valid and a.symmetric_difference(c).area < .095*max(1, c.area):
            profile = plane(row[3], original, ll)
    return sector, [row[4] if len(row)>4 else 0, shape["usage"], masks, door, profile, "".join(sky).rstrip("0")]


def local_fronts(footprints, streets, records):
    """Where the municipal stream ends, check the actual neighbouring polygons and street axes.

    All polygons are indexed together. A 500 m boundary must never change a party wall to a front.
    """
    polygons = []
    wanted = []
    for i, (key, b) in enumerate(footprints.items()):
        outer = list(map(project, exterior(b)))
        polygons.append(Polygon(outer, [[project(p) for p in ring] for ring in b.get("holes", [])]))
        if key not in records:
            wanted.append((i, key, outer))
    tree = shapely.STRtree(polygons)
    axes = [LineString([project(p) for p in coords]) for coords in streets.values() if len(coords)>1]
    roadtree = shapely.STRtree(axes)
    ui = np.array(axes)
    coords, dirs, ids, spans = [], [], [], []
    for owner, key, ring in wanted:
        sign = 1 if polygons[owner].exterior.is_ccw else -1
        for i, (x, z, dx, dz, length) in enumerate(edges(ring)):
            n = max(1, math.ceil(length/2))
            spans.append((key, i, len(coords), n))
            for k in range(n):
                t = (k+.5)/n
                coords.append((x+dx*t, z+dz*t))
                dirs.append((sign*dz/max(.01, length), -sign*dx/max(.01, length)))
                ids.append(owner)
    xy, normals, ix = np.array(coords), np.array(dirs), np.array(ids)
    def blocked(points):
        out = np.zeros(len(xy), bool)
        loc, neighbours = tree.query(shapely.points(points), predicate="within")
        out[loc[ix[loc] != neighbours]] = True
        return out
    shared = blocked(xy+normals*.16) | blocked(xy+normals*.62)
    test = shapely.points(xy)
    roads = ui[roadtree.nearest(test)]
    nearest_points = shapely.line_interpolate_point(roads, shapely.line_locate_point(roads, test))
    vector = shapely.get_coordinates(nearest_points)-xy
    dist = np.linalg.norm(vector, axis=1)
    front = ((vector*normals).sum(axis=1) > dist*.42) & (dist < 16)
    for t in (.28, .54, .82):
        front &= ~blocked(xy+vector*t)
    states = np.where(shared, "s", np.where(front, "f", "c"))
    labels, entrances = defaultdict(list), {}
    for key, i, start, n in spans:
        mask = states[start:start+n]
        labels[key].append(compress(mask))
        if "f" not in mask:
            continue
        b = footprints[key]
        if b.get("kind") in USES and USES[b["kind"]] in NO_DOOR:
            continue
        hits = np.where(mask == "f")[0]
        score = len(hits)/max(2, np.median(dist[start+hits]))**.7
        parent = b.get("parentId") or key
        if parent not in entrances or score > entrances[parent][0]:
            t = (int(hits[len(hits)//2])+.5)/n
            entrances[parent] = (score, key, i, round(t, 4))
    entries = {key: [i, t] for _, key, i, t in entrances.values()}
    return labels, entries


def encode(row):
    year, raw, masks, door, profile, sky = row
    usage = USES.get(raw, raw)
    usage = usage if usage in UNITS else "unknown"
    if usage in NO_DOOR:
        masks, door = ["s" for _ in masks], None
    record = [year or 0, UNITS.index(usage), "/".join(masks), door, profile, sky or None]
    while record[-1] is None:
        record.pop()
    return record


def packed(js):
    return gzip.compress(json.dumps(js, ensure_ascii=False, separators=(",", ":")).encode(), compresslevel=9, mtime=0)


def add_slopes(fits):
    directory = TERRITORY / "building-fabric"
    meta = directory / "manifest.json"
    manifest = json.loads(meta.read_bytes())
    counts = Counter()
    for path in sorted(directory.glob("*.bin")):
        old = json.loads(gzip.decompress(path.read_bytes()))
        changed = False
        for rows in old.values():
            for row in rows:
                if row[0] not in fits:
                    continue
                profile = fits[row[0]][0]
                if row[3] is None:
                    row[3], changed = profile, True
                assert row[3] == profile
                counts["single" if profile[2] is None else "ridge"] += 1
        if changed:
            path.write_bytes(packed(old))
    manifest["additionalProfiles"] = dict(source="ICV MDSnE 2015, 030521_2015PVAL0100",
                                          sheets=["0668", "0669", "0696"], license="ICV, CC BY 4.0",
                                          resolutionM=1, accepted=dict(counts),
                                          method="research/regional-buildings/fit_roofs.py")
    meta.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")


def build(cache):
    fits = json.loads((HERE / "icv-profiles.json").read_bytes())
    add_slopes(fits)
    sim = {b["id"]: (key, b, row) for key, b, row in simulator()}
    attrs = adjacent(cache)
    zones, footprints, streets = {}, {}, {}
    for region, prefix in REGIONS.items():
        geo = atlas(prefix)
        zones[region] = {b["id"]: b for b in geo["buildings"]}
        for key, b in zones[region].items():
            footprints.setdefault(key, b)
        for r in geo["roads"]:
            if not r.get("bridge") and not r.get("tunnel") and r["kind"] not in (
                    "motorway", "trunk", "motorway_link", "trunk_link", "construction", "proposed", "elevator"):
                points = r["coordinates"]
                if len(points)>1:
                    streets[(r["id"], tuple(points[0]), tuple(points[-1]))] = points
    paired = {key: sim.get(key) or sim.get("osm-"+key) for key in footprints}
    records = {key: register(b, paired[key]) for key, b in footprints.items() if paired[key]}
    print("Transfer", len(records), "from", len(sim), "municipal parts")
    masks, entries = local_fronts(footprints, streets, records)
    for key, b in footprints.items():
        if key in records:
            continue
        ll = exterior(b)
        outer = list(map(project, ll))
        c = Polygon(outer).representative_point()
        sector = f"{math.floor(c.x/500)}_{math.floor(c.y/500)}"
        year, use = attrs.get((b.get("municipality"), b.get("parentId")), (0, b["kind"]))
        profile = plane(fits[key][0], outer, ll) if key in fits else None
        records[key] = (sector, [year, use, masks[key], entries.get(key), profile, None])
    groups = defaultdict(Counter)
    for key, (sector, b, row) in sim.items():
        groups[sector]["sim"] += 1
        groups[sector]["sim_profiles"] += bool(row[3])
        groups[sector]["sim_fronts"] += "f" in row[1]
    for key, (sector, row) in records.items():
        groups[sector]["atlas"] += 1
        groups[sector]["transfer"] += bool(paired[key])
    result = {}
    for region, buildings in zones.items():
        parts = {}
        used = set()
        sectors = sorted({records[key][0] for key in buildings})
        sector_ids = {k: i for i, k in enumerate(sectors)}
        stats = Counter()
        for key, b in buildings.items():
            sector, row = records[key]
            if exterior(footprints[key]) != exterior(b):
                assert paired[key], "An independently clipped ring needs its own frontage test"
                sector, row = register(b, paired[key])
            encoded = encode(row)
            parts[key] = [sector_ids[sector], *encoded]
            groups[sector][region] += 1
            used.add(sector)
            stats["aligned"] += bool(paired[key])
            stats["year"] += bool(row[0])
            stats["portal"] += bool(encoded[3:4] and encoded[3])
            stats["profiles"] += bool(row[4])
            stats["front"] += "f" in encoded[2]
            stats["unknown"] += "?" in encoded[2]
            stats[UNITS[encoded[1]]] += 1
        blob = packed(dict(schema=2, region=region, usage=UNITS, sectors=sectors, parts=parts))
        (DATA / f"{region}-fachadas.bin").write_bytes(blob)
        result[region] = dict(parts=len(parts), sectors=len(used), bytes=len(blob), **stats)
        print(region, result[region])
    with (HERE/"sectors.tsv").open("w", encoding="utf-8", newline="") as stream:
        output = csv.writer(stream, delimiter="\t", lineterminator="\n")
        fields = ["sim", "sim_fronts", "sim_profiles", "atlas", "transfer", *REGIONS]
        output.writerow(["sector", "east_min", "north_max", *fields])
        for sector in sorted(groups, key=lambda k: tuple(map(int, k.split("_")[::-1]))):
            x, z = map(int, sector.split("_"))
            output.writerow([sector, 730000+x*500, 4395000-z*500, *(groups[sector][k] for k in fields)])
    result["unique"] = dict(atlas=len(records), sim=len(sim), aligned=sum(bool(p) for p in paired.values()),
                            sectors=len(groups), atlasSectors=sum(bool(g["atlas"]) for g in groups.values()))
    (HERE/"coverage.json").write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8", newline="\n")
    print(result["unique"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    build(parser.parse_args().cache)
