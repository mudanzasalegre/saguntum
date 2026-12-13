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
