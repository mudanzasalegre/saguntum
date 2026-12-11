import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_PORTAL_FRONTS,createPreReformTheatrePortals} from '../../dist/js/theatre-pre-reform-portals.js';
const g=createPreReformTheatrePortals();g.updateMatrixWorld(true);
for(const [i,p]of PRE_REFORM_PORTAL_FRONTS.entries()){
 const m=g.children[i];const ray=(x,y)=>new T.Raycaster(new T.Vector3(x,y,-14),new T.Vector3(0,0,1)).intersectObject(m).length>0;
 assert(!ray(p.x,p.sill+.25));assert(!ray(p.x,p.head-.15));
 assert(!ray(p.x-p.clearWidth*.35,p.spring+.05));
 assert(ray(p.x,p.head+.15));assert(ray(p.x-p.clearWidth*.51,p.spring-.25));
 assert(ray(p.x+p.clearWidth*.51,p.spring-.25));assert(!ray(p.x,p.crown+.1));
}
console.log(JSON.stringify({pass:true,components:g.children.length,probes:7*g.children.length,scope:'approximate C-elevation shell with real through openings only'}))
