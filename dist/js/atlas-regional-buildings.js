import {prepareCiudad} from './ciudad-cubiertas.js';
// One cartographic crop per active region. Atlas polygons have different
// corner counts from the Simulator, so they use the registered edge masks.
import * as T from 'three';
import {decodeAtlasPayload,fetchAtlasResource} from './atlas-runtime-json.js';
import {atlasToUtm} from './sagunto-urban-extension.js';
import {buildBuildingBatch} from './territory-building-geometry.js';
import {realismUniforms} from './territory-realism.js';
import {architecturalMaterial,architectureScans} from './territory-building-material.js';
import {districtBlocks} from './atlas-block-reuse.js';
import {indexedNormals} from './atlas-indexed-normals.js';
import {nearFacades} from './territory-facades.js';
import {addSurfaceGround,openSurfacePhotography,setTerrainAppearance,setSurfaceBuildings} from './territory-surface-photo.js';
import {urbanSun} from './territory-urban-sky.js';
import {loadAtlasCrowns,prepareAtlasCanopy} from './atlas-regional-canopy.js';
import {createDormidaGround as patios,dormidaPoint} from './puerto-dormida-ground.js';
import {parkedVehicles} from './territory-props.js';
import {dormidaStreet} from './puerto-dormida-street.js';

function createDormidaGround(options){
  const group=patios(options);
  if(!group.children.length)return group;
  group.add(dormidaStreet(options).group);
  const slots=[
    [83.22,8.5,1,'#c7c9c4'],[83.22,18.5,1,'#375469'],[83.22,23.5,1,'#898f92'],
    [83.22,38.5,1,'#984534'],[83.22,43.5,1,'#c9cecd'],[91.73,13.5,-1,'#deddd6'],
    [91.73,28.5,-1,'#465355'],[91.73,33.5,-1,'#8e928d'],[91.73,43.5,-1,'#e5e3db']
  ];
  group.add(parkedVehicles(slots,(u,v)=>options.projectUtm(...dormidaPoint(u,v)),options.heightAt));
  return group;
}

export async function loadRegionalBuildings(region,options={}){
  try{
    const url=new URL('../assets/data/'+region+'-fachadas.bin',import.meta.url);
    const [response,crowns]=await Promise.all([fetchAtlasResource(url),options.safe?[]:loadAtlasCrowns(),prepareCiudad()]);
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
function startPhotography(renderer){
  return start??=openSurfacePhotography(renderer).then(update=>{photographs=update;})
    .catch(error=>{start=null;console.warn('Ortofoto de proximidad',error);});
}
export async function visitSurfaceFiles(renderer,x,z){
  await startPhotography(renderer);
  const point=atlasToUtm(x,z);
  return photographs?.filesAt?.(point.x,point.z)??[];
}
const sunVector=new T.Vector3();
export function registerRegionalGround(adapter,terrain,renderer){
  if(!adapter||renderer.atlasProfile.safe)return;
  if(renderer.atlasProfile.detailed)architectureScans(true);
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
    if(range<900&&!start)startPhotography(renderer);
    photographs?.(point.x,point.z,range);
  };
}
export function idleRegionalGround(){photographs?.(0,0,Infinity);}

// Keep Sagunto's authored walls and the existing joinery UVs. Only relief
// follows the camera. The distant Atlas therefore never allocates the
// instance pool, the street tree prototypes or their surveyed positions.
export function saguntoRelief(compact){
  const live=new Map(),frame=new T.Matrix3();
  function record(part,rings,box,base,roof,roofAt,ground,id){
    const ring=rings[0],style=part.style,n=ring.length;
    const bounds=[box.minX,box.minZ,box.maxX,box.maxZ];
    const key=Math.floor(box.minX/160)+'/'+Math.floor(box.minZ/160);
    if(!live.has(key))live.set(key,{rows:[],facadeBounds:bounds.slice()});
    const tile=live.get(key);
    for(let i=0;i<4;i++)tile.facadeBounds[i]=(i<2?Math.min:Math.max)(tile.facadeBounds[i],bounds[i]);
    const levels=Math.max(1,Math.min(14,Math.round((roof-base)/style.storey)));
    const row={id,classic:true,style:style.family,type:style.type,spacing:style.spacing,seed:style.seed,
      rings:rings.map(r=>r.map(p=>[p.x,p.z])),year:part.year,domestic:style.domestic,
      outerEdges:Array(n).fill(false),edgeKinds:Array(n).fill('s'),
      floor:base,eaves:roof,storey:style.family===3?roof-base:Math.max(2.4,Math.min(4.5,(roof-base)/levels)),
      outerHeights:roofAt?ring.map(p=>roofAt([p.x,p.z])):null,
      outerGround:ring.map(p=>ground(p.x,p.z)),bounds};
    tile.rows.push(row);
    return row;
  }
  function canopy(group,canPlant,ground){
    let update,request;
    return (target,range)=>{
      if(!request&&range<360&&group.visible){
        request=loadAtlasCrowns().then(tiles=>{
          update=prepareAtlasCanopy(tiles,compact,group,canPlant,ground);
        });
      }
      return update?.(target,range);
    };
  }
  return {record,frame,canopy,finish:group=>followCamera(group,live,compact)};
}

function followCamera(group,live,compact){
  if(!live.size)return null;
  const always=()=>true;
  let update;
  return (eye,target,clearance,settled=false)=>{
    if(!group.visible||!update&&clearance>=200)return;
    update??=nearFacades(group,atlasToUtm,true);
    const view={x:eye.x,z:eye.z,dx:target.x-eye.x,dz:target.z-eye.z};
    // At an oblique angle the eye can be more than a block away from the
    // façade being inspected. Centre the detail budget on the street in view.
    const shift=compact?Math.min(.9,Math.max(0,(clearance-7)/40)):0;
    return update(eye.x+view.dx*shift,eye.z+view.dz*shift,clearance,compact&&!settled?1:2,live,always,0,view);
  };
}

// Keep absolute coordinates in float32. Metric coordinates are local to
// each wall, so half floats suffice even for the larger warehouses.
export function regionalGeometry(batch){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(batch.position,3));
  const rgb=new Uint8Array(batch.color.length);
  for(let i=0;i<rgb.length;i++)rgb[i]=Math.round(Math.min(1,Math.max(0,batch.color[i]))*255);
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true));
  for(const name of ['uv','archMetric']){
    const values=batch[name],packed=new Uint16Array(values.length);
    for(let i=0;i<packed.length;i++)packed[i]=T.DataUtils.toHalfFloat(values[i]);
    g.setAttribute(name,new T.Float16BufferAttribute(packed,name==='uv'?2:4));
  }
  g.setAttribute('archData',new T.BufferAttribute(batch.archData,4));
  g.setIndex(new T.BufferAttribute(batch.position.length<65536*3?new Uint16Array(batch.index):batch.index,1));
  indexedNormals(g);
  const values=g.attributes.normal.array,normals=new Int8Array(values.length);
  for(let i=0;i<values.length;i++)normals[i]=Math.round(values[i]*127);
  g.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  g.computeBoundingSphere();
  return g;
}

