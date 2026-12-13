// Stage-facing photograph: four plaques above two offset towards the centre.
// Dimensions are interpreted from the scene; no real inscriptions or relief.
export const RIGHT_DISPLAY=Object.freeze({
 x:17.5,y:11.1,rightPanel:true,
 pieces:Object.freeze([
  Object.freeze([-1.51,.35,1.52,.68,.18,.91,0]),Object.freeze([.24,.35,1.55,.64,.21,.94,0]),
  Object.freeze([1.98,.33,1.61,.64,.25,.83,0]),Object.freeze([3.80,.36,1.52,.72,.24,.89,1]),
  Object.freeze([-1.51,-1,1.50,.65,.16,.88,0]),Object.freeze([.24,-.98,1.51,.61,.18,.86,0])
 ])
});
export function appendRightScenicDisplay(batch,key){
 for(const [dx,dy,w,h,depth,tint,crown] of RIGHT_DISPLAY.pieces){
  const x=RIGHT_DISPLAY.x+dx,y=RIGHT_DISPLAY.y+dy,back=-18.01,face=-17.986+depth;
  const outline=[[-.48,-.46],[.42,-.50],[.49,-.37],[.5,crown?.12:.43],[.37,crown?.39:.49],[.09,.5],[-.37,crown?.41:.46],[-.49,crown?.16:.37]];
  const ring=z=>outline.map(([u,v])=>[x+u*w,y+v*h,z]);
  const f=ring(face),b=ring(back),top=[],sides=[];
  for(let i=0;i<f.length;i++){
   const j=(i+1)%f.length;
   top.push(x,y,face,...f[i],...f[j]);
   sides.push(...b[i],...b[j],...f[j],...b[i],...f[j],...f[i]);
  }
  batch.raw(key,top,tint);batch.raw(key,sides,tint*.76);
 }
}
