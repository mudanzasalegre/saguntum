// Luis Cendoya 49 P1: exact narrow staircase tower, public e3 only.
// CNIG third-coverage high 47 interior cells (2023–24 regional flight;
// two low street-edge cells remain unexplained), ICV25/PNOA24 roof outline.
// Aug22 and Jun08 Street View + undated exact DGC RC photo show a closed
// ground door and four separated geometrically glazed upright bands. Their
// approximate proportions and grid motifs are not surveyed dimensions.
// No new access, interior or inferred openings; the facade is an opaque,
// partitioned plane on the existing edge. P4 balcony projection is excluded.
const target={"id":"cat-8538405YJ3983H_part1-0","height":8.8,"heightSource":"lidar","usage":"residential","levels":5,"roofColor":"#baa698","rings":[[[8444.4,1334.3],[8444.8,1333.7],[8444.5,1332.7],[8446.5,1329.6],[8444.6,1328.3],[8440.2,1334.9],[8442.7,1336.5],[8442.8,1336.6]]]};
const fabricRow=[target.id,'s/s/s/f/s/s/s/s',null,null,1920,'ldmcemev'];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const center=[8443.228723404256,1332.8244680851064];
const at=([x,z])=>20.11297343639614-.04045184340442466*(x-center[0])+.07013730317140181*(z-center[1]);
const peak=Math.max(...target.rings[0].map(at));
export function cendoya49Tower(b,rings,fabric,floor,ground,stockRoof,style,storeys){
 if(b?.id!==target.id||b.height!==8.8||b.heightSource!=='lidar'||b.usage!=='residential'||b.levels!==5||
    b.roofColor!=='#baa698'||!same(b.rings,target.rings)||!same(rings,target.rings)||!same(fabric,fabricRow)||
    floor!==4||!same(ground,[4,4,4,4,4,4,4,4])||Math.abs(stockRoof-12.8)>1e-8||style!==0||storeys!==3)return null;
 const tower={at,peak};tower.front=cendoya49Face(target.rings[0][3],target.rings[0][4],tower,4,2.8);
 return tower.front?.length?tower:null;
}
export function cendoya49Face(a,b,tower,grade,base){
 if(!tower||!same(a,target.rings[0][3])||!same(b,target.rings[0][4])||grade!==4||Math.abs(base-2.8)>1e-8)return null;
 return buildFace(a,b,tower,grade,base);
}
function buildFace(a,b,tower,grade,base){
 const plan=[],F=(t,v)=>{const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return [p[0],v<0?grade+v:grade+(tower.at(p)-grade)*v,p[1]];};
 const patch=(l,r,s,h,tint,surf=0,kind=-4)=>{if(r-l<1e-8||h-s<1e-8)return;plan.push({l,r,s,h,tint,surf,kind})};
 const pink='#bd9791',brown='#98785d',dark='#59483c',wood='#755d48',glass='#76817e',ivory='#d7cfbf';
 // Continuous opaque field. Door begins at grade. No reveal or actual hole.
 patch(0,1,base-grade,0,brown);
 const door=[.18,.82,0,.159],breakY=.193;
 const [L,R,S,H]=door;
 patch(0,L,0,H,brown);patch(R,1,0,H,brown);patch(0,1,H,breakY,brown);
 // Closed panel with frame and simple qualitative horizontal/vertical division.
 const frame=.038,topFrame=.012,mid=(L+R)*.5,split=.050,amber='#a39475';
 patch(L,L+frame,S,H,dark,8,-6);patch(R-frame,R,S,H,dark,8,-6);
 patch(L+frame,R-frame,H-topFrame,H,dark,8,-6);
 patch(L+frame,R-frame,S,split,wood,8,-6);
 patch(mid-.022,mid+.022,split,H-topFrame,dark,8,-6);
 for(const [l,r] of [[L+frame,mid-.022],[mid+.022,R-frame]]){
  const band=split+(H-topFrame-split)*.53;
  patch(l,r,split,band-.006,amber,8,-6);patch(l,r,band-.006,band+.006,dark,8,-6);patch(l,r,band+.006,H-topFrame,amber,8,-6);
 }
 const bands=[[.23,.42],[.47,.65],[.70,.84],[.88,.96]];
 let y=breakY;
 for(const [s,h] of bands){
  patch(0,1,y,s,pink);
  const l=.23,r=.77,w=.033,dy=Math.min(.012,(h-s)*.12);
  patch(0,l,s,h,pink);patch(r,1,s,h,pink);
  patch(l,r,s,s+dy,ivory,8,-6);patch(l,r,h-dy,h,ivory,8,-6);
  patch(l,l+w,s+dy,h-dy,ivory,8,-6);patch(r-w,r,s+dy,h-dy,ivory,8,-6);
  // One simple rectangular-pattern screen per documented group. This is a
  // visual cue rather than a reconstruction of the unmeasured muntin layout.
  const A=l+w,B=r-w,C=(A+B)*.5,gap=.014,mid=(s+h)*.5,bar=Math.min(.007,(h-s)*.07);
  patch(A,B,mid-bar,mid+bar,ivory,8,-6);
  for(const [bottom,top] of [[s+dy,mid-bar],[mid+bar,h-dy]]){
   patch(A,C-gap,bottom,top,glass,8,-6);patch(C-gap,C+gap,bottom,top,ivory,8,-6);patch(C+gap,B,bottom,top,glass,8,-6);
  }
  y=h;
 }
 patch(0,1,y,1,pink);
 // Split only actual shared patch boundaries so the Float32 plane has no
 // T-junction slivers. Interior is unchanged; four-corner panels stay quads.
 const corners=plan.flatMap(({l,r,s,h})=>[[l,s],[r,s],[r,h],[l,h]]),out=[];
 const equal=(x,y)=>Math.abs(x-y)<1e-10;
 const uniq=values=>values.sort((a,b)=>a-b).filter((x,i,a)=>i===0||!equal(x,a[i-1]));
 for(const c of plan){
  const {l,r,s,h,tint,surf,kind}=c;
  const H=v=>uniq([l,r,...corners.filter(p=>equal(p[1],v)&&p[0]>l+1e-10&&p[0]<r-1e-10).map(p=>p[0])]);
  const V=t=>uniq([s,h,...corners.filter(p=>equal(p[0],t)&&p[1]>s+1e-10&&p[1]<h-1e-10).map(p=>p[1])]);
  const ring=[...H(s).map(t=>[t,s]),...V(r).slice(1).map(v=>[r,v]),...H(h).reverse().slice(1).map(t=>[t,h]),...V(l).reverse().slice(1,-1).map(v=>[l,v])];
  if(ring.length===4)out.push({points:ring.map(([t,v])=>F(t,v)),tint,surf,kind});
  else for(let j=0;j<ring.length;j++){const A=ring[j],B=ring[(j+1)%ring.length];out.push({points:[F((l+r)*.5,(s+h)*.5),F(...A),F(...B)],tint,surf,kind})}
 }
 return out;
}

