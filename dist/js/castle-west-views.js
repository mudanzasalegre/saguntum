// Normal views frame surviving structures on the measured terrain. Close views
// look along the approach or towards the vaulted stores. Visit pins keep their
// cadastral/OSM place coordinates independently of the camera composition.
const settings={
 'san-fernando':{
  centre:[-.28072,39.67583],extent:[-.28189,39.67547,-.27958,39.67615],
  direction:[.38,.85,1],near:[-.28069,39.675804,4.1],look:[-.28130,39.676015,4.6],fov:48
 },
 ciudadela:{
  centre:[-.28185,39.67632],extent:[-.28232,39.67607,-.28129,39.67658],
  direction:[.63,.83,1],near:[-.28255,39.67664,8.0],look:[-.28216,39.67646,2.8],fov:46
 }
};

export function westView(id,target,offset,closeOffset,bounds,project,heightAt,citadel){
 const spec=settings[id];if(!spec)return;
 function point([lon,lat,rise=0]){
  const {x,z}=project(lon,lat);
  return target.clone().set(x,heightAt(x,z)+rise,z);
 }
 target.copy(point([...spec.centre,2.5]));
 const [w,s,e,n]=spec.extent;
 bounds.makeEmpty();
 for(const lon of [w,(w+e)/2,e])for(const lat of [s,(s+n)/2,n]){
  const floor=point([lon,lat]);bounds.expandByPoint(floor);floor.y+=6;bounds.expandByPoint(floor);
 }
 offset.splice(0,3,...spec.direction.map(value=>value*100));
 let closeTarget=point(spec.look),eye=point(spec.near);
 if(id==='ciudadela'&&citadel.magazineOpenings.length===2){
  const [a,b]=citadel.magazineOpenings;
  closeTarget=target.clone().fromArray(a.center).lerp(target.clone().fromArray(b.center),.5);
  eye=target.clone().fromArray(a.eye).lerp(target.clone().fromArray(b.eye),.5);
  const outward=eye.clone().sub(closeTarget);
  eye.addScaledVector(outward,.55);
  eye.y=Math.max(eye.y+.95,heightAt(eye.x,eye.z)+2.2);
 }
 const delta=eye.sub(closeTarget);
 closeOffset.splice(0,3,...delta.toArray());
 return {closeTarget,closeScale:false,fov:spec.fov};
}
