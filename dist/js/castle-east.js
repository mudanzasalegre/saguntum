import {ALMENARA_HALL,almenaraHallFace,appendAlmenaraHallFace} from './castle-almenara-east-wall.js';
import {almenaraSalientFace,appendAlmenaraSalientCourses} from './castle-almenara-salient.js';
import {ALMENARA_RENDER,almenaraRenderOnCourtFace} from './castle-almenara-north-render.js';
// Eastern enclosure: surviving fabric, hand-registered to current OSM/PNOA.
// Vertical sections, material weathering and minor fragments are interpretive.
// No lost roofs, palace or complete historical buildings are restituted here.
import {appendAlmenaraCornice,appendAlmenaraBastionCrown} from './castle-almenara-cornice.js';
import {EAST_PLAN_FEATURES,EAST_ROUTE_DEFS} from './castle-east-layout.js';
import {polygonDistance,pointInPolygon} from './urban-surface.js';
import {buildEastRock} from './castle-east-rock.js';
import {buildEastBarracks,batteryCrown} from './castle-east-buildings.js';
import {buildEastStandingRemains} from './castle-east-remains.js';
import {buildEastExterior} from './castle-east-exterior.js';
import {isEastExteriorPerimeterSegment} from './castle-east-exterior-layout.js';

const rand=n=>{const v=Math.sin(n*127.13+43.7)*43758.5453;return v-Math.floor(v);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
export const EAST_REPLACED_BUILDING_IDS=new Set(['733215260','733215261','733215262','733215263']);
// South transition from the Armas return into Almenara. Current
// wall ribbon only: geometry of the adjoining gate and terraces is unchanged.
const ARMAS_ALMENARA_JOIN=Object.freeze([[-0.2758918,39.6758643,146.03],[-0.275901,39.6758836,146.15],[-0.2757398,39.6759193,144.34],[-0.2755658,39.6759795,144.29],[-0.2753938,39.676072,144.47],[-0.2752863,39.6761368,141.42]].map(Object.freeze));
function armasAlmenaraCrest(a,b,from,to,original){
 const near=(p,q)=>p&&q&&Math.hypot(p[0]-q[0],p[1]-q[1])<.0000006;
 const i=ARMAS_ALMENARA_JOIN.findIndex((p,j)=>near(a,p)&&near(b,ARMAS_ALMENARA_JOIN[j+1]));
 if(i<0)return original;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return original;
 return p=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const x=ARMAS_ALMENARA_JOIN[i][2],y=ARMAS_ALMENARA_JOIN[i+1][2];
  return i===1?x+(y-x)*clamp((t-.75)/.25,0,1):x+(y-x)*t;
 };
}

// Short wide coping between the southern curtain and the east battery.
 // It sits inside the charted outer foot, with a separate lower return
 // at its north end. The inner floor and the long battery rim are not it.
