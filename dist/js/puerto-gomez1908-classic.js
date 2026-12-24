// Gómez Ferrer RC8341908 P2 Classic only. Same two absolute CNIG 50cm
// fitted planes as the independently pinned Street/Aerial helper; no roof texture
// or aperture invention. The Classic geographic four-corner ring stays exact.
const RAW={"id":"cat-8341908YJ3984A_part2-0","parentId":"8341908YJ3984A","municipality":"46222","coordinates":[[-0.222808,39.6622835],[-0.2228609,39.6623095],[-0.222802,39.6623796],[-0.2227485,39.6623524],[-0.222808,39.6622835]],"holes":[],"kind":"yes","height":null,"levels":2,"roofShape":null,"source":"note1","sourceDate":"2026-08-21","surfaceHeightEstimate":7,"surfaceHeightP95":7.7,"surfaceHeightSamples":7,"surfaceHeightCoverage":0.88,"surfaceHeightSource":"note1","roofColor":"#a99786","roofColorSource":"note1"};
const WORLD=[[8241.457715121796,1038.057498941198],[8236.829662915552,1035.3118115970865],[8241.64220405952,1027.3736783843488],[8246.325856729294,1030.2509786011651]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const L=Math.hypot(-4.7,-2.9),T=[-4.7/L,-2.9/L],N=[T[1],-T[0]];
const values=([x,z])=>{const u=(x-8246.3)*T[0]+(z-1030.3)*T[1],d=(x-8246.3)*N[0]+(z-1030.3)*N[1];
 return [14.206759442370354+-0.00626010024708204*u+0.33281519178045776*d,17.41827237132639+0.0043101527067180845*u+-0.34492710674203086*d];};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function gomez1908Classic(b,rings,base,stockRoof,groundHigh,toWorld){
 if(!b||Object.keys(b).length!==Object.keys(RAW).length||!Object.entries(RAW).every(([k,v])=>same(b[k],v))||
    rings.length!==1||rings[0].length!==4||typeof toWorld!=='function'||base<7.6||base>8.05||groundHigh<7.4||groundHigh>8.25||Math.abs(stockRoof-base-7)>1e-6)return null;
 const w=p=>toWorld(p),world=rings[0].map(w);
 if(world.some((p,i)=>dist(p,WORLD[i])>1e-5))return null;
 const at=p=>Math.min(...values(w(p))),diff=p=>{const v=values(w(p));return v[0]-v[1];};
 // All existing window heads/frames use the unchanged stockRoofY-1.18
 // or lower, so keep a conservative .25m margin below the new eaves.
 if(Math.min(...rings[0].map(at))<stockRoof-1.18+.25)return null;
 const cuts=(a,b)=>{const u=diff(a),v=diff(b),t=u/(u-v);return t>1e-8&&t<1-1e-8?[t]:[];};
 const clip=(poly,sign)=>poly.flatMap((a,i,r)=>{const b=r[(i+1)%r.length],u=sign*diff(a),v=sign*diff(b),out=[];if(u>=-1e-9)out.push(a);if((u<-1e-9&&v>1e-9)||(u>1e-9&&v<-1e-9))out.push(mix(a,b,u/(u-v)));return out;}).filter((p,i,r)=>dist(p,r[(i+r.length-1)%r.length])>1e-7);
 return {at,cuts,emit(tris,face){for(const tri of tris)for(const sign of [-1,1]){const p=clip(tri,sign);for(let i=1;i+1<p.length;i++){const A=p[0],B=p[i],C=p[i+1],area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(Math.abs(area)>1e-8){const ps=[A,B,C];face(ps,ps.map(at));}}}}};
}