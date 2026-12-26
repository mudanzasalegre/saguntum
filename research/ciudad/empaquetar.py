"""Produce a compact lookup of orthometric roof sections and an audit inventory."""
from cnig import *
from collections import Counter,defaultdict
import csv

def package(naves=True,destination=ASSET,equipos=True):
    parts={}
    table=[]
    index=defaultdict(list)
    for f in sorted((QA/'ajustes').glob('*.json')):
        doc=load(f)
        buildings={b['id']:b for b in load(TERRITORY/'b'/(doc['sector']+'.json'))['buildings']}
        for row in doc['rows']:
            id=row['id'];assert id not in parts
            ring=np.asarray(buildings[id]['rings'][0])
            sizes=np.rint(np.ptp(ring,axis=0)*10).astype(int).tolist()
            parts[id]=row['model'][:3]+sizes+row['model'][3:]
            table.append(dict(row,sector=doc['sector']))
            index[row['tile']].append(row)
    data={'schema':1,'parts':dict(sorted(parts.items())),'foot':load(QA/'muros-antes.json')['candidates']}
    extra=[]
    if naves:
        extra=sorted(load(QA/'naves'/'pliegues.json')['accepted'],key=lambda r:r['id'])
        data['warehouses']={r['id']:r['model'] for r in extra}
        assert len(data['warehouses'])==len(extra)
        assert not set(parts).intersection(data['warehouses'])
        for row in extra:row['kind']='industria'
        if equipos:
            from registro_naves import aerial_registrations
            data['registeredAerial']=aerial_registrations(extra)
            data['fittings']=load(QA/'equipos/equipos.json')
            assert set(data['fittings']).issubset(data['warehouses'])
    destination.mkdir(exist_ok=True,parents=True)
    name=destination/'cubiertas.bin'
    name.write_bytes(gzip.compress(json.dumps(data,separators=(',',':'),allow_nan=False).encode(),compresslevel=9,mtime=0))
    def summary(rows):
        if not rows:return None
        a=np.array([r['original'] for r in rows]);v=np.array([r['final'] for r in rows])
        n=int(a[:,0].sum())
        return {'parts':len(rows),'kinds':dict(Counter(r['kind'] for r in rows)),'holes':sum(r['holes'] for r in rows),
                'areaM2':round(sum(r['area'] for r in rows),2),
                'returns':sum(r['n'] for r in rows),'testN':n,
                'testRMSE':[round(math.sqrt(float(x[:,1].sum())/n),4) for x in [a,v]],
                'testMAE':[round(float(x[:,2].sum())/n,4) for x in [a,v]],
                'testMedianOfMedians':[round(float(np.median(x[:,3])),4) for x in [a,v]],
                'testPartsSmallerRMSE':sum(r['original'][1]>r['final'][1] for r in rows)}
    sources_used={k:load(files(k)[2]) for k in sources()}
    info={'schema':1,'model':summary(table),'packed':{'bytes':name.stat().st_size,'sha256':digest(name)},
          'sectors':sorted({r['sector'] for r in table}),
          'tiles':{k:dict(stats=summary(index[k]),source=sources()[k]['url'],scan=v) for k,v in sources_used.items()}}
    if extra:
        info['warehouses']=dict(**summary(extra),folds=sum(r['folds'] for r in extra),
                                annexes=sum(len(r['model'][8]) for r in extra))
        info['combined']=summary(table+extra)
        print(info['warehouses'])
    save(QA/'balance-cubiertas.json',info,2)
    print(info['model'],info['packed'])
    with (QA/'partes.csv').open('w',encoding='utf-8-sig',newline='') as fp:
        out=csv.writer(fp)
        out.writerow(['id','sector','tesela','area_m2','patios','tipo','usos','planta','suelo_m','antes_cima','ahora_cima','ahora_alero','n','prueba','rms_antes','rms_ahora','parametros'])
        for r in extra:
            r.update(usage=r['use'],floor=r['base'],eave=r['low'])
        for r in sorted(table+extra,key=lambda r:r['id']):
            out.writerow([r[k] for k in ('id','sector','tile','area','holes','kind','usage','levels','floor','before','peak','eave','n')]+[r['final'][0]]+
                         [round(math.sqrt(x[1]/x[0]),4) for x in (r['original'],r['final'])]+[json.dumps(parts.get(r['id'],r['model']),separators=(',',':'))])
if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sin-naves',action='store_true',help='Reproducir la primera entrega sobre el mismo inventario')
    parser.add_argument('--prueba',action='store_true',help='Escribir el binario en la caché de control')
    parser.add_argument('--sin-equipos',action='store_true',help='Omitir los elementos menores de las cubiertas')
    opts=parser.parse_args()
    package(not opts.sin_naves,QA/'reconstruccion' if opts.prueba else ASSET,not opts.sin_equipos)
