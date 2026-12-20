import {readFileSync as fs} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {terrainSampler} from '../../dist/js/territory-coordinates.js';
const local=n=>new URL(n,import.meta.url), src=n=>fs(local('../../dist/assets/territory/'+n)),read=n=>JSON.parse(src(n));
const a=read('world.json').terrain,index=read('atlas-relief/index.json'), blobs={};
const arr=b=>new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));
function load(meta) {const b=src(meta.heights);blobs[meta.heights]=createHash('sha256').update(b).digest('hex');if(blobs[meta.heights]!==meta.heightTransport.rawSha256)throw Error('hash '+meta.heights);return {...meta,data:arr(b)};}
const reg=index.filter(g=>['sagunto','palancia'].includes(g.region)).map(g=>{
 const b=src(g.file);blobs[g.file]=createHash('sha256').update(b).digest('hex');
 const q=arr(gunzipSync(b));if(q.length!==g.height*g.width)throw Error('tile dimensions '+g.region);
 for(let j=0;j<g.height;j++)for(let i=j*g.width+1,e=(j+1)*g.width;i<e;i++)q[i]+=q[i-1];
 return {...g,data:q};
});
const h=terrainSampler({base:load(a),detail:load(a.detail),regional:reg});
const grades=[4,10,25,100];
function visible(x,z,p) {
 const a0=a.bounds[0],b0=a.bounds[1],x0=a0+p*Math.floor((x-a0)/p),z0=b0+p*Math.floor((z-b0)/p),u=(x-x0)/p,v=(z-z0)/p;
 const a1=h(x0,z0),b1=h(x0+p,z0),c1=h(x0,z0+p),d1=h(x0+p,z0+p);
 return u+v<=1?a1+(b1-a1)*u+(c1-a1)*v:d1+(c1-d1)*(1-u)+(b1-d1)*(1-v);
}
const fmt=v=>Math.round(v*1000)/1000;
const probe=(E,N)=>{const x=E-730000,z=4395000-N;return [h(x,z),...grades.map(p=>visible(x,z,p))].map(fmt);};
const l=JSON.parse(fs(local('pedrera-sur-retornos-icv.json')));
const results=l.stations.map(p=>({...p,model:probe(p.E,p.N)}));
const cloud=Object.fromEntries(Object.entries(l.campaigns).map(([year,c])=>[year,Object.fromEntries(Object.entries(c.points).map(([a,pts])=>[a,pts.map(([E,N,H])=>({E,N,H,model:probe(E,N)}))]))]));
console.log(JSON.stringify({base:'201f2e7f46b6e65e54277290f0ddac6326243949',crs:l.crs,order:['sampler',...grades],blobs,results,cloud},null,2));
