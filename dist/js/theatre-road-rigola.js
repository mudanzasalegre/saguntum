import {buildGroundContact} from './theatre-pre-reform-contact.js';

// Plan EP.08, Z05: only the central theatre-side section near 04-A/B.
// The two geographic controls set the longitudinal extent; the render's
// existing pavement determines its lateral placement and triangulated grade.
export const THEATRE_RIGOLA='theatre-rear-rigola';
export const THEATRE_RIGOLA_ROAD='163560117';
export const THEATRE_RIGOLA_WIDTH=.45;
// EP.08, CC' and CO.02 A: the shallower granite border belongs to the
// opposite side of the road, facing the slope. Use only the already
// registered central overlap between Z05 and Z06, not its entire blueprint.
export const THEATRE_GRANITE_WIDTH=.30;
// EP.08 CC' and CO.01, type 5 support. This is the existing low
// masonry parapet, not the tall curved cavea wall and not the steel rail.
// Restrict it to a checked section between the nearby passage returns.
export const THEATRE_LOW_PARAPET=Object.freeze({
 width:.30,top:.30,below:.56,range:Object.freeze([9.3,12.6]),
 source:"EP.08 CC' / CO.01 tipo 5 / D01 p.35",visualOnly:true
});
const projectedGranite={material:'granite',finish:'interpretive',width:THEATRE_GRANITE_WIDTH};

const frame=[-.27795671425,39.67686986465],c=Math.cos(-.5027),s=Math.sin(-.5027);
const lonScale=111320*Math.cos(39.679*Math.PI/180);
const coordinates=(x,z)=>[frame[0]+(x*c+z*s)/lonScale,frame[1]-(-x*s+z*c)/111320];
const edges=[coordinates(.911,42.475),coordinates(19.1,38.862)];
const clamp=(t)=>Math.max(0,Math.min(1,t));
const X=(ax,az,bx,bz)=>ax*bz-az*bx;
const plan=([x,,z])=>[x,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const isRoad=r=>String(r.osmId??r.osm??r.id??'').split(':')[0]===THEATRE_RIGOLA_ROAD&&r.kind==='service'&&!r.offset&&!r.deck&&r.bridge!==true&&r.bridge!=='yes'&&r.tunnel!==true&&r.tunnel!=='yes';

export function clipRigolaToRoad(polygon,triangle,offset=.011){
 const [a,b,c]=triangle;
 const side=(p,l,r)=>X(r[0]-l[0],r[2]-l[2],p[0]-l[0],p[1]-l[2]);
 const det=side(plan(c),a,b),hand=Math.sign(det);
 if(!Number.isFinite(det)||Math.abs(det)<1e-8||polygon.length<3)return [];
 let clipped=polygon;
 for(let i=0;i<3&&clipped.length>=3;i++){
  const l=triangle[i],r=triangle[(i+1)%3],res=[];
  for(let j=0;j<clipped.length;j++){
   const p=clipped[j],q=clipped[(j+1)%clipped.length],sp=side(p,l,r)*hand,sq=side(q,l,r)*hand;
   const pin=sp>=-1e-9,qin=sq>=-1e-9;
   if(pin)res.push(p);
   if(pin!==qin)res.push(mix(p,q,clamp(sp/(sp-sq))));
  }
  clipped=res;
 }
 const pts=clipped.map(([x,z])=>{
  const u=X(x-a[0],z-a[2],c[0]-a[0],c[2]-a[2])/det;
  const v=X(b[0]-a[0],b[2]-a[2],x-a[0],z-a[2])/det;
  return[x,a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])+offset,z];
 });
 const out=[];
 for(let i=1;i<pts.length-1;i++){
  const p=pts[0],q=pts[i],r=pts[i+1],orient=X(q[0]-p[0],q[2]-p[2],r[0]-p[0],r[2]-p[2]);
  if(Math.abs(orient)>=1e-8)out.push(orient>0?[p,r,q]:[p,q,r]);
 }
 return out;
}

