import {sectorIndex} from './sector-index.js';

export const sectorRegions={
  sagunto:'Sagunto',puerto:'Puerto de Sagunto',coast:'Costa y Grau Vell',
  almarda:'Almardà y costa norte',marjal:'Marjal dels Moros',palancia:'Río Palancia'
};

// ETRS89 / UTM 30N in the shared territorial frame. Each pair of cameras is
// specified in metres, independent of the projection of the active renderer.
// [easting, southing, aim above grade, east offset, south offset, eye above grade, vertical fov].
const views=[
  ['puerto','ciudad-dormida','Ciudad Dormida','Dos patios y una calle central organizan los bloques. Fíjate en las cajas de escalera y en el ritmo de los portales.',
    [8101,926,4.2,8,-20,6.6,49],[8095,938,5,50,-105,131,45]],
  ['puerto','cendoya','Calle de Luis Cendoya','La vivienda baja del Puerto conserva parcelas estrechas. Sigue la alineación de las fachadas a pie de calle.',
    [8824,1560,3.8,-10,5,6,49]],
  ['puerto','menorca','Isla de Menorca','Balcones, persianas y toldos recorren los bloques próximos al paseo marítimo. Desde arriba se distinguen los patios de manzana.',
    [9300,774,8,21,-14,18,46]],
  ['puerto','naves-puerto','Naves del Puerto','Los grandes faldones y las bandas de luz de las cubiertas industriales contrastan con la trama residencial vecina.',
    [7840,1873,4,-23,-43,32,49]],
  ['coast','grau-vell','Casas del Grau Vell','Las casas junto al camino costero se agrupan en hileras bajas, con pequeños patios y cubiertas de teja.',
    [6859,4111,2.2,7,-8,3.6,53]],
  ['coast','muelles','Frente industrial','La escala cambia junto a los muelles. Observa la longitud de las naves y los huecos altos bajo los aleros.',
    [7079,2496,14,61,111,55,47],[7079,2496,8,64,198,236,48]],
  ['almarda','la-gola','Carrer de la Gola','Nueve patios separan la hilera de viviendas de la acera. Desde arriba se aprecia el ritmo de las medianeras y los retranqueos de las terrazas.',
    [10303,-4536,2.5,21,3,9,40]],
  ['almarda','toscana','Avenida de la Toscana','Las casas exentas dejan espacio a jardines y terrazas. Cambia de altura para ver la pendiente de las cubiertas.',
    [10375,-4258,3.5,9,-14,8,46]],
  ['marjal','frares','Alqueria dels Frares','La sede del centro de educación ambiental se organiza alrededor de un patio. Localiza la galería y las crujías de teja.',
    [4600,4456,3,-14,13,16,53]],
  ['marjal','marjal-sur','El borde del marjal','Entre caminos y parcelas de cultivo aparecen pequeños grupos de construcciones auxiliares y almacenes.',
    [4051,6094,2,23,1,7,48]],
  ['palancia','ribera','Huerta de ribera','Entre el río y el Puerto, los caminos agrícolas enlazan construcciones aisladas. Aquí se aprecia una cubierta de teja entre los árboles.',
    [6971,-419,2.8,9,-17,8,48]],
  ['palancia','huerta','Almacenes de la huerta','La vista aérea permite leer la orientación de las parcelas. Acércate a los cobertizos que bordean los campos.',
    [5717,-752,3.2,7,-14,7,50]],
  ['palancia','puig','Puig de Santamaría','La actividad industrial junto al Palancia deja naves adosadas, portones anchos y hileras de ventanas altas.',
    [4242,-423,3.8,-25,19,11,43]],
  ['sagunto','santa-anna','Santa Anna','La portada del convento conserva la fecha de 1768. Sobre el dintel se alinean el ventanal enrejado y el óculo. La espadaña queda a la derecha.',
    [2974.3,-740,9.3,19.5,-8.7,7.5,62]],
  ['sagunto','carrer-major','Carrer Major','Los números 45, 47, 51 y 53 alternan balcones de hierro, persianas y cuerpos en voladizo. Al oeste, la ermita de San Miguel ocupa la esquina de la cuesta.',
    [3646,-675.8,3,-11,-.2,2.8,60]],
  ['sagunto','gilet','Carrer de Gilet','La calle gira al pie de la ladera. Entre los números 73 y 83 cambian la anchura de las parcelas, el color del zócalo y la altura del alero.',
    [2717,-786,4.1,9,-19.5,5.6,52]],
  ['sagunto','crist-rei','Carrer del Crist Rei','En el tramo del 39 al 47 se suceden casas bajas. Fíjate en la galería de arcos, las puertas y los desniveles de la calle.',
    [2680.3,-723.5,2.2,-3.3,-6.8,3.1,52]],
  ['sagunto','doctor-palos','Avenida del Doctor Palos','En el número 24, un cuerpo curvo sobresale del frente de piedra. La vista aérea permite seguir los tres planos de su cubierta.',
    [3081,-988.5,7.4,12,10,8,66]]
];
export const sectors=views.map(([region,id,name,note,near,high])=>{
  const [x,z,h,dx,dz]=near,scale=68/Math.hypot(dx,dz);
  const visit=id==='frares'?['marjal-moros','ceacv']:id==='grau-vell'?['grau-vell','grau-poblado']:null;
  return {region,id,name,note,near,visit,high:high||[x,z,h,dx*scale,dz*scale,95,46],key:gridKey(x,z)};
});
export function gridKey(x,z){return Math.floor(x/500)+'_'+Math.floor(z/500);}
// A second angle within the same street sheet. It has no visit or map marker.
const majorWest={west:true,near:[3619.3,-677.3,4.12,12.35,-2.36,2.55,64],high:[3617.35,-675.5,5,9,-12,21,54]};
export function readSector(hash){
  const found=/^#(simulador\/)?sector\/([a-z0-9_-]+)(\/oeste)?(\/aerea)?$/.exec(hash);
  if(!found)return null;
  const [,sim,id,west,high]=found,aerial=!!high,view=sectors.find(s=>s.id===id);
  if(west)return id==='carrer-major'?{...view,...majorWest,aerial}:null;
  if(view)return {...view,aerial};
  // Outside the six cropped Atlas scenes only the continuous Simulator can
  // guarantee coverage. Never turn arbitrary URL fragments into file paths.
  if(!sim||!Object.hasOwn(sectorIndex,id))return null;
  const [parts,,x,z,h]=sectorIndex[id],lift=Math.min(48,Math.max(3,0.6*h));
  return {id,key:id,name:'Sector '+id,grid:true,parts,aerial,
    near:[x,z,lift,46,54,Math.max(44,h+25),46],high:[x,z,lift,120,270,515,50]};
}
export function sectorHash(view,sim=false){
  return (view.grid||sim?'#simulador/sector/':'#sector/')+view.id+(view.west?'/oeste':'')+(view.aerial?'/aerea':'');
}
export function sectorPose(view,T,convert,heightAt,aspect,screenHeight=900){
  const [x,z,h,dx,dz,dy,angle]=view.aerial?view.high:view.near;
  // Continue along the centre of Carrer Major for the portrait angle.
  // Stepping straight back across the alley puts the lens inside a house.
  const shift=view.west&&!view.aerial?Math.max(0,1-aspect)*5.8:0;
  const p=convert(x,z),q=convert(x+dx+shift,z+dz+.39*shift),base=heightAt(p.x,p.z);
  const short=view.west&&!view.aerial&&aspect<1?Math.max(0,Math.min(1,(735-screenHeight)/165)):0;
  const target=new T.Vector3(p.x,base+h+short*1.12,p.z);
  const position=new T.Vector3(q.x,Math.max(base+dy,heightAt(q.x,q.z)+1.85),q.z);
  // Widen the lens in portrait instead of moving a street camera into a
  // building on the opposite side. Aerial poses have no such obstruction.
  const k=Math.max(0,1-aspect);
  if(view.aerial)position.sub(target).multiplyScalar(1+1.9*k).add(target);
  return {target,position,fov:Math.min(76,angle+k*27)+short*12,minDistance:1.75};
}
