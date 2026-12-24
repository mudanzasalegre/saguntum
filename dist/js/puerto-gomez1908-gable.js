// Exact RC8341908 P2 only: CNIG 50cm two-plane 2023-24 roof evidence, PNOA and DGC two-level exterior. Preserve stock aperture/storey datum; no new tile/dormer/gutter details.
const P={"id":"cat-8341908YJ3984A_part2-0","height":6.6,"heightSource":"lidar","usage":"residential","levels":2,"roofColor":"#aa988a","rings":[[[8241.7,1037.7],[8246.3,1030.3],[8241.6,1027.4],[8236.8,1035.3],[8241.5,1038.1]]]};
const F=[P.id,'s/f/s/c/c',[1,.5],null,1940,'cc3cd'];
const A=[P.id.slice(4),66,11180170,0,[[483,75,493,61,483,55,474,71]]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const L=Math.hypot(-4.7,-2.9),T=[-4.7/L,-2.9/L],N=[T[1],-T[0]];
const values=([x,z])=>{const u=(x-8246.3)*T[0]+(z-1030.3)*T[1],d=(x-8246.3)*N[0]+(z-1030.3)*N[1];
 return [14.206759442370354+-0.00626010024708204*u+0.33281519178045776*d,17.41827237132639+0.0043101527067180845*u+-0.34492710674203086*d];};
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
const datum=y=>Number.isFinite(y)&&y>=7.4&&y<=8.2;
export function gomez1908Near(b,rings,f,floor,roof){
 if(b?.id!==P.id||b.heightSource!==P.heightSource||b.height!==P.height||b.usage!==P.usage||b.levels!==P.levels||b.roofColor!==P.roofColor||!same(rings,P.rings)||!same(f,F)||Math.abs(floor-7.87)>1e-6||Math.abs(roof-14.47)>1e-6)return null;
 return section(rings);
}
export function gomez1908Aerial(row,key,sector,ground,stockTop){
 if(key!=='aerial-puerto'||sector!=='16_2'||!same(row,A)||!ground.every(datum)||stockTop<14.1||stockTop>14.8)return null;
 return section(A[4].map(loop=>loop.flatMap((v,i)=>i%2===0?[[8000+v/2,1000+loop[i+1]/2]]:[])),true);
}
