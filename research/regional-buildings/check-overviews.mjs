// Run bake-town.mjs URL --inspect --out=EXTERNAL_DIRECTORY before this test.
// Each reference is the original exterior, with identical selection, colour
// and quantization, before any edge collapses. Compare in 8 orthographic views.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync,deflateSync,crc32} from 'node:zlib';
import assert from 'node:assert/strict';

const [refs,candidates=refs,filter='',save='']=process.argv.slice(2).filter(s=>s!=='--check');
const W=420,H=328,N=W*H;
function readCompact(name){
 const d=gunzipSync(readFileSync(name)),scale=d.toString('ascii',0,4)==='SAG3'?1000:40;
 const vertices=new Float32Array(d.readUInt32LE(4)*3);
 for(let i=0;i<vertices.length;i++)vertices[i]=d.readInt16LE(24+i*2)/scale;
 const count=d.readUInt32LE(8),corners=new Uint16Array(count*3),colours=new Uint32Array(count);
 let p=24+vertices.length*2;
 for(let j=0;j<count;j++,p+=9){
  for(let i=0;i<3;i++)corners[j*3+i]=d.readUInt16LE(p+i*2);
  colours[j]=d.readUIntBE(p+6,3);
 }
 return [{vertices,corners,colours}];
}
function readReference(name){
 const {raw,scale}=JSON.parse(gunzipSync(readFileSync(name)));
 return raw.map(({vertices,corners,palette})=>({
  vertices:Float32Array.from(vertices,v=>v/scale),corners:Uint32Array.from(corners),
  colours:Uint32Array.from({length:corners.length/3},(_,j)=>palette[corners[3*j]])
 }));
}
function view(meshes,yaw,angle,frame){
 const ca=Math.cos(yaw),sa=Math.sin(yaw),ct=Math.cos(angle),st=Math.sin(angle);
 const depth=new Float32Array(N).fill(-Infinity),rgb=new Uint32Array(N);
 const visible=meshes.map(({vertices,corners,colours})=>{
  const a=new Float32Array(vertices.length);
  for(let i=0;i<a.length;i+=3){
   const x=vertices[i],y=vertices[i+1],z=vertices[i+2];
   const u=ca*x-sa*z,d=sa*x+ca*z,v=ct*y-st*d;
   a[i]=u;a[i+1]=-v;a[i+2]=st*y+ct*d;
   if(!frame.scale){
    frame.u=Math.min(frame.u,u);frame.v=Math.min(frame.v,-v);
    frame.x=Math.max(frame.x,u);frame.y=Math.max(frame.y,-v);
   }
  }
  return {a,corners,colours};
 });
 if(!frame.scale)frame.scale=.92*Math.min(W/(frame.x-frame.u),H/(frame.y-frame.v));
 for(const {a,corners,colours} of visible){
  for(let i=0;i<a.length;i+=3){
   a[i]=(a[i]-(frame.x+frame.u)/2)*frame.scale+W*.5;
   a[i+1]=(a[i+1]-(frame.v+frame.y)/2)*frame.scale+H*.5;
  }
  for(let k=0;k<corners.length;k+=3){
   const A=corners[k]*3,B=corners[k+1]*3,C=corners[k+2]*3,ax=a[A],ay=a[A+1],az=a[A+2];
   const bx=a[B]-ax,by=a[B+1]-ay,bz=a[B+2]-az,cx=a[C]-ax,cy=a[C+1]-ay,cz=a[C+2]-az;
   const det=bx*cy-cx*by;
   if(Math.abs(det)<.00001)continue;
   const fx=Math.max(0,Math.ceil(Math.min(ax,a[B],a[C]))),tx=Math.min(W-1,Math.floor(Math.max(ax,a[B],a[C])));
   const fy=Math.max(0,Math.ceil(Math.min(ay,a[B+1],a[C+1]))),ty=Math.min(H-1,Math.floor(Math.max(ay,a[B+1],a[C+1])));
   const shade=.55+.45*Math.abs(det/Math.hypot(det,(by*cz-cy*bz)*frame.scale,(cx*bz-bx*cz)*frame.scale));
   const col=colours[k/3],tint=(Math.round((col>>16)*shade)<<16)|(Math.round((col>>8&255)*shade)<<8)|Math.round((col&255)*shade);
   for(let y=fy;y<=ty;y++)for(let x=fx;x<=tx;x++){
    const u=((x-ax)*cy-(y-ay)*cx)/det,v=(bx*(y-ay)-by*(x-ax))/det;
    if(u<0||v<0||u+v>1)continue;
    const i=y*W+x,z=az+u*bz+v*cz;
    if(z>depth[i]){depth[i]=z;rgb[i]=tint;}
   }
  }
 }
 return {depth,rgb};
}

