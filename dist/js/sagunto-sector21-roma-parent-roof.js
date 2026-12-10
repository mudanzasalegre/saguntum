// Atlas-only roof cut: exact OSM parent minus the four surveyed Catastro
// arms. Keep its original footprint, walls, uncovered roof and side buildings.
// Positions use the canonical source asset coordinates (lon/lat).
const parent='845525957';
const source=[[-0.2819485,39.681151],[-0.2815998,39.6811819],[-0.2815461,39.6817723],[-0.2818921,39.681795],[-0.2819485,39.681151]];
export const ROMA_ATLAS_PARENT_CHILDREN=Object.freeze(["cat-3261201YJ3936A_part1-0","cat-3261201YJ3936A_part5-0","cat-3261201YJ3936A_part6-0","cat-3261201YJ3936A_part9-0"]);
const covers=[[[[-0.2819485,39.681151],[-0.28193069607,39.68135429488],[-0.2818437,39.6813507],[-0.2818294,39.6814954],[-0.2818149,39.6816394],[-0.28190523983,39.68164496508],[-0.2818921,39.681795],[-0.2815461,39.6817723],[-0.2815998,39.6811819],[-0.2819485,39.681151]],[[-0.2816788,39.6814888],[-0.2816924,39.6813449],[-0.2815942,39.6813409],[-0.2815784,39.681483],[-0.281562,39.6816259],[-0.2816651,39.681632],[-0.2816788,39.6814888]]]];

export function isRomaAtlasParentRoof(row){
 return row?.id===parent&&!row.holes?.length&&row.surfaceHeightEstimate===17&&
  row.coordinates?.length===source.length&&source.every(([x,y],i)=>row.coordinates[i]?.[0]===x&&row.coordinates[i]?.[1]===y);
}

export function remainingRomaAtlasRoof(row,applied){
 if(!isRomaAtlasParentRoof(row)||!ROMA_ATLAS_PARENT_CHILDREN.every(id=>applied.has(id)))return null;
 return covers.map(part=>part.map(ring=>ring.map(p=>[...p])));
}
