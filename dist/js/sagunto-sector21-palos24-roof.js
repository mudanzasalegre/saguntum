/*
 * The pale sheet cover on the avenue side of Doctor Palos 24. Three
 * independent planes fitted to 2015 class-6 returns inside the part;
 * diagonal joins and the rear setback contrast with both 2024/25 orthos.
 * Leave the rear terraces and the smaller rooftop bodies as they were.
 */
export const PALOS24_PART='cat-3162604YJ3936A_part2-0';
const SIZE=5e-8,identity=(x,z)=>({x,z});
const plane=(a,b,c)=>(x,z)=>a+b*(x-3080)-c*(z+993);
const faces=[
  plane(65.78444,.00727,.18636),
  plane(67.81506,-.16679,.02635),
  plane(67.05523,.14502,.03109)
];
const outline=(x,z)=>z+996-.044*(x-3074);  // Positive on the south roof only.
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<SIZE;
function clean(points){
 return points.filter((p,i,r)=>!same(p,r[(i+r.length-1)%r.length]));
}
function clip(points,distance){
 const result=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],d=distance(a),e=distance(b);
  if(d>=-SIZE)result.push(a);
  if((d<-SIZE&&e>SIZE)||(d>SIZE&&e<-SIZE))result.push(mix(a,b,d/(d-e)));
 }
 return clean(result);
}

export function palos24Roof(id,rings,groundHigh,stockRoof,toUtm=identity,rearDeck=stockRoof){
 if(id!==PALOS24_PART||rings.length!==1||!Number.isFinite(groundHigh)||!Number.isFinite(stockRoof)||
    !Number.isFinite(rearDeck)||Math.abs(rearDeck-stockRoof)>.4||
    groundHigh<46.5||groundHigh>49.6||stockRoof<63.7||stockRoof>65.25)return null;
 const r=rings[0],n=r.length;
 if(n!==12&&n!==16)return null;
 const U=r.map(([x,z])=>toUtm(x,z));
 if(!U.every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)))return null;
 const span=[Math.min(...U.map(v=>v.x)),Math.max(...U.map(v=>v.x)),Math.min(...U.map(v=>v.z)),Math.max(...U.map(v=>v.z))];
 if(!span.every((v,i)=>Math.abs(v-[3065.98,3096.93,-999.50,-987.92][i])<.17))return null;
 const has=(x,z)=>U.some(p=>Math.hypot(p.x-x,p.z-z)<.15);
 if(!has(3065.98,-989.37)||!has(3096.423,-987.917)||!has(3075.932,-996.074)||!has(3086.436,-995.647))return null;
 const calc=f=>p=>{const {x,z}=toUtm(...p);return f(x,z);};
 const part=faces.map(calc),d=calc(outline),front=p=>Math.min(...part.map(f=>f(p))),rear=()=>rearDeck;
 const inside=p=>d(p)>=-SIZE;
 const wallAt=p=>inside(p)?front:()=>stockRoof;
 const at=p=>wallAt(p)(p);
 const dividers=[d,...part.flatMap((f,i)=>part.slice(i+1).map(g=>p=>f(p)-g(p)))];
 const cuts=(a,b)=>dividers.map(f=>[f(a),f(b)])
  .filter(([u,v])=>u*v<-SIZE)
  .map(([u,v])=>u/(u-v))
  .filter(x=>x>.001&&x<.999)
  .sort((x,y)=>x-y).filter((x,i,arr)=>!i||x-arr[i-1]>.0001);
 return {front,rear,inside,wallAt,at,cuts,emit(triangles,face){
  for(const tri of triangles){
   const south=clip(tri,d),north=clip(tri,p=>-d(p));
   if(north.length>=3)face(north,north.map(rear),'rear');
   if(south.length>=3)part.forEach((f,i)=>{
    const cell=part.reduce((p,g,j)=>i===j||!p.length?p:clip(p,q=>g(q)-f(q)),south);
    if(cell.length>=3)face(cell,cell.map(f),['slope','east','west'][i]);
   });
   if(south.length<3||north.length<3)continue;
   const line=south.filter(p=>Math.abs(d(p))<=SIZE);
   if(line.length!==2||same(...line))continue;
   const [a,b]=line;
   // Split the rear edge where it meets a hip; the terrace face is vertical
   // and the small wall is emitted in both windings for the native renderers.
   const points=[a,...cuts(a,b).map(u=>mix(a,b,u)),b];
   for(let j=1;j<points.length;j++){
    const p=points[j-1],q=points[j],geom=[p,q,q,p],y=[rear(),rear(),front(q),front(p)];
    if(Math.max(Math.abs(y[2]-y[1]),Math.abs(y[3]-y[0]))<.01)continue;
    face(geom,y,'step');face([...geom].reverse(),[...y].reverse(),'step');
   }
  }
 }};
}
