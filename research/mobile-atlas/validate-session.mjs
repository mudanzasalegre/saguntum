import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {atlasEngine,atlasLink,atlasRecoveryLink} from '../../dist/js/atlas-render-policy.js';
const source=(await fs.readFile(new URL('../../dist/js/render-session.js',import.meta.url),'utf8')).replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'');
function harness(href,entries={},phone=false){
 let current=new URL(href),now=0;const store=new Map(Object.entries(entries)),replaces=[],issues=[];
 const context={atlasEngine,atlasLink,atlasRecoveryLink,noteAtlasFailure:(...x)=>issues.push(x),URL,Date,console:{warn(){}},performance:{now:()=>now},window:{addEventListener(){}},sessionStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},location:{get href(){return current.href},get pathname(){return current.pathname},replace(v){current=new URL(v,current);replaces.push(current.href);},reload(){replaces.push(current.href);}},history:{state:null,replaceState(_,__,v){current=new URL(v,current);}}};
 if(phone){context.screen={};context.phoneScreen=()=>true;}
 const api=vm.runInNewContext(source+'\n({startRenderSession,startingBackend,markRendered,goToPlan,recoverAtlas3D,retry3D,chooseProgressiveAtlas,wantsPlan})',context);
 return {api,store,replaces,issues,get url(){return current},time(t){now=t}};
}
const origin='https://example.org/',route=origin+'#castle/almenara';
let h=harness(route);h.api.startRenderSession();h.api.startingBackend('webgl2');h.api.recoverAtlas3D('test');assert.equal(h.url.searchParams.get('atlas3d'),'seguro');h.api.recoverAtlas3D('test');assert.equal(h.replaces.length,1);assert.equal(h.issues.length,1);
h=harness(atlasLink(route,'safe'));h.api.startRenderSession();h.api.recoverAtlas3D('test');assert.equal(atlasEngine(h.url.href),'progressive');assert.equal(h.url.hash,'#castle/almenara');
h=harness(atlasLink(route,'progressive'));h.api.startRenderSession();h.api.startingBackend('webgl2');h.api.goToPlan();assert.equal(h.url.searchParams.get('vista'),'plano');assert.equal(atlasEngine(h.url.href),'progressive');assert.equal(h.url.hash,'#castle/almenara');
h=harness(h.url.href);h.api.startRenderSession();h.api.retry3D();assert.equal(h.url.searchParams.has('vista'),false);assert.equal(atlasEngine(h.url.href),'progressive');
const crash=(route,safe=false,backend='webgl2')=>JSON.stringify({route,time:Date.now(),safe,backend});
h=harness(route,{'saguntum-atlas-render-start-v2':crash('/#atlas-document')});h.api.startRenderSession();assert.equal(h.url.searchParams.get('atlas3d'),'seguro');
h=harness(atlasLink(route,'safe'),{'saguntum-atlas-render-start-v2':crash('/#atlas-document',true)});h.api.startRenderSession();assert.equal(atlasEngine(h.url.href),'progressive');
h=harness(atlasLink(route,'progressive'),{'saguntum-atlas-progressive-start-v1':crash('/#atlas-progressive')});h.api.startRenderSession();assert.equal(h.api.wantsPlan(),true);
h=harness(atlasLink(route,'progressive'),{'saguntum-atlas-progressive-start-v1':crash('/#atlas-progressive',false,'webgpu')});h.api.startRenderSession();assert(h.store.has('saguntum-renderer-failure-v4'));assert(!h.api.wantsPlan());
h=harness(origin+'#simulador/castle/almenara',{'saguntum-render-start-v1':crash('/#simulador',false,'webgpu')});h.api.startRenderSession();assert(h.store.has('saguntum-renderer-failure-v4'));assert(!h.api.wantsPlan());
h=harness(route);h.api.startRenderSession();h.api.markRendered();h.time(10001);h.api.markRendered();assert(!h.store.has('saguntum-atlas-render-start-v2'));
h=harness(route,{'saguntum-atlas-render-start-v2':crash('/#atlas-document')},true);h.api.startRenderSession();assert.equal(h.url.searchParams.get('vista'),'plano');assert.equal(h.url.hash,'#castle/almenara');
h=harness(route,{},true);h.api.startRenderSession();h.api.recoverAtlas3D('lost');assert.equal(h.url.searchParams.get('vista'),'plano');assert.equal(atlasEngine(h.url.href),'atlas');
console.log('PASS: 12 recovery and session scenarios (mock browser, no GPU).');
