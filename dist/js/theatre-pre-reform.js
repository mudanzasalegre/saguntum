import {preReformPodiumFabric,preReformPodiumGrain} from './theatre-pre-reform-podium-fabric.js';
import {attachLegacyStageContact} from './theatre-pre-reform-stage-contact.js';
import {createLegacyStageStone} from './theatre-pre-reform-stage-stone.js';
import * as THREE from '../assets/vendor/three.core.js';

// Pre-1990 document coordinates use the orchestra floor as y=0,
// projected to the current Atlas theatre frame (not present sea level).
// AA-013_02, _07 and _08: plate axes and scale bars agree at the far
// edge; the near edge reads 0.57 m different across the three views.
export const PRE_REFORM_STAGE=Object.freeze({
  era:'before-1990', construction:1970, removal:1990, deckY:1.10,
  outline:Object.freeze([[-18.56,-9.60],[18.46,-9.60],[18.49,-17.74],[-18.59,-17.73]].map(Object.freeze)),
  stairs:Object.freeze({left:-4.77,right:5.65,front:-8.21,back:-9.60,treads:5}),
  sources:Object.freeze(['AA-013_02','AA-013_07','AA-013_08','car-sagunto-1993-p26','uv-dossier-p6','coag-fig24']),
  note:'Scale-bar reading of the surveyed pre-1990 fabric; tread count, joints, side returns and datum to present terrain are interpretive.'
});
const name=(m,id)=>{m.name='Teatro anterior a 1990 · '+id;m.userData={historicalEra:'before-1990',component:id};m.castShadow=true;m.receiveShadow=true;return m;};
function planeMesh(outline,y,material,id){
 const g=new THREE.BufferGeometry(),pts=outline.map(([x,z])=>new THREE.Vector2(x,z)),tri=THREE.ShapeUtils.triangulateShape(pts,[]);
 const vals=tri.flatMap(t=>{
  const [a,b,c]=t.map(i=>outline[i]);
  if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)t.reverse();
  return t.flatMap(i=>[outline[i][0],y,outline[i][1]]);
 });
 g.setAttribute('position',new THREE.Float32BufferAttribute(vals,3));g.computeVertexNormals();
 return name(new THREE.Mesh(g,material),id);
}
function faceBand(outline,high,low,material,id,closed=true){
 const pos=[];
 for(let i=0;i<outline.length-(closed?0:1);i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
  const a=[x,high,z],b=[u,high,v],c=[u,low,v],d=[x,low,z];pos.push(...a,...b,...c,...a,...c,...d);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 return name(new THREE.Mesh(g,material),id);
}
// The aerial view and the oblique archival image both show an open, matte
// surface from the foot of the cavea to the concrete steps. There is no
// measured material boundary, tile pattern or dated survey of the finish.
export const LEGACY_ORCHESTRA_FINISH=Object.freeze({
 minX:-15,maxX:15,minZ:-9,maxZ:9,pixels:384,
 reference:'Prósopon p. 82; Fundación Arquia p. 6; Dossier UV p. 6',
 geometryUnchanged:true,surveyedSurface:false
});
export function preReformOrchestraTexture(){
 const p=LEGACY_ORCHESTRA_FINISH,n=p.pixels,pixels=new Uint8Array(n*n*4);
 const smooth=v=>{const t=THREE.MathUtils.clamp(v,0,1);return t*t*(3-2*t);};
 function field(x,z,period,salt){
  const u=x*period/n,v=z*period/n,i=Math.floor(u),j=Math.floor(v),a=smooth(u-i),b=smooth(v-j);
  const F=(x,z)=>hash(x,z,salt);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(F(i,j),F(i+1,j),a),THREE.MathUtils.lerp(F(i,j+1),F(i+1,j+1),a),b)-.5;
 }
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){
  const i=4*(z*n+x),l=p.minZ+(p.maxZ-p.minZ)*z/(n-1);
  // Blend warm / more neutral reading continuously; do not create a line
  // that could be mistaken for an excavated pavement or mortar joint.
  const warmth=smooth((l+2.4)/6.7+.14*field(x,z,7,90));
  const variation=13*field(x,z,7,75)+16*field(x,z,32,89)+14*field(x,z,96,98);
  const grain=20*(hash(x,z,91)-.5);
  // In the 1989 oblique the light transition follows the foot of the
  // cavea, not the rectangular front of the 1970 slab. Reuse the floor's
  // existing arc, fading into the open matte ground and toward both ends.
  // This is a relative tonal reading, not masonry, a step, or a survey.
  const localX=p.minX+(p.maxX-p.minX)*x/(n-1);
  const radius=Math.hypot(localX,l),arcRadius=LEGACY_ORCHESTRA_OUTLINE[0][0];
  const arcFade=smooth((l-.25)/1.50);
  const margin=smooth((radius-arcRadius+.94+.08*field(x,z,24,112))/.88);
  const edge=arcFade*margin*(.83+.34*field(x,z,35,108));
  const light=variation+grain;
  pixels[i]=Math.round(174+15*warmth+light+21*edge);
  pixels[i+1]=Math.round(166+7*warmth+light+20*edge);
  pixels[i+2]=Math.round(147-5*warmth+light+16*edge);
  pixels[i+3]=255;
 }
 const m=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
 m.colorSpace=THREE.SRGBColorSpace;m.magFilter=THREE.LinearFilter;
 m.minFilter=THREE.LinearMipmapLinearFilter;m.generateMipmaps=true;
 m.name='Orchestra antes de 1990 · suelo mate interpretativo';m.needsUpdate=true;
 return m;
}
// Keep the modeled floor and the historical-only terrain cap on exactly
// the same footprint. These joins are not topographic observations.
export const LEGACY_ORCHESTRA_LEVEL=.025;
export const LEGACY_ORCHESTRA_OUTLINE=Object.freeze([
 ...Array.from({length:49},(_,i)=>{const a=i*Math.PI/48;return [Math.cos(a)*8.55,Math.sin(a)*8.55];}),
 [-12.9,-.15],[-14.6,-7.41],[-13.6,-8.7],[13.2,-8.7],[14.5,-7.3],[13.3,-.25]
].map(Object.freeze));
export function createPreReformTheatreForecourt(){
 // Almagro's open orchestra and slab approach stay readable without stage
 // cloth, furniture or a conjectural historical seating layout.
 const surface=preReformOrchestraTexture();
 const mat=new THREE.MeshStandardMaterial({color:'#ffffff',map:surface,bumpMap:surface,bumpScale:.018,roughness:1,side:THREE.DoubleSide});
 mat.addEventListener('dispose',()=>surface.dispose());
 const mesh=planeMesh(LEGACY_ORCHESTRA_OUTLINE,LEGACY_ORCHESTRA_LEVEL,mat,'orquesta y anteplano de la escena, antes de 1990');
 const {minX,maxX,minZ,maxZ}=LEGACY_ORCHESTRA_FINISH,positions=mesh.geometry.attributes.position,uv=[];
 for(let i=0;i<positions.count;i++)uv.push((positions.getX(i)-minX)/(maxX-minX),(positions.getZ(i)-minZ)/(maxZ-minZ));
 mesh.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 mesh.userData.finish=LEGACY_ORCHESTRA_FINISH;mesh.castShadow=false;return mesh;
}
export const PRE_REFORM_CONCRETE_FINISH=Object.freeze({
 reference:'Dossier UV, p. 6; Fundación Arquia, p. 6; Memoria Prósopon 2007, p. 82',
 note:'Interpretation of the pale slab and its visible concrete lip. Shadows, exact joints, edge equipment and colour are not surveyed.'
});
const hash=(x,y,n)=>{
 const v=Math.sin(x*147.03+y*179.13+n*63.21)*43758.546;
 return v-Math.floor(v);
};
// Repeatable band-limited noise for ordinary concrete, not an aerial
// projection. Seams, stains, shadows and stones in photos are not traced.
export function preReformConcreteTexture(lip=false){
 const n=128,pixels=new Uint8Array(n*n*4),smooth=t=>t*t*(3-2*t);
 function field(x,y,period,seed){
  const u=x*period/n,v=y*period/n,i=Math.floor(u),j=Math.floor(v),t=smooth(u-i),f=smooth(v-j);
  const a=hash(i%period,j%period,seed),b=hash((i+1)%period,j%period,seed);
  const c=hash(i%period,(j+1)%period,seed),d=hash((i+1)%period,(j+1)%period,seed);
  return ((a+(b-a)*t)*(1-f)+(c+(d-c)*t)*f)-.5;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),base=lip?216:226;
  const mottling=31*field(x,y,7,5)+18*field(x,y,18,12)+14*field(x,y,48,8)+12*(hash(x,y,3)-.5);
  const tone=Math.max(0,Math.min(255,Math.round(base+mottling)));
  pixels[i]=tone;pixels[i+1]=Math.max(0,tone-1);pixels[i+2]=Math.max(0,tone-3);pixels[i+3]=255;
 }
 const texture=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
 texture.name=lip?'Hormigón de 1970 · canto':'Hormigón de 1970 · superficie';
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.magFilter=THREE.LinearFilter;
 texture.minFilter=THREE.LinearMipmapLinearFilter;
 texture.generateMipmaps=true;texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
 return texture;
}
// The aerial view and the UV/Arquia photographs distinguish a lighter
// stretch along the town-side edge of the concrete deck. The transition
// is tonal: no joint, thickness, new material or exact width is surveyed.
const PRE_REFORM_TOP_RANGE=Object.freeze({x0:-18.59,x1:18.49,z0:-17.74,z1:-9.60});
export function preReformDeckTopTexture(grain){
 const {x0,x1,z0,z1}=PRE_REFORM_TOP_RANGE,src=grain.image.data,n=grain.image.width,w=512,h=128;
 const rgba=new Uint8Array(w*h*4);
 const wrap=x=>x-Math.floor(x);
 const smooth=(x,a,b)=>{const t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 function sample(s,t){
  const u=wrap(s)*n,v=wrap(t)*n,i=Math.floor(u),j=Math.floor(v),m=u-i,f=v-j;
  const at=(a,b)=>src[(a%n+(b%n)*n)*4];
  return (at(i,j)*(1-m)+at(i+1,j)*m)*(1-f)+(at(i,j+1)*(1-m)+at(i+1,j+1)*m)*f;
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,idx=(x+y*w)*4;
  const boundary=.176+.027*Math.sin(u*19+.27)+.013*Math.sin(u*43);
  const broad=(1-smooth(v,boundary-.035,boundary+.21))*(.72+.28*Math.sin(u*7.9+.9)**2);
  const middle=4.4*Math.cos(u*23-.4+2*v)+2.6*Math.sin(u*39+v*11);
  const tone=Math.round(THREE.MathUtils.clamp(sample(THREE.MathUtils.lerp(x0,x1,u)*.41,THREE.MathUtils.lerp(z0,z1,v)*.41)-4+18*broad+middle,0,255));
  rgba[idx]=tone;rgba[idx+1]=Math.max(0,tone-1);rgba[idx+2]=Math.max(0,tone-3);rgba[idx+3]=255;
 }
 const tex=new THREE.DataTexture(rgba,w,h,THREE.RGBAFormat);
 tex.name='Hormigón de 1970 · tono junto al borde hacia la ciudad';
 tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
function stageTopUv(mesh){
 const {x0,x1,z0,z1}=PRE_REFORM_TOP_RANGE,pos=mesh.geometry.attributes.position,uv=[];
 for(let i=0;i<pos.count;i++)uv.push((pos.getX(i)-x0)/(x1-x0),(pos.getZ(i)-z0)/(z1-z0));
 mesh.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return mesh;
}

function stageUv(mesh,lip=false){
 const {position:pos,normal}=mesh.geometry.attributes,uv=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i)+mesh.position.x,y=pos.getY(i)+mesh.position.y,z=pos.getZ(i)+mesh.position.z;
  // Unchanged plane and world-space scale for the treads and deck. The
  // thin vertical lip has its own projection rather than crushed x/z UVs.
  const vertical=lip||Math.abs(normal.getY(i))<.5;
  const u=lip?x+z*.91:vertical&&Math.abs(normal.getX(i))>.5?z:x;
  uv.push(u*.41,vertical?y*.57:z*.41);
 }
 mesh.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 return mesh;
}
// Archival cuts: the UV dossier p. 6 shows a thin guard on the back of the
// slab; the colour view reproduced by Prósopon p. 82 resolves diagonal
// bracing. Dimensions/panel count are visual approximations, not a survey.
// No short-side returns, sockets or assertion of a permanent installation.
export const LEGACY_STAGE_REAR_RAIL=Object.freeze({
 reference:'Dossier UV, p. 6 / Prósopon, Memoria 2007, p. 82',
 outlineIndices:Object.freeze([3,2]),height:.81,from:.025,to:.975,
 inset:.12,bays:14,measured:false,physicalAccess:false
});
function addStageRearRail(g,design){
 const m=LEGACY_STAGE_REAR_RAIL;
 const a=design.outline[m.outlineIndices[0]],b=design.outline[m.outlineIndices[1]];
 const p=(t,h)=>new THREE.Vector3(THREE.MathUtils.lerp(a[0],b[0],t),design.deckY+h,THREE.MathUtils.lerp(a[1],b[1],t)+m.inset);
 const pos=[];const rod=(A,B,w)=>{
  const up=B.clone().sub(A),box=new THREE.BoxGeometry(w,up.length(),w);
  box.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),up.normalize()));
  const c=A.clone().add(B).multiplyScalar(.5);box.translate(c.x,c.y,c.z);
  const xyz=box.attributes.position;
  for(let i=0;i<box.index.count;i++){const j=box.index.getX(i);pos.push(xyz.getX(j),xyz.getY(j),xyz.getZ(j));}
  box.dispose();
 };
 rod(p(m.from,m.height),p(m.to,m.height),.048);
 rod(p(m.from,.17),p(m.to,.17),.035);
 for(let i=0;i<=m.bays;i++){
  const t=THREE.MathUtils.lerp(m.from,m.to,i/m.bays);
  rod(p(t,-.013),p(t,m.height),.052);
  if(i===m.bays)break;
  const n=THREE.MathUtils.lerp(m.from,m.to,(i+1)/m.bays);
  rod(p(t,.18),p(n,m.height-.035),.025);
  rod(p(t,m.height-.035),p(n,.18),.025);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
 const rail=name(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#63584a',roughness:.89,metalness:.18})),'baranda trasera ligera de la plataforma');
 rail.userData.reference=m;g.add(rail);
}
export function createPreReformTheatreStage(groundAt=null){
 const design=PRE_REFORM_STAGE,g=new THREE.Group(),deckY=design.deckY;
 g.name='Teatro anterior a 1990 · escena documentada';
 const deckFinish=preReformConcreteTexture(),lipFinish=preReformConcreteTexture(true);
 const slab=new THREE.MeshStandardMaterial({color:'#d7d4cb',roughness:.98,map:deckFinish,side:THREE.DoubleSide});
 const concreteLip=new THREE.MeshStandardMaterial({color:'#c1bdb0',roughness:1,map:lipFinish,side:THREE.DoubleSide});
 const edge=new THREE.MeshStandardMaterial({color:'#858173',roughness:1,side:THREE.DoubleSide});
 slab.addEventListener('dispose',()=>deckFinish.dispose());
 concreteLip.addEventListener('dispose',()=>lipFinish.dispose());
 const deckTop=preReformDeckTopTexture(deckFinish),deckMaterial=slab.clone();
 deckMaterial.map=deckTop;deckMaterial.addEventListener('dispose',()=>deckTop.dispose());
 const deck=stageTopUv(planeMesh(design.outline,deckY,deckMaterial,'tablero de hormigón de 1970'));
 const fascia=stageUv(faceBand(design.outline,deckY,deckY-.21,concreteLip,'canto del tablero'),true);
 const front=faceBand([design.outline[0],design.outline[1]],deckY-.21,-.12,edge,'frente bajo de la escena',false);
 g.add(deck,fascia,front);
 const rearSupport=new THREE.MeshStandardMaterial({color:'#827a6b',roughness:1,side:THREE.DoubleSide});
 const {outline}=design;
 const rearRight=outline[2],rearLeft=outline[3],top=deckY-.21;
 // The retaining face remains on its original line below the 1970 slab.
 // The irregular relief is a visual approximation, not a reconstruction
 // of the void behind the slab or of the later excavation.
 const {pos,cols}=preReformPodiumFabric(rearRight,rearLeft,top);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 const uv=[];
 for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*1.3,pos[i+1]*1.3);
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const surface=new THREE.DataTexture(preReformPodiumGrain(),128,128,THREE.RGBAFormat);
 surface.colorSpace=THREE.SRGBColorSpace;surface.wrapS=surface.wrapT=THREE.RepeatWrapping;
 surface.magFilter=THREE.LinearFilter;surface.minFilter=THREE.LinearMipmapLinearFilter;surface.generateMipmaps=true;surface.needsUpdate=true;
 rearSupport.map=surface;rearSupport.bumpMap=surface;rearSupport.bumpScale=.009;rearSupport.vertexColors=true;
 rearSupport.addEventListener('dispose',()=>surface.dispose());
 const joints=new THREE.MeshStandardMaterial({color:'#5d584d',roughness:1,side:THREE.DoubleSide});
 g.add(faceBand([rearRight,rearLeft],top,-5.70,joints,'trasera del podio · trasdós interpretado',false),
  name(new THREE.Mesh(geo,rearSupport),'trasera de mampostería · lectura de las secciones'));
 if(groundAt)attachLegacyStageContact(g,{outline,groundAt,material:rearSupport});
 addStageRearRail(g,design);
 const step=design.stairs;
 // In the 1989 photograph the treads catch the light; the risers read
 // darker below them. Preserve the plan, profiles and five modeled steps:
 // monochrome prints do not establish different materials or survey colours.
 const riser=new THREE.MeshStandardMaterial({color:'#aaa69c',roughness:1,map:lipFinish,side:THREE.DoubleSide});
 const stepFaces=[slab,slab,slab,slab,riser,slab]; // BoxGeometry +Z faces the orchestra.
 for(let i=0;i<step.treads;i++){
  const depth=(step.front-step.back)/step.treads,z=step.front-(i+.5)*depth;
  const top=(i+1)*deckY/step.treads,h=top+.03;
  const m=name(new THREE.Mesh(new THREE.BoxGeometry(step.right-step.left,h,depth),stepFaces),'escalón del tablero '+(i+1));
  m.position.set((step.left+step.right)/2,top-h/2,z);g.add(stageUv(m));
 }
 // No hypothetical 1990 excavated foundations in view, no new walkable
 // layer in the modern simulator. This group is a documented first piece.
 g.userData.historicalEra='before-1990';
 g.userData.scope='pre-reform-stage-only';
 g.userData.foundationsExposed=false;
 g.userData.sourcePlates=design.sources;
 g.add(createLegacyStageStone(deckY));
 return g;
}
