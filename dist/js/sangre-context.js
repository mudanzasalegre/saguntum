import * as THREE from 'three';
import {createJuderiaContext} from './juderia-context.js';

// Transfer only explicitly listed source parts. Retained source datasets are
// immutable, and their paving, focus coordinates and terrain patches stay put.
export function withoutSangreClaims(contextData={},sangreContextData={}){
 const owner=String(contextData.id||'').replace(/-context$/,'');
 const claims=sangreContextData.ownershipTransfers?.[owner];
 if(!claims)return contextData;
 const buildings=new Set((claims.retiredBuildingPartIds||[]).map(String));
 const roads=new Set((claims.retiredRoadIds||[]).map(String));
 if(!buildings.size&&!roads.size)return contextData;
 const retained={...contextData,retiredSourceClaims:{owner:'sangre-core',buildingPartIds:[...buildings],roadIds:[...roads]}};
 for(const key of['buildings','coreBuildings'])if(contextData[key])retained[key]=contextData[key].filter(row=>!buildings.has(String(row.id)));
 for(const key of['excludedBuildingIds','coreExcludedBuildingIds'])if(contextData[key])retained[key]=contextData[key].filter(id=>!buildings.has(String(id)));
 if(roads.size){
  if(contextData.roads)retained.roads=contextData.roads.filter(row=>!roads.has(String(row.id)));
  if(contextData.excludedRoadIds)retained.excludedRoadIds=contextData.excludedRoadIds.filter(id=>!roads.has(String(id)));
 }
 return retained;
}

// Authored approximation of the rodeno fans photographed at the foot of the
// stairs. This is a material only, not a reconstruction of individual setts.
const pavingSpan=4.8,fanWidth=2.4,fanHeight=1.2;
const wrap=(n,m)=>((n%m)+m)%m;
const grain=n=>{const x=Math.sin(n*132.71+147.39)*43758.5453;return x-Math.floor(x);};
function plazaSetts(){
 const size=1024,make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c;};
 const map=make(),relief=make(),albedo=map.getContext('2d'),height=relief.getContext('2d'),contexts=[albedo,height];
 for(const c of contexts)c.scale(size/pavingSpan,size/pavingSpan);
 albedo.fillStyle='#b9b3a5';height.fillStyle='#424242';
 for(const c of contexts)c.fillRect(0,0,pavingSpan,pavingSpan);
 const palette=['#967772','#9d817c','#987b74','#947772','#a68478','#a2857a','#996f69','#9b807b','#907875','#a08c85','#a98680','#908786'];
 const outline=(c,points)=>{c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();};
 for(let j=-1;j<5;j++)for(let k=-1;k<3;k++){
  const even=wrap(j,2)===0,cx=(k+(even?.5:1))*fanWidth,cy=j*fanHeight+1.57,fan=[];
  for(let i=0;i<=36;i++){
   const x=cx+fanWidth*(i/36-.5);
   fan.push([x,j*fanHeight-.24*Math.cos((x-cx)*2*Math.PI/fanWidth)]);
  }
  for(let i=36;i>=0;i--){
   const x=cx+fanWidth*(i/36-.5);
   fan.push([x,(j+1)*fanHeight-.24*Math.cos((x-cx+fanWidth/2)*2*Math.PI/fanWidth)]);
  }
  for(const c of contexts){c.save();outline(c,fan);c.clip();}
  for(let row=1;row<=17;row++){
   const radial=row*.118,offset=(row%2)*.49,sectors=Math.max(9,Math.ceil(Math.PI*radial/.149)),step=Math.PI/sectors;
   for(let col=-1;col<=sectors;col++){
    const seed=wrap(j,4)*39047+wrap(k,2)*5813+row*509+col*23+200;
    const edge=(c)=>-Math.PI/2+(c+offset+(grain(seed+(c-col)*23+5)-.5)*.24)*step;
    const a=edge(col)+.010/radial,b=edge(col+1)-.010/radial;
    if(b<=a)continue;
    const inner=radial-.050+grain(seed+9)*.010,outer=radial+.048-grain(seed+41)*.008;
    const p=(r,t)=>[cx+r*Math.sin(t),cy-r*Math.cos(t)];
    const f=Math.min(.09,.013/radial),cut=.013+grain(seed+21)*.004;
    const shape=[p(inner,a+f),p(inner,(a+b)*.5),p(inner,b-f),p(inner+cut,b),p(outer-cut,b),p(outer,b-f),p(outer,(a+b)*.5),p(outer,a+f),p(outer-cut,a),p(inner+cut,a)];
    outline(albedo,shape);albedo.fillStyle=palette[Math.floor(grain(seed+12)*palette.length)];albedo.fill();
    albedo.lineWidth=.004;albedo.strokeStyle='rgba(53,43,41,.25)';albedo.stroke();
    outline(height,shape);height.lineWidth=.008;height.strokeStyle='#878787';height.stroke();
    height.fillStyle=grain(seed+87)>.5?'#b8b8b8':'#ababab';height.fill();
   }
  }
  for(const c of contexts)c.restore();
 }
 for(let i=0;i<18000;i++){
  const x=grain(i*5+13)*pavingSpan,y=grain(i*19+23)*pavingSpan;
  albedo.fillStyle=i%2?'rgba(234,216,198,.16)':'rgba(59,47,45,.11)';
  albedo.fillRect(x,y,.002+grain(i+17)*.011,.002+grain(i+21)*.007);
 }
 const texture=(c,name,srgb)=>{
  const t=new THREE.CanvasTexture(c);t.name=name;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 };
 return {map:texture(map,'Sang Nova · rodeno dispuesto en abanicos',true),bump:texture(relief,'Sang Nova · relieve de juntas',false)};
}


