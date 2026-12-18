import * as T from '../assets/vendor/three.core.js';

// Roof and patio traced in ICV 1977 EPSG:25830 at 0.20 m output sampling
// (underlying product 0.25 m). Atlas present-day surroundings are not historic.
export const PRE_REFORM_MUSEUM=Object.freeze({
 roof:Object.freeze([[-7.36,-42.50],[-35.23,-47.31],[-35.8,-33.45],[-9.62,-30.17]].map(Object.freeze)),
 court:Object.freeze([[-22.42,-38.96],[-29.31,-39.12],[-29.27,-33.48],[-22.83,-33.33]].map(Object.freeze)),
 approximateBase:-9.55,approximateRoof:-4.90,heightSource:'interpreted silhouette, not measured elevations',
 sources:Object.freeze(['ICV 1977 Interministerial','AA-013_01','Boletín del Museo Arqueológico Nacional 35, 2017','Emilio Llueca Úbeda, El museo arqueológico de Sagunto, p. 434 (PDF 7)'])
});

// The side facing the lower forecourt (vertices 3–0) is inferred from
// Llueca's frontal photograph, both historical orthophotos and the grade
// preserved today. The opposite short side climbs to the road; the long
// sides do not match the proportions of the photograph. Not a survey.
export const PRE_REFORM_MUSEUM_FRONT=Object.freeze({
 edge:[3,0],orientationConfidence:'inferred from relief, orthophoto and photograph',
 door:{at:.50,width:1.26,height:2.46,depth:.40},
 slits:[.08,.22,.355,.50,.65,.79],slotWidth:1.20,slotHeight:.13,slotDrop:.73,
 centreSlotWidth:1.56,doorTablet:{width:.33,height:.24,aboveLintel:.27,relief:.049},
 terraceDepth:1.76,retainingDrop:2.08,railHeight:.94,capBand:.125,bedJoint:.035,exactDimensions:false,interiorDocumented:false
});
export function museumFrontFrame(){
 const [a,b]=PRE_REFORM_MUSEUM_FRONT.edge.map(i=>PRE_REFORM_MUSEUM.roof[i]),dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz);
 const ux=dx/width,uz=dz/width,nx=-uz,nz=ux;
 return {width,point:(u,y,v=0)=>[a[0]+u*ux+v*nx,y,a[1]+u*uz+v*nz],normal:[nx,0,nz],
  metric(x,z){const dx=x-a[0],dz=z-a[1];return {u:dx*ux+dz*uz,v:dx*nx+dz*nz};}};
}
export function legacyMuseumForecourt(x,z,raw){
 const frame=museumFrontFrame(),{u,v}=frame.metric(x,z);
 if(v<=0||v>=9.6||u<=-2.4||u>=frame.width+2.4)return raw;
 const edge=T.MathUtils.smoothstep(u,-2.4,.15)*(1-T.MathUtils.smoothstep(u,frame.width-.15,frame.width+2.4));
 const exposure=T.MathUtils.smoothstep(v,.12,1.55)*(1-T.MathUtils.smoothstep(v,5.6,9.6));
 // Llueca's image shows a retaining face and a lower forecourt, but not
 // absolute levels or markings suitable for a survey. Never raise ground.
 const court=PRE_REFORM_MUSEUM.approximateBase-PRE_REFORM_MUSEUM_FRONT.retainingDrop+.13;
 return T.MathUtils.lerp(raw,Math.min(raw,court),edge*exposure);
}
function roofShape(roof,court){
 const p=new T.Shape();p.moveTo(roof[0][0],-roof[0][1]);roof.slice(1).forEach(([x,z])=>p.lineTo(x,-z));p.closePath();
 const hole=new T.Path();hole.moveTo(court[0][0],-court[0][1]);court.slice(1).forEach(([x,z])=>hole.lineTo(x,-z));hole.closePath();p.holes.push(hole);
 return p;
}
// The 1982–86 ICV orthophoto and two Sept. 1988 flight lines show
// a dark transverse band west of the patio. A surface reading only:
// it assigns no rise, recess, waterproofing, or boundary of materials.
export const LEGACY_MUSEUM_ROOF_BAND=Object.freeze({from:.38,to:.37,width:.30,shade:.69});
function finishRoofBand(flat,roof){
 const {from,to,width,shade}=LEGACY_MUSEUM_ROOF_BAND;
 const along=(a,b,t)=>a.map((v,k)=>T.MathUtils.lerp(v,b[k],t));
 const a=along(roof[0],roof[1],from),b=along(roof[3],roof[2],to);
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),half=width/2;
 const dist=(p)=>((p[0]-a[0])*dz-(p[2]-a[1])*dx)/len;
 const clip=(poly,level,side)=>{
  const result=[];
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],d=dist(p)-level,e=dist(q)-level;
   if(d*side>=0)result.push(p);
   if(d*e<0)result.push(along(p,q,d/(d-e)));
  }
  return result;
 };
 // Split the flat mesh already triangulated around the hole. This keeps
 // the original surface, winding, connected patio perimeter and UV frame.
 const pos=[],rgb=[],src=flat.attributes.position,indices=flat.index;
 const read=i=>[src.getX(i),src.getY(i),src.getZ(i)];
 const add=(p,v)=>{for(let i=1;i<p.length-1;i++){pos.push(...p[0],...p[i],...p[i+1]);rgb.push(v,v,v,v,v,v,v,v,v);}};
 for(let k=0;k<indices.count;k+=3){
  const p=[read(indices.getX(k)),read(indices.getX(k+1)),read(indices.getX(k+2))];
  add(clip(p,-half,-1),1);add(clip(clip(p,-half,1),half,-1),shade);add(clip(p,half,1),1);
 }
 const surface=new T.BufferGeometry();
 surface.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 surface.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 surface.setAttribute('uv',new T.BufferAttribute(new Float32Array(pos.length/3*2),2));surface.computeVertexNormals();
 flat.dispose();return surface;
}
function newFace(){return {p:[],uv:[]};}
function add(face,a,b,c,d,uv=[[0,0],[1,0],[1,1],[0,1]]){
 face.p.push(...a,...b,...c,...a,...c,...d);
 face.uv.push(...uv[0],...uv[1],...uv[2],...uv[0],...uv[2],...uv[3]);
}
function stoneMap(base=false){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas'),s=512;canvas.width=canvas.height=s;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle=base?'#ada698':'#9d9688';ctx.fillRect(0,0,s,s);
 let seed=base?17649:441;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const rn=base?13:18,h=s/rn;
 for(let j=0;j<rn;j++){
  const y=j*h;
  let x=0;
  while(x<s){
   const w=Math.min(s-x,(base?49:29)+rand()*(base?73:71));
   const v=(base?163:139)+Math.round(rand()*(base?31:65)),t=.7+rand()*1.7,joint=base?1.5:1.10;
   ctx.fillStyle='rgb('+v+','+(v-(base?5:6))+','+(v-(base?13:16))+')';
   const left=x+joint,right=x+w-joint,top=y+t,bottom=y+h-joint;
   if(right-left>2){
    // Soft, narrow bed joints and weathered arrises, not a generic brick grid.
    ctx.beginPath();ctx.moveTo(left,top+rand());ctx.lineTo(x+w*.51,y+.4+rand()*1.1);ctx.lineTo(right,top);
    ctx.lineTo(right-rand(),bottom);ctx.lineTo(x+w*.40,bottom-rand()*1.2);ctx.lineTo(left+rand(),bottom-rand()*1.4);
    ctx.closePath();ctx.fill();
    const stone=ctx.createLinearGradient(left,top,right,bottom);
    stone.addColorStop(0,'rgba(239,231,211,.13)');stone.addColorStop(.52,'rgba(171,165,146,0)');stone.addColorStop(1,'rgba(65,64,58,.12)');
    ctx.fillStyle=stone;ctx.fill();
   }
   x+=w;
  }
  // Alternate a wrapped masonry offset, keeping horizontal rows seamless.
  if(j%4){
   const shift=17*(j%4);
   const row=ctx.getImageData(0,Math.floor(y),s,Math.max(1,Math.floor(y+h)-Math.floor(y)));
   ctx.putImageData(row,shift,Math.floor(y));ctx.putImageData(row,shift-s,Math.floor(y));
  }
 }
 for(let i=0;i<11000;i++){
  ctx.fillStyle=i%2?'rgba(234,224,205,.14)':'rgba(55,51,46,.13)';
  ctx.fillRect(rand()*s,rand()*s,.4+rand()*2.2,.4+rand()*1.6);
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
// Llueca's frontal photograph, published in 1984, distinguishes scattered
// lighter blocks on the lower body from the more even upper strip. This is
// a tonal reading, not a tracing of stone-by-stone positions or historic hue.
function museumFrontStoneMap(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas'),W=1536,H=512;
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#938c7d';ctx.fillRect(0,0,W,H);
 let seed=762593;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 let y=0;
 for(let j=0;y<H;j++){
  const h=21+rand()*12;let x=-34*rand();
  while(x<W){
   const w=25+rand()*53,q=rand(),irregular=(Math.sin(x*.018+j*.87)+Math.cos(x*.025-j*.91))*.069;
   const pale=q<(y>128?.235+irregular:.07);
   const v=pale?195+rand()*23:145+rand()*38;
   const top=y+1.1+rand()*1.7,low=y+h-1.6-rand()*1.2;
   ctx.fillStyle='rgb('+Math.round(v)+','+Math.round(v-5)+','+Math.round(v-13)+')';
   ctx.beginPath();ctx.moveTo(x+2,top+2);ctx.lineTo(x+w*.33,top);ctx.lineTo(x+w-2,top+rand()*2);
   ctx.lineTo(x+w-1.7,low-1);ctx.lineTo(x+w*.65,low);ctx.lineTo(x+1.2,low-1.8);ctx.closePath();ctx.fill();
   ctx.fillStyle=pale?'rgba(246,239,222,.14)':'rgba(233,219,192,.12)';ctx.fillRect(x+4,top+2,w-8,1.3);
   x+=w;
  }
  y+=h;
 }
 for(let i=0;i<32000;i++){
  const shade=rand(),x=rand()*W,y=rand()*H;
  ctx.fillStyle=shade<.5?'rgba(237,229,205,.14)':'rgba(52,47,37,.14)';
  ctx.fillRect(x,y,.5+rand()*2.9,.45+rand()*2.1);
 }
 const t=new T.CanvasTexture(canvas),{width}=museumFrontFrame();
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.repeat.set(4.6/width,4.6/(PRE_REFORM_MUSEUM.approximateRoof-PRE_REFORM_MUSEUM.approximateBase));
 t.offset.y=-PRE_REFORM_MUSEUM.approximateBase/(PRE_REFORM_MUSEUM.approximateRoof-PRE_REFORM_MUSEUM.approximateBase);
 return t;
}
// The terrace retaining wall is a different fabric from the front above.
// Llueca's archive image shows broader, lighter courses with restrained
// vertical joints. This is a generated reading, not a mapped stone count.
function museumRetainingFrontMap(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas'),W=1024,H=256;
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#b8b2a6';ctx.fillRect(0,0,W,H);
 let seed=12733;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const breaks=[0,39,81,121,165,208,256];
 for(let i=0;i<breaks.length-1;i++){
  const y=breaks[i],h=breaks[i+1]-y;let x=i%2?-49:-10;
  while(x<W){
   const w=59+rand()*53,v=182+Math.round(rand()*35),a=y+1.35+rand()*.63,b=y+h-1.10-rand()*.52;
   ctx.fillStyle='rgb('+v+','+(v-4)+','+(v-11)+')';
   ctx.beginPath();ctx.moveTo(x+1.4,a+1);ctx.lineTo(x+w*.61,a);ctx.lineTo(x+w-1.3,a+1.3);
   ctx.lineTo(x+w-1.6,b);ctx.lineTo(x+w*.42,b+.3);ctx.lineTo(x+1.8,b-1.1);ctx.closePath();ctx.fill();
   const grad=ctx.createLinearGradient(x,y,x+w,y+h);
   grad.addColorStop(0,'rgba(249,242,224,.16)');grad.addColorStop(.7,'rgba(161,149,123,.025)');grad.addColorStop(1,'rgba(95,89,75,.12)');
   ctx.fillStyle=grad;ctx.fillRect(x+2,a+1.35,w-4,b-a-2);
   x+=w;
  }
 }
 for(let i=0;i<9600;i++){
  ctx.fillStyle=rand()<.52?'rgba(246,239,222,.10)':'rgba(72,65,58,.12)';
  ctx.fillRect(rand()*W,rand()*H,.4+rand()*2.2,.35+rand()*1.25);
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function museumRoofMap(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas'),s=512,n=16,unit=s/n;
 canvas.width=canvas.height=s;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#bab4a9';ctx.fillRect(0,0,s,s);
 let seed=12725;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i*unit,y=j*unit,v=192+Math.round(rand()*32);
  ctx.fillStyle=`rgb(${v},${v-5},${v-15})`;ctx.fillRect(x+.7,y+.7,unit-1.4,unit-1.4);
  ctx.fillStyle='rgba(236,227,212,.23)';ctx.fillRect(x+1.6,y+1.6,unit-3.2,1.05);
  ctx.fillStyle='rgba(91,83,75,.14)';ctx.fillRect(x+1.6,y+unit-2.7,unit-3.2,1.05);
 }
 for(let i=0;i<6300;i++){
  ctx.fillStyle=i%2?'rgba(234,229,219,.13)':'rgba(60,57,51,.10)';
  ctx.fillRect(rand()*s,rand()*s,.4+rand()*1.8,.4+rand()*1.7);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}
function mesh(g,face,mat,name,cast=true){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(face.p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(face.uv,2));geo.computeVertexNormals();
 const m=new T.Mesh(geo,mat);m.name='Antiguo museo · '+name;m.castShadow=cast;m.receiveShadow=true;g.add(m);return m;
}
function rod(face,A,B,d){
 const a=new T.Vector3(...A),b=new T.Vector3(...B),r=b.clone().sub(a);
 const g=new T.BoxGeometry(d,r.length(),d),nonIndexed=g.toNonIndexed();
 nonIndexed.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),r.normalize()));
 const mid=a.lerp(b,.5);nonIndexed.translate(mid.x,mid.y,mid.z);
 face.p.push(...nonIndexed.attributes.position.array);face.uv.push(...nonIndexed.attributes.uv.array);
 g.dispose();nonIndexed.dispose();
}
function front(g,lo,hi,materials){
 const {width,point:P}=museumFrontFrame(),D=PRE_REFORM_MUSEUM_FRONT;
 const door=[D.door.at*width-D.door.width/2,D.door.at*width+D.door.width/2,lo,lo+D.door.height,D.door.depth];
 const slits=D.slits.map(t=>{
  const span=t===D.door.at?D.centreSlotWidth:D.slotWidth;
  return [t*width-span/2,t*width+span/2,hi-D.slotDrop-D.slotHeight,hi-D.slotDrop,.17];
 });
 // The matte face visible under the wider central slot is not a new opening.
 const [panelLeft,panelRight,panelTop]=slits[D.slits.indexOf(D.door.at)],panelFoot=panelTop-.48;
 const cuts=[door,...slits],Xs=[0,width,...cuts.flatMap(([l,r])=>[l,r])].sort((a,b)=>a-b),Ys=[...new Set([lo,hi,...cuts.flatMap(([, ,bot,top])=>[bot,top])])].sort((a,b)=>a-b);
 const face=newFace(),centreInfill=newFace(),returns=newFace(),shadow=newFace(), coping=newFace(), terrace=newFace(),support=newFace(),supportFront=newFace(),capBand=newFace(),bedJoint=newFace(),upperFrames=newFace();
 const f=(dest,x0,x1,y0,y1,v=0)=>add(dest,P(x0,y0,v),P(x1,y0,v),P(x1,y1,v),P(x0,y1,v),[[x0/4.6,y0/4.6],[x1/4.6,y0/4.6],[x1/4.6,y1/4.6],[x0/4.6,y1/4.6]]);
 for(let j=0;j<Ys.length-1;j++)for(let i=0;i<Xs.length-1;i++){
  const [a,b]=Xs.slice(i,i+2),[y,h]=Ys.slice(j,j+2),m=(a+b)*.5,n=(y+h)*.5;
  if(cuts.some(([l,r,bot,top])=>m>l&&m<r&&n>bot&&n<top))continue;
  if(m>panelLeft&&m<panelRight&&h===panelTop&&y<panelFoot){
   f(face,a,b,y,panelFoot);
   f(centreInfill,a,b,panelFoot,h);
  }else f(face,a,b,y,h);
 }
 for(const [a,b,y,h,d]of cuts){
  add(returns,P(a,y,0),P(a,y,-d),P(a,h,-d),P(a,h,0));
  add(returns,P(b,y,-d),P(b,y,0),P(b,h,0),P(b,h,-d));
  add(returns,P(a,h,0),P(a,h,-d),P(b,h,-d),P(b,h,0));
  // The door shows a grille against a dark background. Do not model a
  // room or a route behind it; the higher apertures are shallow readings.
  f(shadow,a,b,y,h,-d);
 }
 const [l,r,y,h]=door;
 for(const [a,b]of [[l-.10,l],[r,r+.10]])f(returns,a,b,y,h+.12,.035);
 f(returns,l-.10,r+.10,h,h+.12,.035);
 // The old frontal photograph shows a small pale, shaped patch in the
 // gap below the wider central panel. No legible device or text survives
 // at this resolution; the neutral stone face is a visual approximation.
 const tablet=newFace(),spec=D.doorTablet,mid=(l+r)/2,bottom=h+spec.aboveLintel;
 const outline=[[-.36,0],[.36,0],[.50,.72],[.27,1],[-.27,1],[-.50,.72]];
 const tabletPoint=([dx,dy],v)=>P(mid+dx*spec.width,bottom+dy*spec.height,v);
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length],A=tabletPoint(a,spec.relief),B=tabletPoint(b,spec.relief);
  const c=tabletPoint([0,.52],spec.relief);
  tablet.p.push(...c,...A,...B);tablet.uv.push(.5,.52,a[0]+.5,a[1],b[0]+.5,b[1]);
  add(tablet,tabletPoint(a,.004),tabletPoint(b,.004),B,A);
 }
 mesh(g,tablet,materials.tablet,'pequeño motivo claro sobre el dintel');
 // In Llueca's image the narrow shadows sit above shallow stone-framed
 // panels; their lower panels are filled, not windows nor new apertures.
 for(const [a,b,y,h]of slits){
  const shoulder=.105,below=y-.48;
  f(upperFrames,a-shoulder,a,below,h+.095,.034);
  f(upperFrames,b,b+shoulder,below,h+.095,.034);
  f(upperFrames,a-shoulder,b+shoulder,h,h+.095,.062);
 }
 const gate=newFace(),panel=newFace(),reflection=newFace();
 const w=r-l,hDoor=h-y,split=l+w*.53,near=-.19;
 const Y=t=>y+t*hDoor;
 const fold=(u,v)=>P(u,Y(v),near),bar=(u0,y0,u1,y1,d=.027)=>rod(gate,fold(u0,y0),fold(u1,y1),d);
 const j0=l+.034,j1=r-.034;
 // The archive photo reads asymmetrically: a braced grille in the left
 // leaf and a darker leaf on the right, with a light patch at mid-height.
 // Matte backing only: do not infer a notice, a reflection or a room.
 f(panel,j0,j1,Y(.018),Y(.273),near-.049);
 f(reflection,j0,split-.008,Y(.285),Y(.965),near-.059);
 f(reflection,split+.035,j1-.037,Y(.371),Y(.607),near-.055);
 for(const u of [j0,split,j1])bar(u,.019,u,.982,.038);
 for(const t of [.019,.273,.414,.554,.687,.834,.982])bar(j0,t,split,t,t===.982?.033:.022);
 for(const t of [.019,.273,.482,.607,.982])bar(split,t,j1,t,.029);
 for(const [a,b] of [[.28,.549],[.541,.826],[.826,.961]])bar(j0,a,split,b,.04);
 bar(j0,.788,split,.49,.032);
 mesh(g,panel,materials.depth,'paño ciego inferior del acceso',false);
 mesh(g,reflection,materials.gateTone,'tonos de la puerta, lectura de archivo',false);
 // The front photograph (Llueca, p. 434) separates a projecting cap
 // from a narrower shadow line below it. Close the profile of both bands
 // at the existing facade, rather than leaving floating front planes.
 // Projection and heights retain the existing visual interpretation.
 const copingBand=(a,b,y,h,v)=>{
  const back=-.015;
  f(coping,a,b,y,h,v);
  add(coping,P(a,h,back),P(a,h,v),P(b,h,v),P(b,h,back));
  add(coping,P(a,y,v),P(a,y,back),P(b,y,back),P(b,y,v));
  add(coping,P(a,y,back),P(a,y,v),P(a,h,v),P(a,h,back));
  add(coping,P(b,y,v),P(b,y,back),P(b,h,back),P(b,h,v));
  add(coping,P(b,y,back),P(a,y,back),P(a,h,back),P(b,h,back));
 };
 copingBand(-.06,width+.06,hi-.115,hi+.035,.13);
 copingBand(-.035,width+.035,hi-.235,hi-.129,.066);
 mesh(g,upperFrames,materials.reveal,'recercos altos conservados en la fotografía');
 const o=D.terraceDepth;
 add(terrace,P(0,lo,0),P(0,lo,o),P(width,lo,o),P(width,lo,0));
 // Pale coping and its thin bed joint are visible below the balusters
 // in the Llueca photograph. Keep this front coplanar with the old
 // retaining face; the heights are visual estimates, not measured courses.
 const base=lo-D.retainingDrop,head=lo-D.capBand-D.bedJoint;
 add(supportFront,P(0,base,o),P(width,base,o),P(width,head,o),P(0,head,o));
 f(bedJoint,0,width,lo-D.capBand-D.bedJoint,lo-D.capBand,o);
 f(capBand,0,width,lo-D.capBand,lo,o);
 add(support,P(0,lo-D.retainingDrop,0),P(0,lo-D.retainingDrop,o),P(0,lo,o),P(0,lo,0),[[0,0],[o/4.6,0],[o/4.6,.45],[0,.45]]);
 add(support,P(width,lo-D.retainingDrop,o),P(width,lo-D.retainingDrop,0),P(width,lo,0),P(width,lo,o),[[0,0],[o/4.6,0],[o/4.6,.45],[0,.45]]);
 const frontRail=newFace(),v=o-.11,top=lo+D.railHeight;
 rod(frontRail,P(.075,top,v),P(width-.075,top,v),.048);
 rod(frontRail,P(.075,lo+.14,v),P(width-.075,lo+.14,v),.030);
 for(let i=0,n=Math.round(width/.18);i<=n;i++){
  const x=T.MathUtils.lerp(.075,width-.075,i/n);
  // In the archival front view the darker uprights carry the lower rail
  // down to the pale terrace edge. Reuse the model cadence, not a counted
  // original post spacing or a claim about hidden fixings.
  const support=i%9===0;
  rod(frontRail,P(x,support?lo-.008:lo+.10,v),P(x,top,v),support?.046:.022);
 }
 mesh(g,face,materials.frontWall,'fachada corta de sillería con huecos');
 mesh(g,centreInfill,materials.centreInfill,'paño mate bajo la ranura central');
 mesh(g,returns,materials.trim,'jambas y dintel de la puerta');
 mesh(g,shadow,materials.depth,'trasdós sin interior recreado',false);
 mesh(g,coping,materials.trim,'cornisa corrida de la fachada');
 mesh(g,terrace,materials.deck,'terraza elevada en el frente');
 mesh(g,supportFront,materials.retainingFront,'hiladas claras en el frente de la terraza');
 mesh(g,support,materials.retaining,'retornos del muro de la terraza');
 mesh(g,capBand,materials.capBand,'remate claro al pie de la baranda');
 mesh(g,bedJoint,materials.bedJoint,'junta bajo el remate de la terraza');
 mesh(g,gate,materials.metal,'reja de la puerta, imagen de archivo');
 mesh(g,frontRail,materials.metal,'baranda frontal de la terraza, imagen de archivo');
}

