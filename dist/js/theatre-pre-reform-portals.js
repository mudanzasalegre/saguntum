import * as T from '../assets/vendor/three.core.js';
import {createLegacyEastPortalCheek,LEGACY_EAST_CHEEK} from './theatre-pre-reform-east-foot.js';

// Read openings in Almagro's AA-013_09, section C, calibrated on its
// graphical scale. x = theatre transverse axis. y = historical orchestra.
// z, continuous back face, material tint and small notches are provisional.
export const PRE_REFORM_PORTAL_FRONTS=Object.freeze([
  {id:'lado de x negativo · exterior',x:-37.88,sill:.36,clearWidth:2.59,spring:5.33,head:6.60,crown:11.20,depth:1.55,extent:[-41.70,-34.52],z:-4.8},
  {id:'lado de x negativo · interior',x:-28.90,sill:-.05,clearWidth:2.72,spring:4.68,head:5.77,crown:13.73,depth:1.70,extent:[-34.52,-23.28],z:-4.8},
  {id:'lado de x positivo · interior',x:29.75,sill:.36,clearWidth:2.65,spring:5.00,head:6.12,crown:14.48,depth:1.85,extent:[24.72,35.88],z:-4.8}
].map(s=>Object.freeze({...s,extent:Object.freeze(s.extent)})));

// West interior: relative envelope read on Almagro's section C, compared
// with his oblique plate V. We only change the existing documented front;
// the farther outer tower, the actual back face and masonry joints are not
// reconstructed from this projected profile.
export const LEGACY_WEST_FRONT_PROFILE=Object.freeze([
 [24.72,4.90],[24.97,6.18],[25.34,6.49],[26.54,6.53],
 [27.08,7.11],[27.23,9.20],[28.42,9.34],[28.64,10.48],
 [29.42,12.02],[29.98,12.56],[33.88,12.65],
 [34.13,13.07],[34.24,14.48],[35.88,14.48]
].map(Object.freeze));

// East inner front, section C (Almagro, 1979). Read the shoulder
// descending into the cavea, not the higher curtain drawn behind it.
// Model coordinates are approximate; bypasses and the distant wall stay put.
export const LEGACY_EAST_INNER_CROWN=Object.freeze([
 [-34.52,13.73],[-33.83,13.73],[-33.56,13.47],[-33.36,12.95],
 [-30.47,12.95],[-30.07,12.63],[-29.79,11.67],[-29.32,11.41],
 [-29.22,10.64],[-28.13,10.64],[-27.96,9.79],[-27.41,9.79],
 [-27.41,8.84],[-25.93,8.84],[-25.93,8.11],[-25.33,8.11],
 [-25.21,7.19],[-24.81,6.65],[-24.41,6.34],[-23.28,5.51]
].map(Object.freeze));

// Outer eastern entrance in section C, confirmed by its separate
// silhouette in plate VI. The far join is hidden by the higher front:
// carry the last visible line only to the existing model junction.
export const LEGACY_EAST_OUTER_CROWN=Object.freeze([
 [-41.70,10.06],[-41.43,10.45],[-40.88,10.76],[-40.45,11.05],
 [-39.78,11.16],[-38.88,11.27],[-38.27,11.58],[-37.82,11.70],
 [-37.46,12.00],[-37.02,12.00],[-36.65,11.80],[-36.04,11.62],
 [-35.42,11.62],[-34.52,11.62]
].map(Object.freeze));

