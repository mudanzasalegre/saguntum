import * as T from '../assets/vendor/three.core.js';

// AA-013_02, scale bar: track centre +0.09 m to the right of the paper axis,
// lower oblique walls and a patch of visible treads on the left of the sheet.
// Their shape and position are referenced; heights interpolate sections A/B.
// Do not extrapolate a symmetric staircase or an open circulation route.
export const PRE_REFORM_CROWN=Object.freeze({
 datum:'Almagro AA-013_02, 07, 08; x>0 to the right of the drawing',
 start:30.36,end:34.39,
 left:Object.freeze([[-2.65,30.36],[-3.40,34.39]].map(Object.freeze)),
 axis:Object.freeze([[.13,30.36],[.55,34.39]].map(Object.freeze)),
 right:Object.freeze([[3.06,30.36],[3.64,34.39]].map(Object.freeze)),
 treads:Object.freeze([30.36,31.06,31.79,32.68,33.53,34.39]),
 cap:15.10,physicalAccess:false
});
function along(e,z){
 const [a,b]=e;
 return T.MathUtils.lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]));
}
export function legacyCrownGap(r){
 if(r<PRE_REFORM_CROWN.start||r>PRE_REFORM_CROWN.end+.75)return null;
 // Leave the surveyed access separate from the generic radial divisions.
 const l=along(PRE_REFORM_CROWN.left,T.MathUtils.clamp(r,PRE_REFORM_CROWN.start,PRE_REFORM_CROWN.end));
 const u=along(PRE_REFORM_CROWN.right,T.MathUtils.clamp(r,PRE_REFORM_CROWN.start,PRE_REFORM_CROWN.end));
 return [Math.acos(u/r),Math.acos(l/r)];
}
function batch(){return {p:[],c:[]};}
function quad(b,a,c,d,e,t=1){
 b.p.push(...a,...c,...d,...a,...d,...e);for(let i=0;i<6;i++)b.c.push(t,t,t);
}
function wall(b,[a,z],[u,v],width,low,top){
 const dx=u-a,dz=v-z,len=Math.hypot(dx,dz),nx=-dz/len*width,nz=dx/len*width;
 const q=(x,t,h)=>[x,h,t];
 const h0=low(z),h1=low(v),t0=top(z),t1=top(v);
 const A=q(a,z,h0),B=q(u,v,h1),C=q(u+nx,v+nz,h1),D=q(a+nx,z+nz,h0),
 E=q(a,z,t0),F=q(u,v,t1),G=q(u+nx,v+nz,t1),H=q(a+nx,z+nz,t0);
 quad(b,A,B,F,E,.92);quad(b,B,C,G,F,.89);quad(b,C,D,H,G,.96);
 quad(b,D,A,E,H,.9);quad(b,E,F,G,H,1);
}
// Weathered stone appearance from the documented pre-reform photos. This
// is a small periodic material, not a tracing or inventory of the blocks.
function stoneFinish(coursed) {
 const size=256,n=size*size*4,pixels=new Uint8Array(n),rows=7;
 const noise=(x,z,k)=>{const a=Math.sin(x*63.841+z*117.431+k*13.631)*43687.75;return a-Math.floor(a);};
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const row=Math.min(rows-1,Math.floor(z*rows/size)),h=size/rows;
  const drift=Math.sin(x/size*Math.PI*4+row*.86)*1.25;
  const t=(z+drift+size)%size,rz=(t%h);
  const x1=(x+size*(.35+.27*noise(row,4,91)))%size,count=4+Math.floor(noise(row,11,17)*3);
  const side=size/count,rx=x1%side,block=Math.floor(x1/side);
  const strength=coursed?1:.18;
  const mortar=(Math.min(rz,h-rz)<1.40||Math.min(rx,side-rx)<1.38)&&noise(x,z,24)>.11;
  const fine=(noise(x,z,8)-.5)*22,grain=(noise(Math.floor(x/4),Math.floor(z/6),2)-.5)*16;
  const detail=strength*((noise(block,row,0)-.5)*21+(mortar?-30:0));
  const k=4*(z*size+x),v=Math.round(204+fine+grain+detail);
  pixels[k]=v;pixels[k+1]=v-3;pixels[k+2]=v-9;pixels[k+3]=255;
 }
 const tex=new T.DataTexture(pixels,size,size,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
function mesh(b,color,name){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.computeVertexNormals();
 const pos=g.attributes.position,ns=g.attributes.normal,uv=[];
 const walls=name.startsWith('retornos'),scale=walls?2.45:1.75;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  if(Math.abs(ns.getY(i))>.65)uv.push(x/scale,z/scale);
  else uv.push((Math.abs(ns.getX(i))>Math.abs(ns.getZ(i))?z:x)/scale,y/scale);
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const map=stoneFinish(walls);
 const material=new T.MeshStandardMaterial({color,roughness:1,map,bumpMap:map,bumpScale:walls?.023:.012,vertexColors:true,side:T.DoubleSide});
 material.addEventListener('dispose',()=>map.dispose());
 const m=new T.Mesh(g,material);
 m.name='Teatro anterior a 1990 · '+name;m.castShadow=true;m.receiveShadow=true;
 m.userData={historicalEra:'before-1990',physicalAccess:false,provisionalElevation:true};
 return m;
}
export function createPreReformTheatreCrown({grade}){
 const g=new T.Group();g.name='Teatro anterior a 1990 · encuentro alto del eje A–B';
 const {left,axis,right,treads,start,end,cap}=PRE_REFORM_CROWN;
 const stair=batch(),bed=batch(),sides=batch();
 const level=z=>Math.min(cap,grade(z)+.16);
 for(let i=1;i<treads.length;i++){
  const z0=treads[i-1],z1=treads[i],y=level((z0+z1)/2);
  const x0=along(left,z0)+.16,x1=along(left,z1)+.16,a0=along(axis,z0)-.16,a1=along(axis,z1)-.16;
  quad(stair,[x0,y,z0],[x1,y,z1],[a1,y,z1],[a0,y,z0],.92+i*.013);
  const foot=i===1?level(z0)-.06:level((treads[i-2]+z0)/2);
  quad(stair,[x0,foot,z0],[x0,y,z0],[a0,y,z0],[a0,foot,z0],.89);
  const r0=along(right,z0)-.16,r1=along(right,z1)-.16;
  // The unmarked opposing lane stays sloped; no evidence for identical
  // treads on both sides. Enough relief to read the drawing, not usable stairs.
  quad(bed,[a0+.21,level(z0),z0],[a1+.21,level(z1),z1],[r1,level(z1),z1],[r0,level(z0),z0],.92);
 }
 wall(sides,left[0],left[1],.32,z=>grade(z)-.31,z=>level(z)+.64);
 wall(sides,right[1],right[0],.36,z=>grade(z)-.31,z=>level(z)+.89);
 wall(sides,axis[0],axis[1],.30,z=>grade(z)-.19,z=>level(z)+.31);
 // Two short surviving cheeks marked on the outer contour of the plan.
 // Do not join them with an invented roof or build a full vaulted access.
 for(const side of [-1,1]){
  const off=side<0?-1.42:.98;
  wall(sides,[off,36.73],[off+.08*side,38.93],.56,z=>grade(z)-.27,z=>grade(z)+.83);
 }
 g.add(mesh(stair,'#aaa28f','escalones visibles en el plano del acceso alto'),
   mesh(bed,'#9b937e','banda opuesta · plano sin peldaños interpretados'),
   mesh(sides,'#99917c','retornos y machones sin cubierta supuesta'));
 g.userData={historicalEra:'before-1990',surveyedPlanNotHeights:true,physicalAccess:false};
 return g;
}
