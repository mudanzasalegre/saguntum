// The open-air western threshold at Plaza de Armas (not the restored
// access by the visitors' centre). Plan from ICV 2025, relative rise
// interpreted from ICV 2015 DTM 1 m sheet 0668, front from dated photos.
export const ARMAS_THRESHOLD={id:'acceso',regionId:'armas',coordinate:[-.277222,39.6759601],yaw:-1.61694156,width:3.3,height:2.75,depth:3.7,top:5.25,period:'modern',type:'open-sky'};
export const ARMAS_APPROACH=[
 [-.277375720684,39.675963560372,125.2466,1.02],
 [-.277340779659,39.675962740606,125.6065,1.14],
 [-.277303827496,39.675953766076,125.9912,1.37],
 [-.277265463102,39.675951064287,126.6329,1.62],
 [-.277239627509,39.675955863169,127.0749,1.58],
 [-.277222,39.6759601,127.2606,1.67],
 [-.277186508701,39.675972633678,127.7582,1.40],
 [-.277153861714,39.675972768521,128.2077,1.10]
];
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const smooth=t=>t*t*(3-2*t);
export function createArmasThresholdGrade(project,heightAt) {
 const pts=ARMAS_APPROACH.map(([x,z,y,w])=>({...project(x,z),y,w}));
 const lo=pts[0],hi=pts.at(-1),span=hi.x-lo.x;
 const rawLo=heightAt(lo.x,lo.z),rawHi=heightAt(hi.x,hi.z);
 const canGrade=span>15&&span<25&&Number.isFinite(rawLo)&&Number.isFinite(rawHi);
 // Each endpoint is preserved. The datum is adjusted gradually between them
 // so neither the source DTM nor the surrounding hill is changed.
 const west=rawLo-lo.y,east=rawHi-hi.y;
 const gate=project(...ARMAS_THRESHOLD.coordinate),c=Math.cos(ARMAS_THRESHOLD.yaw),s=Math.sin(ARMAS_THRESHOLD.yaw),planeX=gate.x+.51*s,planeZ=gate.z+.51*c;
 function originalSection(x){
  let i=1;while(i<pts.length-1&&x>pts[i].x)i++;
  const a=pts[i-1],b=pts[i],t=clamp((x-a.x)/(b.x-a.x),0,1);
  return {x,z:mix(a.z,b.z,t),w:mix(a.w,b.w,t),y:mix(a.y,b.y,t)+mix(west,east,clamp((x-lo.x)/span,0,1))};
 }
 // In the final metre the sill spans the axis of the closed leaves, not
 // the centreline of the bend. Blend only the width and horizontal axis:
 // the eight dated height samples remain the longitudinal reference.
 const localXs=[planeX-1.6,planeX-.55,planeX+.55,planeX+1.6];
 const cuts=[...new Set([...pts.map(p=>p.x),...localXs])].sort((a,b)=>a-b);
 const sections=cuts.map(x=>{
  const p=originalSection(x),fit=clamp((1.6-Math.abs(x-planeX))/1.05,0,1);
  return {...p,z:mix(p.z,planeZ,fit),w:mix(p.w,1.88,fit)};
 });
 const section=x=>{
  let i=1;while(i<sections.length-1&&x>sections[i].x)i++;
  const a=sections[i-1],b=sections[i],t=clamp((x-a.x)/(b.x-a.x),0,1);
  return {x,z:mix(a.z,b.z,t),w:mix(a.w,b.w,t),y:mix(a.y,b.y,t)};
 };
 const profile=(x,z)=>{
  if(!canGrade||x<=lo.x||x>=hi.x||z<lo.z-7||z>lo.z+7)return null;
  const mid=section(x),u=z-mid.z,w=mid.w;
  const edge=.95,dist=Math.max(0,Math.abs(u)-w);
  if(dist>=edge)return null;
  const delta=clamp(Math.min((x-lo.x)/1.8,(hi.x-x)/1.8,1),0,1);
  // A small crossfall is a display interpretation; its longitudinal profile
  // is the dated local DTM, not surveying or a claim of accessibility.
  const level=mid.y+u*.035;
  return {level,weight:smooth(delta)*(1-smooth(dist/edge)),u,w};
 };
 const grade=(x,z,raw)=>{const p=profile(x,z);return p?mix(raw,p.level,p.weight):raw;};
 return {grade,profile,points:pts,section,canGrade,planeX,sections};
}

