import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createJuderiaContext} from './juderia-context.js';

const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const noise=n=>{const v=Math.sin(n*127.1+37.4)*43758.5453;return v-Math.floor(v);};

// Source plans and previously rendered streets keep their original owner.
// This context owns only the free cadastral parts and pavement fragments in
// museo-context.json; the museum-side arch remains the Judería mesh.
export function createMuseoContext(options={}){
 const original=options.contextData||{},reviews=new Map((original.heightReview||[]).map(row=>[String(row.id),row]));
 const renderData={...original,buildings:(original.buildings||[]).map(row=>{
  const review=reviews.get(String(row.id));return review?{...row,height:review.displayHeightM}:row;
 })};
 const context=createJuderiaContext({...options,contextData:renderData}),project=options.project||projectDefault;
 const detail=new THREE.Group(),vegetation=new THREE.Group();detail.name='Museo · jardineras del frente';vegetation.name='Museo · vegetación interpretativa de las jardineras';context.group.add(detail,vegetation);context.vegetation=vegetation;
 const own={geometries:[],materials:[]};let ground=options.heightAt||(()=>0),mode='materials',disposed=false;
 const readingColor=options.visitData?.readingLegend?.find(row=>row.id==='barrio')?.color||original.readingColor||'#83948a';
 for(const mask of original.genericStreetExclusions||[])context.exclusions.push(mask.coordinates.map(p=>project(...p)));
 context.sharedContext=original.sharedContext||{};
 for(const road of original.sharedContext?.roads||[])context.plan.components.push({
  id:'shared-street-'+road.owner+'-'+road.id,coordinates:road.coordinates,closed:false,
  kind:'shared-street',period:'barrio',owner:road.owner,sourceId:road.sourceId,interpretive:false,renderedElsewhere:true
 });
 const sharedArc=original.sharedContext?.protectedArc;
 if(sharedArc)context.plan.components.push({id:'museo-shared-arc',coordinates:sharedArc.coordinates,
  kind:'shared-arc',period:'barrio',owner:'juderia',sourceId:sharedArc.sourceId,interpretive:false,renderedElsewhere:true});

 function clearDetails(){
  for(const key of['geometries','materials']){
   for(const resource of own[key]){
    const index=context.ownedResources[key].indexOf(resource);if(index>=0)context.ownedResources[key].splice(index,1);
    resource.dispose();
   }
   own[key].length=0;
  }
  detail.clear();vegetation.clear();
 }
 function buildDetails(){
  clearDetails();const batches=new Map(),qa=[];
  const add=(kind,geometry,color)=>{
   let g=geometry.index?geometry.toNonIndexed():geometry.clone();geometry.dispose();
   if(!g.attributes.normal)g.computeVertexNormals();const c=new THREE.Color(color),values=[];
   for(let i=0;i<g.attributes.position.count;i++)values.push(c.r,c.g,c.b);
   g.setAttribute('color',new THREE.Float32BufferAttribute(values,3));
   g.deleteAttribute('uv');if(!batches.has(kind))batches.set(kind,[]);batches.get(kind).push(g);
  };
  for(const[index,item]of(original.furniture||[]).entries()){
   const p=project(...item.coordinate),r=item.radiusM||.4,h=item.heightM||.5;
   const samples=Array.from({length:12},(_,i)=>ground(p.x+Math.cos(i*Math.PI/6)*r,p.z+Math.sin(i*Math.PI/6)*r));
   const base=Math.max(...samples)+.018,foot=Math.min(...samples)-base-.027;
   // The dark vessels have sloped staves and two hoops. Extend the lowest
   // course into the verified terrain under the ring, without grading it.
   const profile=[[r*.845,foot],[r*.89,.027],[r*.995,h*.62],[r,h*.89],[r*1.006,h],[r*.898,h],[r*.885,h*.91]];
   const pot=new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),28);pot.translate(p.x,base,p.z);add('planter',pot,'#292824');
   for(const [y,rr]of[[.07,r*.925],[h*.78,r*1.015]]){
    const ring=new THREE.CylinderGeometry(rr,rr,.033,28,1,true);ring.translate(p.x,base+y,p.z);add('planter-hoop',ring,'#403d33');
   }
   for(let j=0;j<20;j++){
    const t=j*Math.PI/10,rr=r*.965,q=new THREE.BoxGeometry(.012,.24,.009);q.rotateY(-t);
    q.translate(p.x+Math.sin(t)*rr,base+h*.48,p.z+Math.cos(t)*rr);add('planter-stave',q,j%3===0?'#423d32':'#272722');
   }
   const soil=new THREE.CylinderGeometry(r*.87,r*.87,.027,24);soil.translate(p.x,base+h-.05,p.z);add('soil',soil,'#514337');
   const twig=(a,b,r0,r1,color)=>{
    const v=b.clone().sub(a),y=new THREE.Vector3(0,1,0),g=new THREE.CylinderGeometry(r1,r0,v.length(),7);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(y,v.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);add('wood',g,color);
   };
   const tall=item.treeHeightM||1.35,c=item.canopyRadiusM||.51,olive=item.style==='olivo-abierto';
   const root=new THREE.Vector3(p.x,base+h-.05,p.z),fork=new THREE.Vector3(p.x+.04,base+h+tall*.48,p.z-.04);
   twig(root,fork,.037,.023,olive?'#756d57':'#665946');
   const colors=olive?['#7c8267','#656e53','#808675','#535c43']:['#4a5b3e','#576344','#666b4a','#354632'];
   for(let k=0;k<11;k++){
    const a=k*2.399+index*.6,spread=c*(.31+.47*noise(k+index*33)),pct=olive?.70+.28*noise(k+179):.68+.17*noise(k+85);
    const loc=new THREE.Vector3(p.x+Math.cos(a)*spread,base+h+tall*pct,p.z+Math.sin(a)*spread);
    if(k<7)twig(fork,loc,.019,.008,olive?'#766b5b':'#665946');
    const leaf=new THREE.IcosahedronGeometry(1,1);
    leaf.scale(c*(.32+.14*noise(k+70)),(olive?.14:.24)+.11*noise(k+81),c*(.30+.13*noise(k+21)));
    leaf.rotateY(a);leaf.translate(loc.x,loc.y,loc.z);add('foliage',leaf,colors[k%4]);
   }
   qa.push({id:item.id,coordinate:item.coordinate,baseM:base,footM:base+foot,heightM:h,treeHeightM:tall,
    maximumGroundGapM:Math.max(0,base+foot-Math.min(...samples)),source:item.source,interpretive:true});
  }
  const benches=[];
  for(const item of original.benches||[]){
   const a=project(...item.fromCoordinate),c=project(...item.toCoordinate),len=Math.hypot(c.x-a.x,c.z-a.z);
   if(!(len>1.3&&len<2.2))continue;
   const x=(a.x+c.x)/2,z=(a.z+c.z)/2,dx=(c.x-a.x)/len,dz=(c.z-a.z)/len,angle=-Math.atan2(dz,dx);
   const y=Math.max(ground(a.x,a.z),ground(c.x,c.z))+.458;
   const point=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v];
   const box=(kind,u,v,y,w,h,d,c)=>{const [cx,cz]=point(u,v),g=new THREE.BoxGeometry(w,h,d);g.rotateY(angle);g.translate(cx,y,cz);add(kind,g,c);};
   for(const v of[-.14,-.07,0,.07,.14])box('bench-slats',0,v,y,len,.028,.052,'#534e43');
   for(const v of[.155,.177,.199])box('bench-slats',0,v,y+.22+(v-.15)*4.0,len,.058,.022,'#534e43');
   for(const u of[-len*.37,len*.37])for(const v of[-.14,.14]){
    const [x,z]=point(u,v),g=ground(x,z)-.014;
    box('bench-iron',u,v,(y+g)/2,.041,y-g,.042,'#312f2d');
    if(v>0)box('bench-iron',u,.16,y+.190,.038,.39,.038,'#312f2d');
   }
   benches.push({id:item.id,width:len,seatHeightM:y-ground(x,z),interpretive:true});
  }
  for(const[kind,parts]of batches){
   const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());geometry.computeBoundingBox();geometry.computeBoundingSphere();
   const material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,
    roughness:kind==='planter'?.87:1,side:THREE.DoubleSide});
   const mesh=new THREE.Mesh(geometry,material);mesh.name='Museo · '+kind;
   mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.userData={museoContext:true,component:'museo-plaza',period:'barrio',materialKind:kind,
    baseColor:material.color.clone(),baseMap:null,interpretive:true,source:'museo-context-restoration'};
   (['foliage','wood'].includes(kind)?vegetation:detail).add(mesh);own.geometries.push(geometry);own.materials.push(material);
   context.ownedResources.geometries.push(geometry);context.ownedResources.materials.push(material);
  }
  context.qa.publicSpaceDetails={planters:qa,benches,stairs:[],note:original.furnitureNote};
 }
 function style(){
  context.group.traverse(mesh=>{
   if(!mesh.isMesh)return;const d=mesh.userData,m=mesh.material;
   delete d.juderiaContext;d.museoContext=true;d.period='barrio';
   const periods=mode==='periods',map=periods?null:d.baseMap||null;
   const bump=periods?null:d.courseBump||map;
   if(m.bumpMap!==bump){m.bumpMap=bump;m.needsUpdate=true;}
   m.bumpScale=['tile','stone','paving'].includes(d.materialKind)?.018:.008;
   m.map=map;m.vertexColors=!periods;m.color.copy(d.baseColor);if(periods)m.color.set(readingColor);
  });
 }
 function normalize(){
  context.group.name='Museo Arqueológico · replaza, Dolors y conexión con la Judería';
  context.group.userData.id='museo-context';context.group.userData.sharedContext=context.sharedContext;
  context.group.userData.coordinateSystem='World x/z metres; attach without applying museum local transform.';
  for(const row of context.qa.buildings){
   const review=reviews.get(String(row.id));if(review){row.method='storeys';row.heightReview=review;}
  }
  Object.assign(context.stats,{
   sourceHeight:context.qa.buildings.filter(r=>r.method==='height').length,
   ignHeight:context.qa.buildings.filter(r=>r.method==='IGN').length,
   storeyHeight:context.qa.buildings.filter(r=>r.method==='storeys').length,
   fallbackHeight:context.qa.buildings.filter(r=>r.method==='estimate').length,
   heightConflictsReviewed:reviews.size,interpretivePlanters:original.furniture?.length||0,
   reusedBuildingParts:original.sharedContext?.buildings?.length||0,
   reusedStreetFragments:original.sharedContext?.roads?.length||0,protectedArcOwner:'juderia',
   preservedJuderia:true,preservedCalvario:true,preservedBerenguer:true,preservedSangre:true,preservedSalvador:true
  });
  context.qa.heightReview=original.heightReview||[];context.qa.ownership=original.sharedContext||{};
  for(const focus of Object.values(context.focuses)){
   const spec=original.focusSpecs?.[focus.id]||{};
   focus.closeScale=false;focus.fitBounds=false;focus.fov=spec.fov||58;
   focus.offset=[...spec.far];focus.closeOffset=[...spec.near];focus.minDistance=spec.minDistance||2;
   if(spec.targetCoordinates){const p=project(...spec.targetCoordinates);focus.target.set(p.x,ground(p.x,p.z)+(spec.targetHeight||2),p.z);}
   focus.offset[1]=Math.max(focus.offset[1],ground(focus.target.x+focus.offset[0],focus.target.z+focus.offset[2])+2.5-focus.target.y);
   if(Number.isFinite(spec.nearEyeHeightM))focus.closeOffset[1]=ground(focus.target.x+focus.closeOffset[0],focus.target.z+focus.closeOffset[2])+spec.nearEyeHeightM-focus.target.y;
   else focus.closeOffset[1]=Math.max(focus.closeOffset[1],ground(focus.target.x+focus.closeOffset[0],focus.target.z+focus.closeOffset[2])+2.5-focus.target.y);
   focus.sourceConfidence=focus.id==='museo-arco'?'Shared existing Judería arch OSM1303697035; no duplicated geometry.':'Source-registered public-space focus; plaza outline and camera height are interpretive.';
  }
  context.group.traverse(mesh=>{if(mesh.userData.component==='juderia-pavimento')mesh.userData.component='museo-entorno';});
  context.group.updateMatrixWorld(true);context.bounds.setFromObject(context.group);style();
 }
 const bind=context.bindGround,read=context.setReadingMode,select=context.selectFocus,dispose=context.dispose;
 context.bindGround=value=>{if(disposed||typeof value!=='function')return context;ground=value;bind(value);buildDetails();normalize();return context;};
 context.setReadingMode=value=>{mode=read(value);style();return mode;};context.setMode=context.setReadingMode;
 context.selectFocus=id=>{const focus=select(id);style();return focus;};
 context.dispose=()=>{if(disposed)return;disposed=true;dispose();own.geometries.length=own.materials.length=0;};
 buildDetails();normalize();return context;
}
