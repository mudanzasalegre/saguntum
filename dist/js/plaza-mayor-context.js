import {andreuOddFront,emitAndreuOddFront} from './sagunto-sector21-andreu-odd.js';
import {andreu12Front,emitAndreu12Front} from './sagunto-sector21-andreu12-front.js';
import {andreu10Front,emitAndreu10Front} from './sagunto-sector21-andreu10-front.js';
import {andreuEvenFront,emitAndreuEvenFront} from './sagunto-sector21-andreu-even.js';
import {andreu2Front,emitAndreu2Front} from './sagunto-sector21-andreu2-front.js';
import {abril9Front,emitAbril9Front} from './sagunto-sector21-abril9-front.js';
import {palmeraTerrace,emitPalmeraTerrace} from './sagunto-sector21-palmera-roof.js';
import {utmToAtlas} from './sagunto-urban-extension.js';
import {applyContextFinish,setContextFinishReading} from './heritage-context-finish.js';
import * as THREE from 'three';
import {buildingOccupancy,pointInPolygon,segmentDistance,roadWidth} from './urban-surface.js';
import {createPavingTessellator} from './conforming-paving.js';

// Source-registered surroundings of Plaça Major. The ordinary houses
// are deliberately schematic: source footprints, patios, storeys and roof-height
// estimates are retained; individual domestic facades have not been surveyed.
const DEFAULT_COORDINATE=[-.27863,39.67943];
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
// Footprint traced in EPSG:25830 against IGN PNOA annual 2024 and
// cross-checked against the ICV 2025 orthophoto. Converted to geographic
// coordinates so the shared ground owner projects it in either renderer.
const MARKET_LINE=[
 [-0.2786082,39.6794738],
 [-0.2786238,39.6794624],
 [-0.2786476,39.6794215],
 [-0.2786714,39.6793789],
 [-0.2786906,39.6793352],
 [-0.2786939,39.6793100],
 [-0.2786828,39.6792972],
 [-0.2786667,39.6792914],
 [-0.2786514,39.6792946],
 [-0.2786392,39.6793087],
 [-0.2786288,39.6793364],
 [-0.2786191,39.6793749],
 [-0.2786097,39.6794062],
 [-0.2786052,39.6794332],
 [-0.2785995,39.6794582],
 [-0.2786015,39.6794673],
];
const MARKET_LINE_HALF=.075;
function marketStripe(project){
 const control=MARKET_LINE.map(c=>{const p=project(...c);return new THREE.Vector3(p.x,0,p.z);});
 const curve=new THREE.CatmullRomCurve3(control,true,'centripetal'),steps=Math.ceil(curve.getLength()/.32),rings=[[],[]];
 for(let i=0;i<steps;i++){
  const t=i/steps,p=curve.getPointAt(t),n=curve.getTangentAt(t);
  for(const [j,sign] of [[0,1],[1,-1]])rings[j].push({x:p.x-n.z*sign*MARKET_LINE_HALF,z:p.z+n.x*sign*MARKET_LINE_HALF});
 }
 return rings;
}
const PERIOD_COLORS={medieval:'#d6bd8b',modern:'#d4a578',contemporary:'#77b8c7',mixed:'#be98d6',interpretation:'#929ba0'};

function makeTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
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

function squareSettsTexture(painted=false){
 const size=384,c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');
 const rows=11,cols=10,dx=size/cols,dy=size/rows;
 // No image sampling: muted grey stone, pale mortar and subtly rotated
 // faces interpreted from dated ground photographs of the square.
 ctx.fillStyle=painted?'#c7aa66':'#9e9a90';ctx.fillRect(0,0,size,size);
 for(let row=0;row<rows;row++){
  const cut=k=>k*dx+(noise(row*31+((k%cols)+cols)%cols+51)-.5)*9+(row%2?dx*.5:0);
  for(let col=-1;col<=cols;col++){
   const k=((col%cols)+cols)%cols,seed=row*37+k*3+201,a=cut(col)+1.2,b=cut(col+1)-1.2,y=row*dy,
    flank=(noise(seed+67)-.5)*5,ul=1.5+noise(seed+6)*3.0,ur=1.4+noise(seed+91)*4,
    dl=1.3+noise(seed+40)*4,dr=1.6+noise(seed+9)*2.1,dark=noise(seed);
   const p=[[a+ul,y+2],[b-ur,y+1.5],[b+flank*.40,y+ur+1.4],[b+flank,y+dy-dr-1],[b-dr+flank,y+dy-1.6],[a+dl+flank,y+dy-1.4],[a+flank,y+dy-dl-2],[a,y+ul+1.5]];
   ctx.beginPath();ctx.moveTo(...p[0]);for(const x of p.slice(1))ctx.lineTo(...x);ctx.closePath();
   ctx.fillStyle=painted?`hsl(${39+dark*5},${50+dark*8}%,${45+dark*14}%)`:`hsl(${28+dark*24},${3+dark*8}%,${40+dark*21}%)`;ctx.fill();
   ctx.strokeStyle=painted?'rgba(75,58,27,.21)':'rgba(48,47,44,.26)';ctx.lineWidth=1.5;ctx.stroke();
   ctx.beginPath();ctx.moveTo(a+ul+1,y+3.1);ctx.lineTo(b-ur-1,y+2.7);ctx.strokeStyle='rgba(236,231,211,.13)';ctx.lineWidth=1;ctx.stroke();
  }
 }
 for(let i=0;i<2700;i++){const shade=noise(i+377);ctx.fillStyle=shade>.5?'rgba(232,222,205,.10)':'rgba(46,45,43,.11)';ctx.fillRect(noise(i+180)*size,noise(i+31)*size,.65+noise(i+112)*1.6,.65+noise(i+111)*1.15);}
 const t=new THREE.CanvasTexture(c);t.name=painted?'Plaça Major · pintura sobre adoquín':'Plaça Major · adoquín gris irregular';t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

class Batch{
 constructor(){this.parts=new Map();}
 triangle(kind,a,b,c,tint='#ffffff'){
  const col=color(tint);let d=this.parts.get(kind);if(!d){d={p:[],u:[],c:[]};this.parts.set(kind,d);}
  const n=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...c),new THREE.Vector3(...a)));
  const horizontal=Math.abs(n.y)>=Math.max(Math.abs(n.x),Math.abs(n.z)),alongX=Math.abs(n.z)>=Math.abs(n.x),repeat=kind==='setts'||kind==='paint'?1.80:kind==='paving'?2.4:kind==='tile'?3:4;
  for(const v of[a,b,c]){d.p.push(...v);d.c.push(col.r,col.g,col.b);d.u.push((horizontal?v[0]:alongX?v[0]:v[2])/repeat,(horizontal?v[2]:v[1])/repeat);}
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
   const map=textures[k]||null;
   const material=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map,roughness:k==='iron'?.62:k==='glass'?.73:.95,metalness:k==='iron'?.38:0,side:THREE.DoubleSide});
   const mesh=new THREE.Mesh(geo,material);mesh.name=name+' · '+k;mesh.castShadow=!['paving','setts','joints','paint'].includes(k);mesh.receiveShadow=true;
   mesh.userData={plazaMayorContext:true,component,period,materialKind:k==='setts'?'paving':k,baseColor:material.color.clone(),baseMap:map,schematicFacade:true};
   if(k!=='paint')applyContextFinish(mesh,resources.contextFinish??=new Map(),resources.textures);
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
// Subtract a convex area triangle from a road cell. Testing only the cell's
// centre left overlapping strips (and skipped wedges) at the Cavallers mouth.
const polygonBounds=p=>({x0:Math.min(...p.map(v=>v.x)),x1:Math.max(...p.map(v=>v.x)),z0:Math.min(...p.map(v=>v.z)),z1:Math.max(...p.map(v=>v.z))});
function halfPlane(poly,a,b,sign,inside){
 const out=[],distance=p=>((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x))*sign;
 for(let i=0;i<poly.length;i++){
  const u=poly[i],v=poly[(i+1)%poly.length],du=distance(u),dv=distance(v),iu=inside?du>=-1e-8:du<=1e-8,iv=inside?dv>=-1e-8:dv<=1e-8;
  if(iu)out.push(u);if(iu!==iv){const t=du/(du-dv);out.push({x:u.x+(v.x-u.x)*t,z:u.z+(v.z-u.z)*t});}
 }
 return out;
}
function uncoveredRoadCell(cell,masks){
 let pieces=[cell];
 for(const mask of masks){
  const next=[];
  for(const piece of pieces){
   const b=polygonBounds(piece);if(b.x1<mask.bounds.x0||b.x0>mask.bounds.x1||b.z1<mask.bounds.z0||b.z0>mask.bounds.z1){next.push(piece);continue;}
   let remainder=piece;const sign=signedArea(mask.p)>0?1:-1;
   for(let i=0;i<mask.p.length&&remainder.length>=3;i++){
    const a=mask.p[i],c=mask.p[(i+1)%mask.p.length],outside=halfPlane(remainder,a,c,sign,false);
    if(outside.length>=3&&Math.abs(signedArea(outside))>1e-7)next.push(outside);
    remainder=halfPlane(remainder,a,c,sign,true);
   }
  }
  pieces=next;if(!pieces.length)break;
 }
 return pieces;
}