export function buildArmasThreshold({batch,keyFor,gate:g,project,heightAt,qa,stats}) {
 const key=kind=>keyFor(g.regionId,g.id,g.period,kind);
 const c=Math.cos(g.yaw),s=Math.sin(g.yaw),half=g.width*.5;
 const world=(u,v)=>({x:g.x+u*c+v*s,z:g.z-u*s+v*c});
 const box=(kind,u,y,v,w,h,d,tint=1)=>{
  const p=world(u,v);batch.box(key(kind),p.x,y,p.z,w,h,d,g.yaw,tint);
 };
 const path=(u,v)=>{const p=world(u,v);return heightAt(p.x,p.z);};
 const v=.51,apron=project&&buildArmasApron({batch,keyFor,project,heightAt,qa});
 const plane=world(0,v),left=path(-half+.16,v),right=path(half-.16,v),mid=path(0,v);
 const foot=(apron?.floor(plane.x,plane.z)??(left+right+mid)/3)+.028;
 // Viewed from the western approach, north (negative u) is the low
 // pale shoulder; south (positive u) is the higher masonry return.
 for(const [sign,w,h,depth,kind] of [[-1,1.31,2.95,3.65,'east-render'],[1,1.58,5.25,3.8,'east-masonry']]){
  const u=sign*(half+w/2-.024);
  const bottom=Math.min(path(u,0),path(u,depth/2),path(u,-depth/2),foot)-.35,top=foot+h;
  box(kind,u,(bottom+top)/2,0,w,top-bottom,depth,sign>0?.95:1.04);
  if(sign<0)box('worn-ashlar',u,top+.043,0,w+.09,.086,depth+.07,.93);
  if(sign>0)for(let y=foot+.28,i=0;y<top-.16;y+=.38,i++)
    box(i%3===0?'brick':'east-masonry',half+.022,y,depth*.31,.11,.21+(i%3)*.035,.16,.9+(i%5)*.045);
 }
 const leaf=(g.width-.032)/2,y=foot+g.height/2;
 for(const sign of [-1,1]){
  const u=sign*(leaf/2+.006);
  box('armas-gate-oxide',u,y,v,leaf,g.height,.092,sign<0?.93:1);
  for(const du of [-leaf/2+.025,leaf/2-.025])box('armas-gate-rim',u+du,y,v+.052,.035,g.height-.058,.022,.78);
  for(const yy of [foot+.025,foot+g.height-.025])box('armas-gate-rim',u,yy,v+.052,leaf-.03,.042,.022,.85);
 }
 qa.portals.push({...g,openingBottom:foot,openingCrown:null,openToSky:true,leafTop:foot+g.height,leafPlane:v,documentedState:'photo-2025-not-current-access'});
 stats.gates.push({id:g.id,coordinates:g.coordinate,width:g.width,height:g.height,depth:g.depth,opening:false,openToSky:true,planConfidence:'mapped western threshold and dated photographs',elevationConfidence:'visual estimate; not a current accessibility claim'});
 return apron?.mask||null;
}
// Finely tessellated upper walk, just at the observed apron and threshold.
// The coarse terrain is clipped only inside this footprint. Tie both ends to
// the rendered relief; its shoulders meet the surviving flanks continuously.
function buildArmasApron({batch,keyFor,project,heightAt,qa}){
 const g=createArmasThresholdGrade(project,heightAt);if(!g.canGrade)return null;
 const pts=g.points,start=pts[1].x-.38,end=pts[6].x+.43;
 const stations=[start,...g.sections.map(p=>p.x).filter(x=>x>start&&x<end),start+1.20,end-1.20,end].sort((a,b)=>a-b);
 const blendAlong=x=>smooth(clamp(Math.min((x-start)/1.20,(end-x)/1.20,1),0,1));
 const shoulder=(x,sign)=>clamp(Math.min((x-start)/1.20,(end-x)/1.20,1),0,1)*(sign<0?1.52:1.41);
 const threshold=g.planeX;
 const floor=(x,z)=>{
   const p=g.section(x),u=z-p.z,edge=p.w-Math.abs(u);
   const full=smooth(clamp((1.45-Math.abs(x-threshold))/.70,0,1));
   const cross=Math.max(smooth(clamp(edge/.34,0,1)),full*smooth(clamp(edge/.105,0,1)));
   return mix(heightAt(x,z),p.y+u*.037,blendAlong(x)*cross)+.054;
 };
 const corners=stations.map(x=>g.section(x));
 const outline=[
   ...corners.map(p=>({x:p.x,z:p.z-p.w-shoulder(p.x,-1)})),
   ...corners.slice().reverse().map(p=>({x:p.x,z:p.z+p.w+shoulder(p.x,1)}))
 ];
 const content=[],edge=[],join=[];
 const top=(x,t)=>{
   const p=g.section(x),z=p.z+t*p.w;
   return [x,floor(x,z),z];
 };
 const face=(arr,a,b,c,d,reverse=false)=>arr.push(...(reverse?[a,b,c,a,c,d]:[a,c,b,a,d,c]).flat());
 const border=(x,s,t)=>{
   const p=g.section(x),a=p.z+s*p.w,b=a+s*shoulder(x,s),z=mix(a,b,t);
   // Tie the shoulders to the existing hill on the far edge. Do not copy
   // the coarse diagonal into the strip itself or build an unsupported shelf.
   const raster=mix(p.y+s*p.w*.037,heightAt(x,b),smooth(t));
   const h=mix(heightAt(x,z),raster,blendAlong(x)*(1-t*.26));
   return [x,t===0?floor(x,a):t===1?heightAt(x,b)+.025:h+.037,z];
 };
 for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i],n=Math.ceil((b-a)/.24);
   for(let j=0;j<n;j++){
    const x=mix(a,b,j/n),xx=mix(a,b,(j+1)/n);
    // Extra transverse nodes keep the interpolation at the graded
    // shoulder from pulling a coarse triangle into the leaf's footprint.
    const across=[-1,-.976,-.94,-.90,-.84,-.74,-.55,-.3,0,.3,.55,.74,.84,.90,.94,.976,1];
    for(let k=1;k<across.length;k++){
     const t=across[k-1],tt=across[k];
     face(content,top(x,t),top(xx,t),top(xx,tt),top(x,tt));
    }
    for(const sign of [-1,1]){
     if(shoulder(x,sign)>0.001||shoulder(xx,sign)>0.001)for(let k=0;k<5;k++){
       const t=k/5,tt=(k+1)/5;
       face(join,border(x,sign,t),border(xx,sign,t),border(xx,sign,tt),border(x,sign,tt),sign<0);
     }
     const j=border(x,sign,1),k=border(xx,sign,1),bump=p=>[p[0],p[1]-.17,p[2]];
     face(edge,j,k,bump(k),bump(j),sign<0);
    }
   }
 }
 batch.raw(keyFor('armas','armas-umbral-firme','modern','armas-paving'),content,.94);
 batch.raw(keyFor('armas','armas-umbral-encuentro','modern','forum-gravel'),join,.89);
 batch.raw(keyFor('armas','armas-umbral-borde','modern','east-masonry'),edge,.89);
 const mask={permanent:true,outline};
 qa.armasApron={start,end,length:end-start,outline,scope:'western approach band only'};
 return {floor,mask};
}

export function frameArmasThreshold({project,heightAt,gate,target,offset,near}){
 const a=project(-.277361,39.675962),b=project(-.277320,39.675958);
 target.set(gate.x,gate.leafTop-.96,gate.z);
 offset.splice(0,3,a.x-target.x,heightAt(a.x,a.z)+4.05-target.y,a.z-target.z);
 near.splice(0,3,b.x-target.x,heightAt(b.x,b.z)+3.6-target.y,b.z-target.z);
}
