import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
// CPU fixture only. It alters an import in memory, never the tracked model.
const base='3b37df0', native=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'});
const changes=[
 ["spacing=1.6}={}){const av","spacing=1.6,lowerBeam=height*.48}={}){const av"],
 ["for(const h of [height*.48,height])b.beam(kind,", "for(const h of [lowerBeam,height])b.beam(kind,"],
 [" current.tag('barandillas','construccion');", " // Inside the photographed timber overlook, the sea-facing rail has a low sill, not a middle crossbar.\n current.tag('barandillas','construccion');"],
 ["[b,floor(b),cc(b)-edge],{pickets:true});", "[b,floor(b),cc(b)-edge],{pickets:true,lowerBeam:a>=lookoutTimber.start&&b<=lookoutTimber.end ? .06 : undefined});"]
];
let changed=native;
for(const [a,b] of changes){if(changed.split(a).length!==2)throw Error(a);changed=changed.replace(a,b);}
let t=readFileSync('research/validate-costa-paseo-brazo-tolva.mjs','utf8');
t=t.replace('const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);','');
t=t.replace('const base=process.argv[2];',"const base='3b37df0';").replaceAll('base-brazo-tolva','base-baranda-mirador')
 .replace(/const matches[\s\S]*?const fetchOriginal=/, "const matches=name=>/Paseo construido · 2024 · barandillas · rail$/.test(name);\n"+
`const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const array=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
function compareMeshes(one,two){
 const a=one.children.filter(m=>!matches(m.name)),b=two.children.filter(m=>!matches(m.name));
 assert.equal(a.length,b.length);
 for(let i=0;i<a.length;i++){
  const p=a[i],q=b[i];assert.equal(p.name,q.name);assert.equal(p.visible,q.visible);
  assert.equal(p.userData.publicWalkingSurface,q.userData.publicWalkingSurface);
  for(const [k,v] of Object.entries(array(p.geometry)))assert.ok(bytes(v).equals(bytes(q.geometry.attributes[k].array)),p.name+' '+k);
  assert.ok(bytes(p.geometry.index.array).equals(bytes(q.geometry.index.array)),p.name);
 }
}
compareMeshes(prev.currentGroup,next.currentGroup);compareMeshes(prev.historicalGroup,next.historicalGroup);
for(const k of ['currentGroup','historicalGroup'])compareMeshes(old.sites['pantalan-maritimo'][k],current.sites['pantalan-maritimo'][k]);
assert.deepEqual(prev.plan,next.plan);assert.deepEqual(prev.cyclePath,next.cyclePath);assert.deepEqual(prev.patches,next.patches);
const selected=next.currentGroup.children.filter(m=>matches(m.name));
assert.equal(selected.length,1);
const patch=[];
for(const part of selected){
 const graph=part.geometry, prior=prev.currentGroup.getObjectByName(part.name).geometry;
 const [a,b]=[prior.attributes.position,graph.attributes.position];
 assert.equal(a.count,b.count);assert.ok(bytes(prior.index.array).equals(bytes(graph.index.array)));
 assert.ok(bytes(prior.attributes.color.array).equals(bytes(graph.attributes.color.array)));
 assert.ok(bytes(prior.attributes.normal.array).equals(bytes(graph.attributes.normal.array)));
 const diffs=[];
 for(let i=0;i<a.count;i++){
  const p=new THREE.Vector3().fromBufferAttribute(a,i),q=new THREE.Vector3().fromBufferAttribute(b,i);
  if(p.equals(q))continue;
  assert.equal(q.x,p.x);assert.equal(q.z,p.z);
  assert.ok(Math.abs((p.y-q.y)-.468)<.000003,'Traslada el travesaño completo sin cambiar su sección');
  assert.ok(q.z< -11 && q.z> -15.1,'Sólo barandilla lado mar');
  diffs.push(i);
 }
 assert.equal(diffs.length,96,'4 travesaños de 24 vértices');
 for(let i=0;i<4;i++){const j=i*24,ids=diffs.slice(j,j+24);assert.equal(ids.at(-1)-ids[0],23);
  const a=ids.map(k=>prior.attributes.position.getX(k));
  assert.ok(Math.abs(Math.min(...a)-(410+10*i))<.003);
  assert.ok(Math.abs(Math.max(...a)-(420+10*i))<.003);
  patch.push([Math.min(...a),Math.max(...a)]);
 }
}
const fetchOriginal=` )
 .replace("const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);\nfor(const k of ['claims','relief'])", "for(const k of ['claims','relief'])")
 .replace("assert.deepEqual(w0.objects.filter(o=>!matches(o.name)).map(o=>row(w0,o)),w1.objects.filter(o=>!matches(o.name)).map(o=>row(w1,o)));",`const W0=w0.objects.filter(o=>!matches(o.name)),W1=w1.objects.filter(o=>!matches(o.name));
assert.equal(W0.length,W1.length);
for(let i=0;i<W0.length;i++){
 const a=row(w0,W0[i]),b=row(w1,W1[i]);assert.deepEqual(a.slice(0,6),b.slice(0,6));
 for(const k in a[6])assert.ok(bytes(a[6][k]).equals(bytes(b[6][k])),a[0]+' '+k);
 assert.ok(a[7]===b[7]||(a[7]&&b[7]&&bytes(a[7]).equals(bytes(b[7]))),a[0]+' index');
}`)
 .replace("assert.deepEqual(attrs,array(part.geometry));assert.deepEqual(idx,part.geometry.index.array);","for(const [k,v] of Object.entries(array(part.geometry)))assert.ok(bytes(attrs[k]).equals(bytes(v)),part.name+' '+k);assert.ok(bytes(idx).equals(bytes(part.geometry.index.array)));")
 .replace("assert.deepEqual(w0.walkBarriers,n0.walkBarriers);","assert.ok(bytes(w0.walkBarriers).equals(bytes(n0.walkBarriers)));")
 .replace("assert.deepEqual(w1.walkBarriers,n1.walkBarriers);","assert.ok(bytes(w1.walkBarriers).equals(bytes(n1.walkBarriers)));")
 .replace("console.log('Pantalán 31 · Tolva: dos bloques de 24 vértices giran sobre el mástil; mismos triángulos, plano, barreras y worker.');","console.log('Pantalán 31 · Mirador: cuatro travesaños bajos; resto de mallas y plano iguales, barreras distintas.',patch);");

