// Ancient structures below the north-west approach: show only the mapped
// low dry-looking line and its return. No claim about age, access or surveyed
// vertical dimensions. The two other nearby outlines are intentionally left alone.
const ID='733219592',component='foro-ladera-muro-bajo';
export const FORO_LADERA_NW=Object.freeze({
 id:ID,component,
 footprint:Object.freeze([[-.2771467,39.6761713],[-.2771225,39.676127],[-.2772379,39.6760898],[-.2772687,39.6760836]].map(Object.freeze)),
 heights:Object.freeze([.78,1.08,.64]),thickness:.67,
 source:'OSM survey line, contrasted against ICV 2025 and views of the slope',
 levelConfidence:'illustrative height above the upslope sample, not a measured wall'
});
export function addForumLaderaRetaining({ways,project,wall,isInside,qa}){
 const s=ways.find(v=>String(v.id)===ID),line=s?.coordinates??s?.geometry?.coordinates,ref=FORO_LADERA_NW;
 if(!line||line.length!==ref.footprint.length||
   line.some((p,i)=>Math.abs(p[0]-ref.footprint[i][0])>1e-8||Math.abs(p[1]-ref.footprint[i][1])>1e-8))return;
 const pts=line.map(p=>project(...p));
 let length=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i];
  if(isInside(a.x,a.z)||isInside(b.x,b.z)||isInside((a.x+b.x)*.5,(a.z+b.z)*.5))continue;
  const h=ref.heights[i-1];
  wall([a,b],{height:h,thickness:ref.thickness,regionId:'armas',component,
   period:'unknown',fabric:'forum-stone',seed:2633+i*37,broken:true,gateCuts:false});
  length+=Math.hypot(b.x-a.x,b.z-a.z);
 }
 if(length>0)qa.features.push({id:component,length,physicalAccess:false,source:ref.source,levelConfidence:ref.levelConfidence});
}
