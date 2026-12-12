import {buildGroundContact} from './theatre-pre-reform-contact.js';

// Plan EP.08, Z05: only the central theatre-side section near 04-A/B.
// The two geographic controls set the longitudinal extent; the render's
// existing pavement determines its lateral placement and triangulated grade.
export const THEATRE_RIGOLA='theatre-rear-rigola';
export const THEATRE_RIGOLA_ROAD='163560117';
export const THEATRE_RIGOLA_WIDTH=.45;
// EP.08, CC' and CO.02 A: the shallower granite border belongs to the
// opposite side of the road, facing the slope. Use only the already
// registered central overlap between Z05 and Z06, not its entire blueprint.
export const THEATRE_GRANITE_WIDTH=.30;
// EP.08 CC' and CO.01, type 5 support. This is the existing low
// masonry parapet, not the tall curved cavea wall and not the steel rail.
// Restrict it to a checked section between the nearby passage returns.
export const THEATRE_LOW_PARAPET=Object.freeze({
 width:.30,top:.30,below:.56,range:Object.freeze([9.3,12.6]),
 source:"EP.08 CC' / CO.01 tipo 5 / D01 p.35",visualOnly:true
});
// EP.08 AA'/CC' and CO.01 type 5. Only the supported demonstration
// segment above the already aligned cap is drawn, not the complete
// alignment or its present surveyed terminal points.
export const THEATRE_Z05_RAIL=Object.freeze({
 height:.80,bottomClearance:.08,flatDepth:.05,flatThickness:.01,
 barDiameter:.012,nominalPitch:.10,postPitch:1.50,sixFacets:6,
 source:"EP.08 AA'/CC' / CO.01 tipo 5",coverage:'central model fragment'
});
const projectedGranite={material:'granite',finish:'interpretive',width:THEATRE_GRANITE_WIDTH};

const frame=[-.27795671425,39.67686986465],c=Math.cos(-.5027),s=Math.sin(-.5027);
const lonScale=111320*Math.cos(39.679*Math.PI/180);
const coordinates=(x,z)=>[frame[0]+(x*c+z*s)/lonScale,frame[1]-(-x*s+z*c)/111320];
const edges=[coordinates(.911,42.475),coordinates(19.1,38.862)];
const clamp=(t)=>Math.max(0,Math.min(1,t));
const X=(ax,az,bx,bz)=>ax*bz-az*bx;
const plan=([x,,z])=>[x,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const isRoad=r=>String(r.osmId??r.osm??r.id??'').split(':')[0]===THEATRE_RIGOLA_ROAD&&r.kind==='service'&&!r.offset&&!r.deck&&r.bridge!==true&&r.bridge!=='yes'&&r.tunnel!==true&&r.tunnel!=='yes';

export function clipRigolaToRoad(polygon,triangle,offset=.011){
 const [a,b,c]=triangle;
 const side=(p,l,r)=>X(r[0]-l[0],r[2]-l[2],p[0]-l[0],p[1]-l[2]);
 const det=side(plan(c),a,b),hand=Math.sign(det);
 if(!Number.isFinite(det)||Math.abs(det)<1e-8||polygon.length<3)return [];
 let clipped=polygon;
 for(let i=0;i<3&&clipped.length>=3;i++){
  const l=triangle[i],r=triangle[(i+1)%3],res=[];
  for(let j=0;j<clipped.length;j++){
   const p=clipped[j],q=clipped[(j+1)%clipped.length],sp=side(p,l,r)*hand,sq=side(q,l,r)*hand;
   const pin=sp>=-1e-9,qin=sq>=-1e-9;
   if(pin)res.push(p);
   if(pin!==qin)res.push(mix(p,q,clamp(sp/(sp-sq))));
  }
  clipped=res;
 }
 const pts=clipped.map(([x,z])=>{
  const u=X(x-a[0],z-a[2],c[0]-a[0],c[2]-a[2])/det;
  const v=X(b[0]-a[0],b[2]-a[2],x-a[0],z-a[2])/det;
  return[x,a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])+offset,z];
 });
 const out=[];
 for(let i=1;i<pts.length-1;i++){
  const p=pts[0],q=pts[i],r=pts[i+1],orient=X(q[0]-p[0],q[2]-p[2],r[0]-p[0],r[2]-p[2]);
  if(Math.abs(orient)>=1e-8)out.push(orient>0?[p,r,q]:[p,q,r]);
 }
 return out;
}

