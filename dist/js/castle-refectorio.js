import {appendSanFernandoBastionQuoins} from './castle-san-fernando-bastion-quoins.js';
import {appendSanFernandoScreenCourse} from './castle-san-fernando-screen-course.js';
import {appendSanFernandoArmasArchTrim,appendSanFernandoArmasJambTrim,appendSanFernandoWestSoffit} from './castle-san-fernando-arch-trim.js';
import {buildSanFernandoSentryBox} from './castle-san-fernando-garita.js';
import {buildMonedaWestTrace} from './castle-moneda-restos.js';
import {shadeMonedaStone} from './castle-moneda-tones.js';
// Dimensions of the elevations are photographic estimates. The footprints,
// surviving profiles and fabric are documented separately in the visit guide.
import {appendSanFernandoBollard} from './castle-san-fernando-balizas.js';
import {buildRefectorioMark,buildRefectorioLintel} from './castle-refectorio-mark.js';
import {buildRefectorioAcopio} from './castle-refectorio-acopio.js';
import {buildRefectorioReturn} from './castle-refectorio-return.js';
import {refectorioWall,towerNeck,towerReturn,towerFocus,centralTraces,southCurtain} from './castle-refectorio-plan.js';

const lerp=(a,b,t)=>a+(b-a)*t;
const jitter=n=>{const s=Math.sin(n*61.73+.87)*43758.54;return s-Math.floor(s);};
function axis(a,b){
 const length=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/length,tz=(b.z-a.z)/length;
 return {length,point:(u,v)=>({x:a.x+tx*u-tz*v,z:a.z+tz*u+tx*v})};
}
// Convex sections in world space, upward caps and outward faces on either
// winding. Each face gets its real normal for close views and shadows.
function masonry(batch,key,base,cap,tint=1,skin){
 const points=[...base,...cap],n=base.length,center=[0,0,0],tri=[],faceSkin=[];
 for(const p of points)for(let k=0;k<3;k++)center[k]+=p[k]/points.length;
 function face(a,b,c){
  const ab=b.map((v,k)=>v-a[k]),ac=c.map((v,k)=>v-a[k]);
  const normal=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
  if(normal.every(v=>Math.abs(v)<1e-7))return;
  const outward=normal.reduce((s,v,k)=>s+v*(a[k]-center[k]),0)>=0;
  const out=skin&&skin.onFace(a)&&skin.onFace(b)&&skin.onFace(c)?faceSkin:tri;
  out.push(...a,...(outward?b:c),...(outward?c:b));
 }
 for(let i=1;i<n-1;i++){face(base[0],base[i],base[i+1]);face(cap[0],cap[i],cap[i+1]);}
 for(let i=0;i<n;i++){const j=(i+1)%n;face(base[i],base[j],cap[j]);face(base[i],cap[j],cap[i]);}
 batch.raw(key,tri,tint);
 if(skin&&faceSkin.length)batch.raw(skin.key,faceSkin,tint);
}
export function buildRefectorio({batch,keyFor,project,heightAt,gate,qa,stats,detail}){
 const full=detail==='full',key=(component,kind,period='unknown')=>keyFor('san-fernando',component,period,kind);
 const ground=p=>heightAt(p.x,p.z);
 const vertex=(p,y)=>[p.x,y,p.z];
 function block(line,u0,u1,v0,v1,bottom,top,k,tint=1,batter=0,skin){
  function ring(offset,height){
   return [[u0,v0-offset],[u1,v0-offset],[u1,v1+offset],[u0,v1+offset]].map(([u,v])=>{
    const p=line.point(u,v);return vertex(p,typeof height==='function'?height(p,u,v):height);
   });
  }
  masonry(batch,k,ring(batter,bottom),ring(0,top),tint,skin);
 }
 const gateId=gate.id,base=gate.base,p=project(...gate.coordinate);
 const transverse=axis(p,{x:p.x+Math.cos(gate.yaw),z:p.z-Math.sin(gate.yaw)});
 // Local positive u follows the wall south; positive v faces Plaza de Armas.
 const gateLine={point:(u,v)=>transverse.point(u,-v)};
 const tr=(u,y,v)=>vertex(gateLine.point(u,v),base+y);
 const radius=gate.width/2,spring=3.08,rise=.39,head=spring+rise,depth=gate.depth/2;
 const south=project(...refectorioWall[1]),north=project(-.2780251,39.676014);
 const northU=-Math.hypot(p.x-north.x,p.z-north.z),southU=Math.hypot(p.x-south.x,p.z-south.z);
 const front=gateLine.point(0,depth),inward=gateLine.point(0,depth-1);
 const nv={x:front.x-inward.x,z:front.z-inward.z};
 const armasWear={key:key(gateId,'san-fernando-armas-wear'),onFace:q=>Math.abs((q[0]-front.x)*nv.x+(q[2]-front.z)*nv.z)<.0001};
 const pier=(u0,u1,v0,v1,y0,y1,k,tint=1,weathered=false)=>block(gateLine,u0,u1,v0,v1,base+y0,base+y1,key(gateId,k),tint,0,weathered?armasWear:null);
 function gatePrism(shape,v0,v1,k,tint,weathered=false){
  masonry(batch,key(gateId,k),shape.map(([u,y])=>tr(u,y,v0)),shape.map(([u,y])=>tr(u,y,v1)),tint,weathered?armasWear:null);
 }
 const top=8.48,band=.245,lastSouth=southU+6.5;
 pier(northU,-radius,-depth,depth,-.8,top,'east-masonry',1,true);
 pier(radius,lastSouth,-depth,depth,-.8,top,'east-masonry',1,true);
 const crownRadius=(radius*radius+rise*rise)/(2*rise);
 const angle=Math.asin(radius/crownRadius);
 const curve=(r,t)=>[r*Math.sin(t),head-crownRadius+r*Math.cos(t)];
 for(let i=0;i<19;i++){
  const a=lerp(-angle,angle,i/19),b=lerp(-angle,angle,(i+1)/19);
  const A=curve(crownRadius,a),B=curve(crownRadius,b),C=curve(crownRadius+band,b),D=curve(crownRadius+band,a);
  const arch=[A,B,C,D];
  appendSanFernandoWestSoffit(batch,key(gateId,'gate-brick'),key(gateId,'sign-cream'),
   arch.map(([u,y])=>tr(u,y,-depth)),arch.map(([u,y])=>tr(u,y,depth)),.34);
  gatePrism([D,C,[C[0],top],[D[0],top]],-depth,depth,'east-masonry',.95,true);
  for(const face of [-1,1]){
   const f=face*depth;
   const shape=[curve(crownRadius-.012,a+.0005),curve(crownRadius-.012,b-.0005),curve(crownRadius+band,b-.0005),curve(crownRadius+band,a+.0005)];
   const shade=.83+jitter(i)*.16;
   if(face>0)appendSanFernandoArmasArchTrim(gatePrism,shape,f,shade);
   else gatePrism(shape,f+face*.012,f+face*.06,'gate-brick',shade);
  }
 }
 for(const sign of [-1,1]){
  const edge=sign*radius;
  for(let row=0;row<16;row++)for(const face of [-1,1]){
   const a=edge,b=edge+sign*.23,f=face*depth;
   const lo=spring*row/16,hi=spring*(row+1)/16-.009,shade=.86+jitter(row)*.12;
   if(face>0)appendSanFernandoArmasJambTrim(pier,Math.min(a,b),Math.max(a,b),f,lo,hi,shade);
   else pier(Math.min(a,b),Math.max(a,b),Math.min(f,f+face*.07),Math.max(f,f+face*.07),lo,hi,'gate-brick',shade);
  }
 }
 // The northern bastion projects several metres west of the pierced screen.
 const bastionSouth=northU+2.6,bastionNorth=northU-1.76,bastionTop=8.06;
 pier(bastionNorth,bastionSouth,-4.4,.71,-1.45,bastionTop,'gate-stone',.91);
 // Seen from San Fernando in the 2014 and 2015 photographs: broken mortar
 // seams, not continuous projecting shelves. Keep the unreviewed returns.
 const bastionSeamLevels=[1.76,3.53,5.55,7.48];
 const seamRuns=[
  [[.09,.24],[.28,.47],[.53,.71],[.75,.87]],
  [[.08,.32],[.36,.51],[.56,.75],[.79,.92]],
  [[.10,.23],[.27,.45],[.49,.62],[.68,.90]],
  [[.11,.34],[.39,.59],[.64,.81],[.84,.93]]
 ];
 for(const [row,y] of bastionSeamLevels.entries()){
  pier(bastionNorth-.025,bastionNorth,-4.4,.72,y,y+.075,'worn-ashlar',.77);
  pier(bastionSouth,bastionSouth+.025,-4.4,.72,y,y+.075,'worn-ashlar',.77);
  pier(bastionNorth,bastionSouth,.71,.72,y,y+.075,'worn-ashlar',.77);
  for(const [i,[start,end]] of seamRuns[row].entries()){
   const u0=lerp(bastionNorth,bastionSouth,start),u1=lerp(bastionNorth,bastionSouth,end);
   const p=[],v=-4.404;
   const pair=k=>{
    const f=k/3,u=lerp(u0,u1,f),w=(row+2)*41+i*7+k;
    const h=y+.031*(jitter(w)-.5);
    return [tr(u,h,v),tr(u,h+.025+.04*jitter(w+61),v)];
   };
   for(let j=0;j<3;j++){
    const [a,A]=pair(j),[b,B]=pair(j+1);
    p.push(...a,...b,...A,...A,...b,...B);
   }
   batch.raw(key(gateId,'worn-ashlar'),p,.43+.10*jitter(row*10+i));
  }
 }
 pier(northU-1.72,bastionSouth,-4.4,.72,bastionTop,bastionTop+.32,'gate-stone',.89);
 appendSanFernandoBastionQuoins(pier,bastionNorth,bastionSouth);
 // The hut is still independent of the portal and its route.
 const hutU=northU-.7,hutV=-3.03,hutBase=bastionTop+.31;
 qa.sanFernandoSentry=buildSanFernandoSentryBox({u:hutU,v:hutV,base:hutBase,point:tr,pier,raw:(kind,positions,tint)=>batch.raw(key(gateId,kind),positions,tint)});
 const count=10;
 for(let i=0;i<count;i++){
  const lo=lerp(bastionSouth+.16,lastSouth-.75,i/count);
  pier(lo,lo+.69,-depth+.07,-depth+.84,top-.04,top+.88+jitter(i)*.13,'gate-stone',.91);
 }
 appendSanFernandoScreenCourse(pier,{start:bastionSouth+.36,end:lastSouth-1.42,depth,top});
 const cutBottom=q=>ground(q)-.45;
 qa.portals.push({...gate,height:head,openingBottom:base,openingCrown:base+head});
 stats.gates.push({id:gateId,coordinates:gate.coordinate,width:gate.width,height:head,depth:gate.depth,opening:true,planConfidence:'OSM mapped path intersection',elevationConfidence:'photographic estimate'});
 for(const [u,v] of [[-2.0,-2.6],[2.0,-3.1],[-2.28,3.4],[2.15,3.5]]){
  const q=gateLine.point(u,v),y=ground(q);
  if(full&&v<0)appendSanFernandoBollard(batch,kind=>key(gateId,kind,'modern'),q.x,y,q.z);
  else batch.cylinder(key(gateId,'iron','modern'),q.x,y+.39,q.z,.075,.089,.83,.75,8);
 }
 const body=key('refectorio-lienzo','east-masonry'),coping=key('refectorio-lienzo','worn-ashlar');
 const wallPoints=refectorioWall.map(ll=>project(...ll));let slots=0;
 const neck=towerNeck.map(ll=>project(...ll)),neckLine=axis(...neck),radiusT=neckLine.length/2;
 const center=neckLine.point(radiusT,0),towerY=heightAt(center.x,center.z)+6.55;
 function curtain(line,from,to,last){
  const n=Math.ceil((to-from)/1.95);
  function deck(u){
   const inside=line.point(u,-1.35),outside=line.point(u,1.25);
   let y=Math.max(ground(inside)+.37,ground(outside)+2.52);
   if(last)y=lerp(y,towerY-1.58,Math.max(0,1-(to-u)/4));
   return y;
  }
  for(let i=0;i<n;i++){
   const a=lerp(from,to,i/n),b=lerp(from,to,(i+1)/n),m=(a+b)/2;
   block(line,a,b,-.85,.80,cutBottom,(p,u)=>deck(u),body,.91+jitter(i)*.05,.16);
   block(line,a,b,-.83,.83,(p,u)=>deck(u)-.02,(p,u)=>deck(u)+.12,coping,.84);
   block(line,a,b,.12,.78,(p,u)=>deck(u)+.1,(p,u)=>deck(u)+.57,body,.92);
   for(const [lo,hi] of [[a,m-.095],[m+.095,b]]){
    block(line,lo,hi,.13,.78,(p,u)=>deck(u)+.55,(p,u)=>deck(u)+1.19,body,.95);
   }
   block(line,m-.095,m+.095,.13,.78,(p,u)=>deck(u)+1.02,(p,u)=>deck(u)+1.19,body,.95);
   // The long curtain beside the tower has a low, continuous crest, not
   // individual bright caps. It crosses the existing slots without filling
   // their throats. Keep the existing top envelope and step in only at the rim.
   const rim=(u,v,h)=>vertex(line.point(u,v),deck(u)+h);
   masonry(batch,body,
    [rim(a,.13,1.19),rim(b,.13,1.19),rim(b,.78,1.19),rim(a,.78,1.19)],
    [rim(a,.162,1.26),rim(b,.162,1.26),rim(b,.748,1.26),rim(a,.748,1.26)],.935);
   slots++;
  }
 }
 // North wall of the Refectorio. Reused ashlar forms the lower courses.
 // The side entrance is rectangular, with a cracked lintel and a filled niche.
 const northWall=axis(wallPoints[1],wallPoints[3]),sideU=northWall.length*.70;
 const sideFloor=Math.min(ground(northWall.point(sideU,-.85))+.10,base+6.75-3.50);
 const sideId='refectorio-puerta-norte',sideKey=k=>key(sideId,k);
 const sideLeft=sideU-.875,sideRight=sideU+.875,lintelY=sideFloor+2.50;
 const wallHeight=u=>base+8.17-Math.min(3,Math.floor(u/(northWall.length/4)))*.61-.10;
 const rampStart=3.2,rampEnd=sideU+1.5;
 // A shallow ramp against the exterior rises to the side doorway. Its face
 // follows the local mesh at the foot, and the two landings meet the ground.
 const apronKey=key(sideId,'gallery-ground');
 const rampY=(q,u)=>Math.max(ground(q)+.055,lerp(ground(northWall.point(rampStart,.92))+.07,sideFloor,Math.min(1,(u-rampStart)/(sideU-rampStart))));
 for(let u=rampStart;u<rampEnd;u+=.85){
  const end=Math.min(u+.85,rampEnd);
  block(northWall,u,end,.35,1.74,cutBottom,rampY,apronKey,.93);
 }
 const panel=(a,b,lower,upper,k,t)=>block(northWall,a,b,-.89,.80,lower,upper,k,t);
 const floorAt=(q,u)=>Math.min(ground(q)-.36,sideFloor-.32);
 // Behind the reused jambs, the backing masonry is recessed 8 mm. The
 // ashlar surfaces still define the 1.75 m opening; their bed joints no
 // longer fight a second face in the same plane in near views.
 const jambBackset=.008;
 for(const [a,b] of [[0,sideLeft-jambBackset],[sideRight+jambBackset,northWall.length]]){
  panel(a,b,floorAt,(q,u)=>wallHeight(u),key('refectorio-lienzo','gate-stone'),.92);
 }
 panel(sideLeft,sideRight,lintelY,(q,u)=>Math.max(wallHeight(u),lintelY+1.15),key('refectorio-lienzo','east-masonry'),.94);
 // Large blocks with incomplete courses on the public face. The skin ends at
 // both jambs; the doorway opens all the way through the built wall.
 for(let row=0;row<7;row++){
  for(const [left,right] of [[0,sideLeft-.20],[sideRight+.20,northWall.length]]){
   let a=left,i=0;
   while(a<right-.07){
    const b=Math.min(right,a+(.95+1.35*jitter(i*17+row*31))*(i===0&&row%2?.57:1));
    const lo=sideFloor-1.65+row*.69,hi=Math.min(lo+.65,wallHeight((a+b)/2)-.18);
    if(hi>lo+.12)block(northWall,a+.012,b-.012,.77,.86+jitter(i+row)*.08,lo,hi,key('refectorio-lienzo','refectorio-ashlar'),.85+jitter(i*37+row)*.18);
    a=b;i++;
   }
  }
 }
 for(const edge of [sideLeft-.19,sideRight+.19])for(let j=0;j<4;j++){
  block(northWall,edge-.19,edge+.19,-.95,.96,sideFloor+j*.625,sideFloor+(j+1)*.625-.012,sideKey('worn-ashlar'),.92+jitter(j)*.08);
 }
 buildRefectorioLintel({batch,key:sideKey,wall:northWall,block,left:sideLeft,right:sideRight,center:sideU,y:lintelY});
 block(northWall,sideU-.24,sideU+.24,.802,.834,lintelY+.55,lintelY+1.03,sideKey('east-recess'),.88);
 block(northWall,sideU-.17,sideU+.17,.83,.85,lintelY+.59,lintelY+1.0,sideKey('refectorio-tapia'),.94);
 qa.refectorioSideDoor={width:1.75,height:2.50,center:northWall.point(sideU,0),floor:sideFloor};
 buildRefectorioMark({batch,key,wall:northWall,edge:sideLeft,floor:sideFloor,qa});
 // Four terraces of the wall walk rise towards the crossing. The photo shows
 // three short stair flights on its inward (southern) edge.
 const tiers=4,stepsPerFlight=3,segment=northWall.length/tiers;
 const blockBase=(p,u)=>wallHeight(u);
 for(let t=0;t<tiers;t++){
  const from=segment*t,to=segment*(t+1),deck=base+8.30-t*.61;
  block(northWall,from,to,-2.08,.98,blockBase,deck,key('refectorio-lienzo','east-masonry'),.94);
  block(northWall,from,to,-2.14,.99,deck,deck+.10,key('refectorio-lienzo','worn-ashlar'),.91);
  if(t>0)for(let j=0;j<stepsPerFlight;j++){
   block(northWall,from+j*.32,from+(j+1)*.32,-2.09,-.12,deck+.095,deck+.10+(stepsPerFlight-j)*.20,key('refectorio-lienzo','worn-ashlar'),.91);
  }
  block(northWall,from,to,.17,.97,deck+.09,deck+.49,key('refectorio-lienzo','gate-stone'),.95);
  const merlons=5,pitch=segment/merlons;
  for(let m=0;m<merlons;m++){
   const mid=from+(m+.5)*pitch,a=mid-.45,b=mid+.45;
   for(const [u,v] of [[a,mid-.107],[mid+.107,b]]){
    block(northWall,u,v,.19,.95,deck+.485,deck+1.34,key('refectorio-lienzo','east-masonry'),1);
   }
   block(northWall,mid-.107,mid+.107,.19,.95,deck+.485,deck+.68,key('refectorio-lienzo','east-masonry'),.95);
   block(northWall,mid-.107,mid+.107,.19,.95,deck+1.00,deck+1.34,key('refectorio-lienzo','east-masonry'),.97);
   block(northWall,a+.04,b-.04,.225,.91,deck+1.34,deck+1.42,key('refectorio-lienzo','worn-ashlar'),.92,.04);
  }
 }
 for(let i=3;i<wallPoints.length-1;i++){
  const line=axis(wallPoints[i],wallPoints[i+1]);
  curtain(line,0,line.length,i===wallPoints.length-2);
 }
 // D-shaped drum: the curved western nose springs from a square lower
 // footing and bonds into the walls at the east along the chord.
 const centerU=radiusT,noseShift=3.85;
 function drum(theta,r,shift=noseShift){return neckLine.point(centerU+r*Math.cos(theta),shift+r*Math.sin(theta));}
 const tower='torre-moneda',plinth=key(tower,'moneda-plinth','medieval'),stone=key(tower,'refectorio-ashlar','medieval'),core=key(tower,'east-masonry','medieval');
 const footing=towerY-5.25;
 block(neckLine,-.30,2*radiusT+.30,-.22,noseShift+radiusT-.10,cutBottom,footing,plinth,.93,.18);
 const lineEnd=2*radiusT;
 block(neckLine,0,lineEnd,-.1,noseShift,footing-.05,towerY-.18,core,.95);
 const sides=full?28:16,rings=full?12:8;
 for(let i=0;i<sides;i++){
  const a=Math.PI*i/sides,b=Math.PI*(i+1)/sides,C=neckLine.point(centerU,noseShift);
  const ps=[C,drum(a,radiusT),drum(b,radiusT)];
  // The straight plinth already reaches the ground. Start the drum backing
  // just below its own seam so a curved core wedge cannot run down the plinth.
  masonry(batch,core,ps.map(q=>vertex(q,footing-.06)),ps.map(q=>vertex(q,towerY-.23)),.95);
 }
 for(let j=0;j<rings;j++){
  const count=(full?12:8)+(j%3),delta=Math.PI/count;
  const angles=[0,...Array.from({length:count+1},(_,i)=>delta*(i+(j%2)*.5+(i>0&&i<count?(jitter(j*71+i)-.5)*.48:0))).filter(a=>a>0&&a<Math.PI-1e-6),Math.PI];
  for(let i=1;i<angles.length;i++){
   const a=angles[i-1]+.003,b=angles[i]-.003,mid=(a+b)*.5;
   const r=radiusT+.035+.10*jitter(j*81+i),y=lerp(footing,towerY-.22,j/rings);
   const y2=lerp(footing,towerY-.22,(j+1)/rings)-.012;
   const outline=[drum(a,r),drum(mid,r),drum(b,r),drum(b,r-.38),drum(mid,r-.38),drum(a,r-.38)];
   shadeMonedaStone(batch,stone,j,i,()=>masonry(batch,stone,outline.map(q=>vertex(q,y)),outline.map((q,k)=>vertex(q,y2+(jitter(i*21+k+j)-.5)*.045)),.70+.34*jitter(i*35+j*6)));
  }
  for(const edge of [0,lineEnd])for(let i=0;i<5;i++){
   const a=i*noseShift/5+.009,b=(i+1)*noseShift/5-.009;
   block(neckLine,edge-.06,edge+.065,a,b,lerp(footing,towerY-.22,j/rings),lerp(footing,towerY-.22,(j+1)/rings)-.025,stone,.86+jitter(i*11+j)*.17);
  }
 }
 for(let i=0;i<sides;i++){
  const a=Math.PI*i/sides,b=Math.PI*(i+1)/sides,pts=[drum(a,radiusT+.045),drum(b,radiusT+.045),drum(b,radiusT-.65),drum(a,radiusT-.65)];
  masonry(batch,core,pts.map(p=>vertex(p,towerY-.27)),pts.map((p,j)=>vertex(p,towerY+.18*jitter((j===1||j===2)?i+1:i))),.94);
 }
 // Close the sliver at the north junction where the historic curtain and
 // the curved tower meet. Keep the repair inside the shoulder, below the
 // crest; this is a mesh joint, not a reconstruction of individual stones.
 block(neckLine,-.135,.045,-.20,.045,towerY-2.10,towerY-.29,key('refectorio-junta-norte','east-masonry'),.93);
 const ret=axis(...towerReturn.map(ll=>project(...ll)));
 buildRefectorioReturn({axis:ret,towerY,ground,cutBottom,block,key,qa,batch});
 // Small standing remains at the edges of the yard and the lower approach.
 for(const [index,trace] of centralTraces.entries())for(let i=1;i<trace.length;i++){
  const line=axis(project(...trace[i-1]),project(...trace[i])),n=Math.ceil(line.length/1.25);
  for(let j=0;j<n;j++){
   const lo=line.length*j/n,hi=line.length*(j+1)/n,w=index===0?.5:.36;
   const crown=p=>ground(p)+(.32+jitter(j+index)*.24)*(index===3?.62:1);
   const stoneKey=key('refectorio-patio','forum-stone'),tint=.88+jitter(j)*.12;
   if(index===3&&(detail==='full'||detail==='low')) {
    buildMonedaWestTrace({line,lo,hi,block,key:stoneKey,cutBottom,ground,crown,tint,seed:i*900+j});
   } else block(line,lo,hi,-w,w,cutBottom,crown,stoneKey,tint,.09);
  }
 }
 function rubble(ll,radX,radZ,count,kind){
  const p=project(...ll);
  for(let i=0;i<count;i++){
   const phi=i*2.4,r=Math.sqrt((i+.5)/count),x=p.x+radX*r*Math.cos(phi),z=p.z+radZ*r*Math.sin(phi),y=heightAt(x,z);
   const dx=.15+.38*jitter(i*7),dz=.13+.3*jitter(i+77),h=.09+.20*jitter(i+20),points=[];
   for(let j=0;j<6;j++){const t=j*Math.PI/3+i*.7,f=.74+.26*jitter(i*9+j);points.push({x:x+dx*f*Math.cos(t),z:z+dz*f*Math.sin(t)});}
   masonry(batch,key('refectorio-patio',kind),points.map(q=>vertex(q,Math.min(y,ground(q))-.12)),points.map((q,j)=>[lerp(q.x,x,.23),ground(q)+h*(.7+.3*jitter(j+i)),lerp(q.z,z,.23)]),.76+.25*jitter(i+31));
  }
 }
 buildRefectorioAcopio({project,heightAt,qa,part:(id,kind,base,cap,tint)=>masonry(batch,key(id,kind,'modern'),base,cap,tint),surface:(id,kind,p,tint)=>batch.raw(key(id,kind,'modern'),p,tint)});
 rubble([-.278735,39.675730],2.1,3.1,full?23:9,'east-rock');
 // Exposed southern limestone follows the fall line. Thin ledges use the
 // digital terrain at every vertex so the outer slope remains continuous.
 const rockLine=axis(project(-.27849,39.675483),project(-.278255,39.675535));
 for(let i=0;i<13;i++){
  const a=jitter(i*7)*rockLine.length*.78,v=(i%4)*1.14;
  block(rockLine,a,a+2.4+jitter(i)*3,v,v+.45+jitter(i+30)*.65,cutBottom,p=>ground(p)+.14+.12*jitter(i),key('refectorio-patio','east-rock'),.81+jitter(i+8)*.14,.19);
 }
 // FORTMED 2020, fig. 8 (2019 survey): uneven masonry on a broken
 // natural escarpment. Changes of crest follow the measured plan bends.
 const perimeter=southCurtain.map(ll=>project(...ll));
 // Existing curtain next to the stone yard. Heights trace each masonry
 // shoulder, not the higher perpendicular return at the west corner.
 const southCrest={
  2:[[0,150.25],[.38,149.92],[.70,149.2],[1,148.5]],
  3:[[0,148.5],[1,148.44]],
  4:[[0,148.44],[.53,148.44],[.79,145.82],[1,145.65]],
  5:[[0,145.65],[.42,146.52],[.68,147.2],[1,147.39]],
  // Short LiDAR-constrained shoulder above the distinct lower eastern return.
  6:[[0,147.39],[.25,147.93],[.55,148.12],[.82,148.15],[1,148.03]]
 };
 for(let i=1;i<perimeter.length;i++){
  const ledge=axis(perimeter[i-1],perimeter[i]),n=Math.ceil(ledge.length/1.65);
  const headAt=u=>{
   const raw=Math.max(ground(ledge.point(u,-.92)),ground(ledge.point(u,0)))+1.38+(.5+.36*Math.sin(i*2.2))+.085*Math.sin(u*1.7+i),line=southCrest[i];
   if(!line)return raw;
   const t=Math.max(0,Math.min(1,u/ledge.length)),j=Math.max(1,line.findIndex(([q])=>q>=t));
   const [q0,h0]=line[j-1],[q1,h1]=line[j],target=lerp(h0,h1,(t-q0)/(q1-q0));
   const f=Math.min(1,i===2?u/1.45:1);
   return raw+f*f*(3-2*f)*(target-raw);
  };
  // The upper edge bends into the courtyard before dropping to the next
  // wall. Keep the existing rock and footing; do not extend the crest
  // into the higher return running across it.
  const fold=i===7?[[0,0,148.03],[.15,.42,147.82],[.28,1.08,147.61],[.41,1.92,146.58],
   [.55,1.73,146.35],[.70,.99,146.32],[.80,.58,146.04],[.90,.39,145.01],[1,0,headAt(ledge.length)]]:null;
  for(let j=0;j<n;j++){
   const a=j*ledge.length/n,b=(j+1)*ledge.length/n;
   if(!fold)block(ledge,a,b,-.89,.93,cutBottom,(_,u)=>headAt(u),key('refectorio-sur','gate-stone'),.84+jitter(i*8+j)*.13,.22);
   const v=.83+jitter(i+j)*.43;
   block(ledge,a,b,v,v+.84,cutBottom,q=>ground(q)+.27+.21*jitter(i+j*2),key('refectorio-sur','east-rock'),.86+jitter(j)*.12,.34);
  }
  if(fold)for(let k=1;k<fold.length;k++){
   const pts=[fold[k-1],fold[k],fold[k],fold[k-1]],sides=[-.89,-.89,.93,.93];
   const toe=pts.map(([t],j)=>{const p=ledge.point(t*ledge.length,sides[j]+Math.sign(sides[j])*.22);return vertex(p,cutBottom(p,t*ledge.length,sides[j]));});
   const crest=pts.map(([t,v,y],j)=>vertex(ledge.point(t*ledge.length,sides[j]-v),y));
   masonry(batch,key('refectorio-sur','gate-stone'),toe,crest,.84+jitter(i*8+k-1)*.13);
  }
 }
 const scrub=key('refectorio-patio','east-scrub'),twigs=key('refectorio-patio','wood');
 for(const [lon,lat,r] of [[-.278644,39.675734,.86],[-.278674,39.675721,.54],[-.278537,39.675640,.43],[-.278298,39.675839,.39],[-.278215,39.675693,.46]]){
  const q=project(lon,lat),h=ground(q);
  batch.cylinder(twigs,q.x,h+.24*r,q.z,.075*r,.10*r,.51*r,.73,5);
  for(let i=0;i<4;i++){
   const t=i*2.40,mid={x:q.x+Math.cos(t)*r*.32,z:q.z+Math.sin(t)*r*.32},ring=[];
   for(let j=0;j<6;j++){const a=j*Math.PI/3+t;ring.push({x:mid.x+Math.cos(a)*r*.53,z:mid.z+Math.sin(a)*r*.48});}
   masonry(batch,scrub,ring.map(p=>[p.x,h+.23*r,p.z]),ring.map(p=>[lerp(p.x,mid.x,.53),h+(.70+.20*jitter(i))*r,lerp(p.z,mid.z,.53)]),.70+jitter(i)*.14);
  }
 }
 qa.refectorio={towerY,footing,towerCenter:towerFocus,wallSlots:slots,merlons:tiers*5,stepFlights:tiers-1,gateBase:base,gateHead:head,gateAxis:gateLine,gateDepth:depth,gateWidth:gate.width,terraceTraces:centralTraces.length};
}