// Store only requested comparisons. Left is full, right is compact.
function proof(a,b,file){
 const u=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
 const block=(type,d)=>{const s=Buffer.concat([Buffer.from(type),d]);return Buffer.concat([u(d.length),s,u(crc32(s))]);};
 const raw=Buffer.alloc(H*(6*W+1));
 for(let j=0;j<N;j++)for(const [i,image] of [[0,a],[1,b]]){
  const rgb=Number.isFinite(image.depth[j])?image.rgb[j]:0x173036;
  raw.writeUIntBE(rgb,(Math.floor(j/W))*(6*W+1)+1+3*(j%W+i*W),3);
 }
 const header=Buffer.concat([u(2*W),u(H),Buffer.from([8,2,0,0,0])]);
 writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),block('IHDR',header),block('IDAT',deflateSync(raw)),block('IEND',Buffer.alloc(0))]));
}
const ratio=x=>Math.round(x*10000)/100;
let total=0;
for(const f of readdirSync(refs).filter(s=>s.endsWith('-source.gz'))){
 const name=f.slice(0,-10);
 if(filter&&!filter.split(',').includes(name))continue;
 const native=readReference(join(refs,f)),compressed=readCompact(join(candidates,name+'-overview.bin'));
 let visible=0,canvas=0,common=0,shift=0,colour=0,worst=0;
 for(let k=0;k<8;k++){
  const yaw=k*Math.PI/4+.13,pitch=k%2?.54:.17;
  const frame={x:-Infinity,y:-Infinity,u:Infinity,v:Infinity};
  const a=view(native,yaw,pitch,frame),b=view(compressed,yaw,pitch,frame);
  let union=0,overlap=0;
  for(let i=0;i<N;i++){
   const x=a.depth[i],y=b.depth[i];
   if(!Number.isFinite(x)&&!Number.isFinite(y))continue;
   union++;if(!Number.isFinite(x)||!Number.isFinite(y))continue;
   overlap++;if(Math.abs(x-y)>.18)shift++;
   const c=a.rgb[i],d=b.rgb[i];
   if(Math.abs((c>>16)-(d>>16))+Math.abs((c>>8&255)-(d>>8&255))+Math.abs((c&255)-(d&255))>81)colour++;
  }
  canvas+=union;common+=overlap;visible++;
  worst=Math.max(worst,1-overlap/union);
  if(save)proof(a,b,join(save,name+'-'+k+'.png'));
 }
 assert(visible&&common>0&&Number.isFinite(worst),name);
 const n=compressed[0].colours.length;total+=n;
 console.log(name,n,ratio(common/canvas),ratio(1-worst),ratio(shift/common),ratio(colour/common));
 if(process.argv.includes('--check')){
  assert(common/canvas>=.99,name+' profile');
  assert(worst<=.02,name+' worst profile');
  assert(shift/common<.05,name+' displaced surfaces');
  assert(colour/common<.055,name+' material drift');
 }
}
assert(total>0,'Missing --inspect files');
