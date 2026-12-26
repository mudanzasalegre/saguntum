// RC8340722YJ3983G part1 (ICV portal 154, directional association).
// CNIG 2023 inner deck samples + ICV 2025 outline: nominal 12.00 m
// absolute cap. Shift only the blind upper envelope; no surveyed facade,
// new floor count, hardware, panel, opening, or parapet is claimed.
const target={"id":"cat-8340722YJ3983G_part1-0","height":3,"heightSource":"lidar","usage":"residential","levels":1,"roofColor":"#cabeb3","rings":[[[8273.4,1206.5],[8274.8,1204.5],[8277.6,1200.9],[8279.7,1198.1],[8279.2,1197.8],[8277.7,1196.9],[8276,1199.5],[8273.3,1197.6],[8274.9,1195.2],[8273.4,1194.2],[8271.2,1197.8],[8274,1199.4],[8272.6,1201.9],[8269.7,1200.1],[8267.7,1203.1],[8270,1204.5]]]},
 profile=["cat-8340722YJ3983G_part1-0","s/s/s/s/s/c/c/c/s/s/s/s/s/s/f/f",[14,.75],null,1930,"utsklklkltjsjsrk"],
 aerial=["8340722YJ3983G_part1-0",30,13287091,0,[[547,413,559,396,555,394,552,399,547,395,550,390,547,388,542,396,548,399,545,404,539,400,535,406]]];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),top=12;
const datumOK=(floor,high,far=false)=>Number.isFinite(floor)&&Number.isFinite(high)&&
 floor>=5.99&&floor<=(far?6.02:6.01)&&high>=6.09&&high<=(far?6.12:6.11);
export function cendoya154LocalTop(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.usage!==target.usage||b.heightSource!==target.heightSource||
    b.height!==target.height||b.levels!==target.levels||b.roofColor!==target.roofColor||
    !same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!datumOK(floor,high))return null;
 return top;
}
// Retained exact P1 far record only. P2 was absent in both public v91
// and working package; do not introduce a speculative supplemental row.
export function withCendoya154Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=[];
 for(const[k,rs]of Object.entries(parcels))for(const r of rs){
  const id=r[0][0]===':'?r[0].slice(1):'cat-'+r[0];
  if(id===target.id)matches.push([k,r]);
 }
 const row=matches[0]?.[1];
 if(matches.length!==1||matches[0][0]!==sector||!same(row,aerial))return null;
 const g=aerial[4].flatMap(a=>a.flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+a[i+1]/2)]:[])).sort((a,b)=>a-b);
 if(!g.every(Number.isFinite)||!datumOK(g[g.length>>1],g.at(-1),true))return null;
 return row;
}