// Subdivide the long surviving range and the shorter head wing. Both follow
// the mapped notches. The roof gradient is intentionally shallow (PNOA).
export function buildRefectorioHouse({THREE,batch,keyFor,project,heightAt,building,detail}){
 const poly=building.coordinates.slice(0,-1).map(ll=>project(...ll));
 const k=kind=>keyFor('san-fernando','refectorio-nave','unknown',kind);
 const ax=axis(poly[0],poly[1]),width=ax.length;
 const uz=p=>{
  const e=ax.point(1,0),n=ax.point(0,1);
  return [(p.x-poly[0].x)*(e.x-poly[0].x)+(p.z-poly[0].z)*(e.z-poly[0].z),
          (p.x-poly[0].x)*(n.x-poly[0].x)+(p.z-poly[0].z)*(n.z-poly[0].z)];
 };
 const plan=poly.map(uz);
 const floor=Math.max(...poly.map(p=>heightAt(p.x,p.z)))+.06;
 const roof=p=>{const [u,v]=uz(p);return floor+2.72+u*.016+v*.006;};
 const center=poly.reduce((c,p)=>({x:c.x+p.x/poly.length,z:c.z+p.z/poly.length}),{x:0,z:0});
 function quad(k,p,t){const pts=[...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]];batch.raw(k,pts,t);}
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],line=axis(a,b),n=Math.max(1,Math.ceil(line.length/3.25));
  for(let j=0;j<n;j++){
   const u0=line.length*j/n,u1=line.length*(j+1)/n;
   const A=line.point(u0,0),B=line.point(u1,0),ya=roof(A),yb=roof(B);
   const y0=Math.min(floor-.12,heightAt(A.x,A.z)-.27),y1=Math.min(floor-.12,heightAt(B.x,B.z)-.27);
   const insideSide=line.point(0,1);
   const inside=((insideSide.x-a.x)*(center.x-a.x)+(insideSide.z-a.z)*(center.z-a.z)>0)?1:-1;
   const outline=[A,B,line.point(u1,.22*inside),line.point(u0,.22*inside)];
   masonry(batch,k('gallery-wall'),outline.map((p,j)=>[p.x,j===0||j===3?y0:y1,p.z]),outline.map((p,j)=>[p.x,j===0||j===3?ya:yb,p.z]),.93);
   if(detail==='full'&&line.length>9&&j>0&&j<n-1&&i!==0){
    const m=(u0+u1)/2,w=.52,p1=line.point(m-w,-.035*inside),p2=line.point(m+w,-.035*inside);
    const face=[[p1.x,floor+.72,p1.z],[p2.x,floor+.72,p2.z],[p2.x,floor+1.99,p2.z],[p1.x,floor+1.99,p1.z]];
    quad(k('east-recess'),inside===1?face:face.reverse(),.76);
   }
  }
 }
 const tris=THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p.x,p.z)),[]);
 const mesh=[];
 for(const t of tris){
  const points=t.map(i=>poly[i]);
  const [a,b,c]=points;if((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)>0)points.reverse();
  mesh.push(...points.flatMap(p=>[p.x,roof(p)+.05,p.z]));
 }
 batch.raw(k('east-render'),mesh,.82);
 // Parallel bands on the upper surface are visible in the aerial image.
 const segments=plan.map((p,i)=>[p,plan[(i+1)%plan.length]]);
 if(detail==='full')for(let u=.72;u<width-.28;u+=.94){
  const hits=segments.filter(([a,b])=>(a[0]<=u&&b[0]>u)||(b[0]<=u&&a[0]>u)).map(([a,b])=>lerp(a[1],b[1],(u-a[0])/(b[0]-a[0]))).sort((a,b)=>a-b);
  for(let j=0;j+1<hits.length;j+=2){
   const lo=hits[j]+.16,hi=hits[j+1]-.16;
   if(hi<lo+.3)continue;
   // Narrow seams on the eaves only. Avoid interpolating across the L return.
   for(const v of [lo,hi]){
    const p=ax.point(u,v),q=ax.point(u,lerp(v,v===lo?hi:lo,.08)),edge=ax.point(u+.032,v);
    const ring=[p,q,{x:q.x+edge.x-p.x,z:q.z+edge.z-p.z},edge];
    masonry(batch,k('east-render'),ring.map(a=>[a.x,roof(a)+.045,a.z]),ring.map(a=>[a.x,roof(a)+.073,a.z]),.75);
   }
  }
 }
 return {id:building.id,component:'refectorio-nave',base:floor,top:Math.max(...poly.map(roof))+.08,eaveHeight:floor+2.72,terrainMaximum:floor-.06,period:'unknown',roof:{type:'shallow',source:'pnoa-refectorio'},polygon:poly};
}
