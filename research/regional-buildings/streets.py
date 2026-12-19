"""Visual street surfaces along selected, already mapped OSM routes.

The centreline is authoritative for the local drawing. Section widths are
interpretations of the orthophotos in sheets.py. Never edit navigation data.
"""
import json
from math import cos, sin
from shapely import union_all, get_parts, set_precision
from shapely.geometry import LineString, Point, Polygon, box
from sources import ASSETS, REGIONS, TERRITORY, atlas
from prepare import project

# Region, label, clipping box, OSM way numbers, half-width of street space
# and carriageway. Zero keeps a continuous sett surface in the historic core.
ROUNDABOUT = [22922665,1288640983,1288640984,1288640985,1288640986,1288640987]
STUDIES = [
    ("sagunto", "Major", (3628,-692,3677,-653), [77448228,1203125535,78286364], 3.42, 0),
    ("sagunto", "Crist Rei", (2653,-737,2692,-709), [163061726], 3.15, 0),
    ("sagunto", "Gilet", (2658,-826,2789,-766),
     [22922669,78286155,28873744,441624765,1365045260,22922666,441626697,*ROUNDABOUT], 11.85, 4.77),
    ("sagunto", "Doctor Palos", (3037,-998,3132,-959), [78286154,162952056,1225784055,162952052], 10.62, 6.46),
    ("puerto", "Cendoya", (8787,1536,8849,1594), [157373164,1563755419], 6.85, 3.92),
    ("puerto", "Menorca", (9265,728,9371,802), [85594144,157422444,157422398,78388827], 8.95, 4.12),
    ("almarda", "La Gola", (10292,-4583,10338,-4501), [683692329], 6.05, 3.32),
    ("almarda", "Toscana", (10315,-4298,10404,-4256), [78554567], 5.37, 3.47),
    ("coast", "Llevant", (6814,4096,6881,4172), [399621371], 5.45, 2.92),
]

# Conquistador and Roma are narrower than the avenue. Keep the two
# carriageways of Menorca separate, with a walk and median in between.
SIDE = {162952056:(4.38,2.46),1225784055:(4.52,2.58),162952052:(4.52,2.58),
        157422444:(8.53,3.55),157422398:(5.91,3.24),78388827:(4.2,2.26)}
SIDE.update({i:(6.5,3.68) for i in ROUNDABOUT})
SIDE.update({i:(5.35,2.57) for i in [28873744,441624765,1365045260,22922666,441626697,78286155]})


def markings(roads):
    shapes = []

    def rectangle(x,z,w,d,a):
        shapes.append(Polygon([(x+u*cos(a)-v*sin(a), z+u*sin(a)+v*cos(a))
                               for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]))

    # Crossings and parking. Locations read from the ICV 2025 sheets.
    # The number of stripes and the lane dashes remain illustrative.
    if 78286154 in roads:
        for x,z in [(3061.6,-989.1),(3060.46,-974.77),(3101.65,-987.9),
                    (3101.32,-973.18)]:
            for i in range(-2,3):
                rectangle(x+i*.9,z+i*.05,.43,3.5,.052)
        for i in range(7):
            rectangle(3098.4,-981+i,3.83,.47,.045)
        for i in range(12):
            rectangle(3066.6+i*2.52,-984.61+i*.13,.097,3.81,-.49)
        for i in range(6):
            rectangle(3067.2+i*5.15,-976.1+i*.27,2.96,.14,.052)
    if 85594144 in roads:
        for x,z in [(9294.25,753.96),(9298.93,744.4)]:
            for i in range(-3,4):
                rectangle(x-i*.42,z+i*.86,3.9,.45,.46)
        for i in range(9):
            rectangle(9304.22+i*5.2,759.04+i*2.59,2.5,.115,.462)
    if 22922669 in roads:
        for i in range(-4,5):
            rectangle(2741.64-i*.18,-793.26+i*.94,3.52,.46,.19)
        for i in range(-2,3):
            rectangle(2674.1+i*.7,-791.7+i*.7,3.42,.45,-.74)
            rectangle(2677.99+i*.33,-783.85+i*.91,3.68,.46,-.35)
    return union_all(shapes)


