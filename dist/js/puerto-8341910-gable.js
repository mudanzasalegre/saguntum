// Exact RC8341910 P4 only, blind interior roof. CNIG 2023–24 two-plane fit, no new windows or texture.
const P={"id":"cat-8341910YJ3984A_part4-0","height":12.2,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#aea398","rings":[[[8250.1,1045.3],[8254.1,1038.4],[8249.4,1035.7],[8245.3,1042.6],[8247.7,1044]]]};
const F=["cat-8341910YJ3984A_part4-0","s/s/s/s/s",null,null,2006,"53555"];
const A=["8341910YJ3984A_part4-0",122,11445144,0,[[500,91,508,77,499,71,491,85]]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const T=[0.865140001465014,0.5015304356318921],N=[0.5015304356318921,-0.865140001465014];
const values=([x,z])=>{const u=(x-8249.319999999998)*T[0]+(z-1041.2)*T[1],d=(x-8249.319999999998)*N[0]+(z-1041.2)*N[1];
 return [21.550015127094895+0.0037022666725006204*u+0.3450200648879134*d,21.575909244312793+0.0037022666725006204*u+-0.30233286555957656*d];};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function section(rings,far=false){
 const at=p=>Math.min(...values(p)),gcd=(a,b)=>b?gcd(b,a%b):a;
 const edgeSnap=(a,b,t)=>{if(!far)return t;const steps=gcd(Math.abs(Math.round((b[0]-a[0])*1024)),Math.abs(Math.round((b[1]-a[1])*8192)));return steps?Math.round(t*steps)/steps:t;};
 const snap=p=>{if(!far)return p;for(let i=0;i<rings[0].length;i++){const a=rings[0][i],b=rings[0][(i+1)%rings[0].length],dx=b[0]-a[0],dz=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz);
 if(t>=-1e-8&&t<=1+1e-8&&dist(p,mix(a,b,t))<1e-6)return mix(a,b,edgeSnap(a,b,t));}return p;};
 const diff=p=>{const v=values(p);return v[0]-v[1];};
 // Include roof crossing and stock top crossings: the original lower wall
 // top is clipped only above the documented window heads. Direct QA proves.
 const cuts=(a,b)=>{const u=diff(a),v=diff(b),t=u/(u-v);return t>1e-8&&t<1-1e-8?[edgeSnap(a,b,t)]:[]};
 const peak=Math.max(...rings[0].flatMap((a,i,r)=>[at(a),...cuts(a,r[(i+1)%r.length]).map(t=>at(mix(a,r[(i+1)%r.length],t)))]));
 const clip=(poly,sign)=>poly.flatMap((a,i,r)=>{const b=r[(i+1)%r.length],u=sign*diff(a),v=sign*diff(b),out=[];if(u>=-1e-9)out.push(a);if((u<-1e-9&&v>1e-9)||(u>1e-9&&v<-1e-9))out.push(mix(a,b,u/(u-v)));return out;}).filter((p,i,r)=>dist(p,r[(i+r.length-1)%r.length])>1e-7);
 return {peak,at,wallAt:()=>at,cuts,inside:()=>true,rear:()=>peak,emit(tris,face){for(const tri of tris)for(const sign of [-1,1]){const p=clip(tri,sign);for(let i=1;i+1<p.length;i++){const A=snap(p[0]),B=snap(p[i]),C=snap(p[i+1]),area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(Math.abs(area)>1e-8){const ps=[A,B,C];face(ps,ps.map(at),'rear');}}}}};
}
const datum=y=>Number.isFinite(y)&&y>=6.9&&y<=7.9;
export function gomez1910Near(b,rings,f,floor,roof){
 if(b?.id!==P.id||b.heightSource!==P.heightSource||b.height!==P.height||b.usage!==P.usage||b.levels!==P.levels||b.roofColor!==P.roofColor||!same(rings,P.rings)||!same(f,F)||Math.abs(floor-7.332)>1e-6||Math.abs(roof-19.532)>1e-6)return null;
 return section(rings);
}
export function gomez1910Aerial(row,key,sector,ground,stockTop){
 if(key!=='aerial-puerto'||sector!=='16_2'||!same(row,A)||!ground.every(datum)||stockTop<19.3||stockTop>20.2)return null;
 return section(A[4].map(loop=>loop.flatMap((v,i)=>i%2===0?[[8000+v/2,1000+loop[i+1]/2]]:[])),true);
}
