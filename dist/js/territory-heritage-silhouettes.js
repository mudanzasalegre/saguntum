// Startup-only geometry. No textures, network, visit constructors or collision.
// Measurements follow the current authored models, not new measured reconstructions.
const C={
 paleLime:0xd9d4c7,blueAshlar:0x9da2a0,sangreGlaze:0x395b83,salvadorGlaze:0x35476a,
 // Approximate solid colour from the authored Santa María / Berenguer tiled roofs.
 ashlar:0xc2b39e,tile:0x9b816c,brick:0xa46e59,trim:0xc7b394,iron:0x55514c,
 lime:0xcbc0ac,court:0xa49883,stage:0xb1a389,bowl:0x928474,tread:0xc7c0ad,metal:0xc2c3b9
};
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
const mean=poly=>poly.reduce(([x,z],p)=>[x+p[0]/poly.length,z+p[1]/poly.length],[0,0]);
const open=ring=>ring.length>1&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]?ring.slice(0,-1):ring;
const ids=Object.freeze({
 'plaza-mayor':['203070952','1303693357','cat-3458401YJ3935G_part1-0'],
 theatre:['203140142','cat-3556901YJ3935N_part1-0','cat-3556901YJ3935N_part2-0'],
 berenguer:['733321157','cat-3558202YJ3935G_part1-0','cat-3558202YJ3935G_part2-0','cat-3558202YJ3935G_part3-0','cat-3558202YJ3935G_part4-0']
});
// Catastro core parts only, copied from berenguer-context.json. The two
// adjoining 3558201 parcels and the 3558249 service volume are not claimed.
const berenguerParts=[
 [[-.2790876,39.6786012],[-.2790885,39.6786716],[-.2790808,39.678719],[-.278902,39.6787191],[-.2789091,39.6786384],[-.2789621,39.6786416],[-.2789656,39.6786822],[-.2789991,39.6786838],[-.2790086,39.6785923]],
 [[-.2790876,39.6786012],[-.2789338,39.6785841],[-.2789561,39.6785351],[-.2790873,39.6785533]],
 [[-.2790808,39.678719],[-.2790739,39.6787638],[-.2788981,39.6787643],[-.278902,39.6787191]],
 [[-.2789338,39.6785841],[-.2789715,39.6785883],[-.2789601,39.6786215],[-.2789196,39.6786146]]
];
// Coordinates of the exclusively modelled cadastral parts, from the two
// versioned visit context files. Auxiliary annexes retain their existing city
// meshes; these low figures never claim them via a bounding box.
const sacredParts={
 sangre:{
  1:[[-0.2773394,39.6781481],[-0.2774193,39.6781722],[-0.2774104,39.6781928],[-0.2773291,39.6781687]],
  3:[[-0.2771414,39.6781984],[-0.2772019,39.6782158],[-0.2771908,39.6782401],[-0.2771309,39.6782232]],
  4:[[-0.2773291,39.6781687],[-0.2774104,39.6781928],[-0.2773801,39.6782608],[-0.2773023,39.6782395],[-0.2772888,39.6782674],[-0.2771908,39.6782401],[-0.2772019,39.6782158],[-0.2771414,39.6781984],[-0.2771735,39.6781225],[-0.277234,39.6781391],[-0.2772459,39.6781169],[-0.2773381,39.6781427],[-0.2773357,39.6781469],[-0.2773394,39.6781481]],
  5:[[-0.2771895,39.6780857],[-0.2772754,39.6781085],[-0.2772674,39.678123],[-0.2772459,39.6781169],[-0.277234,39.6781391],[-0.2771735,39.6781225]],
  6:[[-0.2772329,39.6782238],[-0.2772122,39.6781926],[-0.2772267,39.6781606],[-0.2772665,39.6781481],[-0.277309,39.6781598],[-0.2773268,39.6781908],[-0.2773139,39.6782212],[-0.2772726,39.6782338]],
  9:[[-0.2773023,39.6782395],[-0.2773801,39.6782608],[-0.2773705,39.6782828],[-0.2772911,39.6782627]],
 },
 salvador:{
  1:[[-0.2727177,39.676747],[-0.27278,39.6767577],[-0.2727744,39.6767864],[-0.2727113,39.6767795]],
  2:[[-0.2723839,39.6767515],[-0.2724644,39.6767602],[-0.2724453,39.6768543],[-0.2723772,39.6768479],[-0.2723425,39.6768181],[-0.2723464,39.6767757]],
  4:[[-0.2725645,39.6766961],[-0.2725783,39.6766984],[-0.2725659,39.676753],[-0.2724679,39.6767431],[-0.2724705,39.676733],[-0.2724647,39.6767323],[-0.2724733,39.676683],[-0.2724805,39.676684],[-0.272486,39.6766554],[-0.272569,39.6766754]],
  5:[[-0.2727113,39.6767795],[-0.272751,39.6767836],[-0.2727272,39.6768944],[-0.2727336,39.6768996],[-0.2727125,39.676915],[-0.2726287,39.6769081],[-0.2726265,39.676931],[-0.2725329,39.6769242],[-0.2725353,39.6769017],[-0.2725483,39.6769029],[-0.2725515,39.6768796],[-0.2724426,39.6768695],[-0.2724679,39.6767431],[-0.2727132,39.6767689]],
 },
};
const sacredIds={
 sangre:[...Object.keys(sacredParts.sangre).map(n=>'cat-3657314YJ3935H_part'+n+'-0')],
 salvador:[...Object.keys(sacredParts.salvador).map(n=>'cat-4056919YJ3945E_part'+n+'-0')]
};
function localFrame(place,centre,yaw,atlasProject,registerFrame,project){
 const f=registerFrame(place,project),a=atlasProject(...centre),c=Math.cos(yaw),s=Math.sin(yaw);
 const at=(x,z)=>f.world(a.x+c*x+s*z,a.z-s*x+c*z);
 const local=ll=>{const p=atlasProject(...ll),x=p.x-a.x,z=p.z-a.z;return [c*x-s*z,s*x+c*z];};
 return {at,local};
}
function batch(T,at){
 const positions=[],colors=[],color=new T.Color();
 function tri(a,b,c,shade){
  color.setHex(shade);
  for(const [x,y,z] of [a,b,c]){const p=at(x,z);positions.push(p.x,y,p.z);colors.push(color.r,color.g,color.b);}
 }
 function quad(a,b,c,d,shade){tri(a,b,c,shade);tri(a,c,d,shade);}
 const point=([x,z],y)=>[x,y,z];
 function cap(ring,y,shade){
  const vectors=ring.map(p=>new T.Vector2(p[0],p[1]));
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(vectors,[]))tri(point(ring[c],y),point(ring[b],y),point(ring[a],y),shade);
 }
 function prism(ring,y0,y1,shade,top=shade){
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];quad(point(a,y0),point(b,y0),point(b,y1),point(a,y1),shade);}
  cap(ring,y1,top);
 }
 const box=(x,z,w,d,y0,y1,shade,top=shade)=>prism(rect(x,z,w,d),y0,y1,shade,top);
 function gable(x,z,w,d,y,rise,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),p=(u,yy,v)=>[x+c*u+s*v,yy,z-s*u+c*v];
  for(const sign of [-1,1]){
   const v=sign*d/2;quad(p(-w/2,y,v),p(w/2,y,v),p(w/2,y+rise,0),p(-w/2,y+rise,0),C.tile);
  }
  for(const sign of [-1,1]){
   const u=sign*w/2;tri(p(u,y,-d/2),p(u,y,d/2),p(u,y+rise,0),C.lime);
  }
 }
 function mesh(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();g.computeBoundingSphere();
  // No extra draw per material or shadow render of the distant silhouettes.
  return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide}));
 }
 return {tri,quad,cap,prism,box,gable,mesh,vertexCount:()=>positions.length/3};
}
function church(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const {at,local}=localFrame(place,record.coordinate,1.173,atlasProject,registerFrame,project);
 // Same mapped floor fit as createSantaMaria, and independent street datum for tower.
 const heights=open(record.footprint).map(ll=>project(...ll)).map(p=>heightAt(p.x,p.z)).sort((a,b)=>a-b);
 const threshold=at(-21.55,.35),base=Math.max(heights[Math.floor(heights.length/2)]+.12,heightAt(threshold.x,threshold.z)+.14);
 const g=batch(T,at);
 // Three roof bands from santa-maria.js, with their stepped height and axis.
 const sections=[[-21.9,-16.5,13.7,16],[-16.5,-8.2,16,22.5],[-8.2,-1.2,25.2,27.7],[-1.2,5.8,27.7,25.2],[5.8,14.4,22.5,16],[14.4,19.8,16,13.7]];
 for(const [x0,x1,y0,y1] of sections){
  const z0=-27.25,z1=x0>=-8.2&&x1<=5.8?8.8:14.85,y=Math.min(y0,y1);
  g.box((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,base-.5,base+y,C.ashlar);
  g.quad([x0,base+y0+.1,z0],[x1,base+y1+.1,z0],[x1,base+y1+.1,z1],[x0,base+y0+.1,z1],C.tile);
  for(const z of [z0,z1])g.quad([x0,base+y,z],[x1,base+y,z],[x1,base+y1+.1,z],[x0,base+y0+.1,z],C.ashlar);
 }
 const apse=[[-8.2,8.8],[-8.2,14.85],[-4.9,18.15],[2.5,18.9],[5.8,14.85],[5.8,8.8]];
 g.prism(apse,base-.5,base+25.15,C.ashlar);
 const peak=[-1.2,base+27.7,14.85];
 for(let i=0;i<apse.length-1;i++){const a=apse[i],b=apse[i+1];g.tri([a[0],base+25.2,a[1]],[b[0],base+25.2,b[1]],peak,C.tile);}
 g.tri([-8.2,base+25.2,8.8],[5.8,base+25.2,8.8],peak,C.tile);
 // Preserve the two registered lantern masses at the feet when approaching.
 // Positions and roof-relative heights follow the native model, not new survey.
 for(const [x,z,r,h,level] of [
  [10.20,-21.20,1.26,3.53,22.5+(16.9-22.5)*(10.20-6.15)/(14.4-6.15)],
  [-10.28,-18.05,1.22,3.51,16.9+(22.5-16.9)*(-10.28+16.5)/(-8.55+16.5)]
 ]){
  const ring=radius=>Array.from({length:8},(_,i)=>{const a=Math.PI/8+i*Math.PI/4;return [x+radius*Math.sin(a),z+radius*Math.cos(a)];});
  const roof=base+level,shoulder=ring(1.10*r),upper=ring(.82*r);
  g.prism(shoulder,roof-1.10,roof+2.03,C.trim);
  for(let i=0;i<8;i++){
   const j=(i+1)%8,p=([u,v],y)=>[u,roof+y,v];
   g.quad(p(shoulder[i],2.03),p(shoulder[j],2.03),p(upper[j],2.74),p(upper[i],2.74),0x40515f);
   g.tri(p(upper[i],2.74),p(upper[j],2.74),[x,roof+h-.16,z],0x40515f);
  }
 }
 const [x,z]=local(record.towerCoordinate),tower=open(record.towerFootprint).map(local),t=at(x,z),foot=heightAt(t.x,t.z);
 const xs=tower.map(p=>p[0]),zs=tower.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs);
 g.prism(tower,foot-.3,foot+20.2,C.ashlar);
 g.box(x,z,w,d,foot+20.2,foot+32.1,C.brick);
 g.box(x,z,w+.45,d+.45,foot+31.75,foot+32.1,C.trim);
 for(const u of [-1,1])for(const v of [-1,1])g.box(x+u*(w/2-.62),z+v*(d/2-.62),1.24,1.24,foot+32.1,foot+41.3,C.brick);
 g.box(x,z,w+.48,d+.48,foot+41.3,foot+41.85,C.ashlar);
 // Thin, dark cap and ironwork read as a crown rather than another masonry storey.
 for(const u of [-1,1])for(const v of [-1,1])g.box(x+u*.88,z+v*.88,.19,.19,foot+42,foot+51.15,C.iron);
 const cap=rect(x,z,2.1,2.1);
 for(let i=0;i<4;i++){const a=cap[i],b=cap[(i+1)%4];g.tri([a[0],foot+51.15,a[1]],[b[0],foot+51.15,b[1]],[x,foot+53.18,z],C.iron);}
 g.box(x,z,.11,.11,foot+53.15,foot+58,C.iron);
 return g.mesh();
}
function theatre(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const {at}=localFrame(place,record.coordinate,-.5027,atlasProject,registerFrame,project),p=at(0,0),base=heightAt(p.x,p.z)-.65,g=batch(T,at);
 // Eight radial courses summarize the documented 6/8/9 bands, without
 // replacing the visit or cutting the terrain when the landmark is far away.
 const bands=[[0,2.75,.08],[2.75,5.5,.08],[5.5,8,.08],[8,11.15,.85],[11.15,14,2.55],[14,17,3.96],[17,20.75,5.87],[20.75,24.5,8.68],[24.5,29.3,11.5],[29.3,33.5,14.15]];
 function point(r,a,y){
  const x=r*Math.cos(a),z=r*Math.sin(a),q=at(x,z);
  // Finer tessellation and a short clearance only inside the 16 m orchestra.
  return [x,Math.max(base+y,heightAt(q.x,q.z)+(r<=8?.52:.26)),z];
 }
 const slices=24;
 for(const [i,[r0,r1,y]] of bands.entries()){
  for(let j=0;j<slices;j++){
   const a=j*Math.PI/slices,b=(j+1)*Math.PI/slices,modern=i>=4&&i<=9&&Math.min(j,slices-1-j)>=[4,4,5,5,6,6][i-4];
   const p=point(r0,a,y),q=point(r0,b,y),r=point(r1,b,y),s=point(r1,a,y),shade=modern?C.tread:C.bowl;
   if(r0===0)g.tri(p,r,s,shade);else g.quad(p,q,r,s,shade);
   if(i&&bands[i-1][2]!==y){const before=bands[i-1][2],u=point(r0,a,before),v=point(r0,b,before);g.quad(u,v,q,p,shade);}
  }
 }
 // Preserve the main asymmetry of the ICV 2025 / PNOA 2024 crown at
 // distance. Two high banks (42–87.48° and 92.52–124°) are separated
 // by the opening; the rest summarizes supported stonework, not seats.
 const crown=[[0,27,15.7,13.9,C.bowl],[27,42,17.15,17.15,C.bowl],
  [42,87.48,17.80,20.2,C.tread],[92.52,124,17.80,20.2,C.tread],
  [124,153,17.15,17.15,C.bowl],[153,180,15.7,13.9,C.bowl]];
 const da=Math.PI/24,rad=Math.PI/180;
 const cuts=[...new Set([...Array.from({length:25},(_,i)=>i*7.5),...crown.flatMap(s=>s.slice(0,2))])].sort((a,b)=>a-b);
 function innerRim(degrees,y){
  const n=degrees/7.5,j=Math.floor(n),t=n-j;
  const a=point(33.5,j*da,y);
  if(!t)return a;
  const b=point(33.5,(j+1)*da,y);
  return a.map((v,i)=>v+(b[i]-v)*t);
 }
 const outsideFoot=p=>[p[0],base+9,p[2]];
 let last=null;
 for(let j=1;j<cuts.length;j++){
  const a=cuts[j-1],z=cuts[j],m=(a+z)*.5;
  const sector=crown.find(([l,r])=>m>l&&m<r);
  const aBase=innerRim(a,14.15),zBase=innerRim(z,14.15);
  if(!sector){
   if(last)g.quad(last.inEnd,last.outEnd,outsideFoot(last.outEnd),aBase,C.stage);
   last=null;continue;
  }
  const [,,inside,outside,shade]=sector;
  const aIn=innerRim(a,inside),zIn=innerRim(z,inside);
  const aOut=point(38.65,a*rad,outside),zOut=point(38.65,z*rad,outside);
  if(last&&last.sector!==sector)g.quad(aIn,aOut,last.outEnd,last.inEnd,C.stage);
  if(!last&&a>0)g.quad(aBase,outsideFoot(aOut),aOut,aIn,C.stage);
  g.quad(aIn,zIn,zOut,aOut,shade);
  g.quad(aBase,zBase,zIn,aIn,shade);
  g.quad([aOut[0],base+9,aOut[2]],[zOut[0],base+9,zOut[2]],zOut,aOut,C.stage);
  last={sector,inEnd:zIn,outEnd:zOut};
 }
 g.box(0,-3.3,44,6.4,base-1,base+1.2,C.stage);
 // Two faces of the open rear gallery, not a solid block that seals
 // both the roof margin and the rear terraces of the narrow bodies.
 const north=rect(0,-22.75,53.6,.85),low=base-5,high=base+20.20;
 // Legible nine-window band of the city facade (theatre.js, north
 // elevation and Mike1979 2014). In-plane shades only: no thin overlays,
 // fake glazing, walkable openings or distant render of the interior.
 const northZ=north[0][1],sill=base+14.15,head=sill+1.80;
 const northFace=(a,b,y0,y1,shade=C.stage)=>g.quad([a,y0,northZ],[b,y0,northZ],[b,y1,northZ],[a,y1,northZ],shade);
 northFace(north[0][0],north[1][0],low,sill);
 northFace(north[0][0],north[1][0],head,high);
 let end=north[0][0];
 for(let i=-4;i<=4;i++){
  const a=i*4.85-.775,b=i*4.85+.775;
  northFace(end,a,sill,head);
  northFace(a,b,sill,head,0x817564);
  end=b;
 }
 northFace(end,north[1][0],sill,head);
 for(let i=1;i<4;i++){
  const at=([x,z],y)=>[x,y,z],a=north[i],b=north[(i+1)%4];
  g.quad(at(a,low),at(b,low),at(b,high),at(a,high),C.stage);
 }
 g.cap(north,high,C.stage);
 g.box(0,-18.35,52.75,.72,base-5,base+20.20,C.stage);
 g.quad([-22.35,base+16.40,-22.325],[22.45,base+16.40,-22.325],
  [22.45,base+16.40,-18.71],[-22.35,base+16.40,-18.71],C.ashlar);
 // Avoid restoring the old boxes when the full wings leave the distance
 // window. This compact outline mirrors theatre-scenic-wings.js without
 // introducing a startup import, lateral roof, or new geometric claim.
 const walls=[
  {sign:-1,low:[-29.2,-15.65,13.7,17.2],inner:-22.35,outer:-27.22,front:-4.63,back:-22.86,
   slot:[-18.40,-9.92,1.75],terraces:[19.41,16.55],screen:[-35.64,-27.07,-4.09,-2.24],join:[-27.31,-26.57]},
  {sign:1,low:[29.1,-15.15,13.3,15.8],inner:22.45,outer:27.55,front:-4.73,back:-22.78,
   slot:[-14.46,-9.89,2.08],terraces:[16.55,16.55],screen:[27.38,36.03,-4.16,-2.20],join:[26.87,27.61]}
 ];
 for(const {sign,low,inner,outer,front,back,slot:[far,near,depth],terraces,screen:[sx0,sx1,sz0,sz1],join:[jx0,jx1]} of walls){
  const y0=base-6,y1=base+20.20,notch=outer-sign*depth;
  g.box(...low,y0,base+1.05,C.stage,C.ashlar);
  const ring=[[inner,back],[outer,back],[outer,far],[notch,far],[notch,near],[outer,near],[outer,front],[inner,front]];
  // A thin coping ribbon follows the perimeter; the terraces stay
  // recessed and the central notch reads open. No interior above it.
  const inside=ring.map(([x,z],i)=>{
   const [px,pz]=ring.at(i-1),[nx,nz]=ring[(i+1)%ring.length];
   return [x-sign*.6*(Math.sign(z-pz)+Math.sign(nz-z)),z+sign*.6*(Math.sign(x-px)+Math.sign(nx-x))];
  });
  const point=([x,z],y)=>[x,y,z];
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length;
   g.quad(point(ring[i],y0),point(ring[j],y0),point(ring[j],y1),point(ring[i],y1),C.stage);
   g.quad(point(ring[i],y1),point(ring[j],y1),point(inside[j],y1),point(inside[i],y1),C.ashlar);
  }
  const lo=Math.min(inner,outer)+.6,hi=Math.max(inner,outer)-.6;
  for(const [a,b,y] of [[back+.6,far-.24,terraces[0]],[near+.24,front-.6,terraces[1]]])
   g.quad([lo,base+y,a],[hi,base+y,a],[hi,base+y,b],[lo,base+y,b],C.ashlar);
  g.box((sx0+sx1)/2,(sz0+sz1)/2,sx1-sx0,sz1-sz0,y0,y1,C.stage,C.ashlar);
  g.box((jx0+jx1)/2,(sz0+front)/2,jx1-jx0,sz0-front,y0,y1,C.stage,C.ashlar);
 }
 const z0=-18.70,z1=-4.55,h=z=>base+20.20+(z-z1)*.075;
 g.quad([-23.05,h(z0),z0],[23.05,h(z0),z0],[23.05,h(z1),z1],[-23.05,h(z1),z1],C.metal);
 return g.mesh();
}
function house(env,place){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env,f=registerFrame(place,project),g=batch(T,f.world);
 const poly=berenguerParts.map(points=>points.map(ll=>{const p=atlasProject(...ll);return [p.x,p.z];}));
 const p=f.world(-84.48,26.27),front=heightAt(p.x,p.z)+.28;
 // Berenguer's two-volume street elevations, terracotta roofs and open patio.
 // The adjacent small annexes stay with the ordinary/context geometry.
 g.prism(poly[2],front-.4,front+14,C.lime);
 const [fx,fz]=mean(poly[2]),a=poly[2][1],b=poly[2][2];
 g.gable(fx,fz,Math.hypot(b[0]-a[0],b[1]-a[1])+.56,5.65,front+14,1.15,-Math.atan2(b[1]-a[1],b[0]-a[0]));
 g.prism(poly[0],61.85,71.72,C.lime,C.court);
 g.gable(-89.7,39.2,12.45,7.1,71.75,1.20,Math.PI/2);
 g.gable(-84.6,33.2,15.6,4.5,71.75,1.0);
 g.gable(-80.18,36.4,6.5,4.9,71.75,.86,Math.PI/2);
 g.prism(poly[1],61.85,72.65,C.lime,C.court);
 const [x,z]=mean(poly[1]);g.gable(x,z,13.4,5.5,72.65,1.08,-.15);
 g.prism(poly[3],61.85,67.30,C.lime,C.court);
 const houseVertices=g.vertexCount();
 // Only the two photographed plaza-facing reaches of today's Diana wall.
 // Same register/datum as createBerenguer; no western return, terrace or temple.
 const diana=[[-.278743,39.6785668],[-.2787898,39.678586],[-.2789173,39.6786198]].map(ll=>atlasProject(...ll));
 function band(a,b,from,atA,atB,width,shade){
  const dx=b.x-a.x,dz=b.z-a.z,scale=width/(2*Math.hypot(dx,dz)),nx=-dz*scale,nz=dx*scale;
  const ring=[[a.x+nx,a.z+nz],[b.x+nx,b.z+nz],[b.x-nx,b.z-nz],[a.x-nx,a.z-nz]];
  const y=[atA,atB,atB,atA],p=([x,z],h)=>[x,h,z];
  for(let i=0;i<4;i++){const j=(i+1)%4;g.quad(p(ring[i],from),p(ring[j],from),p(ring[j],y[j]),p(ring[i],y[i]),shade);}
  g.quad(...ring.map((r,i)=>p(r,y[i])),shade);
 }
 for(let i=0;i<2;i++){
  const a=diana[i],b=diana[i+1];
  band(a,b,62.10,66.10,66.10,.72,0xb7a58d);
  band(a,b,66.10,71.00,i===0?72:71.10,.44,0xa69b87);
 }
 const mesh=g.mesh();
 mesh.userData.currentDianaFrom=houseVertices;
 return mesh;
}
// Small profile helpers share the existing one-mesh, vertex-colour batch.
function archedHole(width,base,height,rise){
 const w=width/2,spring=base+height-rise;
 return [[-w,base],[w,base],...Array.from({length:9},(_,i)=>[w*Math.cos(i*Math.PI/8),spring+rise*Math.sin(i*Math.PI/8)])];
}
function panel(T,g,outline,holes,at,color){
 const xy=ring=>ring.map(([x,y])=>new T.Vector2(x,y)),points=[outline,...holes].flat();
 for(const tri of T.ShapeUtils.triangulateShape(xy(outline),holes.map(xy)))g.tri(...tri.map(i=>at(...points[i])),color);
}
function dome(g,x,z,base,radius,rise,material,angle=0){
 const corners=8,levels=4;
 const at=(i,j)=>{
  const t=(Math.PI*.5)*j/levels,a=angle+i*2*Math.PI/corners,r=radius*Math.cos(t);
  return [x+r*Math.cos(a),base+rise*Math.sin(t),z+r*Math.sin(a)];
 };
 for(let i=0;i<corners;i++)for(let j=0;j<levels;j++){
  const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
  if(j===levels-1)g.tri(a,b,c,material);else g.quad(a,b,c,d,material);
 }
}
function sacredFrame(env,place,record,yaw){
 const {THREE:T,atlasProject,registerFrame,project}=env;
 const {at,local}=localFrame(place,record.coordinate,yaw,atlasProject,registerFrame,project);
 return {T,g:batch(T,at),poly:n=>sacredParts[record.id][n].map(local),at};
}
function foot(env,at,ring,base){
 return Math.min(base-.25,...ring.map(([x,z])=>{const p=at(x,z);return env.heightAt(p.x,p.z)-.1;}));
}
function sangre(env,place,record){
 // Absolute datum, frame and sections match the current authored visit.
 const base=65.28,cx=1.72,cz=2.85,front=-8.57,{T,g,poly,at}=sacredFrame(env,place,record,1.23);
 for(const [id,y] of [[1,8.17],[9,8.17],[4,8.17],[3,10.63],[5,10.63]]){
  const ring=poly(id);g.prism(ring,foot(env,at,ring,base),base+y,C.paleLime,C.tile);
 }
 // Main wall rises with the photographed profile, not a generic pediment.
 const half=[[-6.48,0],[-6.48,8.15],[-5.65,8.34],[-5.13,9.35],[-4.62,9.92],[-3.92,10.93],[-3.03,11.62],
  [-2.30,12.02],[-1.20,12.32],[-.48,13.03],[0,13.05]];
 const facade=[...half,...half.slice(0,-1).reverse().map(([x,y])=>[-x,y])];
 panel(T,g,facade,[],(x,y)=>[cx+x,base+y,front-.22],C.paleLime);
 g.gable(cx,-4.6125,7.375,13.08,base+8.17,3.74,Math.PI/2);
 g.gable(.95,10.35,5.85,16.50,base+10.63,1.10,Math.PI/2);
 for(const sign of [-1,1])g.gable(cx+sign*5.68,cz,9.15,3.55,base+10.63,1.26);
 const drum=poly(6);
 g.prism(drum,base+8.16,base+12.89,C.paleLime,C.sangreGlaze);
 dome(g,cx,cz,base+12.88,4.72,5.61,C.sangreGlaze,Math.PI/8);
 // A single, unfilled opening, matching the documented espadaña; no extra lantern.
 const bell=12.52;
 const bellProfile=[[-.86,0],[.86,0],[.86,1.85],[.63,2.14],[.42,2.42],[.25,2.08],[-.25,2.08],[-.42,2.42],[-.63,2.14],[-.86,1.85]];
 for(const face of [-1,1])panel(T,g,bellProfile,[archedHole(.76,.23,1.45,.38)],(x,y)=>[cx+x,base+bell+y,front+face*.26],C.brick);
 g.box(cx,front,.43,.50,base+bell+2.06,base+bell+2.59,C.brick);
 g.box(cx,front,.055,.055,base+bell+2.58,base+bell+3.4,C.iron);
 return g.mesh();
}
function salvador(env,place,record){
 const base=45.95,cx=1.90,front=-16.05,back=8.52,{T,g,poly,at}=sacredFrame(env,place,record,1.44);
 for(const [id,y] of [[5,10.12],[2,10.38],[4,7.81]]){
  const ring=poly(id);g.prism(ring,foot(env,at,ring,base),base+y,id===4?C.paleLime:C.ashlar,C.tile);
 }
 g.gable(cx,(front+back)/2,back-front+.35,14.05,base+10.12,3.43,Math.PI/2);
 const apse=poly(2);
 for(let i=0;i<apse.length;i++){const a=apse[i],b=apse[(i+1)%apse.length];g.tri([a[0],base+10.39,a[1]],[b[0],base+10.39,b[1]],[1.99,base+12.12,12.08],C.tile);}
 // The lower glazed Communion dome is separated from the flat tower crown.
 dome(g,-9.5,4.3,base+8.13,2.58,2.58,C.salvadorGlaze);
 const tower=poly(1);
 g.prism(tower,foot(env,at,tower,base),base+11.59,C.blueAshlar);
 for(let i=0;i<tower.length;i++){
  const [x,z]=tower[i],[xx,zz]=tower[(i+1)%tower.length],length=Math.hypot(xx-x,zz-z);
  const outline=[[-length/2,11.58],[length/2,11.58],[length/2,17.20],[-length/2,17.20]];
  // Same ordered cadastral edges as the detailed church: east remains sealed.
  const holes=i===3?[]:[archedHole(i===1?1.20:1.42,12.62,3.62,.64)];
  panel(T,g,outline,holes,(u,y)=>[x+(xx-x)*(u/length+.5),base+y,z+(zz-z)*(u/length+.5)],C.blueAshlar);
 }
 g.cap(tower,base+17.28,C.trim);
 return g.mesh();
}

