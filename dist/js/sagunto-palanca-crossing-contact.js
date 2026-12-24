// Keep the existing OSM zebra at the Palanca Masià / Terol junction in
// contact with the already emitted street mesh. This is a visual-only
// correction; neither the painted plan nor accessibility is surveyed here.
const stripes=Object.freeze([.040,.065,.067,.018]);
const terrain=Object.freeze([
 [49.08354520464627,49.101779233108374,49.08354520464627,49.07677923310837,49.1],
 [49.08718173488209,49.08718173488209,49.08718173488209,49.06218173488209,49.1],
 [49.10374467615404,49.09081826511792,49.128744676154035,49.07874467615403,49.128744676154035],
 [49.1522340284621,49.1272340284621,49.177234028462095,49.1272340284621,49.177234028462095]
]);
const samples=[[0,0],[-.5,0],[.5,0],[0,-.5],[0,.5]];
export function palancaCrossingContact(o,roads,n,heightAt){
 if(n!==4||o?.id!==13656764193||o.kind!=='crossing'||o.x!==3095.81||o.z!==-876.22||
    o.heading!==-.0809||o.width!==4)return null;
 const matches=(id,a,b,kind,width,car,foot,oneway,pts)=>roads.filter(r=>r.id===id&&r.a===a&&r.b===b&&
  r.kind===kind&&r.width===width&&r.car===car&&r.foot===foot&&r.oneway===oneway&&
  !r.surface&&!r.bridge&&!r.deck&&!r.offset&&!r.tunnel&&r.points?.length===pts.length&&
  pts.every((p,i)=>p.length===r.points[i]?.length&&p.every((v,j)=>r.points[i][j]===v))).length===1;
 if(!matches('163560127:0','1752311105','1752311347','living_street',4,true,true,1,[[3096,-878.4],[3095.8,-876.2],[3092.6,-836.2]])||
    !matches('78286156:0','919259545','1752311105','residential',5.5,true,false,1,[[3066.6,-885.2],[3078.5,-882.4],[3096,-878.4]])||
    !matches('78286156:1','1752311105','1752311218','residential',5.5,false,false,1,[[3096,-878.4],[3139.7,-868.2]]))return null;
 for(let i=0;i<4;i++){
  const s=(i-1.5)*.90,x=o.x+s*Math.cos(o.heading),z=o.z-s*Math.sin(o.heading);
  for(let j=0;j<samples.length;j++){
   const h=heightAt(x+samples[j][0],z+samples[j][1]);
   if(!Number.isFinite(h)||Math.abs(h-terrain[i][j])>1e-5)return null;
  }
 }
 return stripes;
}
