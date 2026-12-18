import fs from 'node:fs/promises';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||'.');
const loc=p=>pathToFileURL(path.resolve(root,p)).href;
const three=loc('dist/assets/vendor/three.module.js');
registerHooks({resolve(s,ctx,next){return s==='three'?{url:three,shortCircuit:true}:next(s,ctx)}});
const data=path.join(root,'dist/assets/data');
globalThis.fetch=async input=>{
 const u=new URL(String(input));
 assert.equal(u.protocol,'file:');
 const p=fileURLToPath(u);
 assert.equal(path.dirname(p),data);
 return new Response(await fs.readFile(p),{headers:{'Content-Type':'application/json'}});
};
const {loadHeritageCatalog}=await import(loc('dist/js/territory-heritage-catalog.js'));
const {modelId}=await import(loc('dist/js/territory-heritage-models.js'));
const {atlasPlaceIds}=await import(loc('dist/js/atlas-order.js'));
const {project}=await import(loc('dist/js/territory-coordinates.js'));
const {overviewModels}=await import(loc('dist/js/territory-heritage-overview.js'));
const inv=await loadHeritageCatalog(project);
assert.deepEqual(inv.issues,[]);
assert.deepEqual(inv.places.map(p=>p.id),atlasPlaceIds,'Catalogue and visit order drifted');
const low=overviewModels({...inv,project,heightAt:()=>0});
const known={
 'santa-maria':'templo y campanario','plaza-mayor':'espacio público y frente cívico','juderia':'portal y tejido de calles','portic':'acceso y edificios visibles; no aflorar ruinas','domus':'recinto visible; no aflorar ruinas','necropolis':'relieve y accesos documentados','diana':'muro documentado; distingue su visita de Casa dels Berenguer','theatre':'cávea y escena actuales','castle':'recintos y murallas','circo':'restos y huella arqueológica legibles, no restitución permanente','forum-plaza':'plaza y restos visibles','horno':'cuerpo y torre industrial','barrio-obrero':'manzanas y ritmos de cubierta','pantalan-paseo':'paseo terrestre','pantalan-maritimo':'tramo marítimo (no abrir el acceso)','grau-vell':'recinto, costa y elementos visibles','puerto-antiguo':'costa y evidencias visibles; no inventar restos emergidos','marjal-moros':'silueta, láminas con evidencia y observatorios','dunas-almarda':'perfil de dunas y trazado visible','rio-palancia':'cauce, márgenes y puentes documentados'
};
const rows=inv.places.map(p=>({
 number:p.number,group:p.number<=21?'Sagunto':p.number<=30?'Puerto':p.number<=34?'Costa':'Paisajes',
 id:p.id,model:modelId(p.id),lowModel:Boolean(low.has(modelId(p.id))),
 ownVisitSilhouette:p.id===modelId(p.id)&&low.has(p.id),
 registeredFootprints:Array.isArray(inv.records[p.id].footprints)?inv.records[p.id].footprints.length:Number(Boolean(inv.records[p.id].footprint)),
 priority:['santa-maria','berenguer','theatre'].includes(p.id)?'piloto':'catálogo',
 visualTarget:known[p.id]||'huella, cubierta y silueta documentadas'
}));
const report={method:'Active registry and overview builders. A shared model is not independent geometric validation of every visit.',visits:rows.length,modelIds:[...new Set(rows.map(r=>r.model))].length,overviewModelIds:[...low.keys()].sort(),visitsMappedToAnOverview:rows.filter(r=>r.lowModel).map(r=>r.id),rows};
console.log(JSON.stringify(report,null,2));
