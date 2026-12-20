import * as T from 'three';
import {channels} from './coastal-channels-data.js';
import {waveNormals} from './landscape-ripples.js';
import {utmToAtlas} from './sagunto-urban-extension.js';

// Rendering only. Intersect each surveyed reach with the actual triangles, so
// the two banks can be closer than the DEM spacing. Dry parts remain coplanar
// with their original triangle. Skirts don't participate in ground queries.
const world=(x,z)=>({x,z}),eps=1e-8;
export function channelReaches(project){
 const map=project?(x,z)=>project(...utmToAtlas(x,z)):world;
 return channels.map(({id,levelM,depthM,sections})=>{
  const rows=sections.map(row=>row.map(p=>map(...p))),cells=[];
  for(let i=1;i<rows.length;i++){
   const [a,b]=rows[i-1],[c,d]=rows[i],points=[a,c,d,b];
   const edges=points.map((p,j)=>{
    const q=points[(j+1)%4],dx=q.x-p.x,dz=q.z-p.z,scale=1/Math.hypot(dx,dz);
    return {side:t=>((t.z-p.z)*dx-(t.x-p.x)*dz)*scale,bank:j===0||j===2||j===3&&i===1};
   });
   cells.push({...bounds(points),points,edges});
  }
  return {...bounds(rows.flat()),cells,id,levelM,depthM};
 });
}
// Lagoons are concave. Use the same visible polygon and islands as the
// existing water surface, wrapping only its external edges with bank skirts.
// No grid change outside the wet polygon or to the physical terrain sampler.
export function lagoonReaches(surfaces){
 return waterReaches(surfaces.filter(s=>s.kind==='lagoon'));
}
export function waterReaches(surfaces){
 return surfaces.map(({outer,holes,id,levelM,depthM})=>{
  const rings=[outer,...holes],boundary=new Set(),all=[];
  const pair=(a,b)=>a<b?a+':'+b:b+':'+a;
  const paths=rings.map(ring=>{
   const offset=all.length;
   return ring.map((p,i)=>{
    boundary.add(pair(offset+i,offset+(i+1)%ring.length));
    all.push(p);
    return new T.Vector2(p.x,p.z);
   });
  });
  const cells=T.ShapeUtils.triangulateShape(paths[0],paths.slice(1)).map(ids=>{
   const points=ids.map(i=>all[i]);
   const edges=points.map((a,i)=>{
    const j=(i+1)%3,b=points[j],dx=b.x-a.x,dz=b.z-a.z,scale=1/Math.hypot(dx,dz);
    return {side:t=>((t.z-a.z)*dx-(t.x-a.x)*dz)*scale,bank:boundary.has(pair(ids[i],ids[j]))};
   });
   return {...bounds(points),points,edges};
  });
  return {...bounds(outer),id,levelM,depthM,cells,skipSubmerged:true};
 });
}
function bounds(points){
 const x=points.map(p=>p.x),z=points.map(p=>p.z);
 return {minX:Math.min(...x),maxX:Math.max(...x),minZ:Math.min(...z),maxZ:Math.max(...z)};
}
const meets=(r,x,z,X,Z)=>x<r.maxX&&z<r.maxZ&&X>r.minX&&Z>r.minZ;
const between=(a,b,t)=>a+(b-a)*t;
function split(poly,side){
 const outside=[],inside=[];
 let a=poly.at(-1),d=side(a);
 for(const b of poly){
  const e=side(b);
  if((d>eps&&e< -eps)||(d< -eps&&e>eps)){
   const t=d/(d-e),p={x:between(a.x,b.x,t),z:between(a.z,b.z,t),y:between(a.y,b.y,t),
    u:between(a.u,b.u,t),v:between(a.v,b.v,t)};
   inside.push(p);outside.push(p);
  }
  if(e>=-eps)inside.push(b);
  if(e<=eps)outside.push(b);
  a=b;d=e;
 }
 return [inside,outside];
}

