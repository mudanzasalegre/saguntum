// Canal de la Lonja, Platja del Port. Surveyed extent from Aigües de
// Sagunt, April 2022. Terrain = LiDAR-PNOA-cob3 2023 / SCNE, CC BY 4.0.
// Dry-bank limits checked on ICV 2025, CC BY 4.0 Generalitat Valenciana.
// No permanent water plane, new outlet, drainage simulation or beach access.
import {decodeDelta,applyDeltaGrids,projectDelta} from './ciudad-delta.js';
import {BufferAttribute} from '../assets/vendor/three.core.js';
import {utmToAtlas} from './territory-coordinates.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';

const end=103.387;
const extent=[9234,1418,9351,1485];
let channel=null,job;
function decode(d){
  if(d?.v!==1||d.rows!==53||d.cols!==167||d.t0!==-18.75||d.step!==.625||
     d.h?.length!==d.rows*d.cols||d.bounds?.length!==22||d.pose?.length!==3||
     !d.pose.every(Number.isFinite)||!Array.isArray(d.tufts))return null;
  const [x,z,r]=d.pose;
  if(Math.abs(x-9243)>.9||Math.abs(z-1437)>.9||Math.abs(r-.334)>.01)return null;
  if(!d.bounds.every(v=>v?.length===2&&v[0]>=-15&&v[0]<0&&v[1]>0&&v[1]<=10))return null;
  const h=new Int16Array(d.h.length);
  for(let i=0;i<d.h.length;i++){
    const cm=d.h[i]+(i%d.cols?h[i-1]:0);
    if(!Number.isInteger(cm)||cm<12||cm>625)return null;
    h[i]=cm;
  }
  if(!d.tufts.every(p=>p.length===3&&p.every(Number.isFinite)&&
     p[0]>0&&p[0]<10339&&p[1]>-1500&&p[1]<1000&&p[2]>0&&p[2]<100))return null;
  return {...d,field:decodeDelta(d.field),h,x,z,a:Math.cos(r),b:Math.sin(r)};
}
export function prepareLonja(){
  if(!job)job=(async()=>{
    const r=await fetch(new URL('../assets/territory/ciudad/lonja.bin',import.meta.url));
    if(!r.ok)throw Error('HTTP '+r.status);
    channel=decode(await decodeAtlasPayload(r));
    if(!channel)throw Error('Serie de cotas incompatible');
    return true;
  })().catch(error=>{
    console.warn('Se conserva el relieve general de la playa',error);return false;
  });
  return job;
}
const mix=(a,b,t)=>a+(b-a)*t;
function fraction(s,t){
  if(s<=.1||s>=end||t<=-18.75||t>=13.75)return 0;
  const i=Math.min(20,Math.floor(s/5)),u=(s-i*5)/(i<20?5:end-100);
  const a=channel.bounds[i],b=channel.bounds[i+1];
  const extra=Math.max(0,Math.min(3.75,(s-.2)/3.2,(end-s)*.5));
  const w=Math.min((s-.1)/2.8,(end-s)/2.3,(t-mix(a[0],b[0],u)+extra)/(2.3+extra),
    (mix(a[1],b[1],u)+extra-t)/(2.3+extra));
  return w<=0?0:w>=1?1:w*w*(3-2*w);
}
function surface(s,t){
  const {h,step,t0,cols}=channel;
  const u=s/step,v=(t-t0)/step;
  const i=Math.floor(u),j=Math.floor(v),k=cols*j+i;
  return .01*mix(mix(h[k],h[k+1],u-i),mix(h[k+cols],h[k+cols+1],u-i),v-j);
}
function crop(project){
  let [minX,minZ,maxX,maxZ]=extent;
  if(project){
    const corners=[minX,maxX].flatMap(x=>[minZ,maxZ].map(z=>project(...utmToAtlas(x,z))));
    minX=Math.min(...corners.map(p=>p.x));maxX=Math.max(...corners.map(p=>p.x));
    minZ=Math.min(...corners.map(p=>p.z));maxZ=Math.max(...corners.map(p=>p.z));
  }
  return {minX,minZ,maxX,maxZ,step:.81};
}
// For the regional terrain generator. The original triangulator keeps the
// unrefined neighbouring cells, samples and joins intact.
export function lonjaDetail(project){
  return channel?[crop(project)]:[];
}
export const deltaGrids=grids=>applyDeltaGrids(grids,channel?.field);
export const deltaGrade=(original,project,toUtm)=>projectDelta(original,channel?.field,project,toUtm);
export function lonjaGrade(original,project,toUtm){
  if(project&&toUtm)original=deltaGrade(original,project,toUtm);
  if(!channel)return original;
  const box=crop(project);
  const {x:X,z:Z,a,b}=channel;
  return (x,z)=>{
    const y=original(x,z);
    if(x<box.minX||x>box.maxX||z<box.minZ||z>box.maxZ)return y;
    const p=toUtm?toUtm(x,z):null;
    const dx=(p?p.x:x)-X,dz=(p?p.z:z)-Z;
    const s=a*dx+b*dz,t=a*dz-b*dx,w=fraction(s,t);
    return w?mix(y,surface(s,t),w):y;
  };
}

