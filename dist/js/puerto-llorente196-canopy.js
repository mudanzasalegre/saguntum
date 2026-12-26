// Llorente 196, Puerto. Open canopy over the existing single-storey terrace.
// CNIG paired 50 cm core fit and licensed PNOA roof colour; observed open
// structure in July 2018 and Aug 2022. Brick parapet / member sections are
// visual interpretations, NOT measured architectural details.
const raw='8341127YJ3984A_part1-0',id='cat-'+raw,sector='16_2';
const ring=[[8212.3,1115],[8207.9,1112.1],[8207.3,1113.2],[8205.9,1115.5],[8210.3,1118.3]];
const fabric=[id,'s/s/s/f/s',[3,.5],null,1930,'jtsis'];
const rear=['8341127YJ3984A_part2-0',56,11181972,0,[[431,220,426,218,430,212,425,209,416,224,425,230]]];
const east=['8341126YJ3984A_part2-0',62,11179915,0,[[434,236,444,221,434,215,433,218,437,220,435,223,431,220,425,230]]];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export const canopyTop=([x,z])=>13.25350968879+.02860635123*(x-8209.13)-.05218561880*(z-1115.25);
export function useLlorente196(b,rings,record,deck){
 return b.id===id&&b.usage==='residential'&&b.heightSource==='lidar'&&b.height===3&&b.levels===1&&b.roofColor==='#ceccc3'&&
  same(rings,[ring])&&same(record,fabric)&&deck>9.9&&deck<10.25;
}
// Existing packed neighbours have zero intersection with the unrounded
// cadastral P1. Use exact non-rounded half-metre offsets; no other raw row
// or native heritage ownership is changed.
export function withLlorente196Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto'||typeof heightAt!=='function')return null;
 const ground=ring.map(p=>heightAt(...p)).sort((a,b)=>a-b),deck=Math.max(ground[2]+3,ground[4]+.6);
 if(!Number.isFinite(deck)||deck<9.9||deck>10.25)return null;
 const rows=parcels[sector]??[];
 if(![rear,east].every(w=>rows.filter(r=>same(r,w)).length===1)||
    Object.values(parcels).some(list=>list.some(r=>r[0]===raw||r[0]===':'+id)))return null;
 const p=[raw,30,0xceccc3,0,[ring.flatMap(([x,z])=>[(x-8000)*2,(z-1000)*2])],8];
 parcels[sector]=[...rows,p];return p;
}
// All faces oriented for the worker's reverse fan. No upper shell or new
// openings, and no new collision envelope. Only two independently visible
// thin columns, one continuous conservative roof plane, and front parapet.
export function emitLlorente196(deck,face){
 if(!Number.isFinite(deck)||deck<9.9||deck>10.25)return false;
 const a=ring[3],b=ring[4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
 const xy=(u,v)=>[a[0]+dx*u+dz*v,a[1]+dz*u-dx*v];
 const points=(u,v,w,d)=>[xy(u,v),xy(u+w,v),xy(u+w,v+d),xy(u,v+d)];
 const prism=(p,y0,y1,tone,surface,capTone=tone)=>{
  const lo=p.map(q=>[q[0],y0(q),q[1]]),hi=p.map(q=>[q[0],y1(q),q[1]]);
  const centre=[0,1,2].map(j=>(lo.reduce((s,q)=>s+q[j],0)+hi.reduce((s,q)=>s+q[j],0))/(2*p.length));
  const emit=(pts,c,surf,roofTop=false)=>{
   const [u,v,w]=pts,dx=v[0]-u[0],dy=v[1]-u[1],dz=v[2]-u[2],ax=w[0]-u[0],ay=w[1]-u[1],az=w[2]-u[2];
   const sign=(dy*az-dz*ay)*(u[0]-centre[0])+(dz*ax-dx*az)*(u[1]-centre[1])+(dx*ay-dy*ax)*(u[2]-centre[2]);
   if(Math.hypot(dy*az-dz*ay,dz*ax-dx*az,dx*ay-dy*ax)<1e-10)return;
   face(sign>0?pts.slice().reverse():pts,surf,c,roofTop);
  };
  emit(lo,capTone,surface);emit(hi,capTone,surface,surface===6);
  for(let i=0;i<p.length;i++){let j=(i+1)%p.length;emit([lo[i],lo[j],hi[j],hi[i]],tone,surface);}
 };
 // The middle cadastral point is near-collinear; stay inside polygon by
 // selecting the exact pentagon (all five corners) rather than extending it.
 const slabExact=ring;
 prism(slabExact,p=>canopyTop(p)-.085,canopyTop,'#e1e0d9',6,'#e1e2de');
 const brick=points(.04,.035,L-.08,.15);
 prism(brick,()=>deck+.004,()=>deck+1.12,'#a85b42',1,'#a75b42');
 for(const u of [.25,L-.30]){
  const frame=points(u,.22,.07,.07);
  prism(frame,()=>deck+.004,p=>canopyTop(p)-.085,'#687779',8);
 }
 return true;
}
