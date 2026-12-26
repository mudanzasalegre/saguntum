// RC8541308YJ3984B part4, Catorce de Abril 55 (ICV portal + cadastral index).
// CNIG 2023 inner 0.5 m cells fit one roof plane; stock orthophoto confirms
// the discrete footprint but its capture date and finish are not established.
// Preserve stock neutral roof surface and blind lower walls. No surveyed
// gable, tile finish, openings, new floors or neighboring roof is inferred.
const target={"id":"cat-8541308YJ3984B_part4-0","height":6,"heightSource":"lidar","usage":"residential","levels":3,"roofColor":"#aea499","rings":[[[8415,1016.8],[8408.4,1012.9],[8405.5,1017],[8405.4,1017.1],[8412.2,1021.2]]]},
 profile=["cat-8541308YJ3984B_part4-0","s/s/s/s/s",null,null,1938,"ummak"],
 aerial=["8541308YJ3984B_part4-0",60,11445401,0,[[830,34,817,26,811,34,824,42]]];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const at=([x,z])=>15.170446288-.199262281*(x-8410.25)+.327739343*(z-1017);
const plan=ring=>({at,peak:Math.max(...ring.map(at))});
const groundOK=(floor,high)=>Number.isFinite(floor)&&Number.isFinite(high)&&
 floor>=6.99&&floor<=7.01&&high>=floor&&high<=7.01;
export function catorce55Local(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.height!==target.height||b.levels!==target.levels||
    b.heightSource!==target.heightSource||b.usage!==target.usage||
    b.roofColor!==target.roofColor||!same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!groundOK(floor,high))return null;
 return plan(rings[0]);
}
// Adjust the exact retained P4 far row only, never restore old P1 or
// alter adjacent P2/P3. Guard package, uniqueness, contour and terrain.
export function withCatorce55Aerial(parcels,key,heightAt){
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
 if(!g.every(Number.isFinite)||!groundOK(g[g.length>>1],g.at(-1)))return null;
 return new Map([[row,plan(ring)]]);
}
