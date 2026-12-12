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