// Two patio faces can be read in the photograph on p. 6 of the Universitat
// de València visit dossier (before 1990). The 1977 orthophoto gives the
// courtyard outline; the photograph and the stage fix the near/far reading.
// Fractions describe only the visibly glazed groups. Not surveyed joinery.
const COURT_GLAZING=Object.freeze({
 1:Object.freeze([[.22,.42,2,4],[.57,.91,3,5]].map(Object.freeze)),
 2:Object.freeze([[.09,.22,1,4],[.31,.45,1,4]].map(Object.freeze))
});
function courtFacade(g,p,index,lo,hi,materials){
 const [x,z]=p[index],[endX,endZ]=p[(index+1)%p.length],length=Math.hypot(endX-x,endZ-z);
 const ux=(endX-x)/length,uz=(endZ-z)/length,nx=uz,nz=-ux;
 const P=(u,y,v=0)=>[x+ux*u+nx*v,y,z+uz*u+nz*v];
 const ranges=COURT_GLAZING[index].map(([a,b,cols,rows])=>[a*length,b*length,lo+.60,hi-.64,cols,rows]);
 const divisions=[0,length,...ranges.flatMap(([l,r])=>[l,r])].sort((a,b)=>a-b);
 const levels=[lo,lo+.60,hi-.64,hi];
 const walls=newFace(),returns=newFace(),glazing=newFace(),mullions=newFace(),edges=newFace();
 const f=(dest,l,r,b,t,v=0)=>add(dest,P(l,b,v),P(r,b,v),P(r,t,v),P(l,t,v),[[l/4.6,b/4.6],[r/4.6,b/4.6],[r/4.6,t/4.6],[l/4.6,t/4.6]]);
 for(let j=0;j<levels.length-1;j++)for(let i=0;i<divisions.length-1;i++){
  const [l,r]=divisions.slice(i,i+2),u=(l+r)/2;
  if(j!==1||!ranges.some(([a,b])=>u>a&&u<b))f(walls,l,r,levels[j],levels[j+1]);
 }
 const d=.16;
 for(const [l,r,b,t,cols,rows] of ranges){
  add(returns,P(l,b,0),P(l,b,-d),P(l,t,-d),P(l,t,0));
  add(returns,P(r,b,-d),P(r,b,0),P(r,t,0),P(r,t,-d));
  add(returns,P(l,b,-d),P(l,b,0),P(r,b,0),P(r,b,-d));
  add(returns,P(l,t,0),P(l,t,-d),P(r,t,-d),P(r,t,0));
  f(glazing,l,r,b,t,-d);
  const a=.032;
  for(let i=0;i<=cols;i++){const u=T.MathUtils.lerp(l+a,r-a,i/cols);f(mullions,u-a,u+a,b,t,-d+.012);}
  for(let j=0;j<=rows;j++){const h=T.MathUtils.lerp(b+a,t-a,j/rows);f(mullions,l,r,h-a,h+a,-d+.007);}
  add(edges,P(l-.045,b-.045,-.025),P(l-.045,b-.045,.055),P(r+.045,b-.045,.055),P(r+.045,b-.045,-.025));
 }
 mesh(g,walls,materials.wall,'patio · paño '+index);
 mesh(g,returns,materials.trim,'patio · jambas y alféizares '+index);
 mesh(g,glazing,materials.courtGlass,'patio · vidrios opacos '+index,false);
 mesh(g,mullions,materials.courtFrame,'patio · carpintería interpretada '+index);
 mesh(g,edges,materials.trim,'patio · repisas indicativas '+index);
}

