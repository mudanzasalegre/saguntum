import {portFronts,footprintTest} from './port-context-fronts.js';
import {portMaterials} from './port-context-materials.js';
import {lightWindowSheet} from './context-joinery.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {pointInPolygon} from './urban-surface.js';

const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const noise=n=>{const v=Math.sin(n*127.17+48.1)*43758.5453;return v-Math.floor(v);};
const lerp=(a,b,t)=>a+(b-a)*t;
const planRing=(ring,project)=>{const p=ring.map(c=>project(...c));if(p.length>1&&Math.hypot(p[0].x-p.at(-1).x,p[0].z-p.at(-1).z)<.0001)p.pop();return p;};
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0)/2;


/** Photo-traced open industrial setting in global atlas coordinates.
 * Architecture in the precinct belongs to gerencia.js. This module owns the
 * historic garden, walks, gate, boundary and neighbouring mapped streets and
 * parcels, preserving all earlier context meshes and Casino furnishing.
 */
export function createGerenciaContext({contextData={},visitData={},project=projectDefault,heightAt=()=>0}={}){
 const coordinate=contextData.coordinate||[-.22322,39.65894],anchor=project(...coordinate),baseY=heightAt(anchor.x,anchor.z),yaw=contextData.yaw??0;
 const group=new THREE.Group(),surfaces=new THREE.Group(),architecture=new THREE.Group(),details=new THREE.Group(),vegetation=new THREE.Group();
 group.name='Gerencia · ciudad jardín y entorno urbano';surfaces.name='Gerencia · paseos, jardines y calles';architecture.name='Gerencia · edificios cartografiados del entorno';details.name='Gerencia · bordillos y mobiliario';vegetation.name='Gerencia · arbolado observado en PNOA';group.add(surfaces,architecture,details,vegetation);
 const resources={geometries:[],materials:[],textures:[]},maps=portMaterials();resources.textures.push(...Object.values(maps));
 const exclusions=(contextData.genericStreetExclusions||[]).map(r=>r.coordinates.map(p=>project(...p))),vegetationExclusions=(contextData.vegetationExclusions||[]).map(r=>r.coordinates.map(p=>project(...p)));
 const excludedBuildingIds=new Set(contextData.excludedBuildingIds||[]),excludedRoadIds=new Set(contextData.excludedRoadIds||[]),collisionPolygons=(contextData.collisionPolygons||[]).map(r=>r.coordinates.map(p=>project(...p)));
 const patches=(contextData.foundationPatches||[]).map(r=>({id:r.id,polygon:r.coordinates.map(p=>project(...p)),height:baseY+(r.heightOffsetM||0),margin:r.marginM??.8}));
 const focuses={},bounds=new THREE.Box3(),stats={...contextData.stats},qa={sourceKeys:(contextData.sources||[]).map(s=>s.id),buildingParts:[],groundSamples:[],trees:[],crossings:[],skippedTinyTriangles:0};
 const palette=Object.fromEntries((visitData.readingLegend||[]).map(r=>[r.id,r.color])),plan={outline:contextData.districtOutline||[],components:[]};
 for(const r of contextData.surfaces||[])plan.components.push({...r,kind:r.component==='gerencia-road'?'street':r.component.includes('garden')||r.component.includes('ground')?'garden':'path',period:r.regionId||'jardines',component:r.component,floor:null});
 for(const r of contextData.paths||[])plan.components.push({...r,kind:'path',geometryType:'LineString',width:r.widthM,period:'jardines',component:'gerencia-paseo',floor:null});
 for(const r of contextData.trees||[])plan.components.push({id:r.id,kind:'tree',coordinate:r.coordinate,coordinates:[r.coordinate],radius:r.crownRadiusM,treeKind:r.kind,period:'jardines',component:'gerencia-arbolado',floor:null});
 for(const r of contextData.buildings||[])plan.components.push({id:r.id,coordinates:r.coordinates,holes:r.holes||[],kind:'context-building',period:'conjunto',component:'gerencia-entorno',sourceId:r.id});
 for(const r of contextData.sharedContext?.buildings||[])plan.components.push({...r,id:'shared-'+r.id,kind:'context-building',period:'conjunto',component:'gerencia-entorno'});
 let ground=heightAt,selected=null,readingMode='materials',disposed=false;
 function clear(){for(const r of resources.geometries)r.dispose();for(const r of resources.materials)r.dispose();resources.geometries.length=resources.materials.length=0;surfaces.clear();architecture.clear();details.clear();vegetation.clear();for(const k of ['buildingParts','groundSamples','trees','crossings'])qa[k].length=0;qa.skippedTinyTriangles=0;}
 function build(){
  clear();const batches=new Map();
  const add=(kind,g,color)=>{
   let geometry=g.index?g.toNonIndexed():g.clone();g.dispose();
   // Metre-scale atlas coordinates are stored in Float32 GPU attributes. Tiny
   // slivers from source/grid clipping may collapse after that conversion.
   const p=geometry.attributes.position,keep=[];let dropped=0;
   for(let i=0;i<p.count;i+=3){const ax=p.getX(i),ay=p.getY(i),az=p.getZ(i),bx=p.getX(i+1)-ax,by=p.getY(i+1)-ay,bz=p.getZ(i+1)-az,cx=p.getX(i+2)-ax,cy=p.getY(i+2)-ay,cz=p.getZ(i+2)-az,area2=(by*cz-bz*cy)**2+(bz*cx-bx*cz)**2+(bx*cy-by*cx)**2;if(area2<1e-13){dropped++;continue;}for(let j=0;j<3;j++)keep.push(p.getX(i+j),p.getY(i+j),p.getZ(i+j));}
   if(dropped){geometry.dispose();geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));qa.skippedTinyTriangles+=dropped;}
   if(!geometry.attributes.position.count){geometry.dispose();return;}
   geometry.computeVertexNormals();const position=geometry.attributes.position,c=new THREE.Color(color),colors=[],uv=[];
   for(let i=0;i<position.count;i++){const v=.986+noise(i+position.count)*.028;colors.push(c.r*v,c.g*v,c.b*v);uv.push(position.getX(i)/2,position.getZ(i)/2);}
   geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(!batches.has(kind))batches.set(kind,[]);batches.get(kind).push(geometry);
  };
  const box=(kind,x,y,z,w,h,d,angle,color)=>{if(w<=0||h<=0||d<=0)return;const g=new THREE.BoxGeometry(w,h,d);g.rotateY(angle);g.translate(x,y,z);add(kind,g,color);};
  const beam=(kind,a,b,w,d,color)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=B.clone().sub(A),l=delta.length();if(l<.001)return;const g=new THREE.BoxGeometry(w,l,d);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());add(kind,g,color);};
  const cylinder=(kind,x,y,z,r1,r2,h,color,n=10)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n);g.translate(x,y,z);add(kind,g,color);};
  const face=(kind,points,color)=>{const a=[];for(let i=1;i<points.length-1;i++)a.push(...points[0],...points[i],...points[i+1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));add(kind,g,color);};
  const flat=(kind,outer,holes,y,color)=>{const rings=[outer,...holes],verts=rings.flat(),ix=THREE.ShapeUtils.triangulateShape(outer.map(v=>new THREE.Vector2(v.x,v.z)),holes.map(r=>r.map(v=>new THREE.Vector2(v.x,v.z)))),a=[];for(const t of ix)for(const i of t)a.push(verts[i].x,y,verts[i].z);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));add(kind,g,color);};
  const linePoints=r=>r.coordinates.map(p=>project(...p));
  const walk=(points,spacing,fn)=>{let next=0,travel=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.001)continue;for(;next<travel+l;next+=spacing){const t=(next-travel)/l;if(t>=0)fn({x:a.x+dx*t,z:a.z+dz*t},{x:dx/l,z:dz/l},next);}travel+=l;}return travel;};
  const pavement=contextData.pavementMesh;
  if(pavement){const lift=pavement.surfaceLiftM??.035,vertices=pavement.vertices.map(([x,z])=>[x,ground(x,z)+lift,z]);for(const part of pavement.groups){const a=[];for(const ix of part.indices)a.push(...vertices[ix]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const kind=part.component==='gerencia-road'?'asphalt':part.component==='gerencia-open-ground'?'earth':part.component.includes('garden')?'garden':'paving',color=kind==='asphalt'?'#858a84':kind==='earth'?'#b2a78e':kind==='garden'?(part.component==='gerencia-east-garden'?'#a4a58b':'#a49e85'):'#cbc1a7';add(kind,g,color);for(let i=0;i<part.indices.length;i+=3){const p=part.indices.slice(i,i+3).map(ix=>vertices[ix]);qa.groundSamples.push({kind:part.component,x:p.reduce((s,v)=>s+v[0]/3,0),z:p.reduce((s,v)=>s+v[2]/3,0)});}}}
  const sourcePolygons=(contextData.surfaces||[]).map(r=>({component:r.component,outer:linePoints(r),holes:(r.holes||[]).map(p=>p.map(q=>project(...q)))}));
  const contains=(kind,x,z)=>sourcePolygons.some(r=>r.component===kind&&pointInPolygon(x,z,r.outer)&&!r.holes.some(h=>pointInPolygon(x,z,h)));
  const paint=(a,b,width,color,kind='road-paint')=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.001)return;const nx=-dz/l*width/2,nz=dx/l*width/2,points=[{x:a.x+nx,z:a.z+nz},{x:b.x+nx,z:b.z+nz},{x:b.x-nx,z:b.z-nz},{x:a.x-nx,z:a.z-nz}];face(kind,points.map(p=>[p.x,ground(p.x,p.z)+.054,p.z]),color);};
  for(const road of contextData.roads||[]){if(!road.paintCenterLine)continue;walk(linePoints(road),7,(p,d)=>{const a={x:p.x-d.x*1.15,z:p.z-d.z*1.15},b={x:p.x+d.x*1.15,z:p.z+d.z*1.15};if(contains('gerencia-road',a.x,a.z)&&contains('gerencia-road',b.x,b.z))paint(a,b,.10,'#dfded1');});}
  for(const row of contextData.crossings||[]){let stripes=0;walk(linePoints(row),.85,(p,d)=>{const n={x:-d.z,z:d.x},a={x:p.x-n.x*1.55,z:p.z-n.z*1.55},b={x:p.x+n.x*1.55,z:p.z+n.z*1.55};if(contains('gerencia-road',a.x,a.z)&&contains('gerencia-road',b.x,b.z)){paint(a,b,.45,'#e1dfd0');stripes++;}});qa.crossings.push({id:row.id,stripes,photoPosition:true});}
  for(const row of contextData.pavingJoints||[]){const p=linePoints(row);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)));for(let j=0;j<steps;j++)paint({x:lerp(a.x,b.x,j/steps),z:lerp(a.z,b.z,j/steps)},{x:lerp(a.x,b.x,(j+1)/steps),z:lerp(a.z,b.z,(j+1)/steps)},.065,'#96998d','court-joint');}}
  for(const row of contextData.parkingRows||[]){walk(linePoints(row),2.6,(p,d)=>{const n={x:-d.z,z:d.x},a={x:p.x-n.x*2.1,z:p.z-n.z*2.1},b={x:p.x+n.x*2.1,z:p.z+n.z*2.1};if(contains('gerencia-road',a.x,a.z)&&contains('gerencia-road',b.x,b.z))paint(a,b,.075,'#d5d6ca');});}
  for(const row of contextData.curbLines||[])walk(linePoints(row),.8,(p,d)=>box('kerb',p.x,ground(p.x,p.z)+.10,p.z,.77,row.heightM||.13,row.widthM||.16,-Math.atan2(d.z,d.x),'#c1beae'));
  // The precinct boundary remains visually permeable. Its small masonry base
  // and forged uprights describe a limit, not a solid retaining wall.
  for(const row of contextData.fences||[]){const ps=linePoints(row);for(let i=1;i<ps.length;i++){const a=ps[i-1],c=ps[i],length=Math.hypot(c.x-a.x,c.z-a.z),steps=Math.ceil(length/2.4);for(let j=0;j<steps;j++){const u=j/steps,v=(j+1)/steps,A={x:lerp(a.x,c.x,u),z:lerp(a.z,c.z,u)},B={x:lerp(a.x,c.x,v),z:lerp(a.z,c.z,v)},y0=ground(A.x,A.z),y1=ground(B.x,B.z),angle=-Math.atan2(B.z-A.z,B.x-A.x),l=length/steps;const east=A.x>project(-.2225,39.659).x,baseHeight=east?.9:.26;box('garden-stone',(A.x+B.x)/2,(y0+y1)/2+baseHeight/2,(A.z+B.z)/2,l,baseHeight,.25,angle,east?'#e0ddd0':'#c8c4b4');box('garden-steel',A.x,y0+.91,A.z,.065,1.55,.065,0,'#4c5c4c');for(const h of [.54,1.4])beam('garden-steel',[A.x,y0+h,A.z],[B.x,y1+h,B.z],.04,.045,'#4c5c4c');for(let k=1;k<=4;k++){const t=k/5,x=lerp(A.x,B.x,t),z=lerp(A.z,B.z,t),y=ground(x,z);box('garden-steel',x,y+.91,z,.025,1.15,.025,0,'#4c5c4c');}}}}
  for(const row of contextData.gates||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),c=Math.cos(row.yaw),s=Math.sin(row.yaw),w=row.clearWidthM/2;const at=(x,h,z=0)=>[p.x+x*c+z*s,y+h,p.z-x*s+z*c];for(const sign of [-1,1]){const q=at(sign*(w+.33),1.6);box('garden-stone',...q,.66,3.2,.66,row.yaw,'#b7866e');box('garden-stone',...at(sign*(w+.33),3.23),.84,.18,.84,row.yaw,'#d7cbb6');}const n=28;for(let i=0;i<n;i++){const a=-w+i*2*w/n,b=-w+(i+1)*2*w/n,h=x=>3.25+.55*Math.sin(Math.PI*(x+w)/(2*w));beam('garden-steel',at(a,h(a)),at(b,h(b)),.055,.055,'#43594b');beam('garden-steel',at(a,3.03),at(a,h(a)),.027,.027,'#43594b');}beam('garden-steel',at(-w,3.03),at(w,3.03),.055,.055,'#43594b');}
  for(const row of contextData.benches||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),c=Math.cos(row.yaw),s=Math.sin(row.yaw),at=(x,h,z)=>[p.x+x*c+z*s,y+h,p.z-x*s+z*c];for(const x of [-.68,.68]){box('garden-steel',...at(x,.27,0),.075,.54,.46,row.yaw,'#566452');box('garden-steel',...at(x,.73,-.22),.07,.8,.07,row.yaw,'#566452');}for(let k=0;k<4;k++)box('garden-wood',...at(0,.52,-.18+k*.12),1.9,.055,.1,row.yaw,'#9b8060');for(let k=0;k<3;k++)box('garden-wood',...at(0,.74+k*.13,-.23),1.9,.10,.045,row.yaw,'#9b8060');}

  // Exact parcel outlines and courtyard holes; facade rhythms, sills and small
  // roof detailing are visual context, never asserted as a measured survey.
  const footprintRows=[...(contextData.buildings||[]),...(contextData.sharedContext?.buildings||[])].map(r=>({outer:planRing(r.coordinates,project),holes:(r.holes||[]).map(h=>planRing(h,project))}));
  const insideBuilding=footprintTest(footprintRows,pointInPolygon);
  const segmentDistance=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz,t=l2?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l2)):0;return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);};
  const buildingClearance=(x,z)=>insideBuilding(x,z)?0:footprintRows.reduce((best,row)=>[row.outer,...row.holes].reduce((distance,ring)=>ring.reduce((d,a,i)=>Math.min(d,segmentDistance(x,z,a,ring[(i+1)%ring.length])),distance),best),Infinity);
  portFronts({contextData,footprintRows,insideBuilding,project,ground,signedArea,face,flat,batches,qa});

  let adjustedCrowns=0,suppressedTrees=0;
  for(const[i,row]of(contextData.trees||[]).entries()){
   const p=project(...row.coordinate),base=ground(p.x,p.z),h=row.heightM,distance=buildingClearance(p.x,p.z),gap=.45;
   // Photo-traced trunks are retained. Crown shape and size were interpreted;
   // constrain their complete horizontal envelope so foliage cannot penetrate
   // a facade or fill an interior through a physical window opening. The 1.25
   // factor covers the displaced 0.38r lobes plus their 0.80r canopy radius;
   // the extra 0.35 m also covers the palm-frond lateral width.
   const r=Math.min(row.crownRadiusM,Math.max(0,(distance-gap-.35)/1.25)),envelope=1.25*r+.35,planTree=plan.components.find(c=>c.id===row.id);
   if(planTree){planTree.sourceRadius=row.crownRadiusM;planTree.radius=r>0?envelope:0;planTree.crownConstrainedByArchitecture=r<row.crownRadiusM;}
   if(distance===0){suppressedTrees++;qa.trees.push({id:row.id,coordinate:row.coordinate,rendered:false,trunkInsideBuilding:true,nearestBuildingDistanceM:0});continue;}
   if(r<row.crownRadiusM)adjustedCrowns++;
   if(row.kind==='palm'){cylinder('wood',p.x,base+h*.43,p.z,.16,.24,h*.86,'#93816a');for(let k=0;k<12;k++){const a=k*Math.PI*2/12+i*.4,rad=r*(.85+noise(i+k)*.2),start=[p.x,base+h*.86,p.z],middle=[p.x+Math.cos(a)*rad*.58,base+h*.98,p.z+Math.sin(a)*rad*.58],tip=[p.x+Math.cos(a)*rad,base+h*.76,p.z+Math.sin(a)*rad],side=.30;beam('wood',start,middle,.035,.035,'#848160');face('foliage',[start,[middle[0]-Math.sin(a)*side,middle[1],middle[2]+Math.cos(a)*side],tip,[middle[0]+Math.sin(a)*side,middle[1],middle[2]-Math.cos(a)*side]],['#74875d','#809065','#687e52'][k%3]);}}
   else{cylinder('wood',p.x,base+h*.34,p.z,.14,.25,h*.68,'#8b7b64',9);for(let k=0;k<4;k++){const a=k*2.399+i,wide=row.kind==='pine',dx=Math.cos(a)*r*.38,dz=Math.sin(a)*r*.38;beam('wood',[p.x,base+h*.48,p.z],[p.x+dx,base+h*.72,p.z+dz],.09,.09,'#81745b');const g=new THREE.IcosahedronGeometry(1,2);g.scale(r*(wide?.8:.70),h*(wide?.16:.23),r*(wide?.8:.70));g.rotateY(a);g.translate(p.x+dx,base+h*.76+(noise(i+k)-.5)*h*.09,p.z+dz);add('foliage',g,wide?['#63774f','#6c7e55','#596f49'][k%3]:['#77865e','#829065','#6c8054'][(i+k)%3]);}}
   qa.trees.push({id:row.id,coordinate:row.coordinate,baseM:base,heightM:h,photoPosition:true,dimensionsInterpretive:true,rendered:true,trunkInsideBuilding:false,nearestBuildingDistanceM:distance,sourceCrownRadiusM:row.crownRadiusM,displayCrownParameterM:r,maximumHorizontalRadiusM:envelope,requiredFacadeGapM:gap});
  }
  stats.treeCrownsAdjusted=adjustedCrowns;stats.treeTrunksSuppressed=suppressedTrees;
  for(const row of contextData.shrubs||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),r=Math.min(row.radiusM,Math.max(0,(buildingClearance(p.x,p.z)-.25)/1.1));if(r<=0)continue;for(let k=0;k<3;k++){const a=k*2.4,g=new THREE.IcosahedronGeometry(1,1);g.scale(r*.8,.42,r*.8);g.translate(p.x+Math.cos(a)*r*.3,y+.45,p.z+Math.sin(a)*r*.3);add('foliage',g,['#778664','#8a9270','#7b895e'][k]);}}
  for(const row of contextData.lamps||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),h=row.heightM||5.3;cylinder('street-steel',p.x,y+h/2,p.z,.035,.075,h,'#596a58',8);if(row.heritageStyle){box('lamp',p.x,y+h+.17,p.z,.25,.4,.25,0,'#d4d6c0');box('street-steel',p.x,y+h+.41,p.z,.39,.075,.39,0,'#596a58');box('street-steel',p.x,y+h-.06,p.z,.31,.075,.31,0,'#596a58');for(const x of [-.14,.14])for(const z of [-.14,.14])box('street-steel',p.x+x,y+h+.17,p.z+z,.022,.47,.022,0,'#596a58');}else{beam('street-steel',[p.x,y+h,p.z],[p.x+.55,y+h+.08,p.z],.045,.045,'#788273');box('lamp',p.x+.6,y+h+.08,p.z,.44,.075,.2,0,'#dcdec8');}}
  for(const[kind,parts]of batches){const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());geometry.computeBoundingBox();geometry.computeBoundingSphere();const map=maps[kind]||(kind==='residential-roof'?maps.roof:kind==='residential-wall'||kind==='kerb'?maps.concrete:null),metal=['street-steel','residential-frame'].includes(kind),material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map,bumpMap:map,bumpScale:kind==='gravel'?.022:kind==='concrete'?.015:.005,roughness:kind==='residential-window'?.65:metal?.75:1,metalness:metal?.22:0,side:THREE.DoubleSide});if(kind==='residential-window')lightWindowSheet(material);const mesh=new THREE.Mesh(geometry,material);mesh.name='Gerencia · entorno · '+kind;mesh.castShadow=!['asphalt','paving','gravel','concrete','garden','earth','road-paint','court-joint'].includes(kind);mesh.receiveShadow=true;mesh.userData={gerenciaContext:true,component:'gerencia-entorno',period:['garden','earth','wood','foliage','garden-stone','garden-wood','garden-steel'].includes(kind)?'jardines':'conjunto',readingLayer:['garden','earth','wood','foliage','garden-stone','garden-wood','garden-steel'].includes(kind)?'jardines':'conjunto',materialKind:kind,baseColor:material.color.clone(),baseMap:map,interpretive:true};(['asphalt','paving','gravel','concrete','garden','earth','road-paint','court-joint'].includes(kind)?surfaces:['wood','foliage'].includes(kind)?vegetation:kind.startsWith('residential')?architecture:details).add(mesh);resources.geometries.push(geometry);resources.materials.push(material);}
  updateFocuses();style();group.updateMatrixWorld(true);bounds.setFromObject(group);stats.meshes=resources.geometries.length;stats.triangles=resources.geometries.reduce((s,g)=>s+(g.index?.count??g.attributes.position.count)/3,0);stats.fixedGerenciaDatumM=baseY;stats.skippedTinyTriangles=qa.skippedTinyTriangles;
 }
 function updateFocuses(){for(const[id,row]of Object.entries(contextData.focusSpecs||{})){const p=project(...row.targetCoordinates),target=new THREE.Vector3(p.x,ground(p.x,p.z)+(row.targetHeight||1),p.z),offsets=[row.far,row.near].map(v=>[v[0],Math.max(v[1],ground(p.x+v[0],p.z+v[2])+2.5-target.y),v[2]]),radius=row.radius||190;focuses[id]={id,label:row.label,coordinate:row.targetCoordinates,coordinates:row.targetCoordinates,target,offset:offsets[0],closeOffset:offsets[1],bounds:new THREE.Box3(new THREE.Vector3(p.x-radius,baseY-1,p.z-radius),new THREE.Vector3(p.x+radius,baseY+35,p.z+radius)),components:[id],elevation:target.y-baseY,localTarget:[(p.x-anchor.x)*Math.cos(yaw)-(p.z-anchor.z)*Math.sin(yaw),target.y-baseY,(p.x-anchor.x)*Math.sin(yaw)+(p.z-anchor.z)*Math.cos(yaw)],floor:null,regionId:row.regionId||'jardines',readingLayer:row.regionId||'jardines',kind:'context',fitBounds:false,fov:row.fov||56,minDistance:5,sourceConfidence:'Mapped current setting; PNOA ground tracing, with interpreted heights and minor details.'};}}
 function style(){group.traverse(mesh=>{if(!mesh.isMesh)return;const d=mesh.userData,m=mesh.material,periods=readingMode==='periods',map=periods?null:d.baseMap;if(m.map!==map||m.bumpMap!==map){m.map=m.bumpMap=map;m.needsUpdate=true;}if(m.vertexColors===periods){m.vertexColors=!periods;m.needsUpdate=true;}m.color.copy(d.baseColor);if(periods)m.color.set(palette[d.period]||'#8ebbc2');const active=selected===d.component||(focuses[selected]&&focuses[selected].regionId===d.period);m.emissive.set(active?'#344936':'#000000');m.emissiveIntensity=active?.08:0;});}
 function bindGround(fn){if(disposed||typeof fn!=='function')return api;ground=fn;build();return api;}
 function selectFocus(id){selected=id||null;style();return focuses[id]||null;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';style();return readingMode;}
 function dispose(){if(disposed)return;disposed=true;clear();for(const t of resources.textures)t.dispose();resources.textures.length=0;group.clear();}
 const api={group,vegetation,patches,exclusions,vegetationExclusions,excludedBuildingIds,excludedRoadIds,collisionPolygons,focuses,bounds,plan,stats,qa,ownedResources:resources,bindGround,selectFocus,setReadingMode,dispose,getState:()=>({selected,readingMode,datumM:baseY})};group.userData={id:'gerencia-context',coordinateSystem:'Global atlas x/z metres',ownedResources:resources,stats};build();return api;
}
