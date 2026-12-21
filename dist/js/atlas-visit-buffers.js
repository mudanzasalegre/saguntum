import {BufferAttribute,StaticDrawUsage} from 'three';

// Deduplicate adjacent triangles only when every value (including the normal,
// texture seam and tint) matches. Keep the exact vertex order in the index.
// One fixed lookup table and one index buffer per mesh, with no per-vertex objects.
function indexFaces(geometry,attrs,slots){
 const {position,normal,color,uv}=attrs;
 const count=position.count;
 if(geometry.index||!normal||!color||!uv||count%3||
    position.itemSize!==3||normal.itemSize!==3||color.itemSize!==3||uv.itemSize!==2||
    Object.keys(attrs).length!==4)return;
 const p=position.array,n=normal.array,c=color.array,t=uv.array;
 const key=new Uint32Array(p.buffer,p.byteOffset,p.length);
 const indices=count<65536?new Uint16Array(count):new Uint32Array(count);
 slots.fill(-1);
 let size=0;
 for(let i=0;i<count;i++){
  const a=i*3;
  const h=(Math.imul(key[a],31)^key[a+1]^Math.imul(key[a+2],131))>>>0;
  const slot=(h^(h>>>16))&(slots.length-1);
  const j=slots[slot],b=3*j;
  if(j>=0&&p[a]===p[b]&&p[a+1]===p[b+1]&&p[a+2]===p[b+2]&&
     n[a]===n[b]&&n[a+1]===n[b+1]&&n[a+2]===n[b+2]&&
     c[a]===c[b]&&c[a+1]===c[b+1]&&c[a+2]===c[b+2]&&
     t[2*i]===t[2*j]&&t[2*i+1]===t[2*j+1]){
   indices[i]=indices[j];
  }else{
   slots[slot]=i;
   indices[i]=size++;
  }
 }
 if(size>count*.85)return;
 // Copy every surviving corner in one walk of the index. Keeping Float32
 // until the range check preserves HDR channels and the original UV seams.
 const xyz=new Float32Array(size*3),normalOut=new Float32Array(size*3);
 const rgb=new Float32Array(size*3),tex=new Float32Array(size*2);
 let next=0;
 for(let i=0;i<count;i++){
  if(indices[i]!==next)continue;
  const a=3*i,b=3*next;
  xyz[b]=p[a];xyz[b+1]=p[a+1];xyz[b+2]=p[a+2];
  normalOut[b]=n[a];normalOut[b+1]=n[a+1];normalOut[b+2]=n[a+2];
  rgb[b]=c[a];rgb[b+1]=c[a+1];rgb[b+2]=c[a+2];
  tex[2*next]=t[2*i];tex[2*next+1]=t[2*i+1];
  next++;
 }
 geometry.setAttribute('position',new BufferAttribute(xyz,3));
 geometry.setAttribute('normal',new BufferAttribute(normalOut,3));
 geometry.setAttribute('color',new BufferAttribute(rgb,3));
 geometry.setAttribute('uv',new BufferAttribute(tex,2));
 geometry.setIndex(new BufferAttribute(indices,1));
}

// Signed normals and linear RGB use 16-bit normalized attributes. Keep
// overbright colours, procedural data, positions and UVs at full precision.
function packUnit(geometry,name){
 const attr=geometry.attributes[name];
 if(!attr||attr.itemSize!==3)return;
 const signed=name==='normal',min=signed?-1:0,scale=signed?32767:65535;
 const src=attr.array,dst=signed?new Int16Array(src.length):new Uint16Array(src.length);
 for(let i=0;i<src.length;i++){
  if(!(src[i]>=min&&src[i]<=1))return;
  dst[i]=Math.round(src[i]*scale);
 }
 geometry.setAttribute(name,new BufferAttribute(dst,3,true));
}

function visitPacker(){
 const seen=new Set(),slots=new Int32Array(4096);
 function pack(mesh){
  const g=mesh.geometry,attrs=g?.attributes,count=attrs?.position?.count;
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.userData.sharedCrown||
    !count||count<300||seen.has(g)||Object.keys(g.morphAttributes).length)return;
  seen.add(g);
  if(Object.values(attrs).some(a=>a.isInterleavedBufferAttribute||a.normalized||
    a.usage!==StaticDrawUsage||a.count!==count||!(a.array instanceof Float32Array)))return;
  indexFaces(g,attrs,slots);
  packUnit(g,'normal');
  packUnit(g,'color');
 }
 return pack;
}

export function packVisitBuffers(roots){
 const pack=visitPacker();
 for(const root of roots)root.traverse(pack);
}

// Yield between large meshes, keeping the same traversal order and a single
// de-duplication table across all roots. No staged buffer is sent to WebGL.
export async function prepareVisitBuffers(roots,checkpoint){
 const pack=visitPacker();
 let vertices=0;
 for(const root of roots){
  const meshes=[];
  root.traverse(node=>{if(node.isMesh)meshes.push(node);});
  for(const mesh of meshes){
   pack(mesh);
   vertices+=mesh.geometry?.attributes.position?.count||0;
   if(vertices>=48000){vertices=0;await checkpoint();}
  }
  await checkpoint();
 }
}
