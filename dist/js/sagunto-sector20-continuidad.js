// Display-only changes. See docs/sagunto-miniatura/sector20-pasada-integral.md.
const SEGART_ROOF=[
 [-.2840844,39.6812068],[-.28410852,39.68120486],[-.28411105,39.68121314],
 [-.28411875,39.68121252],[-.2841204,39.6812192],[-.2841665,39.681215],
 [-.28416553,39.68120875],[-.28417116,39.68120829],[-.28417178,39.68121797],
 [-.2841704,39.6812181],[-.28417269,39.68123217],[-.28417719,39.68130227],
 [-.2841391,39.68130538],[-.2841388,39.6813035],[-.28406985,39.68130998],
 [-.28405291,39.68116799],[-.28407746,39.68116421],[-.2840844,39.6812068],
];
export function sector20VisualBuilding(source){
 const id=String(source.id);
 if(id==='925106557')return null; // 96% covered by the same cadastral body.
 if(id!=='733274711')return source;
 return {...source,coordinates:SEGART_ROOF,holes:[],roofShape:'flat',roofColor:'#b18f80'};
}

// ICV Gilet axes 11901811 and 11989024, west to east, below the line
// of parked cars visible in the 2025 orthophoto. Not a driving lane model.
export const GILET_FRONTAGE=[
 [-.286311325,39.680257634],[-.286202223,39.680239228],
 [-.286018144,39.680200331],[-.285834065,39.680161433],
 [-.285649986,39.680122535],[-.285486757,39.680087097],
 [-.285323531,39.680051570],[-.285160306,39.680016041],
];
export function createGiletFrontage({T,project,heightAt,overlayOpacity=.68}){
 const group=new T.Group();
 group.name='Gilet · continuidad del borde sur';
 const points=GILET_FRONTAGE.map(ll=>project(...ll));
 const d=[0];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  d.push(d.at(-1)+Math.hypot(b.x-a.x,b.z-a.z));
 }
 const length=d.at(-1);
 if(!(length>101&&length<104))return group;
 const rows=[],cuts=Math.ceil(length/.75);
 for(let i=0,k=1;i<=cuts;i++){
  const s=i*length/cuts;
  while(k<points.length-1&&d[k]<s)k++;
  const a=points[k-1],b=points[k],l=d[k]-d[k-1],t=(s-d[k-1])/l;
  const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l;
  const half=1.36*Math.min(1,s/3,(length-s)/3);
  const row=[];
  for(const u of [-half,0,half]){
   const X=x-dz*u,Z=z+dx*u,Y=heightAt(X,Z);
   if(!Number.isFinite(Y))return group;
   row.push([X,Y+.075,Z]);
  }
  rows.push(row);
 }
 const positions=[];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  for(let j=0;j<2;j++)positions.push(...a[j],...a[j+1],...b[j],...b[j],...a[j+1],...b[j+1]);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 const mat=new T.MeshBasicMaterial({color:'#575350',side:T.DoubleSide,transparent:true,opacity:overlayOpacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(geo,mat);
 mesh.renderOrder=3;group.add(mesh);
 group.userData={source:'ICV Callejero 11901811, 11989024',length,width:2.72,visualOnly:true};
 return group;
}
