/** Llavaner: isolated, metric interpretative model. No geo placement.
 * Civera 2007, ARSE 41 pp. 155 (photo), 163 (drawing), 167 (description).
 * Locally x follows the long axis; y=0 is the inner floor; z is transverse.
 * Roof arrangement, stone thickness and basin depth are illustrative.
 */
import * as T from '../../dist/assets/vendor/three.module.js';

export const survey=Object.freeze({
  length:4.30, width:1.73, clearHeightInSketch:2.10, wellWidthInSketch:.69,
  settlingBasinInnerDiameterInSketch:.50
});
const r=survey.width/2,L=survey.length/2,hd=survey.clearHeightInSketch;
const axis=L-r,shell=.19,floor=.14,slabTop=hd+.17,wellX=-.77;
const shaft=(px,pz,half)=>[[px-half,pz-half],[px+half,pz-half],[px+half,pz+half],[px-half,pz+half]];
const well=shaft(wellX,0,survey.wellWidthInSketch/2);
const slabs=[[-L-.18,-1.23],[-1.218,-.32],[-.308,.45],[.462,1.31],[1.322,L+.18]];
const mat=(rgb)=>new T.MeshStandardMaterial({color:rgb,roughness:.92,side:T.DoubleSide});
const stone=mat(0x9b8067), bed=mat(0x9d8d73), cover=[0xc4b49b,0xb7a58d,0xc0ad91,0xab9a84,0xc4b69c].map(mat);
const lining=[0xb39578,0xb3987b,0xb09479,0xb69b81,0xb4997d,0xb99c80].map(mat);
const cutColor=mat(0x65594e);
const deterministic=(n)=> (Math.sin((n+17)*108.16)*18937.579+1e5)%1;

function polygon(rad,cut) {
 if(cut){
  // Exact half in z <= 0. Endpoints share the axis with the cut faces.
  return [[-axis-rad,0],...Array.from({length:17},(_,i)=>[-axis-rad*Math.cos(Math.PI*i/32),-rad*Math.sin(Math.PI*i/32)]).slice(1),
   ...Array.from({length:17},(_,i)=>[axis+rad*Math.sin(Math.PI*i/32),-rad*Math.cos(Math.PI*i/32)])];
 }
 const arc=(base,offset)=>Array.from({length:33},(_,i)=>{
  const t=offset+Math.PI*i/32;
  return [base+rad*Math.cos(t),rad*Math.sin(t)];
 });
 return arc(axis,-Math.PI/2).concat(arc(-axis,Math.PI/2));
}
function surfaceTexture(){
 const dim=128,bytes=new Uint8Array(dim*dim*4);
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
  const i=4*(y*dim+x), U=x*Math.PI/64,V=y*Math.PI/64;
  const stain=Math.sin(U*4+Math.sin(V*2)*2)*Math.cos(V*2-U)+.45*Math.sin(U*11+V*3);
  const c=Math.max(0,Math.min(255,230+stain*15+(deterministic(i)-.6)*26));
  bytes.set([c,c,c,255],i);
 }
 const t=new T.DataTexture(bytes,dim,dim);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
