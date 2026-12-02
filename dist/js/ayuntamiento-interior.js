import * as THREE from 'three';

// The chamber and the public stair are independent surveyed-by-reference views.
// Coordinates in metres, chamber floor at y = 0 and presidency at negative Z.
// Material colours and the individual furniture sizes are photographic estimates.
const timber='#514038',darkWood='#392d29',oak='#695044', carved='#785e4c';
const wall='#f0e9dd',stucco='#eee9e0',stone='#ece8df',ink='#292e3c',red='#a93039';

function meshBatch(label) {
 const group=new THREE.Group(), lots=new Map();
 group.name=label;
 group.userData.publicInterior=true;
 const blocks=new THREE.BoxGeometry(1,1,1);
 const balls=new THREE.SphereGeometry(1,10,7);
 const rods=new THREE.CylinderGeometry(1,1,1,9);
 const transform=new THREE.Object3D(),color=new THREE.Color(), vertex=new THREE.Vector3(),normal=new THREE.Vector3(),normalMatrix=new THREE.Matrix3();
 function part(name,cut=false,walk=false){
  const node=new THREE.Group();node.name=name;node.userData.mobileCutawayHide=cut;
  if(walk)node.userData.publicWalkingSurface=true;
  group.add(node);return node;
 }
 function triangleList(node,mat) {
  const key=node.uuid+mat;
  if(!lots.has(key))lots.set(key,{node,mat,pos:[],norm:[],col:[]});
  return lots.get(key);
 }
 function write(shape,parent,position,scale,rotation,tone,mat='matte'){
  const dest=triangleList(parent,mat);
  const a=shape.attributes.position,n=shape.attributes.normal,index=shape.index;
  transform.position.set(...position);transform.scale.set(...scale);transform.rotation.set(...rotation);transform.updateMatrix();normalMatrix.getNormalMatrix(transform.matrix);
  color.set(tone);
  for(let i=0,length=index?.count||a.count;i<length;i++){
   const j=index?index.getX(i):i;
   vertex.fromBufferAttribute(a,j).applyMatrix4(transform.matrix);normal.fromBufferAttribute(n,j).applyMatrix3(normalMatrix).normalize();
   dest.pos.push(vertex.x,vertex.y,vertex.z);dest.norm.push(normal.x,normal.y,normal.z);dest.col.push(color.r,color.g,color.b);
  }
 }
 const box=(g,x,y,z,w,h,d,c,ry=0,rx=0,rz=0,m='matte')=>write(blocks,g,[x,y,z],[w,h,d],[rx,ry,rz],c,m);
 const oval=(g,x,y,z,w,h,d,c,ry=0)=>write(balls,g,[x,y,z],[w,h,d],[0,ry,0],c);
 const rod=(g,x,y,z,r,h,c)=>write(rods,g,[x,y,z],[r,h,r],[0,0,0],c);
 function beam(g,a,b,width,color,depth=width){
  const delta=new THREE.Vector3().fromArray(b).sub(new THREE.Vector3().fromArray(a));
  const len=delta.length();if(!len)return;
  const euler=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.multiplyScalar(1/len)));
  write(blocks,g,a.map((v,i)=>(b[i]+v)/2),[width,len,depth],[euler.x,euler.y,euler.z],color);
 }
 function finish(){
  const materials={
   matte:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide}),
   glass:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.18,side:THREE.DoubleSide}),
   light:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})
  };
  for(const {node,mat,pos,norm,col} of lots.values()){
   const geometry=new THREE.BufferGeometry();
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   geometry.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
   geometry.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geometry.computeBoundingSphere();
   const m=new THREE.Mesh(geometry,materials[mat]);m.name=node.name+' · '+mat;m.receiveShadow=true;
   if(node.userData.publicWalkingSurface)m.userData.publicWalkingSurface=true;
   node.add(m);
  }
  blocks.dispose();balls.dispose();rods.dispose();
  group.updateMatrixWorld(true);return new THREE.Box3().setFromObject(group);
 }
 return {group,part,box,oval,rod,beam,finish};
}

