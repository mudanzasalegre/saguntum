"""Rectify explicitly reviewed, locally supplied facade photographs; no scraping.
The output is a reusable texture/evidence pack, not a claim of automatic mesh binding.
"""
import argparse
from datetime import date
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
import numpy as np
from PIL import Image,ImageOps

SCHEMA='saguntum-facade-evidence/1'
LICENSES={'CC-BY-4.0','CC-BY-SA-4.0','CC0-1.0','OWN-AUTHORIZED'}


def require(ok,message):
    if not ok:raise ValueError(message)


def sha(path):
    with path.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()


def read(path):return json.loads(Path(path).read_text(encoding='utf-8-sig'))


def checked_image(root,record,known):
    require(isinstance(record,dict),'Invalid photo record')
    rid=record.get('id','');require(isinstance(rid,str) and re.fullmatch('[a-z0-9][a-z0-9_-]{0,79}',rid),'Invalid photo id')
    require(record.get('building_id') in known,'Unknown building part')
    require(isinstance(record.get('facade_key'),str) and record['facade_key'].strip(),'Missing reviewed facade identity')
    provider=record.get('provider');license=record.get('license')
    require(provider in ('own','authorized','mapillary','wikimedia') and license in LICENSES,'Unsupported source/license')
    require(record.get('rights_confirmed') is True and record.get('privacy_reviewed') is True,'Rights/privacy review required')
    require(isinstance(record.get('attribution'),str) and record['attribution'].strip(),'Missing attribution')
    date.fromisoformat(record['capture_date'])
    url=record.get('source_url','');u=urlsplit(url);host=(u.hostname or '').lower()
    require(not url or (u.scheme=='https' and host and not u.username and not u.password),'Unsafe source URL')
    require(not any(x in host.split('.') for x in ('google','googleapis','googleusercontent','gstatic','goo')),'Google imagery is not an offline source')
    if provider=='mapillary':require(license=='CC-BY-SA-4.0' and (host=='mapillary.com' or host.endswith('.mapillary.com')),'Mapillary license or source URL mismatch')
    if provider=='wikimedia':require(license!='OWN-AUTHORIZED' and (host=='commons.wikimedia.org' or host=='upload.wikimedia.org'),'Wikimedia license or source URL mismatch')
    rel=record.get('image','');require(isinstance(rel,str) and rel and not Path(rel).is_absolute(),'Image must be relative')
    path=(root/rel).resolve();require(path.is_relative_to(root) and path.is_file() and path.stat().st_size<=100_000_000,'Invalid image path/size')
    require(record.get('sha256')==sha(path),'Photo SHA256 mismatch')
    return path


def rectify(image,quad,width,height):
    """TL,TR,BR,BL corners in EXIF-corrected source pixel coordinates."""
    q=np.asarray(quad,dtype=float);require(q.shape==(4,2) and np.isfinite(q).all(),'Invalid image quad')
    require((q>=0).all() and (q[:,0]<=image.width-1).all() and (q[:,1]<=image.height-1).all(),'Quad outside photograph')
    edges=np.roll(q,-1,axis=0)-q;cross=edges[:,0]*np.roll(edges,-1,axis=0)[:,1]-edges[:,1]*np.roll(edges,-1,axis=0)[:,0]
    require((cross>1).all(),'Quad must be clockwise, convex and nondegenerate')
    dst=((0,0),(width-1,0),(width-1,height-1),(0,height-1));a=[];b=[]
    for (x,y),(u,v) in zip(dst,q):
        a.extend(([x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]));b.extend((u,v))
    coeff=np.linalg.solve(np.asarray(a),np.asarray(b))
    return image.convert('RGB').transform((width,height),Image.Transform.PERSPECTIVE,tuple(coeff),Image.Resampling.BICUBIC)


def build(inventory,manifest,root,output):
    root=Path(root).resolve();output=Path(output).resolve()
    require(root.is_dir() and not output.is_relative_to(root) and not root.is_relative_to(output),'Input/output directories must be independent')
    known={r['id'] for r in read(inventory)['buildings']};data=read(manifest)
    require(data.get('schema')==SCHEMA and isinstance(data.get('photos'),list),'Invalid facade evidence manifest')
    require(data['photos'],'No reviewed photographs; do not claim new coverage')
    stage=output.with_name(output.name+'.partial');require(not output.exists() and not stage.exists(),'Output exists; choose a fresh directory')
    stage.mkdir(parents=True);seen=set();rows=[]
    for r in data['photos']:
        path=checked_image(root,r,known);rid=r['id'];key=(r['building_id'],r['facade_key'])
        require(rid not in seen and key not in {(x['building_id'],x['facade_key']) for x in rows},'Duplicate photo/facade')
        seen.add(rid);dims=[r.get('facade_width_m'),r.get('facade_height_m')]
        require(all(type(x) in (float,int) and np.isfinite(x) and .25<=x<=100 for x in dims),'Invalid surveyed/estimated facade dimensions')
        w,h=(max(32,min(2048,round(x*128))) for x in dims)
        with Image.open(path) as raw:
            require(raw.width*raw.height<=50_000_000,'Photo pixel budget exceeded')
            image=ImageOps.exif_transpose(raw)
            result=rectify(image,r['quad_px'],w,h)
        dest=stage/(rid+'.png');result.save(dest)
        rows.append({**{k:r[k] for k in ('id','building_id','facade_key','provider','license','attribution','capture_date','sha256','quad_px','facade_width_m','facade_height_m')},
                     'source_url':r.get('source_url',''),'texture':dest.name,'texture_sha256':sha(dest),'size_px':[w,h],
                     'operation':'perspective rectification; EXIF removed','binding':'manual review required; not yet rendered',
                     'share_alike':r['license']=='CC-BY-SA-4.0'})
    report={'schema':SCHEMA,'status':'prepared','photos':rows,'building_parts':len({r['building_id'] for r in rows}),
            'scope':'licensed source textures staged, no automatic facade reconstruction or visual acceptance'}
    (stage/'manifest.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf-8');stage.rename(output);return report


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('inventory','manifest','image-root','output'):p.add_argument('--'+name,required=True,type=Path)
    a=p.parse_args();r=build(a.inventory,a.manifest,a.image_root,a.output);print(json.dumps({'status':r['status'],'photos':len(r['photos']),'building_parts':r['building_parts']}))

if __name__=='__main__':main()
