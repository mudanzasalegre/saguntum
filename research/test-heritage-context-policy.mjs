import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contextFamily,eligibleMaterial,metricUV,fallbackPixels} from '../dist/js/heritage-context-policy.js';
test('only reviewed context surfaces are eligible',()=>{
  assert.equal(contextFamily('Caserío · caserio-este · plaster','plaster'),'context_plaster');
  assert.equal(contextFamily('Glorieta · caserio · roof','roof'),'context_roof');
  assert.equal(contextFamily('Azoteas'),'context_roof');
  assert.equal(contextFamily('Cornisas'),'context_plaster');
  assert.equal(contextFamily('Castillo · piedra','stone'),null);
  assert.equal(contextFamily('Caserío · caserio-este · glass','glass'),null);
  assert.equal(contextFamily('Glorieta · calles · stone','stone'),null);
  assert.equal(contextFamily('Caserío · caserio-este · plaster','iron'),null);
});
test('existing photographs and special materials are retained',()=>{
  const base={vertexColors:true,metalness:0};
  assert.ok(eligibleMaterial(base));
  for(const x of [{map:{}},{normalMap:{}},{transparent:true},{metalness:.4},{opacity:.5},{vertexColors:false}])assert.equal(eligibleMaterial({...base,...x}),false);
});
test('metric UV uses actual surface orientation',()=>{
  assert.deepEqual(metricUV(6,4,2,0,0,1,2),[3,2]);
  assert.deepEqual(metricUV(6,4,2,0,1,0,2),[3,1]);
  assert.deepEqual(metricUV(6,4,2,1,0,0,2),[1,2]);
});
test('deterministic opaque neutral fallback maps',()=>{
  const a=fallbackPixels(),b=fallbackPixels();
  assert.deepEqual(a,b);assert.equal(a.color.length,64*64*4);
  assert.ok(a.color.every((v,i)=>i%4!==3||v===255));
  assert.ok(new Set(a.color).size>5);
});
