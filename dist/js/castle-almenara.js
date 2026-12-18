// Almenara: photographed surviving fabric, not a reconstruction of one period.
import {appendAlmenaraRearBrick} from './castle-almenara-rear-brick.js';
// Dimensions are visual estimates anchored to the existing mapped intersection.
export const ALMENARA_SPEC={
 id:'puerta-almenara',regionId:'almenara',coordinate:[-.2762665022,39.676214945],
 yaw:-1.30500565,width:3.15,height:5.2,depth:6.4,top:8.9,frontWidth:9.6,
 facadeThickness:.78,floorRise:.55,cutFront:3,cutBack:10.4,
 period:'unknown',type:'almenara-chamber'
};

const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const noise=n=>{const v=Math.sin(n*127.13+43.7)*43758.5453;return v-Math.floor(v);};

/**
 * Surviving Almenara gate, as a thin west screen and a separate vaulted body.
 * Visual evidence: BIVALDI JH 4/388 (undated Crumiere postcard); SERANCO 2019
 * p43; Ricsol's front/reverse photographs sagunto-19/20; municipal works 2017.
 * FORTMED 2020 fig10 documents the WOODEN LEAVES, not a metric stone elevation.
 * The two trefoils, lower segmental exit, three vertical slits, battered piers,
 * rear stair and mixed masonry are observed. Every metric height/thickness,
 * the floor gradient and exact locations of small repairs remain estimates.
 * g.floorAt takes local (u,v) and returns a finished WORLD elevation.
 */
