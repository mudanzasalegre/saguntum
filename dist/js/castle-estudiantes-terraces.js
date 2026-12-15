// Lower retaining line beneath the OSM-mapped north terrace of Estudiantes.
// Read in two registered ICV orthophotos, from 2024 and 2025. No asserted period,
// hidden extent, or path. The section follows the existing ICV ground profile.
const TERRACE_LINE=[[-0.279939581,39.676247418],[-0.279896235,39.676238291],[-0.279844209,39.67622761],[-0.27980949,39.676221389],[-0.279760905,39.67621214],[-0.279696653,39.676201172],[-0.279639335,39.676191718],[-0.279595884,39.676185293],[-0.279569791,39.676181978]];
const mix=(a,b,t)=>a+(b-a)*t;

export function buildEstudiantesLowerTerrace({batch,keyFor,project,heightAt,qa}){
 const line=TERRACE_LINE.map(p=>project(...p));
 const front=keyFor('estudiantes','estudiantes-bancal-norte-inferior','unknown','east-masonry');
 const cop=keyFor('estudiantes','estudiantes-bancal-norte-inferior','unknown','worn-ashlar');
 const axis=[];let length=0;
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  axis.push({u:dx/l,v:dz/l,l});length+=l;
 }
 const points=[],section=[];
 const normals=line.map((p,i)=>{
  const a=axis[Math.max(0,i-1)],b=axis[Math.min(axis.length-1,i)],d=Math.hypot(a.u+b.u,a.v+b.v);
  return {x:(a.v+b.v)/d,z:-(a.u+b.u)/d}; // Points downhill, toward the north side.
 });
 function profile(x,z,nx,nz,edge){
  const lower=heightAt(x+nx*1.65,z+nz*1.65),upper=heightAt(x-nx*1.75,z-nz*1.75);
  const c=Math.min(upper+.24,Math.max(upper-.08,lower+2.9)),h=mix(lower+.12,c,edge);
  const p=(u,y)=>[x+nx*u,y,z+nz*u];
  return {toe:p(.25,lower-.31),cap:p(.08,h),back:p(-.51,h-.075),sink:p(-.61,Math.max(lower-.32,upper-.18)),rise:h-lower};
 }
 for(let i=0;i<axis.length;i++){
  const a=line[i],b=line[i+1],A=normals[i],B=normals[i+1],n=Math.ceil(axis[i].l/1.1),distance=axis.slice(0,i).reduce((s,c)=>s+c.l,0);
  for(let j=i?1:0;j<=n;j++){
   const u=j/n,x=mix(a.x,b.x,u),z=mix(a.z,b.z,u),nx=mix(A.x,B.x,u),nz=mix(A.z,B.z,u),s=distance+axis[i].l*u;
   // Stop at the visible ends without inventing closed continuation.
   const edge=Math.min(1,s/1.40,(length-s)/1.40);
   points.push(profile(x,z,nx,nz,edge));section.push({x,z,rise:points.at(-1).rise});
  }
 }
 function quad(arr,a,b,c,d){arr.push(...a,...c,...b,...a,...d,...c);}
 const shell=[],top=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  quad(shell,a.toe,b.toe,b.cap,a.cap);
  quad(top,a.cap,b.cap,b.back,a.back);
  quad(shell,a.back,b.back,b.sink,a.sink);
 }
 for(const [i,s] of [[0,points[0]],[1,points.at(-1)]]){
  if(i)quad(shell,s.toe,s.sink,s.back,s.cap);
  else quad(shell,s.toe,s.cap,s.back,s.sink);
 }
 batch.raw(front,shell,.88);batch.raw(cop,top,.86);
 qa.estudiantesLowerTerrace={length,section,triangles:(shell.length+top.length)/9};
}

// Present crown of the long east arm of OSM way 733222867. The 2015 ICV
// surface profile is low almost throughout this arm. The broad raised return
// at its west end is left in the existing model; the control levels below
// are rounded modelling estimates, not registered masonry vertices.
const UPPER_CROWN=[[4.1,120.4],[10.5,120.2],[15.4,119.7],
 [20.4,120.0],[25.4,120.3],[32.6,120.3],[35.2,119.7]];
function crestAt(chain,length,start){
 const control=[[0,start],...UPPER_CROWN];
 const distance=chain/length*35.2;
 let i=1;while(distance>control[i][0]&&i<control.length-1)i++;
 const [a,y]=control[i-1],[b,z]=control[i];
 return mix(y,z,Math.max(0,Math.min(1,(distance-a)/(b-a))));
}
export function buildEstudiantesUpperArm({batch,keyFor,heightAt,qa,a,b,seam}){
 const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),nx=dz/length,nz=-dx/length;
 const count=Math.ceil(length/.90),body=[],top=[],stations=[];
 for(let i=0;i<=count;i++){
  const t=i/count,x=mix(a.x,b.x,t),z=mix(a.z,b.z,t),u=length*t;
  const p=(s,y)=>[x+nx*s,y,z+nz*s],ground=s=>heightAt(x+nx*s,z+nz*s);
  const tie=Math.min(1,u/4.0);
  const width=mix(.775,.56,tie);
  const f=ground(width+.2),g=ground(-width-.2),base=Math.min(f,g,ground(0))-.26;
  const y=Math.max(Math.max(f,g)+.14,crestAt(u,length,seam.top));
  const foot=i===0?seam.base:base,h=i===0?seam.top:y;
  stations.push({outer:p(width,foot),inner:p(-width,foot),crown:p(width-.07,h),lip:p(-width+.07,h-.055),height:h,foot,chain:u});
 }
 function quad(arr,a,b,c,d){arr.push(...a,...c,...b,...a,...d,...c);}
 for(let i=1;i<stations.length;i++){
  const s=stations[i-1],t=stations[i];
  quad(body,s.outer,t.outer,t.crown,s.crown);
  quad(top,s.crown,t.crown,t.lip,s.lip);
  quad(body,s.lip,t.lip,t.inner,s.inner);
 }
 const fst=stations[0],end=stations.at(-1);
 // Closed ends keep the documented gap and the retained bend intact.
 quad(body,fst.outer,fst.crown,fst.lip,fst.inner);
 quad(body,end.inner,end.lip,end.crown,end.outer);
 batch.raw(keyFor('estudiantes','estudiantes-terraza-superior-alzado','unknown','east-masonry'),body,.88);
 batch.raw(keyFor('estudiantes','estudiantes-terraza-superior-alzado','unknown','worn-ashlar'),top,.90);
 qa.estudiantesUpperArm={length,stations,triangles:(body.length+top.length)/9};
 return length;
}
