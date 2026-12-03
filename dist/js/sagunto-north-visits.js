import * as T from 'three';
import {wallFacets} from './sagunto-evidenced-facade.js';
import {applyContextFinish} from './heritage-context-finish.js';

// Footprints are from the checked Atlas inventory or identified municipal
// surveys. The catalog/guide describe which roof and elevation details are read
// from that evidence and which are schematic. No photo pixels are reused.
function mesh(group, name, triangles, material){
 if(!triangles.length)return null;
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(triangles.flat(2),3));
 geometry.computeVertexNormals();
 const object=new T.Mesh(geometry,material);
 object.name=name;object.castShadow=true;object.receiveShadow=true;group.add(object);return object;
}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function split(points,side,keep){
 const out=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],u=side(a),v=side(b);
  if(u*keep>=0)out.push(a);
  if(u*v<0)out.push(mix(a,b,u/(u-v)));
 }
 return out;
}
function body(group,part,points,heightAt,material,finish){
 const base=Math.min(...points.map(([x,z])=>heightAt(x,z)))-.23;
 const eave=heightAt(...part.anchor)+part.height;
 const edge=points.map((a,i)=>[a,points[(i+1)%points.length]]).sort((a,b)=>
  Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])-Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]))[0];
 const dx=edge[1][0]-edge[0][0],dz=edge[1][1]-edge[0][1],length=Math.hypot(dx,dz);
 const across=([x,z])=>(-dz*(x-edge[0][0])+dx*(z-edge[0][1]))/length;
 const lo=Math.min(...points.map(across)),hi=Math.max(...points.map(across)),mid=(lo+hi)/2,side=p=>across(p)-mid;
 const roofY=p=>eave+(part.rise||0)*(part.roof==='shed'
  ? (across(p)-lo)/Math.max(.01,hi-lo)
  : Math.max(0,1-Math.abs(side(p))/Math.max(.01,(hi-lo)/2)));
 const top=p=>[p[0],roofY(p),p[1]],shape=points.map(p=>new T.Vector2(...p)),roofs=[],lights=[],cornice=[];
 const reverse=T.ShapeUtils.isClockWise(shape);
 const colors={wall:material(part.wall,part.wallRole),plinth:material(part.plinthColor||part.wall,part.plinthRole),
  stone:material(part.trimColor||'#ac9a82','context_stone'),inset:material('#302b26'),
  door:material(part.doorColor||'#554633'),metal:material('#303232')};
 let openingCount=0;
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],u=side(a),v=side(b);
  const chain=part.roof==='gable'&&u*v<-1e-8?[a,mix(a,b,u/(u-v)),b]:[a,b];
  const full=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(full<.1)continue;
  const dx=(b[0]-a[0])/full,dz=(b[1]-a[1])/full,sign=reverse?-1:1,normal=[-dz*sign,dx*sign];
  const authored=part.facades?.find(x=>x.edge===i);
  let lengthDone=0;
  for(let j=0;j<chain.length-1;j++){
   const h=chain[j],k=chain[j+1],length=Math.hypot(k[0]-h[0],k[1]-h[1]);
   if(length<.0001)continue;
   const openings=(authored?.openings||[]).map(op=>({...op,u:(op.u*full-lengthDone)/length}));
   const front=(u,y,depth)=>[h[0]+u*dx+depth*normal[0],y,h[1]+u*dz+depth*normal[1]];
   const {out,openingCount:count}=wallFacets({length,openings,reverse,band:part.plinth||0,front,
    ground:heightAt(...mix(a,b,.5)),bottom:base,topLeft:roofY(h),topRight:roofY(k)});
   openingCount+=count;
   for(const [role,triangles] of Object.entries(out))finish(mesh(group,part.label+' · '+role,triangles,colors[role]));
   if(part.cornice){
    const [rise,lip]=part.cornice,a=front(0,roofY(h)-rise,-lip),b=front(0,roofY(h)+.015,-lip),
     c=front(length,roofY(k)+.015,-lip),d=front(length,roofY(k)-rise,-lip);
    cornice.push(...(reverse?[[a,c,b],[a,d,c]]:[[a,b,c],[a,c,d]]));
   }
   lengthDone+=length;
  }
 }
 function triangulate(poly,out,height){
  for(let i=1;i<poly.length-1;i++){
   const [a,b,c]=[poly[0],poly[i],poly[i+1]],sign=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   if(Math.abs(sign)>.00001)out.push((sign>0?[a,c,b]:[a,b,c]).map(height));
  }
 }
 for(const ids of T.ShapeUtils.triangulateShape(shape,[])){
  const tri=ids.map(i=>points[i]);
  for(const polygon of part.roof==='gable'?[split(tri,side,1),split(tri,side,-1)]:[tri]){
   triangulate(polygon,roofs,top);
   if(part.skylight&&polygon.length>=3){
    const ribbon=split(split(polygon,p=>side(p)+part.skylight/2,1),p=>side(p)-part.skylight/2,-1);
    triangulate(ribbon,lights,p=>[p[0],roofY(p)+.027,p[1]]);
   }
  }
 }
 finish(mesh(group,part.label+' · cubierta',roofs,material(part.cover,part.roofRole)));
 mesh(group,part.label+' · banda traslúcida',lights,material(part.skylightColor||'#87978b'));
 mesh(group,part.label+' · cornisa',cornice,material(part.corniceColor||part.trimColor||part.wall));
 group.userData.evidencedOpenings=(group.userData.evidencedOpenings||0)+openingCount;
 if(part.parapet){
  const [trim,high]=part.parapet;
  points.forEach((a,i)=>{
   const b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
   const parapet=(from,to,h)=>{
    const start=mix(a,b,from),end=mix(a,b,to);
    const object=new T.Mesh(new T.BoxGeometry(n*(to-from),h,.37),material(part.wall));
    object.name='Pretil y remates conservados · interpretación';
    object.rotation.y=-Math.atan2(dz,dx);
    object.position.set((start[0]+end[0])/2,eave+h/2,(start[1]+end[1])/2);
    object.castShadow=true;group.add(object);
   };
   parapet(0,1,trim);
   for(const [a,b,h] of part.parapetEdges?.[i]||[])parapet(a,b,h??high);
  });
 }
 // Solid raised stone panel with a true open slit beneath the rounded head.
 // Its position and proportions are estimated from the lateral photo.
 if(part.raisedPanel){
  const spec=part.raisedPanel,a=points[spec.edge],b=points[(spec.edge+1)%points.length];
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),u=[dx/len,dz/len],p=mix(a,b,spec.u);
  const center=spec.slotOffset??0,slot=spec.slot??.28,half=spec.width/2,h=spec.height,topY=eave+h;
  const block=(from,to,bottom,top)=>{
   if(to<=from||top<=bottom)return;
   const object=new T.Mesh(new T.BoxGeometry(to-from,top-bottom,spec.depth),material(part.wall));
   object.name='Ermita · remate de mampostería';
   const q=(from+to)/2;
   object.rotation.y=-Math.atan2(dz,dx);
   object.position.set(p[0]+q*u[0],(top+bottom)/2,p[1]+q*u[1]);object.castShadow=true;group.add(object);
  };
  block(-half,half,eave-.15,eave+h*.35);
  block(-half,center-slot/2,eave+h*.35,topY-.39);
  block(center+slot/2,half,eave+h*.35,topY-.39);
  block(-half,half,topY-.39,topY-.18);
  block(-half*.86,half*.86,topY-.18,topY);
 }
}
function enclosure(group,ring,heightAt,material,heights){
 ring.forEach((a,i)=>{
  const b=ring[(i+1)%ring.length],span=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(span<.2)return;
  // Respect slopes between surveyed corners; do not make a level floating wall.
  const steps=Math.ceil(span/4);
  for(let j=0;j<steps;j++){
   const from=mix(a,b,j/steps),to=mix(a,b,(j+1)/steps),h=heights[i];
   const p=mix(from,to,.5),dx=to[0]-from[0],dz=to[1]-from[1];
   const box=new T.Mesh(new T.BoxGeometry(Math.hypot(dx,dz)+.035,h,.68),material);
   box.name='Muralla · trazado documentado, sección aproximada';
   box.rotation.y=-Math.atan2(dz,dx);
   box.position.set(p[0],heightAt(...p)+(h-.18)/2,p[1]);box.castShadow=true;box.receiveShadow=true;
   group.add(box);
  }
 });
}
export function createNorthVisit({record,guide,project,heightAt}){
 const group=new T.Group(),focuses={},materials=new Map(),finishes=new Map(),owned=[];
 const project2=ll=>{const p=project(...ll);return [p.x,p.z];};
 const material=(color,role)=>{
  const key=color+'/'+(role||'');
  if(!materials.has(key)){
   const mat=new T.MeshStandardMaterial({color,roughness:.88});
   mat.userData.saguntoRole=role;materials.set(key,mat);
  }
  return materials.get(key);
 };
 const finish=object=>{
  const role=object?.material?.userData.saguntoRole;
  if(!role||typeof createImageBitmap!=='function')return object;
  const count=object.geometry.attributes.position.count;
  object.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3).fill(1),3));
  // Each geometry needs its own UVs; sharing an already textured material
  // would fail the finish helper's eligibility check on subsequent faces.
  object.material=object.material.clone();object.material.vertexColors=true;
  if(!applyContextFinish(object,finishes,owned,false,false,role))object.material.vertexColors=false;
  return object;
 };
 for(const part of record.model.parts){
  const ring=part.ring.map(project2),anchor=project2(part.coordinate||record.coordinate);
  body(group,{...part,anchor},ring,heightAt,material,finish);
 }
 if(record.model.enclosure){
  const {ring,color,heights}=record.model.enclosure;
  enclosure(group,ring.map(project2),heightAt,material(color),heights);
 }
 for(const stop of guide.stops){
  const [x,z]=project2(stop.coordinate);
  const target=new T.Vector3(x,heightAt(x,z)+stop.targetHeight,z);
  const [dx,dy,dz]=stop.eye;
  const eye=new T.Vector3(x+dx,Math.max(target.y+dy,heightAt(x+dx,z+dz)+2),z+dz);
  const offset=eye.sub(target).toArray();
  focuses[stop.id]={target,offset,closeOffset:offset.map(n=>n*.72),fitBounds:false,closeScale:false,fov:stop.fov||50};
 }
 group.updateMatrixWorld(true);
 const visit={focuses,bounds:new T.Box3().setFromObject(group),setReadingMode(){},selectFocus(){}};
 function dispose(){
  group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  for(const m of materials.values())m.dispose();
  for(const t of owned)t.dispose();
 }
 return {group,visit,focuses,dispose};
}

