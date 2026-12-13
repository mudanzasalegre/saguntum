import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {editorialSceneFrame} from '../../dist/js/editorial-visibility.js';
import {createPreReformTheatre} from '../../dist/js/theatre-pre-reform-assembly.js';
import {museumFrontFrame,PRE_REFORM_MUSEUM,PRE_REFORM_MUSEUM_FRONT} from '../../dist/js/theatre-pre-reform-museum.js';

const project=(lon,lat)=>({x:(lon+.278)*85200,z:(39.677-lat)*111100});
const old=createPreReformTheatre({project,heightAt:()=>76});
const before=old.museumFacadeView(),f=museumFrontFrame(),near=PRE_REFORM_MUSEUM.approximateBase,top=PRE_REFORM_MUSEUM.approximateRoof;
const {terraceDepth,retainingDrop,railHeight}=PRE_REFORM_MUSEUM_FRONT;
const corners=[0,f.width].flatMap(u=>[[u,near-retainingDrop,terraceDepth],[u,near+railHeight,terraceDepth],[u,top,0]].map(p=>old.sheet.localToWorld(new T.Vector3(...f.point(...p)))));
const local=p=>old.sheet.worldToLocal(p.clone()).toArray().map(x=>+x.toFixed(5));
assert.deepEqual(local(before.eye),[11,-6.7,-38.5]);
assert.deepEqual(local(before.target),[-8.5,-8,-36.5]);
const reports=[];
for(const [width,height] of [[320,568],[390,704],[768,1024],[820,430],[920,642],[1440,810]]){
 for(const collapsed of [false,true]){
  const frame=editorialSceneFrame(width,height,{place:'theatre',collapsed});
  const after=old.museumFacadeView({width,height,frame});
  assert(after.target.distanceTo(before.target)<1e-8);
  assert(after.fov>=48&&after.fov<=82);assert.equal(after.physicalAccess,false);
  assert(after.eye.distanceTo(after.target)<=1.80001*before.eye.distanceTo(before.target));
  const clipped=pose=>{
   const c=new T.PerspectiveCamera(pose.fov,width/height,.12,25000);
   c.setViewOffset(width,height,frame.offsetX,frame.offsetY,width,height);
   c.position.copy(pose.eye);c.lookAt(pose.target);c.updateMatrixWorld(true);
   const xPad=Math.min(14,frame.width*.04),yPad=Math.min(12,frame.height*.06);
   return corners.filter(p=>{
    const v=p.clone().project(c),x=(v.x+1)*width/2,y=(1-v.y)*height/2;
    return v.z<-1||v.z>1||x<frame.left+xPad-1e-5||x>frame.right-xPad+1e-5||
     y<frame.top+yPad-1e-5||y>frame.bottom-yPad+1e-5;
   }).length;
  };
  const failedBefore=clipped(before);
  assert.equal(clipped(after),0);
  if(!failedBefore)assert.equal(after.eye.distanceTo(before.eye),0,'Do not zoom out a frame that already fits');
  reports.push({width,height,collapsed,clippedBefore:failedBefore,clippedAfter:0,fov:+after.fov.toFixed(2),ratio:+(after.eye.distanceTo(after.target)/before.eye.distanceTo(before.target)).toFixed(3)});
 }
}
assert(reports.find(r=>r.width===390&&!r.collapsed).clippedBefore>0);
assert.deepEqual(old.museumFacadeView().eye.toArray(),before.eye.toArray());
console.log(JSON.stringify(reports,null,2));
