import {withObreroOverview} from './puerto-jesus-obrero-tower.js';
import {applyCendoya49TowerFinish} from './puerto-cendoya49-worker-tower-finish.js';
import {applyArenal45Plaster} from './puerto-arenal45-worker-plaster.js';
import {applyArenal47Plaster} from './puerto-arenal47-worker-plaster.js';
import {applyPalancia11Finish} from './puerto-palancia11-worker-finish.js';
import {applyLlorente126Finish} from './puerto-llorente126-worker-finish.js';
import {BufferAttribute,BufferGeometry} from '../assets/vendor/three.core.js';
import {terrainSampler} from './territory-coordinates.js';
import {aerialGeometry,aerialBatches} from './territory-building-aerial.js';
import {extendTile,contextAerial} from './territory-adjoining.js';
import {buildingFabric} from './territory-building-roof.js';
import {buildBuildingBatch} from './territory-building-geometry.js';

let heightAt;
const sourceTiles=new Map();let retained=new Set();
function trimSources(){
 for(const key of sourceTiles.keys()){
  if(sourceTiles.size<=58)break;
  if(!retained.has(key))sourceTiles.delete(key);
 }
}
function postGeometry(key,result,finish=null){
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new BufferAttribute(result.position,3));
  geometry.setIndex(new BufferAttribute(result.index,1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  result.vertexNormals=geometry.attributes.normal.array;
  result.sphere=[...geometry.boundingSphere.center.toArray(),geometry.boundingSphere.radius];
  if(finish)result=finish(result);
  self.postMessage({key,result},[result.position.buffer,result.vertexNormals.buffer,result.color.buffer,result.uv.buffer,result.archMetric.buffer,result.archData.buffer,result.index.buffer]);
}
self.onmessage=async ({data:m})=>{
  if(m.retain){retained=new Set(m.retain);trimSources();return;}
  if(m.grids){
    heightAt=terrainSampler(m.grids);return;
  }
  try{
    if(m.selected){
      const buildings=[],profiles=[];
      for(const [sector,ids] of m.selected){
        const available=sourceTiles.get(sector);if(!available)continue;
        for(const id of ids){
          const source=available.get(id);if(source?.profile){buildings.push(source.b);profiles.push(source.profile);}
        }
      }
      const options={fine:true},result=buildBuildingBatch(buildings,profiles,heightAt,options);
      postGeometry(m.key,result,r=>applyCendoya49TowerFinish(applyArenal47Plaster(applyArenal45Plaster(applyLlorente126Finish(applyPalancia11Finish(r,buildings,profiles,options),buildings,profiles,options),buildings,profiles,options),buildings,profiles,options),buildings,profiles,options));return;
    }
    const res=m.url.endsWith('/adjoining.bin')?null:await fetch(m.url);
    if(res&&!res.ok)throw Error(String(res.status));
    if(m.key.startsWith('aerial-')){
      const result=await aerialGeometry(res,heightAt,m.key);
      if(m.key==='aerial-municipio'){
        try{result.push(...aerialBatches(await contextAerial(),heightAt,.1));}
        catch(error){console.warn('Contexto aéreo limítrofe',error);}
      }
      self.postMessage({key:m.key,result},result.flatMap(g=>[g.position.buffer,g.normal.buffer,g.color.buffer,g.index.buffer]));
      return;
    }
    const [source,original]=res?await Promise.all([res.json(),m.key==='overview'?null:buildingFabric(m.key,m.url)]):[];
    const tile=await extendTile(m.key,source?{buildings:source.buildings,profiles:original}:null);
    const {profiles}=tile;
    if(m.key!=='overview'){
      sourceTiles.set(m.key,new Map(tile.buildings.map((b,i)=>[b.id,{b,profile:profiles?.[i]}])));
      trimSources();
    }
    const options={overview:m.key==='overview'},result=buildBuildingBatch(options.overview?withObreroOverview(tile.buildings):tile.buildings,profiles,heightAt,options);
    postGeometry(m.key,result,r=>applyCendoya49TowerFinish(applyArenal47Plaster(applyArenal45Plaster(applyLlorente126Finish(applyPalancia11Finish(r,tile.buildings,profiles,options),tile.buildings,profiles,options),tile.buildings,profiles,options),tile.buildings,profiles,options),tile.buildings,profiles,options));
  }catch(e){self.postMessage({key:m.key,error:String(e)});}
};
