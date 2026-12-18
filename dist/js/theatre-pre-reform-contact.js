// Visual clearance for the historical terrain. Do not change the terrain
// sampler or any part of the monument itself. Work only where a triangle
// of the reconstructed ground actually overlaps a documented tread.
const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
const metricBin=2.7;
const limits=poly=>{
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(const [x,z]of poly){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);}
 return [l,t,r,b];
};
function bins([l,t,r,b],visit){
 for(let z=Math.floor(t/metricBin);z<=Math.floor(b/metricBin);z++)
  for(let x=Math.floor(l/metricBin);x<=Math.floor(r/metricBin);x++)visit(x+':'+z);
}
function intersect(ground,cap){
 let poly=ground;
 for(let i=0;i<3;i++){
  const [x,z]=cap[i],[u,v]=cap[(i+1)%3],dx=u-x,dz=v-z,out=[];
  let p=poly[poly.length-1],s=cross(dx,dz,p[0]-x,p[1]-z);
  for(const q of poly){
   const t=cross(dx,dz,q[0]-x,q[1]-z);
   if((s>=0)!==(t>=0)){
    const k=s/(s-t);out.push([p[0]+k*(q[0]-p[0]),p[1]+k*(q[1]-p[1])]);
   }
   if(t>=0)out.push(q);p=q;s=t;
  }
  if(out.length<3)return null;
  poly=out;
 }
 let area=0;const [x0,z0]=poly[0];for(let i=1;i<poly.length-1;i++)
  area+=cross(poly[i][0]-x0,poly[i][1]-z0,poly[i+1][0]-x0,poly[i+1][1]-z0);
 return Math.abs(area)>1e-6?poly:null;
}
// A display clearance, not an archaeological depth. Where the required
// cut exceeds this limit there is insufficient evidence for the joint.
const MAX_OUTER_CUT=.65;
export function caveaContactSurface(cavea,{includeOuter=true}={}){
 const caps=[];
 for(const mesh of cavea.children){
  const kind=mesh.userData.historicalGroundContact;
  if(!kind)continue;
  const pos=mesh.geometry.attributes.position;
  mesh.updateWorldMatrix(true,false);
  const m=mesh.matrixWorld.elements;
  for(let i=0;i<pos.count;i+=3){
   const pa=[],localY=pos.getY(i);
   if(Math.abs(localY-pos.getY(i+1))>1e-4||Math.abs(localY-pos.getY(i+2))>1e-4)continue;
   let inner=kind!=='annular-landing',outer=includeOuter&&kind!=='radial-infill';
   for(let j=i;j<i+3;j++){
    const x=pos.getX(j),z=pos.getZ(j),r=Math.hypot(x,z);
    if(z<7||r<9.5||r>32.2)inner=false; // pre-existing interior mask
    if(kind==='seating'&&(z<2.8||r<9.5||r>34.05))outer=false;
    pa.push([x*m[0]+z*m[8]+m[12],x*m[2]+z*m[10]+m[14]]);
   }
   if(!inner&&!outer)continue;
   const [a,b,c]=pa,det=cross(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1]);
   if(Math.abs(det)<1e-7)continue;
   if(det<0)pa.reverse();
   caps.push({pa,level:localY*m[5]+m[13],...(inner?{}:{maximumAllowed:MAX_OUTER_CUT})});
  }
 }
 return buildGroundContact(caps);
}
export function buildGroundContact(caps){
 const index=new Map();
 let L=Infinity,R=-Infinity,T=Infinity,B=-Infinity;
 for(const cap of caps){
  const area=limits(cap.pa),[l,t,r,b]=area;
  L=Math.min(L,l);R=Math.max(R,r);T=Math.min(T,t);B=Math.max(B,b);
  bins(area,k=>{if(!index.has(k))index.set(k,[]);index.get(k).push(cap);});
 }
 return {
  authoredTriangles:caps.length,
  fit(verts,triangles,clearance=.045,maximumAllowed=Infinity){
   const cut=new Float64Array(verts.length/3);let overlaps=0,needed=0,ignored=0;
   for(let i=0;i<triangles.length;i+=3){
    const ix=triangles[i],iz=triangles[i+1],iw=triangles[i+2];
    const g=[ix,iz,iw].map(v=>[verts[v*3],verts[v*3+2]]),[a,b,c]=g;
    const range=limits(g),[l,t,r,bottom]=range;
    if(r<L||l>R||bottom<T||t>B)continue;
    const dx=b[0]-a[0],dz=b[1]-a[1],ex=c[0]-a[0],ez=c[1]-a[1],det=cross(dx,dz,ex,ez);
    if(Math.abs(det)<1e-8)continue;
    const candidates=new Set();
    bins(range,key=>{for(const t of index.get(key)||[])candidates.add(t);});
    if(!candidates.size)continue;
    const ay=verts[ix*3+1],dy=verts[iz*3+1]-ay,ey=verts[iw*3+1]-ay;
    let excess=0;
    for(const k of candidates){
     const overlap=intersect(g,k.pa);if(!overlap)continue;overlaps++;
     let neededForCap=0;
     for(const [x,z]of overlap){
      const u=cross(x-a[0],z-a[1],ex,ez)/det,v=cross(dx,dz,x-a[0],z-a[1])/det;
      const ceiling=k.levelAt?k.levelAt(x,z):k.level;
      neededForCap=Math.max(neededForCap,ay+u*dy+v*ey-ceiling+clearance);
     }
     if(neededForCap>(k.maximumAllowed??Infinity)){ignored++;continue;}
     excess=Math.max(excess,neededForCap);
    }
    if(excess>maximumAllowed){ignored++;continue;}
    if(excess>.001){needed++;for(const j of [ix,iz,iw])cut[j]=Math.max(cut[j],excess);}
   }
   let vertices=0,maxLowering=0;
   for(let i=0;i<cut.length;i++)if(cut[i]){verts[i*3+1]-=cut[i];vertices++;maxLowering=Math.max(maxLowering,cut[i]);}
   return {overlaps,adjustedFaces:needed,vertices,maxLowering,clearance,ignored};
  }
 };
}
