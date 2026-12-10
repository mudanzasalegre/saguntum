// 2015 ICV single returns, class 6, 0.55 m inside source parts. PNOA
// 2021/24 and ICV 2025 corroborate the retained tiled roof form. Model
// uses absolute ETRS89/UTM30N heights, not the extrusions' stock cap.
const data={
 "cat-3161601YJ3936A_part4-0":{vertices:[20,26],bounds:[3064.913,3095.592,-974.555,-945.814],witness:[[3064.9,-946.9],[3095.6,-973.4],[3087.6,-965.6]],planes:[[80.477319,0.32546,-0.016198],[50.332435,-0.326002,0.014303],[73.200681,0.322382,-0.013562],[57.379767,-0.330011,0.014971],[58.953181,0.010328,0.345365],[71.66122,-0.013856,-0.339978]]},
 "cat-3261201YJ3936A_part1-0":{vertices:[4,5],bounds:[3103.894,3112.949,-939.889,-923.385],witness:[[3112.9,-939.5],[3103.9,-923.6]],planes:[[68.681251,0.360771,-0.017113],[64.30582,-0.366572,0.01479]]},
 "cat-3261201YJ3936A_part5-0":{vertices:[4,5],bounds:[3125.889,3135.446,-955.076,-938.762],witness:[[3126.6,-955.1],[3125.9,-939.1]],planes:[[60.307494,0.372355,-0.017845],[71.80118,-0.35858,0.016528]]},
 "cat-3261201YJ3936A_part6-0":{vertices:[4],bounds:[3125.207,3134.52,-939.144,-922.946],witness:[[3125.9,-939.1],[3125.2,-923.1]],planes:[[60.709185,0.373453,-0.016052],[72.49502,-0.374591,0.018257]]},
 "cat-3261201YJ3936A_part9-0":{vertices:[4,5],bounds:[3104.644,3113.709,-955.921,-939.485],witness:[[3113.7,-955.5],[3104.6,-939.9]],planes:[[68.256518,0.356456,-0.014407],[63.945512,-0.370281,0.020788]]}
};

export const hasRomaRoofPart=id=>Object.hasOwn(data,id);
export const ROMA_ROOF_PARTS=Object.freeze(Object.keys(data));
const identity=(x,z)=>({x,z}),eps=1e-8;
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const same=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<eps;
function split(poly,line,sign){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],a=sign*line(p),b=sign*line(q);
  if(a>=-eps)out.push(p);
  if(a*b<-eps*eps&&Math.min(Math.abs(a),Math.abs(b))>eps)out.push(mix(p,q,a/(a-b)));
 }
 return out.filter((p,i)=>!same(p,out[(i+out.length-1)%out.length]));
}
function area(poly){
 const [x0,z0]=poly[0];let sum=0;
 for(let i=1;i<poly.length-1;i++){
  const [x,z]=poly[i],[u,v]=poly[i+1];sum+=(x-x0)*(v-z0)-(u-x0)*(z-z0);
 }
 return Math.abs(sum)*.5;
}
export function romaRoof(id,rings,ground,stock,toUtm=identity){
 const item=hasRomaRoofPart(id)?data[id]:null;
 if(!item||rings.length!==1||!item.vertices.includes(rings[0].length)||!Number.isFinite(ground)||
    !Number.isFinite(stock)||ground<45||ground>51||stock<62||stock>68.5)return null;
 const vertices=rings[0].map(p=>toUtm(...p));
 if(!vertices.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)))return null;
 const bounds=[Math.min(...vertices.map(p=>p.x)),Math.max(...vertices.map(p=>p.x)),
               Math.min(...vertices.map(p=>p.z)),Math.max(...vertices.map(p=>p.z))];
 if(!bounds.every((v,i)=>Math.abs(v-item.bounds[i])<.17)||
    !item.witness.every(([x,z])=>vertices.some(p=>Math.hypot(p.x-x,p.z-z)<.19)))return null;
 const planes=item.planes.map(([y,b,c])=>p=>{
  const {x,z}=toUtm(...p);return y+b*(x-3115)-c*(z+950);
 });
 function active(p){
  const y=planes.map(f=>f(p));
  const lower=(j,k)=>y[j]<=y[k]?j:k,higher=(j,k)=>y[j]>=y[k]?j:k;
  if(y.length===2)return lower(0,1);
  // Three transverse gables meet in the two interior valleys. The outer
  // eaves cap their overlap at the two street corners, forming the hips.
  return [higher(higher(lower(0,1),lower(2,3)),lower(4,5)),0,3,5].reduce(lower);
 }
 const at=p=>planes[active(p)](p);
 const lines=planes.flatMap((f,i)=>planes.slice(i+1).map(g=>p=>f(p)-g(p)));
 const cuts=(p,q)=>{
  const candidates=lines.map(f=>[f(p),f(q)]).filter(([a,b])=>a*b<-eps*eps)
   .map(([a,b])=>a/(a-b)).filter(t=>t>eps&&t<1-eps).sort((a,b)=>a-b)
   .filter((t,i,arr)=>!i||t-arr[i-1]>eps);
  const ts=[0,...candidates,1];
  return candidates.filter((t,i)=>active(mix(p,q,(ts[i]+t)*.5))!==active(mix(p,q,(t+ts[i+2])*.5)));
 };
 const heights=rings[0].flatMap((p,i)=>{
  const q=rings[0][(i+1)%rings[0].length];return [at(p),...cuts(p,q).map(t=>at(mix(p,q,t)))];
 });
 if(heights.some(y=>!Number.isFinite(y)||y<ground+12||y>68))return null;
 return {finish:'tile',at,wallAt:()=>at,cuts,inside:()=>true,rear:()=>stock,emit(tris,face){
  for(const tri of tris){
   let cells=[tri];
   for(const line of lines){
    const refined=[];
    for(const poly of cells){
     const ds=poly.map(line);
     if(ds.some(d=>d<-eps)&&ds.some(d=>d>eps)){
      for(const s of [-1,1]){
       const p=split(poly,line,s);
       if(p.length>=3&&area(p)>1e-9)refined.push(p);
      }
     }else refined.push(poly);
    }
    cells=refined;
   }
   for(const poly of cells)face(poly,poly.map(at),'tile');
  }
 }};
}
