// Exterior silhouette of Jesús Obrero (El Port), only this surveyed footprint.
// ICV building-class MDSnE 2015: 27.1 m above local terrain (interior median).
// 2010 notices give 25 m nominal; neither source defines a current surveyed datum.
const id='cat-8648101YJ3984N_part4-0', raw=id.slice(4), sector='16_0';
const footprint=[[8487.2,389.5],[8489.4,384.4],[8484.5,382.3],[8482.4,387.4],[8482.8,387.6]];
// Exact difference from the stock half-metre skyline footprint of part1.
// It is wholly contained in P4, never claims part1, and is only drawn at distance.
const aerialFootprint=[[8489.3779264214,384.451170568562],[8484.5,382.5],[8482.51666666667,387.458333333334],
 [8482.8,387.6],[8482.92336448598,387.653271028038],[8483,387.5],[8485.73333333333,388.866666666666],
 [8487.03551401869,389.428971962617],[8488.45714285714,386.585714285713]];
const lowRaw='8648101YJ3984N_part1-0', towerHeight=27.1, stockHeight=10.8;
const skylineLow=[-31,765,-21,769,-26,779,-34,775,-36,779,-13,784,-9,775,0,778,7,760,-33,743,-31,738,10,754,20,730,-31,709,-41,734,-34,737,-40,750,-47,748,-55,767,-50,769,-49,775,-43,777,-38,774,-35,775];
const matches=(list,want)=>list?.length===want.length&&list.every((v,i)=>v===want[i]);
export function obreroVisualTop(b,rings,floor){
 if(b.id!==id||b.usage!=='publicServices'||b.height!==stockHeight||rings.length!==1||
    rings[0].length!==footprint.length||!rings[0].every((p,i)=>matches(p,footprint[i])))return null;
 return floor+towerHeight;
}
export function withObreroOverview(rows){
 if(rows.some(r=>r.id===id)||!rows.some(r=>r.id==='cat-'+lowRaw&&r.sector==='17_0'&&r.height===7&&
    r.rings.length===1&&r.rings[0].length===24&&matches(r.rings[0][0],footprint[2])&&
    matches(r.rings[0][1],footprint[1])&&matches(r.rings[0][2],footprint[0])))return rows;
 return [...rows,{id,sector,rings:[footprint],height:stockHeight,usage:'publicServices',levels:4,roofColor:'#bdb5aa'}];
}
export function withObreroSkyline(parcels,key){
 if(key!=='aerial-skyline'||!(parcels['17_0']??[]).some(r=>r[0]===lowRaw&&r[1]===70&&
    r[4]?.length===1&&matches(r[4][0],skylineLow)))return null;
 if(Object.values(parcels).some(rows=>rows.some(r=>r[0]===raw||r[0]===':'+id)))return null;
 const encoded=aerialFootprint.flatMap(([x,z])=>[(x-8000)*2,z*2]);
 const part=[raw,271,0xbdb5aa,6,[encoded]];
 parcels[sector]=[...(parcels[sector]??[]),part];
 // Record identity, not only cadastral ID: don't touch other packages or editions.
 return part;
}
export function obreroAerialTop(heightAt){
 const y=footprint.map(p=>heightAt(...p)).sort((a,b)=>a-b);
 return y[y.length>>1]+towerHeight;
}
