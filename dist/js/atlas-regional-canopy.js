import * as T from 'three';
import {cityCanopy,addAtlasCanopy} from './ciudad-arbolado.js';
import {streetTrees} from './territory-street-trees.js';
import {utmToAtlas} from './sagunto-urban-extension.js';

// One position is the maximum of a measured vegetation crown. It can cover
// several trees in a grove. Keep the Simulator's building clearance mask.
let inventory,prototype;
const origin=new URL('../assets/territory/',import.meta.url);
export function loadAtlasCrowns(){
  if(inventory)return inventory;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
  async function get(name){
    const res=await fetch(new URL(name,origin),{signal:controller.signal});
    if(!res.ok)throw Error(name+' · '+res.status);
    return name.endsWith('.json')?res.json():new Uint8Array(await res.arrayBuffer());
  }
  return inventory=Promise.all([get('canopy/index.json'),get('canopy/crowns.bin'),
    get('canopy/clearance.bin'),get('landscape/canopy-chroma.bin').catch(()=>null),cityCanopy()])
    .then(([index,points,limits,colors,surveyed])=>{
      if(points.length!==index.count*7||limits.length!==index.count)throw Error('Inventario incompleto');
      const view=new DataView(points.buffer),tiles=[];
      let n=0;
      for(const [tx,tz,count] of index.tiles){
        const rows=[];
        for(let i=0;i<count;i++,n++){
          if(!limits[n])continue;
          const east=tx*500+view.getUint16(n*7,true)*.25,south=tz*500+view.getUint16(n*7+2,true)*.25;
          const [lon,lat]=utmToAtlas(east,south);
          const x=(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z=(39.679-lat)*111320;
          const shade=.70+Math.min(1,points[n*7+6]/150)*.34;
          const red=.99+((colors?.[n*2]??125)-125)/242,blue=.92+((colors?.[n*2+1]??123)-123)/210;
          rows.push(x,z,points[n*7+4],limits[n]*.1,shade*red,shade,shade*blue);
        }
        if(rows.length)tiles.push(new Float32Array(rows));
      }
      if(n!==index.count)throw Error('Cuadrícula incompleta');
      addAtlasCanopy(index,surveyed,tiles,utmToAtlas);
      return tiles;
    }).catch(error=>{inventory=null;console.warn('Copas de proximidad',error);return [];})
    .finally(()=>clearTimeout(timer));
}

export function prepareAtlasCanopy(tiles,compact,group,canPlant,ground){
  if(!tiles.length)return null;
  const keep=[];
  let total=0;
  for(const rows of tiles){
    const nearby=[];
    for(let i=0;i<rows.length;i+=7){
      const x=rows[i],z=rows[i+1],r=rows[i+3];
      if(!canPlant(x,z,r))continue;
      const y=ground(x,z);
      if(!Number.isFinite(y)||y<.15)continue;
      nearby.push(x,z,y,rows[i+2],r,rows[i+4],rows[i+5],rows[i+6]);
    }
    if(nearby.length){
      keep.push(new Float32Array(nearby));total+=nearby.length/8;
    }
  }
  if(!total)return null;
  const stats=group.userData.measuredCrowns={available:total,models:0,silhouettes:0};
  const frame=new T.Object3D(),colour=new T.Color(),cap=compact?18:48,max=compact?860:2100;
  let meshes,shown=false,request,last='';
  function attach(kind,count){
    const mesh=new T.InstancedMesh(prototype.geometry[kind],prototype.material[kind],count);
    mesh.userData.sharedCrown=true;mesh.count=0;mesh.frustumCulled=false;
    mesh.name='Arbolado LiDAR · '+kind;
    mesh.castShadow=kind!=='treeView';mesh.receiveShadow=true;
    if(kind==='crown')mesh.customDepthMaterial=prototype.crownDepth;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh);
    return mesh;
  }
  return function update(target,range){
    const visible=range<850&&group.visible;
    if(!visible){
      if(!shown)return false;
      for(const mesh of meshes)mesh.visible=false;
      stats.models=stats.silhouettes=0;shown=false;last='';return true;
    }
    if(!prototype){
      request??=streetTrees().then(p=>{prototype=p;}).catch(error=>console.warn('Arbolado',error));
      return false;
    }
    meshes??=[attach('trunk',cap),attach('crown',cap),attach('treeView',max)];
    const {x,z}=target,key=[Math.floor(x/16),Math.floor(z/16),range<165].join('/');
    if(key===last)return false;
    last=key;shown=true;
    const candidates=[],radius=compact?400:690;
    for(const rows of keep){
      if(Math.hypot(x-rows[0],z-rows[1])>radius+720)continue;
      for(let i=0;i<rows.length;i+=8){
        const d=Math.hypot(x-rows[i],z-rows[i+1]);
        if(d>radius||rows[i+3]<Math.max(2.4,d/130))continue;
        candidates.push({rows,i,d});
      }
    }
    candidates.sort((a,b)=>a.d-b.d);
    for(const mesh of meshes)mesh.count=0;
    for(const {rows,i,d} of candidates){
      const large=range<165&&d<(compact?35:60)&&meshes[0].count<cap;
      if(!large&&meshes[2].count===max)break;
      frame.position.set(rows[i],rows[i+2]-.07,rows[i+1]);
      frame.rotation.y=rows[i]*.37+rows[i+1]*.79;
      frame.scale.set(rows[i+4]/2.55,rows[i+3]/4.55,rows[i+4]/2.55);
      frame.updateMatrix();colour.setRGB(rows[i+5],rows[i+6],rows[i+7]);
      for(let j=large?0:2;j<(large?2:3);j++){
        const m=meshes[j];
        m.setMatrixAt(m.count,frame.matrix);m.setColorAt(m.count++,colour);
      }
    }
    for(const m of meshes){
      m.visible=!!m.count;
      if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}
    }
    stats.models=meshes[0].count;stats.silhouettes=meshes[2].count;
    return true;
  };
}