// Schematic exterior plan with selectable stop numbers. It uses the same
// footprint coordinates as the model, not an unlicensed photo or a walking map.
export function drawNorthVisitMap(canvas,_cartography,guide,options,record){
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const {width:w,height:h}=canvas,pad=options.insets||{},left=(pad.left||0)+15,right=w-(pad.right||0)-15,
 top=(pad.top||0)+15,bottom=h-(pad.bottom||0)-15;
 const xf=111320*Math.cos(record.coordinate[1]*Math.PI/180);
 const flat=([lon,lat])=>[(lon-record.coordinate[0])*xf,(record.coordinate[1]-lat)*111320];
 const shapes=record.model.parts.map(p=>({points:p.ring.map(flat),color:p.wall}));
 if(record.model.enclosure)shapes.unshift({points:record.model.enclosure.ring.map(flat),color:'#c7b389',wall:true});
 const points=[...shapes.flatMap(s=>s.points),...guide.stops.map(s=>flat(s.coordinate))];
 const [xs,zs]=[0,1].map(n=>points.map(p=>p[n]));
 const [x0,x1,z0,z1]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
 const scale=Math.min(Math.max(30,right-left)/(x1-x0+24),Math.max(30,bottom-top)/(z1-z0+24));
 const xy=([x,z])=>[(left+right)/2+(x-(x0+x1)/2)*scale,(top+bottom)/2+(z-(z0+z1)/2)*scale];
 ctx.fillStyle=options.palette?.paper||'#e4dfc9';ctx.fillRect(0,0,w,h);
 for(const shape of shapes){
  ctx.beginPath();
  shape.points.forEach((point,i)=>{const [x,y]=xy(point);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
  ctx.closePath();ctx.fillStyle=shape.color;ctx.fill();ctx.strokeStyle='#635746';ctx.lineWidth=shape.wall?2:1;ctx.stroke();
 }
 const r=options.large?12:8;
 const targets=guide.stops.map((stop,i)=>{
  const [x0,y0]=xy(flat(stop.coordinate));let x=x0,y=y0;
  // Two topics may share one camera anchor (e.g. the Trinquet overview and
  // measurements). Separate their pins without moving their geographic data.
  while(guide.stops.slice(0,i).some(s=>{const [a,b]=xy(flat(s.coordinate));return Math.hypot(a-x,b-y)<r*1.6;})){x+=r*.55;y-=r*1.6;}
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=options.selected===stop.id?'#91683c':'#304842';ctx.fill();
  ctx.fillStyle='#fff7e2';ctx.font=(r+1)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),x,y);
  return {id:stop.id,x,y,r:r+3};
 });
 return {targets,totalStops:targets.length,hitTarget(x,y){return [...targets].reverse().find(p=>Math.hypot(p.x-x,p.y-y)<=p.r)?.id||null;}};
}
