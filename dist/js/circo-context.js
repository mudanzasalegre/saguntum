import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createJuderiaContext} from './juderia-context.js';
import {pointInPolygon} from './urban-surface.js';

const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const noise=n=>{const s=Math.sin(n*127.1+37.4)*43758.5453;return s-Math.floor(s);};

function granularTexture(soil=false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');ctx.fillStyle=soil?'#8b7f66':'#969b9c';ctx.fillRect(0,0,128,128);
 for(let i=0;i<3600;i++){
  const n=Math.round(105+noise(i+400)*75);
  ctx.fillStyle=soil?`rgba(${n},${Math.round(n*.88)},${Math.round(n*.67)},.36)`:`rgba(${n},${n},${n},.30)`;
  ctx.fillRect(noise(i+1)*128,noise(i+75)*128,soil?1.3:1.1,soil?.8:1.1);
 }
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;return texture;
}

// The single street edge faces the preserved gate. Do not copy this design
// around the corner or onto any other buildings in the shared street batch.
const HUERTOS_FRONT={
 part:'cat-3760401YJ3936B_part3-0',edge:[[-.2757142,39.6809731],[-.2754399,39.6809068]],
 evidence:['Cadastral footprint','Joanbanjo 2016, view across the gate','Street-view visual cross-check, August 2022']
};
function huertosElevation(b,q,project){
 const {record,a,c,nx,nz,eave,length,ground,ya,yc,wallTop}=q;
 if(record.id!==HUERTOS_FRONT.part||q.i!==2||length<24||length>25.4||nz>-.75)return false;
 const [A,C]=HUERTOS_FRONT.edge.map(p=>project(...p));
 if(Math.hypot(a.x-A.x,a.z-A.z)>.12||Math.hypot(c.x-C.x,c.z-C.z)>.12)return false;
 const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length,angle=-Math.atan2(dz,dx);
 const put=(t,y,v=0)=>[a.x+dx*t+nx*v,y,a.z+dz*t+nz*v];
 const gd=t=>ground(a.x+dx*t,a.z+dz*t),yMid=gd(length/2),ht=(eave-yMid);
 if(ht<13||ht>21||Math.abs(wallTop-eave)>.04)return false;
 const box=(kind,x,y,v,w,h,d,shade)=>{
  if(w<=0||h<=0||d<=0)return;
  const [u,j,z]=put(x,y,v);b.box(kind,u,j,z,w,h,d,angle,shade);
 };
 const face=(kind,l,r,y0,y1,v,shade)=>{
  if(r<=l||y1<=y0)return;
  b.quad(kind,put(l,y0,v),put(r,y0,v),put(r,y1,v),put(l,y1,v),shade);
 };
 const u=t=>t*length,along=(t)=>yMid+ht*t;
 b.quad('plaster',put(0,ya),put(length,yc),put(length,eave),put(0,eave),'#c69783');
 const groundCap=along(.208);
 for(const [a0,b0,shade] of [[0,.22,'#bea493'],[.22,.45,'#bb907d'],[.45,.63,'#be9c88'],[.63,.88,'#b67e6c'],[.88,1,'#c79c84']])
  box('plaster',u((a0+b0)/2),(groundCap+Math.min(gd(u(a0)),gd(u(b0))))/2-.14,.065,u(b0-a0),groundCap-Math.min(gd(u(a0)),gd(u(b0)))+.28,.08,shade);
 // Large ground-level glazing and piers do not reproduce commercial signage.
 for(const [at,w,tall,shade] of [[.096,2.52,2.34,'#474749'],[.249,1.56,2.35,'#59463e'],[.404,2.20,2.05,'#666058'],[.567,2.56,2.32,'#696461'],[.724,1.48,2.37,'#494741'],[.902,2.69,2.22,'#51524f']]){
  const x=u(at),sy=gd(x)+.10,top=Math.min(sy+tall,groundCap-.15);
  face('glass',x-w/2,x+w/2,sy,top,.143,shade);
  face('stone',x-w/2-.11,x-w/2+.065,sy-.08,top+.16,.17,'#d7c7b1');
  face('stone',x+w/2-.065,x+w/2+.11,sy-.08,top+.16,.17,'#d7c7b1');
  box('stone',x,top+.09,.15,w+.21,.16,.17,'#d5c7b6');
 }
 const tiers=[.213,.397,.578,.756].map(along);
 const spans=[[.012,.302],[.314,.664],[.675,.989]];
 for(const [row,y] of tiers.entries()){
  const next=tiers[row+1]??(eave-.33);
  for(const [l0,r0] of spans){
   const l=u(l0),r=u(r0),len=r-l,dep=row===3?.67:.82,mid=(l+r)/2;
   box('stone',mid,y-.115,dep*.42,len,.229,dep+.11,'#e1d9cb');
   box('plaster',mid,y-.092,dep+.061,len,.166,.046,'#ece2d5');
   const front=dep+.04;
   const white='#d1c9be';
   box('iron',mid,y+.866,front,len,.031,.034,white);
   box('iron',mid,y+.10,front,len,.026,.031,white);
   const posts=Math.ceil(len/1.26),rails=Math.ceil(len/.121);
   for(let j=0;j<=posts;j++)box('iron',l+(len*j/posts),y+.476,front,.029,.86,.036,white);
   // Thin railings in a single street-facing plane keep the malla light.
   for(let j=1;j<rails;j++){
    const u0=l+len*j/rails;
    face('iron',u0-.008,u0+.008,y+.10,y+.864,front+.004,'#d9d3ca');
   }
   for(const at of [l,r])box('iron',at,y+.865,front*.51,.033,.031,front,white);
  }
  for(const [i,t] of [.08,.16,.255,.37,.449,.553,.63,.733,.818,.923].entries()){
   const x=u(t),wide=[1.17,1.47,1.25,1.22,1.52,1.28,1.2,1.56,1.13,1.40][i],lo=y+.25,hi=Math.min(lo+1.93,next-.16);
   face('glass',x-wide/2,x+wide/2,lo,hi,.068,'#4e5556');
   const shutter=(i+2*row)%4;
   if(shutter!==3){
    const lower=lo+(hi-lo)*[.18,.50,.73][shutter];
    face('plaster',x-wide/2+.027,x+wide/2-.027,lower,hi-.04,.087,['#baaa98','#d0c3b4','#d9cdbf'][shutter]);
    box('wood',x,lower,.102,wide-.05,.037,.045,'#c1b6ab');
   }
   for(const s of [-1,1]){const u0=x+s*(wide-.052)/2;face('wood',u0-.026,u0+.026,lo,hi,.123,'#e8ddd0');}
   for(const yy of [lo,hi])face('wood',x-wide/2,x+wide/2,yy-.03,yy+.03,.123,'#dfd2c4');
  }
 }
 for(const at of [.018,.208,.299,.346,.498,.661,.694,.857,.977]){
  const x=u(at),wide=at===.208||at===.498?.44:.31;
  for(let row=0;row<tiers.length;row++){
   const lo=tiers[row]+.04,hi=(tiers[row+1]??eave-.27)-.27;
   box('plaster',x,(lo+hi)/2,.139,wide,hi-lo,.265,row%2?'#a56b53':'#b3775c');
   for(let k=1;lo+k*.11<hi;k++){
    const a=lo+k*.11;face('plaster',x-wide/2+.014,x+wide/2-.014,a,a+.010,.276,'#b88d76');
   }
  }
 }
 box('stone',length/2,eave-.15,.19,length-.12,.212,.46,'#d5caba');
 return true;
}