// Registered walls from INSPIRE footprints with ICV portal cross-check.
// Openings and finishes are a procedural interpretation of publicly visible
// features, not dimensions sampled from images. Keep both recorded eaves.
const sangNovaFronts={
 'cat-3558706YJ3935H_part1-0':{edge:3,number:'11',width:[3.8,4.4],height:[6.5,15],plaster:'#d5b48d',name:'narrow'},
 'cat-3657315YJ3935H_part4-0':{edge:1,number:'13',width:[5.3,6.1],height:[4.5,9],plaster:'#eee9dc',name:'broad'}
};
function renderSangNovaFront(b,{record,i,a,c,nx,nz,eave,wallTop=eave,ground,length,ya,yc,contextComponent}){
 const ref=sangNovaFronts[record.id];
 if(!ref||ref.edge!==i||contextComponent!=='sangre-entorno'||length<ref.width[0]||length>ref.width[1])return false;
 const gx=(a.x+c.x)/2,gz=(a.z+c.z)/2,floor=ground(gx,gz)+.025,H=eave-floor,L=length/2;
 if(H<ref.height[0]||H>ref.height[1])return false;
 const ux=(c.x-a.x)/length,uz=(c.z-a.z)/length;
 const at=(u,v,d)=>[gx+ux*u+nx*d,floor+v,gz+uz*u+nz*d];
 const rect=(k,l,bottom,r,top,d,col)=>{if(r>l&&top>bottom)b.quad(k,at(l,bottom,d),at(r,bottom,d),at(r,top,d),at(l,top,d),col);};
 const box=(k,u,v,d,w,h,depth,col)=>{
  const p=at(u,v,d);b.box(k,p[0],p[1],p[2],w,h,depth,-Math.atan2(uz,ux),col);
 };
 const zones={pale:'#e2d4bd',iron:'#2e2925',wood:'#93633d',glass:'#39352f'};
 const facadeAt=u=>ground(gx+ux*u,gz+uz*u)-floor;
 const yl=ya-floor,yr=yc-floor,top=wallTop-floor;
 b.quad('plaster',at(-L,yl,0),at(L,yr,0),at(L,top,0),at(-L,top,0),ref.plaster);
 const plinth=ref.name==='narrow'?.49:.27;
 b.quad('stone',at(-L,yl,.014),at(L,yr,.014),at(L,facadeAt(L)+plinth,.014),at(-L,facadeAt(-L)+plinth,.014),'#a79a88');
 const beam=(k,u,v,U,V,d,w,col)=>{
  const n=Math.hypot(U-u,V-v)||1,q=(V-v)/n*w/2,r=(u-U)/n*w/2;
  b.quad(k,at(u+q,v+r,d),at(U+q,V+r,d),at(U-q,V-r,d),at(u-q,v-r,d),col);
 };
 const dark='#282822';
 function door(mid,w,h){
  const y=Math.max(facadeAt(mid)+.065,.024),l=mid-w/2,r=mid+w/2;
  rect('stone',l-.079,y-.064,r+.079,y+h+.072,.030,ref.name==='narrow'?'#9c7450':'#c6af95');
  rect('wood',l,y,r,y+h,.045,'#6c4a31');
  const tones=['#a56d3a','#99613d','#b47942','#9a663f','#aa774b','#885937','#b28454'];
  const n=Math.ceil(w/.155),s=w/n,lower=h*.715,transom=h*.155;
  for(let i=0;i<n;i++){
   const x=l+i*s,t=tones[(i*5+Math.floor(i*.25))%tones.length];
   rect('wood',x+.006,y+.021,x+s-.006,y+lower,.051,t);
   rect('wood',x+.010,y+lower+.062,x+s-.008,y+h-transom,.051,t);
   rect('wood',x+s*.22,y+.07,x+s*.26,y+lower-.048,.055,tones[(i+2)%tones.length]);
  }
  rect('wood',l+.022,y+lower,r-.022,y+lower+.048,.059,'#754e34');
  rect('wood',mid-.027,y+.012,mid+.027,y+h-.024,.062,'#755136');
  rect('glass',l+.038,y+h-transom+.032,r-.038,y+h-.041,.055,'#3b3a31');
  for(let i=1;i<=5;i++){const u=l+i*w/6;rect('wood',u-.016,y+h-transom+.015,u+.016,y+h-.029,.065,'#765336');}
  rect('wood',l,y+h-transom-.006,r,y+h-transom+.024,.064,'#9b6b46');
  return y+h;
 }
 const pane=(u,v,w,h,{shutter=false,barred=false,trim='#d1c5ae',smallRail=false}={})=>{
  const l=u-w/2,r=u+w/2;
  rect('wood',l-.042,v-.038,r+.042,v+h+.044,.028,trim);
  rect('glass',l+.033,v+.034,r-.033,v+h-.035,.039,shutter?'#547353':zones.glass);
  if(shutter)for(let y=v+.058;y<v+h-.029;y+=.043)rect('wood',l+.042,y,r-.042,y+.009,.043,'#466645');
  else {rect('wood',u-.015,v+.03,u+.015,v+h-.03,.048,'#7f5a3f');rect('wood',l+.03,v+h*.52,r-.03,v+h*.52+.031,.048,'#7b573e');}
  box('stone',u,v-.055,.049,w+.12,.071,.149,trim);
  if(barred||smallRail){
   const b0=barred?v+.06:v+.015,b1=barred?v+h-.035:v+Math.min(.43,h*.42),dp=smallRail?.103:.083,n=Math.max(4,Math.floor(w/.127));
   for(let j=0;j<=n;j++)rect('iron',l+.04+(w-.08)*j/n-.008,b0,l+.04+(w-.08)*j/n+.008,b1,dp,zones.iron);
   for(const v0 of [b0+.036,b1-.029])rect('iron',l+.028,v0,r-.028,v0+.021,dp+.011,zones.iron);
  }
 };
 const balcony=(u,v,w,dep)=>{
  box('stone',u,v-.058,dep*.44,w+.10,.115,dep+.025,zones.pale);
  if(ref.name==='narrow')box('iron',u,v-.119,dep*.42,w+.005,.066,dep-.04,'#50473d');
  for(let i=0,n=Math.ceil(w/.136);i<=n;i++){
   const x=u-w/2+i*w/n;box('iron',x,v+.445,dep,.024,.91,.023,zones.iron);
  }
  for(const z of [-1,1])for(let i=0;i<4;i++)box('iron',u+z*w*.5,v+.44,dep*i/4,.021,.88,.024,zones.iron);
  for(const y of [v+.135,v+.89])box('iron',u,y,dep,w+.055,.031,.044,dark);
  for(const z of [-1,1])box('iron',u+z*w*.5,v+.89,dep/2,.031,.030,dep,dark);
 };
 const numeral=(mid,y,dig)=>{
  rect('stone',mid-.105,y-.026,mid+.105,y+.123,.073,'#e4dac3');
  const path={'1':[[[.00,.058],[.028,.084],[.028,.004]],[[.009,.004],[.048,.004]]],
   '3':[[[.004,.074],[.020,.088],[.048,.074],[.047,.057],[.034,.046],[.049,.030],[.045,.011],[.020,.002],[.004,.015]]]};
  for(let j=0;j<dig.length;j++)for(const p of path[dig[j]])for(let k=1;k<p.length;k++){
   const x=mid-.058+j*.064;beam('iron',x+p[k-1][0],y+p[k-1][1],x+p[k][0],y+p[k][1],.079,.009,'#494134');
  }
 };
 if(ref.name==='narrow'){
  const lower=Math.min(3.26,H*.36),bal=H*.405,upper=H*.72;
  const h=door(.03,length*.76,lower);
  numeral(.03,h+.112,ref.number);
  pane(.02,bal,length*.39,Math.min(1.96,H*.181),{trim:'#a4825f'});
  balcony(.02,bal,length*.65,.46);
  pane(.02,upper,length*.36,Math.min(1.52,H*.163),{trim:'#a4825f',smallRail:true});
  // A timber line projecting below the existing tile eave; roof itself is not refitted.
  box('wood',0,H-.079,.107,length-.035,.105,.288,'#74543a');
  for(let j=0;j<10;j++)box('wood',-L+.16+j*(length-.32)/9,H-.148,.108,.073,.105,.318,'#8e5f43');
 }else{
  const w=length*.55, mid=.015, lower=Math.min(2.86,H*.44),upper=H*.515;
  const h=door(mid,w,lower);
  numeral(mid,h+.111,ref.number);
  for(const s of [-1,1])pane(s*length*.381,Math.max(.70,H*.165),length*.139,Math.min(1.03,H*.142),{trim:'#c7baa3',barred:true});
  pane(mid,upper,length*.295,Math.min(1.88,H*.319),{shutter:true,trim:'#c5b79e'});
  balcony(mid,upper,length*.465,.38);
  for(const s of [-1,1])pane(s*length*.365,upper+.11,length*.161,Math.min(1.53,H*.275),{shutter:true,trim:'#c9bca6',smallRail:true});
  box('stone',0,top-.085,.084,length-.055,.11,.247,'#eae2d0');
 }
 return true;
}

