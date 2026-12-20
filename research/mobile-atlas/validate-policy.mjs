import assert from 'node:assert/strict';
import {atlasProfile,contextAttempts,nextAtlasRatio,textureDimensions,boundedMap,compatibilityUrl} from '../../dist/js/atlas-render-policy.js';
for(const device of [{width:375,height:812,dpr:3,coarse:true,threads:6},{width:1024,height:1366,dpr:2,coarse:true},{width:1366,height:1024,dpr:2,coarse:true},{width:360,height:800,dpr:3,coarse:true,memory:2,maxTextureSize:2048},{width:1920,height:1080,dpr:1}])for(const safe of [false,true]){
 const p=atlasProfile({...device,safe});assert(p.initialRatio<=p.ceiling);assert(p.ceiling**2*device.width*device.height<=p.maxPixels+1);assert(p.textureSize<=(device.maxTextureSize||4096));assert(p.minRatio<=p.initialRatio);assert.equal(contextAttempts(p.mobile,safe)[0].antialias,!p.mobile&&!safe);assert(nextAtlasRatio(p,p.initialRatio,15,0)<=p.initialRatio);assert(nextAtlasRatio(p,p.initialRatio,60,3)<=p.ceiling);
}
assert.equal(atlasProfile({width:1366,height:1024,coarse:true}).mobile,true);
const safari={width:375,height:664,dpr:3,coarse:true,threads:4,memory:null};
assert.equal(atlasProfile(safari).ceiling,3);
assert.equal(atlasProfile({...safari,width:664,height:375}).ceiling,3);
assert.equal(atlasProfile({...safari,safe:true}).ceiling,2);
assert.equal(atlasProfile({...safari,width:768,height:954,dpr:2}).ceiling,2);
assert(atlasProfile({...safari,width:1024,height:1366,dpr:2}).ceiling<2);
assert(atlasProfile({...safari,memory:2}).ceiling<3);
assert.deepEqual(textureDimensions(4096,2048,1024),[1024,512]);assert.deepEqual(textureDimensions(512,512,4096),[512,512]);assert.equal(contextAttempts(true,false).length,1);assert.equal(contextAttempts(false,false).length,2);
let active=0,peak=0;const mapped=await boundedMap([3,2,1,0,4],2,async n=>{active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,n));active--;return n*2;});assert.deepEqual(mapped,[6,4,2,0,8]);assert(peak<=2);await assert.rejects(boundedMap([1,2,3],2,async n=>{if(n===2)throw Error('test');return n;}));
assert.equal(compatibilityUrl('https://example.org/?vista=plano&atlas3d=seguro#castle/almenara'),'https://example.org/#simulador/castle/almenara');assert.equal(compatibilityUrl('https://example.org/#atlas'),'https://example.org/#simulador');assert.equal(compatibilityUrl('https://example.org/#circo/circo-historica'),'https://example.org/#simulador/circo/circo-historica');
console.log('PASS: 10 profile cases, budget, antialias, textures, adaptive ratio, bounded concurrency, fallback links.');