// Autonomia 8, not the Almudín. Two contiguous street-facing edges
// registered to Catastro part 4 / part 3 and the municipal PEP p.132.
const AUTONOMIA8_EAST={
 'cat-3459610YJ3935H_part4-0':{edge:0,tag:'autonomia-8-este-sur',axis:.47,seam:3,columnOffset:.17},
 'cat-3459610YJ3935H_part3-0':{edge:3,tag:'autonomia-8-este-norte',axis:.52,seam:0,columnOffset:.11},
};
function autonomia8Column(b,x,z,ground,cap,seed){
 const y=ground(x,z)+.105,height=cap-y;
 if(height<1.6)return;
 b.box('stone',x,y+.074,z,.39,.148,.39,0,'#a59881');
 const rings=[[y+.14,.191],[y+.21,.173],[cap-.30,.15],[cap-.23,.174]];
 for(let n=0;n<12;n++){
  const a=(n/12)*2*Math.PI,c=((n+1)/12)*2*Math.PI;
  const point=([v,r],angle)=>[x+Math.cos(angle)*r,v,z+Math.sin(angle)*r];
  for(let i=1;i<rings.length;i++)b.quad('stone',point(rings[i-1],a),point(rings[i-1],c),point(rings[i],c),point(rings[i],a),scaleColor('#b2a791',.9+.20*noise(n+seed)));
 }
 b.box('stone',x,cap-.167,z,.36,.13,.36,0,'#b9ae98');
 b.box('stone',x,cap-.057,z,.45,.115,.45,0,'#beb099');
}

const A8_ROOF_PART='cat-3459610YJ3935H_part4-0';
// Historical narrow roof plane: five interior ICV 2015 class-6 points,
// retained only on cadastral part 4. No inference across the next body.
const A8_ROOF_ANCHORS=[[-0.27859251931771206,39.67967369284655],[-0.2785808716740305,39.679673419693245],[-0.2785921658126902,39.6796826929627]];
function a8RoofPlane(project){
 const [p,e,n]=A8_ROOF_ANCHORS.map(c=>project(...c)),a=e.x-p.x,b=n.x-p.x,c=e.z-p.z,d=n.z-p.z,det=a*d-b*c;
 return q=>63.416-.244*(d*(q.x-p.x)-b*(q.z-p.z))/det+.059*(-c*(q.x-p.x)+a*(q.z-p.z))/det;
}
function a8LoggiaHole(l,low,top,reserve=.20){
 const a=reserve,b=l-reserve;
 return [[a,low],[b,low],[b,top(b)-.13],[a,top(a)-.13]];
}
function a8LoggiaSide(batch,{a,c,l,dx,dz,ya,yc,roofPlane,base}){
 const top=u=>roofPlane({x:a.x+dx*u,z:a.z+dz*u}),
  frame=([u,y])=>[a.x+dx*u,y,a.z+dz*u],
  outline=[[0,ya],[l,yc],[l,top(l)],[0,top(0)]],hole=a8LoggiaHole(l,base,top,.17);
 const pts=[...outline,...hole],vec=p=>new THREE.Vector2(...p);
 for(const ix of THREE.ShapeUtils.triangulateShape(outline.map(vec),[hole.map(vec)]))batch.triangle('plaster',...ix.map(i=>frame(pts[i])),'#c17c63');
}

function autonomia8East(b,f,{a,l,dx,dz,nx,nz,roof,datum,roofPlane=null}){
 const levels=[{y:datum+3.46,h:1.88,w:1.18},{y:datum+6.46,h:1.77,w:1.10}],axis=l*f.axis;
 if(l<2.8||datum+8.23>roof-.18)return null;
 const soffit=datum+3.22,top=u=>roofPlane?roofPlane({x:a.x+dx*u,z:a.z+dz*u}):roof,
  outlines=[[0,soffit],[l,soffit],[l,top(l)],[0,top(0)]],
  holes=levels.map(({y,h,w})=>[[axis-w/2,y],[axis+w/2,y],[axis+w/2,y+h],[axis-w/2,y+h]]);
 if(roofPlane)holes.push(a8LoggiaHole(l,datum+9.90,top));
 const
  point=(u,y,v=0)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v],plane=p=>new THREE.Vector2(...p),coordinates=[outlines,...holes].flat(),yaw=-Math.atan2(dz,dx);
 const wall='#c17c63',wood='#77523e',iron='#363937',stone='#888880',glazing='#3e4543';
 const box=(kind,u,y,v,w,h,d,tint)=>b.box(kind,...point(u,y,v),w,h,d,yaw,tint);
 // Ground-floor gallery: preserve the cadastral roof outline and build
 // the actual open span, lintel and stone support without a solid front.
 box('wood',l/2,soffit+.036,-.02,l+.015,.152,.175,'#745343');
 for(const ix of THREE.ShapeUtils.triangulateShape(outlines.map(plane),holes.map(h=>h.map(plane))))b.triangle('plaster',...ix.map(i=>point(...coordinates[i])),wall);
 for(let i=0;i<levels.length;i++){
  const {y,h,w}=levels[i],hole=holes[i],back=-.135,reach=.47;
  for(let j=0;j<hole.length;j++){const v=hole[j],q=hole[(j+1)%hole.length];b.quad('plaster',point(...v),point(...q),point(...q,back),point(...v,back),'#ac6956');}
  box('glass',axis,y+h*.51,back,w-.04,h-.035,.008,glazing);
  for(const s of[-1,1])box('wood',axis+s*(w/2-.043),y+h/2,-.075,.075,h,.095,wood);
  box('wood',axis,y+h*.52,-.065,.044,h,.075,wood);
  for(const y0 of[y+.039,y+h-.039])box('wood',axis,y0,-.074,w,.077,.09,wood);
  box('stone',axis,y-.058,.225,w+.40,.102,.58,stone);
  const u=w+.29,end=.51,count=Math.ceil(u/.135);
  for(const y0 of[y+.115,y+.955])box('iron',axis,y0,end,u,.036,.034,iron);
  for(let j=0;j<=count;j++)box('iron',axis-u/2+u*j/count,y+.53,end,.022,.82,.024,iron);
  for(const s of[-1,1]){
   for(const y0 of[y+.115,y+.955])box('iron',axis+s*u/2,y0,end-reach/2,.032,.034,reach,iron);
   for(const v of[.08,.22,.36])box('iron',axis+s*u/2,y+.53,v,.019,.82,.023,iron);
  }
 }
 return {id:f.tag,p:[...point(axis,datum)],normal:[nx,nz],widthM:l,openings:levels.map(({y,h,w})=>({baseM:y,heightM:h,widthM:w})),corniceUnchanged:true,soffitM:soffit,column:point(l-f.columnOffset,0,-.06)};
}

