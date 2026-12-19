// Distant architecture uses the original metre grid and the same layer and
// lifetime as its visit. A paired site has a single drawing, with both markers.
import * as T from 'three';
import {overviewModels} from './territory-heritage-overview.js';
import {townOverview} from './atlas-castle-overview.js';
import {townParcels} from './atlas-phone-parcels.js';
import {boundedMap} from './atlas-render-policy.js';

export async function phoneStreets({sites,records,area,project,heightAt,glorieta,include}){
 const places=sites.filter(({id})=>id!=='castle'&&!include(id)).map(({id,coordinate})=>{
  const [lon,lat]=coordinate;
  return {id,lon,lat,...project(lon,lat)};
 });
 const baked=new Map(),parts=new Set(),models=new Set(),gardens=[],group=new T.Group();
 group.name='Arquitectura urbana · vistas de conjunto';
 const paving=places.some(p=>['santa-maria','calvario','plaza-mayor'].includes(p.id))
  ?import('./atlas-phone-paving.js').then(async m=>({add:m.addPhonePaving,data:await m.pavingOutlines()}))
    .catch(e=>{console.warn(e.message);return null;}):null;
 const loads=places.filter(p=>townParcels[p.id]);
 const data=await boundedMap(loads,4,p=>townOverview(p.id,records[p.id]?.name||p.id));
 for(const [i,p] of loads.entries()){
  const model=data[i];
  if(!model)continue;
  baked.set(p.id,model);models.add(p.id);group.add(model.mesh);
  for(const id of townParcels[p.id])parts.add(id);
 }
 // The simulator provides the remaining envelopes and exact visual claims.
 // Its plaza-mayor key represents the church in the shared ensemble.
 const shells=overviewModels({places,records,area,project,heightAt});
 for(const [key,mesh] of shells){
  const id=key==='plaza-mayor'?'santa-maria':key;
  for(const part of mesh.userData.visualClaimIds||[])parts.add(part);
  if(baked.has(id)){
   mesh.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose();});
   continue;
  }
  if(!mesh.name)mesh.name=records[id]?.name||id;
  group.add(mesh);
  if(key==='pantalan'){models.add('pantalan-paseo');models.add('pantalan-maritimo');}
  else models.add(id);
 }
 if(models.has('berenguer'))models.add('diana');
 if(places.some(p=>p.id==='glorieta')){
  const {createGlorietaSquare}=await import('./glorieta-square.js');
  const {buildRomeu}=await import('./glorieta-romeu.js');
  const square=createGlorietaSquare({layout:glorieta,project,heightAt});
  const p=project(...glorieta.anchors.romeu),romeu=buildRomeu();
  romeu.position.set(p.x,heightAt(p.x,p.z)+.14,p.z);
  group.add(square.group,romeu);models.add('glorieta');
  gardens.push(glorieta.perimeter.map(ll=>project(...ll)));
 }
 return {group,models,parts,gardens,baked,paving:await paving};
}
