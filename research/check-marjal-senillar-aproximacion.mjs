import assert from 'node:assert/strict';
import {execFileSync as E} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three'),{streetGeometry}=await import('../dist/js/territory-street-surfaces.js');
const R='acba86fd',get=f=>E('git',['show',R+':'+f],{encoding:'utf8',maxBuffer:60_000_000}),J=f=>JSON.parse(get(f)),bin=f=>E('git',['show',R+':'+f],{maxBuffer:60_000_000});
for(const f of ['dist/js/territory-street-surfaces.js','dist/js/territory-coordinates.js','dist/js/city.js'])assert.equal(E('git',['show','HEAD:'+f],{encoding:'utf8'}),get(f),f);
const {terrainSampler}=await import('../dist/js/territory-coordinates.js');
const open=(a,f,z=false)=>{const wrote=bin('dist/assets/territory/'+f),buf=z?gunzipSync(wrote):wrote,d=new Int16Array(buf.length/2);
 for(let i=0;i<d.length;i++)d[i]=buf.readInt16LE(2*i);
 if(z)for(let y=0;y<a.height;y++)for(let x=1;x<a.width;x++){const i=y*a.width+x;d[i]+=d[i-1];}
 return {...a,data:d};};
const meta=J('dist/assets/territory/world.json').terrain,r=J('dist/assets/territory/atlas-relief/index.json').find(x=>x.region==='marjal');
const H=terrainSampler({base:open(meta,meta.heights),detail:open(meta.detail,meta.detail.heights),regional:[open(r,r.file,true)]});
const d=J('dist/assets/network/5_5.json'),road=d.roads.find(x=>x.id==='78613709:1');assert.deepEqual(road.points,[[5641.9,5233.6],[5455,5068.1]]);
const mesh=new THREE.Mesh(streetGeometry({roads:[road]},H),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
const down=new THREE.Vector3(0,-1,0),ray=new THREE.Raycaster();
const rayTool=(x,z)=>{ray.set(new THREE.Vector3(x,10,z),down);return ray.intersectObject(mesh).map(h=>h.point.y);};
const orthoPts=[[5483.0777681,5089.6649722],[5487.1274556,5092.089689],[5490.9997974,5093.6203562],[5492.9442763,5095.8845483],[5496.1741974,5098.4842282],[5496.6290147,5101.0937743],[5498.74398,5104.02736],[5502.15583,5107.67085],[5506.00131,5110.77640]];
const [start,end]=road.points,v=new THREE.Vector2(end[0]-start[0],end[1]-start[1]),a=new THREE.Vector2(...start);
const samples=orthoPts.map(([x,z])=>{
 const p=new THREE.Vector2(x,z),q=p.clone().sub(a).dot(v)/v.lengthSq(),c=a.clone().addScaledVector(v,q),fromAxis=c.distanceTo(p);
 return {point:[x,z],fromAxis,physicalRoadFlag:road.foot,lightBandRay:rayTool(x,z),centerRay:rayTool(c.x,c.y),heightDelta:H(x,z)-H(c.x,c.y)};
});
const Foot=[5497.5407746,5094.0398608],T=[5494.4281757,5090.4423856];
console.log(JSON.stringify({footHeight:H(...Foot),towerHeight:H(...T),trackAtFootRay:rayTool(...Foot),samples,tri:mesh.geometry.index.count/3}));
assert(samples.every(r=>r.lightBandRay.length===0&&r.centerRay.length>0));
