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
    [3081,-988.5,7.4,12,10,8,66]],
  ['sagunto','cami-reial','Camí Reial','La calle sigue la curva de la ladera. Mira cómo cambia la anchura de las fachadas entre una bocacalle y la siguiente.',[3574,-747,3.8,-18,-5.24,2.4,64]],
  ['sagunto','horts','Carrer dels Horts','En la trama que baja hacia el Palancia, los bajos comerciales conviven con portones de garaje y balcones.',[3778,-874.5,4.6,17,3.35,2.6,64]],
  ['sagunto','valencia','Carrer de València','La vía de entrada desde el sur se estrecha al aproximarse al Raval. Desde arriba se distingue la playa de vías.',[3832,-261.3,4,-10.7,20.2,3.5,60]],
  ['sagunto','pais-valencia','Avinguda del País Valencià','El eje de la estación tiene dos calzadas. Fíjate en las diferencias entre el frente de viviendas y el lado del ferrocarril.',[4088.3,-631,5.1,5.93,-20.4,3.04,59]],
  ['sagunto','sants-pedra','Sants de la Pedra','Las casas solo ocupan una orilla de la avenida. Al otro lado, el paseo sigue el cauce y conecta con el puente.',[3567,-1019.1,3.9,27,8.8,3.7,61]],
  ['sagunto','cavallers','Carrer dels Cavallers','Busca los arcos de Capellà Pallarés frente a los ventanales de la plaza. El granito marca el centro de la calle y el rodeno llega hasta las puertas.',[3286.1,-705.36,2.35,13,0.4,2.28,64]],
  ['sagunto','agermanats','Avinguda Agermanats','Al salir de la pasarela, el Pirulí señala la otra orilla del Palancia. La cristalera curva de las terrazas sigue la rotonda. Enfrente se alternan los paños de color.',[2966.12,-1226.25,9.42,-10.29,21.83,2.4,57],[2966.12,-1240.25,6.1,-44,124,94,50]],
  ['sagunto','palmosa','Avinguda de Palmosa','En la orilla norte del Palancia hay patios más amplios y calles que se abren a parcelas sin edificar.',[3845.7,-1370.4,4.1,27,13.1,5,60]],
  ['puerto','nou-octubre','Avinguda del Nou d’Octubre','El eje del Puerto atraviesa barrios de distinta altura. Mira los chaflanes y la continuidad de los locales a ras de calle.',[8007.4,1167.2,5,-20.3,-13.1,3,61]],
  ['puerto','camp-morvedre','Camp de Morvedre','Los doce arcos del Fornàs escalonan la entrada a la tribuna. Al subir se distinguen los graderíos, el césped y el paso hacia Sagasta.',[8675.32,1104.32,4.72,-18.755,.85,2.62,58],[8705.54,1062.17,2,-61,106,166,49]],
  ['puerto','teodoro-llorente','Teodoro Llorente','La calle enlaza manzanas estrechas y fachadas de ladrillo. Compara los vuelos de las casas bajas con los de los bloques de pisos.',[8474.4,1291.8,4.3,-16.3,-10.2,2.45,64]],
  ['puerto','alts-forns','Avinguda Alts Forns','Entre las dos calzadas se abre una mediana. Hacia el sur, la silueta del horno se levanta sobre el recinto industrial.',[8509.6,1753,6.65,5,-35,7.9,55],[8518,1785,16,115,-179,196,47]],
  ['puerto','ojos-negros','Ojos Negros','Entre los grandes portones de las naves y los jardines del otro lado hay espacio para maniobras, aparcamiento y arbolado.',[7895.1,1562.5,4.3,20,11.4,3.5,62]],
  ['puerto','llibertat','Carrer de la Llibertat','Los portones y las ventanas enrejadas de las casas más bajas se alternan con cuerpos de varias plantas.',[8354.8,1351.9,3.4,14.4,9.3,2.38,64]],
  ['puerto','concordia','Plaça de la Concòrdia','Desde la acera de damero se abren dos caminos hacia la arena. Al lado del pabellón rojo, las lonas azules y blancas dan sombra a la plaza. Más al sur se ven las tres pistas de tenis.',[9310,1063,1.77,-20.6,-11.68,2.38,54],[9307.5,1097.38,1.9,81.4,58.4,98,53]],
  ['puerto','espigo','Espigó de la platja','El muro bajo de piedra separa la última hilera de palmeras de la arena. Sigue la orilla hacia la curva de la escollera, junto a la desembocadura del Palancia.',[9582.3,691,1.15,-67.3,32.34,11.58,51],[9576,673,1,-57,142,107,55]],
  ['puerto','travessia','Travessia de la Mediterrània','Dos hileras de palmeras acompañan las plazas de aparcamiento. Hacia el Pantalán, los caminos transversales atraviesan la franja verde y las dunas.',[9181.34,1598.82,2.57,-13.21,29.52,2.98,57],[9194,1584,3.8,121,63,103,54]],
  ['puerto','mediterrani','Avinguda del Mediterrani','En primera línea, los balcones y las terrazas miran a la playa. Aleja la cámara para seguir la curva del paseo.',[9141,1268.7,6,-21,18.7,4.2,61]],
  ['puerto','sagasta','Carrer Sagasta','Las casas y los bloques del Fornàs llegan hasta el borde del campo. Desde arriba se ven los patios traseros.',[8741,1021.7,4,-18,-12,3,62]],
  ['puerto','fornas','Alcalà Galiano y el Fornàs','La rotonda y los parterres de la avenida señalan el paso a las manzanas del Fornàs.',[8391.5,732.5,4.2,23.1,8.7,6.8,58]],
  ['puerto','america','Carrer d’Amèrica','En el oeste del Puerto, las terrazas de los edificios altos asoman sobre las azoteas de las casas entre medianeras.',[7450,1157.5,4.5,-15.5,-12.1,2.5,63]],
  ['palancia','assagador','Assagador de la Mar','Un camino estrecho acompaña la duna. A un lado están los jardines privados y al otro, el matorral entre arena y cantos.',[9884.8,-1656.5,2.4,6.8,-22.3,2.4,60],[9884.8,-1656.5,3,-58,54,93,47]],
  ['almarda','italia','Avinguda d’Itàlia','El eje de Almardà discurre entre terrazas, jardines y tejados de poca altura. Mira por dónde se abren los caminos al mar.',[10004.7,-2761.4,3.36,5.13,-22.12,2.58,64]],
  ['almarda','corint','Avinguda de Corint','Los chalés dan paso al último cruce antes de la duna. La rotonda permite regresar al interior sin invadir la arena.',[10210.7,-3651,2.75,-31.2,-9.6,3.1,55]],
  ['almarda','europa','Avinguda d’Europa','La avenida recorre el borde de la marjal. Fíjate en la distinta anchura de las aceras hacia el campo y hacia las casas.',[9860.5,-3775.1,4.3,6.8,-22,3.2,60]],
  ['almarda','salines','La barca de Corint','La barca de la rotonda marca el desvío desde Europa hacia Les Salines y la playa. En la vista aérea se aprecia el canal junto a la marjal.',[10042.5,-4498.5,2.1,6.45,9.1,2.48,51]],
  ['almarda','cigne','Carrer del Cigne','Una mediana estrecha divide el paseo de Malvarrosa. Al final de las casas, la calle se reúne en un camino junto al cañar.',[10491.8,-5338.5,3.15,4.8,-22.3,2.6,60]]
];
export const sectors=views.map(([region,id,name,note,near,high])=>{
  const [x,z,h,dx,dz]=near,scale=68/Math.hypot(dx,dz);
  const visit=id==='frares'?['marjal-moros','ceacv']:id==='grau-vell'?['grau-vell','grau-poblado']:null;
  // The breakwater is over sand and sea. Use the actual urban access
  // (OSM 451055431) for the adjacent building inventory.
  const key=id==='espigo'?gridKey(9480.3,685.1):gridKey(x,z);
  return {region,id,name,note,near,visit,high:high||[x,z,h,dx*scale,dz*scale,95,46],key};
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
  // In portrait, face the central arches through the gap between the
  // two trees opposite the stand. Keep the wide oblique street view on PC.
  const gate=view.id==='camp-morvedre'&&!view.aerial&&aspect<1.09;
  const p=convert(x,z),q=gate?convert(x-7.57,z+14.57):convert(x+dx+shift,z+dz+.39*shift),base=heightAt(p.x,p.z);
  const short=view.west&&!view.aerial&&aspect<1?Math.max(0,Math.min(1,(735-screenHeight)/165)):0;
  const target=new T.Vector3(p.x,base+h+short*1.12,p.z);
  const position=new T.Vector3(q.x,Math.max(base+dy,heightAt(q.x,q.z)+1.85),q.z);
  // Widen the lens in portrait instead of moving a street camera into a
  // building on the opposite side. Aerial poses have no such obstruction.
  const k=Math.max(0,1-aspect);
  if(view.aerial)position.sub(target).multiplyScalar(1+1.9*k).add(target);
  // Keep the tip of the shaft below the sector bar. The low wall at
  // the top of the bank runs just behind the landscape camera.
  if(view.id==='agermanats'&&!view.aerial&&aspect>=1.17){
    const t=Math.max(0,Math.min(1,(860-screenHeight)/480));
    const q=convert(x+dx*(1.11-t*.31),z+dz*(1.11+t*.46));
    position.set(q.x,base+dy+1.01+t*9.17,q.z);
    target.y+=.63+t*1.15;
    return {target,position,fov:angle+t*15,minDistance:1.75};
  }else if(view.id==='agermanats'&&!view.aerial){
    const t=Math.min(1,(1.17-aspect)/.47),shortScreen=Math.max(0,Math.min(1,(770-screenHeight)/185));
    position.sub(target).multiplyScalar(1+t*(.377+shortScreen*.526)).add(target);
    position.y=base+dy+t*3.86;
    target.y+=t*(3.25+shortScreen*4.73);
  }
  return {target,position,fov:Math.min(76,angle+k*27)+short*12,minDistance:1.75};
}