const tone=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
function noise(i){const n=Math.sin(i*37.09+1.23)*7129;return n-Math.floor(n);}
export function createAyuntamientoInterior(){
 const {group,part,box,oval,rod,beam,finish}=meshBatch('Salón de Plenos · planta noble');
 const width=7.20,length=133.10/width,half=width/2,end=length/2,h=4.30,frieze=2.19,face=-end+.10;
 const floor=part('Mármol claro y pasillo a nivel',false,true);
 const platforms=part('Peldaños de la presidencia',false,true);
 const ceiling=part('Techo de octógonos y luz perimetral',true);
 const head=part('Estrado de la presidencia');
 const publicEnd=part('Testero del público y armario',true);
 const left=part('Carpintería de los accesos');
 const right=part('Balconeras y contraventanas',true);
 const benches=part('Escaños y butacas');
 const backFurniture=part('Bustos y armario del testero');
 box(floor,0,-.08,0,width+.20,.14,length+.2,stone);
 // Photographed polished light slabs with sparse broken grey veins.
 for(let x=-half+.84,i=0;x<half;x+=.86,i++)box(floor,x,-.007,0,.006,.003,length,'#cbc7bd');
 for(let z=-end+.95;z<end;z+=.98)box(floor,0,-.006,z,width,.004,.006,'#cbc8bd');
 for(let i=0;i<89;i++){
  const x=(noise(i*8)-.5)*(width-.7),z=(noise(i*8+1)-.5)*(length-1),angle=.55+(noise(i+27)-.5)*.8;
  const l=.12+noise(i*5+4)*.68,c=tone('#c7c6c1','#dedbd2',noise(i*2));
  const bx=x+Math.sin(angle)*l,bz=z+Math.cos(angle)*l;
  beam(floor,[x,-.004,z],[bx,-.004,bz],.007,c,.011);
  if(i%4===0)beam(floor,[bx,-.003,bz],[bx+.11,-.003,bz+.04+noise(i)*.16],.005,c,.009);
 }
 function endWall(g,z,side){
  box(g,0,h/2,z,width+.18,h,.15,wall);
  box(g,0,frieze/2,z+side*.09,width,frieze,.065,timber);
  for(let x=-half+.23;x<half;x+=.44)box(g,x,frieze/2-.08,z+side*.13,.027,frieze-.18,.02,oak);
  for(const [y,b,d,c] of [[.11,.16,.12,darkWood],[frieze-.18,.16,.10,oak],[frieze-.09,.06,.12,carved],[frieze,.10,.14,darkWood],[h-.19,.13,.12,stucco],[h-.07,.06,.23,stucco]]){
   box(g,0,y,z+side*d*.5,width+.03,b,d,c);
  }
 }
 endWall(head,-end,1);endWall(publicEnd,end,-1);
 // Looking towards the presidency the doors are to the left, balconeras to the right.
 function sideWall(g,side,openings){
  const xx=side*half;
  const moved=(inside=0)=>xx-side*inside;
  const solid=(a,b)=>{
   if(b<=a)return;
   const mid=(a+b)/2,d=b-a;
   box(g,xx,h/2,mid,.16,h,d,wall);
   box(g,moved(.08),frieze/2,mid,.07,frieze,d,timber);
   for(let z=a+.14;z<b-.07;z+=.43){
    box(g,moved(.122),frieze/2-.12,z,.019,frieze-.32,.026,tone(timber,carved,.32+.33*noise(z)));
    box(g,moved(.139),frieze-.17,z,.024,.09,.075,oak,0,0,.08);
   }
   for(const [y,b,w,c] of [[.12,.18,.12,darkWood],[frieze-.21,.04,.12,oak],[frieze-.12,.13,.13,oak],[frieze,.09,.16,darkWood]]){
    box(g,moved(w/2),y,mid,w,b,d,c);
   }
  };
  let at=-end;
  for(const z of openings){
   const door=side===-1,w=door?1.52:1.55,top=3.68;solid(at,z-w/2);at=z+w/2;
   box(g,xx,(h+top)/2,z,.17,h-top,w,wall);
   if(door){
    box(g,xx,1.81,z,.11,3.62,w,darkWood);
    box(g,moved(.084),2.91,z,.045,.58,w-.18,'#dcded8',0,0,0,'glass');
    for(const dy of [1.23,2.52,3.31])box(g,moved(.094),dy,z,.05,.10,w-.07,oak);
    for(const delta of [-w/2+.03,0,w/2-.03])box(g,moved(.096),1.27,z+delta,.065,2.43,.045,oak);
    box(g,moved(.132),1.03,z+.095,.07,.043,.13,'#b7a481');
    box(g,moved(.15),3.38,z,.022,.10,.31,'#286453');
   }else{
    box(g,xx+.15,1.83,z,.07,3.65,w,'#c7d6d5',0,0,0,'light');
    for(const y of [1.30,2.83])box(g,moved(.005),y,z,.065,.044,w,oak);
    for(const delta of [-w/2,0,w/2])box(g,moved(.007),1.81,z+delta,.07,3.65,.054,oak);
    // Folded, panelled timber shutters inside the tall window reveals.
    for(const endSign of [-1,1]){
     const shutterZ=z+endSign*(w/2-.10);
     box(g,moved(.19),1.81,shutterZ,.46,3.6,.062,'#855c45');
     for(const y of [.65,1.75,2.85])box(g,moved(.19),y,shutterZ-endSign*.038,.33,.84,.025,'#704e3e');
    }
   }
   for(const delta of [-1,1])box(g,moved(.09),top/2,z+delta*(w/2+.035),.17,top,.09,door?darkWood:wall);
   box(g,moved(.08),top,z,.15,.11,w+.15,door?timber:wall);
  }
  solid(at,end);
  for(const [y,b,w] of [[h-.19,.15,.12],[h-.08,.075,.22],[h-.026,.06,.31]])box(g,moved(w/2),y,0,w,b,length,stucco);
 }
 sideWall(left,-1,[-5.65,2.45,7.85]);sideWall(right,1,[-5.70,.20,6.20]);
 box(ceiling,0,h+.075,0,width+.18,.15,length+.15,'#f1ede4');
 for(const s of [-1,1]){
  box(ceiling,s*(half-.24),h-.022,0,.047,.024,length-.47,'#fff7dd',0,0,0,'light');
  box(ceiling,0,h-.022,s*(end-.24),width-.47,.024,.047,'#fff7dd',0,0,0,'light');
 }
 const pitch=.69,cut=.20,rad=pitch/2;
 // Flush octagonal coffers alternate with the small squares at their corners.
 const pts=[[-rad+cut,-rad],[rad-cut,-rad],[rad,-rad+cut],[rad,rad-cut],[rad-cut,rad],[-rad+cut,rad],[-rad,rad-cut],[-rad,-rad+cut]];
 for(let x=-2.76;x<=2.77;x+=pitch)for(let z=-end+.68;z<end-.33;z+=pitch){
  for(let i=0;i<8;i++){
   const a=pts[i],b=pts[(i+1)%8];
   if(i===4||i===6)continue;
   beam(ceiling,[x+a[0],h-.016,z+a[1]],[x+b[0],h-.016,z+b[1]],.017,'#d5d0c6',.018);
  }
 }
 for(const x of [-1.52,1.52])for(let z=-end+1.90;z<end-1;z+=2.68){
  rod(ceiling,x,h-.035,z,.13,.052,'#c8c0af');
  box(ceiling,x,h-.066,z,.154,.012,.154,'#fff8df',Math.PI/4,0,0,'light');
 }
 function panel(g,x,y,z,w,b,c,rot=0){
  box(g,x,y,z,w,b,.075,c,rot);
  const dx=Math.cos(rot),dz=-Math.sin(rot),off=.049,sx=Math.sin(rot),sz=Math.cos(rot);
  for(const sign of [-1,1])box(g,x+sx*off+dx*sign*(w/2-.032),y,z+sz*off+dz*sign*(w/2-.032),.049,b,.031,carved,rot);
  for(const sign of [-1,1])box(g,x+sx*off,y+sign*(b/2-.032),z+sz*off,w,.044,.032,carved,rot);
 }
 function seat(x,z,rot,official,base=0,chairWidth=.53,throne=false){
  const cc=official?red:ink,cos=Math.cos(rot),sin=Math.sin(rot);
  const loc=(u,v)=>[x+cos*u+sin*v,z-sin*u+cos*v];
  function b(u,y,v,w,hh,d,c){const [xx,zz]=loc(u,v);box(benches,xx,y+base,zz,w,hh,d,c,rot);}
  const width=chairWidth,ht=throne?1.40:official?1.10:1.00;
  b(0,ht*.55,.18,width+.045,ht*.89,.11,official?timber:'#514b47');
  b(0,(ht+.46)/2,.095,width-.055,ht-.47,.13,cc);
  b(0,.39,-.075,width+.018,.095,.47,official?darkWood:'#464748');
  b(0,.47,-.078,width,.105,.48,cc);
  for(const sg of [-1,1]){
   b(sg*(width*.47),.22,.13,.071,.42,.092,darkWood);
   b(sg*(width*.47),.57,-.04,.05,.19,.072,official?timber:'#37383b');
   b(sg*width*.50,.69,-.059,.064,.059,.36,official?oak:'#48474d');
   if(official)b(sg*width*.49,(ht+.46)/2,.124,.044,ht-.43,.085,carved);
  }
  if(throne)b(0,ht+.025,.16,width+.13,.097,.14,carved);
 }
 // The public floor is level with the aisle. Two shallow steps remain at the dais.
 const daisz=face+1.22;
 box(platforms,0,.077,daisz,5.48,.154,2.18,'#d9d4c7');
 box(platforms,0,.214,daisz-.10,4.32,.128,1.70,'#e3ddd2');
 box(head,0,.687,daisz+.04,2.20,.79,.69,timber);
 box(head,0,1.104,daisz+.04,2.31,.09,.77,oak);
 for(let i=-1;i<=1;i++)panel(head,i*.69,.682,daisz+.399,.62,.54,darkWood);
 for(let i=-2;i<=2;i++)seat(i*.85,face+.61,Math.PI,true,Math.abs(i)===2?.154:.279,Math.abs(i)===2?.50:.59,i===0);
 // A small framed image sits directly above the large chair.
 box(head,0,2.88,face+.05,.52,.71,.075,darkWood);
 box(head,0,2.88,face+.092,.445,.636,.025,'#d5bc8d');
 box(head,0,2.88,face+.114,.37,.548,.02,'#ded9c8');
 box(head,0,2.88,face+.13,.296,.459,.018,'#555962');
 box(head,0,h-.30,face+.24,width-.41,.27,.54,stucco);
 const gold='#b39551';
 oval(head,0,h-.386,face+.54,.31,.29,.05,gold);
 oval(head,0,h-.383,face+.585,.194,.217,.022,'#506c80');
 for(let i=0;i<7;i++){
  const a=-.75+1.5*i/6;oval(head,.22*Math.sin(a),h-.15+.11*Math.cos(a),face+.55,.045,.078,.032,gold);
 }
 for(const sign of [-1,1])for(let j=0;j<4;j++)oval(head,sign*(.16+.044*j),h-.41+.06*j,face+.56,.049,.10,.026,gold,sign*.15);
 for(const side of [-1,1]){
  const g=side<0?left:right;
  box(g,side*(half-.15),2.96,face+1.68,.07,.85,1.15,darkWood);
  box(g,side*(half-.10-.095),2.96,face+1.68,.025,.75,1.04,'#c6bda8');
 }
 // Soft folds on the three flag stands visible beside the dais.
 for(let i=0;i<3;i++){
  const x=-2.92+i*.26,z=face+.62;rod(head,x,.13,z,.127,.21,'#544d42');rod(head,x,1.58,z,.018,2.97,gold);
  for(let j=0;j<8;j++){
   const f=j/7,xx=x+f*.23,zz=z+Math.sin(f*Math.PI*1.6+i)*.078,bot=.38+f*.43;
   const top=2.94-.25*f,segments=i===0?[['#263f68',1]]:i===1?[['#a12b32',.24],['#d7ad45',.52],['#a12b32',.24]]:[['#a32e31',.2],['#d8ae4a',.2],['#a32e31',.2],['#dbb24f',.2],['#a32e31',.2]];
   let y=bot;for(const [c,fraction] of segments){const dy=(top-bot)*fraction;box(head,xx,y+dy/2,zz,.044,dy,.024,c);y+=dy;}
  }
 }
 function councilRow(sign,count,outer){
  const z0=face+2.42,z1=face+(outer?8.21:7.81),tangent=(t)=>Math.cos(t*Math.PI)*.34;
  const line=t=>[sign*((outer?2.89:1.73)+.20*Math.sin(t*Math.PI)),z0+(z1-z0)*t];
  const seatYaw=t=>(sign===1?Math.PI*.50:-Math.PI*.50)-sign*(.12+tangent(t)*.32);
  for(let i=0;i<count;i++){
   const t=(i+.5)/count,[x,z]=line(t);seat(x,z,seatYaw(t),true,0,.49);
  }
  for(let j=0;j<18;j++){
   const [ax,az]=line(j/18),[bx,bz]=line((j+1)/18),offset=sign*.29;
   const w=Math.hypot(ax-bx,az-bz),x=(ax+bx)/2+offset,z=(az+bz)/2,r=Math.atan2(-(bz-az),bx-ax);
   box(benches,x,.53,z,w+.012,.98,.08,timber,r);
   box(benches,x,1.047,z,w+.017,.065,.14,oak,r);
   box(benches,x,.09,z,w+.01,.10,.11,darkWood,r);
  }
 }
 for(const side of [-1,1]){councilRow(side,6,true);councilRow(side,5,false);}
 for(let row=0;row<7;row++){
  const count=row===0?6:7,z=.56+row*.94;
  for(let i=0;i<count;i++)seat((i-(count-1)/2)*.70,z,0,false,0,.55);
 }
 box(backFurniture,0,1.30,end-.26,1.52,2.58,.33,timber);
 for(const sign of [-1,1])panel(backFurniture,sign*.35,1.38,end-.458,.64,1.92,darkWood,Math.PI);
 box(backFurniture,0,2.62,end-.27,1.76,.14,.40,oak);
 for(let i=0;i<5;i++){oval(backFurniture,(i-2)*.25,2.76+.07*(i%2),end-.28,.12,.17,.07,carved);}
 for(const sign of [-1,1]){
  const x=sign*1.87,z=end-.25;
  box(backFurniture,x,1.14,z,.42,2.27,.41,timber);
  box(backFurniture,x,2.30,z,.48,.10,.46,darkWood);
  oval(backFurniture,x,2.51,z,.184,.174,.123,'#5a514a');
  oval(backFurniture,x,2.74,z,.101,.132,.093,'#544b45');
 }
 return {group,bounds:finish(),viewpoints:{
  plenos:{eye:[-.25,1.86,7.78],target:[0,1.46,-5.58],fov:51},
  presidencia:{eye:[.35,1.55,-2.33],target:[0,1.68,-7.95],fov:56},
  publico:{eye:[.75,1.64,-5.73],target:[0,1.68,6.45],fov:54}
 }};
}

