#!/usr/bin/env python3
"""Check or regenerate the two exact territorial height transport assets."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
from struct import iter_unpack, pack

def horizontal_delta(raw, width):
    data = [v for (v,) in iter_unpack("<H", raw)]
    for i in range(len(data) - 1, 0, -1):
        if i % width:
            data[i] = (data[i] - data[i - 1]) & 65535
    return pack(f"<{len(data)}H", *data)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("assets", type=Path, default="dist/assets/territory", nargs="?")
    parser.add_argument("--metadata", type=Path, help="override world.json; --write stamps it")
    parser.add_argument("--out", type=Path, help="directory with the packed files, defaults to assets")
    parser.add_argument("--write", action="store_true", help="regenerate (default just checks)")
    args = parser.parse_args()
    meta = args.metadata or (args.assets / "world.json")
    original = meta.read_text()
    terrain = json.loads(original)["terrain"]
    for grid in (terrain, terrain["detail"]):
        source = args.assets / grid["heights"]
        raw = source.read_bytes()
        if len(raw) != grid["width"] * grid["height"] * 2:
            raise SystemExit(f"Unexpected grid dimensions: {source}")
        sha = hashlib.sha256(raw).hexdigest()
        stamp = {"format": "row-delta-u16le+gzip-v1", "rawSha256": sha}
        if grid.get("heightTransport") != stamp and not args.write:
            raise SystemExit(f"Wrong or missing transport stamp: {source}")
        payload = horizontal_delta(raw, grid["width"])
        dest = (args.out or args.assets) / (source.stem + "-row-delta-" + sha[:16] + ".gz")
        if args.write:
            with dest.open("wb") as stream:
                with gzip.GzipFile(fileobj=stream, filename="", mode="wb", mtime=0, compresslevel=9) as encoded:
                    encoded.write(payload)
            grid["heightTransport"] = stamp
        if gzip.decompress(dest.read_bytes()) != payload:
            raise SystemExit(f"Packed grid does not match the source: {dest}")
        print(f"{source.name}: {len(raw)} -> {dest.stat().st_size} B, sha256(raw)={sha}")
    if args.write:
        world = json.loads(original)
        world["terrain"] = terrain
        meta.write_text(json.dumps(world, ensure_ascii=False, separators=(",", ":")) + "\n")

if __name__ == "__main__":
    main()