// Use the same metre grid and reference faces as the two existing full
// models. No import of their scene/texture modules and no change in their data.
function shellFrame({atlasProject,registerFrame,project},place,record,findAxis){
 const ring=open(record.footprint).map(ll=>atlasProject(...ll)),f=registerFrame(place,project);
 const {x,z,yaw}=findAxis(ring),c=Math.cos(yaw),s=Math.sin(yaw);
 const at=(u,v)=>f.world(x+u*c+v*s,z-u*s+v*c);
 const poly=ring.map(p=>[c*(p.x-x)-s*(p.z-z),s*(p.x-x)+c*(p.z-z)]);
 return {at,poly};
}
function pairAxis(a,b){
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:-Math.atan2(b.z-a.z,b.x-a.x)};
}
function simpleExtrude(T,g,outline,holes,z0,z1,tint){
 const point=z=>(x,y)=>[x,y,z];
 for(const z of [z0,z1])panel(T,g,outline,holes,point(z),tint);
 for(const ring of [outline,...holes])for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  g.quad(point(z0)(...a),point(z0)(...b),point(z1)(...b),point(z1)(...a),tint);
 }
}
function soledad(env,place,record){
 // The source is Calvario's chapel only. Do not copy its terraces,
 // steps, fourteen stations, cypresses, paths or replacement ground.
 const {THREE:T,heightAt}=env,{at,poly}=shellFrame(env,place,record,p=>pairAxis(p[0],p[1])),g=batch(T,at);
 const w=(poly[1][0]-poly[0][0])/2,y=(x,z)=>{const p=at(x,z);return heightAt(p.x,p.z);};
 const base=(y(-w,0)+y(w,0))/2+.80;
 const contact=Math.min(...poly.map(([x,z])=>y(x,z)),y(-w,-.27),y(w,-.27),y(0,-.27))-.48;
 const lime=0xe7e4d6,tile=0xb17a58,ochre=0xc48b4e,trim=0xf1e7d3,door=0x76756b;
 // The south polygon follows the irregular photographed apsidal perimeter.
 // The 20 m² southern catastral smoothing of the generic 8 m block is not
 // roof in the high model or in the ICV contrast; do not extend a box there.
 g.prism(poly,contact,base+4.50,lime,tile);
 const apse=poly.slice(2,11),apex=[0,base+6.95,7.21];
 g.prism(apse,base+4.49,base+5.90,lime,tile);
 for(let i=0;i<apse.length;i++){const a=apse[i],b=apse[(i+1)%apse.length];g.tri([a[0],base+5.91,a[1]],[b[0],base+5.91,b[1]],apex,tile);}
 // The same nave and lower lateral roof levels as calvario.js, simplified in sections.
 const n=3.64,z0=.30,z1=7.12,eave=base+6.15,ridge=base+7.70;
 g.box(0,(z1+z0)/2,2*n,z1-z0,base+4.49,eave,lime);
 for(const side of [-1,1]){
  const x=side*n,s=side*(w+.15);
  g.quad([x,eave,z0],[x,eave,z1],[0,ridge,z1],[0,ridge,z0],tile);
  const a=[s,base+4.55,z0],b=[s,base+4.55,6.96],c=[side*3.57,base+5.12,6.96],d=[side*3.57,base+5.12,z0];
  g.quad(a,b,c,d,tile);
 }
 g.tri([-n,eave,z1],[n,eave,z1],[0,ridge,z1],lime);
 const scale=w/5.53;
 const fl=[[-w,contact],[-w,base+5.75]];
 const right=[[w-.25,5.75],[w-.30,6],[4.57*scale,6.14],[4.17*scale,6.46],[3.53*scale,7.37],
  [3.47*scale,7.47],[2.98*scale,7.47],[2.71*scale,7.69],[2.52*scale,8.32],[1.15,8.32],[.93,8.50]];
 const outline=[...fl,...right.map(([x,h])=>[-x,base+h]),...right.slice().reverse().map(([x,h])=>[x,base+h]),[w,base+5.75],[w,contact]];
 simpleExtrude(T,g,outline,[],-.26,.26,ochre);
 // Door is a closed two-leaf panel, below a pale arched tympanum; no access added.
 const doorOutline=archedHole(2.16,base+.02,3.12,1.08);
 panel(T,g,doorOutline,[],(x,Y)=>[x,Y,-.278],trim);
 g.quad([-1.045,base+.03,-.284],[1.045,base+.03,-.284],[1.045,base+2.065,-.284],[-1.045,base+2.065,-.284],door);
 // One true pointed belfry hole, grounded in the authored profile and 2018 rear photo.
 const bb=base+8.36,ps=.98*.57,r=.57/2,holeY=bb+.23;
 const shape=[[-.65,bb],[.65,bb],[.65,bb+1.04],[0,bb+1.53],[-.65,bb+1.04]];
 const side=s=>Array.from({length:5},(_,i)=>{const t=i/4;return [s*r*(1-t*t),holeY+ps+(.98-ps)*t];});
 const left=side(-1),rightSide=side(1),hole=[[-r,holeY],[r,holeY],...rightSide,...left.slice(0,-1).reverse()];
 simpleExtrude(T,g,shape,[hole],-.20,.28,ochre);
 for(const side of [-1,1])g.box(side*.885,.055,.258,.267,bb,bb+.36,trim);
 g.quad([-.019,bb+1.53,.04],[.019,bb+1.53,.04],[.019,bb+2.14,.04],[-.019,bb+2.14,.04],C.iron);
 g.quad([0,bb+1.53,.021],[0,bb+1.53,.059],[0,bb+2.14,.059],[0,bb+2.14,.021],C.iron);
 g.quad([-.175,bb+1.92,.04],[.175,bb+1.92,.04],[.175,bb+1.96,.04],[-.175,bb+1.96,.04],C.iron);
 return g.mesh();
}
function portalet(env,place,record){
 // Retain the registered thin connecting wall, not a paired house or a free arch.
 const {THREE:T,heightAt}=env,{at,poly}=shellFrame(env,place,record,ring=>{
  const [a,b]=ring.map((p,i)=>{
   const q=ring[(i+1)%ring.length];return [p,q,Math.hypot(q.x-p.x,q.z-p.z)];
  }).sort((a,b)=>b[2]-a[2])[0];
  const center=ring.reduce((c,p)=>({x:c.x+p.x/ring.length,z:c.z+p.z/ring.length}),{x:0,z:0});
  let nx=b.z-a.z,nz=a.x-b.x;
  if(nx<0){nx=-nx;nz=-nz;}
  return {...center,yaw:Math.atan2(nx,nz)};
 });
 const g=batch(T,at),xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]),lo=Math.min(...xs),hi=Math.max(...xs),width=hi-lo,d=Math.max(.52,Math.min(.85,Math.max(...zs)-Math.min(...zs)));
 const a=at(0,0),base=heightAt(a.x,a.z)+.07,mid=(lo+hi)/2,x=mid+.26,rad=Math.min(2.48,width-1.20)/2,spring=base+3.55-rad,top=base+4.03,
  floor=foot(env,at,poly,base)-.20,plaster=0xeae9e2,stone=0xb5a18a,sill=0xd9ceba;
 const steps=8,profile=(i,r)=>{const t=i*Math.PI/steps;return [x+r*Math.cos(t),spring+r*Math.sin(t)];};
 const curve=Array.from({length:steps+1},(_,i)=>profile(i,rad));
 // Concave boundary spans BOTH wall faces and the reveal. No plane or
 // invisible bottom sill can cross the opening of this visual representation.
 const outline=[[lo,floor],[lo,top],[hi,top],[hi,floor],[x+rad,floor],...curve,[x-rad,floor]];
 simpleExtrude(T,g,outline,[],-d/2,d/2,plaster);
 for(const side of [-1,1]){
  const z=side*(d/2+.033),p=([u,y])=>[u,y,z],r=rad+.30;
  for(let i=0;i<steps;i++)g.quad(p(curve[i]),p(curve[i+1]),p(profile(i+1,r)),p(profile(i,r)),stone);
  for(const sign of [-1,1]){
   const left=x+Math.min(sign*rad,sign*r),right=x+Math.max(sign*rad,sign*r);
   g.quad([left,floor,z],[right,floor,z],[right,spring,z],[left,spring,z],stone);
  }
 }
 g.box(mid,0,width+.10,d+.09,top-.015,top+.085,sill);
 return g.mesh();
}

