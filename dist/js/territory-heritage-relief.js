import {ciudadelaRefinement} from './territory-heritage-ciudadela.js';
import {createUrbanSurface} from './urban-surface.js';
import {excavationOutline,excavationTriangles,triangleCut} from './polygon-excavation.js';

export function territorialCut(cut,frame){
 const {x,z}=cut.center,c=Math.cos(cut.yaw||0),s=Math.sin(cut.yaw||0),p=frame.world(x,z);
 const u=frame.world(x+c*cut.width/2,z-s*cut.width/2),v=frame.world(x+s*cut.depth/2,z+c*cut.depth/2);
 const ux=u.x-p.x,uz=u.z-p.z,vx=v.x-p.x,vz=v.z-p.z,det=ux*vz-uz*vx;
 return [p.x,p.z,vz/det,-vx/det,-uz/det,ux/det];
}

export function territorialWindow(cut,frame){
 const rect=territorialCut(cut,frame),outline=excavationOutline(cut);
 if(!outline.length)return rect;
 return {rect,outline:outline.map(p=>frame.world(p.x,p.z)),
  triangles:excavationTriangles(cut).map(t=>triangleCut(t,p=>frame.world(p.x,p.z))).filter(Boolean)};
}

export function reliefDelta(p,x,z,includeRefinement=true){
 const base=reliefGridDelta(p,x,z);
 // A house or a stretch of pavement has none of the Castle's twelve
 // fine corrections. Do not allocate a blank grid per absent correction
 // at every ground sample. Preserve addition order at common boundaries.
 let refined=0;
 if(includeRefinement){
  if(p.refinement)refined+=reliefGridDelta(p.refinement,x,z);
  if(p.neckRefinement)refined+=reliefGridDelta(p.neckRefinement,x,z);
  if(p.coneRefinement)refined+=reliefGridDelta(p.coneRefinement,x,z);
  if(p.apronRefinement)refined+=reliefGridDelta(p.apronRefinement,x,z);
  if(p.forumNorthRefinement)refined+=reliefGridDelta(p.forumNorthRefinement,x,z);
  if(p.sanFernandoToeRefinement)refined+=reliefGridDelta(p.sanFernandoToeRefinement,x,z);
  if(p.ciudadelaEastApronRefinement)refined+=reliefGridDelta(p.ciudadelaEastApronRefinement,x,z);
  if(p.almenaraLowStripRefinement)refined+=reliefGridDelta(p.almenaraLowStripRefinement,x,z);
  if(p.dosMayoSouthRockRefinement)refined+=reliefGridDelta(p.dosMayoSouthRockRefinement,x,z);
  if(p.tresCastelletsRefinement)refined+=reliefGridDelta(p.tresCastelletsRefinement,x,z);
  if(p.tresCastelletsLowerRefinement)refined+=reliefGridDelta(p.tresCastelletsLowerRefinement,x,z);
  if(p.fosoInnerRefinement)refined+=reliefGridDelta(p.fosoInnerRefinement,x,z);
 }
 if(p.supplemental?.length)return base+refined+p.supplemental.reduce((y,r)=>y+reliefGridDelta(r,x,z),0);
 return base+refined;
}
function reliefGridDelta(p,x,z){
 if(!p.bounds)return 0;
 const bounds=p.bounds,l=bounds[0],t=bounds[1],r=bounds[2],b=bounds[3];
 if(x<l||x>r||z<t||z>b)return 0;
 const u=(x-l)*(p.width-1)/(r-l),v=(z-t)*(p.height-1)/(b-t);
 const i=Math.min(p.width-2,Math.floor(u)),j=Math.min(p.height-2,Math.floor(v)),k=j*p.width+i;
 const dx=u-i,dz=v-j,a=p.delta[k],c=p.delta[k+1],d=p.delta[k+p.width],e=p.delta[k+p.width+1];
 return dx+dz<=1?a+(c-a)*dx+(d-a)*dz:e+(c-e)*(1-dz)+(d-e)*(1-dx);
}

