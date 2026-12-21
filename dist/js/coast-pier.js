import * as THREE from '../assets/vendor/three.core.js';
import {paseoCentre,paseoFloor,roofTrace,canopyHalfWidth,atSpine,tripodProfile,transitionProfile} from './pantalan-profile.js';

// Source-backed sections share one metre-based frame. The historic machinery is
// a disclosed interpretation of ca. 1984–1987, not a proposal for future works.
const UP=new THREE.Vector3(0,1,0),IDENTITY=new THREE.Matrix4(),TAU=Math.PI*2;
const rand=n=>{const v=Math.sin(n*71.31+83.17)*43813.51;return v-Math.floor(v);};
const colors={concrete:'#d2ccba',edge:'#e2ddce',aged:'#aaa795',pile:'#544c3e',rust:'#915d3e',steel:'#748783',rail:'#c6ceca',dark:'#34433e',wood:'#8e6743',shoreGrey:'#b7bcc7',paving:'#b99d8f',grey:'#b2b8b0',cycle:'#a8493c',soil:'#8d8b63',leaf:'#697a43',rock:'#a8a597',tolvaGravel:'#e3c9b8',orange:'#d96b28',machine:'#a99672',rubber:'#333d37',white:'#ede8d9',yellow:'#d8b533',bio:'#53614b',tactile:'#c8b997',lampBlack:'#262629',lampLens:'#b9c8c8'};
const SURFACES={concrete:'concrete',edge:'concrete',aged:'weathered',pile:'metal',rust:'metal',steel:'metal',rail:'metal',wood:'wood',shoreGrey:'shore-grey-tiles',paving:'paving',grey:'grey',cycle:'asphalt',rock:'stone',tolvaGravel:'tolva-gravel',soil:'soil',orange:'paint',machine:'paint',rubber:'asphalt',tactile:'tactile'};
export const pantalanPeriods=[{id:'edificio',label:'Conjunto y plataforma',color:'#cbb889'},{id:'espacios',label:'Recorridos y espacios',color:'#98bfc1'},{id:'construccion',label:'Estructura y materiales',color:'#c59377'},{id:'memoria',label:'Memoria industrial',color:'#b49dc0'},{id:'entorno',label:'Costa y entorno',color:'#9aac78'}];
// The installed hopper sits on pale, angular gravel (IMG 4474 and 4478).
// Periodic procedural grain only: stone size and colour are illustrative.
function fillTolvaGravel(pixels,size){
 const period=27,wrap=x=>(x+period)%period;
 const seeds=Array.from({length:period*period},(_,i)=>[
  .16+.68*rand(i*3+1602),.16+.68*rand(i*3+1603),rand(i*3+1604)]);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)*period/size,v=(y+.5)*period/size,bx=Math.floor(u),by=Math.floor(v);
  let nearest=Infinity,next=Infinity,tone=.5,dx=0,dz=0;
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
   const ix=bx+k,iy=by+j,[lx,ly,t]=seeds[wrap(iy)*period+wrap(ix)];
   const a=u-ix-lx,b=v-iy-ly,d=a*a+b*b;
   if(d<nearest){next=nearest;nearest=d;tone=t;dx=a;dz=b;}else if(d<next)next=d;
  }
  const shade=Math.min(1,(next-nearest)*8);
  const grain=182+tone*63+(.49*dx-.67*dz)*30;
  const g=Math.min(255,Math.max(0,126+(grain-126)*shade+(rand(x*2.7+y*13.97+101)-.5)*7));
  const i=(y*size+x)*4;pixels[i]=g;pixels[i+1]=g;pixels[i+2]=g;pixels[i+3]=255;
 }
}
function surfaceTexture(kind){
 const size=kind==='shore-grey-tiles'?256:128,pixels=new Uint8Array(size*size*4),fract=x=>x-Math.floor(x),value=(x,y)=>rand(x*1.37+y*113.71);
 if(kind==='tolva-gravel')fillTolvaGravel(pixels,size);
 else for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const n=value(x,y),wide=value(Math.floor(x/15),Math.floor(y/15));let v=231+(n-.5)*16;
  if(kind==='concrete')v=234+(n-.5)*15+(wide-.5)*8;
  if(kind==='weathered')v=216+(n-.5)*24+(wide-.5)*27-14*Math.max(0,Math.sin(x*.055)*Math.cos(y*.043));
  if(kind==='stone')v=219+(n-.5)*22+(wide-.5)*33;
  if(kind==='wood')v=220+10*Math.sin(x*.56+Math.sin(y*.04)*.7)+5*Math.sin(x*1.6)+(n-.5)*12;
  if(kind==='metal')v=224+(n-.5)*15+(wide-.5)*24;
  if(kind==='paint')v=239+(n-.5)*8;
  if(kind==='soil')v=211+(n-.5)*34+(wide-.5)*22;
  if(kind==='asphalt')v=221+(n-.5)*27;
  if(kind==='paving'||kind==='grey'){
   const row=Math.floor(y/16),col=Math.floor((x+(row%2)*16)/32),grout=y%16<1||(x+(row%2)*16)%32<1;
   v=grout?174:222+(value(col+10,row+90)-.5)*38+(n-.5)*8;
  }
  if(kind==='tactile'){const dx=fract(x/16)-.5,dy=fract(y/16)-.5;v=Math.hypot(dx,dy)<.24?250:207;}
  if(kind==='shore-grey-tiles'){
   const u=x/size*4,t=y/size*6,row=Math.floor(t),column=(Math.floor(u+.5*(row%2))+4)%4;
   const joints=fract(t)<.024||fract(u+.5*(row%2))<.021;
   const tone=value(column+12,row+13),grain=(n-.5)*8,vein=7*Math.sin((x+y*1.35)*.072+tone*17);
   v=joints?147:228+(tone-.5)*30+vein+grain;
  }
  const i=(y*size+x)*4;pixels[i]=v;pixels[i+1]=v;pixels[i+2]=v;pixels[i+3]=255;
 }
 const texture=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);texture.name='Pantalán · '+kind;texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=true;texture.anisotropy=4;texture.needsUpdate=true;return texture;
}
// No source photography is used as a texture. The installed capsule has
// rounded orange and grey marks on a clear skin; this is a schematic motif.
function capsulePattern(){
 const width=128,height=32,pixels=new Uint8Array(width*height*4);
 for(let i=0;i<pixels.length;i+=4)pixels.set([205,217,225,47],i);
 for(let j=0;j<175;j++){
  const cx=rand(123+j*3)*width,cy=1+(height-2)*rand(124+j*3)**1.45;
  const r=.64+.90*rand(125+j*3),tone=j%6===0?[94,103,114]:j%3===0?[173,103,49]:[209,127,53];
  for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(height,Math.ceil(cy+r));y++){
   for(let x=Math.floor(cx-r);x<Math.ceil(cx+r);x++){
    const dot=Math.max(0,Math.min(1,(r+.35-Math.hypot(x+.5-cx,y+.5-cy))/.68));
    const i=(y*width+(x+width)%width)*4,a=Math.round(47+194*dot);
    if(a<=pixels[i+3])continue;
    pixels.set([...tone,a],i);
   }
  }
 }
 const t=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat);
 t.name='Pantalán · puntos esquemáticos de la cápsula';
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;
 t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
function createResources(){const resources={geometries:[],materials:[],textures:[],textureByKind:new Map()};resources.material=k=>{if(k==='capsulePanel'){
 const map=capsulePattern(),m=new THREE.MeshStandardMaterial({map,side:THREE.FrontSide,transparent:true,opacity:.82,depthWrite:false,roughness:.43});
 resources.textures.push(map);resources.materials.push(m);return m;
 }const textureKind=SURFACES[k];let map=null;if(textureKind){if(!resources.textureByKind.has(textureKind)){const t=surfaceTexture(textureKind);resources.textureByKind.set(textureKind,t);resources.textures.push(t);}map=resources.textureByKind.get(textureKind);}const metallic=['steel','rail','orange','machine'].includes(k),material=new THREE.MeshStandardMaterial({color:colors[k],vertexColors:true,map,roughness:metallic?.57:k==='wood'?.83:.93,metalness:metallic?.32:k==='pile'?.18:0,side:THREE.DoubleSide,transparent:k==='lampLens',opacity:k==='lampLens'?.56:1,depthWrite:k!=='lampLens',bumpMap:map,bumpScale:k==='wood'?.012:k==='weathered'?.025:k==='paving'||k==='grey'||k==='shoreGrey'?.009:.006});resources.materials.push(material);return material;};let disposed=false;resources.dispose=()=>{if(disposed)return;disposed=true;for(const name of['geometries','materials','textures'])for(const value of resources[name])value.dispose();};return resources;}
