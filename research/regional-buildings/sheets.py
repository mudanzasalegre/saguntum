"""Fetch the original ICV/IGN WMS JPEGs served on request, preserving georeferencing.

Coordinates are local metres, +x east of 730000, +z south of 4395000.
The imagery is not retouched. Pixel size is chosen at request time.
"""
import json
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from sources import ASSETS, HERE, TERRITORY

WMS = "https://terramapas.icv.gva.es/0202_2025PVAL0015?"
# West, north, width, height, requested metres per pixel (before WMS rounding)
SHEETS = {
    "santa-anna": [2914, -785, 116, 87, .17],
    "gilet": [2655, -833, 138, 90, .19],
    "crist-rei": [2620, -764, 116, 80, .19],
    "doctor-palos": [3010, -1039, 144, 99, .19],
    "carrer-major": [3597, -721, 120, 90, .17],
    "ciudad-dormida": [7990, 870, 235, 146, .19],
    "cendoya": [8764, 1515, 120, 90, .17],
    "menorca": [9230, 720, 144, 108, .19],
    "naves-puerto": [7758, 1813, 160, 120, .21],
    "grau-vell": [6761, 4043, 180, 135, .215],
    "muelles": [6929, 2383, 300, 225, .35],
    "la-gola": [10235, -4587, 136, 102, .19],
    "toscana": [10307, -4309, 136, 102, .19],
    "marjal-sur": [3965, 6028, 176, 132, .235],
    "frares": [4500, 4381, 200, 150, .25],
    "huerta": [5649, -803, 136, 102, .19],
    "ribera": [6910, -463, 136, 102, .19],
    "puig": [4162, -483, 160, 120, .215],
    # Urban avenues and beach access. The datum is shared by the two 3D views.
    "cami-reial": [3483, -810, 160, 120, 0.274],
    "horts": [3706, -933, 160, 120, 0.274],
    "valencia": [3743, -304, 160, 120, 0.274],
    "pais-valencia": [4014, -709, 160, 120, 0.274],
    "sants-pedra": [3487, -1086, 192, 144, 0.328],
    "cavallers": [3209, -765, 160, 120, 0.274],
    "agermanats": [2830, -1330, 276, 207, 0.3],
    "palmosa": [3764, -1435, 192, 144, 0.328],
    "nou-octubre": [7915, 1099, 160, 120, 0.274],
    "camp-morvedre": [8585, 974, 240, 180, 0.32],
    "teodoro-llorente": [8385, 1226, 160, 120, 0.274],
    "alts-forns": [8417, 1661, 192, 144, 0.328],
    "ojos-negros": [7825, 1508, 160, 120, 0.274],
    "llibertat": [8282, 1296, 160, 120, 0.274],
    "mediterrani": [9034, 1206, 192, 144, 0.328],
    "concordia": [9225, 996, 196, 191, 0.254],
    "espigo": [9449, 556, 239, 226, 0.305],
    "travessia": [9128, 1420, 174, 252, 0.322],
    "sagasta": [8652, 956, 160, 120, 0.274],
    "fornas": [8318, 675, 160, 120, 0.274],
    "america": [7362, 1091, 160, 120, 0.274],
    "assagador": [9789, -1729, 192, 144, 0.28],
    "italia": [9929, -2834, 160, 120, 0.274],
    "corint": [10105, -3719, 160, 120, 0.274],
    "europa": [9768, -3859, 192, 144, 0.328],
    "salines": [9982, -4554, 160, 120, 0.274],
    "cigne": [10417, -5422, 160, 120, 0.274]
}
# Local visit footprints are separate from the public regional sector list.
VISIT_SHEETS = {
    "ermita-sant-cristofol": [2658, -1650, 126, 112, .15],
    "alqueria-aigua-fresca": [4250, -1710, 185, 173, .16]
}
# Coverage of the Valencian flight ends at the province boundary.
IGN = {"microrreserva-almenara","passeig-casablanca"}
PNOA = "https://www.ign.es/wms-inspire/pnoa-ma?"
LANDSCAPE_SHEETS = {
    "corint-pasarela": [10309, -3981, 145, 124, 0.19],
    "corint-lavapies": [10227, -3816, 167, 134, 0.22],
    "almarda-dunas": [10211, -3666, 145, 122, 0.21],
    "corint-norte": [10452, -4288, 114, 106, 0.18],
    "gola-quartell": [10493, -4649, 211, 172, 0.265],
    "gola-queralt": [10853, -5781, 184, 158, 0.235],
    "microrreserva-almenara": [11098, -6571, 175, 145, 0.245],
    "passeig-casablanca": [12008, -8177, 110, 103, 0.175],
    "palancia-restinga": [9527, 359, 140, 132, 0.185],
    "marjal-senillar": [5438, 5035, 120, 110, 0.195],
    "marjal-era": [4582, 5295, 125, 110, 0.205],
    "marjal-fotges": [5312, 4520, 122, 116, 0.19],
    "marjal-panoramica": [4993, 4729, 128, 121, 0.196],
    "marjal-estany": [5406, 5883, 127, 116, 0.186],
    "marjal-pasarela": [5661, 5260, 125, 144, 0.2],
}
ALL_SHEETS = {**SHEETS, **VISIT_SHEETS, **LANDSCAPE_SHEETS}
DEST = TERRITORY / "edificios"