const ALMENARA_SOUTH_LANDING=[[-.2752863,39.6761368],[-.2751738,39.6762273]];
function almenaraSouthLanding(a,b,from,to,original){
 const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.00000006;
 if(!near(a,ALMENARA_SOUTH_LANDING[0])||!near(b,ALMENARA_SOUTH_LANDING[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz,l=Math.sqrt(n);
 const ease=t=>t*t*(3-2*t);
 const end=t=>ease(clamp((1-t)*l/1.35,0,1));
 return {
  crown(p){
   const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1),base=original(p),f=end(t);
   return base+f*(141.42-base);
  },
  shape(t){
   const f=ease(clamp(t*l/1.25,0,1))*end(t);
   return {offset:-2.0*f,half:.775+.46*f};
  },
 };
}

// PNOA 2023 marks a narrow masonry crest, independent from the
// inner battery court and its retaining wall. Stop at the NE bastion.
const ALMENARA_EAST_RIM=[[-0.2751922,39.6762389],[-0.275176,39.676257],[-0.2749399,39.6765876]];
function almenaraEastRim(a,b,from,to,original){
 const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.00000006;
 const i=ALMENARA_EAST_RIM.findIndex((p,j)=>j<2&&near(a,p)&&near(b,ALMENARA_EAST_RIM[j+1]));
 if(i<0)return original;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 return p=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const target=i===0?141.15:141.15-.04*t;
  const f=i===0?clamp(t*Math.sqrt(n)/1.20,0,1):1;
  return original(p)+f*f*(3-2*f)*(target-original(p));
 };
}

export function isEastPerimeterSegment(a,b){const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;return x>-.27606&&z>39.67587&&z<39.67689;}

export function buildCastleEast({THREE,batch,keyFor,project,heightAt,ground,outline,qa,stats,detail='full',captureArmasAlmenaraStart}){
 const features=Object.values(EAST_PLAN_FEATURES).flat().filter(f=>f.id!=='north-round-projection').map(f=>({...f,period:'unknown',component:f.id,
  closed:['platform','standing-ruin','open-deposit','rock-patch','rock-slope'].includes(f.kind),interpretive:true}));
 const record={features,walkingRoutes:[],walkSamples:[],platforms:[],ruins:[],openDeposits:[],stairs:[],perimeterSegments:0,
  method:'Current OSM footprints and PNOA, checked against dated Commons photographs, Ricsol, Civera and the municipal defence inventory. Roofless crujias, physical openings and exterior masonry replace generic blocks. Relative heights and minor details are estimated; uncertain historical identities remain explicit.'};
 const masks=[],key=(id,kind='east-masonry',period='unknown')=>keyFor('almenara',id,period,kind);
 const from=coords=>coords.map(c=>project(...c));
 const clean=poly=>poly.length>2&&Math.hypot(poly[0].x-poly.at(-1).x,poly[0].z-poly.at(-1).z)<.01?poly.slice(0,-1):poly;
 const center=poly=>poly.reduce((a,p)=>({x:a.x+p.x/poly.length,z:a.z+p.z/poly.length}),{x:0,z:0});
 const point=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 function flatFloor(poly,y,id,kind='east-earth',tint=1){
  const triangles=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,p.z)),[]),out=[];
  for(const t of triangles){const a=poly[t[0]],b=poly[t[1]],c=poly[t[2]],cross=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);for(const p of cross>0?[a,c,b]:[a,b,c])out.push(p.x,y,p.z);}
  batch.raw(key(id,kind),out,tint);
 }
 function section(a,b,{id,top,bottom,thickness=.7,kind='east-masonry',broken=false,seed=1,tint=1,crownTint=1,salient=0,hallSide=0,hallFloor=0,ledge=null,captureStart}={}){
  const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.02)return;
  const nx=-dz/l,nz=dx/l,n=Math.ceil(l/1.05);
  const base=p=>typeof bottom==='function'?bottom(p):Number.isFinite(bottom)?bottom:Math.min(heightAt(p.x+nx*thickness*.6,p.z+nz*thickness*.6),heightAt(p.x-nx*thickness*.6,p.z-nz*thickness*.6))-.35;
  const crown=(p,t)=>{const h=typeof top==='function'?top(p):top;return h+(broken?(Math.sin(t*9+seed)*.06+rand(Math.round(t*31)+seed)*.11):0);};
  for(let i=0;i<n;i++){
   const p=point(a,b,i/n),q=point(a,b,(i+1)/n),lo=[base(p),base(q)];
   // The steep outer bank can dip between two section stations. Check both
   // actual flared feet along the span, so a straight footing cannot bridge
   // above a terrain triangle even when its endpoints are buried.
   if(bottom===undefined){
    let drop=0;
    for(const t of[0,.25,.5,.75,1])for(const side of[-1,1]){
     const r=point(p,q,t),x=r.x+nx*side*thickness*.55,z=r.z+nz*side*thickness*.55;
     drop=Math.max(drop,lo[0]+(lo[1]-lo[0])*t-heightAt(x,z)+.38);
    }
    lo[0]-=drop;lo[1]-=drop;
   }
   const hi=[Math.max(lo[0]+.08,crown(p,i/n)),Math.max(lo[1]+.08,crown(q,(i+1)/n))];let v=[];
   const shape=[ledge?.(i/n),ledge?.((i+1)/n)];
   const c=(r,y,side,atTop)=>{
    const sh=shape[r===p?0:1];
    const w=sh?(atTop?side*sh.half+sh.offset:side*thickness*.55+(side<0?sh.offset:0)):
     side*thickness*(atTop?.5:.55);
    return [r.x+nx*w,y,r.z+nz*w];
   };
   quad(v,c(p,lo[0],1,false),c(q,lo[1],1,false),c(q,hi[1],1,true),c(p,hi[0],1,true));
   if(salient)appendAlmenaraSalientCourses(batch,key(id,'worn-ashlar'),[c(p,lo[0],1,false),c(p,hi[0],1,true)],[c(q,lo[1],1,false),c(q,hi[1],1,true)],salient,nx,nz,l*(salient===1?i/n:1-i/n),l*(salient===1?(i+1)/n:1-(i+1)/n));
   if(almenaraRenderOnCourtFace(id,kind,thickness)){batch.raw(key(id,ALMENARA_RENDER),v,tint*(.94+rand(i*13+seed)*.08));v=[];}
   quad(v,c(q,lo[1],-1,false),c(p,lo[0],-1,false),c(p,hi[0],-1,true),c(q,hi[1],-1,true));
   const tone=tint*(.94+rand(i*13+seed)*.08);
   if(i===0&&captureStart)captureStart({q:p,h:{base:lo[0],top:hi[0]},dx:dx/l,dz:dz/l,tint:tone,
    corners:[-1,1].map(side=>[c(p,lo[0],side,false),c(p,hi[0],side,true)])});
   if(hallSide<0){appendAlmenaraHallFace(batch,key(id,ALMENARA_HALL),v.splice(v.length-18),tone,hallFloor);}
   if(crownTint!==1){batch.raw(key(id,kind),v,tone);v=[];}
   quad(v,c(p,hi[0],-1,true),c(p,hi[0],1,true),c(q,hi[1],1,true),c(q,hi[1],-1,true));
   if(crownTint!==1){batch.raw(key(id,kind),v,tone*crownTint);v=[];}
   if(i===0)quad(v,c(p,lo[0],-1,false),c(p,lo[0],1,false),c(p,hi[0],1,true),c(p,hi[0],-1,true));
   if(i===n-1)quad(v,c(q,lo[1],1,false),c(q,lo[1],-1,false),c(q,hi[1],-1,true),c(q,hi[1],1,true));
   if(v.length)batch.raw(key(id,kind),v,tone);
  }
 }
 function inset(poly,d){
  const area=poly.reduce((s,p,i)=>s+p.x*poly[(i+1)%poly.length].z-poly[(i+1)%poly.length].x*p.z,0),sign=Math.sign(area);
  const edges=poly.map((p,i)=>{const q=poly[(i+1)%poly.length],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);return{p:{x:p.x-sign*dz/l*d,z:p.z+sign*dx/l*d},dx,dz};});
  return edges.map((b,i)=>{const a=edges[(i+edges.length-1)%edges.length],det=a.dx*b.dz-a.dz*b.dx;if(Math.abs(det)<1e-8)return b.p;const t=((b.p.x-a.p.x)*b.dz-(b.p.z-a.p.z)*b.dx)/det;return{x:a.p.x+a.dx*t,z:a.p.z+a.dz*t};});
 }
 const platforms=EAST_PLAN_FEATURES.platforms.map(f=>{const polygon=from(f.coordinates),p=center(polygon),rise=f.id==='bastion-ne'?.20:f.id==='battery-e'?1.75:2.10;
  const base=ground.east.plane(p.x,p.z)+rise,deck=f.id==='bastion-ne'?Math.max(base,...polygon.map(q=>heightAt(q.x,q.z)+.16)):base;
  return{...f,polygon,center:p,deck};});
 // Raised present military terraces; their interior retaining faces, unroofed
 // decks and stairs are separate from the natural slope below the curtains.
 for(const f of platforms.filter(f=>f.id!=='battery-n'&&f.id!=='battery-e')){
  if(f.id==='battery-nw'){
   // The green open strip in the 2025 orthophoto is near the surrounding
   // grade, not a platform at the tall outer parapet. Separate the inner
   // face and its two short returns without regrading the terrain or
   // implying that the outer projection or its stairs are accessible.
   const floorLevel=131.85,innerRim=[133.96,134.12];
   for(let i=0;i<f.polygon.length;i++){
    const a=f.polygon[i],b=f.polygon[(i+1)%f.polygon.length],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
    const heights=i===0?innerRim:i===1?[innerRim[1],f.deck]:i===2?[f.deck,f.deck]:[f.deck,innerRim[0]];
    const crest=p=>heights[0]+(heights[1]-heights[0])*clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l,0,1);
    section(a,b,{id:i===2?f.id:'battery-nw-inner-edge',top:crest,bottom:p=>Math.min(131.62,heightAt(p.x,p.z)-.40),thickness:.65,seed:440+i,kind:'east-masonry'});
   }
   flatFloor(f.polygon,floorLevel,f.id+'-floor','east-earth',.97);
   record.platforms.push({id:f.id,polygon:f.polygon,deck:floorLevel,innerRim,outerDeck:f.deck,roof:false,heightConfidence:'ICV/PNOA LiDAR near-grade surface; ends are interpreted'});
   continue;
  }
  for(let i=0;i<f.polygon.length;i++)section(f.polygon[i],f.polygon[(i+1)%f.polygon.length],{id:f.id,top:f.deck,thickness:.65,seed:440+i,kind:'east-masonry'});
  flatFloor(f.polygon,f.deck+.035,f.id+'-floor','east-earth',.97);
  record.platforms.push({id:f.id,polygon:f.polygon,deck:f.deck,roof:false,heightConfidence:'photographic-relative-estimate'});
  // Inner face mortar scars and short returns are visible on current photos.
  if(f.id!=='bastion-ne'){
   let ai=f.id==='battery-n'?3:0,bi=f.id==='battery-n'?0:1;
   if(f.id==='battery-e'){ai=1;bi=2;}
   const a=f.polygon[ai],b=f.polygon[bi],length=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
   const mid=point(a,b,.5),toward={x:mid.x-f.center.x,z:mid.z-f.center.z},d=Math.hypot(toward.x,toward.z),nx=toward.x/d,nz=toward.z/d;
   for(let j=1;j<Math.floor(length/3.8);j++){
    const p=point(a,b,j/Math.floor(length/3.8)),base=heightAt(p.x+nx*.9,p.z+nz*.9);
    if(detail==='full'){
     const y=Math.max(base+.5,f.deck-1.05),yaw=-Math.atan2(dz,dx);
     batch.box(key(f.id,'east-render'),p.x+nx*.36,y,p.z+nz*.36,1.45,.7,.035,yaw,.93);
     // Putlog sockets are shallow recesses in mixed fabric, not false windows.
     batch.box(key(f.id,'mortar'),p.x+nx*.39,f.deck-.54,p.z+nz*.39,.16,.17,.055,yaw,.61);
    }
   }
   if(f.id==='battery-nw'||f.id==='battery-n'){
    const start=point(a,b,f.id==='battery-nw'?.12:.86),run=4.2,width=1.2,n=12,
     foot={x:start.x+nx*run,z:start.z+nz*run},floor=heightAt(foot.x,foot.z)+.08;
    for(let j=0;j<n;j++){
     const t=(j+.5)/n,x=foot.x-nx*run*t,z=foot.z-nz*run*t,top=floor+(f.deck+.04-floor)*(j+1)/n,base=Math.min(floor,heightAt(x,z))-.15;
     batch.box(key('east-stairs','worn-ashlar'),x,(top+base)/2,z,width,top-base,run/n+.025,-Math.atan2(dz,dx),.9+rand(j)*.06);
    }
    // Low side cheek remains; no invented visitor railing on ancient fabric.
    const side={x:-nz*width*.6,z:nx*width*.6};
    section({x:foot.x+side.x,z:foot.z+side.z},{x:start.x+side.x,z:start.z+side.z},{id:f.id,top:p=>floor+(f.deck-floor)*clamp(1-Math.hypot(p.x-start.x,p.z-start.z)/run,0,1)+.28,thickness:.25,kind:'east-render'});
    record.stairs.push({platform:f.id,from:[foot.x,floor,foot.z],to:[start.x,f.deck+.04,start.z],steps:n,width,estimated:true});
   }
  }
 }
 buildEastBarracks({THREE,batch,key,platforms,ground,heightAt,section,flatFloor,inset,masks,record,detail});
 function nearestPlatform(p){let found=null,d=Infinity;for(const f of platforms){const v=polygonDistance(p.x,p.z,f.polygon);if(v<d){d=v;found=f;}}return{feature:found,distance:d};}

 // Registered crest alignment for the northeastern bastion only.
 // Keep the source ring, classification, floors and route independent.
 const bastionAlignment=[[[-0.274858,39.6766715],[-0.2748707764186813,39.676672700869744]],[[-0.2748601,39.6767044],[-0.27487349417527007,39.67670471453586]],[[-0.2748569,39.6767839],[-0.2748741953712672,39.67677394648284]],[[-0.2750262,39.6768046],[-0.27502831869720407,39.67679519092545]],[[-0.2750937,39.6768107],[-0.27509101826803145,39.67680478156678]]];
 const onBastionRim=p=>project(...(bastionAlignment.find(([q])=>Math.hypot(p[0]-q[0],p[1]-q[1])<.00000006)?.[1]??p));
 const bastionRim=[];
 // This square projection is not a continuation of the high crenellated
 // parapet. ICV 2021–25 and the separated CNIG cuts reveal a low edge
 // around a near-level surface; its present access and interior are unknown.
 const northAngle=[[-.2758349,39.6768491,135.20],[-.275866,39.676881,134.76],
  [-.2759086,39.6768552,135.02],[-.2758807,39.6768295,134.81],
  [-.2758758,39.6768356,134.90],[-.2758665,39.6768364,135.12],[-.2758644,39.6768312,135.22]];
 const angleMatch=(a,b)=>northAngle.findIndex((q,i)=>i+1<northAngle.length&&
  Math.hypot(a[0]-q[0],a[1]-q[1])<.00000006&&
  Math.hypot(b[0]-northAngle[i+1][0],b[1]-northAngle[i+1][1])<.00000006);
 const angleFloor=133.94,anglePlan=from(northAngle.slice(0,4).map(q=>q.slice(0,2)));
 flatFloor(inset(anglePlan,.39),angleFloor,'battery-n-angle','worn-ashlar',.92);
 // The small raised masonry shoulder at the west turn is distinct from
 // the low northwest strip. The dark part of the overhead image is not
 // an opening: both surface campaigns record a high, near-level fabric.
 const westShoulder=from([[-0.27606860817,39.67669724981],[-0.27604290852,39.67671637497],[-0.27601466078,39.67669652401],[-0.27604327604,39.67667440443]]),westCoping=from([[-0.27606753517,39.67669785521],[-0.27604304622,39.67671583770],[-0.27603759358,39.67671219643],[-0.27606162372,39.67669402300]]);
 const westTurn=[[-.2760167,39.6767172],[-.2760392,39.6767374],[-.2760484,39.6767319]];
 const westSpan=(a,b)=>westTurn.findIndex((p,j)=>j<2&&Math.hypot(p[0]-a[0],p[1]-a[1])<.00000006&&
  Math.hypot(westTurn[j+1][0]-b[0],westTurn[j+1][1]-b[1])<.00000006);
 const wy=138.91;
 function closeShoulder(poly,top,baseAt,kind,tint){
  const area=poly.reduce((s,p,j)=>s+p.x*poly[(j+1)%poly.length].z-poly[(j+1)%poly.length].x*p.z,0);
  flatFloor(poly,top,'battery-nw-high-shoulder',kind,tint);
  const out=[];
  for(let j=0;j<poly.length;j++){
   const a=poly[j],b=poly[(j+1)%poly.length],A=[a.x,baseAt(a),a.z],B=[b.x,baseAt(b),b.z],C=[b.x,top,b.z],D=[a.x,top,a.z];
   if(area<0)quad(out,A,B,C,D);else quad(out,B,A,D,C);
  }
  batch.raw(key('battery-nw-high-shoulder',kind),out,tint);
 }
 closeShoulder(westShoulder,wy,p=>heightAt(p.x,p.z)-.48,'east-masonry',.96);
 // Follow the visible raised outer edge rather than stacking a separate
 // bright slab. The surveyed band bounds these short interpreted runs.
 const rimHeights=[139.64,139.97,140.17,140.08,139.83],rimFace=[],rimTop=[],rimInside=[];
 const rimLeft=westCoping[3],rimRight=westCoping[2];
 for(let i=0;i<rimHeights.length-1;i++){
  const t0=i/(rimHeights.length-1),t1=(i+1)/(rimHeights.length-1);
  const a=point(westShoulder[0],westShoulder[1],t0),b=point(westShoulder[0],westShoulder[1],t1);
  const c=point(rimLeft,rimRight,t0),d=point(rimLeft,rimRight,t1);
  const lo=p=>[p.x,wy-.04,p.z],hi=(p,h)=>[p.x,h,p.z],ha=rimHeights[i],hb=rimHeights[i+1];
  quad(rimFace,lo(b),lo(a),hi(a,ha),hi(b,hb));
  quad(rimInside,lo(c),lo(d),hi(d,hb),hi(c,ha));
  quad(rimTop,hi(b,hb),hi(a,ha),hi(c,ha),hi(d,hb));
  if(i===0)quad(rimInside,lo(a),lo(c),hi(c,ha),hi(a,ha));
  if(i===rimHeights.length-2)quad(rimInside,lo(d),lo(b),hi(b,hb),hi(d,hb));
 }
 batch.raw(key('battery-nw-high-shoulder','east-masonry'),rimFace,.96);
 batch.raw(key('battery-nw-high-shoulder','east-masonry'),rimInside,.94);
 batch.raw(key('battery-nw-high-shoulder','worn-ashlar'),rimTop,.93);
 section(project(...westTurn[1]),westShoulder[1],{id:'battery-nw-high-shoulder',top:133.25,thickness:.86,seed:105});
 record.westShoulder={polygon:westShoulder,surfaceY:wy,copingY:140.17,roof:false,opening:false,
  evidence:'ICV true orthophoto, PNOA 2015 and CNIG 2023 elevations; oblique view of the north curtain'};
 // Preserve the exact mapped perimeter. Its section changes with the current
 // batteries: a plain broken southern crown, perforated merlons on the north,
 // and broad gun embrasures at the northeastern bastion.
 for(let i=0;i<outline.length-1;i++){
  if(!isEastPerimeterSegment(outline[i],outline[i+1])||isEastExteriorPerimeterSegment(outline[i],outline[i+1]))continue;
  const u=project(...outline[i]),v=project(...outline[i+1]),mid=point(u,v,.5);
  const a=onBastionRim(outline[i]),b=onBastionRim(outline[i+1]),l=Math.hypot(b.x-a.x,b.z-a.z);
  const mappedLength=Math.hypot(v.x-u.x,v.z-u.z);
  const near=nearestPlatform(mid),f=near.feature,defensive=near.distance<3.4,
   bastion=defensive&&f.id==='bastion-ne',northern=outline[i][1]>39.67671&&!bastion,
   deck=defensive?f.deck:ground.east.plane(mid.x,mid.z)+(northern?2.10:.85),
   top=defensive&&(f.id==='battery-n'||f.id==='battery-e')?batteryCrown(f,mid,ground):deck+(bastion?.48:northern?.47:.30),id=bastion?'bastion-ne':northern?'battery-n':defensive?f.id:'east-south-curtain';
  const originalCrown=p=>defensive&&(f.id==='battery-n'||f.id==='battery-e')?batteryCrown(f,p,ground):top;
  const normalCrown=almenaraEastRim(outline[i],outline[i+1],a,b,id==='east-south-curtain'?armasAlmenaraCrest(outline[i],outline[i+1],a,b,originalCrown):originalCrown);
  const landing=id==='east-south-curtain'?almenaraSouthLanding(outline[i],outline[i+1],a,b,normalCrown):null;
  const k=angleMatch(outline[i],outline[i+1]);
  const western=westSpan(outline[i],outline[i+1]);
  // The documented short return climbs out of the lower projection and
  // meets the existing diagonal parapet. It is not a standalone merlon.
  const angleRise=Math.hypot(outline[i][0]+.2758644,outline[i][1]-39.6768312)<.00000006&&
   Math.hypot(outline[i+1][0]+.2758942,outline[i+1][1]-39.6768125)<.00000006;
  const angleTop=p=>{
   const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l)));
   const end=normalCrown(b),slope=1-Math.pow(1-t,1.30);
   return 135.22+(end-135.22)*slope;
  };
  const crown=western>=0?p=>{
   const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l),0,1);
   return western===0?normalCrown(a)+(133.26-normalCrown(a))*t:133.26-.16*t;
  }:angleRise?angleTop:k<0?(landing?.crown??normalCrown):p=>{
   const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(l*l)));
   return northAngle[k][2]+(northAngle[k+1][2]-northAngle[k][2])*t;
  };
  const salient=bastion?almenaraSalientFace(outline[i],outline[i+1]):0;
  section(a,b,{id:angleRise?'battery-n-angle-rise':k<0?id:'battery-n-angle',top:crown,ledge:landing?.shape,thickness:bastion?1.35:northern?1.25:1.55,broken:!bastion&&!northern,seed:900+i,salient,
   hallSide:id==='battery-e'?almenaraHallFace(outline[i],outline[i+1]):0,hallFloor:id==='battery-e'?ground.east.plane(f.center.x,f.center.z)-.80:0,
   captureStart:id==='east-south-curtain'&&[outline[i],outline[i+1]].every((p,j)=>
    Math.hypot(p[0]-ARMAS_ALMENARA_JOIN[j][0],p[1]-ARMAS_ALMENARA_JOIN[j][1])<.00000006)?captureArmasAlmenaraStart:undefined});
  if(bastion)bastionRim.push({a,b,top});
  record.perimeterSegments++;
  // Splayed corners are reinforced by irregular pale ashlar blocks.
  if(k<0&&!angleRise&&detail==='full'&&i%3===0&&salient!==1){const base=heightAt(a.x,a.z),rows=Math.max(1,Math.min(8,Math.floor((top-base)/.5)));for(let r=0;r<rows;r++)batch.box(key(id,'worn-ashlar'),a.x,base+.24+r*.5,a.z,.72+(r%2)*.14,.43,.72,-Math.atan2(b.z-a.z,b.x-a.x),.89+rand(r+i)*.08);}
  if(k<0&&!angleRise&&western<0&&(northern||bastion)){
   const spacing=bastion?4.0:1.85,width=bastion?2.5:1.06,height=bastion?.88:1.10,thickness=bastion?1.05:.68,yaw=-Math.atan2(b.z-a.z,b.x-a.x),dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;
   const count=Math.max(0,Math.floor(mappedLength/spacing));
   for(let j=0;j<count;j++){
    const p=point(a,b,(j+.5)/count),base=crown(p)-.025;
    if(bastion)appendAlmenaraBastionCrown({batch,stone:key(id),cap:key(id,'worn-ashlar'),p,base,width,height,thickness,yaw});
    else{
     const slit=.145,w=(width-slit)/2;
     for(const sign of[-1,1])batch.box(key(id,'east-render'),p.x+dx*sign*(slit+w)/2,base+height/2,p.z+dz*sign*(slit+w)/2,w,height,thickness,yaw,.97);
     batch.box(key(id,'east-render'),p.x,base+.20,p.z,slit,.40,thickness,yaw,.98);
     batch.box(key(id,'east-render'),p.x,base+height-.18,p.z,slit,.36,thickness,yaw,.98);
    }
    if(!bastion)batch.box(key(id,'worn-ashlar'),p.x,base+height+.025,p.z,width+.045,.05,thickness+.045,yaw,.9);
   }
  }
 }
 record.bastionCornice=appendAlmenaraCornice(bastionRim,outline,(v,tint)=>batch.raw(key('bastion-ne','worn-ashlar'),v,tint));
 // Current mapped ruins have individual sections; a historical identification
 // remains approximate. The open tank is handled separately below.
 buildEastStandingRemains({THREE,batch,key,features:EAST_PLAN_FEATURES.ruins,project,heightAt,ground,section,flatFloor,inset,record,detail});
 for(const f of EAST_PLAN_FEATURES.ruins.filter(f=>f.kind==='open-deposit')){
  const poly=clean(from(f.coordinates)),p=center(poly),inner=inset(poly,f.kind==='open-deposit'?.34:.44),small=f.kind==='open-deposit';
  if(small){
   const rim=Math.max(...poly.map(q=>heightAt(q.x,q.z)))+.18,bottom=rim-1.55;
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],ai=inner[i],bi=inner[(i+1)%poly.length],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.45);
    for(let j=0;j<n;j++){
     const crown=t=>rim+.12*(rand(i*31)*(1-t)+rand(((i+1)%poly.length)*31)*t)+Math.sin(Math.PI*t)*.065*rand(i*31+Math.round(t*n));
     const u=j/n,v=(j+1)/n,oa=point(a,b,u),ob=point(a,b,v),ia=point(ai,bi,u),ib=point(ai,bi,v),ha=crown(u),hb=crown(v),outer=[],lining=[],cap=[];
     quad(outer,[ob.x,heightAt(ob.x,ob.z)-.18,ob.z],[oa.x,heightAt(oa.x,oa.z)-.18,oa.z],[oa.x,ha,oa.z],[ob.x,hb,ob.z]);
     quad(lining,[ia.x,bottom,ia.z],[ib.x,bottom,ib.z],[ib.x,hb-.09,ib.z],[ia.x,ha-.09,ia.z]);
     quad(cap,[oa.x,ha,oa.z],[ia.x,ha-.09,ia.z],[ib.x,hb-.09,ib.z],[ob.x,hb,ob.z]);
     batch.raw(key(f.id),outer,.94);batch.raw(key(f.id,'east-render'),lining,.91);batch.raw(key(f.id,'worn-ashlar'),cap,.92);
    }
   }
   flatFloor(inner,bottom+.025,f.id,'east-earth',.82);
   masks.push({id:f.id,outline:inner,polygon:inner,center:p,width:6,depth:5,floorY:bottom,permanent:true,clipContext:false});
   record.openDeposits.push({id:f.id,polygon:poly,interior:inner,rimY:rim,floorY:bottom,roof:false,depthConfidence:'visual-estimate; not identified as a measured Civera tank'});
  }
 }
 for(const f of EAST_PLAN_FEATURES.traces.filter(f=>f.kind!=='exposed-rock-and-low-remains')){
  const poly=from(f.coordinates);for(let i=1;i<poly.length;i++)section(poly[i-1],poly[i],{id:f.id,top:p=>heightAt(p.x,p.z)+f.reliefRangeM[0]+(f.reliefRangeM[1]-f.reliefRangeM[0])*(.25+.65*rand(i+poly[i].x)),thickness:f.widthM,broken:true,seed:220+i});
 }
 // Fine earth/gravel is a current surface, not an archaeological paving. A
 // dense drape replaces blurred aerial shadows on the open visitor courtyard.
 // Keep the deposit as a real hole; surrounding rock remains separate geometry.
 {
  const outer=clean(ground.east.courtyard),holes=masks.map(m=>m.outline).filter(h=>h.every(p=>pointInPolygon(p.x,p.z,outer))),contours=[outer,...holes],vertices=contours.flat(),positions=[];
  const triangles=THREE.ShapeUtils.triangulateShape(outer.map(p=>new THREE.Vector2(p.x,p.z)),holes.map(h=>h.map(p=>new THREE.Vector2(p.x,p.z))));
  function face(a,b,c,depth=0){
   const ab=Math.hypot(a.x-b.x,a.z-b.z),ac=Math.hypot(a.x-c.x,a.z-c.z),bc=Math.hypot(b.x-c.x,b.z-c.z),longest=Math.max(ab,ac,bc);
   if(depth<18&&longest>1.35){
    if(longest===ab){const m=point(a,b,.5);face(a,m,c,depth+1);face(m,b,c,depth+1);}
    else if(longest===ac){const m=point(a,c,.5);face(a,b,m,depth+1);face(m,b,c,depth+1);}
    else{const m=point(b,c,.5);face(a,b,m,depth+1);face(a,m,c,depth+1);}return;
   }
   const area=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x),tri=area>0?[a,c,b]:[a,b,c];
   for(const p of tri)positions.push(p.x,heightAt(p.x,p.z)+.018,p.z);
  }
  for(const t of triangles)face(...t.map(i=>vertices[i]));
  batch.raw(key('east-courtyard','east-earth'),positions,.98);
 }
 record.rocks=buildEastRock({THREE,batch,keyFor,project,heightAt,detail,qa,features:EAST_PLAN_FEATURES});
 for(const route of EAST_ROUTE_DEFS){
  const path=from(route.coordinates),points=[];
  for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2);for(let j=0;j<n;j++){const p=point(a,b,j/n);points.push([p.x,heightAt(p.x,p.z)+.095,p.z]);}}
  record.walkingRoutes.push({id:route.id,points,width:route.widthM});
 }
 record.walkSamples=record.walkingRoutes.flatMap(r=>r.points.map((p,i)=>({id:r.id+'-'+i,x:p[0],z:p[2]})));
 const exterior=buildEastExterior({THREE,batch,keyFor,project,heightAt,ground,qa:record,stats,detail});
 record.exterior=exterior.qa;
 masks.push(...(exterior.currentMasks||[]));
 qa.east=record;stats.easternFeatures=features.length;stats.easternPlatforms=platforms.length;stats.mappedBuildings+=EAST_PLAN_FEATURES.ruins.length;
 return {qa:record,currentMasks:masks,vegetationExclusions:[ground.east.courtyard,...(exterior.vegetationExclusions||[])]};
}
