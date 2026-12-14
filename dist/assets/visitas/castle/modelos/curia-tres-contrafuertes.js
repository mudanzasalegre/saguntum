import * as T from '../../../vendor/three.module.js';

// Table on p. 53, not the differently ordered ranges in the running text.
// Model axes start from the first listed gap; the datum is diagrammatic.
const rows=[[1,1.00,.893,1.91],[2,.970,.8566,4.426],[3,.9233,.8033,2.31]];
let edge=-7.49;
export const supports=Object.freeze(rows.map(([id,w,d,gap])=>{
 const x=edge+gap+w/2;edge=x+w/2;
 return Object.freeze({id,x,w,d,gap});
}));
export const length=14.98,height=4.4;
const hash=(i,j)=>{const a=Math.sin(i*84.93+j*26.73)*43749.73;return a-Math.floor(a);};
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.98});
const tones=['#a6967d','#8b8576','#87867d','#9c947f','#c6b89a','#9b937e'].map(mat);
const ashlar=['#b6ad98','#afa28a','#beb299','#918878','#b7aa91'].map(mat);
const backdrop=mat('#766d5c'),rock=mat('#6a6653'),trim=mat('#c5b99d'),rooms=[mat('#6c8177'),mat('#7d8f81')];
function add(g,n,m,pos){
 const o=new T.Mesh(g,m);o.name=n;o.position.set(...pos);n&&Object.assign(o.userData,{id:n});return o;
}
function box(o,n,w,h,d,x,y,z,m){
 const a=add(new T.BoxGeometry(w,h,d),n,m,[x,y,z]);o.add(a);return a;
}
function stone(o,w,h,d,x,y,z,i,p,shape=.05){
 const g=new T.BoxGeometry(w,h,d,2,2,2);const a=g.attributes.position;
 for(let k=0;k<a.count;k++){
  const u=a.getX(k),v=a.getY(k),t=a.getZ(k),u1=Math.abs(u)>w*.49,v1=Math.abs(v)>h*.49,t1=Math.abs(t)>d*.49;
  const scale=(u1&&v1&&t1)?.89:1;
  const seed=Math.round(u*100)*243+Math.round(v*100)*45+Math.round(t*100)*31+i*817;
  a.setXYZ(k,u*scale+(hash(seed,12)-.5)*shape,v*scale+(hash(seed,3)-.5)*shape,t*scale+(hash(seed,91)-.5)*shape);
 }
 g.computeVertexNormals();
 const a1=add(g,'',p[Math.floor(hash(i,715)*p.length)],[x,y,z]);o.add(a1);
}
function marker(o,x1,z1,x2,z2,y,color){
 const g=new T.BufferGeometry().setFromPoints([new T.Vector3(x1,y,z1),new T.Vector3(x2,y,z2)]);
 o.add(new T.Line(g,new T.LineBasicMaterial({color})));
}
export function curiaStudy(){
 const group=new T.Group(),front=new T.Group(),axes=new T.Group();
 front.name='Exterior conservado';axes.name='Ejes de relación';group.add(front,axes);
 // Unbroken bearing wall: joints remain readable without inventing doorways.
 box(front,'muro continuo',length,height,1.15,0,height/2,-.575,backdrop);
 for(let row=0;row<10;row++){
  let x=-length/2,j=0;
  while(x<length/2-.075){
   const i=row*23+j++,w=Math.min(.48+.64*hash(i,8),length/2-x);
   stone(front,w-.024,(row===0?.37:.36)+.047*hash(i,22),.28,x+w*.5,.23+row*.43,-.052,i,tones,.042);
   x+=w;
  }
 }
 box(front,'banco de fundación',length,.26,1.02,0,.13,.09,rock);
 for(const {id,x,w,d} of supports){
  const strut=new T.Group();strut.name='Apoyo '+id;strut.userData={id,w,d};front.add(strut);
  box(strut,'núcleo del apoyo',w,height-.19,d-.062,x,(height-.19)/2,(d-.138)/2,backdrop);
  for(let row=0;row<9;row++){
   const h=.425-.033*hash(row,id),y=.32+row*.442;
   stone(strut,w-.10,h,d-.028,x,y,d*.52,100+id*40+row,ashlar,.044);
   // Narrow margin stripes on top of the rough ashlar face (listel).
   for(const s of [-1,1])box(strut,'listel',.065,h-.032,.033,x+s*(w/2-.062),y,d+.005,trim);
  }
  box(strut,'marca superior sin pináculo restituido',w,.10,d,x,height-.17,d/2,trim);
 }
 box(group,'corte de terreno',15.17,.54,6.12,0,-.28,-1.50,rock);
 // Flat, colored plan fields explain the alignment, not masonry of the rooms.
 const spacing=supports[2].x-supports[1].x,divider=supports[1].x-spacing;
 const left=2*supports[0].x-(divider-.10),far=supports[2].x+spacing;
 for(const [a,b,m,n] of [[left,divider-.1,rooms[0],'estancia menor (esquema)'],[divider,far,rooms[1],'estancia mayor (esquema)']]){
  box(axes,n,b-a,.055,3.8,(a+b)/2,height+.022,-2.61,m);
 }
 const col='#ffe3a2';
 for(const {x,d} of supports){
  for(let z=-4.31;z<d+.31;z+=.29)marker(axes,x,z,x,z+.18,height+.155,col);
 }
 group.userData={study:'curia-noreste',length,height,pinnacleAssigned:false,registered:false,physicalAccess:false};
 return group;
}
