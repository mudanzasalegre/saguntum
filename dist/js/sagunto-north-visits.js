import * as T from 'three';
import {trinquet} from './sagunto-trinquet.js';
import {northFabric} from './sagunto-north-fabric.js';
import {santCristofol} from './sagunto-sant-cristofol.js';
import {aiguaFresca} from './sagunto-aigua-fresca.js';

// Footprints are from the checked Atlas inventory or identified municipal
// surveys. The catalog/guide describe which roof and elevation details are read
// from that evidence and which are schematic. No photo pixels are reused.
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const architects={'sant-cristofol':santCristofol,'aigua-fresca':aiguaFresca,trinquet};
export function createNorthVisit({record,guide,project,heightAt,renderer}){
 const group=new T.Group(),focuses={},owned=[];
 const project2=ll=>{const p=project(...ll);return [p.x,p.z];};
 const site=northFabric(group,project,heightAt,owned,renderer?.northPortable===true);
 architects[record.model.site](site,record);
 site.complete();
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
