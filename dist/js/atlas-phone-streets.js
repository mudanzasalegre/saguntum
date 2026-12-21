// Distant architecture uses the original metre grid and the same layer and
// lifetime as its visit. A paired site has a single drawing, with both markers.
import * as T from 'three';
import {overviewModels} from './territory-heritage-overview.js';
import {townOverview} from './atlas-castle-overview.js';
import {townParcels} from './atlas-phone-parcels.js';
import {boundedMap} from './atlas-render-policy.js';
import {townCuts,dianaCourt} from './atlas-phone-cuts.js';
import {excavationCorners,excavationSoil} from './excavation.js';
import {createForumPlazaGround} from './forum-plaza-ground.js';

// Remove ground only when the corresponding compact site really arrived.
// The indoor sites keep their roofs and the native visits own their own cuts.
export function streetExcavations(baked){
 const cuts=Object.entries(townCuts).flatMap(([id,windows])=>baked.has(id)?windows:[]);
 const exclusions=cuts.map(cut=>excavationCorners(cut).map(({x,z})=>({x,z})));
 function seal(group,ground){
  // The compact grid is quantized to 25 mm. Close the floor and sides behind
  // its masonry so a seam never exposes the sky beneath the terrain.
  for(const cut of cuts)group.add(excavationSoil(cut,ground));
 }
 return {cuts,exclusions,seal};
}

export async function phoneStreets({sites,records,area,project,heightAt,glorieta,include,read=townOverview}){
 const places=sites.filter(({id})=>id!=='castle'&&!include(id)).map(({id,coordinate})=>{
  const [lon,lat]=coordinate;
  return {id,lon,lat,...project(lon,lat)};
 });
 const baked=new Map(),parts=new Set(),models=new Set(),gardens=[],group=new T.Group();
 group.name='Arquitectura urbana · vistas de conjunto';
 const paving=places.some(p=>['santa-maria','calvario','plaza-mayor','circo','forum-plaza','museo','berenguer'].includes(p.id))
  ?import('./atlas-phone-paving.js').then(async m=>({add:m.addPhonePaving,plant:m.addCircusTrees,data:await m.pavingOutlines()}))
    .catch(e=>{console.warn(e.message);return null;}):null;
 const loads=places.filter(p=>townParcels[p.id]);
 const data=await boundedMap(loads,4,p=>read(p.id,records[p.id]?.name||p.id));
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
 // The wall and forecourt have their own group, outside the palace model.
 const court=baked.has('diana')?dianaCourt:null;
 let square;
 if(places.some(p=>p.id==='glorieta')){
  const {createGlorietaSpace}=await import('./glorieta.js');
  square=createGlorietaSpace({layout:glorieta,project,heightAt});
  group.add(square.group);models.add('glorieta');
  gardens.push(glorieta.perimeter.map(ll=>project(...ll)));
 }
 const forum=baked.has('forum-plaza')?createForumPlazaGround({project,heightAt}):null;
 const pavements=await paving;
 const circus=baked.has('circo')?pavements?.data.circo:null;
 const streetMasks=['circo','forum-plaza'].flatMap(id=>baked.has(id)?pavements?.data[id]?.streetMasks||[]:[])
  .map(ring=>ring.map(ll=>project(...ll)));
 return {group,models,parts,gardens,baked,square,paving:pavements,circus,streetMasks,forum,court,excavations:streetExcavations(baked)};
}
