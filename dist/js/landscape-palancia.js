import * as THREE from 'three';
import {applyPalancia} from './ciudad-palancia.js';
import {grove} from './planted-grove.js';
import {leafy,marshPlant} from './wetland-plants.js';
const deltaWalk=new Set(['121237228','1340572969','1149181246','1149181244']);
import {crossings,crossingIds} from './palancia-grades.js';
import {buildCrossings} from './palancia-bridges.js';

// The lower Palancia is a Mediterranean, often dry, alluvial corridor. Its
// centreline is geographic; vegetation individuals and structural sections are
// interpretive. The only open inland water is supplied separately from PNOA.
const TAU=Math.PI*2,UP=new THREE.Vector3(0,1,0);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed=290619){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function inside(x,z,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].z>z)!==(p[j].z>z)&&x<(p[j].x-p[i].x)*(z-p[i].z)/(p[j].z-p[i].z)+p[i].x)yes=!yes;return yes;}
function dist2(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);}
function projected(cs,project){return cs.map(c=>project(...c));}
function stationLine(points,spacing=8){const out=[];let total=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.01)continue;const count=Math.max(1,Math.ceil(l/spacing));for(let j=0;j<count;j++){const t=j/count;out.push({x:a.x+dx*t,z:a.z+dz*t,nx:-dz/l,nz:dx/l,s:total+t*l});}total+=l;}const end=points.at(-1),last=out.at(-1);if(end&&last)out.push({...last,x:end.x,z:end.z,s:total});return{points:out,length:total};}
function riverWidth(s,minor){return minor?10+3*Math.sin(s*.013):14+5*Math.sin(s*.006)+3*Math.sin(s*.019+1);}
function riverRibbon(line,heightAt,minor=false,isWater=()=>false){const p=[],colors=[],index=[],base=new THREE.Color('#a5a18c'),dark=new THREE.Color('#999785');for(const q of line.points){const half=riverWidth(q.s,minor)/2;for(let k=0;k<5;k++){const irregular=1+.19*Math.sin(q.s*.17+k),offset=(k/4*2-1)*half*irregular,x=q.x+q.nx*offset,z=q.z+q.nz*offset,y=heightAt(x,z)+.09;p.push(x,y,z);const c=base.clone().lerp(dark,.22+.18*Math.sin(q.s*.08+k*1.9)),edge=Math.sin(k/4*Math.PI),patch=clamp(.27+.22*Math.sin(q.s*.023)+.13*Math.sin(q.s*.067+2),.03,.58);colors.push(c.r,c.g,c.b,edge*patch);}}for(let i=0;i<line.points.length-1;i++)for(let j=0;j<4;j++){const a=i*5+j,b=(i+1)*5+j;if([a,a+1,b,b+1].some(n=>isWater(p[n*3],p[n*3+2])))continue;index.push(a,a+1,b,a+1,b+1,b);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,4));geo.setIndex(index);geo.computeVertexNormals();const normals=geo.attributes.normal;for(let i=0;i<normals.count;i++)if(normals.getX(i)**2+normals.getY(i)**2+normals.getZ(i)**2<1e-10)normals.setXYZ(i,0,1,0);geo.computeBoundingSphere();const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:1,side:THREE.DoubleSide}));mesh.name=minor?'Brazo sur · gravas de cauce seco':'Palancia · sedimento aluvial sobre el relieve';mesh.receiveShadow=true;mesh.userData.interpretation='Discontinuous, feathered alluvial accents follow the mapped river axis over PNOA; not a water line or an exact sediment survey.';return mesh;}
function routeGrid(roads,project){const cells=new Map(),size=24;for(const road of roads||[]){if(road.tunnel&&road.tunnel!=='no')continue;const cs=projected(road.coordinates||[],project),w=deltaWalk.has(String(road.osmId??road.id))?2.91:['footway','path','cycleway','pedestrian','steps'].includes(road.kind)?2.2:road.kind==='track'?3:6;for(let i=1;i<cs.length;i++){const a=cs[i-1],b=cs[i];const x0=Math.floor((Math.min(a.x,b.x)-w)/size),x1=Math.floor((Math.max(a.x,b.x)+w)/size),z0=Math.floor((Math.min(a.z,b.z)-w)/size),z1=Math.floor((Math.max(a.z,b.z)+w)/size);if((x1-x0)*(z1-z0)>5000)continue;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push({a,b,w});}}}return(x,z,margin=0)=>(cells.get(Math.floor(x/size)+','+Math.floor(z/size))||[]).some(s=>dist2(x,z,s.a,s.b)<s.w+margin);}
function footprintGrid(buildings,project){const cells=new Map(),size=50;for(const b of buildings||[]){const p=projected(b.coordinates||[],project);if(p.length<3)continue;const xs=p.map(v=>v.x),zs=p.map(v=>v.z),x0=Math.floor(Math.min(...xs)/size),x1=Math.floor(Math.max(...xs)/size),z0=Math.floor(Math.min(...zs)/size),z1=Math.floor(Math.max(...zs)/size);if((x1-x0)*(z1-z0)>1000)continue;for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);}}return(x,z)=>(cells.get(Math.floor(x/size)+','+Math.floor(z/size))||[]).some(p=>inside(x,z,p));}
function makeInstances(name,geometry,material,items,parent){if(!items.length){geometry.dispose();return null;}const mesh=new THREE.InstancedMesh(geometry,material,items.length),matrix=new THREE.Matrix4(),q=new THREE.Quaternion();mesh.name=name;for(let i=0;i<items.length;i++){const p=items[i];q.setFromAxisAngle(UP,p.yaw||0);matrix.compose(new THREE.Vector3(p.x,p.y,p.z),q,new THREE.Vector3(p.sx??p.s,p.sy??p.s,p.sz??p.s));mesh.setMatrixAt(i,matrix);if(p.color)mesh.setColorAt(i,new THREE.Color(p.color));}mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();parent.add(mesh);return mesh;}
// Both the road network and the landscape use the same physical spans.
function corridorPolygon(line,width){const left=[],right=[];for(const q of line.points){left.push({x:q.x+q.nx*width,z:q.z+q.nz*width});right.push({x:q.x-q.nx*width,z:q.z-q.nz*width});}return [...left,...right.reverse()];}
export function createPalanciaLandscape({heightAt,project,records,data,networkBridges=false,deltaFrame}){
 const record=records['rio-palancia'],survey=record.survey,group=new THREE.Group();group.name='Paisaje 29 · Río Palancia';const currentGroup=new THREE.Group();currentGroup.name='Cauce bajo y delta · estado territorial';group.add(currentGroup);
 const shape=data.terrainShape||{cx:2500,cz:250,rx:4600,rz:2300},within=p=>((p.x-shape.cx)/(shape.rx-100))**2+((p.z-shape.cz)/(shape.rz-100))**2<1;
 const rand=random(),main=stationLine(projected(survey.mainAxis,project).filter(within)),south=stationLine(projected(survey.southAxis,project).filter(within)),delta=projected(survey.deltaPolygon,project),waterPolygons=survey.waterPolygons.map(p=>projected(p.outer,project));
 const isWater=(x,z)=>waterPolygons.some(p=>inside(x,z,p)),onRoad=routeGrid(data.roads,project),inBuilding=footprintGrid(data.buildings,project),bridgeAxes=crossings.map(b=>({a:project(...b.axis[0]),b:project(...b.axis.at(-1)),w:b.width})),nearBridge=(x,z,margin=5)=>bridgeAxes.some(b=>dist2(x,z,b.a,b.b)<b.w/2+margin);
 currentGroup.add(riverRibbon(main,heightAt,false,isWater),riverRibbon(south,heightAt,true,isWater));
 const stones=[],structures=buildCrossings({project,heightAt,draw:!networkBridges,rocks:stones,random:rand,ramps:!networkBridges});
 const bridgeDetails=structures.details;
 if(!networkBridges)currentGroup.add(structures.group);
 const vegetation=new THREE.Group();vegetation.name='Comunidades del Palancia · distribución interpretativa';currentGroup.add(vegetation);const shrubs=[],trees=[],reeds=[],grass=[],cobbles=[];
 const free=(x,z,roadMargin=0)=>heightAt(x,z)>=-.15&&!isWater(x,z)&&!onRoad(x,z,roadMargin)&&!inBuilding(x,z)&&!nearBridge(x,z);
 // Narrow, discontinuous alluvial detail leaves the full flood channel open.
 for(const [line,minor]of[[main,false],[south,true]])for(const q of line.points){
  if(q.x>6100&&!minor)continue;
  const width=riverWidth(q.s,minor);
  for(let j=0;j<11;j++){const off=(rand()-.5)*width*1.65,x=q.x+q.nx*off+(rand()-.5)*6,z=q.z+q.nz*off+(rand()-.5)*6;if(heightAt(x,z)<-.15||isWater(x,z)||onRoad(x,z))continue;cobbles.push({x,z,y:heightAt(x,z)+.13,sx:.12+rand()*.34,sy:.07+rand()*.15,sz:.12+rand()*.38,yaw:rand()*TAU,color:['#c3bda5','#aaa48f','#b2a08a','#8f9687'][Math.floor(rand()*4)]});}
  for(const sign of[-1,1]){
   const off=sign*(width*.25+rand()*62),x=q.x+q.nx*off+(rand()-.5)*7,z=q.z+q.nz*off+(rand()-.5)*7,patch=(2+Math.sin(q.s*.011)+Math.sin(q.s*.027+2))/4;if(!free(x,z,1))continue;
   if(rand()<.16+.68*patch)shrubs.push({x,z,y:heightAt(x,z),sx:1+rand()*1.9,sy:.7+rand()*1.8,sz:.9+rand()*1.8,yaw:rand()*TAU,color:rand()>.5?'#6f8059':'#82916e'});
   if(rand()<.025+.075*patch&&q.x<5200)trees.push({x,z,y:heightAt(x,z),s:1.5+rand()*1.35,yaw:rand()*TAU,color:rand()>.4?'#78856b':'#667b57'});
   for(let j=0;j<2;j++){const gx=x+(rand()-.5)*10,gz=z+(rand()-.5)*10;if(free(gx,gz))grass.push({x:gx,z:gz,y:heightAt(gx,gz),sx:.7+rand()*.8,sy:.36+rand()*.44,sz:.65+rand()*.85,yaw:rand()*TAU});}
  }
 }
 // PNOA extent, botanical communities inferred from published local sources.
 for(const source of survey.vegetationPolygons){const poly=projected(source.outer,project),xs=poly.map(v=>v.x),zs=poly.map(v=>v.z),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),spacing=source.kind==='reed'?4.7:source.kind==='tamarisk'?13:9;for(let candidate=0,attempts=Math.ceil((x1-x0)*(z1-z0)/(spacing*spacing));candidate<attempts;candidate++){const xx=x0+rand()*(x1-x0),zz=z0+rand()*(z1-z0);if(!inside(xx,zz,poly)||!free(xx,zz,.6))continue;const base={x:xx,z:zz,y:heightAt(xx,zz),yaw:rand()*TAU};if(source.kind==='reed')reeds.push({...base,sx:2.3+rand()*1.5,sy:1+rand()*.9,sz:2.4+rand()*1.6});else if(source.kind==='tamarisk')trees.push({...base,s:1.4+rand()*1.35,color:rand()>.5?'#728868':'#809072'});else shrubs.push({...base,sx:1.4+rand()*1.7,sy:.65+rand()*1.05,sz:1.2+rand()*1.8,color:rand()>.5?'#6e805c':'#87916b'});}}
 // ADEAC documents a restinga of cobbles, gravel and sand. Add landward
 // clasts beside its mapped coastal path, leaving the walking surface clear.
 const shore=stationLine(projected(survey.restingaAxis,project),5);let shoreCobbles=0;
 for(const q of shore.points)for(let j=0;j<40;j++){const off=3.2+rand()*12,x=q.x+q.nx*off+(rand()-.5)*5,z=q.z+q.nz*off+(rand()-.5)*5;if(!free(x,z,.2))continue;cobbles.push({x,z,y:heightAt(x,z)+.07,sx:.08+rand()*.29,sy:.05+rand()*.13,sz:.1+rand()*.31,yaw:rand()*TAU,color:['#b5ad96','#a59780','#bab5a0','#8f9585'][Math.floor(rand()*4)]});shoreCobbles++;}
 // Pockets of dry grass on the landward bank. Follow the outside of
 // the mapped path, with gaps at lateral tracks and beside open gravel.
 const riparian=random(20836);
 for(const q of shore.points){
  const dense=.45+.21*Math.sin(q.s*.033)+.29*Math.sin(q.s*.056+.4);
  for(let i=0;i<17;i++){
   const off=3.41+riparian()*7.8,along=(riparian()-.5)*5.2;
   const x=q.x+off*q.nx+along*q.nz,z=q.z+off*q.nz-along*q.nx;
   if(riparian()>.14+dense||!free(x,z,1.12))continue;
   const y=heightAt(x,z)-.06,yaw=riparian()*TAU,r=.48+riparian()*.96;
   if(dense>.49&&off>4.76&&riparian()>.59)reeds.push({x,y,z,sx:r*1.72,sz:r*1.51,sy:r*.81,yaw});
   else grass.push({x,y,z,sx:r*1.28,sz:r*1.05,sy:r*.62,yaw});
  }
  for(let i=0;i<24;i++){
   const off=3.12+riparian()*6.67,along=(riparian()-.5)*5.6;
   const x=q.x-off*q.nx+along*q.nz,z=q.z-off*q.nz-along*q.nx;
   if(!free(x,z,.37))continue;
   const r=.057+riparian()**2*.159;
   cobbles.push({x,y:heightAt(x,z)+.034,z,sx:r,sz:r*(.74+riparian()*.577),sy:r*(.43+riparian()*.42),
      yaw:riparian()*TAU,color:['#e8ddd0','#a2998a','#c8c0b9','#d7cfbf','#858682'][i%5]});shoreCobbles++;
  }
 }
 const deltaSurvey=applyPalancia({heightAt,project,survey,delta,inside,free,trees,reeds,shrubs,grass,deltaFrame});
 const stoneMat=new THREE.MeshStandardMaterial({color:'#d2cebd',roughness:1});
 // Instance colours now modulate leaf clusters that have their own
 // shaded interiors. Keep the two branch and crown transforms identical.
 function plant(kind,items,name){
  const plant=marshPlant(kind).children[0];
  makeInstances(name,plant.geometry,plant.material,items,vegetation);
 }
 const shade=(p,i)=>({...p,color:p.surveyTint??(i%2?'#f7f5e1':'#dce6cd')});
 plant('shrub',shrubs.map(shade),'Adelfas y matorral abierto');
 const taray=grove();
 taray.tree({p:{x:0,z:0},i:231,kind:'olive',base:-.18,h:3.26,r:1.518,density:19});
 const {foliage,trunk}=taray.geometry();
 makeInstances('Tarays · copas ramificadas',foliage,leafy(),trees.map(shade),vegetation);
 makeInstances('Tarays · troncos',trunk,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.985}),trees.map(t=>({...t,color:undefined})),vegetation);
 plant('reed',reeds,'Carrizal junto a los brazos del delta');
 plant('grass',grass,'Herbáceas del lecho y márgenes');
 makeInstances('Cantos y gravas aluviales',new THREE.IcosahedronGeometry(1,0),stoneMat,cobbles,currentGroup);makeInstances('Escollera de apoyo interpretativa',new THREE.IcosahedronGeometry(1,1),stoneMat,stones,currentGroup);
 const metric=c=>{const p=project(...c);return new THREE.Vector3(p.x,heightAt(p.x,p.z)+.5,p.z);},f=survey.focusCoordinates,point=metric(record.coordinate),deltaPoint=metric(f.delta),rest=metric(f.restinga);
 const focuses={urbano:{label:'El cauce en Sagunto',point:metric(f.urbano),offset:[88,54,76],note:'El relieve mantiene el cauce ancho y predominantemente seco entre las dos orillas urbanas.'},puentes:{label:'Puentes de la ciudad',point:metric(f.puentes),offset:[57,33,78],note:'El carril ciclista sigue el pretil rojo del puente de Emili Llueca. Las secciones y los apoyos son aproximados.'},aluvial:{label:'Cauce y huerta',point:metric(f.aluvial),offset:[126,99,137],note:'Gravas, adelfares y tarays en un corredor mediterráneo. Las plantas individuales no son un inventario actual.'},canet:{label:'Puente de Canet',point:metric(f.canet),offset:[-68,35,89],note:'Paso existente entre Canet y el barrio de San José. Se dejan abiertos los vanos y la continuidad del lecho.'},delta:{label:'Los dos brazos del delta',point:deltaPoint,offset:[367,402,500],note:'La restinga separa el Mediterráneo de un mosaico de matorral, carrizal y pequeñas láminas variables de agua.'},restinga:{label:'La restinga litoral',point:rest,offset:[58,27,51],note:'Cantos, gravas y arena forman el borde litoral que recorre el Sendero Azul.'}};
 // Offset to the sea side of the path. Keep pedestrians on the route
 // axis and leave the entrance to the west spur in view.
 const walk=project(...f['a-pie']),target=project(...survey.walkTarget);
 const theta=Math.atan2(target.z-walk.z,target.x-walk.x);
 const wx=walk.x-Math.sin(theta)*1.76,wz=walk.z+Math.cos(theta)*1.76;
 const tx=target.x-Math.sin(theta)*4.26,tz=target.z+Math.cos(theta)*4.26;
 focuses['a-pie']={label:'A pie por la Canyada de la Mar',
   position:new THREE.Vector3(wx,heightAt(wx,wz)+1.85,wz),
   target:new THREE.Vector3(tx,heightAt(tx,tz)+.73,tz),point:rest,
   note:'El tramo de grava pasa entre el Mediterráneo y el carrizal. Hacia el Puerto, una losa de hormigón cruza el vado del brazo sur.'};
 group.updateMatrixWorld(true);const stats={mainAxisM:Math.round(main.length),southAxisM:Math.round(south.length),bridgeComplexes:5,bridgeDecks:bridgeDetails.length,trees:trees.length,shrubs:shrubs.length,reedClumps:reeds.length,grassClumps:grass.length,cobbles:cobbles.length,shoreCobbles,bridgeRocks:stones.length,waterPolygons:waterPolygons.length,interpretation:'Individual plants, sediment and bridge sections are not measured inventories.'};
 let triangles=0,meshes=0;group.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});Object.assign(stats,{meshes,triangles});
 if(deltaSurvey)stats.deltaSurvey=deltaSurvey;
 const site={id:record.id,group,currentGroup,point,views:{offset:[1900,2350,2450],closeOffset:[380,300,430]},focuses,patches:[],exclusions:[],vegetationExclusions:[corridorPolygon(main,65),corridorPolygon(south,50),delta],excludedRoadIds:crossingIds,waterPolygons:survey.waterPolygons,vegetation,stats,bridgeDetails,bridgeHeightAt:structures.heightAt};
 return{group,sites:{[record.id]:site}};
}