export function createAyuntamientoZaguan(){
 const {group,part,box,oval,rod,beam,finish}=meshBatch('Zaguán · arranque de la escalera pública');
 const steps=part('Tramo de mármol claro',false,true);
 const parapets=part('Antepechos de mármol');
 const arch=part('Arco interior de moldura ocre');
 const rail=part('Barandillas oscuras del rellano');
 const trim=part('Escudo pétreo y recercados');
 const right=part('Retorno derecho del zaguán',true);
 const top=part('Parte alta del zaguán',true);
 const white='#e6dfce',cream='#dcd3bd',vein='#c1b6a4',ochre='#c7a263',shade='#a98452',iron='#363631';
 box(steps,0,-.06,.40,5.92,.12,7.15,white);
 for(const x of [-1.52,0,1.52])box(steps,x,.001,2.50,.008,.003,2.45,vein);
 for(const z of [1.50,2.55,3.54])box(steps,0,.001,z,5.82,.003,.010,vein);
 const rise=.164,going=.32,start=1.36,n=8,stairWidth=3.63;
 for(let j=0;j<n;j++){
  const z=start-j*going,y=rise*(j+1);
  box(steps,0,y/2,z,stairWidth,y,going+.011,tone('#dccfb9','#eee9db',noise(j)*.85));
  box(steps,0,y-.027,z+.019,stairWidth+.07,.056,going+.048,white);
  if(j<3)box(steps,0,y+.004,z+.11,stairWidth-.05,.007,.020,'#837f74');
  for(let m=0;m<3;m++){
   const x=-1.52+m*.99+noise(j+m)*.32;
   beam(steps,[x,y+.004,z-.1],[x+.11+noise(j)*.31,y+.004,z+.10],.010,tone(vein,white,noise(m+j)),.008);
  }
 }
 const landing=n*rise,zBack=start-(n-.5)*going;
 box(steps,0,landing/2,zBack-1.6,4.14,landing,3.22,white);
 for(const s of [-1,1]){
  const x=s*2.00;
  box(parapets,x,.59,.93,.40,1.18,1.28,white);
  box(parapets,x,.15,.93,.45,.12,1.35,'#d7cdbb');
  box(parapets,x,1.17,.93,.53,.115,1.39,'#ebe5d7');
  box(parapets,x,1.24,.93,.46,.065,1.32,'#d4cbb8');
  for(const off of [-.118,.118])box(parapets,x+off,.67,1.584,.025,.66,.022,'#c7bdab');
  for(const y of [.34,1.0])box(parapets,x,y,1.584,.26,.025,.025,'#c7bdab');
 }
 // The photographs document the portal, first flight and railing beyond.
 // The view stops at the visible landing; continuation is not inferred.
 const a=-1.17,topY=5.28,radius=1.67,spring=3.15,riseArch=.80,thickness=.275;
 for(const s of [-1,1]){
  const outer=2.98,span=outer-radius,center=s*(radius+span/2);
  box(arch,center,topY/2,a,span,topY,.37,cream);
  box(arch,s*(radius+.10),(landing+spring)/2,a+.145,.21,spring-landing,.21,ochre);
  box(arch,s*(radius+thickness-.013),(landing+spring)/2,a+.232,.050,spring-landing,.09,shade);
  box(arch,s*(radius+.105),spring-.04,a+.16,.32,.115,.26,ochre);
 }
 for(let j=0;j<36;j++){
  const x0=-radius+2*radius*j/36,x1=-radius+2*radius*(j+1)/36;
  const archAt=x=>spring+riseArch*Math.sqrt(Math.max(0,1-(x/radius)**2));
  const y0=archAt(x0),y1=archAt(x1),y=Math.min(y0,y1);
  box(arch,(x0+x1)/2,(y+topY)/2,a,x1-x0+.005,topY-y,.37,cream);
  beam(arch,[x0,y0,a+.205],[x1,y1,a+.205],.218,ochre,.26);
  beam(arch,[x0,y0+.135,a+.218],[x1,y1+.135,a+.218],.045,shade,.10);
 }
 for(const s of [-1,1]){
  const dest=s>0?right:arch;
  box(dest,s*2.95,2.56,-.13,.14,5.12,6.18,cream);
  box(dest,s*2.88,.18,-.13,.08,.36,6.18,'#c8beaa');
  // Through the opening, the dark balustrades rise at the sides.
  const x=s*1.41;
  for(let i=0;i<8;i++){
   const z=-2.02-i*.29,y=landing+i*.105;
   box(steps,x,y-.06,z,.75,.14,.31,'#dfd7c7');
   rod(rail,x-s*.37,y+.45,z,.022,.90,iron);
  }
  beam(rail,[x-s*.37,landing+.91,-2.02],[x-s*.37,landing+1.65,-4.05],.060,iron,.068);
  for(const y of [.62,.80]){
   beam(rail,[x-s*.37,landing+y,-2.02],[x-s*.37,landing+y+.74,-4.05],.025,iron,.021);
  }
 }
 // The official 6 November 2026 photograph shows the plaque on the left arch reveal.
 const jambX=-radius-.18;
 box(trim,jambX,2.38,a+.235,.397,1.35,.055,'#d7cbb5');
 for(const s of [-1,1]){
  box(trim,jambX+s*.212,2.38,a+.273,.034,1.40,.035,ochre);
  box(trim,jambX,2.38+s*.692,a+.273,.45,.043,.036,ochre);
 }
 box(trim,jambX,2.59,a+.276,.256,.181,.018,'#e1dece');
 for(const x of [-.112,.112])for(const y of [-.067,.067])
  oval(trim,jambX+x,2.59+y,a+.293,.007,.007,.004,'#807b6b');
 const shieldX=-2.24,shieldZ=a+.23;
 oval(trim,shieldX,2.56,shieldZ,.237,.32,.055,'#88765a');
 oval(trim,shieldX,2.58,shieldZ+.035,.185,.239,.045,'#9b8767');
 for(const s of [-1,1])for(let i=0;i<3;i++)oval(trim,shieldX+s*(.094+i*.022),2.52+i*.085,shieldZ+.070,.043,.061,.018,'#79694e');
 box(arch,0,3.05,-4.16,4.33,3.5,.16,'#d8ceb6');
 for(const s of [-1,1])box(trim,s*1.84,3.70,-4.04,.071,2.09,.075,ochre);
 box(trim,0,2.69,-4.04,3.73,.064,.075,ochre);
 box(trim,0,4.71,-4.04,3.73,.064,.075,ochre);
 box(trim,0,3.83,-3.998,.69,.83,.082,'#8d774f');
 box(trim,0,3.83,-3.94,.59,.71,.026,'#683a39');
 // Crowned lozenge on the dark red panel behind the landing.
 const fieldZ=-3.914;
 box(trim,0,3.83,fieldZ,.25,.25,.015,'#c7ac65',0,0,Math.PI/4);
 for(const x of [-.088,0,.088]){
  const extent=.176-Math.abs(x)-.011;
  box(trim,x,3.83,fieldZ+.011,.025,extent*2,.011,'#943e38');
 }
 box(trim,0,4.07,fieldZ,.20,.030,.018,'#bd9b54');
 for(const x of [-.075,0,.075])oval(trim,x,4.093,fieldZ,.015,.022,.010,'#c1a45a');
 box(top,0,5.28,-.15,6.03,.15,6.24,cream);
 return {group,bounds:finish(),viewpoints:{
  zaguan:{eye:[.30,1.49,3.52],target:[-.10,2.23,-1.47],fov:61}
 }};
}