export function createTheatreRigola(project){
 const [a,b]=edges.map(p=>project(...p)),theatre=project(...frame);
 const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
 const station=p=>(p[0]-a.x)*ux+(p[1]-a.z)*uz,dist=p=>Math.abs(X(p[0]-a.x,p[1]-a.z,ux,uz));
 const colour=(i,j)=>{const s=Math.sin((i+1)*89.7+(j+3)*17.2)*42731.09;return s-Math.floor(s);};
 const closer=(p,q)=>Math.hypot(p[0]-theatre.x,p[1]-theatre.z)<Math.hypot(q[0]-theatre.x,q[1]-theatre.z);
 return function append(out,road,quad,triangles){
  if(!out||!isRoad(road)||!Number.isFinite(len)||len<1)return 0;
  let [L0,R0,R1,L1]=quad.map(plan),[hL0,hR0,hR1,hL1]=quad.map(p=>p[1]);
  const mid=(p,q)=>mix(p,q,.5),a=mid(L0,R0),b=mid(L1,R1);
  // Reject the visually nearby return leg even though it shares the OSM ID.
  if(Math.min(dist(a),dist(b),dist(mid(a,b)))>3.1)return 0;
  if(!closer(mid(L0,L1),mid(R0,R1))){
   [L0,L1,R0,R1]=[R0,R1,L0,L1];[hL0,hL1,hR0,hR1]=[hR0,hR1,hL0,hL1];
  }
  let s0=station(a),s1=station(b);
  if(s0>s1){[s0,s1]=[s1,s0];[L0,L1]=[L1,L0];[R0,R1]=[R1,R0];[hL0,hL1]=[hL1,hL0];}
  const low=Math.max(0,s0),high=Math.min(len,s1);
  if(high-low<.002)return 0;
  const pick=(u,v)=>{
   const t=clamp((u-s0)/(s1-s0)),l=mix(L0,L1,t),r=mix(R0,R1,t);
   return mix(l,r,v/Math.max(.45,Math.hypot(r[0]-l[0],r[1]-l[1])));
  };
  const emit=(u,v,l,r,offset,rgb,opposite=false)=>{
   const point=(station,lateral)=>{
    if(!opposite)return pick(station,lateral);
    const t=clamp((station-s0)/(s1-s0)),inner=mix(L0,L1,t),outer=mix(R0,R1,t);
    return mix(outer,inner,lateral/Math.max(.45,Math.hypot(outer[0]-inner[0],outer[1]-inner[1])));
   };
   const poly=[point(u,l),point(u,r),point(v,r),point(v,l)];
   for(const triangle of triangles)for(const p of clipRigolaToRoad(poly,triangle,offset))
    out.push(opposite?{p,rgb,finish:projectedGranite.material}:{p,rgb});
  };
  // Fine joints are an inlaid mortar colour, not gaps in the carriageway.
  emit(low,high,.008,THEATRE_RIGOLA_WIDTH-.008,.007,[.60,.53,.45]);
  const step=.168,n=4,c=THEATRE_RIGOLA_WIDTH/n;
  for(let row=0;row<n;row++){
   const shift=(row%2)*step*.5;
   for(let j=Math.floor((low+shift)/step)-1;j<Math.ceil((high+shift)/step);j++){
    const u=Math.max(low,j*step-shift+.004),v=Math.min(high,j*step-shift+.156);
    if(v-u<.002)continue;
    const k=colour(j,row),h=.89+k*.23;
    emit(u,v,row*c+.005,(row+1)*c-.005,.011,[.78*h,.55*h,.40*h]);
   }
  }
  // The archival image shows a continuous light border. Relief stays at
  // asphalt level; nearly flush muted joints only suggest the stone finish.
  emit(low,high,.008,THEATRE_GRANITE_WIDTH-.005,.008,[.57,.571,.553],true);
  const graniteStep=.53;
  for(let n=Math.floor(low/graniteStep);n<Math.ceil(high/graniteStep);n++){
   const k=colour(n,7),g=.603+k*.045;
   const a=Math.max(low,n*graniteStep+.003),b=Math.min(high,(n+1)*graniteStep-.003);
   if(b-a<.002)continue;
   emit(a,b,.012,THEATRE_GRANITE_WIDTH-.009,.010,[g,g+.005,g-.018],true);
  }
  appendLowParapet(out,low,high,pick,u=>hL0+(hL1-hL0)*clamp((u-s0)/(s1-s0)),colour);
  return high-low;
 };
}