// From the plaza, the two unlike vertical axes belong to different Catastro
// faces of the same parcel (PEP p132 / Joanbanjo 2018). Both are distinct
// from the projecting balconies on Autonomia; the western axis is square.
const AUTONOMIA8_SOUTH={
 'cat-3459610YJ3935H_part2-0':{edge:0,tag:'autonomia-8-sur-oeste',axis:.22,levels:[[1.20,.56,.63],[4.30,.58,.65],[7.20,.59,.65],[9.74,.61,.66]],small:true},
 'cat-3459610YJ3935H_part6-0':{edge:4,tag:'autonomia-8-sur-centro',axis:.65,levels:[[3.42,1.91,1.38],[6.40,1.83,1.32],[9.44,1.34,1.11]],small:false},
};
function autonomia8South(b,f,{a,l,dx,dz,nx,nz,lowA,lowB,roof,datum}){
 const axis=f.axis*l,levels=f.levels.map(([base,h,w])=>({y:datum+base,h,w}));
 if(l<2.8||levels.some(({y,h,w})=>y+h>roof-.18||axis-w/2<.24||axis+w/2>l-.24))return null;
 const outline=[[0,lowA],[l,lowB],[l,roof],[0,roof]],cuts=levels.map(({y,h,w})=>[[axis-w/2,y],[axis+w/2,y],[axis+w/2,y+h],[axis-w/2,y+h]]),pts=[outline,...cuts].flat();
 const frame=(u,y,v=0)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v],plane=q=>new THREE.Vector2(...q),yaw=-Math.atan2(dz,dx);
 const box=(kind,u,y,v,w,h,d,tint)=>b.box(kind,...frame(u,y,v),w,h,d,yaw,tint);
 for(const ids of THREE.ShapeUtils.triangulateShape(outline.map(plane),cuts.map(r=>r.map(plane))))b.triangle('plaster',...ids.map(i=>frame(...pts[i])),'#c17c63');
 const back=-.145;
 for(let k=0;k<levels.length;k++){
  const {y,h,w}=levels[k],cut=cuts[k];
  for(let j=0;j<4;j++){
   const v=cut[j],q=cut[(j+1)%4];b.quad('plaster',frame(...v),frame(...q),frame(...q,back),frame(...v,back),'#975742');
  }
  box('glass',axis,y+h*.50,back,w-.014,h-.014,.012,f.small?'#383734':'#56544b');
  box('stone',axis,y-.035,.008,w+.095,.070,.104,'#917d68');
  if(f.small)continue;
  for(const s of [-1,0,1])box('wood',axis+s*(w*.47),y+h*.50,-.112,.043,h,.045,'#845836');
  for(const t of [.045,h*.43,h-.045])box('wood',axis,y+t,-.111,w,.045,.045,'#8e623d');
  if(k===2){
   // The top opening has a partially lowered blind, not a third balcony.
   const blind=h*.55;
   box('wood',axis,y+h-blind/2,-.067,w-.087,blind,.027,'#93836a');
   for(let j=1;j<10;j++)box('wood',axis,y+h-blind*j/10,-.049,w-.096,.012,.011,'#7f7058');
   continue;
  }
  const iron='#373630',railDepth=.028,span=w-.08,guard=.88;
  for(const t of [.105,guard])box('iron',axis,y+t,railDepth,span,.030,.025,iron);
  for(let j=0;j<=10;j++)box('iron',axis-span/2+span*j/10,y+(guard+.105)/2,railDepth,.018,guard-.10,.021,iron);
 }
 return {id:f.tag,p:frame(axis,datum),normal:[nx,nz],widthM:l,openings:levels.map(({y,h,w},k)=>({baseM:y,heightM:h,widthM:w,flushGuard:!f.small&&k<2})),corniceUnchanged:true};
}

function autonomia8Approaches(sourcePolygons,route,project){
 if(!route||route.surface!=='sett'||route.sidewalk!=='both')return [];
 const road=clean(route.coordinates,project),half=roadWidth(route)/2;
 if(road.length<2)return [];
 const patches=[];
 for(const {record:r,p} of sourcePolygons){
  const front=AUTONOMIA8_EAST[r.id];if(!front||p.length!==4)continue;
  const a=p[front.edge],c=p[(front.edge+1)%p.length],length=Math.hypot(c.x-a.x,c.z-a.z);
  if(length<3.6||length>4.2)continue;
  const direction=Math.sign(signedArea(p)),nx=(c.z-a.z)/length*direction,nz=-(c.x-a.x)/length*direction;
  const furthest=q=>{
   let best=null,dd=Infinity;
   for(let i=1;i<road.length;i++){
    const u=road[i-1],v=road[i],hit=segmentDistance(q.x,q.z,u,v);
    if(hit.distance<dd){dd=hit.distance;best={x:u.x+(v.x-u.x)*hit.t,z:u.z+(v.z-u.z)*hit.t};}
   }
   if(!best)return null;
   const d=(best.x-q.x)*nx+(best.z-q.z)*nz;
   if(d<3.1||d>7.5)return null;
   // Stop at the existing road paint/base, not on the opposite sidewalk.
   const w=Math.min(d-.55,d-half+.22);
   return{x:q.x+nx*w,z:q.z+nz*w};
  };
  const b=furthest(a),e=furthest(c);
  if(b&&e)patches.push([a,c,e,b]);
 }
 return patches;
}

// The south-facing threshold is one continuous apron, not three unrelated
// road strips. The perimeter connects the cadastral frontage to the mapped
// north edge of the main surface, and turns into the existing east approach.
function autonomia8SquareApron(sourcePolygons,route,square,project){
 if(!route||!square)return null;
 const p=id=>sourcePolygons.find(v=>v.record.id===`cat-3459610YJ3935H_part${id}-0`)?.p;
 const p2=p(2),p6=p(6),p4=p(4);
 const front=autonomia8Approaches(sourcePolygons,route,project).find(r=>p4&&r[1]===p4[1]);
 if(!p2||!p6||!p4||!front||p6.length!==8)return null;
 const crown=clean(square.coordinates,project),mouth=clean(route.coordinates,project).at(-1);
 const west=project(-.2786693,39.6796207),seam=crown.find(q=>Math.hypot(q.x-west.x,q.z-west.z)<.025);
 if(!mouth||!seam||!crown.some(q=>Math.hypot(q.x-mouth.x,q.z-mouth.z)<.025))return null;
 const ring=[p2[1],p2[0],p6[4],p4[1],front[2],mouth,seam];
 const size=Math.abs(signedArea(ring));
 return size>=22&&size<=75?ring:null;
}

