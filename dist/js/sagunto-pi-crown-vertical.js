// Plaça del Pi, existing OSM tree 11170138146 (park w674644213).
// The 2018 municipal images establish mature canopy; CNIG 2023
// and cached PNOA constrain its group silhouette, not individual species.
// Preserve x/z, scale in plan, contact, solid proxy and every other tree.
const park=[[3001.9,-736.1],[3004,-739],[3010.2,-763.4],[3009.8,-765.2],[3008.5,-766.2],[3000,-767.2],[3000,-735.3],[3001.9,-736.1]];
export function piCrownVertical(o,y,areas,stock){
 if(o?.id!==11170138146||o.kind!=='tree'||o.x!==3008.12||o.z!==-763.03||
  Math.abs(y-53.0365)>1e-5||Math.abs(stock-1.3258273356430275)>1e-8)return stock;
 const claims=areas.filter(a=>a.id==='w674644213');
 if(claims.length!==1||claims[0].kind!=='park'||claims[0].rings?.length!==1)return stock;
 const ring=claims[0].rings[0];
 if(ring?.length!==park.length||!ring.every((p,i)=>p.length===2&&p[0]===park[i][0]&&p[1]===park[i][1]))return stock;
 return 2.0;
}
