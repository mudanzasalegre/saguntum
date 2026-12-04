"""Audit where Atlas/Simulator network centerlines meet Sagunto sector seams.

Report same-source geometric joins, not pedestrian eligibility or measured grade.
Usage: python research/geospatial/audit_core_seams.py 20 21 [--repo path]
"""
import argparse
from collections import defaultdict
import json
from pathlib import Path


def document(path):
    return json.loads(path.read_text(encoding="utf-8"))


def seam(first, second, plan):
    x0,z0,x1,z1 = plan["bounds_xz"]
    size = plan["sector_size_m"]
    width = (x1-x0)//size
    height = (z1-z0)//size
    def cell(n):
        if not 1 <= n <= width*height:
            raise ValueError(f"sector fuera de la cuadrícula: {n}")
        i=n-1
        return x0//size+i%width, z0//size+i//width
    a,b=cell(first),cell(second)
    if sum(abs(i-j) for i,j in zip(a,b))!=1:
        raise ValueError("los sectores deben compartir un lado")
    axis=0 if a[0]!=b[0] else 1
    return axis, max(a[axis],b[axis])*size, a[1-axis]*size, (a[1-axis]+1)*size


def contacts(records, axis, cut, lo, hi):
    """Group each crossing by source, then by position and side of approach."""
    events=defaultdict(list)
    collinear=set()
    for mode, line in records:
        points=line["points"]
        k=(mode,str(line.get("osm",line["id"])))
        for j,(a,b) in enumerate(zip(points,points[1:])):
            u,v=a[axis]-cut,b[axis]-cut
            if u==v==0:
                if max(min(a[1-axis],b[1-axis]),lo)<min(max(a[1-axis],b[1-axis]),hi):
                    collinear.add(k)
                continue
            if (u>0 and v>0) or (u<0 and v<0):
                continue
            ratio=-u/(v-u)
            at=a[1-axis]+ratio*(b[1-axis]-a[1-axis])
            if not lo<at<hi:  # exactly at a corner belongs to neither side's audit
                continue
            deck=line.get("deck")
            elevation=(deck[j]+ratio*(deck[j+1]-deck[j])
                       if deck and len(deck)==len(points) and
                       isinstance(deck[j],(int,float)) and isinstance(deck[j+1],(int,float))
                       else None)
            for s in ({-1 if value<0 else 1 for value in (u,v) if value}):
                events[k].append((at,s,str(line["id"]),line.get("name") or "",elevation))
    return events,collinear


def audit(records, bounds, gap_m=0.25):
    """Pair approaches within tolerance; only same-source records may match."""
    events,collinear=contacts(records,*bounds)
    results=[]
    for key, hits in sorted(events.items()):
        groups=[]
        for hit in sorted(set(hits),key=lambda q:(q[0],q[1],q[2],q[3],float("-inf") if q[4] is None else q[4])):
            if not groups or hit[0]-groups[-1][0][0]>gap_m:
                groups.append([])
            groups[-1].append(hit)
        for group in groups:
            left=[q for q in group if q[1]<0]; right=[q for q in group if q[1]>0]
            levels=[q[4] for q in group if q[4] is not None]
            results.append({
                "network":key[0],"source_id":key[1],
                "name":next((q[3] for q in group if q[3]),""),
                "along_m":round(sum(q[0] for q in group)/len(group),2),
                "join":bool(left and right),
                "negative_side_ids":sorted({q[2] for q in left}),
                "positive_side_ids":sorted({q[2] for q in right}),
                "deck_max_delta_m":round(max(levels)-min(levels),3) if len(levels)>1 and
                    any(q[4] is not None for q in left) and any(q[4] is not None for q in right) else None,
            })
    return results,sorted(collinear)


def network_records(path,bounds):
    axis,cut,lo,hi=bounds
    for tile in document(path/"index.json")["tiles"]:
        b=tile["bounds"]
        if not (b[axis]<=cut<=b[axis+2] and lo<b[3-axis] and hi>b[1-axis]):
            continue
        data=document(path/tile["url"])
        for mode in ("roads","rail"):
            yield from ((mode, w) for w in data[mode])


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("first",type=int)
    parser.add_argument("second",type=int)
    parser.add_argument("--repo",type=Path,default=Path(__file__).resolve().parents[2])
    args=parser.parse_args()
    plan=document(args.repo/"research/geospatial/sagunto-core-zones.json")
    path=args.repo/"dist/assets/network"
    bounds=seam(args.first,args.second,plan)
    if document(path/"index.json")["origin"]!=plan["origin"]:
        raise ValueError("el origen de la red no coincide con la cuadrícula")
    rows,collinear=audit(network_records(path,bounds),bounds)
    print(json.dumps({"sectors":sorted((args.first,args.second)),
                      "axis":"x" if bounds[0]==0 else "z","cut_m":bounds[1],
                      "contacts":rows,"along_boundary":collinear},indent=2,ensure_ascii=False))


if __name__=="__main__":
    main()