export function createTheatreRigola(project){
 const [a,b]=edges.map(p=>project(...p)),theatre=project(...frame);
 const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
 const station=p=>(p[0]-a.x)*ux+(p[1]-a.z)*uz,dist=p=>Math.abs(X(p[0]-a.x,p[1]-a.z,ux,uz));
 const colour=(i,j)=>{const s=Math.sin((i+1)*89.7+(j+3)*17.2)*42731.09;return s-Math.floor(s);};
 const closer=(p,q)=>Math.hypot(p[0]-theatre.x,p[1]-theatre.z)<Math.hypot(q[0]-theatre.x,q[1]-theatre.z);
 return function append(out,road,quad,triangles){
  if(!out||!isRoad(road)||!Number.isFinite(len)||len<1)return 0;
  let [L0,R0,R1,L1]=quad.map(plan),[hL0,hR0,hR1,hL1]=quad.map(p=>p[1]);
  const mid=(p,q)=>mix(p,q,.5),a=mid(L0,R0),b=mid(L1,R1);
  // Reject the visually nearby return leg even though it shares the OSM ID.
  if(Math.min(dist(a),dist(b),dist(mid(a,b)))>3.1)return 0;
  if(!closer(mid(L0,L1),mid(R0,R1))){
   [L0,L1,R0,R1]=[R0,R1,L0,L1];[hL0,hL1,hR0,hR1]=[hR0,hR1,hL0,hL1];
  }
  let s0=station(a),s1=station(b);
  if(s0>s1){[s0,s1]=[s1,s0];[L0,L1]=[L1,L0];[R0,R1]=[R1,R0];[hL0,hL1]=[hL1,hL0];}
  const low=Math.max(0,s0),high=Math.min(len,s1);
  if(high-low<.002)return 0;
  const pick=(u,v)=>{
   const t=clamp((u-s0)/(s1-s0)),l=mix(L0,L1,t),r=mix(R0,R1,t);
   return mix(l,r,v/Math.max(.45,Math.hypot(r[0]-l[0],r[1]-l[1])));
  };
  const emit=(u,v,l,r,offset,rgb,opposite=false)=>{
   const point=(station,lateral)=>{
    if(!opposite)return pick(station,lateral);
    const t=clamp((station-s0)/(s1-s0)),inner=mix(L0,L1,t),outer=mix(R0,R1,t);
    return mix(outer,inner,lateral/Math.max(.45,Math.hypot(outer[0]-inner[0],outer[1]-inner[1])));
   };
   const poly=[point(u,l),point(u,r),point(v,r),point(v,l)];
   for(const triangle of triangles)for(const p of clipRigolaToRoad(poly,triangle,offset))
    out.push(opposite?{p,rgb,finish:projectedGranite.material}:{p,rgb});
  };
  // Fine joints are an inlaid mortar colour, not gaps in the carriageway.
  emit(low,high,.008,THEATRE_RIGOLA_WIDTH-.008,.007,[.60,.53,.45]);
  const step=.168,n=4,c=THEATRE_RIGOLA_WIDTH/n;
  for(let row=0;row<n;row++){
   const shift=(row%2)*step*.5;
   for(let j=Math.floor((low+shift)/step)-1;j<Math.ceil((high+shift)/step);j++){
    const u=Math.max(low,j*step-shift+.004),v=Math.min(high,j*step-shift+.156);
    if(v-u<.002)continue;
    const k=colour(j,row),h=.89+k*.23;
    emit(u,v,row*c+.005,(row+1)*c-.005,.011,[.78*h,.55*h,.40*h]);
   }
  }
  // The archival image shows a continuous light border. Relief stays at
  // asphalt level; nearly flush muted joints only suggest the stone finish.
  emit(low,high,.008,THEATRE_GRANITE_WIDTH-.005,.008,[.57,.571,.553],true);
  const graniteStep=.53;
  for(let n=Math.floor(low/graniteStep);n<Math.ceil(high/graniteStep);n++){
   const k=colour(n,7),g=.603+k*.045;
   const a=Math.max(low,n*graniteStep+.003),b=Math.min(high,(n+1)*graniteStep-.003);
   if(b-a<.002)continue;
   emit(a,b,.012,THEATRE_GRANITE_WIDTH-.009,.010,[g,g+.005,g-.018],true);
  }
  appendLowParapet(out,low,high,pick,u=>hL0+(hL1-hL0)*clamp((u-s0)/(s1-s0)),colour);
  return high-low;
 };
}

