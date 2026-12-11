import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {project} from '../../dist/js/territory-coordinates.js';
import {clipRigolaToRoad,createTheatreRigola,createTheatreRigolaEra} from '../../dist/js/theatre-road-rigola.js';

const a=[[0,1,0],[4,2,0],[0,2,4]],poly=[[-1,1],[3,1],[3,3],[-1,3]];
for(const tri of[a,[a[0],a[2],a[1]]]){
 const points=clipRigolaToRoad(poly,tri).flat();
 assert(points.length>=6);
 for(const [x,y,z]of points){assert(x>=0&&z>=0&&x+z<=4+1e-9);assert(Math.abs(y-(1+(x+z)/4+.011))<1e-9);}
}
assert(!clipRigolaToRoad([[7,6],[9,6],[8,7]],a).length);

const data=JSON.parse(readFileSync(new URL('../../dist/assets/network/3_-1.json',import.meta.url)));
const rigs=createTheatreRigola(project),road=data.roads.find(r=>r.id==='163560117:3');
const fakeY=(x,z)=>92+.05*(x-3444)+.04*(z+390);
const inspected=road.points.slice(1).map((b,i)=>{
 const a=road.points[i],D=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/D,nz=(b[0]-a[0])/D,w=road.width/2;
 const tap=(p,t)=>[p[0]+t*nx*w,fakeY(p[0]+t*nx*w,p[1]+t*nz*w),p[1]+t*nz*w];
 const q=[tap(a,1),tap(a,-1),tap(b,-1),tap(b,1)],tri=[[q[0],q[1],q[3]],[q[3],q[1],q[2]]];
 const marked=[],len=rigs(marked,road,q,tri);
 for(const {p}of marked)for(const [x,y,z]of p){
  assert(.0069<=y-fakeY(x,z)&&y-fakeY(x,z)<=.0111);
  const t=(x-a[0])*nx+(z-a[1])*nz;
  const bank=project(-.27795671425,39.67686986465);
  const sign=Math.sign((bank.x-a[0])*nx+(bank.z-a[1])*nz);
  assert(t*sign>w-.451&&t*sign<w+.001);
 }
 assert.equal(rigs([], {...road,id:'1234',osm:1234},q,tri),0);
 assert.equal(rigs([], {...road,deck:[100,100]},q,tri),0);
 return{len,triangles:marked.length};
});
const run=inspected.reduce((n,r)=>n+r.len,0),faces=inspected.reduce((n,r)=>n+r.triangles,0);
assert(run>17&&run<20&&faces>500,JSON.stringify(inspected));
console.log(JSON.stringify({pass:true,source:road.id,runM:run,triangles:faces,profile:'same pavement planes'}));

const era=createTheatreRigolaEra(),first={},late={},reloaded={};
era.attach(first);assert.equal(first.visible,true);
era.setHistorical(true);assert.equal(first.visible,false);
era.attach(late);assert.equal(late.visible,false);
era.detach(first);era.setHistorical(false);
assert.equal(late.visible,true);assert.equal(first.visible,false);
era.attach(reloaded);assert.equal(reloaded.visible,true);
console.log('PASS rigola epoch change and streaming lifecycle');
