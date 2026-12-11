// Plan EP.08, Z05: only the central theatre-side section near 04-A/B.
// The two geographic controls set the longitudinal extent; the render's
// existing pavement determines its lateral placement and triangulated grade.
export const THEATRE_RIGOLA='theatre-rear-rigola';
export const THEATRE_RIGOLA_ROAD='163560117';
export const THEATRE_RIGOLA_WIDTH=.45;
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
  let [L0,R0,R1,L1]=quad.map(plan);
  const mid=(p,q)=>mix(p,q,.5),a=mid(L0,R0),b=mid(L1,R1);
  // Reject the visually nearby return leg even though it shares the OSM ID.
  if(Math.min(dist(a),dist(b),dist(mid(a,b)))>3.1)return 0;
  if(!closer(mid(L0,L1),mid(R0,R1)))[L0,L1,R0,R1]=[R0,R1,L0,L1];
  let s0=station(a),s1=station(b);
  if(s0>s1){[s0,s1]=[s1,s0];[L0,L1]=[L1,L0];[R0,R1]=[R1,R0];}
  const low=Math.max(0,s0),high=Math.min(len,s1);
  if(high-low<.002)return 0;
  const pick=(u,v)=>{
   const t=clamp((u-s0)/(s1-s0)),l=mix(L0,L1,t),r=mix(R0,R1,t);
   return mix(l,r,v/Math.max(.45,Math.hypot(r[0]-l[0],r[1]-l[1])));
  };
  const emit=(u,v,l,r,offset,rgb)=>{
   const poly=[pick(u,l),pick(u,r),pick(v,r),pick(v,l)];
   for(const triangle of triangles)for(const p of clipRigolaToRoad(poly,triangle,offset))out.push({p,rgb});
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
  return high-low;
 };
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
 const mesh=new T.Mesh(geometry,material);mesh.name='Carrer Vell · rigola de rodeno junto al Teatro';
 mesh.userData={component:THEATRE_RIGOLA,sourceWay:THEATRE_RIGOLA_ROAD,visualOnly:true};
 mesh.castShadow=false;mesh.receiveShadow=true;return mesh;
}
