import {ensancharSagrari} from './entorno-sagrari.js';
import {entornoSantaMaria} from './entorno-santa-maria.js';
import {layCourse,identifyCourse,readCourse} from './quarter-paving.js';
import {registerDrawnWays} from './context-road-fragments.js';
import {addFootways,withCavallersReturn} from './footway-edges.js';
import {quarterElevations,oldTownMaterials,lightWindowSheet} from './quarter-elevations.js';
import {cavallersNorth} from './cavallers-north.js';
import {andreu16Front,emitAndreu16Front} from './sagunto-sector21-andreu16-front.js';
import {applyContextFinish,setContextFinishReading} from './heritage-context-finish.js';
import * as THREE from 'three';
import {buildingOccupancy,pointInPolygon,segmentDistance,roadWidth} from './urban-surface.js';
import {createPavingTessellator} from './conforming-paving.js';
import {createSantaMariaPublicRealm} from './santa-maria-public-realm.js';

// Compact, source-registered surroundings of Santa María. The ordinary houses
// are deliberately schematic: source footprints, patios, storeys and roof-height
// estimates are retained; individual domestic facades have not been surveyed.
const DEFAULT_COORDINATE=[-.27910948,39.67903398],YAW=1.173;
const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const geographical=(x,z)=>[-.278+x/(111320*Math.cos(39.679*Math.PI/180)),39.679-z/111320];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noise=n=>{const x=Math.sin(n*127.17+31.7)*43758.5453;return x-Math.floor(x);};
const hash=s=>[...String(s)].reduce((a,c)=>(a*33+c.charCodeAt(0))>>>0,5381);
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]||0;
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0)/2;
const mid=p=>({x:p.reduce((s,a)=>s+a.x,0)/p.length,z:p.reduce((s,a)=>s+a.z,0)/p.length});
const clean=(coordinates,project)=>{const out=(coordinates||[]).map(c=>project(...c)).filter(p=>Number.isFinite(p.x+p.z));if(out.length>1&&Math.hypot(out[0].x-out.at(-1).x,out[0].z-out.at(-1).z)<.02)out.pop();return out;};
const color=c=>c?.isColor?c:new THREE.Color(c);
const scaleColor=(c,n)=>color(c).clone().multiplyScalar(n);
const rect=(x0,z0,x1,z1)=>[{x:x0,z:z0},{x:x1,z:z0},{x:x1,z:z1},{x:x0,z:z1}];
// Existing transverse paint, georeferenced independently in PNOA 2024/2021.
// The unclassified short NE fragment intentionally remains out of the model.
const CAVALLERS_PAINT=[
 [[-0.278881989,39.679238712],[-0.278848824,39.679231213],[-0.278848672,39.679235083],[-0.278881837,39.679242582]],
 [[-0.278885707,39.67923011],[-0.278851618,39.679222401],[-0.278851466,39.679226271],[-0.278885555,39.67923398]],
 [[-0.278890324,39.679222396],[-0.278854765,39.679213516],[-0.278854613,39.679217386],[-0.278890172,39.679226266]],
 [[-0.278893665,39.6792145],[-0.278857689,39.679204382],[-0.278857533,39.679208342],[-0.27889351,39.67921846]],
 [[-0.27889114,39.67920458],[-0.278860334,39.679196401],[-0.278860175,39.679200451],[-0.278890981,39.67920863]]
];
// Two different roof bodies of the same parcel, registered on the 2025
// ICV orthophoto. The rise of the gable is an interpretation, not survey data.
const TARONGERS_ROOFS={
 'cat-3458304YJ3935G_part1-0':{type:'gable',axis:[[-.27997475,39.67923113],[-.27969125,39.67920824]],rise:1.55,
  colors:['#b8aea2','#a39583'],source:'ICV RGB 2025 and PNOA 2024'},
 'cat-3458304YJ3935G_part2-0':{type:'flat',color:'#b48d73',source:'ICV RGB 2025 and PNOA 2024'}
};
// Exterior openings documented by the municipal PEPCHAS, Tomo III, PDF
// pp. 173–175. The ICV door coordinates identify the exact cadastral edge.
// These are visual proportions, not surveyed or asserted current paint.
const TARONGERS_FRONTS={
 'cat-3458304YJ3935G_part2-0':{edge:7,num:5,door:.486,page:173},
 'cat-3458305YJ3935G_part4-0':{edge:3,num:4,door:.571,page:174},
 'cat-3458306YJ3935G_part1-0':{edge:14,num:3,door:.581,page:175}
};

function buildTarongersFront(batch,cue,a,c,sign,eave,ground,facade,qa,fid){
 const L=Math.hypot(c.x-a.x,c.z-a.z),dx=(c.x-a.x)/L,dz=(c.z-a.z)/L,nx=dz*sign,nz=-dx*sign;
 const along=(u,y,v=0)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v];
 const yAt=u=>{const [x,,z]=along(u,0);return ground(x,z);},angle=-Math.atan2(dz,dx);
 const holes=[],W=(center,width,y,h,type)=>{const u=center*L,lo=u-width/2,hi=u+width/2;if(lo>.24&&hi<L-.24&&h>.38)holes.push({lo,hi,bottom:y,top:Math.min(eave-.40,y+h),type});};
 const levels=cue.num===4?[.49]:[.395,.708];
 const H=Math.max(1,eave-yAt(L*.5));
 const x0=cue.door*L,doorBase=yAt(x0)+.025;
 if(cue.num===5){
  const upper=[.069,.186,.305,.425,.545,.664,.783,.912];
  for(const z of levels)for(const u of upper)W(u,z>.6?1.00:1.04,eave-H*(1-z),1.28,'window');
  W(cue.door,1.22,doorBase,2.50,'door');
  for(const u of[.072,.174,.275,.384,.625,.755,.887])W(u,u>.6?1.05:.82,yAt(u*L)+.47,1.48,'bars');
 }else if(cue.num===4){
  W(cue.door,1.38,doorBase,2.37,'door');
  const n=.185;W(n,.51,yAt(n*L)+.07,1.88,'door');
  W(.60,1.02,eave-H*(1-levels[0]),1.63,'guard');
 }else{
  W(cue.door,1.19,doorBase,2.45,'door');
  for(const u of[.223,.846])W(u,.90,yAt(u*L)+.52,1.46,'bars');
  for(const z of levels)for(const u of[.269,.766])W(u,1.12,eave-H*(1-z),1.72,'window');
 }
 const F=(k,x0,x1,y0,y1,tint,v=0)=>batch.quad(k,along(x0,y0,v),along(x1,y0,v),along(x1,y1,v),along(x0,y1,v),tint);
 const box=(k,u,y,v,w,h,d,tint)=>{const [x,,z]=along(u,y,v);batch.box(k,x,y,z,w,h,d,angle,tint);};
 // Clip the facade strip to the actual holes first. Recesses have jambs
 // and a continuous backing panel; the context does not expose an enterable interior.
 const xs=[0,L,...holes.flatMap(o=>[o.lo,o.hi])].sort((a,b)=>a-b);
 const plinth=cue.num===4?.76:.59;
 for(let i=1;i<xs.length;i++){
  const l=xs[i-1],r=xs[i],mid=(l+r)/2;if(r-l<.00001)continue;
  const at=holes.filter(o=>o.lo<mid&&o.hi>mid).sort((a,c)=>a.bottom-c.bottom);
  let y=[yAt(l)-.75,yAt(r)-.75];
  for(const o of at){
   const b0=Math.max(y[0],o.bottom),b1=Math.max(y[1],o.bottom);
   if(b0>y[0]+1e-5||b1>y[1]+1e-5)batch.quad('plaster',along(l,y[0]),along(r,y[1]),along(r,b1),along(l,b0),facade);
   y=[Math.max(y[0],o.top),Math.max(y[1],o.top)];
  }
  batch.quad('plaster',along(l,y[0]),along(r,y[1]),along(r,eave),along(l,eave),facade);
  const lowest=at[0]?.bottom??Infinity,a0=yAt(l)-.07,c0=yAt(r)-.07;
  const a1=Math.min(a0+plinth,lowest-.012),c1=Math.min(c0+plinth,lowest-.012);
  if(a1>a0+.01&&c1>c0+.01)batch.quad('stone',along(l,a0,.025),along(r,c0,.025),along(r,c1,.025),along(l,a1,.025),'#b2a58d');
 }
 for(const o of holes){
  if(o.top<o.bottom+.07)continue;
  const A=along(o.lo,o.bottom),B=along(o.hi,o.bottom),C=along(o.hi,o.top),D=along(o.lo,o.top);
  const backV=-.125,AA=along(o.lo,o.bottom,backV),BB=along(o.hi,o.bottom,backV),CC=along(o.hi,o.top,backV),DD=along(o.lo,o.top,backV);
  for(const strip of[[A,D,DD,AA],[C,B,BB,CC],[D,C,CC,DD],[B,A,AA,BB]])batch.quad('plaster',...strip,scaleColor(facade,.92));
  batch.quad(o.type==='door'?'wood':'glass',AA,BB,CC,DD,o.type==='door'?'#736b5e':'#586464');
  const center=(o.lo+o.hi)/2,height=o.top-o.bottom,width=o.hi-o.lo;
  if(o.type==='door'){
   box('wood',center,(o.top+o.bottom)/2,backV+.03,.045,height,.035,'#5d584e');
  }else{
   box('stone',center,o.bottom-.052,.066,width+.20,.095,.16,'#c7bdab');
   box('wood',center,(o.top+o.bottom)/2,backV+.018,.035,height,.032,'#6d6659');
  }
  if(o.type==='bars'||o.type==='guard'){
   const v=o.type==='guard'?.067:.027,f=o.type==='guard'?.46:.91,count=o.type==='guard'?8:6;
   for(let j=0;j<count;j++)box('iron',o.lo+width*(j+1)/(count+1),o.bottom+height*f*.5,v,.031,height*f,.037,'#4c5150');
   for(const t of[.13,f*.93])box('iron',center,o.bottom+height*t,v,width,.034,.037,'#424a48');
  }
 }
 if(cue.num===5){
  const rest=scaleColor(facade,.92),y=yAt(L*.5)+H*.30;
  F('stone',.02,L-.02,y,y+.083,rest,.051);F('stone',.02,L-.02,y+.19,y+.237,rest,.048);
  for(const u of [L*.222,L*.504,L*.77])F('plaster',u-.039,u+.039,yAt(u)+.045,eave-.15,scaleColor(facade,.89),.036);
 }
 if(cue.num===3){
  for(const z of levels){
   const y=eave-H*(1-z)-.12,x0=L*.14,x1=L*.88,center=(x1+x0)/2;
   box('stone',center,y,.44,x1-x0,.145,.88,'#c2b9a9');
   for(let j=0;j<=30;j++)box('iron',x0+.025+(x1-x0-.05)*j/30,y+.50,.84,.025,.85,.032,'#434b49');
   for(const h of[.19,.94])box('iron',center,y+h,.84,x1-x0,.042,.044,'#434b49');
   for(const u of[x0,x1])box('iron',u,y+.94,.46,.039,.043,.74,'#434b49');
  }
 }
 qa.push({part:fid,edge:cue.edge,number:cue.num,portal:cue.door,length:L,page:cue.page,levels:levels.length,balconies:cue.num===3?2:0,
  apertures:holes.map(o=>({...o})),parity:'archival composition, current color unverified'});
}

