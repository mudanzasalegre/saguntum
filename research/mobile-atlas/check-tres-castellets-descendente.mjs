import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {execFileSync} from 'node:child_process';
const r=resolve(process.argv[2]||'.'),u=p=>pathToFileURL(r+'/'+p).href;
const sha='24a72706966cabb1de2fb2225764bf7b344fb1bb';
const tree=(rev)=>execFileSync('git',['-C',r,'rev-parse',rev+':dist'],{encoding:'utf8'}).trim();
if(tree('HEAD')!==tree(sha))throw Error('Use exactly the audited dist tree');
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
const rawFetch=globalThis.fetch; globalThis.fetch=async input=>{
 if(String(input).endsWith('/landscape/index.json'))return Response.json({atlasSheets:{},pnoaBlocks:[],horizonSize:[1,1],horizonBounds:[0,0,1,1],horizonStep:1});
 if(String(input).endsWith('/landscape/horizon.i16'))return new Response(new Uint8Array(2));
 if(String(input).endsWith('/surface-photo/index.json'))return new Response(null,{status:404});
 return rawFetch(input);
};
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
globalThis.matchMedia=()=>({matches:false});globalThis.window={addEventListener(){},removeEventListener(){}};
const groundScene=new T.Scene(),renderStub={capabilities:{maxTextureSize:2048,getMaxAnisotropy:()=>1},shadowMap:{needsUpdate:false}};
const regionalGround=await buildGround(groundScene,await loadElevation(meta),heightAt,renderStub);
regionalGround.setHeritage({relief:[native.relief,...native.relief.supplemental||[]],group:new T.Group()});
for(let i=0;i<16;i++)regionalGround.update(3779,-485,60);
groundScene.updateMatrixWorld(true);
const regionalMeshes=regionalGround.group.children.filter(m=>m.visible&&m.isMesh&&m.geometry).filter(m=>{
 const g=m.geometry;g.computeBoundingBox();const {min,max}=g.boundingBox;
 return min.x<3810&&max.x>3740&&min.z<-450&&max.z>-522;});
const site=native.group.getObjectByName('castillo-sagunto'),all=site.children.filter(q=>q.isMesh), feature='tres-castellets-descending-wall';
const walls=all.filter(m=>m.userData.component===feature);
const {EAST_EXTERIOR_FEATURES}=await imp('castle-east-exterior-layout');
const targets=EAST_EXTERIOR_FEATURES.map(f=>({...f,xy:f.coordinates.map(q=>project(...q))}));
const axis=targets.find(f=>f.id===feature).xy;
const next=targets.find(f=>f.id==='tres-castellets-lower-wall').xy;
const lines=[...targets.filter(q=>q.kind==='current-path-opening').map(q=>q.xy),...j('data/cartography.json').roads.filter(q=>q.coordinates?.some(c=>{const p=project(...c);return p.x>3755&&p.x<3815&&p.z>-502&&p.z< -470})).map(q=>q.coordinates.map(c=>project(...c)))];
let L=0;const seg=axis.slice(0,-1).map((a,i)=>{const b=axis[i+1], l=Math.hypot(b.x-a.x,b.z-a.z), k=L;L+=l;return {a,b,l,k};});
function localDist(x,z,ln){let best=Infinity; for(let i=1;i<ln.length;i++){const a=ln[i-1],b=ln[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,q=l?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l)):0;best=Math.min(best,Math.hypot(x-a.x-q*dx,z-a.z-q*dz));}return best;}
function down(x,z,list){ray.near=0;ray.far=160;ray.set(V(x,210,z),V(0,-1,0));return ray.intersectObjects(list,false)[0];}
function measure(x,z){const g=down(x,z,terrain),d=down(x,z,regionalMeshes),w=down(x,z,walls),fixed=down(x,z,all);
 return {E:R(x+730000),N:R(4395000-z),raw:R(heightAt(x,z)),mesh:R(g?.point.y),territorial:R(d?.point.y),grade:R(gg.grade(x,z)),wall:R(w?.point.y),top:R(fixed?.point.y),component:fixed?.object.userData.component||null,roadDistance:R(Math.min(...lines.map(q=>localDist(x,z,q))))};}
const rows=[]; for(let s=80;s<=104;s+=.5){const p=seg.find(i=>s<=i.k+i.l); if(!p)break;
 const ux=(p.b.x-p.a.x)/p.l,uz=(p.b.z-p.a.z)/p.l;for(const t of [-5,-3,-2,-1,-.5,0,.5,1,2,3,5])rows.push({s,t,...measure(p.a.x+ux*(s-p.k)-uz*t,p.a.z+uz*(s-p.k)+ux*t)});}
const points=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3])).flatMap(q=>q.rows.map(r=>({...r,fragment:q.year,...measure(r.e-730000,4395000-r.n)}))):[];
console.log(JSON.stringify({sha,wallCount:walls.length,regionalMeshCount:regionalMeshes.length,axis,seg,L,lowerBegin:next[0],rows,points},null,2));
