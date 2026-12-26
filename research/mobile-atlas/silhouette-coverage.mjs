import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const dist=new URL(pathToFileURL(realpathSync(resolve(process.argv[2]||'dist'))+'/').href);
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
 'ermita-sant-cristofol':['Nave, espadaña abierta, cubierta inclinada de la casa, patio y explanada','../sagunto-norte/README.md'],
 ayuntamiento:['Fachada y dependencias del Ayuntamiento','siluetas-gerencia-ayuntamiento-qa.json'],
 'trinquet-municipal':['Cubierta a dos aguas y lucernario','siluetas-trinquet-aigua-fresca-qa.json'],
 'alqueria-aigua-fresca':['Torre, masía, aljibe y lienzos del recinto','../sagunto-norte/README.md'],
 talleres:['Volúmenes principales y testeros de las naves','siluetas-talleres-casino-qa.json'],
 gerencia:['Edificios de la Gerencia','siluetas-gerencia-ayuntamiento-qa.json'],
 casino:['Edificio del Casino y sus cubiertas','siluetas-talleres-casino-qa.json'],
 economato:['Pabellón del Economato','siluetas-economato-sanatorio-qa.json'],
 sanatorio:['Piezas principales del Sanatorio','siluetas-economato-sanatorio-qa.json'],
 'grau-vell':['Recinto del fortín actual','silueta-grau-vell-qa.json'],
 'museo-industrial':['Testeros, dos aguas, anexo y dos cuerpos de acceso','siluetas-puerto-begona-museo-industrial-qa.json'],
 begona:['Iglesia, campanario y cuerpos de la Abadía','siluetas-puerto-begona-museo-industrial-qa.json'],
 ayuntamiento:['Fachada exterior, arcada, cubierta y reloj; Glorieta no duplica el cuerpo','siluetas-gerencia-ayuntamiento.md'],
 'trinquet-municipal':['Únicamente la nave de pilota con cubierta y franja alta, no el recinto deportivo','siluetas-trinquet-aigua-fresca.md'],
 'alqueria-aigua-fresca':['Torre, terraza y tramos conservados del pretil; no la masía-posada','siluetas-trinquet-aigua-fresca.md'],
 talleres:['Cuatro naves y lucernarios; no anexos ni rotonda','siluetas-talleres-casino.md'],
 gerencia:['Oficinas y ampliación; no los chalés, Casino o jardines','siluetas-gerencia-ayuntamiento.md'],
 casino:['Envolvente con patio descubierto del estado documentado; no la reapertura','siluetas-talleres-casino.md'],
 economato:['Fachada histórica y dos pórticos; no la rehabilitación en marcha','siluetas-economato-sanatorio.md'],
 sanatorio:['Cuatro partes principales, cubiertas y pórtico; no jardín ni anexos','siluetas-economato-sanatorio.md'],
 'grau-vell':['Fortín conservado y cuerpos actuales, no toda la visita arqueológica','silueta-grau-vell.md']
};
const alias={
 'plaza-mayor':'La reserva compartida dibuja Santa María; plaza, Almudín y entorno no tienen silueta propia aquí'
};
const sharedPiece={diana:['Dos paños actuales visibles a 145 m desde la plaza; comparte la malla de Berenguer','visita13-diana-silueta.md']};
const reserve={
 castle:['Reserva de murallas con piloto Almenara; no cubre todos los detalles de plazas y torres','siluetas-reserva-almenara.md'],
 horno:['Vaso, pasarelas, pabellón y tubo anular; no equivale al detalle cercano','visita22-silueta-tubo-anular.md'],
 'pantalan-paseo':['Reserva compartida con pérgolas y apoyos; el acceso y la rampa no quedan validados por ella','siluetas-reserva-pantalan.md'],
 'pantalan-maritimo':['La misma malla que el Paseo, no otra visita física ni tramos históricos reconstruidos','siluetas-reserva-pantalan.md']
};
const noMass={
 portic:'Vía bajo rasante: mostrar en sección/estrato, no levantar la vía sobre la calle',
 domus:'Restos bajo la protección actual; conservar corte y cotas',
 circo:'Restos arqueológicos, muro/umbral y excavación; una capa baja, no el volumen completo del circo',
 'forum-plaza':'Plaza y lectura arqueológica de piezas; no otro edificio ni duplicar el Foro dentro del Castillo',
 necropolis:'Recinto, tumbas y cavidades parcialmente excavadas: capa baja/estudio, no techos imaginados',
 'puerto-antiguo':'Restos del Alter y depósitos marítimos; consulta/época separada, no puerto antiguo reconstruido en la escena actual',
 'dunas-almarda':'Relieve, vegetación y elementos lineales; no edificio para representar un sistema dunar',
 'rio-palancia':'Cauce, vegetación, puentes y desembocadura por tramos, no una masa genérica del río'
};
const pending={};
const piece={glorieta:['Únicamente el pedestal y las figuras de Romeu; no plaza, árboles ni viviendas','silueta-glorieta-romeu.md']};
const shelter={'marjal-moros':['Caseta de les Fotges, no una masa para el humedal; legible a unos 100 m','paisajes-marjal-fotges-reserva.md']};
const rear={'barrio-obrero':['Sólo la parte posterior P3 de Teodoro Llorente. El resto del barrio conserva sus propias manzanas.','puerto-llorente-cuatro-frentes.md']};
const domain={dedicated,alias,sharedPiece,reserve,piece,shelter,rear,noMass,pending};
const rows=places.map(place=>{
 const id=place.id,key=modelId(id),bucket=Object.entries(domain).filter(([,data])=>Object.hasOwn(data,id));
 assert.equal(bucket.length,1,id+' lacks an explicit coverage label');
 const [state,data]=bucket[0],entry=data[id], [note,evidence]=Array.isArray(entry)?entry:[entry,null];
 const mesh=low.get(key);
 if(state==='dedicated'||state==='alias')assert(mesh?.userData.visualClaimIds?.length,id+' should inherit an explicit visual-only form');
 if(state==='reserve')assert(mesh?.userData.claims?.length&&!mesh?.userData.visualClaimIds,id+' should use an older reserve');
 if(state==='piece'){assert(mesh,id+' needs a piece');assert.deepEqual(mesh.userData.claims,[]);assert.deepEqual(mesh.userData.visualClaimIds,[]);}
 if(state==='sharedPiece'){
  const pos=mesh?.geometry.attributes.position;
  assert.equal(mesh,low.get('berenguer'));
  assert(Number.isInteger(mesh.userData.currentDianaFrom));
  assert.equal((pos.count-mesh.userData.currentDianaFrom)/3,40);
 }
 if(state==='shelter'){
  assert.deepEqual(mesh?.userData.claims,[]);
  assert.deepEqual(mesh.userData.visualClaimIds,['osm-1134646154']);
 }
 if(state==='noMass'||state==='pending')assert(!mesh,id+' new overview shape is not classified');
 let meshes=0,triangles=0;
 if(mesh)mesh.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
 if(state==='shelter')assert.equal(triangles,60);
 if(state==='rear'){
  assert.deepEqual(mesh.userData.claims,[]);
  assert.deepEqual(mesh.userData.visualClaimIds,['cat-8240511YJ3984A_part3-0']);
  assert.equal(mesh.userData.contextRoofY,24.735);
  assert.equal(triangles,16);
 }
 if(id==='horno'){
  const tube=mesh.getObjectByName('Tubo anular de aire · silueta');
  assert.equal(tube.geometry.index.count/3,288+48);
 }
 return {number:place.number,id,name:place.name,area:atlasArea(place).id,model:key,state,note,evidence,overview:{meshes,triangles,visualIds:mesh?.userData.visualClaimIds??null}};
});
assert.equal(rows.length,Object.values(domain).reduce((n,r)=>n+Object.keys(r).length,0));
assert.deepEqual(rows.map(r=>r.number),rows.map((_,i)=>i+1));
assert.deepEqual([...low.keys()].sort(),[...new Set(rows.filter(r=>r.overview.meshes).map(r=>r.model))].sort());
const groups=Object.groupBy(rows,row=>row.model),modelStatus={};
for(const group of Object.values(groups)){
 const inherited=row=>row.state==='alias'||row.state==='sharedPiece';
 const main=group.find(row=>!inherited(row));assert(main);
 assert(group.every(row=>inherited(row)||row.state===main.state));
 modelStatus[main.state]=(modelStatus[main.state]||0)+1;
}
const visitStatus=Object.fromEntries(Object.keys(domain).map(k=>[k,rows.filter(r=>r.state===k).length]));
assert.deepEqual(visitStatus,{dedicated:20,alias:1,sharedPiece:1,reserve:4,piece:1,shelter:1,rear:1,noMass:8,pending:0});
assert.deepEqual({...modelStatus},{dedicated:20,reserve:3,piece:1,shelter:1,rear:1,noMass:8});
assert.equal(rows.filter(row=>row.overview.meshes>0).length,29);
assert.equal(rows.length,37);assert.equal(Object.keys(groups).length,34);assert.equal(low.size,26);
console.log(JSON.stringify({visits:rows.length,models:Object.keys(groups).length,lowModels:low.size,visitStatus,modelStatus,requests,rows},null,2));