// Sample the v32 foundation grading in the metric world, retaining the
// height *difference* from MDT. A border supplies the unchanged terrain.
export function heritageRelief(id,sites,frame,place,heightAt,sample){
 const patches=[],cuts=[],triangleCuts=[];
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
 function expand(point,pad){
  left=Math.min(left,point.x-pad);right=Math.max(right,point.x+pad);
  top=Math.min(top,point.z-pad);bottom=Math.max(bottom,point.z+pad);
 }
 for(const site of Object.values(sites)){
  for(const p of site.patches||[site.patch]){
   if(!p?.polygon?.length||!Number.isFinite(p.height))continue;
   patches.push(p);for(const a of p.polygon)expand(frame.world(a.x,a.z),(p.margin??1.5)+3);
  }
  for(const cut of site.currentMasks||[site.currentMask]){
   if(!cut||cut.permanent===false)continue;
   if(cut.outline){
    for(const triangle of excavationTriangles(cut)){
     const packed=triangleCut(triangle,p=>frame.world(p.x,p.z));
     if(packed)triangleCuts.push(packed);
    }
   }else cuts.push(territorialCut(cut,frame));
  }
 }
 const theatre=sites.theatre?.group?.userData.surfaceHeight;
 if(theatre)expand(place,58);
 const castle=sites.castle?.group?.userData.ground;
 if(castle){
  const b=castle.bounds;
  for(const x of [b.minX,b.maxX])for(const z of [b.minZ,b.maxZ])expand(frame.world(x,z),3);
 }
 // The Forum's exact polygon removes the generic ground beneath the park.
 // Its preparatory street-height cap prevents coarse edge interpolation from
 // dragging neighbouring streets into the pit; visible levels are separate.
 const forumSurface=sites['forum-plaza']?.surfaceHeight;
 if(forumSurface)for(const p of sites['forum-plaza'].group.userData.ground.outline)expand(frame.world(p.x,p.z),3);
 if(!Number.isFinite(left))return {cuts,triangleCuts};
 const bounds=[Math.floor(left/10)*10,Math.floor(top/10)*10,Math.ceil(right/10)*10,Math.ceil(bottom/10)*10];
 const width=Math.min(193,Math.ceil((bounds[2]-bounds[0])/1.25)+1),height=Math.min(193,Math.ceil((bounds[3]-bounds[1])/1.25)+1);
 const adjust=createUrbanSurface({data:{},heightAt:sample,patches}).groundHeight;
 const delta=new Float32Array(width*height),det=frame.a*frame.d-frame.b*frame.c;
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=bounds[0]+(bounds[2]-bounds[0])*i/(width-1),z=bounds[1]+(bounds[3]-bounds[1])*j/(height-1);
  const raw=heightAt(x,z),lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
  const ground=theatre?theatre(lx,lz,raw):adjust(lx,lz);
  delta[j*width+i]=(castle?(castle.baseSurface??castle.surfaceHeight)(lx,lz,ground):forumSurface?forumSurface(lx,lz,ground):ground)-raw;
 }
 const espolon=castle?.espolon;
 const supplemental=[];
 for(const local of [espolon,castle?.espolonSouthBench,castle?.espolonSouthBench?.pocket,castle?.espolonNorthShoulder,castle?.espolonOuterToe,castle?.sanFernandoWallToe?.exposedScarp].filter(Boolean)){
  const q=local.bounds,points=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const limits=[Math.floor(Math.min(...points.map(p=>p.x)))-2,Math.floor(Math.min(...points.map(p=>p.z)))-2,
   Math.ceil(Math.max(...points.map(p=>p.x)))+2,Math.ceil(Math.max(...points.map(p=>p.z)))+2];
  const [l,t,r,b]=limits,w=r-l+1,h=b-t+1,heights=new Float32Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=l+i,z=t+j,lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const raw=heightAt(x,z);
   // The north shoulder meets the already raised Espolón platform. Grade
   // against that surface here, as in Atlas, rather than adding the full
   // shoulder lift to a platform correction computed from the same raw MDT.
   const prior=local===castle?.espolonNorthShoulder||local===castle?.espolonSouthBench?.pocket
    ?raw+reliefGridDelta({bounds,width,height,delta},x,z)+supplemental.reduce((y,r)=>y+reliefGridDelta(r,x,z),0):raw;
   heights[j*w+i]=local.grade(lx,lz,prior)-prior;
  }
  supplemental.push({bounds:limits,width:w,height:h,delta:heights});
 }
 const coarse={bounds,width,height,delta};
 const refinement=castle?ciudadelaRefinement(castle,frame,heightAt,(x,z)=>reliefGridDelta(coarse,x,z)):null;
 // Keep the new narrow correction on its own fine lattice; do not
 // refine the whole fortification or overwrite the store approach.
 const neck=castle?.neck;
 let neckRefinement=null;
 if(neck){
  const q=neck.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.25,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const baseline=heightAt(x,z)+reliefGridDelta(coarse,x,z);
   delta[j*width+i]=neck.grade(lx,lz,baseline)-baseline;
  }
  neckRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let coneRefinement=null;
 const cone=castle?.conejeraSlope;
 if(cone){
  const q=cone.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.50,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const baseline=heightAt(x,z)+reliefGridDelta(coarse,x,z);
   delta[j*width+i]=cone.grade(lx,lz,baseline)-baseline;
  }
  coneRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let apronRefinement=null;
 const apron=castle?.dosMayoApron;
 if(apron){
  const q=apron.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.25,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const previous=reliefGridDelta(coarse,x,z)+reliefGridDelta(refinement??{},x,z)
    +reliefGridDelta(neckRefinement??{},x,z)+reliefGridDelta(coneRefinement??{},x,z)
    +supplemental.reduce((h,r)=>h+reliefGridDelta(r,x,z),0);
   const baseline=heightAt(x,z)+previous;
   delta[j*width+i]=apron.grade(lx,lz,baseline)-baseline;
  }
  apronRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let forumNorthRefinement=null;
 const forumNorth=castle?.forumNorthSlope;
 if(forumNorth){
  const q=forumNorth.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.50,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const previous=reliefGridDelta(coarse,x,z)+reliefGridDelta(refinement??{},x,z)
    +reliefGridDelta(neckRefinement??{},x,z)+reliefGridDelta(coneRefinement??{},x,z)
    +supplemental.reduce((h,r)=>h+reliefGridDelta(r,x,z),0);
   const baseline=heightAt(x,z)+previous;
   delta[j*width+i]=forumNorth.grade(lx,lz,baseline)-baseline;
  }
  forumNorthRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let sanFernandoToeRefinement=null;
 const toe=castle?.sanFernandoWallToe;
 if(toe){
  const q=toe.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.25,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const previous=[coarse,refinement,neckRefinement,coneRefinement,apronRefinement,forumNorthRefinement,...supplemental]
    .reduce((h,q)=>h+(q?reliefGridDelta(q,x,z):0),0);
   const baseline=heightAt(x,z)+previous;
   delta[j*width+i]=toe.grade(lx,lz,baseline)-baseline;
  }
  sanFernandoToeRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let ciudadelaEastApronRefinement=null;
 const eastApron=castle?.ciudadelaEastApron;
 if(eastApron){
  const q=eastApron.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.25,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const previous=[coarse,refinement,neckRefinement,coneRefinement,apronRefinement,forumNorthRefinement,sanFernandoToeRefinement,...supplemental]
    .reduce((h,q)=>h+(q?reliefGridDelta(q,x,z):0),0);
   const baseline=heightAt(x,z)+previous;
   delta[j*width+i]=eastApron.grade(lx,lz,baseline)-baseline;
  }
  ciudadelaEastApronRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let almenaraLowStripRefinement=null;
 const almenaraStrip=castle?.almenaraLowStrip;
 if(almenaraStrip){
  const q=almenaraStrip.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.25,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  const existing=[coarse,refinement,neckRefinement,coneRefinement,apronRefinement,forumNorthRefinement,sanFernandoToeRefinement,ciudadelaEastApronRefinement,...supplemental].filter(Boolean);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const baseline=heightAt(x,z)+existing.reduce((h,q)=>h+reliefGridDelta(q,x,z),0);
   delta[j*width+i]=almenaraStrip.grade(lx,lz,baseline)-baseline;
  }
  almenaraLowStripRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 let dosMayoSouthRockRefinement=null;
 const southRock=castle?.dosMayoSouthRock;
 if(southRock){
  const q=southRock.bounds;
  const ps=[frame.world(q.minX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.minZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-1,t=Math.floor(Math.min(...ps.map(p=>p.z)))-1;
  const r=Math.ceil(Math.max(...ps.map(p=>p.x)))+1,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+1;
  const step=.25,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  const existing=[coarse,refinement,neckRefinement,coneRefinement,apronRefinement,forumNorthRefinement,sanFernandoToeRefinement,ciudadelaEastApronRefinement,almenaraLowStripRefinement,...supplemental].filter(Boolean);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step;
   const lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const prior=heightAt(x,z)+existing.reduce((h,q)=>h+reliefGridDelta(q,x,z),0);
   // The west edge of the rendered conservation tile does not extend
   // across the entire sample crop. Blend back to its unmodified join.
   const distance=Math.min(x-bounds[0],bounds[2]-x,z-bounds[1],bounds[3]-z);
   const clear=Math.max(0,Math.min(1,(distance-1.10)/2.25));
   delta[j*width+i]=(southRock.grade(lx,lz,prior)-prior)*clear*clear*(3-2*clear);
  }
  dosMayoSouthRockRefinement={bounds:[l,t,r,b],width,height,delta};
 }
 // Convert the small rock correction to the same horizontal frame as the
 // existing conservation tile. It does not create an extra tile or modify
 // the analytic grade of any other heritage layer.
 const quarry=castle?.dosMayoQuarryBench;
 let dosMayoQuarryBench=null;
 if(quarry){
  const q=quarry.detail,ps=[frame.world(q.minX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.minZ),frame.world(q.maxX,q.maxZ)];
  const detail={minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),minZ:Math.min(...ps.map(p=>p.z)),maxZ:Math.max(...ps.map(p=>p.z))};
  dosMayoQuarryBench={detail,grade:(x,z,y)=>quarry.grade(((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det,y)};
 }
 const outerScarp=castle?.ciudadelaOuterScarp;
 let ciudadelaOuterScarp=null;
 if(outerScarp){
  const q=outerScarp.detail,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const detail={minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),minZ:Math.min(...ps.map(p=>p.z)),maxZ:Math.max(...ps.map(p=>p.z))};
  ciudadelaOuterScarp={detail,grade:(x,z,y)=>outerScarp.grade(((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det,y)};
 }
 const insideApron=castle?.ciudadelaInsideApron;
 let ciudadelaInsideApron=null;
 if(insideApron){
  const q=insideApron.detail,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const detail={minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),minZ:Math.min(...ps.map(p=>p.z)),maxZ:Math.max(...ps.map(p=>p.z))};
  ciudadelaInsideApron={detail,grade:(x,z,y)=>insideApron.grade(((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det,y)};
 }
 const eastStrip=castle?.ciudadelaEastInsideStrip;
 let ciudadelaEastInsideStrip=null;
 if(eastStrip){
  const q=eastStrip.detail,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const detail={minX:Math.min(...ps.map(p=>p.x)),maxX:Math.max(...ps.map(p=>p.x)),minZ:Math.min(...ps.map(p=>p.z)),maxZ:Math.max(...ps.map(p=>p.z))};
  ciudadelaEastInsideStrip={detail,grade:(x,z,y)=>eastStrip.grade(((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det,y)};
 }
 const contact=castle?.gravelContact;
 let gravelRenderContact=null;
 if(contact){
  const q=contact.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.maxX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.maxZ)];
  const bounds=[Math.min(...ps.map(p=>p.x)),Math.min(...ps.map(p=>p.z)),Math.max(...ps.map(p=>p.x)),Math.max(...ps.map(p=>p.z))];
  gravelRenderContact={bounds,weight:(x,z)=>contact.weight(((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det)};
 }
 function tresCastelletsPatch(tres){
  if(!tres)return null;
  const q=tres.bounds,ps=[frame.world(q.minX,q.minZ),frame.world(q.minX,q.maxZ),frame.world(q.maxX,q.minZ),frame.world(q.maxX,q.maxZ)];
  const l=Math.floor(Math.min(...ps.map(p=>p.x)))-2,t=Math.floor(Math.min(...ps.map(p=>p.z)))-2,
   r=Math.ceil(Math.max(...ps.map(p=>p.x)))+2,b=Math.ceil(Math.max(...ps.map(p=>p.z)))+2;
  const step=.50,width=Math.round((r-l)/step)+1,height=Math.round((b-t)/step)+1,delta=new Float32Array(width*height);
  const existing=[coarse,refinement,neckRefinement,coneRefinement,apronRefinement,forumNorthRefinement,sanFernandoToeRefinement,ciudadelaEastApronRefinement,almenaraLowStripRefinement,dosMayoSouthRockRefinement,...supplemental].filter(Boolean);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
   const x=l+i*step,z=t+j*step,lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det,lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
   const baseline=heightAt(x,z)+existing.reduce((h,q)=>h+reliefGridDelta(q,x,z),0);
   delta[j*width+i]=tres.grade(lx,lz,baseline)-baseline;
  }
  // Crop the zero border before queuing the render. Otherwise the source
  // rectangle touches the main castle tile and resamples its western cells.
  let ix=width,iz=height,ax=-1,az=-1;
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++)if(delta[j*width+i]>.001){
   ix=Math.min(ix,i);iz=Math.min(iz,j);ax=Math.max(ax,i);az=Math.max(az,j);
  }
  if(ax>=0){
   ix=Math.max(0,ix-1);iz=Math.max(0,iz-1);ax=Math.min(width-1,ax+1);az=Math.min(height-1,az+1);
   const tw=ax-ix+1,th=az-iz+1,trim=new Float32Array(tw*th);
   for(let j=0;j<th;j++)trim.set(delta.subarray((iz+j)*width+ix,(iz+j)*width+ix+tw),j*tw);
   return {bounds:[l+ix*step,t+iz*step,l+ax*step,t+az*step],width:tw,height:th,delta:trim};
  }
  return null;
 }
 const tresCastelletsRefinement=tresCastelletsPatch(castle?.tresCastelletsGround),tresCastelletsLowerRefinement=tresCastelletsPatch(castle?.tresCastelletsLowerGround);
 let fosoInnerRefinement=null;
 if(castle){
  // The inner arm crosses an exposed low band across the current orthos;
  // ICV class 2 samples of the 2015 flight support a bounded correction.
  // Leave the opposite arm, outer rock, and walls outside this adjustment.
  const l=3094.5,t=-381,r=3097.5,b=-375,step=.25;
  const w=Math.round((r-l)/step)+1,h=Math.round((b-t)/step)+1,delta=new Float32Array(w*h);
  const prior={...coarse,refinement,neckRefinement,coneRefinement,apronRefinement,forumNorthRefinement,sanFernandoToeRefinement,ciudadelaEastApronRefinement,almenaraLowStripRefinement,dosMayoSouthRockRefinement,tresCastelletsRefinement,tresCastelletsLowerRefinement,supplemental};
  for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const x=l+i*step,z=t+j*step;
   const d=Math.hypot((x-3096.03)/1.28,(z+378.05)/2.70);
   const v=Math.max(0,Math.min(1,(1-d)/.63));
   const y=heightAt(x,z)+reliefDelta(prior,x,z);
   delta[j*w+i]=-v*v*(3-2*v)*Math.min(.46,Math.max(0,y-164.51));
  }
  fosoInnerRefinement={bounds:[l,t,r,b],width:w,height:h,delta};
 }

 return {cuts,triangleCuts,...coarse,...(fosoInnerRefinement?{fosoInnerRefinement}:{}),...(dosMayoQuarryBench?{dosMayoQuarryBench}:{}),...(ciudadelaOuterScarp?{ciudadelaOuterScarp}:{}),...(ciudadelaInsideApron?{ciudadelaInsideApron}:{}),...(ciudadelaEastInsideStrip?{ciudadelaEastInsideStrip}:{}),...(tresCastelletsRefinement?{tresCastelletsRefinement}:{}),...(tresCastelletsLowerRefinement?{tresCastelletsLowerRefinement}:{}),...(dosMayoSouthRockRefinement?{dosMayoSouthRockRefinement}:{}),...(almenaraLowStripRefinement?{almenaraLowStripRefinement}:{}),...(gravelRenderContact?{gravelRenderContact}:{}),...(ciudadelaEastApronRefinement?{ciudadelaEastApronRefinement}:{}),...(sanFernandoToeRefinement?{sanFernandoToeRefinement}:{}),...(supplemental.length?{supplemental}:{}),...(refinement?{refinement}:{}),...(neckRefinement?{neckRefinement}:{}),...(coneRefinement?{coneRefinement}:{}),...(apronRefinement?{apronRefinement}:{}),...(forumNorthRefinement?{forumNorthRefinement}:{})};
}
