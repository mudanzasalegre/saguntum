import {streetBuilding} from './street-building.js';
import {pavingTexture} from './street-materials.js';

// Local frames are in metres. Convert once at the origin of each feature.
// The default identity frame is for untransformed UTM positions.
const hyp=Math.hypot;
export function axes([x,z],[u,v]){
 const L=hyp(u-x,v-z),c=(u-x)/L,s=(v-z)/L;
 return {L,c,s,x,z,at:(a,b)=>[x+a*c-b*s,z+a*s+b*c],local:(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]};
}
export const origin=axes([0,0],[1,0]);
export function streetFrame({projectUtm,heightAt,stats,group}){
 let local;
 const transform=(x,z)=>local(x,z);
 const b=streetBuilding({projectUtm,heightAt,origin:[9000,2300],bearing:0,level:0,transform});
 const frame=p=>{
   if(p===origin){
     // A small grid of exact anchors avoids projecting the district
     // with a single linearisation. Same points on all shared edges.
     const anchors=new Map();
     const anchor=(i,j)=>{
       const k=i*200+j;
       if(!anchors.has(k))anchors.set(k,projectUtm(i*100,j*100));
       return anchors.get(k);
     };
     local=(x,z)=>{
       const i=Math.floor(x/100),j=Math.floor(z/100),u=x/100-i,v=z/100-j;
       const a=anchor(i,j),b=anchor(i+1,j),c=anchor(i,j+1),d=anchor(i+1,j+1);
       const mix=(A,B,C,D)=>(A+(B-A)*u)*(1-v)+(C+(D-C)*u)*v;
       return {x:mix(a.x,b.x,c.x,d.x),z:mix(a.z,b.z,c.z,d.z)};
     };
   }else{
     const a=projectUtm(p.x,p.z),b=projectUtm(...p.at(1,0)),d=projectUtm(...p.at(0,1));
     const ux=b.x-a.x,uz=b.z-a.z,vx=d.x-a.x,vz=d.z-a.z;
     local=(x,z)=>({x:a.x+x*ux+z*vx,z:a.z+x*uz+z*vz});
   }
 };
 const finish=(name,kind='concrete',cast=true)=>{
   const mesh=b.mesh(name,kind?pavingTexture(kind):null);
   mesh.castShadow=cast;
   if(!cast)Object.assign(mesh.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   stats.triangles+=mesh.geometry.index.count/3;stats.meshes++;
   group.add(mesh);
   return mesh;
 };
 frame(origin);
 return {b,frame,finish};
}
