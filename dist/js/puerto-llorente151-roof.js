// RC8340709YJ3984A part2, roof over Teodoro Llorente 151/153 (official ICV portals).
// CNIG 2023 inner deck cells support nominal 19.40m. Existing 0.34m
// deck/rim convention retained, not an actual parapet measurement.
// Stock ortho corroborates central courtyard. Never fill or bridge it;
// preserve all lower outer/inner walls and no additional windows.
const target={"id":"cat-8340709YJ3984A_part2-0","height":11.8,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#b2aba1","rings":[[[8302.4,1204.7],[8305.3,1200.5],[8309,1195.2],[8300.8,1189.9],[8297.6,1194.9],[8294.6,1199.6],[8293.9,1200.7],[8300,1204.7],[8301.6,1205.8]],[[8301.3,1200.9],[8298.8,1199.3],[8300.4,1196.8],[8303,1198.4]]]},
 profile=["cat-8340709YJ3984A_part2-0","c/s/s/s/s/s/c/c/c",null,null,2006,"6e363453d"],
 aerial=["8340709YJ3984A_part2-0",118,11709345,0,[[603,412,618,390,602,380,588,401],[603,402,598,399,601,394,606,397]]];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),top=19.74;
const datumOK=(floor,high,far=false)=>Number.isFinite(floor)&&Number.isFinite(high)&&
 floor>=(far?6.43:6.40)&&floor<=(far?6.45:6.42)&&high>=6.59&&high<=6.68;
export function llorente151LocalTop(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.usage!==target.usage||b.heightSource!==target.heightSource||
    b.height!==target.height||b.levels!==target.levels||b.roofColor!==target.roofColor||
    !same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!datumOK(floor,high))return null;
 return top;
}
// Retained exact P2 far layout including the inner ring, never introduce
// P1 (absent in current package) or alter neighboring parcels.
export function withLlorente151Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=[];for(const[k,rs]of Object.entries(parcels))for(const r of rs)if(r[0]===aerial[0]||r[0]===':'+target.id)matches.push([k,r]);
 if(matches.length!==1||matches[0][0]!==sector||!same(matches[0][1],aerial))return null;
 const g=aerial[4].flatMap(a=>a.flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+a[i+1]/2)]:[])).sort((a,b)=>a-b);
 // Aerial stock datum is based on the outer ring only, same as the worker.
 const outer=aerial[4][0].flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+aerial[4][0][i+1]/2)]:[]).sort((a,b)=>a-b);
 if(!g.every(Number.isFinite)||!datumOK(outer[outer.length>>1],outer.at(-1),true))return null;
 return matches[0][1];
}