function roofPanel(T,g,ring,holes,height,color){
 const v=ring=>ring.map(p=>new T.Vector2(...p)),points=[ring,...holes].flat();
 for(const tri of T.ShapeUtils.triangulateShape(v(ring),holes.map(v))){
  g.tri(...tri.map(i=>{const p=points[i];return [p[0],height(p),p[1]];}),color);
 }
}
function shellWalls(g,ring,bottom,height,color){
 for(let i=0;i<ring.length;i++){
  const p=ring[i],q=ring[(i+1)%ring.length];
  g.quad([p[0],bottom,p[1]],[q[0],bottom,q[1]],[q[0],height(q),q[1]],[p[0],height(p),p[1]],color);
 }
}
function roofOverhang(ring,offset){
 const signed=ring.reduce((a,p,i)=>{const q=ring[(i+1)%ring.length];return a+p[0]*q[1]-p[1]*q[0];},0),sign=Math.sign(signed);
 const normal=ring.map(([x,z],i)=>{
  const [u,v]=ring[(i+1)%ring.length],span=Math.hypot(u-x,v-z);
  return [sign*(v-z)/span,-sign*(u-x)/span];
 });
 return ring.map(([x,z],i)=>{
  const [a,b]=normal[(i+normal.length-1)%normal.length],[u,v]=normal[i],d=offset/(1+a*u+b*v);
  return [x+(a+u)*d,z+(b+v)*d];
 });
}
function mestrePenya(env,place,record){
 // Registered 3558701 volumes from museo.js. Neighbour 3558702 isn't replaced.
 const {THREE:T,atlasProject,registerFrame,project}=env;
 const {at,local}=localFrame(place,[-.277985,39.6785225],1.5313044297461058,atlasProject,registerFrame,project),g=batch(T,at);
 const base=58.62,main=[[-9.982,0],[9.982,0],[5.31,11.18],[-11.651,11.05]],annex=[main[3],main[2],[2.287,18.413],[-12.454,16.38]];
 const bottom=foot(env,at,open(record.footprint).map(local),base),wall=0xeeeae0,steel=0x858e91,
  clerestory=0x214755,roofRim=0xa09f95,glass=0x88a1aa,lift=base+9.27,
  top=([x,z])=>base+10.68+.058*x-.014*z;
 shellWalls(g,main,bottom,()=>lift,wall);
 for(let i=0;i<main.length;i++){
  const a=main[i],b=main[(i+1)%main.length],y=p=>top(p)-.19;
  g.quad([a[0],lift,a[1]],[b[0],lift,b[1]],[b[0],y(b),b[1]],[a[0],y(a),a[1]],i?clerestory:0x276778);
 }
 const eaves=roofOverhang(main,1.02);
 roofPanel(T,g,eaves,[],top,steel);
 for(let i=0;i<eaves.length;i++){
  const a=eaves[i],b=eaves[(i+1)%eaves.length];
  g.quad([a[0],top(a)-.10,a[1]],[b[0],top(b)-.10,b[1]],[b[0],top(b),b[1]],[a[0],top(a),a[1]],roofRim);
 }
 // Dolors: lower levels and a patio topped by the registered glass lantern.
 shellWalls(g,annex,bottom,()=>base+8.45,wall);
 const patio=rect(-5.78,14.30,4.0,4.3);
 roofPanel(T,g,annex,[patio],()=>base+7.86,0x989286);
 g.cap(patio,base+8.14,glass);
 const domestic=[[-.10,11.4],[5.20,11.4],[2.22,18.30],[-3.0,17.58]];
 roofPanel(T,g,domestic,[],([x,z])=>base+8.82-(z-11.4)*.13,0x8f8b7b);
 const terrace=rect(-10.0,13.85,3.6,3.85);
 g.cap(terrace,base+8.35,0x989286);shellWalls(g,terrace,base+8.35,()=>base+9.05,wall);
 // The blind arch over the main lintel is not a passage.
 const facade=(u,y,v,w,h,tint)=>g.quad([u-w/2,y,v],[u+w/2,y,v],[u+w/2,y+h,v],[u-w/2,y+h,v],tint);
 facade(1.63,base+.02,-.31,2.54,3.08,0x65594c);
 panel(T,g,archedHole(1.35,base+.03,2.2,.675),[],(x,y)=>[x+5.15,y,-.315],0x725947);
 for(const [u,w] of [[-8.08,1.03],[-3.67,1.19],[1.65,1.20]]){
  facade(u,base+5.16,-.31,w,2.13,0x667474);
  g.box(u,-.50,w+.48,.91,base+4.99,base+5.15,0xb6ab99);
  facade(u,base+5.12,-.96,w+.44,.66,0x4a4640);
 }
 return g.mesh();
}
function splitRoof(ring,side,keep){
 const out=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],u=side(a),v=side(b);
  if(u*keep>=0)out.push(a);
  if(u*v<0){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 }
 return out;
}
function santCristofol(env,place,record){
 // Keep the roof levels and open belfry at territorial distances.
 const [nave,tower,home,court]=record.model.parts;
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const q=atlasProject(...nave.ring[0]),r=atlasProject(...nave.ring[1]);
 const angle=Math.atan2(r.z-q.z,r.x-q.x);
 const {at,local}=localFrame(place,nave.ring[0],-angle,atlasProject,registerFrame,project);
 const g=batch(T,at),ground=(x,z)=>{const p=at(x,z);return heightAt(p.x,p.z);};
 const level=Math.max(ground(-7,-5)+1.03,ground(-11,-5)+.94,ground(-2,-6)+.28);
 const a=local(nave.ring[1])[0],b=local(tower.ring[1])[0],c=local(home.ring[1])[0];
 const mid=(a+b)/2,gap=tower.slot/2,ridge=a*.508,plaster=0xf2eee3,tile=0xb88a68;
 const box=(x0,x1,z0,z1,y0,y1,t=plaster,roof=t)=>
  g.box((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,level+y0,level+y1,t,roof);
 const pt=(x,y,z)=>[x,level+y,z];
 const slope=(left,right,lo,hi,depth)=>{
  g.quad(pt(left,lo,0),pt(right,hi,0),pt(right,hi,-depth),pt(left,lo,-depth),tile);
  for(const z of [0,-depth])g.tri(pt(left,lo,z),pt(right,hi,z),pt(hi>lo?right:left,Math.min(lo,hi),z),plaster);
 };
 box(0,a,-nave.depth,0,-3.3,nave.height);
 slope(0,ridge,nave.height,nave.height+nave.rise,nave.depth);
 slope(ridge,a,nave.height+nave.rise,nave.height,nave.depth);
 box(b,c,-4.77,0,-5,home.height);
 slope(b,c,home.height,home.height+home.rise,4.77);
 g.quad(pt(c,home.height,0),pt(c,home.height+home.rise,0),
    pt(c,home.height+home.rise,-4.77),pt(c,home.height,-4.77),plaster);
 box(a,b,-4.77,-3.22,-3.36,3.54,0xdad7ca,0xc0ad8e);
 box(a,b,-3.22,.13,-3.82,4.94,0xebe4d4,0xbdaf97);
 for(const [x0,x1]of [[a,mid-gap],[mid+gap,b]])box(x0,x1,-.49,.13,4.94,5.91);
 const peak=x=>tower.height-.59*((x-mid)/(mid-a))**2;
 for(let i=0;i<8;i++){
  const u=a+(b-a)*i/8,v=a+(b-a)*(i+1)/8;
  for(const z of [-.49,.13])g.quad(pt(u,5.91,z),pt(v,5.91,z),pt(v,peak(v),z),pt(u,peak(u),z),plaster);
  g.quad(pt(u,peak(u),.13),pt(u,peak(u),-.49),pt(v,peak(v),-.49),pt(v,peak(v),.13),plaster);
 }
 for(const x of [a,b])g.quad(pt(x,5.91,-.49),pt(x,5.91,.13),pt(x,peak(x),.13),pt(x,peak(x),-.49),plaster);
 box(-11.2,0,-9.6,.33,-2.36,0,plaster,0xc9bca5);
 box(-.05,.04,-5.75,-3.85,.02,2.4,0x544536);
 const rim=court.ring.slice(0,5).map(local),height=[2.5,1.72,1.16,.83,1.03];
 for(let i=1;i<rim.length;i++){
  const [x,z]=rim[i-1],[u,v]=rim[i];
  g.quad(pt(x,-6,z),pt(x,height[i-1],z),pt(u,height[i],v),pt(u,-6,v),0xd6ceba);
 }
 for(const [part,x0,x1] of [[nave,0,a],[tower,a,b],[home,b,c]]){
  const z=part===tower?.17:.052;
  for(const hole of part.facades.find(w=>w.edge===0).openings){
   const x=x0+(x1-x0)*hole.u,l=x-hole.width/2,r=x+hole.width/2,t=hole.sill+hole.height;
   g.quad(pt(l,hole.sill,z),pt(r,hole.sill,z),pt(r,t,z),pt(l,t,z),0x554d43);
  }
 }
 return g.mesh();
}
// Puerto: only the owned buildings, not the gardens, platforms or road context.
const puertoIds={
 begona:['cat-8338803YJ3983N_part1-0'],
 'museo-industrial':['cat-8335601YJ3983S_part1-0','cat-8335601YJ3983S_part2-0']
};
function industrialMuseum(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const {at}=localFrame(place,record.coordinate,record.dimensions.rotationY,atlasProject,registerFrame,project),g=batch(T,at);
 const p=at(0,0),base=heightAt(p.x,p.z),wall=0xeee9db,brick=0xa46d54,metal=0x959f9b,trim=0xd9d4c2,dark=0x586365;
 const x=record.dimensions.mappedWidth/2,z=record.dimensions.mappedLength/2,y=base+10.7,h=y+2.5;
 g.box(0,0,x*2,z*2,base-.82,y,wall);
 // The gable, low north wing and two service towers stay identifiable.
 for(const sign of [-1,1]){
  const u=sign*(x+.22),v=sign*z;
  g.quad([u,y,-z-.32],[0,h,-z-.32],[0,h,z+.32],[u,y,z+.32],metal);
  g.tri([-x,y,v],[x,y,v],[0,h,v],wall);
  for(const a of [-x+.24,x-.24]){
   g.box(a,v+sign*.29,.62,.14,base,y,brick);
   g.quad([a-.155,y-.14,v+sign*.38],[a+.155,y-.14,v+sign*.38],
    [a+.155,y+.07,v+sign*.38],[a-.155,y+.07,v+sign*.38],trim);
  }
  // Far-view colours from the real gable; this is not a new walkable portal.
  const face=v+sign*.22;
  for(const [a,low,w,rise] of [[-6.1,2.25,2.55,6.25],[0,.18,3.6,4.2],[6.1,2.25,2.55,6.25],[0,9.20,2.5,1.35]]){
   const rr=w/2,k=base+low+rise-rr,b=base+low;
   g.quad([a-rr,b,face],[a+rr,b,face],[a+rr,k,face],[a-rr,k,face],dark);
   for(let i=0;i<5;i++){
    const A=i*Math.PI/5,B=(i+1)*Math.PI/5;
    g.tri([a,k,face],[a+rr*Math.cos(A),k+rr*Math.sin(A),face],[a+rr*Math.cos(B),k+rr*Math.sin(B),face],dark);
   }
  }
 }
 g.box((10.05+14.36)/2,.15,4.31,38.50,base-.28,base+3.45,wall,metal);
 for(const z of [-24,24]){
  g.box(x+2.5,z,4.7,4.7,base-.28,base+11.5,0xe4e0d2);
  g.box(x+2.5,z,4.88,4.88,base+11.5,base+11.66,trim,metal);
 }
 return g.mesh();
}
function begona(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const a=atlasProject(-.2211553,39.6584108),c=atlasProject(-.2209798,39.6586052),f=registerFrame(place,project);
 const dx=c.x-a.x,dz=c.z-a.z,w=Math.hypot(dx,dz),u=dx/w,v=dz/w;
 const at=(x,z)=>f.world((a.x+c.x)/2+x*u-z*v,(a.z+c.z)/2+x*v+z*u),g=batch(T,at);
 const proto=open(record.footprint).map(ll=>atlasProject(...ll)).map(q=>f.world(q.x,q.z));
 const ground=proto.reduce((sum,q)=>sum+heightAt(q.x,q.z),0)/proto.length,base=ground+.32;
 const d=26.367,A=w/2,CW=5.9,wall=0xe6dcc8,trim=0xeee7d8,roof=0xa27963,stone=0xb3a99a;
 g.box(0,-d/2-.14,w,d-.28,ground-.12,base+7.3,wall);
 g.box(0,-d/2-.14,2*CW,d-.28,base+7.3,base+12.25,wall);
 for(const s of [-1,1]){
  const outer=s*A,inner=s*CW;
  g.quad([outer,base+7.42,-d],[inner,base+8.22,-d],[inner,base+8.22,-.28],[outer,base+7.42,-.28],roof);
  g.quad([outer,base+7.3,-d],[inner,base+7.3,-d],[inner,base+8.22,-d],[outer,base+7.42,-d],wall);
  g.quad([0,base+15.25,-d-.1],[s*(CW+.3),base+12.25,-d-.1],[s*(CW+.3),base+12.25,-.06],[0,base+15.25,-.06],roof);
  for(let i=0;i<5;i++){
   const prev=i/5,next=(i+1)/5,fun=t=>[s*(4.55+(A-4.55)*t),base+12.55-4.2*t+.8*Math.sin(Math.PI*t)];
   const [x0,h0]=fun(prev),[x1,h1]=fun(next);
   g.quad([x0,ground-.12,.04],[x1,ground-.12,.04],[x1,h1,.04],[x0,h0,.04],wall);
   g.quad([x0,h0-.22,.07],[x1,h1-.22,.07],[x1,h1,.07],[x0,h0,.07],trim);
  }
 }
 g.tri([-CW,base+12.25,-d],[CW,base+12.25,-d],[0,base+15.25,-d],wall);
 g.box(0,-.25,9.1,.56,ground-.15,base+17.3,wall);
 g.box(0,.23,6.4,.33,base+5.25,base+5.68,trim);
 g.box(0,.25,5.30,.26,ground-.12,base+1.12,stone);
 // A deep colour marks the documented door and oval without a change to access.
 for(const [cy,rx,ry,door] of [[base+9.45,1.33,1.93,false],[base+2.92,1.625,1.625,true]]){
  const z=.06;
  if(door)g.quad([-rx,base-.015,z],[rx,base-.015,z],[rx,cy,z],[-rx,cy,z],0x725947);
  const n=10;
  for(let i=0;i<n;i++){
   const q=i*Math.PI*(door?1:2)/n,r=(i+1)*Math.PI*(door?1:2)/n;
   g.tri([0,cy,z],[rx*Math.cos(q),cy+ry*Math.sin(q),z],[rx*Math.cos(r),cy+ry*Math.sin(r),z],door?0x725947:0x858f8b);
  }
 }
 const tz=-2.45,gableY=base+10.9+.12;
 g.box((A-1.537)/2,-(37.08+d)/2,A+1.537,37.08-d,ground-.15,gableY,wall);
 g.gable((A-1.537)/2,-(37.08+d)/2,A+1.537,37.08-d,gableY,2.75);
 const hall=[[-13.48,-26.37],[-13.48,-37.80],[-4.89,-37.80],[-4.81,-35.90],[-5.87,-34.47],[-11.71,-34.25],[-11.83,-30.82],[-3.47,-30.67],[-3.32,-37.78],[-1.537,-37.78],[-1.537,-26.37]];
 g.prism(hall,ground-.15,base+4.15,wall,stone);
 // Axial belfry, not a closed tower: all four faces retain three arched voids.
 g.box(0,tz-.45,7.4,4.9,base+12,base+17.16,wall);
 g.box(0,tz,7.95,6.35,base+17.04,base+17.28,trim);
 g.box(0,tz,7.95,6.35,base+23.65,base+24.27,trim);
 for(let side=0;side<4;side++){
  const span=side%2?5.8:7.4,rr=side%2?.59:.81,top=base+23.72,low=base+18.1,spring=low+4.95-rr;
  const p=(a,y)=>side===0?[a,y,tz+2.9]:side===1?[3.7,y,tz-a]:side===2?[-a,y,tz-2.9]:[-3.7,y,tz+a];
  const panel=(a,b,y0,y1)=>g.quad(p(a,y0),p(b,y0),p(b,y1),p(a,y1),wall);
  panel(-span/2,span/2,base+17.24,low);
  let edge=-span/2;
  for(const x of [-span*.29,0,span*.29]){
   panel(edge,x-rr,low,top);edge=x+rr;
   for(let i=0;i<5;i++){
    const A=i*Math.PI/5,B=(i+1)*Math.PI/5,
      a=x+rr*Math.cos(A),b=x+rr*Math.cos(B),y0=spring+rr*Math.sin(A),y1=spring+rr*Math.sin(B);
    g.quad(p(a,y0),p(b,y1),p(b,top),p(a,top),wall);
   }
  }
  panel(edge,span/2,low,top);
 }
 function roundedPart(x,z,rows,n,shade){
  const p=(r,y,i)=>[x+r*Math.cos(i*2*Math.PI/n),base+y,z+r*Math.sin(i*2*Math.PI/n)];
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const [r,a]=rows[j-1],[s,b]=rows[j];
   if(s===0)g.tri(p(r,a,i),p(r,a,i+1),p(s,b,i),shade);
   else g.quad(p(r,a,i),p(r,a,i+1),p(s,b,i+1),p(s,b,i),shade);
  }
 }
 roundedPart(0,tz,[[2.65,24.32],[2.58,24.8],[1.82,26.4],[.60,27.85],[.37,28.15]],8,trim);
 g.box(0,tz,.9,.9,base+28.12,base+30.11,trim);
 roundedPart(0,tz,[[.5,29.75],[.12,30.50],[0,30.83]],8,trim);
 g.box(0,tz,.085,.085,base+30.825,base+33.175,C.iron);
 g.box(0,tz,1.16,.085,base+32.397,base+32.462,C.iron);
 // Two crossing faces preserve the outlines of the slender pinnacles from any view.
 function pin(x,z,r,y,h){
  g.quad([x-r,y,z],[x+r,y,z],[x+r,h,z],[x-r,h,z],trim);
  g.quad([x,y,z-r],[x,y,z+r],[x,h,z+r],[x,h,z-r],trim);
 }
 for(const s of [-1,1]){
  const x=s*5.05,z=-.50;
  g.box(x,z,1.45,1.45,base+12.325,base+17.575,wall);
  for(const a of [-.49,.49])for(const b of [-.49,.49])pin(x+a,z+b,.09,base+17.3,base+18.91);
  roundedPart(x,z,[[.84,18.86],[.58,19.55],[0,20.23]],6,trim);
 }
 for(const x of [-3.7,3.7])for(const z of [tz-2.9,tz+2.9])pin(x,z,.24,base+24.27,base+25.25);
 return g.mesh();
}

