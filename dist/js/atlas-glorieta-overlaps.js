// Verified overlap in Glorieta only. Keep the source, masks and city exclusion IDs.
const osmId='1069373969',catFront='cat-3560724YJ3936S_part1-0';
const portalRefs=new Set([osmId,catFront,'cat-3560724YJ3936S_part2-0','3560724YJ3936S']);
const geometry=Object.freeze({
 "1069373969":[[[-0.2779159,39.680034],[-0.2779642,39.6800468],[-0.277882,39.680214],[-0.2778603,39.6802089],[-0.2778699,39.6801883],[-0.2778438,39.6801814],[-0.2778732,39.6801204],[-0.2778911,39.6801256],[-0.2779016,39.6801051],[-0.2778836,39.6801002],[-0.2779159,39.680034]],[null,19.0,null]],
 "cat-3560724YJ3936S_part1-0":[[[-0.2779162,39.680034],[-0.2779644,39.6800469],[-0.2778821,39.6802142],[-0.2778605,39.6802092],[-0.27787,39.6801883],[-0.2778441,39.6801817],[-0.2778734,39.6801205],[-0.2778914,39.6801257],[-0.2779018,39.6801052],[-0.2779075,39.6801069],[-0.2779178,39.6800864],[-0.2779271,39.6800886],[-0.2779382,39.6800675],[-0.2779043,39.6800579],[-0.2779162,39.680034]],[null,19.0,5]],
 "cat-3560724YJ3936S_part2-0":[[[-0.2779043,39.6800579],[-0.2779382,39.6800675],[-0.2779271,39.6800886],[-0.2779178,39.6800864],[-0.2779075,39.6801069],[-0.2778838,39.6801002],[-0.2779043,39.6800579]],[null,null,6]]
});
const frontage=Object.freeze({
 "1069373969":[[3.067,-116.53],[7.205,-115.105],[-0.325574,0.945517]],
 "cat-3560724YJ3936S_part1-0":[[3.05,-116.541],[7.18,-115.105],[-0.328452,0.944521]]
});

export function reviewedGlorietaDuplicate(data){
 if(!Array.isArray(data?.buildings)||!Array.isArray(data.portals)||!data.frontages)return null;
 for(const [id,surveyed] of Object.entries(geometry)){
  const matches=data.buildings.filter(x=>String(x.id)===id);
  if(matches.length!==1)return null;
  const x=matches[0];
  if(x.role!=='caserio'||(x.holes?.length??0)!==0)return null;
  const current=[x.coordinates,[x.height??null,x.surfaceHeightEstimate??null,x.levels??null]];
  if(JSON.stringify(current)!==JSON.stringify(surveyed))return null;
 }
 if(data.portals.some(x=>portalRefs.has(String(x.ref))||portalRefs.has(String(x.part))))return null;
 const allFaces=Object.values(data.frontages).flat();
 for(const [id,surveyed] of Object.entries(frontage)){
  const matches=allFaces.filter(x=>String(x.part)===id);
  if(matches.length!==1)return null;
  const x=matches[0];
  if(JSON.stringify([x.a,x.b,x.n])!==JSON.stringify(surveyed))return null;
 }
 return osmId;
}

// Simulador's native surroundings suppress the two Catastro shells. Apply only
// to the Atlas input so the Simulador keeps its current visible OSM front.
export function atlasGlorietaBuildings(data){
 const duplicate=reviewedGlorietaDuplicate(data);
 if(!duplicate)return data;
 const frontages=Object.fromEntries(Object.entries(data.frontages).flatMap(([ref,faces])=>{
  const kept=faces.filter(face=>String(face.part)!==duplicate);
  return kept.length?[[ref,kept]]:[];
 }));
 return {...data,buildings:data.buildings.filter(row=>String(row.id)!==duplicate),frontages};
}
