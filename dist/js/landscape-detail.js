// Keep every original plant and pebble. Interleave their existing transforms so
// a shortened draw on a distant/limited view still covers the whole footprint.
export function prepareLandscape(site){
 site.group.traverse(o=>{
  if(!o.isInstancedMesh)return;
  const decoration=site.vegetation?.getObjectById(o.id)||/cantos|grava|tornillería|guijarros|^Escolleras · bloques/i.test(o.name);
  if(!decoration||o.count<2)return;
  const cost=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  if(cost*o.count<=14000)return;
  let seed=38197;
  for(let i=o.count-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const j=Math.floor(seed/4294967296*(i+1));
   for(const attr of [o.instanceMatrix,o.instanceColor]){
    if(!attr)continue;
    const a=attr.array,n=attr.itemSize;
    for(let k=0;k<n;k++){
     const from=i*n+k,to=j*n+k,old=a[from];a[from]=a[to];a[to]=old;
    }
   }
  }
  o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;
  o.userData.territoryInstances=[o.count,cost];o.computeBoundingSphere();
 });
}
export function landscapeDetail(root){
 const meshes=[];
 root.traverse(o=>{if(o.userData.territoryInstances)meshes.push(o);});
 const density={instances:0,total:0,nearby:0};
 for(const o of meshes)density.total+=o.userData.territoryInstances[0];
 const sources=new Map();
 function original(mesh){
  if(sources.has(mesh))return sources.get(mesh);
  mesh.updateWorldMatrix(true,false);
  const matrices=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor?.array.slice();
  const centres=new Float32Array(matrices.length/8),m=mesh.matrixWorld.elements;
  for(let i=0,j=0;i<matrices.length;i+=16,j+=2){
   const x=matrices[i+12],y=matrices[i+13],z=matrices[i+14];
   centres[j]=m[0]*x+m[4]*y+m[8]*z+m[12];
   centres[j+1]=m[2]*x+m[6]*y+m[10]*z+m[14];
  }
  const data={matrices,colors,centres};
  sources.set(mesh,data);return data;
 }
 let previous;
 return (altitude,quality,x,z)=>{
  if(!meshes.length)return density;
  const cap=quality>=2&&altitude<200?Infinity:quality>=1&&altitude<550?160000:14000;
  // Keep every original tuft and stone in the visitor's immediate surroundings
  // on all devices. The landscape constructors span up to nine kilometres.
  const local=Number.isFinite(x)&&Number.isFinite(z)&&altitude<700;
  const cx=local?Math.round(x/40)*40:0,cz=local?Math.round(z/40)*40:0;
  const key=[local,cap,cx,cz,quality].join('/');
  if(previous===key)return density;
  previous=key;density.instances=0;density.nearby=0;
  for(const o of meshes){
   const [count,cost]=o.userData.territoryInstances;
   if(local){
    const {matrices,colors,centres}=original(o);
    const farCount=Math.min(count,Math.max(1,Math.floor((quality>=2?70000:quality===1?38000:14000)/cost)));
    let used=0;
    for(let i=0;i<count;i++){
     const dx=centres[i*2]-cx,dz=centres[i*2+1]-cz,r2=dx*dx+dz*dz;
     if(r2<200**2)density.nearby++;
     else if(i>=farCount&&(r2>430**2||i%3))continue;
     for(let k=0;k<16;k++)o.instanceMatrix.array[used*16+k]=matrices[i*16+k];
     if(colors)for(let k=0;k<3;k++)o.instanceColor.array[used*3+k]=colors[i*3+k];
     used++;
    }
    o.count=used;o.instanceMatrix.needsUpdate=true;if(colors)o.instanceColor.needsUpdate=true;
   }else{
    const source=sources.get(o);
    if(source){
     o.instanceMatrix.array.set(source.matrices);o.instanceMatrix.needsUpdate=true;
     if(source.colors){o.instanceColor.array.set(source.colors);o.instanceColor.needsUpdate=true;}
     sources.delete(o);
    }
    o.count=Math.min(count,Math.max(1,Math.floor(cap/cost)));
   }
   density.instances+=o.count;
  }
  return density;
 };
}