// The two portal landings occupy the narrow space between the northwest
// portico frontage and the mapped square. Keep the existing raised slabs.
function almudinSquareApron(core,project){
 const cleanBody=id=>clean(core.find(r=>r.id===id)?.coordinates,project);
 const house17=cleanBody('core-3459611YJ3935H'),house16=cleanBody('core-3459612YJ3935G');
 if(house17.length!==8||house16.length!==8)return null;
 const a=house17[5],b=house17[4],c=house16[4],join=house16[5];
 const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
 if(dist(b,join)>.12||dist(a,b)<2.8||dist(b,c)<4.0||dist(a,c)>9.5)return null;
 const length=dist(a,c),nx=(c.z-a.z)/length,nz=(a.x-c.x)/length;
 const move=(u,m)=>({x:u.x+nx*m,z:u.z+nz*m});
 return [move(a,.050),move(b,.050),move(c,.050),move(c,3.8),move(b,3.8),move(a,3.8)];
}

// The mapped west boundary already meets number 14 at its southern
// corner. Close only the taper out to the actual fronts of 14 and 15.
function almudinWestApron(core,square,project){
 if(!square)return null;
 const body=id=>clean(core.find(r=>r.id===id)?.coordinates,project);
 const n14=body('844866518'),n15=body('844866519');
 if(n14.length!==14||n15.length!==16)return null;
 const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z),p=n14[0],joint=n14[1],tip=n15[1];
 const edge=clean(square.coordinates,project);
 if(dist(joint,n15[0])>.08||!edge.some(q=>dist(q,p)<.04))return null;
 const d=dist(p,tip);if(d<11||d>17)return null;
 const nx=(p.z-tip.z)/d,nz=(tip.x-p.x)/d,shift=(u,m)=>({x:u.x+nx*m,z:u.z+nz*m});
 return [shift(p,.050),shift(joint,.050),shift(tip,.050),shift(tip,3.8),shift(joint,3.8),shift(p,3.8)];
}

// The east frontage remains open at both sides. Cover the visible gap
// between the five existing portico slabs and the already mapped square,
// without grading the street or guessing the heights of the thresholds.
function easternArcadesApron(core,square,project){
 if(!square)return null;
 const ids=['844866520','844866521','844866522','844866523','844866524'];
 const f=ids.map(id=>clean(core.find(r=>r.id===id)?.coordinates||[],project));
 if(f.map(g=>g.length).join(',')!=='4,4,6,7,4')return null;
 const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
 const line=[f[0][3],f[0][0],...f.slice(1).map(g=>g[1])];
 if(f.slice(1).some((g,i)=>dist(g[0],line[i+1])>.075))return null;
 const start=line[0],end=line.at(-1),d=dist(start,end);
 if(d<34||d>39)return null;
 const nx=(start.z-end.z)/d,nz=(end.x-start.x)/d,shift=(u,m)=>({x:u.x+nx*m,z:u.z+nz*m});
 // Each portico slab projects 5 cm in its own local normal. Clipping
 // those top footprints individually avoids small double floors at bends.
 const thresholds=[];
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],l=dist(a,b),ux=(a.z-b.z)/l,uz=(b.x-a.x)/l;
  const shifted=q=>({x:q.x+ux*.050,z:q.z+uz*.050});
  for(const p of triangles([a,b,shifted(b),shifted(a)]))thresholds.push({p,bounds:polygonBounds(p)});
 }
 return {ring:[...line,...line.toReversed().map(q=>shift(q,3.8))],thresholds};
}

function otherPorticoApron(core,project,corridor){
 const rows=coreIds=>coreIds.map(id=>clean(core.find(r=>r.id===id)?.coordinates||[],project));
 const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
 let line,width;
 if(corridor==='south'){
  const [n9]=rows(['core-3558301YJ3935G']);
  if(n9.length!==4)return null;
  line=[n9[3],n9[2]];width=.95;
 }else{
  const f=rows(['844866514','844866515','844866516','844866517']);
  if(f.map(g=>g.length).join(',')!=='4,10,14,12')return null;
  line=[f[0][1],f[0][2],f[1][1],f[2][1],f[3][1]];width=1.8;
  if(f.slice(1).some((g,i)=>dist(g[0],line[i+1])>.075))return null;
 }
 const start=line[0],end=line.at(-1),d=dist(start,end);
 if(corridor==='south'?(d<7||d>12):(d<22||d>31))return null;
 const nx=(start.z-end.z)/d,nz=(end.x-start.x)/d,shift=(u,m)=>({x:u.x+nx*m,z:u.z+nz*m});
 const thresholds=[];
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],l=dist(a,b),ux=(a.z-b.z)/l,uz=(b.x-a.x)/l;
  const shifted=q=>({x:q.x+ux*.050,z:q.z+uz*.050});
  for(const p of triangles([a,b,shifted(b),shifted(a)]))thresholds.push({p,bounds:polygonBounds(p)});
 }
 return {ring:[...line,...line.toReversed().map(q=>shift(q,width))],thresholds};
}