class Batch{
 constructor(resources){this.parts=new Map();this.cube=new THREE.BoxGeometry();this.resources=resources;this.component='fabric';this.period='construccion';}
 tag(component,period='construccion'){this.component=component;this.period=period;return this;}
 add(k,g,m=IDENTITY,tint=1){const key=this.component+'|'+this.period+'|'+k;let out=this.parts.get(key);if(!out){out={p:[],n:[],c:[],uv:[],i:[]};this.parts.set(key,out);}if(!g.attributes.normal)g.computeVertexNormals();const a=g.attributes.position,na=g.attributes.normal,nm=new THREE.Matrix3().getNormalMatrix(m),p=new THREE.Vector3(),n=new THREE.Vector3(),offset=out.p.length/3;for(let j=0;j<a.count;j++){p.fromBufferAttribute(a,j).applyMatrix4(m);n.fromBufferAttribute(na,j).applyMatrix3(nm).normalize();out.p.push(p.x,p.y,p.z);out.n.push(n.x,n.y,n.z);out.c.push(tint,tint,tint);const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z),scale=k==='wood'?1.5:k==='tactile'?.50:2;if(k==='capsulePanel')out.uv.push(g.attributes.uv.getX(j),g.attributes.uv.getY(j));else if(k==='shoreGrey'&&ay>=ax&&ay>=az)out.uv.push((p.x+p.z)*Math.SQRT1_2/2.4,(p.z-p.x)*Math.SQRT1_2/2.4);else out.uv.push((ay>=ax&&ay>=az?p.x:ax>=az?p.z:p.x)/scale,(ay>=ax&&ay>=az?p.z:p.y)/scale);}if(g.index){for(let j=0;j<g.index.count;j++)out.i.push(offset+g.index.getX(j));}else for(let j=0;j<a.count;j++)out.i.push(offset+j);}
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.add(k,this.cube,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,points,tint=1){const kept=[];for(let i=0;i<points.length;i+=9){const a=new THREE.Vector3(...points.slice(i,i+3)),b=new THREE.Vector3(...points.slice(i+3,i+6)),c=new THREE.Vector3(...points.slice(i+6,i+9));if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14)kept.push(...points.slice(i,i+9));}if(!kept.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(kept,3));g.computeVertexNormals();this.add(k,g,IDENTITY,tint);g.dispose();}
 beam(k,a,b,w=.12,d=w,tint=1){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),v=bv.clone().sub(av),len=v.length();if(len<.001)return;this.add(k,this.cube,new THREE.Matrix4().compose(av.add(bv).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(w,len,d)),tint);}
 tube(k,a,b,r=.1,tint=1,segments=12){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),v=bv.clone().sub(av),len=v.length();if(len<.001)return;const g=new THREE.CylinderGeometry(r,r,len,segments,1);this.add(k,g,new THREE.Matrix4().compose(av.add(bv).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1)),tint);g.dispose();}
 cylinder(k,x,y,z,rt,rb,h,tint=1,n=16){const g=new THREE.CylinderGeometry(rt,rb,h,n,1);this.add(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 ball(k,x,y,z,r,tint=1,scale=[1,1,1]){const g=new THREE.IcosahedronGeometry(r,1);this.add(k,g,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(...scale)),tint);g.dispose();}
 finish(name){const group=new THREE.Group();group.name=name;for(const[key,p]of this.parts){const[component,period,k]=key.split('|'),g=new THREE.BufferGeometry();for(const[n,a,s]of [['position',p.p,3],['normal',p.n,3],['color',p.c,3],['uv',p.uv,2]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.setIndex(p.i);g.computeBoundingBox();g.computeBoundingSphere();const material=this.resources.material(k),mesh=new THREE.Mesh(g,material);mesh.name=`${name} · ${component} · ${k}`;mesh.castShadow=k!=='lampLens'&&k!=='capsulePanel';mesh.receiveShadow=true;mesh.userData={pantalanFabric:true,component,period,materialKind:k,baseColor:material.color.clone(),baseMap:material.map,baseBumpMap:material.bumpMap};group.add(mesh);this.resources.geometries.push(g);}this.cube.dispose();return group;}
}
const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d];
// Reuse the old panel radius and vertical extent. Only the opening at the
// head of the slide is left open; earlier random holes were not evidence.
function playCapsulePanels(batch,x,y,z){
 const p=[],uv=[],index=[],low=3.15,high=4.94;
 for(let j=0;j<32;j++){
  const bottom=j===15||j===16?3.95:low,i=p.length/3;
  for(const [col,h] of [[j,bottom],[j,high],[j+1,high],[j+1,bottom]]){
   const a=col*TAU/32;
   p.push(x+1.06*Math.cos(a),y+h,z+1.06*Math.sin(a));
   uv.push(col/32,(h-low)/(high-low));
  }
  index.push(i,i+1,i+2,i,i+2,i+3);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setIndex(index);
 batch.add('capsulePanel',g);g.dispose();
}
// Grey slabs appear obliquely bonded next to the five shoreline forms
// in the supplier’s photo. Narrow, registered treatment only, not a
// site-wide paving or a claim that one specific catalog size was fitted.
const observedGreyPaving={start:243,end:271,outerC:-6.61};
function slab(b,k,a,d,c1,c2,y1,y2,bottom,tint=1){
 const split=observedGreyPaving.outerC;
 if(k==='grey'&&b.component==='pavimento'&&a>=observedGreyPaving.start&&d<=observedGreyPaving.end&&c1<split&&c2>split){
  slab(b,'grey',a,d,c1,split,y1,y2,bottom,tint);
  slab(b,'shoreGrey',a,d,split,c2,y1,y2,bottom,tint);
  return;
 }
 const A=[a,y1,c1],B=[d,y2,c1],C=[d,y2,c2],D=[a,y1,c2],E=[a,bottom,c1],F=[d,bottom,c1],G=[d,bottom,c2],H=[a,bottom,c2];
 b.raw(k,[...quad(A,D,C,B),...quad(E,F,G,H),...quad(E,A,B,F),...quad(F,B,C,G),...quad(G,C,D,H),...quad(H,D,A,E)],tint);
}
function strip(b,k,points,width,thickness=.12,tint=1){for(let i=1;i<points.length;i++){const a=points[i-1],d=points[i],dx=d[0]-a[0],dz=d[2]-a[2],len=Math.hypot(dx,dz),nx=-dz/len*width/2,nz=dx/len*width/2;const A=[a[0]+nx,a[1],a[2]+nz],B=[d[0]+nx,d[1],d[2]+nz],C=[d[0]-nx,d[1],d[2]-nz],D=[a[0]-nx,a[1],a[2]-nz];b.raw(k,quad(A,B,C,D),tint);for(const [p,q]of [[A,B],[B,C],[C,D],[D,A]])b.raw(k,quad(p,[p[0],p[1]-thickness,p[2]],[q[0],q[1]-thickness,q[2]],q),tint*.96);}}
function rail(b,a,d,{kind='rail',height=1.1,pickets=false,spacing=1.6}={}){const av=new THREE.Vector3(...a),dv=new THREE.Vector3(...d),length=av.distanceTo(dv),count=Math.max(1,Math.ceil(length/spacing));for(let i=0;i<=count;i++){const p=av.clone().lerp(dv,i/count);b.box(kind,p.x,p.y+height/2,p.z,.055,height,.055);}for(const h of [height*.48,height])b.beam(kind,[a[0],a[1]+h,a[2]],[d[0],d[1]+h,d[2]],.045,.045);if(pickets){const n=Math.ceil(length/.24);for(let i=0;i<n;i++){const p=av.clone().lerp(dv,(i+.5)/n);b.box(kind,p.x,p.y+height*.49,p.z,.022,height*.95,.035);}}}
// ATP's installed cylindrical luminaire, documented up close, and the
// municipal opening views of the play area and hopper. The mesh is a local
// visual detail; retain the existing plan stations and modeled total height.
const illustratedPaseoLamps=new Set([222,288]);
function documentedLowLamp(b,s,y,c){
 const foot=[[.119,0],[.119,.022],[.097,.047],[.078,.103],[.06,.185],[.06,1.18],
  [.068,1.19],[.068,1.25],[.053,1.27],[.038,1.29],[.038,2.875],
  [.06,2.91],[.097,2.942],[.1025,2.976],[.1025,3.015],[.073,3.036],[0,3.036]];
 const g=new THREE.LatheGeometry(foot.map(p=>new THREE.Vector2(...p)),16);
 b.add('lampBlack',g,new THREE.Matrix4().makeTranslation(s,y,c));g.dispose();
 for(let j=0;j<4;j++)b.cylinder('lampBlack',s,y+1.195+j*.015,c,.068,.068,.005,1.06,12);
 const d=[[0,3.026],[.080,3.026],[.086,3.23],[.086,3.26],[.079,3.294],[.059,3.315],[0,3.324]];
 const lens=new THREE.LatheGeometry(d.map(p=>new THREE.Vector2(...p)),20);
 b.add('lampLens',lens,new THREE.Matrix4().makeTranslation(s,y,c));lens.dispose();
 b.cylinder('lampBlack',s,y+3.33,c,.055,.079,.02,1.03,18);
 b.cylinder('lampBlack',s,y+3.279,c,.068,.077,.035,1,16);
}
function ladder(b,x,y,z,height,side='steel'){for(const sign of [-1,1])b.box(side,x+sign*.3,y+height/2,z,.055,height,.055);for(let h=.2;h<height;h+=.28)b.box(side,x,y+h,z,.65,.035,.035);}
function wheel(b,x,y,z,r=.46,width=.26){b.tube('rubber',[x,y,z-width/2],[x,y,z+width/2],r,1,16);b.tube('steel',[x,y,z-width/2-.02],[x,y,z+width/2+.02],r*.38,1,12);}
// The photographed arm of the preserved orange hopper is not the former
// covered conveyor of the whole works. These dimensions read its visible
// extent and profile, not a reconstruction of its hidden mechanism.
const hopperArm={start:.4,end:-10.30,tipOffsetS:-.43};
function hopper(b,s,y,c,{historic=false,conveyor=true}={}){
 const k=historic?'machine':'orange',P=(x,h,z)=>[s+x,y+h,c+z];
 // Fifty m³ is documented. These exterior dimensions are a photographic
 // approximation; they are not a surveyed fabrication model of the hopper.
 for(const z of [-2.2,2.2]){b.box(k,...P(0,1.05,z),7.0,.32,.28);for(const x of [-2.7,2.7]){wheel(b,...P(x,.48,z),.48,.3);b.box(k,...P(x,.82,z),.55,.32,.55);}}
 for(const x of [-2.7,2.7]){b.box(k,...P(x,1.1,0),.3,.35,5.0);for(const z of [-2.2,2.2])b.beam(k,P(x,1,z),P(x,5.0,z),.2,.2);}
 for(const z of [-2.2,2.2]){b.beam(k,P(-2.7,1.25,z),P(2.7,4.65,z),.12);b.beam(k,P(2.7,1.25,z),P(-2.7,4.65,z),.12);}
 const top=3.25,low=.92,h0=3.9,h1=7.0;
 for(let i=0;i<4;i++){const edges=[[-1,-1],[1,-1],[1,1],[-1,1]],a=edges[i],q=edges[(i+1)%4];b.raw(k,quad(P(a[0]*low,h0,a[1]*low),P(q[0]*low,h0,q[1]*low),P(q[0]*top,h1,q[1]*top),P(a[0]*top,h1,a[1]*top)),.94+i*.025);b.beam(k,P(a[0]*top,h1,a[1]*top),P(q[0]*top,h1,q[1]*top),.13);for(let j=0;j<=4;j++){const t=j/4,tx=a[0]+(q[0]-a[0])*t,tz=a[1]+(q[1]-a[1])*t;b.beam(k,P(tx*low,h0,tz*low),P(tx*top,h1,tz*top),.075,.12);}}
 b.box('dark',...P(0,3.89,0),1.75,.07,1.75);b.box(k,...P(0,3.55,0),1.75,.5,1.75);
 for(const z of [-2.5,2.5]){b.box(k,...P(0,1.25,z),6.7,.08,.7);rail(b,P(-3.3,1.29,z),P(3.3,1.29,z),{kind:k,height:1.0});}
 ladder(b,s+2.9,y+1.25,c+2.6,5.85,k);for(let h=3;h<7;h+=1.2){for(let j=0;j<10;j++){const a=j*Math.PI/9;const q=(j+1)*Math.PI/9;b.beam(k,P(2.9+Math.cos(a)*.47,h,2.6+Math.sin(a)*.47),P(2.9+Math.cos(q)*.47,h,2.6+Math.sin(q)*.47),.027);}}
 for(const z of[-2.2,2.2])for(const x of[-2.7,2.7]){for(const h of[1.1,4.8])for(const dx of[-.055,.055])b.tube('steel',P(x+dx,h,z-.13),P(x+dx,h,z+.13),.035,1,6);b.tube('steel',P(x,.48,z-.22),P(x,.48,z+.22),.10,1,12);}b.box(k,...P(.98,3.60,0),.13,.37,1.96);
 if(conveyor){
  const {start,end,tipOffsetS}=hopperArm;
  const Q=(u,x,e)=>P(x+u*tipOffsetS,2.1+2.1*u+e,start+(end-start)*u);
  b.beam('rubber',Q(0,0,.01),Q(.98,0,.01),1.05,.15);
  for(const x of [-.68,.68]){
   // Continuous deep orange lower web and open return bays above it:
   // photographs 4474 and 4478, with interpreted rib spacing.
   b.raw(k,quad(Q(0,x,-.53),Q(1,x,-.53),Q(1,x,-.14),Q(0,x,-.14)),1.02);
   b.beam(k,Q(0,x,-.49),Q(1,x,-.49),.12,.13);
   b.beam(k,Q(0,x,.32),Q(1,x,.32),.14,.11);
   for(let j=0;j<11;j++){
    const u=j/11;
    b.beam(k,Q(u,x,-.20),Q(Math.min(1,u+.023),x,.32),.08,.105);
    if(j%2===0)b.beam(k,Q(u+.035,x,-.18),Q((j+1)/11,x,.29),.058,.08);
   }
  }
  for(let j=0;j<18;j++){const u=(j+.55)/19;b.tube('steel',Q(u,-.58,.025),Q(u,.58,.025),.067,.85,8);}
  b.tube(k,Q(.979,-.73,.02),Q(.979,.73,.02),.155,1,16);
  b.box(k,...Q(.93,.45,.43),.36,.40,.48);b.box(k,...Q(.95,.58,.48),.17,.23,.26);
  // Orange upright ties are visible between the rings in the two
  // inauguration views. Add only the exterior profile to the current hopper.
  if(!historic)for(const j of [2,4,6,8]){
   const a=j*Math.PI/9,x=2.9+Math.cos(a)*.47,z=2.6+Math.sin(a)*.47;
   b.beam(k,P(x,3,z),P(x,6.6,z),.023,.023);
  }
 }
}
function palm(b,s,y,c,seed){const h=5.5+rand(seed)*1.8;b.cylinder('wood',s,y+h/2,c,.15,.25,h,.83,10);for(let j=0;j<Math.ceil(h/.27);j++)b.cylinder('wood',s,y+j*.27,c,.2,.22,.045,1.1,8);for(let i=0;i<11;i++){const a=i*TAU/11+.4*rand(seed),len=2.2+rand(seed+i)*1.0,dx=Math.cos(a),dz=Math.sin(a);const points=[[s,y+h,c],[s+dx*len*.48,y+h+.75,c+dz*len*.48],[s+dx*len,y+h-.3,c+dz*len]];for(let j=1;j<points.length;j++){b.beam('leaf',points[j-1],points[j],.1,.10,.9+rand(i)*.2);const p=points[j-1],q=points[j],nx=-dz*.42,nz=dx*.42;b.raw('leaf',[...p,q[0]+nx,q[1],q[2]+nz,...q,...p,...q,q[0]-nx,q[1],q[2]-nz],.9+rand(i)*.2);}}
 for(const sign of [-1,1])b.beam('wood',[s+sign*.85,y,c],[s,y+2.1,c],.07);}
function bench(b,s,y,c,yaw=0){b.box('edge',s,y+.3,c,3.2,.6,.76,yaw);for(let j=0;j<16;j++)b.box('wood',s-1.5+j*.2,y+.65,c, .17,.08,.76,yaw,1.0);}
function column(b,s,ground,c,top){const shape=new THREE.Shape();const r=.46;for(let i=0;i<3;i++){const a=i*TAU/3;for(const off of [-.14,.14]){const p=[Math.cos(a+off)*r,Math.sin(a+off)*r];i||off>0?shape.lineTo(...p):shape.moveTo(...p);}}shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:top-ground,bevelEnabled:false});const m=new THREE.Matrix4().makeRotationX(-Math.PI/2);m.setPosition(s,ground,c);b.add('edge',g,m);g.dispose();}
// Simplified cross-section of the timber in one documented pergola;
// preserve the old plan and top envelope, not individual fabrication details.
function taperedPergolaSlat(){
 const g=new THREE.BufferGeometry(),pts=[],idx=[],q=.07,l=canopyHalfWidth;
 const side=[[-l,0],[l,0],[l,-.20],[.44,-.70],[-.44,-.70],[-l,-.20]];
 const add=(a,tri)=>{const n=pts.length/3;pts.push(...a.flat());idx.push(...tri.map(i=>n+i));};
 const face=(...q)=>add(q,[0,1,2,0,2,3]);
 const tri=THREE.ShapeUtils.triangulateShape(side.map(([z,y])=>new THREE.Vector2(z,y)),[]).flat();
 add(side.map(([z,y])=>[-q,y,z]),tri);
 add(side.map(([z,y])=>[q,y,z]),tri.slice().reverse());
 face([-q,0,-l],[-q,0,l],[q,0,l],[q,0,-l]);
 for(let j=2;j<5;j++){
  const [a,y]=side[j],[d,h]=side[j+1];
  face([-q,y,a],[-q,h,d],[q,h,d],[q,y,a]);
 }
 face([-q,0,-l],[q,0,-l],[q,-.20,-l],[-q,-.20,-l]);
 face([q,0,l],[-q,0,l],[-q,-.20,l],[q,-.20,l]);
 g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function pergola(b,r,index){
 const {knots,start,end,h,slats,posts}=r,length=end-start;
 const roof=s=>paseoFloor(s)+h+.43*Math.sin((s-start)/length*Math.PI),spine=s=>atSpine(knots,s);
 for(const s of posts){
  // When two modules overlap in plan, don't pierce the lower canopy with an
  // unverified upper pillar. The visible roof geometry is independent.
  if(roofTrace.some(q=>q.h<h && s>=q.start&&s<=q.end&&Math.abs(atSpine(q.knots,s)-spine(s))<canopyHalfWidth+.28))continue;
  column(b,s,paseoFloor(s),spine(s),roof(s));
 }
 // The pale continuous concrete rib is visible above the lamas, as well as
 // below them. Sharing the endpoints closes its corners without extra caps.
 const bands=knots.map(([s,c])=>{const y=roof(s);return[[s,y+.38,c-.24],[s,y+.38,c+.24],[s,y-.48,c+.24],[s,y-.48,c-.24]];});
 for(let j=1;j<bands.length;j++){const a=bands[j-1],d=bands[j];for(let k=0;k<4;k++){const next=(k+1)%4;b.raw('edge',quad(a[k],a[next],d[next],d[k]),k===0?1.06:.99);}}
 b.raw('edge',quad(...bands[0]));b.raw('edge',quad(...bands.at(-1).slice().reverse()));
 const profile=index===6?taperedPergolaSlat():null, placement=profile?new THREE.Matrix4():null;
 for(let j=0;j<slats;j++){
  const s=start+(j+.5)*length/slats,depth=.24+.34*(.5+.5*Math.sin((s-start)*.14+index)),c=spine(s),shade=.86+rand(j+index*101)*.22;
  if(profile)b.add('wood',profile,placement.makeTranslation(s,roof(s)+.035+.5*depth,c),shade);
  else b.box('wood',s,roof(s)+.035,c,.14,depth,2*canopyHalfWidth,0,shade);
 }
 profile?.dispose();
}
function tripod(b,s,c=0,{current=false,cap='concrete'}={}){const {top,bottom,heads,radius,halfDepth}=tripodProfile,spread=(top-bottom)/4;for(let j=0;j<3;j++){const [dx,dz]=heads[j],len=Math.hypot(dx,dz),x=s+dx,z=c+dz,xx=x+dx/len*spread,zz=z+dz/len*spread;b.tube(current?'pile':'steel',[xx,bottom,zz],[x,top,z],radius,.84+rand(s+j)*.2,16);if(current)for(let k=0;k<3;k++){const lo=-.35+k*.45,hi=lo+.45+rand(s+j+k)*.3,a=rand(s*3+j*7+k)*TAU,da=.8+rand(s+k+9),surface=[];for(let v=0;v<4;v++){const aa=a+da*v/4,bb=a+da*(v+1)/4,at=(y,angle)=>{const t=(top-y)/(top-bottom);return[x+(xx-x)*t+Math.cos(angle)*.387,y,z+(zz-z)*t+Math.sin(angle)*.387];};surface.push(...quad(at(lo,aa),at(lo,bb),at(hi,bb),at(hi,aa)));}b.raw(k===0?'bio':'rust',surface,.75+rand(s+j)*.3);}}
 // Large trapezoidal precast pile cap, not a generic full-width platform.
 const shape=new THREE.Shape(),profile=tripodProfile.cap;profile.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth:1.7,bevelEnabled:false}),m=new THREE.Matrix4().makeRotationY(Math.PI/2);m.setPosition(s-halfDepth,0,c);b.add(cap,g,m,current?.94:1);g.dispose();
 for(const z of [-2.9,-1.0,1.0,2.9]){b.box(current?'rust':'dark',s,4.17,c+z,.6,.04,.3);for(const dx of[-.2,.2])b.cylinder(current?'rust':'steel',s+dx,4.21,c+z,.035,.035,.045,.85,6);}
}
// Tramo 0 only: the Fundació archive has the original outline and section
// drawings (diagnóstico, pp. 9–10). This is not a survey of the old datum.
function landSupport(b,s){
 const radius=.325,straightHalf=.9-radius,outline=new THREE.Shape();
 outline.absarc(straightHalf,0,radius,-Math.PI/2,Math.PI/2,false);
 outline.absarc(-straightHalf,0,radius,Math.PI/2,Math.PI*1.5,false);
 outline.closePath();
 const pile=new THREE.ExtrudeGeometry(outline,{depth:3.2,curveSegments:12,bevelEnabled:false});
 const upright=new THREE.Matrix4().makeRotationX(-Math.PI/2);
 for(const c of [-1.15,1.15])b.add('concrete',pile,upright.setPosition(s,0,c));
 pile.dispose();
 // The TFG redrawing (Pérez Piqueras, 2024, plan 2.2) resolves small
 // dimensions in the archive scan: 9 m across, the two wings are 1.50 m
 // wide along station, and the central block is 2.00 m. Keep the existing
 // y of the interface with the beams; the drawing gives thickness, not datum.
 const half=[[-4.5,.75],[-2.08,.75],[-1.8,.75],[-1.6,1],[1.6,1],[1.8,.75],[2.08,.75],[4.5,.75]];
 const top=4.15,under=c=>top-1+.70*Math.max(0,(Math.abs(c)-2.08)/2.42);
 const edge=([c,w])=>[[s-w,top,c],[s+w,top,c],[s+w,under(c),c],[s-w,under(c),c]];
 const slices=half.map(edge);
 for(let i=1;i<slices.length;i++){
  const [a,d]=[slices[i-1],slices[i]];
  b.raw('concrete',[...quad(a[0],d[0],d[1],a[1]),...quad(a[2],d[2],d[3],a[3]),
    ...quad(a[0],a[3],d[3],d[0]),...quad(a[1],d[1],d[2],a[2])]);
 }
 b.raw('concrete',quad(...slices[0]));b.raw('concrete',quad(...slices.at(-1).slice().reverse()));
}
function transitionSupport(b,s,{current=false,c=0}={}){const {mainOffset,pairOffset,pairHead,pairFoot}=transitionProfile,{top,bottom,radius}=tripodProfile;tripod(b,s,c+mainOffset,{current,cap:s>=1260?'steel':'concrete'});const k=s>=1260?'steel':'concrete';for(const sign of [-1,1])b.tube(current?'pile':'steel',[s+sign*pairFoot,bottom,c+pairOffset],[s+sign*pairHead,top,c+pairOffset],radius,.88,16);b.box(k,s,3.8,c+pairOffset,1.8,.7,4.4);b.box(k,s,3.25,c+pairOffset,1.7,.4,1.8);}
// The historic land spans only. Fundació diagnosis, pp. 5–7: these are
// the two dimensioned cross-sections, not a reconstruction of hidden steel.
// The short transition between the two profiles is a visual approximation.
function archiveLandBeam(b,a,d,c){
 const section=full=>[
  [-.60,0],[-.60,.20],[-.30,.235],[-full,.295],[-full,1.20],[-.30,1.40],[-.30,1.50],
  [ .30,1.50],[ .30,1.40],[ full,1.20],[ full,.295],[ .30,.235],[ .60,.20],[ .60,0]
 ];
 const center=section(.10),support=section(.30),hi=5.65;
 const slices=[[a+.04,support],[a+1,center],[d-1,center],[d-.04,support]]
   .map(([s,shape])=>shape.map(([w,h])=>[s,hi-h,c+w]));
 const faces=[];
 for(let i=1;i<slices.length;i++){
  const p=slices[i-1],q=slices[i];
  for(let j=0;j<p.length;j++){
   const k=(j+1)%p.length;
   faces.push(...quad(p[j],q[j],q[k],p[k]));
  }
 }
 for(const [which,sign] of [[0,-1],[slices.length-1,1]]){
  const ring=slices[which],tri=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(p[2],p[1])),[]);
  for(const [i,j,k] of tri){
   const p=ring[i],q=ring[j],z=ring[k],nx=(q[1]-p[1])*(z[2]-p[2])-(q[2]-p[2])*(z[1]-p[1]);
   faces.push(...(nx*sign>0?[...p,...q,...z]:[...p,...z,...q]));
  }
 }
 b.raw('concrete',faces);
}
function concreteSpan(b,a,d,width=7.2,wide=false,archiveLand=false){const cs=wide?[-6.25,-4.94,-3.09,-.79,1.06,3.36,5.21,7.06].map(v=>v-.4):[-3,-1.15,1.15,3];for(const c of cs){if(archiveLand){archiveLandBeam(b,a,d,c);continue;}b.box('aged',(a+d)/2,4.25,c,d-a-.08,.2,.6);b.box('concrete',(a+d)/2,4.9,c,d-a-.08,1.1,.2);b.box('concrete',(a+d)/2,5.55,c,d-a-.08,.2,1.2);}b.box('aged',(a+d)/2,5.71,0,d-a-.08,.12,width);for(const c of [-width/2+.13,width/2-.13]){const serviceOuter=!wide&&width===7.2&&a>=360&&d<=480&&c>0;b.box('concrete',(a+d)/2,5.84,serviceOuter?3.51:c,d-a,.26,serviceOuter?.18:.24);rail(b,[a,5.97,c],[d,5.97,c],{kind:'steel',height:1.04});}// The first four Tramo 1 spans (360–480) still belong to Paseo 31.
 if(!wide&&width===7.2&&a>=360&&d<=480)archiveServiceDeck(b,a,d);
 else b.box('dark',(a+d)/2,5.785,width/2-1.78,d-a-.05,.025,3.15);
}
function archiveServiceDeck(b,a,d){
 // Fundació, p. 14: asphalt c=.18…3.42; documented .56 m sidewalk
 // and .18 m rim of cable channel. Modelled rise only, no service access.
 const mid=(a+d)*.5,length=d-a-.08;
 b.box('dark',mid,5.785,1.8,d-a-.05,.025,3.24);
 b.box('concrete',mid,5.865,-.28,length,.19,.56);
 b.box('concrete',mid,5.855,.09,length,.17,.18);
}
function coveredConveyor(b,start,end,{cross=-1.65,y=6.8}={}){for(let s=start;s<end-.01;s+=5){const d=Math.min(s+5,end),mid=(s+d)/2;b.box('rubber',mid,y,cross,d-s,.09,1.15);for(const c of [cross-.88,cross+.88]){b.box('steel',s,6.35,c,.075,1.14,.075);b.box('steel',mid,y-.20,c,d-s,.12,.12);}b.box('steel',s,y-.17,cross,.10,.11,1.85);const profile=[[-1.20,0],[-1.20,.75],[-.88,1.20],[0,1.45],[.88,1.20],[1.20,.75],[1.20,0]];for(let j=1;j<profile.length;j++){const A=profile[j-1],D=profile[j];b.raw('steel',quad([s,y+A[1],cross+A[0]],[d,y+A[1],cross+A[0]],[d,y+D[1],cross+D[0]],[s,y+D[1],cross+D[0]]),.87+rand(Math.floor(s)+j)*.14);b.beam('dark',[s,y+A[1],cross+A[0]],[s,y+D[1],cross+D[0]],.03,.03);}}
}
function terminalPlatform(b,{current=false}={}){const a=1320,d=1592,c=1.4,y=5.78;b.box(current?'aged':'concrete',(a+d)/2,y-.20,c,d-a,.4,20);for(const cross of [-8,0,8]){b.box('concrete',(a+d)/2,y-1.15,c+cross,d-a,1.5,cross===0?2.5:1.1);for(let s=a+3;s<d;s+=cross===0?12:6){if(cross===0)for(const side of [-1,1])b.tube(current?'pile':'steel',[s,-11,c+side*3.6],[s,y-1.88,c+side*.5],.381,.88,16);else b.tube(current?'pile':'steel',[s,-11,c+cross],[s,y-1.88,c+cross],.381,.9,16);}}
 for(const cross of [c-9.7,c+9.7]){b.box('concrete',(a+d)/2,y+.11,cross,d-a,.22,.25);if(!current)rail(b,[a,y+.22,cross],[d,y+.22,cross],{kind:'steel'});}
 for(let s=a+12;s<d;s+=24){for(const cross of [c-8.9,c+8.9]){b.cylinder('pile',s,y+.27,cross,.18,.22,.52,.9,10);b.box('pile',s,y+.45,cross,.65,.12,.23);}}
 if(current){for(let x=a+24;x<d;x+=30)b.box('dark',x,y+.007,c,.028,.014,19.4,0,.7);for(let j=0;j<50;j++){const s=a+rand(j+1)*(d-a),z=c+(rand(j+10)-.5)*18;b.box(j%3?'aged':'rust',s,y+.012,z,.8+rand(j+41)*2.8,.012,.12+rand(j+58)*.3,-rand(j+44),.7+rand(j)*.3);}}else for(const z of [c-7.1,c+7.1]){b.box('steel',(a+d)/2,y+.10,z,d-a-.6,.1,.12);for(let s=a+1;s<d;s+=1.2)b.box('dark',s,y+.045,z,.18,.07,.43);}
}
function terminalFootbridge(b){for(const end of [1622,1652]){const a=end-30,c=7.4,y=5.8;b.box('steel',(a+end)/2,y-.1,c,30,.18,1.8);for(const side of [-1,1]){const z=c+side*.88;b.box('steel',(a+end)/2,y+1.25,z,30,.13,.13);b.box('steel',(a+end)/2,y-.1,z,30,.16,.16);for(let j=0;j<10;j++){b.beam('steel',[a+j*3,y-.05,z],[a+(j+1)*3,y+1.25,z],.085);b.beam('steel',[a+j*3,y+1.25,z],[a+(j+1)*3,y-.05,z],.085);}}
  for(const z of [-1.5,0,1.5])for(const x of [-1.4,1.4])b.tube('pile',[end+x,-12,c+z],[end+x,y-.3,c+z],.44,.95,14);b.box('concrete',end,y-.23,c,4.7,.65,4.6);for(const z of [-2.3,2.3])rail(b,[end-2.3,y+.1,c+z],[end+2.3,y+.1,c+z],{kind:'steel'});b.cylinder('pile',end,y+.5,c,.25,.25,.8,.9,12);
 }}
