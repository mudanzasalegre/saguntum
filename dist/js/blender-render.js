// Strict glTF 2.0 subset emitted by research/blender/geometry.py. No extension,
// URI, executable data, arbitrary scene graph or material can trigger a request.
// The trusted manifest is loaded on demand, after a native place is available.
import * as T from 'three';
import {modelOrigin,renderBytes} from './asset-delivery.js';
import {unpackAtlasResource} from './atlas-runtime-json.js';
import {blenderRecords} from './blender-records.js';

function requireValid(value,label){
 if(!value)throw Error('Detalle de Blender · '+label);
}
const attrSpec={POSITION:['position',3],NORMAL:['normal',3],TEXCOORD_0:['uv',2],TEXCOORD_1:['uv1',2],COLOR_0:['color',3]};
export function readGeometry(buffer,id,entry){
 const data=new DataView(buffer);
 const word=i=>data.getUint32(i,true);
 requireValid(buffer.byteLength===entry.decoded&&word(0)===0x46546c67&&word(4)===2&&word(8)===buffer.byteLength&&
  word(16)===0x4e4f534a,'cabecera GLB');
 const size=word(12),start=size+28;
 requireValid(start<=buffer.byteLength&&start%4===0&&word(start-4)===0x004e4942&&
  word(start-8)===buffer.byteLength-start,'bloques');
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)));
 const x=doc.extras;
 requireValid(x?.schema===1&&x.key===id&&x.crs==='EPSG:25830'&&doc.asset?.version==='2.0'&&
  doc.buffers?.length===1&&!doc.buffers[0].uri&&doc.buffers[0].byteLength===buffer.byteLength-start&&
  !doc.images&&!doc.textures&&!doc.extensionsRequired&&doc.nodes?.length===entry.nodes,'registro');
 function array(index,width){
  const a=doc.accessors[index],v=doc.bufferViews[a.bufferView];
  const Type=width===1?(a.componentType===5123?Uint16Array:a.componentType===5125?Uint32Array:null):
    a.componentType===5126?Float32Array:null;
  requireValid(Type&&v.buffer===0&&Number.isSafeInteger(a.count)&&a.count>0&&!v.byteStride&&!a.byteOffset&&
   !a.sparse&&!a.normalized&&a.type===(width===1?'SCALAR':'VEC'+width)&&v.byteLength===a.count*width*Type.BYTES_PER_ELEMENT&&
   Number.isSafeInteger(v.byteOffset)&&v.byteOffset>=0&&v.byteOffset+v.byteLength+start<=buffer.byteLength,'atributo');
  return new Type(buffer,start+v.byteOffset,a.count*width);
 }
 function geometry(p,matrix){
  const geo=new T.BufferGeometry();
  for(const [name,index] of Object.entries(p.attributes)){
   const spec=attrSpec[name];requireValid(spec,name);
   const [key,width]=spec,values=array(index,width);
   if(key==='uv'||key==='uv1')for(let i=1;i<values.length;i+=2)values[i]=1-values[i];
   geo.setAttribute(key,new T.BufferAttribute(values,width));
  }
  const pos=geo.attributes.position,faces=array(p.indices,1);
  requireValid(pos&&geo.attributes.normal&&Object.values(geo.attributes).every(a=>a.count===pos.count)&&
   faces.length%3===0&&!faces.some(i=>i>=pos.count),'topología');
  geo.setIndex(new T.BufferAttribute(faces,1));
  geo.applyMatrix4(matrix);
  geo.computeBoundingSphere();
  requireValid(Number.isFinite(geo.boundingSphere.radius),'extensión no finita');
  return geo;
 }
 return {doc,geometry};
}

function findOwner(root){
 const lookup=new Map();
 root.traverse(o=>{
  if(o.isMesh&&!o.isInstancedMesh&&o.name&&!o.userData.blenderDetail){
   if(!lookup.has(o.name))lookup.set(o.name,[]);
   lookup.get(o.name).push(o);
  }
 });
 return (target,flexible)=>{
  const matches=(lookup.get(target.name)||[]).filter(o=>{
   const geo=o.geometry,pos=geo.attributes.position;
   if(flexible)return !!pos&&!geo.groups.length;
   if(!pos||(geo.index?.count??pos.count)!==3*target.count)return false;
   const n=geo.index?.count??pos.count;
   const check=[0,Math.floor(n/2),n-1].flatMap(k=>{
    const i=geo.index?.getX(k)??k;
    return [pos.getX(i),pos.getZ(i)];
   });
   return check.every((v,k)=>Math.abs(v-target.check[k])<.003);
  });
  requireValid(matches.length===1,target.name+' · '+target.count+' caras ('+matches.length+')');
  return matches[0];
 };
}