export function createPlazaMayorContext({data={},landmarks={},project=projectDefault,heightAt=()=>0,contextData={},waitForGround=false,adjacentCorridorSurfaces=[]}={}){
 const coordinate=contextData.coordinate||DEFAULT_COORDINATE,center=project(...coordinate),outline=contextData.plazaOutline||[];
 const sourceBuildings=contextData.buildings||[],sourceRoads=contextData.roads||[],sourceSurfaces=contextData.surfaces||[],areaPavedRoadIds=new Set((contextData.areaPavedRoadIds||[]).map(String));
 const resources={geometries:[],materials:[],textures:[]},textures={stone:makeTexture('stone'),paving:makeTexture('paving'),tile:makeTexture('tile'),setts:squareSettsTexture(),paint:squareSettsTexture(true)};resources.textures.push(...Object.values(textures));
 const group=new THREE.Group(),grounded=new THREE.Group();group.name='Plaça Major · trama urbana y accesos';grounded.name='Contexto adaptado al terreno final';group.add(grounded);
 const exclusions=[],patches=[],excludedBuildingIds=new Set((contextData.excludedBuildingIds||sourceBuildings.map(b=>b.id)).map(String)),excludedRoadIds=new Set((contextData.excludedRoadIds||[]).map(String)),components=[];
 const stats={buildingParts:sourceBuildings.length,parentParcels:new Set(sourceBuildings.map(b=>b.parentId||b.id)).size,footprintsPreserved:true,courtyards:sourceBuildings.reduce((s,b)=>s+(b.holes?.length||0),0),sourceHeight:0,ignHeight:0,storeyHeight:0,fallbackHeight:0,streetSamples:0,roofCorrections:0,maximumRoofCorrectionM:0,preservedSantaMaria:true};
 const qa={buildings:[],authoredFronts:[],southFronts:[],galleries:[],groundSamples:[],sourcePreservation:[],sourceKeys:(contextData.sources||[]).map(s=>s.id),limitations:[contextData.facadeNote,contextData.roofNote,contextData.pavingNote].filter(Boolean)};
 let selected=null,readingMode='materials',currentGround=heightAt,disposed=false;
 const sourcePolygons=sourceBuildings.map(b=>({record:b,p:clean(b.coordinates,project),holes:(b.holes||[]).map(r=>clean(r,project))})).filter(b=>b.p.length>=3);
 for(const b of sourcePolygons){exclusions.push(b.p);components.push({id:'context-'+b.record.id,coordinates:b.record.coordinates,holes:b.record.holes||[],kind:'context-building',period:'mixed',sourceId:b.record.id,interpretive:false});qa.sourcePreservation.push({id:b.record.id,vertices:b.record.coordinates.length,holes:b.record.holes?.length||0});}
 const nearby=(data.buildings||sourceBuildings).filter(b=>{const p=b.coordinates?.[0]&&project(...b.coordinates[0]);return p&&Math.hypot(p.x-center.x,p.z-center.z)<165;}).map(b=>({id:String(b.id),p:clean(b.coordinates,project),holes:(b.holes||[]).map(r=>clean(r,project))})).filter(b=>b.p.length>=3);
 for(const b of contextData.coreBuildings||[])for(const fp of[b,...(b.secondaryFootprints||[])])nearby.push({id:String(b.id),p:clean(fp.coordinates,project),holes:(fp.holes||[]).map(r=>clean(r,project))});
 const occupied=buildingOccupancy(nearby);
 const disposeLayer=layer=>{layer.traverse(o=>{if(!o.isMesh)return;const g=resources.geometries.indexOf(o.geometry);if(g>=0)resources.geometries.splice(g,1);o.geometry.dispose();const m=resources.materials.indexOf(o.material);if(m>=0)resources.materials.splice(m,1);o.material.dispose();});layer.clear();};
 const streetBatches=new Map(),batchFor=id=>{if(!streetBatches.has(id))streetBatches.set(id,new Batch());return streetBatches.get(id);};
 function buildBuildings(ground){
  const batches=new Map();qa.buildings.length=0;qa.authoredFronts.length=0;qa.southFronts.length=0;qa.galleries.length=0;stats.sourceHeight=stats.ignHeight=stats.storeyHeight=stats.fallbackHeight=stats.roofCorrections=stats.maximumRoofCorrectionM=0;
  const a8Anchor=project(-.2785749,39.6796873),a8Datum=ground(a8Anchor.x,a8Anchor.z);
  const a8Soil=createPavingTessellator(ground);
  const a8MeasuredPlane=a8RoofPlane(project);
  const a8Active=new Set(sourcePolygons.filter(({record:r,p})=>AUTONOMIA8_EAST[r.id]&&p.length===4
   &&median(p.map(q=>heightAt(q.x,q.z)))+(r.surfaceHeightEstimate||r.levels*3)>a8Datum+8.41).map(p=>p.record.id));
  // Open the joint only when both cadastral front pieces are present.
  if(a8Active.size!==2)a8Active.clear();
  for(const item of sourcePolygons){
   const {record:r,p,holes}=item,id=r.contextComponent||'plaza-caserio-este';if(!batches.has(id))batches.set(id,new Batch());const b=batches.get(id),seed=hash(r.parentId||r.id),area=Math.abs(signedArea(p))-holes.reduce((s,h)=>s+Math.abs(signedArea(h)),0),groundSamples=p.map(q=>ground(q.x,q.z)),reference=median(p.map(q=>heightAt(q.x,q.z)));
   let h=Number.parseFloat(r.height),method='height';if(!(h>0)){h=Number.parseFloat(r.surfaceHeightEstimate);method='IGN';}if(!(h>0)){h=Number.parseFloat(r.levels)*3;method='storeys';}if(!(h>0)){h=8;method='estimate';}h=clamp(h,2.5,28);stats[{height:'sourceHeight',IGN:'ignHeight',storeys:'storeyHeight',estimate:'fallbackHeight'}[method]]++;
   const roofColor=r.roofColor||'#b49d81',rc=color(roofColor),red=rc.r>rc.g*1.08,roofRise=!holes.length&&area>45&&r.roofShape!=='flat'&&(red||r.roofShape==='gabled')?clamp(Math.sqrt(area)*.085,.65,1.65):0;
   const sourceRoof=reference+h,roofTop=Math.max(sourceRoof,Math.max(...groundSamples)+.7),eave=roofTop-roofRise;
   const roofPlane=r.id===A8_ROOF_PART&&a8Active.has(r.id)&&Math.min(...p.map(a8MeasuredPlane))>a8Datum+10.55?a8MeasuredPlane:null;
   const a8RoofBatch=roofPlane?new Batch():null;
   if(a8RoofBatch)batches.set('autonomia-8-cubierta',a8RoofBatch);
   if(roofTop>sourceRoof+.001){stats.roofCorrections++;stats.maximumRoofCorrectionM=Math.max(stats.maximumRoofCorrectionM,roofTop-sourceRoof);}
   const box=polygonBounds(p),terrace=palmeraTerrace(r.id,(box.x0+box.x1)*.5,(box.z0+box.z1)*.5,Math.max(...groundSamples),(x,z)=>project(...utmToAtlas(x,z)));
   const facade=['#d7c4a7','#e8ddc6','#c8b49a','#d9c5ad','#e2cfaf','#d3bea5'][seed%6],rings=[p,...holes],sgn=signedArea(p)>0?1:-1;
   for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],c=ring[(i+1)%ring.length],length=Math.hypot(c.x-a.x,c.z-a.z);if(length<.12)continue;
    const dx=(c.x-a.x)/length,dz=(c.z-a.z)/length,sign=(signedArea(ring)>0?1:-1)*(ring===p?1:-1),nx=dz*sign,nz=-dx*sign,ya=ground(a.x,a.z)-.75,yc=ground(c.x,c.z)-.75;
    const a8=ring===p&&a8Active.has(r.id)?AUTONOMIA8_EAST[r.id]:null;
    if(a8&&i===a8.seam){
     // This is the joint inside the same gallery, not two opaque end walls.
     const y=a8Datum+3.22;
     b.quad('plaster',[a.x,y,a.z],[c.x,y,c.z],[c.x,roofPlane?roofPlane(c):eave,c.z],[a.x,roofPlane?roofPlane(a):eave,a.z],'#c17c63');
     continue;
    }
    if(a8&&i===a8.edge){
     const authored=new Batch(),front=autonomia8East(authored,a8,{a,l:length,dx,dz,nx,nz,roof:eave,datum:a8Datum,roofPlane});
     if(front){
      const [x,,z]=front.column;
      autonomia8Column(authored,x,z,ground,front.soffitM,seed+i);
      a8Soil.triangulate(p,holes,(a,c,d)=>authored.triangle('paving',a,c,d,'#bcb19b'));
      for(const ix of triangles(p,holes))authored.triangle('wood',...ix.map(q=>[q.x,front.soffitM,q.z]),'#8f6954');
      batches.set(a8.tag,authored);qa.authoredFronts.push({...front,body:r.id,reference:'PEP p132 / Joanbanjo 2018'});
      qa.galleries.push({id:a8.tag,part:r.id,column:[x,z],joint:a8.seam,soffitM:front.soffitM,footprint:p.map(q=>[q.x,q.z])});
      continue;
     }
    }
    const a8South=ring===p?AUTONOMIA8_SOUTH[r.id]:null;
    if(a8South&&i===a8South.edge){
     const authored=new Batch(),front=autonomia8South(authored,a8South,{a,l:length,dx,dz,nx,nz,lowA:ya,lowB:yc,roof:eave,datum:a8Datum});
     if(front){batches.set(a8South.tag,authored);qa.southFronts.push({...front,body:r.id,reference:'PEP p132 / Joanbanjo 2018'});continue;}
    }
    if(roofPlane&&ring===p){
     if(i===1)a8LoggiaSide(a8RoofBatch,{a,c,l:length,dx,dz,ya,yc,roofPlane,base:a8Datum+9.90});
     else {
      // The gallery and loggia linings face into p4. The adjoining p6
      // still owns its party wall at the cadastral plane behind them.
      const recess=.045,u={x:a.x-nx*recess,z:a.z-nz*recess},v={x:c.x-nx*recess,z:c.z-nz*recess};
      b.quad('plaster',[u.x,ya,u.z],[v.x,yc,v.z],[v.x,a8Datum+9.20,v.z],[u.x,a8Datum+9.20,u.z],'#c17c63');
      a8RoofBatch.quad('plaster',[u.x,a8Datum+9.20,u.z],[v.x,a8Datum+9.20,v.z],[v.x,roofPlane(v)-.01,v.z],[u.x,roofPlane(u)-.01,u.z],'#555b77');
     }
     continue;
    }
    const tint=scaleColor(facade,.96+noise(seed+i)*.08);
    b.quad('plaster',[a.x,ya,a.z],[c.x,yc,c.z],[c.x,eave,c.z],[a.x,eave,a.z],tint);
    if(terrace){
      const d0=terrace.crest([a.x,a.z]),d1=terrace.crest([c.x,c.z]);
      const cuts=d0*d1<0?[0,d0/(d0-d1),1]:[0,1];
      for(let j=1;j<cuts.length;j++){
        const lo=cuts[j-1],hi=cuts[j],x=[a.x+dx*length*lo,a.z+dz*length*lo],z=[a.x+dx*length*hi,a.z+dz*length*hi];
        const h=terrace.crest([(x[0]+z[0])*.5,(x[1]+z[1])*.5])>0?terrace.east:terrace.west;
        b.quad('plaster',[x[0],eave,x[1]],[z[0],eave,z[1]],[z[0],h(z),z[1]],[x[0],h(x),x[1]],tint);
      }
    }
    const andreuOdd=ring===p?andreuOddFront(r.id,i,'atlas'):null;
    if(andreuOdd&&emitAndreuOddFront({front:andreuOdd,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    const andreuTwelve=ring===p?andreu12Front(r.id,i,'atlas'):null;
    if(andreuTwelve&&emitAndreu12Front({front:andreuTwelve,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    const andreuTen=ring===p?andreu10Front(r.id,i,'atlas'):null;
    if(andreuTen&&emitAndreu10Front({front:andreuTen,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    const andreuPair=ring===p?andreuEvenFront(r.id,i,'atlas'):null;
    if(andreuPair&&emitAndreuEvenFront({front:andreuPair,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    // This parcel is in the existing heritage context, so attach its
    // documented elevation here rather than drawing a second city wall.
    const andreu=ring===p?andreu2Front(r.id,i,'atlas'):null;
    if(andreu&&emitAndreu2Front({front:andreu,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    // Abril 9 is owned by this cadastral context, not by city.js. Keep its
    // shell and masks and replace generic openings on documented faces only.
    const abril9=ring===p?abril9Front(r.id,i,'atlas'):null;
    if(abril9&&emitAbril9Front({front:abril9,a,b:c,sign,roofAt:()=>eave,groundAt:ground,emit:(points,tint)=>{
      for(let j=1;j<points.length-1;j++)b.triangle('plaster',points[0],points[j],points[j+1],tint);
    }}))continue;
    const mx=(a.x+c.x)/2,mz=(a.z+c.z)/2,exposed=!occupied(mx+nx*.6,mz+nz*.6,String(r.id));
    if(!exposed||length<2.1||ring!==p)continue;
    b.quad('stone',[a.x+nx*.025,ya,a.z+nz*.025],[c.x+nx*.025,yc,c.z+nz*.025],[c.x+nx*.025,Math.min(eave,ground(c.x,c.z)+.65),c.z+nz*.025],[a.x+nx*.025,Math.min(eave,ground(a.x,a.z)+.65),a.z+nz*.025],'#b2a58d');
    const angle=-Math.atan2(dz,dx);b.box('stone',mx+nx*.09,eave-.15,mz+nz*.09,length,.18,.24,angle,scaleColor(facade,1.03));
    const columns=Math.max(1,Math.min(8,Math.floor(length/3.25))),floors=Math.min(5,Math.max(1,Math.floor((eave-Math.min(...groundSamples))/3.05)));
    for(let f=0;f<floors;f++)for(let n=0;n<columns;n++){
     const t=(n+1)/(columns+1),x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t,y=eave-1.05-f*3.05,low=y-1.45,gy=ground(x,z);if(low<gy+1.9)continue;
     const half=.48,at=(u,v,offset)=>[x+dx*u+nx*offset,v,z+dz*u+nz*offset];
     b.quad('glass',at(-half,low,.042),at(half,low,.042),at(half,y,.042),at(-half,y,.042),'#3c4947');
     for(const side of[-1,1]){const u=side*(half+.05);b.quad('plaster',at(u-.055,low-.07,.08),at(u+.055,low-.07,.08),at(u+.055,y+.09,.08),at(u-.055,y+.09,.08),scaleColor(facade,1.08));}
     b.box('stone',x+nx*.12,low-.07,z+nz*.12,1.18,.12,.3,angle,'#c9bfa9');b.box('wood',x+nx*.06,(low+y)/2,z+nz*.06,.055,1.45,.05,angle,'#82765f');
     if(f===floors-1&&columns<=4&&length>5){
      b.box('stone',x+nx*.4,low-.18,z+nz*.4,1.35,.12,.7,angle,'#c2b8a4');b.box('iron',x+nx*.73,low+.64,z+nz*.73,1.34,.045,.045,angle,'#4d5650');
      for(let k=0;k<8;k++){const u=(k/7-.5)*1.22;b.box('iron',x+dx*u+nx*.73,low+.22,z+dz*u+nz*.73,.035,.83,.035,angle,'#4c554f');}
     }
    }
    if(length>3.5&&length<25){const gy=ground(mx,mz),at=(u,v)=>[mx+dx*u+nx*.07,v,mz+dz*u+nz*.07];b.quad('wood',at(-.58,gy+.04),at(.58,gy+.04),at(.58,Math.min(eave-.2,gy+2.28)),at(-.58,Math.min(eave-.2,gy+2.28)),'#71624f');b.box('stone',mx+nx*.08,gy+2.35,mz+nz*.08,1.37,.13,.19,angle,'#c6bba5');}
   }
   const distance=(x,z)=>Math.min(...rings.flatMap(ring=>ring.map((a,i)=>segmentDistance(x,z,a,ring[(i+1)%ring.length]).distance)));
   if(roofPlane){
    for(const ix of triangles(p,holes)){
     a8RoofBatch.triangle('tile',...ix.map(q=>[q.x,roofPlane(q),q.z]),'#aa8172');
     a8RoofBatch.triangle('wood',...ix.map(q=>[q.x,roofPlane(q)-.105,q.z]),'#765646');
     a8RoofBatch.triangle('stone',...ix.map(q=>[q.x,a8Datum+9.05,q.z]),'#81776e');
    }
    for(let i=0;i<p.length;i++){
     const a=p[i],c=p[(i+1)%p.length];
     a8RoofBatch.quad('wood',[a.x,roofPlane(a),a.z],[c.x,roofPlane(c),c.z],[c.x,roofPlane(c)-.11,c.z],[a.x,roofPlane(a)-.11,a.z],'#79533b');
    }
    qa.buildings.push({id:r.id,parentId:r.parentId,method:'ICV2015-P4',heightM:Math.max(...p.map(roofPlane))-reference,referenceBaseM:reference,roofSourceM:Math.max(...p.map(roofPlane)),roofDisplayM:Math.max(...p.map(roofPlane)),roofCorrectionM:0,courtyardCount:holes.length,areaM2:area});
    continue;
   }
   if(terrace){
     emitPalmeraTerrace(triangles(p,holes).map(t=>t.map(q=>[q.x,q.z])),terrace,(points,heights,kind)=>{
       const section=kind==='east'?'tile':'plaster';
       const v=points.map(([x,z],i)=>[x,heights[i],z]);
       for(let j=1;j<v.length-1;j++)b.triangle(section,v[0],v[j],v[j+1],kind==='step'?facade:roofColor);
     });
   }else for(const triangle of triangles(p,holes))subdivide(...triangle,(a,c,d)=>{const yy=q=>eave+Math.min(roofRise,distance(q.x,q.z)*.38)+.035;b.triangle(roofRise?'tile':'plaster',[a.x,yy(a),a.z],[c.x,yy(c),c.z],[d.x,yy(d),d.z],roofRise?roofColor:scaleColor(roofColor,1.05));},roofRise?2.3:7);
   if(!terrace&&!roofRise&&area>25)for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length];b.quad('plaster',[a.x,eave,a.z],[c.x,eave,c.z],[c.x,eave+.22,c.z],[a.x,eave+.22,a.z],scaleColor(facade,.95));}
   qa.buildings.push({id:r.id,parentId:r.parentId,method,heightM:h,referenceBaseM:reference,roofSourceM:sourceRoof,roofDisplayM:terrace?.peak??roofTop,roofCorrectionM:roofTop-sourceRoof,...(terrace?{roofProfileSource:'sector21_palmera_ICV_2015'}:{}),courtyardCount:holes.length,areaM2:area});
  }
  for(const[id,b]of batches)grounded.add(b.finish('Caserío · '+id.replace('plaza-',''),id,'mixed',resources,textures));
 }
 function buildSurfaces(ground){
  streetBatches.clear();qa.groundSamples.length=0;stats.streetSamples=0;
  const paving=createPavingTessellator(ground);
  for(const s of sourceSurfaces){
   const p=clean(s.coordinates,project),holes=(s.holes||[]).map(r=>clean(r,project)),b=batchFor(s.component||'plaza-pavimento');
   const principal=s.id==='plaza-pavimento-0';
   paving.triangulate(p,holes,(a,c,d)=>{b.triangle(principal?'setts':'paving',a,c,d,principal?'#ffffff':s.component==='plaza-peixateria'?'#c2b9a6':'#cfc2ac');qa.groundSamples.push({x:(a[0]+c[0]+d[0])/3,z:(a[2]+c[2]+d[2])/3,y:(a[1]+c[1]+d[1])/3,kind:'area'});});
   if(principal){
    const [rim,inner]=marketStripe(project),lift=([x,y,z])=>[x,y+.009,z];
    // This is an appearance-only line, not a curb or navigation obstacle.
    // Reuse the exact same ground interpolation as the pavement beneath it.
    const onSquare=q=>pointInPolygon(q.x,q.z,p)&&!holes.some(h=>pointInPolygon(q.x,q.z,h));
    if(rim.every(onSquare)&&inner.every(onSquare)){
     const emit=(a,c,d)=>{
      const ax=Math.fround(a[0]),az=Math.fround(a[2]),cx=Math.fround(c[0]),cz=Math.fround(c[2]),dx=Math.fround(d[0]),dz=Math.fround(d[2]);
      if(Math.abs((cx-ax)*(dz-az)-(cz-az)*(dx-ax))>1e-10)b.triangle('paint',lift(a),lift(c),lift(d),'#ffffff');
     };
     for(let i=0;i<rim.length;i++){const j=(i+1)%rim.length;paving.triangulate([rim[i],rim[j],inner[j],inner[i]],[],emit);}
    }
   }
   for(const ring of[p,...holes])for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length];b.quad('stone',[a.x,ground(a.x,a.z)+.105,a.z],[c.x,ground(c.x,c.z)+.105,c.z],[c.x,ground(c.x,c.z)-.30,c.z],[a.x,ground(a.x,a.z)-.30,a.z],'#b2a58e');}
  }
  const areaMasks=sourceSurfaces.flatMap(s=>triangles(clean(s.coordinates,project),(s.holes||[]).map(r=>clean(r,project)))).map(p=>({p,bounds:polygonBounds(p)}));
  const a8Route=sourceRoads.find(r=>String(r.id)==='1365045255'),a8Rims=autonomia8Approaches(sourcePolygons,a8Route,project);
  const squareApron=autonomia8SquareApron(sourcePolygons,a8Route,sourceSurfaces.find(s=>s.id==='plaza-pavimento-0'),project);
  const galleryApron=almudinSquareApron(contextData.coreBuildings||[],project);
  const westApron=almudinWestApron(contextData.coreBuildings||[],sourceSurfaces.find(s=>s.id==='plaza-pavimento-0'),project);
  const east=easternArcadesApron(contextData.coreBuildings||[],sourceSurfaces.find(s=>s.id==='plaza-pavimento-0'),project),eastApron=east?.ring;
  const central=otherPorticoApron(contextData.coreBuildings||[],project,'west'),end9=otherPorticoApron(contextData.coreBuildings||[],project,'south');
  const a8Bounds=[...a8Rims,...[squareApron,galleryApron,westApron,eastApron,central?.ring,end9?.ring].filter(Boolean)].map(polygonBounds),rimsOverlap=p=>{
   if(!a8Bounds.length)return false;
   const q=polygonBounds(p);return a8Bounds.some(b=>!(q.x1<b.x0||q.x0>b.x1||q.z1<b.z0||q.z0>b.z1));
  },a8RoadMasks=[];

  for(const road of sourceRoads){
   // These mapped centre lines retain their navigation/plan semantics. Their
   // visible paving belongs to the square area and the adjoining church
   // corridor, so a second residual ribbon must not cross the shared border.
   if(road.area==='yes'||areaPavedRoadIds.has(String(road.id)))continue;
   const id=road.contextComponent||'plaza-pavimento',b=batchFor(id),p=clean(road.coordinates,project),width=roadWidth(road);
   for(let i=1;i<p.length;i++){
    const a=p[i-1],c=p[i],length=Math.hypot(c.x-a.x,c.z-a.z);if(length<.04)continue;const nx=-(c.z-a.z)/length,nz=(c.x-a.x)/length,count=Math.ceil(length/1.05);
    const cross=t=>{const x=a.x+(c.x-a.x)*t,z=a.z+(c.z-a.z)*t,halves=[];for(const side of[-1,1]){let distance=width/2;for(let d=.16;d<width/2;d+=.16)if(occupied(x+nx*d*side,z+nz*d*side)){distance=Math.max(.08,d-.12);break;}halves.push(distance);}return[{x:x-nx*halves[0],z:z-nz*halves[0]},{x:x+nx*halves[1],z:z+nz*halves[1]}];};
    for(let n=0;n<count;n++){
     const q0=cross(n/count),q1=cross((n+1)/count),q=[q0[0],q0[1],q1[1],q1[0]],pieces=uncoveredRoadCell(q,areaMasks);if(!pieces.length)continue;
     stats.streetSamples++;
     for(const piece of pieces){
      if(rimsOverlap(piece))for(const p of triangles(piece))a8RoadMasks.push({p,bounds:polygonBounds(p)});
      paving.triangulate(piece,[],(a,c,d)=>{b.triangle('paving',a,c,d,'#bdb7a8');qa.groundSamples.push({x:(a[0]+c[0]+d[0])/3,z:(a[2]+c[2]+d[2])/3,y:(a[1]+c[1]+d[1])/3,kind:'street',sourceId:String(road.id)});});
      // Keep only the exposed original road edges. The clipping boundary
      // against an adjoining paved area is a flush joint, not a kerb.
      for(let e=0;e<piece.length;e++){const v=piece[e],u=piece[(e+1)%piece.length];if(![[0,3],[1,2]].some(([j,k])=>segmentDistance(v.x,v.z,q[j],q[k]).distance<1e-6&&segmentDistance(u.x,u.z,q[j],q[k]).distance<1e-6))continue;b.quad('stone',[v.x,ground(v.x,v.z)+.105,v.z],[u.x,ground(u.x,u.z)+.105,u.z],[u.x,ground(u.x,u.z)-.3,u.z],[v.x,ground(v.x,v.z)-.3,v.z],'#afa58f');}
     }
    }
   }
  }
  // A short registered shoulder connects the arcade edge to the existing
  // road. Remove all already paved pieces and keep both on the same height field.
  const a8Solid=nearby.filter(({p})=>rimsOverlap(p)).flatMap(({p,holes})=>triangles(p,holes)).map(p=>({p,bounds:polygonBounds(p)}));
  const owned=[...areaMasks,...a8RoadMasks,...a8Solid];
  // The adjoining church owns its existing Cavallers–Sagrari corridor.
  // Read its real surface outlines rather than copying and drifting a mask.
  const churchMasks=adjacentCorridorSurfaces.flatMap(s=>triangles(clean(s.coordinates,project),(s.holes||[]).map(r=>clean(r,project))))
   .map(p=>({p,bounds:polygonBounds(p)}));
  for(const rim of a8Rims){
   const b=batchFor('plaza-autonomia-8-lateral');
   for(const p of uncoveredRoadCell(rim,owned)){
    paving.triangulate(p,[],(a,c,d)=>b.triangle('setts',a,c,d,'#eeebe2'));
    for(const t of triangles(p))owned.push({p:t,bounds:polygonBounds(t)});
   }
  }
  if(squareApron){
   const b=batchFor('plaza-autonomia-8-encuentro');
   for(const base of triangles(squareApron))for(const p of uncoveredRoadCell(base,owned)){
    paving.triangulate(p,[],(a,c,d)=>b.triangle('setts',a,c,d,'#ffffff'));
    for(const t of triangles(p))owned.push({p:t,bounds:polygonBounds(t)});
   }
  }
  for(const [apron,id] of [[galleryApron,'plaza-almudin-atrio'],[westApron,'plaza-almudin-oeste'],[eastApron,'plaza-soportales-este'],[central?.ring,'plaza-soportales-central'],[end9?.ring,'plaza-soportal-nueve']])if(apron){
   const b=batchFor(id),registered=[east,central,end9].find(x=>x?.ring===apron),masks=registered?[...owned,...registered.thresholds,...(registered===east?[]:churchMasks)]:owned;
   for(const base of triangles(apron))for(const p of uncoveredRoadCell(base,masks)){
    paving.triangulate(p,[],(a,c,d)=>{
     if(registered&&registered!==east){
      // Six significant figures in the rendered vertex buffers can turn
      // exact shared edges into tiny duplicate triangles. Drop these only.
      const ax=Math.fround(a[0]),az=Math.fround(a[2]),cx=Math.fround(c[0]),cz=Math.fround(c[2]),dx=Math.fround(d[0]),dz=Math.fround(d[2]);
      if(Math.abs((cx-ax)*(dz-az)-(cz-az)*(dx-ax))<=2e-6)return;
     }
     b.triangle('setts',a,c,d,'#ffffff');
    });
    for(const t of triangles(p))owned.push({p:t,bounds:polygonBounds(t)});
   }
  }
  for(const[id,b]of streetBatches)grounded.add(b.finish('Pavimento · '+id.replace('plaza-',''),id,'mixed',resources,textures));
 }
 const focuses={},focusCoordinates=contextData.focusCoordinates||{};
 const focusSpecs={
  'plaza-peixateria':{label:'Plaça de la Peixateria',far:[-25,25,-14],near:[-13,11,-4],radius:9},
  'plaza-cavallers':{label:'Carrer dels Cavallers',far:[24,24,-14],near:[14,11,-7],radius:8},
  'plaza-carrer-major':{label:'Carrer Major',far:[-16,-.3,3],near:[10,-.7,5],radius:8,eyeHeight:4.15,fitBounds:false,fov:57},
  'plaza-carrer-castell':{label:'Carrer del Castell',far:[-24,28,-16],near:[-12,14,-6],radius:8}
 };
 function updateFocuses(){for(const[id,coordinates]of Object.entries(focusCoordinates)){const spec=focusSpecs[id];if(!spec)continue;const p=project(...coordinates),target=new THREE.Vector3(p.x,currentGround(p.x,p.z)+(spec.eyeHeight??2),p.z),far=[...spec.far],near=[...spec.near];for(const v of[far,near])v[1]=Math.max(v[1],currentGround(target.x+v[0],target.z+v[2])+2.5-target.y);const r=spec.radius,bounds=new THREE.Box3(new THREE.Vector3(p.x-r,target.y-2,p.z-r),new THREE.Vector3(p.x+r,target.y+10,p.z+r));focuses[id]={id,label:spec.label,regionId:'sagunto',coordinate:coordinates,coordinates,target,offset:far,closeOffset:near,bounds,fitBounds:spec.fitBounds,fov:spec.fov,components:[id],kind:'context',sourceConfidence:'Mapped street/public-space focus. No exact vanished-building footprint is implied.'};}}
 function applyMaterials(){group.traverse(mesh=>{if(!mesh.isMesh)return;const d=mesh.userData,m=mesh.material,periods=readingMode==='periods',vertexColors=!periods;if(m.vertexColors!==vertexColors){m.vertexColors=vertexColors;m.needsUpdate=true;}const map=periods?null:d.baseMap;if(m.map!==map){m.map=map;m.needsUpdate=true;}setContextFinishReading(mesh,periods);m.color.copy(d.baseColor);if(periods)m.color.set(PERIOD_COLORS[d.period]||PERIOD_COLORS.mixed);m.emissive.set(selected===d.component?'#4a3517':'#000000');m.emissiveIntensity=selected===d.component?.16:0;});}
 function bindGround(ground){if(disposed||typeof ground!=='function')return;currentGround=ground;disposeLayer(grounded);buildBuildings(ground);buildSurfaces(ground);updateFocuses();applyMaterials();group.updateMatrixWorld(true);bounds.setFromObject(group);return api;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';applyMaterials();return readingMode;}
 function selectFocus(id){selected=id&&focuses[id]?id:null;applyMaterials();return selected?focuses[selected]:null;}
 function dispose(){if(disposed)return;disposed=true;for(const g of resources.geometries)g.dispose();for(const m of resources.materials)m.dispose();for(const t of resources.textures)t.dispose();resources.geometries.length=resources.materials.length=resources.textures.length=0;group.clear();}
 for(const s of sourceSurfaces)components.push({id:s.id,coordinates:s.coordinates,holes:s.holes||[],kind:'plaza',period:'mixed',interpretive:!!s.derived,sourceId:s.sourceId});
 for(const r of sourceRoads)components.push({id:'street-'+r.id,coordinates:r.coordinates,kind:r.kind==='steps'?'stairs':'street',closed:false,period:'mixed',interpretive:false,sourceId:r.sourceId||r.id});
 const plan={outline,components,center:coordinate},bounds=new THREE.Box3();
 const api={group,patches,exclusions,excludedBuildingIds,excludedRoadIds,focuses,bounds,plan,stats,qa,bindGround,setReadingMode,selectFocus,dispose,ownedResources:resources,getState:()=>({selected,readingMode})};
 group.userData={id:'plaza-mayor-context',ownedResources:resources,stats,sourceKeys:qa.sourceKeys,interpretation:contextData.facadeNote||'Source footprints and terrain; interpretive secondary façades and roofs.'};
 // Parcel exclusions and cameras are available before the final road bed.
 // The Atlas binds that surface below, so avoid a throwaway first townscape.
 if(waitForGround)updateFocuses();else bindGround(heightAt);
 return api;
}
