import {sinEntorno03} from './base-03.mjs';
if(!process.argv.includes('--actual'))sinEntorno03();
const {T,model}=await import('./cpu.mjs');
const out={};
for(const id of ['juderia','berenguer','sangre','museo','theatre','calvario']){
 const {m,all,dispose}=await model(id);
 const host=m.group.matrixWorld.clone().invert();
 for(const [index,o] of all.entries()){
  const portal=id==='juderia'&&[404,405,409,417,418,434,436].includes(index);
  const local=id==='juderia'&&index>=483&&index!==489;
  if(!portal&&!local&&(id==='juderia'||!['asphalt','paving','ground','terrace','streetSetts','streetKerb'].includes(o.userData.materialKind)))continue;
  const g=o.geometry,p=g.attributes.position,ix=g.index,transform=host.clone().multiply(o.matrixWorld);
  const verts=[];
  for(let i=0;i<(ix||p).count;i+=3){
   const tri=[];
   for(let j=i;j<i+3;j++){
    const v=new T.Vector3().fromBufferAttribute(p,ix?ix.getX(j):j).applyMatrix4(transform);
    tri.push(v.toArray());
   }
   if(!tri.some(([x,y,z])=>x>-67&&x<16&&z>51&&z<171))continue;
   if(portal&&!tri.some(([x,y,z])=>y<(z>111?64.8:62.1)))continue;
   verts.push(tri);
  }
  if(verts.length)out[id+'|'+index]={n:o.name,v:verts};
 }
 dispose();
}
process.stdout.write(JSON.stringify(out));