def study(roads, bounds, way_ids, width, car):
    footprint = box(*bounds)
    ways = []
    for road in roads:
        road_id = int(str(road["id"]).split(":")[0])
        if road_id in way_ids:
            ways.append((LineString([project(q) for q in road["coordinates"]]),
                         *SIDE.get(road_id, (width,car))))
    assert len(ways) == len(way_ids), way_ids
    def buffered(i,pad=0):
        return union_all([way[0].buffer(way[i]+pad, cap_style=2, join_style=2) for way in ways])
    limits = buffered(1).intersection(footprint)
    if 399621371 in way_ids:
        # Llevant, Grau Vell. The OSM way is closer to the seaward houses.
        # Follow the public frontage on the inland side. Do not pave the
        # openings to the beach or move the route followed by the vehicles.
        land = [(6811.5,4165.5), (6821.7,4152.4), (6833.9,4136.8), (6842.4,4125.9),
                (6848.2,4118.5), (6854.6,4110.6), (6859,4105.2), (6866.6,4095.1),
                (6872.4,4101.2), (6817.4,4169.1)]
        limits = limits.union(Polygon(land)).intersection(footprint)
    if 77448228 in way_ids:
        # The corner of the cross street leaves a triangular gap between
        # the two OSM buffers and the recessed south frontage of Carrer Major.
        # Extend only to the adjoining plot. The same wall cut applies below.
        limits = limits.union(box(3643.84, -674.13, 3648.84, -671.57))
    polygons = []
    for i in range(bounds[0]//500-1, bounds[2]//500+2):
        for j in range(bounds[1]//500-1, bounds[3]//500+2):
            file = TERRITORY / f"b/{i}_{j}.json"
            if not file.exists():
                continue
            for b in json.loads(file.read_bytes())["buildings"]:
                p = Polygon(b["rings"][0], b["rings"][1:])
                if p.intersects(limits):
                    polygons.append(p.buffer(.025))
    walls = union_all(polygons)
    surface = limits.difference(walls)
    if not car:
        return {"limestone": surface}
    asphalt = buffered(2).intersection(surface)
    lips = buffered(2,.17).intersection(surface).difference(asphalt)
    if 399621371 in way_ids:
        from shapely.affinity import translate
        def carriageway(extra):
            return translate(buffered(2,extra),xoff=-.69,yoff=-.58).intersection(surface)
        asphalt=carriageway(0)
        lips=carriageway(.17).difference(asphalt)
    walks = surface.difference(asphalt).difference(lips)
    layers = dict(paving=walks, asphalt=asphalt, curbs=lips)
    if 22922669 in way_ids:
        # Clip the central island to the inner kerb. The nearest plots are
        # outside the cropped old-town road extract, inside the Palancia one.
        island=Point(2695.93,-799.38).buffer(10.3,quad_segs=12)
        kerb=island.intersection(walks)
        grass=island.difference(asphalt.buffer(.5))
        layers["paving"]=walks.difference(island)
        layers["curbs"]=lips.union(kerb.difference(grass))
        layers["grass"]=grass
    paint = markings(way_ids).intersection(asphalt)
    if not paint.is_empty:
        layers["paint"] = paint
    return layers


def export():
    result = {}
    maps = {}
    for region, caption, extent, ids, width, car in STUDIES:
        if region not in maps:
            maps[region] = atlas(REGIONS.get(region, ""))["roads"]
        roads=atlas(REGIONS["palancia"])["roads"] if caption=="Gilet" else maps[region]
        layers = study(roads, extent, ids, width, car)
        assert all(g.area > .1 and g.is_valid for g in layers.values()), caption
        print(caption, {k:round(g.area,2) for k,g in layers.items()})
        for kind, geometry in layers.items():
            batch = result.setdefault(region, {}).setdefault(kind, [])
            for p in get_parts(set_precision(geometry, .01)):
                if p.geom_type != "Polygon" or p.area < .035:
                    continue
                batch.append([[[round(x,2),round(z,2)] for x,z in list(r.coords)[:-1]]
                              for r in (p.exterior, *p.interiors)])
    serialized = json.dumps(result, separators=(",",":"))
    header = "// Generated by research/regional-buildings/streets.py · OSM, DGC, ICV.\n"
    dest = ASSETS.parent / "js/sector-streets-plan.js"
    dest.write_text(header+"export const streetPlans="+serialized+";\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    export()