// The classic renderer omits some openings on hidden party walls. Its batch
// can have a different count and order. Match original triangles by all three
// plan vertices and closest elevations, keeping native grade, maps and tints.
function conform(geo,{adjustments,retire,exact},audit){
 requireValid(!geo.groups.length,'lote de fachada');
 const g=geo.index?geo.toNonIndexed():geo.clone();
 const {position:p,normal:n}=g.attributes;
 const used=new Set(),deleted=new Set(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),face=new T.Vector3();
 function match(row){
  let best=-1,error=Infinity;
  for(let i=0;i<p.count;i+=3){
   if(Math.abs(p.getX(i)-row[0])>.001||Math.abs(p.getZ(i)-row[1])>.001||used.has(i))continue;
   if(Math.abs(p.getX(i+1)-row[3])>.001||Math.abs(p.getZ(i+1)-row[4])>.001||
      Math.abs(p.getX(i+2)-row[6])>.001||Math.abs(p.getZ(i+2)-row[7])>.001)continue;
   const d=(p.getY(i)-row[2])**2+(p.getY(i+1)-row[5])**2+(p.getY(i+2)-row[8])**2;
   if(d<error){best=i;error=d;}
  }
  if(best!==-1)used.add(best);
  return best;
 }
 let count=0;
 for(const row of adjustments){
  const i=match(row);if(i<0)continue;
  count++;
  for(let k=0;k<3;k++)if(row[9+k]!==null)p.setY(i+k,row[9+k]);
  T.Triangle.getNormal(a.fromBufferAttribute(p,i),b.fromBufferAttribute(p,i+1),c.fromBufferAttribute(p,i+2),face);
  if(face.lengthSq()>.9)for(let k=0;k<3;k++)n.setXYZ(i+k,face.x,face.y,face.z);
 }
 for(const row of retire){
  const i=match(row);if(i>=0)deleted.add(i);
 }
 requireValid(!adjustments.length||count>0,'cotas de fachada sin correspondencia');
 if(exact)requireValid(count===adjustments.length&&deleted.size===retire.length,'cierre de cubierta sin correspondencia');
 if(deleted.size){
  const indices=[];
  for(let k=0;k<p.count;k+=3)if(!deleted.has(k))indices.push(k,k+1,k+2);
  g.setIndex(indices);
 }
 audit.adjusted+=count;audit.retired+=deleted.size;
 g.computeBoundingSphere();g.computeBoundingBox();
 return g;
}

function omit(original,[a,b]){
 const count=original.index?.count??original.attributes.position.count;
 requireValid(a>=0&&b>a&&b*3<count&&!original.groups.length,'tramo de sustitución');
 const indices=new Uint32Array(count-3*(b-a));
 for(let k=0;k<indices.length;k++){
  const i=k<3*a?k:k+3*(b-a);
  indices[k]=original.index?original.index.array[i]:i;
 }
 const g=new T.BufferGeometry();
 for(const [name,attr] of Object.entries(original.attributes))g.setAttribute(name,attr);
 g.setIndex(new T.BufferAttribute(indices,1));
 return g;
}

async function texture(asset,signal,albedo){
 const bytes=await renderBytes(modelOrigin,asset,{signal,timeout:14000});
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
 try{
  const image=new Image();image.src=url;await image.decode();
  if(signal.aborted)throw signal.reason;
  requireValid(image.naturalWidth<=4096&&image.naturalHeight<=4096,'dimensiones de textura');
  const map=new T.Texture(image);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  if(albedo)map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=true;
  return map;
 }finally{URL.revokeObjectURL(url);}
}

