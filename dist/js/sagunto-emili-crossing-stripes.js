// Emili Llopis, OSM crossing 1747436314. The 2021 municipal works plan
// and post-works PNOA reveal a longer painted central field than the
// generic 2.45 m stripes. Preserve the two unresolved outer stripes and
// the hidden western end of the south-central stripe.
export function emiliCrossingStripe(o,roads,n,i){
 if(n!==5||o?.id!==1747436314||o.kind!=='crossing'||o.x!==3030.68||o.z!==-877.16||
    o.heading!==1.6694||o.width!==5.5)return null;
 const matches=(id,a,b,p,q)=>roads.filter(r=>r.id===id&&r.a===a&&r.b===b&&r.kind==='residential'&&
  r.width===5.5&&r.surface==='asphalt'&&!r.bridge&&!r.deck&&!r.offset&&!r.tunnel&&r.points?.length===2&&
  r.points[0]?.[0]===p[0]&&r.points[0]?.[1]===p[1]&&r.points[1]?.[0]===q[0]&&r.points[1]?.[1]===q[1]).length===1;
 if(!matches('904703968:1','1752311232','1747436314',[3012.3,-875.3],[3030.7,-877.2])||
    !matches('162957596:0','1747436314','1747436276',[3030.7,-877.2],[3057.2,-882]))return null;
 const span=i===1?[-1.225,2.0]:i===2||i===3?[-1.5,2.0]:null;
 if(!span)return null;
 return {length:span[1]-span[0],along:(span[0]+span[1])*.5};
}
