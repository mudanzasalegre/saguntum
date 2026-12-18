// Geometry invariants in the current branch; do not lower accuracy to satisfy v49 snapshots.
import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_STAGE as s,createPreReformTheatreStage} from '../../dist/js/theatre-pre-reform.js';
import {PRE_REFORM_PORTAL_FRONTS as fronts,LEGACY_EAST_OUTER_CROWN,LEGACY_EAST_INNER_CROWN,LEGACY_WEST_FRONT_PROFILE,createPreReformTheatrePortals} from '../../dist/js/theatre-pre-reform-portals.js';
import {preReformAtlasGround} from '../../dist/js/theatre-pre-reform-atlas-ground.js';
const stage=createPreReformTheatreStage();stage.updateMatrixWorld(true);
const deck=stage.children.find(m=>m.userData.component==='tablero de hormigón de 1970');
const down=(x,z)=>new T.Raycaster(new T.Vector3(x,21,z),new T.Vector3(0,-1,0));
let deckRays=0;
for(let i=0;i<18;i++)for(let j=0;j<7;j++){
 const h=down(-17+i*2,-10.15-j*1.17).intersectObject(deck);
 assert(h.length>0&&Math.abs(h[0].point.y-s.deckY)<1e-5);deckRays++;
}
assert.equal(s.construction,1970);assert.equal(s.removal,1990);assert.equal(stage.userData.foundationsExposed,false);
const stair=s.stairs;
assert.equal(stair.treads,5);
for(let i=0;i<stair.treads;i++){
 const hit=down(.5,stair.front-(i+.5)*(stair.front-stair.back)/stair.treads).intersectObject(stage);
 assert(hit.length&&Math.abs(hit[0].point.y-(i+1)*s.deckY/stair.treads)<1e-5);
}
const portals=createPreReformTheatrePortals();portals.updateMatrixWorld(true);
const bodies=portals.children.filter(m=>m.userData.scope==='portal-elevation-prototype');
const profiles=[LEGACY_EAST_OUTER_CROWN,LEGACY_EAST_INNER_CROWN,LEGACY_WEST_FRONT_PROFILE];assert.equal(bodies.length,fronts.length);
for(const [i,p] of fronts.entries()){
 const ray=(x,y)=>new T.Raycaster(new T.Vector3(x,y,-14),new T.Vector3(0,0,1)).intersectObject(bodies[i]).length>0;
 assert(!ray(p.x,p.sill+.25));assert(!ray(p.x,p.head-.15));assert(!ray(p.x-p.clearWidth*.35,p.spring+.05));
 assert(ray(p.x,p.head+.15));assert(ray(p.x-p.clearWidth*.51,p.spring-.25));assert(ray(p.x+p.clearWidth*.51,p.spring-.25));
 const profile=profiles[i],k=profile.findIndex(([x])=>x>p.x),[x0,h0]=profile[k-1],[x1,h1]=profile[k],h=h0+(p.x-x0)/(x1-x0)*(h1-h0);
 assert(ray(p.x,h-.15));assert(!ray(p.x,h+.15));assert.equal(bodies[i].userData.physicalAccess,false);
}
const mesh=new T.PlaneGeometry(200,190,101,95);mesh.rotateX(-Math.PI/2);
const positions=mesh.attributes.position.array.slice(),indices=mesh.index.array.slice();
const terrain=new T.Mesh(mesh,new T.MeshStandardMaterial()),parent=new T.Group();parent.add(terrain);
const sheet=new T.Group();sheet.position.set(1e4,0,0); // isolated ground invariant; no museum pavement in this fixture
const ground=preReformAtlasGround(terrain,{root:new T.Group(),sheet,surfaceHeight:(x,z,y)=>x*x+z*z<40**2?y-2:y});
assert.equal(ground.counts.far+ground.counts.near,indices.length/3);
ground.setEnabled(true);
assert.notEqual(terrain.geometry,mesh);assert(ground.patch.visible);assert.equal(down(0,0).intersectObject(terrain).length,0);
assert(Math.abs(down(0,0).intersectObject(ground.patch)[0].point.y+2)<1e-4);
assert(down(80,0).intersectObject(terrain).length>0);assert(!down(80,0).intersectObject(ground.patch).length);
ground.setEnabled(false);assert(!ground.patch.visible);assert.equal(terrain.geometry,mesh);assert.deepEqual(mesh.attributes.position.array,positions);assert.deepEqual(mesh.index.array,indices);
ground.dispose();assert.equal(parent.children.length,1);
console.log(JSON.stringify({deckRays,stairs:stair.treads,portalChecks:8*fronts.length,modernTerrainRestored:true,foundationsExposed:false}));
