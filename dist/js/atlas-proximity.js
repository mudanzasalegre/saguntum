// A paused orbit near an exterior should reveal the same native drawing as
// opening its visit. The current model owns a wider exit band so a small pan
// between adjacent façades won't repeatedly swap the scene.
export function proximityVisitor(){
 let candidate,since=0,next=0;
 return function({now,sites,target,range,settled,hasDetail}){
  if(!settled||range>140){candidate=null;return;}
  if(now<next)return;
  next=now+180;
  let id,nearest=Infinity,current=Infinity;
  for(const site of sites){
   const distance=Math.hypot(site.x-target.x,site.z-target.z);
   if(hasDetail(site.id))current=Math.min(current,distance);
   if(distance<nearest&&distance<=(site.radius??48)){
    id=site.id;nearest=distance;
   }
  }
  if(!id||current<nearest+12){candidate=null;return;}
  if(candidate!==id){candidate=id;since=now;return;}
  if(now-since<550)return;
  candidate=null;
  next=now+2800;
  return id;
 };
}