const plasterTexture=surfaceTexture();
for(const m of lining.concat(cover))m.map=plasterTexture;
function mesh(g,ps,m,name){
 const b=new T.BufferGeometry(),uv=[];b.setAttribute('position',new T.Float32BufferAttribute(ps,3));
 for(let k=0;k<ps.length;k+=3)uv.push(ps[k]*.44+.40*ps[k+2],name.startsWith('revestimiento')?ps[k+1]*.6:ps[k+2]*.74+ps[k+1]*.1);
 b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.computeVertexNormals();
 const v=new T.Mesh(b,m);v.name=name;g.add(v);
}
const point=(p,y)=>[p[0],y,p[1]];
const quad=(ps,a,b,c,d)=>ps.push(...a,...b,...c,...a,...c,...d);
function plate(g,outline,holes,y,mt,name){
 const f=a=>a.map(p=>new T.Vector2(p[0],p[1]));
 const flat=outline.concat(...holes);
 const ts=T.ShapeUtils.triangulateShape(f(outline),holes.map(f));
 const ps=ts.flatMap(t=>t.flatMap(k=>point(flat[k],y)));
 return mesh(g,ps,mt,name);
}
function wall(g,outline,y0,y1,mt,name,closed=true){
 const ps=[];
 for(let k=0;k<outline.length-(closed?0:1);k++){
  const a=outline[k],b=outline[(k+1)%outline.length];quad(ps,point(a,y0),point(b,y0),point(b,y1),point(a,y1));
 }
 mesh(g,ps,mt,name);
}
const slice=(a,c,z0,z1)=>[[a,z0],[c,z0],[c,z1],[a,z1]];
export function buildLlavaner({cut=false}={}) {
 const g=new T.Group();g.name=cut?'Llavaner_section_non_georeferenced':'Llavaner_closed_non_georeferenced';
 const inner=polygon(r,cut),outer=polygon(r+shell,cut);
 plate(g,inner,[],0,bed,'solera_interpretada');plate(g,outer,[],-floor,cutColor,'base_de_maqueta');
 wall(g,outer,-floor,hd,stone,'roca_exterior',!cut);
 const strips=lining.map(()=>[]);
 for(let i=0;i<inner.length-(cut?1:0);i++){
  const a=inner[i],b=inner[(i+1)%inner.length],units=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.27));
  for(let k=0;k<units;k++){
   const s=k/units,t=(k+1)/units,A=a.map((v,q)=>v+(b[q]-v)*s), B=a.map((v,q)=>v+(b[q]-v)*t);
   const levels=[0,.44,1.05,1.57,hd];
   for(let j=0;j<levels.length-1;j++){
    const variation=deterministic(i*137+k*13+j);
    quad(strips[Math.floor(variation*strips.length)],point(A,levels[j]),point(B,levels[j]),point(B,levels[j+1]),point(A,levels[j+1]));
   }
  }
 }
 strips.forEach((s,i)=>mesh(g,s,lining[i],'revestimiento_ilustrativo_'+i));
 if(cut){
  const ps=[];
  for(const s of [-1,1]){
   const a=[s*(axis+r),0],b=[s*(axis+r+shell),0];
   quad(ps,point(a,0),point(b,0),point(b,hd),point(a,hd));
  }
  mesh(g,ps,cutColor,'bordes_del_corte');
 }
 const z0=-r-shell-.055,z1=cut?0:r+shell+.055;
 for(let i=0;i<slabs.length;i++){
  const [a,b]=slabs[i],p=slice(a,b,z0,z1);
  let contours=p,holes=[];
  if(i===1){
   if(cut)contours=[[a,z0],[b,z0],[b,0],[well[1][0],0],well[1],well[0],[well[0][0],0],[a,0]];
   else holes=[well];
  }
  plate(g,contours,holes,hd,cover[i],'intrados_losa_'+(i+1));
  plate(g,contours,holes,slabTop,cover[i],'extrados_losa_'+(i+1));
  wall(g,contours,hd,slabTop,cover[i],'canto_losa_'+(i+1));
  if(holes.length)wall(g,well,hd,slabTop,stone,'brocal_por_el_espesor_de_losa');
 }
 // The archaeology plan shows a separate 0.50 m basin on this side.
 // Display it at an indicative position, without creating an inlet.
 const C=(radius)=>Array.from({length:32},(_,i)=>[.29+radius*Math.cos(2*Math.PI*i/32),-1.52+radius*Math.sin(2*Math.PI*i/32)]);
 const basin=C(survey.settlingBasinInnerDiameterInSketch/2),rim=C(.405);
 plate(g,rim,[basin],slabTop+.03,cover[1],'borde_de_la_cubeta');
 wall(g,rim,slabTop-.14,slabTop+.03,stone,'exterior_de_la_cubeta');
 wall(g,basin,slabTop-.09,slabTop+.03,stone,'interior_de_la_cubeta');
 plate(g,basin,[],slabTop-.09,bed,'fondo_de_cubeta_indicativo');
 return g;
}
