import fs from 'node:fs';
import {registerHooks} from 'node:module';
import {gunzipSync} from 'node:zlib';
const root=new URL('dist/',new URL('file://'+process.cwd()+'/'));

const url=new URL('js/territory-heritage-silhouettes.js',root),candidate=url.href+'?r1232';
if(!process.argv[2])throw Error('Provide the patched silhouette module as the first argument');
const source=fs.readFileSync(process.argv[2],'utf8');
registerHooks({
 resolve(s,c,next){return s==='three'?{url:new URL('assets/vendor/three.module.js',root).href,shortCircuit:true}:next(s,c);},
 load(u,c,next){return u===candidate?{format:'module',source,shortCircuit:true}:next(u,c);}
});
const use=p=>import(new URL(p,root));
const [T,{project,terrainSampler},{registerFrame,atlasProject},{addCoreSilhouettes},{createTheatre}]=await Promise.all(
 ['assets/vendor/three.module.js','js/territory-coordinates.js','js/territory-heritage-catalog.js','js/territory-heritage-silhouettes.js','js/theatre.js'].map(use));
const file=name=>fs.readFileSync(new URL('assets/'+name,root)),json=name=>JSON.parse(file(name)),model=json('territory/world.json');
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)}),readGrid=g=>grid(g,file('territory/'+g.heights));
const sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const detail=grid(sagunto,gunzipSync(file('territory/'+sagunto.file)));
for(let j=0;j<detail.height;j++)for(let k=j*detail.width+1,end=(j+1)*detail.width;k<end;k++)detail.data[k]+=detail.data[k-1];
const heightAt=terrainSampler({base:readGrid(model.terrain),detail:readGrid(model.terrain.detail),regional:[detail]});
const plan=json('data/theatre-plan.json');
const record={id:'theatre',coordinate:plan.center},area=json('data/historic-context.json'),p=project(...record.coordinate);
const place={id:'theatre',lon:record.coordinate[0],lat:record.coordinate[1],...p},groups=new Map();
addCoreSilhouettes(groups,{THREE:T,atlasProject,registerFrame,project,heightAt,records:{theatre:record},places:[place],area,maskRing:points=>({points})});
const low=groups.get('theatre'),c=atlasProject(...record.coordinate),f=registerFrame(place,project);
globalThis.document={createElement(type){
 if(type!=='canvas')throw new Error('test canvas only '+type);
 const noOp=()=>{},canvas={width:512,height:512};
 canvas.getContext=()=>new Proxy({},{
   get:(_,p)=>p==='getImageData'?(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}):
   p==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}):
   p==='createLinearGradient'||p==='createRadialGradient'?()=>({addColorStop:noOp}):p==='createPattern'?()=>null:noOp
 });
 return canvas;
}};
const native=createTheatre({heightAt:(x,z)=>{const a=f.world(x,z);return heightAt(a.x,a.z);},project:atlasProject,data:json('data/cartography.json')});
const cY=Math.cos(-.5027),sY=Math.sin(-.5027);
const group=new T.Group();
group.matrixAutoUpdate=false;
group.matrix.set(f.a,0,f.b,f.tx,0,1,0,0,f.c,0,f.d,f.tz,0,0,0,1);
group.add(native);group.updateMatrixWorld(true);low.updateMatrixWorld();
const V=(x,y,z)=>new T.Vector3(x,y,z),down=V(0,-1,0),caster=new T.Raycaster(),base=heightAt(p.x,p.z)-.65;
const round=x=>+(x?.toFixed(2)??'NaN');

