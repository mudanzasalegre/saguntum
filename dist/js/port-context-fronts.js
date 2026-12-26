import {BufferGeometry,Float32BufferAttribute,Color} from '../assets/vendor/three.core.js';
import {gardenStreets} from './port-front-streets.js';
import {bayUV} from './context-joinery.js';

// Seven industrial visits share residential streets. The parcels, holes,
// street centre lines and heights are the supplied records. Bays, roller
// shutters, doors, awnings and rails represent the local building types.
function seedOf(id){
 let s=43;
 for(const c of String(id))s=(Math.imul(s,31)+c.charCodeAt(0))>>>0;
 return s;
}
const wood=['#715446','#665443','#567268','#6d6960','#7e5d49'];
const awnings=['#84856c','#c9b492','#a56550','#8a9e9c','#c6bdab'];
const ivory='#d9cfba',paint='#efe6d5',iron='#425352',stone='#aa9e89';
const render=['#ecdfc8','#f1e7d8','#e6c1a8','#d0b095','#e5e3d9','#d9af91','#ebe2d9','#d4c7b5','#dce2dc','#e9d3ba'];
const brick=['#c07858','#cf9d72','#cf8c61','#bf775d','#d5a77e'];
const tile=['#989388','#a89a87','#8c877f','#929596','#809390'];
const cells=Array.from({length:32},(_,i)=>bayUV(i));

// Fully attributed panels are batched by finish, avoiding thousands of
// BoxGeometry allocations. Each visible face retains a hard normal.
function panels(){
 const groups=new Map(),palette=new Map();
 function quad(kind,a,b,c,d,colour,uv,reverse=false,shade=1){
  let g=groups.get(kind);
  if(!g){g={p:[],uv:[],c:[],i:[]};groups.set(kind,g);}
  let col=palette.get(colour);
  if(!col){col=new Color(colour);palette.set(colour,col);}
  const k=g.p.length/3;
  g.p.push(...a,...b,...c,...d);
  if(reverse)g.i.push(k,k+2,k+1,k,k+3,k+2);
  else g.i.push(k,k+1,k+2,k,k+2,k+3);
  const {r,g:green,b:blue}=col;
  for(let i=0;i<2;i++)g.c.push(r*shade,green*shade,blue*shade);
  for(let i=0;i<2;i++)g.c.push(r,green,blue);
  if(uv){const [l,v,u,t]=uv;g.uv.push(l,v,u,v,u,t,l,t);}
  else for(const [x,y,z] of [a,b,c,d])g.uv.push((x+z*.7)/2,y/2);
 }
 function emit(batches){
  let triangles=0;
  for(const [kind,g] of groups){
   const geo=new BufferGeometry();
   geo.setAttribute('position',new Float32BufferAttribute(g.p,3));
   geo.setAttribute('color',new Float32BufferAttribute(g.c,3));
   geo.setAttribute('uv',new Float32BufferAttribute(g.uv,2));
   geo.setIndex(g.i);geo.computeVertexNormals();triangles+=g.i.length/3;
   if(!batches.has(kind))batches.set(kind,[]);
   batches.get(kind).push(geo);
  }
  return triangles;
 }
 return {quad,emit};
}

function streetEdges(data,project){
 const paths=[];
 const add=(line,weight,road)=>{
  const p=line.map(q=>project(...q));
  for(let i=1;i<p.length;i++){
   const a=p[i-1],dx=p[i].x-a.x,dz=p[i].z-a.z,l=dx*dx+dz*dz;
   if(l>.08)paths.push({a,dx,dz,l,weight,road});
  }
 };
 for(const road of data.roads||[])add(road.coordinates,1,road.name);
 if(!data.roads?.length&&(data.id==='begona-context'||data.id==='economato-context')){
  for(const [name,coordinates] of gardenStreets)add(coordinates,1,name);
 }
 for(const area of data.surfaces||[]){
  if(/sidewalk|plaza|forecourt|apron|court-paving/.test(area.component))add(area.coordinates,.68,null);
 }
 return paths;
}
function streetAt(point,normal,paths){
 let score=-1,street=null;
 for(const r of paths){
  const u=Math.min(1,Math.max(0,((point.x-r.a.x)*r.dx+(point.z-r.a.z)*r.dz)/r.l));
  const x=r.a.x+u*r.dx-point.x,z=r.a.z+u*r.dz-point.z,dist2=x*x+z*z;
  if(dist2>30*30||dist2<.005)continue;
  const d=Math.sqrt(dist2),angle=(x*normal.x+z*normal.z)/d;
  if(angle<.58)continue;
  const value=angle*r.weight/(1+.075*d);
  if(value>score){score=value;street=r.road;}
 }
 return {score,street};
}

