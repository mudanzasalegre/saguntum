// RC8541314YJ3984B (Vicent Andrés Estellés) and RC8441829YJ3984A (Segorbe 72–74).
// CNIG COG 2023 inner deck plateaus: Estellés P2/P3 16.97 and 20.07 m;
// Segorbe P1/P3 13.05 and 16.24 m. Apply the existing flat-roof rim offset
// only where the stock cap has it. Visual estimates, not surveyed facades.
// The Segorbe SV 2022 panorama predates the replacement building.
const specimens={"cat-8541314YJ3984B_part2-0":{"rawHeight":6.2,"levels":3,"roofColor":"#bab3a9","rings":[[[8436.8,1056.4],[8437,1056.1],[8443.5,1045.7],[8441,1044.2],[8436,1052.3],[8431.8,1049.7],[8431.6,1050],[8430.1,1052.4],[8431.3,1053.1]]],"profile":["cat-8541314YJ3984B_part2-0","s/f/s/s/s/s/s/f/s",[1,0.5],null,2014,"abvukvuah"],"top":17.31,"aerial":["8541314YJ3984B_part2-0",62,12235689,0,[[874,113,887,91,882,88,872,105,864,99,860,105]],40]},"cat-8541314YJ3984B_part3-0":{"rawHeight":6,"levels":4,"roofColor":"#bab1a6","rings":[[[8441,1044.2],[8440.8,1044.1],[8438.4,1042.6],[8436.7,1041.6],[8435.2,1044.2],[8431.8,1049.7],[8436,1052.3]]],"profile":["cat-8541314YJ3984B_part3-0","s/s/s/s/s/s/s",null,null,2014,"mulkvl3"],"top":20.41,"aerial":["8541314YJ3984B_part3-0",60,12235174,0,[[882,88,873,83,864,99,872,105]],40]},"cat-8441829YJ3984A_part1-0":{"rawHeight":4.6,"levels":2,"roofColor":"#c0bbaf","rings":[[[8377.9,1141.1],[8381,1143],[8381.8,1141.8],[8385.2,1136.5],[8385.4,1136.2],[8385.7,1135.6],[8387.7,1132.5],[8388.1,1131.9],[8386.7,1131.1],[8384.9,1130],[8384.269427,1129.649682],[8383.5,1130.9],[8383.3,1130.7],[8381.9,1133],[8380,1131.8],[8377.4,1136.2],[8372.70674,1133.404015],[8371.2,1135.7],[8370.6,1136.7],[8371.1,1137],[8374.6,1139.1],[8375.7,1139.8]],[[8372.2,1135],[8381.9,1140.9],[8380.9,1142.4],[8371.2,1136.6]]],"profile":["cat-8441829YJ3984A_part1-0","f/c/f/f/s/s/f/s/s/s/s/s/s/s/s/s/s/s/f/f/s/s",[2,0.625],null,2024,"kkkklkklmmklkklkutjksk"],"top":13.39,"aerial":["8441829YJ3984A_part1-0",46,12630959,0,[[741,273,762,286,776,264,769,259,764,266,760,264,755,272,745,267],[744,270,764,282,762,285,742,273]],40]},"cat-8441829YJ3984A_part3-0":{"rawHeight":4,"levels":3,"roofColor":"#baafa2","rings":[[[8383.5,1130.9],[8384.269427,1129.649682],[8384,1129.5],[8382.7,1128.6],[8381.3,1127.8],[8380.5,1127.3],[8379.6,1126.8],[8379,1126.4],[8377.8,1125.7],[8375.4,1129.3],[8372.70674,1133.404015],[8377.4,1136.2],[8380,1131.8],[8381.4,1129.6],[8383.3,1130.7]]],"profile":["cat-8441829YJ3984A_part3-0","s/s/c/c/c/s/s/c/s/s/s/s/s/s/s",null,null,2024,"kmlmlllmmukjjkj"],"top":16.24,"aerial":["8441829YJ3984A_part3-0",40,12234658,0,[[767,262,769,259,756,251,745,267,755,272,763,259]],40]}};
// Supplemental Segorbe72–74 P3's old simplified ring overlapped both
// stock P1 (0.0523 m²) and stock neighbor 8441813 P2 (0.6514 m²).
// Clip only the missing P3 to the exact current neighbor and P1 boundaries.
// Its retained interior is 53.79625 m²; no neighboring contour changes.
const segorbeHigh='cat-8441829YJ3984A_part3-0',segorbeNeighbor='cat-8441813YJ3984A_part2-0',
  neighborRow=["8441813YJ3984A_part2-0",80,11180678,0,[[748,238,762,246,758,253,761,255,776,231,759,221]]],
  clippedHigh=["8441829YJ3984A_part3-0",40,12234658,0,[[761.4166666666666,254.33333333333334,761,255,758,253,758.3252032520326,252.4308943089431,756,251,745,267,755,272,763,259,766.9069767441861,261.93023255813955,769,259]],40];
