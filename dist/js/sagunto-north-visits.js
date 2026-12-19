import * as T from 'three';
import {wallFacets} from './sagunto-evidenced-facade.js';
import {applyContextFinish} from './heritage-context-finish.js';
import {northFabric} from './sagunto-north-fabric.js';
import {santCristofol} from './sagunto-sant-cristofol.js';
import {aiguaFresca} from './sagunto-aigua-fresca.js';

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
}
export function createNorthVisit({record,guide,project,heightAt,renderer}){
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
 const make=record.model.site==='sant-cristofol'?santCristofol:record.model.site==='aigua-fresca'?aiguaFresca:null;
 if(make){
  const site=northFabric(group,project,heightAt,owned,renderer?.northPortable===true);
  make(site,record);
  site.complete();
 }else{
  for(const part of record.model.parts){
   const ring=part.ring.map(project2),anchor=project2(part.coordinate||record.coordinate);
   body(group,{...part,anchor},ring,heightAt,material,finish);
  }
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

// Roof ridges, the enclosure, the path and the stop anchors all use the
// same surveyed coordinates. The small and full maps use the same targets.
export function drawNorthVisitMap(canvas,_cartography,guide,options,record){
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const {width:w,height:h}=canvas,pad=options.insets||{},left=(pad.left||0)+13,right=w-(pad.right||0)-13,
 top=(pad.top||0)+13,bottom=h-(pad.bottom||0)-13;
 const xf=111320*Math.cos(record.coordinate[1]*Math.PI/180);
 const flat=([lon,lat])=>[(lon-record.coordinate[0])*xf,(record.coordinate[1]-lat)*111320];
 const {parts,enclosure,paths=[],site}=record.model;
 const shapes=parts.map(p=>({points:p.ring.map(flat),color:p.cover||p.wall,roof:p.roof}));
 if(enclosure)shapes.unshift({points:enclosure.ring.map(flat),color:'#c6c29d',wall:true});
 const points=[...shapes.flatMap(s=>s.points),...guide.stops.map(s=>flat(s.coordinate))];
 const [xs,zs]=[0,1].map(n=>points.map(p=>p[n]));
 const [x0,x1,z0,z1]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
 const scale=Math.min(Math.max(30,right-left)/(x1-x0+12),Math.max(30,bottom-top)/(z1-z0+12));
 const xy=([x,z])=>[(left+right)/2+(x-(x0+x1)/2)*scale,(top+bottom)/2+(z-(z0+z1)/2)*scale];
 const dpi=Math.max(1,Math.min(3,w/(canvas.clientWidth||w)));
 ctx.fillStyle=options.palette?.paper||'#e4dfc9';ctx.fillRect(0,0,w,h);
 function line(chain,color,width,fill){
  ctx.beginPath();
  chain.forEach((point,i)=>{const [x,y]=xy(point);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 }
 const road=()=>{
  for(const path of paths){
   const pts=path.map(flat),width=Math.max(2*dpi,scale*(enclosure?1.26:2.73));
   line(pts,'#ab926a',width+1.18*dpi);line(pts,'#f1e7cd',width);
  }
 };
 if(!enclosure)road();
 for(const shape of shapes){
  const poly=shape.points;
  line(poly,'#645136',dpi*(shape.wall?1.57:.85),shape.color);
  if(shape.wall){road();continue;}
  if(shape.roof==='gable'&&poly.length===4){
   const [a,b,c,d]=poly;
   const ridge=site==='sant-cristofol'?[mix(a,b,.51),mix(c,d,.49)]:[mix(a,d,.5),mix(b,c,.5)];
   line(ridge,'#ffe7b5',dpi*1.1);
  }
  if(shape.roof==='flat'){
   const middle=poly.reduce(([x,z],p)=>[x+p[0]/poly.length,z+p[1]/poly.length],[0,0]);
   line(poly.map(p=>mix(p,middle,.15)),'#84664b',dpi*.58,'#dac8a3');
  }
 }
 const r=dpi*(options.large?13:8.5),targets=[];
 for(const [i,stop]of guide.stops.entries()){
  const [x0,y0]=xy(flat(stop.coordinate));let x=x0,y=y0;
  // Separate nearby topics while retaining their actual anchor.
  const collides=()=>targets.some(p=>Math.hypot(p.x-x,p.y-y)<r*2.18);
  for(let n=0;n<36&&collides();n++){
   const angle=-Math.PI*.5+n*Math.PI*.25,distance=r*(2.25+Math.floor(n/8)*1.32);
   x=Math.max(left+r,Math.min(right-r,x0+Math.cos(angle)*distance));
   y=Math.max(top+r,Math.min(bottom-r,y0+Math.sin(angle)*distance));
  }
  if(x!==x0||y!==y0){
   ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.lineWidth=dpi;ctx.strokeStyle='#584c3c';ctx.stroke();
  }
  const active=options.selected===stop.id;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=active?'#904b25':'#24433f';ctx.fill();
  ctx.strokeStyle='#f9efd6';ctx.lineWidth=dpi;ctx.stroke();
  ctx.fillStyle='#fff7e2';ctx.font='bold '+r*1.21+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),x,y+.16*dpi);
  targets.push({id:stop.id,x,y,r:r+3*dpi});
 }
 return {targets,totalStops:targets.length,hitTarget(x,y){return [...targets].reverse().find(p=>Math.hypot(p.x-x,p.y-y)<=p.r)?.id||null;}};
}