// Optional distant ownership repair. Restore only P1 prior-v91 metadata,
// with paired exact shared contour repair on current two rounded neighbours.
// P1 inserted seam nodes retreat 0.1mm for Float32 triangulation (source
// deficit 0.000645m²); adjacent Q2 two defensive insets 0.2/0.35mm
// protect its old rounded boundary (true source loss 0.001974m²).
// Keep existing neighbour cap elevations. No P2 or P4 supplementation.
const priorFar=["8538405YJ3983H_part1-0",88,12232344,0,[[886,673,893,659,889,657,880,670]],8],oldFarA=["8538405YJ3983H_part3-0",140,11377552,0,[[891,677,906,687,914,673,893,659,889,665,889,669,894,672]]],oldFarB=["8538404YJ3983H_part3-0",72,11048583,0,[[870,670,873,673,868,679,872,682,876,672,878,673,889,657,879,650,873,659,870,657,862,668,868,672]]];
const farP=["8538405YJ3983H_part1-0",88,12232344,0,[[888.7999999999993,668.5999999999999,888.99983358994,668.2998890599592,889.5999999999985,667.4000000000001,889,665.4000000000001,893,659.1999999999998,892.9083207981566,659.1375144590424,889.2000000000007,656.5999999999999,888.9547118646042,656.9682927582212,886.8001664100884,660.2001109399953,880.4000000000015,669.8000000000002,885.4000000000015,673,885.5999999999985,673.1999999999998]],8],farA=["8538405YJ3983H_part3-0",140,11377552,0,[[906,687,914,673,893,659,892.9084337349414,659.1373493975902,893,659.1999999999998,889,665.4000000000001,889.5999999999985,667.4000000000001,889,668.2999999999984,889,669,894,672,891,677]]],farB=["8538404YJ3983H_part3-0",72,11048583,0,[[873,673,868,679,872,682,876,672,878,673,886.7996687731356,660.1997757484323,888.9538575326624,656.9683112920529,879,650,873,659,870,657,862,668,868,672,870,670]]];
const context=[["8538407YJ3983H_part10-0",190,12365726,0,[[887,716,893,706,886,702,891,695,878,686,869,699,869,705],[885,704,883,707,872,700,874,697]]],["8538405YJ3983H_part3-0",140,11377552,0,[[891,677,906,687,914,673,893,659,889,665,889,669,894,672]]],["8538406YJ3983H_part4-0",112,10260097,0,[[886,683,881,680,885,673,880,670,872,682,893,696,898,699,906,687,891,677]]],["8538408YJ3983H_part4-0",70,11047557,0,[[858,704,869,686,848,679,837,695]]],["8538404YJ3983H_part3-0",72,11048583,0,[[870,670,873,673,868,679,872,682,876,672,878,673,889,657,879,650,873,659,870,657,862,668,868,672]]],["8538402YJ3983H_part2-0",70,10651772,0,[[832,642,857,658,868,642,843,626]]],["8538403YJ3983H_part1-0",60,10786953,1,[[864,666,876,648,868,642,855,661]]]];
const rawId=r=>r[0]?.startsWith(':cat-')?r[0].slice(5):r[0]?.startsWith('cat-')?r[0].slice(4):r[0];
function inContext(r,sx,sz){
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const f of r[4])for(let i=0;i<f.length;i+=2){
  const x=sx*500+.5*f[i],z=sz*500+.5*f[i+1];x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
 }
 return x1>=8430&&x0<=8458&&z1>=1324&&z0<=1344;
}
const oldGround=(r,heightAt)=>r[4][0].flatMap((v,i)=>i%2===0?[heightAt(8000+v/2,1000+r[4][0][i+1]/2)]:[]).sort((a,b)=>a-b);
export function cendoya49Far(parcels,key,heightAt){
 if(key!=='aerial-puerto'||!parcels||typeof heightAt!=='function')return null;
 const matches=[],near=[],ids=[priorFar[0],oldFarA[0],oldFarB[0]];
 for(const [sector,rows] of Object.entries(parcels)){
  const [sx,sz]=sector.split('_').map(Number);
  for(const r of rows){if(ids.includes(rawId(r)))matches.push([sector,r]);if(inContext(r,sx,sz))near.push([sector,r]);}
 }
 if(matches.length!==2||matches.some(([s])=>s!=='16_2')||near.length!==context.length||
    near.some(([s,r])=>s!=='16_2'||!context.some(v=>same(v,r)))||context.some(v=>near.filter(([,r])=>same(v,r)).length!==1))return null;
 const a=matches.find(([,r])=>same(r,oldFarA))?.[1],b=matches.find(([,r])=>same(r,oldFarB))?.[1];if(!a||!b)return null;
 const tops=[];
 for(const r of [oldFarA,oldFarB,priorFar]){
  const g=oldGround(r,heightAt),mid=g[g.length>>1],high=g.at(-1);
  if(!g.every(Number.isFinite)||mid<3.8||mid>4.8||high<mid||high>5.2)return null;
  tops.push(Math.max(mid+r[1]*.1,high+.6));
 }
 if(peak<=tops[2]+.5)return null;
 const records=parcels['16_2'],i=records.indexOf(a),j=records.indexOf(b);if(i<0||j<0||i===j)return null;
 const A=structuredClone(farA),B=structuredClone(farB),P=structuredClone(farP);
 records[i]=A;records[j]=B;records.push(P);
 return {neighbours:new Map([[A,tops[0]],[B,tops[1]]]),row:P,plane:{at,peak}};
}
export function cendoya49FarTint(a,b){
 const P=target.rings[0][3],Q=target.rings[0][4],dx=Q[0]-P[0],dz=Q[1]-P[1],L=Math.hypot(dx,dz);
 const on=([x,z])=>Math.abs((x-P[0])*dz-(z-P[1])*dx)/L<=.001&&((x-P[0])*dx+(z-P[1])*dz)/(L*L)>=-.001&&((x-P[0])*dx+(z-P[1])*dz)/(L*L)<=1.001;
 return on(a)&&on(b)?'#bd9791':null;
}