export function createRegionalBuildings(data,{compact=false,safe=false,crowns=[],reuse=false,previous}={}){
  const reuseBlocks=reuse&&!safe?districtBlocks(previous):null;
  previous=null;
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
    return finishBlocks(group,bounds,heightAt,false).next().value;
  }
  function* finishBlocks(group,bounds,heightAt,cooperate=true){
    lightFrame(frame,(bounds.minX+bounds.maxX)*.5,(bounds.minZ+bounds.maxZ)*.5);
    const material=architecturalMaterial(realismUniforms.night,null,frame);
    for(const [key,items] of pending){
      const rows=[];
      // Bound the lifetime of intermediate JS arrays on dense city blocks.
      for(let start=0;start<items.length;start+=440){
        if(cooperate)yield;
        const slice=items.slice(start,start+440);
        const entry=reuseBlocks?.lookup(key+'/'+start,slice,heightAt);
        let {geometry:g,rows:batchRows}=entry?.ready||{};
        if(!g){
          const batch=buildBuildingBatch(slice.map(v=>v.shape),slice.map(v=>v.profile),entry?.sample||heightAt,{atlas:true});
          if(!batch.index.length)continue;
          if(cooperate)yield;
          g=regionalGeometry(batch);
          batchRows=batch.rows;
          entry?.save(g,batchRows);
        }
        const mesh=new T.Mesh(g,material);
        mesh.name='Arquitectura · '+data.region+' · '+key;
        mesh.castShadow=mesh.receiveShadow=true;
        mesh.userData={regionalArchitecture:true,saguntoRoof:true,sector:key,parts:batchRows.length};
        group.add(mesh);
        stats.triangles+=g.index.count/3;
        stats.geometryBytes+=g.index.array.byteLength;
        for(const a of Object.values(g.attributes))stats.geometryBytes+=a.array.byteLength;
        for(const row of batchRows){
          stats.parts++;
          if(row.type==='ciudadDormida')for(const key in row.study)stats.ciudadDormida[key]+=row.study[key];
          if(row.study?.panels)stats.roofLights=(stats.roofLights||0)+row.study.panels;
          if(row.study?.courts)stats.patios=(stats.patios||0)+row.study.courts;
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
    return safe?null:followCamera(group,live,compact);
  }
  const canopy=(group,canPlant,ground)=>prepareAtlasCanopy(crowns,compact,group,canPlant,ground);
  return {add,finish,finishBlocks,takeBlocks:reuseBlocks?.finish,frame,registerRegionalGround,idleRegionalGround,canopy,createDormidaGround};
}