// The current Grau Vell fort only. The historic port, village, ditch, well
// and interiors do not get replaced, extruded or excavated at this level.
const grauParts=Object.freeze([
 ['6910216YJ3961S_part5','tower'],['6910216YJ3961S_part2','warehouse'],
 ['6910216YJ3961S_part1','courtyard-wing'],['6910203YJ3961S_part1','reception']
]);
function grauFootprints(record){
 if(!record?.catastroBuildingIds?.includes('6910216YJ3961S')||
  !record.catastroBuildingIds.includes('6910203YJ3961S')||record.footprints?.battery?.length<4||!record.footprints?.battery)return null;
 const rows=grauParts.map(([id,role])=>record.structures?.find(r=>r.id===id&&r.role===role)?.polygon);
 return rows.every(r=>r?.length>=4)?rows:null;
}
function grauFort(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const f=registerFrame(place,project),g=batch(T,f.world),stone=0xc8bcaa,trim=0xd6c9b3,deckTone=0xb3a38b,tile=0xb68066,shade=0x5c5142;
 const local=ring=>open(ring).map(ll=>{const p=atlasProject(...ll);return [p.x,p.z];});
 const high=(points)=>points.map(p=>{const q=f.world(...p);return heightAt(q.x,q.z);}).sort((a,b)=>a-b)[Math.floor(points.length/2)]+.08;
 const [tower,hall,wing,reception]=grauFootprints(record).map(local),base=high(tower),roof=base+9.25,top=base+10.70;
 const p=([x,z],y)=>[x,y,z],edges=(poly,add)=>poly.forEach((a,i)=>add(a,poly[(i+1)%poly.length]));
 const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const area=poly=>poly.reduce((n,a,i)=>{const b=poly[(i+1)%poly.length];return n+a[0]*b[1]-a[1]*b[0];},0);
 const middle=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const has=(q,ring)=>{
  let inside=false;
  edges(ring,(a,b)=>{if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<((b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0]))inside=!inside;});
  return inside;
 };
 // A continuous terrace rim with an open seaward notch, never merlons.
 g.prism(tower,base-.25,roof,stone,deckTone);
 const sign=area(tower)>0?1:-1;
 edges(tower,(a,b)=>{
  const len=d(a,b);if(len<.08)return;
  const nx=sign*(b[1]-a[1])/len,nz=sign*(a[0]-b[0])/len,sea=nx*.812+nz*.584;
  const panel=(start,end,y0,y1,color,offset=0)=>{
   if(end-start<.002)return;
   const q=t=>{const [x,z]=middle(a,b,t);return [x+nx*offset,z+nz*offset];};
   g.quad(p(q(start),y0),p(q(end),y0),p(q(end),y1),p(q(start),y1),color);
  };
  if(len>.9&&sea>.75){const w=.375/len;panel(0,1,roof,roof+.55,trim);panel(0,.5-w,roof+.55,top,trim);panel(.5+w,1,roof+.55,top,trim);}
  else panel(0,1,roof,top,trim);
  // Recesses differentiated by source orientation; no low-resolution door collision.
  const apertures=sea>.75?[[.65,.88,4.05,2.25],[.28,.66,4.73,1.15]]:sea<-.75?[[.5,.95,4.05,2.3]]:len>2.5?[[.5,.25,5.1,.78]]:[];
  for(const [t,w,y,h] of apertures){if(t*len-w/2>.05&&t*len+w/2<len-.05)panel(t-w/(2*len),t+w/(2*len),base+y,base+y+h,shade,.08);}
 });
 // The NW guardhouse and its own tiny pitched roof, not a roof over the tower.
 const c=mean(tower),cs=Math.cos(.947),sn=Math.sin(.947),
  view=([x,z])=>[(x-c[0])*cs-(z-c[1])*sn,(x-c[0])*sn+(z-c[1])*cs],
  wrap=([x,z])=>[c[0]+x*cs+z*sn,c[1]-x*sn+z*cs],q=tower.map(view);
 const span=j=>Math.max(...q.map(a=>a[j]))-Math.min(...q.map(a=>a[j]));
 const gx=span(0)/2-1.25,gz=-span(1)/2+1.7,gh=top+.86;
 g.prism(rect(gx,gz,2.3,3.3).map(wrap),roof,gh,stone,trim);
 for(const a of [-1,1]){
  const x=gx+a*1.325,z0=gz-1.825,z1=gz+1.825;
  g.quad(p(wrap([x,z0]),gh),p(wrap([gx,z0]),gh+.18),p(wrap([gx,z1]),gh+.18),p(wrap([x,z1]),gh),tile);
 }
 for(const a of [-1,1]){
  const z=gz+a*1.65;g.tri(p(wrap([gx-1.15,z]),gh),p(wrap([gx+1.15,z]),gh),p(wrap([gx,z]),gh+.18),trim);
 }
 // Existing battery battered profile and open deck only. No land replacement.
 const battery=local(record.footprints.battery),bc=mean(battery),inner=battery.map(q=>middle(bc,q,.963)),bd=base+4.05;
 g.cap(inner,bd+.015,deckTone);
 edges(battery,(a,b)=>{
  const i=battery.indexOf(a),A=inner[i],B=inner[(i+1)%inner.length];
  g.quad(p(a,base-1.30),p(b,base-1.30),p(B,bd),p(A,bd),stone);
  if(!has(middle(a,b),tower))g.quad(p(A,bd),p(B,bd),p(B,base+4.7),p(A,base+4.7),trim);
 });
 function roofed(outline,eaves,rise){
  const y=high(outline),c=mean(outline);let long=null,L=0;
  edges(outline,(a,b)=>{const len=d(a,b);if(len>L){L=len;long=[a,b];}});
  const ux=(long[1][0]-long[0][0])/L,uz=(long[1][1]-long[0][1])/L;
  const plane=outline.map(([x,z])=>[(x-c[0])*ux+(z-c[1])*uz,-(x-c[0])*uz+(z-c[1])*ux]);
  const zz=plane.map(q=>q[1]),a=Math.min(...zz),b=Math.max(...zz),centre=(a+b)/2,half=(b-a)/2;
  const world=([x,z])=>[c[0]+x*ux-z*uz,c[1]+x*uz+z*ux],h=q=>y+eaves+.08+(rise??Math.min(1.55,half*.36))*Math.max(0,1-Math.abs(q[1]-centre)/half);
  const breakAt=(q,s)=>middle(q,s,(centre-q[1])/(s[1]-q[1]));
  // Exact roof perimeters, split at the same ridge used by the detailed model.
  for(const sign of [-1,1]){
   const cut=[];
   edges(plane,(p,q)=>{const P=(p[1]-centre)*sign,Q=(q[1]-centre)*sign;if(P>=-1e-8)cut.push(p);if(P*Q< -1e-12)cut.push(breakAt(p,q));});
   const clean=cut.filter((x,i)=>d(x,cut[(i+cut.length-1)%cut.length])>.001);
   if(clean.length<3)continue;
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(clean.map(p=>new T.Vector2(...p)),[]))g.tri(...[c,b,a].map(k=>p(world(clean[k]),h(clean[k]))),tile);
  }
  edges(plane,(a,b)=>{
   const seg=[a];if((a[1]-centre)*(b[1]-centre)<-1e-12)seg.push(breakAt(a,b));seg.push(b);
   for(let i=1;i<seg.length;i++){
    const A=seg[i-1],B=seg[i],x=world(A),z=world(B);if(d(x,z)<.005)continue;
    g.quad(p(x,y-.27),p(z,y-.27),p(z,h(B)),p(x,h(A)),stone);
   }
  });
 }
 roofed(hall,4.55,2.15);roofed(wing,3.45,null);roofed(reception,6.25,1.25);
 return g.mesh();
}

