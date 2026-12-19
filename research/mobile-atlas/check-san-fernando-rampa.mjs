import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {execFileSync} from 'node:child_process';
const r=resolve(process.argv[2]||'.'),u=p=>pathToFileURL(r+'/'+p).href;
const sha='9b9b9a418a9de91215b18a48918b397d9e75fb31';
const git=(rev)=>execFileSync('git',['-C',r,'rev-parse',rev+':dist'],{encoding:'utf8'}).trim();
if(git('HEAD')!==git(sha))throw Error('Use exactly the audited dist tree');
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
globalThis.fetch=async (url)=>{try{return new Response(fs.readFileSync(url instanceof URL?url:r+'/dist/'+url));}catch(e){return new Response(String(e),{status:404});}};
const j=p=>JSON.parse(fs.readFileSync(r+'/dist/assets/'+p)),imp=name=>import(u('dist/js/'+name+'.js'));
const {loadElevation,makeSampler}=await imp('territory-ground'),{project}=await imp('territory-coordinates'),
{loadHeritageCatalog}=await imp('territory-heritage-catalog'),{buildHeritageModel}=await imp('territory-heritage-models'),
{conservationGround}=await imp('territory-heritage-ground'),{heightOnPavement}=await imp('territory-heritage-paving'),{createHeritageCollision}=await imp('territory-collision-heritage');
const T=await import(u('dist/assets/vendor/three.module.js'));
const meta=j('territory/world.json').terrain,heightAt=makeSampler(await loadElevation(meta)),catalogue=await loadHeritageCatalog(project),o={...catalogue,heightAt,project,needed:()=>true};
const native=await buildHeritageModel('castle',o);native.group.updateMatrixWorld(true);
const G=new T.Group(),gg=conservationGround({group:G,material:new T.MeshStandardMaterial(),heightAt,bounds:meta.bounds});
gg.setSource({relief:[native.relief,...native.relief.supplemental||[]],group:new T.Group()});G.updateMatrixWorld(true);
const terrain=G.children.filter(k=>k.isMesh), ray=new T.Raycaster(), V=(x,y,z)=>new T.Vector3(x,y,z), R=v=>v==null?null:Math.round(v*1000)/1000;
const site=native.group.getObjectByName('castillo-sagunto'),all=site.children.filter(q=>q.isMesh);
const paths=all.filter(m=>m.userData.component==='caminos'&&m.userData.materialKind==='path'),rail=all.filter(m=>m.userData.component==='san-fernando-rampa'),
rim=all.filter(m=>m.userData.component==='san-fernando-rampa-ribete');
const road=j('data/cartography.json').roads.find(q=>q.id==='82898197');
const A=project(...road.coordinates[1]),B=project(...road.coordinates[2]),L=Math.hypot(B.x-A.x,B.z-A.z);
const ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,tx=-uz,tz=ux;
const P=(s,t)=>({x:A.x+ux*s+tx*t,z:A.z+uz*s+tz*t});
const sc=s=>{const p=P(s,0);return {E:R(p.x+730000),N:R(4395000-p.z)};};
const collider=createHeritageCollision({walkBarriers:[native.walkBarriers]});
const name=q=>q?{component:q.object.userData.component,kind:q.object.userData.materialKind,y:R(q.point.y)}:null;
function down(x,z,list){ray.near=0;ray.far=120;ray.set(V(x,220,z),V(0,-1,0));return ray.intersectObjects(list,false)[0];}
function measure(s,t,control=false){
 const {x,z}=P(s,t),p=down(x,z,paths),m=down(x,z,terrain),hit=down(x,z,all),
 gp=heightOnPavement(native.pavement,x,z),d=heightOnPavement(native.publicDeck,x,z),y=Math.max(gp??-Infinity,d??-Infinity);
 const floor=Number.isFinite(y)?y:gg.grade(x,z);
 const rib=control?null:down(x,z,rim),rail0=control?null:down(x,z,rail);
 return {s,t:R(t),E:R(x+730000),N:R(4395000-z),path:R(p?.point.y),meshTerrain:R(m?.point.y),aboveGround:p&&m?R(p.point.y-m.point.y):null,feet:R(floor),kind:name(hit),rib:name(rib),rail:name(rail0),nativeClear:collider.safeToWalk(x,z,.32,floor)};
}
const S=30,rows=[];
for(let i=-150;i<=150;i++)rows.push(measure(S,i*.02));
const profile=rows.filter(q=>q.path!==null),ribs=rows.filter(q=>q.rib),hard=rows.filter(q=>q.rail),effective=rows.filter(q=>q.path!==null&&q.aboveGround>=-.03&&q.nativeClear&&q.kind?.component==='caminos');
function span(qs){
 return {min:qs[0]?.t??null,max:qs.at(-1)?.t??null,length:qs.length};
}
const centre=measure(S,0),directions=[];
for(const u of [-1,1])for(const h of [.30,.55,1.05,1.35,2.2]){
 const pos=P(S,0);
 ray.near=0;ray.far=3;ray.set(V(pos.x,centre.feet+h,pos.z),V(tx*u,0,tz*u));
 const hit=ray.intersectObjects(all,false)[0];
 directions.push({u,h,d:R(hit?.distance),name:name(hit)});
}
const along=[29,29.3,29.5,29.8,30,30.2,30.5,30.7,31].flatMap(s=>[-1,-.5,0,.5,1].map(t=>measure(s,t,true)));
const las=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3])).rows:[];
const pointsByLaz=las.filter(q=>q.classification===2).map(p=>({...p,model:measure(S+p.s,p.t,true)}));
console.log(JSON.stringify({sha,road:road.id,k:1,length:R(L),centre:sc(S),axis:[ux,uz],across:[tx,tz],nativeWalkBarrierSegments:native.walkBarriers.length/6,
 pathSpan:span(profile),railSpan:span(hard),ribSpan:span(ribs),effectiveSpan:span(effective),t0:centre,directions,along,rows,pointsByLaz},null,2));