export function assemble(root,decoded,entry){
 const {doc,geometry}=decoded,owner=findOwner(root);
 const audit={adjusted:0,retired:0};
 const motions=[],geometries=new Set(),materials=new Map(),paint=new Map(),textures=new Set();
 const blank=new T.BufferGeometry();
 blank.setAttribute('position',new T.BufferAttribute(new Float32Array(0),3));
 blank.setDrawRange(0,0);
 geometries.add(blank);
 let triangles=0,pieces=0,mode='original',disposed=false,updateMaps,readingRoom=false;
 const scopes=new Map();
 const illuminated=new Map();
 function illuminate(target,scope){
  const {material:mat,userData}=target;
  if(illuminated.has(mat))return illuminated.get(mat).mat;
  const clone=mat.clone();
  // The initial download may finish during a focus highlight. A cloned
  // material must never retain the transient green selection or period tint.
  if(userData.baseColor?.isColor)clone.color.copy(userData.baseColor);
  if(userData.baseMap)clone.map=userData.baseMap;
  if(!clone.emissiveMap&&clone.emissive)clone.emissive.set(0);
  illuminated.set(mat,{mat:clone,scope});
  return clone;
 }
 function material(index,target,scope,lit,tinted){
  const def=doc.materials[index];
  if(def.extras?.native)return lit?illuminate(target,scope):target.material;
  // A lime wall can share the same Blender slot as a tinted door reveal.
  // Drawing the wall with a missing color attribute makes it black on WebGL.
  const code=index+(lit?':light':'')+(tinted?':color':'');
  if(!scopes.has(code))scopes.set(code,new Set());
  scopes.get(code).add(scope);
  if(materials.has(code))return materials.get(code);
  const p=def.pbrMetallicRoughness,rgba=p.baseColorFactor;
  const mat=new T.MeshStandardMaterial({name:def.name,side:T.DoubleSide,vertexColors:tinted,
   color:new T.Color().fromArray(rgba),opacity:rgba[3],transparent:rgba[3]<1,depthWrite:rgba[3]===1,
   metalness:p.metallicFactor,roughness:p.roughnessFactor});
  materials.set(code,mat);
  if(lit)illuminated.set(mat,{mat,scope});
  if(def.emissiveFactor){
   mat.emissive.fromArray(def.emissiveFactor);
   mat.emissiveIntensity=def.extras?.emission||1;
  }
  if(def.extras?.texture){
   const {texture:key,strength}=def.extras;
   requireValid(entry.textures?.[key+'-albedo'],'mapas de material');
   mat.emissiveIntensity=def.extras.emission||0;
   mat.color.set(key.includes('ceramic')?'#b87955':'#c3b39c');
   mat.normalScale.setScalar(strength);
   if(!paint.has(key))paint.set(key,[]);
   paint.get(key).push({mat,scope:scopes.get(code)});
  }
  return mat;
 }

 // Resolve all mesh owners before changing a single native vertex or draw.
 // Parent visibility and the author's stop callbacks remain authoritative.
 try{
  for(const node of doc.nodes){
   const {scope,op,target,span}=node.extras;
   const o=owner(target,op==='conform'||op==='add'&&target.name.startsWith('Caserío · ')),old=o.geometry,add=[];
   const matrix=new T.Matrix4().fromArray(target.toLocal);
   requireValid(['outside','inside','context'].includes(scope)&&['replace','hide','omit','add','conform'].includes(op)&&
    matrix.elements.every(Number.isFinite)&&matrix.determinant()>0,'transformación');
   let next=op==='omit'?omit(old,span):op==='add'?old:blank;
   if(op==='conform')next=conform(old,node.extras,audit);
   if(op==='omit'||op==='conform')geometries.add(next);
   if(node.mesh!==undefined){
    const prim=doc.meshes[node.mesh].primitives;
    for(const p of prim){
     const geo=geometry(p,matrix);geometries.add(geo);
     triangles+=geo.index.count/3;pieces++;
     const mat=material(p.material,o,scope,!!geo.attributes.uv1,!!geo.attributes.color);
     if(op==='replace'&&prim.length===1&&mat===o.material)next=geo;
     else{
      const mesh=new T.Mesh(geo,mat);
      mesh.name=node.name;mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow;
      mesh.layers.mask=o.layers.mask;mesh.renderOrder=o.renderOrder;
      mesh.userData.blenderDetail=true;
      mesh.userData.component=o.userData.component;
      add.push(mesh);
     }
    }
   }
   motions.push({scope,o,old,next,add,enabled:false,matrix});
  }
  requireValid(triangles===entry.triangles&&pieces===entry.pieces,'recuento');
 }catch(e){dispose();throw e;}
 function setMode(value){
  if(mode===value||disposed)return;
  // Remove the previous set first. The same rib batch, for example, has
  // a different role in a cutaway than in the measured exterior.
  for(const move of motions){
   if(!move.enabled)continue;
   if(move.old!==move.next)move.o.geometry=move.old;
   for(const child of move.add)child.removeFromParent();
   move.enabled=false;
  }
  mode=value;
  if(mode==='original'){
   root.dispatchEvent({type:'blenderchange',mode,place:entry.place});
   return;
  }
  void updateMaps?.();
  for(const move of motions)if(move.scope==='context'||move.scope===mode){
   if(move.old!==move.next)move.o.geometry=move.next;
   for(const child of move.add){move.o.add(child);child.updateWorldMatrix(true,false);}
   move.enabled=true;
  }
  root.dispatchEvent({type:'blenderchange',mode,place:entry.place});
 }
 function dispose(){
  setMode('original');disposed=true;
  for(const v of geometries)v.dispose();
  for(const v of materials.values())v.dispose();
  for(const [original,{mat}] of illuminated)if(mat!==original)mat.dispose();
  for(const v of textures)v.dispose();
 }
 function finish(signal,onChange){
  const files=new Map(),requested=new Set();
  const compact=!!globalThis.matchMedia?.('(pointer:coarse)').matches||globalThis.navigator?.deviceMemory<=4;
  const notify=()=>onChange(textures.size,requested.size);
  updateMaps=async()=>{
   const jobs=[];
   for(const [key,slots] of paint)for(const {mat,scope} of slots){
    if(!scope.has(mode)&&!scope.has('context')&&!(readingRoom&&scope.has('inside')))continue;
    for(const channel of ['albedo','normal']){
     const name=entry.finishes?.[key]?.[channel]||key+'-'+channel;
     const asset=entry.textures?.[name];
     if(!asset||mat[channel==='albedo'?'map':'normalMap'])continue;
     jobs.push({name,channel,asset,mat});requested.add(name);
    }
   }
   for(const [channel,name] of Object.entries(entry.lighting||{})){
    const record=entry.textures[name];
    if(!['aoMap','lightMap'].includes(channel)||!record)continue;
    for(const {mat,scope} of illuminated.values()){
     if((mode!==scope&&scope!=='context'&&!(readingRoom&&scope==='inside'))||mat[channel])continue;
     const asset=(compact&&record.compact)||record;
     jobs.push({name,channel,asset,mat});requested.add(name);
    }
   }
   notify();
   for(const part of ['albedo','normal','aoMap','lightMap']){
    await Promise.all(jobs.filter(j=>j.channel===part).map(async({name,asset,mat})=>{
     if(signal.aborted||disposed)return;
     // Share one normal across the exterior and interior masonry.
     if(!files.has(name)){
      const task=texture(asset,signal,part==='albedo').then(map=>{
       if(disposed||signal.aborted){map.dispose();return;}
       textures.add(map);return map;
      }).catch(()=>null);
      files.set(name,task);
     }
     const map=await files.get(name);
     if(!map||disposed||signal.aborted)return;
     if(part==='albedo'){
      mat.map=map;mat.color.set(0xffffff);
      if(mat.emissiveIntensity){mat.emissiveMap=map;mat.emissive.set(0xffffff);}
     }else if(part==='normal')mat.normalMap=map;
     else{
      map.channel=1;
      map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
      mat[part]=map;
      if(part==='lightMap')mat.lightMapIntensity=4.5;
      else mat.aoMapIntensity=1;
     }
     mat.needsUpdate=true;notify();
    }));
   }
  };
  return updateMaps();
 }
 // The wall and door remain closed outside. Inside the registered chapel
 // there is no exterior DEM, visitor marker or obsolete roof to draw. Reuse
 // buffers and materials in the original metric frame of the Blender survey.
 function room(){
  if(disposed||!entry.interior)return null;
  const group=new T.Group();
  let count=0;
  for(const move of motions){
   if(move.scope!=='inside'||!move.add.length)continue;
   count++;
   for(const part of move.add){
    const mesh=new T.Mesh(part.geometry,part.material);
    mesh.name=part.name;
    mesh.matrixAutoUpdate=false;
    mesh.matrix.copy(move.matrix).invert();
    group.add(mesh);
   }
  }
  requireValid(count===entry.interior.meshes&&count>0,'interior incompleto');
  group.updateMatrixWorld(true);
  readingRoom=true;
  void updateMaps?.();
  return group;
 }
 return {dispose,setMode,finish,audit,room};
}

export function entriesFor(id){
 const records=blenderRecords[id];
 return !records?[]:Array.isArray(records)?records:[records];
}
export async function prepareRender(root,id,signal,entry=entriesFor(id)[0]){
 requireValid(entry,'sin registro');
 const compressed=await renderBytes(modelOrigin,entry,{signal,timeout:22000});
 const data=await (await unpackAtlasResource(new Response(compressed))).arrayBuffer();
 if(signal.aborted)throw signal.reason;
 const detail=assemble(root,readGeometry(data,id,entry),entry);
 return {entry,detail};
}
