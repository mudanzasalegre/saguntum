import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {createPlazaMayorContext}=await import('../../../dist/js/plaza-mayor-context.js');
const {project:projectUtm}=await import('../../../dist/js/territory-coordinates.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const contextData=JSON.parse(fs.readFileSync('dist/assets/data/plaza-mayor-context.json','utf8'));
const projectAtlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const expected=[[-.2786082,39.6794738],[-.2786714,39.6793789],[-.2786667,39.6792914],[-.2786191,39.6793749]];
const interior=[-.278645,39.679366];
function verify(project,label){
 const origin=project(...contextData.coordinate),h=(x,z)=>49+(x-origin.x)*.04+(z-origin.z)*.068+.038*Math.cos((x-origin.x)*.4);
 const model=createPlazaMayorContext({contextData,project,heightAt:h});
 model.group.updateMatrixWorld(true);
 const by=(suffix)=>model.group.getObjectByName('Pavimento · pavimento · '+suffix);
 const paint=by('paint'),floor=by('setts')||by('paving');assert(floor&&paint);
 assert(paint.visible&&!paint.castShadow&&paint.receiveShadow);
 assert(paint.material.map&&paint.material.vertexColors);
 assert.equal(paint.userData.materialKind,'paint');
 const pos=paint.geometry.getAttribute('position'),box=paint.geometry.boundingBox;
 const down=new T.Vector3(0,-1,0),ray=(x,z,o)=>new T.Raycaster(new T.Vector3(x,110,z),down).intersectObject(o,false);
 let min=Infinity,max=-Infinity,area=0;
 for(let i=0;i<pos.count;i+=3){
  const [a,b,c]=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,i+j));
  const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;
  const g=ray(x,z,floor)[0],p=ray(x,z,paint)[0];assert(g&&p,'Every paint triangle has its supporting pavement');
  const diff=p.point.y-g.point.y;min=Math.min(min,diff);max=Math.max(max,diff);
  area+=Math.abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z))*.5;
 }
 assert(min>.0087&&max<.0093,'The registered paint stays flush within centimetre tolerance');
 assert(area>5&&area<8.5);
 assert(box.max.z-box.min.z>19&&box.max.z-box.min.z<23);
 for(const p of expected){
  const {x,z}=project(...p);assert(ray(x,z,paint)[0],'Each orthographic control point stays on the loop');
 }
 const {x,z}=project(...interior);assert(ray(x,z,floor)[0]&&!ray(x,z,paint)[0],'The centre is pavement, not a solid yellow island');
 assert(model.qa.groundSamples.some(p=>p.kind==='area')&&model.plan.components.some(x=>x.id==='plaza-pavimento-0'));
 const old=paint.geometry;model.bindGround((x,z)=>h(x,z)+3);
 assert(by('paint').geometry!==old);
 assert(Math.abs(ray(x,z,by('setts')||by('paving'))[0].point.y-ray(x,z,floor)[0].point.y-3)<.00015);
 model.dispose();
 return {label,triangles:pos.count/3,areaM2:area,liftM:[min,max],spanM:box.max.z-box.min.z};
}
console.log(JSON.stringify({pass:true,checks:[verify(projectAtlas,'Atlas local'),verify(projectUtm,'Territory UTM')]}));
