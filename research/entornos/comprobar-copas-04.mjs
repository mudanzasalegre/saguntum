// Compare anchors before and after the seven free-crown registrations.
import {readFileSync as file} from 'node:fs';
import {registerHooks} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const base=process.argv[2]==='base',src=new URL('../../dist/js/entorno-calvari-copas.js',import.meta.url).href;
if(base)registerHooks({load(url,opt,next){
 if(url===src)return {format:'module',source:'export function copaCalvari(){return null;}',shortCircuit:true};
 return next(url,opt);
}});
const {model,T,assert,atlasProject,catalog}=await import('./cpu.mjs');
const points=JSON.parse(file(new URL('./calvari-copas.json',import.meta.url),'utf8'));
const {all,m,frame,dispose}=await model('calvario');
let host=all[0];while(host&&!host.userData.visit)host=host.parent;
const qa=host.userData.visit.qa;
assert.equal(all.length,287);
assert.equal(qa.trees.length,19);
const protectedIndices=[];
const hash=createHash('sha256');
for(const [i,t] of qa.trees.entries()){
 const id=201+3*i;
 if(points.some(p=>p[1]===id))continue;
 protectedIndices.push(id);
 assert(!t.lidar);
 for(const o of all.slice(id,id+3)){
  hash.update(JSON.stringify(o.matrixWorld.toArray()));
  for(const a of Object.values(o.geometry.attributes))hash.update(a.array);
 }
}
assert.equal(protectedIndices.length,12);
const original={
 hash:hash.digest('hex'),protectedIndices,
 totals:all.map(o=>(o.geometry.index??o.geometry.attributes.position).count)
};
if(base){process.stdout.write(JSON.stringify(original));dispose();process.exit(0);}
const result=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'base'],{encoding:'utf8'});
assert.equal(result.status,0,result.stderr);
assert.deepEqual(original,JSON.parse(result.stdout));
function dist(x,z,line){
 const p=line.map(q=>atlasProject(...q));
 let min=Infinity;
 for(let j=1;j<p.length;j++){
  const a=p[j-1],b=p[j],dx=b.x-a.x,dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
  min=Math.min(min,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));
 }
 return min;
}
const rec=catalog.records.calvario;
for(const [seed,i,x0,z0,,,n,k,p98] of points){
 const t=qa.trees[(i-201)/3];
 assert(t.lidar&&t.seed===seed&&!t.orthoId);
 const {x,z}=t;
 const d=Math.hypot(x-x0,z-z0);
 assert(d<=.23);
 const path=dist(x,z,rec.path),wall=Math.min(...rec.retainingWalls.map(w=>dist(x,z,w.coordinates)));
 assert(path>1.5&&wall>.78,[i,path,wall].join(' '));
 const b=all.slice(i,i+3).map(o=>new T.Box3().setFromObject(o));
 const top=Math.max(...b.map(o=>o.max.y));
 assert(Math.abs(top-p98)<.02);
 const p=frame.world(x,z);
 const hits=new T.Raycaster(new T.Vector3(p.x,110,p.z),new T.Vector3(0,-1,0)).intersectObject(all[35],false);
 const base=hits[0].point.y;
 assert(Math.abs(b[0].min.y-base+.032)<.001);
 console.log(i,k+'/'+n,d.toFixed(3),path.toFixed(3),wall.toFixed(3),base.toFixed(3),top.toFixed(3));
}
console.log('Intactos',original.hash);
dispose();
