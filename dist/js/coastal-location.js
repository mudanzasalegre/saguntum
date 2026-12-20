import * as T from 'three';
import {utmToAtlas} from './sagunto-urban-extension.js';
import {grove} from './planted-grove.js';

// Short survey frames. Re-evaluating the Jacobian for each small locality
// keeps the long stretch of coast registered without projecting every stone.
export function coastalLocation({project,heightAt,random,instances,details,vegetation}){
 const solids=[],rails=[],rocks=[],lamps=[],trees=grove(),rng=random(203619);
 const floorVertices=[],tints=[],tone=new T.Color(),faces=[],faceTints=[];
 const timber=new T.Vector3(),yAxis=new T.Vector3(0,1,0),q=new T.Quaternion(),mid=new T.Vector3(),dim=new T.Vector3();
 let count=0;
 function frame(x,z,dx=1,dz=0){
  const ll=(a,b)=>project(...utmToAtlas(a,b));
  const o=ll(x,z),a=ll(x+dx,z+dz),b=ll(x-dz,z+dx);
  const ax=a.x-o.x,az=a.z-o.z,bx=b.x-o.x,bz=b.z-o.z;
  const point=(u=0,v=0)=>({x:o.x+u*ax+v*bx,z:o.z+u*az+v*bz});
  const height=(u=0,v=0)=>{const p=point(u,v);return heightAt(p.x,p.z);};
  const xyz=(u,v,y)=>{const p=point(u,v);return [p.x,y,p.z];};
  const angle=-Math.atan2(az,ax);
  const block=(u,v,base,w,d,h,color,turn=0,light=false)=>{
   (light?lamps:solids).push({...point(u,v),y:base+h/2,sx:w,sy:h,sz:d,r:angle+turn,color});
  };
  const beam=(a,b,width,color,round=false)=>{
   const p=xyz(...a),s=xyz(...b);
   timber.set(s[0]-p[0],s[1]-p[1],s[2]-p[2]);
   const len=timber.length();if(len<.002)return;
   mid.fromArray(p).addScaledVector(timber,.5);
   q.setFromUnitVectors(yAxis,timber.normalize());dim.set(width,len,width);
   (round?rails:solids).push({matrix:new T.Matrix4().compose(mid,q,dim),color});
  };
  const rock=(u,v,y,r,h,depth,tint)=>{
   const p=point(u,v);
   q.setFromEuler(new T.Euler((rng()-.5)*.49,rng()*Math.PI,(rng()-.5)*.51));
   rocks.push({matrix:new T.Matrix4().compose(mid.set(p.x,y,p.z),q,dim.set(r,h,depth)),color:tint});
  };
  const tree=(u,v,h,r,kind='palm',offset=0)=>{
   trees.tree({i:count++,p:point(u,v),base:height(u,v)+offset,h,r,kind});
  };
  const shrub=(u,v,h,r,offset=0)=>{
   trees.shrub({...point(u,v),y:height(u,v)+offset+h*.51,rx:r,ry:h*.57,rz:r*.9,
    count:15,seed:Math.round(rng()*65536),colours:['#728353','#8a944e','#4d744c','#4f633f']});
  };
  // Emit the same top for rendering and the public walking surface.
  const floor=(u0,v0,u1,v1,y,color)=>{
   const at=(u,v)=>xyz(u,v,typeof y==='function'?y(u,v):y);
   const p=at(u0,v0),s=at(u0,v1),t=at(u1,v1),r=at(u1,v0);
   floorVertices.push(...p,...s,...t,...p,...t,...r);
   tone.set(color);
   for(let i=0;i<6;i++)tints.push(tone.r,tone.g,tone.b);
  };
  // Graded surfaces and roof planes are independent of the public
  // walking grid of the seafront terrace, several kilometres away.
  const face=(color,a,b,c,d)=>{
   tone.set(color);
   for(const p of d?[a,b,c,a,c,d]:[a,b,c]){
    faces.push(...xyz(...p));faceTints.push(tone.r,tone.g,tone.b);
   }
  };
  return {point,height,xyz,angle,block,beam,rock,tree,shrub,floor,face};
 }
 function finish(){
  const cube=new T.BoxGeometry(1,1,1),base=new T.MeshStandardMaterial({roughness:.89});
  const add=(g,m,config,label,parent,shadow=true)=>{
   if(!config.length)return;
   const o=instances(g,m,config,label,parent,shadow);
   o.userData.interpretive=true;
   return o;
  };
  add(cube,base,solids,'Paseos y miradores · bancos, pérgolas y basamentos',details);
  add(new T.CylinderGeometry(.5,.5,1,7),base,rails,'Protección litoral · postes, cuerdas y pasamanos',details);
  const shell=add(cube,new T.MeshStandardMaterial({roughness:.48,emissive:0xffe6bd,emissiveIntensity:0}),lamps,'Paseo marítimo · difusores de farola',details,false);
  if(shell)shell.userData.coastalLanterns=true;
  const stone=new T.IcosahedronGeometry(1,1),v=stone.attributes.position,grain=[];
  // Warp the same vertex identically on every facet, preserving closed edges.
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=v.getZ(i),y=v.getY(i);
   const k=1+.088*Math.sin(13*y-18*x+11*z);
   v.setXYZ(i,k*(x+.165*y*z),k*(y-.09*x+.19*x*z),k*(z+.174*y+.062*x));
   const light=(.77+.27*y)*(1+.068*Math.cos(x*13+z*28));
   grain.push(light,light,light*.97);
  }
  stone.setAttribute('color',new T.Float32BufferAttribute(grain,3));
  stone.computeVertexNormals();
  add(stone,new T.MeshStandardMaterial({roughness:.97,vertexColors:true}),rocks,'Escolleras · bloques de piedra',details,false);
  if(faces.length){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(faces,3));
   g.setAttribute('color',new T.Float32BufferAttribute(faceTints,3));
   g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   const shell=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.9,vertexColors:true,side:T.DoubleSide}));
   shell.name='Las golas · pavimentos, márgenes y faldones de teja';
   shell.castShadow=true;shell.receiveShadow=true;details.add(shell);
  }
  if(floorVertices.length){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(floorVertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
    const deck=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.89,vertexColors:true}));
    deck.name='Casablanca · plano de paso sobre la escollera';
    deck.userData={publicWalkingSurface:true,publicDeckGridOrigin:true,materialKind:'paving'};
    deck.receiveShadow=true;details.add(deck);
  }
  const resources={textures:[],materials:[],geometries:[]};
  if(count)trees.attach(vegetation,resources,{},'Paseo marítimo · arbolado litoral');
  return {trees:count,blocks:solids.length,rails:rails.length,rocks:rocks.length,lamps:lamps.length};
 }
 return {frame,rng,finish};
}
