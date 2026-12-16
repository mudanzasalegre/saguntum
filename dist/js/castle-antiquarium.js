import {appendAntiquariumFloorJoint} from './antiquarium-floor-joint.js';
import {ANTIQUARIUM_SOFFIT,appendAntiquariumSoffit} from './antiquarium-soffit.js';
import {appendAntiquariumWindowTimber} from './antiquarium-window-timber.js';
import {ANTIQUARIUM_JAMB_FINISH,refineAntiquariumInsideWall} from './antiquarium-plaza-fabric.js';
import * as THREE from '../assets/vendor/three.core.js';
import {ANTIQUARIUM_REAR_FABRIC,appendAntiquariumRearFaces} from './antiquarium-rear-fabric.js';
import {appendAntiquariumPendantLamps} from './antiquarium-pendant-lamps.js';
import {appendAntiquariumEaveTiles} from './antiquarium-eave-tiles.js';
import {finishAntiquariumEnd} from './antiquarium-end-finish.js';
import {antiquariumWallFront} from './antiquarium-facade-band.js';
// Present-day lapidarium on OSM way 180732338. The skew at each end is
// measured from the same footprint as the surrounding castle. Heights and
// display positions are photographic estimates; sources are in castle-visit.
import {buildAntiquariumCollection} from './antiquarium-collection.js';
import {buildAntiquariumEntrance,buildAntiquariumPlaques} from './antiquarium-entrance.js';
import {buildAntiquariumInteriorTimber} from './antiquarium-interior-timber.js';
import {inscriptionTexture} from './antiquarium-inscription.js';

const region='san-fernando';
const mix=(a,b,t)=>a+(b-a)*t;
const bound=(x,a,b)=>Math.max(a,Math.min(x,b));
export const antiquariumViews=['antiquarium','antiquarium-sala','antiquarium-tumulos'];