def sheet(name):
    x, z, width, height, resolution = ALL_SHEETS[name]
    x += 730000
    y = 4395000-z
    params = {"SERVICE":"WMS", "VERSION":"1.1.1", "REQUEST":"GetMap", "SRS":"EPSG:25830",
              "BBOX":f"{x},{y-height},{x+width},{y}", "WIDTH":round(width/resolution),
              "HEIGHT":round(height/resolution), "LAYERS":"2025PVAL0015_RGB", "STYLES":"",
              "FORMAT":"image/jpeg"}
    if name in IGN:
        params["LAYERS"] = "OI.OrthoimageCoverage"
    url = (PNOA if name in IGN else WMS) + urlencode(params)
    path = DEST / (name+".jpg")
    if path.exists():
        data = path.read_bytes()
    else:
        query = Request(url, headers={"User-Agent": "SAGUNTUM Atlas/1.0 (+https://github.com/mudanzasalegre/saguntum)"})
        with urlopen(query, timeout=60) as response:
            data = response.read()
    assert data.startswith(b"\xff\xd8") and data.endswith(b"\xff\xd9"), name
    return (name, data, dict(url=url, sha256=sha256(data).hexdigest(), bytes=len(data)))


def build():
    DEST.mkdir(exist_ok=True)
    records = {}
    manifest = HERE / "sheets.json"
    baseline = json.loads(manifest.read_bytes()) if manifest.exists() else {}
    with ThreadPoolExecutor(max_workers=3) as pool:
        for name, data, meta in pool.map(sheet, ALL_SHEETS):
            if name in baseline and baseline[name] != meta:
                raise ValueError(f"{name} changed. Check the georeferencing and source before updating.")
            (DEST / (name+".jpg")).write_bytes(data)
            records[name] = meta
    manifest.write_text(json.dumps(records, indent=2)+"\n", encoding="utf-8", newline="\n")
    print(len(records), "sheets,", sum(r["bytes"] for r in records.values()), "bytes")
    js = "// ICV, ortofoto 2025 de Valencia. Almenara: PNOA © IGN. CC BY 4.0. Generated by research/regional-buildings/sheets.py.\n"
    for group, items in (("sectorSheets", SHEETS), ("visitSheets", VISIT_SHEETS), ("landscapeSheets", LANDSCAPE_SHEETS)):
        js += "export const " + group + "={\n"
        js += ",\n".join(f"  '{key}':[{','.join(map(str, box[:4]))}]" for key,box in items.items())
        js += "\n};\n"
    (ASSETS.parent/"js/sector-sheets.js").write_text(js, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    build()
