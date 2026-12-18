// San Fernando, middle of the plaza above the northern retaining wall.
// Plan and alignments: ICV 2025 and mapped road; ground finish: November 2025
// and September 2026 photos. The band and edging widths are interpretations.
export const SAN_FERNANDO_TRACK=Object.freeze({
 key:'san-fernando-gravilla',road:'1204891830',
 from:Object.freeze([-.2791444,39.6757826]),to:Object.freeze([-.2797219,39.6757099]),
 pitch:1.55,edgeSouth:.255,edgeNorth:.875
});
export function isSanFernandoTrack(road,k){
 const s=SAN_FERNANDO_TRACK,a=road.coordinates[k],b=road.coordinates[k+1];
 if(String(road.id)!==s.road||!a||!b)return false;
 return a.every((v,i)=>Math.abs(v-s.from[i])<1e-8)&&b.every((v,i)=>Math.abs(v-s.to[i])<1e-8);
}

// Low edging follows the already draped road, and does not change its walk
// surface or terrain. The dark rims are visible in 2025 and 2026 photographs;
// height/width are visual approximations, not measured construction levels.
export const SAN_FERNANDO_EDGING=Object.freeze({reveal:.044,halfWidth:.016});
export function sanFernandoEdging(p,uv,width,{edges=[SAN_FERNANDO_TRACK.edgeSouth,SAN_FERNANDO_TRACK.edgeNorth],profile=SAN_FERNANDO_EDGING,span=null}={}){
 const out=[],tex=[],eps=1e-8,half=profile.halfWidth/width,up=profile.reveal;
 if(!Number.isFinite(half)||half<=0||half>.08||p.length%9||uv.length!==p.length/3*2)return {positions:out,uv:tex};
 const at=i=>[p[i*3],p[i*3+1],p[i*3+2],uv[i*2],uv[i*2+1]];
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function clip(poly,value,dir,axis=4){
  const res=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],d=(a[axis]-value)*dir,e=(b[axis]-value)*dir;
   if(d>=-eps)res.push(a);
   if((d>eps&&e< -eps)||(d< -eps&&e>eps)){const v=lerp(a,b,d/(d-e));v[axis]=value;res.push(v);}
  }
  return res;
 }
 function tri(a,b,c,ha,hb,hc){
  const dx=b[0]-a[0],dy=b[1]+hb-a[1]-ha,dz=b[2]-a[2],ex=c[0]-a[0],ey=c[1]+hc-a[1]-ha,ez=c[2]-a[2];
  if(Math.hypot(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex)<1e-10)return;
  for(const [v,h] of [[a,ha],[b,hb],[c,hc]]){out.push(v[0],v[1]+h,v[2]);tex.push(v[3],v[4]);}
 }
 for(const edge of edges){
  const lo=edge-half,hi=edge+half;
  for(let i=0;i<p.length/3;i+=3){
   let poly=clip(clip([at(i),at(i+1),at(i+2)],lo,1),hi,-1);
   if(span)poly=clip(clip(poly,span[0],1,3),span[1],-1,3);
   if(poly.length<3)continue;
   for(let j=1;j<poly.length-1;j++)tri(poly[0],poly[j],poly[j+1],up,up,up);
   for(let j=0;j<poly.length;j++){
    const a=poly[j],b=poly[(j+1)%poly.length];
    if(![lo,hi].some(value=>Math.abs(a[4]-value)<eps&&Math.abs(b[4]-value)<eps))continue;
    tri(b,a,a,up,up,0);tri(b,a,b,up,0,0);
   }
  }
 }
 return {positions:out,uv:tex};
}
export function appendSanFernandoTrack({THREE,batch,key,p,a,b,width,tint}){
 if(!p.length)return;
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),u=[],s=SAN_FERNANDO_TRACK;
 for(let i=0;i<p.length;i+=3){
  const x=p[i]-a.x,z=p[i+2]-a.z;
  u.push((x*dx+z*dz)/(l*s.pitch),.5+(-x*dz+z*dx)/(l*width));
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 g.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(u,2));
 g.computeVertexNormals();batch.geometry(key,g,new THREE.Matrix4(),tint);g.dispose();
 const edge=sanFernandoEdging(p,u,width);
 if(!edge.positions.length)return;
 const e=new THREE.BufferGeometry();
 e.setAttribute('position',new THREE.Float32BufferAttribute(edge.positions,3));
 e.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(edge.uv,2));
 e.computeVertexNormals();batch.geometry(key,e,new THREE.Matrix4(),tint*.96);e.dispose();
}
// Separate narrow rim on the uphill side of the lower ascent. Independent
// July 2025 and March 2026 views show a pale profile there, opposite the rail.
export function appendSanFernandoRampRim({batch,key,road,k,p,a,b,width}){
 if(String(road.id)!=='82898197'||k!==1||!p.length)return false;
 const [u,v]=[road.coordinates[k],road.coordinates[k+1]];
 if(!u||!v||Math.abs(u[0]+.2801869)>1e-8||Math.abs(u[1]-39.6757056)>1e-8||
    Math.abs(v[0]+.28073)>1e-8||Math.abs(v[1]-39.6758058)>1e-8)return false;
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),uv=[];
 for(let i=0;i<p.length;i+=3){
  const x=p[i]-a.x,z=p[i+2]-a.z;
  uv.push((x*dx+z*dz)/l,.5+(-x*dz+z*dx)/(l*width));
 }
 // Limits and section are visual bounds on the model, not an installed survey.
 const edge=sanFernandoEdging(p,uv,width,{edges:[.965],profile:{halfWidth:.026,reveal:.028},span:[13.1,l-.55]});
 if(!edge.positions.length)return false;
 batch.raw(key,edge.positions,.92);return true;
}
export function makeSanFernandoTrackTexture(THREE){
 const N=512,K=256,C=98,R=124,s=SAN_FERNANDO_TRACK,im=new Uint8Array(N*K*4);
 const fract=x=>x-Math.floor(x),wrap=x=>((x%C)+C)%C;
 const noise=(a,b,k)=>{let h=Math.imul(wrap(a)+23,374761393)^Math.imul(b+k+59,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
 for(let y=0;y<K;y++)for(let x=0;x<N;x++){
  const u=(x+.5)/N,v=(y+.5)/K,xi=u*C,yi=v*R,A=Math.floor(xi),B=Math.floor(yi),grain=noise(x,y,7);
  let d=99,p=0;
  for(let s=-1;s<=1;s++)for(let t=-1;t<=1;t++){
   const a=A+s,b=B+t;
   const ex=xi-(a+.2+.60*noise(a,b,13)),ey=yi-(b+.16+.68*noise(a,b,17));
   const D=ex*ex+ey*ey;
   if(D<d){d=D;p=noise(a,b,27);}
  }
  let r,g,b;const grey=v>s.edgeSouth&&v<s.edgeNorth;
  const edge=Math.min(Math.abs(v-s.edgeSouth),Math.abs(v-s.edgeNorth));
  if(edge<.0135){
   const shine=edge<.0055?19:0;const shade=80+shine+16*grain;[r,g,b]=[shade,shade+1,shade+2];
  }else if(grey){
   const shade=(d<.34?147+p*76:109+p*37)+(grain-.5)*18;
   [r,g,b]=[shade,shade+1,shade+2];
  }else{
   const shade=(d<.39?153+p*45:138+p*37)+(grain-.5)*13;
   [r,g,b]=[shade+6,shade-1,shade-14];
  }
  im.set([r,g,b,255],4*(y*N+x));
 }
 const t=new THREE.DataTexture(im,N,K,THREE.RGBAFormat);
 t.name='Castillo · grava y bordes de San Fernando';
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;
 t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t;
}
