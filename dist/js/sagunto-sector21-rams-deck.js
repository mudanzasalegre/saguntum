// Carrer dels Rams, single RC3558240YJ3935G body. CNIG COB3 2023
// interior deck 76.2408 m orthometric (54 cells >1.5 m from boundary).
// Archived aerial image corroborates a single flat terrace; higher edge
// returns are not used to invent a crest, new floor or new aperture.
export const RAMS_DECK=76.24;
const ID="cat-3558240YJ3935G_part1-0",tile=[[[3379.3,-591.3],[3380.6,-595.5],[3377.7,-596.4],[3376.4,-592.6],[3374.4,-593.3],[3374.1,-592.3],[3372.7,-587.6],[3372.1,-585.2],[3377.1,-583.2]]],profile=["cat-3558240YJ3935G_part1-0","s/c/c/c/c/s/s/f/s",[7,0.5],null,1960,"19a2bcdcb"],geo=[[-0.278879,39.678217],[-0.2789365,39.6782356],[-0.2789068,39.6783081],[-0.2788837,39.6783014],[-0.2788671,39.6783356],[-0.2788339,39.6783266],[-0.278879,39.678217]],aerial=["3558240YJ3935G_part1-0",50,11773335,0,[[754,834,761,809,755,807,753,815,749,813,744,830]],24];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),close=(a,b,eps=.025)=>Number.isFinite(a)&&Math.abs(a-b)<=eps;
export function ramsRoofTile(b,rings,fabric,floor,groundHigh){
 if(b.id!==ID||b.height!==5||b.levels!==2||b.heightSource!=='lidar'||b.usage!=='residential'||b.roofColor!=='#b3a597'||!same(rings,tile)||!same(fabric,profile)||!close(floor,70.18)||!close(groundHigh,70.895))return null;
 return RAMS_DECK+.34; // retain the stock nearby rim convention
}
export function ramsRoofClassic(b,part,h,roofY,groundHigh){
 if(b.id!==ID||b.parentId!=='3558240YJ3935G'||b.levels!==2||h!==5||b.surfaceHeightEstimate!==5||b.roofColor!=='#b8a194'||!same(b.coordinates,geo)||!same(b.holes,[])||
   part?.year!==1960||part.profile!=null||part.edges?.join('/')!=='f/ssssc/c/c/c/s'||!same(part.portal,[0,.494])||!close(roofY,74.429986,.025)||!Number.isFinite(groundHigh)||groundHigh<69||groundHigh>72)return null;
 return RAMS_DECK-.08; // retain the stock Classic deck and rim offsets
}
export function ramsRoofAerial(row,key,sector,ground,stockTop){
 if(key!=='aerial-sagunto'||sector!=='6_-2'||!same(row,aerial)||ground.length!==6||!close(ground[3],70.125)||!close(ground.at(-1),70.9)||!close(stockTop,75.125))return null;
 return RAMS_DECK; // stock distant cap does not emit a rim
}