t=t.replace("assert.ok(bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)),'No cambia la colisión del paseo');",`const rows=v=>Array.from({length:v.length/6},(_,i)=>Array.from(v.slice(6*i,6*i+6)).join('|'));
const A=rows(w0.walkBarriers),B=rows(w1.walkBarriers),aa=new Set(A),bb=new Set(B);
const part=n1.group.getObjectByName('23 · Paseo del pantalán');
part.updateWorldMatrix(true,true);
const local=s=>{const [x,z,y]=s;const pt=part.worldToLocal(new THREE.Vector3(x,y,z));return pt.toArray().map(q=>Math.round(q*1000)/1000);};
const dif=q=>{const v=q.split('|').map(Number);return [local(v.slice(0,3)),local(v.slice(3))];};
console.log('old-only',A.filter(x=>!bb.has(x)).map(dif),'new-only',B.filter(x=>!aa.has(x)).map(dif));
const {createHeritageCollision}=await import('../dist/js/territory-collision-heritage.js');
const {paseoFloor,paseoCentre}=await import('../dist/js/pantalan-profile.js');
const blockers=[w0.walkBarriers,w1.walkBarriers].map(x=>createHeritageCollision({walkBarriers:[x]}));
let walks={n:0,delta:0,first:[],deckDelta:0,deckFree:0,drawnAway:0};
for(let s=408.5;s<=451.501;s+=.1)for(let k=-.65;k<=.651;k+=.065)for(const dy of [-.40,-.2,0,.2,.4]){
 const c=paseoCentre(s)-12+k,y=paseoFloor(s)+dy;
 const pt=part.localToWorld(new THREE.Vector3(s,y,c)),v=blockers.map(q=>q.safeToWalk(pt.x,pt.z,.32,pt.y));
 walks.n++;
 if(v[0]!==v[1]){walks.delta++;if(dy===0){walks.deckDelta++;if(v[1])walks.deckFree++;}if(v[1])walks.drawnAway++;if(walks.first.length<10)walks.first.push([s,k,dy,v]);}
}
console.log(JSON.stringify(walks));`);

const entry=new URL('./research/validate-costa-paseo-baranda-tarima.mjs',pathToFileURL(process.cwd()+'/')).href;
registerHooks({resolve(spec,ctx,next){if(spec===entry)return {url:entry,format:'module',shortCircuit:true};return next(spec,ctx);},
load(url,ctx,next){if(url===entry)return {source:t,format:'module',shortCircuit:true};if(url.endsWith('/dist/js/coast-pier.js'))return {source:changed,format:'module',shortCircuit:true};return next(url,ctx);}});
await import(entry);
