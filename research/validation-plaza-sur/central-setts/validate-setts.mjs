import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const {createPlazaMayorContext}=await import('../../../dist/js/plaza-mayor-context.js');
globalThis.document={createElement(){
 const marks=[],ctx=new Proxy({},{get:(o,k)=>o[k]??((...args)=>{if(k==='fill')marks.push(o.fillStyle);}),set:(o,k,v)=>(o[k]=v,true)});
 return {width:256,height:256,getContext:()=>ctx,marks};
}};
const contextData=JSON.parse(fs.readFileSync('dist/assets/data/plaza-mayor-context.json','utf8'));
const model=createPlazaMayorContext({contextData,heightAt:(x,z)=>49+x*.014+z*.035});
const find=(name,g=model.group)=>g.getObjectByName(name);
const setts=find('Pavimento · pavimento · setts'),paint=find('Pavimento · pavimento · paint'),peixateria=find('Pavimento · peixateria · limestone');
assert(setts&&paint&&peixateria);
assert.equal(setts.userData.materialKind,'paving');
assert.equal(setts.material.map.image.width,384);
assert.equal(paint.material.map.image.width,384);
assert.equal(peixateria.material.map.image.width,384);
assert.equal(peixateria.userData.streetCourse,'limestone');
assert(peixateria.material.map.isDataTexture);
assert(setts.material.map.image.marks.length>110);
assert(new Set(setts.material.map.image.marks).size>90,'Independently varied grey stones');
assert(new Set(paint.material.map.image.marks).size>90,'Paint uses matching stone courses');
for(const mesh of [setts,paint]){
 assert(!mesh.castShadow&&mesh.receiveShadow);
 const p=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv;
 for(let i=0;i<p.count;i++){
  assert(Math.abs(uv.getX(i)-p.getX(i)/1.8)<.00001);
  assert(Math.abs(uv.getY(i)-p.getZ(i)/1.8)<.00001);
 }
}
let coverage=null;
if(process.argv[2]){
 const before=(await import(new URL('../../../dist/js/'+process.argv[2],import.meta.url))).createPlazaMayorContext({contextData,heightAt:(x,z)=>49+x*.014+z*.035});
 const previous=find('Pavimento · pavimento · paving',before.group),array=m=>m.geometry.attributes.position.array;
 assert(previous&&array(setts).length>30000);
 const triangleKeys=m=>{const a=array(m),out=[];for(let i=0;i<a.length;i+=9)out.push(a.slice(i,i+9).join(','));return out;};
 const h=l=>createHash('sha256').update(l.join('|')).digest('hex');
 const old=triangleKeys(previous),all=[...triangleKeys(setts),...(find('Pavimento · pavimento · paving')?triangleKeys(find('Pavimento · pavimento · paving')):[])];
 assert(h(old.sort())===h(all.sort()),'Only materials change, the entire paving vertex set is the same');
 assert.deepEqual(array(paint),array(find('Pavimento · pavimento · paint',before.group)));
 assert.deepEqual(array(peixateria),array(find('Pavimento · peixateria · paving',before.group)));
 assert.deepEqual(model.plan,before.plan);
 coverage=old.length;
}
console.log(JSON.stringify({pass:true,checkedPavementFaces:coverage,matchingPaintAndSettsUv:true,materialScope:'central polygon only',variants:new Set(setts.material.map.image.marks).size}));
model.dispose();
