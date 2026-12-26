import {createGeneralPrimCrossing,isReplacedGeneralPrimCrossing} from './puerto-general-prim-crossing.js';
import {createBegonyaCrossing,isReplacedBegonyaCrossing} from './puerto-begonya-crossing.js';
import {createCrossingSurvey} from './sagunto-crossing-survey.js';
import {CASTELL_PAVING,castellPavingMaterial,setCastellPavingEra} from './theatre-castell-paving.js';
import * as T from 'three';
import {SectorStream} from './territory-stream.js';
import {resource,networkBase} from './territory-ground.js';
import {streetMaterial,streetGeometry,streetAreas} from './territory-street-surfaces.js';
import {project} from './territory-coordinates.js';
import {setCrossingGrades,sidewalkEnds} from './palancia-grades.js';
import {buildCrossings} from './palancia-bridges.js';
import {rampToQueralt} from './queralt-access.js';
import {clipSectorPaving} from './sector-streets-cut.js';
import {createTheatreRigolaEra,theatreRigolaMesh} from './theatre-road-rigola.js';
import {createPalmeraPavement} from './sagunto-sector21-palmera-pavement.js';
import {loadStreetFronts} from './territory-street-fronts.js';
import {createDoctorPalosCrossing,hasDoctorPalosApproaches,isReplacedPalosCrossing} from './sagunto-doctor-palos-crossing.js';
import {createBenifairoCrossing,hasBenifairoApproach,isReplacedBenifairoCrossing} from './sagunto-benifairo-crossing.js';
import {createRomaCrossings,romaTerritoryCrossings,romaCrossingObject} from './sagunto-sector21-roma-crossings.js';
import {ESTANY_TILE,ESTANY_RESERVE,isEstanyReserveRoad} from './territory-marjal-estany-boardwalk.js';
import {streetActors,streetFurniture} from './territory-props.js';
import {dormidaStreet} from './puerto-dormida-street.js';
import {MetricGrid} from './urban-surface.js';
import {indexBounds,nearCell,segmentFraction} from './territory-collision.js';
import {carsOverlap,drivingSpeed,nearestOnPaths,routePose,touchesCar,turnChoices} from './territory-traffic.js';
import {avenueLayer} from './avenue-binding.js';
import {territoryStreetLights} from './territory-light-pool.js';

const propSize={bench:[.84,.25,.90],bicycle_parking:[.38,.05,.79],bollard:[.09,.09,.87],
  street_lamp:[.085,.085,5],lamp:[.085,.085,5],tree:[.17,.17,3],
  stop:[.05,.05,2.4],give_way:[.05,.05,2.4],traffic_signals:[.07,.07,2.55]};

