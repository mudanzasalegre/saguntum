"""Index the authorised public CNIG clouds in a disposable local cache.

Coordinates are integer mm in the Simulator frame (X east, Z south, Y elevation).
Never writes to the original scans. Each index can be opened as a memory map.
"""
from pathlib import Path
from datetime import datetime, timezone, timedelta
import os,sys,json,hashlib,math,argparse,gzip
from functools import lru_cache

ROOT=Path(__file__).resolve().parents[2]
QA=ROOT/'research/qa-integracion/ciudad'
TERRITORY=ROOT/'dist/assets/territory'
DOC=ROOT/'docs/sagunto-miniatura/ciudad'
DATA=ROOT/'dist/assets/data'
ASSET=TERRITORY/'ciudad'
CACHE=QA/'nubes'
if (QA.parent/'libs').exists():
    sys.path.insert(0,str(QA.parent/'libs'))
import numpy as np

def load(path):
    path=Path(path)
    with path.open('rb') as f:
        compressed=f.read(2)==b'\x1f\x8b'
        f.seek(0)
        return json.load(gzip.GzipFile(fileobj=f) if compressed else f)

def save(path,data,indent=None):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,ensure_ascii=False,indent=indent,allow_nan=False,
                               separators=(',',':') if indent is None else None)+'\n',encoding='utf-8')

def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def sources():
    return {f['tile']:f for f in load(ROOT/'research/blender/lidar-cnig.json')['tiles']}

def point_date(gps):
    # LAS standard adjusted GPS time, leap offset of 18 s for these 2023 flights.
    return (datetime(1980,1,6,tzinfo=timezone.utc)+timedelta(seconds=float(gps)+1e9-18)).isoformat()

def offset(tile):
    east,north=map(int,tile.split('-'))
    return (east-730)*1000,(4395-north)*1000

def grid_name(i,j):
    return f'{730+i}-{4395-j}'

def files(tile):
    return CACHE/(tile+'.npy'), CACHE/(tile+'.index.npy'), CACHE/(tile+'.json')

# Keep diagnostics (echo count, RGBI, flight line) separate from the fitted heights.
DTYPE=np.dtype([('x','<i4'),('z','<i4'),('y','<i4'),('s','<u2'),('i','<u2'),
                ('c','u1'),('echo','u1'),('rgbn','u1',4)])
VERSION=2
N=100  # 10 m spatial bins

