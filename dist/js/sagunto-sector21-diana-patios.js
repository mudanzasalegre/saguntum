// Two existing low roof decks in the light wells of Diana/Glorieta, not open courts.
// CNIG 2023 MDS and ICV true ortho 2025, no current height/access claim.
// The surrounding cadastral solids and all street faces remain unchanged.
const specs=new Map(Object.entries({"cat-3562208YJ3936B_part1-0":{"geo":[[[-0.2783536,39.6818451],[-0.2783111,39.6818354],[-0.2783313,39.6817827],[-0.2783812,39.6817934],[-0.2783713,39.681821],[-0.2783642,39.68182],[-0.2783536,39.6818451]]],"tile":[[[3409.1,-984.5],[3408.5,-984.6],[3407.7,-981.5],[3412,-980.5],[3413.6,-986.4],[3409.9,-987.3]]],"aerial":[[[3409,-984.5],[3408.5,-984.5],[3407.5,-981.5],[3412,-980.5],[3413.5,-986.5],[3410,-987.5]]],"old":16.2,"top":51.85,"mask":"s/s/s/s/s/s"},"cat-3562208YJ3936B_part2-0":{"geo":[[[-0.278309,39.6819234],[-0.2783269,39.6818792],[-0.2783767,39.6818904],[-0.2783596,39.6819351],[-0.278309,39.6819234]]],"tile":[[[3409.1,-997.3],[3407.8,-992.3],[3412.1,-991.2],[3413.5,-996.2]]],"aerial":[[[3409,-997.5],[3408,-992.5],[3412,-991],[3413.5,-996]]],"old":18.2,"top":53.83,"mask":"s/s/s/s"}}));
export const isDianaPatioPart=id=>specs.has(id);
export function dianaPatioTop(id,mode,rings,nominal,levels,groundHigh,stockTop,fabric=null,profile=null){
 const s=specs.get(id);if(!s)return null;
 if(!['geo','tile','aerial'].includes(mode)||!Number.isFinite(nominal)||Math.abs(nominal-s.old)>1e-8||
    (mode==='aerial'?levels!==undefined:levels!==1)||!Number.isFinite(groundHigh)||groundHigh<45||groundHigh>49.5||
    !Number.isFinite(stockTop)||stockTop<62||stockTop>67||s.top-groundHigh<2.5||stockTop-s.top<10||
    profile!=null||fabric&&(fabric.id!==id||fabric.mask!==s.mask||fabric.portal!=null||fabric.profile!=null||fabric.year!==1983))return null;
 return JSON.stringify(rings)===JSON.stringify(s[mode])?s.top:null;
}
