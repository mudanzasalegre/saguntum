import {ciudadRoof,ciudadFoot} from './ciudad-cubiertas.js';
import {tenenciaElevation,emitTenenciaElevation,tenenciaPlaster,tenenciaWing,emitTenenciaWing} from './puerto-tenencia-frente.js';
import {gomez1910Near} from './puerto-8341910-gable.js';
import {gomez1908Near} from './puerto-gomez1908-gable.js';
import {libertad22Near,libertad22Upper} from './puerto-libertad22-hip.js';
import {gomez36P5Top} from './puerto-gomez36-p5-roof.js';
import {useArenal126,emitArenal126} from './puerto-arenal126-facade.js';
import {useLlorente226,emitLlorente226} from './puerto-llorente226-facade.js';
import {useAlbenizCorner,emitAlbenizCorner} from './puerto-albeniz-corner.js';
import {ARENAL124,arenal124Plan} from './puerto-arenal124-form.js';
import {useLlorente196,emitLlorente196} from './puerto-llorente196-canopy.js';
import {bodegaLlorenteNear,emitBodegaLlorente} from './puerto-llorente-bodega.js';
import {llorenteP3Near} from './puerto-llorente-block-p3.js';
import {cendoya49Tower} from './puerto-cendoya49-tower.js';
import {llorente156Local} from './puerto-llorente156-roof.js';
import {llorente151LocalTop} from './puerto-llorente151-roof.js';
import {catorce51Local} from './puerto-catorce51-roof.js';
import {catorce55Local} from './puerto-catorce55-roof.js';
import {libertad28WallTint} from './puerto-libertad28-finish.js';
import {libertad28Gable} from './puerto-libertad28-gable.js';
import {libertadP6Top} from './puerto-libertad-p6-roof.js';
import {llorente111P3Top} from './puerto-llorente111-rear.js';
import {llombart45Local} from './puerto-llombart45-roof.js';
import {cendoya154LocalTop} from './puerto-cendoya154-roof.js';
import {pabloInteriorTop} from './puerto-pablo-interior-roof.js';
import {FURS_PART,fursPlan,fursHeight} from './sagunto-sector21-furs-front-roof.js';
import {dianaPatioTop,isDianaPatioPart} from './sagunto-sector21-diana-patios.js';
import {estellesLocalRoof} from './puerto-estelles-roofs.js';
import {ramsRoofTile} from './sagunto-sector21-rams-deck.js';
import {segorbe75LocalRoof} from './puerto-segorbe75-roofs.js';
import {catorce45Local} from './puerto-catorce45-roof.js';
import {pablo47LocalRoof} from './puerto-pablo47-roof.js';
import {LIBERTAD68_PART,libertad68Bands} from './puerto-libertad-68.js';
import {naMarcena13LowerTile,naMarcena13LowerPlan,naMarcena13UpperClip} from './sagunto-sector21-na-marcena13-lower.js';
import {escola28Roof} from './sagunto-sector21-escola28-roof.js';
import {teatroBegonaEdge,emitTeatroBegona,teatroBegonaRed} from './puerto-teatre-begona-frente.js';
import {romaRoof} from './sagunto-sector21-roma-roof.js';
import {BON_SUCCES_ERMITA_PART,bonSuccesErmitaPlan} from './sagunto-sector21-ermita-bon-succes.js';
import {palos24Roof} from './sagunto-sector21-palos24-roof.js';
import {santRamonRearRoof} from './sagunto-sector21-sant-ramon-roof.js';
import {sangNovaRoof} from './sagunto-sector21-sang-nova-roof.js';
import {palmeraRoof,palmeraTerrace} from './sagunto-sector21-palmera-roof.js';
import {ESCOLA_SOLAR_PART,emitEscolaSolar} from './sagunto-escola-solar.js';
import {saguntoB4Exterior} from './sagunto-b4-exterior.js';
import {petresRoofHeight} from './sagunto-petres-roof-recess.js';
import {giletFront,emitGiletFront} from './sagunto-gilet-fronts.js';
import {sector21Front,emitSector21Front} from './sagunto-sector21-fronts.js';
import {churchFront,emitChurchFront} from './sagunto-bon-succes-church.js';
import {escolaFront,emitEscolaFront} from './sagunto-darrere-escola-fronts.js';
import {cristReiFront,emitCristReiFront} from './sagunto-crist-rei-fronts.js';
import {santaAnnaTerritoryFront,santaAnnaAisle,emitSantaAnnaFront} from './sagunto-santa-anna.js';
import {majorFront,emitMajorFront} from './sagunto-major-elevations.js';
import {cavallersFront,emitCavallers} from './sagunto-cavallers.js';
import {Color} from '../assets/vendor/three.core.js';
import {emitMarjalOasi,isMarjalOasi,MARJAL_OASI_RENDER} from './territory-marjal-oasi.js';
import {insideRing} from './territory-coordinates.js';
import {buildingStyle,baysOn,edgeSeed,openingBounds,facadeBays} from './territory-building-style.js';
import {obreroVisualTop} from './puerto-jesus-obrero-tower.js';
import {arenal110Mass} from './puerto-arenal-110-mass.js';
import {libertadRearMass} from './puerto-libertad-rear-mass.js';
import {octubreRearPlane} from './puerto-octubre-rear-plane.js';
import {roofFabric} from './territory-building-roof.js';
import {sector21ARoof} from './sagunto-sector21-a-roofs.js';
import {recessedBay} from './territory-building-openings.js';
import {dormidaPart,dormidaElevation,emitDormida} from './puerto-ciudad-dormida.js';
import {golaTerrace,emitGola} from './almarda-gola.js';
import {moncofaFront,emitMoncofa} from './almarda-moncofa.js';
import {riberaFarm,hippedFarm,roofLights} from './sector-roof-studies.js';

