// The Armas face shows finer brick joints than the original ornamental mesh.
// Subdivide the existing stepped chord; the masonry structure, opposite
// elevation, local depth and measured model opening are not replaced.
export function appendSanFernandoArmasArchTrim(prism,shape,front,shade){
 const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const [a,b,c,d]=shape;
 for(let i=0;i<3;i++){
  const lo=i/3+(i===0?0:.019),hi=(i+1)/3-(i===2?0:.019);
  prism([blend(a,b,lo),blend(a,b,hi),blend(d,c,hi),blend(d,c,lo)],
   front+.012,front+.06,'gate-brick',shade*(i===0?.97:i===1?1.014:1));
 }
}
export function appendSanFernandoArmasJambTrim(pier,left,right,front,lo,hi,shade){
 // Cue only the Armas face: Qoan 2009 shows thin rows and an interruption
 // on the photo-right (north) jamb, where the surrounding stone comes
 // close to the inner arris. The opposite face and the solid pier stay put.
 for(let i=0;i<3;i++){
  const y0=lo+(hi-lo)*i/3+(i===0?0:.0033),y1=lo+(hi-lo)*(i+1)/3-(i===2?0:.0033);
  const mid=(y0+y1)/2;
  const breakWeight=right<0?Math.min(1,Math.max(0,Math.min((mid-1.11)/.23,(2.50-mid)/.22))):0;
  const wave=Math.sin(mid*39.4)*.5+.5;
  const edge=left+(right-left)*breakWeight*(.52+.22*wave);
  pier(edge,right,front,front+.07,y0,y1,'gate-brick',shade*(.965+.055*wave));
 }
}

// A warmer, lighter strip is visible under the western mouth. Split its
// existing inclined soffit, not the opening, and leave the opposite rim intact.
export function appendSanFernandoWestSoffit(batch,material,finish,base,cap,width){
 const center=[0,0,0],rest=[],strip=[];
 for(const point of [...base,...cap])for(let i=0;i<3;i++)center[i]+=point[i]/8;
 function face(out,a,b,c){
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(n.every(v=>Math.abs(v)<1e-7))return;
  const outward=n.reduce((s,v,i)=>s+v*(a[i]-center[i]),0)>=0;
  out.push(...a,...(outward?b:c),...(outward?c:b));
 }
 for(let i=1;i<3;i++){face(rest,base[0],base[i],base[i+1]);face(rest,cap[0],cap[i],cap[i+1]);}
 for(let i=1;i<4;i++){const j=(i+1)%4;face(rest,base[i],base[j],cap[j]);face(rest,base[i],cap[j],cap[i]);}
 const distance=Math.hypot(cap[0][0]-base[0][0],cap[0][2]-base[0][2]);
 const frac=Math.min(.35,width/distance);
 const at=i=>base[i].map((x,k)=>x+(cap[i][k]-x)*frac);
 const [p,q]=[at(0),at(1)];
 face(strip,base[0],base[1],q);face(strip,base[0],q,p);
 face(rest,p,q,cap[1]);face(rest,p,cap[1],cap[0]);
 batch.raw(material,rest,.93);
 batch.raw(finish,strip,.88);
}
