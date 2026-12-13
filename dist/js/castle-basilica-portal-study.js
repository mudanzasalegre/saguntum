import * as T from '../assets/vendor/three.core.js';

// The 1.20 m opening is described in the archaeological publication.
// Vertical levels, stone edges and thickness are local approximations
// from Fig. 2 and Pl. 4, not a reconstruction of the room behind it.
export const BASILICA_PORTAL_STUDY=Object.freeze({
 clearWidth:1.20,spring:2.22,depth:.245,
 source:'Aranegui, Hernández y López Piñol, Ítaca 1998, fig. 2 y lám. 4',
 survivingVoussoirs:4,hasSitePlacement:false,physicalAccess:false
});
const makeNoise=(x,y,n)=>{
 const v=Math.sin(x*92.89+y*47.93+n*11.87)*43758.546;
 return v-Math.floor(v);
};
function finish(){
 const N=128,d=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=4*(y*N+x),s=makeNoise(x,y,1);
  const a=makeNoise(x>>3,y>>3,2),b=makeNoise(x>>1,y>>1,3);
  const tone=211+(a-.5)*24+(s-.5)*20+(b>.94?-27:0);
  d[i]=tone;d[i+1]=tone-6;d[i+2]=tone-13;d[i+3]=255;
 }
 const tex=new T.DataTexture(d,N,N,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
function polygon(points){
 const s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;
}
export function createBasilicaPortalStudy(){
 const data=BASILICA_PORTAL_STUDY,r=data.clearWidth/2,root=new T.Group();
 root.name='Puerta occidental de la basílica · estudio aislado';
 root.userData={...data,interpretation:true};
 const texture=finish();
 const stone=[0xa8936e,0xb6a17f,0xb9a68a,0xac9976,0xc0ad8e].map(color=>new T.MeshStandardMaterial({color,map:texture,roughness:.98}));
 const solid=(id,p,index=0,depth=data.depth,z=0)=>{
  const g=new T.ExtrudeGeometry(polygon(p),{depth,bevelEnabled:false,steps:1});g.translate(0,0,z);
  const m=new T.Mesh(g,stone[index%stone.length]);m.name=id;root.add(m);return m;
 };
 const shape=(cx,cy,w,h,seed)=>{
  const l=cx-w/2,u=cx+w/2,b=cy-h/2,t=cy+h/2;
  const n=.012+.019*makeNoise(seed,2,7);
  return [[l+n,b],[u-n,b+n*.34],[u,b+n],[u-n*.34,t-n],[u-n,t],[l+n,t-n*.25],[l,t-n*1.35],[l+n*.34,b+n]];
 };
 // The right jamb courses and left face asymmetry follow the published
 // elevation. No masonry spans or backs the open, measured interval.
 const levels=[.06,.61,1.37,data.spring];
 for(let i=0;i<levels.length-1;i++){
  const a=levels[i]+.014,b=levels[i+1]-.016;
  solid('Sillar de jamba derecha '+(i+1),shape(.91,(a+b)/2,.614,b-a,i+13),i+1);
 }
 solid('Sillar alto de jamba izquierda',shape(-.928,1.725,.646,.92,6),2);
 solid('Sillar corto bajo el izquierdo',shape(-.84,1.165,.46,.21,7),1);
 for(let row=0;row<5;row++){
  const h=row===4?.14:.18,y=.14+.194*row;
  const widths=row%2?[.16,.22,.21]:[.22,.20,.16];
  let at=-1.24;
  for(let i=0;i<widths.length;i++){
   const w=widths[i],j=row*3+i;
   solid('Relleno visible en jamba izquierda '+(j+1),shape(at+w/2,y,w-.014,h,j),j,.16+.025*makeNoise(i,row,2),0);
   at+=w+.008;
  }
 }
 for(const sign of [-1,1]){
  const lo=sign===1?.59:1.29,hi=2.17;
  const u=sign*.654;
  solid('Listel de jamba '+sign,[[u-.027,lo],[u+.027,lo],[u+.027,hi],[u-.027,hi]],3,.022,data.depth-.001);
 }
 const arcs=[[1.5,23,1.13],[24.5,49,1.12],[50.5,75,1.09],[166,178,1.085]];
 function turn(deg,radius){
  const u=deg*Math.PI/180;return [radius*Math.cos(u),data.spring+radius*Math.sin(u)];
 }
 for(const [i,[start,end,outer]]of arcs.entries()){
  const innerPts=[],outerPts=[];
  for(let j=0;j<=5;j++){
   const a=start+(end-start)*j/5;
   innerPts.push(turn(a,r+.003));outerPts.push(turn(a,outer-.023*makeNoise(j,i,9)));
  }
  const m=solid('Fragmento de dovela '+(i+1),[...outerPts,...innerPts.reverse()],i+1,.235,0);
  m.userData.fragment=true;
 }
 function dashed(name,points,color,renderOrder=1){
  const line=new T.Line(new T.BufferGeometry().setFromPoints(points),
   new T.LineDashedMaterial({color,dashSize:.043,gapSize:.022,transparent:true,opacity:.95,depthTest:false}));
  line.name=name;line.renderOrder=renderOrder;line.computeLineDistances();return line;
 }
 const missing=new T.Group(),trace=(rad,start,end)=>{
  return Array.from({length:51},(_,i)=>new T.Vector3(...turn(start+(end-start)*i/50,rad),.278));
 };
 missing.name='Dibujo discontinuo de la curva perdida, sin volumen';
 missing.add(dashed('Curva interior perdida',trace(r,75.8,165.2),'#f4c884',5),
  dashed('Contorno exterior orientativo',trace(1.09,75.8,165.2),'#f4c884',5));
 missing.visible=false;root.add(missing);
 const dim=new T.Group(),line=(a,b)=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(...a),new T.Vector3(...b)]),
  new T.LineBasicMaterial({color:'#c6e7d4',depthTest:false}));l.renderOrder=4;dim.add(l);};
 line([-r,.65,.29],[r,.65,.29]);
 for(const x of [-r,r])line([x,.59,.29],[x,.71,.29]);
 dim.name='Cota de luz 1,20 m';dim.userData.width=r*2;root.add(dim);
 return {root,missing,dim,data};
}
