import {portFootways} from './footway-edges.js';
import {avenueLine} from './factory-promenade.js';
import {orchard} from './context-trees.js';
import {portFronts,footprintTest} from './port-context-fronts.js';
import {portMaterials} from './port-context-materials.js';
import {lightWindowSheet} from './context-joinery.js';
import {bodegaLlorenteNative,emitBodegaLlorente} from './puerto-llorente-bodega.js';
import {llorenteP3Native} from './puerto-llorente-block-p3.js';
import {independenciaContext,divideTreePit,treeGrateTexture} from './barrio-independencia.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {pointInPolygon} from './urban-surface.js';

const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const noise=n=>{const v=Math.sin(n*127.17+48.1)*43758.5453;return v-Math.floor(v);};
const lerp=(a,b,t)=>a+(b-a)*t;
const planRing=(ring,project)=>{const p=ring.map(c=>project(...c));if(p.length>1&&Math.hypot(p[0].x-p.at(-1).x,p[0].z-p.at(-1).z)<.0001)p.pop();return p;};
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0)/2;


/** Public streets and urban setting of the Barrio Obrero.
 * Exact Catastro footprints remain outside the seven model-owned blocks.
 * PNOA positions support streets, park and trees; dimensions/furniture are
 * interpreted. Existing heritage/context owners are never replaced here.
 */
