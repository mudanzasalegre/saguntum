// Two superposed metal galleries in the eastern scenic body's re-entrant bay.
// Portaceli & Grassi, east elevation and plans; Chen Hao's two views show the
// lower and upper traverses. Parameters are read into the atlas datum,
// not elevations, use, or a georeferenced survey of their clearances.
export function theatreEastScenicSlot(x,z,w,d){
 const outer=x+w/2,fa=outer-.42,back=outer-1.64;
 return {
  outer,fa,back,left:z+d/2-d*.368,right:z+d/2-d*.569,ends:[z-d/2,z+d/2],
  levels:[8.3,13.7],widthSetting:'alzado relativo',recessDepthMeasured:false,physicalAccess:false
 };
}
export function splitEastScenicHorizontal(e,x,z,width,depth,visit){
 const x0=x-width/2,x1=x+width/2,z0=z-depth/2,z1=z+depth/2;
 const cutX=Math.max(x0,Math.min(x1,e.back));
 const low=Math.max(z0,e.right),high=Math.min(z1,e.left);
 if(high<=low||cutX>=x1){visit(x,z,width,depth);return;}
 const piece=(a,b,c,d)=>{if(b-a>.001&&d-c>.001)visit((a+b)/2,(c+d)/2,b-a,d-c);};
 piece(x0,cutX,z0,z1);piece(cutX,x1,z0,low);piece(cutX,x1,high,z1);
}
export function appendEastScenicSlot(THREE,batch,{slot:e,key,metal,deck,y0,y1,wall,cap}){
 const {fa,back,outer,left,right,ends:[z0,z1],levels}=e;
 const openings=[{z:z1-(z1-z0)*.28,width:.85,bottom:9.8,height:1.2},{z:z1-(z1-z0)*.7,width:.75,bottom:15.8,height:.85}];
 for(const [a,b] of [[z0,right],[left,z1]]){
  const z=(a+b)/2;
  wall({x:fa,z,y0,y1,width:b-a,depth:.85,yaw:Math.PI/2,openings:openings.filter(o=>o.z>a&&o.z<b).map(o=>({...o,x:z-o.z}))});
  cap(fa,z,.85,b-a);
 }
 const depth=outer-back,mid=(left+right)/2,span=left-right,edge=outer-.36;
 batch.box(key,back-.15,(y0+y1)/2,mid,.30,y1-y0,span);
 batch.box(key,back+depth/2,(y0+y1)/2,right-.12,depth,y1-y0,.24);
 // Two photographed door shapes in the return face. The dark backs
 // stop the recess inside this wall; nothing beyond is reconstructed.
 wall({x:back+depth/2,z:left+.12,y0,y1,width:depth,depth:.24,
  openings:levels.map(y=>({x:-.06,width:.68,bottom:y,height:1.75}))});
 for(const y of levels)batch.box(key,back+depth/2-.06,y+.875,left+.224,.68,1.75,.026,0,.62);
 cap(back-.15,mid,.30,span);cap(back+depth/2,right-.12,depth,.24);cap(back+depth/2,left+.12,depth,.24);
 const beam=(A,B,w)=>{
  const a=new THREE.Vector3(...A),v=new THREE.Vector3(...B).sub(a),L=v.length();
  const g=new THREE.BoxGeometry(w,L,w),m=new THREE.Matrix4().compose(a.addScaledVector(v,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),new THREE.Vector3(1,1,1));
  batch.geometry(metal,g,m,.9);g.dispose();
 };
 for(const y of levels){
  batch.box(deck,(back+edge)/2,y-.07,mid,edge-back,.14,span-.12,0,.92);
  for(const yy of [y+.09,y+.96])batch.box(metal,edge,yy,mid,.043,.045,span-.12,0,.95);
  for(let i=0;i<=18;i++)batch.box(metal,edge,y+.50,right+.07+i*(span-.14)/18,.026,.87,.024,0,.88);
  for(const f of [.18,.51,.84]){
   const z=right+span*f;
   beam([back,y-.14,z],[edge,y-.14,z],.081);
   beam([back+.007,y-1.13,z],[edge-.09,y-.15,z],.065);
  }
 }
 return e;
}
