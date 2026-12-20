import * as T from '../assets/vendor/three.core.js';

// Four botanically different cutouts. Foliage is arranged around a real
// branching skeleton. No camera-facing planes or download of photo assets.
let specimen;
function randomSeed(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
const n=192,uvRow=k=>[(k+.018)/4,.018,(k+.982)/4,.982];
function paint(){
 const random=randomSeed(29374),data=new Uint8ClampedArray(n*n*4*4);
 for(let i=0;i<4;i++){
  const pine=i===2,palm=i===3;
  function brush(x,y,a,len,r,c){
   const cosa=Math.cos(a),sina=Math.sin(a);
   const ex=Math.abs(cosa*len)+Math.abs(sina*r),ey=Math.abs(sina*len)+Math.abs(cosa*r);
   for(let v=Math.max(2,Math.floor(y-ey));v<Math.min(n-2,y+ey);v++)for(let u=Math.max(2,Math.floor(x-ex));u<Math.min(n-2,x+ex);u++){
    const dx=u-x,dy=v-y,l=(dx*cosa+dy*sina)/len,w=(dy*cosa-dx*sina)/r;
    if(l*l+w*w>1)continue;
    const j=4*(u+i*n+4*n*v);
    data[j]=c*(w>0?.97:1.04);data[j+1]=c;data[j+2]=c*.91;data[j+3]=255;
   }
  }
  if(palm){
   for(let a=1;a<44;a++)for(const side of [-1,1]){
    const v=a/45,l=(.23+.72*Math.sin(Math.PI*(.1+v*.85)))*(.8+random()*.23);
    const x=side*79*l,y=23*l+19*v;
    brush(n*.5+x*.5,5+v*153+y*.5,Math.atan2(y,x),Math.hypot(x,y)*.52,2+random(),149+random()*84);
   }
   brush(n*.5,n*.5,Math.PI*.5,92,3.8,218);
  }else{
   for(let j=0;j<175;j++){
    const angle=random()*6.283,l=Math.sqrt(random()),r=(63+Math.sin(angle*5+i)*6+random()*9)*l;
    const x=n*.5+Math.cos(angle)*r,y=n*.5+Math.sin(angle)*r*(pine?.79:.98);
    const light=124+random()*83+l*13+Math.sin(angle)*15;
    brush(x,y,angle,12,pine?5:9,light*.82);
    for(let k=0;k<23;k++){
     const a=angle+(random()-.5)*5.5,d=random()*16;
     brush(x+Math.cos(a)*d,y+Math.sin(a)*d,a,3+random()*(pine?6:3),pine?1.2:1.9+random()*1.7,light+random()*43);
    }
   }
  }
 }
 return new Uint8Array(data.buffer);
}
export function leafPrint(){
 if(!specimen){
  specimen=new T.DataTexture(paint(),n*4,n);
  specimen.name='Vegetación · hoja, acícula y palma';
  specimen.generateMipmaps=true;specimen.anisotropy=2;
  specimen.minFilter=T.LinearMipmapLinearFilter;specimen.magFilter=T.LinearFilter;
  specimen.needsUpdate=true;
 }
 return specimen.clone();
}

const combine=(a,b,f)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f];
export function orchard(batches){
 const pos=[],tint=[],norm=[],uv=[],ix=[],c=new T.Color(),up=new T.Vector3();
 function leaf(a,b,d,e,id,color,light,dx,dz,ny=1,v0=.018,v1=.982){
  const k=pos.length/3,cell=uvRow(id);
  c.set(color).multiplyScalar(light);
  up.set(dx,ny,dz).normalize();
  for(const p of [a,b,d,e]){
   pos.push(...p);tint.push(c.r,c.g,c.b);norm.push(up.x,up.y,up.z);
  }
  uv.push(cell[0],v0,cell[2],v0,cell[2],v1,cell[0],v1);
  // Both faces share the outward crown normal. Flipping the lighting for
  // a back face would expose the internal planes as dark seams.
  ix.push(k,k+1,k+2,k,k+2,k+3,k+2,k+1,k,k+3,k+2,k);
 }
 function tree({i,p,base,h,r,kind,cylinder,beam,density}){
  if(!(r>.035&&h>.8))return;
  const {x,z}=p,palm=kind==='palm',pine=kind==='pine';
  const random=randomSeed(Math.imul(i+1,428057)+Math.round(x*20+z*13));
  if(kind==='cypress'||kind==='columnar'){
   // An upright crown, carried almost down to the foot of the tree.
   // Staggering the panels avoids a hard silhouette at the base of each tier.
   const rot=random()*6.28,n=density||38;
   const trunk=Math.min(.163,r*.22,h*.017);
   cylinder('wood',x,base+.399*h,z,.29*trunk,trunk,.798*h,'#817562',8);
   for(let j=0;j<n;j++){
    const a=rot+j*2.399963,c=Math.cos(a),s=Math.sin(a),t=(j+.06)/n;
    const shape=Math.min(1,Math.sqrt(.35+t*6))*(1-.53*t-.156*t*t);
    const height=h*(.177+t*.763),d=r*shape*(.29+random()*.23)*(j%6?.99:.3);
    const breadth=r*shape*(.51+random()*.145),depth=Math.min(height-h*.084,h*(.17+.05*random()),h-height);
    const k=j%4,col=['#415c3e','#3f603a','#58734c','#456e49'][k],shade=.97+random()*.23;
    const pt=[x+c*d,base+height,z+s*d];
    for(let b=0;b<2;b++){
     const dir=b?[c*breadth*.86,0,s*breadth*.86]:[s*breadth,0,-c*breadth];
     const rise=[c*r*.073,depth,s*r*.073];
     const left=combine(pt,dir,-1),right=combine(pt,dir,1);
     leaf(combine(left,rise,-1),combine(right,rise,-1),combine(right,rise,1),combine(left,rise,1),2,col,shade,c,s,.48+t);
    }
   }
   return;
  }
  if(palm){
   const H=h*.835,trunk=Math.min(.23,.13+r*.025);
   cylinder('wood',x,base+H*.5,z,trunk*.78,trunk,H,'#92785a',8);
   cylinder('wood',x,base+H*.975,z,trunk*1.41,trunk*.82,H*.11,'#746549',9);
   // The leaflets continue along the same bent rachis. The upright spears
   // are shorter, the lower crown droops and its older tips are less green.
   for(let j=0;j<27;j++){
    const a=2.399963*j+i*.45,c=Math.cos(a),s=Math.sin(a),l=r*(.785+.265*random())*(j<6?.54:j>22?.69:1);
    const arc=j<6?.144:j<17?.098:.051,drop=(j<6?.061:j<17?.162:j<23?.254:.314)*(.9+.2*random());
    const tilt=(random()-.5)*.49;
    const point=(t,d)=>[x+c*l*t-s*d,base+H+h*(arc*Math.sin(t*2.7)+.089*t-drop*t*t)+d*tilt,z+s*l*t+c*d];
    const w=Math.min(r*.24,.334+random()*.167),hue=j>23?'#91804d':['#6e9051','#839963','#527442','#86a059','#6a7c43'][j%5];
    for(let k=0;k<4;k++){
     const t=k*.25,u=t+.25,v=1.09-.172*t,q=1.09-.172*u;
     leaf(point(t,-w*v),point(t,w*v),point(u,w*q),point(u,-w*q),3,hue,
       (.91+.31*u)*(j<6?1.13:j<17?1.03:.91),c,s,1.4-t,.018+.964*t,.018+.964*u);
    }
   }
   return;
  }
  const olive=kind==='olive';
  const trunk=Math.min(.351,h*(olive?.037:.022)+.026,r*.19),join=h*(pine?.61:olive?.376:.48);
  cylinder('wood',x,base+join*.57,z,trunk*.61,trunk,join*1.14,'#89775e',9);
  const wood=[x,base+join,z],colour=pine?['#64804d','#648556','#526d4d']:olive?['#869064','#8a946e','#677953','#728366']:['#7c984e','#748e44','#81a34d','#84a263','#628849'];
  const count=density||(pine?30:24);
  for(let j=0;j<count;j++){
   const a=i*.76+2.399963*j,c=Math.cos(a),s=Math.sin(a),v=(j+.37)/count;
   const band=Math.sqrt(1-(2*v-1)**2),d=r*(.54+.17*random())*band*(j%5===0?.34:1);
   const cy=base+h*((pine?.69:olive?.49:.53)+v*(pine?.231:olive?.395:.37)),pt=[x+c*d,cy,z+s*d];
   const wide=Math.min(r*(.43+.094*random()),(1.19*r-d)*.91),depth=Math.min(pine?h*.124:h*.184,wide*1.49);
   if(j%5===0||j===3||j===9||j===13||j===21){
    const R=Math.max(d,r*.28);
    beam('wood',wood,[x+c*R,cy,z+s*R],trunk*.51,trunk*.48,'#89755a');
   }
   const shade=(.72+.35*v)*(.86+.24*random()),col=colour[(i+7*j)%colour.length];
   for(let k=0;k<3;k++){
    const ang=a+k*1.64,dir=[Math.cos(ang)*wide,0,Math.sin(ang)*wide],rise=k===2?[-Math.sin(ang)*wide*.85,depth*.23,Math.cos(ang)*wide*.85]:[c*wide*.07,depth,s*wide*.07];
    const left=combine(pt,dir,-1),right=combine(pt,dir,1);
    leaf(combine(left,rise,-1),combine(right,rise,-1),combine(right,rise,1),combine(left,rise,1),pine?2:j%2,col,shade,c,s,.55+v);
   }
  }
 }
 // Clipped bushes and spillers in planters have an oblong crown without
 // the woody skeleton of street trees. Keep all leaves in local metres.
 function shrub({x=0,y=0,z=0,rx,ry,rz,count=19,seed=1,colours=['#6f8c46','#7a964c','#506b3d'],spill=0}){
  const random=randomSeed(1973+seed*179);
  for(let i=0;i<count;i++){
   const a=2.399963*i+seed,c=Math.cos(a),s=Math.sin(a),l=i%5===0?.34:.59+.21*random();
   const v=(.23+random()*.66)*Math.sqrt(1-l*l);
   const p=[x+rx*c*l,y+ry*(v-.34)-spill*l*l,z+rz*s*l];
   const shade=(.73+.34*v)*(.89+.212*random()),col=colours[i%colours.length];
   for(let j=0;j<3;j++){
    const ang=a+j*1.73,dx=rx*Math.cos(ang)*.39,dz=rz*Math.sin(ang)*.39;
    const ex=-rx*Math.sin(ang),ez=rz*Math.cos(ang);
    const A=j===2?[ex*.54,ry*.12,ez*.54]:[ex*.048,ry*(.68+random()*.157),ez*.048];
    const left=combine(p,[dx,0,dz],-1),right=combine(p,[dx,0,dz],1);
    leaf(combine(left,A,-1),combine(right,A,-1),combine(right,A,1),combine(left,A,1),i%2,col,shade,c,s,.74+v);
   }
  }
 }
 function emit(){
  if(!pos.length)return;
  const geo=new T.BufferGeometry();
  for(const [k,a,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',tint,3]])geo.setAttribute(k,new T.Float32BufferAttribute(a,size));
  geo.setIndex(ix);batches.set('leaf-crown',[geo]);
 }
 return {tree,emit,shrub};
}