// Only the primary building can suppress an existing base footprint. The
// additional rural roofs and thin walls are visual and leave paths intact.
function onlyNorthPart(record,id,roof){
 const part=record?.model?.parts?.[0];
 return record?.buildingIds?.length===1&&record.buildingIds[0]===id&&part?.roof===roof&&
  part.ring?.length>=4&&part.coordinate?.length===2&&Number.isFinite(part.height)&&
  (roof==='flat'?part.parapetEdges?.length===part.ring.length:Number.isFinite(part.skylight))?[part.ring]:null;
}
function northMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const part=record.model.parts[0],at=registerFrame(place,project).world,g=batch(T,at);
 const plane=ll=>{const p=atlasProject(...ll);return [p.x,p.z];},p=open(part.ring).map(plane);
 const ground=q=>{const r=at(...q);return heightAt(r.x,r.z);},base=Math.min(...p.map(ground))-.23;
 const eave=ground(plane(part.coordinate))+part.height;
 const color=hex=>parseInt(hex.slice(1),16),wall=color(part.wall),roof=color(part.cover),stone=color(part.plinthColor),
  trim=color(part.corniceColor||part.trimColor),gable=part.roof==='gable';
 const span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 const edges=p.map((a,i)=>[a,p[(i+1)%p.length],span(a,p[(i+1)%p.length])]);
 const [a,b,L]=[...edges].sort((a,b)=>b[2]-a[2])[0],across=([x,z])=>((a[1]-b[1])*(x-a[0])+(b[0]-a[0])*(z-a[1]))/L;
 const lo=Math.min(...p.map(across)),hi=Math.max(...p.map(across)),half=(hi-lo)/2,side=x=>across(x)-(lo+hi)/2;
 const top=q=>eave+(gable?part.rise*Math.max(0,1-Math.abs(side(q))/half):0),pt=([x,z],y)=>[x,y,z];
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const signed=p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-a[1]*b[0];},0),sign=Math.sign(signed);
 for(const [i,[a,b,L]] of edges.entries()){
  const nx=sign*(b[1]-a[1])/L,nz=sign*(a[0]-b[0])/L,u=side(a),v=side(b),
   points=gable&&u*v<-1e-8?[a,mix(a,b,u/(u-v)),b]:[a,b];
  const shifted=([x,z],d)=>[x+nx*d,z+nz*d];
  for(let n=1;n<points.length;n++){
   const A=points[n-1],B=points[n];if(span(A,B)<.004)continue;
   const ya=Math.min(eave-.02,Math.max(base+.03,ground(A)+part.plinth)),yb=Math.min(eave-.02,Math.max(base+.03,ground(B)+part.plinth));
   g.quad(pt(A,base),pt(B,base),pt(B,yb),pt(A,ya),stone);
   g.quad(pt(A,ya),pt(B,yb),pt(B,top(B)),pt(A,top(A)),wall);
   if(part.cornice){
    const [rise,lip]=part.cornice,h=shifted(A,lip),k=shifted(B,lip);
    g.quad(pt(h,top(A)-rise),pt(k,top(B)-rise),pt(k,top(B)),pt(h,top(A)),trim);
   }
  }
  const y=ground(mix(a,b,.5));
  for(const op of part.facades?.find(q=>q.edge===i)?.openings||[]){
   const w=op.width/(2*L),c=shifted(mix(a,b,Math.max(.003,op.u-w)),.066),d=shifted(mix(a,b,Math.min(.997,op.u+w)),.066),
    bottom=y+op.sill,top=bottom+op.height;
   // These are color markers, never new portals or walkable surfaces.
   g.quad(pt(c,bottom),pt(d,bottom),pt(d,top),pt(c,top),op.kind==='door'?0x50493d:gable?0x62685f:0x5f5647);
  }
  if(!gable){
   const parapet=(from,to,low,high)=>{
    const P=mix(a,b,from),Q=mix(a,b,to),l=shifted(P,.185),r=shifted(Q,.185),m=shifted(P,-.185),n=shifted(Q,-.185);
    g.prism([l,r,n,m],eave+low,eave+high,wall,trim);
   };
   const [low,high]=part.parapet;
   parapet(0,1,-.005,low);
   for(const [from,to,h=high] of part.parapetEdges[i])if(h>low+.015)parapet(from,to,low,h);
  }
 }
 if(!gable){
  g.cap(p,eave,roof);
  if(record.model.site==='aigua-fresca'){
   const [,house,cistern,vault]=record.model.parts;
   const rural=(part,pitch)=>{
    const ring=part.ring.map(plane),base=Math.min(...ring.map(ground))-.34;
    const y=ground(plane(part.coordinate))+part.height,h=y+part.rise;
    const corners=ring.map((p,i)=>pt(p,!pitch&&i>1?h:y));
    for(let i=0;i<4;i++){
     const j=(i+1)%4;
     g.quad(pt(ring[i],base),pt(ring[j],base),corners[j],corners[i],color(part.wall));
    }
    if(!pitch){g.quad(...corners,color(part.cover));return;}
    const [a,b,c,d]=corners,l=pt(mix(ring[0],ring[3],.5),h),r=pt(mix(ring[1],ring[2],.5),h);
    g.tri(a,d,l,color(part.wall));g.tri(b,c,r,color(part.wall));
    g.quad(a,b,r,l,color(part.cover));g.quad(l,r,c,d,color(part.cover));
   };
   rural(house,false);rural(cistern,true);
   const ramp=vault.ring.map(plane);
   g.prism(ramp,Math.min(...ramp.map(ground))-.43,ground(ramp[0])+3.04,0xc0ad8e);
   const boundary=record.model.enclosure.ring.map(plane);
   for(const i of [0,1,2,5,6,7]){
    const a=boundary[i],b=boundary[i+1],y=ground(a),h=ground(b);
    g.quad(pt(a,y-.4),pt(b,h-.4),pt(b,h+2.32),pt(a,y+2.32),0xbfa787);
   }
  }
 }
 else for(const indices of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
  const t=indices.map(i=>p[i]),light=part.skylight/2,glazed=color(part.skylightColor);
  for(const sig of [-1,1]){
   const plane=splitRoof(t,side,sig),d=q=>sig*side(q)-light;
   for(const [k,tint] of [[-1,glazed],[1,roof]]){
    const f=splitRoof(plane,d,k);
    for(let i=1;i+1<f.length;i++){
     const [a,b,c]=[f[0],f[i],f[i+1]];
     if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1e-6)
      g.tri(pt(a,top(a)),pt(b,top(b)),pt(c,top(c)),tint);
    }
   }
  }
 }
 return g.mesh();
}

