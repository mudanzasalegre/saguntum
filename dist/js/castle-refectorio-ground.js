import {columns,rows,northwest,southeast,centralElevations} from './castle-refectorio-dem.js';
import {centralBounds,towerFocus,refectorioWall} from './castle-refectorio-plan.js';
import {polygonDistance} from './urban-surface.js';

export function createCentralGround(project,heightAt){
 const grid=centralElevations(),nw=project(...northwest),se=project(...southeast);
 const polygon=centralBounds.map(ll=>project(...ll)),margin=5;
 const xs=polygon.map(p=>p.x),zs=polygon.map(p=>p.z);
 const bounds={minX:Math.min(...xs)-margin,maxX:Math.max(...xs)+margin,minZ:Math.min(...zs)-margin,maxZ:Math.max(...zs)+margin};
 function sample(x,z){
  const u=Math.max(0,Math.min(columns-1,(x-nw.x)*(columns-1)/(se.x-nw.x)));
  const v=Math.max(0,Math.min(rows-1,(z-nw.z)*(rows-1)/(se.z-nw.z)));
  const i=Math.min(columns-2,Math.floor(u)),j=Math.min(rows-2,Math.floor(v)),k=j*columns+i;
  const a=grid[k]+(grid[k+1]-grid[k])*(u-i),b=grid[k+columns]+(grid[k+columns+1]-grid[k+columns])*(u-i);
  return (a+(b-a)*(v-j))*.1;
 }
 const points=[towerFocus,refectorioWall[0],refectorioWall[3],[-.27825,39.67572],[-.27836,39.67562]].map(ll=>project(...ll));
 const diffs=points.map(p=>heightAt(p.x,p.z)-sample(p.x,p.z)).sort((a,b)=>a-b);
 const datum=Math.abs(diffs[2])>25?diffs[2]:0;
 // Preserve the final triangular surface when a second consumer receives it.
 const sampled=points.filter(p=>Math.abs(heightAt(p.x,p.z)-sample(p.x,p.z)-datum)<.32).length>=4;
 function grade(x,z,h){
  if(sampled||x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ)return h;
  const d=polygonDistance(x,z,polygon);
  if(d>=margin)return h;
  const y=sample(x,z)+datum,allowance=d*d/(margin-d);
  return Math.min(y+allowance,Math.max(y-allowance,h));
 }
 return {bounds,grade};
}
