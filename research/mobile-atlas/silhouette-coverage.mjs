import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const dist=new URL(pathToFileURL(resolve(process.argv[2]||'dist')+'/').href);
const aliases={
 three:'three.module.js',
 'three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js',
 'three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'
};
registerHooks({
 resolve(specifier,context,next){
  if(aliases[specifier])return {url:new URL('assets/vendor/'+aliases[specifier],dist).href,shortCircuit:true};
  return next(specifier,context);
 }
});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class {postMessage(){} terminate(){}};
let track=false;
const requests=[];
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);
 assert.equal(u.protocol,'file:');
 assert(u.href.startsWith(dist.href));
 if(track)requests.push(u.href.slice(dist.href.length));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',dist));
const [{project},{loadElevation,makeSampler},{loadHeritageCatalog},{overviewModels},{atlasArea},{modelId}]=await Promise.all([
 imp('territory-coordinates'),imp('territory-ground'),imp('territory-heritage-catalog'),
 imp('territory-heritage-overview'),imp('atlas-order'),imp('territory-heritage-models')
]);
const world=JSON.parse(await readFile(new URL('assets/territory/world.json',dist)));
const heightAt=makeSampler(await loadElevation(world.terrain));
const {places,records,area,issues}=await loadHeritageCatalog(project);
assert.deepEqual(issues,[]);
track=true;
const low=overviewModels({places,records,area,heightAt,project});
track=false;assert.deepEqual(requests,[]);
// A positive label means the named footprint/anchor was visually tested, not
// that the entire monument or visit was rebuilt to survey accuracy.
const dedicated={
 'santa-maria':['Iglesia y torre, no el pavimento de Plaça Major','siluetas-territoriales-piloto.jpg'],
 juderia:['Solamente el arco abierto del Portalet, no todas las fachadas','siluetas-soledad-portalet-qa-webkit.json'],
 calvario:['Ermita de la Soledad, no itinerario completo ni ladera','siluetas-soledad-portalet-qa-webkit.json'],
 berenguer:['Casa, cuerpos y patio; no reconstruye el muro de Diana','siluetas-territoriales-piloto.jpg'],
 sangre:['Nave, cúpula azul y espadaña','siluetas-sang-salvador.md'],
 salvador:['Nave, ábside y torre','siluetas-sang-salvador.md'],
 museo:['Casa del Mestre Penya, cubiertas y lucernario','siluetas-museu-cristofol-qa.json'],
 theatre:['Cávea y edificio escénico actuales; no atribuye igual silueta a la preobra','siluetas-territoriales-piloto.jpg'],
 'ermita-sant-cristofol':['Tejado y remate lateral','siluetas-museu-cristofol-qa.json'],
 'museo-industrial':['Testeros, dos aguas, anexo y dos cuerpos de acceso','siluetas-puerto-begona-museo-industrial-qa.json'],
 begona:['Iglesia, campanario y cuerpos de la Abadía','siluetas-puerto-begona-museo-industrial-qa.json']
};
const alias={
 'plaza-mayor':'La reserva compartida dibuja Santa María; plaza, Almudín y entorno no tienen silueta propia aquí',
 diana:'Comparte Berenguer; el muro poligonal merece capa lineal propia, no otra casa'
};
const reserve={
 castle:'Reserva antigua de murallas; no equivale a todo el castillo ni al detalle de cada plaza y torre',
 horno:'Reserva antigua del vaso y estructura principal; aún no es la nueva silueta del entorno y las pasarelas',
 'pantalan-paseo':'Reserva antigua compartida del tablero longitudinal; sin comprobación equivalente de las piezas actuales',
 'pantalan-maritimo':'Misma reserva longitudinal entre las dos visitas; no cuenta como malla distinta ni reconstruye tramos desaparecidos'
};
const noMass={
 portic:'Vía bajo rasante: mostrar en sección/estrato, no levantar la vía sobre la calle',
 domus:'Restos bajo la protección actual; conservar corte y cotas',
 circo:'Restos arqueológicos, muro/umbral y excavación; una capa baja, no el volumen completo del circo',
 'forum-plaza':'Plaza y lectura arqueológica de piezas; no otro edificio ni duplicar el Foro dentro del Castillo',
 necropolis:'Recinto, tumbas y cavidades parcialmente excavadas: capa baja/estudio, no techos imaginados',
 glorieta:'Espacio abierto y jardines; la estatua o un frente sólo podrían tener continuidad como piezas, no volumen de la plaza',
 'barrio-obrero':'Tejido de manzanas y casas independientes; seguir por patios e hileras verificados, sin una gran masa del barrio',
 'puerto-antiguo':'Restos del Alter y depósitos marítimos; consulta/época separada, no puerto antiguo reconstruido en la escena actual',
 'marjal-moros':'Humedal, láminas de agua y pasarelas. Alqueria, observatorios y paisaje se tratan como piezas, no masa de la marjal',
 'dunas-almarda':'Relieve, vegetación y elementos lineales; no edificio para representar un sistema dunar',
 'rio-palancia':'Cauce, vegetación, puentes y desembocadura por tramos, no una masa genérica del río'
};
const pending={
 ayuntamiento:'Pendiente: separar dueño visual de la fachada que vuelve a dibujar Glorieta',
 'trinquet-municipal':'Pendiente: volumen del trinquet, elegir parte exacta y verificar relación patio/cubierta',
 'alqueria-aigua-fresca':'Pendiente: alquería propia de Sagunto; no confundir con Alqueria dels Frares / CEACV',
 talleres:'Pendiente; no tocar mientras Puerto esté revisando la nave de Talleres',
 gerencia:'Conjunto de varios edificios; no apropiarse de la Casa Gerencia que representa el Casino',
 casino:'Pendiente; definir qué partes de 8338801 son del Casino y verificar estado de patio sin conjeturar cubierta',
 economato:'Pendiente; pabellones diferenciados y pórticos, comprobar la forma de part3 y otros dos cuerpos antes de ocultarlos',
 sanatorio:'Pendiente; edificio principal en T y pabellones por separado, sin reclamar el jardín',
 'grau-vell':'Siguiente candidato: el fortín actual, no todo el poblado ni la visita arqueológica cercana'
};
const domain={dedicated,alias,reserve,noMass,pending};
const rows=places.map(place=>{
 const id=place.id,key=modelId(id),bucket=Object.entries(domain).filter(([,data])=>Object.hasOwn(data,id));
 assert.equal(bucket.length,1,id+' lacks an explicit coverage label');
 const [state,data]=bucket[0],entry=data[id], [note,evidence]=Array.isArray(entry)?entry:[entry,null];
 const mesh=low.get(key);
 if(state==='dedicated'||state==='alias')assert(mesh?.userData.visualClaimIds?.length,id+' should inherit an explicit visual-only form');
 if(state==='reserve')assert(mesh?.userData.claims?.length&&!mesh?.userData.visualClaimIds,id+' should use an older reserve');
 if(state==='noMass'||state==='pending')assert(!mesh,id+' new overview shape is not classified');
 let meshes=0,triangles=0;
 if(mesh)mesh.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
 return {number:place.number,id,name:place.name,area:atlasArea(place).id,model:key,state,note,evidence,overview:{meshes,triangles,visualIds:mesh?.userData.visualClaimIds??null}};
});
assert.equal(rows.length,Object.values(domain).reduce((n,r)=>n+Object.keys(r).length,0));
assert.deepEqual(rows.map(r=>r.number),rows.map((_,i)=>i+1));
assert.deepEqual([...low.keys()].sort(),[...new Set(rows.filter(r=>r.overview.meshes).map(r=>r.model))].sort());
const groups=Object.groupBy(rows,row=>row.model),modelStatus={};
for(const group of Object.values(groups)){
 const main=group.find(row=>row.state!=='alias');assert(main);
 assert(group.every(row=>row.state==='alias'||row.state===main.state));
 modelStatus[main.state]=(modelStatus[main.state]||0)+1;
}
const visitStatus=Object.fromEntries(Object.keys(domain).map(k=>[k,rows.filter(r=>r.state===k).length]));
assert.deepEqual(visitStatus,{dedicated:11,alias:2,reserve:4,noMass:11,pending:9});
assert.deepEqual({...modelStatus},{dedicated:11,reserve:3,noMass:11,pending:9});
assert.equal(rows.length,37);assert.equal(Object.keys(groups).length,34);assert.equal(low.size,14);
console.log(JSON.stringify({visits:rows.length,models:Object.keys(groups).length,lowModels:low.size,visitStatus,modelStatus,requests,rows},null,2));
