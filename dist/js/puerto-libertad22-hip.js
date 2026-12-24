// Libertad 22 / Menéndez Pelayo 5, RC8538213YJ3983H P5 only.
// Independent ICV 2025 and PNOA 2024 outline, dated Aug22 side eave;
// CNIG third-coverage 50cm fit (regional 2023–24, exact flight unknown).
// Three measured planes, no inferred chimneys or façade openings.
const id='cat-8538213YJ3983H_part5-0';
const raw=[[[8443,1392.4],[8438.6,1389.7],[8436.1,1388.1],[8430.9,1395.9],[8445.6,1405.4],[8450.8,1397.3]]];
const fabric=[id,'s/s/s/f/f/s',[3,.5],null,1945,'dmebce'];
const classic=[[-.2205006,39.658992],[-.220564,39.6589203],[-.2207314,39.6590105],[-.2206676,39.6590793],[-.2205006,39.658992]];
const coarse=['8538213YJ3983H_part5-0',70,10852489,0,[[902,795,872,776,862,792,891,811]]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const U=[.8398765986265877,.5427773936702168],V=[-.5427773936702168,.8398765986265877],cx=8440.833333333334,cz=1394.8;
const planes=([x,z])=>{const u=(x-cx)*U[0]+(z-cz)*U[1],v=(x-cx)*V[0]+(z-cz)*V[1],peak=12.357064888218744-.0007457141520541381*u;
 return [peak+.2534004293591368*(v-2.08705881745797),peak-.24359521547722846*(v-2.08705881745797),13.915072248348967-.27712103318289344*u-.008134806207645966*v];};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function section(rings,world=p=>p,farLattice=false){
 // The packed outline is on exact .5m coordinates. Its new split vertices
 // must lie on the same line *after* float32 conversion. Snap only the
 // parameter of a boundary intersection to the nearest common X/Z lattice;
 // the source polygon and all existing rows stay unchanged.
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const edgeSnap=(a,b,t)=>{if(!farLattice)return t;const steps=gcd(Math.abs(Math.round((b[0]-a[0])*1024)),Math.abs(Math.round((b[1]-a[1])*8192)));return steps?Math.round(t*steps)/steps:t;};
 const snap=p=>{if(!farLattice)return p;for(let i=0;i<rings[0].length;i++){const a=rings[0][i],b=rings[0][(i+1)%rings[0].length],dx=b[0]-a[0],dz=b[1]-a[1],t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz);
  if(t>=-1e-8&&t<=1+1e-8&&distance(p,mix(a,b,t))<1e-6)return mix(a,b,edgeSnap(a,b,t));}return p;};
 const values=p=>planes(world(p)),at=p=>Math.min(...values(p));
 const cuts=(a,b)=>{const u=values(a),v=values(b),xs=[];
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const A=u[i]-u[j],B=v[i]-v[j],t=A/(A-B);
   if(!(t>1e-8&&t<1-1e-8))continue;const ys=values(mix(a,b,t));if(ys[i]<=Math.min(...ys)+1e-7)xs.push(edgeSnap(a,b,t));
  }return xs.sort((a,b)=>a-b).filter((t,i,arr)=>!i||t-arr[i-1]>1e-7);
 };
 // A plane is active only on the intersection of its two lower half-spaces.
 // Clipping each original constrained triangle keeps the exact footprint.
 const clip=(poly,i,j)=>{if(!poly.length)return [];
  const out=[];for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length],va=values(a),vb=values(b),u=va[j]-va[i],v=vb[j]-vb[i];
   if(u>=-1e-9)out.push(a);if((u>1e-9&&v< -1e-9)||(u< -1e-9&&v>1e-9))out.push(mix(a,b,u/(u-v)));
  }return out.filter((p,k,all)=>distance(p,all[(k+all.length-1)%all.length])>1e-7);
 };
 // Candidate crest may be inside the polygon. Include the roof triple point
 // when present (all three measured planes coincide, exact affine solution).
 const r=rings[0],q0=r[0];
 const v0=values(q0),vx=values([q0[0]+1,q0[1]]),vz=values([q0[0],q0[1]+1]);
 const a=vx[0]-vx[1]-(v0[0]-v0[1]),b=vz[0]-vz[1]-(v0[0]-v0[1]),c=vx[0]-vx[2]-(v0[0]-v0[2]),e=vz[0]-vz[2]-(v0[0]-v0[2]);
 const det=a*e-b*c,aa=v0[1]-v0[0],bb=v0[2]-v0[0],junction=[q0[0]+(aa*e-b*bb)/det,q0[1]+(a*bb-aa*c)/det];
 const inside=p=>{let v=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const A=r[i],B=r[j];if((A[1]>p[1])!==(B[1]>p[1])&&p[0]<(B[0]-A[0])*(p[1]-A[1])/(B[1]-A[1])+A[0])v=!v;}return v;};
 const peak=Math.max(...r.flatMap((p,i)=>[at(p),...cuts(p,r[(i+1)%r.length]).map(t=>at(mix(p,r[(i+1)%r.length],t)))]),inside(junction)?at(junction):-Infinity);
 const emit=(tris,face)=>{for(const t of tris)for(let i=0;i<3;i++){let p=t;for(let j=0;j<3;j++)if(i!==j)p=clip(p,i,j);if(p.length<3)continue;
  // Emit triangles rather than an unchecked fan across micro-collinear nodes.
  for(let k=1;k+1<p.length;k++){const A=snap(p[0]),B=snap(p[k]),C=snap(p[k+1]),area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(Math.abs(area)>1e-8){const ps=[A,B,C];face(ps,ps.map(at),'rear');}}
 }};
 return {at,wallAt:()=>at,cuts,peak,finish:'tile',inside:()=>true,rear:()=>peak,emit};
}
const datum=(floor,roof)=>Math.abs(floor-4)<.00001&&Math.abs(roof-11)<.00001;
export function libertad22Near(b,rings,f,floor,roof){
 if(b?.id!==id||b.heightSource!=='lidar'||b.height!==7||b.usage!=='residential'||b.levels!==2||b.roofColor!=='#a59889'||!same(rings,raw)||!same(f,fabric)||!datum(floor,roof))return null;
 return section(rings);
}
export function libertad22Classic(b,rings,base,roof,world){
 if(b?.id!==id||b.parentId!=='8538213YJ3983H'||b.height!==null||b.levels!==2||b.holes?.length||b.roofShape!==null||b.surfaceHeightEstimate!==7||b.surfaceHeightP95!==7||b.surfaceHeightSamples!==25||b.surfaceHeightCoverage!==1||b.roofColor!=='#a69887'||!same(b.coordinates,classic)||!datum(base,roof)||typeof world!=='function')return null;
 return section(rings,world);
}
export function libertad22Aerial(row,key,sector,ground,stockTop){
 if(key!=='aerial-puerto'||sector!=='16_2'||!same(row,coarse)||!datum(ground[ground.length>>1],stockTop))return null;
 return section(row[4].map(loop=>loop.flatMap((v,i)=>i%2===0?[[8000+v/2,1000+loop[i+1]/2]]:[])),p=>p,true);
}
// Wall joins the exact roof. Only the tiny affected stock eave endpoint can
// move down; all lower bay/storey/aperture datums remain stock. For each old
// bay, extension is bounded below by the existing wall's linear top chord.
// Zero-height ends emit a triangle, avoiding collapsed upper quads.
export function libertad22Upper(roof,a,b,yA,yB,emit){
 const ts=[0,...roof.cuts(a,b),1];
 for(let k=1;k<ts.length;k++){const u=ts[k-1],v=ts[k],A=mix(a,b,u),B=mix(a,b,v),lowA=yA+(yB-yA)*u,lowB=yA+(yB-yA)*v,highA=roof.at(A),highB=roof.at(B);
  const hasA=highA>lowA+.00005,hasB=highB>lowB+.00005;
  if(hasA||hasB){const points=[[A,lowA,u],[B,lowB,v]];if(hasB)points.push([B,highB,v]);if(hasA)points.push([A,highA,u]);emit(points);}
 }
}
