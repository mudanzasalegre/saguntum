// One cartographic crop per active region. Atlas polygons have different
// corner counts from the Simulator, so they use the registered edge masks.
import * as T from 'three';
import {decodeAtlasPayload} from './atlas-runtime-json.js';
import {atlasToUtm} from './sagunto-urban-extension.js';
import {buildBuildingBatch} from './territory-building-geometry.js';
import {architecturalMaterial} from './territory-building-material.js';
import {nearFacades} from './territory-facades.js';
import {addSurfaceGround,openSurfacePhotography,setTerrainAppearance,setSurfaceBuildings} from './territory-surface-photo.js';
import {urbanSun} from './territory-urban-sky.js';
import {loadAtlasCrowns,prepareAtlasCanopy} from './atlas-regional-canopy.js';
import {createDormidaGround} from './puerto-dormida-ground.js';

export async function loadRegionalBuildings(region,options={}){
  try{
    const url=new URL('../assets/data/'+region+'-fachadas.bin',import.meta.url);
    const [response,crowns]=await Promise.all([fetch(url),options.safe?[]:loadAtlasCrowns()]);
    if(!response.ok)throw Error('HTTP '+response.status);
    const data=await decodeAtlasPayload(response);
    if(data.schema!==2||data.region!==region||!data.parts||!Array.isArray(data.sectors)||!Array.isArray(data.usage))
      throw Error('Índice regional incompatible');
    return createRegionalBuildings(data,{...options,crowns});
  }catch(error){
    console.warn('Se conserva la volumetría local de '+region,error);
    return null;
  }
}

function lightFrame(frame,x,z){
  const o=atlasToUtm(x,z),e=atlasToUtm(x+1,z),s=atlasToUtm(x,z+1);
  const a=e.x-o.x,b=s.x-o.x,c=e.z-o.z,d=s.z-o.z;
  return frame.set(a,b,o.x-a*x-b*z,c,d,o.z-c*x-d*z,0,0,1);
}

// Reuse the Simulator's four photographic slots. They are shared between
// regions and remain unallocated while looking at the whole municipality.
let start,photographs;
const sunVector=new T.Vector3();
export function registerRegionalGround(adapter,terrain,renderer){
  if(!adapter||renderer.atlasProfile.safe)return;
  const {frame}=adapter,material=terrain.mesh.material;
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,gl){
    compile.call(this,shader,gl);
    addSurfaceGround(shader,frame);
  };
  material.customProgramCacheKey=()=>key+'-atlas-registered-ground-1';
  material.needsUpdate=true;
  let x0=Infinity,z0=Infinity,last=-Infinity;
  return (now,target,range,sun,visible)=>{
    if(now-last<90)return;
    last=now;
    const {x,z}=target;
    if(Math.hypot(x-x0,z-z0)>160){
      // Re-register near the current street. A linearisation around the
      // centre of the much wider river crop can be several metres off.
      lightFrame(frame,x,z);x0=x;z0=z;
    }
    const point=atlasToUtm(x,z),m=frame.elements;
    const dx=sun.position.x-sun.target.position.x,dz=sun.position.z-sun.target.position.z;
    sunVector.set(m[0]*dx+m[3]*dz,sun.position.y-sun.target.position.y,m[1]*dx+m[4]*dz).normalize();
    urbanSun(sunVector,point,renderer.shadowMap.enabled?sun.shadow.camera.right:0);
    setTerrainAppearance(material.map===terrain.natural);
    setSurfaceBuildings(visible);
    if(range<900&&!start)start=openSurfacePhotography(renderer).then(update=>{photographs=update;})
      .catch(error=>console.warn('Ortofoto de proximidad',error));
    photographs?.(point.x,point.z,range);
  };
}
export function idleRegionalGround(){photographs?.(0,0,Infinity);}

// Keep absolute coordinates in float32. Metric coordinates are local to
// each wall, so half floats suffice even for the larger warehouses.
export function regionalGeometry(batch){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(batch.position,3));
  const rgb=Uint8Array.from(batch.color,x=>Math.round(Math.min(1,Math.max(0,x))*255));
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  for(const name of ['uv','archMetric']){
    const packed=Uint16Array.from(batch[name],T.DataUtils.toHalfFloat);
    g.setAttribute(name,new T.Float16BufferAttribute(packed,name==='uv'?2:4));
  }
  g.setAttribute('archData',new T.BufferAttribute(batch.archData,4));
  g.setIndex(new T.BufferAttribute(batch.position.length<65536*3?new Uint16Array(batch.index):batch.index,1));
  g.computeVertexNormals();
  const normals=Int8Array.from(g.attributes.normal.array,n=>Math.round(n*127));
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  g.computeBoundingSphere();
  return g;
}

