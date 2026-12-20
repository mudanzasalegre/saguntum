import * as T from '../assets/vendor/three.core.js';
import {orchard,leafPrint} from './context-trees.js';

// Small registered stands use one bark mesh and one leaf mesh per group.
// The same species can be instanced in the surrounding Atlas landscape.
const atlasTemplates=[
 {kind:'pine',h:13.12,r:4.69,density:19},
 {kind:'olive',h:8.83,r:3.71,density:14},
 {kind:'cypress',h:15.22,r:1.75,density:17}
];
const ownedPrints=new WeakMap();
function printFor(owner){
 if(!owner)return leafPrint();
 if(!ownedPrints.has(owner)){
  const map=leafPrint();
  ownedPrints.set(owner,map);
  owner.textures.push(map);
 }
 return ownedPrints.get(owner);
}
function surface(print){
 return new T.MeshStandardMaterial({color:0xffffff,roughness:.976,vertexColors:true,
   ...(print?{map:print,alphaTest:.33}:{})});
}
export function preserveLeaves(o,periods,color){
 if(!o.userData.leafPrint)return false;
 const m=o.material;
 if(m.map!==o.userData.baseMap||m.bumpMap||m.vertexColors===periods){
  m.map=o.userData.baseMap;m.bumpMap=null;m.vertexColors=!periods;m.needsUpdate=true;
 }
 if(periods)m.color.set(color||'#819574');else m.color.copy(o.userData.baseColor);
 return true;
}

export function grove(){
 const batches=new Map(),drawing=orchard(batches);
 const position=[],color=[],normal=[],index=[],colour=new T.Color();
 const start=new T.Vector3(),end=new T.Vector3(),axis=new T.Vector3(),side=new T.Vector3(),n=new T.Vector3(),dir=new T.Vector3();
 function limb(a,b,r,R,s,tint){
  start.fromArray(a);end.fromArray(b);axis.copy(end).sub(start);
  if(axis.lengthSq()<1e-8)return;
  axis.normalize();side.set(0,0,1);
  if(Math.abs(axis.z)>.95)side.set(1,0,0);
  side.cross(axis).normalize();n.crossVectors(axis,side);
  colour.set(tint);
  const k=position.length/3;
  for(let i=0;i<s;i++){
   const angle=i*2*Math.PI/s,t=.89+.067*Math.sin(angle*3)+.052*Math.cos(i*13.4);
   dir.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(n,Math.sin(angle));
   position.push(a[0]+dir.x*R,a[1]+dir.y*R,a[2]+dir.z*R,b[0]+dir.x*r,b[1]+dir.y*r,b[2]+dir.z*r);
   normal.push(dir.x,dir.y,dir.z,dir.x,dir.y,dir.z);
   color.push(colour.r*t,colour.g*t,colour.b*t,colour.r*t*.86,colour.g*t*.86,colour.b*t*.86);
   const p=k+i*2,q=k+((i+1)%s)*2;
   index.push(p,q,p+1,q,q+1,p+1);
  }
  for(let j=2;j<s;j++)index.push(k+1,k+j*2-1,k+j*2+1);
 }
 const cylinder=(_,x,y,z,rt,rb,h,tint,s)=>limb([x,y-h*.5-.034,z],[x,y+h*.5,z],rt,rb,s,tint);
 const beam=(_,a,b,t,r,tint)=>limb(a,b,t*.48,r,5,tint);
 function tree(row){
  // Some registered palms retain their own ringed stem.
  const stem=row.keepStem?((...args)=>{if(args[6]<row.h*.2)cylinder(...args);}):cylinder;
  drawing.tree({...row,cylinder:stem,beam});
 }
 function geometry(){
  drawing.emit();
  const mesh={foliage:batches.get('leaf-crown')?.[0]};
  if(position.length){
   const g=new T.BufferGeometry();
   for(const [name,data] of Object.entries({position,color,normal}))g.setAttribute(name,new T.Float32BufferAttribute(data,3));
   g.setIndex(index);mesh.trunk=g;
  }
  return mesh;
 }
 function attach(group,resources,data,name,owned){
  for(const [kind,g]of Object.entries(geometry())){
   if(!g)continue;
   const leaves=kind==='foliage';
   const m=surface(leaves?printFor(resources):null),o=new T.Mesh(g,m);
   o.name=name+' · '+(leaves?'copas':'troncos y ramas');
   o.castShadow=true;o.receiveShadow=true;
   o.userData={...data,leafPrint:leaves,materialKind:leaves?'foliage':data.bark||'trunk',
    baseMap:m.map,baseColor:m.color.clone(),interpretive:true};
   group.add(o);g.computeBoundingBox();g.computeBoundingSphere();
   resources.materials.push(m);resources.geometries.push(g);
   if(owned){owned.materials.push(m);owned.geometries.push(g);}
  }
 }
 return {tree,shrub:drawing.shrub,geometry,attach};
}

export function plantAtlas(group,trees){
 if(!trees.length)return;
 const position=new T.Vector3(),turn=new T.Quaternion(),scale=new T.Vector3(),up=new T.Vector3(0,1,0);
 const mtx=new T.Matrix4(),tint=new T.Color(),canopy=surface(leafPrint()),bark=surface();
 for(const [type,opts]of atlasTemplates.entries()){
  const list=trees.filter(t=>t.type===type);
  if(!list.length)continue;
  const groveTemplate=grove();
  groveTemplate.tree({p:{x:0,z:0},i:38+type,base:-.3,...opts});
  const geometry=groveTemplate.geometry();
  const crown=new T.InstancedMesh(geometry.foliage,canopy,list.length),stem=new T.InstancedMesh(geometry.trunk,bark,list.length);
  crown.name=['Pinos mediterráneos','Olivos','Cipreses'][type];stem.name='Troncos · '+crown.name;
  for(let j=0;j<list.length;j++){
   const t=list[j];turn.setFromAxisAngle(up,t.rot);
   mtx.compose(position.set(t.x,t.y,t.z),turn,scale.setScalar(t.s));
   stem.setMatrixAt(j,mtx);crown.setMatrixAt(j,mtx);crown.setColorAt(j,tint.setScalar(t.tint));
  }
  for(const mesh of [stem,crown]){
   mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;group.add(mesh);
  }
 }
}
