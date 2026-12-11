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
 const context=createJuderiaContext({...options,contextData:renderData});
 const project=options.project||((lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}));
 // Keep source ways and their terrain grading, while suppressing the generic
 // pavement/curb segments where this scene already owns the walking surface.
 for(const mask of originalData.genericStreetExclusions||[])context.exclusions.push(mask.coordinates.map(p=>project(...p)));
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
 context.bindGround=ground=>{bind(ground);normalize();return context;};
 context.setReadingMode=value=>{mode=read(value);style();return mode;};
 context.selectFocus=id=>{const selected=select(id);style();return selected;};
 normalize();return context;
}