// Only existing mapped paths that cross the small Tres Castellets shelf.
 const coastBoardwalks=new Set(['1285257810:0','1285257813:0','1285257814:0','1285257808:0']);
 const shelfPathIds=new Set(['523551304:15','1419384294:1','1419384294:2','1419384295:0','1419384295:1','1419384296:0']);
 export function createNetwork({scene,index,heightAt,heritage,mobile=false,getPathContact,deferStreetMaterial=false}){
  const root=new T.Group(),streets=new T.Group(),green=new T.Group(),life=new T.Group();
  root.add(streets,green,life);scene.add(root);
  let surface=deferStreetMaterial?null:streetMaterial();
  const propsReady=streetFurniture(),dummy=new T.Object3D();
  const localLights=territoryStreetLights(scene,{compact:mobile});
  const avenues=avenueLayer({parent:streets,heightAt,compact:mobile});
  let roadRange=Infinity;
  if(surface){heritage?.maskRoadMaterial(surface);avenues.maskRoad(surface);}
  function prepareStreetMaterial(){
    if(!surface){surface=streetMaterial();heritage?.maskRoadMaterial(surface);avenues.maskRoad(surface);}
    return surface;
  }
  dummy.rotation.order='YXZ';
  let props=null,night=0,bridges=null;
  propsReady.then(result=>{props=result;props.setNight(night);}).catch(error=>console.warn('Mobiliario',error));
  const sectors=new MetricGrid(index.tileSize||1000);
  for(const sector of index.tiles)indexBounds(sectors,sector,sector.bounds);

  const hasDetailedCastleWalks=()=>heritage?.group.visible&&heritage.stats.levels?.castle==='patrimonial';
  const hasDuneWalks=()=>heritage?.group.visible&&!!heritage.stats.levels?.['dunas-almarda'];
  const hasSummitWalk=()=>heritage?.group.visible&&heritage.stats.levels?.['ermita-sant-cristofol']==='patrimonial';
  let shadowRevision=0;
  const rigolaEra=createTheatreRigolaEra(),castellSurfaces=new Set();
  const stream=new SectorStream(index.tiles,async sector=>{
    const surface=prepareStreetMaterial();
    const [data,prepared,fronts]=await Promise.all([resource(networkBase+sector.url),propsReady.catch(()=>null),loadStreetFronts(sector)]);
    if(sector.id==='10_-6')rampToQueralt(data.roads,heightAt);
    const spans=/^(3_-[12]|2_-2|8_-1)$/.test(sector.id)?setCrossingGrades(data.roads,heightAt,project):null;
    if(spans?.size&&!bridges){
      bridges=buildCrossings({heightAt,project});streets.add(bridges.group);bridges.setNight(night);
    }
    const rg=new T.Group(),vg=new T.Group(),solids=new MetricGrid(12),decks=new MetricGrid(16),publicWays=new MetricGrid(48),lamps=[];
    const draw=(geometry,parent)=>{
      if(!geometry.index.count){geometry.dispose();return;}
      const mesh=new T.Mesh(geometry,surface);mesh.receiveShadow=true;parent.add(mesh);return mesh;
    };
    const palmeraTriangles=sector.id==='3_-1'?[]:null;
    const rigolaTriangles=sector.id==='3_-1'?[]:null;
    const pavers=sector.id==='3_-1'?{indices:[],uv:[]}:null;
    const shelf=sector.id==='3_-1'?data.roads.filter(road=>shelfPathIds.has(road.id)&&!road.deck&&road.kind==='path'):[];
    // Keep the network edges for routing. The narrower paved path and rail
    // take over this single segment when the hilltop is in full detail.
    const summit=sector.id==='2_-2'?data.roads.find(road=>road.id==='733358392:0'):null;
    // These four legacy wood strips float 20 cm above ground, hiding
    // individual planks and fittings. Isolate only their visual indices.
    const timber=sector.id==='10_-4'||sector.id==='10_-5'?data.roads.filter(road=>
      road.kind==='footway'&&road.surface==='wood'&&!road.deck&&coastBoardwalks.has(road.id)):[];
    const main=shelf.length||summit||timber.length||spans?.size?{...data,roads:data.roads.filter(road=>!spans?.has(road)&&road!==summit&&!shelf.includes(road)&&!timber.includes(road))}:data;
    if(spans?.size)main.roads.push(...sidewalkEnds(spans));
    const dunePaths=timber.length?draw(streetGeometry({roads:timber},heightAt),rg):null;
    if(dunePaths){
      dunePaths.name='Almardà · accesos de reserva';
      dunePaths.visible=!hasDuneWalks();
    }
    const summitRoad=summit&&draw(streetGeometry({roads:[summit]},heightAt),rg);
    if(summitRoad){
      summitRoad.name='Sant Cristòfol · acceso de reserva';
      summitRoad.visible=!hasSummitWalk();
    }
    // Keep the coarse routes at territorial distance; at visit detail the
    // corresponding Castle mesh already provides these exact surfaces.
    const westGravel=/^[23]_-1$/.test(sector.id)?{indices:new Set()}:null;
    const estanyRoads=sector.id===ESTANY_TILE?main.roads.filter(isEstanyReserveRoad):[];
    const estany=estanyRoads.length===1?{road:estanyRoads[0]}:null;
    const base=streetGeometry(main,heightAt,fronts,palmeraTriangles,rigolaTriangles,pavers,null,westGravel,estany);
    const generalPrimRoad=draw(clipSectorPaving(base,sector.bounds,heightAt),rg);
    const generalPrim=sector.id==='8_1'&&generalPrimRoad?createGeneralPrimCrossing({T,data,sectorId:sector.id,fronts,geometry:generalPrimRoad.geometry,heritage,avenues}):null;
    if(generalPrim)vg.add(generalPrim.group);
    const begonya=sector.id==='8_1'&&generalPrimRoad?createBegonyaCrossing({T,data,sectorId:sector.id,fronts,geometry:generalPrimRoad.geometry,heritage,avenues}):null;
    if(begonya)vg.add(begonya.group);
    const estanyReserve=estany?.geometry&&draw(estany.geometry,rg);
    if(estanyReserve){
      estanyReserve.name=ESTANY_RESERVE;
      estanyReserve.visible=!heritage?.hasVisibleEstanyBoardwalk?.();
    }
    const westDuplicates=westGravel?.geometry&&draw(westGravel.geometry,rg);
    if(westDuplicates){
      westDuplicates.name='Castillo · senderos territoriales de reserva';
      westDuplicates.visible=!hasDetailedCastleWalks();
    }
    draw(clipSectorPaving(streetAreas(data.areas||[],heightAt),sector.bounds,heightAt),vg);
    let shelfMesh=null,pathContact=null;
    const setShelf=contact=>{
      if(!shelf.length||(shelfMesh&&contact===pathContact))return;
      if(shelfMesh){rg.remove(shelfMesh);shelfMesh.geometry.dispose();}
      pathContact=contact;
      shelfMesh=new T.Mesh(streetGeometry({roads:shelf},heightAt,null,null,null,null,contact),surface);
      shelfMesh.name='Tres Castellets · senderos existentes';shelfMesh.userData.draped=!!contact;shelfMesh.receiveShadow=true;rg.add(shelfMesh);shadowRevision++;
    };
    setShelf(getPathContact?.()??null);
    let castell=null;
    if(pavers?.modern){
      const modern=new T.Mesh(pavers.modern,castellPavingMaterial(T)),legacy=new T.Mesh(pavers.legacy,surface);
      modern.name='Castell · adoquinado de la subida baja (2017)';modern.userData={component:CASTELL_PAVING,sourceWay:'82322788:0'};
      modern.receiveShadow=legacy.receiveShadow=true;castell={modern,legacy};
      setCastellPavingEra(castell,rigolaEra.historical);castellSurfaces.add(castell);rg.add(modern,legacy);
    }
    const rearRigola=rigolaTriangles&&theatreRigolaMesh(T,rigolaTriangles);
    if(rearRigola){rigolaEra.attach(rearRigola);rg.add(rearRigola);}
    const palmeraFinish=palmeraTriangles?.length?createPalmeraPavement({T,projectUtm:(x,z)=>({x,z}),triangles:palmeraTriangles}):null;
    if(palmeraFinish)rg.add(palmeraFinish);
    const palosCrossing=hasDoctorPalosApproaches(data,sector.id)
      ?createDoctorPalosCrossing({T,projectUtm:(x,z)=>({x,z}),physicalGrade:(x,z)=>heightAt(x,z)+.224}):null;
    if(palosCrossing)rg.add(palosCrossing);
    const benifairoCrossing=hasBenifairoApproach(data,sector.id)
      ?createBenifairoCrossing({T,projectUtm:(x,z)=>({x,z}),physicalGrade:(x,z)=>heightAt(x,z)+.224}):null;
    if(benifairoCrossing)rg.add(benifairoCrossing);
    const romaSections=romaTerritoryCrossings(data,sector.id);
    const romaCrossings=romaSections.length?createRomaCrossings({T,sections:romaSections,
      projectUtm:(x,z)=>({x,z}),physicalGrade:(x,z)=>heightAt(x,z)+.218}):null;
    if(romaCrossings)rg.add(romaCrossings);
    const replacesRoma=romaCrossings?romaSections.filter(r=>romaCrossings.userData.replaces.includes(r.id)):[];
    let objects=(palosCrossing||benifairoCrossing||romaCrossings||generalPrim||begonya)?(data.objects||[]).filter(o=>
      !(generalPrim&&isReplacedGeneralPrimCrossing(o))&&
      !(begonya&&isReplacedBegonyaCrossing(o))&&
      !(palosCrossing&&isReplacedPalosCrossing(o))&&!(benifairoCrossing&&isReplacedBenifairoCrossing(o))&&
      !replacesRoma.some(r=>romaCrossingObject(o,r))):data.objects||[];
    if(sector.id==='8_1'&&!objects.some(o=>o.id==='puerto-virgen-de-begona-2024'))objects=[...objects,{id:'puerto-virgen-de-begona-2024',kind:'virgenBegonaPilotLaunch',x:8025.3,z:1472.5,heading:-65*Math.PI/180,displayOnly:true}];
    for(const road of data.roads){
      if(!road.deck&&!road.foot)continue;
      for(let i=1;i<road.points.length;i++){
        const a=road.points[i-1],b=road.points[i],bounds=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
        const segment={a,b,road,i};
        if(road.foot)indexBounds(publicWays,segment,bounds);
        if(road.deck)indexBounds(decks,segment,bounds,road.width*.5);
      }
    }
    const onSolid=(o,y,yaw,scale)=>{
      if(o.kind==='lamp'||o.kind==='street_lamp'){
        // Use the same orientation and bulb offset as the actual furniture.
        const x=o.x+.66*scale*Math.cos(yaw),z=o.z-.66*scale*Math.sin(yaw);
        lamps.push({key:`${o.x.toFixed(2)}/${o.z.toFixed(2)}`,baseX:o.x,baseZ:o.z,x,z,y:y+5.125*scale,ground:y+.2});
      }
      const size=propSize[o.kind];if(!size)return;
      const halfX=size[0]*scale,halfZ=size[1]*scale,reach=Math.hypot(halfX,halfZ);
      indexBounds(solids,{...o,y,halfX,halfZ,height:size[2]*scale,c:Math.cos(yaw),s:Math.sin(yaw)},[o.x-reach,o.z-reach,o.x+reach,o.z+reach]);
    };
    const crossingSurvey=sector.id==='3_-1'&&prepared?.build?createCrossingSurvey({
      data,sectorId:sector.id,fronts,road:generalPrimRoad,streets,heritage,avenues,parent:vg,
      buildFallback:(group,rows)=>prepared.build(group,rows,data.roads,data.areas||[],heightAt,heritage,undefined,avenues)
    }):null;
    if(crossingSurvey)objects=objects.filter(o=>!crossingSurvey.owns.has(o));
    const refresh=prepared?.build(vg,objects,data.roads,data.areas||[],heightAt,heritage,onSolid,avenues);
    const dormida=sector.id==='8_0'?dormidaStreet({projectUtm:(x,z)=>({x,z}),heightAt}):null;
    if(dormida){
      vg.add(dormida.group);dormida.setNight(night);lamps.push(...dormida.lamps);
      for(const row of dormida.trees)onSolid({x:row.x,z:row.z,kind:'tree'},row.y,0,row.isPalm?1:.61);
    }
    streets.add(rg);green.add(vg);shadowRevision++;return {rg,vg,generalPrim,begonya,crossingSurvey,roads:data.roads,refresh,setShelf,westDuplicates,estanyReserve,summitRoad,dunePaths,decks,publicWays,solids,lamps,palosCrossing,benifairoCrossing,romaCrossings,palmeraFinish,rearRigola,castell,dormida};
  },tile=>{
    if(tile.castell){castellSurfaces.delete(tile.castell);tile.castell.modern.material.dispose();}
    rigolaEra.detach(tile.rearRigola);tile.rearRigola?.material.dispose();
    shadowRevision++;
    tile.palosCrossing?.traverse(m=>m.material?.dispose());
    tile.benifairoCrossing?.traverse(m=>m.material?.dispose());
    tile.romaCrossings?.traverse(m=>m.material?.dispose());
    tile.generalPrim?.disposeMaterial();
    tile.begonya?.disposeMaterial();
    tile.crossingSurvey?.dispose();
    tile.palmeraFinish?.material.forEach(m=>m.dispose());
    tile.dormida?.dispose();
    for(const g of [tile.rg,tile.vg]){g.removeFromParent();g.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry)m.geometry.dispose();});}
  },2);

  function nearbyTiles(x,z,r,visit){
    // Objects and bridge decks can project a few metres beyond their source tile.
    const visited=new Set();
    return nearCell(sectors,x,z,r+21,sector=>{
      if(visited.has(sector.id))return false;visited.add(sector.id);
      const tile=stream.live.get(sector.id);return tile&&visit(tile);
    });
  }
  function bridgeHeight(x,z,pedestrianOnly=false){
    const top=bridges?.heightAt(x,z);
    if(!pedestrianOnly&&Number.isFinite(top))return top-.20;
    let deck=null;
    nearbyTiles(x,z,0,tile=>{
      for(const {a,b,road,i} of tile.decks.at(x,z)){
        if(pedestrianOnly&&!road.foot)continue;
        const f=segmentFraction(x,z,...a,...b);
        if(Math.hypot(x-a[0]-(b[0]-a[0])*f,z-a[1]-(b[1]-a[1])*f)>road.width*.5)continue;
        const y=road.deck[i-1]+(road.deck[i]-road.deck[i-1])*f;
        if(deck===null||y>deck)deck=y;
      }
    });
    return deck;
  }
  const maxCars=30,maxPeople=34;
  const actors=streetActors(life,maxCars,maxPeople),{cars,walkers,stride}=actors;
  let seed=1973;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  let previous='',edges=[],exits=new Map(),vehicles=[],people=[],anchor=[Infinity,Infinity],observer=[0,0],viewer=null;
  const reservations=new Map();
  const distance=pose=>Math.hypot(pose.x-observer[0],pose.z-observer[1]);

  function release(actor){
    if(reservations.get(actor.node)===actor)reservations.delete(actor.node);
    actor.node=null;
  }
  function graph(x,z){
    const key=Array.from(stream.live.keys()).join('|');
    if(key===previous&&Math.hypot(x-anchor[0],z-anchor[1])<190)return;
    previous=key;anchor=[x,z];edges=[];exits=new Map();
    const directed=new Map();
    for(const t of stream.live.values())for(const road of t.roads){
      if((!road.car&&!road.foot)||road.points.length<2)continue;
      if(!road.points.some(p=>Math.hypot(x-p[0],z-p[1])<720))continue;
      for(const direction of [1,-1]){
        const path=direction===1?road.points:[...road.points].reverse(),dist=[0];
        for(let i=1;i<path.length;i++)dist.push(dist[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
        if(dist.at(-1)<2)continue;
        const start=direction===1?road.a:road.b,end=direction===1?road.b:road.a;
        const deck=direction===1?road.deck:road.deck?.slice().reverse(),id=road.id+'/'+direction;
        const edge={id,road,path,dist,deck,start,end,len:dist.at(-1),car:road.car&&(!road.oneway||direction===road.oneway),foot:road.foot};
        edges.push(edge);directed.set(id,edge);
        if(!exits.has(start))exits.set(start,[]);exits.get(start).push(edge);
      }
    }
    for(const list of [vehicles,people])for(let i=list.length-1;i>=0;i--){
      const actor=list[i],edge=directed.get(actor.e.id);
      if(!edge||distance(actor.pose)>630){release(actor);list.splice(i,1);}
      else {actor.e=edge;actor.turn=null;}
    }
  }

  function populate(list,car,limit){
    while(list.length>limit){release(list.pop());}
    if(list.length===limit)return;
    const viable=edges.filter(e=>(car?e.car:e.foot)&&e.len>(car?10:4));
    for(let tries=0;tries<limit*5&&list.length<Math.min(limit,viable.length);tries++){
      const e=viable[Math.floor(rand()*viable.length)],s=rand()*e.len,pose=routePose(e,s,car,heightAt),d=distance(pose);
      if(d<32||d>490)continue;
      if(car&&vehicles.some(a=>carsOverlap(a.pose,pose,2.2)))continue;
      const factor=car?.72+rand()*.24:1+rand()*.5;
      list.push({e,s,pose,factor,speed:car?drivingSpeed(e.road,factor):factor,turn:null,node:null});
    }
  }
  function advance(actor,car,dt){
    let edge=actor.e;
    const remaining=edge.len-actor.s;
    if(car&&actor.node&&actor.node!==edge.end&&actor.s>5)release(actor);
    if(remaining<12&&!actor.turn){
      const options=turnChoices(edge,exits,index.turns||{},car);
      if(options.length)actor.turn=options[Math.floor(rand()*options.length)];
    }
    let target=car?drivingSpeed(edge.road,actor.factor):actor.factor;
    if(car&&remaining<12&&actor.turn)target=Math.min(target,4.4);
    if(car){
      for(const leader of vehicles){
        if(leader!==actor&&leader.e===edge&&leader.s>actor.s)target=Math.min(target,Math.max(0,(leader.s-actor.s-4.9)/1.2));
      }
      if(actor.turn&&remaining<9&&actor.node!==edge.end){
        if(reservations.has(edge.end))target=Math.min(target,Math.max(0,remaining-5.8));
        else {release(actor);actor.node=edge.end;reservations.set(edge.end,actor);}
      }
    }
    actor.speed+=Math.max(-5*dt,Math.min(2.2*dt,target-actor.speed));
    let next=actor.s+Math.max(0,actor.speed*dt);
    if(next>=edge.len){
      if(!actor.turn)return distance(actor.pose)<42;
      next=Math.min(actor.turn.len,next-edge.len);edge=actor.turn;
    }
    const pose=routePose(edge,next,car,heightAt);
    if(!edge.deck)pose.y+=avenues.lift(pose.x,pose.z);
    else if(!edge.road.bridge)pose.y=Math.max(pose.y,avenues.walkTop(pose.x,pose.z));
    if(car&&(vehicles.some(other=>other!==actor&&carsOverlap(pose,other.pose))||
        viewer&&touchesCar(pose,viewer.x,viewer.z,.6,viewer.y-1.68))){
      actor.speed=0;return true;
    }
    if(edge!==actor.e)actor.turn=null;
    Object.assign(actor,{e:edge,s:next,pose});return distance(pose)<630;
  }
  function step(list,car,dt){
    const object=car?cars:walkers;let count=0;
    for(let i=list.length-1;i>=0;i--){
      const actor=list[i];
      if(!advance(actor,car,dt)){release(actor);list.splice(i,1);continue;}
      const p=actor.pose;
      if(heritage?.contextHiddenAt?.(p.x,p.z))continue;
      if(!car)stride.setX(count,actor.s*4.15+i);
      dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.pitch,Math.atan2(p.dx,p.dz),0);
      dummy.updateMatrix();object.setMatrixAt(count++,dummy.matrix);
    }
    object.count=count;object.instanceMatrix.needsUpdate=true;if(!car)stride.needsUpdate=true;
  }

  return {streets,green,stream,avenues,prepareStreetMaterial,lightStats:localLights.stats,setTheatreRoadEra(historical){rigolaEra.setHistorical(historical);for(const mesh of castellSurfaces)setCastellPavingEra(mesh,historical);},get shadowRevision(){return shadowRevision;},get traffic(){return {cars:cars.count,people:walkers.count};},
    update(x,z,alt,budget,flags,hint=null){
      observer=[x,z];roadRange=alt;
      stream.update(x,z,alt>1800?0:[620,1050,1500][budget],alt>1800?0:[6,12,20][budget],hint);graph(x,z);
      streets.visible=flags.streets;green.visible=flags.land;
      const visit=heritage?.stats.visit;
      // Theatre history changes the context cut even when the loaded visit key
      // is unchanged. Refresh packed furniture on both sides of that switch.
      const theatreCut=heritage?.stats.theatreEra==='historical';
      const key=(heritage?.group.visible?'on/':'off/')+(heritage?.stats.loaded||[]).join(',')+'/'+(visit?.place||'')+'/'+(visit?.stop||'')+'/'+(visit?.mode||'')+(theatreCut?'/theatre-pre-1990':'');
      const contact=getPathContact?.()??null;
      const coveredWest=hasDetailedCastleWalks();
      for(const tile of stream.live.values()){
        tile.setShelf?.(contact);tile.refresh?.(x,z,budget,key);tile.generalPrim?.refresh(key);tile.begonya?.refresh(key);
        tile.crossingSurvey?.refresh(x,z,budget,key);
        if(tile.westDuplicates)tile.westDuplicates.visible=!coveredWest;
        if(tile.summitRoad)tile.summitRoad.visible=!hasSummitWalk();
        if(tile.dunePaths)tile.dunePaths.visible=!hasDuneWalks();
      }
      const nearby=night>.025&&alt<=125;
      const sources=nearby&&flags.land?Array.from(stream.live.values()).flatMap(tile=>tile.lamps||[]):[];
      if(nearby&&flags.streets)sources.push(...avenues.lamps,...(bridges?.lamps??[]));
      localLights.update(sources,{x,z,range:alt,budget,night,enabled:flags.land||flags.streets,
        blocked:(px,pz)=>heritage?.isReplaced('',px,pz)||heritage?.ownsFurniture(px,pz)});
      populate(vehicles,true,flags.cars?[9,18,maxCars][budget]:0);
      populate(people,false,flags.people?[8,20,maxPeople][budget]:0);
    },
    animate(delta,flags,eye=null){
      viewer=eye;
      if(observer&&avenues.update(observer[0],observer[1],roadRange,night,flags.cars)){
        shadowRevision++;
        stream.live.get('3_-1')?.crossingSurvey?.refresh();
      }
      // Runs immediately before either renderer, including frames between
      // streaming updates and async model mount/eviction and layer toggles.
      const estany=stream.live.get(ESTANY_TILE)?.estanyReserve;
      if(estany)estany.visible=!heritage?.hasVisibleEstanyBoardwalk?.();
      localLights.animate(delta);
      if(flags.cars)step(vehicles,true,delta);else{cars.count=0;vehicles.length=0;reservations.clear();}
      if(flags.people)step(people,false,delta);else{walkers.count=0;people.length=0;}
    },
    setNight(n){night=n;bridges?.setNight(n);avenues.setNight(n);props?.setNight(n);actors.setNight(n);stream.live.get('8_0')?.dormida?.setNight(n);},
    dispose(){bridges?.dispose();avenues.dispose();stream.dispose();localLights.dispose();},
    bridgeHeight,
    walkingHeight(x,z){
      const road=bridgeHeight(x,z);
      return road===null?heightAt(x,z)+.2+avenues.lift(x,z):
        Math.max(Math.max(heightAt(x,z),road)+.2,avenues.walkTop(x,z));
    },
    safeToWalk(x,z,radius=.32,feetY){
      if(avenues.collides(x,z,radius,feetY))return false;
      if(vehicles.some(a=>!heritage?.contextHiddenAt?.(a.pose.x,a.pose.z)&&touchesCar(a.pose,x,z,radius,feetY)))return false;
      return !green.visible||!nearbyTiles(x,z,radius,tile=>nearCell(tile.solids,x,z,radius,o=>{
        if(feetY>=o.y+o.height||feetY+1.7<o.y)return false;
        const dx=x-o.x,dz=z-o.z;
        const localX=Math.max(0,Math.abs(dx*o.c-dz*o.s)-o.halfX),localZ=Math.max(0,Math.abs(dx*o.s+dz*o.c)-o.halfZ);
        if(localX*localX+localZ*localZ>radius*radius)return false;
        return !heritage?.isReplaced('',o.x,o.z)&&!(o.kind==='tree'?heritage?.ownsVegetation(o.x,o.z):heritage?.ownsFurniture(o.x,o.z));
      }));
    },
    nearestPublic(x,z,allowed){
      const paths=new Set();
      nearbyTiles(x,z,85,tile=>nearCell(tile.publicWays,x,z,85,s=>{paths.add(s);return false;}));
      return nearestOnPaths(x,z,paths,allowed);
    }
  };
}