const panes='residential-window',trim='residential-trim',frame='residential-frame',sill='residential-plinth';
function furnish(edge,parcel,quad,ground,insideBuilding,qa){
 const {a,dx,dz,L,nx,nz,seed,entry,score,street,reverse}=edge;
 const {row,roofY,floor,floors,h,palette}=parcel,spacing=(h-.36)/floors;
 const pt=(u,y,v)=>[a.x+dx*u+nx*v,y,a.z+dz*u+nz*v];
 const panel=(type,u,y,w,t,v,colour,id)=>quad(type,pt(u-w*.5,y,v),pt(u+w*.5,y,v),pt(u+w*.5,y+t,v),pt(u-w*.5,y+t,v),colour,id!=null?cells[id]:[0,y/2,w/2,(y+t)/2],reverse);
 function box(type,u,y,w,t,back,front,colour,sides=true){
  const left=u-w*.5,right=u+w*.5,top=y+t;
  panel(type,u,y,w,t,front,colour);
  quad(type,pt(left,top,front),pt(right,top,front),pt(right,top,back),pt(left,top,back),colour);
  if(sides){
   quad(type,pt(left,y,back),pt(left,y,front),pt(left,top,front),pt(left,top,back),colour);
   quad(type,pt(right,y,front),pt(right,y,back),pt(right,top,back),pt(right,top,front),colour);
  }
 }
 const found=score>0;
 const civic=row.renderingType==='civic'||row.kind==='hospital';
 const avenue=/Octubre|Progr[eé]s|Reina|Morvedre|Jerónimo Roure/i.test(street||'');
 const smallStreet=/Llorente|Cendoya|Libertad|Llibertat|Llombart|Nueva|Trabajo|Dolores/i.test(street||'');
 const commerce=entry&&!civic&&h>6.7&&L>5.85&&(avenue||row.renderingType==='commercial'||(!smallStreet&&seed%5===0));
 const bays=Math.min(18,Math.max(entry&&L>4.35?2:1,Math.floor(L/3.6))),pitch=L/bays;
 const first=entry?(seed%2===0?0:bays-1):-1;
 const garage=entry&&!commerce&&!civic&&L>4.98&&bays>1&&(smallStreet?seed%5!==0:seed%3===0)?(first===0?1:first-1):-1;
 const free=(u,v)=>{const [x,,z]=pt(u,0,v);return !insideBuilding(x,z);};
 const canopy=(u,y,w,tint)=>{
  const l=u-w*.5,r=u+w*.5;
  quad(trim,pt(l,y,.055),pt(r,y,.055),pt(r,y-.29,.86),pt(l,y-.29,.86),tint);
  panel(trim,u,y-.43,w,.145,.862,tint);
  for(const side of [l+.06,r-.06]){
   quad(frame,pt(side,y-.72,.07),pt(side,y-.76,.07),pt(side,y-.33,.85),pt(side,y-.29,.85),iron);
  }
  panel(trim,u,y-.406,w,.022,.868,ivory);
  qa.awnings++;
 };
 let windows=0;
 box(trim,L*.5,roofY-.046,L,.164,-.062,.137,ivory);
 if(!edge.outer||L<2.68||h<2.61)return 0;
 const pos=u=>{const q=pt(u,0,.06);return ground(q[0],q[2]);};
 const streetLevel=pos(L*.5,0);
 const pedestal=floor+(entry?(smallStreet?.74:.53):.3);
 if(pedestal>streetLevel+.15){
  const y=Math.min(floor,streetLevel,pos(.03),pos(L-.03))-.14;
  panel(sill,L*.5,y,L,pedestal-y,.018,tile[palette%5]);
  panel(trim,L*.5,pedestal,L,.043,.022,ivory);
 }
 if(found&&h>6.2&&L>=3.3&&spacing>2.65){
  if(avenue&&h>9){
   for(let f=1;f<floors;f++)box(trim,L*.5,floor+spacing*f-.042,L,.146,.01,.095,palette%5===0?'#84a4aa':paint,false);
  }else if(smallStreet&&seed%4!==0){
   const y=floor+Math.min(spacing,3.55)+.016;
   panel(frame,L*.5,y,L,.033,.107,'#3b3b38');
   for(let j=0;j<L;j+=3.8)panel(frame,j+.06,y-.032,.045,.093,.113,'#555653');
  }
 }
 for(let j=0;j<bays;j++){
  const u=pitch*(j+.5),gy=pos(u,0),variant=(seed+43*j)%32;
  if(!free(u,.09))continue;
  let clear=gy+.38;
  for(let f=0;f<floors;f++){
   const choice=(variant+5*f)%8;
   if(!f&&j===first&&gy+2.35<roofY){
    const w=Math.min(pitch-.56,smallStreet?1.12:1.48),start=gy+.075,t=Math.min(2.44,roofY-start-.22);
    clear=start+t+.22;
    const casing=seed%2===0?ivory:stone;
    panel(trim,u,start-.05,w+.27,t+.18,.042,casing);
    panel(panes,u,start,w,t,.064,'#ffffff',23+variant%4);
    box(trim,u,start-.057,w+.26,.11,.015,.235,'#b3a896');
    box(trim,u,start+t+.05,w+.36,.118,.023,.24,paint);
    panel(frame,u+w*.5+.09,start+1.12,.096,.23,.062,iron);
    panel(frame,u+w*.5+.09,start+1.25,.069,.077,.066,ivory);
    qa.doors.push({id:row.id,parent:row.parentId,point:pt(u,gy,.08),width:w,normal:[nx,nz],street:street||null,inferred:true});
    continue;
   }
   if(!f&&j===garage&&gy+2.56<roofY){
    const w=Math.min(3.78,pitch-.18),height=Math.min(2.56,Math.max(2.25,spacing-.28),roofY-gy-.19);
    panel(trim,u,gy+.06,w+.14,height+.09,.035,ivory);
    panel(panes,u,gy+.06,w,height,.053,'#ffffff',29);
    box(trim,u,gy+height+.075,w+.18,.092,.03,.19,ivory);
    clear=gy+height+.21;
    qa.garages++;continue;
   }
   if(!f&&commerce&&pitch>2.42&&gy+2.55<roofY){
    const w=Math.min(4.1,pitch-.17),height=Math.min(2.64,Math.max(2.14,spacing-.32),roofY-gy-.37);
    panel(panes,u,gy+.07,w,height,.047,'#ffffff',[27,28,30,27,31][variant%5]);
    box(trim,u,gy+.07+height,w+.14,.29,.02,.146,seed%2?iron:wood[seed%5]);
    if(height>2.42&&choice<3&&free(u,.96)&&free(u-w*.5,.92)&&free(u+w*.5,.92))canopy(u,gy+height+.07,w+.083,awnings[seed%5]);
    clear=gy+height+.4;
    qa.shops++;continue;
   }
   const y=floor+(f?.8:.89)+f*spacing,wh=Math.min(1.65,spacing*.58,roofY-.26-y),ww=Math.min(avenue?1.79:1.39,pitch*.53);
   if(y-.105<clear||wh<.79)continue;
   const veranda=!civic&&found&&f>0&&h>5.7&&pitch>2.28&&(seed%4===0||choice===2||smallStreet&&floors<4&&j===first)&&y-.71>=clear&&y>gy+3.1&&free(u,.84)&&free(u-.92,.74)&&free(u+.92,.74);
   const foot=veranda?y-.54:y,windowHeight=y+wh-foot;
   const shade=smallStreet&&!f?20+choice%2*2:(h<6||row.levels<3)?17+choice%6:9+choice;
   panel(trim,u,foot-.05,ww+.16,windowHeight+.14,.023,ivory);
   panel(panes,u,foot,ww,windowHeight,.046,'#ffffff',shade);
   box(trim,u,foot-.105,ww+.20,.095,.013,.188,'#cec6b6',false);
   if(choice<3)panel(frame,u,y-.69+(wh+.65)/2,.038,wh*.62,.049,paint);
   if(veranda){
    const short=smallStreet&&floors<=3,w=Math.min(short?1.85:2.85,pitch-.27),base=foot-.12,depth=short?.34:.76;
    box(trim,u,base,w,.118,.003,depth,ivory);
    quad(trim,pt(u-w*.5,base,.012),pt(u-w*.5,base,depth),pt(u+w*.5,base,depth),pt(u+w*.5,base,.012),'#b2a898');
    const tint=seed%2?iron:'#59544d';
    panel(frame,u,base+.965,w,.046,depth-.03,tint);
    panel(frame,u,base+.18,w,.04,depth-.03,tint);
    for(let i=0;i<=7;i++)panel(frame,u+(i/7-.5)*(w-.055),base+.115,.03,.87,depth-.03,tint);
    for(const side of [-.5,.5]){
     const v=u+side*(w-.045);
     quad(frame,pt(v,base+.965,.055),pt(v,base+.965,depth-.024),pt(v,base+1.011,depth-.024),pt(v,base+1.011,.055),tint);
     for(const front of [depth*.33,depth*.64])quad(frame,pt(v,base+.115,front),pt(v,base+.115,front+.03),pt(v,base+.99,front+.03),pt(v,base+.99,front),tint);
    }
    if(choice%2===0&&f%3!==0)canopy(u,y+wh+.15,w,awnings[seed%5]);
    qa.balconies++;
   }
   windows++;
  }
 }
 if(found&&L>4.25&&seed%3===0&&free(.26,.17)){
  const y=pos(.26,0)+.16,span=roofY-y-.15;
  if(span>.74){
   box(frame,.26,y,.074,span,.012,.121,'#8e928a');
   for(let v=.34;v<span;v+=3.14)panel(frame,.26,y+v,.112,.037,.13,'#585d58');
  }
 }
 return windows;
}