// A single regular 600 m terrain tile encloses the surveyed ground. In the
// close and intermediate levels refine only this interior rectangle. Share
// every existing corner, preserve the skirt, and keep edge heights collinear.
export function refineLonja(g,x,z,w,h,div,heightAt){
  const [left,top,right,bottom]=extent;
  if(!channel||div<24||x>left||z>top||x+w<right||z+h<bottom)return;
  const nx=Math.ceil((w/div)/(div>=60?.81:1.22));
  const nz=Math.ceil((h/div)/(div>=60?.81:1.22));
  if(nx<2||nz<2)return;
  const i0=Math.floor((left-x)/w*div),i1=Math.ceil((right-x)/w*div);
  const j0=Math.floor((top-z)/h*div),j1=Math.ceil((bottom-z)/h*div);
  const cols=(i1-i0)*nx+1,rows=(j1-j0)*nz+1;
  const position=g.attributes.position,uv=g.attributes.uv,index=g.index;
  if(!index||!position||!uv||index.count<6*div*div||i0<1||j0<1||i1>=div||j1>=div)return;
  const starts=position.count,extra=cols*rows-(i1-i0+1)*(j1-j0+1);
  const P=new Float32Array(3*(starts+extra)),U=new Float32Array(2*(starts+extra));
  P.set(position.array);U.set(uv.array);
  const grid=new Uint32Array(cols*rows);
  let count=starts;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=i0+Math.floor(i/nx),b=j0+Math.floor(j/nz),base=a+b*(div+1);
    const r=i%nx/nx,t=j%nz/nz;
    if(!r&&!t){grid[i+j*cols]=base;continue;}
    const X=x+w*(i0+i/nx)/div,Z=z+h*(j0+j/nz)/div;
    const edgeX=i===0||i===cols-1,edgeZ=j===0||j===rows-1;
    const y=edgeX?mix(P[base*3+1],P[(base+div+1)*3+1],t):
      edgeZ?mix(P[base*3+1],P[(base+1)*3+1],r):heightAt(X,Z);
    grid[i+j*cols]=count;
    P[3*count]=X;P[3*count+1]=y;P[3*count+2]=Z;
    U[2*count]=mix(U[2*base],U[2*base+2],r);
    U[2*count+1]=mix(U[2*base+1],U[2*(base+div+1)+1],t);
    count++;
  }
  const len=index.count+6*((cols-1)*(rows-1)-(i1-i0)*(j1-j0));
  const faces=count<65535?new Uint16Array(len):new Uint32Array(len);
  let at=0,prev=0;
  for(let j=j0;j<j1;j++){
    const limit=6*(j*div+i0);
    faces.set(index.array.subarray(prev,limit),at);
    at+=limit-prev;prev=limit+6*(i1-i0);
  }
  faces.set(index.array.subarray(prev),at);at+=index.count-prev;
  for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    const k=j*cols+i;
    faces[at++]=grid[k];faces[at++]=grid[k+cols];faces[at++]=grid[k+1];
    faces[at++]=grid[k+1];faces[at++]=grid[k+cols];faces[at++]=grid[k+cols+1];
  }
  g.setAttribute('position',new BufferAttribute(P,3));g.setAttribute('uv',new BufferAttribute(U,2));
  g.setIndex(new BufferAttribute(faces,1));g.deleteAttribute('normal');
  g.computeVertexNormals();g.computeBoundingSphere();
  g.userData.lonja={extra,triangles:(cols-1)*(rows-1)*2};
}

// Reuse the beach material, instancing, wind and mobile thinning. Replace
// the inferred pockets within the surveyed banks by class-3 patches. Using
// the original projected basis also keeps the two grids in the same order.
export function lonjaPockets(pockets,projectUtm){
  if(!channel)return;
  const {x,z,a,b,tufts}=channel;
  const o=projectUtm(x,z),u=projectUtm(x+a*100,z+b*100),v=projectUtm(x-b*100,z+a*100);
  const ax=(u.x-o.x)*.01,az=(u.z-o.z)*.01,bx=(v.x-o.x)*.01,bz=(v.z-o.z)*.01;
  const det=ax*bz-az*bx;
  if(Math.abs(det)<.9)return;
  let next=0;
  const make=([S,T,H])=>{
    const s=S*.01,t=T*.01,p=projectUtm(x+a*s-b*t,z+b*s+a*t);
    const angle=((S*45+T*13)%628)*.01;
    return [p,surface(s,t)-.105,.50+H*.0095,Math.min(1.34,.20+H*.014),angle];
  };
  for(let i=0;i<pockets.length;i++){
    const p=pockets[i][0],dx=p.x-o.x,dz=p.z-o.z;
    const s=(dx*bz-dz*bx)/det,t=(dz*ax-dx*az)/det;
    if(!fraction(s,t))continue;
    if(next<tufts.length)pockets[i]=make(tufts[next++]);
    else pockets.splice(i--,1);
  }
  while(next<tufts.length)pockets.push(make(tufts[next++]));
}