def prepare(record,folder):
    import laspy
    tile=record['tile']
    cloud,index,meta=files(tile)
    if all(p.is_file() for p in (cloud,index,meta)):
        q=load(meta)
        if q['sha256']==record['sha256'] and q['cache_version']==VERSION:
            return q
    name=record['name']
    assert name==Path(name).name and tile in name
    raw=folder/name
    if not raw.is_file():raise FileNotFoundError(raw)
    if raw.stat().st_size!=record['bytes'] or digest(raw)!=record['sha256']:
        raise ValueError(f'La huella del archivo no coincide: {tile}')
    CACHE.mkdir(parents=True,exist_ok=True)
    ox,oz=offset(tile)
    with laspy.open(raw,laz_backend=laspy.LazBackend.Lazrs) as fp:
        h=fp.header
        if h.parse_crs().to_epsg()!=25830 or h.point_count!=record['points']:
            raise ValueError(f'CRS o número de retornos inesperado: {tile}')
        assert h.global_encoding.gps_time_type==1
        rows=np.empty(h.point_count,dtype=DTYPE)
        start=0;tmin=math.inf;tmax=-math.inf
        flags=0
        for pts in fp.chunk_iterator(600000):
            flag=np.asarray(pts.synthetic)|np.asarray(pts.withheld)|np.asarray(pts.overlap)
            flags+=int(np.sum(flag>0))
            use=(flag==0)&np.isin(np.asarray(pts.classification),[2,3,4,5,6,9,17])
            m=int(use.sum())
            if not m:continue
            row=rows[start:start+m]
            start+=m
            gps=np.asarray(pts.gps_time)[use]
            tmin=min(tmin,gps.min());tmax=max(tmax,gps.max())
            row['x']=np.rint((np.asarray(pts.x)[use]-730000)*1000)
            row['z']=np.rint((4395000-np.asarray(pts.y)[use])*1000)
            row['y']=np.rint(np.asarray(pts.z)[use]*1000)
            row['c']=pts.classification[use]
            row['s']=pts.point_source_id[use]
            row['i']=pts.intensity[use]
            row['echo']=np.asarray(pts.return_number)[use]+16*np.asarray(pts.number_of_returns)[use]
            for j,k in enumerate(('red','green','blue','nir')):
                row['rgbn'][:,j]=pts[k][use]>>8
    rows=rows[:start]
    ix=(rows['x']-int(ox*1000))//10000
    iz=(rows['z']-int(oz*1000))//10000
    if not (np.all((-1<=ix)&(ix<=N)) and np.all((-1<=iz)&(iz<=N))):
        raise ValueError(f'Los límites no coinciden con la cuadrícula: {tile}')
    keys=np.clip(ix,0,N-1)+N*np.clip(iz,0,N-1)
    # Stable, reproducible order. Remove duplicate 3-D observations of a given class.
    order=np.lexsort((rows['y'],rows['z'],rows['x'],rows['c'],keys))
    out=rows[order];del rows
    keep=np.zeros(len(out),dtype=bool)
    keep[0]=True
    for field in ('x','z','y','c'):
        keep[1:] |= out[field][1:]!=out[field][:-1]
    out=out[keep]
    counts=np.bincount(keys[order][keep],minlength=N*N)
    offs=np.concatenate([[0],np.cumsum(counts)]).astype('<u4')
    np.save(cloud,out,allow_pickle=False)
    np.save(index,offs,allow_pickle=False)
    stats=dict(tile=tile,sha256=record['sha256'],cache_version=VERSION,points=h.point_count,
               excludedFlags=flags,duplicates=start-len(out),kept=len(out),
               utc=[point_date(tmin),point_date(tmax)],
               classes={str(int(k)):int(v) for k,v in zip(*np.unique(out['c'],return_counts=True))})
    save(meta,stats,2)
    return stats

@lru_cache(maxsize=12)
def scan(tile):
    data,index,meta=files(tile)
    if not meta.is_file():return None
    return np.load(data,mmap_mode='r'),np.load(index,mmap_mode='r')

def select(bounds,classes=(6,),exact=True):
    """Window in metres, closed bounds. Work tile by tile, not with merged clouds."""
    x0,z0,x1,z1=bounds; chunks=[]
    for i in range(math.floor((x0-.001)/1000),math.floor((x1+.001)/1000)+1):
        for j in range(math.floor((z0-.001)/1000),math.floor((z1+.001)/1000)+1):
            tile=grid_name(i,j)
            pair=scan(tile)
            if pair is None:continue
            pts,idx=pair
            x,z=offset(tile)
            a=max(0,min(N-1,math.floor((x0-x)/10)))
            b=max(0,min(N-1,math.floor((x1-x)/10)))
            c=max(0,min(N-1,math.floor((z0-z)/10)))
            d=max(0,min(N-1,math.floor((z1-z)/10)))
            for row in range(c,d+1):
                lo=idx[N*row+a];hi=idx[N*row+b+1]
                if hi>lo:chunks.append(pts[lo:hi])
    if not chunks:return np.empty(0,dtype=DTYPE)
    pts=np.concatenate(chunks)
    ok=np.isin(pts['c'],classes) if len(classes)>1 else pts['c']==classes[0]
    if exact:
        ok &= (pts['x']>=x0*1000)&(pts['x']<=x1*1000)&(pts['z']>=z0*1000)&(pts['z']<=z1*1000)
    return pts[ok]

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('tiles',nargs='*')
    cli.add_argument('--folder',type=Path,default=Path.home()/'Downloads')
    args=cli.parse_args()
    records=sources()
    for tile in args.tiles or records:
        q=prepare(records[tile],args.folder)
        print(tile, q['utc'][0], q['classes'],flush=True)