// Classic has an independently simplified six-corner outline and a much
// closer stock 19m cornice. Preserve its other existing lower walls/window
// positions, replace only the same observable public face and roof cap.
const classicCoords=[[-0.220571,39.6595404],[-0.2206009,39.6595565],[-0.2205477,39.6596143],[-0.2205255,39.6596022],[-0.2205502,39.6595756],[-0.2205475,39.6595661],[-0.220571,39.6595404]];
const classicWorld=[[8442.822272651247,1336.6192558854818],[8440.201445892919,1334.9115146230906],[8444.567249517888,1328.3538105906919],[8446.513649512082,1329.6379888560623],[8444.485859805602,1332.656471837312],[8444.750198651338,1333.7038710266352]];
const nearPt=(a,b)=>a?.length===2&&Math.hypot(a[0]-b[0],a[1]-b[1])<.12;
export function cendoya49Classic(b,worldRings,base,groundHigh,stockRoof){
 if(b?.id!==target.id||b.parentId!=='8538405YJ3983H'||b.height!==null||b.levels!==5||b.kind!=='yes'||
    b.roofShape!==null||!Array.isArray(b.holes)||b.holes.length!==0||b.surfaceHeightEstimate!==undefined||b.roofColor!=='#b19889'||
    b.source!=='note1'||b.sourceDate!=='2026-08-21'||!same(b.coordinates,classicCoords)||
    worldRings.length!==1||worldRings[0].length!==6||worldRings[0].some((p,i)=>!nearPt(p,classicWorld[i]))||Math.abs(base-4)>1e-6||Math.abs(groundHigh-4)>1e-6||Math.abs(stockRoof-19)>1e-6)return null;
 const ring=worldRings[0],A=target.rings[0][3],B=target.rings[0][4],edges=[];
 for(let i=0;i<ring.length;i++){const a=ring[i],q=ring[(i+1)%ring.length];if((nearPt(a,A)&&nearPt(q,B))||(nearPt(a,B)&&nearPt(q,A)))edges.push(i);}
 if(edges.length!==1)return null;
 const i=edges[0],tower={at,peak};
 const front=buildFace(ring[i],ring[(i+1)%ring.length],tower,base,base-1.3);
 return front.length?{...tower,front,index:i}:null;
}