// A single small atlas: irregular stone and mortar below, slightly worn
// coping in the middle, and a white safe zone for existing road surfaces.
// Its pores/bed joints are synthetic, never photographs or traced stones.
export const THEATRE_PARAPET_FINISH=Object.freeze({
 width:1.28,wall:[.015,.428],coping:[.53,.76],white:[.5,.95],size:256
});
const stoneNoise=(i,j,s)=>{const a=Math.sin(i*81.19+j*47.83+s*71.37)*41837.594;return a-Math.floor(a);};
export function createTheatreParapetFinish(T){
 const f=THEATRE_PARAPET_FINISH,n=f.size,texels=new Uint8Array(n*n*4),TAU=Math.PI*2;
 const courses=[0,.123,.285,.435,.584,.769,1];
 const masonry=courses.slice(1).map((_,r)=>{
  const widths=Array.from({length:5},(_,i)=>.63+stoneNoise(i,r,64)*1.1);
  const sum=widths.reduce((x,v)=>x+v,0);let t=0;
  return {cuts:[0,...widths.map(v=>t+=v/sum)],offset:stoneNoise(r,4,89)};
 });
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n;
  let tone=255;
  if(v<.48){
   const z=Math.max(0,Math.min(.999999,(v-f.wall[0])/(f.wall[1]-f.wall[0])));
   // Varied beds and slightly oblique ends. Low contrast avoids a perfect
   // grid of identical blocks on the existing unmapped masonry.
   const vv=Math.max(0,Math.min(.999999,z+.015*Math.sin(TAU*(u*3+z))+.009*Math.sin(TAU*(u*7-z*2))));
   let k=0;while(vv>courses[k+1])k++;
   const {cuts,offset}=masonry[k],q=u+offset+.026*Math.sin(TAU*(z*2+u*5)),p=q-Math.floor(q);
   let j=0;while(j<cuts.length-2&&p>cuts[j+1])j++;
   const jy=Math.min(vv-courses[k],courses[k+1]-vv)*n*.4,jx=Math.min(p-cuts[j],cuts[j+1]-p)*n;
   const cell=stoneNoise(x>>2,y>>2,22);
   const seam=Math.max(0,Math.min(1,(Math.min(jy,jx)+(cell-.5)*.8-.45)/1.6));
   const variation=stoneNoise(j,k,58);
   tone=182+seam*(40+25*variation)+9*(stoneNoise(x,y,47)-.5)+7*(cell-.5);
   tone-=11*Math.max(0,Math.sin(TAU*(u*4+z*.71))-.6)*(1-z*.5);
  }else if(v<.80){
   const z=(v-f.coping[0])/(f.coping[1]-f.coping[0]),q=(x*.151+y*.13);
   // Smooth worn cap with restrained mottling, not a row of stone blocks.
   tone=236+9*(stoneNoise(x,y,45)-.5)+8*(stoneNoise(x>>2,y>>2,8)-.5)+4*Math.sin(q)+3*Math.cos(TAU*(u*7+z*.4));
  }
  const i=4*(y*n+x),l=Math.max(0,Math.min(255,Math.round(tone)));
  texels[i]=l;texels[i+1]=l;texels[i+2]=l;texels[i+3]=255;
 }
 const texture=new T.DataTexture(texels,n,n,T.RGBAFormat);
 texture.name='Carrer Vell · fábrica sintética del pretil bajo';
 texture.wrapS=T.RepeatWrapping;texture.wrapT=T.ClampToEdgeWrapping;
 texture.colorSpace=T.SRGBColorSpace;texture.generateMipmaps=true;
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
 texture.needsUpdate=true;return texture;
}