function ridgeHalf(poly,signed,sign){
 const out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],c=poly[(i+1)%poly.length],u=signed(a)*sign,v=signed(c)*sign;
  if(u>=0)out.push(a);if((u>0&&v<0)||(u<0&&v>0)){const t=u/(u-v);out.push({x:a.x+(c.x-a.x)*t,z:a.z+(c.z-a.z)*t});}
 }
 return out;
}
const PERIOD_COLORS={medieval:'#d6bd8b',modern:'#d4a578',contemporary:'#77b8c7',mixed:'#be98d6',interpretation:'#929ba0'};

function makeTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 if(kind==='roof-panel'||kind==='roof-terrace'){
  const sheet=kind==='roof-panel';
  ctx.fillStyle=sheet?'#eeeae1':'#e9dfd0';ctx.fillRect(0,0,256,256);
  if(sheet){
   // Long construction seams, oriented by the measured ridge in triangle().
   ctx.fillStyle='rgba(75,70,62,.13)';ctx.fillRect(3,0,2,256);
   ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(5,0,2,256);
   for(let i=0;i<5;i++){ctx.fillStyle='rgba(80,77,70,.025)';ctx.fillRect(22+i*50,0,13,256);}
  }else{
   ctx.fillStyle='rgba(121,113,102,.14)';
   for(let y=0;y<256;y+=16){ctx.fillRect(0,y,256,1);for(let x=y%32?8:0;x<256;x+=16)ctx.fillRect(x,y,1,16);}
  }
  for(let n=0;n<1900;n++){ctx.fillStyle=n%2?'rgba(75,68,61,.05)':'rgba(255,250,231,.12)';ctx.fillRect(noise(n+12)*256,noise(n+39)*256,1.4,.85);}
  const t=new THREE.CanvasTexture(c);t.name=sheet?'Tarongers · juntes longitudinals de coberta':'Tarongers · gra i juntes de terrassa';
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 ctx.fillStyle=kind==='tile'?'#b8a58f':kind==='paving'?'#c3bbae':'#d6d0c3';ctx.fillRect(0,0,256,256);
 const rows=kind==='tile'?22:kind==='paving'?15:7,cols=kind==='tile'?16:kind==='paving'?8:4;
 const dx=256/cols,dy=256/rows;
 for(let r=0;r<rows;r++)for(let k=-1;k<cols;k++){
  const v=noise(r*47+k+128),x=k*dx+(r%2?dx/2:0),y=r*dy;
  ctx.fillStyle=kind==='tile'?`hsl(${29+v*5},${16+v*10}%,${66+v*12}%)`:`hsl(${34+v*5},${7+v*8}%,${75+v*12}%)`;ctx.fillRect(x+1,y+1,dx-1.8,dy-1.6);
  if(kind==='tile'){ctx.fillStyle='rgba(255,248,222,.18)';ctx.fillRect(x+dx*.22,y+1,dx*.18,dy-2);}
 }
 for(let n=0;n<950;n++){ctx.fillStyle=n%2?'rgba(30,25,19,.045)':'rgba(255,253,238,.08)';ctx.fillRect(noise(n+12)*256,noise(n+49)*256,1.6,.9);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

class Batch{
 constructor(){this.parts=new Map();}
 triangle(kind,a,b,c,tint='#ffffff',customUV=null){
  const col=color(tint);let d=this.parts.get(kind);if(!d){d={p:[],u:[],c:[]};this.parts.set(kind,d);}
  const n=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...c),new THREE.Vector3(...a)));
  const horizontal=Math.abs(n.y)>=Math.max(Math.abs(n.x),Math.abs(n.z)),alongX=Math.abs(n.z)>=Math.abs(n.x),repeat=kind==='paving'?2.4:kind==='tile'?3:4;
  for(const [i,v]of[a,b,c].entries()){d.p.push(...v);d.c.push(col.r,col.g,col.b);d.u.push(...(customUV?.[i]??[(horizontal?v[0]:alongX?v[0]:v[2])/repeat,(horizontal?v[2]:v[1])/repeat]));}
 }
 quad(kind,a,b,c,d,tint){this.triangle(kind,a,b,c,tint);this.triangle(kind,a,c,d,tint);}
 box(kind,x,y,z,w,h,d,yaw=0,tint='#ffffff'){
  const co=Math.cos(yaw),si=Math.sin(yaw),p=[];
  for(const dy of[-h/2,h/2])for(const dz of[-d/2,d/2])for(const dx of[-w/2,w/2])p.push([x+dx*co+dz*si,y+dy,z-dx*si+dz*co]);
  for(const q of[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])this.quad(kind,...q.map(i=>p[i]),tint);
 }
 finish(name,component,period,resources,textures){
  const group=new THREE.Group();group.name=name;group.userData={component,period};
  for(const[k,d]of this.parts){
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(d.u,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(d.c,3));geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
   if(k==='paving'||d.course){
    // This is one continuous street surface. Share normals at coincident
    // vertices instead of exposing each tessellation triangle as a stone slab.
    const normals=geo.attributes.normal,positions=geo.attributes.position,sums=new Map(),keys=[];
    for(let i=0;i<positions.count;i++){const key=[positions.getX(i),positions.getY(i),positions.getZ(i)].map(v=>v.toFixed(4)).join(',');keys.push(key);if(!sums.has(key))sums.set(key,new THREE.Vector3());sums.get(key).add(new THREE.Vector3(normals.getX(i),normals.getY(i),normals.getZ(i)));}
    for(const v of sums.values())v.normalize();for(let i=0;i<positions.count;i++){const v=sums.get(keys[i]);normals.setXYZ(i,v.x,v.y,v.z);}
   }
   const map=k==='casement'?oldTownMaterials(textures,resources):textures[k]??null;
   const material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map,roughness:k==='iron'?.62:k==='glass'?.73:.95,metalness:k==='iron'?.38:0,side:THREE.DoubleSide});
   if(k==='casement')lightWindowSheet(material);
   const mesh=new THREE.Mesh(geo,material);mesh.name=name+' · '+k;mesh.castShadow=!['paving','joints','paint'].includes(k);mesh.receiveShadow=true;
   mesh.userData={santaMariaContext:true,component,period,materialKind:k,baseColor:material.color.clone(),baseMap:map,schematicFacade:component!=='santa-maria-escalinata'};
    if(d.course)identifyCourse(mesh,d,textures);else applyContextFinish(mesh,resources.contextFinish??=new Map(),resources.textures);
    resources.geometries.push(geo);resources.materials.push(material);group.add(mesh);
  }
  return group;
 }
}

