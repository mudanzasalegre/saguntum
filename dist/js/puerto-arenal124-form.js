// Concepción Arenal 124, RC8241413 P1. Two dated street references and CNIG
// MDS/MDT 50 cm support the shallow front roof + taller rear envelope.
// The exact transition d=3m is an interpretation, not a surveyed seam.
// Keep cadastral footprint and no new traversable space or generic apertures.
export const ARENAL124='cat-8241413YJ3984A_part1-0';
const rawId=ARENAL124.slice(4),sector='16_2',r0=[[8140.5,1032.3],[8138.8,1031.2],[8136.4,1029.7],[8134.3,1033.5],[8138.3,1035.9]],
 fabric0=[ARENAL124,'s/s/s/f/s',[3,.5],null,1930,'de63c'],
 far0=[rawId,88,11839643,0,[[281,64.6,277.6,62.4,272.8,59.4,268.6,67,276.6,71.8]],8],
 neighbors=[
 ['8241413YJ3984A_part2-0',100,11906721,0,[[278,62,287,47,282,44,273,59]]],
 ['8241414YJ3984A_part3-0',100,11576984,0,[[273,59,282,44,278,41,276,45,273,43,272,45,265,41,258,54,267,59,269,57]]],
 ['8241412YJ3984A_part1-0',60,10786956,1,[[286,77,300,55,294,51,289,59,286,57,277,72]]]
 ];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const clone=x=>JSON.parse(JSON.stringify(x));