/** Current open-air surroundings, registered in atlas world metres.
 * The archaeological model owns the excavation and retaining enclosure.
 * This module owns the intact surface apron, plaza, streets and neighbours.
 * Context visibility is controlled externally only for the historical mode.
 */
export function createCircoContext(options={}){
 const original=options.contextData||{},project=options.project||projectDefault;
 const reviews=new Map((original.heightReview||[]).map(row=>[String(row.id),row]));
 const renderData={...original,buildings:(original.buildings||[]).map(row=>{
  const review=reviews.get(String(row.id));return review?{...row,height:review.displayHeightM}:row;
 })};
 // A rendering-only occupancy strip suppresses automatic windows on the blank
 // western party wall visible in the public photographs. It is never rendered
 // or exported as a cadastral building, exclusion, or archaeological structure.
 const occlusion=(original.facadeOcclusion||[]).map(row=>({...row,id:'facade-occlusion-'+row.id}));
 const occupancyData={...(options.data||{}),buildings:[...(options.data?.buildings||original.buildings||[]),...occlusion]};
 let frontApplied=false;
 const renderBuildingFront=(b,q)=>{
  if(huertosElevation(b,q,project)){frontApplied=true;return true;}
  return options.renderBuildingFront?.(b,q);
 };
 const context=createJuderiaContext({...options,data:occupancyData,contextData:renderData,renderBuildingFront});
 const details=new THREE.Group(),vegetation=new THREE.Group();
 details.name='Circo · bordillos, bolardos y espejo vial';vegetation.name='Circo · plaza arbolada al norte';
 context.group.add(details,vegetation);context.vegetation=vegetation;
 const maps={asphalt:granularTexture(false),planting:granularTexture(true)};
 context.ownedResources.textures.push(...Object.values(maps));
 const own={geometries:[],materials:[]};let ground=options.heightAt||(()=>0),mode='materials',disposed=false;
 const readingColor=options.visitData?.readingLegend?.find(r=>r.id==='contemporanea')?.color||original.readingColor||'#8d9b8b';
 const district=(original.districtOutline||[]).map(p=>project(...p));
 const blankWalls=(original.facadeOcclusion||[]).map(r=>r.coordinates.map(p=>project(...p)));
 for(const mask of original.genericStreetExclusions||[])context.exclusions.push(mask.coordinates.map(p=>project(...p)));
 context.vegetationExclusions=(original.vegetationExclusions||[]).map(row=>row.coordinates.map(p=>project(...p)));
 context.exclusions.push(...context.vegetationExclusions);
 context.sharedContext=original.sharedContext||{};
 for(const road of original.sharedContext?.roads||[])context.plan.components.push({
  id:'shared-street-'+road.owner+'-'+road.id,coordinates:road.coordinates,closed:false,
  kind:'shared-street',period:'contemporary',owner:road.owner,sourceId:road.sourceId,renderedElsewhere:true
 });
 for(const row of original.publicSpaceAreas||[])context.plan.components.push({
  id:row.id,coordinates:row.coordinates,holes:row.holes||[],kind:'public-square',period:'contemporary',sourceId:row.sourceId,interpretive:false
 });

 function clearDetails(){
  for(const key of ['geometries','materials']){
   for(const resource of own[key]){
    const index=context.ownedResources[key].indexOf(resource);if(index>=0)context.ownedResources[key].splice(index,1);
    resource.dispose();
   }
   own[key].length=0;
  }
  details.clear();vegetation.clear();
 }
 function buildDetails(){
  clearDetails();const batches=new Map(),treeQA=[],bollardQA=[];
  const add=(kind,geometry,color)=>{
   const g=geometry.index?geometry.toNonIndexed():geometry.clone();geometry.dispose();
   if(!g.attributes.normal)g.computeVertexNormals();const c=new THREE.Color(color),colors=[];
   for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
   g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.deleteAttribute('uv');
   if(!batches.has(kind))batches.set(kind,[]);batches.get(kind).push(g);
  };
  const box=(kind,x,y,z,w,h,d,yaw,color)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateY(yaw);g.translate(x,y,z);add(kind,g,color);};
  for(const[index,item]of(original.trees||[]).entries()){
   const p=project(...item.coordinate),base=ground(p.x,p.z)+.11,h=item.heightM,r=item.crownRadiusM;
   const trunk=new THREE.CylinderGeometry(.14,.25,h*.68,9);trunk.translate(p.x,base+h*.34,p.z);add('trunk',trunk,'#817666');
   for(let k=0;k<6;k++){
    const a=k*2.399+index,spread=r*.40,branch=new THREE.CylinderGeometry(.045,.11,h*.27,7);
    branch.rotateZ(.46);branch.rotateY(a);branch.translate(p.x+Math.cos(a)*r*.18,base+h*.54,p.z+Math.sin(a)*r*.18);add('trunk',branch,'#827765');
    const leaf=new THREE.IcosahedronGeometry(1,2);leaf.scale(r*(.60+noise(k+index)*.14),h*(.22+noise(k+81)*.04),r*(.61+noise(k+21)*.12));
    leaf.rotateY(a);leaf.translate(p.x+Math.cos(a)*spread,base+h*.74+(noise(k+index+4)-.5)*h*.10,p.z+Math.sin(a)*spread);
    add('foliage',leaf,['#6d8054','#78885b','#8b9566','#627c50','#78935b','#70834c'][(index+k)%6]);
   }
   treeQA.push({id:item.id,coordinate:item.coordinate,baseM:base,heightM:h,canopyRadiusM:r,interpretive:true});
  }
  let curbSegments=0;
  for(const line of original.curbLines||[]){
   const points=line.coordinates.map(p=>project(...p));
   for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],length=Math.hypot(b.x-a.x,b.z-a.z);if(length<.04)continue;
    const steps=Math.max(1,Math.ceil(length/.8)),yaw=-Math.atan2(b.z-a.z,b.x-a.x);
    for(let k=0;k<steps;k++){
     const t=(k+.5)/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
     box('curb',x,ground(x,z)+.16,z,length/steps,.11,.15,yaw,'#b8b7ab');curbSegments++;
    }
   }
  }
  for(const item of original.bollards||[]){
   const p=project(...item.coordinate),base=ground(p.x,p.z)+.105,h=item.heightM||.85;
   const pole=new THREE.CylinderGeometry(.045,.055,h,9);pole.translate(p.x,base+h/2,p.z);add('street-metal',pole,'#777b71');
   const cap=new THREE.SphereGeometry(.052,9,5);cap.scale(1,.45,1);cap.translate(p.x,base+h,p.z);add('street-metal',cap,'#8b8b76');
   bollardQA.push({id:item.id,coordinate:item.coordinate,baseM:base,interpretive:true});
  }
  const mirror=original.trafficMirror;
  if(mirror){
   const p=project(...mirror.coordinate),base=ground(p.x,p.z)+.105,h=mirror.poleHeightM||2.8,r=mirror.radiusM||.34,yaw=mirror.yawRadians||0;
   const pole=new THREE.CylinderGeometry(.036,.043,h+.05,9);pole.translate(p.x,base+h/2,p.z);add('street-metal',pole,'#a6a494');
   const disc=new THREE.CylinderGeometry(r,r,.045,24);disc.rotateX(Math.PI/2);disc.rotateY(yaw);disc.translate(p.x,base+h,p.z);add('mirror',disc,'#a8b6b4');
   const rim=new THREE.TorusGeometry(r,.021,7,24);rim.rotateY(yaw);rim.translate(p.x,base+h,p.z);add('street-metal',rim,'#6c7268');
  }
  for(const[kind,parts]of batches){
   const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());geometry.computeBoundingBox();geometry.computeBoundingSphere();
   const material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:kind==='mirror'?.24:kind==='street-metal'?.67:1,
    metalness:kind==='mirror'?.6:kind==='street-metal'?.25:0,side:THREE.DoubleSide});
   const mesh=new THREE.Mesh(geometry,material);mesh.name='Circo · '+kind;mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.userData={circoContext:true,component:['trunk','foliage'].includes(kind)?'circo-acceso':'circo-entorno',
    period:'contemporary',materialKind:kind,baseColor:material.color.clone(),baseMap:null,interpretive:true,source:'circo-context-photo'};
   (['trunk','foliage'].includes(kind)?vegetation:details).add(mesh);
   own.geometries.push(geometry);own.materials.push(material);
   context.ownedResources.geometries.push(geometry);context.ownedResources.materials.push(material);
  }
  context.qa.publicSpaceDetails={trees:treeQA,bollards:bollardQA,curbSegments,trafficMirror:!!mirror,note:original.furnitureNote};
 }
 function normalizeSurfaces(){
  context.group.traverse(mesh=>{
   if(!mesh.isMesh)return;const d=mesh.userData;
   if(!d.circoContext){delete d.juderiaContext;d.circoContext=true;d.period='contemporary';}
   if(d.materialKind==='paving'&&!d.normalizedSurface){
    const kind=d.component==='circo-asfalto'?'asphalt':d.component==='circo-parterres'?'planting':'paving';
    d.surfaceKind=kind;d.normalizedSurface=true;
    const tint=new THREE.Color(kind==='asphalt'?'#626b6d':kind==='planting'?'#8f8065':d.component==='circo-aceras'?'#c6c3b7':'#d1cbbd');
    const attr=mesh.geometry.attributes.color;for(let i=0;i<attr.count;i++)attr.setXYZ(i,tint.r,tint.g,tint.b);attr.needsUpdate=true;
    if(kind!=='paving')d.baseMap=maps[kind];
   }
   if(d.component==='circo-medianera'&&d.materialKind==='plaster'&&!d.blankWallTintApplied){
    const attr=mesh.geometry.attributes.color,pos=mesh.geometry.attributes.position;
    for(let i=0;i<attr.count;i++)if(blankWalls.some(p=>pointInPolygon(pos.getX(i),pos.getZ(i),p))){
     const c=new THREE.Color('#c6bca7').multiplyScalar(.97+noise(i)*.045);attr.setXYZ(i,c.r,c.g,c.b);
    }
    attr.needsUpdate=true;d.blankWallTintApplied=true;
   }
   if(d.component==='juderia-pavimento')d.component='circo-entorno';
  });
 }
 function style(){
  context.group.traverse(mesh=>{
   if(!mesh.isMesh)return;const d=mesh.userData,m=mesh.material,periods=mode==='periods',map=periods?null:d.baseMap||null;
   if(m.bumpMap!==map||m.map!==map){m.bumpMap=map;m.map=map;m.needsUpdate=true;}
   m.bumpScale=d.surfaceKind==='asphalt'?.007:d.surfaceKind==='planting'?.014:['tile','stone','paving'].includes(d.materialKind)?.018:.008;
   const vertexColors=!periods&&!!mesh.geometry.attributes.color;
   if(m.vertexColors!==vertexColors){m.vertexColors=vertexColors;m.needsUpdate=true;}
   m.color.copy(d.baseColor);if(periods)m.color.set(readingColor);
  });
 }
 function normalize(){
  context.group.name='Puerta del Circo · Huertos, Remedio y plaza arbolada';context.group.userData.id='circo-context';
  context.group.userData.coordinateSystem='World x/z metres; attach without a monument-local transform.';
  for(const component of context.plan.components)component.period='contemporary';
  context.plan.contextOutline=original.districtOutline||[];
  context.plan.archaeologyOutline=original.coreOutline||[];
  for(const row of context.qa.buildings){const review=reviews.get(String(row.id));if(review){row.method='storeys';row.heightReview=review;}}
  Object.assign(context.stats,{
   sourceHeight:context.qa.buildings.filter(r=>r.method==='height').length,
   ignHeight:context.qa.buildings.filter(r=>r.method==='IGN').length,
   storeyHeight:context.qa.buildings.filter(r=>r.method==='storeys').length,
   fallbackHeight:context.qa.buildings.filter(r=>r.method==='estimate').length,
   heightConflictsReviewed:reviews.size,interpretiveTrees:original.trees?.length||0,
   sourcePlazaAreaM2:original.pavementMesh?.coverage?.sourcePlazaAreaM2||0,
   surfaceApronAreaM2:original.surfaceApron?.areaM2||0,
   reusedBuildingParts:original.sharedContext?.buildings?.length||0,
   reusedStreetFragments:original.sharedContext?.roads?.length||0,preservedPreviousContexts:true
  });
  context.qa.heightReview=original.heightReview||[];context.qa.ownership=original.sharedContext||{};
  if(frontApplied){
   context.qa.huertosFront={part:HUERTOS_FRONT.part,edge:HUERTOS_FRONT.edge,evidence:HUERTOS_FRONT.evidence,survey:false,sourceFootprintsUnchanged:true};
   context.group.userData.huertosFront=context.qa.huertosFront;
  }
  context.qa.blankPartyWall={source:'circo-context-photo',renderingOcclusionOnly:true,sourceFootprintsUnchanged:true};
  for(const focus of Object.values(context.focuses)){
   const spec=original.focusSpecs?.[focus.id]||{};focus.closeScale=false;focus.fitBounds=false;
   Object.assign(focus,{floor:0,recommendedMode:'current',readingLayer:'contemporanea',interiorView:false,regionId:'contemporanea',mapScope:'gate'});
   focus.fov=spec.fov||62;focus.offset=[...spec.far];focus.closeOffset=[...spec.near];focus.minDistance=spec.minDistance||1.3;
   if(spec.targetCoordinates){const p=project(...spec.targetCoordinates);focus.target.set(p.x,ground(p.x,p.z)+(spec.targetHeight||1.7),p.z);focus.coordinate=[...spec.targetCoordinates];focus.coordinates=[...spec.targetCoordinates];}
   for(const [offset,eyeHeight]of [[focus.offset,spec.farEyeHeightM||2.15],[focus.closeOffset,spec.nearEyeHeightM||2.15]])
    offset[1]=ground(focus.target.x+offset[0],focus.target.z+offset[2])+eyeHeight-focus.target.y;
   focus.sourceConfidence=spec.sourceConfidence||'Source street registration; width, facade details and viewpoints are interpretive.';
  }
  normalizeSurfaces();style();context.group.updateMatrixWorld(true);context.bounds.setFromObject(context.group);
  context.focusBounds=Object.fromEntries(Object.values(context.focuses).map(f=>[f.id,f.bounds]));
 }
 const bind=context.bindGround,read=context.setReadingMode,select=context.selectFocus,dispose=context.dispose;
 context.bindGround=value=>{if(disposed||typeof value!=='function')return context;ground=value;bind(value);buildDetails();normalize();return context;};
 context.setReadingMode=value=>{mode=read(value);style();return mode;};context.setMode=context.setReadingMode;
 context.selectFocus=id=>{const focus=select(id);style();return focus;};
 context.contains=(x,z)=>district.length>=3&&pointInPolygon(x,z,district);
 context.getElevation=(x,z)=>ground(x,z);
 context.detailBounds=district.length?{minX:Math.min(...district.map(p=>p.x)),maxX:Math.max(...district.map(p=>p.x)),minZ:Math.min(...district.map(p=>p.z)),maxZ:Math.max(...district.map(p=>p.z))}:null;
 context.dispose=()=>{if(disposed)return;disposed=true;dispose();own.geometries.length=own.materials.length=0;};
 buildDetails();normalize();return context;
}