// Ciudad factoría. The low figures follow only the major roofs of each
// authored scene. The annexes, garden and neighbours retain their own models.
const workerCore=Object.freeze({
 economato:['cat-8338804YJ3983N_part3-0'],
 sanatorio:[13,14,15,16].map(n=>'cat-7843601YJ3974D_part'+n+'-0')
});
function workerParts(record,key){
 const expected=key==='economato'?5:14;
 if(record?.parts?.length!==expected||record.catastroBuildingIds?.length!==1)return null;
 const exact=workerCore[key].map(id=>record.parts.find(p=>p.id===id&&p.parent===record.catastroBuildingIds[0]&&p.levels===2));
 return exact.every(p=>p?.footprint?.length>=5&&!p.holes?.length)?exact:null;
}
function economatoMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const frame=registerFrame(place,project),gpart=workerParts(record,'economato')[0],
  a=atlasProject(-.2219421,39.6591272),b=atlasProject(-.2214437,39.6588575),w=Math.hypot(b.x-a.x,b.z-a.z),
  u=(b.x-a.x)/w,v=(b.z-a.z)/w,x=(a.x+b.x)/2,z=(a.z+b.z)/2;
 const at=(s,t)=>frame.world(x+s*u-t*v,z+s*v+t*u),g=batch(T,at);
 const heights=open(gpart.footprint).map(ll=>{const p=atlasProject(...ll),q=frame.world(p.x,p.z);return heightAt(q.x,q.z);});
 const low=heights.reduce((n,h)=>n+h,0)/heights.length,foot=low+.95,upper=foot+3.55,eave=upper+3.30;
 const stone=0x9a8b76,wall=0xdacfbb,trim=0xeee2ca,roof=0xa27055,linkRoof=0x92755f;
 const front=[[-w/2,0],[-16,0],[-16,5.2],[-8.4,5.2],[-8.4,0],[5.6,0],[5.6,5.2],[14.94,5.2],[14.94,0],[w/2,0],[26.38,17.82],[26.08,17.91],[14.94,18.22],[15.04,19.40],[-16.01,19.41],[-16.02,14.51],[-26.08,14.56]];
 const wings=[[-w/2,-16,1.92],[-8.4,5.6,2.32],[14.94,w/2,2.02]],points=[-Infinity,...wings.flatMap(([l,r])=>[l,(l+r)/2,r]),Infinity];
 const roofHeight=s=>eave+wings.reduce((n,[a,b,h])=>Math.max(n,h*Math.max(0,1-Math.abs(2*s-a-b)/(b-a))),0);
 const pt=(q,y)=>[q[0],y,q[1]], mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 function clip(ring,bound,sign){
  if(!Number.isFinite(bound))return ring;
  const out=[];
  ring.forEach((q,i)=>{
   const p=ring[(i+1)%ring.length],d=(q[0]-bound)*sign,e=(p[0]-bound)*sign;
   if(d>=-1e-8)out.push(q);
   if(d*e<-1e-13)out.push(mix(q,p,d/(d-e)));
  });
  return out.filter((p,i)=>Math.hypot(p[0]-out[(i+out.length-1)%out.length][0],p[1]-out[(i+out.length-1)%out.length][1])>.001);
 }
 // Seam-free bands clipped to the documented asymmetric envelope, with
 // asymmetric rear joins and open recesses rather than three oversized boxes.
 for(let i=1;i<points.length;i++){
  const l=points[i-1],r=points[i],ring=clip(clip(front,l,1),r,-1);
  if(ring.length<3)continue;
  const shade=roofHeight((l+r)/2)>eave?roof:linkRoof;
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[])){
   const face=[c,b,a].map(k=>pt(ring[k],roofHeight(ring[k][0])));
   const A=new T.Vector3(...face[0]),B=new T.Vector3(...face[1]),C=new T.Vector3(...face[2]);
   if(B.sub(A).cross(C.sub(A)).lengthSq()>.00001)g.tri(...face,shade);
  }
 }
 for(const [i,a] of front.entries()){
  const b=front[(i+1)%front.length],cuts=[a,...points.filter(x=>(x-a[0])*(x-b[0])<-1e-7).map(x=>(x-a[0])/(b[0]-a[0])).sort((a,b)=>a-b).map(t=>mix(a,b,t)),b];
  const y=Math.min(low-.14,...cuts.map(q=>{const p=at(...q);return heightAt(p.x,p.z)-.13;}));
  g.quad(pt(a,y),pt(b,y),pt(b,foot+.12),pt(a,foot+.12),stone);
  for(let n=1;n<cuts.length;n++){
   const A=cuts[n-1],B=cuts[n];
   if(Math.hypot(A[0]-B[0],A[1]-B[1])<.009)continue;
   g.quad(pt(A,foot+.12),pt(B,foot+.12),pt(B,roofHeight(B[0])),pt(A,roofHeight(A[0])),wall);
  }
 }
 // The porches sit in the recesses. Keep the four observed supports and
 // opening beneath their slab; neither an interior nor a route is added.
 for(const [left,right] of [[-16,-8.4],[5.6,14.94]]){
  g.box((left+right)/2,2.6,right-left,5.2,upper-.25,upper+.46,trim);
  for(const px of [left+(right-left)*.22,right-(right-left)*.22]){
   const ring=Array.from({length:8},(_,i)=>[px+.31*Math.cos(i*Math.PI/4),.37+.31*Math.sin(i*Math.PI/4)]);
   // The porch slab already closes the column tops.
   for(const [i,a] of ring.entries()){const b=ring[(i+1)%ring.length];g.quad(pt(a,foot-.02),pt(b,foot-.02),pt(b,upper-.25),pt(a,upper-.25),wall);}
  }
 }
 return g.mesh();
}
function sanatorioMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const {at,local}=localFrame(place,record.coordinate,49*Math.PI/180,atlasProject,registerFrame,project),g=batch(T,at);
 const ref=at(12,-13),base=heightAt(ref.x,ref.z),floor=base+.88,upper=floor+3.75,top=upper+3.65,
  wall=0xd6c6ab,trim=0xe6d6b7,stone=0xaf9e87,roof=0xa76d51,terrace=0xc4b8ab,brick=0xad765e;
 const pt=(q,y)=>[q[0],y,q[1]],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 for(const p of workerParts(record,'sanatorio')){
  const n=Number(p.id.split('_part')[1].split('-')[0]),ring=open(p.footprint).map(local),low=Math.min(base-.17,...ring.map(q=>{const r=at(...q);return heightAt(r.x,r.z)-.17;}));
  for(const [i,a] of ring.entries()){
   const b=ring[(i+1)%ring.length],portico=n===13&&a[1]<-11&&b[1]<-11&&Math.abs(a[1]-b[1])<1.2;
   if(!portico){
    g.quad(pt(a,low),pt(b,low),pt(b,floor-.04),pt(a,floor-.04),stone);
   }
   const y=portico?upper-.20:floor-.04;
   g.quad(pt(a,y),pt(b,y),pt(b,top-.24),pt(a,top-.24),wall);
   g.quad(pt(a,top-.24),pt(b,top-.24),pt(b,top),pt(a,top),brick);
  }
  if(n===14){ // Flat central terrace, not the roof style of the wings.
   g.cap(ring,top+.02,terrace);
   for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%4],q=mid(a,mean(ring),.015),r=mid(b,mean(ring),.015);
    g.quad(pt(a,top),pt(b,top),pt(b,top+.85),pt(a,top+.85),trim);
    g.quad(pt(q,top+.02),pt(r,top+.02),pt(r,top+.85),pt(q,top+.85),trim);
    g.quad(pt(a,top+.85),pt(b,top+.85),pt(r,top+.85),pt(q,top+.85),trim);
   }
   continue;
  }
  const i=ring.reduce((k,p,i)=>d(p,ring[(i+1)%4])>d(ring[k],ring[(k+1)%4])?i:k,0),
   [a,b,c,s]=Array.from({length:4},(_,j)=>ring[(i+j)%4]),l=mid(a,s),r=mid(b,c),
   w=d(l,r),dep=(d(a,s)+d(b,c))/2,hip=n===15?0:Math.min(.46,dep*.42/w),ridge=top+(n===15?1.72:1.82);
  const L=pt(mid(l,r,hip),ridge),R=pt(mid(r,l,hip),ridge);
  g.quad(pt(a,top),pt(b,top),R,L,roof);
  g.quad(pt(s,top),L,R,pt(c,top),roof);
  g.tri(pt(a,top),L,pt(s,top),hip?roof:wall);
  g.tri(pt(b,top),pt(c,top),R,hip?roof:wall);
 }
 // First-floor mass and pillars separate the genuine right-hand portico
 // from the recessed facade; the garden surface and its gates stay untouched.
 const a=[-27.15,-12.55],b=[-3.05,-12.55];
 g.quad(pt(a,floor),pt(b,floor),pt(b,upper-.20),pt(a,upper-.20),wall);
 g.box(-15.06,-16.05,24.7,.58,upper-.38,upper-.08,brick);
 for(let i=0;i<7;i++){
  const ring=rect(-26.65+i*3.86,-16.05,.46,.46);
  // Column tops are contained in the lintel.
  for(const [j,a] of ring.entries()){const b=ring[(j+1)%4];g.quad(pt(a,floor),pt(b,floor),pt(b,upper-.32),pt(a,upper-.32),brick);}
 }
 return g.mesh();
}

