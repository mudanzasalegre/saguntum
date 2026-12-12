// The east landing is distinct from the covered floor and from the modern
// approach on the side of Armas. These sections follow the light track in
// ICV RGB 2025 and the worn shoulders in the documentary reverse photograph.
// They are an interpretation of its visual extent, not a surveyed paving limit.
const ROWS=[
 // v along the gate normal, lateral centre u, full width
 [-6.9,-.12,3.126],[-7.95,-.14,2.77],[-9.60,-.18,2.95],
 [-11.40,-.75,3.43],[-13.55,-1.47,3.68],[-14.45,-1.68,3.76],
 [-16.90,-1.72,3.05],[-18.94,-2.16,2.05],
];
const relevant=new Set(['180732342','733215256']);
const component='almenara-salida-oriental';
const areaOf=p=>p.reduce((a,b,i)=>{const c=p[(i+1)%p.length];return a+b.x*c.z-b.z*c.x;},0)*.5;
const bounds=p=>[Math.min(...p.map(v=>v.x)),Math.min(...p.map(v=>v.z)),Math.max(...p.map(v=>v.x)),Math.max(...p.map(v=>v.z))];
const overlaps=(a,b)=>a[2]>=b[0]&&a[0]<=b[2]&&a[3]>=b[1]&&a[1]<=b[3];
// Subtract a convex quadrilateral from a convex strip segment, carrying
// every exterior piece through to the next registered cross-section.
function subtract(subject,mask){
 const sign=Math.sign(areaOf(mask)),outside=[];
 let poly=subject;
 for(let i=0;i<mask.length&&poly.length>=3;i++){
  const a=mask[i],b=mask[(i+1)%mask.length],inner=[],outer=[];
  const dist=p=>sign*((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x));
  for(let j=0;j<poly.length;j++){
   const p=poly[j],q=poly[(j+1)%poly.length],vp=dist(p),vq=dist(q);
   (vp>=0?inner:outer).push(p);
   if((vp>=0)!==(vq>=0)){
    const t=vp/(vp-vq),point={x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};
    inner.push(point);outer.push(point);
   }
  }
  if(outer.length>=3&&Math.abs(areaOf(outer))>1.e-5)outside.push(outer);
  poly=inner;
 }
 return outside;
}
export function almenaraDeparture(gate,conformingPolygon){
 const c=Math.cos(gate.yaw),s=Math.sin(gate.yaw);
 const transform=(u,v)=>({x:gate.x+u*c+v*s,z:gate.z-u*s+v*c});
 const pairs=ROWS.map(([v,u,w])=>[transform(u-w/2,v),transform(u+w/2,v)]);
 const sections=pairs.slice(1).map((row,i)=>{
  const mask=[pairs[i][0],pairs[i][1],row[1],row[0]];
  return {mask,bounds:bounds(mask)};
 });
 return {
  cut(id,poly){
   if(!relevant.has(id))return [poly];
   let pieces=[poly];const box=bounds(poly);
   for(const sect of sections)if(overlaps(box,sect.bounds)){
    pieces=pieces.flatMap(p=>overlaps(bounds(p),sect.bounds)?subtract(p,sect.mask):[p]);
   }
   return pieces;
  },
  draw(){
   for(const {mask} of sections)conformingPolygon(mask,{
    regionId:'almenara',component,period:'modern',kind:'worn-ashlar',offset:.105,cell:.55,
   });
  },
 };
}
