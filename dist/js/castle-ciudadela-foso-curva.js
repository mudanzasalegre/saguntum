// East-facing curved revetment visible opposite the bastion. The band between
// ICV 2015 high and low returns constrains the trace; the end profiles and
// narrow cap are interpretive. The path and inaccessible interior stay as-is.
const stations=[[-0.28225066236, 39.67645348111, 167.48], [-0.28225724469, 39.67646696772, 167.54], [-0.28225858228, 39.67648042158, 167.51], [-0.28225745632, 39.67649426817, 167.45], [-0.28225133621, 39.67650763747, 167.43], [-0.28224155254, 39.67651929945, 167.43], [-0.28222664412, 39.67653084141, 167.36], [-0.28221624988, 39.67653726421, 167.3]];
const V=(a,x,y,z)=>[a.x+x,y,a.z+z];
export function buildCiudadelaFosoCurve({batch,keyFor,project,heightAt,qa}){
 const line=stations.map(([e,n,top])=>({...project(e,n),top}));
 if(!line.every(p=>Number.isFinite(p.x+p.z+p.top)))return;
 const segments=line.slice(1).map((b,i)=>{
  const a=line[i],dx=b.x-a.x,dz=b.z-a.z,h=Math.hypot(dx,dz);
  return h>.1?{nx:Math.abs(dz)/h,nz:dx*Math.sign(-dz||1)/h}:null;
 });
 if(segments.some(p=>!p))return;
 const side=(i)=>{
  let a=segments[Math.max(0,i-1)],b=segments[Math.min(segments.length-1,i)];
  const len=Math.hypot(a.nx+b.nx,a.nz+b.nz);return [(a.nx+b.nx)/len,(a.nz+b.nz)/len];
 };
 const sections=line.map((a,i)=>{
  const [nx,nz]=side(i), high=heightAt(a.x-.50*nx,a.z-.50*nz), low=heightAt(a.x+.58*nx,a.z+.58*nz);
  if(!Number.isFinite(high+low))return null;
  const tuck=(i===0||i===line.length-1);
  // Tail positions are constrained by ground, never projected into an open
  // gap or continued to an inferred corner. The visible front sits low.
  const top=tuck?Math.min(a.top,high+.19):a.top;
  const base=Math.min(low-.14,top-.12);
  return {toe:V(a,nx*.23,base,nz*.23),lip:V(a,0,top,0),
   back:V(a,-.42*nx,top-.09,-.42*nz),bed:V(a,-.47*nx,Math.min(high-.24,base),-.47*nz),nx,nz};
 });
 if(sections.some(p=>!p))return;
 const key=(kind)=>keyFor('ciudadela','ciudadela-foso-frente-curvo','unknown',kind);
 const masonry=key('east-masonry'),cap=key('worn-ashlar');
 const add=(k,a,b,c,d,normal,tint)=>{
  const u=b.map((e,i)=>e-a[i]),v=c.map((e,i)=>e-a[i]);
  const w=(u[1]*v[2]-u[2]*v[1])*normal[0]+(u[2]*v[0]-u[0]*v[2])*normal[1]+(u[0]*v[1]-u[1]*v[0])*normal[2];
  return batch.raw(k,(w>=0?[a,b,c,a,c,d]:[a,c,b,a,d,c]).flat(),tint);
 };
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i],n=[a.nx+b.nx,0,a.nz+b.nz],shade=.97+.025*Math.cos(i*.8);
  add(masonry,a.toe,b.toe,b.lip,a.lip,n,shade);
  add(cap,a.lip,b.lip,b.back,a.back,[0,1,0],.99);
  add(masonry,b.bed,a.bed,a.back,b.back,n.map(x=>-x),.91);
 }
 for(const i of [0,sections.length-1]){
  const a=sections[i],normal=i===0?[0,0,1]:[0,0,-1];
  add(masonry,a.toe,a.lip,a.back,a.bed,normal,.94);
 }
 qa.ciudadelaFosoCurve={trace:stations.map(p=>p.slice()),toe:sections.map(p=>p.toe),lip:sections.map(p=>p.lip),nonNavigable:true,interpretive:true};
}
