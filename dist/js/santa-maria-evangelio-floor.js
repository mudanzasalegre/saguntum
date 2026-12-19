import {ShapeUtils,Vector2} from 'three';

// The first chapel towards the apse from the Evangelio (north) portal.
// Two small rises are visible in photo 272 (April 2024). These heights
// register to the existing model, not to measured stone or liturgical limits.
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
// Stop short of the existing tower base instead of claiming the drawn bay
// reaches behind that wall. Its junction is not resurveyed by this study.
const outline=[13.92,3.16,19.09,7.07],split=15.12,levels=[.12,.25,.37];
function clip(poly,axis,n,sign){
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=(a[axis]-n)*sign,v=(b[axis]-n)*sign;
  if(u>=0)result.push(a);
  if((u>=0)!==(v>=0))result.push(a.map((p,j)=>p+(b[j]-p)*u/(u-v)));
 }
 return result;
}
export function addEvangelioChapelEntrance(b,K){
 const id='pavimento-capilla-evangelio',L=K(id,'mixed','losetaCapillaClara'),D=K(id,'mixed','losetaCapillaOscura');
 const [x0,z0,x1,z1]=outline,[base,low,high]=levels;
 const scratch=new Map([[L,[]],[D,[]]]);
 function face(kind,a,c,d,e){scratch.get(kind).push(...a,...c,...d,...a,...d,...e);}
 function top(kind,y,outer,holes=[]){
  if(outer.length<3)return;
  const p=[outer,...holes].flat(),toV=loop=>loop.map(([x,z])=>new Vector2(x,-z));
  for(const [a,c,d]of ShapeUtils.triangulateShape(toV(outer),holes.map(toV))){
   const A=p[a],C=p[c],E=p[d],cross=(C[1]-A[1])*(E[0]-A[0])-(C[0]-A[0])*(E[1]-A[1]);
   if(Math.abs(cross)<1e-8)continue;
   for(const [x,z]of cross>0?[A,C,E]:[A,E,C])scratch.get(kind).push(x,y,z);
  }
 }
 const lowerOutline=rect(x0,z0,split,z1),band=rect(x0+.13,z0+.14,split-.12,z1-.14),field=rect(x0+.22,z0+.23,split-.21,z1-.23);
 const lozenges=[[-1.06,.40],[0,.66],[1.06,.40]].map(([delta,r],i)=>{
  const x=(x0+split+.01)/2,z=(z0+z1)/2+delta,w=i===1?.15:.21;
  return [[x,z-r],[x+w,z-r*.17],[x+w,z+r*.17],[x,z+r],[x-w,z+r*.17],[x-w,z-r*.17]];
 });
 top(L,low,lowerOutline,[band]);top(D,low,band,[field]);top(L,low,field,lozenges);for(const shape of lozenges)top(D,low,shape);
 const upper=rect(split,z0,x1,z1),border=rect(split+.08,z0+.08,x1-.08,z1-.08);
 top(D,high,upper,[border]);
 const [u0,v0]=border[0],[u1,v1]=border[2],t=.30,a=Math.SQRT1_2;
 const ox=(split+x1)/2,oz=(z0+z1)/2,turn=([u,v])=>[ox+a*(u-v),oz+a*(u+v)];
 let smallTiles=0;
 for(let i=-13;i<13;i++)for(let j=-13;j<13;j++){
  let p=rect(i*t,j*t,(i+1)*t,(j+1)*t).map(turn);
  for(const [axis,n,sign]of[[0,u0,1],[0,u1,-1],[1,v0,1],[1,v1,-1]])p=clip(p,axis,n,sign);
  if(p.length<3)continue;
  top((i+j)&1?D:L,high,p);smallTiles++;
 }
 // Risers, side returns and the rear edge are solid. No duplicate top slab.
 face(D,[x0,base,z0],[x0,base,z1],[x0,low,z1],[x0,low,z0]);
 face(D,[split,low,z0],[split,low,z1],[split,high,z1],[split,high,z0]);
 for(const [a,c,y]of[[x0,split,low],[split,x1,high]])for(const z of[z0,z1]){
  face(D,[a,base,z],[c,base,z],[c,y,z],[a,y,z]);
 }
 face(D,[x1,base,z0],[x1,base,z1],[x1,high,z1],[x1,high,z0]);
 for(const [kind,vertices]of scratch)b.raw(kind,vertices);
 return {id,outline:[...outline],split,levels:[...levels],lowStepMotifs:lozenges.length,smallTiles,
  scope:'Evangelio · primer recinto entre la portada norte y la cabecera',
  sourceKeys:['sm-evangelio-umbrales-2024','sm-evangelio-capilla-joanbanjo-2011'],
  limitations:'Alturas, despiece y límites ajustados a la maqueta; atribución, talla y mobiliario no reproducidos.'};
}
