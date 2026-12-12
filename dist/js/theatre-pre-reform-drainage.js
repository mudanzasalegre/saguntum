import * as T from '../assets/vendor/three.core.js';

// Graphical readings of Almagro's Planta 5 (AA-013_06, 1979), registered
// to the same A/B axis and 1970 stage edges as the pre-reform model.
// The overlay has no real y, thickness, hydraulic continuity or access.
const fromPixels=pts=>Object.freeze(pts.map(([x,z])=>Object.freeze([(x-1247)/(632/30),(993-z)/(632/30)])));
export const DRAIN_TRACE=Object.freeze({
 reference:'AA-013_06 · Planta 5 · Antonio Almagro, 1979',physicalAccess:false,
 outlet:Object.freeze([(1249-1247)/(632/30),(993-1484)/(632/30)]),
 central:fromPixels([[1292,816],[1291,973],[1267,1183],[1264,1235],[1251,1346],[1249,1484]]),
 transverse:fromPixels([[1042,948],[1042,978],[1291,973],[1468,974],[1468,946]]),
 eastern:fromPixels([[350,1070],[442,1155],[452,1182],[458,1299],[476,1330],[721,1325],[803,1474]])
});
const planar=(points,mat)=>{const s=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z))),g=new T.ShapeGeometry(s);g.rotateX(Math.PI/2);return new T.Mesh(g,mat);};
const mat=(color)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,depthTest:false,depthWrite:false});
function ribbon(target,points,width,skin,name,order){
 const d=width/2,values=[];
 const v=(x,z)=>[x,0,z];
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[x,z]=points[i],len=Math.hypot(x-a,z-b),p=-(z-b)*d/len,q=(x-a)*d/len;
  const A=v(a+p,b+q),B=v(x+p,z+q),C=v(x-p,z-q),D=v(a-p,b-q);
  values.push(...A,...B,...C,...A,...C,...D);
 }
 for(const [x,z]of points)for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=a+Math.PI/6;
  values.push(x,0,z,x+d*Math.cos(a),0,z+d*Math.sin(a),x+d*Math.cos(b),0,z+d*Math.sin(b));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(values,3));geo.computeBoundingSphere();
 const m=new T.Mesh(geo,skin);m.name=name;m.renderOrder=order;target.add(m);return m;
}
export function createPreReformDrainagePlan(){
 const group=new T.Group();
 group.name='Teatro anterior a 1990 · Planta 5 del drenaje';
 group.userData={historicalEra:'before-1990',kind:'orthographic-document-reading',physicalAccess:false,reference:DRAIN_TRACE.reference,outlet:DRAIN_TRACE.outlet};
 const board=planar([[-180,-140],[180,-140],[180,140],[-180,140]],mat('#172c2c'));
 board.name='Fondo neutro del plano de drenaje';board.renderOrder=81;group.add(board);
 const contour=[];
 for(let i=0;i<=80;i++){const a=i*Math.PI/80;contour.push([42.2*Math.cos(a),38.5*Math.sin(a)]);}
 contour.push(contour[0]);ribbon(group,contour,.24,mat('#647a74'),'Contorno orientativo de graderío',82);
 const orchestra=[];
 for(let i=0;i<=40;i++){const a=i*Math.PI/40;orchestra.push([8.55*Math.cos(a),8.55*Math.sin(a)]);}
 orchestra.push(orchestra[0]);ribbon(group,orchestra,.23,mat('#748e83'),'Orchestra esquemática',82);
 const stage=planar([[-18.56,-9.60],[18.46,-9.60],[18.49,-17.74],[-18.59,-17.73]],mat('#374d47'));
 stage.name='Tablero de hormigón de referencia';stage.renderOrder=82;group.add(stage);
 ribbon(group,[[-21.9,-18.31],[26.6,-18.31],[26.6,-21.31],[-21.9,-21.31],[-21.9,-18.31]],.25,mat('#708078'),'Corredor del postcenio · referencia',83);
 const central=mat('#80dcc9');
 ribbon(group,DRAIN_TRACE.transverse,.40,central,'Ramales de la orchestra',84);
 ribbon(group,DRAIN_TRACE.central,.58,central,'Cloaca central · eje en planta',85);
 ribbon(group,DRAIN_TRACE.eastern,.58,mat('#e6ac64'),'Cloaca del lado este · eje en planta',85);
 const markGeo=new T.RingGeometry(.69,1.02,36);markGeo.rotateX(Math.PI/2);
 const mark=new T.Mesh(markGeo,mat('#faf0d7'));mark.renderOrder=86;
 mark.name='Salida central registrada en el plano';mark.position.set(DRAIN_TRACE.outlet[0],0,DRAIN_TRACE.outlet[1]);group.add(mark);
 ribbon(group,[[27,-28],[37,-28]],.22,mat('#ded6be'),'Escala gráfica · diez metros',86);
 group.visible=false;
 return group;
}
export function theatreDrainagePlanView(sheet){
 let diagram=null,last=null;
 return {
  get active(){return !!diagram?.visible;},
  set(value){
   if(!value){if(diagram)diagram.visible=false;if(last)for(const[o,v] of last)o.visible=v;last=null;return null;}
   if(!diagram){diagram=createPreReformDrainagePlan();sheet.add(diagram);}
   if(!last){last=sheet.children.filter(o=>o!==diagram).map(o=>[o,o.visible]);for(const [o]of last)o.visible=false;}
   diagram.visible=true;diagram.updateWorldMatrix(true,false);
   const target=diagram.localToWorld(new T.Vector3(0,0,4)),eye=diagram.localToWorld(new T.Vector3(0,106,3.8));
   return {target,eye,fov:43,physicalAccess:false};
  }
 };
}
