import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {execFileSync} from 'node:child_process';
const r=resolve(process.argv[2]||process.cwd()),u=p=>pathToFileURL(r+'/'+p).href;
const sha=execFileSync('git',['-C',r,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(sha!=='3d13085897126e88394766fcaff7c229b3c1844e')throw Error('Use exactly 3d13085');
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
globalThis.fetch=async (url)=>{try{return new Response(fs.readFileSync(url instanceof URL?url:r+'/dist/'+url));}catch(e){return new Response(String(e),{status:404});}};
const j=p=>JSON.parse(fs.readFileSync(r+'/dist/assets/'+p)),imp=name=>import(u('dist/js/'+name+'.js'));
const {loadElevation,makeSampler}=await imp('territory-ground'),{project}=await imp('territory-coordinates'),
{loadHeritageCatalog}=await imp('territory-heritage-catalog'),{buildHeritageModel}=await imp('territory-heritage-models');
const T=await import(u('dist/assets/vendor/three.module.js'));
const meta=j('territory/world.json').terrain,heightAt=makeSampler(await loadElevation(meta)),catalogue=await loadHeritageCatalog(project),o={...catalogue,heightAt,project,needed:()=>true};
const native=await buildHeritageModel('castle',o);native.group.updateMatrixWorld(true);
const site=native.group.getObjectByName('castillo-sagunto');
const ids=['ruin-733215261','ruin-733215262'],mtr=v=>Math.round(v*1000)/1000;
const pos=p=>{const w=site.localToWorld(new T.Vector3(p.x,0,p.z));return [mtr(w.x+730000),mtr(4395000-w.z)];};
const found=site.userData.visit?.qa?.east; if(!found) {console.log(Object.keys(site.userData),Object.keys(site.userData.qa||{}));throw Error('Missing east QA');}
const ruins=found.ruins.filter(q=>ids.includes(q.id)).map(q=>({...q,poly:q.polygon.map(pos),lengths:q.polygon.map((p,i)=>{const a=q.polygon[(i+1)%q.polygon.length];return mtr(Math.hypot(p.x-a.x,p.z-a.z));})}));
const openings=found.openings.filter(q=>ids.includes(q.building)).map(q=>({...q,utm:pos({x:q.center[0],z:q.center[2]})}));
const comps=site.children.filter(q=>q.isMesh&&ids.some(k=>q.userData.component===k||q.userData.component===k+'-floor')).map(q=>({c:q.userData.component,m:q.userData.materialKind,tri:(q.geometry.index?.count||q.geometry.attributes.position.count)/3}));
console.log(JSON.stringify({sha,ruins,openings,comps},null,2));