// The remaining large factory hall (not its parcel) and the Casino's tiled
// enclosure (not the Ciudad Jardín). All masks are visual IDs, never access.
const talleresIds=Array.from({length:8},(_,n)=>'cat-8437307YJ3983S_part'+(n+6)+'-0');
const casinoIds=[16,35].map(n=>'cat-8338801YJ3983N_part'+n+'-0');
const factoryEnds=[
 [[-39.1,-61.92],[-24.54,-61.70],[-.47,-61.37],[23.28,-60.98],[37.49,-60.79]],
 [[-40.62,58.63],[-26.10,58.76],[-2.26,59.10],[21.67,59.39],[36.10,59.57]]
];
function talleresFootprints(record){
 return record?.catastroBuildingIds?.length===1&&record.catastroBuildingIds[0]==='8437307YJ3983S'&&
  record.osmBuildingIds?.includes('154001633')&&record.footprint?.length>=10?[record.footprint]:null;
}
function factoryMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const {at}=localFrame(place,record.coordinate,Math.PI/3,atlasProject,registerFrame,project),g=batch(T,at);
 const center=at(0,0),base=heightAt(center.x,center.z),halls=[10.25,14.1,14.1,10.25];
 const floor=Math.min(base,...factoryEnds.flat().map(q=>{const p=at(...q);return heightAt(p.x,p.z);}))-.18,
  stone=0xb3ab96,brick=0xa57058,roof=0x9ca29a,shade=0x576461;
 const mixes=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=([x,z],y)=>[x,y,z];
 for(const [i,wallY] of halls.entries()){
  const high=i===1||i===2,rise=high?3.8:2.7;
  const [a,b]=factoryEnds[0].slice(i,i+2),[c,d]=factoryEnds[1].slice(i,i+2);
  const xw=(Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(c[0]-d[0],c[1]-d[1]))/2;
  const step=(high?4.0:2.8)/2/xw,cl=.5-step,cr=.5+step,near=.026,far=.974;
  const at=(u,v)=>mixes(mixes(a,b,u),mixes(c,d,u),v),profile=u=>base+wallY+rise*(1-2*Math.abs(u-.5));
  const M=u=>base+wallY+rise+1.22-(.52/step)*Math.abs(u-.5);
  const plane=(u,v,h)=>p(at(u,v),h),surface=(l,r,s,t,y,tone)=>
   g.quad(plane(l,s,y(l)),plane(r,s,y(r)),plane(r,t,y(r)),plane(l,t,y(l)),tone);
  // One connected shell. The monitors occupy only the central strip of
  // each bay; no extra polygon over the roof and no interior mesh.
  for(const [l,r] of [[0,cl],[cr,1]])surface(l,r,0,1,profile,roof);
  for(const [s,t] of [[0,near],[far,1]])for(const [l,r] of [[cl,.5],[.5,cr]])surface(l,r,s,t,profile,roof);
  for(const [l,r] of [[cl,.5],[.5,cr]])surface(l,r,near,far,M,roof);
  for(const side of [cl,cr])g.quad(plane(side,near,profile(side)),plane(side,far,profile(side)),plane(side,far,M(side)),plane(side,near,M(side)),shade);
  for(const v of [near,far])for(const [l,r] of [[cl,.5],[.5,cr]])
   g.quad(plane(l,v,profile(l)),plane(r,v,profile(r)),plane(r,v,M(r)),plane(l,v,M(l)),shade);
  for(const v of [0,1]){
   const yA=at(0,v),yB=at(1,v);
   // Masonry and two pitched edges; there is no painted width of the adjacent silo.
   g.quad(p(yA,floor),p(yB,floor),p(yB,base+wallY),p(yA,base+wallY),stone);
   g.tri(p(yA,base+wallY),p(yB,base+wallY),plane(.5,v,profile(.5)),brick);
   // Broad recess markers read at overview distance; no opening is added.
   const count=high?3:1;
   for(let j=0;j<count;j++){
    const u=(j+1)/(count+1),du=1.5/xw,W=(v===0?-.00065:1.00065);
    const bot=base+wallY-4.1,spring=bot+2.2;
    g.quad(plane(u-du,W,bot),plane(u+du,W,bot),plane(u+du,W,spring),plane(u-du,W,spring),shade);
    for(let k=0;k<6;k++){
     const a=k*Math.PI/6,b=(k+1)*Math.PI/6;
     g.tri(plane(u,W,spring),plane(u+du*Math.cos(a),W,spring+1.50*Math.sin(a)),plane(u+du*Math.cos(b),W,spring+1.50*Math.sin(b)),shade);
    }
   }
  }
  if(i===0||i===3){
   const u=i===0?0:1;
   g.quad(plane(u,0,floor),plane(u,1,floor),plane(u,1,profile(u)),plane(u,0,profile(u)),stone);
  }
  if(i<3&&wallY!==halls[i+1]){
   const y0=base+Math.min(wallY,halls[i+1]),y1=base+Math.max(wallY,halls[i+1]);
   g.quad(plane(1,0,y0),plane(1,1,y0),plane(1,1,y1),plane(1,0,y1),stone);
  }
 }
 return g.mesh();
}
function casinoFootprints(record){
 const ring=record?.footprint,court=record?.courtyard,roof=record?.structures?.[0]?.roofComponents?.[0];
 return record?.catastroBuildingIds?.length===1&&record.catastroBuildingIds[0]==='8338801YJ3983N'&&
  ring?.length===10&&court?.length===5&&roof?.length===4?[ring]:null;
}
function casinoMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const f=registerFrame(place,project),at=f.world,g=batch(T,at),world=ll=>{const p=atlasProject(...ll);return [p.x,p.z];};
 const body=open(record.footprint).map(world),outline=record.structures[0].roofComponents[0].map(world),
  courtRaw=open(record.courtyard).map(world),court=outline.map(q=>[...courtRaw].sort((a,b)=>Math.hypot(a[0]-q[0],a[1]-q[1])-Math.hypot(b[0]-q[0],b[1]-q[1]))[0]);
 const h=([x,z])=>{const p=at(x,z);return heightAt(p.x,p.z);},base=body.reduce((n,p)=>n+h(p)/body.length,0);
 const roof=base+1.15+8.70+.11,ridge=roof+1.31,stone=0xb4a38c,wall=0xd4c0a3,tile=0xa77961,trim=0xdec9a8;
 const p=([x,z],y)=>[x,y,z],ridges=outline.map((p,i)=>[(p[0]+court[i][0])/2,(p[1]+court[i][1])/2]);
 // Four roof wings have independent slopes to the exterior and patio.
 // The replacement glass shown in the construction project is not modelled.
 for(let i=0;i<4;i++){
  const n=(i+1)%4,O=outline[i],Q=outline[n],R=ridges[i],S=ridges[n],I=court[i],J=court[n];
  g.quad(p(O,roof),p(Q,roof),p(S,ridge),p(R,ridge),tile);
  g.quad(p(R,ridge),p(S,ridge),p(J,roof),p(I,roof),tile);
  g.quad(p(I,base-.17),p(J,base-.17),p(J,roof),p(I,roof),stone);
 }
 body.forEach((a,i)=>{
  const b=body[(i+1)%body.length],annex=i<3;
  const bottom=Math.min(base-.17,h(a)-.12,h(b)-.12),high=roof-(annex?.4:0);
  g.quad(p(a,bottom),p(b,bottom),p(b,base+1.05),p(a,base+1.05),stone);
  g.quad(p(a,base+1.05),p(b,base+1.05),p(b,high-.21),p(a,high-.21),wall);
  g.quad(p(a,high-.21),p(b,high-.21),p(b,high),p(a,high),trim);
 });
 // Only the strip identified by part16, not the terrace or outdoor stair.
 const [a,b,c,d]=body;
 g.quad(p(a,roof-.18),p(b,roof-.40),p(c,roof-.40),p(d,roof-.18),tile);
 return g.mesh();
}

// Only the joined offices; Casino, the houses and their landscaped lots
// retain their own models. The arch is a visual hole, not a walkability edit.
const officeId='cat-8338801YJ3983N_part28-0';
function gerenciaFootprints(record){
 const o=record?.structures?.[0];
 return record?.catastroBuildingIds?.length===1&&record.catastroBuildingIds[0]==='8338801YJ3983N'&&
  o?.kind==='office'&&o.catastroComponent===4&&o.footprint?.length===16&&o.roofComponents?.length===2&&
  o.roofComponents.every(q=>q.length===4)&&Number.isFinite(o.height)?[o.footprint]:null;
}
function gerenciaMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const f=registerFrame(place,project),g=batch(T,f.world),o=record.structures[0],
  toLocal=ring=>open(ring).map(ll=>{const p=atlasProject(...ll);return [p.x,p.z];}),
  body=toLocal(o.footprint),heights=body.map(q=>{const v=f.world(...q);return heightAt(v.x,v.z);}),
  ground=heights.reduce((n,h)=>n+h,0)/heights.length,bottom=Math.min(...heights)-.18,
  plinth=ground+1.18,eave=plinth+o.height,front=0xd5c3a9,trim=0xe6d6bc,stone=0xa79a88,brick=0xad785f,roof=0xa27b63;
 const p=([x,z],y)=>[x,y,z],q=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(const [i,a] of body.entries()){
  const b=body[(i+1)%body.length],L=d(a,b),surface=(l,r,s,t,c)=>g.quad(p(q(a,b,l),s),p(q(a,b,r),s),p(q(a,b,r),t),p(q(a,b,l),t),c);
  if(i===5||i===10){
   const lo=.375/L,hi=1-lo;
   for(const [l,r] of [[0,lo],[hi,1]]){
    surface(l,r,bottom,plinth,stone);surface(l,r,plinth,eave,front);
   }
   // Low tessellation of the two carpanel faces. The supported bay is open
   // below the lintel and its upper section remains independent of the roofs.
   const arch=t=>plinth+2.50+1.05*Math.sqrt(Math.max(0,1-(2*t-1)**2));
   for(let j=0;j<12;j++){
    const u=j/12,v=(j+1)/12,A=q(a,b,lo+(hi-lo)*u),B=q(a,b,lo+(hi-lo)*v);
    g.quad(p(A,arch(u)),p(B,arch(v)),p(B,eave-.22),p(A,eave-.22),i===5?front:brick);
   }
   surface(lo,hi,eave-.22,eave,trim);
  }else{
   surface(0,1,bottom,plinth,stone);
   surface(0,1,plinth,eave-.19,i<4||i>11?0xc7b19a:front);
   surface(0,1,eave-.19,eave,trim);
  }
 }
 // Flat cover is limited to the owned footprint. Two gabled bodies stay
 // distinct above it, without a single roof that spans the whole site.
 g.cap(body,eave-.035,0x9b8a77);
 for(const ring of o.roofComponents.map(toLocal)){
  const i=ring.reduce((k,p,i)=>d(p,ring[(i+1)%4])>d(ring[k],ring[(k+1)%4])?i:k,0),
   [a,b,c,s]=Array.from({length:4},(_,j)=>ring[(i+j)%4]),l=q(a,s,.5),r=q(b,c,.5),y=eave+.035,top=eave+1.92;
  g.quad(p(a,y),p(b,y),p(r,top),p(l,top),roof);
  g.quad(p(s,y),p(l,top),p(r,top),p(c,y),roof);
  g.tri(p(a,y),p(l,top),p(s,y),trim);
  g.tri(p(b,y),p(c,y),p(r,top),trim);
 }
 return g.mesh();
}

