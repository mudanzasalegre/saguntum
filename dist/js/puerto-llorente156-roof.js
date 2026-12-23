// RC8440216YJ3984A part3, rear body of Teodoro Llorente 156 (DGC).
// CNIG 2023 inner 0.5 m cells support a shallow measured plane. The stock
// ortho corroborates a discrete rear envelope, not exact exterior finish.
// Preserve every lower blind wall and its eaves; no new window, tile,
// surveyed parapet, roof hardware, front P1 or rear P2 is inferred.
const target={"id":"cat-8440216YJ3984A_part3-0","height":11,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#c0b2a4","rings":[[[8334.1,1187.2],[8335,1185.8],[8333,1184.5],[8334.8,1181.6],[8332.5,1180.3],[8330.7,1183.1],[8329,1182.1],[8326.5,1186],[8332.4,1189.8]]]},
 profile=["cat-8440216YJ3984A_part3-0","s/c/c/s/s/s/s/s/s",null,null,1974,"666656566"],
 aerial=["8440216YJ3984A_part3-0",110,12628644,0,[[665,380,670,372,666,369,670,363,665,361,661,366,658,364,653,372]]];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const at=([x,z])=>18.670980326334664+0.08002859278031656*(x-8330.85)+0.01286787746026812*(z-1185.9);
const plan=ring=>({at,peak:Math.max(...ring.map(at))});
const groundOK=(floor,high,far=false)=>Number.isFinite(floor)&&Number.isFinite(high)&&floor>=6.09&&floor<=6.11&&high>=6.18&&high<=(far?6.21:6.20);
export function llorente156Local(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.height!==target.height||b.levels!==target.levels||b.usage!==target.usage||
    b.heightSource!==target.heightSource||b.roofColor!==target.roofColor||!same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!groundOK(floor,high))return null;
 return plan(rings[0]);
}
// Exact retained P3 far row only. Never restore P1/P2 or move neighbors.
export function withLlorente156Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=[];for(const[k,rs]of Object.entries(parcels))for(const r of rs)if(r[0]===aerial[0]||r[0]===':'+target.id)matches.push([k,r]);
 if(matches.length!==1||matches[0][0]!==sector||!same(matches[0][1],aerial))return null;
 const ring=aerial[4][0].flatMap((v,i)=>i%2===0?[[8000+v/2,1000+aerial[4][0][i+1]/2]]:[]);
 const g=ring.map(p=>heightAt(...p)).sort((a,b)=>a-b);
 if(!g.every(Number.isFinite)||!groundOK(g[g.length>>1],g.at(-1),true))return null;
 return new Map([[matches[0][1],plan(ring)]]);
}
