"""Store selected internal runtime documents as deterministic same-origin gzip.
run: python research/site-pack/pack.py {pack,verify,unpack} [--output DIRECTORY]
unpack writes a pristine ordinary JSON copy for researchers; never overwrites unrelated files.
"""
import argparse,gzip,hashlib,io,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DATA=ROOT/'dist/assets/data'; MAN=Path(__file__).with_name('documents.json')
def gz(buf):
    out=io.BytesIO()
    with gzip.GzipFile(fileobj=out,filename='',mode='wb',compresslevel=6,mtime=0) as f:f.write(buf)
    return out.getvalue()
def digest(buf):return hashlib.sha256(buf).hexdigest()
def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('mode',choices=('verify','pack','unpack','update'));ap.add_argument('--output',type=Path);ap.add_argument('--document');args=ap.parse_args()
    records=json.loads(MAN.read_text())['documents']
    if args.mode=='unpack' and not args.output:ap.error('specify --output for raw originals')
    if args.mode=='update':
        n=args.document
        if n not in records:ap.error('specify one existing --document without its .json extension for an intentional source update')
        raw=DATA/(n+'.json');b=raw.read_bytes();json.loads(b);out=gz(b)
        # Never destroy the raw source before the manifest, payload, and unpacked bytes have been verified.
        if gzip.decompress(out)!=b:raise ValueError('round trip mismatch')
        (DATA/(n+'.json.gz')).write_bytes(out)
        records[n]={'bytes':len(b),'sha256':digest(b),'gzipBytes':len(out),'gzipSha256':digest(out)}
        MAN.write_text(json.dumps({'format':'gzip-v1','documents':records},indent=2,sort_keys=True)+'\n')
        print('Updated '+n+'; review original and gzip SHA, then run pack and verify.');return
    for n,item in records.items():
        name=n+'.json'; packed=DATA/(name+'.gz'); plain=DATA/name
        # A fresh GIS generator can emit into its original working path. Never silently replace different content.
        if args.mode=='pack' and plain.exists():
            b=plain.read_bytes()
            if digest(b)!=item['sha256']:raise ValueError(f'{n}: source changed; review and regenerate the explicit manifest before packaging')
            out=gz(b)
            if digest(out)!=item['gzipSha256']:raise ValueError(f'{n}: unexpected gzip encoder or settings')
            packed.write_bytes(out);plain.unlink()
        data=packed.read_bytes(); b=gzip.decompress(data)
        if len(b)!=item['bytes'] or len(data)!=item['gzipBytes'] or digest(data)!=item['gzipSha256'] or digest(b)!=item['sha256']:raise ValueError('bad payload: '+n)
        if args.mode in ('verify','pack') and plain.exists():raise ValueError('release unexpectedly contains a raw duplicate: '+n)
        if args.mode=='unpack':
            args.output.mkdir(parents=True,exist_ok=True);target=args.output/name
            if target.exists() and target.read_bytes()!=b:raise FileExistsError(target)
            target.write_bytes(b)
    print(f'{args.mode}: {len(records)} exact documents, {sum(x["bytes"] for x in records.values())} source bytes')
if __name__=='__main__':main()

