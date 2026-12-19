// NW road paint on the present approach to Horno 2 (ICV 2025 / PNOA 2024).
// Surface layer only. Do not infer dropped curbs, accessible passage or a visit route.
export const HORNO_NW_ROAD_PAINT=[
 ["#a09f9c",[[-0.2205934852,39.6547652905],[-0.2205562104,39.6547485658],[-0.2205589003,39.6547449837],[-0.2205961752,39.6547617084]]],
 ["#a5a4a0",[[-0.2205996905,39.654757924],[-0.2205629193,39.6547414253],[-0.2205656093,39.6547378432],[-0.2206023804,39.6547543419]]],
 ["#a6a5a1",[[-0.2206060419,39.6547503628],[-0.2205687671,39.6547336381],[-0.220571457,39.654730056],[-0.2206087319,39.6547467807]]],
 ["#a3a29f",[[-0.2206123933,39.6547428016],[-0.2205746148,39.6547258509],[-0.2205773048,39.6547222688],[-0.2206150833,39.6547392194]]],
 ["#9a9895",[[-0.2206181241,39.6547351701],[-0.2205803456,39.6547182194],[-0.2205826847,39.6547151046],[-0.2206204632,39.6547320552]]],
 ["#949390",[[-0.2206246217,39.6547274142],[-0.2205873469,39.6547106896],[-0.220589686,39.6547075747],[-0.2206269608,39.6547242993]]],
 ["#949390",[[-0.2206307618,39.6547192376],[-0.2205960056,39.654703643],[-0.2205983447,39.6547005282],[-0.2206331009,39.6547161228]]],
 ["#908f8c",[[-0.2206360766,39.6547112634],[-0.2206048464,39.6546972508],[-0.2206069515,39.6546944474],[-0.2206381818,39.65470846]]],
 ["#949390",[[-0.2206438741,39.6547035701],[-0.2206121401,39.6546893316],[-0.2206142453,39.6546865282],[-0.2206459792,39.6547007667]]],
];
const cross=(a,b,p)=>(b[0]-a[0])*(p[2]-a[2])-(b[2]-a[2])*(p[0]-a[0]);
const area=poly=>poly.slice(1,-1).reduce((a,p,i)=>a+cross(poly[0],p,poly[i+2]),0);
const valid=poly=>poly.length>=3&&Math.abs(area(poly))>1e-8;
// The colored and uncolored pieces partition the source triangle, not a second
// surface. Heights are interpolated on that same plane. No depth offset.
function split(poly,a,b){
 const pos=[],neg=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],j=cross(a,b,p),k=cross(a,b,q);
  (j>=0?pos:neg).push(p);
  if((j<0)!==(k<0)){
   const t=j/(j-k),mid=p.map((d,c)=>d+t*(q[c]-d));pos.push(mid);neg.push(mid);
  }
 }
 return [pos,neg];
}
function cut(points,ring){
 let inside=points;
 const outside=[];
 for(let j=0;j<4&&inside.length>=3;j++){
  const [yes,no]=split(inside,ring[j],ring[(j+1)%4]);
  if(valid(no))outside.push(no);
  inside=yes;
 }
 return valid(inside)?{inside,outside}:null;
}
export function hornoNwPaintedAsphalt(THREE,indices,vertices,project,noise){
 const strips=HORNO_NW_ROAD_PAINT.map(([color,ring])=>{
  const q=ring.map(c=>{const p=project(...c);return [p.x,0,p.z];});
  const box=[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[2])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[2]))];
  return {color:new THREE.Color(color),q,box};
 });
 const position=[],color=[],normals=[],original=new THREE.Color('#828680');
 const f=p=>p.map(Math.fround);
 const av=new THREE.Vector3(),bv=new THREE.Vector3(),cv=new THREE.Vector3(),left=new THREE.Vector3(),right=new THREE.Vector3();
 function emit([a,b,c],shade,i,normal){
  for(const [j,p] of [a,b,c].entries()){
   position.push(...p);normals.push(...normal);
   const v=.985+noise(i+j+indices.length)*.03;
   color.push(shade.r*v,shade.g*v,shade.b*v);
  }
 }
 for(let k=0;k<indices.length;k+=3){
  const tri=[vertices[indices[k]],vertices[indices[k+1]],vertices[indices[k+2]]],paint=[];
  tri.forEach((p,i)=>{tri[i]=f(p);});
  av.set(...tri[0]);bv.set(...tri[1]);cv.set(...tri[2]);
  const cb=left.subVectors(cv,bv).cross(right.subVectors(av,bv));
  // Match Three's Float32 normal attribute before normalization.
  const normal=cb.fromArray(f(cb.toArray())).normalize().toArray();
  const signed=cross(tri[0],tri[1],tri[2]);
  let plain=[tri];
  for(const {color:shade,q,box} of strips){
   const [x0,z0,x1,z1]=box;
   if(tri.every(p=>p[0]<x0)||tri.every(p=>p[0]>x1)||tri.every(p=>p[2]<z0)||tri.every(p=>p[2]>z1))continue;
   plain=plain.flatMap(poly=>{
    const pieces=cut(poly,q);
    if(!pieces)return [poly];
    paint.push({poly:pieces.inside,shade});
    return pieces.outside;
   });
  }
  if(!paint.length){emit(tri,original,k,normal);continue;}
  for(const {poly,shade} of [...plain.map(poly=>({poly,shade:original})),...paint])
   for(let j=1;j+1<poly.length;j++){
    const [a,b,c]=[f(poly[0]),f(poly[j]),f(poly[j+1])],signedPart=cross(a,b,c);
    if(Math.abs(signedPart)>1e-9)emit(signedPart*signed>0?[a,b,c]:[a,c,b],shade,k,normal);
   }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
 g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
 return g;
}
