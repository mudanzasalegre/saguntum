"""Reproduce the regional inputs without publishing raw GML or rasters."""
from hashlib import sha256
from pathlib import Path
import gzip
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parents[1] / "dist/assets"
DATA = ASSETS / "data"
TERRITORY = ASSETS / "territory"
REGIONS = dict(puerto="port-", coast="coast-", almarda="almarda-", marjal="marjal-", palancia="palancia-")
TIF = ("https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/"
       "01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_")
DIGEST = {
    "0668.tif": "1205796bce9d5c03d86c515fea5897cfec285b43f2b0f8f8a1139d56af6f99a1",
    "0669.tif": "7fd5aff8d02244a113d4813c83551543b1a8714e8b0b49445b4d5e77b3f28689",
    "0696.tif": "e638b799d4f6e5722dae0c76b5c350cc00a1aab72f0d279a702f223ab97b5131",
    "46084.zip": "861854a22c21a61632be3083a530e4c59d276804736017b50ce09b79bcc3e874",
    "12011.zip": "923ac04883750e23ccb9e133ad9a8e8bbb00ad42f64b204caf339595f767e9ea",
    "46207.zip": "f884b79461856ec9c8485daf35b4f31e0fe4c7bc60412f6680d33e28c4f859b1",
}


def source(cache, name, url):
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / name
    if not path.exists():
        with urllib.request.urlopen(url, timeout=160) as response:
            data = response.read()
        if sha256(data).hexdigest() != DIGEST[name]:
            raise ValueError(f"{name} changed. Check the vintage before joining records.")
        path.write_bytes(data)
    if sha256(path.read_bytes()).hexdigest() != DIGEST[name]:
        raise ValueError(f"Different source in cache: {name}")
    return path


def atlas(prefix):
    path = DATA / (prefix + "cartography.json")
    if path.exists():
        return json.loads(path.read_bytes())
    return json.loads(gzip.decompress(path.with_suffix(".json.gz").read_bytes()))


def adjacent(cache):
    urls = {item["code"]: item["source_url"] for prefix in REGIONS.values()
            for item in json.loads((DATA / (prefix + "building-footprints.json")).read_bytes())["sources"]}
    attributes = {}
    for code, url in sorted(urls.items()):
        if code == "46222":  # Already in the municipal Simulator fabric
            continue
        with ZipFile(source(cache, code + ".zip", url)) as archive:
            with archive.open(f"A.ES.SDGC.BU.{code}.building.gml") as gml:
                for _, el in ET.iterparse(gml, events=("end",)):
                    if not el.tag.endswith("}Building"):
                        continue
                    key = el.findtext(".//{*}localId")
                    date = el.findtext(".//{*}dateOfConstruction/{*}DateOfEvent/{*}beginning") or ""
                    year = int(date[:4]) if re.match(r"^[12]\d{3}-", date) else 0
                    usage = (el.findtext("{*}currentUse") or "unknown").split("_")[-1]
                    if key:
                        attributes[code, key] = (year, usage)
                    el.clear()
    return attributes


def simulator():
    """Keep the original order of each 500 m block and its frontage data."""
    for path in sorted((TERRITORY / "building-fabric").glob("*.bin")):
        for key, rows in json.loads(gzip.decompress(path.read_bytes())).items():
            buildings = json.loads((TERRITORY / "b" / (key + ".json")).read_bytes())["buildings"]
            for b, row in zip(buildings, rows, strict=True):
                assert b["id"] == row[0], (key, b["id"], row[0])
                yield key, b, row
