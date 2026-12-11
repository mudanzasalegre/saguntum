import * as THREE from '../assets/vendor/three.core.js';

// Pre-1990 document coordinates use the orchestra floor as y=0,
// projected to the current Atlas theatre frame (not present sea level).
// AA-013_02, _07 and _08: plate axes and scale bars agree at the far
// edge; the near edge reads 0.57 m different across the three views.
export const PRE_REFORM_STAGE=Object.freeze({
  era:'before-1990', construction:1970, removal:1990, deckY:1.10,
  outline:Object.freeze([[-18.56,-9.60],[18.46,-9.60],[18.49,-17.74],[-18.59,-17.73]].map(Object.freeze)),
  stairs:Object.freeze({left:-4.77,right:5.65,front:-8.21,back:-9.60,treads:5}),
  sources:Object.freeze(['AA-013_02','AA-013_07','AA-013_08','car-sagunto-1993-p26','uv-dossier-p6','coag-fig24']),
  note:'Scale-bar reading of the surveyed pre-1990 fabric; tread count, joints, side returns and datum to present terrain are interpretive.'
});
const name=(m,id)=>{m.name='Teatro anterior a 1990 · '+id;m.userData={historicalEra:'before-1990',component:id};m.castShadow=true;m.receiveShadow=true;return m;};
function planeMesh(outline,y,material,id){
 const g=new THREE.BufferGeometry(),pts=outline.map(([x,z])=>new THREE.Vector2(x,z)),tri=THREE.ShapeUtils.triangulateShape(pts,[]);
 const vals=tri.flatMap(t=>{
  const [a,b,c]=t.map(i=>outline[i]);
  if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)t.reverse();
  return t.flatMap(i=>[outline[i][0],y,outline[i][1]]);
 });
 g.setAttribute('position',new THREE.Float32BufferAttribute(vals,3));g.computeVertexNormals();
 return name(new THREE.Mesh(g,material),id);
}
function faceBand(outline,high,low,material,id,closed=true){
 const pos=[];
 for(let i=0;i<outline.length-(closed?0:1);i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
  const a=[x,high,z],b=[u,high,v],c=[u,low,v],d=[x,low,z];pos.push(...a,...b,...c,...a,...c,...d);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
 return name(new THREE.Mesh(g,material),id);
}
export function createPreReformTheatreForecourt(){
 // Almagro's open orchestra and slab approach stay readable without stage
 // cloth, furniture or a conjectural historical seating layout.
 const arena=[];
 for(let i=0;i<=48;i++){const a=i*Math.PI/48;arena.push([Math.cos(a)*8.55,Math.sin(a)*8.55]);}
 arena.push([-12.9,-.15],[-14.6,-7.41],[-13.6,-8.7],[13.2,-8.7],[14.5,-7.3],[13.3,-.25]);
 const mat=new THREE.MeshStandardMaterial({color:'#aaa18c',roughness:1,side:THREE.DoubleSide});
 const mesh=planeMesh(arena,.025,mat,'orquesta y anteplano de la escena, antes de 1990');
 mesh.castShadow=false;return mesh;
}
export function createPreReformTheatreStage(){
 const design=PRE_REFORM_STAGE,g=new THREE.Group(),deckY=design.deckY;
 g.name='Teatro anterior a 1990 · escena documentada';
 const slab=new THREE.MeshStandardMaterial({color:'#bbb6a9',roughness:.98,side:THREE.DoubleSide});
 const edge=new THREE.MeshStandardMaterial({color:'#858173',roughness:1,side:THREE.DoubleSide});
 const deck=planeMesh(design.outline,deckY,slab,'tablero de hormigón de 1970');
 const fascia=faceBand(design.outline,deckY,deckY-.21,edge,'canto del tablero');
 const front=faceBand([design.outline[0],design.outline[1]],deckY-.21,-.12,edge,'frente bajo de la escena',false);
 g.add(deck,fascia,front);
 const rearSupport=new THREE.MeshStandardMaterial({color:'#827a6b',roughness:1,side:THREE.DoubleSide});
 const {outline}=design;const pos=[],cols=[];
 // The pre-reform photos and the sections show a masonry/ground step below
 // the concrete. Model the visible rear retaining face, not a hollow gallery.
 // Below-deck fabric and returns are approximate; do not reveal the 1990 dig.
 const add=(a,b,c,d,shade)=>{pos.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)cols.push(shade,shade,shade);};
 const rearRight=outline[2],rearLeft=outline[3],top=deckY-.21,rowH=.32;
 for(let j=0;j<20;j++){
  const h=top-j*rowH,low=h-rowH+.033;
  const n=1.48;
  for(let f=(j%2?-.5:0);f<25.1;){
   const t=Math.max(0,f/25.1),f1=f+n*.68+.21*Math.sin(f*12+j),q=Math.min(1,f1/25.1);
   const p=[rearRight[0]+(rearLeft[0]-rearRight[0])*t,rearRight[1]+(rearLeft[1]-rearRight[1])*t],p2=[rearRight[0]+(rearLeft[0]-rearRight[0])*q,rearRight[1]+(rearLeft[1]-rearRight[1])*q];
   if(q<=t)break;
   const shade=.91+.105*Math.sin(f*17+j*2.7),d1=.03+.023*Math.sin(f*9+j*2.7);
   add([p[0],h,p[1]-d1],[p2[0]+.035,h,p2[1]-d1],[p2[0]+.035,low,p2[1]-d1],[p[0],low,p[1]-d1],shade);
   f=f1+.018;
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
 rearSupport.vertexColors=true;
 const joints=new THREE.MeshStandardMaterial({color:'#5d584d',roughness:1,side:THREE.DoubleSide});
 g.add(faceBand([rearRight,rearLeft],top,-5.70,joints,'trasera del podio · trasdós interpretado',false),
  name(new THREE.Mesh(geo,rearSupport),'trasera de mampostería · lectura de las secciones'));
 const step=design.stairs;
 for(let i=0;i<step.treads;i++){
  const depth=(step.front-step.back)/step.treads,z=step.front-(i+.5)*depth;
  const top=(i+1)*deckY/step.treads,h=top+.03;
  const m=name(new THREE.Mesh(new THREE.BoxGeometry(step.right-step.left,h,depth),slab),'escalón del tablero '+(i+1));
  m.position.set((step.left+step.right)/2,top-h/2,z);g.add(m);
 }
 // No hypothetical 1990 excavated foundations in view, no new walkable
 // layer in the modern simulator. This group is a documented first piece.
 g.userData.historicalEra='before-1990';
 g.userData.scope='pre-reform-stage-only';
 g.userData.foundationsExposed=false;
 g.userData.sourcePlates=design.sources;
 return g;
}
