// Original red panel finish, after the October 2026 reopening photograph.
// Tone and joint spacing are estimates, not measured or copied from the image.
export function makeVisitorRoofTexture(THREE){
 const size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,d=Math.min(x,size-1-x);
  const a=235+(d<1?-27:d===1?10:0)+(y===61?-15:0)+((x*43+y*59)%19-9)*.35;
  data[i]=a;data[i+1]=a;data[i+2]=a;data[i+3]=255;
 }
 const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 tex.name='Estudiantes · juntas de los paños de cubierta';
 tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.needsUpdate=true;
 return tex;
}
export function batchVisitorRoof(THREE,batch,poly,key,positions,tint){
 let baseline=null;
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],x=b.x-a.x,z=b.z-a.z,len=Math.hypot(x,z);
  if(!baseline||len>baseline.len)baseline={a,x,z,len};
 }
 if(!baseline?.len){batch.raw(key,positions,tint);return;}
 const {a,x,z,len}=baseline,uv=[];
 for(let i=0;i<positions.length;i+=3){
  const u=positions[i]-a.x,v=positions[i+2]-a.z;
  uv.push((u*x+v*z)/len/2.65,(v*x-u*z)/len/6.4);
 }
 const mesh=new THREE.BufferGeometry();
 mesh.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 mesh.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(uv,2));
 mesh.computeVertexNormals();
 batch.geometry(key,mesh,new THREE.Matrix4(),tint);
 mesh.dispose();
}