function mortarTexture(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');c.fillStyle='#726958';c.fillRect(0,0,256,256);
 let s=3743232;const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 for(let j=0;j<20;j++){
  const row=12.8,y=row*j+.4;let x=-34+random()*15;
  while(x<260){
   const len=12+random()*35,v=147+Math.floor(random()*49);
   const rgb=(p)=>[p,p-8,p-23].map(n=>Math.max(0,n)).join(',');
   c.fillStyle='rgb('+rgb(v)+')';c.beginPath();c.moveTo(x+2,y+2.7*random());c.lineTo(x+len*.6,y+random());
   c.lineTo(x+len-1,y+2.4);c.lineTo(x+len-1,y+row-1.6);c.lineTo(x+len*.4,y+row-1.9);c.lineTo(x+1.4,y+row-3);c.closePath();c.fill();
   c.fillStyle='rgba(232,222,193,.115)';c.fillRect(x+len*.20,y+2,len*.46,1);x+=len;
  }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}

// Local coordinates cover both eastern elevations in section C. This
// is a qualitative reading of the interwar and later repaired fabric
// visible on the Fundación Arquia archive page, not a survey of stones.
const EAST_FABRIC_EXTENT=Object.freeze({x0:-42.0,x1:-23.0,y0:-.3,y1:14.2});

// Five marks that can be read on both historical angles near the cavea side
// of the inner east aditus. Placement is approximate, not a measured socket.
// Render them as surface tint: no drilled void, structural or functional claim.
export const LEGACY_EAST_FACE_MARKS=Object.freeze([
  [-26.28,6.51,.165,.175],[-26.24,4.87,.155,.190],[-26.30,2.44,.200,.172],
  [-24.18,4.83,.148,.178],[-23.94,2.50,.184,.171]
].map(Object.freeze));
function tintEastFaceMarks(c,extent,sx,sy){
 for(const [i,[x,y,w,h]] of LEGACY_EAST_FACE_MARKS.entries()){
  c.save();
  c.translate((x-extent.x0)*sx,(extent.y1-y)*sy);
  c.scale(w*sx,h*sy);
  c.rotate(i%2?.055:-.105);
  c.fillStyle='rgba(233,214,178,.43)';
  c.fillRect(-.66,.25,1.26,.33);
  c.fillStyle='rgba(115,105,90,.40)';
  c.fillRect(-.68,-.65,1.31,1.02);
  c.fillStyle='rgba(52,47,37,.62)';
  c.beginPath();c.moveTo(-.52,-.45);c.lineTo(.48,-.50);c.lineTo(.41,.37);
  c.lineTo(-.54,.48);c.closePath();c.fill();
  c.fillStyle='rgba(31,28,21,.47)';
  c.fillRect(-.33,-.32,.62,.62);
  c.restore();
 }
}

// Horizontal trace above the lower opening. The position is a relative
// reading from Almagro's Plate VI and the pre-reform UV oblique, not a cut
// in the wall and not a claim about mortar date or structural movement.
export const LEGACY_EAST_OVERARCH_JOINT=Object.freeze({
 x0:-30.43,x1:-27.20,y:6.96,width:.115,measured:false
});
function tintEastOverarchJoint(ctx,ext,sx,sy){
 const {x0,x1,y,width}=LEGACY_EAST_OVERARCH_JOINT;
 const from=Math.floor((x0-ext.x0)*sx),to=Math.ceil((x1-ext.x0)*sx);
 for(let i=from;i<to;i++){
  const t=(i-from)/(to-from),u=(i+.5)/sx+ext.x0;
  const edge=Math.min(1,Math.min(t,1-t)*17);
  const height=y+.017*Math.sin(u*6.4)+.011*Math.cos(u*14.8);
  const at=(ext.y1-height)*sy,q=.84+.16*Math.cos(u*25.4);
  // A thin dark continuous line and small highlights below it, with
  // enough discontinuity for the existing joints to remain legible.
  ctx.fillStyle='rgba(81,70,53,'+(.35*edge*q)+')';
  ctx.fillRect(i,at-.14*width*sy,1,width*sy);
  ctx.fillStyle='rgba(48,40,31,'+(.40*edge*q)+')';
  ctx.fillRect(i,at+width*.11*sy,1,width*.34*sy);
  ctx.fillStyle='rgba(216,204,182,'+(.35*edge*q)+')';
  ctx.fillRect(i,at+width*.97*sy,1,width*.26*sy);
 }
}

function eastFabricTexture(){
 if(typeof document==='undefined')return null;
 const n=1024,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const {x0,x1,y0,y1}=EAST_FABRIC_EXTENT;
 const c=canvas.getContext('2d'),sx=n/(x1-x0),sy=n/(y1-y0);
 let seed=8917951;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 c.fillStyle='#918578';c.fillRect(0,0,n,n);
 // Later cut stone reads as ordered smaller courses at the outer flank;
 // the continued wall is mixed. The soft join is interpretative.
 for(let y=-10,row=0;y<n;y+=sy*.255,row++){
  let px=-sx*(.45+rand()*.28);
  while(px<n){
   const X=x0+(px+9)/sx,Y=y1-y/sy;
   const band=Math.max(0,Math.min(1,(-X-36.1)/3.2));
   const upper=Math.max(0,Math.min(1,(Y-4.1)/3.6));
   const courses=band*(.73+.27*upper),rough=1-courses;
   const w=sx*(.24+.54*rand()+courses*.13),h=sy*.255;
   const jitter=(.75+rough*2.35),a=2+rand()*jitter,b=1.5+rand()*jitter;
   const v=147+Math.round(30*courses+31*rand()+(rand()-.5)*8*rough);
   c.fillStyle='rgb('+v+','+(v-(11+Math.round(rough*5)))+','+(v-26)+')';
   c.beginPath();c.moveTo(px+1.6,y+a);
   c.lineTo(px+w*(.38+.17*rand()),y+1+rough*rand()*2.2);
   c.lineTo(px+w-2.0,y+b);c.lineTo(px+w-1.6-rough*1.7,y+h-2.0);
   c.lineTo(px+w*.52,y+h-1.4-rough*rand()*2.4);
   c.lineTo(px+1.7+rand()*rough*1.8,y+h-2.3);c.closePath();c.fill();
   c.fillStyle='rgba(233,220,192,.18)';c.fillRect(px+w*.17,y+a+1,w*.52,1);
   px+=w;
  }
 }
 for(let i=0;i<22300;i++){
  const x=rand()*n,y=rand()*n,z=rand();
  c.fillStyle=z<.64?'rgba(75,63,51,.12)':'rgba(224,210,182,.18)';
  c.fillRect(x,y,1+z*2,.7+rand()*1.7);
 }
 tintEastFaceMarks(c,EAST_FABRIC_EXTENT,sx,sy);
 tintEastOverarchJoint(c,EAST_FABRIC_EXTENT,sx,sy);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}


// Lower photograph of Almagro's plate V, reconciled with section C:
// irregular fabric on the stepped shoulder; tighter, straighter joints
// below and beside the high slit. The transition and colours are readings.
const WEST_FABRIC_EXTENT=Object.freeze({x0:24.6,x1:36.0,y0:.25,y1:14.60});
function westFabricTexture(){
 if(typeof document==='undefined')return null;
 const n=512,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const {x0,x1,y0,y1}=WEST_FABRIC_EXTENT;
 const c=canvas.getContext('2d'),sx=n/(x1-x0),sy=n/(y1-y0);
 let seed=1530972;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const smooth=(lo,hi,x)=>{const a=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return a*a*(3-2*a);};
 c.fillStyle='#938979';c.fillRect(0,0,n,n);
 for(let y=-7;y<n;y+=sy*.26){
  let x=-sx*(.21+rand()*.31);
  while(x<n){
   const X=x0+(x+7)/sx,Y=y1-y/sy;
   const ordered=Math.max(smooth(31.3,33.2,X+Math.sin(Y*.51)*.24),1-smooth(2.40,4.0,Y));
   const rough=1-ordered,w=sx*(.31+rand()*(.40+.17*rough)),h=sy*.26;
   const s=1+rand()*2.2*rough;
   const v=145+Math.round(30*ordered+(rand()-.48)*(31+rough*22));
   c.fillStyle='rgb('+v+','+(v-7-Math.round(rough*5))+','+(v-16-Math.round(rough*8))+')';
   c.beginPath();c.moveTo(x+.7+rand()*rough,y+s);
   c.lineTo(x+w*.38,y+1+rough*rand()*2.7);c.lineTo(x+w-.9,y+1+rough*rand()*3);
   c.lineTo(x+w-.9-rough*2.7,y+h-1-rough*rand()*2.2);c.lineTo(x+w*.50,y+h-.75-rough*rand()*2.8);
   c.lineTo(x+1+rough*rand()*2.1,y+h-1.6);c.closePath();c.fill();
   c.fillStyle='rgba(232,222,204,.19)';c.fillRect(x+w*.19,y+s+.5,w*.53,.66);
   x+=w;
  }
 }
 for(let i=0;i<7200;i++){
  const x=rand()*n,y=rand()*n,z=rand();
  c.fillStyle=z<.64?'rgba(75,63,51,.10)':'rgba(220,212,190,.16)';
  c.fillRect(x,y,.5+z*1.6,.5+rand()*1.35);
 }
 // Photo in Arquitectura 263, p. 28, matched to Almagro's lower Plate V:
 // thin pale breaks separate the lower repaired shoulder on the right in this
 // view. These are colour/texture bands only, not a reconstruction of ledges.
 for(const level of [1.32,2.64]){
  const y=(y1-level)*sy;
  for(let px=0;px<n;px++){
   const X=x0+px/sx,keep=smooth(31.52,32.25,X)*(1-smooth(35.62,35.9,X));
   if(keep<.01)continue;
   const uneven=.42*Math.sin(px*.057)+.24*Math.sin(px*.223),grain=.91+.09*rand();
   c.fillStyle='rgba(227,217,199,'+(.62*keep*grain)+')';
   c.fillRect(px,y+uneven,1.03,sy*.095);
   c.fillStyle='rgba(95,81,69,'+(.28*keep*grain)+')';
   c.fillRect(px,y+uneven+sy*.095,1.03,sy*.045);
  }
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}


// Section C draws a two-by-two set of diagonal crosses in the lower
// part of the eastern high opening. It does not show bars in the
// equivalent western opening; it does not resolve depth or fastenings.
export function preReformEastUpperGrille(n,front){
 const {x,w,sill,head}=n,left=x-w/2+.033,right=x+w/2-.033;
 const heel=sill+.033,top=sill+(head-sill)*.39,z=front+.078,bars=[];
 const A=(u,v)=>new T.Vector3(u,v,z);
 const rail=(u0,v0,u1,v1,d)=>{
  const p=A(u0,v0),q=A(u1,v1),u=q.clone().sub(p),g=new T.BoxGeometry(d,u.length(),d);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.normalize()));
  g.translate(...p.lerp(q,.5).toArray());
  const xyz=g.attributes.position;
  for(let i=0;i<g.index.count;i++){const j=g.index.getX(i);bars.push(xyz.getX(j),xyz.getY(j),xyz.getZ(j));}
  g.dispose();
 };
 const columns=[left,x,right],rows=[heel,(heel+top)/2,top];
 for(const u of columns)rail(u,heel,u,top,.033);
 for(const v of rows)rail(left,v,right,v,.032);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const u=columns[i],v=rows[j],x1=columns[i+1],y1=rows[j+1];
  rail(u,v,x1,y1,.023);rail(u,y1,x1,v,.023);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(bars,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#514c42',roughness:.92,metalness:.14}));
 mesh.name='Reja baja de cuatro aspas · vano alto oriental';
 mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.userData={historicalEra:'before-1990',source:'Almagro AA-013_09, sección C',approximateDepth:true,physicalAccess:false};
 return mesh;
}

// Low stepped toe at the foot of the west portal. The projected profile
// and the 1986 oblique photo identify the side; projection and stone joints
// are interpretive. The opening and its sill are not replaced.
export const LEGACY_WEST_FOOTING=Object.freeze({
 reference:'Almagro AA-013_09, sección C; Arquitectura 263, p. 28',
 tiers:Object.freeze([
  Object.freeze({left:31.39,right:34.04,reach:.93,lo:-.32,hi:.27}),
  Object.freeze({left:31.57,right:33.92,reach:.58,lo:.27,hi:.61})
 ]),
 surveyedDepth:false,physicalAccess:false
});
// Smooth visual contact near the photographed sill. Outside this window
// the modern relief remains a context proxy. Neither the blend nor the
// small slope is a reconstruction of the wider historical lane.
export const LEGACY_WEST_CONTACT=Object.freeze({x0:26.3,x1:37.5,z0:-12.85,z1:-2.45});
export function legacyWestPortalGrade(x,z,raw){
 const {x0,x1,z0,z1}=LEGACY_WEST_CONTACT;
 if(x<=x0||x>=x1||z<=z0||z>=z1)return raw;
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
 const w=smooth(x,x0,28.8)*(1-smooth(x,34.45,x1))*smooth(z,z0,-7.65)*(1-smooth(z,-5.45,z1));
 const reference=T.MathUtils.clamp(.235-.054*(x-31.35)+.022*(z+5.72),.09,.365);
 return T.MathUtils.lerp(raw,Math.max(raw,reference),w);
}

export function createLegacyWestPortalFooting(portal,material){
 const front=portal.z-portal.depth*.5,datum=portal.sill,xyz=[],col=[],uv=[];
 function add(a,b,c,d,shade,vertical=true){
  for(const p of [a,b,c,a,c,d]){
   xyz.push(...p);col.push(shade,shade,shade);
   uv.push((p[0]+p[2]*.73)/4.2,(vertical?p[1]:p[2])/4.2);
  }
 }
 for(const [tierIndex,tier] of LEGACY_WEST_FOOTING.tiers.entries()){
  const {left,right,reach,lo,hi}=tier,z=front-reach,x0=left+.14,x1=right-.18,z0=front+.08;
  const ring=[[left,z+.13],[x0,z],[x1,z+.021],[right,z+.17],[right,z0],[left,z0]];
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],y=datum+lo,h=datum+hi;
   add([u,y,v],[x,y,z],[x,h,z],[u,h,v],.84+.07*Math.sin(i*1.35+tierIndex));
  }
  // Triangulate the convex, chamfered top without creating a walking step.
  for(let i=1;i<ring.length-1;i++){
   const points=[ring[0],ring[i+1],ring[i]].map(([x,z])=>[x,datum+hi,z]);
   for(const p of points){xyz.push(...p);col.push(.97,.97,.97);uv.push((p[0]+p[2]*.73)/4.2,p[2]/4.2);}
  }
  const span=x1-x0;
  for(let i=0;i<4;i++){
   const a=x0+span*i/4+.018,b=x0+span*(i+1)/4-.018;
   const y=datum+lo+.018,h=datum+hi-.009;
   const at=x=>z+.021*((x-x0)/span)-.016;
   add([b,y,at(b)],[a,y,at(a)],[a,h,at(a)],[b,h,at(b)],.91+.045*Math.sin(i*8.6+tierIndex*2));
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,material);
 mesh.name='Aditus oeste antes de 1990 · dos resaltes bajos de la jamba';
 mesh.userData={historicalEra:'before-1990',component:'west-portal-footing',documentarySketch:true,physicalAccess:false};
 mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

export function createPreReformTheatrePortals(){
 const g=new T.Group();g.name='Teatro anterior a 1990 · alzado preliminar de los aditus';
 const map=mortarTexture();
 const stone=new T.MeshStandardMaterial({color:map?'#e1d8c1':'#aaa18c',map,bumpMap:map,bumpScale:.035,roughness:1,vertexColors:true});
 if(map)stone.addEventListener('dispose',()=>map.dispose());
 const eastMap=eastFabricTexture();
 const eastStone=new T.MeshStandardMaterial({color:eastMap?'#e4d7c1':'#a39986',map:eastMap,bumpMap:eastMap,bumpScale:.015,roughness:1,vertexColors:true});
 if(eastMap)eastStone.addEventListener('dispose',()=>eastMap.dispose());
 const westMap=westFabricTexture();
 const westStone=westMap?new T.MeshStandardMaterial({color:'#e4dbcb',map:westMap,bumpMap:westMap,bumpScale:.018,roughness:1,vertexColors:true}):stone;
 if(westMap)westStone.addEventListener('dispose',()=>westMap.dispose());
 // Faces in Almagro's section C, calibrated on its 0–30 m scale.
 // The openings are shallow readings. Only the eastern high grille is
 // drawn in section; no gallery or back profile is inferred.
 const notes = Object.freeze([
  null,{x:-32.55,w:.98,sill:9.12,spring:11.35,head:11.84},
  {x:33.43,w:.92,sill:9.44,spring:11.52,head:11.97}
 ]);
 const ashlar=new T.MeshStandardMaterial({color:'#b8ad96',roughness:1,vertexColors:true,side:T.DoubleSide});
 const shadow=new T.MeshStandardMaterial({color:'#625d50',roughness:1,side:T.DoubleSide});
 const makeWedges=(x,w,spring,head,thick,count,front,tag,frontalStone='plain')=>{
  const pos=[],rgb=[];
  const point=(angle,outer,z)=>[x+Math.cos(angle)*(w*.5+(outer?thick:0)),spring+Math.sin(angle)*(head-spring+(outer?thick:0)),z];
  const quad=(a,b,c,d,shade,face=false)=>{
   const vertices=[a,b,c,a,c,d];pos.push(...a,...b,...c,...a,...c,...d);
   for(let i=0;i<6;i++){
    if(!face){rgb.push(shade,shade,shade);continue;}
    const v=vertices[i],inner=i===0||i===1||i===3;
    // In plate VI the frontal band of the main western arch reads lighter
    // than its inner face. Shade the existing stones only; not a measured
    // colour or a baked shadow. The photographed joints stay interpretive.
    const wave=Math.sin(v[0]*2.81+v[1]*.92);
    const diffuse=frontalStone==='west'?1.285+(inner?.025:0)+.026*wave:
     1.275+(inner?.016:0)+.023*wave; // anillo frontal más claro al este, l. V (1979)
    rgb.push(shade*diffuse,shade*diffuse*.995,shade*diffuse*.982);
   }
  };
  for(let i=0;i<count;i++){
   const off=i===0?0:.012,end=i===count-1?0:.012;
   const a=Math.PI*i/count+off,b=Math.PI*(i+1)/count-end;
   const z=front-.019-.012*(i%3),shade=.87+.112*((19*i+3)%count)/count;
   const rim=(a,b)=>{quad(point(a,false,z),point(b,false,z),point(b,true,z),point(a,true,z),shade,frontalStone!=='plain');
    quad(point(a,false,front+.045),point(b,false,front+.045),point(b,false,z),point(a,false,z),shade*.95);};
   for(let j=0;j<3;j++)rim(a+(b-a)*j/3,a+(b-a)*(j+1)/3);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,ashlar);mesh.name='Dovelas documentadas · '+tag;
  mesh.userData={historicalEra:'before-1990',ashlarReading:true,approximateMoulding:true};
  mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
 };
 for(const [i,p] of PRE_REFORM_PORTAL_FRONTS.entries()){
  const n=notes[i],front=p.z-p.depth/2;
  const [l,r]=p.extent,w=p.clearWidth*.5;
  const path=new T.Shape();path.moveTo(l,p.sill);
  path.lineTo(p.x-w,p.sill);path.lineTo(p.x-w,p.spring);
  for(let i=1;i<=16;i++){
   const k=Math.PI-i*Math.PI/16;
   path.lineTo(p.x+w*Math.cos(k),p.spring+(p.head-p.spring)*Math.sin(k));
  }
  path.lineTo(p.x+w,p.sill);path.lineTo(r,p.sill);
  if(p.x>0){
   for(let j=LEGACY_WEST_FRONT_PROFILE.length-1;j>=0;j--){
    const [x,y]=LEGACY_WEST_FRONT_PROFILE[j];
    path.lineTo(x,y);
   }
  }else{
   const crown=p.id==='lado de x negativo · interior'?LEGACY_EAST_INNER_CROWN:LEGACY_EAST_OUTER_CROWN;
   for(let j=crown.length-1;j>=0;j--){
    const [x,y]=crown[j];
    path.lineTo(x,y);
   }
  }
  path.closePath();
  if(n){
   const hole=new T.Path();hole.moveTo(n.x-n.w/2,n.sill);hole.lineTo(n.x-n.w/2,n.spring);
   for(let j=1;j<=16;j++){const a=Math.PI-j*Math.PI/16;hole.lineTo(n.x+Math.cos(a)*n.w/2,n.spring+Math.sin(a)*(n.head-n.spring));}
   hole.lineTo(n.x+n.w/2,n.sill);hole.closePath();path.holes.push(hole);
  }
  const geo=new T.ExtrudeGeometry(path,{depth:p.depth,bevelEnabled:false,steps:1});
  geo.translate(0,0,p.z-p.depth/2);
  const a=geo.attributes.position,arr=new Float32Array(a.count*3);
  const norms=geo.attributes.normal,uv=geo.attributes.uv;
  const east=p.x<0,field=east?EAST_FABRIC_EXTENT:WEST_FABRIC_EXTENT;
  const frontStone=east?eastStone:westStone;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),f=.965+.026*Math.sin(x*1.32+y*3.11);
   arr.set([f,f,f],i*3);
   if(frontStone!==stone&&norms.getZ(i)<-.96){
    uv.setXY(i,(x-field.x0)/(field.x1-field.x0),(y-field.y0)/(field.y1-field.y0));
   }else{
    const drift=Math.abs(norms.getX(i))>Math.abs(norms.getZ(i));
    uv.setXY(i,(drift?a.getZ(i):x)/4.5,y/4.5);
   }
  }
  if(frontStone!==stone){
   // Put the front only into its own material group. Neither the old
   // jamb fabric nor the back face is migrated to the documentary patch.
   geo.clearGroups();
   let index=0,previous=-1;
   for(let i=0;i<a.count;i+=3){
    const material=norms.getZ(i)<-.96?1:0;
    if(material!==previous){
     if(previous>=0)geo.addGroup(index,i-index,previous);
     previous=material;index=i;
    }
   }
   geo.addGroup(index,a.count-index,previous);
  }
  geo.setAttribute('color',new T.BufferAttribute(arr,3));
  const m=new T.Mesh(geo,frontStone===stone?stone:[stone,frontStone]);m.name='Teatro anterior a 1990 · '+p.id;m.castShadow=true;m.receiveShadow=true;
  m.userData={historicalEra:'before-1990',scope:'portal-elevation-prototype',physicalAccess:false,eastFabric:east?'qualitative repair reading':null,westFabric:east?null:'Almagro plate V lower photograph and Arquitectura 263 p. 28; qualitative',westCrown:east?null:'Almagro AA-013_09, section C, approximate relative envelope'};
  g.add(m);
  if(p.x>0)g.add(createLegacyWestPortalFooting(p,stone));
  if(p.x===LEGACY_EAST_CHEEK.bay)g.add(createLegacyEastPortalCheek(p,stone));
  makeWedges(p.x,p.clearWidth,p.spring,p.head,.70,11,front,p.id,
   p.x>0?'west':p.x===LEGACY_EAST_CHEEK.bay?'east-inner':'plain');
  if(n){
   makeWedges(n.x,n.w,n.spring,n.head,.23,7,front,p.id+' · vano superior');
   const back=new T.Mesh(new T.PlaneGeometry(n.w+.12,n.head-n.sill+.12),shadow);
   back.position.set(n.x,(n.head+n.sill)/2,front+.39);
   back.name='Fondo neutro · vano superior · '+p.id;
   back.userData={historicalEra:'before-1990',depthNotEstablished:true,physicalAccess:false};
   g.add(back);
   if(east)g.add(preReformEastUpperGrille(n,front));
  }
 }
 g.userData.citation={section:'AA-013_09',photo:'Almagro 1979 · lámina V',upperRecesses:notes.filter(Boolean).length,physicalAccess:false,eastFabricReference:'Cortés Cotino et al. · Fundación Arquia · PDF p. 6',eastFabricScope:'relative texture; no masonry boundary or stone dimensions measured',westFabricScope:'relative visual reading of the western inner elevation, no block dimensions or exact colour'};
 return g;
}