export function channelBed(geometry,reaches){
 if(!reaches.length)return;
 const {position,uv}=geometry.attributes,index=geometry.index.array,xyz=position.array;
 // Keep the original buffers intact for architecture and route samplers.
 const extraP=[],extraUV=[],added=[],retained=new Uint32Array(index.length);
 let length=0,wetArea=0,cut=0;
 const read=id=>({id,x:position.getX(id),y:position.getY(id),z:position.getZ(id),u:uv.getX(id),v:uv.getY(id)});
 function add(p,h=p.y){
  const id=position.count+extraP.length/3;
  extraP.push(p.x,h,p.z);extraUV.push(p.u,p.v);return id;
 }
 const raised=p=>(p.id??=add(p));
 function emit(poly,bed){
  const ids=poly.map(bed==null?raised:p=>add(p,Math.min(p.y,bed)));
  const a=poly[0];
  for(let j=2;j<ids.length;j++){
   const b=poly[j-1],c=poly[j],area=(c.x-a.x)*(b.z-a.z)-(c.z-a.z)*(b.x-a.x);
   if(area<eps)continue;
   added.push(ids[0],ids[j-1],ids[j]);if(bed!=null)wetArea+=area*.5;
  }
 }
 function lower(inside,cell,bed){
  emit(inside,bed);
  for(let i=0;i<inside.length;i++){
   const a=inside[i],b=inside[(i+1)%inside.length];
   if(!cell.edges.some(e=>e.bank&&Math.abs(e.side(a))<eps&&Math.abs(e.side(b))<eps))continue;
   // Duplicate the rim to keep the near-vertical face out of dry normals.
   if(a.y<=bed&&b.y<=bed)continue;
   const h=add(a),k=add(b),l=add(a,Math.min(a.y,bed)),m=add(b,Math.min(b.y,bed));
   if(a.y>bed)added.push(h,k,l);
   if(b.y>bed)added.push(k,m,l);
  }
 }
 const retain=(a,b,c)=>{retained[length++]=a;retained[length++]=b;retained[length++]=c;};
 const minX=Math.min(...reaches.map(r=>r.minX)),maxX=Math.max(...reaches.map(r=>r.maxX));
 const minZ=Math.min(...reaches.map(r=>r.minZ)),maxZ=Math.max(...reaches.map(r=>r.maxZ));
 for(let k=0;k<index.length;k+=3){
  const a=index[k],b=index[k+1],c=index[k+2];
  const x=Math.min(xyz[a*3],xyz[b*3],xyz[c*3]),X=Math.max(xyz[a*3],xyz[b*3],xyz[c*3]);
  if(X<=minX||x>=maxX){retain(a,b,c);continue;}
  const z=Math.min(xyz[a*3+2],xyz[b*3+2],xyz[c*3+2]),Z=Math.max(xyz[a*3+2],xyz[b*3+2],xyz[c*3+2]);
  if(Z<=minZ||z>=maxZ){retain(a,b,c);continue;}
  let dry=null;
  for(const reach of reaches){
   if(!meets(reach,x,z,X,Z))continue;
   if(reach.skipSubmerged&&Math.max(xyz[a*3+1],xyz[b*3+1],xyz[c*3+1])<reach.levelM-.002)continue;
   for(const cell of reach.cells){
    if(!meets(cell,x,z,X,Z))continue;
    const prev=dry??[[read(a),read(b),read(c)]],next=[];
    for(const piece of prev){
     if(cell.edges.some(({side})=>piece.every(p=>side(p)<=eps))){next.push(piece);continue;}
     let inside=piece;
     const outside=[];
     for(const edge of cell.edges){
      let part;
      [inside,part]=split(inside,edge.side);
      if(part.length>=3)outside.push(part);
      if(inside.length<3)break;
     }
     if(inside.length<3){next.push(piece);continue;}
     lower(inside,cell,reach.levelM-reach.depthM);next.push(...outside);
    }
    dry=next;
   }
  }
  if(!dry){retain(a,b,c);continue;}
  cut++;for(const piece of dry)emit(piece);
 }
 if(!added.length)return;
 function append(attr,data){
  const values=new Float32Array(attr.array.length+data.length);
  values.set(attr.array);values.set(data,attr.array.length);return new T.BufferAttribute(values,attr.itemSize);
 }
 const n=extraP.length/3+position.count;
 const indices=new (n>=65535?Uint32Array:Uint16Array)(length+added.length);
 indices.set(retained.subarray(0,length));indices.set(added,length);
 geometry.setAttribute('position',append(position,extraP));geometry.setAttribute('uv',append(uv,extraUV));
 geometry.setIndex(new T.BufferAttribute(indices,1));geometry.deleteAttribute('normal');
 geometry.computeVertexNormals();geometry.computeBoundingSphere();if(geometry.boundingBox)geometry.computeBoundingBox();
 geometry.userData.channels={cut,wetArea,vertices:extraP.length/3};
 return geometry.userData.channels;
}

const territorial=channelReaches();
export function channelsInTile(x,z,w,h,div){
 return div>=60?territorial.filter(r=>meets(r,x,z,x+w,z+h)):[];
}

export function tidalSheet(reaches){
 const positions=[],colors=[],uv=[],tint=new T.Color(),mouth=new T.Color(0x548081);
 // A subtle gradient along the canal and lighter water near the edge.
 for(const {cells,levelM} of reaches){
  function row(a,b,t){
   const mix=v=>({x:between(a.x,b.x,v),z:between(a.z,b.z,v)});
   return [a,mix(.09),mix(.49),mix(.91),b].map((p,i)=>[p,t,[1.09,.92,.79,.92,1.09][i]]);
  }
  const add=([p,t,light])=>{
   positions.push(p.x,levelM,p.z);uv.push(p.x/9,-p.z/9);
   tint.set(0x54675b).lerp(mouth,t**4).multiplyScalar(light);
   colors.push(tint.r,tint.g,tint.b);
  };
  cells.forEach(({points:[a,b,c,d]},i)=>{
   const lo=row(a,d,i/cells.length),hi=row(b,c,(i+1)/cells.length);
   for(let j=0;j<4;j++)[lo[j],lo[j+1],hi[j],hi[j],lo[j+1],hi[j+1]].forEach(add);
  });
 }
 const geometry=new T.BufferGeometry();
 for(const [name,data,size] of [['position',positions,3],['uv',uv,2],['color',colors,3]])
  geometry.setAttribute(name,new T.Float32BufferAttribute(data,size));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const material=new T.MeshStandardMaterial({roughness:.31,metalness:.035,vertexColors:true,
  normalMap:waveNormals(64,.13),normalScale:new T.Vector2(.75,.75)});
 const mesh=new T.Mesh(geometry,material);
 mesh.receiveShadow=true;mesh.name='Gola · '+reaches.map(r=>r.id).join(', ');
 return mesh;
}

export function releaseTidalSheet(mesh){
 mesh.removeFromParent();mesh.geometry.dispose();mesh.material.normalMap.dispose();mesh.material.dispose();
}
