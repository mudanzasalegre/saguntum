import {Color,ShapeUtils,Vector2} from '../assets/vendor/three.core.js';

// The ICV 2025 sheets show an orange hipped roof in the Palancia crop and
// paired translucent strips on a warehouse. Pitch, glazing and kerb heights
// interpret those traces. No new building or cadastral plan point is added.
export const riberaFarm='cat-46222A03300172_part1-0';
const warehouse='cat-8437328YJ3983S_part2-0';

function axes(outer){
  let max=0,dx=0,dz=0;
  for(let i=0;i<outer.length;i++){
    const a=outer[i],b=outer[(i+1)%outer.length],x=b[0]-a[0],z=b[1]-a[1],d=x*x+z*z;
    if(d>max){max=d;dx=x;dz=z;}
  }
  if(!max)return null;
  const scale=(dz<0?-1:1)/Math.sqrt(max),sx=dx*scale,sz=dz*scale;
  const along=p=>p[0]*sx+p[1]*sz,across=p=>p[0]*sz-p[1]*sx;
  const X=outer.map(across),Z=outer.map(along),x=Math.min(...X),z=Math.min(...Z);
  return {u:p=>across(p)-x,v:p=>along(p)-z,w:Math.max(...X)-x,h:Math.max(...Z)-z,
    point:(u,v)=>[sz*(x+u)+sx*(z+v),-sx*(x+u)+sz*(z+v)]};
}

function clip(poly,distance){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],da=distance(a),db=distance(b);
    if(da>=0)out.push(a);
    if(da*db<0){
      const t=da/(da-db);
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
  }
  return out;
}
export function hippedFarm(outer,roof,ground,face){
  const frame=axes(outer);
  if(!frame||Math.abs(frame.w-12)>1||Math.abs(frame.h-20)>1)return null;
  const {u,v,w,h}=frame,span=w*.5,fall=Math.min(1.37,(roof-ground)*.21),base=roof-fall;
  const planes=[p=>u(p),p=>w-u(p),p=>v(p)*1.24,p=>(h-v(p))*1.24];
  const lid=new Color('#bb6745');
  const at=p=>base+Math.max(0,Math.min(span,...planes.map(f=>f(p))))*fall/span;
  // Split each cadastral triangle between four planes. This keeps small
  // deviations from a perfect rectangle on both long sides of the house.
  for(const tri of ShapeUtils.triangulateShape(outer.map(p=>new Vector2(...p)),[])){
    for(const plane of planes){
      let poly=tri.map(i=>outer[i]);
      for(const other of planes)if(plane!==other)poly=clip(poly,p=>other(p)-plane(p));
      if(poly.length>=3)face(poly,poly.map(at),5,lid);
    }
  }
  return {at,crest:null,rim:false,deck:base,surface:5};
}

// Coordinates below are distances in the axes of the longest wall. Refit
// the two axes in each engine so Atlas reprojection never shifts the lights.
export function roofLights(id,outer,cover,face){
  if(id!==warehouse)return 0;
  const f=axes(outer);
  if(!f||Math.abs(f.w-32.5)>1.5||Math.abs(f.h-47.6)>1.5)return 0;
  const {point,w}=f;
  function inset(lo,hi,n,s,lift,colour){
    const points=[point(lo,n),point(hi,n),point(hi,s),point(lo,s)];
    face(points,points.map(p=>cover.at(p)+lift),4,colour,-3);
  }
  const curb=new Color('#66675d'),pane=new Color('#a6babb'),frame=new Color('#dbd5c3');
  for(let k=0;k<4;k++){
    const z=2.2+5.33*k;
    for(const side of [0,1]){
      const left=side?w*.5+.7:(k===3?1.9:1.55),right=side?(k===3?w-2.1:w-1.55):w*.5-.7;
      const lo=k===3&&side?left+4:left,hi=k===3&&!side?right-4:right;
      inset(lo-.13,hi+.13,z-.13,z+2.35,.052,curb);
      inset(lo,hi,z,z+2.2,.09,pane);
      for(const edge of [z,z+2.2])inset(lo-.05,hi+.05,edge-.054,edge+.054,.126,frame);
      const n=Math.round((hi-lo)/2.12);
      for(let j=0;j<=n;j++){
        const at=lo+(hi-lo)*j/n;
        inset(at-.045,at+.045,z,z+2.2,.125,frame);
      }
    }
  }
  return 8;
}
