import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {execFileSync} from 'node:child_process';
const r=resolve(process.argv[2]||'.'),u=p=>pathToFileURL(r+'/'+p).href;
const sha='ef0535a1de7df4e8f0eb961e0dce5b62a1e6a7f7';
const expected='59de42cf3f3f812b20e8dd705bab9e4c128c6c9b';
const actual=execFileSync('git',['-C',r,'rev-parse','HEAD:dist'],{encoding:'utf8'}).trim();
if(actual!==expected||execFileSync('git',['-C',r,'status','--porcelain','--','dist'],{encoding:'utf8'}).trim())throw new Error('Use a clean checkout of the recorded dist tree.');
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
globalThis.fetch=async (url)=>{try{return new Response(fs.readFileSync(url instanceof URL?url:r+'/dist/'+url));}catch(e){return new Response(String(e),{status:404});}};
const j=p=>JSON.parse(fs.readFileSync(r+'/dist/assets/'+p)),imp=name=>import(u('dist/js/'+name+'.js'));
const {loadElevation,makeSampler,buildGround}=await imp('territory-ground'),{project}=await imp('territory-coordinates'),
{loadHeritageCatalog}=await imp('territory-heritage-catalog'),{buildHeritageModel}=await imp('territory-heritage-models'),
{conservationGround}=await imp('territory-heritage-ground'),{heightOnPavement}=await imp('territory-heritage-paving'),{createHeritageCollision}=await imp('territory-collision-heritage');
const T=await import(u('dist/assets/vendor/three.module.js'));
const meta=j('territory/world.json').terrain,heightAt=makeSampler(await loadElevation(meta)),catalogue=await loadHeritageCatalog(project),o={...catalogue,heightAt,project,needed:()=>true};
const native=await buildHeritageModel('castle',o);native.group.updateMatrixWorld(true);
const G=new T.Group(),gg=conservationGround({group:G,material:new T.MeshStandardMaterial(),heightAt,bounds:meta.bounds});
gg.setSource({relief:[native.relief,...native.relief.supplemental||[]],group:new T.Group()});G.updateMatrixWorld(true);
const terrain=G.children.filter(k=>k.isMesh), ray=new T.Raycaster(), V=(x,y,z)=>new T.Vector3(x,y,z), R=v=>v==null?null:Math.round(v*1000)/1000;
// Renderer-dependent texture requests are stubbed; real grids, terrain LOD,
// native detail and ray intersections remain active. No WebGL or DOM.
const site=native.group.getObjectByName('castillo-sagunto'),all=site.children.filter(q=>q.isMesh);
const A=[733127.922683951,4395384.35908459],B=[733125.043292017,4395371.71645436],L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-d[1],d[0]],v=(E,y,N)=>V(E-730000,y,4395000-N);
const area=new T.Box3(V(3120,152,-390),V(3134,182,-367)), select=ms=>ms.filter(q=>new T.Box3().setFromObject(q).intersectsBox(area)),targets=select(all),groundTargets=select(terrain);
const down=V(0,-1,0), right=V(n[0],0,-n[1]), locate=(s,w)=>[A[0]+s*d[0]+w*n[0],A[1]+s*d[1]+w*n[1]];
const hit=ms=>ray.intersectObjects(ms,false)[0];
const out=[.5,1,2,3,4,5,6,7,8,9,10,11,12,12.5].map(s=>({s,rays:[164.5,165.0,165.5,166,166.5,167,167.5,168,168.5,169,169.5,170,170.25,170.5,170.75,171,171.25].map(y=>{
 const [E,N]=locate(s,3.4); ray.near=0;ray.far=6.8;ray.set(v(E,y,N),right.clone().negate());
 const g=hit(groundTargets),m=hit(targets);return {y,wWall:R(m?3.4-m.distance:null),wTerrain:R(g?3.4-g.distance:null),first:m&&(g==null||m.distance<g.distance)?m.object.userData.component:g?'ground':null,mat:m?.object?.userData?.materialKind};
})}));
console.log(JSON.stringify({sha,A,B,qa:site.userData.visit.qa.ciudadela,out},null,2));