const sector='16_2', pairs=[
 ['cat-8541314YJ3984B_part2-0','cat-8541314YJ3984B_part3-0'],
 ['cat-8441829YJ3984A_part1-0','cat-8441829YJ3984A_part3-0']
];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const datumOK=(floor,high)=>Number.isFinite(floor)&&Number.isFinite(high)&&floor>=5.9&&floor<=6.65&&high>=floor&&high<=6.9;
export function estellesLocalRoof(b,rings,fabric,floor,groundHigh){
 const s=specimens[b.id];
 if(!s||b.usage!=='residential'||b.heightSource!=='lidar'||b.height!==s.rawHeight||
    b.levels!==s.levels||b.roofColor!==s.roofColor||!same(rings,s.rings)||
    (fabric!=null&&!same(fabric,s.profile))||!datumOK(floor,groundHigh))return null;
 return {top:s.top,profile:s.profile};
}
// Restore only each exact old v91 low-poly high body when its paired lower
// body still matches the Puerto package. Pairs are guarded independently.
// An already present exact row is reused, not duplicated. Foreign packages,
// altered rows, duplicate IDs and changed terrain leave that pair unchanged.
export function withEstellesAerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=new Map();
 for(const [k,rs] of Object.entries(parcels))for(const r of rs){
  const id=r[0][0]===':'?r[0].slice(1):'cat-'+r[0];
  if(!Object.hasOwn(specimens,id)&&id!==segorbeNeighbor)continue;
  if(!matches.has(id))matches.set(id,[]);
  matches.get(id).push([k,r]);
 }
 const result=new Map();
 for(const [lower,higher] of pairs){
  const low=matches.get(lower)??[],high=matches.get(higher)??[];
  const a=specimens[lower],b=specimens[higher],lowRow=low[0]?.[1];
  const clipped=higher===segorbeHigh,expectedHigh=clipped?clippedHigh:b.aerial;
  if(clipped){
   const n=matches.get(segorbeNeighbor)??[];
   if(n.length!==1||n[0][0]!==sector||!same(n[0][1],neighborRow))continue;
  }
  if(low.length!==1||low[0][0]!==sector||
     (!same(lowRow,a.aerial.slice(0,5))&&!same(lowRow,a.aerial))||
     high.length>1||(high.length===1&&(high[0][0]!==sector||!same(high[0][1],expectedHigh))))continue;
  let valid=true;
  for(const s of [a,b,...(clipped?[{aerial:clippedHigh}]:[])]){
   const ground=[];
   for(const ring of s.aerial[4])for(let i=0;i<ring.length;i+=2)ground.push(heightAt(8000+ring[i]*.5,1000+ring[i+1]*.5));
   ground.sort((x,y)=>x-y);
   if(!datumOK(ground[ground.length>>1],ground.at(-1))){valid=false;break;}
  }
  if(!valid)continue;
  const highRow=high[0]?.[1]??JSON.parse(JSON.stringify(expectedHigh));
  if(!high.length)parcels[sector]=[...parcels[sector],highRow];
  result.set(lowRow,a.top);result.set(highRow,b.top);
 }
 return result.size?result:null;
}
