import * as T from '../assets/vendor/three.core.js';

// Graphical readings of Almagro AA-013_02 and AA-013_10 (1979). This is
// the registered vertical cut, not evidence for the depth of any gallery.
export const THEATRE_SECTION_D=Object.freeze({
 reference:'AA-013_10 · Antonio Almagro · 1979',
 source:'https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_10',
 direction:138.45*Math.PI/180,offset:.23,
 toleranceM:.25,physicalAccess:false,
 arches:Object.freeze([
  Object.freeze({id:'exterior-inferior',a:38.39,b:41.56,floor:12.74,spring:14.81,peak:16.24}),
  Object.freeze({id:'interior-inferior',a:35.21,b:37.27,floor:12.60,spring:13.97,peak:14.93}),
  Object.freeze({id:'interior-superior',a:33.77,b:37.27,floor:14.98,spring:16.21,peak:17.92})
 ])
});
const t=(p,x,y,i)=>i?p.lineTo(x,y):p.moveTo(x,y);
const Y=(px)=>(778-px)/(643/30),R=(px)=>42.4+(432-px)/(643/30);
function profilePoints(){
 // Selected solid outline and treads. The dashed upper-outer curve is
 // omitted; its implied vault is not filled or included as an opening.
 const trace=[[432,362],[438,379],[450,379],[450,425],[518,425],[518,393],
  [567,387],[609,389],[635,393],[638,455],[643,468],[649,473],[656,481],
  [663,493],[676,499],[684,508],[697,517],[718,519],[720,530],[733,533],
  [735,542],[750,543],[752,551],[768,552],[771,560],[787,562],[789,570],
  [807,571],[808,595],[841,597],[843,616],[857,620],[862,628],[874,630],
  [878,640],[889,642],[892,650],[907,651],[910,658],[926,660],[929,670],
  [941,671],[945,685],[961,686],[969,687],[974,700],[998,700],[1004,714],
  [1015,717],[1032,724],[1036,735],[1047,736],[1050,744],[1063,745],
  [1074,755],[1080,756],[1084,764],[1098,768],[1100,773],[1128,774],
  [1148,776],[1170,777]];
 return [[R(1170),-.54],[R(432),-.54],...trace.map(([x,y])=>[R(x),Y(y)])];
}
function aperture({a,b,floor,spring,peak}){
 const points=[[a,floor],[b,floor],[b,spring]],c=(a+b)/2,w=(b-a)/2,d=peak-spring;
 for(let i=1;i<=28;i++){
  const u=Math.PI*i/28;
  points.push([c+w*Math.cos(u),spring+d*Math.sin(u)]);
 }
 return points;
}
const drawPath=(p,points)=>{points.forEach(([x,y],i)=>t(p,x,y,i));p.closePath();return p;};
function edgeGeometry(paths){
 const values=[];
 for(const path of paths)for(let i=0;i<path.length;i++){
  const a=path[i],b=path[(i+1)%path.length];values.push(a[0],a[1],.008,b[0],b[1],.008);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(values,3));return g;
}
export function createTheatreSectionD(){
 const spec=THEATRE_SECTION_D,g=new T.Group();
 g.name='Teatro anterior a 1990 · Sección D de Almagro';
 g.rotation.y=-spec.direction;
 g.position.set(-Math.sin(spec.direction)*spec.offset,0,Math.cos(spec.direction)*spec.offset);
 g.userData={historicalEra:'before-1990',section:'D',evidence:spec.reference,scope:'recorded profile, not a reconstruction of vault depth',physicalAccess:false};
 const outline=profilePoints(),holes=spec.arches.map(aperture);
 const shape=drawPath(new T.Shape(),outline);
 shape.holes=holes.map(h=>drawPath(new T.Path(),h));
 const surface=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#a89672',side:T.DoubleSide,depthTest:false,depthWrite:false}));
 surface.name='Fábrica en el plano de corte D';surface.renderOrder=33;
 const negative=holes.map((h,i)=>{
  const area=new T.Mesh(new T.ShapeGeometry(drawPath(new T.Shape(),h)),new T.MeshBasicMaterial({color:'#222f2e',side:T.DoubleSide,depthTest:false,depthWrite:false}));
  area.name='Hueco documentado D · '+spec.arches[i].id;area.position.z=-.004;area.renderOrder=32;
  area.userData={visualLegend:true,physicalAccess:false};return area;
 });
 const border=new T.LineSegments(edgeGeometry([outline,...holes]),new T.LineBasicMaterial({color:'#e4d4a9',transparent:true,opacity:.88,depthTest:false,depthWrite:false}));
 border.name='Perfiles de la sección D';border.renderOrder=35;
 // The actual scene can intersect a camera aligned to the surveyed cut.
 // A matte makes this an isolated reading, not a cut through live terrain.
 const matte=new T.Mesh(new T.PlaneGeometry(150,110),new T.MeshBasicMaterial({color:'#172a2a',side:T.DoubleSide,depthTest:false,depthWrite:false}));
 matte.name='Fondo neutro de la lectura del corte';matte.position.set(26,9.4,-.014);matte.renderOrder=31;
 g.add(matte,...negative,surface,border);g.visible=false;
 return g;
}

// Isolate the recorded plane on request. Do not remove any geometry, change
// the relief, or make this interpretation part of the virtual walking route.
export function theatreSectionDView(sheet){
 let cut=null,last=null;
 return {
  get active(){return !!cut?.visible;},
  set(value){
   if(!value){if(cut)cut.visible=false;if(last)for(const [o,shown]of last)o.visible=shown;last=null;return null;}
   if(!cut){cut=createTheatreSectionD();sheet.add(cut);}
   if(!last){last=sheet.children.filter(x=>x!==cut).map(o=>[o,o.visible]);for(const [o]of last)o.visible=false;}
   cut.visible=true;cut.updateWorldMatrix(true,false);
   const target=cut.localToWorld(new T.Vector3(26.0,9.4,0));
   const eye=cut.localToWorld(new T.Vector3(25.4,12.8,53));
   return {target,eye,fov:39,physicalAccess:false};
  }
 };
}