function loader(b){const s=1434,c=1.4,base=5.78;for(const z of [-7.1,7.1]){b.box('steel',s,base+1,z+c,10.0,1.1,1.0);for(const x of [-3.7,3.7]){b.tube('dark',[s+x,base+.35,z+c-.34],[s+x,base+.35,z+c+.34],.55,.9,14);b.beam('steel',[s+x,base+1,z+c],[s+x*.62,base+13,c],.45,.5);}}
 b.box('machine',s,base+12.4,c,8,1.2,5.6);b.box('steel',s,base+13.1,c,10,.25,6.5);rail(b,[s-5,base+13.25,c-3.2],[s+5,base+13.25,c-3.2],{kind:'steel'});b.box('machine',s+2.1,base+15.0,c-2.6,2.6,3.3,2.5);b.box('dark',s+2.1,base+15.5,c-3.87,2.15,1.4,.045);
 // Documented 27.2 m loading outreach; mast and truss detail interpreted from
 // the APV construction photograph, without inventing fabrication dimensions.
 const top=base+28;for(const x of [-1.2,1.2])for(const z of [-1.0,1.0])b.beam('steel',[s+x,base+12.8,c+z],[s+x*.45,top,c+z*.45],.21,.21);for(let y=base+14;y<top-1;y+=2.8){for(const z of [-1,1]){b.beam('steel',[s-1.1,y,c+z],[s+1.1,y+2.8,c+z],.08);b.beam('steel',[s+1.1,y,c+z],[s-1.1,y+2.8,c+z],.08);}}
 const reach=27.2,by=base+17;for(const x of [-1.1,1.1]){b.beam('steel',[s+x,by-1,c-3],[s+x,by-1,c+reach],.22);b.beam('steel',[s+x,by+1,c-3],[s+x,by+1,c+reach],.18);for(let j=0;j<10;j++)b.beam('steel',[s+x,by-1,c-3+j*3],[s+x,by+1,c+j*3],.1);b.tube('dark',[s+x*.5,top,c],[s+x,by+1,c+24],.038,1,6);}b.box('rubber',s,by-.3,c+reach/2-1.5,1.3,.12,reach+3);b.cylinder('steel',s,by-2.6,c+reach, .7,.7,4.0,.9,16);b.cylinder('dark',s,by-5.2,c+reach,.65,.50,1.3,1,14);
 for(const x of [-1.0,1.0])b.beam('steel',[s-43,base+3,c+x],[s,by,c+x],.18);b.beam('rubber',[s-43,base+3,c],[s,by,c],1.0,.15);ladder(b,s-3,base+1,c-3.4,12,'steel');
}
function statsFor(group){let meshes=0,triangles=0,vertices=0;group.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;vertices+=o.geometry.attributes.position.count;}});return {meshes,triangles,vertices};}
function makeFrame(data,project){const axis=data?.axis??{},origin=project(...(axis.origin??[-.2108985578746818,39.65445390087127])),u=axis.unit??[.8560044716501247,.5169684173283615],yaw=-Math.atan2(u[1],u[0]);return{origin,u,yaw,axis,vector:(s,y,c=0)=>[u[0]*s-u[1]*c,y,u[1]*s+u[0]*c],geo:(s,c=0)=>{const dx=u[0]*s-u[1]*c,dz=u[1]*s+u[0]*c,o=axis.origin??[-.2108985578746818,39.65445390087127];return[o[0]+dx/(111320*Math.cos(39.679*Math.PI/180)),o[1]-dz/111320];},point:(s,y,c=0)=>new THREE.Vector3(origin.x+u[0]*s-u[1]*c,y,origin.z+u[1]*s+u[0]*c),local:p=>{const dx=p.x-origin.x,dz=p.z-origin.z;return {s:dx*u[0]+dz*u[1],c:-dx*u[1]+dz*u[0]};},polygon:(a,d,c1,c2)=>[[a,c1],[d,c1],[d,c2],[a,c2]].map(([s,c])=>({x:origin.x+u[0]*s-u[1]*c,z:origin.z+u[1]*s+u[0]*c}))};}
function place(group,f){group.position.set(f.origin.x,0,f.origin.z);group.rotation.y=f.yaw;}
// Perimeter and furniture clusters read from ICV 2024/25, checked against
// the oblique aerial photograph of the completed promenade. Seating and
// benches are dimensionally interpreted; the plaza grade is not re-surveyed.
const lookoutTimber={start:406.9,end:455.2,c1:-11.15,c2:-3.20};
const lookoutSeats=[
 [409.2,-7.25,'dark'],[410.9,-8.80,'white'],[411.3,-6.15,'yellow'],
 [416.9,-9.50,'yellow'],[417.5,-7.70,'white'],[419.3,-9.75,'dark'],
 [439.7,-7.25,'dark'],[441.8,-8.60,'yellow'],[442.1,-6.40,'white'],
 [448.8,-9.65,'yellow'],[449.5,-8.00,'dark'],[451.0,-9.55,'white'],
];
const lookoutBenches=[[426.8,-8.7,-.99],[428.7,-8.6,-1.03],[431.8,-8.6,-.98],[433.8,-8.6,-1.04]];
function lookoutBench(b,s,y,c,yaw){
 const dim=[2.5,.75],dx=Math.sin(yaw),dz=Math.cos(yaw);
 b.box('edge',s,y+.24,c,dim[0],.48,dim[1],yaw);
 // Timber caps share the observed oblique orientation of each light block.
 for(const offset of [-.22,-.073,.073,.22])b.box('wood',s+offset*dx,y+.51,c+offset*dz,2.3,.055,.13,yaw);
}

