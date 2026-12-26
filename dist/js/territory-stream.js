import * as T from 'three';
import {MetricGrid} from './urban-surface.js';
import {footprintGrid,indexBounds,nearCell,touchesFootprint} from './territory-collision.js';
import {territoryBase} from './territory-ground.js';
import {nearFacades} from './territory-facades.js';
import {architecturalMaterial,skylineMaterial} from './territory-building-material.js';
import {beginAerialLayers} from './territory-aerial-queue.js';
import {sectorsWithContext} from './territory-adjoining.js';
import {selectSectors} from './territory-stream-policy.js';
import {nogueraParts,occupiedLot} from './street-infill.js';
import {infantSchoolParts,infantSchoolBoundary} from './sagunto-blasco.js';
import {agermanatsParts,agermanatsBoundary} from './sagunto-agermanats.js';
import {marigilParts,sportsBoundary} from './sagunto-marigil.js';
import {shoreIds,openShades} from './puerto-playa-data.js';
import {dockParts} from './puerto-darsena-data.js';
import {stadiumParts,stadiumBoundary} from './puerto-fornas.js';
import {santMiquelPart} from './sagunto-sant-miquel.js';
import {cavallersOverhangs} from './sagunto-cavallers.js';
import {facadeChunks,planChunks,detailLimits,detailBytes} from './territory-local-detail.js';

