import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_MUSEUM as M,PRE_REFORM_MUSEUM_FRONT as F,createPreReformTheatreMuseum,museumFrontFrame,legacyMuseumForecourt} from '../../dist/js/theatre-pre-reform-museum.js';
const {width,point:P,normal}=museumFrontFrame();
const group=createPreReformTheatreMuseum();group.updateMatrixWorld(true);
const face=group.getObjectByName('Antiguo museo · fachada corta de sillería con huecos'),
      depth=group.getObjectByName('Antiguo museo · trasdós sin interior recreado'),
      terrace=group.getObjectByName('Antiguo museo · terraza elevada en el frente'),
      frames=group.getObjectByName('Antiguo museo · recercos altos conservados en la fotografía'),
      rail=group.getObjectByName('Antiguo museo · baranda frontal de la terraza, imagen de archivo');
assert(group.userData.noHistoricalInterior&&group.userData.exactElevation===false&&width>12&&width<13&&face&&depth&&terrace&&rail&&frames);
const locate=(u,y,v=4)=>new T.Raycaster(new T.Vector3(...P(u,y,v)),new T.Vector3(...normal).negate()).intersectObjects([face,depth])[0];
assert.equal(locate(F.door.at*width,M.approximateBase+F.door.height*.52)?.object,depth);
for(const s of F.slits){
 const sill=M.approximateRoof-F.slotDrop-F.slotHeight;
 assert.equal(locate(s*width,sill+F.slotHeight*.5)?.object,depth);
 assert.equal(locate(s*width,sill-.22)?.object,face,'Do not carve a window into the filled panel');
 const ray=new T.Raycaster(new T.Vector3(...P(s*width-F.slotWidth*.5-.05,sill-.22,4)),new T.Vector3(...normal).negate());
 assert(ray.intersectObject(frames)[0],'Each filled panel has an actual stone reveal');
}
for(const s of [.09,.3,.74,.92])assert.equal(locate(s*width,M.approximateBase+1.6)?.object,face);
for(const s of [.04,.21,.53,.74,.96]){
 const [x,y,z]=P(s*width,M.approximateBase+1.8,F.terraceDepth*.52),
  hit=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,-1,0)).intersectObject(terrace)[0];
 assert(hit&&Math.abs(hit.point.y-M.approximateBase)<.00001);
}
assert.equal(group.children.length,12);
const q=P(width*.52,M.approximateBase,2.1),mid=legacyMuseumForecourt(q[0],q[2],M.approximateBase-.18);
assert(Math.abs(mid-(M.approximateBase-F.retainingDrop+.13))<.00001);
for(const [u,v]of [[width*.4,-.01],[width*.52,9.91],[-4,3],[width+4,3]]){
 const q=P(u,0,v);assert.equal(legacyMuseumForecourt(q[0],q[2],75),75);
}
console.log(JSON.stringify({pass:true,wholeFacadeWidth:width,displaySlits:F.slits.length,terraceProbes:5,drawMeshes:group.children.length,historicalInterior:false}));
