// Concepción Arenal: the two measured exterior masses of RC8341834YJ3984A.
// CNIG MDS/MDT50 cm 2023, paired interior COG cells; ICV 2025, SV Aug 2022.
// Heights here are orthometric deck levels. The .34 m rim is the existing
// renderer convention, not a surveyed parapet. Keep the stock lower facade
// and its openings; the added height is a neutral, unopened envelope.
const p2='8341834YJ3984A_part2-0',p4='8341834YJ3984A_part4-0',sector='16_2';
const records={
 [p2]:{height:5,levels:3,deck:17.34,top:17.68,fronts:'s/s/s/f/s',entrance:[3,.625],block:'bllac',
  ring:[[8188.6,1063],[8182.7,1059.5],[8182.1,1059.1],[8180.5,1061.8],[8187,1065.7]]},
 [p4]:{height:4.8,levels:4,deck:20.42,top:20.76,fronts:'s/s/s/c/s/s/s/s/s/s/s/s/s',entrance:null,block:'ckmmmlbckmca4',
  ring:[[8191.2,1058.4],[8192.6,1056.2],[8192.7,1055.9],[8189.5,1054],[8186.5,1052.2],[8185.8,1053.3],[8185.1,1054.5],[8188.7,1056.6],[8187.2,1059.2],[8183.5,1057],[8182.1,1059.1],[8182.7,1059.5],[8188.6,1063]]}
};
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function arenal110Mass(b,rings,floor,fabric){
 const raw=b.id?.slice(4),r=Object.hasOwn(records,raw)?records[raw]:null;
 if(!r||b.id!=='cat-'+raw||b.usage!=='residential'||b.height!==r.height||b.levels!==r.levels||
    !same(rings,[r.ring])||!same(fabric,[b.id,r.fronts,r.entrance,null,2011,r.block])||
    !Number.isFinite(floor)||floor<6||floor>9||r.deck<floor+b.height+.5)return null;
 return {deck:r.deck,top:r.top};
}
// The existing Puerto aerial package contains P4 but omits low P2. Its
// half-metre neighbours overlap the rounded P2 by 0.709 m2; clip only the
// supplemental P2 to the exact existing neighbour edges (no neighbour edit).
// The resulting 22.7906 m2 silhouette is an approximation to P2's 23.66 m2
// near footprint; P4 is the existing 48.25 m2 distant silhouette.
const aerial4=[p4,48,11775134,0,[[377,126,385,112,373,104,370,109,377,113,374,118,367,114,364,118]]];
const west=['8341835YJ3984A_part1-0',72,10655369,0,[[361,124,372,107,368,105,372,99,364,94,362,98,366,100,363,105,358,103,349,117]]];
const east=['8341833YJ3984A_part2-0',50,11378318,0,[[389,141,399,126,396,124,400,118,403,120,404,118,387,108,385,112,391,116,388,121,382,117,374,131]]];
const aerial2=[p2,50,12170661,0,[[361,124,374,131,376.8943089430886,125.93495934959356,364.6310679611652,118.38834951456329]]];
export function withArenal110Aerial(parcels,key){
 if(key!=='aerial-puerto')return null;
 const rows=parcels[sector]??[];
 if(![aerial4,west,east].every(want=>rows.filter(r=>same(r,want)).length===1)||
    Object.values(parcels).some(list=>list.some(r=>r[0]===p2||r[0]===':cat-'+p2)))return null;
 const part=aerial2.map((v,i)=>i===4?v.map(loop=>loop.slice()):v);
 parcels[sector]=[...rows,part];
 return {low:part,high:rows.find(r=>same(r,aerial4))};
}
export function arenal110AerialTop(row,pair){
 if(!pair)return null;
 return row===pair.low?records[p2].top:row===pair.high?records[p4].top:null;
}