function triangles(outline,holes=[]){const all=[outline,...holes].flat(),ix=THREE.ShapeUtils.triangulateShape(outline.map(p=>new THREE.Vector2(p.x,-p.z)),holes.map(r=>r.map(p=>new THREE.Vector2(p.x,-p.z))));return ix.map(t=>t.map(i=>all[i]));}
function subdivide(a,b,c,callback,maxEdge=2.5,depth=0){
 const lengths=[Math.hypot(a.x-b.x,a.z-b.z),Math.hypot(b.x-c.x,b.z-c.z),Math.hypot(c.x-a.x,c.z-a.z)],long=Math.max(...lengths);
 if(long<=maxEdge||depth>8){callback(a,b,c);return;}
 const i=lengths.indexOf(long),v=[a,b,c],u=v[i],w=v[(i+1)%3],opposite=v[(i+2)%3],m={x:(u.x+w.x)/2,z:(u.z+w.z)/2};subdivide(u,m,opposite,callback,maxEdge,depth+1);subdivide(m,w,opposite,callback,maxEdge,depth+1);
}
export function createSantaMariaContext({waitForGround=false,data={},landmarks={},project=projectDefault,heightAt=()=>0,churchFrame=null,contextData={},replacedContextBuildingIds=[]}={}){
 const record=landmarks['santa-maria']||{},coordinate=record.coordinate||contextData.coordinate||DEFAULT_COORDINATE,center=churchFrame?.center||project(...coordinate),yaw=churchFrame?.yaw??YAW,co=Math.cos(yaw),si=Math.sin(yaw);
 const outline=record.footprint||churchFrame?.outline||[],worldOutline=clean(outline,project),base=churchFrame?.base??median(worldOutline.map(p=>heightAt(p.x,p.z)))+.12;
 const world=(x,z)=>({x:center.x+x*co+z*si,z:center.z-x*si+z*co}),local=(x,z)=>({x:(x-center.x)*co-(z-center.z)*si,z:(x-center.x)*si+(z-center.z)*co});
 const point=(x,y,z)=>{const p=world(x,z);return[p.x,base+y,p.z];};
 const localPolygon=p=>p.map(v=>world(v.x,v.z));
 // A detailed adjoining monument may own a source building that also occurs
 // in this immediate-context dataset. Retain the source records and generic
 // exclusions, but build each parcel only once when its replacement is present.
 const sourceBuildings=contextData.buildings||[],replacementIds=new Set([...replacedContextBuildingIds].map(String)),renderBuildings=sourceBuildings.filter(b=>!replacementIds.has(String(b.id))),sourceRoads=contextData.roads||(data.roads||[]).filter(r=>['87554148','1365045257','1204891837','733321159','22922651','1419209850','1419209851','1419209852','1419209853'].includes(String(r.id)));
 const sourceSurfaces=contextData.surfaces||sourceRoads.filter(r=>r.area==='yes').map(r=>({id:'santa-maria-cervantes',coordinates:r.coordinates,sourceId:r.id}));
 const corridorSurfaces=contextData.corridorSurfaces||[],corridorRoadIds=new Set((contextData.corridorRoadIds||[]).map(String));
 const resources={geometries:[],materials:[],textures:[]},textures={stone:makeTexture('stone'),paving:makeTexture('paving'),tile:makeTexture('tile'),'roof-panel':makeTexture('roof-panel'),'roof-terrace':makeTexture('roof-terrace')};resources.textures.push(...Object.values(textures));
 const group=new THREE.Group(),fixed=new THREE.Group(),grounded=new THREE.Group();group.name='Santa María · calles, plaza y caserío inmediato';fixed.name='Acceso norte y pretil documentado';grounded.name='Contexto adaptado al terreno final';group.add(fixed,grounded);
 const exclusions=[],patches=[],excludedBuildingIds=new Set((contextData.excludedBuildingIds||sourceBuildings.map(b=>b.id)).map(String)),excludedRoadIds=new Set((contextData.excludedRoadIds||sourceRoads.map(r=>r.id)).map(String)),components=[];
 const stats={buildingParts:renderBuildings.length,parentParcels:new Set(renderBuildings.map(b=>b.parentId||b.id)).size,sourceBuildingParts:sourceBuildings.length,replacedBuildingParts:sourceBuildings.length-renderBuildings.length,footprintsPreserved:true,courtyards:renderBuildings.reduce((s,b)=>s+(b.holes?.length||0),0),sourceHeight:0,ignHeight:0,storeyHeight:0,fallbackHeight:0,northStairTreads:0,northApronSegments:0,corridorSurfaces:corridorSurfaces.length,corridorAreaM2:corridorSurfaces.reduce((sum,s)=>sum+(s.areaM2||0),0),streetSamples:0,roofCorrections:0,maximumRoofCorrectionM:0,inscriptionPanels:2};
 const qa={buildings:[],tarongersFronts:[],stairSurfaces:[],groundSamples:[],sourcePreservation:[],sourceKeys:(contextData.sources||[]).map(s=>s.id),limitations:[contextData.facadeNote,contextData.roofNote,contextData.stairNote,contextData.streetNote].filter(Boolean)};
 const publicRealm=createSantaMariaPublicRealm({frame:{base,yaw,toWorld:world,toLocal:local,footprintLocal:worldOutline.map(p=>local(p.x,p.z))},sourceSurfaces,project,heightAt});
 patches.push(...publicRealm.patches);exclusions.push(...publicRealm.exclusions);components.push(...publicRealm.components);qa.publicRealm=publicRealm.qa;qa.limitations.push(...publicRealm.qa.limitations);
 stats.westernTerraces=sourceSurfaces.length?publicRealm.qa.westernSquare.terraces:0;stats.southStoneEnclosure=true;
 let selected=null,readingMode='materials',currentGround=heightAt,disposed=false;
 const sourcePolygons=renderBuildings.map(b=>({record:b,p:clean(b.coordinates,project),holes:(b.holes||[]).map(r=>clean(r,project))})).filter(b=>b.p.length>=3);
 qa.replacedBuildingIds=sourceBuildings.filter(b=>replacementIds.has(String(b.id))).map(b=>String(b.id));
 for(const b of sourcePolygons){exclusions.push(b.p);components.push({id:'context-'+b.record.id,coordinates:b.record.coordinates,kind:'context-building',period:'mixed',sourceId:b.record.id,interpretive:false});qa.sourcePreservation.push({id:b.record.id,vertices:b.record.coordinates.length,holes:b.record.holes?.length||0});}
 const nearby=(data.buildings||sourceBuildings).filter(b=>{const p=b.coordinates?.[0]&&project(...b.coordinates[0]);return p&&Math.hypot(p.x-center.x,p.z-center.z)<125;}).map(b=>({id:String(b.id),p:clean(b.coordinates,project),holes:(b.holes||[]).map(r=>clean(r,project))})).filter(b=>b.p.length>=3);
 const occupied=buildingOccupancy(nearby);
 const buildFixed=()=>{
  const b=new Batch(),x0=19.7,x1=23.2,z0=-8.05,z1=10.4,landing0=-1.75,landing1=2.45,top=base+.12;
  const start0=world((x0+x1)/2,z0),start1=world((x0+x1)/2,z1),y0=Math.min(top-.18,heightAt(start0.x,start0.z)+.12),y1=Math.min(top-.18,heightAt(start1.x,start1.z)+.12),bottom=Math.min(y0,y1)-.38;
  const stairOutline=localPolygon(rect(x0-.12,z0-.18,x1+.55,z1+.18));exclusions.push(stairOutline);
  const lp=(x,y,z)=>{const a=world(x,z);return[a.x,y,a.z];};
  const lbox=(kind,x,y,z,w,h,d,tint)=>{const a=world(x,z);b.box(kind,a.x,y,a.z,w,h,d,yaw,tint);};
  const addFlight=(from,to,ground)=>{
   const count=Math.max(1,Math.ceil((top-ground)/.19)),rise=(top-ground)/count,run=Math.abs(to-from)/count,dir=Math.sign(to-from);stats.northStairTreads+=count;
   for(let n=0;n<count;n++){const z=from+dir*(n+.5)*run,y=ground+(n+1)*rise,flight=from<0?'west':'east';lbox('stone',(x0+x1)/2,(bottom+y)/2,z,x1-x0,y-bottom,run+.015,n%2?'#c0b29a':'#cbbca2');lbox('stone',(x0+x1)/2,y+.025,z-dir*run*.43,x1-x0+.05,.055,.13,'#d9ceb8');qa.stairSurfaces.push({x:world((x0+x1)/2,z).x,z:world((x0+x1)/2,z).z,y,flight,run});
    // Each solid tread caps its own ground intrusion. A single cap at the
    // deepest foundation bottom excavated a false trench beside the high end.
    patches.push({id:`santa-maria-north-stair-${flight}-${n}`,polygon:localPolygon(rect(x0-.12,z-run/2,x1+.55,z+run/2)),height:y-.08,margin:.06,mode:'lower-only',priority:20});
   }
  };
  addFlight(z0,landing0,y0);addFlight(z1,landing1,y1);
  // The landing reaches the recessed portal threshold. Stopping at x=20.35
  // left an open black slot between the door and the otherwise solid stair.
  const landingInner=19.24;
  lbox('stone',(landingInner+x1)/2,(bottom+top)/2,(landing0+landing1)/2,x1-landingInner,top-bottom,landing1-landing0,'#cfbea3');
  lbox('stone',(landingInner+20.35)/2,top+.012,(landing0+landing1)/2,20.35-landingInner,.026,landing1-landing0,'#d3c5ad');
  patches.push({id:'santa-maria-north-stair-landing',polygon:localPolygon(rect(x0-.12,landing0,x1+.55,landing1)),height:top-.08,margin:.06,mode:'lower-only',priority:20});
  // The outer barrier is solid masonry. Published current photographs do not
  // show an open row of balusters, and disappeared statues are not reinstated.
  const profile=z=>z<landing0?y0+(top-y0)*(z-z0)/(landing0-z0):z>landing1?top+(y1-top)*(z-landing1)/(z1-landing1):top;
  for(let z=z0;z<z1;z+=.54){const end=Math.min(z1,z+.54),a=profile(z)+.86,c=profile(end)+.86,lo=bottom-.1,x=x1+.26;
   b.quad('stone',lp(x-.2,lo,z),lp(x-.2,lo,end),lp(x-.2,c,end),lp(x-.2,a,z),'#c4b49a');b.quad('stone',lp(x+.2,lo,end),lp(x+.2,lo,z),lp(x+.2,a,z),lp(x+.2,c,end),'#bdad95');b.quad('stone',lp(x-.25,a+.035,z),lp(x+.25,a+.035,z),lp(x+.25,c+.035,end),lp(x-.25,c+.035,end),'#ded2b9');
   b.quad('stone',lp(x-.25,a-.12,z),lp(x+.25,a-.12,z),lp(x+.25,a+.035,z),lp(x-.25,a+.035,z),'#d0c0a5');
  }
  for(const z of[z0,z1]){const y=profile(z)+.86;b.quad('stone',lp(x1+.06,bottom-.1,z),lp(x1+.46,bottom-.1,z),lp(x1+.46,y,z),lp(x1+.06,y,z),'#c4b49a');}
  // The current photographic elevation has a raised rounded centre, short
  // shoulders and curved returns. It is not a single sinusoidal hump. Keep the
  // moulding continuous through those changes of profile (ARSE 58, p. 75).
  const crestZ=.35,crestHalf=2.05,crestBase=top+.85,halfProfile=[[0,.74],[.22,.72],[.48,.61],[.7,.44],[.86,.26],[1.16,.26],[1.43,.09],[1.8,0],[crestHalf,0]],crestProfile=[...halfProfile.slice(1).reverse().map(([z,y])=>[-z,y]),...halfProfile];
  for(let n=1;n<crestProfile.length;n++){const[za0,ya0]=crestProfile[n-1],[zb0,yb0]=crestProfile[n],za=crestZ+za0,zb=crestZ+zb0,ya=crestBase+ya0,yb=crestBase+yb0;
   for(const x of[x1+.06,x1+.46])b.quad('stone',lp(x,crestBase-.04,za),lp(x,crestBase-.04,zb),lp(x,yb,zb),lp(x,ya,za),'#c7b79d');b.quad('stone',lp(x1+.02,ya,za),lp(x1+.50,ya,za),lp(x1+.50,yb,zb),lp(x1+.02,yb,zb),'#ddd0b6');
   b.quad('stone',lp(x1+.51,ya-.075,za),lp(x1+.51,yb-.075,zb),lp(x1+.51,yb,zb),lp(x1+.51,ya,za),'#d7c9b0');
  }
  // Shoulder piers and a low street plinth make the parapet read as masonry
  // against the lane. Their detail is simplified; exact mouldings are unsurveyed.
  for(const z of[crestZ-crestHalf-.36,crestZ+crestHalf+.36]){
   const cap=profile(z)+1.03;lbox('stone',x1+.48,cap-.69,z,.31,1.38,.49,'#bcae97');lbox('stone',x1+.48,cap+.01,z,.43,.15,.62,'#d8cbb4');
   lbox('stone',x1+.645,cap-.64,z,.018,.84,.29,'#a49b88');lbox('stone',x1+.66,cap-.66,z,.022,.69,.20,'#c3b59d');
  }
  for(let z=z0;z<z1;z+=.9){const end=Math.min(z1,z+.9),a=world(x1+.49,z),c=world(x1+.49,end),ya=heightAt(a.x,a.z),yc=heightAt(c.x,c.z);b.quad('stone',lp(x1+.56,ya-.08,z),lp(x1+.56,yc-.08,end),lp(x1+.56,yc+.27,end),lp(x1+.56,ya+.27,z),'#b9ab91');b.quad('stone',lp(x1+.43,ya+.27,z),lp(x1+.56,ya+.27,z),lp(x1+.56,yc+.27,end),lp(x1+.43,yc+.27,end),'#cfc0a4');}
  const external=world(x1+.48,crestZ),inscriptionGround=heightAt(external.x,external.z);
  for(const[width,height,y]of[[1.67,.59,inscriptionGround+1.73],[1.23,.63,inscriptionGround+1.02]]){
   lbox('stone',x1+.49,y,crestZ,.085,height,width,'#aeaa97');lbox('plaster',x1+.54,y,crestZ,.018,height-.11,width-.13,'#bcb7a4');
   for(const s of[-1,1]){lbox('stone',x1+.55,y+s*(height-.06)/2,crestZ,.045,.055,width,'#d0c8b4');lbox('stone',x1+.55,y,crestZ+s*(width-.06)/2,.045,height,.055,'#ccc2ac');}
  }
  // Only the finial still visible to the right of the central crest when
  // viewed from Cavallers. That is the lower-z pier in the church's frame.
  // The missing opposite ornament in the 1923 view is deliberately absent.
  const finialX=x1+.48,finialZ=crestZ-crestHalf-.36,finialY=profile(finialZ)+1.03+.01+.075;
  const finial=new Batch(),flutes=12,sides=48;
  const profileFinial=[[0,.128,0],[.020,.142,0],[.045,.136,0],[.067,.114,0],[.102,.089,0],[.142,.077,0],[.175,.090,0],
   [.201,.126,.05],[.241,.168,.075],[.300,.209,.087],[.351,.222,.087],[.392,.214,.078],[.427,.184,.056],
   [.449,.143,.030],[.466,.110,0],[.482,.099,0],[.494,.084,0],[.503,0,0]];
  const point=([dh,r,f],a)=>{const radius=r*(1-f+f*Math.cos(a*flutes));return lp(finialX+Math.cos(a)*radius,finialY+dh,finialZ+Math.sin(a)*radius);};
  for(let n=1;n<profileFinial.length;n++)for(let j=0;j<sides;j++){
   const a=j*(Math.PI*2)/sides,c=(j+1)*(Math.PI*2)/sides,low=profileFinial[n-1],high=profileFinial[n];
   const shade=scaleColor('#baa78d',.94+.10*noise(j*17+n*23));
   const A=point(low,a),B=point(high,a),C=point(high,c),E=point(low,c);
   if(high[1]===0)finial.triangle('stone',A,B,E,shade);else finial.quad('stone',A,B,C,E,shade);
  }
  fixed.add(finial.finish('Escalinata norte · remate conservado','santa-maria-escalinata','mixed',resources,textures));
  qa.northStairFinial={count:1,viewFromCavallers:'right',local:[finialX,finialY,finialZ],height:.503,diameter:.444,
   sourceKeys:['sm-turismo','sm-lapidas-2024','sm-pretil-wikiloc-2025'],metricStatus:'Visual proportions and fluting only; no surveyed measurements.'};
  // Only the weathered date tablet is retained at the centre; missing portal
  // statuary and lost ornaments in the 1923 photograph remain absent.
  lbox('stone',x1+.26,crestBase+.80,crestZ,.31,.18,.27,'#c8baa3');
  fixed.add(b.finish('Escalinata norte · doble tramo y pretil macizo','santa-maria-escalinata','mixed',resources,textures));
  // The foot of the eastern end has a low flat-faced terminal and a fluted
  // splay at its base. It is not the surviving urn beside the central crest.
  // Align to the existing parapet envelope, not to an inferred new survey.
  const terminal=new Batch(),tx=x1+.26,front=z1+.043,back=z1-.28;
  const toe=world(tx,z1-.01),toeGrade=heightAt(toe.x,toe.z);
  const footY=Math.min(y1+.027,toeGrade+.04),topY=profile(z1-.12)+.865,h=topY-footY;
  const sections=[
   [0,.205,.048], [.055,.205,.048], [.115,.192,.032],
   [.24,.165,.010], [.34,.148,0], [.88,.148,0], [.94,.168,.012], [1,.161,.008]
  ];
  const rib=(u,v)=>.013*Math.sin(Math.PI*v/.34)**2*Math.cos((u+.5)*Math.PI*6);
  const F=([v,w,e],u)=>lp(tx+2*u*w,footY+v*h,front+e+(v>0&&v<.34?rib(u,v):0));
  const R=([v,w],u)=>lp(tx+2*u*w,footY+v*h,back);
  for(let i=1;i<sections.length;i++){
   const a=sections[i-1],z=sections[i],count=18;
   for(let j=0;j<count;j++){
    const u=j/count-.5,v=(j+1)/count-.5;
    terminal.quad('stone',F(a,u),F(a,v),F(z,v),F(z,u),'#c4b8a2');
   }
   for(const u of[-.5,.5])terminal.quad('stone',R(a,u),F(a,u),F(z,u),R(z,u),'#c9bda6');
  }
  for(const a of[sections[0],sections.at(-1)])terminal.quad('stone',R(a,-.5),R(a,.5),F(a,.5),F(a,-.5),'#d0c3ad');
  fixed.add(terminal.finish('Escalinata norte · pilastra baja oriental','santa-maria-escalinata','mixed',resources,textures));
  qa.northStairEastTerminal={side:'east, at lower end',above:'no urn',shape:'flat face and fluted splay at foot',
   datum:footY,top:topY,sourceKeys:['sm-east-stair-streetview-2022','sm-east-stair-recorriendo-2024'],
   metricStatus:'Photographic proportions attached to the existing parapet. Not measured; the foot, landing, treads, threshold and route are not re-levelled.'};

  components.push({id:'escalinata-norte',coordinates:stairOutline.map(p=>geographical(p.x,p.z)),kind:'stairs',period:'mixed',interpretive:true,sourceId:'733321159'});
  components.push({id:'pretil-1799',coordinates:localPolygon(rect(x1+.03,z0,x1+.5,z1)).map(p=>geographical(p.x,p.z)),kind:'wall',period:'modern',interpretive:true});
  qa.northStair={sourceWay:'733321159',top,startWest:y0,startEast:y1,westRise:top-y0,eastRise:top-y1,landing:[landing0,landing1],landingInnerX:landingInner,thresholdConnected:true,pretil:'solid masonry with shoulder piers, moulded crest and street plinth',crestProfile,plaqueDimensionsM:[[1.67,.59],[1.23,.63]],footprint:stairOutline};
 };
 buildFixed();
 // A continuous paved street meets the vertical church base, rather than an
 // earth bank. Cover both exposed ends of the north wall: the former apron
 // stopped short of the west corner and omitted the return beyond the stair.
 // These cells cap only local crests beneath paving following raw MDT. Using
 // the minimum across the sloping street would instead excavate a trough.
 // They have an explicit
 // priority so Atlas and territorial assembly cannot change their effect.
 const northApron=[],cavallers=sourceRoads.find(r=>String(r.id)==='1365045257'),cavallersLocal=(cavallers?.coordinates||[]).map(c=>{const p=project(...c);return local(p.x,p.z);});
 const streetX=z=>{for(let i=1;i<cavallersLocal.length;i++){const a=cavallersLocal[i-1],b=cavallersLocal[i];if(z>=Math.min(a.z,b.z)&&z<=Math.max(a.z,b.z)&&Math.abs(a.z-b.z)>.01)return a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z);}return 25.2;};
 if(cavallersLocal.length){
  const spans=[{id:'west',from:-28.15,to:-8.23},{id:'east',from:10.58,to:15.0}];
  for(const span of spans){
   const {from:minZ,to:maxZ}=span,count=Math.ceil((maxZ-minZ)/1.2);
   for(let i=0;i<count;i++){const a=minZ+(maxZ-minZ)*i/count,b=minZ+(maxZ-minZ)*(i+1)/count,p=localPolygon([{x:19.24,z:a},{x:streetX(a)-.35,z:a},{x:streetX(b)-.35,z:b},{x:19.24,z:b}]),samples=[...p,mid(p)],level=Math.max(...samples.map(q=>heightAt(q.x,q.z)))-.12;northApron.push(p);patches.push({id:`santa-maria-cavallers-${span.id}-${i}`,polygon:p,height:level,margin:.12,mode:'lower-only',priority:20});exclusions.push(p);}
   const p=localPolygon([{x:19.24,z:minZ},{x:streetX(minZ)-.35,z:minZ},{x:streetX(maxZ)-.35,z:maxZ},{x:19.24,z:maxZ}]);components.push({id:span.id==='west'?'cavallers-foundation-transition':'cavallers-east-return',coordinates:p.map(q=>geographical(q.x,q.z)),kind:'street',period:'interpretation',interpretive:true,sourceId:'1365045257'});
  }
  stats.northApronSegments=northApron.length;qa.northApron={sourceWay:'1365045257',cells:northApron.length,localExtent:[19.24,-28.15,streetX(15)-.35,15],spans,maximumCellLengthM:1.2,heightPolicy:'Street subgrade caps derive from the MDT; one continuous paving envelope follows the final presentation terrain along Cavallers and its Sagrari return. The church foundation remains vertical. Width, finish and exact elevation remain interpretive.'};
 }
 const disposeLayer=layer=>{layer.traverse(o=>{if(!o.isMesh)return;const g=resources.geometries.indexOf(o.geometry);if(g>=0)resources.geometries.splice(g,1);o.geometry.dispose();const m=resources.materials.indexOf(o.material);if(m>=0)resources.materials.splice(m,1);o.material.dispose();});layer.clear();};
 const streetBatches=new Map(),batchFor=id=>{if(!streetBatches.has(id))streetBatches.set(id,new Batch());return streetBatches.get(id);};
 function buildBuildings(ground){
  const quarters=quarterElevations({contextData,ground,project,occupied,qa});
  const batches=new Map();qa.buildings.length=0;qa.tarongersFronts.length=0;stats.sourceHeight=stats.ignHeight=stats.storeyHeight=stats.fallbackHeight=stats.roofCorrections=stats.maximumRoofCorrectionM=0;
  for(const item of sourcePolygons){
   const {record:r,p,holes}=item,id=r.contextComponent||'santa-maria-sagrario';if(!batches.has(id))batches.set(id,new Batch());const b=batches.get(id),seed=hash(r.parentId||r.id),area=Math.abs(signedArea(p))-holes.reduce((s,h)=>s+Math.abs(signedArea(h)),0),groundSamples=p.map(q=>ground(q.x,q.z)),reference=median(p.map(q=>heightAt(q.x,q.z)));
   let h=Number.parseFloat(r.height),method='height';if(!(h>0)){h=Number.parseFloat(r.surfaceHeightEstimate);method='IGN';}if(!(h>0)){h=Number.parseFloat(r.levels)*3;method='storeys';}if(!(h>0)){h=8;method='estimate';}h=clamp(h,2.5,28);stats[{height:'sourceHeight',IGN:'ignHeight',storeys:'storeyHeight',estimate:'fallbackHeight'}[method]]++;
   const cue=p.length>2&&!holes.length?TARONGERS_ROOFS[r.id]:null,roofColor=cue?.color||r.roofColor||'#b49d81',rc=color(roofColor),red=rc.r>rc.g*1.08;
   const roofRise=cue?.type==='flat'?0:cue?.type==='gable'?cue.rise:(!holes.length&&area>45&&r.roofShape!=='flat'&&(red||r.roofShape==='gabled')?clamp(Math.sqrt(area)*.085,.65,1.65):0);
   let gable=null;
   if(cue?.type==='gable'){
    const [a,c]=cue.axis.map(q=>project(...q)),len=Math.hypot(c.x-a.x,c.z-a.z),signed=p=>(c.x-a.x)*(p.z-a.z)/len-(c.z-a.z)*(p.x-a.x)/len;
    const offsets=p.map(signed),sides=[-1,1].map(s=>Math.max(0,...offsets.map(v=>s*v)));
    if(sides.every(v=>v>1)){const along=q=>((c.x-a.x)*(q.x-a.x)+(c.z-a.z)*(q.z-a.z))/len;gable={signed,sides,along};}
   }
   const sourceRoof=reference+h,roofTop=Math.max(sourceRoof,Math.max(...groundSamples)+.7),eave=roofTop-roofRise;
   if(roofTop>sourceRoof+.001){stats.roofCorrections++;stats.maximumRoofCorrectionM=Math.max(stats.maximumRoofCorrectionM,roofTop-sourceRoof);}
   const facade=['#d7c4a7','#e8ddc6','#c8b49a','#d9c5ad','#e2cfaf','#d3bea5'][seed%6],rings=[p,...holes],sgn=signedArea(p)>0?1:-1;
   for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],c=ring[(i+1)%ring.length],length=Math.hypot(c.x-a.x,c.z-a.z);if(length<.12)continue;
    const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length,sign=(signedArea(ring)>0?1:-1)*(ring===p?1:-1),nx=dz*sign,nz=-dx*sign,ya=ground(a.x,a.z)-.75,yc=ground(c.x,c.z)-.75;
    if(ring===p&&i===2&&r.id==='cat-3458304YJ3935G_part1-0'&&length>28&&length<31){
     qa.cavallersNorth=cavallersNorth(b,a,c,sign,eave,ground);
     continue;
    }
    const archivalFront=ring===p&&TARONGERS_FRONTS[r.id];
    if(archivalFront&&i===archivalFront.edge){
     buildTarongersFront(b,archivalFront,a,c,sign,eave,ground,facade,qa.tarongersFronts,r.id);
     continue;
    }
    b.quad('plaster',[a.x,ya,a.z],[c.x,yc,c.z],[c.x,eave,c.z],[a.x,eave,a.z],scaleColor(facade,.96+noise(seed+i)*.08));
    const mx=(a.x+c.x)/2,mz=(a.z+c.z)/2,exposed=!occupied(mx+nx*.6,mz+nz*.6,String(r.id));
    if(!exposed||length<2.1||ring!==p)continue;
    const andreuSouth=andreu16Front(r.id,i,'atlas');
    if(andreuSouth&&emitAndreu16Front({front:andreuSouth,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;

    b.quad('stone',[a.x+nx*.025,ya,a.z+nz*.025],[c.x+nx*.025,yc,c.z+nz*.025],[c.x+nx*.025,Math.min(eave,ground(c.x,c.z)+.65),c.z+nz*.025],[a.x+nx*.025,Math.min(eave,ground(a.x,a.z)+.65),a.z+nz*.025],'#b2a58d');
    const angle=-Math.atan2(dz,dx);b.box('stone',mx+nx*.09,eave-.15,mz+nz*.09,length,.18,.24,angle,scaleColor(facade,1.03));
    const columns=Math.max(1,Math.min(8,Math.floor(length/3.25))),floors=Math.min(5,Math.max(1,Math.floor((eave-Math.min(...groundSamples))/3.05)));
    const cavallers6=r.id==='cat-3459232YJ3935G_part1-0';
    const cavallers8Front=r.id==='cat-3459233YJ3935G_part1-0'&&i===6&&columns===1&&floors===3&&length>4.5&&length<5;
    let cavallersLowest=null;
    if(!cavallers6&&!cavallers8Front){
     quarters.plan({b,row:r,mx,mz,nx,nz,length,seed:seed+31*i,eave,floors,columns});
     continue;
    }
    for(let f=0;f<floors;f++)for(let n=0;n<columns;n++){
     const t=(n+1)/(columns+1),x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t,y=eave-1.05-f*3.05,low=y-1.45,gy=ground(x,z);if(low<gy+1.9||(cavallers8Front&&f===floors-1))continue;
     const half=.48,at=(u,v,offset)=>[x+dx*u+nx*offset,v,z+dz*u+nz*offset];
     b.quad('glass',at(-half,low,.042),at(half,low,.042),at(half,y,.042),at(-half,y,.042),'#3c4947');
     for(const side of[-1,1]){const u=side*(half+.05);b.quad('plaster',at(u-.055,low-.07,.08),at(u+.055,low-.07,.08),at(u+.055,y+.09,.08),at(u-.055,y+.09,.08),scaleColor(facade,1.08));}
     b.box('stone',x+nx*.12,low-.07,z+nz*.12,1.18,.12,.3,angle,'#c9bfa9');b.box('wood',x+nx*.06,(low+y)/2,z+nz*.06,.055,1.45,.05,angle,'#82765f');
     if(cavallers6&&i===0&&columns===1)cavallersLowest=low;
     // The actual return has windows, not the generically generated balcony.
     if(f===floors-1&&columns<=4&&length>5&&!(cavallers6&&i===3)){
      b.box('stone',x+nx*.4,low-.18,z+nz*.4,1.35,.12,.7,angle,'#c2b8a4');b.box('iron',x+nx*.73,low+.64,z+nz*.73,1.34,.045,.045,angle,'#4d5650');
      for(let k=0;k<8;k++){const u=(k/7-.5)*1.22;b.box('iron',x+dx*u+nx*.73,low+.22,z+dz*u+nz*.73,.035,.83,.035,angle,'#4c554f');}
     }
    }
    // Cavallers 6: one balcony above the existing modelled portal.
    // The municipal file and cadastral photo establish the relationship, not dimensions.
    if(cavallersLowest!==null&&length>3.5&&length<5){
     const y=cavallersLowest,rail=(u,v,n,w,h,d)=>b.box('iron',mx+dx*u+nx*n,v,mz+dz*u+nz*n,w,h,d,angle,'#4c554f');
     b.box('stone',mx+nx*.237,y-.13,mz+nz*.237,1.22,.11,.45,angle,'#c2b8a4');
     rail(0,y+.61,.441,1.16,.045,.045);
     for(const side of[-1,1])rail(side*.55,y+.61,.225,.045,.045,.43);
     for(let k=0;k<8;k++)rail((k/7-.5)*1.10,y+.255,.441,.027,.70,.033);
     for(const side of[-1,1])rail(side*.55,y+.255,.225,.030,.70,.045);
    }
    // Cavallers 8: the municipal archive frontage and the oblique image of
    // No. 6 both show this balcony above the doorway. The shelf is roughly
    // one third up the archive elevation, not a surveyed height. The dark
    // door panel is a surface reading, not an opening into the building.
    if(cavallers8Front){
     const gy=ground(mx,mz),y=gy+(eave-gy)*.315,upper=Math.min(y+1.47,eave-5.67);
     const at=(u,v,n)=>[mx+dx*u+nx*n,v,mz+dz*u+nz*n];
     if(y>gy+2.55&&upper>y+1.1){
      b.quad('glass',at(-.59,y,.041),at(.59,y,.041),at(.59,upper,.041),at(-.59,upper,.041),'#3c4947');
      const rail=(u,v,n,w,h,d)=>b.box('iron',mx+dx*u+nx*n,v,mz+dz*u+nz*n,w,h,d,angle,'#4c554f');
      b.box('stone',mx+nx*.218,y-.0525,mz+nz*.218,1.42,.105,.48,angle,'#c2b8a4');
      rail(0,y+.61,.432,1.35,.043,.045);
      for(const side of[-1,1])rail(side*.65,y+.61,.24,.043,.043,.405);
      for(let k=0;k<8;k++)rail((k/7-.5)*1.30,y+.305,.432,.026,.61,.033);
      for(const side of[-1,1])rail(side*.65,y+.305,.227,.027,.61,.043);
     }
    }
    // Only the low visible corner courses on the owner's return, ending at their own edge A.
    if(cavallers6&&i===3&&length>5.5&&length<7.5){
     const a0=ground(c.x,c.z);
     for(let k=0;k<7;k++){
      const lo=.10+k*.29,hi=lo+.225+.034*(k%2),run=.22+.13*(k%3)/2;
      const at=(u,h)=>[c.x-dx*u+nx*.031,a0+h,c.z-dz*u+nz*.031];
      b.quad('stone',at(run,lo),at(.026,lo+.018),at(.026,hi),at(run,hi-.018),k%2?'#b4a58c':'#b8ab92');
     }
    }
    if(length>3.5&&length<25){const gy=ground(mx,mz),at=(u,v)=>[mx+dx*u+nx*.07,v,mz+dz*u+nz*.07];b.quad('wood',at(-.58,gy+.04),at(.58,gy+.04),at(.58,Math.min(eave-.2,gy+2.28)),at(-.58,Math.min(eave-.2,gy+2.28)),'#71624f');b.box('stone',mx+nx*.08,gy+2.35,mz+nz*.08,1.37,.13,.19,angle,'#c6bba5');}
   }
   if(gable){
    const row=(v,y)=>[v.x,y,v.z],R=v=>{const d=gable.signed(v);return eave+roofRise*(1-Math.abs(d)/gable.sides[d<0?0:1])+.035;};
    // Partition the actual footprint triangles at the observed ridge, not
    // a bounding rectangle. Each half is one plane across cadastral turns.
    for(const t of triangles(p,holes))for(const side of[-1,1]){
     const poly=ridgeHalf(t,gable.signed,side);
     for(let i=1;i<poly.length-1;i++){
      const v=[poly[0],poly[i],poly[i+1]];if(Math.abs(signedArea(v))>.0000001)b.triangle('roof-panel',...v.map(q=>row(q,R(q))),cue.colors[side<0?0:1],v.map(q=>[gable.along(q)/1.30,gable.signed(q)/8]));
     }
    }
    for(let i=0;i<p.length;i++){
     const a=p[i],c=p[(i+1)%p.length],u=gable.signed(a),v=gable.signed(c),edge=[a];
     if(u*v<0){const t=u/(u-v);edge.push({x:a.x+(c.x-a.x)*t,z:a.z+(c.z-a.z)*t});}
     edge.push(c);
     for(let j=1;j<edge.length;j++){const h=edge[j-1],k=edge[j];b.quad('plaster',row(h,eave),row(k,eave),row(k,R(k)),row(h,R(h)),scaleColor(facade,.98));}
    }
   }else{
    const distance=(x,z)=>Math.min(...rings.flatMap(ring=>ring.map((a,i)=>segmentDistance(x,z,a,ring[(i+1)%ring.length]).distance)));
    for(const triangle of triangles(p,holes))subdivide(...triangle,(a,c,d)=>{const yy=q=>eave+Math.min(roofRise,distance(q.x,q.z)*.38)+.035;b.triangle(roofRise?'tile':cue?.type==='flat'?'roof-terrace':'plaster',[a.x,yy(a),a.z],[c.x,yy(c),c.z],[d.x,yy(d),d.z],roofRise?roofColor:scaleColor(roofColor,1.05));},roofRise?2.3:7);
   }
   if(!roofRise&&area>25)for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];b.quad('plaster',[a.x,eave,a.z],[c.x,eave,c.z],[c.x,eave+.22,c.z],[a.x,eave+.22,a.z],scaleColor(facade,.95));}
   qa.buildings.push({id:r.id,parentId:r.parentId,method,heightM:h,referenceBaseM:reference,roofSourceM:sourceRoof,roofDisplayM:roofTop,roofCorrectionM:roofTop-sourceRoof,courtyardCount:holes.length,areaM2:area,...(cue&&{observedRoof:cue.type,roofRiseM:roofRise,registeredRidge:cue.axis,roofSourceNote:cue.source})});
  }
  quarters.emit();
  for(const[id,b]of batches)grounded.add(b.finish('Caserío · '+id.replace('santa-maria-',''),id,'mixed',resources,textures));
 }
 function buildSurfaces(ground){
  streetBatches.clear();qa.groundSamples.length=0;stats.streetSamples=0;
  const paving=createPavingTessellator(ground),pave=(s,id,tint)=>{const p=clean(s.coordinates,project),holes=(s.holes||[]).map(r=>clean(r,project)),b=batchFor(id);paving.triangulate(p,holes,(a,c,d)=>{for(const [u,v,w]of publicRealm.clipPaving(a,c,d)){b.triangle('paving',u,v,w,tint);qa.groundSamples.push({x:(u[0]+v[0]+w[0])/3,z:(u[2]+v[2]+w[2])/3,y:(u[1]+v[1]+w[1])/3});}});};
  for(const s of sourceSurfaces)if(!publicRealm.replacedSurfaceIds.has(s.id))pave(s,s.id||'santa-maria-cervantes','#d2c6ae');
  for(const s of corridorSurfaces)pave(s,s.component||'santa-maria-cavallers','#c3baa7');
  qa.sagrari=ensancharSagrari({corridorSurfaces,project,worldOutline,paving,world,local,batchFor,threshold:base+.12});
  if(corridorSurfaces.some(s=>s.id==='santa-maria-pavimento-cavallers-0')){
   const paint=new Batch(),drape=createPavingTessellator(ground,{offset:.123});
   for(const stripe of CAVALLERS_PAINT){
    const outline=clean(stripe,project);
    drape.triangulate(outline,[],(a,c,d)=>paint.triangle('paint',a,c,d,'#dcd7ca'));
   }
   grounded.add(paint.finish('Pas de vianants · Carrer dels Cavallers','santa-maria-cavallers-pas','mixed',resources,textures));
  }
  // Legacy data can still build the narrow apron. With the documented public
  // envelope, its paving and the three centre-line ribbons have a single owner.
  if(!corridorSurfaces.length)for(const p of northApron){const b=batchFor('santa-maria-cavallers');paving.triangulate(p,[],(a,c,d)=>b.triangle('paving',a,c,d,'#c3baa7'));}
  qa.pavingTessellation={...paving.stats,gridStepM:.5,offsetM:.105,heightPolicy:'Shared grid vertex heights and shared cell planes; no independent per-face lift.'};
  const hard=(x,z)=>pointInPolygon(x,z,worldOutline)||occupied(x,z)||pointInPolygon(x,z,qa.northStair.footprint);
  for(const road of sourceRoads){
   if(road.area==='yes'||String(road.id)==='733321159'||publicRealm.replacedRoadIds.has(String(road.id))||(corridorSurfaces.length&&corridorRoadIds.has(String(road.id))))continue;
   const component=String(road.id)==='87554148'?'santa-maria-sagrario':String(road.id).startsWith('141920985')?'santa-maria-cervantes':'santa-maria-cavallers',b=batchFor(component),p=clean(road.coordinates,project),width=roadWidth(road);
   for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],length=Math.hypot(c.x-a.x,c.z-a.z);if(length<.04)continue;const nx=-(c.z-a.z)/length,nz=(c.x-a.x)/length,count=Math.ceil(length/1.2);
    const cross=t=>{const x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t,halves=[];for(const side of[-1,1]){let distance=width/2;for(let d=.18;d<width/2;d+=.18)if(hard(x+nx*d*side,z+nz*d*side)){distance=Math.max(.08,d-.12);break;}halves.push(distance);}return[{x:x-nx*halves[0],z:z-nz*halves[0]},{x:x+nx*halves[1],z:z+nz*halves[1]}];};
    for(let n=0;n<count;n++){const q0=cross(n/count),q1=cross((n+1)/count),q=[q0[0],q0[1],q1[1],q1[0]],yy=q.map(v=>ground(v.x,v.z)+.11);stats.streetSamples++;
     if(road.kind==='steps'){
      const lo=Math.min(...yy),hi=Math.max(...yy),treads=Math.max(1,Math.ceil((hi-lo)/.18));for(let step=0;step<treads;step++){const f0=step/treads,f1=(step+1)/treads,blend=(u,v,t)=>({x:u.x+(v.x-u.x)*t,z:u.z+(v.z-u.z)*t}),verts=[blend(q[0],q[3],f0),blend(q[1],q[2],f0),blend(q[1],q[2],f1),blend(q[0],q[3],f1)],y=lo+(hi-lo)*(step+1)/treads;b.quad('stone',...verts.map(v=>[v.x,y,v.z]),'#c9bca2');}
     }else{b.quad('paving',...q.map((v,j)=>[v.x,yy[j],v.z]),road.surface==='sett'?'#b7b3a5':'#c3baa7');}
     for(const[j,k]of[[0,3],[1,2]]){const v=q[j],u=q[k];b.quad('stone',[v.x,yy[j],v.z],[u.x,yy[k],u.z],[u.x,ground(u.x,u.z)-.32,u.z],[v.x,ground(v.x,v.z)-.32,v.z],'#aa9f88');}
     const qmid=mid(q);qa.groundSamples.push({x:qmid.x,z:qmid.z,y:yy.reduce((s,v)=>s+v,0)/4});
    }
   }
  }
  const streetData=withCavallersReturn(contextData);
  addFootways(streetData,ground,(id,a,b,c)=>batchFor(id).triangle('paving',a,b,c,'#c3baa7'));
  registerDrawnWays(group,streetData,project);
  for(const[id,b]of streetBatches){
   layCourse(b,id,streetData,project,resources,textures);
   grounded.add(b.finish(id==='santa-maria-cervantes'?'Plaça de Cervantes · planta OSM':'Pavimento y bordes · '+id.replace('santa-maria-',''),id,'mixed',resources,textures));
  }
 }
 const focuses={},focusLocals=contextData.focusLocals||{'santa-maria-escalinata':[23.2,.35],'santa-maria-plaza-mayor':[56.556444,20.794145],'santa-maria-cavallers':[25.4,-16],'santa-maria-sagrario':[1.62,23.6],'santa-maria-berenguer':[-29.320773,19.929806]};
 const focusSpecs={
  'santa-maria-escalinata':{label:'Escalinata y lápidas romanas',height:()=>base+.5,far:[9,24,29],near:[4.7,8,14.5]},
  'santa-maria-plaza-mayor':{label:'Plaça Major y Almudín',height:(x,z)=>currentGround(x,z)+2.5,far:[18,29,30],near:[7,15,10]},
  'santa-maria-cavallers':{label:'Carrer dels Cavallers',height:(x,z)=>currentGround(x,z)+2,far:[4,24,25],near:[0,7.5,10]},
  'santa-maria-sagrario':{label:'Carrer del Sagrari',height:(x,z)=>currentGround(x,z)+2,far:[-15,28,4],near:[-12,14,3]},
  'santa-maria-berenguer':{label:'Casa dels Berenguer y su plaza',height:(x,z)=>currentGround(x,z)+5,far:[-30,32,25],near:[-10,19,6]}
 };
 const offset=a=>[a[0]*co+a[2]*si,a[1],-a[0]*si+a[2]*co];
 function updateFocuses(){for(const[id,coords]of Object.entries(focusLocals)){const spec=focusSpecs[id];if(!spec)continue;const p=world(...coords),target=new THREE.Vector3(p.x,spec.height(p.x,p.z),p.z),far=offset(spec.far),near=offset(spec.near);for(const v of[far,near])v[1]=Math.max(v[1],currentGround(target.x+v[0],target.z+v[2])+2.5-target.y);const bounds=new THREE.Box3(new THREE.Vector3(p.x-7,target.y-3,p.z-7),new THREE.Vector3(p.x+7,target.y+9,p.z+7));focuses[id]={id,label:spec.label,regionId:'sagunto',coordinate:geographical(p.x,p.z),coordinates:geographical(p.x,p.z),modelLocal:coords,target,offset:far,closeOffset:near,bounds,components:[id],kind:'context',sourceConfidence:'Source position; architectural detail and camera framing are interpretive.'};}}
 function applyMaterials(){group.traverse(mesh=>{if(!mesh.isMesh||mesh.userData.blenderDetail)return;const d=mesh.userData,m=mesh.material,periods=readingMode==='periods',vertexColors=!periods;if(m.vertexColors!==vertexColors){m.vertexColors=vertexColors;m.needsUpdate=true;}const map=periods?null:d.baseMap;if(m.map!==map){m.map=map;m.needsUpdate=true;}setContextFinishReading(mesh,periods);readCourse(mesh,periods);m.color.copy(d.baseColor);if(periods)m.color.set(PERIOD_COLORS[d.period]||PERIOD_COLORS.mixed);m.emissive.set(selected===d.component?'#4a3517':'#000000');m.emissiveIntensity=selected===d.component?.16:0;});}
 function bindGround(ground){if(disposed||typeof ground!=='function')return;currentGround=ground;disposeLayer(grounded);buildBuildings(ground);buildSurfaces(ground);publicRealm.build({Batch,resources,textures,ground,add:part=>grounded.add(part)});qa.entorno=entornoSantaMaria(grounded,local,yaw,resources);updateFocuses();applyMaterials();group.updateMatrixWorld(true);bounds.setFromObject(group);return api;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';applyMaterials();return readingMode;}
 function selectFocus(id){selected=publicRealm.selectionAliases[id]||(id&&focuses[id]?id:null);applyMaterials();return focuses[selected]||null;}
 function dispose(){if(disposed)return;disposed=true;for(const g of resources.geometries)g.dispose();for(const m of resources.materials)m.dispose();for(const t of resources.textures)t.dispose();resources.geometries.length=resources.materials.length=resources.textures.length=0;group.clear();}
 for(const s of sourceSurfaces)components.push({id:s.id||'santa-maria-cervantes',coordinates:s.coordinates,kind:'plaza',period:'mixed',interpretive:publicRealm.replacedSurfaceIds.has(s.id),sourceId:s.sourceId});
 for(const s of corridorSurfaces)components.push({id:s.id,coordinates:s.coordinates,holes:s.holes||[],kind:'street',closed:true,period:'mixed',interpretive:true,sourceIds:s.sourceIds});
 for(const r of sourceRoads)if(r.area!=='yes'&&String(r.id)!=='733321159')components.push({id:'street-'+r.id,coordinates:r.coordinates,kind:r.kind==='steps'?'stairs':'street',closed:false,period:'mixed',interpretive:false,sourceId:r.id});
 const plan={outline,components,center:coordinate,yaw},bounds=new THREE.Box3();
 const api={group,patches,exclusions,excludedBuildingIds,excludedRoadIds,focuses,bounds,plan,stats,qa,bindGround,setReadingMode,selectFocus,dispose,frame:{center,coordinate,base,yaw,toWorld:world,toLocal:local},ownedResources:resources,getState:()=>({selected,readingMode})};
 group.userData={id:'santa-maria-context',ownedResources:resources,stats,sourceKeys:qa.sourceKeys,interpretation:contextData.facadeNote||'Source footprints and terrain; schematic facades and roofs.'};
 if(waitForGround)updateFocuses();else bindGround(heightAt);
 return api;
}
