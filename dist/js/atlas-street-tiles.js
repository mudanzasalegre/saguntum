import {Box3,BufferAttribute,BufferGeometry,Mesh,Sphere,StaticDrawUsage} from 'three';

// The city used to have one bounding sphere for every façade from the hill to
// the station. Split the triangle index, not the vertex attributes. Three can
// now reject entire blocks outside both the main camera and the shadow camera.
export function partitionStreets(city){
 let blocks=0;
 for(const layer of [city.buildings,city.roads]){
  for(const mesh of layer.children){
   const g=mesh.geometry,p=g?.attributes.position,i=g?.index;
   if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.children.length||
      !mesh.frustumCulled||!i||i.count<90000||i.usage!==StaticDrawUsage||p?.usage!==StaticDrawUsage||
      p.isInterleavedBufferAttribute||p.itemSize!==3||p.normalized||g.groups.length||
      g.drawRange.start!==0||g.drawRange.count!==Infinity||Object.keys(g.morphAttributes).length||
      Array.isArray(mesh.material)||mesh.material.transparent||mesh.material.displacementMap)continue;
   if(!g.boundingBox)g.computeBoundingBox();
   const {min,max}=g.boundingBox;
   const step=Math.max(210,(max.x-min.x)/6,(max.z-min.z)/6);
   if(max.x-min.x<step&&max.z-min.z<step)continue;
   const positions=p.array,indices=i.array,counts=new Uint32Array(49);
   const owner=new Uint8Array(indices.length/3);
   for(let j=0,k=0;j<indices.length;j+=3,k++){
    const a=indices[j]*3,b=indices[j+1]*3,c=indices[j+2]*3;
    const x=(positions[a]+positions[b]+positions[c])/3;
    const z=(positions[a+2]+positions[b+2]+positions[c+2])/3;
    const id=Math.floor((x-min.x)/step)+7*Math.floor((z-min.z)/step);
    owner[k]=id;counts[id]+=3;
   }
   const cells=Array.from(counts,count=>count&&{
    index:new indices.constructor(count),box:new Box3(),cursor:0
   });
   for(let j=0,k=0;j<indices.length;j+=3,k++){
    const cell=cells[owner[k]],{min,max}=cell.box;
    for(let n=j;n<j+3;n++){
     const v=indices[n],a=v*3,x=positions[a],y=positions[a+1],z=positions[a+2];
     cell.index[cell.cursor++]=v;
     min.x=Math.min(x,min.x);min.y=Math.min(y,min.y);min.z=Math.min(z,min.z);
     max.x=Math.max(x,max.x);max.y=Math.max(y,max.y);max.z=Math.max(z,max.z);
    }
   }
   let first=true;
   for(const cell of cells){
    if(!cell)continue;
    const tile=new BufferGeometry();
    for(const [name,attr] of Object.entries(g.attributes))tile.setAttribute(name,attr);
    tile.setIndex(new BufferAttribute(cell.index,1));
    tile.boundingBox=cell.box;
    tile.boundingSphere=cell.box.getBoundingSphere(new Sphere());
    tile.userData=g.userData;
    if(first){
     mesh.geometry=tile;first=false;
    }else{
     const part=new Mesh(tile,mesh.material);
     part.castShadow=mesh.castShadow;part.receiveShadow=mesh.receiveShadow;
     part.renderOrder=mesh.renderOrder;part.layers.mask=mesh.layers.mask;
     mesh.add(part);
    }
    blocks++;
   }
  }
 }
 return blocks;
}
