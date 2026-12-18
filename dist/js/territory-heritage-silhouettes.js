// Startup-only geometry. No textures, network, visit constructors or collision.
// Measurements follow the current authored models, not new measured reconstructions.
const C={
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
 return {tri,quad,cap,prism,box,gable,mesh};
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
 const bands=[[0,2.75,.08],[2.75,5.5,.08],[5.5,8,.08],[8,11.15,.85],[11.15,14,2.55],[14,17,3.96],[17,20.75,5.87],[20.75,24.5,8.68],[24.5,29.3,11.5],[29.3,33.5,14.15],[33.5,38.65,19.95]];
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
   if(i===bands.length-1)g.quad([s[0],base+9,s[2]],[r[0],base+9,r[2]],r,s,C.stage);
  }
 }
 g.box(0,-3.3,44,6.4,base-1,base+1.2,C.stage);
 g.box(0,-21.25,53.6,3.9,base-5,base+20.20,C.stage);
 for(const [x,z,w,d] of [[-29.2,-15.65,13.7,17.2],[29.1,-15.15,13.3,15.8]])g.box(x,z,w,d,base-6,base+20.20,C.stage,C.ashlar);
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
 return g.mesh();
}
// Central registry: keys are resident-model IDs, not separate visit IDs.
const catalogue=[
 {key:'plaza-mayor',source:'santa-maria',make:church,
  footprints:record=>record?.footprint?.length&&record?.towerFootprint?.length&&record?.towerCoordinate?[record.footprint,record.towerFootprint]:null},
 {key:'theatre',make:theatre,footprints:(record,area)=>record?.coordinate&&area.theatrePolygon?.length?[area.theatrePolygon]:null},
 {key:'berenguer',make:house,footprints:()=>berenguerParts}
];
export function addCoreSilhouettes(groups,env){
 const {places,records,area,project,maskRing}=env,byId=new Map(places.map(p=>[p.id,p]));
 for(const {key,source=key,make,footprints} of catalogue){
  const place=byId.get(key),record=records[source],rings=footprints(record,area);
  if(!place||!byId.has(source)||!rings?.length)continue;
  const mesh=make(env,place,record);
  mesh.userData.visualClaimIds=ids[key];
  // These geometrical extents are only for distance-to-site, never erasure.
  mesh.userData.claims=rings.map(ring=>maskRing(open(ring).map(ll=>project(...ll)))).filter(Boolean);
  groups.set(key,mesh);
 }
}
