// RC8341910 P4 Classic roof only. Exact geo ring and guarded base, same fitted COG planes; no new facade detail.
const RAW={"id":"cat-8341910YJ3984A_part4-0","parentId":"8341910YJ3984A","municipality":"46222","coordinates":[[-0.2227102,39.6622156],[-0.2227643,39.6622414],[-0.2227144,39.6623026],[-0.2226612,39.6622765],[-0.2227102,39.6622156]],"holes":[],"kind":"yes","height":null,"levels":4,"roofShape":null,"source":"note1","sourceDate":"2026-08-21","surfaceHeightEstimate":12.2,"surfaceHeightP95":14,"surfaceHeightSamples":8,"surfaceHeightCoverage":1,"surfaceHeightSource":"note1","roofColor":"#aea398","roofColorSource":"note1"};
const WORLD=[[8250.082098694053,1045.3351473398507],[8245.351769189816,1042.6148542733863],[8249.422719747527,1035.6885968372226],[8254.076860216912,1038.4445806657895]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const T=[0.865140001465014,0.5015304356318921],N=[0.5015304356318921,-0.865140001465014];
const values=([x,z])=>{const u=(x-8249.319999999998)*T[0]+(z-1041.2)*T[1],d=(x-8249.319999999998)*N[0]+(z-1041.2)*N[1];
 return [21.550015127094895+0.0037022666725006204*u+0.3450200648879134*d,21.575909244312793+0.0037022666725006204*u+-0.30233286555957656*d];};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function gomez1910Classic(b,rings,base,stockRoof,groundHigh,toWorld){
 if(!b||Object.keys(b).length!==Object.keys(RAW).length||!Object.entries(RAW).every(([k,v])=>same(b[k],v))||
    rings.length!==1||rings[0].length!==4||typeof toWorld!=='function'||base<7.4||base>7.8||groundHigh<7.1||groundHigh>7.9||Math.abs(stockRoof-base-12.2)>1e-6)return null;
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