export function createRegionalBuildings(data,{compact=false,safe=false,crowns=[]}={}){
  const pending=new Map(),live=new Map();
  const frame=new T.Matrix3();
  const stats={region:data.region,parts:0,sectors:0,years:0,measuredRoofs:0,pitchedRoofs:0,
    streetBays:0,partyBays:0,courtBays:0,portals:0,triangles:0,geometryBytes:0,types:{},
    ciudadDormida:{fronts:0,doors:0,windows:0}};
  function add(b,rings,base,groundHigh,height,box){
    const record=data.parts[b.id];
    if(!record)return false;
    const [sectorId,year,use,mask,portal,profile,sky]=record;
    const sector=data.sectors[sectorId];
    if(!sector||mask.split('/').length!==rings[0].length)return false;
    if(!pending.has(sector))pending.set(sector,[]);
    const utm=atlasToUtm((box.minX+box.maxX)*.5,(box.minZ+box.maxZ)*.5);
    pending.get(sector).push({
      shape:{id:b.id,rings:rings.map(r=>r.map(p=>[p.x,p.z])),height,base,utm,sector,
        top:Math.max(base+height,groundHigh+.6),roofColor:b.roofColor,levels:b.levels,
        roofShape:b.roofShape,usage:data.usage[use]},
      profile:[b.id,mask,portal,profile,year,sky]
    });
    return true;
  }
  function finish(group,bounds,heightAt){
    lightFrame(frame,(bounds.minX+bounds.maxX)*.5,(bounds.minZ+bounds.maxZ)*.5);
    const material=architecturalMaterial({value:0},null,frame);
    for(const [key,items] of pending){
      const rows=[];
      // Bound the lifetime of intermediate JS arrays on dense city blocks.
      for(let start=0;start<items.length;start+=440){
        const slice=items.slice(start,start+440);
        const batch=buildBuildingBatch(slice.map(v=>v.shape),slice.map(v=>v.profile),heightAt,{atlas:true});
        if(!batch.index.length)continue;
        const g=regionalGeometry(batch),mesh=new T.Mesh(g,material);
        mesh.name='Arquitectura · '+data.region+' · '+key;
        mesh.castShadow=mesh.receiveShadow=true;
        mesh.userData={regionalArchitecture:true,saguntoRoof:true,sector:key,parts:batch.rows.length};
        group.add(mesh);
        stats.triangles+=g.index.count/3;
        stats.geometryBytes+=g.index.array.byteLength;
        for(const a of Object.values(g.attributes))stats.geometryBytes+=a.array.byteLength;
        for(const row of batch.rows){
          stats.parts++;
          if(row.type==='ciudadDormida')for(const key in row.study)stats.ciudadDormida[key]+=row.study[key];
          if(row.study?.panels)stats.roofLights=(stats.roofLights||0)+row.study.panels;
          if(row.year)stats.years++;
          if(row.cover==='measured')stats.measuredRoofs++;
          if(row.cover==='pitched')stats.pitchedRoofs++;
          stats.types[row.type]=(stats.types[row.type]||0)+1;
          for(const modes of row.edgeKinds)for(const mode of modes){
            if(mode==='p')stats.portals++;
            if(mode==='p'||mode==='f')stats.streetBays++;
            else if(mode==='s')stats.partyBays++;
            else stats.courtBays++;
          }
          if(!safe)rows.push(row);
        }
      }
      if(rows.length){
        const bounds=[Infinity,Infinity,-Infinity,-Infinity];
        for(const row of rows)for(let k=0;k<4;k++)
          bounds[k]=(k<2?Math.min:Math.max)(bounds[k],row.bounds[k]);
        live.set(key,{rows,facadeBounds:bounds});
      }
      stats.sectors++;
      pending.delete(key);
    }
    // Drop the deserialised lookup with the construction buffer, particularly
    // on phones where the Atlas can reopen a region around a different visit.
    data=null;
    group.userData.regionalFabric=stats;
    if(safe||!live.size)return null;
    const update=nearFacades(group);
    const always=()=>true;
    return (eye,target,clearance)=>{
      if(!group.visible)return;
      const view={x:eye.x,z:eye.z,dx:target.x-eye.x,dz:target.z-eye.z};
      return update(eye.x,eye.z,clearance,compact?1:2,live,always,0,view);
    };
  }
  const canopy=(group,canPlant,ground)=>prepareAtlasCanopy(crowns,compact,group,canPlant,ground);
  return {add,finish,frame,registerRegionalGround,idleRegionalGround,canopy,createDormidaGround};
}