// Only the Consistorial parcel. Glorieta may display this same exterior
// natively, but neither its gardens nor its neighbouring buildings are IDs here.
const townHallIds=Array.from({length:9},(_,i)=>'cat-3559301YJ3935H_part'+(i+1)+'-0');
function townHallFootprints(record){
 return record?.scene?.module==='./ayuntamiento.js'&&record.footprint?.length===4&&
  record.buildingIds?.length===townHallIds.length&&townHallIds.every(id=>record.buildingIds.includes(id))?[record.footprint]:null;
}
function townHallMassing(env,place,record){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const f=registerFrame(place,project),p=q=>{const b=atlasProject(...q);return [b.x,b.z];};
 const rim=record.footprint.map(p),[A,B]=rim,a=p([-.27844315,39.68001395]),w=Math.hypot(B[0]-A[0],B[1]-A[1]),c=(B[0]-A[0])/w,s=(B[1]-A[1])/w,
  local=([x,z])=>[(x-a[0])*c+(z-a[1])*s,-(x-a[0])*s+(z-a[1])*c],at=(x,z)=>f.world(a[0]+x*c-z*s,a[1]+x*s+z*c),g=batch(T,at);
 const center=at(0,0),base=heightAt(center.x,center.z),border=rim.map(local),bottom=Math.min(base-.22,...border.map(q=>{const t=at(...q);return heightAt(t.x,t.z)-.22;}));
 const h=w/2,depth=17.63,deck=base+14.16,stone=0xb99f83,wall=0xded3ba,trim=0xe6dac0,roof=0xb28877,metal=0xa9aba2,shadow=0x5c5145;
 const point=(p,y)=>[p[0],y,p[1]];
 border.forEach((a,i)=>{
  const b=border[(i+1)%border.length];
  g.quad(point(a,bottom),point(b,bottom),point(b,base+5.88),point(a,base+5.88),i===0?stone:wall);
  g.quad(point(a,base+5.88),point(b,base+5.88),point(b,deck-.14),point(a,deck-.14),wall);
  g.quad(point(a,deck-.14),point(b,deck-.14),point(b,deck+.48),point(a,deck+.48),trim);
  if(i===2||i===3)g.quad(point(a,deck+.48),point(b,deck+.48),point(b,deck+1.40),point(a,deck+1.40),wall);
 });
 // Flat terracotta terrace and independent lantern, not an ordinary hip roof.
 g.cap(border,deck,roof);
 const x0=-3.30,x1=2.78,z0=-12.48,z1=-5.96,mid=(z0+z1)/2,y=base+14.75,ridge=base+15.45;
 g.box((x0+x1)/2,mid,x1-x0,z1-z0,deck,y,trim);
 g.quad([x0,y,z0],[x1,y,z0],[x1,ridge,mid],[x0,ridge,mid],metal);
 g.quad([x0,ridge,mid],[x1,ridge,mid],[x1,y,z1],[x0,y,z1],metal);
 g.tri([x0,y,z0],[x0,ridge,mid],[x0,y,z1],metal);g.tri([x1,y,z1],[x1,ridge,mid],[x1,y,z0],metal);
 const panel=(x0,x1,y0,y1,z,color)=>g.quad([x0,base+y0,z],[x1,base+y0,z],[x1,base+y1,z],[x0,base+y1,z],color);
 // The arched front bays are markers only, leaving the collision identical.
 for(let i=0;i<5;i++){
  const x=-h+w*(i+.5)/5,R=1.62,yy=2.84,z=.060;
  panel(x-R,x+R,.10,yy,z,shadow);
  for(let j=0;j<7;j++){
   const a=j*Math.PI/7,b=(j+1)*Math.PI/7;
   g.tri([x,base+yy,z],[x+R*Math.cos(a),base+yy+1.63*Math.sin(a),z],[x+R*Math.cos(b),base+yy+1.63*Math.sin(b),z],shadow);
  }
  panel(x-.65,x+.65,6.45,8.24,z,shadow);
  panel(x-1.11,x-.31,11.72,13.43,z,shadow);panel(x+.31,x+1.11,11.72,13.43,z,shadow);
 }
 panel(-h,h,5.90,6.15,.095,trim);
 panel(-h,h,15.46,15.62,.08,trim);
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const x=side*(4.03+i*(h-4.25)/9);
  panel(x-.095,x+.095,14.61,15.47,.05,trim);
 }
 function crown(x){return base+16.18+.82*(1+Math.cos(Math.PI*Math.min(1,Math.abs(x)/2.70)))/2;}
 for(let i=0;i<12;i++){
  const x=-3.75+i*.625,X=x+.625,y=crown(x),Y=crown(X);
  g.quad([x,base+14.50,.09],[X,base+14.50,.09],[X,Y,.09],[x,y,.09],wall);
  g.quad([x,y,.09],[X,Y,.09],[X,Y+.14,.12],[x,y+.14,.12],trim);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
  g.tri([0,base+15.23,.14],[.72*Math.cos(a),base+15.23+.72*Math.sin(a),.14],[.72*Math.cos(b),base+15.23+.72*Math.sin(b),.14],0xc6c7bf);
 }
 return g.mesh();
}

// Only the documented shelter at les Fotges, using the same frame and
// envelope as fotgesHide. No other Marjal stops, route or physics participate.
function fotgesMassing(env,place,item){
 const {THREE:T,atlasProject,registerFrame,project,heightAt}=env;
 const {at}=localFrame(place,item.coordinate,item.bearing*Math.PI/180,atlasProject,registerFrame,project);
 const center=at(0,0),floor=heightAt(center.x,center.z)+.16,g=batch(T,at);
 const w=2.76,d=1.30,high=floor+2.35,low=floor+1.93,door=1.13,post=w-.14;
 const wood=0x84715a,dark=0x675641,tile=0xa46b4f;
 // Pale apron, long closed bay, visible jamb and lintel; do not wall up the door.
 g.box(0,.14,5.56,2.60,floor-.13,floor,0xc3baa3);
 g.box((-w+door)/2,d,door+w,.09,floor,high,wood);
 g.box((post+w)/2,d,w-post,.12,floor,high,dark);
 g.box((door+post)/2,d,post-door,.13,high-.16,high,dark);
 // Retain the single broad rear observation slit and the raised roofline.
 const back=(a,b)=>g.quad([-w,a,-d],[w,a,-d],[w,b,-d],[-w,b,-d],wood);
 back(floor,floor+1.03);back(floor+1.44,low);
 for(const x of [-w,w])g.quad([x,floor,-d],[x,floor,d],[x,high,d],[x,low,-d],wood);
 const ext=1.5,rx=3.15,slope=(high-low)/(2*d),rear=low+.095-(ext-d)*slope,front=high+.095+(ext-d)*slope;
 const rim=[[-rx,rear,-ext],[-rx,front,ext],[rx,front,ext],[rx,rear,-ext]];
 const under=([x,y,z])=>[x,y-.08,z];
 g.quad(...rim,tile);g.quad(...rim.map(under).reverse(),dark);
 for(let i=0;i<rim.length;i++){const a=rim[i],b=rim[(i+1)%rim.length];g.quad(a,b,under(b),under(a),dark);}
 return g.mesh();
}

// Central registry: keys are resident-model IDs, not separate visit IDs.
const catalogue=[
 {key:'plaza-mayor',source:'santa-maria',make:church,
  footprints:record=>record?.footprint?.length&&record?.towerFootprint?.length&&record?.towerCoordinate?[record.footprint,record.towerFootprint]:null},
 {key:'theatre',make:theatre,footprints:(record,area)=>record?.coordinate&&area.theatrePolygon?.length?[area.theatrePolygon]:null},
 {key:'berenguer',make:house,footprints:()=>berenguerParts},
 {key:'sangre',make:sangre,footprints:()=>Object.values(sacredParts.sangre),visualIds:sacredIds.sangre},
 {key:'salvador',make:salvador,footprints:()=>Object.values(sacredParts.salvador),visualIds:sacredIds.salvador},
 {key:'calvario',make:soledad,footprints:record=>record?.osmIds?.includes('way/733104780')&&record.footprint?.length>=11?[record.footprint]:null,
  visualIds:['cat-46222A08300042_part1-0']},
 {key:'juderia',make:portalet,footprints:record=>record?.osmIds?.includes('way/733421700')&&record.footprint?.length>=5?[record.footprint]:null,
  visualIds:['osm-733421700']},
 {key:'museo',make:mestrePenya,footprints:record=>record?.osmIds?.includes('way/203064640')&&record.footprint?.length>=4?[record.footprint]:null,
  visualIds:['cat-3558701YJ3935H_part1-0','cat-3558701YJ3935H_part2-0']},
 {key:'ermita-sant-cristofol',make:santCristofol,footprints:record=>{
   const [nave,tower,home,court]=record?.model?.parts||[];
   return record?.buildingIds?.length===1&&record.buildingIds[0]==='cat-46222A04900125_part1-0'&&
     record.model.site==='sant-cristofol'&&nave?.roof==='gable'&&tower?.slot>0&&home?.roof==='shed'&&
     court?.ring?.length>=5&&record.footprints?.[0]?.length>=5?[record.footprints[0]]:null;
  },visualIds:['cat-46222A04900125_part1-0']},
 {key:'begona',make:begona,footprints:record=>record?.catastroBuildingIds?.length===1&&record.catastroBuildingIds[0]==='8338803YJ3983N'&&
   record.osmBuildingIds?.includes('443618470')&&record.footprint?.length>=6?[record.footprint]:null,visualIds:puertoIds.begona},
 {key:'museo-industrial',make:industrialMuseum,footprints:record=>record?.catastroBuildingIds?.length===1&&record.catastroBuildingIds[0]==='8335601YJ3983S'&&
   record.footprint?.length>=4&&[record.dimensions?.rotationY,record.dimensions?.mappedWidth,record.dimensions?.mappedLength].every(Number.isFinite)
   ?[record.footprint]:null,visualIds:puertoIds['museo-industrial']},
 {key:'grau-vell',make:grauFort,footprints:grauFootprints,visualIds:grauParts.map(([id])=>'cat-'+id+'-0')},
 {key:'trinquet-municipal',make:northMassing,footprints:r=>onlyNorthPart(r,'cat-3565901YJ3936N_part3-0','gable'),
  visualIds:['cat-3565901YJ3936N_part3-0']},
 {key:'alqueria-aigua-fresca',make:northMassing,footprints:r=>onlyNorthPart(r,'osm-733424509','flat'),
  visualIds:['osm-733424509']},
 {key:'economato',make:economatoMassing,footprints:r=>workerParts(r,'economato')?.map(p=>p.footprint),visualIds:workerCore.economato},
 {key:'sanatorio',make:sanatorioMassing,footprints:r=>workerParts(r,'sanatorio')?.map(p=>p.footprint),visualIds:workerCore.sanatorio},
 {key:'talleres',make:factoryMassing,footprints:talleresFootprints,visualIds:talleresIds},
 {key:'casino',make:casinoMassing,footprints:casinoFootprints,visualIds:casinoIds},
 {key:'gerencia',make:gerenciaMassing,footprints:gerenciaFootprints,visualIds:[officeId]},
 {key:'ayuntamiento',make:townHallMassing,footprints:townHallFootprints,visualIds:townHallIds}
];
export function addCoreSilhouettes(groups,env){
 const {places,records,area,project,maskRing}=env,byId=new Map(places.map(p=>[p.id,p]));
 for(const {key,source=key,make,footprints,visualIds=ids[key]} of catalogue){
  const place=byId.get(key),record=records[source];
  if(!place||!byId.has(source)||!record?.coordinate)continue;
  const rings=footprints(record,area);
  if(!rings?.length)continue;
  const mesh=make(env,place,record);
  mesh.userData.visualClaimIds=visualIds;
  // These geometrical extents are only for distance-to-site, never erasure.
  mesh.userData.claims=rings.map(ring=>maskRing(open(ring).map(ll=>project(...ll)))).filter(Boolean);
  groups.set(key,mesh);
 }
 // Key by the resident Marjal group so installing the complete visit hides
 // the silhouette in the same frame. The visual claim never enlarges extents.
 const marjal=byId.get('marjal-moros'),record=records['marjal-moros'];
 const huts=record?.survey?.observatories?.filter(o=>o.id==='fotges')||[];
 const fotges=huts.length===1?huts[0]:null;
 if(marjal&&record?.region==='marjal'&&fotges?.type==='fotges-hide'&&fotges.osmId==='1762583848'&&
  fotges.coordinate?.length===2&&fotges.coordinate[0]===-.2574107&&fotges.coordinate[1]===39.6312177&&fotges.bearing===42){
  const mesh=fotgesMassing(env,marjal,fotges);
  mesh.userData.visualClaimIds=['osm-1134646154'];
  mesh.userData.claims=[];
  groups.set('marjal-moros',mesh);
 }
}
