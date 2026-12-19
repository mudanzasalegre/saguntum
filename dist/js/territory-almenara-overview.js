import * as THREE from 'three';
import {ALMENARA_SPEC} from './castle-almenara.js';
import {castleForumCoordinates} from './castle-ground.js';

const edge=[[-.2762835,39.676263],[-.2762459,39.6761567]],source='733215258';
const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const proxy=p=>p.source===source&&(
 equal(p.ends[0],edge[0])&&equal(p.ends[1],edge[1])||
 equal(p.ends[0],edge[1])&&equal(p.ends[1],edge[0])
);

// Simplified exterior of the documented entrance body from both sides.
// Levels, passage rules and fine vault/stone reading belong to the full visit.
// These dimensions read that
// model's photographic estimates, not an independently surveyed elevation.
export function almenaraOverview({wall,frame,atlasProject,heightAt}){
 const replaced=wall.filter(proxy);
 if(replaced.length!==2)return null;
 const g=ALMENARA_SPEC,centre=atlasProject(...g.coordinate),c=Math.cos(g.yaw),s=Math.sin(g.yaw);
 const det=frame.a*frame.d-frame.b*frame.c,half=g.frontWidth/2,thickness=g.facadeThickness;
 const world=(u,y,v)=>{
  const p=frame.world(centre.x+u*c+v*s,centre.z-u*s+v*c);
  return [p.x,y,p.z];
 };
 const local=(x,z)=>{
  x-=frame.tx;z-=frame.tz;
  const p=(frame.d*x-frame.b*z)/det-centre.x,q=(-frame.c*x+frame.a*z)/det-centre.z;
  return [p*c-q*s,p*s+q*c];
 };
 const levels=castleForumCoordinates.slice(1).map(ll=>{
  const p=atlasProject(...ll),q=frame.world(p.x,p.z);return heightAt(q.x,q.z);
 }).sort((a,b)=>a-b);
 // Exactly the authored Almenara datum, without constructing/applying the
 // finished relief or doing any work on the old walkable ground.
 const base=Math.round(levels[1]*2)/2+2.20+.105;
 const pos=[],rgb=[],wallColor=new THREE.Color(0xc2a981),stone=new THREE.Color(0xc5b396);
 function tri(a,b,c,k){pos.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(k.r,k.g,k.b);}
 function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k);}
 // Keep the outside ends of the two identified proxy prisms, with their
 // original top/bottom and plan planes. No other low wall is resampled.
 function clip(poly,limit,sign){
  const keep=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],la=(a[0]-limit)*sign,lb=(b[0]-limit)*sign;
   if(la>=0)keep.push(a);
   if((la>0&&lb<0)||(la<0&&lb>0)){const t=la/(la-lb);keep.push([limit,a[1]+(b[1]-a[1])*t]);}
  }
  return keep;
 }
 for(const p of replaced){
  const pc=Math.cos(p.yaw),ps=Math.sin(p.yaw);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
   local(p.x+pc*u*p.w/2+ps*v*p.d/2,p.z-ps*u*p.w/2+pc*v*p.d/2)
  );
  for(const [limit,sign] of [[-half,-1],[half,1]]){
   const poly=clip(corners,limit,sign);if(poly.length<3)continue;
   const layers=[p.y-p.h/2,p.y+p.h/2].map(y=>poly.map(([u,v])=>world(u,y,v)));
   const [lo,hi]=layers;
   for(let i=1;i<poly.length-1;i++){tri(lo[0],lo[i],lo[i+1],wallColor);tri(hi[0],hi[i+1],hi[i],wallColor);}
   for(let i=0;i<poly.length;i++){const j=(i+1)%poly.length;quad(lo[i],hi[i],hi[j],lo[j],wallColor);}
  }
 }
 const r=g.width*.5,rise=2.15,spring=g.height-rise,R=(rise*rise+r*r)/(2*r),q=R-r,peak=Math.acos(q/R);
 const arch=[];
 for(const sign of [-1,1])for(let i=0;i<=5;i++){
  const t=(sign<0?i:5-i)*peak/5;
  if(sign>0&&i===0)continue;
  arch.push([sign*(R*Math.cos(t)-q),spring+R*Math.sin(t)]);
 }
 // Sparse samples from the extant irregular crest in buildAlmenara. No
 // invented crenellations, blind disks, floor, vault or entrance motion.
 const crest=[[-half,g.top-1.05],[-3.1,g.top-.65],[-1.7,g.top-.34],[-.79,g.top-.05],
  [.02,g.top+.11],[.62,g.top-.14],[1.50,g.top-.43],[2.53,g.top-.66],[half,g.top-.57]];
 const outline=[[-half,-3],[-r,-3],...arch,[r,-3],[half,-3],...crest.reverse()];
 const faces=THREE.ShapeUtils.triangulateShape(outline.map(p=>new THREE.Vector2(...p)),[]);
 const [rear,front]=[-thickness,0].map(v=>outline.map(([u,y])=>world(u,base+y,v)));
 for(const [a,b,c0] of faces){
  tri(front[a],front[b],front[c0],stone);
  tri(rear[a],rear[c0],rear[b],stone);
 }
 for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;quad(rear[i],rear[j],front[j],front[i],stone);}
 // The same mapped chamber must replace the generic building as a whole,
 // not just be hidden behind its western screen. The far level is the
 // photographed lower segmented exit. All elevations are the interpreted
 // values of buildAlmenara, not new surveyed or inferred hidden rooms.
 const left=-half,right=half-.26,east=-g.depth,inlet=-thickness,outlet=east+.66,bodyTop=g.height+.46;
 const body=(u,y,v)=>world(u,base+y,v),shell=new THREE.Color(0xb9a88e),interior=new THREE.Color(0x95816a);
 for(const u of [left,right])quad(body(u,-3,inlet),body(u,bodyTop,inlet),body(u,bodyTop,east),body(u,-3,east),shell);
 quad(body(left,bodyTop,inlet),body(right,bodyTop,inlet),body(right,bodyTop,east),body(left,bodyTop,east),shell);
 for(const u of [-r,r])quad(body(u,-3,inlet),body(u,spring,inlet),body(u,spring-.18,outlet),body(u,-3,outlet),interior);
 // The passage remains optically open. This is the simplification of the
 // already-modelled crown, with no change to the flooring or the access.
 for(let i=1;i<arch.length;i++){
  const [a,y]=arch[i-1],[b,z]=arch[i];
  quad(body(a,y,inlet),body(b,z,inlet),body(b,z-.18,outlet),body(a,y-.18,outlet),interior);
 }
 const rearCentre=-.12,rr=2.72/2,riseRear=.57,
  radiusRear=(rr*rr+riseRear*riseRear)/(2*riseRear),
  floorProfile=g.floorRise,rearHeight=3.25,
  rearCrownY=floorProfile+rearHeight,rearCy=rearCrownY-radiusRear,
  rearArch=Array.from({length:7},(_,i)=>{
   const u=rr*(i/3-1);
   return [rearCentre+u,rearCy+Math.sqrt(radiusRear*radiusRear-u*u)];
  });
 const eastern=[[left,-3],[rearCentre-rr,-3],...rearArch,[rearCentre+rr,-3],[right,-3],[right,bodyTop],[left,bodyTop]];
 const triangles=THREE.ShapeUtils.triangulateShape(eastern.map(p=>new THREE.Vector2(...p)),[]);
 const [outside,inside]=[east,outlet].map(v=>eastern.map(([u,y])=>body(u,y,v)));
 for(const [a,b,c0] of triangles){
  tri(outside[a],outside[c0],outside[b],shell);
  tri(inside[a],inside[b],inside[c0],interior);
 }
 // Outer joins are closed by the chamber walls and terrace. Join the two
 // faces only around the arch; omit extraneous hidden coplanar faces.
 for(let i=1;i<9;i++)quad(outside[i],outside[i+1],inside[i+1],inside[i],interior);
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
 const frontMesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.88}));
 frontMesh.name='Puerta de Almenara · pantalla de reserva';
 return {remaining:wall.filter(p=>!proxy(p)),front:frontMesh,visualIds:['osm-733215255']};
}
