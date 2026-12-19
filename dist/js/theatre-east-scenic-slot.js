// Two superposed metal galleries in the eastern scenic body's re-entrant bay.
// Portaceli & Grassi, east elevation and plans; Chen Hao's two views show the
// lower and upper traverses. Parameters are read into the atlas datum,
// not elevations, use, or a georeferenced survey of their clearances.
import {refineEastBandFace} from './theatre-east-band-finish.js';

export function theatreEastScenicSlot(x,z,w,d,wing){
 const outer=x+w/2,fa=outer-.42,back=outer-(wing?.slotDepth??1.64);
 return {
  outer,fa,back,left:wing?.slotFront??z+d/2-d*.368,right:wing?.slotBack??z+d/2-d*.569,ends:[z-d/2,z+d/2],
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
export function appendEastScenicSlot(THREE,batch,{slot:e,key,metal,deck,stone,y0,y1,wall,cap}){
 const {fa,back,outer,left,right,ends:[z0,z1],levels}=e;
 // Both outer brick panels are continuous in the east elevation
 // and in Chen Hao's two photographs. The doors are on the return
 // below: do not copy windows from the generic lateral bays.
 for(const [a,b] of [[z0,right],[left,z1]]){
  const z=(a+b)/2;
  const begin=batch.parts?.get(key)?.p.length??0;
  wall({x:fa,z,y0,y1,width:b-a,depth:.85,yaw:Math.PI/2});
  if(a===z0)e.northUpperFinish=refineEastBandFace(batch.parts?.get(key),begin);
  else e.southUpperFinish=refineEastBandFace(batch.parts?.get(key),begin,'south');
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
 // Remnant of rough masonry below the lower bridge, against the south
 // reveal. Chen Hao's two views show a rounded break on that side and
 // a short return onto the rear plane. The individual stones and depth
 // are interpretive; leave the second side and all the openings untouched.
 if(stone){
  const upper=[1.02,1.10,1.20,1.24,1.27,1.35,1.39,1.41,1.42,1.45,1.47,1.44,1.41,1.37,1.30,1.23,1.13,1.02];
  const r=(i,j)=>{const a=Math.sin(i*53.17+j*117.81+4.21)*43181.83;return a-Math.floor(a);};
  const chip=(x,y,z,dx,dy,dz,i,j,tone)=>{
   const rx=dx/2,rz=dz/2,bevel=Math.min(dx,dz)*(.17+.16*r(i+2,j));
   const base=[[-rx+bevel,-rz],[rx-bevel,-rz],[rx,-rz+bevel],[rx,rz-bevel],
    [rx-bevel,rz],[-rx+bevel,rz],[-rx,rz-bevel],[-rx,-rz+bevel]];
   const ang=(r(i,j+13)-.5)*.51,c=Math.cos(ang),s=Math.sin(ang);
   const v=(q,k,top)=>[x+(q[0]*c-q[1]*s)*(top?.92:1),y+(top?1:-1)*dy*(.44+.07*r(i+k,j+33)),z+(q[0]*s+q[1]*c)*(top?.92:1)];
   const a=base.map((q,k)=>v(q,k,false)),b=base.map((q,k)=>v(q,k,true)),out=[];
   const tri=(a,b,c)=>out.push(...a,...b,...c);
   for(let k=0;k<8;k++){const n=(k+1)%8;tri(a[k],b[k],b[n]);tri(a[k],b[n],a[n]);}
   for(let k=1;k<7;k++){tri(b[0],b[k+1],b[k]);tri(a[0],a[k],a[k+1]);}
   batch.raw(stone,out,tone);
  };
  const courses=(lengths,bend)=>{
   for(let j=0;j<lengths.length;j++){
    const y=y0+.115+j*.228,span=lengths[j];
    const depth=.069+(j%3)*.008;
    if(bend)batch.box(stone,back+.20*depth,y,left-span/2,.100+depth,.230,span-.075,0,.62);
    else batch.box(stone,back+span/2,y,left-.20*depth,span-.075,.230,.100+depth,0,.65);
    for(let i=0,u=.02;u<span-.055;i++){
     const v=Math.min(span,u+.115+r(i,j)*.19),size=v-u-.021;
     if(size>.04){
      const offset=(u+v)/2,depth=.142+r(i+37,j)*.087,hh=.189+r(i+9,j)*.031,tone=.71+r(i+88,j)*.21;
      if(bend)chip(back+.4*depth,y,left-offset,depth,hh,size,i,j,tone);
      else chip(back+offset,y,left-.39*depth,size,hh,depth,i,j,tone);
     }
     u=v;
    }
   }
  };
  courses(upper,false);
  courses([1.05,1.10,1.12,1.07,1.04,1.02,.92,.78,.62,.44,.28],true);

  // East elevation and Joanbanjo 2011 resolve the fragment across the recess.
  // Read only the visible cut edge: a low centre and the surviving right
  // springer under the gallery, never drawn as a complete arch or opening.
  const unit=(levels[0]-y0)/24;
  const rightProfile=[.91,.91,.89,.92,.88,.90,.89,.88,.90,.89,.65,.55,.49,.48,.51,.55,.59,.63];
  for(let j=0;j<rightProfile.length;j++){
   const h=unit*.91,y=y0+(j+.50)*unit;
   const start=right+.105,limit=right+span*rightProfile[j];
   let u=start;
   for(let i=0;limit-u>.045;i++){
    const v=Math.min(limit,u+.132+.174*r(i+80,j));
    const thickness=.105+.058*r(i+17,j);
    const read=(1-(j/24))*.03+(j>=14?.055:0);
    const size=Math.max(.034,v-u-.019),tone=.65+.23*r(i+101,j);
    if((i+j*2)%4===0)chip(back+.55*thickness+read,y,(u+v)/2,thickness,h,size,i+62,j,tone);
    else batch.box(stone,back+.55*thickness+read,y,(u+v)/2,thickness,h*(.95+.10*r(i+42,j)),size,0,tone);
    u=v;
   }
  }
  e.fragmentReading={sources:['alzado este','Joanbanjo 2011','Chen Hao 6346'],completeArch:false,throughPassage:false,relativeProfile:true};

 }

 // The low guard in Joanbanjo 2011 and Chen Hao 6346 is in front of
 // the surviving fabric, not a third gallery or a gate to the recess.
 // Keep it wholly within the bay; profiles and spacing are interpretive.
 const guardX=outer-.41,guardSpan=span-.15,guardTop=y0+.81,n=20;
 batch.box(metal,guardX,guardTop,mid,.031,.024,guardSpan,0,.81);
 batch.box(metal,guardX,y0+.145,mid,.023,.021,guardSpan,0,.73);
 for(let i=0;i<=n;i++){
  const side=i===0||i===n;
  const z=mid+(i/n-.5)*guardSpan;
  const bottom=y0+(side?.013:.14),h=guardTop-bottom;
  batch.box(metal,guardX,bottom+h/2,z,side?.043:.014,h,side?.042:.014,0,side?.80:.74);
 }
 e.lowerGuard={sources:['Joanbanjo 2011','Chen Hao 6346'],withinBay:true,measured:false,physicalAccess:false};
 const beam=(A,B,w)=>{
  const a=new THREE.Vector3(...A),v=new THREE.Vector3(...B).sub(a),L=v.length();
  const g=new THREE.BoxGeometry(w,L,w),m=new THREE.Matrix4().compose(a.addScaledVector(v,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),new THREE.Vector3(1,1,1));
  batch.geometry(metal,g,m,.9);g.dispose();
 };
 for(const y of levels){
  batch.box(deck,(back+edge)/2,y-.07,mid,edge-back,.14,span-.12,0,.92);
  // Chen Hao and the photograph reproduced on sheet 119 of the Plan
  // Director show a dark, thin edge beneath the bars on both landings.
  // Read it as a fascia, not a second slab. Deck height and brackets stay put.
  batch.box(metal,edge+.014,y-.057,mid,.037,.114,span-.13,0,.77);
  batch.box(metal,edge+.008,y-.124,mid,.041,.018,span-.13,0,.73);
  for(const yy of [y+.09,y+.96])batch.box(metal,edge,yy,mid,.043,.045,span-.12,0,.95);
  for(let i=0;i<=18;i++)batch.box(metal,edge,y+.50,right+.07+i*(span-.14)/18,.026,.87,.024,0,.88);
  for(const f of [.18,.51,.84]){
   const z=right+span*f;
   beam([back,y-.14,z],[edge,y-.14,z],.081);
   beam([back+.007,y-1.13,z],[edge-.09,y-.15,z],.065);
  }
 }
 // Chen Hao 6346/6422 and the east elevation show a short metal arm
 // projecting from the wide north-side brick panel. The long dark diagonal
 // is a shadow, not a second element applied to the wall. Its use is unknown.
 const pointZ=right-(right-z0)*.22,pointY=16.04,face=outer+.009;
 const start=new THREE.Vector3(face,pointY,pointZ),tip=start.clone().add(new THREE.Vector3(.84,.059,.034));
 const axis=tip.clone().sub(start),direction=axis.clone().normalize();
 const rot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
 const cyl=(center,t,b,long,tint,open)=>{
  const geometry=new THREE.CylinderGeometry(t,b,long,12,1,open);
  const local=new THREE.Matrix4().compose(center,rot,new THREE.Vector3(1,1,1));
  batch.geometry(metal,geometry,local,tint);geometry.dispose();
 };
 cyl(start.clone().addScaledVector(direction,.037),.106,.108,.072,.77,false);
 cyl(start.clone().lerp(tip,.50),.044,.049,axis.length(),.92,true);
 cyl(tip.clone().addScaledVector(direction,-.060),.038,.037,.020,.49,false);
 e.outerMetalArm={face:'wide panel on the north side of the eastern recess',anchor:start.toArray(),tip:tip.toArray(),length:axis.length(),measured:false,noShadowMesh:true};
 // Chen Hao 6346 shows a narrow, closed-looking dark rectangle at the
 // foot of the wide outer panel. Keep the brick behind it solid: this is
 // an applied visual reading, not a surveyed threshold or passable door.
 const closureZ=right-.77,closureWidth=.68,closureHeight=1.46;
 const closureFace=outer+.012,frame=.038,closureY=y0+closureHeight/2;
 batch.box(metal,closureFace,closureY,closureZ,.016,closureHeight,closureWidth,0,.58);
 for(const side of [-1,1])batch.box(metal,closureFace+.013,closureY,closureZ+side*(closureWidth-frame)/2,.022,closureHeight,frame,0,.68);
 batch.box(metal,closureFace+.013,y0+closureHeight-frame/2,closureZ,.022,frame,closureWidth-2*frame,0,.68);
 for(const dz of [-.16,0,.16])batch.box(metal,closureFace+.007,closureY-.024,closureZ+dz,.012,closureHeight-.068,.012,0,.64);
 e.lowClosure={center:[closureFace,closureY,closureZ],width:closureWidth,height:closureHeight,measured:false,physicalAccess:false};
 // Chen Hao 6346 and 6422 also show a separate, round-based rod on
 // the broad panel south of this recess. Its use is not inferred.
 // Keep the new piece independent of the longer arm on the north panel.
 const southStart=new THREE.Vector3(face,14.95,left+(z1-left)*.48);
 const southTip=southStart.clone().add(new THREE.Vector3(.58,.061,-.024));
 const southAxis=southTip.clone().sub(southStart),southDirection=southAxis.clone().normalize();
 const southRot=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),southDirection);
 const southTube=(center,t,b,long,tint,open)=>{
  const geometry=new THREE.CylinderGeometry(t,b,long,12,1,open);
  const local=new THREE.Matrix4().compose(center,southRot,new THREE.Vector3(1,1,1));
  batch.geometry(metal,geometry,local,tint);geometry.dispose();
 };
 southTube(southStart.clone().addScaledVector(southDirection,.034),.082,.088,.061,.74,false);
 southTube(southStart.clone().lerp(southTip,.5),.029,.035,southAxis.length(),.86,true);
 southTube(southTip.clone().addScaledVector(southDirection,-.020),.027,.029,.019,.53,false);
 e.southOuterMetalArm={face:'wide panel on the south side of the eastern recess',anchor:southStart.toArray(),tip:southTip.toArray(),length:southAxis.length(),measured:false,noShadowMesh:true};
 return e;
}