// Mirror the worker's exact Oasi marker. Tested in parity without importing
// the worker mesh helper into the initial 2D module graph.
export function hasMarjalOasiRender(row){
 return row.id==='osm-1134646166'&&row.usage==='roof'&&row.visualFacadeVariant==='marjal-oasi-pavilion';
}
export const distanceTo=(x,z,[l,t,r,b])=>Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b));
export class SectorStream {
  constructor(index,load,drop,limit=3){
    this.index=index;this.load=load;this.drop=drop;this.limit=limit;
    this.revision=0;
    this.live=new Map();this.pending=new Set();this.retry=new Map();this.wanted=new Set();
  }
  dispose(){
    this.wanted.clear();
    for(const v of this.live.values())this.drop(v);
    this.live.clear();this.retry.clear();
  }
  update(x,z,radius,max,hint=null){
    const candidates=selectSectors(this.index,x,z,radius,max,this.live,hint);
    this.approachSector=hint?.site?candidates.find(([s])=>distanceTo(hint.site.x,hint.site.z,s.bounds||s.geometryBounds)===0)?.[0].id:null;
    this.wanted=new Set(candidates.map(([s])=>s.id));
    for(const [id,v] of this.live)if(!this.wanted.has(id)){this.drop(v);this.live.delete(id);}
    for(const [s] of candidates){
      if(this.pending.size>=this.limit)break;
      if(this.live.has(s.id)||this.pending.has(s.id)||performance.now()<(this.retry.get(s.id)||0))continue;
      this.pending.add(s.id);
      Promise.resolve().then(()=>this.load(s)).then(v=>{
        if(this.wanted.has(s.id)){this.live.set(s.id,v);this.revision++;}else this.drop(v);
        this.retry.delete(s.id);
      }).catch(e=>{console.warn('Sector',s.id,e);this.retry.set(s.id,performance.now()+12000);})
        .finally(()=>this.pending.delete(s.id));
    }
  }
}
export function createBuildings({scene,world,grids,heritage,photography,dockOptions}) {
  let port=null,beach=null,dockReady=false;
  const canopies=new Set(openShades);
  function requestDock(x,z){
    if(!dockOptions||dockReady||x<6120||x>12200||z< -320||z>5150)return;
    dockReady=true;
    import('./puerto-playa.js').then(({beachfront})=>{
      if(closed)return;
      beach=beachfront(dockOptions);
      group.add(beach.group);
      maskStamp++;shadowRevision++;
    }).catch(error=>{console.warn('Playa con cartografía general',error);});
    import('./puerto-darsena.js').then(({harbour})=>{
      if(closed)return;
      port=harbour(dockOptions);
      group.add(port.group);
      maskStamp++;shadowRevision++;
    }).catch(error=>{console.warn('Dársena con cartografía general',error);});
  }
  const group=new T.Group(), requests=new Map();
  let closed=false;
  const compact=matchMedia('(pointer: coarse)').matches||(navigator.deviceMemory||8)<=4;
  const night={value:0};
  let mat,shadowRevision=0;
  const aerialMat=skylineMaterial(photography);
  const worker=new Worker(new URL('./territory-building-worker.js',import.meta.url),{type:'module'});
  worker.postMessage({grids});
  worker.onmessage=({data})=>{
    const waiter=requests.get(data.key);if(!waiter)return;
    requests.delete(data.key);if(data.error)waiter.reject(Error(data.error));else waiter.resolve(data.result);
  };
  worker.onerror=e=>{for(const waiter of requests.values())waiter.reject(Error(e.message));requests.clear();};
  function read(key,url) {
    if(closed)return Promise.reject(Error('Sesión territorial cerrada'));
    return new Promise((resolve,reject)=>{
      requests.set(key,{resolve,reject});worker.postMessage({key,url:new URL(territoryBase+url,document.baseURI).href});
    });
  }
  function mesh(data,id,visible=true) {
    const g=new T.BufferGeometry();
    const far=Boolean(data.normal);
    const attributes=far?[['position',3],['color',3],['normal',3]]:[['position',3],['color',3],['uv',2],['archMetric',4],['archData',4]];
    for(const [name,n] of attributes)g.setAttribute(name,new T.BufferAttribute(data[name],n,far&&name!=='position'));
    g.setIndex(new T.BufferAttribute(data.index.slice(),1));
    if(data.vertexNormals)g.setAttribute('normal',new T.BufferAttribute(data.vertexNormals,3));
    else if(!far)g.computeVertexNormals();
    if(data.sphere)g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(data.sphere),data.sphere[3]);
    else g.computeBoundingSphere();
    const m=new T.Mesh(g,far?aerialMat:(mat??=architecturalMaterial(night,photography)));
    m.receiveShadow=true;m.castShadow=true;m.visible=visible;group.add(m);
    return {id,mesh:m,rows:data.rows,indices:data.index,mask:null,
      sectors:far||id==='overview'?[...new Set(data.rows.map(r=>r.sector))]:null};
  }
  const overview=[];
  const aerialStats={parts:0,chunks:0,packages:[],complete:false,fallback:false,settled:false,failures:[]};
  const sectorGrid=new MetricGrid(500);
  const sectors=sectorsWithContext(world);
  for(const sector of sectors)indexBounds(sectorGrid,sector,sector.geometryBounds||sector.bounds);
  const stream=new SectorStream(sectors,async s=>{
    const tile=mesh(await read(s.id,s.url),s.id,false);
    tile.footprints=footprintGrid(tile.rows.filter(r=>!cavallersOverhangs.has(r.id)&&!canopies.has(r.id)));
    tile.detailChunks=facadeChunks(s.id,tile.rows.filter(r=>r.id!==santMiquelPart&&!stadiumParts.has(r.id)&&!marigilParts.has(r.id)&&!infantSchoolParts.has(r.id)&&!agermanatsParts.has(r.id)&&!nogueraParts.has(r.id)&&!dockParts.has(r.id)&&!shoreIds.has(r.id)&&!cavallersOverhangs.has(r.id)));
    return tile;
  },v=>{
    group.remove(v.mesh);v.mesh.geometry.dispose();shadowRevision++;
  },2);
  let maskStamp=0,detailRevision=0,detailIds=new Set(),active=new Set(),desired=new Map(),busy=false,incoming=null;
  let octubre60Fine=false,catorce59Fine=false,segorbe90Fine=false,arenal74Fine=false,segorbe96Fine=false,cendoya160Fine=false,gomez73Fine=false;
  let cacheBytes=0,byteLimit=9*1048576,sourceKey='',hits=0,builds=0,evictions=0,refused=0,peakBytes=0;
  let preparedAhead=null,aheadBuilds=0,aheadHits=0;
  const cache=new Map(),retryDetail=new Map();
  // Keep the original footprint in the grid for pedestrian collisions. Suppress
  // all generic visual layers, including the independent instanced balconies.
  const visibleBuilding=r=>(!beach||!shoreIds.has(r.id))&&(!port||!dockParts.has(r.id))&&r.id!==santMiquelPart&&!stadiumParts.has(r.id)&&!marigilParts.has(r.id)&&!infantSchoolParts.has(r.id)&&!agermanatsParts.has(r.id)&&!nogueraParts.has(r.id)&&!cavallersOverhangs.has(r.id)&&!heritage.isReplaced(r.id,r.x,r.z,r.rings);
  function mask(v,far=false){
    if(!v)return;
    const stamp=String(maskStamp)+'|'+(far?v.sectors.filter(id=>stream.live.has(id)).join(','):v.detail?'detail':detailRevision);
    if(stamp===v.mask)return;
    const attr=v.mesh.geometry.index,idx=attr.array;let count=0;
    for(const r of v.rows){
      if((far&&stream.live.has(r.sector))||(!far&&!v.detail&&detailIds.has(r.id))||!visibleBuilding(r))continue;
      idx.set(v.indices.subarray(r.start,r.end),count);count+=r.end-r.start;
    }
    v.mesh.geometry.setDrawRange(0,count);
    if(count!==v.indices.length||v.mask!==null)attr.needsUpdate=true;
    v.mask=stamp;
  }
  function evict(key){
    const item=cache.get(key);if(!item)return;
    cache.delete(key);cacheBytes-=item.bytes;group.remove(item.tile.mesh);item.tile.mesh.geometry.dispose();evictions++;
    if(preparedAhead===key)preparedAhead=null;
  }
  function trim(reserve=0){
    const candidates=[...cache.entries()].filter(([k])=>!desired.has(k)).sort((a,b)=>a[1].used-b[1].used);
    for(const [key] of candidates){if(cacheBytes+reserve<=byteLimit&&cache.size<48)break;evict(key);}
    return cacheBytes+reserve<=byteLimit&&cache.size<48;
  }
  function publishDetails(){
    const ids=new Set(),next=new Set();
    octubre60Fine=false;catorce59Fine=false;segorbe90Fine=false;arenal74Fine=false;segorbe96Fine=false;cendoya160Fine=false;gomez73Fine=false;
    for(const [key,g] of desired){
      const item=cache.get(key);
      if(!item||!stream.live.has(g.sector))continue;
      if(preparedAhead===key){aheadHits++;preparedAhead=null;}
      item.used=performance.now();item.shown=true;next.add(key);
      for(const r of item.tile.rows){
        ids.add(r.id);
        if(r.id==='cat-8339814YJ3983G_part1-0'&&r.noPortalFrame?.[3]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))octubre60Fine=true;
        if(r.id==='cat-8541306YJ3984B_part2-0'&&r.noPortalFrame?.[3]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))catorce59Fine=true;
        if(r.id==='cat-8441824YJ3984A_part1-0'&&r.noPortalFrame?.[1]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))segorbe90Fine=true;
        if(r.id==='cat-8440427YJ3984A_part2-0'&&r.noPortalFrame?.[4]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))arenal74Fine=true;
        if(r.id==='cat-8441827YJ3984A_part1-0'&&r.noPortalFrame?.[2]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))segorbe96Fine=true;
        if(r.id==='cat-8340726YJ3984A_part1-0'&&r.noPortalFrame?.[4]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))cendoya160Fine=true;
        if(r.id==='cat-8441810YJ3984A_part1-0'&&r.noPortalFrame?.[8]===1&&
           !heritage.isReplaced(r.id,r.x,r.z,r.rings))gomez73Fine=true;
      }
    }
    for(const [key,item] of cache){
      item.tile.mesh.visible=next.has(key);
      if(next.has(key))mask(item.tile);
    }
    const changed=next.size!==active.size||[...next].some(k=>!active.has(k));
    active=next;detailIds=ids;if(changed){detailRevision++;shadowRevision++;}
  }
  function updateDetail(x,z,range,budget,view,hint){
    byteLimit=detailLimits(budget,range,compact).bytes;
    const groups=[];
    for(const tile of stream.live.values())groups.push(...tile.detailChunks);
    for(const [key,item] of cache)if(!stream.live.has(item.sector))evict(key);
    const selected=planChunks(groups,x,z,range,budget,compact,view,active);
    desired=new Map(selected.map(g=>[g.key,g]));
    trim();
    if(cacheBytes>byteLimit)for(const g of [...selected].reverse()){
      if(cacheBytes<=byteLimit)break;evict(g.key);
    }
    const now=performance.now();
    const eligible=g=>!cache.has(g.key)&&!(retryDetail.get(g.key)>now);
    const localRequest=selected.find(eligible);
    let ahead=null;
    if(hint&&hint.range<125&&(hint.length>2||range>=125)&&(!localRequest||incoming?.speculative)){
      // Cache one real frontage batch just beyond the occupied neighbourhood.
      // It stays hidden until the normal near-distance decision publishes it.
      const scale=Math.min(1,(compact?45:90)/Math.max(1,hint.length));
      const tx=x+(hint.x-x)*scale,tz=z+(hint.z-z)*scale;
      ahead=planChunks(groups,tx,tz,hint.range,budget,compact,view,active).find(g=>!desired.has(g.key));
    }
    if(preparedAhead&&ahead&&preparedAhead!==ahead.key&&!desired.has(preparedAhead))evict(preparedAhead);
    // Commit worker replies only during this update, together with the base
    // mesh masks. Higher-priority desired detail may evict a lower-priority
    // batch without a rendered frame in which neither representation exists.
    if(incoming){
      const {chunk,data,bytes,speculative}=incoming;incoming=null;
      const stillWanted=!speculative||desired.has(chunk.key)||chunk.key===ahead?.key;
      if(stillWanted&&stream.live.has(chunk.sector)){
        let fits=bytes<=byteLimit&&trim(bytes);
        const rank=selected.findIndex(g=>g.key===chunk.key);
        if(!fits&&bytes<=byteLimit&&rank>=0){
          for(const lower of selected.slice(rank+1).reverse()){
            evict(lower.key);if(trim(bytes)){fits=true;break;}
          }
        }
        if(fits){
          const tile=mesh(data,chunk.key,false);tile.detail=true;
          cache.set(chunk.key,{tile,sector:chunk.sector,bytes,used:now,openings:data.openings||0,shown:false});
          cacheBytes+=bytes;peakBytes=Math.max(peakBytes,cacheBytes);builds++;
          if(speculative){preparedAhead=chunk.key;aheadBuilds++;}
        }else if(rank>=0){refused++;retryDetail.set(chunk.key,now+12000);}
      }
    }
    for(const [key,until] of retryDetail)if(until<=now||!stream.live.has(key.split('/')[0]))retryDetail.delete(key);
    for(const [key] of desired)if(cache.get(key)?.shown&&!active.has(key))hits++;
    publishDetails();
    if(busy||incoming)return;
    const next=selected.find(eligible)||(!preparedAhead&&ahead&&eligible(ahead)?ahead:null);
    if(!next)return;
    busy=true;
    const request='close-elevations';
    new Promise((resolve,reject)=>{
      requests.set(request,{resolve,reject});
      worker.postMessage({key:request,selected:[[next.sector,next.ids]]});
    }).then(data=>{
      // Keep useful replies across turns, but never publish over an unloaded
      // source tile or exceed the local typed-array budget.
      if(!stream.live.has(next.sector))return;
      if(!data.rows.length){retryDetail.set(next.key,performance.now()+45000);return;}
      const bytes=detailBytes(data);
      if(bytes>byteLimit){refused++;retryDetail.set(next.key,performance.now()+12000);return;}
      incoming={chunk:next,data,bytes,speculative:next===ahead};
    }).catch(error=>{
      retryDetail.set(next.key,performance.now()+12000);
      console.warn('Detalle de fachadas',error);
    }).finally(()=>{busy=false;});
  }
  function publishAerial(name,chunks){
    if(closed)return;
    const staged=[];
    try{
      for(const data of chunks){
        const layer=mesh(data,name==='overview'?name:'aerial-'+name,false);
        staged.push(layer);mask(layer,true);
      }
    }catch(error){
      for(const {mesh:m} of staged){group.remove(m);m.geometry.dispose();}
      throw error;
    }
    for(const layer of staged){
      layer.mesh.visible=true;overview.push(layer);aerialStats.parts+=layer.rows.length;
    }
    aerialStats.chunks+=staged.length;aerialStats.packages.push(name);
    shadowRevision++;
  }
  const ready=beginAerialLayers({
    enabled:true, // decodeAtlasPayload can also read plain data and load the bundled offline decoder.
    async load(name){publishAerial(name,await read('aerial-'+name,'aerial-buildings/'+name+'.bin'));},
    legacy:world.overview?async()=>publishAerial('overview',[await read('overview',world.overview)]):null,
    wait:ms=>new Promise(resolve=>setTimeout(resolve,ms)),
    status:aerialStats,closed:()=>closed,
    report:(name,error)=>console.warn('Silueta territorial',name,error)
  }).then(()=>undefined);
  const facades=nearFacades(group);
  scene.add(group);
  return {group,stream,ready,night,get aerialStats(){return aerialStats;},get shadowRevision(){return shadowRevision;},get fabricStats(){return {buildings:detailIds.size,openings:[...active].reduce((n,k)=>n+(cache.get(k)?.openings||0),0),loading:busy||!!incoming,stagedBytes:incoming?.bytes||0,chunks:active.size,cached:cache.size,bytes:cacheBytes,byteLimit,peakBytes,hits,builds,evictions,refused};},changed(){maskStamp++;shadowRevision++;},
    get beach(){return beach;},
    get harbour(){return port;},
    get workerStats(){return {active:!closed,pending:requests.size};},
    get approachStats(){return {preparedAhead,aheadBuilds,aheadHits};},
    dispose(){
      if(closed)return;
      closed=true;worker.terminate();
      for(const item of requests.values())item.reject(Error('Sesión territorial cerrada'));
      requests.clear();stream.dispose();
      for(const key of [...cache.keys()])evict(key);
      incoming=null;
      const materials=new Set();
      group.traverse(o=>{
        o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();if(o.material)materials.add(o.material);
        for(const t of o.userData?.ownedResources?.textures||[])t.dispose();
      });
      for(const material of materials)material.dispose();
      group.removeFromParent();
    },
    update(x,z,alt,budget,hint=null,view=null,peripheral=budget){
      requestDock(x,z);
      const radius=alt>2200?0:(peripheral===0?650:peripheral===1?1050:1500);
      stream.update(x,z,radius,alt>2200?0:[12,24,42][peripheral],hint);
      const retained=[...new Set([...stream.live.keys(),...stream.pending])].sort(),key=retained.join('/');
      if(key!==sourceKey){sourceKey=key;worker.postMessage({retain:retained});}
      updateDetail(x,z,alt,budget,view,hint);
      for(const v of overview)mask(v,true);
      for(const v of stream.live.values()){mask(v);if(!v.mesh.visible){v.mesh.visible=true;shadowRevision++;}}
      if(facades(x,z,alt,budget,stream.live,
        r=>!hasMarjalOasiRender(r)&&visibleBuilding(r),maskStamp,view,octubre60Fine,catorce59Fine,segorbe90Fine,arenal74Fine,segorbe96Fine,cendoya160Fine,gomez73Fine))
        shadowRevision++;
    },
    safeToWalk(x,z,radius=.32){
      if(beach?.blocked(x,z,radius)||stadiumBoundary(x,z,radius)||sportsBoundary(x,z,radius)||infantSchoolBoundary(x,z,radius)||agermanatsBoundary(x,z,radius)||occupiedLot(x,z,radius))return false;
      return !nearCell(sectorGrid,x,z,radius,sector=>{
        if(distanceTo(x,z,sector.geometryBounds||sector.bounds)>radius)return false;
        const tile=stream.live.get(sector.id);
        // Surveyed footprints may straddle the tile edge. Wait for every
        // overlapping sector before certifying the pedestrian's full width.
        return !tile||nearCell(tile.footprints,x,z,radius,row=>
          distanceTo(x,z,row.bounds)<=radius&&touchesFootprint(x,z,radius,row.rings)&&
          !heritage.isReplaced(row.id,row.x,row.z,row.rings,{visual:false}));
      });
    }
  };
}
