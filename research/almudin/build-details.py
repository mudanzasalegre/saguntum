"""Reproduce the two photographic details from Joanbanjo's licensed original."""
import argparse
import hashlib
from pathlib import Path
import sys
from PIL import Image, ImageOps

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'geospatial'))
from facade_evidence import rectify

parser=argparse.ArgumentParser()
parser.add_argument('original',type=Path)
parser.add_argument('destination',type=Path)
args=parser.parse_args()
expected_sha='d7fd839ce8fbd626ec34e1240b08e33b4f4c2cf4da834346126aef1271646dfa'
if hashlib.sha256(args.original.read_bytes()).hexdigest()!=expected_sha:
    raise ValueError('Unexpected photograph or revision')
args.destination.mkdir(parents=True,exist_ok=True)
with Image.open(args.original) as image:
    photo=ImageOps.exif_transpose(image)
    # Pixel quadrilaterals use the 4608 × 3072 original, TL TR BR BL. Sizes
    # are texture pixels chosen for the model. These are not surveyed metres.
    leaves=rectify(photo,[(1659,788),(3146,781),(3133,2763),(1650,2764)],500,656)
    escutcheon=rectify(photo,[(2246,244),(2566,244),(2562,678),(2239,678)],194,258)
    # Put a small gutter around each detail for mipmaps. Each mesh only
    # samples its own rectangle. No photograph is applied across an opening.
    atlas=Image.new('RGB',(712,672),leaves.getpixel((250,327)))
    for tile,x,y in [(leaves,4,8),(escutcheon,510,8)]:
        w,h=tile.size
        atlas.paste(tile,(x,y))
        atlas.paste(tile.crop((0,0,1,h)).resize((4,h)),(x-4,y))
        atlas.paste(tile.crop((w-1,0,w,h)).resize((4,h)),(x+w,y))
        atlas.paste(tile.crop((0,0,w,1)).resize((w,4)),(x,y-4))
        atlas.paste(tile.crop((0,h-1,w,h)).resize((w,4)),(x,y+h))
    atlas.save(args.destination/'detalles.webp',quality=84,method=6)
    photo.thumbnail((660,440),Image.Resampling.LANCZOS)
    photo.convert('RGB').save(args.destination/'portal-2018.webp',quality=79,method=6)
