// RC8339913YJ3983G part3, rear body of ICV portal Poeta Llombart 45.
// CNIG 2023 inner 0.5 m cells fit one shallow plane. ICV 2025 confirms
// a distinct rear roof envelope, not the street-side P2 tiled roof.
// Retain stock lower blind walls, material slot and bay height; no new
// facade opening, floor count, hardware or parapet is inferred.
const target={"id":"cat-8339913YJ3983G_part3-0","height":6,"heightSource":"lidar","usage":"residential","levels":3,"roofColor":"#a49486","rings":[[[8271.8,1274.9],[8273.3,1272.5],[8275.4,1269],[8270.9,1266.2],[8272.7,1263.3],[8270.9,1262],[8267,1268.1],[8269,1269.5],[8267.4,1272.2]]]},
 profile=["cat-8339913YJ3983G_part3-0","s/s/s/s/s/s/s/s/s",null,null,1972,"umddtccdk"],
 aerial=["8339913YJ3983G_part3-0",60,10785926,0,[[544,550,551,538,542,532,545,527,542,524,534,536,538,539,535,544]]];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const at=([x,z])=>14.325810773-.043370500*(x-8271.25)+.057986485*(z-1270.25);
const plan=ring=>({at,peak:Math.max(...ring.map(at))});
const groundOK=(floor,high,far=false)=>Number.isFinite(floor)&&Number.isFinite(high)&&
 floor>=(far?5.95:5.92)&&floor<=(far?5.97:5.95)&&high>=5.98&&high<=6.00;
export function llombart45Local(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.height!==target.height||b.levels!==target.levels||
    b.heightSource!==target.heightSource||b.usage!==target.usage||
    b.roofColor!==target.roofColor||!same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!groundOK(floor,high))return null;
 return plan(rings[0]);
}
// Adjust only the retained exact P3 row. No P1/P2 restoration, even if an old
// package once included P2. Guard package, uniqueness, contour and terrain.
export function withLlombart45Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=[];
 for(const[k,rs]of Object.entries(parcels))for(const r of rs){
  const id=r[0][0]===':'?r[0].slice(1):'cat-'+r[0];
  if(id===target.id)matches.push([k,r]);
 }
 const row=matches[0]?.[1];
 if(matches.length!==1||matches[0][0]!==sector||!same(row,aerial))return null;
 const ring=aerial[4][0].flatMap((v,i)=>i%2===0?[[8000+v/2,1000+aerial[4][0][i+1]/2]]:[]);
 const g=ring.map(p=>heightAt(...p)).sort((a,b)=>a-b);
 if(!g.every(Number.isFinite)||!groundOK(g[g.length>>1],g.at(-1),true))return null;
 return new Map([[row,plan(ring)]]);
}
