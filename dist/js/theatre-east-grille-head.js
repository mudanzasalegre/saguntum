// Narrow head seen over the upper barred opening of the east inner wall
// (PIAATRE IMG_2368, 2019; Pieter van Everdingen, 2020). Split the existing
// visible face only. There is no inferred projection or new closure.
export function finishEastGrilleHead(batch,brick,finish,{sideX,z,opening}){
 const base=batch.parts.get(brick);
 if(!base)return false;
 const cols=[['p',3],['n',3],['u',2],['c',3]],eps=1e-5;
 const make=()=>Object.fromEntries(cols.map(([k])=>[k,[]]));
 const normal=make(),head=make();
 const floor=opening.bottom+opening.height,cut=floor+.082;
 const front=sideX-.425,lo=z-opening.width/2,hi=z+opening.width/2;
 const get=i=>Object.fromEntries(cols.map(([k,n])=>[k,base[k].slice(i*n,(i+1)*n)]));
 const emit=(out,ps,tint=null)=>{
  let total=0;
  for(let i=1;i<ps.length-1;i++){
   const [a,b,c]=[ps[0],ps[i],ps[i+1]],p=a.p,q=b.p,r=c.p;
   const area=.5*Math.abs((q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]));
   if(tint&&area<1e-10)continue;
   for(const v of [a,b,c])for(const [k] of cols)out[k].push(...(k==='c'&&tint?tint:v[k]));
   total+=area;
  }
  return total;
 };
 function clip(ps,direction){
  const vertices=[];
  for(let i=0;i<ps.length;i++){
   const a=ps[i],b=ps[(i+1)%ps.length],m=(a.p[1]-cut)*direction,n=(b.p[1]-cut)*direction;
   if(m>=0)vertices.push(a);
   if((m>=0)!==(n>=0)){
    const t=m/(m-n),v=Object.fromEntries(cols.map(([k])=>[k,a[k].map((x,j)=>x+(b[k][j]-x)*t)]));
    v.p[1]=cut;vertices.push(v);
   }
  }
  return vertices;
 }
 let area=0;
 for(let i=0;i<base.p.length/3;i+=3){
  const ps=[get(i),get(i+1),get(i+2)];
  const face=ps.every(v=>v.n[0]<-.999&&Math.abs(v.p[0]-front)<eps&&v.p[2]>=lo-eps&&v.p[2]<=hi+eps&&v.p[1]>=floor-eps);
  if(!face||Math.abs(Math.min(...ps.map(p=>p.p[1]))-floor)>eps){emit(normal,ps);continue;}
  emit(normal,clip(ps,1));
  area+=emit(head,clip(ps,-1),[.81,.80,.77]);
 }
 if(Math.abs(area-opening.width*(cut-floor))>1e-4)return false;
 for(const [k] of cols)base[k]=normal[k];
 const dest=batch.parts.get(finish)||make();
 for(const [k] of cols)dest[k].push(...head[k]);
 batch.parts.set(finish,dest);
 return true;
}
