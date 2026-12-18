import * as T from '../../../vendor/three.module.js';

// A documented fragment, not a reconstruction of the chapel's measured plan.
// Units are proportions derived from the photographs; this group has no world anchor.
const standard=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
const make=(g,name,geom,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geom,mat);m.name=name;m.position.set(x,y,z);g.add(m);return m;};
const box=(g,name,x,y,z,w,h,d,m)=>make(g,name,new T.BoxGeometry(w,h,d),m,x,y,z);
const bar=(g,name,x,y,z,w,h,d,m)=>{
 box(g,name,x,y,z,w,h,d,m[0]);
 box(g,name+' · filete',x,y+h*.38,z+.028,w+.045,h*.22,d+.05,m[1]);
 box(g,name+' · gola',x,y-h*.39,z+.019,w+.10,h*.19,d+.04,m[1]);
};
const crown=(cx,cy,w,h,t,z,n=42)=>{
 const p=new T.Shape();
 for(let i=0;i<=n;i++){const a=i/n*Math.PI,x=cx+Math.cos(a)*w,y=cy+h*Math.sin(a);i?p.lineTo(x,y):p.moveTo(x,y);}
 for(let i=n;i>=0;i--){const a=i/n*Math.PI;p.lineTo(cx+Math.cos(a)*(w-t),cy+(h-t)*Math.sin(a));}
 p.closePath();
 const geo=new T.ExtrudeGeometry(p,{depth:.085,bevelEnabled:false});geo.translate(0,0,z);return geo;
};
const blade=(cx,cy,r1,r2,z)=>{
 const p=new T.Shape();
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x=cx+Math.cos(a)*r1,y=cy+Math.sin(a)*r2;i?p.lineTo(x,y):p.moveTo(x,y);}
 p.closePath();const geo=new T.ShapeGeometry(p);geo.translate(0,0,z);return geo;
};
function segmentOfPediment(cx,start,end,cy,rise,w,t,z){
 const p=new T.Shape();
 for(let j=0;j<=18;j++){const a=start+(end-start)*j/18;const x=cx+w*Math.cos(a),y=cy+rise*Math.sin(a);j?p.lineTo(x,y):p.moveTo(x,y);}
 for(let j=18;j>=0;j--){const a=start+(end-start)*j/18;p.lineTo(cx+(w-t)*Math.cos(a),cy+(rise-t)*Math.sin(a));}
 p.closePath();
 const geo=new T.ExtrudeGeometry(p,{depth:.12,bevelEnabled:false});geo.translate(0,0,z);return geo;
}
function spiral(g,wood,gilding,leaf,x,y,z,height,r,tier,index){
 const column=new T.Group();column.name='Columna salomónica '+tier+' '+index;g.add(column);
 const profile=[[0,0],[r*1.04,0],[r*.89,.14],[r*.82,height-.15],[r*.92,height-.11],[r*.86,height],[0,height]].map(p=>new T.Vector2(...p));
 make(column,'Fuste oscuro',new T.LatheGeometry(profile,24),wood,x,y,z);
 for(let edge=0;edge<2;edge++){
  const pts=Array.from({length:72},(_,k)=>{
   const u=k/71,a=u*2*Math.PI*3.25+Math.PI*edge,radius=r*(.91-.17*u);
   return new T.Vector3(x+Math.cos(a)*radius,y+.10+u*(height-.20),z+Math.sin(a)*radius);
  });
  make(column,'Relieve helicoidal',new T.TubeGeometry(new T.CatmullRomCurve3(pts),87,r*.12,5,false),edge?wood:gilding);
 }
 // In the photographs the ornament follows the visible front of the twist.
 // These leaf and berry marks are not casts or individually catalogued pieces.
 const leaves=new T.InstancedMesh(new T.SphereGeometry(r*.30,6,5),leaf,8);
 leaves.name='Hojas y pámpanos esquemáticos';
 const berries=new T.InstancedMesh(new T.SphereGeometry(r*.127,5,4),gilding,12);
 berries.name='Racimos esquemáticos';let p=0;
 for(let k=0;k<8;k++){
  const u=(k+.55)/8,a=k*Math.PI*.85,xx=x+Math.sin(a)*r*.60,yy=y+.1+u*(height-.17),zz=z+r*.83;
  leaves.setMatrixAt(k,new T.Matrix4().compose(new T.Vector3(xx,yy,zz),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.sin(a)*.95),new T.Vector3(.85,1.52,.36)));
  if(k%2===0)for(let berry=0;berry<3;berry++)berries.setMatrixAt(p++,new T.Matrix4().makeTranslation(xx+(berry%2)*r*.15,yy-r*.36-Math.floor(berry/2)*r*.14,zz+r*.08));
 }
 for(const m of[leaves,berries]){m.computeBoundingBox();m.computeBoundingSphere();column.add(m);}
 bar(column,'Base moldurada',x,y+.035,z,r*2.35,.13,r*2.55,[wood,gilding]);
 bar(column,'Capitel compuesto simplificado',x,y+height-.03,z,r*2.58,.18,r*2.52,[wood,gilding]);
 return column;
}
// A low-contrast masonry surface from geometric courses, not copied imagery.
function stone(g,z,x,y,w,h,depth=0){
 const colors=['#8c8477','#827b70','#7c7568','#918979','#867e70','#797264'].map(c=>standard(c));
 const mortar=standard('#645e53');
 const plane=box(g,'Junta continua del muro de sillería',x,y,z,w,h,.06,mortar);
 const side=depth>0;
 if(side)plane.rotation.y=Math.PI/2;
 const rows=Math.ceil(h/.255),cols=Math.ceil(w/.46),runs=colors.map(()=>[]);
 const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),side?Math.PI/2:0);
 for(let row=0;row<rows;row++)for(let col=-1;col<cols;col++){
  const cw=w/cols,ch=h/rows,left=Math.max(0,(col+(row%2)*.5)*cw),right=Math.min(w,(col+1+(row%2)*.5)*cw);
  if(right-left<.02)continue;
  const u=(left+right-w)/2,yy=y-h/2+(row+.5)*ch;
  const position=new T.Vector3(x+(side?0:u),yy,z+(side?u:.034));
  runs[(row*7+col*11+23)%colors.length].push(new T.Matrix4().compose(position,q,new T.Vector3(right-left-.011,ch-.009,.073)));
 }
 const unit=new T.BoxGeometry(1,1,1);
 for(const [i,matrices] of runs.entries()){
  const m=new T.InstancedMesh(unit,colors[i],matrices.length);m.name='Sillería interpretada';
  for(const [j,matrix] of matrices.entries())m.setMatrixAt(j,matrix);
  m.computeBoundingBox();m.computeBoundingSphere();g.add(m);
 }
}
export function buildSantsDeLaPedra(){
 const root=new T.Group();root.name='Capella dels Sants de la Pedra · estudio no georreferenciado';
 const wood=standard('#514130'),shade=standard('#322920'),gold=standard('#ae8b48',.65),lightGold=standard('#c2a15f',.57),
  leaf=standard('#6b6549'),stoneNeutral=standard('#8e8374'),vaultWhite=standard('#d0c9ba'),
  vaultRib=standard('#777268'),velvet=standard('#9d6f60'),frameGreen=standard('#565742'),
  cloth=standard('#493b36'),art=standard('#392c1f'),glass=standard('#958770',.45);
 const retable=new T.Group();retable.name='Retablo conservado';root.add(retable);
 const bowl=new T.Group();bowl.name='Sillería, arco y suelo que encuadran el retablo';root.add(bowl);
 const foot=new T.Group();foot.name='Restos de suelo y cerramiento en primer término';root.add(foot);
 // Lower pedestals, four thick columns and central archivolt. The niche is not filled.
 box(retable,'Fondo del entablamento bajo',0,1.60,.02,3.55,3.19,.13,shade);
 bar(retable,'Plinto de la capilla',0,.153,.06,3.71,.30,.43,[stoneNeutral,stoneNeutral]);
 for(const x of [-1.34,-.91,.91,1.34]){
  box(retable,'Pedestal del cuerpo inferior',x,.57,.17,.37,.57,.43,wood);
  box(retable,'Panel de pedestal',x,.56,.399,.22,.35,.035,leaf);
  bar(retable,'Moldura del pedestal',x,.885,.19,.43,.105,.57,[wood,gold]);
 }
 for(const s of [-1,1]){
  box(retable,'Pilastra extrema',s*1.64,1.81,.12,.17,2.50,.245,wood);
  box(retable,'Filete sobre pilastra',s*1.644,1.82,.256,.025,2.36,.018,gold);
  bar(retable,'Capitel de pilastra extrema',s*1.64,2.96,.14,.27,.15,.37,[wood,gold]);
 }
 const lower=[-1.335,-.91,.91,1.335].map((x,i)=>spiral(retable,wood,gold,leaf,x,.94,.33,2.02,.16,'inferior',i+1));
 box(retable,'Fondo del nicho',0,1.727,.168,1.25,1.41,.03,velvet);
 box(retable,'Género visible del fondo; no un lienzo reproducido',0,1.70,.192,1.04,1.26,.012,velvet);
 for(const side of [-1,1]){
  box(retable,'Jamba exterior del nicho',side*.616,1.66,.25,.061,1.4,.15,wood);
  box(retable,'Filete dorado de la jamba',side*.562,1.63,.336,.042,1.43,.065,gold);
  box(retable,'Filete interior verdoso de la jamba',side*.509,1.69,.294,.022,1.44,.029,frameGreen);
 }
 for(const [w,h,t,z,m] of [[.658,.53,.098,.25,gold],[.557,.431,.027,.342,lightGold],[.492,.356,.020,.286,frameGreen]]){
  make(retable,'Curva del nicho',crown(0,2.307,w,h,t,z),m);
 }
 const nicheHead=new T.Shape();nicheHead.moveTo(-.495,2.30);nicheHead.lineTo(.495,2.30);
 for(let i=1;i<=26;i++){const a=i*Math.PI/26;nicheHead.lineTo(.495*Math.cos(a),2.30+.333*Math.sin(a));}
 make(retable,'Fondo bajo el arco, sin añadir imágenes',new T.ShapeGeometry(nicheHead),velvet,0,0,.172);
 bar(retable,'Repisa bajo el nicho',0,.987,.287,1.29,.132,.468,[frameGreen,gold]);
 // Reduced reliquary silhouette only; no contents, saints, vessels or ephemeral decor.
 const urn=new T.Group();urn.name='Urna · forma documentada, sin representar contenidos';retable.add(urn);
 make(urn,'Paño octogonal de la urna',blade(0,1.25,.305,.125,.318),gold);
 make(urn,'Vidrio apagado: sin representar el contenido',blade(0,1.25,.249,.087,.33),glass);
 bar(urn,'Apoyo de la urna',0,1.11,.26,.655,.053,.29,[wood,lightGold]);
 bar(retable,'Cornisa entre los dos cuerpos',0,3.177,.22,3.68,.230,.68,[wood,gold]);
 bar(retable,'Friso superior de la cornisa',0,3.29,.22,3.85,.092,.73,[wood,lightGold]);
 box(retable,'Testero oscuro del cuerpo superior',0,4.14,.017,2.61,1.58,.11,shade);
 // Two more pairs, the artwork and the crest: placeholders for extant
 // figurative surfaces, not painted copies or an invented coat of arms.
 for(const x of [-1.004,-.676,.676,1.004]){
  box(retable,'Pedestal superior',x,3.49,.18,.27,.27,.36,wood);
  bar(retable,'Moldura del pedestal superior',x,3.618,.19,.31,.093,.37,[wood,gold]);
 }
 const upper=[-1.004,-.676,.676,1.004].map((x,i)=>spiral(retable,wood,gold,leaf,x,3.67,.24,1.29,.111,'superior',i+1));
 box(retable,'Marco del lienzo de la Virgen de los Desamparados',0,4.31,.153,.98,1.15,.168,gold);
 box(retable,'Segundo filete del marco',0,4.315,.245,.865,1.04,.025,leaf);
 box(retable,'Campo del lienzo, sin rehacer la pintura',0,4.315,.264,.794,.962,.024,art);
 bar(retable,'Entablamento superior',0,5.08,.14,2.665,.19,.48,[wood,gold]);
 bar(retable,'Canto bajo el frontón',0,5.195,.172,2.37,.104,.487,[wood,lightGold]);
 for(const [a,b] of [[0,1.36],[Math.PI-1.36,Math.PI]]){
  make(retable,'Frontón curvo partido',segmentOfPediment(0,a,b,5.222,.57,1.07,.15,.186),gold);
  make(retable,'Filete del frontón',segmentOfPediment(0,a,b,5.238,.57,1.084,.038,.277),lightGold);
 }
 const crest=make(retable,'Escudo del Patriarca · contorno, no heráldica copiada',blade(0,5.615,.25,.23,.294),gold);
 make(retable,'Campo mudo del escudo',blade(0,5.615,.202,.186,.309),leaf);
 // Original construction in the portion that can be compared, not an
 // inferred back room. Study display is shallow; no navigation or world placement.
 stone(bowl,-.11,0,1.935,4.87,3.87);
 for(const side of [-1,1])stone(bowl,1.18,side*2.422,1.935,2.55,3.87,side*2.422+3);
 const shape=new T.Shape();shape.moveTo(-2.44,3.85);shape.lineTo(2.44,3.85);
 for(let i=1;i<=48;i++){const a=i*Math.PI/48;shape.lineTo(2.44*Math.cos(a),3.85+1.93*Math.sin(a));}
 make(bowl,'Testero visible bajo la bóveda de cañón',new T.ShapeGeometry(shape),stoneNeutral,0,0,-.045);
 // Continue the documented ashlar under the curved boundary without floating
 // individual pieces across the vault. Each course is clipped to the testero.
 const stoneArchColors=['#8c8477','#827b70','#7c7568','#918979','#867e70','#797264'].map(c=>standard(c));
 const rows=7,cols=11;
 for(let row=0;row<rows;row++){
  const y0=3.878+row*.268,y1=y0+.256;
  const xr=y=>2.439*Math.sqrt(Math.max(0,1-((y-3.85)/1.93)**2));
  for(let col=-1;col<cols;col++){
   const x0=-2.438+(col+(row%2)*.5)*.443,x1=x0+.431;
   const aa=Math.max(x0,-xr(y0)),bb=Math.min(x1,xr(y0));if(bb<=aa)continue;
   const o=Math.max(x0,-xr(y1)),d=Math.min(x1,xr(y1)),bottom=[aa,bb];
   const block=new T.Shape();block.moveTo(bottom[0],y0);block.lineTo(bottom[1],y0);
   if(d>o){block.lineTo(d,y1);block.lineTo(o,y1);}
   else{const x=(bottom[0]+bottom[1])/2,y=3.85+1.93*Math.sqrt(Math.max(0,1-(x/2.439)**2));block.lineTo(x,Math.min(y1,y));}
   block.closePath();make(bowl,'Dovela de testero interpretada',new T.ShapeGeometry(block),stoneArchColors[(row*7+col*11+23)%stoneArchColors.length],0,0,-.024);
  }
 }
 const span=2.44,rise=1.98,spring=3.88,pa=[];
 const p=(a,z)=>[span*Math.cos(a),spring+rise*Math.sin(a),z];
 for(let i=0;i<58;i++){const a=i*Math.PI/58,b=(i+1)*Math.PI/58;pa.push(...p(a,-.08),...p(a,2.55),...p(b,2.55),...p(a,-.08),...p(b,2.55),...p(b,-.08));}
 const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(pa,3));wg.computeVertexNormals();
 make(bowl,'Bóveda de cañón · fragmento',wg,vaultWhite);
 make(bowl,'Fajón oscuro sobre el testero',crown(0,3.85,2.437,1.932,.130,.036),vaultRib);
 make(bowl,'Fajón delantero · límite del fragmento',crown(0,3.85,2.437,1.932,.148,2.17),vaultRib);
 const lightTile=standard('#aa9173'),darkTile=standard('#635045');
 const tileBase=standard('#56493c');
 box(foot,'Paño reducido de pavimento',0,-.039,1.38,4.82,.070,2.78,tileBase);
 const clips=(poly,axis,v,greater)=>{
  const out=[],within=p=>greater?p[axis]>=v:p[axis]<=v;
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ni=within(a),nj=within(b);
   if(ni)out.push(a);if(ni!==nj){const k=(v-a[axis])/(b[axis]-a[axis]);out.push(a.map((x,j)=>x+(b[j]-x)*k));}}
  return out;
 };
 const tiles=[[],[]],step=.25;
 for(let j=-1;j<12;j++)for(let i=-10;i<=10;i++)if((i+j)%2===0){
  const u=i*step,v=j*step;
  const poly=[[u,v-step],[u-step,v],[u,v+step],[u+step,v]],q=clips(clips(clips(clips(poly,0,-2.39,true),0,2.39,false),1,.018,true),1,2.746,false);
  const a=tiles[((i%2)+2)%2];for(let k=1;k+1<q.length;k++)for(const p of[q[0],q[k],q[k+1]])a.push(p[0],.0004,p[1]);
 }
 for(const [i,vertices] of tiles.entries()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
  make(foot,'Baldosas del damero '+(i?'claro':'oscuro'),g,i?lightTile:darkTile);
 }
 const lintel=standard('#463f39'),stepDark=standard('#5e5247');
 box(foot,'Canto visible del umbral',0,-.088,2.83,4.85,.176,.155,lintel);
 // The photo shows a front break in the floor; tread count / grade are not measured.
 box(foot,'Suelo más bajo en primer término',0,-.208,3.16,4.86,.070,.56,stepDark);
 root.userData={basis:['Foto de la Cofradía publicada en 2018','Descripción arquitectónica de la parroquia'],measured:false,georeferenced:false,navigable:false};
 return {root,retable,bowl,foot,lower,upper,crest,urn};
}