// Context only: the reticulated gate is observed closed. Register its ends
// independently from the two cadastral outlines, not from photogrammetry.
function registerSangNovaGate(context,data,project,heightAt){
 const house=data.buildings?.find(b=>b.id==='cat-3657315YJ3935H_part4-0');
 const chapel=data.coreBuildings?.find(b=>b.id==='cat-3657314YJ3935H_part9-0');
 if(house?.coordinates?.length!==5||chapel?.coordinates?.length!==5)return null;
 const [H,A]=house.coordinates.map(ll=>project(...ll));
 const [C,D]=chapel.coordinates.slice(2,4).map(ll=>project(...ll));
 const dx=D.x-C.x,dz=D.z-C.z,ss=dx*dx+dz*dz;
 const side=Math.hypot(H.x-A.x,H.z-A.z);
 if(!ss||side<3)return null;
 // Set the gate just inside the mouth. The small inset and leaf height are
 // interpretive; the adjacent building footprints are kept as received.
 const a={x:A.x+(H.x-A.x)*.14/side,z:A.z+(H.z-A.z)*.14/side};
 const u=((a.x-C.x)*dx+(a.z-C.z)*dz)/ss;
 if(u<.06||u>.94)return null;
 const b={x:C.x+dx*u,z:C.z+dz*u};
 const span=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(span>1.3&&span<2.8))return null;
 const rise=2.40,group=new THREE.Group(),res=context.ownedResources;
 group.name='Sang Nova · acceso lateral cerrado';
 context.group.add(group);
 const make=(name,g,m)=>{
  const o=new THREE.Mesh(g,m);o.name='Sangre · cancela lateral · '+name;
  if(!g.getAttribute('color')){
   const colors=new Float32Array(g.getAttribute('position').count*3);colors.fill(1);
   g.setAttribute('color',new THREE.BufferAttribute(colors,3));
  }
  o.userData={component:'sangre-entorno',period:'context',materialKind:'iron',baseMap:null,baseColor:m.color.clone(),publicWalkingSurface:false};
  res.geometries.push(g);res.materials.push(m);group.add(o);return o;
 };
 const shape=new THREE.BoxGeometry(1,1,1),box=shape.toNonIndexed(),p=box.attributes.position,vertices=[];
 const add=(x,y,w,h,t,z=0)=>{for(let k=0;k<p.count;k++)vertices.push(x+w*p.getX(k),y+h*p.getY(k),z+t*p.getZ(k));};
 const arm=span/2;
 for(const x of[-arm+.03,arm-.03,0])add(x,rise/2,.056,rise,.058);
 for(const y of[.038,rise-.039,rise*.52])add(0,y,span,.058,.056);
 const cols=Math.max(9,Math.ceil(span/.122)),rows=19;
 for(let j=1;j<cols;j++)add(span*(j/cols-.5),rise/2,.029,rise,.031,-.008);
 for(let j=1;j<rows;j++)add(0,rise*j/rows,span,.026,.031,.009);
 add(.082,rise*.47,.055,.116,.048,.045);
 shape.dispose();box.dispose();
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
 make('hierro reticulado',geo,new THREE.MeshStandardMaterial({color:'#3d382f',metalness:.20,roughness:.80}));
 // Continuous pedestrian contact behind the open lattice. This face is not
 // rendered, and never functions as a walkable surface or navigation link.
 const block=make('contacto no visible',new THREE.BoxGeometry(span+.04,rise+.13,.040),
  new THREE.MeshStandardMaterial({color:'#3d382f',opacity:0,transparent:true,colorWrite:false,depthWrite:false}));
 block.position.y=rise/2-.055;
 group.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);
 const x=(a.x+b.x)/2,z=(a.z+b.z)/2;
 const update=ground=>{
  const levels=[ground(a.x,a.z),ground(b.x,b.z),ground(x,z)];
  if(levels.some(y=>!Number.isFinite(y))){group.visible=false;return;}
  group.visible=true;group.position.set(x,Math.max(...levels)+.080,z);
  group.updateMatrixWorld(true);
  context.qa.closedGate={between:[house.id,chapel.id],a,b,bottom:group.position.y,span,approximate:true,publicAccess:false};
 };
 update(heightAt);return update;
}