// Pale strip at the two documented faces of the patio. This is a finish
// only, not a parapet or a measured kerb. Leave unobserved edges untouched.
export const PRE_REFORM_COURT_EDGE=Object.freeze({
 edges:Object.freeze([1,2]),width:.145,measured:false,
 sources:Object.freeze(['Almagro 1979, lám. I','UV, dossier de visita p. 6'])
});
function courtRoofEdge(g,court,hi){
 const spec=PRE_REFORM_COURT_EDGE,mid=court.reduce(([x,z],p)=>[x+p[0]/4,z+p[1]/4],[0,0]);
 const normals=court.map((p,i)=>{
  const q=court[(i+1)%court.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);
  let u=-dz/l,v=dx/l;if((mid[0]-p[0])*u+(mid[1]-p[1])*v>0){u=-u;v=-v;}
  return [u,v];
 });
 const P=(i,offset)=>{
  const prev=(i+court.length-1)%court.length,p=court[i];
  const a=spec.edges.includes(prev)?normals[prev]:null,b=spec.edges.includes(i)?normals[i]:null;
  const n=a&&b?[(a[0]+b[0])/(1+a[0]*b[0]+a[1]*b[1]),(a[1]+b[1])/(1+a[0]*b[0]+a[1]*b[1])]:a||b||[0,0];
  return [p[0]+n[0]*offset,hi,p[1]+n[1]*offset];
 };
 const face=newFace();
 for(const i of spec.edges){
  const j=(i+1)%court.length;
  add(face,P(i,0),P(j,0),P(j,spec.width),P(i,spec.width));
 }
 const m=new T.MeshStandardMaterial({color:'#eee9dc',roughness:.98,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const band=mesh(g,face,m,'patio · faja clara del borde a ras',false);
 band.raycast=()=>{}; // Same finish plane, ignored for picking or traversal.
}
export function createPreReformTheatreMuseum(){
 const {roof,court,approximateBase:lo,approximateRoof:hi}=PRE_REFORM_MUSEUM;
 const g=new T.Group();g.name='Teatro anterior a 1990 · antiguo museo de 1952';
 const roofMap=museumRoofMap();
 // The 1988 RTVE flyover distinguishes this muted pink roof from the stone walls.
 // It does not establish a measured colour or a roofing material.
 const tile=new T.MeshStandardMaterial({color:roofMap?'#f4cfc5':'#c29b90',map:roofMap,bumpMap:roofMap,bumpScale:.011,roughness:1,side:T.DoubleSide,vertexColors:true});
 if(roofMap)tile.addEventListener('dispose',()=>roofMap.dispose());
 const map=stoneMap(),foundationMap=stoneMap(true);
 const wall=new T.MeshStandardMaterial({color:map?'#e7dccc':'#b8ad96',map,bumpMap:map,bumpScale:.020,roughness:1,side:T.DoubleSide});
 if(map)wall.addEventListener('dispose',()=>map.dispose());
 const frontMap=museumFrontStoneMap(),frontWall=frontMap?wall.clone():wall;
 if(frontMap){
  frontWall.map=frontMap;
  // Retain the old low-amplitude height treatment, as the archive does not
  // tell us the actual depth of one joint versus another.
  frontWall.addEventListener('dispose',()=>frontMap.dispose());
 }
 const retaining=new T.MeshStandardMaterial({color:foundationMap?'#f0e9db':'#c5bdac',map:foundationMap,bumpMap:foundationMap,bumpScale:.009,roughness:1,side:T.DoubleSide});
 if(foundationMap)retaining.addEventListener('dispose',()=>foundationMap.dispose());
 const retainingFrontMap=museumRetainingFrontMap(),retainingFront=retainingFrontMap?retaining.clone():retaining;
 if(retainingFrontMap){
  retainingFront.map=retainingFront.bumpMap=retainingFrontMap;
  retainingFront.addEventListener('dispose',()=>retainingFrontMap.dispose());
 }
 // Low-contrast procedural grain only; the archival photo establishes
 // a less jointed appearance, not an exact finish or a lithology.
 const panelMap=(()=> {
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas'),n=128;c.width=c.height=n;
  const g=c.getContext('2d'),im=g.createImageData(n,n);
  let seed=29817;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const wave=Math.sin(x*Math.PI/16)*Math.cos(y*Math.PI/16);
   const v=224+wave*5+(seed>>>29)-4,i=(y*n+x)*4;
   im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;
  }
  g.putImageData(im,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return t;
 })();
 const centreInfill=new T.MeshStandardMaterial({color:panelMap?'#bfb9ab':'#aaa497',map:panelMap,roughness:1,side:T.DoubleSide});
 if(panelMap)centreInfill.addEventListener('dispose',()=>panelMap.dispose());
 const materials={wall,frontWall,retaining,retainingFront,centreInfill,
  capBand:new T.MeshStandardMaterial({color:'#d4cebf',roughness:.96,side:T.DoubleSide}),
  tablet:new T.MeshStandardMaterial({color:'#dad3bf',roughness:.98,side:T.DoubleSide}),
  bedJoint:new T.MeshStandardMaterial({color:'#7a7467',roughness:1,side:T.DoubleSide}),
  reveal:new T.MeshStandardMaterial({color:'#aaa08c',roughness:1,side:T.DoubleSide}),trim:new T.MeshStandardMaterial({color:'#c6beae',roughness:1,side:T.DoubleSide}),
  depth:new T.MeshStandardMaterial({color:'#47433d',roughness:1,side:T.DoubleSide}),deck:new T.MeshStandardMaterial({color:'#c2b9a3',roughness:1,side:T.DoubleSide}),
  metal:new T.MeshStandardMaterial({color:'#4c4a43',roughness:.7,metalness:.18}),
  gateTone:new T.MeshStandardMaterial({color:'#948d7e',roughness:.98,side:T.DoubleSide}),
  courtGlass:new T.MeshStandardMaterial({color:'#4e5651',roughness:.62,metalness:.12,side:T.DoubleSide}),
  courtFrame:new T.MeshStandardMaterial({color:'#6e7167',roughness:.82,side:T.DoubleSide})};
 const flat=new T.ShapeGeometry(roofShape(roof,court));flat.rotateX(-Math.PI/2);flat.translate(0,hi,0);
 const cap=finishRoofBand(flat,roof);
 // Set the UV axes along the long roof edge. The paving is an interpretation
 // of the photographed grid, not a reconstruction of individually measured tiles.
 const rp=cap.attributes.position,ruv=cap.attributes.uv;
 const rx=roof[1][0]-roof[0][0],rz=roof[1][1]-roof[0][1],rl=Math.hypot(rx,rz),repeat=5.44;
 for(let i=0;i<rp.count;i++){
  const x=rp.getX(i)-roof[0][0],z=rp.getZ(i)-roof[0][1];
  ruv.setXY(i,(x*rx+z*rz)/rl/repeat,(-x*rz+z*rx)/rl/repeat);
 }
 const m=new T.Mesh(cap,tile);m.name='Cubierta plana alrededor del patio · planta ICV 1977';m.castShadow=true;m.receiveShadow=true;g.add(m);
 for(const [key,p]of Object.entries({exterior:roof,patio:court})){
  const face=newFace();
  for(let i=0;i<p.length;i++){
   if(key==='exterior'&&i===PRE_REFORM_MUSEUM_FRONT.edge[0])continue;
   if(key==='patio'&&COURT_GLAZING[i]){courtFacade(g,p,i,lo,hi,materials);continue;}
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length],d=Math.hypot(u-x,v-z)/4.6;
   add(face,[x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z],[[0,0],[d,0],[d,1],[0,1]]);
  }
  mesh(g,face,wall,key+' sin interiores recreados');
 }
 front(g,lo,hi,materials);
 courtRoofEdge(g,court,hi);
 g.userData={historicalEra:'before-1990',documentedVolumetry:true,exactElevation:false,courtyardGlazing:'visible in archive; orientation and dimensions interpreted',noHistoricalInterior:true,source:PRE_REFORM_MUSEUM.sources};
 return g;
}