export function buildAntiquarium({batch,keyFor,project,heightAt,poly,detail}){
  const west=project(-.2792406,39.6755293), east=project(-.2787769,39.6756389);
  const length=Math.hypot(east.x-west.x,east.z-west.z);
  const tx=(east.x-west.x)/length,tz=(east.z-west.z)/length,nx=-tz,nz=tx;
  const yaw=-Math.atan2(tz,tx);
  const axes=p=>[(p.x-west.x)*tx+(p.z-west.z)*tz,(p.x-west.x)*nx+(p.z-west.z)*nz];
  const [westSkew,westDepth]=axes(project(-.2792183,39.6754852));
  const [eastBack,eastDepth]=axes(project(-.2787338,39.6755786));
  const depth=u=>mix(westDepth,eastDepth,bound(u/length,0,1));
  const skew=u=>mix(westSkew,eastBack-length,bound(u/length,0,1));
  const world=(u,v)=>{
    const along=u+skew(u)*Math.max(0,v)/depth(u);
    return {x:west.x+tx*along+nx*v,z:west.z+tz*along+nz*v};
  };
  const terrain=(u,v)=>{const p=world(u,v);return heightAt(p.x,p.z);};
  let floor=-Infinity;
  for(let i=0;i<=28;i++)for(let j=0;j<=4;j++){
    const u=i/28*length;floor=Math.max(floor,terrain(u,j/4*depth(u)));
  }
  floor+=.13;
  const point=([u,y,v])=>{const p=world(u,v);return [p.x,floor+y,p.z];};
  let component='antiquarium';
  let artifactPeriod='ancient';
  const key=kind=>{
    const carved=component==='antiquarium-coleccion'&&kind==='worn-ashlar';
    const material=carved?'gallery-slab':kind==='east-masonry'?'gallery-wall':kind;
    return keyFor(region,component,carved?artifactPeriod:'modern',material);
  };
  const box=(kind,u,y,v,w,h,d,tint=1)=>{
    const p=world(u,v);batch.box(key(kind),p.x,floor+y,p.z,w,h,d,yaw,tint);
  };
  const cylinder=(kind,u,y,v,rt,rb,h,tint=1,sides=12)=>{
    const p=world(u,v);batch.cylinder(key(kind),p.x,floor+y,p.z,rt,rb,h,tint,sides);
  };
  const solid=(kind,vertices,faces,tint=1)=>{
    const coordinates=vertices.map(point);
    const triangles=[];
    for(const face of faces)for(let i=1;i+1<face.length;i++){
      const [a,b,c]=[coordinates[face[0]],coordinates[face[i]],coordinates[face[i+1]]];
      triangles.push(...a,...b,...c,...a,...c,...b);
    }
    batch.raw(key(kind),triangles,tint);
  };
  const sheet=(kind,a,b,c,d,tint=1)=>solid(kind,[a,b,c,d],[[0,1,2,3]],tint);
  const beam=(kind,a,b,width,thickness,tint=1)=>{
    // Sloping rafters run across the gallery, purlins along its length.
    const da=b[0]-a[0],dv=b[2]-a[2],span=Math.hypot(da,dv);
    if(span<.001)return;
    const du=-dv/span*width/2,dz=da/span*width/2;
    const vertices=[a,b].flatMap(([u,y,v])=>[[u-du,y-thickness,v-dz],[u+du,y-thickness,v+dz],[u+du,y,v+dz],[u-du,y,v-dz]]);
    solid(kind,vertices,[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],tint);
  };
  const frontEave=3.52,roofY=v=>frontEave+.30*v;
  const frontPanel=antiquariumWallFront({batch,box,key,world,floor,tx,tz,frontEave});
  // The interior floor is level. The continuous plinth meets the descending
  // terrain beneath the wall instead of leaving a visible gap at the ends.
  // Vertex shading follows the two banks of displays and the side windows.
  // It gives the polished floor its indoor light gradient even on phones
  // where dynamic shadow maps are disabled.
  const floorKey=key('gallery-floor');
  const vertex=(u,t)=>{
    const v=t*depth(u),edge=Math.min(v,depth(u)-v);
    // Graphite floor with subdued daylight around the existing end windows.
    // These are broad diffuse gradients, not painted copies of a photo or reflections.
    const diffuse=Math.exp(-((u/length-.115)**2)/.011)+.66*Math.exp(-((u/length-.89)**2)/.013);
    const aisle=Math.exp(-((t-.48)**2)/.049);
    const ambient=.73+.15*Math.min(1,edge/1.45)+.23*diffuse*aisle;
    return {xyz:point([u,0,v]),ambient};
  };
  for(let i=0;i<48;i++)for(let j=0;j<12;j++){
    const quad=[vertex(length*i/48,j/12),vertex(length*i/48,(j+1)/12),vertex(length*(i+1)/48,(j+1)/12),vertex(length*(i+1)/48,j/12)];
    const order=[0,1,2,0,2,3],ps=order.flatMap(k=>quad[k].xyz);
    batch.raw(floorKey,ps);const colors=batch.parts.get(floorKey).c;
    order.forEach((k,n)=>colors.fill(quad[k].ambient,colors.length-18+n*3,colors.length-15+n*3));
  }
  appendAntiquariumFloorJoint(batch,floorKey,point,length,depth);
  const corners=[[0,0],[length,0],[length,depth(length)],[0,depth(0)]];
  for(let i=0;i<4;i++){
    const [u,v]=corners[i],[u2,v2]=corners[(i+1)%4];
    sheet('east-masonry',[u,-4.7,v],[u2,-4.7,v2],[u2,-.012,v2],[u,-.012,v],.91);
  }
  const door=axes(project(-.2790687,39.6755699))[0];
  const openings=[.073,.19,.30,.475,.595,.708,.824,.939].map(t=>({u:t*length,w:.86,sill:.91,top:2.26}));
  openings.push({u:door,w:1.58,sill:0,top:2.38,door:true});openings.sort((a,b)=>a.u-b.u);
  let cursor=0;
  for(const aperture of openings){
    const {u,w,sill,top}=aperture,left=u-w/2,right=u+w/2;
    frontPanel((cursor+left)/2,left-cursor,0);
    refineAntiquariumInsideWall({batch,key,tx,tz,build:()=>box('east-masonry',u,sill/2,.19,w,sill,.38,.96)});
    frontPanel(u,w,top);
    for(const side of [-1,1]){
      const x=u+side*(w/2+.095);
      const build=()=>box('gate-brick',x,(top+sill)/2,.18,.19,top-sill,.42,.95);
      if(aperture.door)build();
      else refineAntiquariumInsideWall({batch,key,tx,tz,build,original:'gate-brick',finish:ANTIQUARIUM_JAMB_FINISH.key});
      for(let y=sill+.09;y<top-.025;y+=.108)box('mortar',x,y,-.037,.18,.009,.012,0.90);
    }
    const lintel=()=>box('worn-ashlar',u,top+.155,.14,w+.55,.31,.46,.93);
    // Only the flat face seen from the plaza reads as a single fine-grained slab.
    // Reuse the partition helper with the opposite normal, leaving the soffit as drawn.
    if(aperture.door)refineAntiquariumInsideWall({batch,key,tx:-tx,tz:-tz,build:lintel,original:'worn-ashlar',finish:'gallery-lintel-face'});
    else lintel();
    if(sill)box('ashlar',u,sill-.035,.14,w+.19,.07,.45,.87);
    if(aperture.door){
      // Keep the virtual threshold free. The local joinery follows the documented detail.
      buildAntiquariumEntrance({box,solid,u,w,top});
    }else{
      for(const x of [-.32,-.16,0,.16,.32])box('iron',u+x,(sill+top)/2,.075,.023,top-sill,.025);
      for(const y of [sill+.18,sill+.70,top-.12])box('iron',u,y,.073,w,.027,.027);
      appendAntiquariumWindowTimber(box,u,w,sill,top);
    }
    cursor=right;
  }
  frontPanel((cursor+length)/2,length-cursor,0);
  buildAntiquariumPlaques({box,u:door});
  // Flat end walls have barred openings. The western end also meets the
  // former barrack. Behind the exhibits is the inside of the southern curtain.
  for(const u of [0,length]){
    const width=depth(u),v0=width*.5-.62,v1=v0+1.24;
    for(const [a,b,lo,hi] of [[0,v0,0,null],[v1,width,0,null],[v0,v1,0,.9],[v0,v1,2.35,null]]){
      const x=u===0?u+.10:u-.10;
      sheet('east-masonry',[x,lo,a],[x,lo,b],[x,hi??roofY(b),b],[x,hi??roofY(a),a]);
    }
    finishAntiquariumEnd({sheet,u,length,v0,v1,width});
    for(let v=v0;v<=v1+.001;v+=.155)box('iron',u,1.62,v,.065,1.43,.023);
    for(const y of [1.06,1.54,2.11])box('iron',u,y,(v0+v1)/2,.065,.025,v1-v0);
    for(const v of [v0-.11,v1+.11])box('gate-brick',u,1.64,v,.32,1.56,.22,.88);
    box('worn-ashlar',u,2.45,(v0+v1)/2,.34,.20,1.64);
    box('ashlar',u,.89,(v0+v1)/2,.36,.12,1.55,.89);
  }
  appendAntiquariumRearFaces({THREE,batch,insideKey:key(ANTIQUARIUM_REAR_FABRIC.key),outsideKey:key('east-masonry'),point,length,depth,roofY});

  const left=-.20,right=length+.18,backL=depth(left)+.06,backR=depth(right)+.06,edge=-.42;
  sheet('tile',[left,roofY(edge)+.12,edge],[right,roofY(edge)+.12,edge],[right,roofY(backR)+.12,backR],[left,roofY(backL)+.12,backL]);
  appendAntiquariumSoffit({THREE,batch,insideKey:key(ANTIQUARIUM_SOFFIT.key),upperKey:key('gallery-timber'),point,
    corners:[[left,roofY(edge),edge],[right,roofY(edge),edge],[right,roofY(backR),backR],[left,roofY(backL),backL]]});
  beam('gallery-timber',[left,roofY(edge)+.10,edge],[right,roofY(edge)+.10,edge],.13,.18);
  box('iron',length/2,roofY(edge)+.085,edge-.065,length+.47,.105,.12,.89);
  for(const u of [length*.16,length*.65,.985*length])cylinder('iron',u,1.50,-.18,.047,.047,3,.84,8);
  appendAntiquariumEaveTiles({beam,solid,left,right,length,edge,roofY,depth,rounded:detail==='full'});
  for(let i=0;i<=27;i++){
    const u=mix(.16,length-.16,i/27),d=depth(u);
    beam('gallery-timber',[u,roofY(-.44)-.015,-.44],[u,roofY(d)-.015,d],i%3===0?.18:.09,i%3===0?.22:.12,.88+(i%3)*.04);
  }
  for(const t of [.20,.53,.83]){
    const v0=depth(0)*t,v1=depth(length)*t;
    beam('gallery-timber',[0,roofY(v0)-.19,v0],[length,roofY(v1)-.19,v1],.14,.15,.85);
  }
  buildAntiquariumInteriorTimber({box,beam,length,depth,roofY});
  // Painted round arch photographed between the vestibule and display hall.
  const archU=length*.095,archWidth=depth(archU),radius=archWidth*.37,mid=archWidth*.5,spring=1.55;
  for(const [a,b] of [[0,mid-radius],[mid+radius,archWidth]]){
    // The painted wall stops at the exposed, low rubble plinth seen in photo 641.
    const plinth=.44;
    sheet('east-masonry',[archU,0,a],[archU,0,b],[archU,plinth,b],[archU,plinth,a],.91);
    sheet('gallery-arch-render',[archU,plinth,a],[archU,plinth,b],[archU,roofY(b),b],[archU,roofY(a),a]);
  }
  for(let j=0;j<20;j++){
    const section=k=>{const angle=Math.PI*k/20;return [spring+Math.sin(angle)*radius,mid-radius*Math.cos(angle)];};
    const [ya,va]=section(j),[yb,vb]=section(j+1);
    for(const u of [archU,archU+.28])sheet('gallery-arch-render',[u,ya,va],[u,yb,vb],[u,roofY(vb),vb],[u,roofY(va),va],.98);
    sheet('gallery-arch-render',[archU,ya,va],[archU+.28,ya,va],[archU+.28,yb,vb],[archU,yb,vb],.90);
  }
  for(const v of [mid-radius,mid+radius])sheet('gallery-arch-render',[archU,0,v],[archU+.28,0,v],[archU+.28,spring,v],[archU,spring,v],.92);
  for(const t of [.19,.28,.46,.53,.65,.76,.84]){
    const u=t*length;
    box('gallery-green',u,1.05,.45,1.48,1.96,.08,.89+(u%3)*.035);
    box('sign-cream',u,1.26,.496,1.08,1.11,.012,.93);
    box('panel-clay',u,1.59,.504,.62,.026,.012);
    for(let j=0;j<6;j++)box('gallery-green',u,1.46-j*.065,.504,.79-(j%3)*.08,.012,.013);
  }
  appendAntiquariumPendantLamps({cylinder,box,length,depth,roofY});

  component='antiquarium-coleccion';
  const exhibits=buildAntiquariumCollection({box,solid,cylinder,length,widthAt:depth,detail,setPeriod:p=>{artifactPeriod=p;}});
  component='antiquarium-plaza';
  // Broad gravel margin fades down to the surveyed plaza. A connected second
  // band of compacted earth leaves the cartographic approach readable.
  function ribbon(us,rows,at,kind){
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<us.length-1;i++){
      const a=us[i],b=us[i+1],v0=rows[j],v1=rows[j+1];
      sheet(kind,[a,at(a,v0),v0],[b,at(b,v0),v0],[b,at(b,v1),v1],[a,at(a,v1),v1],.96);
    }
  }
  const us=Array.from({length:37},(_,i)=>mix(-.4,length+.3,i/36));
  const apron=(u,v)=>mix(.012,terrain(u,v)-floor+.165,bound((-v-.4)/4.2,0,1));
  ribbon(us,[-4.7,-3.4,-2.0,-.78,-.36,.01],apron,'forum-gravel');
  const step=(u,v)=>terrain(u,v)-floor+.063;
  // Surveyed interior plaza, tapering to the walls at the eastern end.
  // The mapped footpath sits just above the compacted earth. The foreground
  // is sampled from the terrain every ~1.4 m instead of a suspended plate.
  const sections=[[-35,-17,-8],[-25,-24,-6.8],[-8,-25.2,-5.4],[-.5,-25.2,-4.76],[17,-24,-4.76],[34,-15.6,-4.76],[41.5,-10,-4.76],[47,-6,-3.6]];
  for(let k=1;k<sections.length;k++){
    const [a,n0,s0]=sections[k-1],[b,n1,s1]=sections[k],count=Math.ceil((b-a)/1.4);
    for(let i=0;i<count;i++)for(let j=0;j<14;j++){
      const sample=(a0,b0)=>{const t=(i+a0)/count,u=mix(a,b,t),v=mix(mix(n0,n1,t),mix(s0,s1,t),(j+b0)/14);return [u,terrain(u,v)-floor+.040,v];};
      sheet('gallery-ground',sample(0,0),sample(1,0),sample(1,1),sample(0,1),.93+.035*Math.sin((i+k*8)*.38+j*.4));
    }
  }
  // Irregular rock outcrops surround the main gravel route in the orthoimage.
  // Keep the central footpath unobstructed and avoid inventing ancient buildings.
  for(const [u,v,w,d] of [[-12,-14,2.7,1.05],[-16,-15,1.6,.8],[26,-12.5,1.5,.56],[30,-11.3,1.2,.65],[32,-9.8,1.9,.68],[38,-14,1.0,.66],[45,-8.5,1.7,.94],[-4,-9,1.4,.72]]){
    const footprint=[[-.5,-.21],[-.19,-.49],[.36,-.35],[.5,.06],[.18,.44],[-.38,.32]];
    const vertices=footprint.map(([a,b])=>[u+a*w,step(u+a*w,v+b*d),v+b*d]);
    vertices.push([u,step(u,v)+d*.29,v]);
    solid('east-rock',vertices,footprint.map((_,i)=>[i,(i+1)%footprint.length,6]),.87);
  }
  const fu=door+3.2,fv=-1.48,fy=apron(fu,fv)+.095;
  // Perales (ARSE 50, 2016), blocks from Padre MoratÃ³ documented by the door.
  const longU=fu+1.2;
  box('blue-limestone',longU,fy+.21,fv,2.24,.42,.62,.90);
  for(let i=0;i<4;i++)box('cut-groove',longU,fy+.422,fv-.204+i*.13,2.14,.006,.032,.87);
  for(let i=0;i<3;i++)box('cut-groove',longU,fy+.10+i*.105,fv-.312,2.14,.026,.01,.87);
  for(let i=0;i<6;i++)box('gallery-timber',longU-1.02+i*.41,fy-.046,fv,.28,.085,.74,.84);
  const pu=fu+3.02,py=apron(pu,fv)+.075;box('gallery-timber',pu,py-.038,fv,.86,.076,.67,.88);box('blue-limestone',pu,py+.25,fv,.73,.50,.56,.98);
  for(const h of [.085,.36])box('blue-limestone',pu,py+h,fv,.76,.08,.595,1.08);

  // The documented sign stands on two posts near the gravel route. Its
  // location along the path is approximate; the approach remains clear.
  const signU=door+5.5,signV=-17.5,signY=terrain(signU,signV)-floor;
  for(const shift of [-.43,.43])box('iron',signU+shift,signY+.84,signV,.05,1.68,.05);
  box('sign-cream',signU,signY+1.53,signV,1.22,.72,.057,.86);
  box('sign-blue',signU,signY+1.77,signV-.033,1.18,.17,.016,.94);
  const wallTop=3.23;
  // Adjoining unroofed bay, OSM way 733219598. Openings are visible from the
  // plaza; the short secondary shelter is identifiable in the PNOA orthophoto.
  const annexV=u=>mix(-4.0,-.48,bound((u+36.4)/36.4,0,1));
  const annex=(a,b,bottom,top)=>{
    const av=annexV(a),bv=annexV(b);
    for(const offset of [-.22,.22])sheet('east-masonry',[a,bottom,av+offset],[b,bottom,bv+offset],[b,top,bv+offset],[a,top,av+offset],.83);
    sheet('worn-ashlar',[a,top,av-.22],[b,top,bv-.22],[b,top,bv+.22],[a,top,av+.22],.78);
    for(const [u,v] of [[a,av],[b,bv]])sheet('east-masonry',[u,bottom,v-.22],[u,bottom,v+.22],[u,top,v+.22],[u,top,v-.22],.82);
  };
  let previous=-36.4;
  for(const [u,w] of [[-31,1.4],[-24.5,1.6],[-18.4,1.5],[-12.5,1.5],[-6.5,1.5]]){
    annex(previous,u-w/2,-3,wallTop);annex(u-w/2,u+w/2,-3,.65);annex(u-w/2,u+w/2,2.14,wallTop);previous=u+w/2;
  }
  annex(previous,0,-3,wallTop);
  sheet('east-masonry',[-36.4,-3,-4],[-37,-3,2.6],[-37,wallTop,2.6],[-36.4,wallTop,-4],.85);
  // Separate lean-to in the open western annex, rather than a continuation
  // of the historic tiled roof. ICV 2024/25 fixes the exposed plan and six
  // pale strips; the newer CNIG MDS gives the two visible eave levels.
  const roofCorners=[[-0.27952606,39.67547195],[-0.27931042,39.67550969],[-0.27930083,39.67548397],[-0.27951938,39.67544594]].map(p=>project(...p));
  const roofPos=(u,v)=>{
    const xy=k=>mix(mix(roofCorners[0][k],roofCorners[1][k],u),mix(roofCorners[3][k],roofCorners[2][k],u),v);
    return [xy('x'),mix(142.44,142.89,v),xy('z')];
  };
  const roofBands=[.075,.127,.218,.268,.373,.432,.517,.579,.681,.744,.836,.895];
  const roofCuts=[0,...roofBands,1];
  for(let i=1;i<roofCuts.length;i++){
    const a=roofCuts[i-1],b=roofCuts[i];
    const p=[roofPos(a,0),roofPos(b,0),roofPos(b,1),roofPos(a,1)];
    const order=[0,1,2,0,2,3,2,1,0,3,2,0];
    batch.raw(key(i%2===0?'shelter-grey':'shelter-oxide'),order.flatMap(j=>p[j]),i%2===0?1.12:.96);
  }
  // East cell: only the two low orthophoto traces not already represented by
  // the mapped rampart. The round tower and rear curtain use the castle pass.
  const eastA=project(-.278715,39.67562),eastB=project(-.278587,39.675633);
  const eastC=project(-.278544,39.675533);
  for(const [a,b] of [[eastA,eastB],[eastB,eastC]]){
    const l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(l/1.3);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=mix(a.x,b.x,t),z=mix(a.z,b.z,t);
      batch.box(key('east-masonry'),x,heightAt(x,z)+.21,z,l/n+.015,.98,.62,-Math.atan2(b.z-a.z,b.x-a.x),.86+(i%3)*.035);
    }
  }
  // Exposed limestone and scattered low scrub at the tower foot, as seen
  // across the eastern end of the plaza. Keep the cleared approach open.
  for(const [u,v,r] of [[52,-3.9,.85],[53.1,-3.1,.78],[51,-3.3,.62],[52.5,-.9,.95],[48,-3.0,.53],[50,-.2,.84],[49,1.2,.68],[54,-5.5,.62],[45.6,-1.2,.38],[-14,-17.6,.35],[-12.8,-16.9,.29]]){
    const y=terrain(u,v)-floor,ring=Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7,size=r*(.85+.16*Math.cos(i*4+u));
      return [u+Math.cos(a)*size,y-.12,v+Math.sin(a)*size*.77];
    });
    const head=ring.map(([x,,z],i)=>[mix(x,u,.29),y+r*(.2+.12*Math.sin(i*2.8+v)),mix(z,v,.31)]);
    const sides=ring.map((_,i)=>[i,(i+1)%7,(i+1)%7+7,i+7]);sides.push([7,8,9,10,11,12,13]);
    solid('east-rock',[...ring,...head],sides,.81);
    if(r<.7)for(let i=0;i<5;i++){
      const a=2.39*i,u0=u+r+Math.cos(a)*.16,v0=v+Math.sin(a)*.12,gy=terrain(u0,v0)-floor;
      const vertices=[[u0-.18,gy-.04,v0-.08],[u0+.17,gy-.04,v0-.12],[u0+.14,gy-.03,v0+.12],[u0-.13,gy-.05,v0+.12],[u0+.04,gy+.16+i*.018,v0]];
      solid('east-scrub',vertices,[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],.78+i*.035);
    }
  }
  const center=u=>depth(u)*.33;
  const funeral=exhibits.find(h=>h.id==='tumulos-hebreos');

  const view=(eye,target,close,fov,interior=false)=>({eye:point(eye),target:point(target),near:point(close),fov,interior});
  const fyView=funeral.y+.10, fvView=funeral.v,fuView=funeral.u;
  const views={
    antiquarium:view([door-15,6.5,-25],[door+4,1.68,.15],[door-6,2.17,-9],52),
    'antiquarium-sala':view([length*.039,1.74,depth(length*.039)*.53],[length*.45,1.10,depth(length*.45)*.54],[length*.22,1.65,center(length*.22)],61,true),
    'antiquarium-tumulos':view([fuView-6.0,1.85,center(fuView-6)],[fuView,fyView,fvView],[fuView-3.95,1.58,center(fuView-3.95)],57,true)
  };

  const plaque=exhibits.find(h=>h.id==='aemilius-veranus');
  views['antiquarium-sala'].nearTarget=point([plaque.u,plaque.y,plaque.v]);
  views['antiquarium-sala'].near=point([plaque.u-.15,plaque.y+.34,plaque.v-1.75]);
  return {views,point,exhibits,length,floor,door,depth,world,roofY,poly};
}

export function attachInscription(THREE,group,resources,id,face){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(face.flat(),3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));
  g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
  const texture=inscriptionTexture(THREE,id);
  const material=new THREE.MeshStandardMaterial({map:texture,color:0xffffff,alphaTest:.4,side:THREE.DoubleSide,roughness:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new THREE.Mesh(g,material);mesh.name='Antiquarium Â· '+id;
  mesh.userData={regionId:region,component:'antiquarium-coleccion',materialKind:'inscription-photo',period:'ancient',castleFabric:true,baseColor:material.color.clone(),baseMap:texture};
  mesh.receiveShadow=true;group.add(mesh);resources.textures.push(texture);resources.materials.push(material);
}