// Aerial views show one tiled panel immediately behind the west eave at
// No. 13. Only this recorded part changes; keep the modeled ridge upper bound.
function sangreRoofProfile({record,ring,holes,roofTop}){
 if(record.id!=='cat-3657315YJ3935H_part4-0'||record.contextComponent!=='sangre-entorno'||ring.length!==4||holes.length)return null;
 const a=ring[1],b=ring[2],M=Math.hypot(b.x-a.x,b.z-a.z);
 if(M<5.3||M>6.1)return null;
 const nx=(b.z-a.z)/M,nz=(a.x-b.x)/M;
 const depth=(q)=>(q.x-a.x)*nx+(q.z-a.z)*nz;
 const sign=Math.sign(depth(ring[0]));
 const D=Math.max(...ring.map(q=>depth(q)*sign));
 if(D<4.2||D>6.7)return null;
 const rise=.86; // interpretive rise, not a surveyed LIDAR height difference
 return {heightAt:q=>roofTop-rise+rise*Math.max(0,Math.min(1,depth(q)*sign/D)),kind:'tile',color:'#9c8a6e'};
}

// Source-preserving surroundings share the established cadastral renderer.
// Ermita and stair have independent ownership in sangre.js.
export function createSangreContext(options={}){
 const originalData=options.contextData||{};
 const heightReview=originalData.heightReview||[],reviewById=new Map(heightReview.map(row=>[String(row.id),row]));
 // Keep the saved source rows untouched. A gross mismatch between an old MDSn
 // estimate and the mapped floor count uses an explicitly recorded floor proxy.
 const renderData={...originalData,buildings:(originalData.buildings||[]).map(row=>{
  const review=reviewById.get(String(row.id));return review?{...row,height:review.displayHeightM}:row;
 })};
 const context=createJuderiaContext({...options,contextData:renderData,renderBuildingFront:renderSangNovaFront,roofProfile:sangreRoofProfile});
 const project=options.project||((lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}));
 // Keep source ways and their terrain grading, while suppressing the generic
 // pavement/curb segments where this scene already owns the walking surface.
 for(const mask of originalData.genericStreetExclusions||[])context.exclusions.push(mask.coordinates.map(p=>project(...p)));
 const gate=registerSangNovaGate(context,originalData,project,options.heightAt||(()=>0));
 const contextColor=options.visitData?.readingLegend?.find(layer=>layer.id==='context')?.color||options.contextData?.readingColor||'#80aa85';
 let mode='materials',plazaTextures;
 const installPlazaPaving=mesh=>{
  const d=mesh.userData;
  if(!mesh.isMesh||d.component!=='sangre-plaza'||d.materialKind!=='paving'||d.sangrePlazaPaving)return;
  if(!plazaTextures){
   plazaTextures=plazaSetts();context.ownedResources.textures.push(plazaTextures.map,plazaTextures.bump);
  }
  const pos=mesh.geometry.attributes.position,uv=new Float32Array(pos.count*2),o=project(...originalData.focusCoordinates['sangre-plaza']);
  const c=Math.cos(.17),s=Math.sin(.17);
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)-o.x,z=pos.getZ(i)-o.z;
   uv.set([(x*c+z*s)/pavingSpan,(-x*s+z*c)/pavingSpan],2*i);
  }
  mesh.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  d.baseMap=plazaTextures.map;d.sangrePlazaPaving=true;
 };

 const style=()=>context.group.traverse(object=>{
  if(!object.isMesh)return;
  const data=object.userData,material=object.material;
  delete data.juderiaContext;data.sangreContext=true;data.period='context';
  if(data.sangrePlazaPaving){
   const map=mode==='periods'?null:plazaTextures.map,bump=mode==='periods'?null:plazaTextures.bump;
   if(material.map!==map||material.bumpMap!==bump){
    material.map=map;material.bumpMap=bump;material.needsUpdate=true;
   }
   material.bumpScale=.021;
   if(mode==='periods')material.color.set(contextColor);
   return;
  }
  data.baseBumpMap=data.baseMap;
  const map=mode==='periods'?null:data.baseBumpMap;
  if(material.bumpMap!==map){material.bumpMap=map;material.needsUpdate=true;}
  material.bumpScale=data.materialKind==='tile'?.025:data.materialKind==='stone'?.02:.01;
  if(mode==='periods')material.color.set(contextColor);
 });
 const normalize=()=>{
  context.group.name='Ermita de la Sangre · plaza, calles y caserío';
  context.group.userData.id='sangre-context';
  Object.assign(context.stats,{preservedSantaMaria:true,preservedPlazaMayor:true,preservedJuderia:true,preservedCalvario:true,preservedBerenguer:true});
  const reviewed=context.qa.buildings.filter(row=>reviewById.has(String(row.id)));
  for(const row of reviewed){row.method='storeys';row.heightReview=reviewById.get(String(row.id));}
  context.stats.sourceHeight=context.qa.buildings.filter(row=>row.method==='height').length;
  context.stats.ignHeight=context.qa.buildings.filter(row=>row.method==='IGN').length;
  context.stats.storeyHeight=context.qa.buildings.filter(row=>row.method==='storeys').length;
  context.stats.fallbackHeight=context.qa.buildings.filter(row=>row.method==='estimate').length;
  context.stats.heightConflictsReviewed=reviewed.length;
  context.qa.heightReview=heightReview;
  for(const focus of Object.values(context.focuses)){focus.closeScale=false;const fov=originalData.focusSpecs?.[focus.id]?.fov;if(fov)focus.fov=fov;focus.sourceConfidence='Mapped street focus; plaza outline inferred from the public void between cadastral footprints.';}

  context.group.traverse(object=>{
   installPlazaPaving(object);
   if(object.userData.component==='juderia-pavimento')object.userData.component='sangre-entorno';
  });
  style();
 };
 const bind=context.bindGround,read=context.setReadingMode,select=context.selectFocus;
 context.bindGround=ground=>{bind(ground);gate?.(ground);normalize();return context;};
 context.setReadingMode=value=>{mode=read(value);style();return mode;};
 context.selectFocus=id=>{const selected=select(id);style();return selected;};
 normalize();return context;
}
