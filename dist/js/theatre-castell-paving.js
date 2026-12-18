// Material of the documented lower Carrer del Castell approach (2017).
// Do not match the parallel upper street or extend to the next service link.
export const CASTELL_PAVING='theatre-castell-paving';
const A=[-.2772786,39.6773262],B=[-.2773351,39.6769852],RANGE=[10,35];
export const castellPavingRoute={osm:82322788,simId:'82322788:0',controls:[A,B],modelStationM:RANGE};
export function castellPavingAxes(project){
 const a=project(...A),b=project(...B),dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
 const x=dx/length,z=dz/length;
 return {
  station:(px,pz)=>(px-a.x)*x+(pz-a.z)*z,
  // World Z points south; the new longitudinal strip lies towards Teatro,
  // on the positive normal of the lower road from north to south.
  offset:(px,pz)=>-(px-a.x)*z+(pz-a.z)*x
 };
}
export function isCastellPavingRoad(road,sim=false){
 if(!road||road.kind!=='service'||road.deck||road.offset||road.bridge===true||road.bridge==='yes'||road.tunnel)return false;
 return sim?road.id===castellPavingRoute.simId&&String(road.osm)===String(castellPavingRoute.osm):
  String(road.osmId??road.id)===String(castellPavingRoute.osm);
}
export function coversCastellPavingCell(points,axes){
 const s=points.map(p=>axes.station(p[0],p[2]));
 return s.every(v=>Number.isFinite(v)&&v>=RANGE[0]&&v<=RANGE[1]);
}
export function castellPavingUV(point,lateral,width,axes){
 return [Math.max(0,Math.min(1,lateral/width+.5)),axes.station(point[0],point[2])/4.56];
}
// Read only the triangles actually emitted for the low service road. An
// edge probe may use the nearest point of that same surface, never the upper
// lane or a guessed continuation where the pavement was culled.
export function castellMountSampler(triangles){
 const margin=.44;
 return (x,z)=>{
  let best=margin*margin,h;
  for(const [a,b,c] of triangles){
   if(x<Math.min(a[0],b[0],c[0])-margin||x>Math.max(a[0],b[0],c[0])+margin||
      z<Math.min(a[2],b[2],c[2])-margin||z>Math.max(a[2],b[2],c[2])+margin)continue;
   const bx=b[0]-a[0],bz=b[2]-a[2],cx=c[0]-a[0],cz=c[2]-a[2],dx=x-a[0],dz=z-a[2],det=bx*cz-bz*cx;
   if(Math.abs(det)<1e-8)continue;
   const u=(dx*cz-dz*cx)/det,v=(dz*bx-dx*bz)/det;
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return {height:a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]),distance:0};
   for(const [p,q] of [[a,b],[b,c],[c,a]]){
    const ex=q[0]-p[0],ez=q[2]-p[2],f=Math.max(0,Math.min(1,((x-p[0])*ex+(z-p[2])*ez)/(ex*ex+ez*ez || 1)));
    const d=(x-p[0]-f*ex)**2+(z-p[2]-f*ez)**2;
    if(d>=best)continue;
    best=d;h=p[1]+f*(q[1]-p[1]);
   }
  }
  return Number.isFinite(h)?{height:h,distance:Math.sqrt(best)}:null;
 };
}
function castellStoneMap(T){
 const N=512,pixels=new Uint8Array(N*N*4);
 const rnd=(x,z)=>{const a=Math.sin(x*31.817+z*79.109)*43758.5453;return a-Math.floor(a);};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=(i+.5)/N,v=(j+.5)/N, fan=u<.708,edge=u>.947, trim=u>=.708&&u<.755;
  const x=fan?u/.708:0,dx=2*x-1,curve=fan?3.14*(1-dx*dx)+x*.6:0;
  const R=v*(trim||edge?19:36)-curve, rr=Math.floor(R), row=(rr%36+36)%36;
  const rowOffset=((rr%2+2)%2)*.5;
  const C=fan?x*17+rowOffset:edge?(u-.947)/.053:trim?(u-.708)/.047:(u-.755)/.192*3.4+rowOffset;
  const col=Math.floor(C),fr=R-rr,fc=C-col,fanBand=fan&&row%12===0;
  const seam=fr<.042||fr>.958||fc<.038||fc>.962;
  const noise=9*rnd(col+37,row)+11*rnd(i,j)-13*rnd(i+5,j+7);
  const c=seam?[105,104,96]:trim||edge||fanBand?[157,154,143]:fan?[141,147,146]:[156,162,162];
  const k=(j*N+i)*4;
  for(let n=0;n<3;n++)pixels[k+n]=Math.max(0,Math.min(255,Math.round(c[n]+noise*(seam?.47:1))));
  pixels[k+3]=255;
 }
 const t=new T.DataTexture(pixels,N,N);
 t.colorSpace=T.SRGBColorSpace;t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 return t;
}
export function castellPavingMaterial(T){
 const map=castellStoneMap(T),m=new T.MeshStandardMaterial({map,roughness:.96,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 m.addEventListener('dispose',()=>map.dispose());return m;
}
export function setCastellPavingEra({modern,legacy},historical){
 if(modern)modern.visible=!historical;if(legacy)legacy.visible=historical;
}
