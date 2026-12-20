import {seaAreas} from './puerto-mar-data.js';
import {channelBed,waterReaches} from './channel-bed.js';
import {createLandscapeWaterMask,createLandscapeEnvironment} from './landscape-environment.js';
import {portPier} from './coast-pier.js';
import {createPantalanContext} from './pantalan-context.js';
import {applyCoastContextRoads} from './coast.js';
import {inPortBounds} from './port.js';

// The shore-field follows real shoreline, not the circular limit of the view.
// The two points at the abutment are the same ones retained by coast-water.
// A walkway above the sea should never paint a kilometre of shallow seabed.
export function portWater(coastlines){
 const roads=new Map(coastlines.map(q=>[q.id,q.coordinates])),coastline=[];
 for(const id of ['4787623','4787626','4787594','160266761','158772875']){
   const points=roads.get(id);
   if(!points)continue;
   let pier=false;
   for(const p of points){
     if(id==='4787626'&&p[0]===-.2060152&&p[1]===39.652225)pier=false;
     if(!pier)coastline.push(p);
     if(id==='4787626'&&p[0]===-.2060287&&p[1]===39.6521423)pier=true;
   }
 }
 return {region:'puerto',coastline,surfaces:seaAreas};
}

export function portEdge({project,records,heightAt,geo,contextData}){
 const water=portWater(geo.coastlines);
 const mask=createLandscapeWaterMask(water,project);
 const pier=portPier({project,records,heightAt,inside:inPortBounds});
 const skip=new Set(contextData.excludedRoadIds||[]);
 const data=applyCoastContextRoads(geo,contextData);
 return {
   roads:data.roads.filter(r=>r.contextRemainder||!skip.has(String(r.osmId||r.id))),
   pier,mask,
   attach(terrain,heritage,mobile,reduced){
     const seabed=channelBed(terrain.mesh.geometry,waterReaches(mask.surfaces));
     const context=createPantalanContext({contextData,project,heightAt:terrain.meshHeightAt});
     for(const id of [...pier.exclude,...context.excludedBuildingIds])heritage.excludedIds.add(String(id));
     heritage.exclusions.push(...pier.exclusions,...context.exclusions);
     heritage.vegetationExclusions.push(...context.vegetationExclusions||[]);
     heritage.group.add(pier.group);
     const sea=createLandscapeEnvironment({data:water,project,mask,mobile,reduced});
     sea.stats.bed=seabed;
     sea.stats.pierStations=pier.stations;
     sea.access=context;
     return sea;
   }
 };
}
