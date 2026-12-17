// Exposed rims by the exterior information panel at Sant Jordi.
// Plan anchors: PNOA 2024, checked against 2021 and the OSM survey point.
// Form only: photographs from different visits distinguish the angular rim
// from the rounded one. No cut, floor, connection or public route is added.
const mouths=[
 {component:'sant-jordi-brocal-angular',ll:[-.2817084944,39.6756738963],width:1.55,depth:1.43,opening:[.89,.83],shape:.34,angle:-.13,lift:.185},
 {component:'sant-jordi-brocal-curvo',ll:[-.2817116146,39.6756567633],width:1.57,depth:1.54,opening:[1.02,.96],shape:.96,angle:.07,lift:.235}
];
export function buildSantJordiRims({batch,keyFor,project,heightAt,qa,detail}){
 const count=detail==='full'?24:16,parts=[];
 const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
 for(const p of mouths){
  const c=project(...p.ll),u=Math.cos(p.angle),v=Math.sin(p.angle),vector=[],inner=[],foot=[],upper=[];
  for(let i=0;i<count;i++){
   const a=2*Math.PI*i/count,xx=Math.cos(a),zz=Math.sin(a);
   const cx=Math.sign(xx)*Math.abs(xx)**p.shape,cz=Math.sign(zz)*Math.abs(zz)**p.shape;
   const uneven=1+.046*Math.sin(5*a+.75)+.038*Math.cos(7*a+.38);
   const point=(x,z)=>[c.x+u*x-v*z,c.z+v*x+u*z];
   const q=point(cx*p.width*.5*uneven,cz*p.depth*.5*uneven);
   const h=point(cx*p.opening[0]*.5,cz*p.opening[1]*.5);
   const crest=heightAt(q[0],q[1])+p.lift+.035*Math.sin(a*3+1.4)+.025*Math.cos(a*7);
   upper.push([q[0],crest,q[1]]);
   inner.push([h[0],crest-.028,h[1]]);
   foot.push([q[0],Math.min(crest-.04,heightAt(q[0],q[1])-.15),q[1]]);
   // Stop at the existing terrain. This is the visible lip, not a reconstruction
   // of the chamber or its depth; the ground underneath is unmodified.
   vector.push([h[0],Math.min(crest-.053,heightAt(h[0],h[1])-.05),h[1]]);
  }
  for(let i=0;i<count;i++){
   const j=(i+1)%count,cap=[],face=[],edge=[];
   quad(cap,upper[i],inner[i],inner[j],upper[j]);
   quad(face,foot[i],upper[i],upper[j],foot[j]);
   quad(edge,inner[i],vector[i],vector[j],inner[j]);
   const tint=.87+.065*Math.sin(i*1.72)+.034*Math.cos(i*2.7);
   batch.raw(keyFor('san-fernando',p.component,'unknown','worn-ashlar'),cap,tint);
   batch.raw(keyFor('san-fernando',p.component,'unknown','rubble'),face,tint*.91);
   batch.raw(keyFor('san-fernando',p.component,'unknown','east-masonry'),edge,tint*.76);
  }
  parts.push({component:p.component,coordinate:p.ll,width:p.width,depth:p.depth,approximate:true,addsRoute:false,interiorDepth:null});
 }
 qa.santJordiRims=parts;
}

// Subtract only the extra rendered ribbon over the stone outskirts. Nothing
// is changed in OSM, path height controls, collision or walking directions.
export function isSantJordiRimPath(road){
 const id=String(road.osmId??road.osm??road.id).replace(/^way\//,'').split(':')[0];
 return road.kind==='path'&&!road.offset&&!road.deck&&(id==='523551304'||id==='733053981');
}
export function santJordiRimPathMasks(project){
 return mouths.map(p=>{
  const c=project(...p.ll),u=Math.cos(p.angle),v=Math.sin(p.angle);
  const corners=Array.from({length:24},(_,i)=>{
   const a=Math.PI*i/12,x=Math.cos(a),z=Math.sin(a);
   const r=(val,d)=>Math.sign(val)*Math.abs(val)**p.shape*(d*.545+.09);
   const dx=r(x,p.width),dz=r(z,p.depth);
   return [c.x+u*dx-v*dz,c.z+v*dx+u*dz];
  });
  return {x:c.x,z:c.z,corners};
 });
}
export function santJordiNearMasks(points,masks){
 const loX=Math.min(...points.map(p=>p[0])),hiX=Math.max(...points.map(p=>p[0]));
 const loZ=Math.min(...points.map(p=>p[2])),hiZ=Math.max(...points.map(p=>p[2]));
 return masks.filter(m=>m.x+1.6>=loX&&m.x-1.6<=hiX&&m.z+1.6>=loZ&&m.z-1.6<=hiZ);
}
export function clipSantJordiRimPath(points,masks,emit){
 let pieces=[points];
 for(const {corners} of masks){
  const remaining=[];
  for(const polygon of pieces){
   let inside=polygon;
   for(let i=0;i<corners.length&&inside.length>=3;i++){
    const [x,z]=corners[i],[xx,zz]=corners[(i+1)%corners.length],dx=xx-x,dz=zz-z;
    const edge=p=>dx*(p[2]-z)-dz*(p[0]-x);
    const keep=[],outside=[];
    for(let j=0;j<inside.length;j++){
     const a=inside[j],b=inside[(j+1)%inside.length],d=edge(a),e=edge(b);
     (d>=0?keep:outside).push(a);
     if((d>=0)!==(e>=0)){
      const t=d/(d-e),s=a.map((v,k)=>v+(b[k]-v)*t);
      keep.push(s);outside.push(s);
     }
    }
    if(outside.length>=3)remaining.push(outside);
    inside=keep;
   }
  }
  pieces=remaining;
 }
 for(const p of pieces)for(let i=1;i+1<p.length;i++){
  const [a,b,c]=[p[0],p[i],p[i+1]];
  if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))>1e-8)emit(a,b,c);
 }
}
export function nearSantJordiRim(p,masks){
 return masks.some(({corners})=>corners.every(([x,z],i)=>{
  const [xx,zz]=corners[(i+1)%corners.length];
  return (xx-x)*(p[1]-z)-(zz-z)*(p[0]-x)>=0;
 }));
}