// Short spatial lists also serve trees and street furniture in the context.
export function footprintTest(rows,inside){
 const cells=new Map(),cell=x=>Math.floor(x/16),key=(i,j)=>i*100003+j;
 for(const r of rows){
  const xs=r.outer.map(p=>p.x),zs=r.outer.map(p=>p.z);
  const x0=cell(Math.min(...xs)),x1=cell(Math.max(...xs)),z0=cell(Math.min(...zs)),z1=cell(Math.max(...zs));
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
   const k=key(i,j);
   if(!cells.has(k))cells.set(k,[]);
   cells.get(k).push(r);
  }
 }
 return (x,z)=>cells.get(key(cell(x),cell(z)))?.some(r=>inside(x,z,r.outer)&&!r.holes.some(h=>inside(x,z,h)))||false;
}

export function portFronts({contextData,footprintRows,insideBuilding,project,ground,signedArea,flat,batches,qa,surveyedFacade,roofOverride}){
 const fabric=panels(),streets=streetEdges(contextData,project),parcels=[],entries=new Map();
 const details=qa.streetDetails={doors:[],shops:0,garages:0,awnings:0,balconies:0};
 for(let index=0;index<(contextData.buildings?.length||0);index++){
  const row=contextData.buildings[index],{outer,holes}=footprintRows[index],n=outer.length;
  const centroid=outer.reduce((p,v)=>({x:p.x+v.x/n,z:p.z+v.z/n}),{x:0,z:0});
  const floor=ground(centroid.x,centroid.z),h=row.displayHeightM||9;
  const stockTop=Math.max(floor+h,...outer.map(p=>ground(p.x,p.z)+.8));
  const measured=roofOverride?.(row,contextData.buildings,outer,floor,stockTop);
  const roofY=measured??stockTop;
  const palette=seedOf(row.parentId||row.id),isBrick=h>8.5&&palette%7<3;
  const facade=isBrick?brick[palette%brick.length]:palette%4===0&&row.facadeColor?row.facadeColor:render[palette%render.length];
  const levels=Math.max(1,Math.round(h/3.1)),registered=Number(row.levels)||levels;
  const floors=Math.min(12,Math.max(1,Math.floor(h/2.52)),Math.max(1,Math.abs(registered-levels)<=1?registered:levels));
  const parcel={row,edges:[],roofY,floor,floors,h:measured!=null?roofY-floor:h,n,holes,palette,surveyed:0,windows:0};
  parcels.push(parcel);
  flat('residential-roof',outer,holes,roofY,row.roofColor||'#ac9c88');
  for(const ring of [outer,...holes]){
   const sign=(signedArea(ring)>0?1:-1)*(ring===outer?1:-1);
   for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],L=Math.hypot(b.x-a.x,b.z-a.z);
    if(L<.01)continue;
    const dx=(b.x-a.x)/L,dz=(b.z-a.z)/L,nx=dz*sign,nz=-dx*sign;
    const bottom=Math.min(ground(a.x,a.z),ground(b.x,b.z),floor)-.2;
    const special=surveyedFacade?.({row,ring,outer,i,a,b,L,nx,nz,bottom,floor,roofY,facade});
    if(special){parcel.surveyed++;parcel.windows+=special.windows;continue;}
    const reverse=sign>0;
    fabric.quad(isBrick?'residential-brick':'residential-wall',
     [a.x,bottom,a.z],[b.x,bottom,b.z],[b.x,roofY,b.z],[a.x,roofY,a.z],
     facade,[0,bottom/2,L/2,roofY/2],reverse,.77);
    const point={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5};
    if(insideBuilding(point.x+nx*.55,point.z+nz*.55))continue;
    const road=ring===outer&&L>=2.68?streetAt(point,{x:nx,z:nz},streets):{score:-1};
    const edge={a,dx,dz,L,nx,nz,reverse,outer:ring===outer,seed:seedOf(row.id)+i*31,...road};
    parcel.edges.push(edge);
    const key=row.parentId||row.id,score=road.score*Math.min(1,L/5.5);
    if(score>.17&&L>3.1&&h>=2.85&&score>(entries.get(key)?.score||0)){
     // Suppress access through a party wall, including the first 1.4 metres.
     const bays=Math.min(18,Math.max(L>4.35?2:1,Math.floor(L/3.6)));
     const u=L*(edge.seed%2===0?.5/bays:1-.5/bays);
     const x=a.x+u*dx,z=a.z+u*dz;
     if(ground(x,z)+2.42>roofY)continue;
     if([-.77,0,.77].some(v=>[.12,.6,1.4].some(t=>insideBuilding(x+nx*t+v*dx,z+nz*t+v*dz))))continue;
     entries.set(key,{score,edge});
    }
   }
  }
 }
 for(const {edge} of entries.values())edge.entry=true;
 for(const parcel of parcels){
  const {row,edges,holes,h}=parcel;
  let windows=parcel.windows;
  for(const edge of edges)windows+=furnish(edge,parcel,fabric.quad,ground,insideBuilding,details);
  qa.buildingParts.push({id:row.id,parentId:row.parentId,heightM:h,sourceFootprintPreserved:true,
   courtyardHoles:holes.length,interpretedFacade:true,exposedEdges:edges.length+parcel.surveyed,windows});
 }
 details.triangles=fabric.emit(batches);
}