export function createBarrioContext({contextData={},visitData={},project=projectDefault,heightAt=()=>0}={}){
 contextData=independenciaContext(contextData);
 const coordinate=contextData.coordinate||[-.2254082,39.661704],anchor=project(...coordinate),baseY=heightAt(anchor.x,anchor.z),yaw=contextData.yaw??0;
 const group=new THREE.Group(),surfaces=new THREE.Group(),architecture=new THREE.Group(),details=new THREE.Group(),vegetation=new THREE.Group();
 group.name='Barrio Obrero · calles y contexto urbano';surfaces.name='Barrio · aceras y suelo exterior';architecture.name='Barrio · edificios cartografiados del entorno';details.name='Barrio · bordillos y mobiliario';vegetation.name='Barrio · arbolado registrado en PNOA';group.add(surfaces,architecture,details,vegetation);
 const resources={geometries:[],materials:[],textures:[]},maps=portMaterials();resources.textures.push(...Object.values(maps));
 const exclusions=(contextData.genericStreetExclusions||[]).map(r=>r.coordinates.map(p=>project(...p))),vegetationExclusions=(contextData.vegetationExclusions||[]).map(r=>r.coordinates.map(p=>project(...p)));
 const excludedBuildingIds=new Set(contextData.excludedBuildingIds||[]),excludedRoadIds=new Set(contextData.excludedRoadIds||[]),collisionPolygons=(contextData.collisionPolygons||[]).map(r=>r.coordinates.map(p=>project(...p)));
 const patches=(contextData.foundationPatches||[]).map(r=>({id:r.id,polygon:r.coordinates.map(p=>project(...p)),height:baseY+(r.heightOffsetM||0),margin:r.marginM??.8}));
 const focuses={},bounds=new THREE.Box3(),stats={...contextData.stats},qa={sourceKeys:(contextData.sources||[]).map(s=>s.id),buildingParts:[],groundSamples:[],trees:[],crossings:[],skippedTinyTriangles:0};
 const palette=Object.fromEntries((visitData.readingLegend||[]).map(r=>[r.id,r.color])),plan={outline:contextData.districtOutline||[],components:[]};
 for(const r of contextData.surfaces||[])plan.components.push({...r,kind:r.component.includes('garden')||r.component.includes('ground')?'garden':'path',period:r.regionId||'entorno',component:r.component,floor:null});
 for(const r of contextData.paths||[])plan.components.push({...r,kind:'path',geometryType:'LineString',width:r.widthM,period:'entorno',component:'barrio-calles',floor:null});
 for(const r of contextData.trees||[])plan.components.push({id:r.id,kind:'tree',coordinate:r.coordinate,coordinates:[r.coordinate],radius:r.crownRadiusM,treeKind:r.kind,period:'entorno',component:'barrio-arbolado',floor:null});
 for(const r of contextData.buildings||[])plan.components.push({id:r.id,coordinates:r.coordinates,holes:r.holes||[],kind:'context-building',period:'entorno',component:'barrio-frente-urbano',sourceId:r.id});
 for(const r of contextData.sharedContext?.buildings||[])plan.components.push({...r,id:'shared-'+r.id,kind:'context-building',period:'entorno',component:'barrio-frente-urbano'});
 let ground=heightAt,selected=null,readingMode='materials',disposed=false;
 function clear(){for(const r of resources.geometries)r.dispose();for(const r of resources.materials)r.dispose();resources.geometries.length=resources.materials.length=0;surfaces.clear();architecture.clear();details.clear();vegetation.clear();for(const k of ['buildingParts','groundSamples','trees','crossings'])qa[k].length=0;qa.skippedTinyTriangles=0;}
 function build(){
  clear();const batches=new Map();
  const add=(kind,g,color,part=null)=>{
   let geometry=g.index?g.toNonIndexed():g.clone();g.dispose();
   // Metre-scale atlas coordinates are stored in Float32 GPU attributes. Tiny
   // slivers from source/grid clipping may collapse after that conversion.
   const p=geometry.attributes.position,keep=[];let dropped=0;
   for(let i=0;i<p.count;i+=3){const ax=p.getX(i),ay=p.getY(i),az=p.getZ(i),bx=p.getX(i+1)-ax,by=p.getY(i+1)-ay,bz=p.getZ(i+1)-az,cx=p.getX(i+2)-ax,cy=p.getY(i+2)-ay,cz=p.getZ(i+2)-az,area2=(by*cz-bz*cy)**2+(bz*cx-bx*cz)**2+(bx*cy-by*cx)**2;if(area2<1e-13){dropped++;continue;}for(let j=0;j<3;j++)keep.push(p.getX(i+j),p.getY(i+j),p.getZ(i+j));}
   if(dropped){geometry.dispose();geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));qa.skippedTinyTriangles+=dropped;}
   if(!geometry.attributes.position.count){geometry.dispose();return;}
   geometry.computeVertexNormals();const position=geometry.attributes.position,c=new THREE.Color(color),colors=[],uv=[];
   for(let i=0;i<position.count;i++){const v=.986+noise(i+position.count)*.028;colors.push(c.r*v,c.g*v,c.b*v);uv.push(position.getX(i)/2,position.getZ(i)/2);}
   geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   if(part?.component==='barrio-tree-pit'&&!batches.has('tree-grate')){
    const split=divideTreePit(contextData,part,geometry);
    if(split){
     if(!maps['tree-grate'])resources.textures.push(maps['tree-grate']=treeGrateTexture());
     batches.set('tree-grate',[split.grate]);geometry=split.pit;
    }
   }
   if(!batches.has(kind))batches.set(kind,[]);batches.get(kind).push(geometry);
  };
  const box=(kind,x,y,z,w,h,d,angle,color)=>{if(w<=0||h<=0||d<=0)return;const g=new THREE.BoxGeometry(w,h,d);g.rotateY(angle);g.translate(x,y,z);add(kind,g,color);};
  const beam=(kind,a,b,w,d,color)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=B.clone().sub(A),l=delta.length();if(l<.001)return;const g=new THREE.BoxGeometry(w,l,d);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()));g.translate(...A.add(B).multiplyScalar(.5).toArray());add(kind,g,color);};
  const cylinder=(kind,x,y,z,r1,r2,h,color,n=10)=>{const g=new THREE.CylinderGeometry(r1,r2,h,n);g.translate(x,y,z);add(kind,g,color);};
  const face=(kind,points,color)=>{const a=[];for(let i=1;i<points.length-1;i++)a.push(...points[0],...points[i],...points[i+1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));add(kind,g,color);};
  const flat=(kind,outer,holes,y,color)=>{const rings=[outer,...holes],verts=rings.flat(),ix=THREE.ShapeUtils.triangulateShape(outer.map(v=>new THREE.Vector2(v.x,v.z)),holes.map(r=>r.map(v=>new THREE.Vector2(v.x,v.z)))),a=[];for(const t of ix)for(const i of t)a.push(verts[i].x,y,verts[i].z);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));add(kind,g,color);};
  const linePoints=r=>r.coordinates.map(p=>project(...p));
  const walk=(points,spacing,fn)=>{let next=0,travel=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.001)continue;for(;next<travel+l;next+=spacing){const t=(next-travel)/l;if(t>=0)fn({x:a.x+dx*t,z:a.z+dz*t},{x:dx/l,z:dz/l},next);}travel+=l;}return travel;};
  portFootways(contextData,ground,positions=>{
   const strip=new THREE.BufferGeometry();
   strip.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
   add('paving',strip,'#baa894');
  });
  const pavement=contextData.pavementMesh;
  if(pavement){
   const lift=pavement.surfaceLiftM??.035,vertices=pavement.vertices.map(([x,z])=>[x,ground(x,z)+lift,z]);
   for(const part of pavement.groups){
    const a=[];for(const ix of part.indices)a.push(...vertices[ix]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
    const {component}=part;
    const kind=component==='barrio-road'?'asphalt':['barrio-tree-bed','barrio-tree-pit'].includes(component)?'earth':'paving';
    const color=kind==='asphalt'?'#777d79':kind==='earth'?'#a99d83':component==='barrio-sidewalk'?'#bdbcb1':
      contextData.id==='barrio-context'&&component==='barrio-plaza'?'#afa497':'#c2ae9f';
    add(kind,g,color,part);
    for(let i=0;i<part.indices.length;i+=3){
     const p=part.indices.slice(i,i+3).map(ix=>vertices[ix]);
     qa.groundSamples.push({kind:component,x:p.reduce((s,v)=>s+v[0]/3,0),z:p.reduce((s,v)=>s+v[2]/3,0)});
    }
   }
  }
  const sourcePolygons=(contextData.surfaces||[]).map(r=>({component:r.component,outer:linePoints(r),holes:(r.holes||[]).map(p=>p.map(q=>project(...q)))}));
  const contains=(kind,x,z)=>sourcePolygons.some(r=>r.component===kind&&pointInPolygon(x,z,r.outer)&&!r.holes.some(h=>pointInPolygon(x,z,h)));
  const paint=(a,b,width,color,kind='road-paint')=>{const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.001)return;const nx=-dz/l*width/2,nz=dx/l*width/2,points=[{x:a.x+nx,z:a.z+nz},{x:b.x+nx,z:b.z+nz},{x:b.x-nx,z:b.z-nz},{x:a.x-nx,z:a.z-nz}];face(kind,points.map(p=>[p.x,ground(p.x,p.z)+.054,p.z]),color);};
  for(const road of contextData.roads||[]){if(!road.paintCenterLine)continue;
   const points=linePoints(road);
   if(avenueLine({road,points,inside:q=>contains('barrio-road',q.x,q.z),paint}))continue;
   walk(points,7,(p,d)=>{const a={x:p.x-d.x*1.15,z:p.z-d.z*1.15},b={x:p.x+d.x*1.15,z:p.z+d.z*1.15};if(contains('barrio-road',a.x,a.z)&&contains('barrio-road',b.x,b.z))paint(a,b,.10,'#dfded1');});}
  for(const row of contextData.crossings||[]){let stripes=0;walk(linePoints(row),.85,(p,d)=>{const n={x:-d.z,z:d.x},a={x:p.x-n.x*1.55,z:p.z-n.z*1.55},b={x:p.x+n.x*1.55,z:p.z+n.z*1.55};if(contains('barrio-road',a.x,a.z)&&contains('barrio-road',b.x,b.z)){paint(a,b,.45,'#e1dfd0');stripes++;}});qa.crossings.push({id:row.id,stripes,photoPosition:true});}
  for(const row of contextData.pavingJoints||[]){const p=linePoints(row);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)));for(let j=0;j<steps;j++)paint({x:lerp(a.x,b.x,j/steps),z:lerp(a.z,b.z,j/steps)},{x:lerp(a.x,b.x,(j+1)/steps),z:lerp(a.z,b.z,(j+1)/steps)},.065,'#96998d','court-joint');}}
  for(const row of contextData.parkingRows||[]){walk(linePoints(row),2.6,(p,d)=>{const n={x:-d.z,z:d.x},a={x:p.x-n.x*2.1,z:p.z-n.z*2.1},b={x:p.x+n.x*2.1,z:p.z+n.z*2.1};if(contains('barrio-road',a.x,a.z)&&contains('barrio-road',b.x,b.z))paint(a,b,.075,'#d5d6ca');});}
  for(const row of contextData.curbLines||[])walk(linePoints(row),.8,(p,d)=>box('kerb',p.x,ground(p.x,p.z)+.10,p.z,.77,row.heightM||.13,row.widthM||.16,-Math.atan2(d.z,d.x),'#c1beae'));
  for(const row of contextData.benches||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),c=Math.cos(row.yaw),s=Math.sin(row.yaw),at=(x,h,z)=>[p.x+x*c+z*s,y+h,p.z-x*s+z*c];for(const x of [-.68,.68]){box('garden-steel',...at(x,.27,0),.075,.54,.46,row.yaw,'#566452');box('garden-steel',...at(x,.73,-.22),.07,.8,.07,row.yaw,'#566452');}for(let k=0;k<4;k++)box('garden-wood',...at(0,.52,-.18+k*.12),1.9,.055,.1,row.yaw,'#9b8060');for(let k=0;k<3;k++)box('garden-wood',...at(0,.74+k*.13,-.23),1.9,.10,.045,row.yaw,'#9b8060');}

  // Exact parcel outlines and courtyard holes; facade rhythms, sills and small
  // roof detailing are visual context, never asserted as a measured survey.
  const footprintRows=[...(contextData.buildings||[]),...(contextData.sharedContext?.architectureEnvelopes||contextData.sharedContext?.buildings||[])].map(r=>({outer:planRing(r.coordinates,project),holes:(r.holes||[]).map(h=>planRing(h,project))}));
  const insideBuilding=footprintTest(footprintRows,pointInPolygon);
  const segmentDistance=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz,t=l2?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l2)):0;return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);};
  const buildingClearance=(x,z)=>insideBuilding(x,z)?0:footprintRows.reduce((best,row)=>[row.outer,...row.holes].reduce((distance,ring)=>ring.reduce((d,a,i)=>Math.min(d,segmentDistance(x,z,a,ring[(i+1)%ring.length])),distance),best),Infinity);
  // Ciudad Dormida, Tipo XII (catálogo municipal G-V 2.12). Seven
  // open bays on the documented plaza face only; dimensions are interpretive.
  function independenciaArcade(row,ring,outer,a,b,l,normal,roofY,facade){
   if(row.id!=='cat-8141401YJ3984A_part1-0'||ring!==outer||row.coordinates?.length!==9||row.holes?.length||row.displayHeightM!==5.8||Math.abs(l-24.904826)>.20)return false;
   const near=(p,ref)=>{const q=project(...ref);return Math.hypot(p.x-q.x,p.z-q.z)<.08;};
   const endN=[-.2251691,39.6624821],endS=[-.2253325,39.6622968];
   if(!((near(a,endN)&&near(b,endS))||(near(b,endN)&&near(a,endS))))return false;
   const pitch=l/7,half=pitch*.38,spring=2.03,rise=2*half*.46,depth=.22,steps=12;
   const foot=(u)=>ground(lerp(a.x,b.x,u/l),lerp(a.z,b.z,u/l));
   if(roofY-Math.max(foot(0),foot(l/2),foot(l))<spring+rise+.4)return false;
   const at=(u,y,v=0)=>[lerp(a.x,b.x,u/l)-normal.x*v,y,lerp(a.z,b.z,u/l)-normal.z*v];
   const paint=(kind,verts,color)=>face(kind,verts,color);
   const wall=(u,v,lu,lv)=>paint('residential-wall',[at(u,lu),at(v,lv),at(v,roofY),at(u,roofY)],facade);
   const pier=(u,v)=>wall(u,v,foot(u)-.03,foot(v)-.03);
   let last=0;
   for(let j=0;j<7;j++){
    const c=pitch*(j+.5),left=c-half,right=c+half;
    pier(last,left);
    const top=(u)=>foot(u)+spring+rise*Math.sqrt(Math.max(0,1-((u-c)/half)**2));
    const jamb=(u)=>{const lo=foot(u)-.03,hi=top(u);paint('residential-wall',[at(u,lo),at(u,hi),at(u,hi,depth),at(u,lo,depth)],facade);};
    jamb(left);jamb(right);
    for(let k=0;k<steps;k++){
     const u=lerp(left,right,k/steps),v=lerp(left,right,(k+1)/steps),yu=top(u),yv=top(v);
     wall(u,v,yu,yv);
     paint('residential-wall',[at(u,yu),at(v,yv),at(v,yv,depth),at(u,yu,depth)],facade);
    }
    last=right;
   }
   pier(last,l);
   return true;
  }
  // Ciudad Dormida G-V 2.14, Cendoya: only the NE street face of P3.
  // Catalogue proportions and historic photographs guide this rendering; no access change.
  function cendoya137Arcade(row,ring,outer,a,b,l,normal,roofY){
   if(row.id!=='cat-8041607YJ3984A_part3-0'||ring!==outer||row.coordinates?.length!==5||row.holes?.length||row.displayHeightM!==8||Math.abs(l-24.693536)>.20)return false;
   const near=(p,ref)=>{const q=project(...ref);return Math.hypot(p.x-q.x,p.z-q.z)<.08;};
   const endNW=[-.2254489,39.6622418],endSE=[-.2252117,39.662116];
   if(near(a,endNW)&&near(b,endSE)){const first=a;a=b;b=first;}
   else if(!(near(a,endSE)&&near(b,endNW)))return false;
   const centers=[.087,.229,.365,.646,.780,.919],portal=.501;
   const half=.0535*l,doorHalf=.0275*l,spring=1.85,rise=2*half*.47,depth=.22,steps=12;
   const foot=(u)=>ground(lerp(a.x,b.x,u/l),lerp(a.z,b.z,u/l));
   if(roofY-Math.max(foot(0),foot(l/2),foot(l))<6.9)return false;
   const at=(u,y,v=0)=>[lerp(a.x,b.x,u/l)-normal.x*v,y,lerp(a.z,b.z,u/l)-normal.z*v];
   const p=(u,y,v=0)=>at(u,foot(u)+y,v);
   const plaster='#d9cdb5',lining='#cabc9f',trim='#e7e0d1',base='#afa087';
   const wall=(u,v,lu,lv)=>face('residential-wall',[at(u,lu),at(v,lv),at(v,roofY),at(u,roofY)],plaster);
   const ribbon=(m,u,v,lo,hi,d,color)=>face(m,[p(u,lo,d),p(v,lo,d),p(v,hi,d),p(u,hi,d)],color);
   const pier=(u,v)=>{wall(u,v,foot(u)-.03,foot(v)-.03);ribbon('residential-wall',u,v,0,.57,-.008,base);};
   const trimReveal=(u,y,dep)=>face('residential-wall',[p(u,0),p(u,y),p(u,y,dep),p(u,0,dep)],lining);
   const arch={kind:'arch',w:half},door={kind:'door',w:doorHalf,c:portal};
   const openings=[...centers.map(c=>({...arch,c})),door].sort((a,b)=>a.c-b.c);
   const lintel=3.0;let last=0;
   for(const o of openings){
    const c=o.c*l,L=c-o.w,R=c+o.w;
    pier(last,L);
    if(o.kind==='door'){
     const d=.12;wall(L,R,foot(L)+lintel,foot(R)+lintel);
     trimReveal(L,lintel,d);trimReveal(R,lintel,d);
     face('residential-wall',[p(L,lintel),p(R,lintel),p(R,lintel,d),p(L,lintel,d)],lining);
     ribbon('residential-wall',L,R,0,lintel,d,'#59483d');
     const f=.10;
     ribbon('residential-wall',L-f,L,0,lintel+.10,-.016,trim);
     ribbon('residential-wall',R,R+f,0,lintel+.10,-.016,trim);
     ribbon('residential-wall',L,R,lintel,lintel+.10,-.016,trim);
    }else{
     const top=(u)=>spring+rise*Math.sqrt(Math.max(0,1-((u-c)/o.w)**2));
     trimReveal(L,spring,depth);trimReveal(R,spring,depth);
     for(let k=0;k<steps;k++){
      const u=lerp(L,R,k/steps),v=lerp(L,R,(k+1)/steps),yu=top(u),yv=top(v);
      wall(u,v,foot(u)+yu,foot(v)+yv);
      face('residential-wall',[p(u,yu),p(v,yv),p(v,yv,depth),p(u,yu,depth)],lining);
     }
    }
    last=R;
   }
   pier(last,l);
   ribbon('residential-wall',0,l,3.83,3.96,-.042,trim);
   for(const c of centers){
    const x=c*l;
    ribbon('residential-wall',x-.75,x+.75,4.76,6.52,-.019,trim);
    ribbon('residential-window',x-.61,x+.61,4.88,6.38,-.027,'#a8a398');
   }
   const x=portal*l;
   ribbon('residential-wall',x-.46,x+.46,4.98,5.90,-.02,trim);
   ribbon('residential-window',x-.34,x+.34,5.11,5.77,-.027,'#938c80');
   return true;
  }
  function surveyedFacade({row,ring,outer,i,a,b,L,nx,nz,bottom,floor,roofY,facade}){
   if(ring!==outer)return;
   if(bodegaLlorenteNative(row,outer,i,floor,roofY)&&emitBodegaLlorente({
    a:[b.x,b.z],b:[a.x,a.z],nx,nz,gradeA:ground(b.x,b.z),gradeB:ground(a.x,a.z),
    bottomA:bottom,bottomB:bottom,roof:roofY,emit:(P,c,k)=>face(k,P,c)
   }))return {windows:4};
   const normal={x:nx,z:nz};
   const cendoya=cendoya137Arcade(row,ring,outer,a,b,L,normal,roofY);
   if(!cendoya&&!independenciaArcade(row,ring,outer,a,b,L,normal,roofY,facade))return;
   beam('residential-trim',[a.x,roofY+.08,a.z],[b.x,roofY+.08,b.z],.18,.18,'#dfd2bc');
   return {windows:cendoya?7:0};
  }
  portFronts({contextData,footprintRows,insideBuilding,project,ground,signedArea,flat,batches,qa,
   surveyedFacade,roofOverride:llorenteP3Native});

  let adjustedCrowns=0,suppressedTrees=0;
  const grove=orchard(batches);
  for(const[i,row]of(contextData.trees||[]).entries()){
   const p=project(...row.coordinate),base=ground(p.x,p.z),h=row.heightM,distance=buildingClearance(p.x,p.z),gap=.45;
   // Photo-traced trunks are retained. Crown shape and size were interpreted;
   // constrain their complete horizontal envelope so foliage cannot penetrate
   // a facade or fill an interior through a physical window opening. The 1.25
   // factor covers the displaced 0.38r lobes plus their 0.80r canopy radius;
   // the extra 0.35 m also covers the palm-frond lateral width.
   const r=Math.min(row.crownRadiusM,Math.max(0,(distance-gap-.35)/1.25)),envelope=1.25*r+.35,planTree=plan.components.find(c=>c.id===row.id);
   if(planTree){planTree.sourceRadius=row.crownRadiusM;planTree.radius=r>0?envelope:0;planTree.crownConstrainedByArchitecture=r<row.crownRadiusM;}
   if(distance===0||r<.12){suppressedTrees++;qa.trees.push({id:row.id,coordinate:row.coordinate,rendered:false,trunkInsideBuilding:true,nearestBuildingDistanceM:0});continue;}
   if(r<row.crownRadiusM)adjustedCrowns++;
   grove.tree({i,p,base,h,r,kind:row.kind,beam,cylinder});
   qa.trees.push({id:row.id,coordinate:row.coordinate,baseM:base,heightM:h,photoPosition:true,dimensionsInterpretive:true,rendered:true,trunkInsideBuilding:false,nearestBuildingDistanceM:distance,sourceCrownRadiusM:row.crownRadiusM,displayCrownParameterM:r,maximumHorizontalRadiusM:envelope,requiredFacadeGapM:gap});
  }
  stats.treeCrownsAdjusted=adjustedCrowns;stats.treeTrunksSuppressed=suppressedTrees;
  for(const row of contextData.shrubs||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),r=Math.min(row.radiusM,Math.max(0,(buildingClearance(p.x,p.z)-.25)/1.1));if(r<=0)continue;for(let k=0;k<3;k++){const a=k*2.4,g=new THREE.IcosahedronGeometry(1,1);g.scale(r*.8,.42,r*.8);g.translate(p.x+Math.cos(a)*r*.3,y+.45,p.z+Math.sin(a)*r*.3);add('foliage',g,['#778664','#8a9270','#7b895e'][k]);}}
  for(const row of contextData.lamps||[]){const p=project(...row.coordinate),y=ground(p.x,p.z),h=row.heightM||5.3;cylinder('street-steel',p.x,y+h/2,p.z,.035,.075,h,'#596a58',8);if(row.heritageStyle){box('lamp',p.x,y+h+.17,p.z,.25,.4,.25,0,'#d4d6c0');box('street-steel',p.x,y+h+.41,p.z,.39,.075,.39,0,'#596a58');box('street-steel',p.x,y+h-.06,p.z,.31,.075,.31,0,'#596a58');for(const x of [-.14,.14])for(const z of [-.14,.14])box('street-steel',p.x+x,y+h+.17,p.z+z,.022,.47,.022,0,'#596a58');}else{beam('street-steel',[p.x,y+h,p.z],[p.x+.55,y+h+.08,p.z],.045,.045,'#788273');box('lamp',p.x+.6,y+h+.08,p.z,.44,.075,.2,0,'#dcdec8');}}
  grove.emit();
  // The measured arcades and the clipped paths use independent triangles.
  // Preserve the smaller indexed facade batches and UVs when both share a
  // material. An identity index leaves the original hard normals intact.
  for(const parts of batches.values()){
   if(!parts.some(g=>g.index))continue;
   for(const g of parts)if(!g.index){
    const n=g.getAttribute('position').count;
    const Index=n>65535?Uint32Array:Uint16Array;
    const indices=new Index(n);
    for(let i=0;i<n;i++)indices[i]=i;
    g.setIndex(new THREE.BufferAttribute(indices,1));
   }
  }
  for(const [kind,parts] of batches){
   const geometry=mergeGeometries(parts,false);
   parts.forEach(g=>g.dispose());geometry.computeBoundingBox();geometry.computeBoundingSphere();
   const map=maps[kind]||(kind==='residential-roof'?maps.roof:kind==='residential-wall'||kind==='kerb'?maps.concrete:null);
   const grate=kind==='tree-grate',metal=grate||['street-steel','residential-frame'].includes(kind);
   const material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map,bumpMap:map,
    bumpScale:kind==='gravel'?.022:kind==='concrete'?.015:.005,roughness:kind==='residential-window'?.65:metal?.75:1,
    metalness:metal?.22:0,side:THREE.DoubleSide});
   if(kind==='residential-window')lightWindowSheet(material);
   if(kind==='leaf-crown'){material.side=THREE.FrontSide;material.alphaTest=.31;material.alphaToCoverage=true;material.bumpMap=null;}
   const mesh=new THREE.Mesh(geometry,material);
   const flat=grate||['asphalt','paving','gravel','concrete','garden','earth','road-paint','court-joint'].includes(kind);
   const tree=['wood','foliage','leaf-crown'].includes(kind),residential=kind.startsWith('residential');
   mesh.name='Barrio · entorno · '+kind;mesh.castShadow=!flat;mesh.receiveShadow=true;
   mesh.userData={barrioContext:true,component:residential?'barrio-frente-urbano':tree?'barrio-arbolado':
     kind==='asphalt'||kind==='road-paint'?'barrio-calles':'barrio-accesos',period:'entorno',readingLayer:'entorno',
     materialKind:grate?'earth':kind,...(grate?{barrioTreeGrate:19}:{}),baseColor:material.color.clone(),baseMap:map,interpretive:true};
   (flat?surfaces:tree?vegetation:residential?architecture:details).add(mesh);
   resources.geometries.push(geometry);resources.materials.push(material);
  }
  updateFocuses();style();group.updateMatrixWorld(true);bounds.setFromObject(group);stats.meshes=resources.geometries.length;stats.triangles=resources.geometries.reduce((s,g)=>s+(g.index?.count??g.attributes.position.count)/3,0);stats.fixedBarrioDatumM=baseY;stats.skippedTinyTriangles=qa.skippedTinyTriangles;
 }
 function updateFocuses(){for(const[id,row]of Object.entries(contextData.focusSpecs||{})){const p=project(...row.targetCoordinates),target=new THREE.Vector3(p.x,ground(p.x,p.z)+(row.targetHeight||1),p.z),offsets=[row.far,row.near].map(v=>{let y=Math.max(v[1],ground(p.x+v[0],p.z+v[2])+2.5-target.y);for(const t of qa.trees){if(!t.rendered)continue;const q=project(...t.coordinate);if(Math.hypot(p.x+v[0]-q.x,p.z+v[2]-q.z)<t.maximumHorizontalRadiusM+.8)y=Math.max(y,t.baseM+t.heightM+1.2-target.y);}for(const r of [...(contextData.buildings||[]),...(contextData.sharedContext?.architectureEnvelopes||[])]){const ring=planRing(r.coordinates,project),holes=(r.holes||[]).map(h=>planRing(h,project)),x=p.x+v[0],z=p.z+v[2];if(pointInPolygon(x,z,ring)&&!holes.some(h=>pointInPolygon(x,z,h))){const h=r.displayHeightM||r.surfaceHeightEstimate||Math.max(3.1,(r.levels||1)*3);y=Math.max(y,ground(x,z)+h+1.5-target.y);}}return[v[0],y,v[2]];}),radius=row.radius||100;focuses[id]={id,label:row.label,coordinate:row.targetCoordinates,coordinates:row.targetCoordinates,target,offset:offsets[0],closeOffset:offsets[1],bounds:new THREE.Box3(new THREE.Vector3(p.x-radius,baseY-1,p.z-radius),new THREE.Vector3(p.x+radius,baseY+35,p.z+radius)),components:[id],elevation:target.y-baseY,localTarget:[(p.x-anchor.x)*Math.cos(yaw)-(p.z-anchor.z)*Math.sin(yaw),target.y-baseY,(p.x-anchor.x)*Math.sin(yaw)+(p.z-anchor.z)*Math.cos(yaw)],floor:null,regionId:row.regionId||'entorno',readingLayer:row.regionId||'entorno',kind:'context',fitBounds:false,fov:row.fov||54,minDistance:5,sourceConfidence:'Mapped PNOA and cadastral setting, interpreted heights and furniture; not a current condition survey.'};}}
 function style(){group.traverse(mesh=>{if(!mesh.isMesh)return;const d=mesh.userData,m=mesh.material,periods=readingMode==='periods',leaf=d.materialKind==='leaf-crown',map=periods&&!leaf?null:d.baseMap,bump=leaf?null:map;if(m.map!==map||m.bumpMap!==bump){m.map=map;m.bumpMap=bump;m.needsUpdate=true;}if(m.vertexColors===periods){m.vertexColors=!periods;m.needsUpdate=true;}m.color.copy(d.baseColor);if(periods)m.color.set(palette[d.period]||'#8ebbc2');const active=selected===d.component||(focuses[selected]&&focuses[selected].regionId===d.period);m.emissive.set(active?'#344936':'#000000');m.emissiveIntensity=active?.08:0;});}
 function bindGround(fn){if(disposed||typeof fn!=='function')return api;ground=fn;build();return api;}
 function selectFocus(id){selected=id||null;style();return focuses[id]||null;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';style();return readingMode;}
 function dispose(){if(disposed)return;disposed=true;clear();for(const t of resources.textures)t.dispose();resources.textures.length=0;group.clear();}
 const api={group,vegetation,patches,exclusions,vegetationExclusions,excludedBuildingIds,excludedRoadIds,collisionPolygons,focuses,bounds,plan,stats,qa,ownedResources:resources,bindGround,selectFocus,setReadingMode,dispose,getState:()=>({selected,readingMode,datumM:baseY})};group.userData={id:'barrio-context',coordinateSystem:'Global atlas x/z metres',ownedResources:resources,stats};build();return api;
}