function appendLowParapet(out,low,high,pick,edgeHeight,colour){
 const p=THEATRE_LOW_PARAPET,l=Math.max(low,p.range[0]),r=Math.min(high,p.range[1]);
 if(r-l<.002)return;
 // Cross section, distances from the actual inboard asphalt edge. The
 // front does not cover the rodeno: it sits immediately beyond that edge.
 const face=-.008,back=face-p.width;
 const profile=[[face,-p.below],[face,.245],[face-.031,p.top],[back+.032,p.top],[back,.245],[back,-p.below]];
 const wp=(u,[v,h])=>{const [x,z]=pick(u,v);return[x,edgeHeight(u)+h,z];};
 const centre=u=>wp(u,[(face+back)/2,.045]);
 const faceTri=(a,b,c,mid,rgb,uv)=>{
  const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(normal.reduce((t,v,i)=>t+v*v,0)<1e-14)return;
  const outward=a.reduce((t,v,i)=>t+normal[i]*(v-mid[i]),0);
  out.push({p:outward<0?[a,c,b]:[a,b,c],rgb,finish:'parapet',uv:outward<0?[uv[0],uv[2],uv[1]]:uv});
 };
 const finishUV=(u,i,onCoping)=>{
  const f=THEATRE_PARAPET_FINISH,[v,h]=profile[i];
  const [lo,hi]=onCoping?f.coping:f.wall;
  return [u/f.width,lo+(hi-lo)*clamp(onCoping?(v-back)/p.width:(h+p.below)/(.245+p.below))];
 };
 const joint=.56;
 for(let j=Math.floor(l/joint);j<=Math.floor(r/joint);j++){
  const a=Math.max(l,j*joint),b=Math.min(r,(j+1)*joint);
  if(b-a<.001)continue;
  const left=profile.map(v=>wp(a,v)),right=profile.map(v=>wp(b,v)),inside=centre((a+b)*.5);
  for(let i=0;i<profile.length-1;i++){
   const k=.95+colour(j,35+i)*.12,colourRGB=(i===2?[.64,.615,.562]:[.56,.538,.489]).map(v=>v*k);
   const cap=i>0&&i<4,ul=finishUV(a,i,cap),ur=finishUV(b,i,cap),vr=finishUV(b,i+1,cap),vl=finishUV(a,i+1,cap);
   faceTri(left[i],right[i],right[i+1],inside,colourRGB,[ul,ur,vr]);
   faceTri(left[i],right[i+1],left[i+1],inside,colourRGB,[ul,vr,vl]);
  }
  for(const [end,cut]of [[a,left],[b,right]])if(Math.abs(end-p.range[0])<.00001||Math.abs(end-p.range[1])<.00001){
   for(let i=1;i<cut.length-1;i++)faceTri(cut[0],cut[i],cut[i+1],inside,[.54,.514,.46],[0,i,i+1].map(k=>{
    const f=THEATRE_PARAPET_FINISH,[lo,hi]=f.wall,[v,h]=profile[k];
    return [v/f.width,lo+(hi-lo)*clamp((h+p.below)/(p.top+p.below))];
   }));
  }
 }
 appendZ05Rail(out,l,r,wp,face-p.width/2);
}