function lookoutTimberBack(b,s,y,c,yaw){
 // The endward bench in each pair has a timber back, seen from the
 // completed-work aerial and the opening photo. Simplified profile, not surveyed.
 const dx=Math.sin(yaw),dz=Math.cos(yaw),x=s+.255*dx,z=c+.255*dz,ux=dz,uz=-dx;
 for(const d of [-.75,.75])b.box('wood',x+d*ux,y+.700,z+d*uz,.070,.37,.056,yaw,.80);
 for(const h of [.781,.893])b.box('wood',x,y+h,z,2.12,.103,.052,yaw,1.04);
}

// One backed bench on the paved end, separate from the timber deck. Its
// placement is read from ICV 2025 and finished-work photos (COMSA/Cebrián).
// Height, frame and slat dimensions are interpretive, not a survey.
function terminalLookoutBench(b){
 const s=462.83,c=-7.65,y=paseoFloor(s);
 b.tag('banco-remate-mirador','espacios');
 b.box('edge',s,y+.262,c,.72,.612,2.06,0,1.04);
 for(const d of [-.23,-.078,.074,.226])b.box('wood',s+d,y+.584,c,.13,.036,1.98);
 for(const q of [-.70,.70])b.beam('steel',[s-.22,y+.53,c+q],[s-.32,y+.955,c+q],.038);
 for(let i=0;i<4;i++)b.box('wood',s-.25-i*.022,y+.710+i*.074,c,.046,.057,1.98);
}
// Painted finish from ICV true ortho 2025 and COMSA's completed-work
// photograph. This station is the paint limit, not the end of the route.
const cycleFinish={redEnd:428.25,stopBar:427.8,word:426.8,dashesFrom:367};
function cycleSample(route,s){
 const i=route.findIndex(p=>p[0]>=s);
 if(i<=0)return route[i<0?route.length-1:0].slice();
 const a=route[i-1],z=route[i],u=(s-a[0])/(z[0]-a[0]);
 return [s,a[1]+u*(z[1]-a[1]),a[2]+u*(z[2]-a[2])];
}
// The open joints were artifacts of ending every segment with a separate
// perpendicular cap. Join only the three visible turns, with one common
// section on each turn and the original grade on both sides of the axis.
// The red/grey seam is itself an unchanged section, not one of the turns.
const cycleTurnGuards=new Map([[424,[.35,.40]],[428,[.11,.14]],[443,[.32,.32]]]);
function joinedCycleDeck(b,route,redEnd){
 const width=3.15,half=width/2,depth=.18;
 const points=[...route.filter(p=>p[0]<redEnd),cycleSample(route,redEnd),...route.filter(p=>p[0]>redEnd)];
 const normals=points.slice(1).map((p,i)=>{const a=points[i],ds=p[0]-a[0],dc=p[2]-a[2],d=Math.hypot(ds,dc);return [-dc/d,ds/d];});
 const miter=i=>{
  const [u,v]=normals[i-1],[x,z]=normals[i],dot=u*x+v*z;
  return [(u+x)/(1+dot),(v+z)/(1+dot)];
 };
 const at=(p,[u,v])=>[[p[0]+u*half,p[1],p[2]+v*half],p,[p[0]-u*half,p[1],p[2]-v*half]];
 const skirt=(k,p,q)=>b.raw(k,quad(p,[p[0],p[1]-depth,p[2]],[q[0],q[1]-depth,q[2]],q),.96);
 for(let i=0;i<points.length-1;i++){
  const a=points[i],z=points[i+1],k=z[0]<=redEnd?'cycle':'grey',n=normals[i];
  const from=cycleTurnGuards.get(a[0]),to=cycleTurnGuards.get(z[0]);
  if(!from&&!to){strip(b,k,[a,z],width,depth);continue;}
  const sections=[at(a,from?miter(i):n)];
  if(from)sections.push(at(cycleSample(points,a[0]+from[1]),n));
  if(to)sections.push(at(cycleSample(points,z[0]-to[0]),n));
  sections.push(at(z,to?miter(i+1):n));
  for(let j=1;j<sections.length;j++){
   const [l,p,r]=sections[j-1],[m,q,right]=sections[j];
   // The centerline is an explicit shared edge of the two grade surfaces.
   b.raw(k,[...quad(l,m,q,p),...quad(p,q,right,r)]);
   skirt(k,l,m);skirt(k,right,r);
  }
  if(!from)skirt(k,sections[0][2],sections[0][0]);
  if(!to)skirt(k,sections.at(-1)[0],sections.at(-1)[2]);
 }
}
function paintedCycle(b,route){
 const {redEnd,stopBar,word,dashesFrom}=cycleFinish;
 joinedCycleDeck(b,route,redEnd);
 const at=(s,localC)=>{const [,y,c]=cycleSample(route,s);return [s,y+.013,c+localC];};
 const stroke=(a,z,width=.075,projectMark=at)=>{
  const ds=z[0]-a[0],dc=z[1]-a[1],length=Math.hypot(ds,dc);if(length<.001)return;
  const u=-dc*width/(2*length),v=ds*width/(2*length);
  b.raw('white',quad(projectMark(a[0]+u,a[1]+v),projectMark(z[0]+u,z[1]+v),projectMark(z[0]-u,z[1]-v),projectMark(a[0]-u,a[1]-v)));
 };
 for(let j=0;j<route.length-1&&route[j][0]<dashesFrom;j+=3){
  const endStation=Math.min(route[Math.min(j+1,route.length-1)][0],dashesFrom);
  const a=route[j],q=cycleSample(route,endStation);
  b.beam('white',[a[0],a[1]+.02,a[2]],[q[0],q[1]+.02,q[2]],.06,.025);
 }
 for(let s=dashesFrom;s+1.65<redEnd-1.6;s+=5)stroke([s,0],[s+1.65,0],.085);
 b.tag('carril-stop','entorno');
 stroke([stopBar,.08],[stopBar,1.44],.14);
 // Glyphs are painted in the outbound half, not across the entire two-way
 // cycle route. Draw the letters as geometry without a font or network asset.
 const glyph=[
  [[.95,.9],[.16,.9],[.16,.52],[.81,.52],[.81,.1],[.02,.1]],
  [[.05,.9],[.95,.9],null,[.5,.9],[.5,.1]],
  [[.13,.1],[.88,.1],[.88,.9],[.13,.9],[.13,.1]],
  [[.13,.1],[.13,.9],[.88,.9],[.88,.51],[.13,.51]]
 ];
 for(const [letter,points] of glyph.entries()){
  let last=null;
  for(const p of points){
   // Increasing c is right when approaching the plaza from land (IMG_4494).
   // Reflect across c=.81325 within this lane, preserving the old ink bounds.
   const transformed=p?[word+(p[1]-.5)*.64,.1965+(letter+p[0])*.31]:null;
   if(last&&transformed)stroke(last,transformed,.049);
   last=transformed;
  }
 }
 // The opening photograph 4494 shows the bicycle and the inward arrow
 // opposite STOP, not a closure or an extension of the lane. The traced
 // paint follows the rendered road tangent and keeps a narrow layer above it.
 const onto=(s,c)=>{
  const i=route.findIndex(p=>p[0]>=s),a=route[i-1],z=route[i],ds=z[0]-a[0],dc=z[2]-a[2],d=Math.hypot(ds,dc);
  const [x,y,v]=cycleSample(route,s);
  return [x-dc/d*c,y+.014,v+ds/d*c];
 };
 const path=(points,width=.045)=>{
  for(let i=1;i<points.length;i++)stroke(points[i-1],points[i],width,onto);
 };
 const bikeS=427.05,far=-1.145,near=-.447,mid=(far+near)/2;
 b.tag('carril-marca-bici','entorno');
 for(const c of [far,near]){
  const wheel=Array.from({length:25},(_,i)=>[bikeS+.185*Math.sin(i*TAU/24),c+.146*Math.cos(i*TAU/24)]);
  path(wheel,.039);
 }
 const chain=[bikeS-.01,mid+.06],saddle=[bikeS-.315,mid+.115],head=[bikeS-.235,far+.075],reach=[bikeS-.415,far+.038];
 path([[bikeS,near],chain,head,[bikeS,far]],.042);
 path([[bikeS,near],saddle,chain],.039);
 path([saddle,[bikeS-.278,far+.18],head,reach,[bikeS-.420,far+.208]],.035);
 path([[bikeS-.349,mid-.005],[bikeS-.348,mid+.182]],.037);
 b.tag('carril-marca-flecha','entorno');
 const arrowC=-.80,stem=.060,edge=.239,tip=425.24,shoulder=425.67,heel=426.03;
 const A=(s,c)=>onto(s,arrowC+c);
 b.raw('white',[...quad(A(shoulder,-stem),A(heel,-stem),A(heel,stem),A(shoulder,stem)),
   ...A(tip,0),...A(shoulder,edge),...A(shoulder,-edge)]);
}
// The photographed bench beside the play zone is a zigzag of light
// faceted concrete, not one of the repeated wooden promenade benches.
const playBenchAxis=[[227.3,-8.05],[228.65,-7.55],[231.05,-8.83],[234.40,-7.65],[235.65,-8.11]];
const playBenchSeats=[[221.45,-7.70,'white'],[222.55,-6.18,'dark'],[224.00,-7.91,'yellow']];
function benchOutline(points,width){
 return points.map(([s,c],i)=>{
  const a=points[Math.max(0,i-1)],d=points[Math.min(points.length-1,i+1)],ds=d[0]-a[0],dc=d[1]-a[1],len=Math.hypot(ds,dc);
  const x=-dc/len*width/2,z=ds/len*width/2;
  return [[s+x,c+z],[s-x,c-z]];
 });
}
function playBench(b){
 const top=benchOutline(playBenchAxis,.78),foot=benchOutline(playBenchAxis,.34),y=paseoFloor(playBenchAxis[0][0]);
 // One continuous upper surface over three tapered bodies. The photograph
 // shows daylight under the joins, but does not measure their cross-section.
 const prism=(top,bottom,yt,yb)=>{const a=top.map(([x,c])=>[x,yt,c]),d=bottom.map(([x,c])=>[x,yb,c]);
  for(let i=1;i<a.length/2;i++){
   const j=2*i,k=j-2,u=j+1,v=k+1;
   b.raw('edge',quad(a[k],a[j],a[u],a[v]),1.06);
   b.raw('edge',quad(d[k],d[v],d[u],d[j]),.89);
   b.raw('edge',quad(a[k],d[k],d[j],a[j]),.96);
   b.raw('edge',quad(a[v],a[u],d[u],d[v]),.96);
  }
  b.raw('edge',quad(a[0],a[1],d[1],d[0]),.94);
  b.raw('edge',quad(a.at(-2),d.at(-2),d.at(-1),a.at(-1)),.94);
 };
 prism(top.flat(),benchOutline(playBenchAxis,.69).flat(),y+.47,y+.36);
 for(const i of [1,2,3]){
  const [[s,c],[xs,xc]]=top[i],[[ds,dc],[us,uc]]=foot[i],x=(s+xs)/2,z=(c+xc)/2;
  const [a,d]=[playBenchAxis[i-1],playBenchAxis[i+1]],l=Math.hypot(d[0]-a[0],d[1]-a[1]),ss=(d[0]-a[0])/l,cc=(d[1]-a[1])/l;
  const band=(s,c,t,u,r)=>[[s-ss*r,c-cc*r],[t-ss*r,u-cc*r],[s+ss*r,c+cc*r],[t+ss*r,u+cc*r]];
  prism(band(s,c,xs,xc,.76),band(x+(ds-x)*.81,z+(dc-z)*.81,x+(us-x)*.81,z+(uc-z)*.81,.38),y+.363,y+.015);
 }
}
function sculpturalSeat(b,kind,s,y,c,lean){
 const profile=[[0,0],[.32,0],[.49,.12],[.59,.45],[.52,.82],[.39,1.02],[.34,.98],[.46,.79],[.51,.46],[.40,.22],[.18,.16],[0,.16]].map(q=>new THREE.Vector2(...q));
 const g=new THREE.LatheGeometry(profile,22),matrix=new THREE.Matrix4().compose(new THREE.Vector3(s,y,c),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),lean),new THREE.Vector3(1,1,1));
 b.add(kind,g,matrix);g.dispose();
}
// Five low pieces trace the white stripes in the 2024/25 orthophotos.
// The finished-work photo shows the sandy strip and a low shoulder at
// the rock side; reported dimensions below are interpretive, not surveyed.
const shoreRest={start:243.2,end:271.6,cRock:-10.99,cPavement:-6.61,axes:[247.05,251.98,257.02,262.02,267.03]};
function shoreRestFurniture(b){
 const {start,end,cRock,cPavement,axes}=shoreRest;
 const level=paseoFloor(start);
 b.tag('estancia-arena','espacios');
 slab(b,'soil',start,end,cRock,cPavement,level+.009,level+.009,level-.035,1.10);
 b.tag('piezas-estancia','espacios');
 for(const s of axes){
  const half=.56;
  const band=[
    [cRock-.12,level+.31,.93],
    [cRock+1.23,level+.29,1.0],
    [cPavement+.24,level+.011,.97]
  ];
  for(let i=1;i<band.length;i++){
   const [c,y,w]=band[i-1],[d,h,q]=band[i];
   const a=[s-half*w,y,c],e=[s+half*w,y,c],u=[s-half*q,h,d],v=[s+half*q,h,d];
   b.raw('edge',quad(a,u,v,e),1.03);
   b.raw('edge',quad(a,[a[0],level,c],[u[0],level,d],u),.94);
   b.raw('edge',quad(e,v,[v[0],level,d],[e[0],level,c]),.94);
   if(i===1)b.raw('edge',quad(a,e,[e[0],level,c],[a[0],level,c]),.92);
  }
 }
}
// Two dated orthophotos show the same diagonal clear strip through the
// north riprap; the opening photograph identifies a stepped descent to sand.
const shoreStair={start:[113.72,-10.07],end:[108.06,-22.82],width:2.44,lightRail:true};
const shoreDelta=[shoreStair.end[0]-shoreStair.start[0],shoreStair.end[1]-shoreStair.start[1]];
const shoreLength=Math.hypot(...shoreDelta),shoreV=[-shoreDelta[1]/shoreLength,shoreDelta[0]/shoreLength];
const shorePoint=(t,v=0)=>[shoreStair.start[0]+shoreDelta[0]*t+shoreV[0]*v,shoreStair.start[1]+shoreDelta[1]*t+shoreV[1]*v];
const shoreRing=(margin=0)=>[shorePoint(0,-shoreStair.width/2-margin),shorePoint(1,-shoreStair.width/2-margin),shorePoint(1,shoreStair.width/2+margin),shorePoint(0,shoreStair.width/2+margin)];
function shoreDeckSide(s,ordinary){
 const ring=shoreRing(.12),hits=[];
 for(let i=0;i<ring.length;i++){
  const [a,c]=ring[i],[b,d]=ring[(i+1)%ring.length];
  if(s<Math.min(a,b)||s>Math.max(a,b))continue;
  if(Math.abs(b-a)>1e-8)hits.push(c+(d-c)*(s-a)/(b-a));
 }
 return Math.max(ordinary,...hits);
}
function stairCuts(a,b){
 if(b<109.8||a>115.1)return [[a,b]];
 const knots=[a,b,...shoreRing(.12).map(p=>p[0]),109.8,115.1];
 for(let s=110;s<=115;s+=.20)knots.push(s);
 const path=[...new Set(knots.filter(s=>s>=a&&s<=b))].sort((a,b)=>a-b);
 return path.slice(1).map((s,i)=>[path[i],s]);
}
function cutDeck(b,k,a,d,c1,c1b,c2,y,bottom,tint){
 if(Math.abs(c1-c1b)<1e-7){slab(b,k,a,d,c1,c2,y,y,bottom,tint);return;}
 const A=[a,y,c1],B=[d,y,c1b],C=[d,y,c2],D=[a,y,c2],E=[a,bottom,c1],F=[d,bottom,c1b],G=[d,bottom,c2],H=[a,bottom,c2];
 b.raw(k,[...quad(A,D,C,B),...quad(E,F,G,H),...quad(E,A,B,F),...quad(F,B,C,G),...quad(G,C,D,H),...quad(H,D,A,E)],tint);
}
function stairFragment(b,from,to,y,base){
 const w=shoreStair.width/2,pt=(t,v,z)=>{const [s,c]=shorePoint(t,v);return [s,z,c];};
 const a=pt(from,-w,y),d=pt(to,-w,y),e=pt(to,w,y),f=pt(from,w,y);
 const c=pt(from,-w,base),g=pt(to,-w,base),h=pt(to,w,base),i=pt(from,w,base);
 b.raw('edge',[...quad(a,f,e,d),...quad(d,e,h,g),...quad(a,d,g,c),...quad(f,i,h,e),...quad(a,c,i,f)],1.00);
}
function addShoreStair(b,f,heightAt){
 const ground=(t,v=0)=>{const [s,c]=shorePoint(t,v),p=f.point(s,0,c);return heightAt(p.x,p.z);};
 const sand=ground(1),yTop=paseoFloor(shoreStair.start[0]),yFoot=(sand>1.3&&sand<2.8)?sand+.135:2.14;

 const bands=[
  [0,.112,0,0,1],[.112,.319,0,.26,7],[.319,.428,.26,.26,1],
  [.428,.619,.26,.53,7],[.619,.714,.53,.53,1],[.714,1,.53,1,11]
 ];
 const lift=r=>yTop-(yTop-yFoot)*r;
 for(const [a,d,ya,yd,n] of bands){
  for(let i=0;i<n;i++){
   const x=a+(d-a)*i/n,to=a+(d-a)*(i+1)/n,y=lift(ya+(yd-ya)*(i+1)/n);
   const middle=(x+to)/2,offset=shoreStair.width*.42;
   const bed=Math.min(ground(middle),ground(middle,-offset),ground(middle,offset));
   stairFragment(b,x,to,y,Math.min(y-.19,Math.max(.05,Number.isFinite(bed)?bed-.05:y-.26)));
  }
  for(const sgn of [-1,1]){
   const [s,c]=shorePoint(a,sgn*(shoreStair.width/2-.055)),[t,z]=shorePoint(d,sgn*(shoreStair.width/2-.055));
   rail(b,[s,lift(ya),c],[t,lift(yd),z],{kind:'rail',height:1.04,spacing:1.15});
  }
 }
}
function nearShoreSteps(s,c,boulderRadius){
 const dx=s-shoreStair.start[0],dz=c-shoreStair.start[1],t=(dx*shoreDelta[0]+dz*shoreDelta[1])/(shoreLength*shoreLength),v=dx*shoreV[0]+dz*shoreV[1];
 return t>-.08&&t<1.10&&Math.abs(v)<shoreStair.width/2+boulderRadius*1.52+.09;
}
function promenade({heightAt,project,site,data,f,resources,archive=true}){
 const current=new Batch(resources),historic=new Batch(resources),floor=paseoFloor,cc=paseoCentre;
 // Clear right-hand circulation lane, raised public promenade, initial ramp
 // and final sloping plaza. The metre-based levels are APV published values.
 for(let s=-125;s<467.29;s+=4){current.tag(s< -25?'acceso':s>=367.29?'mirador':'pavimento','espacios');const d=Math.min(s+4,467.29),c=cc((s+d)/2),y1=floor(s),y2=floor(d),north=s< -25?c-2.35:c-12;const cut=d<109.8||s>115.1?null:stairCuts(s,d).map(([a,b])=>[a,b,shoreDeckSide(a,north),shoreDeckSide(b,north)]);
 if(!cut)slab(current,'concrete',s,d,north,c+3.35,y1-.08,y2-.08,1.25,.96);
 else for(const [a,b,ca,cb] of cut)cutDeck(current,'concrete',a,b,ca,cb,c+3.35,y1-.08,1.25,.96);
 slab(current,'paving',s,d,c-2.35,c+2.35,y1,y2,y1-.12,.94+rand(s)*.08);
 if(cut)for(const [a,b,ca,cb] of cut)cutDeck(current,'grey',a,b,ca,cb,c-2.35,y1,y1-.12,1.0);
 else if(s>=-25)slab(current,'grey',s,d,c-12,c-2.35,y1,y2,y1-.12,1.0);
 if(s<365)slab(current,'soil',s,d,c+2.35,c+3.35,y1-.04,y2-.04,y1-.3,.8);for(let xx=s;xx<d;xx+=1){current.box('edge',xx,floor(xx)+.006,c+2.32,.015,.015,.07);}}
 // Lower cycleway follows its mapped axis and rises to the viewpoint.
 current.tag('carril','entorno');const cycle=[],cycleLevel=s=>{const raw=s<340?2.65:2.65+(s-340)/103*(floor(443)-2.65),blend=Math.max(0,Math.min(1,(s-430)/8));return raw+(floor(s)+.035-raw)*blend;};for(let s=-136;s<=440;s+=4){const y=cycleLevel(s),c=s<425?10.2-(s+136)/570*1.5:8.7-(s-425)*.48;cycle.push([s,y,c]);}cycle.push([443,floor(443)+.035,8.7-(443-425)*.48],[448.49,floor(448.49)+.035,cc(448.49)]);paintedCycle(current,cycle);
 current.tag('barandillas','construccion');for(let s=-120;s<460;s+=10){const d=Math.min(s+10,467.29),edge=s< -25?2.35:12;if(s< -40||s>=-20)for(const [a,b] of [[s,Math.min(d,110.50)],[Math.max(s,113.68),d]])if(b>a+.01)rail(current,[a,floor(a),cc(a)-edge],[b,floor(b),cc(b)-edge],{pickets:true});if(s>365)for(const[a,b]of[[s,Math.min(d,438)],[Math.max(s,449),d]])if(b-a>.05)rail(current,[a,floor(a),cc(a)+3.35],[b,floor(b),cc(b)+3.35],{pickets:true});}
 rail(current,[467.29,8.8,cc(467.29)-12],[467.29,8.8,cc(467.29)+3.35],{pickets:true});
 // White wall along the accessible ramp and three separate stair flights.
 current.tag('acceso','entorno');for(let s=-125;s< -30;s+=5){const d=Math.min(s+5,-30);slab(current,'edge',s,d,cc(s)+3.1,cc(s)+3.5,5.72,5.72,1.2);}
 for(let flight=0;flight<3;flight++){const x=-54+flight*10.4,y=1.8+flight*1.2667;for(let j=0;j<7;j++){const top=y+(j+1)*1.2667/7;current.box('edge',x+j*.32,(1.7+top)/2,-7.5,.34,top-1.7,4.8);}const top=y+1.2667;current.box('edge',x+6.32,(1.7+top)/2,-7.5,8.16,top-1.7,4.8);for(const z of [-9.9,-5.1])rail(current,[x,y,z],[x+2.25,y+1.2667,z],{kind:'steel',height:1.05});}current.box('edge',-23.2,3.65,-7.5,1.1,3.9,4.8);
 // A connecting beach approach is georeferenced from the mapped access path.
 strip(current,'paving',[[-130.29,1.75,-49.55],[-124.86,1.78,-31.54],[-119.54,1.8,-13.87],[-127.64,1.8,-1.67]],3.4,.15);
 roofTrace.forEach((section,i)=>{current.tag('pergola-'+(i+1),'construccion');pergola(current,section,i);});
 // Neutral interpretation panels: historical photographs are not embedded.
 current.tag('interpretacion','memoria');for(const s of [48,170,316]){const c=cc(s)-10.4;current.box('steel',s,floor(s)+1.15,c,.16,2.3,2.4);current.box('aged',s+.1,floor(s)+1.2,c,.035,1.5,2.0);}
 current.tag('estancia','espacios');for(let s=-15;s<360;s+=24){const c=cc(s)-10.5;current.box('edge',s,floor(s)+.18,c,3.8,.36,1.2);current.box('soil',s,floor(s)+.38,c,3.45,.06,1);current.tag('vegetacion','entorno');palm(current,s,floor(s)+.4,c,Math.floor(s));current.tag('estancia','espacios');if(s!==225&&s+7!==112)bench(current,s+7,floor(s),c-.25);}
 current.tag('iluminacion','espacios');for(let s=-30;s<458;s+=22){const c=cc(s)+2.9,y=floor(s);current.box('rust',s,y+3.5,c,.14,7,.14);
 // At Tolva, two opening photographs from opposite angles show the
 // bracket over the promenade, not along it. Retain the mast and bracket span.
 const across=s===278,yaw=across?-Math.PI/2:0;
 current.box('rust',across?s:s-.65,y+6.68,across?c-.65:c,1.45,.09,.13,yaw);
 current.box('white',across?s:s-1.15,y+6.60,across?c-1.15:c,.6,.04,.16,yaw);
 const low=s+10,lowC=cc(s)-11.5;if(illustratedPaseoLamps.has(low))documentedLowLamp(current,low,y,lowC);else if(low!==112){current.cylinder('dark',low,y+1.6,lowC,.055,.055,3.2,1,8);current.cylinder('white',low,y+3.2,lowC,.13,.13,.28,1,10);}}
 // Hopper position is an OSM feature, not a convenient free placement.
 current.tag('tolva','memoria');const hp=f.local(project(...(site.hopperCoordinate??[-.2079099,39.6531477])));current.box('tolvaGravel',hp.s,floor(hp.s)+.03,hp.c,8.0,.06,6.1);hopper(current,hp.s,floor(hp.s)+.05,hp.c);
 // Seven modest play elements. Their exact commercial shapes are interpreted.
 current.tag('juegos','espacios');const play=f.local(project(-.2087403,39.6535287)),py=floor(play.s);current.box('soil',play.s,py+.025,play.c,20,.05,7);for(const [i,ds,dc]of [[0,-6,-1],[1,-3,2],[2,0,-1],[3,4,2],[4,7,-1],[5,9,2],[6,-8,2]]){const x=play.s+ds,z=play.c+dc;if(i===2){
 // Cylindrical metal play tower and closed curved slide seen in the 2024 municipal photo.
 // The construction description and opening image show five slightly twisted
 // posts converging on the two capsule rings. Keep the four existing feet;
 // their placement, the fifth foot and the approx. 85 mm radius are not surveyed.
 for(const [turn,foot] of [[1,1.75],[3,1.75],[5,1.75],[7,1.75],[0,1.23]]){
  const angle=turn*Math.PI/4;
  const section=[
   [0,foot,0],[1.10,foot*.86+.143,.04],[2.10,(foot+1.12)/2-.07,.109],
   [3.06,1.12,.177],[4.20,1.085,.22],[5.05,1.11,.21],[5.347,1.15,.205]
  ];
  const path=new THREE.CatmullRomCurve3(section.map(([h,r,twist])=>
   new THREE.Vector3(x+Math.cos(angle+twist)*r,py+h,z+Math.sin(angle+twist)*r)));
  const post=new THREE.TubeGeometry(path,10,0.0845,12,false);
  current.add('steel',post,IDENTITY,.92);post.dispose();
 }current.cylinder('steel',x,py+3.06,z,1.12,1.12,.12,.95,32);current.cylinder('orange',x,py+5.05,z,1.10,1.10,.07,.9,32);
 playCapsulePanels(current,x,py,z);
 const path=new THREE.CatmullRomCurve3([[x-1,py+3.55,z],[x-2.0,py+3.28,z],[x-3.4,py+1.8,z],[x-4.6,py+.52,z],[x-5.65,py+.44,z]].map(v=>new THREE.Vector3(...v))),slide=new THREE.TubeGeometry(path,30,.43,16,false);current.add('dark',slide);slide.dispose();for(const t of[.13,.5,.82]){const p=path.getPoint(t),n=path.getTangent(t),g=new THREE.TorusGeometry(.438,.025,8,20);current.add('steel',g,new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),n),new THREE.Vector3(1,1,1)));g.dispose();}
 for(let j=0;j<8;j++){const a=j*Math.PI/4;current.beam('wood',[x+Math.cos(a)*1.4,py+.4,z+Math.sin(a)*1.4],[x+Math.cos(a)*.35,py+3,z+Math.sin(a)*.35],.023,.023);}for(let row=0;row<6;row++){const y=py+.5+row*.42,r=1.4-row*.17;for(let j=0;j<12;j++)current.beam('wood',[x+Math.cos(j*Math.PI/6)*r,y,z+Math.sin(j*Math.PI/6)*r],[x+Math.cos((j+1)*Math.PI/6)*r,y,z+Math.sin((j+1)*Math.PI/6)*r],.022,.022);}
 }else if(i===0){for(const dx of [-1.1,1.1]){current.beam('wood',[x+dx,py,z-1],[x+dx,py+2.6,z],.12);current.beam('wood',[x+dx,py,z+1],[x+dx,py+2.6,z],.12);}current.box('wood',x,py+2.65,z,2.6,.16,.16);for(const dx of [-.3,.3])current.beam('steel',[x+dx,py+2.5,z],[x+dx,py+.65,z],.025);current.box('wood',x,py+.6,z,.8,.08,.4);}else{current.cylinder('steel',x,py+.3,z,.11,.11,.6,1,8);current.box(i%2?'wood':'machine',x,py+.65,z,1.2,.15,.55,.2*i);}}
 // Timber portion of the final overlook and removable-looking bicycle hoops.
 current.tag('mirador','entorno');{
  const {start,end,c1,c2}=lookoutTimber;
  for(let i=0,startOfBoard=start;startOfBoard<end;i++,startOfBoard=start+i*.22){
   const endOfBoard=Math.min(end,startOfBoard+.215),ya=floor(startOfBoard)+.007,yb=floor(endOfBoard)+.007;
   slab(current,'wood',startOfBoard,endOfBoard,c1,c2,ya,yb,ya-.035,.86+rand(i+711)*.19);
  }
 }for(let j=0;j<6;j++){const s=438+j*.85,y=floor(s),c=cc(s)+1.3;current.beam('steel',[s,y,c],[s,y+.85,c],.045);current.beam('steel',[s,y+.85,c],[s,y+.85,c+1.1],.045);current.beam('steel',[s,y+.85,c+1.1],[s,y,c+1.1],.045);}
 // Riprap is schematic surface detail on the documented breakwater footprint.
 // APV's opening aerial and both ICV flights leave exposed sand in front
 // of the calisthenics group. Do not scatter boulders through this core.
 current.tag('escollera','entorno');for(let i=0;i<770;i++){const s=-5+rand(i+22)*483;const c=cc(s)-14-rand(i+840)*8,r=.55+rand(i+23)*1.0;
  // The adjoining sand seen in both ICV flights continues seaward of
  // the calisthenics core, before the first fixed riprap. Keep a margin
  // from that toe and from the deck; this does not add a path or equipment.
  const exposedSandAfterCalisthenics=s>=36&&s<=62&&c>=-24&&c<=-18;
  if((s>=8&&s<=32&&c>=-24&&c<=-14.5)||exposedSandAfterCalisthenics||nearShoreSteps(s,c,r))continue;const p=f.point(s,0,c),base=Math.max(-.25,Math.min(3.8,heightAt(p.x,p.z)));current.ball('rock',s,base+.2,c,r,.78+rand(i)*.3,[1.5,.7,1.15]);}
 // Port enclosure south of the cycleway; no invented port access.
 current.tag('cerramiento','entorno');for(let s=-120;s<400;s+=3){const y=2.7,z=13.8;current.box('edge',s,y-.15,z,3,.3,.28);current.box('rail',s,y+.85,z,.055,1.7,.055);for(const h of [.12,.95,1.7])current.box('rail',s+1.5,y+h,z,3,.025,.025);if(s>=24&&s+3<=93){
   // Visible example in the photographed central port frontage. A simplified
   // grid, not a reconstruction of mesh apertures, attachment or security.
   const position=[],indices=[],wire=(left,bottom,right,top)=>{
    const i=position.length/3;position.push(left,bottom,z,right,bottom,z,right,top,z,left,top,z);indices.push(i,i+1,i+2,i,i+2,i+3);
   };
   for(let j=1;j<25;j++){const x=s+3*j/25,w=.007;wire(x-w,y,x+w,y+1.7);}
   for(let j=1;j<=4;j++){const h=y+1.7*j/5,w=.006;wire(s,h-w,s+3,h+w);}
   const grid=new THREE.BufferGeometry();grid.setAttribute('position',new THREE.Float32BufferAttribute(position,3));grid.setIndex(indices);current.add('rail',grid);grid.dispose();
  }else for(let j=0;j<5;j++)current.beam('rail',[s+j*.6,y,z],[s+j*.6+.6,y+1.7,z],.012,.012);}
 if(archive){historic.tag('tablero','construccion');for(let a=0;a<480;a+=30)concreteSpan(historic,a,a+30,7.2,false,a<360);historic.tag('apoyos','construccion');for(let s=0;s<480;s+=30)s<360?landSupport(historic,s):tripod(historic,s);historic.tag('cinta','memoria');coveredConveyor(historic,0,480);}

 // The planted embankment physically joins promenade and lower cycleway.
 current.tag('talud','entorno');
 for(let s=-25;s<425;s+=2.5){const d=Math.min(s+2.5,425),ca=cc(s)+3.35,cb=cc(d)+3.35,ea=10.2-(s+136)/570*1.5-1.575,eb=10.2-(d+136)/570*1.5-1.575,ya=s<340?2.65:2.65+(s-340)/103*(floor(443)-2.65),yb=d<340?2.65:2.65+(d-340)/103*(floor(443)-2.65);current.raw('soil',quad([s,floor(s)-.08,ca],[d,floor(d)-.08,cb],[d,yb-.03,eb],[s,ya-.03,ea]));for(let j=0;j<3;j++){const x=s+.4+j*.65,t=.25+.55*rand(s+j+70),near=cc(x)+3.35,far=10.2-(x+136)/570*1.5-1.575,z=near+(far-near)*t,h=(x<340?2.65:2.65+(x-340)/103*(floor(443)-2.65)),y=floor(x)-.08+(h-floor(x)+.05)*t;for(let k=0;k<3;k++){const a=k*Math.PI/3,r=.13+.15*rand(s+j+k);current.raw('leaf',[x-Math.cos(a)*r,y,z-Math.sin(a)*r,x+Math.cos(a)*r,y,z+Math.sin(a)*r,x,y+.25+rand(s+j)*.25,z],.78+rand(s+j)*.3);}}}

 // Cartographic kiosk owned by this promenade footprint; heights are interpreted.
 if(site.promenadeKiosk?.coordinates?.length){current.tag('quiosco','entorno');const ring=site.promenadeKiosk.coordinates.map(q=>f.local(project(...q))),pts=ring.slice(0,-1),y=floor(pts.reduce((a,q)=>a+q.s,0)/pts.length),h=site.promenadeKiosk.height||2.8,shape=new THREE.Shape(pts.map(q=>new THREE.Vector2(q.s,-q.c))),g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),m=new THREE.Matrix4().makeRotationX(-Math.PI/2);m.setPosition(0,y,0);current.add('edge',g,m);g.dispose();const roof=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false}),rm=new THREE.Matrix4().makeRotationX(-Math.PI/2);rm.setPosition(0,y+h,0);current.add('white',roof,rm);roof.dispose();const cx=pts.reduce((a,q)=>a+q.s,0)/pts.length,cz=Math.max(...pts.map(q=>q.c));current.box('steel',cx,y+1.55,cz+.012,3.1,1.25,.04);for(let j=0;j<13;j++)current.box('grey',cx,y+.96+j*.095,cz+.041,3.07,.025,.03);current.box('steel',cx,y+.91,cz+.09,3.35,.09,.2);}
 // Podotactile orientation at the ramp and before the final sloping plaza.
 current.tag('accesibilidad','espacios');for(const [x,z,w,d]of[[-125,cc(-125),1.8,.65],[-27,cc(-27),2.8,.6],[366.9,cc(366.9)+1.8,.85,.85]])current.box('tactile',x,floor(x)+.018,z,w,.028,d);
 for(let s=-123;s< -30;s+=2)current.box('tactile',s,floor(s)+.015,cc(s)+1.52,1.98,.025,.34);
 // Interpretation walls are geometric placeholders, not fabricated archive photos.
 current.tag('interpretacion','memoria');for(let i=0;i<14;i++){const x=-17+i*2;current.box('edge',x,6.17,cc(x)+3.6,1.96,1.14,.12);current.box(i%3?'aged':'steel',x,6.18,cc(x)+3.52,1.8,.91,.016,.0,.9+rand(i)*.16);}for(let flight=0;flight<3;flight++){const x=-49+flight*10.4,y=1.8+(flight+1)*1.2667;current.box('rust',x,y+1.1,-10,.12,2.2,3.4);}
 // The photographic landing and double handrails are interpretive in
 // section. The fixture is not guidance on real-world beach access.
 current.tag('escalera-mar','entorno');addShoreStair(current,f,heightAt);
 // Low sea-facing bleachers beside the promenade, as documented in its programme.
 current.tag('graderio','espacios');for(let i=0;i<4;i++){const y=5.6-i*.42,z=cc(8)-11.8-i*.75;current.box('edge',8,(1.1+y)/2,z,15,y-1.1,.77);current.box('wood',8,y+.035,z+.12,14.4,.07,.48);}
 // Rounded seats observed in the inauguration photographs of the timber lookout.
 current.tag('asientos-mirador','espacios');for(const [i,[s,c,kind]] of lookoutSeats.entries())sculpturalSeat(current,kind,s,floor(s)+.007,c,i%3===0?-.11:.14);
 current.tag('banco-juegos','espacios');playBench(current);
 current.tag('asientos-juegos','espacios');for(const [i,[s,c,kind]] of playBenchSeats.entries())sculpturalSeat(current,kind,s,floor(s),c,i===1?-.10:.12);
 shoreRestFurniture(current);
 current.tag('bancos-mirador','espacios');for(const [s,c,yaw] of lookoutBenches)lookoutBench(current,s,floor(s)+.007,c,yaw);
 for(const i of [1,3]){const [s,c,yaw]=lookoutBenches[i];lookoutTimberBack(current,s,floor(s)+.007,c,yaw);}
 terminalLookoutBench(current);
 // One cylindrical bin appears beside the grey-paving corner of the deck
 // in the APV opening photograph and the COMSA oblique. Its dimensions and
 // inset are visual approximations, not catalogue or setting-out dimensions.
 {
  const s=454.30,c=-2.43,y=floor(s)-.009;
  const section=[[0,0],[.190,0],[.215,.041],[.215,.695],[.225,.711],
   [.222,.742],[.185,.742],[.175,.725],[.175,.54],[0,.54]];
  const shell=new THREE.LatheGeometry(section.map(([r,h])=>new THREE.Vector2(r,h)),16);
  current.tag('papelera-mirador','espacios');
  current.add('pile',shell,new THREE.Matrix4().makeTranslation(s,y,c),.86);
  shell.dispose();
 }
 // Bicycle arrows and physical drainage on the lower public lane.
 current.tag('carril','entorno');for(const x of[-100,80,260,410]){const y=x<340?2.65:2.65+(x-340)/103*(floor(443)-2.65),z=10.2-(x+136)/570*1.5;for(const sign of[-1,1]){const c=z+sign*.75;current.box('white',x,y+.022,c,1.2,.018,.08);current.raw('white',[x+sign*.9,y+.032,c,x+sign*.3,y+.032,c-.30,x+sign*.3,y+.032,c+.30]);}}
 current.tag('drenaje','construccion');for(let x=0;x<360;x+=18){const z=cc(x)+2.1;current.box('dark',x,5.608,z,1.1,.018,.22);for(let j=0;j<10;j++)current.box('steel',x-.5+j*.11,5.626,z,.035,.022,.22);}
 const currentGroup=current.finish('Paseo construido · 2024'),historicalGroup=historic.finish('Tramo terrestre · hacia 1984–1987');historicalGroup.visible=false;const group=new THREE.Group();group.name='23 · Paseo del pantalán';group.add(currentGroup,historicalGroup);place(group,f);group.userData={id:site.id,region:'coast',historicalDate:'1984–1987',currentAsOf:site.stateAsOf};
 currentGroup.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {component,materialKind}=mesh.userData;
  // APV's walking-level view and the opening photo show compact reflections
  // on the black and yellow lookout seats, distinct from the matte white.
  // An interpreted finish only; keep the seats, deck and walking tests intact.
  if(component==='asientos-mirador'&&(materialKind==='dark'||materialKind==='yellow')){
   mesh.material.roughness=.43;
   if(materialKind==='dark'){
    mesh.material.color.set('#262525');
    mesh.userData.baseColor.copy(mesh.material.color);
   }
  }
  // Splitting the light kiosk cap from the grey batch must not alter deck sampling.
  mesh.userData.publicWalkingSurface=['paving','grey','cycle','shoreGrey'].includes(materialKind)||
   (component==='quiosco'&&materialKind==='white')||
   (materialKind==='edge'&&['acceso','escalera-mar'].includes(component))||
   (materialKind==='wood'&&component==='mirador');
 });
 const point=f.point(185,8,-3),mir=f.point(452,8.31,-3.05),walk=f.point(77,7.25,cc(77));const pedestrianViews={paseo:{label:'Paseo · a baja altura',position:walk,target:f.point(107,6.2,cc(107)),modes:['current']},mirador:{label:'Mirador · a baja altura',position:f.point(459,10.185,cc(459)-1),target:f.point(500,6,cc(459)-1),modes:['current']}};
 const focuses={conjunto:{label:'El paseo y el paisaje',point,offset:[180,235,360]},pergolas:{label:'Siete pérgolas en tres grupos',point:f.point(156,10,paseoCentre(156)-3),offset:[42,30,63],modes:['current']},tolva:{label:'Tolva recuperada',point:f.point(hp.s,9.2,hp.c),offset:[7,2.5,19],modes:['current']},mirador:{label:'Mirador a +8,80 m',point:mir,offset:[40,32,45],modes:['current']},cinta:{label:'Cinta y tablero originales',point:f.point(280,6,0),offset:[37,20,53],modes:['historical']},'paseo-bajo':{...pedestrianViews.paseo,point:pedestrianViews.paseo.target},'mirador-bajo':{...pedestrianViews.mirador,point:pedestrianViews.mirador.target}};
 return {id:site.id,group,currentGroup,historicalGroup,point,views:{offset:[180,235,360],closeOffset:[48,28,69]},focuses,pedestrianViews,cyclePath:cycle,patches:[],exclusions:[f.polygon(-130,480,-24,15)],stats:{...statsFor(group),current:statsFor(currentGroup),historical:statsFor(historicalGroup),pergolas:roofTrace.length,pergolaGroups:3,timberSlats:roofTrace.reduce((total,row)=>total+row.slats,0),lookoutTimberLength:lookoutTimber.end-lookoutTimber.start,lookoutSeatCount:lookoutSeats.length,lookoutBenchCount:lookoutBenches.length,preservedHoppers:1,nominalPromenadeLength:600,chainage:[-125,480],historicSpansInSite:16,originalLandSpans:12}};
}
// The Puerto region overlaps the coastal visit. Use the same present-day
// promenade and only the supports whose entire footprint fits its extent.
// Historical comparisons and the complete seaward reach remain in Costa.
export function portPier({project,records,heightAt,inside}){
 const site=records['pantalan-paseo'],data=records['pantalan-maritimo'].survey;
 const f=makeFrame(data,project),resources=createResources();
 const current=promenade({heightAt,project,site,data,f,resources,archive:false});
 const batch=new Batch(resources),stations=[];
 for(const rec of data.preservedSupports){
  const pt=project(...rec.coordinate);
  if(!inside(pt.x,pt.z,10))continue;
  const p=f.local(pt);
  batch.tag(rec.station>=1170?'transicion':'tripodes','construccion');
  if(rec.station>=1170)transitionSupport(batch,p.s,{current:true,c:p.c});
  else tripod(batch,p.s,p.c,{current:true});
  stations.push(rec.station);
 }
 const {group}=current;
 group.name='Puerto · paseo y arranque del Pantalán';
 group.add(batch.finish('Apoyos marítimos del Puerto'));
 group.userData={ownedResources:resources,stations,region:'puerto'};
 return {group,stations,exclusions:current.exclusions,exclude:site.osmBuildingIds};
}