const assert=(await import('node:assert/strict')).default;
const {gzipSync}=await import('node:zlib');
const other=new Map(),add=(await use(candidate)).addCoreSilhouettes;
const guard=globalThis.fetch;
globalThis.fetch=()=>{throw Error('silhouette must keep a no-fetch path');};
add(other,{THREE:T,atlasProject,registerFrame,project,heightAt,records:{theatre:record},places:[place],area,maskRing:points=>({points})});
globalThis.fetch=guard;
const changed=other.get('theatre');changed.updateMatrixWorld();
assert.deepEqual(low.userData.visualClaimIds,changed.userData.visualClaimIds);
assert.deepEqual(low.geometry.groups,changed.geometry.groups);
assert.equal(changed.material.map,null);
const coordinates=(a0,r)=>{
 const a=a0*Math.PI/180,x=r*Math.cos(a),z=r*Math.sin(a);
 return f.world(c.x+cY*x+sY*z,c.z-sY*x+cY*z);
};
const downHit=(g,a,r)=>{
 const p=coordinates(a,r);caster.set(V(p.x,base+35,p.z),down);
 return caster.intersectObject(g,true)[0]?.point.y;
};
let xs=[];
for(const [id,ar,R] of [
 ['axis',[88.3,88.8,89.3,89.8,90.3,90.8,91.3,91.8],[34.85,36.25,37.25,38.2,38.5]],
 ['low close to east',[29,34,37,40],[34.25,36.25,37.25,38.2,38.5]],
 ['low close to west',[126,133,141,151],[34.25,36.25,37.25,38.2,38.5]],
 ['far flank',[7,14,20,161,167,174],[36.25,37.25,38.2,38.5]],
 ['high east',[43,49,60,72,83,86],[36.25,37.25,38.2,38.5]],
 ['high west',[94,100,107,117,122,123],[36.25,37.25,38.2,38.5]],
 ['unchanged other',[-162,-129,-90,-50,-15,21,59,92,122,153],[5,11,18,23,26,29,30,31,32]]]){
 const samples=ar.flatMap(a=>R.map(r=>[a,r]));
 const summary={id,n:samples.length,baseNone:0,newNone:0,nativeNone:0,tests:0,oldError:0,newError:0,diff:[]};
 for(const [a,r] of samples){
  const b=downHit(low,a,r),n=downHit(changed,a,r),o=downHit(group,a,r);
  summary.baseNone+=!b;summary.newNone+=!n;summary.nativeNone+=!o;
  if(id==='unchanged other')assert.equal(b,n);
  else if(id==='axis')assert.ok(b&&!n&&!o);
  if(b&&n&&o){summary.tests++;summary.oldError+=Math.abs(b-o);summary.newError+=Math.abs(n-o);summary.diff.push(n-b);}
 }
 const {oldError,newError,tests,diff,...info}=summary;
 if(!['axis','unchanged other'].includes(id))assert.ok(tests&&newError<oldError,id);
 xs.push({...info,tests,oldMAE:tests?round(oldError/tests):null,newMAE:tests?round(newError/tests):null,range:diff.length?[round(Math.min(...diff)),round(Math.max(...diff))]:null});
}
assert.ok(changed.geometry.attributes.position.count/3<=1100);
console.log(JSON.stringify({probes:xs,triangles:[low.geometry.attributes.position.count/3,changed.geometry.attributes.position.count/3],
  rawDelta:source.length-fs.readFileSync(url,'utf8').length,gzipDelta:gzipSync(source).length-gzipSync(fs.readFileSync(url)).length,
  visualClaims:changed.userData.visualClaimIds,oneMesh:true}));

const heights={};
for(const [a,d] of [[90,510],[75,510],[130,510],[90,300]]){
 const q=coordinates(a,38),u=coordinates(a,34),from=coordinates(a+180,1);
 const centre=V(q.x,base+20,q.z);
 const orient=V(from.x-p.x,0,from.z-p.z).normalize();
 const camera=new T.PerspectiveCamera(45,980/660,.12,10000);
 camera.position.copy(centre).addScaledVector(orient,d);camera.position.y+=d*.31;
 camera.lookAt(V(p.x,base+9,p.z));camera.updateMatrixWorld(true);
 const screen=(x,y,z)=>{let r=V(x,y,z).project(camera);return [490+490*r.x,330-330*r.y];};
 const axial=[screen(q.x,base+19.95,q.z),screen(q.x,heightAt(q.x,q.z),q.z)];
 const shadowAngle=a<=90?37:139;
 const shore=coordinates(shadowAngle,38.2),yNew=downHit(changed,shadowAngle,38.2);
 const side=[screen(shore.x,base+19.95,shore.z),screen(shore.x,yNew,shore.z)];
 heights[String(a)+'/'+d]={projectedAxisLoss:round(Math.hypot(axial[1][0]-axial[0][0],axial[1][1]-axial[0][1])),
  projectedShoulderLoss:round(Math.hypot(side[1][0]-side[0][0],side[1][1]-side[0][1]))};
}
console.log('virtual projection (980×660, distance horizontal, FOV 45°)',JSON.stringify(heights));