function appendZ05Rail(out,l,r,wp,axis){
 const cap=THEATRE_LOW_PARAPET.top,s=THEATRE_Z05_RAIL;
 const [start,end]=THEATRE_LOW_PARAPET.range,lower=cap+s.bottomClearance,top=cap+s.height;
 const steel=[.34,.265,.25],mount=[.30,.24,.23];
 function face(a,b,c,inside,rgb){
  const u=b.map((v,i)=>v-a[i]),v=c.map((t,i)=>t-a[i]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(normal.reduce((t,v)=>t+v*v,0)<1e-14)return;
  const outward=a.reduce((t,v,i)=>t+normal[i]*(v-inside[i]),0);
  out.push({p:outward<0?[a,c,b]:[a,b,c],rgb,finish:'z05-steel'});
 }
 function solid(lowerRing,upperRing,rgb){
  const n=lowerRing.length,inside=lowerRing.reduce((p,a,i)=>p.map((v,j)=>v+(a[j]+upperRing[i][j])/(2*n)),[0,0,0]);
  for(let i=0;i<n;i++){
   const j=(i+1)%n;face(lowerRing[i],lowerRing[j],upperRing[j],inside,rgb);
   face(lowerRing[i],upperRing[j],upperRing[i],inside,rgb);
  }
  for(let i=1;i<n-1;i++){
   face(lowerRing[0],lowerRing[i],lowerRing[i+1],inside,rgb);
   face(upperRing[0],upperRing[i],upperRing[i+1],inside,rgb);
  }
 }
 function strip(a,b,w,y0,y1,rgb){
  a=Math.max(a,l);b=Math.min(b,r);
  if(b-a<1e-6)return;
  const corners=[[a,axis-w/2],[b,axis-w/2],[b,axis+w/2],[a,axis+w/2]];
  const ring=h=>corners.map(([u,o])=>wp(u,[o,h]));
  solid(ring(y0),ring(y1),rgb);
 }
 strip(start,end,s.flatDepth,lower,lower+s.flatThickness,steel);
 strip(start,end,s.flatDepth,top-s.flatThickness,top,steel);
 const inset=.038,run=end-start-2*inset,nPost=Math.max(1,Math.round(run/s.postPitch));
 const posts=Array.from({length:nPost+1},(_,i)=>start+inset+run*i/nPost);
 for(const u of posts){
  strip(u-.025,u+.025,.084,cap,cap+s.flatThickness,mount);
  strip(u-.005,u+.005,s.flatDepth,cap+s.flatThickness,top-s.flatThickness,steel);
 }
 const n=Math.max(1,Math.round(run/s.nominalPitch)),rad=s.barDiameter/2;
 for(let j=1;j<n;j++){
  const u=start+inset+run*j/n;
  if(u+rad<=l||u-rad>=r||posts.some(st=>Math.abs(u-st)<.024))continue;
  const ring=h=>Array.from({length:s.sixFacets},(_,i)=>{
   const a=2*Math.PI*i/s.sixFacets;
   return wp(Math.min(r,Math.max(l,u+rad*Math.cos(a))),[axis+rad*Math.sin(a),h]);
  });
  solid(ring(lower+s.flatThickness),ring(top-s.flatThickness),steel);
 }
}

// Keep the epoch state independent from the lifespan of streamed tiles.
export function createTheatreRigolaEra(){
 const surfaces=new Set();let historical=false;
 return {
  get historical(){return historical;},
  attach(mesh){if(mesh){surfaces.add(mesh);mesh.visible=!historical;}},
  detach(mesh){surfaces.delete(mesh);},
  setHistorical(value){historical=!!value;for(const mesh of surfaces)mesh.visible=!historical;}
 };
}

export function theatreRigolaMesh(T,triangles){
 if(!triangles.length)return null;
 const geometry=new T.BufferGeometry(),pos=[],col=[],uvData=[];
 const withParapet=triangles.some(t=>t.finish==='parapet'&&t.uv);
 for(const {p,rgb,uv} of triangles){
  const tone=new T.Color().setRGB(...rgb,T.SRGBColorSpace);
  for(const [i,a] of p.entries()){
   pos.push(...a);col.push(tone.r,tone.g,tone.b);
   if(withParapet)uvData.push(...(uv?.[i]??THEATRE_PARAPET_FINISH.white));
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const finish=withParapet?createTheatreParapetFinish(T):null;
 if(finish)geometry.setAttribute('uv',new T.Float32BufferAttribute(uvData,2));
 const material=new T.MeshStandardMaterial({roughness:1,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:finish});
 if(finish)material.addEventListener('dispose',()=>finish.dispose());
 const mesh=new T.Mesh(geometry,material);mesh.name='Carrer Vell · rigolas, pretil y fragmento de reja';
 const graniteFaces=triangles.flatMap((t,i)=>t.finish===projectedGranite.material?[i]:[]);
 const parapetFaces=triangles.flatMap((t,i)=>t.finish==='parapet'?[i]:[]);
 const z05RailTriangles=triangles.filter(t=>t.finish==='z05-steel').length;
 mesh.userData={component:THEATRE_RIGOLA,sourceWay:THEATRE_RIGOLA_ROAD,visualOnly:true,graniteTriangles:graniteFaces.length,graniteFaces,parapetFaces,z05RailTriangles};
 mesh.castShadow=false;mesh.receiveShadow=true;return mesh;
}

// Atlas draws the territory with a 2.5 m triangulated terrain mesh and
// samples the carriageway independently. On the slope-side edge those
// surfaces can otherwise interpenetrate. Only accommodate the already
// authored granite footprint, leave the input DEM and road layout alone.
export function fitTheatreGraniteTerrain(terrain,roads){
 const mesh=roads?.children.find(m=>m.userData.component===THEATRE_RIGOLA);
 const source=mesh?.geometry.attributes.position,ground=terrain?.attributes.position;
 if(!source||!ground||!terrain.index||!mesh.userData.graniteFaces?.length)return null;
 const caps=[];
 for(const face of mesh.userData.graniteFaces){
  const q=[0,1,2].map(j=>{const i=3*face+j;return[source.getX(i),source.getY(i),source.getZ(i)];});
  let [a,b,c]=q;
  let m=X(b[0]-a[0],b[2]-a[2],c[0]-a[0],c[2]-a[2]);
  if(Math.abs(m)<1e-10)continue;
  if(m<0){[b,c]=[c,b];m=-m;}
  const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2];
  caps.push({pa:[a,b,c].map(plan),levelAt:(x,z)=>{
   const u=X(x-a[0],z-a[2],ex,ez)/m,v=X(dx,dz,x-a[0],z-a[2])/m;
   return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
  }});
 }
 const result=buildGroundContact(caps).fit(ground.array,terrain.index.array,.027,.75);
 if(result.vertices){
  ground.needsUpdate=true;terrain.computeVertexNormals();terrain.computeBoundingSphere();
 }
 mesh.userData.atlasGraniteGround=result;
 return result;
}
