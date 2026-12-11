import assert from 'node:assert/strict';
import {addCastell38Facade,CASTELL_38_ID} from '../../dist/js/sagunto-castell38-facade.js';
for(const sign of [-1,1]){
 const quads=[],batch={quad:(...q)=>quads.push(q),triangle:()=>{}};
 const p={id:CASTELL_38_ID,a:{x:0,z:-2.3*sign},c:{x:0,z:2.3*sign},nx:1,nz:0,eave:5.25,ground:()=>0,length:4.6};
 assert.equal(addCastell38Facade(batch,{...p,id:'unrelated'}),false);
 assert.equal(addCastell38Facade(batch,{...p,nx:-1}),false);
 assert.equal(quads.length,0);
 assert.equal(addCastell38Facade(batch,p),true);
 const inner=quads.filter(q=>['#605545','#554b3d'].includes(q.at(-1)));
 assert.equal(inner.length,3);
 for(const q of inner)for(const [x,y,z] of q.slice(1,5)){
  assert.equal(q[0],'stone');assert.equal(x,.037);
  assert.ok(y>=1.38&&y<=1.58);assert.ok(z<-.65&&z>-.69);
 }
 const test=(yy,zz)=>quads.filter(([kind,...rest])=>{
  const q=rest.slice(0,4);
  return kind==='stone'&&q.every(v=>v[0]===.054)&&
   yy>Math.min(...q.map(v=>v[1]))&&yy<Math.max(...q.map(v=>v[1]))&&
   zz>Math.min(...q.map(v=>v[2]))&&zz<Math.max(...q.map(v=>v[2]));
 });
 assert.equal(test(1.46,-.667).length,0);
 assert.ok(test(1.46,-.710).length>0);
 assert.ok(test(1.46,.667).length>0);
 const plaque=quads.filter(q=>q.at(-1)==='#776448');
 assert.equal(plaque.length,12);
 const centroid=q=>q.slice(1,5).reduce((a,p)=>a+p[2],0)/4;
 assert.ok(plaque.slice(0,5).every(q=>centroid(q)>0));
 assert.ok(plaque.slice(5).every(q=>centroid(q)<0));
}
console.log('Recess correct on viewer right with either tangent ordering; flat on opposite jamb. Other monument IDs untouched.');