function ridge(outer,building,roofColor) {
  if(outer.length!==4||building.roofShape==='flat'||building.usage==='annex'||building.usage==='ruins')return null;
  const shed=['industrial','agriculture'].includes(building.usage);
  const tile=building.roofColor&&roofColor.r>roofColor.g*1.36&&building.levels<=3;
  if(!shed&&!tile)return null;
  const lengths=outer.map((p,i)=>Math.hypot(p[0]-outer[(i+1)%4][0],p[1]-outer[(i+1)%4][1]));
  for(let i=0;i<4;i++){
    const a=outer[(i+3)%4],b=outer[i],c=outer[(i+1)%4];
    const dot=(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
    if(lengths[i]<3||Math.abs(dot)>lengths[i]*lengths[(i+3)%4]*.20)return null;
  }
  const start=lengths[0]<lengths[1]?0:1;
  return {corners:[0,1,2,3].map(i=>outer[(i+start)%4]),rise:Math.min(building.height*.20,shed?2.8:1.55,lengths[start]*(shed?.075:.15))};
}
// Cadastral parts frequently meet halfway along an adjacent edge. Index polygons in
// metres and test the exterior of each wall, including mismatched edge subdivisions.
function occupiedIndex(buildings){
  const cells=new Map(),cellSize=48;
  for(const b of buildings){
    const ring=b.rings[0];if(!ring?.length)continue;
    let l=Infinity,t=Infinity,r=-Infinity,v=-Infinity;
    for(const [x,z] of ring){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);v=Math.max(v,z);}
    for(let ix=Math.floor(l/cellSize);ix<=Math.floor(r/cellSize);ix++){
      for(let iz=Math.floor(t/cellSize);iz<=Math.floor(v/cellSize);iz++){
        const key=ix+','+iz;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(b);
      }
    }
  }
  return (x,z,skip)=>{
    const candidates=cells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))||[];
    return candidates.some(b=>b!==skip&&insideRing(x,z,b.rings[0])&&!b.rings.slice(1).some(h=>insideRing(x,z,h)));
  };
}
// The Atlas passes prefiltered, terrain-safe footprints in its own local frame.
// Only the Simulator may apply overrides indexed on the original UTM rings.
export function buildBuildingBatch(buildings,profiles,heightAt,{overview=false,fine=false,atlas=false}={}){
  const positions=[],colors=[],uv=[],metrics=[],surfaces=[],indices=[],rows=[];
  const occupied=overview||profiles?null:occupiedIndex(buildings);
  let openings=0;
  const roofPalette=['#b6a696','#bfa795','#c7b7a8','#bbb6a7'];
  for(const [ordinal,b] of buildings.entries()){
    const record=profiles?.[ordinal];
    const fabric=record?.[0]===b.id?record:null;
    const fronts=fabric?.[1].split('/');
    const rings=b.rings.map(loop=>{
      const ring=loop.slice();
      if(ring.length>1&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1])ring.pop();
      return ring;
    }).filter(r=>r.length>=3);
    if(!rings.length)continue;
    const outer=rings[0],ground=outer.map(p=>heightAt(...p)).sort((a,b)=>a-b);
    const documentedRoof=atlas?undefined:petresRoofHeight(b.id);
    const floor=b.base??ground[ground.length>>1],height=documentedRoof??Math.max(1,b.height||5.8),stockRoof=b.top??Math.max(floor+height,ground.at(-1)+.6);
    const estelles=!atlas&&documentedRoof===undefined?estellesLocalRoof(b,rings,fabric,floor,ground.at(-1)):null;
    const segorbe75=!atlas&&documentedRoof===undefined?segorbe75LocalRoof(b,rings,fabric,floor,ground.at(-1)):null;
    const pablo47=!atlas&&documentedRoof===undefined?pablo47LocalRoof(b,rings,fabric,floor,ground.at(-1),overview):null;
    const localFacade=estelles??segorbe75??pablo47;
    const minX=Math.min(...outer.map(p=>p[0])),maxX=Math.max(...outer.map(p=>p[0]));
    const minZ=Math.min(...outer.map(p=>p[1])),maxZ=Math.max(...outer.map(p=>p[1]));
    const x=(minX+maxX)/2,z=(minZ+maxZ)/2,style=buildingStyle(b,b.utm?.x??x,b.utm?.z??z,height,fabric?.[4]??localFacade?.profile[4]);
    const block=!overview&&fabric?dormidaPart(b.id,outer.length):null;
    let study;
    if(block){
      style.family=1;style.surface=0;style.finish=block.w?'#e7d4b8':'#e0cdb1';
      style.type='ciudadDormida';style.storey=height/4;style.plain=block.stair;
      study={doors:0,windows:0,fronts:0};
    }
    const palmera=!overview&&!atlas?palmeraRoof(b.id,x,z,ground.at(-1)):null;
    const terrace=!overview&&!atlas?palmeraTerrace(b.id,x,z,ground.at(-1)):null;
    const plane=!overview&&!atlas?santRamonRearRoof(b.id,rings,ground.at(-1))??escola28Roof(b.id,rings,ground.at(-1)):null;
    const palosSection=!overview&&!atlas?palos24Roof(b.id,rings,ground.at(-1),stockRoof,undefined,stockRoof-(style.family!==3?.34:0)):null;
    const measuredSection=segorbe75?.section??pablo47?.section??(palosSection||(!overview&&!atlas?romaRoof(b.id,rings,ground.at(-1),stockRoof):null));
    const dianaRoof=!atlas&&isDianaPatioPart(b.id)?dianaPatioTop(b.id,'tile',rings,height,b.levels,ground.at(-1),stockRoof,
      fabric?{id:fabric[0],mask:fabric[1],portal:fabric[2],profile:fabric[3],year:fabric[4]}:null,fabric?.[3]):null;
    const localRoof=dianaRoof??(!overview&&!atlas?sangNovaRoof(b.id,x,z,ground.at(-1)):null);
    const sector21Roof=!atlas&&!overview&&!localFacade&&!plane&&!terrace&&!palmera&&localRoof===null&&documentedRoof===undefined&&!measuredSection?
      sector21ARoof({id:b.id,mode:'street',height,rings,usage:b.usage,levels:b.levels,fabric,profile:fabric?.[3],x,z,
        floor,groundHigh:ground.at(-1),stockTop:stockRoof,roofColor:b.roofColor,styleFamily:style.family}):null;
    const ciudad=!sector21Roof&&!measuredSection&&!plane&&localRoof===null&&!palmera&&!terrace&&!localFacade&&documentedRoof===undefined&&!fabric?.[3]?
      ciudadRoof(b.id,rings,x,z,ground.at(-1),stockRoof,atlas,heightAt):null;
    // The existing parapet rises 34 cm above the surface observed by LiDAR.
    const ciudadRim=ciudad?.flat&&!style.plain&&style.family!==3&&height>=4.6;
    const roof=segorbe75?.top??pablo47?.top??plane?.peak??localRoof??palmera?.peak??terrace?.peak??sector21Roof?.peak??(ciudad?ciudad.peak+(ciudadRim?.34:0):stockRoof);
    const platform=atlas?null:saguntoB4Exterior(b.id);
    const wall=new Color(platform?.wall||style.finish),recess=wall.clone().multiplyScalar(.62),lid=new Color(platform?.roof||b.roofColor||roofPalette[style.seed%4]);
    const begin=indices.length;
    const oasi=!atlas&&!overview&&isMarjalOasi(b,rings,fabric),firstVertex=positions.length/3;
    const pitched=!ciudad&&!block&&!plane&&localRoof===null&&documentedRoof===undefined&&rings.length===1&&ridge(outer,b,lid);
    const observedProfile=ciudad&&!ciudad.flat?ciudad.profile:sector21Roof?.profile??palmera?.profile??(!plane&&localRoof===null&&documentedRoof===undefined?fabric?.[3]:null);
    const hip=b.id===riberaFarm&&!observedProfile&&rings.length===1;
    let eaves=hip?roof-Math.min(1.37,(roof-ground.at(-1))*.21):palmera||terrace?stockRoof:!observedProfile&&pitched?roof-pitched.rise:roof;
    const outerEdges=[],edgeKinds=[];let noPortalFrame=null,naMarcena13LowerApplied=false;
    // These contiguous cadastral two-storey bodies have a fitted pitched roof.
    // The street eave, not the crest, bounds their two facade levels. Keep the
    // exact published roof profile, footprint, height and ground contacts.
    const llorenteEaves=(!overview&&b.levels===2&&height===8&&observedProfile)?({
      "cat-8340705YJ3984A_part2-0":{edge:2,profile:[-0.5547,0.83205,0.042,0.3518]},
      "cat-8340706YJ3984A_part4-0":{edge:3,profile:[-0.54499,0.83844,-0.0,0.304]},
      "cat-8340707YJ3984A_part3-0":{edge:1,profile:[-0.54237,0.84014,-0.636,0.2892]},
      "cat-8340708YJ3984A_part2-0":{edge:2,profile:[-0.5547,0.83205,-0.083,0.3221]},
    })[b.id]:null;
    if(llorenteEaves&&observedProfile.every((value,i)=>value===llorenteEaves.profile[i])){
      const [nx,nz,crest,gradient]=observedProfile;
      const slope=p=>-Math.abs((p[0]-x)*nx+(p[1]-z)*nz-crest)*gradient;
      const low=Math.min(...outer.map(slope)),amplitude=Math.min(1,Math.max(0,roof-ground.at(-1)-.5)/Math.max(.001,-low));
      const i=llorenteEaves.edge,a=roof+slope(outer[i])*amplitude,c=roof+slope(outer[(i+1)%outer.length])*amplitude;
      if(Math.abs(a-c)<.22&&Math.min(a,c)-floor>=5&&Math.min(a,c)-floor<=8)eaves=Math.min(a,c);
    }
    // Keep the existing first bay at Segorbe75; the warehouse closure at
    // Pablo47 uses its measured front eave, without new openings.
    if(segorbe75)eaves=floor+(stockRoof-floor)/Math.max(1,Math.round((stockRoof-floor)/style.storey));
    if(pablo47)eaves=pablo47.eaves;
    // A tall shed is often a single cadastral level. Keep the existing opening band.
    if(ciudad&&!ciudad.flat)eaves=ciudad.warehouse?Math.min(ciudad.eave,stockRoof):ciudad.eave;
    if(sector21Roof)eaves=sector21Roof.eave??sector21Roof.eaves;
    const wallHeight=eaves-floor,storeys=sector21Roof?.storeys??Math.max(1,Math.round(wallHeight/style.storey));
    // On a gable the roof rises above the last complete storey. Repeating
    // the facade shader up to the ridge paints a partial extra window.
    const lintel=ciudad&&!ciudad.flat?eaves:palmera||terrace?stockRoof:pitched&&!observedProfile&&!hip&&!measuredSection?eaves:Infinity;
    style.storey=wallHeight/storeys;
    // Montesa meets Hospital at this blind upper return; preserve the lower
    // openings and use the existing one-level facade/LOD path, not a new mask.
    const montesaBlank=!overview&&b.id==='cat-3359408YJ3935G_part3-0'&&height===7&&b.levels===2&&
      rings.length===1&&outer.length===13&&outer[4][0]===3241.8&&outer[4][1]===-768.8&&
      outer[5][0]===3243.9&&outer[5][1]===-767.9&&outer[6][0]===3247&&outer[6][1]===-775.3&&
      storeys===2&&fronts?.[5]==='f'&&fabric?.[2]?.[0]===5&&fabric[2][1]===.5&&!observedProfile&&!pitched;
    const lowFront=montesaBlank?5:!overview&&b.id==='cat-8541311YJ3984B_part1-0'&&height===6&&b.levels===1&&
      rings.length===1&&outer.length===12&&outer[6][0]===8436.9&&outer[6][1]===1026.4&&
      outer[7][0]===8430.2&&outer[7][1]===1022.3&&storeys===2&&fronts?.[6]==='f'&&
      fabric?.[2]?.[0]===6&&fabric[2][1]===.625&&!observedProfile&&!pitched?6:null;
    // Arenal: two nearly square upper windows are documented. Their centreline
    // and reveal reuse stock parameters; this is not a surveyed elevation.
    const arenalPair=!overview&&b.id==='cat-8440228YJ3984S_part1-0'&&height===6&&b.levels===1&&
      style.family===0&&storeys===2&&rings.length===1&&outer.length===8&&
      outer[2][0]===8320.6&&outer[2][1]===1154.5&&outer[3][0]===8317.2&&outer[3][1]===1152.5&&
      fabric?.[1]==='c/s/f/s/c/c/s/s'&&fabric[2]?.[0]===2&&fabric[2][1]===.75&&
      fabric[4]===1932&&!observedProfile&&!pitched?2:null;
    let authoredUpper=false,doloresUpper=false,blindUpperBay=null;
    let axis=[1,0],longest=0;
    for(let i=0;i<outer.length;i++){
      const a=outer[i],q=outer[(i+1)%outer.length],dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz);
      if(len>longest){longest=len;axis=[dx/len,dz/len];}
    }
    function vertex(px,py,pz,u,v,mx,my,c,surface,family,seed,groundStart=0,bayRise=0){
      positions.push(px,py,pz);colors.push(c.r,c.g,c.b);uv.push(u,v);
      metrics.push(mx,my,groundStart,bayRise);surfaces.push(surface,family,seed,Math.round(wallHeight*10));
    }
    const roofPoint=(p,y,surf,c,family)=>vertex(p[0],y,p[1],0,0,
      (p[0]-x)*axis[0]+(p[1]-z)*axis[1],-(p[0]-x)*axis[1]+(p[1]-z)*axis[0],c,surf,family,style.seed);
    const face=(points,heights,surface,color,family=-2)=>{
      const start=positions.length/3;
      points.forEach((p,i)=>roofPoint(p,heights[i],surface,color,family));
      for(let j=1;j<points.length-1;j++)indices.push(start,start+j+1,start+j);
    };
    const llorenteTop=!atlas&&!overview&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection?llorenteP3Near(b,rings,floor,fabric,roof):null;
    const obreroTop=llorenteTop??(!atlas&&!observedProfile&&!pitched?obreroVisualTop(b,rings,floor):null);
    const arenalMass=(!atlas&&!overview&&!observedProfile&&!pitched?arenal110Mass(b,rings,floor,fabric):null)??
      (!overview&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection?libertadRearMass(b,rings,floor,fabric):null);
    const octubrePlane=!atlas&&!overview&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection?octubreRearPlane(b,rings,floor,fabric):null;
    const estellesTop=estelles&&!arenalMass&&!octubrePlane&&obreroTop===null&&!observedProfile&&!pitched&&roof===stockRoof?estelles.top:null;
    const catorceRoof=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&roof===stockRoof?
      catorce45Local(b,rings,fabric,floor,ground.at(-1),overview):null;
    const interiorTop=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&roof===stockRoof&&style.family!==3?
      pabloInteriorTop(b,rings,fabric,floor,ground.at(-1),overview):null;
    const cendoya154Top=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&roof===stockRoof&&height===3?
      cendoya154LocalTop(b,rings,fabric,floor,ground.at(-1),overview):null;
    const llombartRoof=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&roof===stockRoof?
      llombart45Local(b,rings,fabric,floor,ground.at(-1),overview):null;
    const ramsTop=!atlas&&!overview&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!llombartRoof&&estellesTop===null&&interiorTop===null&&cendoya154Top===null&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&localRoof===null&&roof===stockRoof&&style.family===1&&storeys===2?ramsRoofTile(b,rings,fabric,floor,ground.at(-1)):null;
    const catorce55Roof=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!llombartRoof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&!sector21Roof&&ramsTop===null&&roof===stockRoof?
      catorce55Local(b,rings,fabric,floor,ground.at(-1),overview):null;
    const catorce51Roof=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!llombartRoof&&!catorce55Roof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&!sector21Roof&&ramsTop===null&&roof===stockRoof?
      catorce51Local(b,rings,fabric,floor,ground.at(-1),overview):null;
    const llorente151Top=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!llombartRoof&&!catorce55Roof&&!catorce51Roof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&!sector21Roof&&ramsTop===null&&roof===stockRoof?
      llorente151LocalTop(b,rings,fabric,floor,ground.at(-1),overview):null;
    const llorente156Roof=!atlas&&documentedRoof===undefined&&obreroTop===null&&!arenalMass&&!octubrePlane&&!catorceRoof&&!llombartRoof&&!catorce55Roof&&!catorce51Roof&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&!sector21Roof&&ramsTop===null&&roof===stockRoof?
      llorente156Local(b,rings,fabric,floor,ground.at(-1),overview):null;
    const oldUpperPlane=catorceRoof??llombartRoof??catorce55Roof??llorente156Roof,oldFlatTop=estellesTop??interiorTop??cendoya154Top??ramsTop??llorente151Top;
    const llorente111P3=!atlas&&documentedRoof===undefined&&roof===stockRoof&&!overview&&!localFacade&&!sector21Roof&&!catorce51Roof&&!oldUpperPlane&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection&&!arenalMass&&!octubrePlane&&obreroTop===null&&oldFlatTop===null?llorente111P3Top(b,rings,floor,fabric,ground.at(-1)):null;
    const gomez36P5=!atlas&&documentedRoof===undefined&&roof===stockRoof&&!overview&&!localFacade&&!sector21Roof&&!catorce51Roof&&!oldUpperPlane&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection&&!arenalMass&&!octubrePlane&&obreroTop===null&&oldFlatTop===null&&llorente111P3===null?gomez36P5Top(b,rings,fabric,floor,ground.at(-1),stockRoof,style.family,storeys):null;
    const flatTop=oldFlatTop??llorente111P3??gomez36P5;
    const cendoya49=!atlas&&documentedRoof===undefined&&roof===stockRoof&&!overview&&!localFacade&&!sector21Roof&&!catorce51Roof&&!oldUpperPlane&&flatTop===null&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection&&!arenalMass&&!octubrePlane&&obreroTop===null?cendoya49Tower(b,rings,fabric,floor,ground,stockRoof,style.family,storeys):null;
    const upperPlane=oldUpperPlane??cendoya49;
    const libertadP6=!atlas&&documentedRoof===undefined&&roof===stockRoof&&!overview&&!localFacade&&!sector21Roof&&!catorce51Roof&&!upperPlane&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection&&!arenalMass&&!octubrePlane&&obreroTop===null&&flatTop===null?libertadP6Top(b,rings,floor,fabric):null;
    const extensionTop=obreroTop??flatTop??libertadP6;
    // Preserve all previously authored roofs, plus the stock lower walls
    // and bay-height datum of the measured B flat/plane envelopes.
    const libertad28=!atlas&&documentedRoof===undefined&&roof===stockRoof&&!overview&&!localFacade&&!sector21Roof&&!catorce51Roof&&!upperPlane&&flatTop===null&&!observedProfile&&pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection&&!arenalMass&&!octubrePlane&&obreroTop===null&&estellesTop===null?libertad28Gable(b,rings,floor,fabric):null;
    const libertad22=!atlas&&!overview&&documentedRoof===undefined&&roof===stockRoof&&!localFacade&&!sector21Roof&&!upperPlane&&!catorce51Roof&&flatTop===null&&libertadP6===null&&!libertad28&&!observedProfile&&!pitched&&!plane&&!terrace&&!palmera&&localRoof===null&&!measuredSection&&!arenalMass&&!octubrePlane&&obreroTop===null?(libertad22Near(b,rings,fabric,floor,roof)??gomez1908Near(b,rings,fabric,floor,roof)??gomez1910Near(b,rings,fabric,floor,roof)):null;
    const capFace=libertad22||libertad28?()=>{}:libertadP6!==null?(points,ys,surface,c,family)=>face(points,ys.map(()=>libertadP6),surface,c,family):
      upperPlane||catorce51Roof?()=>{}:flatTop!==null?
      (points,ys,surface,c,family)=>face(points,ys.map(y=>y+flatTop-roof),surface,c,family):
      obreroTop===null&&!arenalMass&&!octubrePlane?face:(points,ys,surface,c,family)=>
      face(points,octubrePlane?points.map(octubrePlane.at):ys.map(()=>arenalMass?.deck??obreroTop),surface,c,family);
    // Plaça dels Furs: coherent measured gable and observed three-level front.
    // The exact guard excludes every other family and keeps all source rings.
    if(!atlas&&!overview&&b.id===ARENAL124){
      const p=arenal124Plan({mode:'tile',id:b.id,raw:b,rings,fabric,stockTop:stockRoof,groundAt:heightAt,sideTint:'#'+wall.getHexString(),fine});
      if(p){
        const a=outer[3],q=outer[4],dx=q[0]-a[0],dz=q[1]-a[1],L=Math.hypot(dx,dz);
        for(const piece of p.faces){const hue=new Color(piece.tint),first=positions.length/3,roofPiece=piece.kind==='roof',fit=piece.kind==='closure'||piece.kind==='trim',slot=roofPiece?4:piece.kind==='plinth'?3:fit?8:0;for(const [X,Y,Z] of piece.points){const u=((X-a[0])*dx+(Z-a[1])*dz)/L;vertex(X,Y,Z,0,0,u,roofPiece?Z-z:Y-floor,hue,slot,roofPiece?-2:fit?-6:-4,style.seed);}indices.push(first,first+1,first+2);}
        if(fine)openings+=p.openings;
        rows.push({id:b.id,rings,usage:b.usage,year:fabric?.[4],floor,roof:p.roof,eaves:p.eave,style:style.family,storey:style.storey,spacing:style.spacing,seed:style.seed,outerEdges:[false,false,false,true,false],edgeKinds:['s','s','ss','ss','ss'],outerHeights:p.outerHeights,outerGround:outer.map(q=>heightAt(...q)),bounds:[minX,minZ,maxX,maxZ],x,z,start:begin,end:indices.length,sector:b.sector});continue;
      }
    }
    if(!atlas&&!overview&&b.id===FURS_PART){
      const furs=fursPlan({id:b.id,mode:'tile',raw:b,rings,fabric,stockTop:stockRoof,groundAt:heightAt,
        sideTint:'#'+wall.getHexString(),roofTint:'#'+lid.getHexString()});
      if(furs){
        for(const piece of furs.faces){
          const ps=piece.points,[A,B,C]=ps,c=new Color(piece.tint),first=positions.length/3,roofPiece=piece.kind==='roof';
          const a=B.map((v,i)=>v-A[i]),d=C.map((v,i)=>v-A[i]),nx=a[1]*d[2]-a[2]*d[1],ny=a[2]*d[0]-a[0]*d[2],nz=a[0]*d[1]-a[1]*d[0];
          const horizontal=Math.abs(ny)>.6*Math.hypot(nx,ny,nz),alongX=Math.abs(nz)>=Math.abs(nx);
          for(const [X,Y,Z] of ps){
            const u=horizontal?X-x:alongX?X-x:Z-z,v=horizontal?Z-z:Y-floor;
            vertex(X,Y,Z,0,0,u,v,c,roofPiece?5:0,roofPiece?-2:-4,style.seed);
          }
          indices.push(first,first+1,first+2);
        }
        openings+=4;
        rows.push({id:b.id,rings,usage:b.usage,year:fabric?.[4],floor,roof:furs.apex,eaves:furs.eave,
          style:1,storey:furs.story,spacing:style.spacing,seed:style.seed,
          outerEdges:outer.map(()=>false),edgeKinds:outer.map(()=> 's'),outerHeights:outer.map(fursHeight),outerGround:outer.map(p=>heightAt(...p)),
          bounds:[minX,minZ,maxX,maxZ],x,z,start:begin,end:indices.length,sector:b.sector});
        continue;
      }
    }
    if(!atlas&&!overview&&b.id===BON_SUCCES_ERMITA_PART){
      const ermita=bonSuccesErmitaPlan({id:b.id,rings,levels:b.levels,height,stockTop:stockRoof,heightAt});
      if(ermita){
        for(const piece of ermita.faces){
          const ps=piece.points.slice().reverse(),[a,b,d]=ps,colour=new Color(piece.tint);
          const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
          const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
          const vertical=Math.abs(ny)<.7*Math.hypot(nx,ny,nz);
          const alongX=Math.abs(nz)>=Math.abs(nx);
          const ceramic=piece.part==='tile'||piece.part==='dome';
          const bellMatte=piece.part==='bell'||piece.part==='bellYoke';
          const matte=piece.part==='door'||piece.part==='iron'||bellMatte;
          // Revoco slot 0, ceramic slot 5. Keep a small affine UV basis
          // for the closed painted leaf/iron inside one neutral revoco patch:
          // nonzero derivatives, no repeats, no imitated wood grain.
          const axis=alongX?0:2, first=positions.length/3;
          const matteU=matte?ps.reduce((s,p)=>s+p[axis],0)/ps.length:0;
          // Horizontal bell caps need the X/Z basis instead of collapsed height UV.
          const matteHorizontal=bellMatte&&!vertical;
          const matteX=matteHorizontal?ps.reduce((s,p)=>s+p[0],0)/ps.length:0;
          const matteV=matte?ps.reduce((s,p)=>s+p[matteHorizontal?2:1],0)/ps.length:0;
          for(const [X,Y,Z] of ps){
            const u=matte ? .5078125+.014*(matteHorizontal?X-matteX:(alongX?X:Z)-matteU) : vertical ? (alongX ? X-x : Z-z) : X-x;
            const v=matte ? .62109375+.014*((matteHorizontal?Z:Y)-matteV) : vertical ? Y-floor : Z-z;
            vertex(X,Y,Z,0,0,u,v,colour,ceramic?5:0,-3,style.seed);
          }
          for(let j=1;j<ps.length-1;j++)indices.push(first,first+j+1,first+j);
        }
        rows.push({id:b.id,rings,usage:b.usage,year:fabric?.[4],floor,roof:ermita.apex,eaves:ermita.eave,
          style:style.family,storey:style.storey,spacing:style.spacing,seed:style.seed,
          outerEdges:outer.map(()=>false),edgeKinds:[],outerHeights:outer.map(()=>ermita.eave),outerGround:outer.map(p=>heightAt(...p)),
          bounds:[minX,minZ,maxX,maxZ],x,z,start:begin,end:indices.length,sector:b.sector});
        continue;
      }
    }
    const farmRoof=hip&&hippedFarm(outer,roof,ground.at(-1),face);
    const cover=farmRoof||roofFabric({rings,profile:observedProfile,roof,height,groundHigh:ground.at(-1),rect:pitched,style,lid,x,z,face:capFace,terrace,allowRim:localRoof===null&&!style.plain&&!octubrePlane,absolutePlane:plane?.at,section:measuredSection});
    if(!overview)ciudad?.fittings?.(face,lid,fine);
    if(catorceRoof)roofFabric({rings,profile:null,roof:catorceRoof.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face,absolutePlane:catorceRoof.at});
    // Preserve the neutral stock roof surface instead of inferring tiles from hue.
    if(llombartRoof)roofFabric({rings,profile:null,roof:llombartRoof.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face:(p,y,_surface,c,family)=>face(p,y,4,c,family),absolutePlane:llombartRoof.at});
    if(llorente156Roof)roofFabric({rings,profile:null,roof:llorente156Roof.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face:(p,y,_surface,c,family)=>face(p,y,4,c,family),absolutePlane:llorente156Roof.at});
    if(catorce55Roof)roofFabric({rings,profile:null,roof:catorce55Roof.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face:(p,y,_surface,c,family)=>face(p,y,4,c,family),absolutePlane:catorce55Roof.at});
    if(catorce51Roof)roofFabric({rings,profile:null,roof:catorce51Roof.top,height,groundHigh:ground.at(-1),style,lid,x,z,face,section:catorce51Roof.section});
    if(libertad22)roofFabric({rings,profile:null,roof:libertad22.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face,section:libertad22});
    if(libertad28)roofFabric({rings,profile:null,roof:libertad28.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face,section:libertad28});
    if(cendoya49)roofFabric({rings,profile:null,roof:cendoya49.peak,height,groundHigh:ground.at(-1),style,lid,x,z,face:(p,y,_surface,c,family)=>face(p,y,4,c,family),absolutePlane:cendoya49.at});
    const tenencia=tenenciaElevation(b.id,outer,cover,roof,!overview&&!!observedProfile);
    if(!overview&&observedProfile){
      const panels=roofLights(b.id,outer,cover,face);
      if(panels)study={panels};
    }
    if(!overview&&!atlas&&b.id===ESCOLA_SOLAR_PART&&!observedProfile&&!pitched){
      emitEscolaSolar({id:b.id,deckAt:()=>cover.deck,
        contains:(x,z)=>insideRing(x,z,outer)&&!rings.slice(1).some(r=>insideRing(x,z,r)),
        emit:(points,tint)=>face(points.map(([x,,z])=>[x,z]),points.map(p=>p[1]),4,new Color(tint),-3)});
    }
    for(const [ri,r] of rings.entries()){
      const area=r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1];},0);
      for(let i=0;i<r.length;i++){
        const a=r[i],c=r[(i+1)%r.length],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
        if(len<.001){
          if(ri===0){outerEdges.push(false);edgeKinds.push('s');}
          continue;
        }
        const y0=heightAt(...a)-1.2,y1=heightAt(...c)-1.2;
        const depth=ciudadFoot(b.id,a[0],a[1],y0,c[0],c[1],y1,heightAt);
        if(depth){
          const verts=[a,c,c,a],bottom=[y0-depth,y1-depth,y1,y0];
          if((area>0)!==(ri===0)){verts.reverse();bottom.reverse();}
          face(verts,bottom,0,wall,-1);
        }
        const bays=baysOn(len,style.spacing),seed=edgeSeed(style.seed,i);
        const obstruction=ri===0&&fabric?.[5]?parseInt(fabric[5][i],32)||0:0;
        const facadeCode=seed+1024*obstruction;
        const sign=Math.sign(area)*(ri===0?1:-1),nx=dz*sign/(len||1),nz=-dx*sign/(len||1);
        if(!overview&&ri===0&&i===10&&bodegaLlorenteNear(b,rings,fabric,floor,roof,storeys,style.family,cover)&&emitBodegaLlorente({
          a,b:c,nx,nz,gradeA:y0+1.2,gradeB:y1+1.2,bottomA:y0,bottomB:y1,roof,
          emit:(P,tone,kind)=>{const pp=P.slice().reverse();face(pp.map(p=>[p[0],p[2]]),pp.map(p=>p[1]),0,new Color(tone),-4);}
        })){outerEdges.push(false);edgeKinds.push('s'.repeat(bays));openings+=5;continue;}
        let classes=ri===0?(catorceRoof?'s':localFacade?localFacade.profile[1].split('/')[i]:fronts?.[i]):'c';
        if(platform||dianaRoof!==null)classes='s';
        const tFront=tenencia&&ri===0&&i<3;
        const tWing=tenencia&&ri===0?tenenciaWing(i,a,c):null;
        const teatro=!overview&&ri===0&&fronts?.[i]==='f'&&fabric?.[2]==null&&teatroBegonaEdge(b.id,i,a,c);
        const gomezFinish=!overview&&ri===0&&i===4&&outer.length===6&&height===4.4&&b.id==='cat-8441910YJ3984A_part1-0'&&a[0]===8346.8&&a[1]===1081.6&&c[0]===8351.8&&c[1]===1084.6;
        // Vives public side only. Three cadastral storeys and two material
        // fields are corroborated; no other edge or measured window claim.
        const inmaculada=!overview&&ri===0&&i===31&&b.id==='cat-8441912YJ3984A_part1-0'&&
          b.levels===3&&height===13&&outer.length===35&&fabric?.[2]?.[0]!==i&&
          a[0]===8344.5&&a[1]===1050.4&&c[0]===8326.9&&c[1]===1039.9;
        // Dolores front: only the two observed treatments; keep the stock entrance and all recesses.
        const inmaculadaDolores=!overview&&ri===0&&i===32&&b.id==='cat-8441912YJ3984A_part1-0'&&
          b.levels===3&&height===13&&outer.length===35&&rings.length===2&&
          a[0]===8326.9&&a[1]===1039.9&&c[0]===8313.1&&c[1]===1061.2&&
          fronts?.[32]==='f'&&fabric?.[2]?.[0]===32&&fabric[2][1]===.5&&fabric[4]===1957&&
          style.family===5&&storeys===4&&bays===7&&cover.at(a)===cover.at(c)&&
          !observedProfile&&!pitched&&!cover.cuts;
        const edgeStorey=inmaculada?wallHeight/3:style.storey;
        const inmaculadaBrick=(inmaculada||inmaculadaDolores)?new Color('#ac7060'):null;
        const inmaculadaRender=(inmaculada||inmaculadaDolores)?new Color('#cdb998'):null;
        const materialBreak=floor+2*(inmaculadaDolores?wallHeight/3:edgeStorey);
        const libertad=!overview&&ri===0&&i===5&&b.id===LIBERTAD68_PART&&rings.length===1&&outer.length===7&&
          a[0]===8220.8&&a[1]===1258.5&&c[0]===8225.9&&c[1]===1261.8&&height===8&&b.levels===2&&
          storeys===2&&fronts?.[5]==='f'&&fabric?.[2]?.[0]===5&&fabric[2][1]===.625&&!observedProfile&&!pitched;
        // Peruga 18: the documented finish meets the existing first-floor line.
        // No surveyed elevation: reuse the existing model's storey, not a new height.
        const perugaFinish=!overview&&ri===0&&i===10&&b.id==='cat-3359415YJ3935G_part1-0'&&
          rings.length===1&&outer.length===11&&b.levels===2&&height===7&&style.storey===3.5&&
          a[0]===3201.6&&a[1]===-736.1&&c[0]===3210&&c[1]===-737.1&&fronts?.[i]==='f'&&
          fabric?.[2]?.[0]===i&&fabric[2][1]===.5&&!observedProfile&&!pitched;
        // Plaça dels Furs: only the documented material fields of the north-facing facade.
        // Leave the rear part and courtyard, joinery, height and ground exactly as stock.
        const fursLower=!overview&&ri===0&&i===7&&b.id==='cat-3360410YJ3936A_part2-0'&&
          rings.length===2&&outer.length===9&&b.levels===2&&height===8.2&&storeys===2&&
          a[0]===3231.7&&a[1]===-870.5&&c[0]===3241.7&&c[1]===-869.6&&
          fronts?.[7]==='f'&&fabric?.[2]?.[0]===7&&fabric[2][1]===.583&&fabric[4]===1960&&
          !observedProfile&&!pitched&&!cover.cuts;
        // Teodoro Llorente 224, P2 public front only. May 2017 and Aug
         // 2022 distinguish pale ground plaster from exposed upper brick.
         // Reuse the stock storey/material split and opening coordinates;
         // no facade-height survey, no claim on the P3 narrow shared strip.
         const llorente224Bands=!overview&&ri===0&&i===5&&
           b.id==='cat-8241213YJ3984A_part2-0'&&b.usage==='residential'&&b.heightSource==='lidar'&&
           height===8.4&&b.levels===2&&b.roofColor==='#a79c8d'&&style.family===2&&style.surface===1&&storeys===2&&bays===2&&
           rings.length===1&&JSON.stringify(rings)===JSON.stringify([[[8122.0,1051.7],[8123.8,1048.7],[8122.1,1047.6],[8120.1,1050.6],[8116.6,1048.4],[8111.6,1056.2],[8117.0,1059.6]]])&&
           fabric?.[1]==='c/c/s/s/s/f/s'&&fabric?.[2]?.[0]===5&&fabric[2][1]===.625&&fabric[3]===null&&fabric[4]===1970&&fabric[5]==='4b44646'&&
           !observedProfile&&!pitched&&!cover.cuts&&cover.rim&&Math.abs(floor-8)<.025&&Math.abs(roof-16.4)<.025;
         const llorente224Plaster=llorente224Bands?new Color('#ded9cc'):null;
         // Banys 3: return of the supported Abril 14 finish, not a second
        // surveyed elevation. Match the authored south plinth height at e11.
        const banys3Return=!overview&&ri===0&&(i===9||i===10)&&
          b.id==='cat-3460801YJ3936A_part2-0'&&height===13&&b.levels===3&&
          rings.length===1&&outer.length===13&&
          fabric?.[1]==='s/s/s/s/s/s/s/s/s/f/f/f/s'&&
          fabric?.[2]?.[0]===11&&fabric[2][1]===.562&&fabric[4]===2001&&
          !observedProfile&&!pitched&&!cover.cuts&&
          (i===9?a[0]===3300.3&&a[1]===-803.8&&c[0]===3299.9&&c[1]===-801.4:
                 a[0]===3299.9&&a[1]===-801.4&&c[0]===3299.2&&c[1]===-797.1);
        // Plaça de l'Algepsar 5: only the documented exterior plaster plane.
        // Reserved material -9 samples plaster slot 0; shaders retain the existing
        // plinth, coping and sampled joinery in their own finishes.
        const algepsar5=!overview&&ri===0&&i===3&&
          b.id==='cat-3259511YJ3935G_part2-0'&&height===8&&b.levels===2&&style.family===1&&style.surface===0&&
          rings.length===1&&outer.length===6&&
          a[0]===3202.4&&a[1]===-780.8&&c[0]===3201.4&&c[1]===-791.1&&
          fabric?.[1]==='s/s/s/f/s/c'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.583&&fabric[4]===1945&&
          !observedProfile&&!pitched&&!cover.cuts;
        // Teodoro Llorente 196: dated 2018/2022 public views show a neutral
        // grey-lilac render above the patterned base. Qualitative colour
        // only; preserve the stock plinth, openings, recesses and roof.
        const llorente196Finish=!overview&&ri===0&&i===3&&
          b.id==='cat-8341127YJ3984A_part1-0'&&b.usage==='residential'&&b.heightSource==='lidar'&&
          height===3&&b.levels===1&&b.roofColor==='#ceccc3'&&style.family===0&&style.surface===0&&
          rings.length===1&&JSON.stringify(rings)===JSON.stringify([[[8212.3,1115.0],[8207.9,1112.1],[8207.3,1113.2],[8205.9,1115.5],[8210.3,1118.3]]])&&
          fabric?.[1]==='s/s/s/f/s'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.5&&fabric[3]===null&&fabric[4]===1930&&fabric[5]==='jtsis'&&
          !observedProfile&&!pitched&&!cover.cuts&&cover.deck===roof;
        const libertad28Tint=libertad28&&ri===0?libertad28WallTint(a,c):null;
        const edgeWall=libertad28Tint?new Color(libertad28Tint):tFront||tWing?new Color(tenenciaPlaster):teatro?new Color(teatroBegonaRed):gomezFinish?new Color('#d2a285'):
          llorente196Finish?new Color('#aaa4a5'):wall;
        const edgeRecess=llorente196Finish?edgeWall.clone().multiplyScalar(.62):recess;
        if(tFront||tWing||teatro)classes='s';
        if(!classes&&atlas)classes='s';
        if(!classes){
          const shared=occupied&&[.25,.5,.75].filter(t=>occupied(a[0]+dx*t+nx*.32,a[1]+dz*t+nz*.32,b)).length>=2;
          classes=shared?'s':'f';
        }
        const dormida=block&&ri===0&&dormidaElevation(block,classes,dx,dz);
        const gola=!overview&&ri===0&&b.id===golaTerrace&&nx>.9&&len>52&&len<54;
        const moncofa=!overview&&ri===0&&moncofaFront(b.id,nx,nz,len);
        if(dormida||gola||moncofa){
          const emit=(points,tint,glazing)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [px,py,pz] of points){
              vertex(px,py,pz,0,0,(px-a[0])*dx/len+(pz-a[1])*dz/len,py-floor,colour,0,
                glazing==null?-4:-5,glazing??style.seed);
            }
            indices.push(start,start+1,start+2,start,start+2,start+3);
          };
          if(moncofa)emitMoncofa({kind:moncofa,a,b:c,sign,heightAt,roofAt:(x,z)=>cover.at([x,z]),emit});
          else if(gola)study=emitGola({a,b:c,sign,heightAt,floor,roof,emit});
          else{
            const result=emitDormida({
              block,kind:dormida,a,b:c,sign,origin:[x,z],floor,roof,ground:(y0+y1)*.5+1.2,emit
            });
            study.fronts++;study.doors+=result.doors;study.windows+=result.windows;
          }
          classes='s';
        }
        const cavallers=!atlas&&!overview&&ri===0&&cavallersFront(b.id,i,'territory');
        if(cavallers){
          classes='s';
          emitCavallers(cavallers,outer,heightAt,(x,z)=>cover.at([x,z]),(points,tint,glazing)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [px,py,pz] of points){
              vertex(px,py,pz,0,0,(px-a[0])*dx/len+(pz-a[1])*dz/len,py-floor,colour,0,
                glazing==null?-4:-5,glazing??style.seed);
            }
            indices.push(start,start+1,start+2,start,start+2,start+3);
          });
        }
        const front=!atlas&&ri===0&&majorFront(b.id,i,'territory');
        if(front){
          // Keep the solid boundary, and suppress procedural windows and nearby
          // instanced balconies on every subsegment of this surveyed front.
          classes='s';
          emitMajorFront(front,b.id,outer,sign,heightAt,(x,z)=>cover.at([x,z]),(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            indices.push(start,start+1,start+2,start,start+2,start+3);
          });
        }
        const aisle=!atlas&&ri===0&&!overview&&santaAnnaAisle(b.id,i,'territory');
        const santa=!atlas&&ri===0&&!overview&&(santaAnnaTerritoryFront(b.id,i)||
          (aisle?{kind:aisle,start:i,end:(i+1)%outer.length,owner:i}:null));
        if(santa){
          // The wing's complete surveyed alignment is split across edges 6–7 in this stream.
          // Keep the solid boundary, but draw neither generic bays nor balconies here.
          classes='s';
          if(i===santa.owner){
            const A=outer[santa.start],B=outer[santa.end];
            emitSantaAnnaFront({
              kind:santa.kind,a:{x:A[0],z:A[1]},b:{x:B[0],z:B[1]},sign,
              roofY:Math.min(cover.at(A),cover.at(B)),groundAt:heightAt,
              // Wing's control vertex deviates by 7.2 cm from the chord; avoid wall z-fighting.
              faceOffset:santa.kind==='wing'?.04:0,
              emit:(points,tint)=>{
                const start=positions.length/3,colour=new Color(tint);
                for(const [x,y,z] of points){
                  vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
                }
                for(let j=1;j<points.length-1;j++)indices.push(start,start+j,start+j+1);
              }
            });
          }
        }
        const crist=!atlas&&ri===0&&!overview&&cristReiFront(b.id,i,'territory');
        if(crist&&emitCristReiFront({
          front:crist,a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,
          roofAt:(x,z)=>cover.at([x,z]),groundAt:heightAt,
          emit:(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            for(let j=1;j<points.length-1;j++)indices.push(start,start+j+1,start+j);
          }
        }))classes='s';
        const church=!atlas&&ri===0&&!overview&&churchFront(b.id,i,'territory');
        const escola=!atlas&&ri===0&&!overview&&escolaFront(b.id,i,'territory');
        const casa=!atlas&&ri===0&&!overview&&sector21Front(b.id,i,'territory');
        const drawFront=escola?emitEscolaFront:church?emitChurchFront:emitSector21Front;
        const surveyed=escola||church||casa;
        const surveyedStockClasses=classes;let documentedRimClasses=null;
        if(surveyed&&drawFront({
          front:surveyed,a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,
          roofAt:(x,z)=>cover.at([x,z]),groundAt:heightAt,
          emit:(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            for(let j=1;j<points.length-1;j++)indices.push(start,start+j,start+j+1);
          }
        })){
          if(casa?.key==='naMarcena13Main')documentedRimClasses=surveyedStockClasses;
          classes='s';
        }
        const gilet=!atlas&&ri===0&&!overview&&giletFront(b.id,i,'territory');
        if(gilet&&emitGiletFront({
          front:gilet,a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,
          roofAt:(x,z)=>cover.at([x,z]),groundAt:heightAt,
          emit:(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            for(let j=1;j<points.length-1;j++)indices.push(start,start+j,start+j+1);
          }
        }))classes='s';
        if((tFront&&i===1)||tWing){
          const q=t=>[a[0]+dx*t,a[1]+dz*t];
          const panel={
            at:(t,y,d)=>[a[0]+dx*t+nx*d,y,a[1]+dz*t+nz*d],
            grade:t=>y0+1.2+(y1-y0)*t,coverAt:t=>cover.at(q(t)),
            emit:(points,tint,surface=0)=>{
              const start=positions.length/3,colour=new Color(tint);
              for(const [X,Y,Z] of points){
                const m=(X-a[0])*dx/len+(Z-a[1])*dz/len;
                vertex(X,Y,Z,m/len*bays,(Y-floor)/style.storey,m,Y-floor,colour,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              for(let j=1;j<points.length-1;j++){
                if(area>0)indices.push(start,start+j+1,start+j);
                else indices.push(start,start+j,start+j+1);
              }
            }
          };
          if(tWing)emitTenenciaWing(tWing,{
            ...panel,
            datumBottom:(heightAt(...outer[1])+heightAt(...outer[2]))*.5,
            datumTop:(cover.at(outer[1])+cover.at(outer[2]))*.5
          });
          else emitTenenciaElevation(tenencia.rise,panel);
        }
        if(teatro){
          const q=t=>[a[0]+dx*t,a[1]+dz*t];
          emitTeatroBegona({
            at:(t,y,d)=>[a[0]+dx*t+nx*d,y,a[1]+dz*t+nz*d],
            grade:t=>y0+1.2+(y1-y0)*t,cap:t=>cover.at(q(t)),
            emit:(points,tint)=>{
              const start=positions.length/3,colour=new Color(tint);
              for(const [X,Y,Z] of points){
                const m=(X-a[0])*dx/len+(Z-a[1])*dz/len;
                vertex(X,Y,Z,m/len*bays,(Y-floor)/style.storey,m,Y-floor,colour,0,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              for(let j=1;j<points.length-1;j++){
                if(area>0)indices.push(start,start+j+1,start+j);
                else indices.push(start,start+j,start+j+1);
              }
            }
          });
        }
        const portalFabric=fabric??localFacade?.profile;
        const entrance=portalFabric?(ri===0&&portalFabric[2]?.[0]===i?Math.min(bays-1,Math.floor(portalFabric[2][1]*bays)):-1):seed%bays;
        // Mur de Santa Anna 7, northern low body: the DGC and 2017 views
        // corroborate one closed tall gold leaf and a blind white upper wall.
        // Leave the adjacent four lower apertures in P1 for separate study.
        const murSantaAnna7Garage=!overview&&ri===0&&i===7&&b.id==='cat-3258909YJ3935G_part2-0'&&
          height===5&&b.levels===1&&style.family===0&&storeys===2&&rings.length===1&&outer.length===10&&
          a[0]===3139.6&&a[1]===-667.2&&c[0]===3138.3&&c[1]===-662.5&&classes==='f'&&
          fabric?.[1]==='c/s/s/s/s/s/s/f/s/c'&&fabric?.[2]===null&&fabric[4]===1888&&
          !observedProfile&&!pitched&&!cover.cuts&&bays===2&&entrance===-1&&
          Math.abs(y1-y0)>.80&&Math.abs(y1-y0)<.94&&Math.min(cover.at(a)-y0-1.2,cover.at(c)-y1-1.2)>4.4;
        // Mur de Santa Anna 9: the 1.58 m street-facing return has two
        // windows documented in the municipal fiche and facade photograph.
        // Keep the blind-edge roof trim and do not infer accessory meshes.
        const murSantaAnna9=!overview&&ri===0&&i===3&&b.id==='cat-3258908YJ3935G_part2-0'&&
          height===5.2&&b.levels===2&&style.family===0&&storeys===2&&rings.length===1&&outer.length===6&&
          a[0]===3136&&a[1]===-650.5&&c[0]===3135.5&&c[1]===-649&&classes==='f'&&
          fabric?.[1]==='s/s/f/f/s/s'&&fabric?.[2]?.[0]===2&&fabric[2][1]===.75&&fabric[4]===1888&&
          !observedProfile&&!pitched&&!cover.cuts&&bays===1&&entrance===-1&&Math.abs(y1-y0)<.31;
        // José Lerma 1: the cadastral photograph and dated 2022 panorama
        // corroborate this exact face, not the adjacent street return.
        const joseLerma1=!overview&&ri===0&&i===4&&
          b.id==='cat-3259015YJ3935G_part2-0'&&height===6.4&&b.levels===2&&style.family===1&&storeys===2&&
          b.usage==='residential'&&b.roofColor==='#b7ac9c'&&b.heightSource==='lidar'&&
          rings.length===1&&outer.length===11&&
          [[3137.6,-694.2],[3138.2,-694],[3139.7,-693.8],[3142.5,-693.3],[3146.2,-709.6],[3136.8,-711.2],[3135.8,-711.4],[3133.8,-698.6],[3133.6,-697.5],[3134.5,-697.3],[3138,-696.7]].every((p,j)=>p[0]===outer[j][0]&&p[1]===outer[j][1])&&
          [57.45,57.52,57.84,59.095,59.17,59.25,59.33,59.38,59.395,59.42,59.47].every((y,j)=>Math.abs(y-ground[j])<1e-6)&&
          a[0]===3146.2&&a[1]===-709.6&&c[0]===3136.8&&c[1]===-711.2&&
          fabric?.[1]==='c/c/c/f/f/f/s/s/s/s/s'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.5&&fabric[4]===2008&&fabric[5]==='caadmlddcee'&&
          !observedProfile&&!pitched&&!cover.cuts&&classes==='f'&&bays===2&&entrance===-1&&
          y0-y1>.30&&y0-y1<.34&&Math.abs(floor-59.25)<1e-6&&Math.abs(cover.at(a)-65.65)<1e-6;
        const arenal126=!overview&&ri===0&&i===5&&classes==='f'&&bays===2&&entrance===1&&useArenal126({b,rings,f:fabric,floor,roof,storeys,style:style.family,cover,gradeA:y0+1.2,gradeB:y1+1.2});
        const llorente226=!overview&&ri===0&&i===11&&classes==='f'&&bays===5&&entrance===2&&useLlorente226({b,rings,f:fabric,floor,roof,storeys,style:style.family,cover,gradeA:y0+1.2,gradeB:y1+1.2});
        const albenizCorner=!overview&&ri===0&&i===9&&classes==='ccff'&&bays===2&&entrance===-1&&useAlbenizCorner({b,rings,f:fabric,floor,roof,storeys,style:style.family,cover,gradeA:y0+1.2,gradeB:y1+1.2});
        let modes=murSantaAnna9?'f':facadeBays(style,classes,len,height,entrance);
        // #196 Llorente: both dated July 2018/Aug 2022 street views show
        // the existing door in the western (viewer-left) bay, barred window
        // in the eastern bay. Move the stock two opening types only; their
        // variant proportions, grade and recess depths remain procedural.
        if(!overview&&ri===0&&i===3&&b.id==='cat-8341127YJ3984A_part1-0'&&
          b.usage==='residential'&&b.heightSource==='lidar'&&height===3&&b.levels===1&&b.roofColor==='#ceccc3'&&
          style.family===0&&storeys===1&&bays===2&&entrance===1&&modes==='fp'&&classes==='f'&&
          rings.length===1&&JSON.stringify(rings)===JSON.stringify([[[8212.3,1115.0],[8207.9,1112.1],[8207.3,1113.2],[8205.9,1115.5],[8210.3,1118.3]]])&&
          fabric?.[1]==='s/s/s/f/s'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.5&&fabric[3]===null&&fabric[4]===1930&&fabric[5]==='jtsis'&&
          !observedProfile&&!pitched&&!cover.cuts&&cover.deck===roof&&
          Math.abs(y1-y0)<.1&&Math.min(roof-y0-1.2,roof-y1-1.2)>2.95)modes='pf';
        // An authored wall remains an exterior detail candidate. Its solid bays
        // suppress procedural accessories while keeping the existing LOD handoff.
        const c49face=cendoya49&&ri===0&&i===3?cendoya49.front:null;
        if(ri===0){
          const yard=modes.includes('c')&&['store','shed','beachHouse','farmhouse','portHouse'].includes(style.type);
          outerEdges.push(yard||!murSantaAnna9&&(murSantaAnna7Garage||teatro||modes.includes('f')||modes.includes('p')));
          edgeKinds.push(inmaculada||murSantaAnna7Garage||joseLerma1||arenal126||llorente226||albenizCorner||c49face?'s'.repeat(bays):modes);
        }
        const point=t=>[a[0]+dx*t,a[1]+dz*t];
        if(arenal126){const q=emitArenal126({a,c,nx,nz,gradeA:y0+1.2,gradeB:y1+1.2,floor,roof,fine,emit:(P,tone,surf)=>{const first=positions.length/3,hue=new Color(tone);for(const [X,Y,Z] of P){const u=((X-a[0])*dx+(Z-a[1])*dz)/len;vertex(X,Y,Z,u/len*bays,(Y-floor)/style.storey,u,Y-floor,hue,surf,surf===8?-6:-4,facadeCode,0,0);}for(let j=1;j<P.length-1;j++)indices.push(first,first+j,first+j+1);}});if(fine)openings+=q;}
        if(llorente226){const q=emitLlorente226({a,c,nx,nz,gradeA:y0+1.2,gradeB:y1+1.2,floor,roof,fine,emit:(P,tone,surf)=>{const pp=P.slice().reverse();face(pp.map(v=>[v[0],v[2]]),pp.map(v=>v[1]),surf,new Color(tone),surf===8?-6:-4);}});if(fine)openings+=q;}
        if(albenizCorner){const q=emitAlbenizCorner({a,c,nx,nz,gradeA:y0+1.2,gradeB:y1+1.2,floor,roof,fine,emit:(P,tone,surf)=>{const first=positions.length/3,hue=new Color(tone);for(const [X,Y,Z] of P){const u=((X-a[0])*dx+(Z-a[1])*dz)/len;vertex(X,Y,Z,u/len*bays,(Y-floor)/style.storey,u,Y-floor,hue,surf,surf===8?-6:-4,facadeCode,0,0);}for(let j=1;j<P.length-1;j++)indices.push(first,first+j,first+j+1);}});if(fine)openings+=q;}
        if(c49face){
          // Only the documented narrow public face: opaque patches, no recess,
          // no new navigable openings or shader-generated extra windows.
          for(const piece of c49face){
            const colour=new Color(piece.tint),off=positions.length/3;
            for(const [X,Y,Z] of piece.points){
              const t=((X-a[0])*dx+(Z-a[1])*dz)/(len*len);
              vertex(X,Y,Z,t,(Y-floor)/style.storey,t*len,Y-floor,colour,piece.surf,piece.kind,style.seed,y0+1.2-floor,style.storey);
            }
            for(let j=1;j+1<piece.points.length;j++){
              if((area>0)===(ri===0))indices.push(off,off+j+1,off+j);
              else indices.push(off,off+j,off+j+1);
            }
          }
          continue;
        }
        if(joseLerma1){
          // Documented organization, not a measured elevation: lower
          // grille / broad wood leaf / grille / narrow wood leaf;
          // two short guards flank the one projecting upper balcony.
          // All closures are opaque; preserve the stock rim and footprint.
          const grade=t=>y0+1.2+(y1-y0)*t,mid=grade(.5),split=mid+2.96,top=t=>cover.at(point(t));
          const plaster=new Color('#d0a17b'),stone=new Color('#ac9985'),plinth=new Color('#c0b29e'),
            dark=new Color('#554137'),wood=new Color('#965830'),seam=new Color('#694027'),
            shutter=new Color('#916c51'),shutterLine=new Color('#76563f'),iron=new Color('#34302e'),
            slab=new Color('#9e917f');
          const front=[nx,0,nz],back=[-nx,0,-nz],left=[-dx/len,0,-dz/len],right=[dx/len,0,dz/len],up=[0,1,0],down=[0,-1,0];
          const at=([t,Y,d=0])=>[a[0]+dx*t-nx*d,Y,a[1]+dz*t-nz*d];
          const emit=(points,tint,surf=0,kind=-4,wanted=front)=>{
            if(points.length<3)return;
            const xyz=points.map(at),origin=xyz[0],off=positions.length/3,valid=[];
            for(let k=1;k+1<xyz.length;k++){
              const U=xyz[k].map((v,j)=>v-origin[j]),V=xyz[k+1].map((v,j)=>v-origin[j]);
              const cross=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];
              const dot=cross.reduce((r,v,j)=>r+v*wanted[j],0);
              if(Math.abs(dot)>1e-8)valid.push(dot>0?[off,off+k,off+k+1]:[off,off+k+1,off+k]);
            }
            if(!valid.length)return;
            points.forEach(([t,Y,d=0],j)=>vertex(...xyz[j],t*bays,(Y-floor)/style.storey,t*len,Y-floor,tint,
              surf,kind,facadeCode,y0+1.2-floor,(y1-y0)/bays));
            for(const tri of valid)indices.push(...tri);
          };
          const slabLine=mid+3.03;
          const flat=(l,r,b0,b1,t0,t1,d=0)=>[[l,b0,d],[r,b1,d],[r,t1,d],[l,t0,d]];
          const fitting=(l,r,b0,b1,t0,t1,tint,d=0,wanted=front)=>emit(flat(l,r,b0,b1,t0,t1,d),tint,8,-6,wanted);
          const paint=(l,r,b0,b1,t0,t1)=>{
            if(r-l<.000001||t0<b0-.000001||t1<b1-.000001)return;
            const poly=flat(l,r,b0,b1,t0,t1),distance=([t,Y])=>Y-grade(t)-.74;
            const clip=keep=>poly.flatMap((P,k)=>{
              const Q=poly[(k+1)%poly.length],p=distance(P),q=distance(Q),out=[];
              if(keep*p>=0)out.push(P);
              if(p*q<0){const f=p/(p-q);out.push(P.map((v,j)=>v+(Q[j]-v)*f));}
              return out;
            });
            emit(clip(-1),plinth,1);emit(clip(1),plaster);
          };
          const box=(l,r,b,h,d0,d1,tint)=>{
            if(r<=l||h<=b||d1<=d0)return;
            emit(flat(l,r,b,b,h,h,d0),tint,8,-6,front);
            emit(flat(l,r,b,b,h,h,d1),tint,8,-6,back);
            emit([[l,b,d0],[l,b,d1],[l,h,d1],[l,h,d0]],tint,8,-6,left);
            emit([[r,b,d0],[r,b,d1],[r,h,d1],[r,h,d0]],tint,8,-6,right);
            emit([[l,h,d0],[r,h,d0],[r,h,d1],[l,h,d1]],tint,8,-6,up);
            emit([[l,b,d0],[r,b,d0],[r,b,d1],[l,b,d1]],tint,8,-6,down);
          };
          const depth=fine?.105:0;
          const recess=(l,r,b0,b1,h)=>{
            if(!depth)return;
            emit([[l,b0],[l,b0,depth],[l,h,depth],[l,h]],stone,1,-4,right);
            emit([[r,b1],[r,b1,depth],[r,h,depth],[r,h]],stone,1,-4,left);
            emit([[l,h],[r,h],[r,h,depth],[l,h,depth]],stone,1,-4,down);
            emit([[l,b0],[r,b1],[r,b1,depth],[l,b0,depth]],stone,1,-4,up);
          };
          const bars=(l,r,b,h,count,d0,d1,topRail=true)=>{
            const w=.018/len;
            for(let k=0;k<count;k++){
              const t=l+(r-l)*(k+.5)/count,A=t-w,B=t+w;
              // At Street distance a single opaque strip is enough; Fine
              // adds its side returns, not invisible back/bottom faces.
              fitting(A,B,b,b,h,h,iron,d0);
              if(fine){
                emit([[A,b,d0],[A,b,d1],[A,h,d1],[A,h,d0]],iron,8,-6,left);
                emit([[B,b,d0],[B,b,d1],[B,h,d1],[B,h,d0]],iron,8,-6,right);
              }
            }
            if(topRail){
              fitting(l,r,h-.035,h-.035,h,h,iron,d0-.009);
              if(fine)emit([[l,h,d0-.009],[r,h,d0-.009],[r,h,d1+.009],[l,h,d1+.009]],iron,8,-6,up);
            }
          };
          const open=(o)=>{
            const {l,r,b0,b1,h,type}=o;
            recess(l,r,b0,b1,h);
            if(type==='grille'){
              fitting(l,r,b0,b1,h,h,dark,depth);
              bars(l+.008,r-.008,Math.max(b0,b1)+.055,h-.055,fine?6:5,-.025,.004);
            }else if(type==='garage'||type==='door'){
              const foot=t=>b0+(b1-b0)*(t-l)/(r-l),head=type==='door'?h-.29:h,
                count=type==='garage'?(fine?12:8):4;
              for(let k=0;k<count;k++){
                const A=l+(r-l)*k/count,B=l+(r-l)*(k+1)/count,C=A+(B-A)*.085;
                fitting(A,C,foot(A),foot(C),head,head,seam,depth);
                fitting(C,B,foot(C),foot(B),head,head,wood,depth);
              }
              if(type==='door')fitting(l,r,head,head,h,h,dark,depth);
            }else{
              const count=fine?9:5;
              for(let k=0;k<count;k++){
                const A=b0+(h-b0)*k/count,B=b0+(h-b0)*(k+1)/count,C=A+(B-A)*.08;
                fitting(l,r,A,A,C,C,shutterLine,depth);
                fitting(l,r,C,C,B,B,shutter,depth);
              }
              if(type==='guard')bars(l,r,b0,b0+.52,5,-.035,-.004);
            }
            if(fine)openings++;
          };
          const lower=[
            {l:.065,r:.185,b:mid+.47,h:mid+2.13,type:'grille'},
            {l:.265,r:.565,b:null,h:mid+2.53,type:'garage'},
            {l:.64,r:.77,b:mid+.43,h:mid+2.13,type:'grille'},
            {l:.815,r:.935,b:null,h:mid+2.53,type:'door'}
          ].map(o=>({...o,b0:o.b??grade(o.l)+.025,b1:o.b??grade(o.r)+.025}));
          const upper=[
            {l:.067,r:.193,b0:mid+3.50,b1:mid+3.50,h:mid+5.06,type:'guard'},
            {l:.312,r:.518,b0:slabLine,b1:slabLine,h:mid+5.08,type:'balcony'},
            {l:.65,r:.78,b0:mid+3.50,b1:mid+3.50,h:mid+5.06,type:'guard'}
          ];
          const band=(entries,bottom,cap)=>{
            let t=0;
            for(const o of entries){
              paint(t,o.l,bottom(t),bottom(o.l),cap(t),cap(o.l));
              paint(o.l,o.r,bottom(o.l),bottom(o.r),o.b0,o.b1);
              paint(o.l,o.r,o.h,o.h,cap(o.l),cap(o.r));
              open(o);t=o.r;
            }
            paint(t,1,bottom(t),bottom(1),cap(t),cap(1));
          };
          band(lower,t=>grade(t)-1.2,()=>split);band(upper,()=>split,top);
          // One visible projecting slab with a simple iron rail, not the
          // ornamental pattern or a surveyed projection dimension.
          const L=.235,R=.59,D=-.39,B=slabLine,H=B+.86;
          box(L,R,B-.15,B,D,0,slab);
          bars(L+.008,R-.008,B,H,11,D-.024,D+.012);
          // Open short side rails, just one upright at each midpoint.
          // Never turn the returns into filled solid panels.
          box(L,L+.004,B,H,D*.5-.018,D*.5+.018,iron);
          box(R-.004,R,B,H,D*.5-.018,D*.5+.018,iron);
          box(L,L+.005,H-.035,H,D-.025,.005,iron);
          box(R-.005,R,H-.035,H,D-.025,.005,iron);
        }
        if(murSantaAnna7Garage){
          // Visual proportions only: solid opaque closure, no access, no
          // change to the roof, collision or surrounding cadastral walls.
          const grade=t=>y0+1.2+(y1-y0)*t,top=t=>cover.at(point(t));
          const L=.39,R=.94,head=grade((L+R)/2)+2.5,skirt=.78;
          const plaster=new Color('#e5dfd0'),tile=new Color('#bda17b'),
            metal=new Color('#a58a4e'),groove=new Color('#76623c'),vent=new Color('#4d4432');
          const quad7=(l,r,b0,b1,t0,t1,tint,surf=0,d=0)=>{
            if(r-l<.000001||t0<b0-.000001||t1<b1-.000001) return;
            const off=positions.length/3;
            for(const [t,Y] of [[l,b0],[r,b1],[r,t1],[l,t0]]){
              const p=point(t);
              vertex(p[0]-nx*d,Y,p[1]-nz*d,t*bays,(Y-floor)/style.storey,t*len,Y-floor,
                tint,surf,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
          };
          const plinth=(l,r)=>quad7(l,r,grade(l)-1.2,grade(r)-1.2,grade(l)+skirt,grade(r)+skirt,tile,1);
          const flanks=(l,r)=>{
            plinth(l,r);
            quad7(l,r,grade(l)+skirt,grade(r)+skirt,top(l),top(r),plaster);
          };
          flanks(0,L);flanks(R,1);
          quad7(L,R,grade(L)-1.2,grade(R)-1.2,grade(L)+.02,grade(R)+.02,tile,1);
          quad7(L,R,head,head,top(L),top(R),plaster);
          const door=(l,r,color)=>quad7(l,r,grade(l)+.02,grade(r)+.02,head-.29,head-.29,color,2);
          const strip=(l,r,color)=>quad7(l,r,head-.29,head-.29,head,head,color,2);
          for(let k=0;k<16;k++){
            const l=L+(R-L)*k/16,r=L+(R-L)*(k+1)/16,j=l+(r-l)*.11;
            door(l,j,groove);door(j,r,metal);strip(l,j,metal);strip(j,r,vent);
          }
        }
        // Na Marcena 3, Casal Santa Anna. The cadastral address locates the
        // centre bay; photos establish a closed tall grille, not dimensions.
        const casal3=!overview&&ri===0&&i===4&&
          b.id==='cat-3359403YJ3935G_part1-0'&&height===8&&b.levels===2&&style.family===0&&
          style.storey===4&&rings.length===1&&outer.length===7&&
          a[0]===3198.8&&a[1]===-761.3&&c[0]===3193.3&&c[1]===-749.8&&
          fabric?.[1]==='s/s/c/s/f/s/s'&&fabric?.[2]?.[0]===4&&fabric[2][1]===.5&&fabric[4]===1900&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='ffpff'&&bays===5&&entrance===2&&
          Math.abs(y1-y0)<1.4&&floor+style.storey-Math.max(y0,y1)-1.2>2.6;
        if(casal3)noPortalFrame={ [i]:entrance };

        // Sant Ramon 14: documented lower revoco, west leaf and east grille.
        // This is a visual approximation of closed fittings, not an elevation survey.
        const ramon14=!overview&&ri===0&&i===7&&b.id==='cat-3358312YJ3935G_part1-0'&&
          height===7&&b.levels===2&&style.family===0&&storeys===2&&Math.abs(style.storey-3.5)<1e-8&&
          rings.length===1&&outer.length===9&&a[0]===3192.8&&a[1]===-645.1&&c[0]===3196.8&&c[1]===-644.2&&
          fabric?.[1]==='s/c/s/c/s/s/s/f/s'&&fabric?.[2]?.[0]===7&&fabric[2][1]===.5&&fabric[4]===1889&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          Math.abs(y1-y0)<.32&&floor+style.storey-Math.max(y0,y1)-1.2>2.45;
        if(ramon14)noPortalFrame={ [i]:entrance };

        // Escola 20: replace only the documented three closed ground-floor openings.
        // Match the exact ordinary frontage; no inference about access or the upper floor.
        const escola20=!overview&&ri===0&&i===2&&b.id==='cat-3457308YJ3935G_part2-0'&&
          height===5&&b.levels===2&&style.family===1&&storeys===2&&Math.abs(style.storey-2.5)<1e-8&&
          rings.length===1&&outer.length===10&&a[0]===3327.4&&a[1]===-543.8&&c[0]===3328.7&&c[1]===-551.9&&
          fabric?.[1]==='s/s/f/s/c/cf/c/c/c/s'&&fabric?.[2]?.[0]===2&&fabric[2][1]===.5&&fabric[4]===1940&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          y0-y1>1.16&&y0-y1<1.38&&floor+style.storey-y0-1.2>2.36;
        if(escola20)noPortalFrame={ [i]:entrance };

        // Nou d'Octubre 60: one opaque storefront and two separate closures.
        // Match only the exact cadastral frontage in the Fine mesh.
        const octubre60=fine&&!overview&&ri===0&&i===3&&
          b.id==='cat-8339814YJ3983G_part1-0'&&height===10&&b.levels===2&&style.family===0&&storeys===3&&
          rings.length===1&&outer.length===5&&a[0]===8203.9&&a[1]===1284.8&&c[0]===8211.4&&c[1]===1289.7&&
          fabric?.[1]==='s/s/s/f/s'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.5&&fabric[4]===1927&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fpf'&&bays===3&&entrance===1&&
          Math.abs(y1-y0)<.24&&floor+style.storey-Math.max(y0,y1)-1.2>2.8;

        // Catorce de Abril 59: ground closures only. Keep both stock upper
        // bays, and keep Street until the exact Fine row is live.
        const catorce59=fine&&!overview&&ri===0&&i===3&&
          b.id==='cat-8541306YJ3984B_part2-0'&&height===8.6&&b.levels===1&&style.family===2&&storeys===3&&
          rings.length===1&&outer.length===8&&a[0]===8403.4&&a[1]===1006.2&&c[0]===8396.2&&c[1]===1001.8&&
          fabric?.[1]==='s/s/s/f/s/s/s/s'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.5&&fabric[4]===1993&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          Math.abs(y1-y0)<.24&&floor+style.storey-Math.max(y0,y1)-1.2>2.65;

        // Sogorb 90. The shallow front part owns the ground face; the
        // taller rear part is deliberately untouched. Visual closure only.
        const segorbe90=fine&&!overview&&ri===0&&i===1&&
          b.id==='cat-8441824YJ3984A_part1-0'&&height===3&&b.levels===1&&style.family===1&&storeys===1&&
          rings.length===1&&outer.length===4&&a[0]===8321.7&&a[1]===1107.5&&c[0]===8327.4&&c[1]===1110.9&&
          fabric?.[1]==='c/f/c/s'&&fabric?.[2]?.[0]===1&&fabric[2][1]===.625&&fabric[4]===1970&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          Math.abs(y1-y0)<.24&&floor+style.storey-Math.max(y0,y1)-1.2>2.65;

        // Concepción Arenal 74: narrow closed leaf NW, broad opaque closure SE.
        // Match only the exact P2 facade in Fine; stock upper and exterior remain.
        const arenal74=fine&&!overview&&ri===0&&i===4&&
          b.id==='cat-8440427YJ3984A_part2-0'&&height===8.4&&b.levels===1&&style.family===1&&storeys===3&&
          rings.length===1&&outer.length===6&&a[0]===8288.6&&a[1]===1126.9&&c[0]===8293.8&&c[1]===1130.0&&
          fabric?.[1]==='s/s/s/s/f/s'&&fabric?.[2]?.[0]===4&&fabric[2][1]===.625&&fabric[4]===1940&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          y0-y1>.26&&y0-y1<.38&&floor+style.storey-Math.max(y0,y1)-1.2>2.65;

        // Sogorb 96: two sealed ground fittings; do not model the upper volume.
        const segorbe96=fine&&!overview&&ri===0&&i===2&&
          b.id==='cat-8441827YJ3984A_part1-0'&&height===9&&b.levels===1&&style.family===2&&storeys===3&&
          rings.length===1&&outer.length===4&&a[0]===8307.3&&a[1]===1098.3&&c[0]===8312.1&&c[1]===1101.2&&
          fabric?.[1]==='s/s/f/s'&&fabric?.[2]?.[0]===2&&fabric[2][1]===.5&&fabric[4]===1940&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          y0-y1>.54&&y0-y1<.64&&floor+style.storey-Math.max(y0,y1)-1.2>2.65;

        // Luis Cendoya 160: broad opaque wood closure, elevated horizontal grille,
        // and a narrow closed leaf. Visual proportions only; no surveyed access.
        const cendoya160=fine&&!overview&&ri===0&&i===4&&
          b.id==='cat-8340726YJ3984A_part1-0'&&height===12&&b.levels===3&&style.family===1&&storeys===3&&
          rings.length===1&&outer.length===6&&a[0]===8245.4&&a[1]===1188.9&&c[0]===8252.3&&c[1]===1193.5&&
          fabric?.[1]==='c/s/s/s/f/s'&&fabric?.[2]?.[0]===4&&fabric[2][1]===.5&&fabric[4]===1984&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          Math.abs(y1-y0)<.24&&floor+style.storey-Math.max(y0,y1)-1.2>3.1;

        // Gomez Ferrer 73: the documented newer ground frontage is blind SE,
        // with two distinct sealed fittings NW. Do not infer upper dimensions.
        const gomez73=fine&&!overview&&ri===0&&i===8&&
          b.id==='cat-8441810YJ3984A_part1-0'&&height===5&&b.levels===1&&style.family===0&&storeys===2&&
          rings.length===1&&outer.length===14&&a[0]===8363&&a[1]===1100.3&&c[0]===8358.4&&c[1]===1097.5&&
          fabric?.[1]==='s/s/f/c/c/c/s/s/f/s/s/s/s/s'&&fabric?.[2]?.[0]===8&&fabric[2][1]===.5&&fabric[4]===1930&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1&&
          Math.abs(y1-y0)<.24&&floor+style.storey-Math.max(y0,y1)-1.2>2.3;

        // Catorce de Abril 53: a closed roller and the narrow closed side door.
        // Documented order, conservative visual proportions; no passage or survey.
        const closed53=!overview&&ri===0&&i===7&&b.id==='cat-8541309YJ3984B_part1-0'&&
          height===4&&b.levels===1&&style.family===0&&storeys===1&&rings.length===1&&
          outer.length===14&&a[0]===8423.3&&a[1]===1018.1&&c[0]===8416.7&&c[1]===1014.2&&
          fronts?.[7]==='f'&&fabric?.[2]?.[0]===7&&fabric[2][1]===.625&&fabric[4]===1929&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fpf'&&
          Math.min(cover.at(a)-y0-1.2,cover.at(c)-y1-1.2)>2.8;
        if(closed53){
          noPortalFrame={ [i]:entrance };
          const ground=t=>y0+1.2+(y1-y0)*t,top=t=>cover.at(point(t));
          const panels=[
            {l:.18,r:.69,h:.77,tone:new Color('#75746a'),roller:true},
            {l:.77,r:.87,h:.57,tone:new Color('#55544f'),roller:false},
          ];
          const uv53=openingBounds(1,3);
          const paint53=(l,r,b0,b1,t0,t1,panel=null)=>{
            const off=positions.length/3,roller=panel?.roller;
            for(const [t,Y,j,k] of [[l,b0,0,0],[r,b1,1,0],[r,t1,1,1],[l,t0,0,1]]){
              const p=point(t),U=roller?uv53[j]:t*bays,V=roller?uv53[2+k]:(Y-floor)/style.storey;
              vertex(p[0],Y,p[1],U,V,t*len,Y-floor,panel?.tone||wall,roller?2:0,
                roller?7:-4,roller?9+1024*obstruction:facadeCode);
            }
            if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
          };
          const low=t=>ground(t)-1.2;
          let last=0;
          for(const panel of panels){
            const {l,r,h}=panel, threshold=t=>ground(t)+.045;
            const head=t=>ground(t)+h*(top(t)-ground(t));
            paint53(last,l,low(last),low(l),top(last),top(l));
            paint53(l,r,low(l),low(r),threshold(l),threshold(r));
            paint53(l,r,threshold(l),threshold(r),head(l),head(r),panel);
            paint53(l,r,head(l),head(r),top(l),top(r));
            last=r;
          }
          paint53(last,1,low(last),low(1),top(last),top(1));
        }
        // Lluís Vives 64: the west leaf and east barred window stay closed.
        const vives64=!overview&&ri===0&&i===7&&b.id==='cat-8441614YJ3984A_part1-0'&&
          height===5&&b.levels===1&&style.family===0&&storeys===2&&rings.length===1&&outer.length===9&&
          a[0]===8361.2&&a[1]===1050.5&&c[0]===8366.2&&c[1]===1053.6&&
          fabric?.[1]==='s/c/s/s/s/s/s/f/s'&&fabric?.[2]?.[0]===7&&fabric[2][1]===.5&&fabric[4]===1930&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&bays===2&&entrance===1;
        if(vives64)noPortalFrame={ [i]:entrance };
        // Teodoro Llorente 157: two closed arches, narrow east and broad west.
        // Reuse the stock ground seam and reveal depth; no surveyed elevation.
        const arches157=!overview&&ri===0&&i===3&&b.id==='cat-8340706YJ3984A_part4-0'&&
          height===8&&b.levels===2&&style.family===1&&storeys===2&&rings.length===1&&outer.length===8&&
          a[0]===8290.5&&a[1]===1180.1&&c[0]===8282.8&&c[1]===1175.4&&llorenteEaves?.edge===3&&
          observedProfile?.length===4&&observedProfile.every((v,k)=>v===llorenteEaves.profile[k])&&
          fabric?.[1]==='s/s/s/f/s/s/s/c'&&fabric?.[2]?.[0]===3&&fabric[2][1]===.5&&fabric[4]===2006&&
          !cover.cuts&&modes==='fp'&&bays===2&&entrance===1;
        // nearFacades is fed by Street rows even when the Fine mesh is visible.
        if(arches157)noPortalFrame={ [i]:entrance };
        const closedArch=arches157&&fine?({left,right,baseL,baseR,sill,head,depth})=>{
          const west=left===.5;
          if(right-left!==.5||head-sill<2||head-sill>3||sill<=Math.max(baseL,baseR)+1||
            depth!==(west?.27:.17))return false;
          const l=west?.598:.163,r=west?.902:.308,f=west?.019:.014;
          const L=l-f,R=r+f,peak=head-.15,spring=sill+(peak-sill)*(west?.71:.64);
          const curve=(t,a,b,h)=>spring+h*Math.sqrt(Math.max(0,1-((2*t-a-b)/(b-a))**2));
          const inner=t=>curve(t,l,r,peak-spring),arch=t=>curve(t,L,R,peak-spring+.097);
          // Choose design proportions rather than tracing photo pixels. Shared
          // strip nodes avoid cracks between the stone frame and brick.
          const cuts=Array.from({length:13},(_,j)=>l+(r-l)*(.5-.5*Math.cos(Math.PI*j/12)));
          cuts[0]=l;cuts[12]=r;
          const masonry=wall,stone=new Color('#c3b38f'),shadow=stone.clone().multiplyScalar(.69);
          const closed=new Color(west?'#dad5c7':'#72685a');
          const emit=(points,tint,surf=style.surface,roller=false)=>{
            const off=positions.length/3;
            for(const [t,Y,d=0] of points){
              const [px,pz]=point(t);
              vertex(px-nx*d,Y,pz-nz*d,t*bays,(Y-floor)/style.storey,roller?(Y-sill)*.62:t*len,roller?t*len:Y-floor,
                tint,surf,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
          };
          const strip=(a,b,Y,Z,V,W,tint,surf,d=0,roller=false)=>emit([[a,Y,d],[b,Z,d],[b,W,d],[a,V,d]],tint,surf,roller);
          const foot=t=>baseL+(baseR-baseL)*(t-left)/(right-left);
          strip(left,L,baseL,foot(L),head,head,masonry,style.surface);
          strip(R,right,foot(R),baseR,head,head,masonry,style.surface);
          const ordered=[L,...cuts,R];
          for(let j=1;j<ordered.length;j++){
            const A=ordered[j-1],B=ordered[j],aY=arch(A),bY=arch(B);
            strip(A,B,foot(A),foot(B),sill,sill,masonry,style.surface);
            strip(A,B,aY,bY,head,head,masonry,style.surface);
            if(A<l||B>r){strip(A,B,sill,sill,aY,bY,stone,0);continue;}
            const iY=inner(A),jY=inner(B);
            strip(A,B,iY,jY,aY,bY,stone,0);
            // Horizontal ribs from the existing CC0 metal swatch on the opaque garage only.
            strip(A,B,sill,sill,iY,jY,closed,west?2:0,depth,west);
            emit([[A,iY],[A,iY,depth],[B,jY,depth],[B,jY]],shadow,0);
            emit([[A,sill],[B,sill],[B,sill,depth],[A,sill,depth]],shadow,0);
          }
          emit([[l,sill],[l,sill,depth],[l,spring,depth],[l,spring]],shadow,0);
          emit([[r,sill,depth],[r,sill],[r,spring],[r,spring,depth]],shadow,0);
          return true;
        }:undefined;
        // Mur de Santa Anna 5: only the southern third above its barred
        // lower opening is blind in the archived and dated 2017 views.
        // Leave the two observed upper lights and all three lower bays.
        const murSantaAnna5=!overview&&ri===0&&i===7&&b.id==='cat-3258910YJ3935G_part1-0'&&
          height===7&&b.levels===2&&style.family===0&&storeys===2&&rings.length===1&&outer.length===10&&
          a[0]===3141.5&&a[1]===-674.3&&c[0]===3139.6&&c[1]===-667.2&&
          fabric?.[1]==='s/s/s/s/s/s/s/f/s/s'&&fabric?.[2]?.[0]===7&&fabric[2][1]===.625&&fabric[4]===1889&&
          !observedProfile&&!pitched&&!cover.cuts&&modes==='fpf'&&bays===3&&entrance===1&&
          Math.abs(y1-y0)>.90&&Math.abs(y1-y0)<.99;
        if(murSantaAnna5)blindUpperBay={[i]:2};
        const cuts=[0];
        // Preserve the existing rim segmentation even after disabling all generic facade bays.
        const rimModes=documentedRimClasses?Array.from({length:bays},(_,j)=>{
          const kind=documentedRimClasses[Math.min(documentedRimClasses.length-1,Math.floor((j+.5)/bays*documentedRimClasses.length))];
          return len<(style.family===3?3.2:1.85)||height<2.6?'s':kind==='f'&&j===entrance?'p':kind;
        }).join(''):modes;
        for(let j=1;j<bays;j++)if(rimModes[j]!==rimModes[j-1]||fine&&(teatro||rimModes[j]!=='s'))cuts.push(j/bays);
        if(cover.cuts)cuts.push(...cover.cuts(a,c));
        if(cover.crest){const da=cover.crest(a),dc=cover.crest(c);if(da*dc<0)cuts.push(da/(da-dc));}
        cuts.push(1);cuts.sort((left,right)=>left-right);
        for(let j=1;j<cuts.length;j++){
          const lo=cuts[j-1],hi=cuts[j];if((hi-lo)*len<.003)continue;
          const p=point(lo),q=point(hi),start=positions.length/3;
          const kind=modes[Math.min(bays-1,Math.floor((lo+hi)*.5*bays))];
          // 0..5 portal, 6..11 standard ground bay, 12..17 court,
          // 18..23 residential window. All three shader paths use the same codes.
          const family=kind==='s'?-1:style.family+(kind==='p'?0:kind==='f'?(style.domestic?18:6):12);
          const surface=libertad28Tint||gomezFinish||tFront||tWing||teatro||kind==='s'&&style.family===2?0:style.surface;
          const corner=(v,y,t,upper=false)=>vertex(v[0],y,v[1],t*bays,(y-floor)/style.storey,t*len,y-floor,
            edgeWall,algepsar5&&surface===0&&!upper ? -9 : surface,upper?-1:family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
          const capAt=cover.wallAt?.(point((lo+hi)*.5))??cover.at;
          const wallTop=v=>libertad22?Math.min(stockRoof,libertad22.at(v)):Math.min(lintel,capAt(v));
          const oneLevel=!!segorbe75||ri===0&&i===lowFront||murSantaAnna5&&lo>=2/3-.000001,visibleTop=oneLevel?v=>Math.min(wallTop(v),floor+style.storey):wallTop;
          const quad=(corners,reveal,finish=null,wallOnly=false)=>{
            if(banys3Return&&!finish&&!reveal&&corners.every(v=>v.length===2)){
              const grade=t=>y0+1.2+(y1-y0)*t;
              const split=([t,Y])=>Y-grade(t)-3.54;
              if(corners.some(p=>split(p)<0)){
                // Keep the entire footprint plane, apertures and UV mapping.
                // The heights inherit the neighbouring authored face by design.
                const divide=(rows,dist,positive)=>rows.flatMap((A,k)=>{
                  const B=rows[(k+1)%rows.length],da=dist(A),db=dist(B),out=[];
                  if(positive?da>=0:da<=0)out.push(A);
                  if((da<0&&db>0)||(da>0&&db<0)){
                    const f=da/(da-db);
                    out.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]);
                  }
                  return out;
                });
                const paint=(part,tint,material)=>{
                  if(part.length<3)return;
                  const signed=part.reduce((sum,A,k)=>{
                    const B=part[(k+1)%part.length];return sum+A[0]*B[1]-B[0]*A[1];
                  },0);
                  if(Math.abs(signed)<1e-8)return;
                  const off=positions.length/3,colour=tint?new Color(tint):wall;
                  for(const [t,Y] of part)
                    vertex(a[0]+dx*t,Y,a[1]+dz*t,t*bays,(Y-floor)/style.storey,t*len,Y-floor,
                      colour,material,family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
                  for(let j=1;j+1<part.length;j++){
                    if((area>0)===(ri===0))indices.push(off,off+j+1,off+j);
                    else indices.push(off,off+j,off+j+1);
                  }
                };
                const lower=divide(corners,split,false),plinth=([t,Y])=>Y-grade(t)-.84;
                paint(divide(lower,plinth,false),'#92948f',3);
                paint(divide(lower,plinth,true),'#c7b198',1);
                paint(divide(corners,split,true),null,surface);
                return;
              }
            }
            if((fursLower||llorente224Bands)&&!finish&&!reveal&&corners.every(v=>v.length===2)){
              const split=floor+style.storey;
              if(corners.some(([,Y])=>Y<split)){
                // Clip existing solid strips to their material fields, never cover a
                // recess or change its dimensions. Approximate low plinth follows grade.
                const grade=t=>y0+1.2+(y1-y0)*t;
                const divide=(rows,dist,positive)=>rows.flatMap((A,k)=>{
                  const B=rows[(k+1)%rows.length],da=dist(A),db=dist(B),out=[];
                  if(positive?da>=0:da<=0)out.push(A);
                  if((da<0&&db>0)||(da>0&&db<0)){
                    const f=da/(da-db);
                    out.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]);
                  }
                  return out;
                });
                const firstFloor=(p)=>p[1]-split,plinth=([t,Y])=>Y-grade(t)-.44;
                const lower=divide(corners,firstFloor,false),higher=divide(corners,firstFloor,true);
                const paint=(part,tint,material)=>{
                  if(part.length<3)return;
                  const signed=part.reduce((sum,A,k)=>{
                    const B=part[(k+1)%part.length];return sum+A[0]*B[1]-B[0]*A[1];
                  },0);
                  if(Math.abs(signed)<1e-8)return;
                  const off=positions.length/3,colour=tint?new Color(tint):wall;
                  for(const [t,Y] of part)
                    vertex(a[0]+dx*t,Y,a[1]+dz*t,t*bays,(Y-floor)/style.storey,t*len,Y-floor,
                      colour,material,family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
                  for(let j=1;j+1<part.length;j++){
                    if((area>0)===(ri===0))indices.push(off,off+j+1,off+j);
                    else indices.push(off,off+j,off+j+1);
                  }
                };
                if(llorente224Bands)paint(lower,'#ded9cc',0);
                else{paint(divide(lower,plinth,false),'#9d7163',0);paint(divide(lower,plinth,true),'#e1dbd0',7);}
                paint(higher,null,surface);
                return;
              }
            }
            if(perugaFinish&&!finish&&!reveal&&corners.every(v=>v.length===2)){
              const split=floor+style.storey;
              const paint=(part,tint,material)=>{
                if(part.length<3)return;
                const off=positions.length/3,colour=new Color(tint);
                for(const [t,y] of part)
                  vertex(a[0]+dx*t,y,a[1]+dz*t,t*bays,(y-floor)/style.storey,t*len,y-floor,
                    colour,material,family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
                for(let j=1;j+1<part.length;j++){
                  if((area>0)===(ri===0))indices.push(off,off+j+1,off+j);
                  else indices.push(off,off+j,off+j+1);
                }
              };
              const clip=upper=>corners.flatMap((A,k)=>{
                const B=corners[(k+1)%corners.length],result=[];
                if(upper?A[1]>=split:A[1]<=split)result.push(A);
                if((A[1]<split&&B[1]>split)||(A[1]>split&&B[1]<split))
                  result.push([A[0]+(B[0]-A[0])*(split-A[1])/(B[1]-A[1]),split]);
                return result;
              });
              if(corners.every(v=>v[1]<=split))paint(corners,'#dcd7cb',0);
              else if(corners.every(v=>v[1]>=split))paint(corners,'#af795e',1);
              else{paint(clip(false),'#dcd7cb',0);paint(clip(true),'#af795e',1);}
              return;
            }
            if(libertad&&!finish&&!reveal&&corners.every(v=>v.length===2)&&
              libertad68Bands(corners,floor+style.storey,(points,tint)=>quad(points,false,new Color(tint))))return;
            const jamb=reveal&&corners.every(([t])=>t===corners[0][0]);
            if(inmaculada||inmaculadaDolores&&(!reveal&&corners.every(v=>v.length===2)||wallOnly)){
              // Shared world-plane seam; split masonry/reveals, never drape a
              // panel over a window or change that bay's physical boundary.
              const cut=(above)=>{
                const keep=v=>above?v[1]>=materialBreak:v[1]<=materialBreak;
                const piece=[];
                for(let j=0;j<corners.length;j++){
                  const A=corners[j],B=corners[(j+1)%corners.length],inA=keep(A),inB=keep(B);
                  if(inA)piece.push(A);
                  if(inA!==inB&&A[1]!==materialBreak&&B[1]!==materialBreak){
                    const f=(materialBreak-A[1])/(B[1]-A[1]);
                    piece.push([A[0]+(B[0]-A[0])*f,materialBreak,(A[2]||0)+((B[2]||0)-(A[2]||0))*f]);
                  }
                }
                return piece;
              };
              const draw=(pts,upper)=>{
                if(pts.length<3)return;
                const off=positions.length/3,colour=(upper?inmaculadaRender:inmaculadaBrick);
                for(const [t,y,inset=0] of pts){
                  const mx=jamb?t*len+inset:t*len,my=reveal&&!jamb?inset:y-floor;
                  vertex(a[0]+dx*t-nx*inset,y,a[1]+dz*t-nz*inset,t*bays,(y-floor)/edgeStorey,mx,my,
                    inset>0?colour.clone().multiplyScalar(.62):colour,upper?0:1,reveal||wallOnly?-4:family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
                }
                for(let k=1;k+1<pts.length;k++){
                  if((area>0)===(ri===0))indices.push(off,off+k+1,off+k);
                  else indices.push(off,off+k,off+k+1);
                }
              };
              if(corners.every(v=>v[1]<=materialBreak))draw(corners,false);
              else if(corners.every(v=>v[1]>=materialBreak))draw(corners,true);
              else {draw(cut(false),false);draw(cut(true),true);}
              return;
            }
            const off=positions.length/3;
            const llorente224Lower=llorente224Bands&&!finish&&corners.every(v=>v[1]<=floor+style.storey+1e-8);
            const plasterSlot=llorente224Lower?0:algepsar5&&surface===0&&!reveal&&!finish&&!wallOnly&&corners.every(v=>v.length===2) ? -9 : surface;
            for(const [t,y,inset=0] of corners){
              // A return turns the material's metric axis into the wall. Sills
              // and soffits instead span bay width and depth, both in metres.
              const mx=jamb?t*len+inset:t*len,my=reveal&&!jamb?inset:y-floor;
              vertex(a[0]+dx*t-nx*inset,y,a[1]+dz*t-nz*inset,t*bays,(y-floor)/style.storey,mx,my,
                finish??(llorente224Lower?(inset>0?llorente224Plaster.clone().multiplyScalar(.62):llorente224Plaster):inset>0?edgeRecess:libertad28Tint||gomezFinish||llorente196Finish?edgeWall:wall),plasterSlot,reveal?-4:family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
          };
          // P4 lower facade only: do not compress the unresolved upper terrace
          // into the existing divergent roof heights. Keep the old upper
          // geometry and exact roof rim; replace only two documented openings.
          const lower13=!overview&&ri===0&&kind==='f'&&lo===0&&hi===1&&cover.rim&&!cover.cuts&&!cover.crest&&
            naMarcena13LowerTile(b,rings,fabric,i,roof,floor,bays,classes)?naMarcena13LowerPlan({viewer:'territory',a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,groundAt:heightAt,roofAt:(x,z)=>wallTop([x,z]),bottomOffset:1.2}):null;
          if(lower13){
            naMarcena13LowerApplied=true;
            for(const f of lower13.faces){
              const off=positions.length/3,colour=new Color(f.col);
              for(const [x,y,z] of f.points)vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
              for(let k=1;k+1<f.points.length;k++)indices.push(off,off+k+1,off+k);
            }
            const fullUpper=(cs,reveal)=>{
              if(cs.every(v=>v[1]>=lower13.cut)){quad(cs,reveal);return;}
              const clipped=naMarcena13UpperClip(cs,lower13.cut);if(clipped.length<3)return;
              const off=positions.length/3,jamb=reveal&&cs.every(v=>v[0]===cs[0][0]);
              for(const [t,Y,inset=0] of clipped){
                vertex(a[0]+dx*t-nx*inset,Y,a[1]+dz*t-nz*inset,t*bays,(Y-floor)/style.storey,
                  jamb?t*len+inset:t*len,reveal&&!jamb?inset:Y-floor,inset>0?recess:wall,surface,reveal?-4:family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              for(let k=1;k+1<clipped.length;k++)if((area>0)===(ri===0))indices.push(off,off+k+1,off+k);else indices.push(off,off+k,off+k+1);
            };
            const recessed=fine&&recessedBay({bay:0,family:style.family,portal:false,seed,left:0,right:1,groundLeft:y0+1.2,groundRight:y1+1.2,floor,storey:edgeStorey,topLeft:wallTop(p),topRight:wallTop(q),quad:fullUpper});
            if(recessed)openings+=recessed;
            else{
              const off=positions.length/3;corner(p,lower13.cut,0);corner(q,lower13.cut,1);corner(q,wallTop(q),1);corner(p,wallTop(p),0);
              if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);else indices.push(off,off+1,off+2,off,off+2,off+3);
            }
            const thickness=.16,innerP=[p[0]-nx*thickness,p[1]-nz*thickness],innerQ=[q[0]-nx*thickness,q[1]-nz*thickness];
            face([p,q,innerQ,innerP],[roof,roof,roof,roof],4,wall,-3);
            face([innerQ,innerP,innerP,innerQ],[roof,roof,cover.deck,cover.deck],0,wall,-3);
            continue;
          }
          const split=floor+edgeStorey;
          const r14Light=ramon14?new Color('#e0dbd0'):null;
          const r14Ground=ramon14?({baseL,baseR,head:oldHead,depth})=>{
            const west=lo===0,[L,R]=west?[.112,.329]:[.619,.896];
            const base=t=>baseL+(baseR-baseL)*(t-lo)/(hi-lo);
            const grade=t=>y0+1.2+(y1-y0)*t,mid=(L+R)*.5;
            const sill=grade(mid)+(west?.065:.76),head=Math.min(oldHead,grade(mid)+(west?2.16:2.24));
            const leaf=new Color(west?'#514239':'#42413c'),iron=west?null:new Color('#262625');
            const shade=r14Light.clone().multiplyScalar(.76);
            const emit=(pts,col=r14Light,turn=0)=>{
              const off=positions.length/3;
              for(const [t,Y,d=0] of pts){
                const [px,pz]=point(t);
                vertex(px-nx*d,Y,pz-nz*d,t*bays,(Y-floor)/edgeStorey,t*len+(turn===1?d:0),
                  turn===2?d:Y-floor,col,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const rect=(l,r,s,h,d=0,col=r14Light)=>emit([[l,s,d],[r,s,d],[r,h,d],[l,h,d]],col);
            const pier=(l,r)=>emit([[l,base(l)],[r,base(r)],[r,oldHead],[l,oldHead]]);
            pier(lo,L);pier(R,hi);
            emit([[L,base(L)],[R,base(R)],[R,sill],[L,sill]]);
            if(head<oldHead)rect(L,R,head,oldHead);
            if(depth){
              emit([[L,sill],[L,sill,depth],[L,head,depth],[L,head]],shade,1);
              emit([[R,sill,depth],[R,sill],[R,head],[R,head,depth]],shade,1);
              emit([[L,head],[L,head,depth],[R,head,depth],[R,head]],shade,2);
              emit([[L,sill],[R,sill],[R,sill,depth],[L,sill,depth]],shade,2);
            }
            // Single opaque leaflet/partition. Vertical grille marks share the
            // back plane, so no transparent opening or coplanar overlap.
            if(west)rect(L,R,sill,head,depth,leaf);
            else{
              const mid=(sill+head)*.5,half=.0075/len;
              const gap=(l,r)=>{
                rect(l,r,sill,mid-.009,depth,leaf);
                rect(l,r,mid-.009,mid+.009,depth,iron);
                rect(l,r,mid+.009,head,depth,leaf);
              };
              let last=L;
              for(const part of [.2,.4,.6,.8]){
                const t=L+(R-L)*part;
                gap(last,t-half);rect(t-half,t+half,sill,head,depth,iron);last=t+half;
              }
              gap(last,R);
            }
            return true;
          }:null;
          const r14Quad=ramon14?(pts,reveal)=>{
            if(reveal||pts.some(p=>p.length>2)||pts.every(p=>p[1]>=split))return quad(pts,reveal);
            // Partition the original plane at the model's existing storey.
            // Keep the upper attributes and positions, and suppress old
            // procedural lower lintels only on the replacement white strip.
            const [A,B,C,D]=pts;
            const low=pts.every(p=>p[1]<=split)?pts:[A,B,[C[0],split],[D[0],split]];
            const off=positions.length/3;
            for(const [t,Y] of low){
              const [px,pz]=point(t);
              vertex(px,Y,pz,t*bays,(Y-floor)/edgeStorey,t*len,Y-floor,
                r14Light,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
            if(low!==pts)quad([[A[0],split],[B[0],split],C,D],false);
          }:quad;
          // The central leaf crosses two procedural bays. Emit it once, as a
          // sealed backing, and retain the original upper bays in each cut.
          if(escola20&&lo===0){
            const grade=t=>y0+1.2+(y1-y0)*t;
            const plinthWall=-7,closed=-4;
            const timber=new Color('#6d5540'),back=new Color('#555650'),bars=new Color('#8e8879');
            const threshold=new Color('#aaa293'),side=wall.clone().multiplyScalar(.78);
            const draw=(pts,col=wall,cls=plinthWall,turn=0)=>{
              const off=positions.length/3;
              for(const [t,Y,d=0] of pts){
                const [px,pz]=point(t);
                vertex(px-nx*d,Y,pz-nz*d,t*bays,(Y-floor)/edgeStorey,t*len+(turn===1?d:0),
                  turn===2?d:Y-floor,col,surface,cls,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const solid=(l,r,s,h,col=wall,cls=plinthWall)=>draw([[l,s],[r,s],[r,h],[l,h]],col,cls);
            const bed=(l,r,h,col=wall,cls=plinthWall)=>draw([[l,grade(l)-1.2],[r,grade(r)-1.2],[r,h],[l,h]],col,cls);
            const inset=(l,r,s,h,d,col)=>draw([[l,s,d],[r,s,d],[r,h,d],[l,h,d]],col,closed);
            // Fractions encode order and approximate proportions, not surveyed dimensions.
            const openings=[[.154,.329,false],[.436,.567,true],[.671,.842,false]];
            let stop=0;
            for(const [L,R,door] of openings){
              const centre=(L+R)*.5,g=grade(centre),s=door?Math.max(grade(L),grade(R))+.035:g+.82,
                h=Math.min(split-.035,g+(door?2.16:1.93)),d=fine?(door?.23:.17):0;
              bed(stop,L,split);
              if(door){
                // Only the real threshold interrupts the stone expression; no step projects into the street.
                draw([[L,grade(L)-1.2],[R,grade(R)-1.2],[R,grade(R)],[L,grade(L)]]);
                draw([[L,grade(L)],[R,grade(R)],[R,s],[L,s]],threshold,closed);
              }else bed(L,R,s);
              solid(L,R,h,split);
              if(d){
                draw([[L,s],[L,s,d],[L,h,d],[L,h]],side,closed,1);
                draw([[R,s,d],[R,s],[R,h],[R,h,d]],side,closed,1);
                draw([[L,h],[L,h,d],[R,h,d],[R,h]],side,closed,2);
                draw([[L,s],[R,s],[R,s,d],[L,s,d]],door?threshold:side,closed,2);
              }
              if(door)inset(L,R,s,h,d,timber);
              else{
                // Opaque partition, including the grille marks; no panes or coplanar overlays.
                const mid=s+.59*(h-s),half=.010/len;
                const cell=(l,r)=>{
                  inset(l,r,s,mid-.010,d,back);
                  inset(l,r,mid-.010,mid+.010,d,bars);
                  inset(l,r,mid+.010,h,d,back);
                };
                let last=L;
                for(let k=1;k<=5;k++){
                  const t=L+(R-L)*k/6;
                  cell(last,t-half);inset(t-half,t+half,s,h,d,bars);last=t+half;
                }
                cell(last,R);
              }
              stop=R;
            }
            bed(stop,1,split);
          }
          const e20Quad=escola20?(corners,reveal)=>{
            if(reveal||corners.some(v=>v.length>2)||corners.every(v=>v[1]>=split))return quad(corners,reveal);
            // recessedBay keeps its exact existing upper-insert calls. Only
            // the contiguous strip bridging from old ground lintel is clipped.
            const [A,B,C,D]=corners;
            if(C[1]>split&&D[1]>split)quad([[A[0],split],[B[0],split],C,D],false);
          }:null;
          const e20Street=escola20&&!fine;
          if(e20Street){
            corner(p,split,lo);corner(q,split,hi);corner(q,visibleTop(q),hi);corner(p,visibleTop(p),lo);
            const off=positions.length/3-4;
            if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
          }
          const pair=ri===0&&i===arenalPair&&kind==='p'&&bays===1&&lo===0&&hi===1&&
            Math.min(wallTop(p),wallTop(q))>=split+edgeStorey*.92&&
            split-Math.max(y0,y1)-1.2>=1.6;
          // Catorce de Abril 57: the narrow barred ground-floor window beside the
          // pedestrian door. The opening is interpretative; reuse the stock plane.
          const side57=!overview&&fine&&ri===0&&i===1&&b.id==='cat-8541307YJ3984B_part2-0'&&
            height===9.4&&b.levels===3&&style.family===1&&storeys===3&&rings.length===1&&outer.length===5&&
            a[0]===8410.2&&a[1]===1010.3&&c[0]===8403.4&&c[1]===1006.2&&
            fronts?.[1]==='f'&&fabric?.[2]?.[0]===1&&fabric[2][1]===.625&&fabric[4]===1991&&
            !observedProfile&&!pitched&&!cover.cuts&&modes==='fp'&&kind==='p'&&lo===.5&&hi===1;
          let window57=false;
          const quad57=side57?(corners,reveal)=>{
            const [A,B,C,D]=corners;
            const doorRight=lo+(hi-lo)*openingBounds(1,2)[1];
            const grade=(y0+y1)*.5+1.2+(y1-y0)*.25;
            const doorSill=grade+(split-grade)*openingBounds(1,2)[2];
            if(window57||reveal||[A,B,C,D].some(v=>v.length!==2)||
              A[0]!==doorRight||D[0]!==doorRight||B[0]!==1||C[0]!==1||
              A[1]!==B[1]||C[1]!==D[1]||Math.abs(A[1]-doorSill)>1e-8||C[1]-A[1]<2)
              return quad(corners,reveal);
            window57=true;
            const l=.906,r=.978,sill=A[1]+(C[1]-A[1])*.29,head=A[1]+(C[1]-A[1])*.93,depth=.17;
            quad([[doorRight,A[1]],[1,A[1]],[1,sill],[doorRight,sill]],false);
            quad([[doorRight,head],[1,head],[1,C[1]],[doorRight,C[1]]],false);
            quad([[doorRight,sill],[l,sill],[l,head],[doorRight,head]],false);
            quad([[r,sill],[1,sill],[1,head],[r,head]],false);
            quad([[l,sill],[l,sill,depth],[l,head,depth],[l,head]],true);
            quad([[r,sill,depth],[r,sill],[r,head],[r,head,depth]],true);
            quad([[l,head],[l,head,depth],[r,head,depth],[r,head]],true);
            quad([[l,sill],[r,sill],[r,sill,depth],[l,sill,depth]],true);
            const aperture=openingBounds(1,1);
            const inset=(s,t,d,bar)=>{
              const off=positions.length/3,colour=bar?new Color('#403c37'):recess;
              for(const [u,Y,xv,yv] of [[s,sill,0,2],[t,sill,1,2],[t,head,1,3],[s,head,0,3]]){
                const [px,pz]=point(u);
                vertex(px-nx*d,Y,pz-nz*d,aperture[xv],1+aperture[yv],u*len,Y-floor,
                  colour,surface,bar?-4:1,bar?facadeCode:2+1024*obstruction);
              }
              if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            inset(l,r,depth,false);
            // Abstract the observed vertical grille, without tracing its count.
            for(const fraction of [.25,.5,.75]){
              const u=l+(r-l)*fraction,half=.0075/len;
              inset(u-half,u+half,.045,true);
            }
          }:quad;
          let oldHead157=null;
          const quad157=closedArch?(corners,reveal)=>{
            const [A,B,C,D]=corners;
            // Keep the identical coplanar strip, but stop the stock lower-bay
            // shader from repainting the old rectangular lintel above the arch.
            if(oldHead157===null||reveal||corners.some(v=>v.length!==2)||
              A[0]!==lo||B[0]!==hi||C[0]!==hi||D[0]!==lo||
              A[1]!==oldHead157||B[1]!==oldHead157||oldHead157>=split||Math.min(C[1],D[1])<=split)
              return quad57(corners,reveal);
            const off=positions.length/3;
            for(const [t,Y] of [A,B,[hi,split],[lo,split]]){
              const [px,pz]=point(t);
              vertex(px,Y,pz,t*bays,(Y-floor)/style.storey,t*len,Y-floor,wall,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
            return quad57([[lo,split],[hi,split],C,D],false);
          }:quad57;
          // Escola 13, this Rams-facing edge only: closed pedestrian door and
          // a separate barred window. The proportions are visual, not surveyed.
          const escola13=!overview&&ri===0&&i===5&&b.id==='cat-3457905YJ3935G_part1-0'&&
            height===6&&b.levels===2&&style.family===1&&storeys===2&&rings.length===1&&outer.length===7&&
            a[0]===3333.8&&a[1]===-570.4&&c[0]===3334.1&&c[1]===-566.3&&
            fabric?.[1]==='c/s/s/c/f/f/c'&&fabric?.[2]?.[0]===4&&fabric[2][1]===.625&&fabric[4]===1961&&
            !observedProfile&&!pitched&&!cover.cuts&&modes==='f'&&bays===1&&lo===0&&hi===1;
          const escolaGround=escola13?({baseL,baseR,head,depth})=>{
            // Retain the stock exterior plane, plinth/terrain and upper bay.
            // No photographed texels or grille pattern is used.
            const slope=baseR-baseL,grade=t=>baseL+1.2+slope*t,step=t=>baseL+slope*t;
            if(Math.abs(slope)>.65||depth!==.17||head<Math.max(grade(0),grade(1))+2.28)return false;
            const doorTop=grade(.23)+2.17,windowTop=grade(.60)+2.15;
            const parts=[
              {l:.116,r:.343,s:grade(.343)+.035,h:doorTop,tint:new Color('#544f46')},
              {l:.493,r:.744,s:grade(.619)+.76,h:windowTop,tint:new Color('#39403d'),bars:true},
            ];
            const iron=new Color('#6d6a5d'),jambTone=wall.clone().multiplyScalar(.77);
            const emit=(pts,col=wall,turn=0)=>{
              const off=positions.length/3;
              for(const [t,Y,d=0] of pts){
                const [px,pz]=point(t);
                vertex(px-nx*d,Y,pz-nz*d,t,(Y-floor)/edgeStorey,t*len+(turn===1?d:0),turn===2?d:Y-floor,
                  col,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const rect=(l,r,s,h,d=0,col=wall)=>emit([[l,s,d],[r,s,d],[r,h,d],[l,h,d]],col);
            const solid=(l,r,t)=>emit([[l,step(l)],[r,step(r)],[r,t],[l,t]]);
            let stop=0;
            for(const {l,r,s,h,tint,bars} of parts){
              solid(stop,l,head);solid(l,r,s);rect(l,r,h,head);
              rect(l,r,s,h,depth,tint);
              emit([[l,s],[l,s,depth],[l,h,depth],[l,h]],jambTone,1);
              emit([[r,s,depth],[r,s],[r,h],[r,h,depth]],jambTone,1);
              emit([[l,h],[l,h,depth],[r,h,depth],[r,h]],jambTone,2);
              emit([[l,s],[r,s],[r,s,depth],[l,s,depth]],jambTone,2);
              if(bars){
                // Abstract the observed iron grille, not its exact count/scrollwork.
                const left=l+.045/len,right=r-.045/len,half=.012/len,d=.055;
                let x0=left;
                const band=(a,b)=>{for(const t of [.29,.74]){
                  const y=s+t*(h-s);
                  rect(a,b,y-.012,y+.012,d,iron);
                }};
                for(let k=0;k<5;k++){
                  const x=left+(right-left)*(k+.5)/5;
                  band(x0,x-half);rect(x-half,x+half,s+.04,h-.04,d,iron);
                  x0=x+half;
                }
                band(x0,right);
              }
              stop=r;
            }
            solid(stop,1,head);
            return true;
          }:null;
          const escolaGrade=(y0+y1)*.5+1.2;
          const escolaHead=escola13?escolaGrade+(split-escolaGrade)*openingBounds(1,3)[3]:0;
          const escolaStreet=!fine&&escolaGround?.({baseL:y0,baseR:y1,head:escolaHead,depth:.17});
          if(escolaStreet)quad([[lo,escolaHead],[hi,escolaHead],[hi,wallTop(q)],[lo,wallTop(p)]],false);
          let vives64Head=null;
          const localVives64=vives64&&fine&&(lo===0&&hi===.5&&kind==='f'||lo===.5&&hi===1&&kind==='p');
          const drawVives64=localVives64?(corners,tint=wall,turn=0,material=surface)=>{
            if(corners.length<3)return;
            const signed=corners.reduce((sum,A,k)=>{
              const B=corners[(k+1)%corners.length];return sum+A[0]*B[1]-B[0]*A[1];
            },0);
            if(Math.abs(signed)<1e-8&&turn===0)return;
            const off=positions.length/3,stone=material===3?1.45:1;
            for(const [t,Y,d=0] of corners){
              const [x,z]=point(t);
              vertex(x-nx*d,Y,z-nz*d,t*bays,(Y-floor)/style.storey,stone*(t*len+(turn===1?d:0)),stone*(turn===2?d:Y-floor),
                tint,material,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            for(let k=1;k+1<corners.length;k++){
              if(area>0)indices.push(off,off+k+1,off+k);
              else indices.push(off,off+k,off+k+1);
            }
          }:null;
          const vives64Ground=drawVives64?({left,right,baseL,baseR,sill,head,depth})=>{
            // Reuse the stock door/window dimensions in the observed order.
            const door=left===0,[L,R]=openingBounds(style.family,door?2:3);
            const l=left+(right-left)*L,r=left+(right-left)*R;
            const rect=(l,r,s,h,d=0,tint=wall,material=surface)=>drawVives64([[l,s,d],[r,s,d],[r,h,d],[l,h,d]],tint,0,material);
            const side=wall.clone().multiplyScalar(.77);
            const ground=t=>y0+1.2+(y1-y0)*t;
            const grade=t=>ground(t)+.57;
            const stoneTint=new Color('#b7b1a6');
            function splitPlinth(corners){
              const clip=lower=>corners.flatMap((A,k)=>{
                const B=corners[(k+1)%corners.length],da=A[1]-grade(A[0]),db=B[1]-grade(B[0]);
                const pts=(lower?da<=0:da>=0)?[A]:[];
                if((da<0&&db>0)||(da>0&&db<0)){const f=da/(da-db);pts.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]);}
                return pts;
              });
              drawVives64(clip(true),stoneTint,0,3);
              drawVives64(clip(false));
            }
            const base=t=>baseL+(baseR-baseL)*(t-left)/(right-left);
            const bottom=(a,b)=>[[a,base(a)],[b,base(b)],[b,sill],[a,sill]];
            const strip=(a,b)=>[[a,sill],[b,sill],[b,head],[a,head]];
            // Keep the existing stone cue, interrupted only at the door.
            // Neither the stock grade nor the actual opening plane is moved.
            if(door){
              splitPlinth(bottom(left,l));drawVives64(bottom(l,r));splitPlinth(bottom(r,right));
            }else splitPlinth(bottom(left,right));
            splitPlinth(strip(left,l));splitPlinth(strip(r,right));
            if(door){
              // Recessed, light and opaque. The thin seam denotes the closure,
              // not a new decorative surround or a documented hardware detail.
              const u=l+.032/len,v=r-.032/len,h=head-.037;
              const border=new Color('#918d81'),leaf=new Color('#f5f1e7');
              rect(l,u,sill,head,depth,border);rect(v,r,sill,head,depth,border);
              rect(u,v,h,head,depth,border);rect(u,v,sill,h,depth,leaf);
            }else rect(l,r,sill,head,depth,new Color('#71716b'));
            drawVives64([[l,sill],[l,sill,depth],[l,head,depth],[l,head]],side,1);
            drawVives64([[r,sill,depth],[r,sill],[r,head],[r,head,depth]],side,1);
            drawVives64([[l,head],[l,head,depth],[r,head,depth],[r,head]],side,2);
            drawVives64([[l,sill],[r,sill],[r,sill,depth],[l,sill,depth]],side,2);
            if(!door){
              const grille=new Color('#6d675d'),u=l+.06/len,v=r-.06/len,h=.012/len;
              for(let j=0;j<4;j++){
                const x=u+(v-u)*(j+.5)/4;
                rect(x-h,x+h,sill+.04,head-.04,.05,grille);
              }
            }
            vives64Head=head;return true;
          }:null;
          const vives64Quad=drawVives64?(corners,reveal)=>{
            const [A,B,C,D]=corners;
            if(vives64Head===null||reveal||corners.some(v=>v.length!==2)||
              A[0]!==lo||B[0]!==hi||C[0]!==hi||D[0]!==lo||
              A[1]!==vives64Head||B[1]!==vives64Head||vives64Head>=split||Math.min(C[1],D[1])<=split)
              return quad157(corners,reveal);
            // Do not repaint the previous opening with the stock shader.
            drawVives64([A,B,[hi,split],[lo,split]]);
            return quad157([[lo,split],[hi,split],C,D],false);
          }:quad157;
          let octubreHead=null,octubreWall=null;
          const octubreGround=octubre60?({baseL,baseR,head,depth})=>{
            // These are interpretive proportions, not photo-derived measurements.
            // Reuse the stock reveal depths and leave the upper stock byte for byte.
            const j=Math.round(lo*bays),shop=j===1;
            const [l,r]=j===0?[.112,.232]:shop?[.358,.642]:[.784,.912];
            const base=t=>baseL+(baseR-baseL)*(t-lo)/(hi-lo);
            const sill=base((l+r)*.5)+1.2+(shop?.57:.084),h=head-(shop?.14:.03);
            const side=wall.clone().multiplyScalar(.77);
            const leaf=new Color(j===0?'#687571':shop?'#6d7f85':'#d8dbd4');
            const border=new Color(j===0?'#a2aaa0':shop?'#9b9f94':'#acb0a7');
            const plinth=shop?new Color('#d0c8b7'):wall;
            const emit=(pts,col=wall,turn=0,paint=-4)=>{
              const off=positions.length/3;
              for(const [t,Y,d=0] of pts){
                const [px,pz]=point(t);
                vertex(px-nx*d,Y,pz-nz*d,t*bays,(Y-floor)/edgeStorey,t*len+(turn===1?d:0),
                  turn===2?d:Y-floor,col,surface,paint,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const rect=(L,R,s,t,d=0,col=wall)=>emit([[L,s,d],[R,s,d],[R,t,d],[L,t,d]],col);
            const pier=(L,R)=>emit([[L,base(L)],[R,base(R)],[R,head],[L,head]]);
            pier(lo,l);pier(r,hi);
            emit([[l,base(l)],[r,base(r)],[r,sill],[l,sill]],plinth);
            rect(l,r,h,head);
            emit([[l,sill],[l,sill,depth],[l,h,depth],[l,h]],side,1);
            emit([[r,sill,depth],[r,sill],[r,h],[r,h,depth]],side,1);
            emit([[l,h],[l,h,depth],[r,h,depth],[r,h]],side,2);
            emit([[l,sill],[r,sill],[r,sill,depth],[l,sill,depth]],side,2);
            // Partition the back plane: opaque joinery, no interior, no decal.
            const trim=(shop?.052:.041)/len,u=l+trim,v=r-trim;
            rect(l,u,sill,h,depth,border);rect(v,r,sill,h,depth,border);
            rect(u,v,sill,sill+.046,depth,border);rect(u,v,h-.042,h,depth,border);
            rect(u,v,sill+.046,h-.042,depth,leaf);
            octubreHead=head;octubreWall=pts=>emit(pts,wall,0,-1);
            if(shop)noPortalFrame={ [i]:entrance };
            return true;
          }:null;
          const fittedGround=(catorce59||segorbe90||arenal74||segorbe96||cendoya160||gomez73)?({baseL,baseR,head,depth})=>{
            // Interpret the three documented roles without surveying widths.
            // Partition the real frontage and three opaque recess backs.
            const first=lo===0,grade=t=>y0+1.2+(y1-y0)*t;
            // Sogorb NO→SE: door, barred window, door, barred window.
            // Arenal keeps two sealed fittings; do not infer a separate upper light.
            const closures=gomez73?(first?[]:[[.537,.715,'door'],[.782,.935,'window']]):
              cendoya160?(first?[[.078,.447,'wood']]:[[.53,.738,'window'],[.81,.936,'wood']]):
              segorbe96?(first?[[.117,.365,'gate']]:[[.652,.875,'window']]):
              arenal74?(first?[[.104,.255,'door']]:[[.51,.949,'panel']]):
              segorbe90?(first?[[.074,.211,'door'],[.323,.451,'window']]:
                [[.565,.702,'door'],[.814,.942,'window']]):
                first?[[.092,.442,'roller']]:[[.512,.655,'door'],[.76,.91,'window']];
            const plinth=new Color(segorbe90?'#a29a8c':'#80786d'),reveal=wall.clone().multiplyScalar(.77);
            const emit=(pts,col=wall,turn=0,paint=-1,mat=surface,shutter=false)=>{
              if(pts.length<3)return;
              const signed=pts.reduce((sum,A,k)=>{
                const B=pts[(k+1)%pts.length];return sum+A[0]*B[1]-B[0]*A[1];
              },0);
              if(Math.abs(signed)<1e-8&&!turn)return;
              const off=positions.length/3,scale=mat===3?1.45:1;
              const tex=shutter?openingBounds(1,3):null;
              for(const [k,[t,Y,d=0]] of pts.entries()){
                const [px,pz]=point(t);
                const U=tex?tex[k===1||k===2?1:0]:t*bays,V=tex?tex[k>=2?3:2]:(Y-floor)/edgeStorey;
                vertex(px-nx*d,Y,pz-nz*d,U,V,scale*(t*len+(turn===1?d:0)),
                  scale*(turn===2?d:Y-floor),col,mat,paint,shutter?9+1024*obstruction:facadeCode,
                  y0+1.2-floor,(y1-y0)/bays);
              }
              for(let k=1;k+1<pts.length;k++){
                if(area>0)indices.push(off,off+k+1,off+k);
                else indices.push(off,off+k,off+k+1);
              }
            };
            const rect=(l,r,s,h,d,col,turn=0,paint=-4,mat=surface,shutter=false)=>
              emit([[l,s,d],[r,s,d],[r,h,d],[l,h,d]],col,turn,paint,mat,shutter);
            const stone=([t,Y])=>Y-grade(t)-(segorbe90?.55:.48);
            const masonry=(p,keepPlinth)=>{
              if(!keepPlinth){emit(p);return;}
              // Existing opaque masonry class preserves the stock plinth wash.
              if(arenal74||segorbe96||cendoya160||gomez73){emit(p,wall,0,-7);return;}
              const clip=lower=>p.flatMap((A,k)=>{
                const B=p[(k+1)%p.length],da=stone(A),db=stone(B),out=(lower?da<=0:da>=0)?[A]:[];
                if((da<0&&db>0)||(da>0&&db<0)){const f=da/(da-db);out.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]);}
                return out;
              });
              emit(clip(true),plinth,0,-4,3);
              emit(clip(false));
            };
            const base=t=>baseL+(baseR-baseL)*(t-lo)/(hi-lo);
            const pier=(l,r)=>masonry([[l,base(l)],[r,base(r)],[r,head],[l,head]],true);
            let stop=lo;
            for(const [l,r,role] of closures){
              const glass=role==='window',roller=role==='roller',g=grade((l+r)*.5);
              const sill=g+(glass?(gomez73?.67:cendoya160?1.19:segorbe96?.84:.73):.085),
                h=Math.min(head-.035,g+(gomez73?(glass?1.69:2.03):cendoya160?(glass?1.82:first?2.42:2.08):roller?2.12:glass?(segorbe96?2.04:1.92):2.08));
              const back=(glass||roller) ? .17 : depth,trim=.037/len,L=l+trim,R=r-trim;
              const panel=role==='panel';
              const border=new Color(gomez73?(glass?'#c9c4b8':'#dbd6ca'):cendoya160?(glass?'#66594b':'#584332'):segorbe96?(glass?'#c5c3b9':'#dedbd0'):arenal74?(panel?'#596873':'#a2a19a'):segorbe90?(glass?'#6c685b':'#665b4c'):glass?'#827c71':roller?'#8a8477':'#795e4b');
              const leaf=new Color(gomez73?(glass?'#d3d0cb':'#c6c2b6'):cendoya160?(glass?'#7e7567':'#8c6b4c'):segorbe96?(glass?'#a19f96':'#bcb9ae'):arenal74?(panel?'#86939b':'#c3c4bb'):segorbe90?(glass?'#858178':'#7c6d59'):glass?'#77766d':roller?'#8d8276':'#9a7359');
              pier(stop,l);
              masonry([[l,base(l)],[r,base(r)],[r,sill],[l,sill]],glass);
              emit([[l,h],[r,h],[r,head],[l,head]]);
              emit([[l,sill],[l,sill,back],[l,h,back],[l,h]],reveal,1,-4);
              emit([[r,sill,back],[r,sill],[r,h],[r,h,back]],reveal,1,-4);
              emit([[l,h],[l,h,back],[r,h,back],[r,h]],reveal,2,-4);
              emit([[l,sill],[r,sill],[r,sill,back],[l,sill,back]],reveal,2,-4);
              const frame=(u,v,s,t)=>rect(u,v,s,t,back,border,0,(segorbe90||arenal74||segorbe96||cendoya160||gomez73)?-6:-4,(segorbe90||arenal74||segorbe96||cendoya160||gomez73)?8:surface);
              frame(l,L,sill,h);frame(R,r,sill,h);
              frame(L,R,sill,sill+.04);frame(L,R,h-.04,h);
              if(roller)rect(L,R,sill+.04,h-.04,back,leaf,0,7,2,true);
              // Solid fitted closure: no scanned brick/plaster, no optical pane.
              else if(panel){
                const mid=(L+R)*.5,half=.008/len;
                rect(L,mid-half,sill+.04,h-.04,back,leaf,0,-6,8);
                rect(mid-half,mid+half,sill+.04,h-.04,back,border,0,-6,8);
                rect(mid+half,R,sill+.04,h-.04,back,leaf,0,-6,8);
              }else if(role==='wood'){
                // Closed opaque wood hue with simple joints, not a copied image
                // or a measured count of boards. Partition the back plane.
                const half=.009/len;
                let x=L;
                for(const f of first?[.2,.4,.6,.8]:[.25,.5,.75]){
                  const t=L+(R-L)*f;
                  rect(x,t-half,sill+.04,h-.04,back,leaf,0,-6,8);
                  rect(t-half,t+half,sill+.04,h-.04,back,border,0,-6,8);
                  x=t+half;
                }
                rect(x,R,sill+.04,h-.04,back,leaf,0,-6,8);
              }else if(role==='gate'){
                // Partition the opaque backing; a few pale strokes suggest the
                // documented grille without tracing it or exposing an interior.
                const half=.011/len;
                let x=L;
                for(const f of [.2,.4,.6,.8]){
                  const t=L+(R-L)*f;
                  rect(x,t-half,sill+.04,h-.04,back,leaf,0,-6,8);
                  rect(t-half,t+half,sill+.04,h-.04,back,border,0,-6,8);
                  x=t+half;
                }
                rect(x,R,sill+.04,h-.04,back,leaf,0,-6,8);
              }else rect(L,R,sill+.04,h-.04,back,leaf,0,-6,8);
              // Gomez Ferrer 73 has an opaque pale closure in the August 2022 view.
              // Do not carry the earlier grille into the newer frontage.
              if(glass&&!gomez73){
                // Abstract the observed bars, not their measured count.
                const bar=new Color(segorbe96?'#d4d2c8':'#423d35'),half=.014/len;
                if(cendoya160){
                  // The observed interposed opening is a raised horizontal
                  // window. Indicate the horizontal bars without tracing them.
                  for(const f of [.33,.67]){
                    const y=sill+.04+(h-sill-.08)*f;
                    rect(L,R,y-.013,y+.013,.047,bar,0,-6,8);
                  }
                }
                for(const f of (cendoya160?[]:[.22,.5,.78])){
                  const t=L+(R-L)*f;
                  if(segorbe90){
                    // Hint the observed diagonal, no traced pattern or bar count.
                    const slant=(R-L)*.12,s=sill+.055,k=h-.055,d=.047;
                    emit([[t-half-slant,s,d],[t+half-slant,s,d],[t+half+slant,k,d],[t-half+slant,k,d]],bar,0,-6,8);
                  }else rect(t-half,t+half,sill+.055,h-.055,.047,bar,0,-6,8);
                }
              }
              stop=r;
            }
            pier(stop,hi);
            // Share the established seam: do not leave a painted legacy lintel.
            octubreHead=head;octubreWall=pts=>emit(pts);
            if(!first)noPortalFrame={ [i]:entrance };
            return true;
          }:null;
          const octubreQuad=(octubre60||catorce59||segorbe90||arenal74||segorbe96||cendoya160||gomez73)?(corners,reveal)=>{
            const [A,B,C,D]=corners;
            if(!octubreWall||reveal||corners.some(v=>v.length!==2)||
              A[0]!==lo||B[0]!==hi||C[0]!==hi||D[0]!==lo||
              A[1]!==octubreHead||B[1]!==octubreHead||octubreHead>=split)
              return vives64Quad(corners,reveal);
            // The one-storey Sogorb front ends at its original stock eave.
            if(segorbe90&&Math.max(C[1],D[1])<=split+.000001)return octubreWall(corners);
            if(Math.min(C[1],D[1])<=split)return vives64Quad(corners,reveal);
            // The first stock strip still contains the old ground lintel graphic.
            // Keep the same wall surface and UV, but no ground joinery on this strip.
            octubreWall([A,B,[hi,split],[lo,split]]);
            return vives64Quad([[lo,split],[hi,split],C,D],false);
          }:vives64Quad;
          const casalBay=casal3&&lo===.4&&hi===.6&&kind==='p';
          const casalGrade=t=>y0+1.2+(y1-y0)*t;
          const casalGate=(baseL,baseR,sill,head,depth)=>{
            // Keep the stock boundary and reveal depth. The dark opaque back
            // and its iron strips partition a plane, so no duplicate surface.
            const L=.411,R=.545,back=new Color('#4d4942'),iron=new Color('#252b2b'),
              jambTone=wall.clone().multiplyScalar(.77);
            const emit=(pts,col=wall,turn=0)=>{
              const off=positions.length/3;
              for(const [t,Y,d=0] of pts){
                const [px,pz]=point(t);
                vertex(px-nx*d,Y,pz-nz*d,t*bays,(Y-floor)/edgeStorey,t*len+(turn===1?d:0),turn===2?d:Y-floor,
                  col,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              if(area>0)indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const rect=(l,r,s,h,d=0,col=wall)=>emit([[l,s,d],[r,s,d],[r,h,d],[l,h,d]],col);
            emit([[lo,baseL],[hi,baseR],[hi,sill],[lo,sill]]);
            rect(lo,L,sill,head);rect(R,hi,sill,head);
            if(depth){
              emit([[L,sill],[L,sill,depth],[L,head,depth],[L,head]],jambTone,1);
              emit([[R,sill,depth],[R,sill],[R,head],[R,head,depth]],jambTone,1);
              emit([[L,head],[L,head,depth],[R,head,depth],[R,head]],jambTone,2);
              emit([[L,sill],[R,sill],[R,sill,depth],[L,sill,depth]],jambTone,2);
            }
            const n=7,bar=.013/len,cross=sill+.38*(head-sill);
            let edge=L;
            const gap=(l,r)=>{
              rect(l,r,sill,cross-.018,depth,back);
              rect(l,r,cross-.018,cross+.018,depth,iron);
              rect(l,r,cross+.018,head,depth,back);
            };
            for(let k=0;k<n;k++){
              const t=L+(R-L)*(k+.5)/n;
              gap(edge,t-bar);rect(t-bar,t+bar,sill,head,depth,iron);edge=t+bar;
            }
            gap(edge,R);
          };
          const casalGround=casalBay?({left,right,baseL,baseR,sill,head,depth})=>{
            if(left!==lo||right!==hi||depth!==.27||head-sill<2.2)return false;
            casalGate(baseL,baseR,sill,head,depth);return true;
          }:null;
          const casalStreet=casalBay&&!fine;
          if(casalStreet){
            const grade=(casalGrade(lo)+casalGrade(hi))*.5,usable=split-grade,
              [, ,s,h]=openingBounds(style.family,2),sill=grade+usable*s,head=grade+usable*h;
            casalGate(casalGrade(lo)-1.2,casalGrade(hi)-1.2,sill,head,0);
            quad([[lo,head],[hi,head],[hi,visibleTop(q)],[lo,visibleTop(p)]],false);
          }
          const r14Street=ramon14&&!fine;
          if(r14Street){
            const baseL=y0+(y1-y0)*lo,baseR=y0+(y1-y0)*hi;
            r14Ground({baseL,baseR,head:split,depth:0});
            quad([[lo,split],[hi,split],[hi,visibleTop(q)],[lo,visibleTop(p)]],false);
          }
          const recessed=!closed53&&!murSantaAnna7Garage&&!joseLerma1&&!arenal126&&!llorente226&&!albenizCorner&&fine&&(kind==='f'||kind==='p')&&Math.abs((hi-lo)*bays-1)<.00001&&recessedBay({
            bay:Math.round(lo*bays),family:style.family,portal:localVives64?kind==='f':kind==='p',domestic:style.domestic,seed,left:lo,right:hi,
            groundLeft:y0+1.2+(y1-y0)*lo,groundRight:y0+1.2+(y1-y0)*hi,
            floor,storey:edgeStorey,topLeft:pair||inmaculadaDolores?split:visibleTop(p),topRight:pair||inmaculadaDolores?split:visibleTop(q),quad:e20Quad??(ramon14?r14Quad:octubreQuad),
            groundInsert:escola20?()=>true:closedArch?args=>{const accepted=closedArch(args);if(accepted)oldHead157=args.head;return accepted;}:escolaGround??vives64Ground??casalGround??octubreGround??r14Ground??fittedGround??undefined});
          if(recessed)openings+=recessed+Number(window57)+Number((((catorce59||cendoya160)&&lo===.5)||segorbe90)&&octubreHead!==null);
          else if(!closed53&&banys3Return)quad([[lo,y0+(y1-y0)*lo],[hi,y0+(y1-y0)*hi],
            [hi,visibleTop(q)],[lo,visibleTop(p)]],false);
          else if(!closed53&&(inmaculada||perugaFinish||inmaculadaDolores||fursLower||llorente224Bands))quad([[lo,y0+(y1-y0)*lo],[hi,y0+(y1-y0)*hi],[hi,inmaculadaDolores?split:wallTop(q)],[lo,inmaculadaDolores?split:wallTop(p)]],false);
          else if(!murSantaAnna7Garage&&!joseLerma1&&!arenal126&&!llorente226&&!albenizCorner&&!escolaStreet&&!casalStreet&&!r14Street&&!e20Street&&!closed53&&(!libertad||!libertad68Bands(
            [[lo,y0+(y1-y0)*lo],[hi,y0+(y1-y0)*hi],[hi,wallTop(q)],[lo,wallTop(p)]],
            floor+style.storey,(points,tint)=>quad(points,false,new Color(tint))))){
            corner(p,y0+(y1-y0)*lo,lo);corner(q,y0+(y1-y0)*hi,hi);corner(q,pair?split:visibleTop(q),hi);corner(p,pair?split:visibleTop(p),lo);
            if((area>0)===(ri===0))indices.push(start,start+2,start+1,start,start+3,start+2);
            else indices.push(start,start+1,start+2,start,start+2,start+3);
          }
          if(inmaculadaDolores){
            // The public front has two upper rows without balconies. Keep the
            // original ground bay and entry; upper spacing remains illustrative.
            const uEar=wallTop(p),[U,V,S,H]=openingBounds(style.family,1),col=(7-seed%4)%4;
            const cutFrom=Math.round(lo*bays),cutTo=Math.round(hi*bays);
            for(const [Y0,Y1] of [[split,materialBreak],[materialBreak,uEar]]){
              for(let j=cutFrom;j<cutTo;j++){
                const l=j/bays,r=(j+1)/bays,L=(j+U)/bays,R=(j+V)/bays,
                  s=Y0+(Y1-Y0)*S,h=Y0+(Y1-Y0)*H,d=fine?.17:0;
                const wall=(pts,reveal=false)=>quad(pts,reveal,null,true);
                const rect=(l,s,r,h)=>wall([[l,s],[r,s],[r,h],[l,h]]);
                rect(l,Y0,r,s);rect(l,s,L,h);rect(R,s,r,h);rect(l,h,r,Y1);
                if(fine){
                  wall([[L,s],[L,s,d],[L,h,d],[L,h]],true);
                  wall([[R,s,d],[R,s],[R,h],[R,h,d]],true);
                  wall([[L,h],[L,h,d],[R,h,d],[R,h]],true);
                  wall([[L,s],[R,s],[R,s,d],[L,s,d]],true);
                }
                // Reuse ordinary upper flat joinery, never a balcony texture.
                const off=positions.length/3,back=new Color('#798079');
                for(const [t,y,u,v] of [[L,s,U,S],[R,s,V,S],[R,h,V,H],[L,h,U,H]])
                  vertex(a[0]+dx*t-nx*d,y,a[1]+dz*t-nz*d,col+u,1+v,t*len,y-floor,back,0,style.family+6,facadeCode);
                if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);
                else indices.push(off,off+1,off+2,off,off+2,off+3);
                if(fine)openings++;
              }
            }
            doloresUpper=true;
          }
          if(oneLevel&&Math.min(wallTop(p)-visibleTop(p),wallTop(q)-visibleTop(q))>.001){
            const cap=positions.length/3;
            corner(p,visibleTop(p),lo,true);corner(q,visibleTop(q),hi,true);
            corner(q,wallTop(q),hi,true);corner(p,wallTop(p),lo,true);
            if((area>0)===(ri===0))indices.push(cap,cap+2,cap+1,cap,cap+3,cap+2);
            else indices.push(cap,cap+1,cap+2,cap,cap+2,cap+3);
          }
          if(lintel!==Infinity&&Math.max(capAt(p),capAt(q))>lintel+.001){
            // Neutral upper wall above the existing procedural bays: do not infer new floors or openings.
            const cap=positions.length/3;
            corner(p,wallTop(p),lo,true);corner(q,wallTop(q),hi,true);
            corner(q,capAt(q),hi,true);corner(p,capAt(p),lo,true);
            const reverse=(area>0)===(ri===0);
            if(capAt(q)>lintel)indices.push(cap,cap+(reverse?2:1),cap+(reverse?1:2));
            if(capAt(p)>lintel)indices.push(cap,cap+(reverse?3:2),cap+(reverse?2:3));
          }
          if(libertad28){
            // Preserve each stock wall and split only the added shell at the measured crest.
            const ts=[0,...libertad28.cuts(p,q),1];
            for(let k=1;k<ts.length;k++){
              const l=lo+(hi-lo)*ts[k-1],r=lo+(hi-lo)*ts[k],u=point(l),v=point(r),cap=positions.length/3;
              corner(u,wallTop(u),l,true);corner(v,wallTop(v),r,true);
              corner(v,libertad28.at(v),r,true);corner(u,libertad28.at(u),l,true);
              if((area>0)===(ri===0))indices.push(cap,cap+2,cap+1,cap,cap+3,cap+2);
              else indices.push(cap,cap+1,cap+2,cap,cap+2,cap+3);
            }
          }
          if(extensionTop!==null||upperPlane){
            const cap=positions.length/3;
            corner(p,wallTop(p),lo,true);corner(q,wallTop(q),hi,true);
            corner(q,upperPlane?upperPlane.at(q):extensionTop,hi,true);corner(p,upperPlane?upperPlane.at(p):extensionTop,lo,true);
            if((area>0)===(ri===0))indices.push(cap,cap+2,cap+1,cap,cap+3,cap+2);
            else indices.push(cap,cap+1,cap+2,cap,cap+2,cap+3);
          }
          if(libertad22)libertad22Upper(libertad22,p,q,wallTop(p),wallTop(q),ps=>{
            const off=positions.length/3;
            for(const [P,Y,t] of ps)corner(P,Y,lo+(hi-lo)*t,true);
            for(let k=1;k+1<ps.length;k++)if((area>0)===(ri===0))indices.push(off,off+k+1,off+k);else indices.push(off,off+k,off+k+1);
          });
          if(catorce51Roof){
            // Split only the new blind upper shell at the measured ridge.
            const cuts=[0,...catorce51Roof.cuts(p,q),1];
            for(let k=1;k<cuts.length;k++){
              const L=lo+(hi-lo)*cuts[k-1],R=lo+(hi-lo)*cuts[k],P=point(L),Q=point(R),cap=positions.length/3;
              corner(P,wallTop(P),L,true);corner(Q,wallTop(Q),R,true);
              corner(Q,catorce51Roof.at(Q),R,true);corner(P,catorce51Roof.at(P),L,true);
              if((area>0)===(ri===0))indices.push(cap,cap+2,cap+1,cap,cap+3,cap+2);
              else indices.push(cap,cap+1,cap+2,cap,cap+2,cap+3);
            }
          }
          if(arenalMass){
            // Retain every existing lower-wall bay and add only a neutral shell.
            const cap=positions.length/3;
            corner(p,wallTop(p),lo,true);corner(q,wallTop(q),hi,true);
            corner(q,arenalMass.top,hi,true);corner(p,arenalMass.top,lo,true);
            if((area>0)===(ri===0))indices.push(cap,cap+2,cap+1,cap,cap+3,cap+2);
            else indices.push(cap,cap+1,cap+2,cap,cap+2,cap+3);
          }
          if(octubrePlane){
            // Only a neutral upper shell reaches the measured shallow plane.
            const cap=positions.length/3;
            corner(p,wallTop(p),lo,true);corner(q,wallTop(q),hi,true);
            corner(q,octubrePlane.at(q),hi,true);corner(p,octubrePlane.at(p),lo,true);
            if((area>0)===(ri===0))indices.push(cap,cap+2,cap+1,cap,cap+3,cap+2);
            else indices.push(cap,cap+1,cap+2,cap,cap+2,cap+3);
          }
          if(pair){
            // Preserve the total stock aperture width over two equal bays,
            // suppress the original central shader window only above the seam.
            const [u,v,sill,head]=openingBounds(style.family,1),mid=split+(sill+head)*edgeStorey*.5;
            const size=Math.min((head-sill)*edgeStorey,(v-u)*len*.56),y=mid-size*.5,h=mid+size*.5,depth=.17;
            // The documented windows have closed roller shutters. Map just
            // the stock opaque joinery insert to each physical recess back.
            // Class 7 + local seed 9 selects the unglazed family-1 shutter
            // (variant 7). Neutral grade keeps the insert's UV bay unchanged.
            const shutterUV=openingBounds(1,3),shutterFinish=new Color('#4a5550');
            const shutterCode=9+1024*obstruction;
            const emit=(points,kind='wall')=>{
              const off=positions.length/3,jamb=kind==='jamb';
              for(const [t,Y,d=0] of points){
                const mx=jamb?t*len+d:t*len,my=kind==='lip'?d:Y-floor;
                vertex(a[0]+dx*t-nx*d,Y,a[1]+dz*t-nz*d,t,(Y-floor)/edgeStorey,mx,my,
                  kind==='wall'?wall:recess,surface,-4,facadeCode,y0+1.2-floor,y1-y0);
              }
              if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const shutter=(l,r)=>{
              const off=positions.length/3,[u0,u1,v0,v1]=shutterUV;
              for(const [t,Y,U,V] of [[l,y,u0,v0],[r,y,u1,v0],[r,h,u1,v1],[l,h,u0,v1]]){
                vertex(a[0]+dx*t-nx*depth,Y,a[1]+dz*t-nz*depth,U,V,t*len,Y-floor,
                  shutterFinish,2,7,shutterCode);
              }
              if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);
              else indices.push(off,off+1,off+2,off,off+2,off+3);
            };
            const strip=(l,r,b0,b1,t0,t1)=>emit([[l,b0],[r,b1],[r,t1],[l,t0]]);
            strip(0,1,split,split,y,y);
            let stop=0;
            for(const start of [0,.5]){
              const l=start+u*.5,r=start+v*.5;
              strip(stop,l,y,y,h,h);
              shutter(l,r);
              emit([[l,y],[l,y,depth],[l,h,depth],[l,h]],'jamb');
              emit([[r,y,depth],[r,y],[r,h],[r,h,depth]],'jamb');
              emit([[l,h],[l,h,depth],[r,h,depth],[r,h]],'lip');
              emit([[l,y],[r,y],[r,y,depth],[l,y,depth]],'lip');
              stop=r;
            }
            strip(stop,1,y,y,h,h);
            strip(0,1,h,h,wallTop(p),wallTop(q));
            openings+=2;authoredUpper=true;
          }
          if(!libertad22&&obreroTop===null&&!upperPlane&&!catorce51Roof&&(cover.rim||cover.keepRimAt?.(point((lo+hi)*.5)))&&((documentedRimClasses?rimModes[Math.min(bays-1,Math.floor((lo+hi)*.5*bays))]:kind)!=='s'||teatro||dormida)&&!murSantaAnna9){
            const thickness=.16,innerP=[p[0]-nx*thickness,p[1]-nz*thickness],innerQ=[q[0]-nx*thickness,q[1]-nz*thickness];
            const rimTop=arenalMass?.top??flatTop??roof,rimDeck=arenalMass?.deck??(cover.deck+(rimTop-roof));
            face([p,q,innerQ,innerP],[rimTop,rimTop,rimTop,rimTop],4,wall,-3);
            face([innerQ,innerP,innerP,innerQ],[rimTop,rimTop,rimDeck,rimDeck],0,wall,-3);
          }
        }
      }
    }
    // Canopy is visual geometry only. Original deck, facade/bay geometry
    // and collision metadata remain the stock single-storey terrace.
    if(!overview&&!observedProfile&&!pitched&&!plane&&!terrace&&!measuredSection&&!palmera&&
      localRoof===null&&documentedRoof===undefined&&extensionTop===null&&!upperPlane&&!catorce51Roof&&!arenalMass&&!octubrePlane&&
      useLlorente196(b,rings,fabric,cover.deck))emitLlorente196(cover.deck,(P,surface,tone,top)=>{
      const start=positions.length/3,colour=new Color(tone),[a,b,c]=P;
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const horizontal=Math.abs(ny)>.7*Math.hypot(nx,ny,nz);
      const hlen=Math.hypot(nx,nz)||1;
      for(const [X,Y,Z]of P)vertex(X,Y,Z,0,0,
        horizontal?X-x:((X-x)*nz-(Z-z)*nx)/hlen,horizontal?Z-z:Y-floor,
        colour,surface,surface===8?-6:top?-2:-3,style.seed);
      for(let j=1;j<P.length-1;j++)indices.push(start,start+j+1,start+j);
    });
    if(oasi){
      // Keep stock envelope/edges for region indexing and collision; replace its
      // exact contiguous render buffers before emitting the unchanged metadata.
      indices.length=begin;positions.length=colors.length=firstVertex*3;
      uv.length=firstVertex*2;metrics.length=surfaces.length=firstVertex*4;
      emitMarjalOasi(outer,heightAt,(points,surface,tone)=>face(
        points.map(([x,,z])=>[x,z]),points.map(p=>p[1]),surface,new Color(tone),-3));
    }
    rows.push({id:b.id,rings,usage:b.usage,year:fabric?.[4],floor,roof:llorenteTop??octubrePlane?.peak??arenalMass?.top??upperPlane?.peak??catorce51Roof?.top??flatTop??libertadP6??libertad28?.peak??libertad22?.peak??roof,eaves,style:style.family,type:style.type,storey:style.storey,
      cover:ciudad||observedProfile?'measured':farmRoof||pitched?'pitched':'flat',study,domestic:style.domestic,
      spacing:style.spacing,seed:style.seed,outerEdges,edgeKinds,outerHeights:llorenteTop!==null?outer.map(()=>llorenteTop):arenalMass?outer.map(()=>arenalMass.top):libertadP6!==null?outer.map(()=>libertadP6):llorente111P3!==null?outer.map(()=>llorente111P3):gomez36P5!==null?outer.map(()=>gomez36P5):outer.map(octubrePlane?.at??libertad28?.at??cendoya49?.at??libertad22?.at??cover.at),outerGround:outer.map(p=>heightAt(...p)),
      ...(arenalMass||octubrePlane||llorenteTop!==null||libertadP6!==null||libertad28||llorente111P3!==null||cendoya49||gomez36P5!==null||libertad22?{facadeVisualCeiling:roof}:{}),
      ...(oasi?{visualFacadeVariant:MARJAL_OASI_RENDER}:{}),
      ...(lowFront===null?{}:{facadeFloors:{[lowFront]:1}}),
      ...(authoredUpper?{facadeFloors:{[arenalPair]:1}}:{}),
      ...(doloresUpper?{facadeFloors:{32:1}}:{}),
      ...(noPortalFrame?{noPortalFrame}:{}),
      ...(naMarcena13LowerApplied?{naMarcena13Lower:true}:{}),
      ...(blindUpperBay?{blindUpperBay}:{}),
      bounds:[minX,minZ,maxX,maxZ],x,z,start:begin,end:indices.length,sector:b.sector});
  }
  return {position:new Float32Array(positions),color:new Float32Array(colors),uv:new Float32Array(uv),
    archMetric:new Float32Array(metrics),archData:new Int16Array(surfaces),index:new Uint32Array(indices),rows,openings};
}
