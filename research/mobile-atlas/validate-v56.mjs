import assert from 'node:assert/strict';
import {atlasEngine,atlasLink,atlasRecoveryLink,progressiveRoute} from '../../dist/js/atlas-render-policy.js';
import {atlasContextFiles,deferredContextNames,loadAtlasStartup,loadRegionContexts} from '../../dist/js/atlas-context-loader.js';
for(const hash of ['#atlas','#castle/almenara','#circo/circo-historica','#forum-plaza/forum-plaza-accesos','#horno','#palancia']){
 const u='https://example.org/'+hash,s=atlasRecoveryLink(u),p=atlasRecoveryLink(s);assert.equal(new URL(s).hash,hash);assert.equal(new URL(s).searchParams.get('atlas3d'),'seguro');assert.equal(atlasEngine(p),'progressive');assert.equal(new URL(p).hash,hash);assert.equal(atlasLink(p,'auto'),u);
}
assert.equal(atlasEngine('https://example.org/?atlas3d=progresivo#simulador/castle/almenara'),'simulator');
assert.deepEqual(progressiveRoute('#castle/almenara'),{id:'castle',stop:'almenara',region:null});
assert.deepEqual(progressiveRoute('#circo/circo-historica'),{id:'circo',stop:'circo-historica',region:null});
assert.deepEqual(progressiveRoute('#puerto'),{id:null,stop:null,region:'puerto'});
assert.equal(deferredContextNames.size,24);
const files=['regional','castle-visit','santa-maria-context','castle-plan','horno-context','grau-context','historic-context'],requested=[];
const load=async names=>{requested.push(...names);return names.map(name=>({name}));};
const data=await loadAtlasStartup(files,load);assert.deepEqual(requested,['regional','castle-visit','castle-plan','historic-context']);assert.equal(data[2],undefined);assert.equal(data[6].name,'historic-context');
for(const [region,names] of Object.entries(atlasContextFiles)){requested.length=0;const v=await loadRegionContexts(region,load);assert.deepEqual(requested,names);assert.deepEqual(Object.keys(v),names);}
assert.deepEqual(await loadRegionContexts('palancia',load),{});await assert.rejects(loadRegionContexts('sagunto',async()=>[]));
console.log('PASS: v56 deep links, engine transitions, regional context load and isolation.');