export function buildAlmenara({THREE,batch,keyFor,g,heightAt,qa,stats,detail='full'}){
 const c=Math.cos(g.yaw),s=Math.sin(g.yaw),half=g.frontWidth/2,r=g.width/2;
 const thick=g.facadeThickness||.78,depth=g.depth,rearRise=g.floorRise??.55;
 const tr=(u,y,v)=>[g.x+u*c+v*s,g.base+y,g.z-u*s+v*c];
 const floor=(u,v)=>typeof g.floorAt==='function'?g.floorAt(u,v):g.base+rearRise*clamp(-v/depth,0,1);
 const floorLocal=(u,v)=>floor(u,v)-g.base;
 const matrix=new THREE.Matrix4().compose(new THREE.Vector3(g.x,g.base,g.z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),g.yaw),new THREE.Vector3(1,1,1));
 const key=kind=>keyFor(g.regionId,g.id,g.period,kind);
 const stone=key('gate-stone'),brick=key('gate-brick'),ashlar=key('ashlar'),plaster=key('plaster'),wood=key('wood'),metal=key('metal');
 const raw=(k,points,tint=1)=>batch.raw(k,points,tint);
 const quad=(out,a,b,c,d)=>out.push(...tr(...a),...tr(...b),...tr(...c),...tr(...a),...tr(...c),...tr(...d));
 const box=(k,u,y,v,w,h,d,tint=1)=>{const p=tr(u,y,v);batch.box(k,p[0],p[1],p[2],w,h,d,g.yaw,tint);};
 const extrude=(shape,v,d,k,tint=1)=>{
  const geom=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,steps:1,curveSegments:24});
  geom.translate(0,0,v);batch.geometry(k,geom,matrix,tint);geom.dispose();
 };
 const polygon=(points)=>{const p=new THREE.Shape();points.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath();return p;};
 const holeRect=(x0,y0,x1,y1)=>{const p=new THREE.Path();p.moveTo(x0,y0);p.lineTo(x0,y1);p.lineTo(x1,y1);p.lineTo(x1,y0);p.closePath();return p;};
 const rise=2.15,spring=g.height-rise,R=(rise*rise+r*r)/(2*r),q=R-r,peakAngle=Math.acos(q/R);
 const pointed=[];
 for(let i=0;i<=28;i++){const a=peakAngle*i/28;pointed.push([q-R*Math.cos(a),spring+R*Math.sin(a)]);}
 for(let i=27;i>=0;i--){const a=peakAngle*i/28;pointed.push([-q+R*Math.cos(a),spring+R*Math.sin(a)]);}
 // Crown copied as a broken silhouette, without speculative regular merlons.
 const crown=[[-half,g.top-1.05],[-3.75,g.top-.94],[-3.1,g.top-.65],[-2.7,g.top-.69],[-2.25,g.top-.39],[-1.7,g.top-.34],[-1.15,g.top-.29],[-.79,g.top-.05],[-.43,g.top+.1],[.02,g.top+.11],[.15,g.top-.07],[.62,g.top-.14],[.96,g.top-.34],[1.5,g.top-.43],[2.04,g.top-.55],[2.53,g.top-.66],[3.5,g.top-.66],[half,g.top-.57]];
 const outline=polygon([[-half,-3],[-r,-3],[-r,spring],...pointed,[r,-3],[half,-3],...crown.slice().reverse()]);
 // Union of three circular lobes: an actual trefoil aperture, not a dark decal.
 function trefoil(cx,cy,reverse=false){
  const p=new THREE.Path(),d=.21,rr=.265,n=96;
  for(let i=0;i<=n;i++){
   const a=(reverse?-1:1)*i*TAU/n;
   let rad=0;
   for(let j=0;j<3;j++){const delta=a-(Math.PI/2+j*TAU/3),b=d*Math.cos(delta);rad=Math.max(rad,b+Math.sqrt(Math.max(0,rr*rr-d*d*Math.sin(delta)**2)));}
   const x=cx+Math.cos(a)*rad,y=cy+Math.sin(a)*rad;i?p.lineTo(x,y):p.moveTo(x,y);
  }
  p.closePath();return p;
 }
 const oculi=[{x:-2.15,y:6.40,r:.143},{x:2.15,y:6.57,r:.153}];
 for(const o of oculi)outline.holes.push(trefoil(o.x,o.y,true));
 extrude(outline,-thick,thick,stone,.99);
 for(const o of oculi){
  const frame=new THREE.Shape();frame.absarc(o.x,o.y,.60,0,TAU,false);frame.holes.push(trefoil(o.x,o.y,true));
  // The documented appearance after the 2017 repair is pale on
  // both round surrounds. Change the shallow frame finish only;
  // the lobe outline, passage of light and rear mouth stay as built.
  extrude(frame,.006,.105,key('east-render'),o.x<0?1.98:1.93);
  // From Plaza de Almenara the two mouths read as round, in small pale
  // surrounds. Keep the trefoils on the Armas face. Only the inner lip is
  // inferred: the photograph does not establish a profile through the wall.
  const circle=()=>new THREE.Path().absarc(o.x,o.y,o.r,0,TAU,true);
  const lip=new THREE.Shape(trefoil(o.x,o.y).getPoints());
  lip.holes.push(circle());
  extrude(lip,-thick-.012,.067,stone,.90);
  const a=o.x<0?.035:-.015;
  const surround=polygon([[-.37,-.20],[-.34,.16],[-.11,.22],[.30,.20],[.36,.13],[.34,-.19],[.08,-.24]].map(([x,y])=>[o.x+x,o.y+y+a*x]));
  surround.holes.push(circle());
  extrude(surround,-thick-.029,.017,plaster,o.x<0?1.17:1.20);
 }
 // Photographs show horizontal brick repairs threaded through the upper
 // mixed masonry, especially beside the oculi. Small embedded brick faces keep
 // that scale readable without painting across either aperture or arch ring.
 // Their precise patch boundaries are a restrained visual interpretation.
 if(detail!=='context'){
  const fabricAt=(x,y)=>{
   if(Math.abs(x)>half-.12)return false;
   let top=g.top-1;
   for(let i=0;i<crown.length-1;i++)if(x>=crown[i][0]&&x<=crown[i+1][0]){
    const t=(x-crown[i][0])/(crown[i+1][0]-crown[i][0]);top=crown[i][1]+t*(crown[i+1][1]-crown[i][1]);break;
   }
   if(y>top-.10)return false;
   if(oculi.some(o=>Math.hypot(x-o.x,y-o.y)<.72))return false;
   if(Math.abs(x)<r+.43){
    const xx=Math.min(r,Math.abs(x)),arch=spring+Math.sqrt(Math.max(0,R*R-(xx+q)*(xx+q)));
    if(y<arch+.43)return false;
   }
   return true;
  };
  // From Armas in the 2017 municipal frontal view, warmer horizontal
  // repairs concentrate above the oculi and in broken bands towards the
  // outer edges. Below them the wall reads as mixed, greyer fabric. Use
  // soft relative zones, not a tracing of stone-by-stone boundaries.
  const palerMixedFabric=key('almenara-mixed-fabric');
  const band=(x,y,cx,cy,w,h)=>Math.exp(-(((x-cx)/w)**2+((y-cy)/h)**2));
  for(let row=0;row<37;row++){
   const y=3.12+row*.145;
   for(let col=0;col<31;col++){
    const x=-half+.22+col*.30+(row%2)*.15;
    const patch=(Math.sin(x*1.7+y*.83)+Math.sin(x*.67-y*1.8))*.13;
    if(noise(row*157+col*37)>.41+patch)continue;
    const w=.264+noise(row*67+col)*.020,h=.069+noise(col*19+row)*.013;
    if([-1,1].some(a=>[-1,1].some(b=>!fabricAt(x+a*w/2,y+b*h/2))))continue;
    const warmBands=Math.max(.87*band(x,y,.37,7.19,3.83,.48),
     .77*band(x,y,-3.39,5.86,1.10,.37),.72*band(x,y,3.29,5.93,1.16,.41));
    const finish=noise(row*211+col*107+421)<.025+.91*warmBands?brick:palerMixedFabric;
    box(finish,x,y,.006,w,h,.026,.77+noise(row*29+col*13)*.22);
   }
  }
 }
 // Thin, individually laid voussoirs on the outer pointed arch. The ring is
 // kept out of the opening and uses brick rather than the roof tile material.
 // In the 2017 restoration photo and later oblique views its face reads
 // muted sand/beige rather than the deeper brick of the vault.
 // This is a relative finish, not a mineral or phase identification.
 const outerArch=key('almenara-outer-arch');
 for(const side of[-1,1])for(let i=0;i<28;i++){
  const a=peakAngle*(i+.025)/28,b=peakAngle*(i+.975)/28,t=.32+noise(i*19+side)*.07;
  const at=(rr,angle)=>[side<0?q-rr*Math.cos(angle):-q+rr*Math.cos(angle),spring+rr*Math.sin(angle)];
  extrude(polygon([at(R,a),at(R,b),at(R+t,b),at(R+t,a)]),.012,.118,outerArch,.84+noise(i*23+side)*.19);
 }
 extrude(polygon([[0,g.height],[-.12,g.height+.36],[.12,g.height+.36]]),.012,.118,outerArch,.94);
 // Imposts and repaired jambs are deliberately unequal, as in the photographs.
 for(const side of[-1,1]){
  const iw=side<0?.29:.42;
  box(ashlar,side*(r+iw/2),spring-.035,.13,iw+.14,.17,.31,.91);
  for(let i=0;i<6;i++)box(i%3===1?stone:ashlar,side*(r+iw/2),.25+i*.47,-.025,iw,.44,.24,.89+noise(i*33+side)*.13);
 }
 // Battered bases on the west face. Their inner arris stays clear of the arch.
 function battered(side){
  const outer=side*(half+.16),inner=side*(r+.025),h=2.6+(side<0?.04:.24),p=[];
  const a=[inner,-1,.92],b=[outer,-1,.92],d=[inner,h,.01],e=[side*half,h,.01];
  if(detail==='context'){
   if(side>0)quad(p,a,b,e,d);else quad(p,b,a,d,e);
  }else{
   // In the 2014 front and 2020 oblique the two battered faces are
   // mottled cool stone, not extensions of the brighter mixed front.
   // Split each existing plane in place: no coating, ledge or extra relief.
   const rows=6,cols=6,knots=[];
   const at=(u,t)=>{
    const hi=outer+(side*half-outer)*t;
    return [inner+(hi-inner)*u,-1+(h+1)*t,.92-.91*t];
   };
   for(let j=0;j<=rows;j++){
    const row=[];
    for(let i=0;i<=cols;i++){
     const du=i===0||i===cols?0:(noise(413+i*31+j*19+side)-.5)*.069;
     const dt=j===0||j===rows?0:(noise(833+i*13+j*43-side)-.5)*.061;
     row.push(at(i/cols+du,j/rows+dt));
    }
    knots.push(row);
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const [a,b]=knots[j].slice(i,i+2),[d,e]=knots[j+1].slice(i,i+2);
    const mid=Math.sin(Math.PI*(j+.5)/rows),width=(i+.5)/cols;
    const stain=(side>0?.157:.129)*mid*(.78+.22*Math.sin(Math.PI*width));
    const tint=(side>0?.91:.875)-stain+(noise(521+i*23+j*31+side)-.5)*.069;
    const face=[];
    if(side>0)quad(face,a,b,e,d);else quad(face,b,a,d,e);
    raw(stone,face,tint);
   }
  }
  if(side>0)quad(p,b,[outer,-1,-thick],[side*half,h,-thick],e);
  else quad(p,[outer,-1,-thick],b,e,[side*half,h,-thick]);
  if(side>0){quad(p,[inner,-1,-thick],a,d,[inner,h,-thick]);quad(p,d,e,[side*half,h,-thick],[inner,h,-thick]);}
  else{quad(p,a,[inner,-1,-thick],[inner,h,-thick],d);quad(p,e,d,[inner,h,-thick],[side*half,h,-thick]);}
  raw(stone,p,side<0?.83:.87);
 }
 battered(-1);battered(1);
 // Lower body: a chamber with a real vault, not the facade extruded six metres.
 // The visible terrace closes the chamber above the extrados. It must sit
 // above the pointed vault crown, while remaining below both oculi; otherwise
 // the orange vault appears as an exposed triangular roof from the east.
 // This relative level, like the stair dimensions, is a photographic estimate.
 const bodyTop=g.height+.46,bodyRear=-depth+.66;
 for(const side of[-1,1]){
  const outer=side<0?half:half-.26,w=outer-r;
  box(stone,side*(r+w/2),(bodyTop-1)/2,(-thick-depth)/2,w,bodyTop+1,depth-thick,.91+(side>0?.04:0));
 }
 // Intrados and extrados are lofted only across the chamber. Their inner shape
 // gently lowers toward the separate, segmental exit; the passage remains open.
 const vault=[],intrados=[],uv=[];
 // Lay the brick pattern on the curved surface rather than switching world
 // projection half way up the span. One UV unit corresponds to one repeat.
 const arc=[0];
 for(let i=1;i<pointed.length;i++)arc.push(arc[i-1]+Math.hypot(pointed[i][0]-pointed[i-1][0],pointed[i][1]-pointed[i-1][1]));
 const vaultSections=[[-thick,0],[-2.25,-.08],[-4.3,-.13],[bodyRear,-.18]];
 const profile=(i,v,dy,outer=false)=>{
  const a=pointed[i],y=a[1]+dy+(outer?.39:0);
  return[a[0]*(outer?1.13:1),y,v];
 };
 for(let k=0;k<vaultSections.length-1;k++){
  const [va,ya]=vaultSections[k],[vb,yb]=vaultSections[k+1];
  for(let i=0;i<pointed.length-1;i++){
   quad(intrados,profile(i+1,va,ya),profile(i,va,ya),profile(i,vb,yb),profile(i+1,vb,yb));
   for(const [section,long] of [[i+1,va],[i,va],[i,vb],[i+1,va],[i,vb],[i+1,vb]])uv.push(-long/1.8,arc[section]/1.5);
   quad(vault,profile(i,va,ya,true),profile(i+1,va,ya,true),profile(i+1,vb,yb,true),profile(i,vb,yb,true));
  }
 }
 // Close the thickness at the rear of the vault only; no transverse box cuts it.
 for(let i=0;i<pointed.length-1;i++)quad(vault,profile(i+1,bodyRear,-.18),profile(i,bodyRear,-.18),profile(i,bodyRear,-.18,true),profile(i+1,bodyRear,-.18,true));
 raw(brick,vault,.94);
 const soffit=new THREE.BufferGeometry();
 soffit.setAttribute('position',new THREE.Float32BufferAttribute(intrados,3));
 soffit.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(uv,2));
 soffit.computeVertexNormals();
 batch.geometry(brick,soffit,new THREE.Matrix4(),.94);
 soffit.dispose();
 // A continuous, thin masonry cap joins both side walls and the rear screen.
 // It does not enter the vaulted void or close the three high eastern slits.
 box(stone,0,bodyTop-.025,(bodyRear-thick)/2,2*r,.05,-bodyRear-thick,.95);
 // A few surviving plaster islands articulate the interior without concealing
 // all the brick vault or turning the whole gate into uniform yellow render.
 if(detail!=='context'){
  for(const side of[-1,1]){
   const p=[],u=side*(r-.013),a=[u,.47,-1.15],b=[u,.63,-3.4],cc=[u,2.7,-3.72],d=[u,2.94,-1.32];
   side<0?quad(p,a,b,cc,d):quad(p,b,a,d,cc);raw(plaster,p,.91);
  }
 }
 // The lower eastern exit has a flattened arch and three small true slits.
 const rearCenter=-.12,rearWidth=2.72,rr=rearWidth/2,rearFloor=floorLocal(rearCenter,-depth);
 const rearHeight=3.25,segRise=.57,segSpring=rearFloor+rearHeight-segRise;
 const segRadius=(rr*rr+segRise*segRise)/(2*segRise),segCy=segSpring+segRise-segRadius;
 const segPoints=[];
 for(let i=0;i<=36;i++){const x=-rr+2*rr*i/36;segPoints.push([rearCenter+x,segCy+Math.sqrt(segRadius*segRadius-x*x)]);}
 const rearShape=polygon([[-half,-3],[rearCenter-rr,-3],[rearCenter-rr,segSpring],...segPoints,[rearCenter+rr,-3],[half-.26,-3],[half-.26,bodyTop],[-half,bodyTop]]);
 const slitWidth=.14,slitHeight=.4,slitBottom=4.08,slits=[rearCenter-.66,rearCenter+.02,rearCenter+.69];
 for(const x of slits)rearShape.holes.push(holeRect(x-slitWidth/2,slitBottom,x+slitWidth/2,slitBottom+slitHeight));
 // The two SEGIPSA views separate the light vertical face of the return
 // from the render behind the plaque. Retain the masonry's exact plane and
 // coverage; no added jamb, thickness, surveyed height or new material claim.
 const returnBand={west:-half+.015,east:-half+.264,bottom:rearFloor+.048,top:rearFloor+3.095};
 if(detail==='context')extrude(rearShape,-depth,.66,stone,.95);
 else{
  const rearGeometry=new THREE.ExtrudeGeometry(rearShape,{depth:.66,bevelEnabled:false,steps:1,curveSegments:24});
  const positions=rearGeometry.attributes.position,uncoloured=[],band=[];
  const toTriangles=(dst,path)=>{
   for(let p=1;p+1<path.length;p++){
    const [a,b,c]=[path[0],path[p],path[p+1]];
    const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(Math.abs(area)>1e-8)dst.push(...a,...b,...c);
   }
  };
  const divide=(poly,axis,val,insideSign)=>{
   const kept=[],out=[];
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const d=(a[axis]-val)*insideSign,e=(b[axis]-val)*insideSign;
    (d>=0?kept:out).push(a);
    if((d>=0)!==(e>=0)){
     const q=d/(d-e),c=a.map((x,j)=>x+(b[j]-x)*q);
     kept.push(c);out.push(c);
    }
   }
   return [kept,out];
  };
  const clipping=[[0,returnBand.west,1],[0,returnBand.east,-1],[1,returnBand.bottom,1],[1,returnBand.top,-1]];
  for(let i=0;i<positions.count;i+=3){
   const poly=[i,i+1,i+2].map(j=>[positions.getX(j),positions.getY(j),positions.getZ(j)]);
   if(!poly.every(q=>q[2]===0)||poly.every(q=>q[0]>returnBand.east)||poly.every(q=>q[1]>returnBand.top)||poly.every(q=>q[1]<returnBand.bottom)){
    uncoloured.push(...poly.flat());continue;
   }
   let kept=poly;
   for(const clip of clipping){
    const [inside,out]=divide(kept,...clip);toTriangles(uncoloured,out);kept=inside;
    if(kept.length<3)break;
   }
   toTriangles(band,kept);
  }
  function finishFace(points,k,tint){
   const mesh=new THREE.BufferGeometry();mesh.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
   mesh.computeVertexNormals();mesh.translate(0,0,-depth);batch.geometry(k,mesh,matrix,tint);mesh.dispose();
  }
  finishFace(uncoloured,stone,.95);
  finishFace(band,keyFor(g.regionId,'almenara-esquina-clara',g.period,'east-render'),1.47);
  rearGeometry.dispose();
  qa.features.push({id:'almenara-esquina-clara',bounds:returnBand,surveyed:false,paintOnly:true});
 }
 // East exit, north jamb side as seen from the lower square. The same
 // render island predates the new plaque in the older oblique photograph.
 // No mapped signpost or opening is added; the face stays in front of the
 // closed wall, safely clear of the arch, the floor and the lateral return.
 const rearRender={side:'north',face:'almenara-square',width:.51,height:.36,locallyRelative:true,measured:false};
 const outlineRender=[[-4.48,.06],[-3.72,.10],[-3.42,.09],[-2.90,.20],[-2.57,.33],[-2.36,.63],[-2.52,.80],[-2.42,1.05],[-2.55,1.24],[-2.30,1.39],[-2.48,1.70],[-2.32,1.83],[-2.44,2.13],[-2.40,2.33],[-2.69,2.57],[-3.12,2.74],[-3.64,2.69],[-3.82,2.78],[-4.43,2.69]];
 const behind=-depth-.009,renderPhoto=outlineRender.map(([u,y])=>new THREE.Vector2(u,y));
 const coats=[];
 for(const ids of THREE.ShapeUtils.triangulateShape(renderPhoto,[])){
  const [a,b,c0]=ids.map(i=>outlineRender[i]);
  const idsEast=(b[0]-a[0])*(c0[1]-a[1])-(b[1]-a[1])*(c0[0]-a[0])>0?[a,c0,b]:[a,b,c0];
  for(const [u,y] of idsEast)coats.push(...tr(u,rearFloor+y,behind));
 }
 raw(key('east-render'),coats,.93);
 if(detail!=='context')qa.features.push(appendAlmenaraRearBrick({raw,quad,key,brick,rearFloor,behind}));
 const plateU=-3.29,plateY=rearFloor+1.58,plateV=behind-.008;
 box(key('east-render'),plateU,plateY,plateV,rearRender.width,rearRender.height,.012,1.05);
 if(detail!=='context'){
  for(const [y,w,t] of [[.125,.40,.55],[.089,.36,.78],[.062,.37,.79],[.016,.26,.81],[-.016,.34,.77],[-.045,.37,.76],[-.081,.21,.70]]){
   box(ashlar,plateU,plateY+y,plateV-.007,w,.005,.002,t);
  }
  for(const x of [-.235,.235])for(const y of [-.157,.157])box(ashlar,plateU+x,plateY+y,plateV-.007,.014,.014,.003,1.19);
 }
 // Repaired brick ring, including the visible curved soffit of the lower arch.
 // SEGIPSA frames 1/2 locate a separate blue-and-white place sign beyond
 // the return jamb, not on the render panel. Register it approximately
 // against that corner, outside the gateway; exact offsets and height are
 // not surveyed. No copied letters, coats of arms, paint or logos.
 if(detail!=='context'){
  const id='almenara-senal-plaza',u=-5.22,v=-depth-.78,w=.382,h=.274,high=1.242;
  const sk=kind=>keyFor(g.regionId,id,'modern',kind);
  const localGround=(u)=>{
   const [x,,z]=tr(u,0,v),y=heightAt?.(x,z);return Number.isFinite(y)?y-g.base:floorLocal(u,v);
  };
  const top=localGround(u)+high,bottom=top-h;
  for(const a of [-.154,.154]){
   const foot=localGround(u+a)-.019,poleHead=top-.017;
   box(sk('shelter-grey'),u+a,(foot+poleHead)/2,v,.042,poleHead-foot,.044,.98);
  }
  box(sk('shelter-grey'),u,(top+bottom)/2,v,w,h,.043,1.08);
  const f=v-.024;
  box(sk('sign-cream'),u,(top+bottom)/2,f,w-.031,h-.030,.004,1.095);
  for(const [delta,w0,h0,t] of [[-.024,w-.042,.023,1.08],[-h+.031,w-.052,.021,.88],[-.090,.157,.008,.82],[-.115,.202,.007,.81],[-.146,.178,.006,.81],[-.171,.143,.005,.84]]){
   box(sk('sign-blue'),u,top+delta,f-.003,w0,h0,.002,t);
  }
  const squareSign={id,center:tr(u,(top+bottom)/2,v),ground:tr(u,localGround(u),v),relative:'beyond the rear return on the Almenara square side',surveyed:false};
  qa.features.push(squareSign);
 }
 const rearRing=polygon([...segPoints,...segPoints.slice().reverse().map(([x,y])=>[x+(x-rearCenter)*.12,y+.29])]);
 extrude(rearRing,-depth-.028,.75,brick,.9);
 // The worn lettering above the inner arch is documented in a 2022
 // photograph. Procedural stencil, not a tracing or a sign standing proud.
 // Keep it above the opening and below the three lit slits.
 const markBase=Math.max(rearFloor+rearHeight+.024,slitBottom-.232);
 const markHeight=Math.min(.166,slitBottom-.030-markBase);
 let paintedMark=null;
 if(detail!=='context'&&markHeight>=.092){
  const glyphs={
   P:[30,17,17,30,16,16,16],U:[17,17,17,17,17,17,14],E:[31,16,16,30,16,16,31],
   R:[30,17,17,30,20,18,17],T:[31,4,4,4,4,4,4],A:[14,17,17,31,17,17,17],
   D:[30,17,17,17,17,17,30],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],
   N:[17,25,21,19,17,17,17]
  };
  const lettering='PUERTA DE ALMENARA',cell=.022,h=markHeight/7,p=[];
  const pointV=(u,y)=>{
   const x=(u-rearCenter)/1.12;
   const high=segCy+Math.sqrt(Math.max(0,segRadius*segRadius-x*x))+.29;
   return -depth+(y<high?.7245:.6625);
  };
  for(let m=0;m<lettering.length;m++)for(let row=0;row<7;row++)for(let col=0;col<5;col++){
   const line=glyphs[lettering[m]]?.[row]??0;
   if(!(line&(1<<(4-col))))continue;
   const wear=noise(717+m*103+row*23+col*13);
   if(wear<((m>5&&m<11)?.17:.061))continue;
   const x0=rearCenter+(m*6+col-(lettering.length*6-1)/2)*cell;
   const y0=markBase+(6-row)*h+.00055,x1=x0+cell*(wear<.27?.72:1),y1=y0+h-.0007;
   const v=pointV((x0+x1)/2,(y0+y1)/2);
   quad(p,[x0,y0,v],[x1,y0,v],[x1,y1,v],[x0,y1,v]);
  }
  raw(ashlar,p,.27);
  paintedMark={text:lettering,face:'inside-above-lower-east-arch',letterHeight:markHeight,minY:markBase,maxY:markBase+markHeight,triangles:p.length/9,measured:false};
 }
 // Ashlar jambs on the lower exit have different widths, without closing it.
 for(const side of[-1,1]){
  const jw=side<0?.33:.44,xc=rearCenter+side*(rr+jw/2);
  for(let i=0;i<6;i++)box(ashlar,xc,rearFloor+.23+i*.43,-depth+.31,jw,.405,.76,.86+noise(i*14+side)*.12);
  box(ashlar,xc,segSpring-.035,-depth+.31,jw+.1,.13,.82,.94);
 }
 // Upper side returns and the lateral stair are visible from the eastern side;
 // there is air behind both trefoil windows, not a second nine-metre wall.
 box(stone,-(half-.27),6.65,-1.64,.54,3.05,1.72,.96);
 // In the south return, the two oblique views agree on a circular mouth.
 // They do not measure its depth or show whether it opens into a chamber.
 // Retain a continuous inner core: this is a shallow visual recess only.
 const lateralRecess={v:-1.64,y:6.62,r:.32,lip:.16,through:false,measured:false};
 const sideSpan=1.72,sideH=3.05,sideY=6.65,sideV=-1.64;
 if(detail==='context')box(stone,half-.27,sideY,sideV,.54,sideH,sideSpan,.96);
 else{
  const {v,y,r:rad,lip}=lateralRecess,core=.54-lip;
  box(stone,half-lip-core/2,sideY,sideV,core,sideH,sideSpan,.96);
  const x=-v,z0=-sideV-sideSpan/2,z1=-sideV+sideSpan/2,y0=sideY-sideH/2,y1=sideY+sideH/2;
  const skin=polygon([[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
  const boundary=new THREE.Path(),rim=[];
  for(let i=0;i<32;i++){
   const a=-i*TAU/32,edge=rad+(.5-noise(648+i*21))*.022,xx=x+Math.cos(a)*edge,yy=y+Math.sin(a)*edge;
   rim.push([xx,yy]);i?boundary.lineTo(xx,yy):boundary.moveTo(xx,yy);
  }
  boundary.closePath();skin.holes.push(boundary);
  const sideGeom=new THREE.ExtrudeGeometry(skin,{depth:lip,steps:1,bevelEnabled:false});
  sideGeom.rotateY(Math.PI/2);sideGeom.translate(half-lip,0,0);
  batch.geometry(stone,sideGeom,matrix,.96);sideGeom.dispose();
  const back=[];
  for(let i=0;i<rim.length;i++)for(const p of [[x,y],rim[(i+1)%rim.length],rim[i]])back.push(...tr(half-lip+.0009,p[1],-p[0]));
  raw(stone,back,.56);
  // The documented south return has a few dark marks around the round
  // mouth (dated views of 2020 and 2022). Tint only; unknown depth/use.
  for(const [v,y,w,h] of [[-1.10,6.91,.083,.115],[-1.12,6.37,.091,.092],[-1.89,6.16,.093,.106]]){
   const b=[],u=half+.008;
   quad(b,[u,y-h*.47,v-w*.51],[u,y+h*.54,v-w*.34],[u,y+h*.43,v+w*.54],[u,y-h*.38,v+w*.39]);
   raw(stone,b,.47);
  }
 }
 const stairU=3.75,stairW=1.05,stairStart=-4.15,stepD=.29;
 for(let i=0;i<7;i++){
  const h=.22*(i+1),v=stairStart+i*stepD;
  box(stone,stairU,bodyTop+h/2,v,stairW,h,stepD+.012,.91);
  box(ashlar,stairU,bodyTop+h+.025,v,stairW+.015,.05,stepD+.025,.92);
 }
 // The parapet belongs to this short stair/landing, not a symmetrical battlement.
 box(stone,2.94,bodyTop+.46,-3.62,.48,.92,1.48,.95);
 // Folded historic timber leaves retain panels, rails and studs. Their open
 // orientation is a visitor-view choice; no claim of exact hinge survey is made.
 for(const side of[-1,1]){
  const u=rearCenter+side*(rr-.065),v0=-depth+.46,leafLength=1.31,planks=8;
  // The documented face is represented on one leaf only. Its fitted pose and
  // size remain those of the existing model, not hinge positions from a survey.
  if(side<0){
   const timber=key('gate-timber'),face=u+.049,bottom=rearFloor+.095,high=2.54;
   const x=f=>v0+f*leafLength,h=f=>bottom+f*high;
   const part=(k,x0,x1,y0,y1,depth=.098,offset=0,tint=1)=>
    box(k,u+offset,(h(y0)+h(y1))/2,(x(x0)+x(x1))/2,depth,(y1-y0)*high,(x1-x0)*leafLength,tint);
   // FORTMED fig. 10 (2019): the two long boards stop at a horizontal
   // lower rail between the stiles. The colour view also shows the low
   // frame; proportions are visual, with no measured joint or hinge.
   const lowerRailTop=.052,upperRailBottom=.929;
   const rail=(lo,hi,depth,tint)=>{
    const gRail=new THREE.BoxGeometry(depth,(hi-lo)*high,(.895-.108)*leafLength);
    const pos=gRail.attributes.position,norm=gRail.attributes.normal,uv=[];
    for(let i=0;i<pos.count;i++){
     // Along this timber the grain runs between the stiles, not uphill.
     const y=pos.getY(i),z=pos.getZ(i),xx=pos.getX(i);
     uv.push((Math.abs(norm.getY(i))>.5?xx:y)/.94,
      (Math.abs(norm.getZ(i))>.5?xx:z)/2.52);
    }
    gRail.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(uv,2));
    gRail.translate(u,(h(lo)+h(hi))*.5,(x(.108)+x(.895))*.5);
    batch.geometry(timber,gRail,matrix,tint);gRail.dispose();
   };
   part(timber,0,.108,0,1,.102,0,.82);
   part(timber,.895,1,0,1,.104,0,.86);
   rail(upperRailBottom,1,.105,.92);
   rail(.004,lowerRailTop,.103,.78);
   part(timber,.110,.472,lowerRailTop,upperRailBottom,.094,-.004,.86);
   part(timber,.479,.894,lowerRailTop,upperRailBottom,.092,-.005,.96);
   if(detail!=='context'){
    // Non-photographic surface detail: irregular nailing, worn clefts and the
    // low rectangular lock with short bar. No repeated ornamental rail band.
    for(const [a,b,size] of [[.22,.84,.018],[.37,.78,.014],[.58,.89,.013],[.74,.90,.014],[.84,.85,.013],[.31,.61,.019],[.62,.65,.015],[.81,.61,.018],[.17,.54,.017],[.28,.45,.014],[.43,.40,.024],[.54,.48,.02],[.73,.42,.019],[.86,.52,.014],[.22,.30,.015],[.32,.27,.021],[.63,.32,.022],[.81,.24,.017],[.22,.14,.012],[.52,.11,.015],[.75,.15,.014]])
     box(metal,face,h(b),x(a),.013,size,size*.84,.74);
    for(const [a,b,hi] of [[.14,.043,.19],[.20,.12,.43],[.38,.025,.14],[.44,.004,.23],[.48,.06,.47],[.62,.042,.20],[.81,.021,.34],[.85,.17,.48]])
     part(timber,a,a+.010,Math.max(b,lowerRailTop),hi,.008,.047,.53);
    const lock=.294,latch=.795;
    part(metal,latch-.10,latch+.046,lock-.038,lock+.032,.035,.057,.83);
    part(metal,latch-.157,latch-.035,lock-.006,lock+.010,.023,.070,.92);
    for(const [a,b] of [[latch-.08,lock-.027],[latch+.023,lock-.027],[latch-.08,lock+.022],[latch+.023,lock+.022]])
     box(metal,u+.081,h(b),x(a),.009,.013,.013,1);
    box(metal,u+.079,h(lock+.005),x(latch-.025),.010,.026,.014,.47);
   }
   continue;
  }
  for(let i=0;i<planks;i++){
   const bottom=rearFloor+.07+noise(i*7+side)*.045,h=2.55-noise(i*17+side)*.055;
   box(wood,u,bottom+h/2,v0+leafLength*(i+.5)/planks,.105,h,leafLength/planks-.009,.83+noise(i*11+side)*.17);
  }
  for(const y of[rearFloor+.43,rearFloor+1.36,rearFloor+2.39]){
   box(wood,u-side*.07,y,v0+leafLength/2,.055,.12,leafLength+.04,.87);
   for(let j=0;j<6;j++)box(metal,u-side*.107,y,v0+leafLength*(j+.5)/6,.028,.042,.042,.81);
  }
  for(const y of[rearFloor+.5,rearFloor+2.3])box(metal,u-side*.087,y,v0+.06,.07,.21,.075,.85);
 }
 // Continuous walkable infill over the coarse terrain mesh. Its elevation is
 // supplied by the same finished-ground sampler as the pedestrian QA points.
 // castle.js uses this component to clip the duplicate mapped path only here.
 const floorVertices=[],floorFront=.25,floorBack=-depth-.5;
 const alongN=Math.ceil((floorFront-floorBack)/.42),acrossN=Math.ceil(g.width/.42);
 const floorBounds={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};
 const floorPoint=(t,v)=>{
  const u=rearCenter*clamp(-v/depth,0,1)+t*g.width;
  const p=[u,floorLocal(u,v),v],world=tr(...p);
  floorBounds.x0=Math.min(floorBounds.x0,world[0]);floorBounds.x1=Math.max(floorBounds.x1,world[0]);
  floorBounds.z0=Math.min(floorBounds.z0,world[2]);floorBounds.z1=Math.max(floorBounds.z1,world[2]);
  return p;
 };
 for(let j=0;j<alongN;j++)for(let i=0;i<acrossN;i++){
  const va=floorBack+(floorFront-floorBack)*j/alongN,vb=floorBack+(floorFront-floorBack)*(j+1)/alongN,ua=i/acrossN-.5,ub=(i+1)/acrossN-.5;
  quad(floorVertices,floorPoint(ua,va),floorPoint(ua,vb),floorPoint(ub,vb),floorPoint(ub,va));
 }
 raw(keyFor(g.regionId,'almenara-suelo','unknown','path'),floorVertices,.96);
 qa.surfaces.push({component:'almenara-suelo',box:floorBounds,sampled:true,publicWalkingSurface:true,source:'interpolated-finished-gate-floor',localRange:{v0:floorBack,v1:floorFront,width:g.width}});
 // Thin stone thresholds follow the finished ground supplied by castle.js.
 for(const v of[.12,-depth+.12,-depth-.31]){
  const out=[],w=v>0?g.width-.12:rearWidth-.1,x=v>0?0:rearCenter,d=.17;
  const a=[x-w/2,floorLocal(x-w/2,v-d/2)+.018,v-d/2],b=[x+w/2,floorLocal(x+w/2,v-d/2)+.018,v-d/2],cc=[x+w/2,floorLocal(x+w/2,v+d/2)+.018,v+d/2],dd=[x-w/2,floorLocal(x-w/2,v+d/2)+.018,v+d/2];
  quad(out,dd,cc,b,a);raw(ashlar,out,.89);
 }
 const axis=[s,0,c],frontCenter=tr(0,4.2,-thick/2),frontFloorPoint=[g.x,floor(0,0),g.z];
 const walkCenterline=[3,1,0,-thick,-2,-3.5,-5,-depth,-7.3,-8.8,-10.4].map(v=>{
  const u=rearCenter*clamp(-v/depth,0,1),p=tr(u,0,v);return[p[0],floor(u,v),p[2]];
 });
 const oculiQA=oculi.map(o=>({center:tr(o.x,o.y,-thick/2),axis,radius:.475,throatRadius:o.r,wallThickness:thick,shape:'trefoil',innerMouth:'round',innerCenter:tr(o.x,o.y,-thick-.029)}));
 const rearSlits=slits.map(x=>({center:tr(x,slitBottom+slitHeight/2,-depth+.33),axis,width:slitWidth,height:slitHeight,wallThickness:.66}));
 const modelQA={id:g.id,x:g.x,z:g.z,yaw:g.yaw,base:g.base,width:g.width,height:g.height,depth,passageDepth:depth,frontCenter,frontFloorPoint,facadeThickness:thick,walkCenterline,walkWidth:2.25,oculi:oculiQA,rearSlits,paintedMark,rearRender,lateralRecess:detail==='context'?null:lateralRecess,rearExit:{center:tr(rearCenter,rearFloor,-depth),width:rearWidth,height:rearHeight,shape:'segmental'},documented:['pointed-west-arch','two-trefoil-oculi','two-round-inner-mouths','lower-segmental-east-arch','three-upper-slits','folded-timber-leaves','two-board-frame-and-low-lock-one-documented-face','battered-piers','lateral-rear-stair'],metricStatus:'visual-estimates-not-a-metric-survey',sourceKeys:['bivaldi-jh4-388','seranco-2019','foto-ricsol-2022','fortmed-2020','almenara-restoration-2017']};
 qa.almenara=modelQA;
 qa.portals.push({...g,...modelQA,openingBottom:floor(0,0),openingCrown:g.base+g.height,facadeSource:'seranco-2019; bivaldi-jh4-388; ricsol-front-and-reverse'});
 qa.features.push({...modelQA,id:'almenara-distinct-front-and-rear'});
 stats.gates.push({id:g.id,coordinates:g.coordinate,width:g.width,height:g.height,depth,facadeThickness:thick,opening:true,form:'thin pointed facade, two trefoil oculi, vaulted chamber, lower segmental rear exit, three upper slits, folded studded leaves',planConfidence:'OSM wall/path intersection',elevationConfidence:'observed photographic form; interpreted dimensions',restorationContext:'2017 consolidation, current surviving composite fabric'});
 return modelQA;
}