export function withArenal124Aerial(parcels,key,heightAt){
 if(typeof heightAt!=='function'||r0.some(p=>Math.abs(heightAt(...p)-8)>.00001)||key!=='aerial-puerto'||Object.values(parcels).some(v=>v.some(r=>r[0]===rawId||r[0]===':'+ARENAL124)))return null;
 const near=[];for(const [k,rows] of Object.entries(parcels)){const [ix,iz]=k.split('_').map(Number);
  for(const row of rows){const a=row[4][0],xs=a.filter((_,i)=>!(i%2)).map(v=>ix*500+v*.5),zs=a.filter((_,i)=>i%2).map(v=>iz*500+v*.5);
   if(Math.max(...xs)>=8133.9&&Math.min(...xs)<=8140.9&&Math.max(...zs)>=1029.3&&Math.min(...zs)<=1036.3)near.push({k,row});
  }
 }
 if(near.length!==3||!neighbors.every(r=>near.some(v=>v.k===sector&&same(v.row,r))))return null;
 const part=clone(far0);parcels[sector]=[...(parcels[sector]??[]),part];return part;
}
const a=r0[3],b=r0[4],L=Math.hypot(4,2.4),tx=4/L,tz=2.4/L,nx=-tz,nz=tx;
const t=p=>(p[0]-a[0])*tx+(p[1]-a[1])*tz,d=p=>-(p[0]-a[0])*nx-(p[1]-a[1])*nz;
const step=3.0,low=p=>14.2668881+.00447653*t(p)+.0868988153*d(p),high=16.68609;
const h=(p,rear)=>rear?high:low(p),mix=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
const clipped=(r,rear)=>{
 const P=[];for(let i=0;i<r.length;i++){let p=r[i],q=r[(i+1)%r.length],f=d(p)-step,g=d(q)-step;
  if((rear?f:-f)>=0)P.push(p);if(f*g<0)P.push(mix(p,q,f/(f-g)));
 }return P;
}
const area=r=>r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-p[1]*q[0]},0)/2;
export function arenal124Plan({mode,id,raw,rings,fabric,stockTop,groundAt,sideTint,farPart,fine=false}){
 if(id!==ARENAL124||rings?.length!==1||!Number.isFinite(stockTop)||typeof groundAt!=='function')return null;
 const r=rings[0];if(r.length!==r0.length||!r.every((p,i)=>Math.hypot(p[0]-r0[i][0],p[1]-r0[i][1])<.000001))return null;
 if(mode==='tile'){
  if(raw?.id!==id||raw.height!==8.8||raw.levels!==1||raw.heightSource!=='lidar'||raw.usage!=='residential'||raw.roofColor!=='#b4a89b'||!same(fabric,fabric0))return null;
 }else if(mode==='aerial'){if(raw!==farPart||!same(raw,far0))return null;}else return null;
 if(Math.abs(stockTop-16.8)>.00001||r.some(p=>Math.abs(groundAt(...p)-8)>.00001))return null;
 const p0=clipped(r,false),p1=clipped(r,true);
 if(p0.length<3||p1.length<3||Math.abs(Math.abs(area(p0))+Math.abs(area(p1))-Math.abs(area(r)))>.0001)return null;
 const faces=[],out=[nx,0,nz],inside=out.map(x=>-x),left=[-tx,0,-tz],right=[tx,0,tz],up=[0,1,0],down=[0,-1,0];
 const orange='#b76745',topWall='#9d6047',plinth='#aaa39b',stone='#a7a5a0',iron='#353736',door='#817c72',light='#ddd3c1',cover='#a5a096',rearRoof='#b4a89b';
 function poly(P,tint,kind,want){
  for(let i=1;i<P.length-1;i++){let A=P[0],B=P[i],C=P[i+1],u=B.map((v,j)=>v-A[j]),v=C.map((v,j)=>v-A[j]),q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],dot=q.reduce((s,w,j)=>s+w*want[j],0);
   if(Math.abs(dot)>1e-8)faces.push({points:dot>0?[A,B,C]:[A,C,B],tint,kind});
  }
 }
 const xy=(p,y)=>[p[0],y,p[1]],bottom=p=>mode==='aerial'?8:6.8;
 for(const [q,rear] of [[p0,false],[p1,true]])poly(q.map(v=>xy(v,h(v,rear))),rear?rearRoof:cover,'roof',up);
 // The roof seam is a conservative blind step, not a reconstructed interior.
 const seam=p0.filter(v=>Math.abs(d(v)-step)<.00001);
 if(seam.length!==2)return null;
 poly([xy(seam[0],low(seam[0])),xy(seam[1],low(seam[1])),xy(seam[1],high),xy(seam[0],high)],sideTint||rearRoof,'side',out);
 const s=Math.sign(area(r));
 for(let i=0;i<r.length;i++){if(i===3)continue;
  const A=r[i],B=r[(i+1)%r.length],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),N=[s*dz/len,0,-s*dx/len],p=d(A)-step,q=d(B)-step,ts=p*q<0?[0,p/(p-q),1]:[0,1];
  for(let k=1;k<ts.length;k++){let l=mix(A,B,ts[k-1]),v=mix(A,B,ts[k]),rear=d(mix(l,v,.5))>=step;
   poly([xy(l,bottom(l)),xy(v,bottom(v)),xy(v,h(v,rear)),xy(l,h(l,rear))],sideTint||orange,'side',N);
  }
 }
 const pos=(u,y,v=0)=>[a[0]+(b[0]-a[0])*u+nx*v,y,a[1]+(b[1]-a[1])*u+nz*v];
 const roofAt=u=>low(mix(a,b,u)),base=mode==='aerial'?8:6.8,depth=mode==='aerial'?0:fine?.105:.025;
 const rect=(l,r,b,t,v,col,kind='front')=>{if(r-l>1e-7&&t-b>1e-7)poly([pos(l,b,v),pos(r,b,v),pos(r,t,v),pos(l,t,v)],col,kind,out)};
 function paint(l,r,b,t){
  rect(l,r,b,Math.min(t,8.94),0,plinth,'plinth');
  rect(l,r,Math.max(b,8.94),Math.min(t,11.06),0,orange);
  rect(l,r,Math.max(b,11.06),Math.min(t,11.15),0,light,'trim');
  rect(l,r,Math.max(b,11.15),t,0,orange);
 }
 function box(l,r,b,t,d0,d1,col,kind){
  poly([pos(l,b,d1),pos(r,b,d1),pos(r,t,d1),pos(l,t,d1)],col,kind,out);
  poly([pos(l,b,d0),pos(l,b,d1),pos(l,t,d1),pos(l,t,d0)],col,kind,left);
  poly([pos(r,b,d0),pos(r,b,d1),pos(r,t,d1),pos(r,t,d0)],col,kind,right);
  poly([pos(l,t,d0),pos(r,t,d0),pos(r,t,d1),pos(l,t,d1)],col,kind,up);
  poly([pos(l,b,d0),pos(r,b,d0),pos(r,b,d1),pos(l,b,d1)],col,kind,down);
 }
 const openings=[{l:.22,r:.44,b:8.95,h:10.47,type:'grille'},{l:.60,r:.83,b:8.02,h:10.83,type:'door'}];
 let stop=0;
 for(const o of openings){const {l,r,b,h,type}=o;paint(stop,l,base,11.15);paint(l,r,base,b);paint(l,r,h,11.15);
  if(depth){
   poly([pos(l,b),pos(l,b,-depth),pos(l,h,-depth),pos(l,h)],stone,'plinth',right);
   poly([pos(r,b),pos(r,b,-depth),pos(r,h,-depth),pos(r,h)],stone,'plinth',left);
   poly([pos(l,h),pos(r,h),pos(r,h,-depth),pos(l,h,-depth)],stone,'plinth',down);
   poly([pos(l,b),pos(r,b),pos(r,b,-depth),pos(l,b,-depth)],stone,'plinth',up);
  }
  rect(l,r,b,h,-depth,type==='grille'?'#77766d':door,'closure');
  if(type==='grille'){for(let i=0,n=mode==='aerial'?3:fine?6:4;i<n;i++){let u=l+(r-l)*(i+.5)/n,w=.014/L;rect(u-w,u+w,b+.025,h-.025,.005,iron,'closure');}}
  else{rect(l-.012,l,b,h,.003,plinth,'plinth');rect(r,r+.012,b,h,.003,plinth,'plinth');}
  stop=r;
 }
 paint(stop,1,base,11.15);
 // Opaque recessed upper backing and an unmistakable blind projecting panel.
 // Not an inferred room/open terrace, and no new upper windows.
 poly([pos(0,11.15),pos(1,11.15),pos(1,roofAt(1)),pos(0,roofAt(0))],topWall,'front',out);
 box(.028,.972,11.23,12.94,0,.40,orange,'balcony');
 // Visible sheet eave is a small neutral projection, not a measured tile pattern.
 poly([pos(.008,roofAt(.008)),pos(.992,roofAt(.992)),pos(.992,roofAt(.992)-.016,.18),pos(.008,roofAt(.008)-.016,.18)],cover,'roof',up);
 poly([pos(.008,roofAt(.008)-.05),pos(.992,roofAt(.992)-.05),pos(.992,roofAt(.992)-.066,.18),pos(.008,roofAt(.008)-.066,.18)],cover,'roof',down);
 return {faces,roof:high,eave:Math.max(roofAt(0),roofAt(1)),outerHeights:r.map(p=>h(p,d(p)>=step)),lowRing:p0,highRing:p1,openings:2};
}