function maritime({project,site,data,f,resources}){
 const current=new Batch(resources),historic=new Batch(resources);
 const mapped=data?.preservedSupports??[];for(const rec of mapped){current.tag(rec.station>=1170?'transicion':'tripodes','construccion');const p=f.local(project(...rec.coordinate));if(rec.station>=1170)transitionSupport(current,p.s,{current:true,c:p.c});else tripod(current,p.s,p.c,{current:true});}
 current.tag('plataforma','edificio');terminalPlatform(current,{current:true});
 // Five separately mapped offshore supports alongside the terminal platform.
 // Their detailed former fittings are not reconstructed as current equipment.
 current.tag('apoyos-auxiliares','construccion');historic.tag('apoyos-auxiliares','construccion');for(const rec of data?.sideSupports??[]){const p=f.local(project(...rec.coordinate));current.tube('pile',[p.s,-8,p.c],[p.s,3.4,p.c],.381,.8,14);historic.tube('steel',[p.s,-8,p.c],[p.s,3.4,p.c],.381,.9,14);}
 historic.tag('tablero','construccion');for(let a=480;a<1320;a+=30)concreteSpan(historic,a,a+30,a>=1170?14.21:7.2,a>=1170);historic.tag('apoyos','construccion');for(let s=480;s<1320;s+=30)s>=1170?transitionSupport(historic,s):tripod(historic,s);historic.tag('cinta','memoria');coveredConveyor(historic,480,1260);historic.tag('plataforma','edificio');terminalPlatform(historic);historic.tag('pasarela','construccion');terminalFootbridge(historic);
 // Conveyor junction after the third transition span: two lines and two
 // transfer houses are documented, their precise casings are interpretations.
 historic.tag('transferencias','memoria');for(const [s,c]of [[1264,-1.65],[1290,3.8]]){historic.box('machine',s,8.35,c,6.5,4.9,4.6);historic.box('steel',s,10.85,c,6.8,.25,4.9);for(const x of [-3,3])for(const z of [-2,2])historic.box('steel',s+x,6.9,c+z,.15,2.1,.15);historic.box('dark',s-3.26,8.5,c,.035,1.2,2.7);}
 for(const z of [-4.2,5.6]){const points=[[1260,8.0,-1.65],[1290,8.3,z],[1425,8.3,z]];strip(historic,'rubber',points,1.15,.1);for(let i=1;i<points.length;i++){const a=points[i-1],d=points[i];for(const side of [-1,1])historic.beam('steel',[a[0],a[1]-.2,a[2]+side*.73],[d[0],d[1]-.2,d[2]+side*.73],.14);}for(let s=1290;s<1425;s+=5){for(const side of [-1,1])historic.box('steel',s,6.95,z+side*.73,.08,2.5,.08);historic.box('steel',s,8.1,z,.08,.1,1.6);}}
 historic.tag('cargador','memoria');loader(historic);historic.tag('tolvas','memoria');for(const s of [1466,1491,1516,1541,1566])hopper(historic,s,5.8,1.4,{historic:true,conveyor:false});
 const currentGroup=current.finish('Restos conservados · sin acceso público'),historicalGroup=historic.finish('Pantalán de minerales · hacia 1984–1987');historicalGroup.visible=false;const group=new THREE.Group();group.name='24 · Pantalán marítimo';group.add(currentGroup,historicalGroup);place(group,f);group.userData={id:site.id,region:'coast',historicalDate:'1984–1987',currentAsOf:site.stateAsOf};const point=f.point(1110,5,0);
 return {id:site.id,group,currentGroup,historicalGroup,point,views:{offset:[350,520,760],closeOffset:[95,65,120]},focuses:{conjunto:{label:'El eje sobre el mar',point,offset:[350,520,760]},tripodes:{label:'Trípodes y vanos perdidos',point:f.point(620,3.1,0),offset:[36,18,47]},transicion:{label:'Cambio de sección',point:f.point(1248,4,0),offset:[56,30,72]},plataforma:{label:'Plataforma conservada',point:f.point(1456,4,1.4),offset:[130,115,180]},cargador:{label:'Cargador de minerales',point:f.point(1434,18,7),offset:[50,29,60],modes:['historical']},tolvas:{label:'Las cinco tolvas',point:f.point(1516,9,1.4),offset:[46,24,52],modes:['historical']},pasarela:{label:'Pasarela y duques de alba',point:f.point(1622,5.5,7.4),offset:[43,26,53],modes:['historical']}},patches:[],exclusions:[f.polygon(480,1660,-18,38)],stats:{...statsFor(group),current:statsFor(currentGroup),historical:statsFor(historicalGroup),mappedMainSupports:mapped.length,platformLength:272,platformWidth:20,historicalTotalLength:1652,historicSpansInSite:28,historicHoppers:5,loadingOutreach:27.2,chainage:[480,1652]}};
}
function focusBounds(f,[a,d,c1,c2,y0,y1]){const bounds=new THREE.Box3();for(const s of[a,d])for(const c of[c1,c2])for(const y of[y0,y1])bounds.expandByPoint(f.point(s,y,c));return bounds;}
function attachVisit(made,f,resources,guide={}){
 const isPaseo=made.id==='pantalan-paseo',prefix=made.id+'-',level=paseoFloor,centre=paseoCentre,hp=f.local(made.focuses.tolva?.point||f.point(298,0,-6.5)),jp=f.local({x:(-.2087403+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-39.6535287)*111320});
 const specs=isPaseo?[
  ['conjunto','Del paseo al horizonte',[180,7,-3],[-225,260,-370],[-134,480,-25,16,0,18],'edificio',[],['current','historical']],
  ['acceso','Rampa, escalinata y memoria',[-74,3.7,-4],[-46,30,-52],[-134,-17,-16,14,1.1,7.1],'entorno',['acceso','accesibilidad','interpretacion'],['current']],
  ['pergolas','Lamas de madera y hormigón',[160,11.1,centre(160)-3],[-32,22,-46],[121,212,-15,6,5.3,17],'construccion',['pergola-3','pergola-4','pergola-5'],['current']],
  ['tolva','La tolva recuperada',[hp.s,9.1,hp.c],[-20,5.2,-21],[hp.s-5,hp.s+5,hp.c-13.3,hp.c+3.4,5.5,13],'memoria',['tolva'],['current']],
  ['juegos','Estancia y juegos junto al mar',[jp.s,8.2,jp.c],[-26,14,-29],[jp.s-15,Math.max(jp.s+15,237.4),-14,3,5.5,11.2],'espacios',['juegos','estancia','banco-juegos','asientos-juegos'],['current']],
  ['carril','Dos recorridos a distinta altura',[426.22,7.05,7.97],[7.4,4.14,-1.815],[424.8,429.2,6.2,10.2,6.6,7.5],'entorno',['carril','carril-stop','talud','cerramiento'],['current']],
  ['mirador','El mirador a +8,80 m',[439,8,-7],[46,27,-52],[402,470,-17,11,2.3,11],'entorno',['mirador','asientos-mirador','bancos-mirador'],['current']],
  ['escollera','El paseo y la orilla',[111.1,4.4,-16.3],[-27,18,-36],[99,128,-27,3,0,11],'entorno',['escollera','escalera-mar'],['current']],
  ['recorrido','A la altura del paseo',[106,6.7,centre(106)],[-29,.55,-.10],[102,110,centre(106)-2,centre(106)+2,5.6,7.6],'espacios',['pavimento'],['current']],
  ['cinta','El antiguo corredor del mineral',[272,7.1,0],[-34,20,-40],[237,307,-4,4,0,9],'memoria',['tablero','cinta','apoyos'],['historical']]
 ]:[
  ['conjunto','Un eje discontinuo sobre el mar',[1085,5,1],[-470,490,-635],[500,1656,-11,36,.08,36],'edificio',[],['current','historical']],
  ['tripodes','Trípodes sobre el agua',[620,2.6,.4],[-27,13,-32],[592,642,-5,5,.08,4.3],'construccion',['tripodes','apoyos'],['current','historical']],
  ['vanos','Los vanos que faltan',[782,2.7,0],[-58,34,-65],[680,875,-5,5,.08,8.6],'espacios',['tripodes','tablero'],['current','historical']],
  ['transicion','De cuatro a ocho vigas',[1240,4.1,.3],[-40,26,-48],[1185,1305,-8,8,.08,11.1],'construccion',['transicion','apoyos','tablero'],['current','historical']],
  ['plataforma','La plataforma terminal',[1456,5.1,1.4],[-150,115,-170],[1317,1596,-9,12,.08,8],'edificio',['plataforma'],['current','historical']],
  ['pilotes','Bajo la losa: tres líneas de apoyo',[1414,2.0,1.4],[-11,1.6,20],[1403,1425,-9,12,.08,5.8],'construccion',['plataforma'],['current','historical']],
  ['cinta','Cintas y transferencia del mineral',[1268,7.8,1.4],[-36,25,-48],[1224,1310,-5,8,3.2,11.4],'memoria',['cinta','transferencias'],['historical']],
  ['cargador','El cargador de brazo móvil',[1434,18,8],[-43,26,58],[1388,1442,-8,30,5.6,34.1],'memoria',['cargador','transferencias'],['historical']],
  ['tolvas','Las cinco tolvas de la plataforma',[1516,9.5,1.4],[-50,32,62],[1459,1575,-4,7,5.6,13.1],'memoria',['tolvas'],['historical']],
  ['pasarela','Pasarela y duques de alba',[1620,5.7,7.4],[-32,22,45],[1589,1656,3.5,11.5,.08,8.5],'construccion',['pasarela'],['historical']]
 ];
 const focuses=Object.fromEntries(specs.map(([short,label,local,offset,bbox,period,components,modes])=>{const id=prefix+short,target=f.point(...local),low=short==='recorrido'||short==='pilotes',b=focusBounds(f,bbox),delta=f.vector(...offset),close=delta.map(v=>v*(low?1:.7));return[id,{id,label,target,point:target,offset:delta,closeOffset:close,bounds:b,kind:short==='conjunto'?'overview':'feature',coordinates:f.geo(local[0],local[2]),localTarget:local,elevation:local[1],modes,components,readingLayer:period,regionId:period,minDistance:low?.4:.8,fov:short==='carril'?49:low?46:38,closeScale:false,interiorView:false,structuralView:short==='pilotes',pedestrianView:short==='recorrido',sourceConfidence:short==='conjunto'?'documented-section-dimensions-cartographic-registration':'primary-sources-with-interpreted-photographic-details',...(low?{position:target.clone().add(new THREE.Vector3(...delta))}:{})}];}));
 const meshes=[];made.group.traverse(o=>{if(o.isMesh&&o.userData.pantalanFabric)meshes.push(o);});const state={selected:null,readingMode:'realistic'},periodColors=Object.fromEntries(pantalanPeriods.map(p=>[p.id,p.color]));
 // Keep the plan and pin at the midpoint. Approach along the line of the
 // structure to retain both ends without shrinking the supports to dots.
 const axial=(eye,aim,angle)=>({eye:f.point(...eye),aim:f.point(...aim),angle});
 focuses[prefix+'conjunto'].axialView=isPaseo?{
  wide:axial([544,53,-30],[388,6,0],49),near:axial([222,34,-66],[148,8,-2],52)
 }:{
  wide:axial([443,33,-29],[649,3.8,.4],48),near:axial([552,12,-22],[635,1.51,0],47)
 };
 const repaint=()=>{const selected=focuses[state.selected];for(const mesh of meshes){const q=mesh.userData,m=mesh.material;m.color.copy(q.baseColor);m.map=q.baseMap;m.bumpMap=q.baseBumpMap;if(state.readingMode==='periods'){m.color.set(periodColors[q.period]||'#b8b6aa');m.map=null;m.bumpMap=null;}m.emissive.set(selected?.components.includes(q.component)?'#987744':'#000000');m.emissiveIntensity=.055;m.needsUpdate=true;}};
 const features=[];const feature=(id,label,kind,a,d,c1,c2,mode='current',elevation=5.6,extra={})=>features.push({id,label,kind,mode,elevation,coordinates:[[a,c1],[d,c1],[d,c2],[a,c2]].map(([s,c])=>f.geo(s,c)),localBounds:[a,d,c1,c2],...extra});
 if(isPaseo){
  feature('paseo','Paseo peatonal','paving',-125,467.29,-4.4,.6,'current',5.6,{heightProfile:true});feature('actividad','Áreas de estancia','activity',-25,449,-14.1,-4.4,'current',5.6);feature('acceso','Rampa de acceso','ramp',-125,-30,-4.2,1.2,'current',3.7);feature('escalinata','Escalinata de tres tramos','stairs',-54,-22.6,-9.9,-5.1,'current',3.7);
  feature('carril','Carril bici','cycleway',-136,440,7.1,11.8,'current',2.65,{heightProfile:true});feature('talud','Talud plantado','planting',-25,425,.3,7.4,'current',4.1);feature('mirador','Tarima del mirador','timber',lookoutTimber.start,lookoutTimber.end,lookoutTimber.c1,lookoutTimber.c2,'current',level((lookoutTimber.start+lookoutTimber.end)/2),{
   heightProfile:true,registration:'icv-2024-2025-and-comsa-2024',seatGroups:4,benches:4
  });feature('escollera','Escollera norte','rocks',-5,478,-24,-14,'current',1.7);{
   const ring=shoreRing(),ss=ring.map(p=>p[0]),cc=ring.map(p=>p[1]);
   feature('escalera-mar','Escalera oblicua hacia la arena','stairs',Math.min(...ss),Math.max(...ss),Math.min(...cc),Math.max(...cc),'current',3.3,{coordinates:ring.map(([s,c])=>f.geo(s,c)),axis:[shoreStair.start,shoreStair.end].map(([s,c])=>f.geo(s,c)),registration:'icv-2024-2025-and-opening-photo',geometryDetail:'interpreted-heights-and-landings',currentAccessVerified:false});
  }
  roofTrace.forEach(({start,end,knots,g,h,slats},i)=>{
   const edge=sign=>knots.map(([s,c])=>f.geo(s,c+sign*canopyHalfWidth));
   const cross=knots.map(([,c])=>c);
   feature('pergola-'+(i+1),'Pérgola '+(i+1),'pergola',start,end,Math.min(...cross)-canopyHalfWidth,Math.max(...cross)+canopyHalfWidth,'current',level((start+end)/2)+h,{
    coordinates:[...edge(-1),...edge(1).reverse()],spine:knots.map(([s,c])=>f.geo(s,c)),
    group:g,registration:'icv-2024-2025-axis-photo-cross-section-interpreted',slats
   });
  });
  feature('tolva','Tolva recuperada','machinery',hp.s-3.6,hp.s+3.6,hp.c-3.3,hp.c+3.3,'current',5.6,{
   visibleConveyor:{tip:f.geo(hp.s+hopperArm.tipOffsetS,hp.c+hopperArm.end),outreachM:-hopperArm.end,
    registration:'icv-2024-2025-and-inauguration-photographs',operating:false}
  });feature('juegos','Área de juegos','play',jp.s-10,jp.s+11,jp.c-3.5,jp.c+3.5,'current',5.6);{
   const outline=benchOutline(playBenchAxis,.78),ring=[...outline.map(q=>q[0]),...outline.map(q=>q[1]).reverse()];
   const cross=ring.map(q=>q[1]),along=ring.map(q=>q[0]);
   feature('banco-juegos','Banco quebrado de hormigón','activity',Math.min(...along),Math.max(...along),Math.min(...cross),Math.max(...cross),'current',5.6,{
    coordinates:ring.map(([s,c])=>f.geo(s,c)),
    registration:'icv-2024-2025-and-opening-photo',geometryDetail:'interpreted-height-and-bevel'
   });
  }
  feature('piezas-estancia','Cinco piezas bajas junto al área de estancia','activity',shoreRest.start,shoreRest.end,shoreRest.cRock-.12,shoreRest.cPavement+.24,'current',5.6,{count:shoreRest.axes.length,registration:'icv-2024-2025-and-fhecor-finished-works',geometryDetail:'interpreted-height-and-profile'});
  feature('tablero','Tablero histórico','historicDeck',0,480,-3.6,3.6,'historical',5.78);feature('cinta','Cinta cubierta','conveyor',0,480,-2.85,-.45,'historical',6.8);
 }else{
  feature('tablero-1','Tablero retirado · cuatro vigas','historicDeck',480,1170,-3.6,3.6,'historical',5.78);feature('tablero-2','Tablero retirado · ocho vigas','historicDeck',1170,1320,-7.105,7.105,'historical',5.78);feature('plataforma','Plataforma conservada','platform',1320,1592,-8.6,11.4,'both',5.78);feature('cinta','Cinta cubierta','conveyor',480,1260,-2.85,-.45,'historical',6.8);feature('transferencias','Transferencias','machinery',1260,1295,-4,6.1,'historical',8.35);feature('cargador','Cargador móvil','machinery',1429,1440,-6,29,'historical',18);feature('pasarela','Pasarela a duques de alba','footbridge',1592,1652,6.5,8.3,'historical',5.8);for(const x of[1466,1491,1516,1541,1566])feature('tolva-'+x,'Tolva histórica','machinery',x-3.4,x+3.4,-2,4.8,'historical',5.8);
 }
 if(isPaseo&&made.cyclePath?.length){const path=made.cyclePath,c=features.find(q=>q.id==='carril'),sides=[[],[]];for(let i=0;i<path.length;i++){const a=path[Math.max(0,i-1)],d=path[Math.min(path.length-1,i+1)],dx=d[0]-a[0],dz=d[2]-a[2],len=Math.hypot(dx,dz);for(const [side,sign]of[-1,1].entries())sides[side].push(f.geo(path[i][0]-dz/len*1.575*sign,path[i][2]+dx/len*1.575*sign));}c.coordinates=[...sides[0],...sides[1].reverse()];c.centerline=path.map(p=>({coordinates:f.geo(p[0],p[2]),station:p[0],elevation:p[1]}));c.entry={chainage:[438,449],railingOpening:true,surfaceLiftM:.035};c.finishPaint={redEnd:cycleFinish.redEnd,stopBar:cycleFinish.stopBar,tracedFrom:'icv-2025-comsa-2024',endsRoute:false};c.localBounds=[-136,448.49,Math.min(...path.map(p=>p[2]))-1.575,11.775];}
 if(isPaseo&&made.record.promenadeKiosk){const k=made.record.promenadeKiosk;features.push({id:'quiosco',label:k.label,kind:'kiosk',mode:'current',elevation:5.6,coordinates:k.coordinates,osmBuildingId:k.id,height:k.height,registration:k.registration});}
 const mainSurvey=made.record?.survey??{},supports=isPaseo?[]:(mainSurvey.preservedSupports||[]).map(q=>({id:q.osmNodeId,coordinates:q.coordinate,station:q.station,offsetSouth:q.offsetSouth,mode:'both',elevation:4.15,kind:q.station>=1170?'transition':'tripod',current:true}));
 for(let station=isPaseo?0:480;station<(isPaseo?480:1320);station+=30)if(!supports.some(q=>q.station===station))supports.push({id:'historic-'+station,coordinates:f.geo(station),station,mode:'historical',elevation:4.15,kind:station<360?'land-support':station<1170?'tripod':'transition',current:false});
 if(!isPaseo)for(const q of mainSurvey.sideSupports||[])supports.push({id:q.osmNodeId,coordinates:q.coordinate,station:q.station,offsetSouth:q.offsetSouth,mode:'both',elevation:3.4,kind:'auxiliary',current:true});supports.sort((a,b)=>a.station-b.station);
 const plan={schemaVersion:1,id:made.id,label:isPaseo?'Paseo del pantalán · recorrido y mirador':'Pantalán marítimo · apoyos y plataforma',axis:{origin:f.axis.origin,unit:f.u,originWorld:[f.origin.x,f.origin.z]},chainage:isPaseo?[-136,480]:[480,1656],components:features,supports,stops:Object.values(focuses).map(({target,bounds,point,position,...q})=>({...q,point:target.toArray(),bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}})),levels:isPaseo?[{id:'playa',label:'Acceso a nivel de playa',elevation:1.8},{id:'paseo',label:'Paseo principal',elevation:5.6},{id:'mirador',label:'Mirador',elevation:8.8}]:[{id:'mar',label:'Nivel del mar de visualización',elevation:.08},{id:'apoyo',label:'Encepados',elevation:4.15},{id:'plataforma',label:'Tablero histórico / plataforma',elevation:5.78}],profile:isPaseo?[-125,-30,367.29,467.29].map(s=>({s,elevation:level(s)})):[{s:480,elevation:5.78},{s:1320,elevation:5.78},{s:1592,elevation:5.78},{s:1652,elevation:5.8}],historicalDate:'1984–1987',currentAsOf:'2026-11-21',note:isPaseo?'Cotas y programa publicados por APV. Los tres grupos de pérgolas y sus quiebros se contrastan con los vuelos ICV 2024/2025 y la foto de obra acabada de COMSA. El ajuste transversal al paseo, apoyos y alturas individuales siguen siendo interpretativos. La altura publicada de 7–11 m no es una cota topográfica.':'El estado actual muestra sólo apoyos registrados y plataforma conservada. Los tableros continuos, cintas, máquinas y pasarela final pertenecen exclusivamente a la reconstrucción interpretativa de 1984–1987. No se modela una rehabilitación marítima futura como terminada.'};
 const bounds=focuses[prefix+'conjunto'].bounds.clone(),visit={focuses,overviewId:prefix+'conjunto',bounds,plan,periods:pantalanPeriods,regions:pantalanPeriods,sectionAvailable:false,selectFocus:id=>{state.selected=focuses[id]?id:null;repaint();return focuses[state.selected]||null;},setReadingMode:mode=>{state.readingMode=mode==='periods'?'periods':'realistic';repaint();return state.readingMode;},getState:()=>({...state}),getFocus:id=>focuses[id]||null,dispose:resources.dispose,stats:{...made.stats,modelVersion:'v31',guidedFocuses:Object.keys(focuses).length,texturesOwned:resources.textures.length,resourcesOwned:true},metadata:{primarySources:true,interpretiveGeometry:true,bathymetricSurvey:false,publicMarineAccess:false,historicalPhase:'1984–1987'},renderStops:isPaseo?['conjunto','pergolas','tolva','mirador','recorrido'].map(id=>prefix+id):['tripodes','plataforma','pilotes','cargador','tolvas'].map(id=>prefix+id)};
 made.visit=visit;made.plan=plan;made.focuses={...made.focuses,...focuses};made.point=focuses[visit.overviewId].target.clone();made.views={offset:focuses[visit.overviewId].offset,closeOffset:focuses[visit.overviewId].closeOffset};made.group.userData.visit=visit;made.group.userData.ownedResources=resources;made.dispose=resources.dispose;made.stats=visit.stats;repaint();return made;
}
export function createCoastPier({heightAt,project,records,data,pantalanPaseoVisit={},pantalanMaritimoVisit={}}){
 const record=id=>records?.[id]??records?.sites?.find(s=>s.id===id)??data?.sites?.find(s=>s.id===id),source=record('pantalan-maritimo')?.survey??(data?.preservedSupports?data:records?.preservedSupports?records:{axis:record('pantalan-paseo')?.axis}),f=makeFrame(source,project),group=new THREE.Group(),sites={},resources=createResources();group.name='Costa · Pantalán y paseo';
 for(const[id,make]of Object.entries({'pantalan-paseo':promenade,'pantalan-maritimo':maritime})){const site=record(id);if(!site)continue;const made=make({heightAt,project,site,data:source,f,resources});made.record=site;attachVisit(made,f,resources,id==='pantalan-paseo'?pantalanPaseoVisit:pantalanMaritimoVisit);sites[id]=made;group.add(made.group);}
 group.userData.ownedResources=resources;return {group,sites,resources,dispose:resources.dispose,stats:Object.fromEntries(Object.entries(sites).map(([id,s])=>[id,s.stats]))};
}
