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
// A separate reading of the postscaenium, not a reconstruction of its
// elevation. Hernández Hervás (1986), pp. 249, 252: 3 m between walls,
// 52.75 m along the north closure, with a maximum thickness of 1.5 m.
// Register against the existing central outlet; retain the theatre datum.
export const POSTCENIUM_PLAN=Object.freeze({
 reference:'Hernández Hervás (1986), pp. 249–252; Almagro (1979), AA-013_06 y lám. VII',
 extent:Object.freeze([-26.5,26.25]),
 clearWidth:3,
 northWallMax:1.5,
 northWallRecess:.7,
 outletProjection:.5,
 outletNominalWidth:2,
 // Hernández Hervás (1986), p. 252, and Fig. 3: two measured recesses
 // on each immediate flank, separated by a projecting segment.
 nearOutletRecess:Object.freeze({length:.8,fullThicknessRun:1.7}),
 physicalAccess:false,
 elevationKnown:false
});
function addPostcenium(target){
 const a=POSTCENIUM_PLAN, [left,right]=a.extent, [cx,cz]=DRAIN_TRACE.outlet;
 const n=cz+a.outletProjection, far=n+a.northWallMax, near=far+a.clearWidth;
 const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 const area=(outline,color,name,order)=>{
  const mesh=planar(outline,mat(color));mesh.name=name;mesh.renderOrder=order;target.add(mesh);return mesh;
 };
 // The painted infill represents the gap between the walls, not the
 // paving or an accessible 3D surface. The two drains cross in projection.
 const wash=area(rect(left,right,far,near),'#34504b','Postcenio · franja entre dos muros (3 m)',83);
 wash.userData={physicalAccess:false,elevationKnown:false};
 const edges=mat('#aeb5a2'),dashes=[];
 ribbon(target,[[left,near],[right,near]],.16,edges,'Cara posterior del cuerpo escénico',84);
 // The near flanks have dimensions. Keep the more distant east side
 // dashed, and retain the independent reading of Almagro in the west.
 const {length:q,fullThicknessRun:p}=a.nearOutletRecess,half=a.outletNominalWidth/2;
 const thin=n+a.northWallRecess, reach=half+q+p+q;
 const nearSkin=mat('#fae1a6');
 const nearProfile=sign=>[
  [half,far],[half,thin],[half+q,thin],[half+q,far],
  [half+q+p,far],[half+q+p,thin],[reach,thin],[reach,far]
 ].map(([dx,z])=>[cx+sign*dx,z]);
 ribbon(target,nearProfile(-1),.18,nearSkin,'Muro septentrional · retranqueos inmediatos de levante',85);
 ribbon(target,nearProfile(+1),.18,nearSkin,'Muro septentrional · retranqueos inmediatos de poniente',85);
 for(let x=left;x<cx-reach-.01;x+=1.36){
  const to=Math.min(x+.71,cx-reach);
  dashes.push([[x,far],[to,far]]);
 }
 ribbon(target,[[left,n],[cx-half,n],[cx-half,cz]],.17,edges,'Contorno norte · lado este de la salida',84);
 ribbon(target,[[cx+half,cz],[cx+half,n],[right,n]],.17,edges,'Contorno norte · lado oeste de la salida',84);
 // Approximate solid intervals of Planta 5 beyond the measured piece.
 // Do not display a second rough outline over the immediate recesses.
 const recesses=[[1269,1291],[1328,1350],[1385,1406],[1442,1468],[1537,1557],[1580,1607]];
 const line=[[cx+reach,far]];
 for(const [px0,px1] of recesses){
  const [[x0],[x1]]=fromPixels([[px0,0],[px1,0]]);
  const start=Math.max(cx+reach,x0),end=Math.min(right,x1);
  if(end>start&&start>line[line.length-1][0])line.push([start,far],[start,thin],[end,thin],[end,far]);
 }
 const measuredLimit=line[line.length-1][0]+1.7;
 line.push([measuredLimit,far]);ribbon(target,line,.19,edges,'Muro septentrional · retranqueos de poniente',84);
 for(let x=measuredLimit;x<right-.01;x+=1.36){
  dashes.push([[x,far],[Math.min(x+.71,right),far]]);
 }
 ribbonPaths(target,dashes,.16,edges,'Cara norte · tramos sin perfil detallado',84);
 ribbon(target,[[left,n],[left,near]],.16,edges,'Límite lateral este · orientativo',84);
 ribbon(target,[[right,n],[right,near]],.16,edges,'Límite lateral oeste · orientativo',84);
 return {northLine:n,clearLimits:[far,near],nearOutletProfiles:[nearProfile(-1),nearProfile(+1)]};
}
const planar=(points,mat)=>{const s=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z))),g=new T.ShapeGeometry(s);g.rotateX(Math.PI/2);return new T.Mesh(g,mat);};
const mat=(color)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,depthTest:false,depthWrite:false});
function ribbon(target,points,width,skin,name,order){
 return ribbonPaths(target,[points],width,skin,name,order);
}
function ribbonPaths(target,paths,width,skin,name,order){
 const d=width/2,values=[];
 const v=(x,z)=>[x,0,z];
 for(const points of paths){
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[x,z]=points[i],len=Math.hypot(x-a,z-b),p=-(z-b)*d/len,q=(x-a)*d/len;
  const A=v(a+p,b+q),B=v(x+p,z+q),C=v(x-p,z-q),D=v(a-p,b-q);
  values.push(...A,...B,...C,...A,...C,...D);
 }
 for(const [x,z]of points)for(let i=0;i<12;i++){
  const a=i*Math.PI/6,b=a+Math.PI/6;
  values.push(x,0,z,x+d*Math.cos(a),0,z+d*Math.sin(a),x+d*Math.cos(b),0,z+d*Math.sin(b));
 }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(values,3));geo.computeBoundingSphere();
 const m=new T.Mesh(geo,skin);m.name=name;m.renderOrder=order;target.add(m);return m;
}
export function createPreReformDrainagePlan(){
 const group=new T.Group();
 group.name='Teatro anterior a 1990 · Planta 5 del drenaje';
 group.userData={historicalEra:'before-1990',kind:'orthographic-document-reading',physicalAccess:false,reference:DRAIN_TRACE.reference,outlet:DRAIN_TRACE.outlet,postcenium:POSTCENIUM_PLAN};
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
 group.userData.postceniumBounds=addPostcenium(group);
 const central=mat('#80dcc9');
 ribbon(group,DRAIN_TRACE.transverse,.40,central,'Ramales de la orchestra',84);
 ribbon(group,DRAIN_TRACE.central,.58,central,'Cloaca central · eje en planta',85);
 ribbon(group,DRAIN_TRACE.eastern,.58,mat('#e6ac64'),'Cloaca del lado este · eje en planta',85);
 const markGeo=new T.RingGeometry(.69,1.02,36);markGeo.rotateX(Math.PI/2);
 const mark=new T.Mesh(markGeo,mat('#faf0d7'));mark.renderOrder=86;
 mark.name='Salida central registrada en el plano';mark.position.set(DRAIN_TRACE.outlet[0],0,DRAIN_TRACE.outlet[1]);group.add(mark);
 // Dimension witnesses refer to the 1986 plan reading only. Their
 // display offsets do not change the path or width of the green axis.
 const [x,z]=DRAIN_TRACE.outlet,{outletProjection,outletNominalWidth}=POSTCENIUM_PLAN;
 const span=outletNominalWidth/2, zDim=z-1.10, xDim=x+2.10;
 const dim=mat('#d9b8ec');
 const width=ribbonPaths(group,[
  [[x-span,zDim],[x+span,zDim]],
  [[x-span,zDim-.28],[x-span,zDim+.34]],
  [[x+span,zDim-.28],[x+span,zDim+.34]]
 ],.095,dim,'Cota de la salida central · 2 m de ancho',87);
 const projection=ribbonPaths(group,[
  [[xDim,z],[xDim,z+outletProjection]],
  [[xDim-.21,z],[xDim+.36,z]],
  [[xDim-.21,z+outletProjection],[xDim+.36,z+outletProjection]]
 ],.075,dim,'Cota de la proyección hacia el norte · 0,50 m',87);
 width.userData={planMeasurementM:outletNominalWidth,axis:'x',physicalAccess:false};
 projection.userData={planMeasurementM:outletProjection,axis:'z',physicalAccess:false};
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
