import * as T from '../assets/vendor/three.core.js';

// Roof and patio traced as visual controls in ICV 1977 EPSG:25830 at 0.20 m
// output sampling (the underlying product is 0.25 m). Atlas present-day
// surroundings are not historic. No internal plan or façade bay survey.
export const PRE_REFORM_MUSEUM=Object.freeze({
 roof:Object.freeze([[-7.36,-42.50],[-35.23,-47.31],[-35.8,-33.45],[-9.62,-30.17]].map(Object.freeze)),
 court:Object.freeze([[-22.42,-38.96],[-29.31,-39.12],[-29.27,-33.48],[-22.83,-33.33]].map(Object.freeze)),
 approximateBase:-9.55,approximateRoof:-4.90,heightSource:'interpreted silhouette, not measured elevations',
 sources:Object.freeze(['ICV 1977 Interministerial','AA-013_01','Boletín del Museo Arqueológico Nacional 35, 2017'])
});
function roofShape(roof,court){
 const p=new T.Shape();p.moveTo(roof[0][0],-roof[0][1]);roof.slice(1).forEach(([x,z])=>p.lineTo(x,-z));p.closePath();
 const hole=new T.Path();hole.moveTo(court[0][0],-court[0][1]);court.slice(1).forEach(([x,z])=>hole.lineTo(x,-z));hole.closePath();p.holes.push(hole);
 return p;
}
export function createPreReformTheatreMuseum(){
 const {roof,court,approximateBase:lo,approximateRoof:hi}=PRE_REFORM_MUSEUM;
 const g=new T.Group();g.name='Teatro anterior a 1990 · antiguo museo de 1952';
 const tile=new T.MeshStandardMaterial({color:'#d2cbbc',roughness:1,side:T.DoubleSide});
 const wall=new T.MeshStandardMaterial({color:'#b8ad96',roughness:1,side:T.DoubleSide});
 const cap=new T.ShapeGeometry(roofShape(roof,court));cap.rotateX(-Math.PI/2);cap.translate(0,hi,0);
 const m=new T.Mesh(cap,tile);m.name='Cubierta plana alrededor del patio · planta ICV 1977';m.castShadow=true;m.receiveShadow=true;g.add(m);
 for(const [key,p]of Object.entries({exterior:roof,patio:court})){
  const pos=[];
  for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[u,v]=p[(i+1)%p.length];
   pos.push(x,lo,z,u,lo,v,u,hi,v,x,lo,z,u,hi,v,x,hi,z);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,wall);o.name='Antiguo museo · '+key+' sin interiores recreados';o.castShadow=true;o.receiveShadow=true;g.add(o);
 }
 g.userData={historicalEra:'before-1990',documentedVolumetry:true,exactElevation:false,noHistoricalInterior:true,source:PRE_REFORM_MUSEUM.sources};
 return g;
}