function appendLowParapet(out,low,high,pick,edgeHeight,colour){
 const p=THEATRE_LOW_PARAPET,l=Math.max(low,p.range[0]),r=Math.min(high,p.range[1]);
 if(r-l<.002)return;
 // Cross section, distances from the actual inboard asphalt edge. The
 // front does not cover the rodeno: it sits immediately beyond that edge.
 const face=-.008,back=face-p.width;
 const profile=[[face,-p.below],[face,.245],[face-.031,p.top],[back+.032,p.top],[back,.245],[back,-p.below]];
 const wp=(u,[v,h])=>{const [x,z]=pick(u,v);return[x,edgeHeight(u)+h,z];};
 const centre=u=>wp(u,[(face+back)/2,.045]);
 const faceTri=(a,b,c,mid,rgb)=>{
  const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(normal.reduce((t,v,i)=>t+v*v,0)<1e-14)return;
  const outward=a.reduce((t,v,i)=>t+normal[i]*(v-mid[i]),0);
  out.push({p:outward<0?[a,c,b]:[a,b,c],rgb,finish:'parapet'});
 };
 const joint=.56;
 for(let j=Math.floor(l/joint);j<=Math.floor(r/joint);j++){
  const a=Math.max(l,j*joint),b=Math.min(r,(j+1)*joint);
  if(b-a<.001)continue;
  const left=profile.map(v=>wp(a,v)),right=profile.map(v=>wp(b,v)),inside=centre((a+b)*.5);
  for(let i=0;i<profile.length-1;i++){
   const k=.95+colour(j,35+i)*.12,colourRGB=(i===2?[.64,.615,.562]:[.56,.538,.489]).map(v=>v*k);
   faceTri(left[i],right[i],right[i+1],inside,colourRGB);
   faceTri(left[i],right[i+1],left[i+1],inside,colourRGB);
  }
  for(const [end,cut]of [[a,left],[b,right]])if(Math.abs(end-p.range[0])<.00001||Math.abs(end-p.range[1])<.00001){
   for(let i=1;i<cut.length-1;i++)faceTri(cut[0],cut[i],cut[i+1],inside,[.54,.514,.46]);
  }
 }
}

// Keep the epoch state independent from the lifespan of streamed tiles.
export function createTheatreRigolaEra(){
 const surfaces=new Set();let historical=false;
 return {
  get historical(){return historical;},
  attach(mesh){if(mesh){surfaces.add(mesh);mesh.visible=!historical;}},
  detach(mesh){surfaces.delete(mesh);},
  setHistorical(value){historical=!!value;for(const mesh of surfaces)mesh.visible=!historical;}
 };
}

export function theatreRigolaMesh(T,triangles){
 if(!triangles.length)return null;
 const geometry=new T.BufferGeometry(),pos=[],col=[];
 for(const {p,rgb} of triangles){
  const tone=new T.Color().setRGB(...rgb,T.SRGBColorSpace);
  for(const a of p){pos.push(...a);col.push(tone.r,tone.g,tone.b);}
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const material=new T.MeshStandardMaterial({roughness:1,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const mesh=new T.Mesh(geometry,material);mesh.name='Carrer Vell · rodeno y granito a ambos lados de la calzada';
 const graniteFaces=triangles.flatMap((t,i)=>t.finish===projectedGranite.material?[i]:[]);
 const parapetFaces=triangles.flatMap((t,i)=>t.finish==='parapet'?[i]:[]);
 mesh.userData={component:THEATRE_RIGOLA,sourceWay:THEATRE_RIGOLA_ROAD,visualOnly:true,graniteTriangles:graniteFaces.length,graniteFaces,parapetFaces};
 mesh.castShadow=false;mesh.receiveShadow=true;return mesh;
}

// Atlas draws the territory with a 2.5 m triangulated terrain mesh and
// samples the carriageway independently. On the slope-side edge those
// surfaces can otherwise interpenetrate. Only accommodate the already
// authored granite footprint, leave the input DEM and road layout alone.
export function fitTheatreGraniteTerrain(terrain,roads){
 const mesh=roads?.children.find(m=>m.userData.component===THEATRE_RIGOLA);
 const source=mesh?.geometry.attributes.position,ground=terrain?.attributes.position;
 if(!source||!ground||!terrain.index||!mesh.userData.graniteFaces?.length)return null;
 const caps=[];
 for(const face of mesh.userData.graniteFaces){
  const q=[0,1,2].map(j=>{const i=3*face+j;return[source.getX(i),source.getY(i),source.getZ(i)];});
  let [a,b,c]=q;
  let m=X(b[0]-a[0],b[2]-a[2],c[0]-a[0],c[2]-a[2]);
  if(Math.abs(m)<1e-10)continue;
  if(m<0){[b,c]=[c,b];m=-m;}
  const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2];
  caps.push({pa:[a,b,c].map(plan),levelAt:(x,z)=>{
   const u=X(x-a[0],z-a[2],ex,ez)/m,v=X(dx,dz,x-a[0],z-a[2])/m;
   return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
  }});
 }
 const result=buildGroundContact(caps).fit(ground.array,terrain.index.array,.027,.75);
 if(result.vertices){
  ground.needsUpdate=true;terrain.computeVertexNormals();terrain.computeBoundingSphere();
 }
 mesh.userData.atlasGraniteGround=result;
 return result;
}
