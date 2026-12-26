// Validate the full projected surface against Three.js before packaging. The
// first vertex of a complex cadastral ring can affect earcut's spatial index.
// Rotating that list preserves every directed edge and all survey coordinates.
import {readFileSync} from 'node:fs';
import {ShapeUtils,Vector2} from '../../dist/assets/vendor/three.core.js';
const payload=JSON.parse(readFileSync(0,'utf8'));
const repaired=[];
function area(ring){
  let a=0;
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)a+=ring[i]*ring[j+1]-ring[i+1]*ring[j];
  return Math.abs(a)*.00005;
}
function vectors(path){
  const ring=[];
  for(let i=0;i<path.length;i+=2)ring.push(new Vector2(path[i]*.01,-path[i+1]*.01));
  return ring;
}
function valid(path,holes,expected){
  const faces=ShapeUtils.triangulateShape(path,holes);
  const pts=[path,...holes].flat();
  let projected=0;
  for(const [a,b,c] of faces){
    const u=pts[a],v=pts[b],w=pts[c];
    projected+=Math.abs((v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x))*.5;
  }
  return Math.abs(projected-expected)<1e-6;
}
for(const [key,cells] of Object.entries(payload.tiles)){
  for(const [i,[,,outer,...inner]] of cells.entries()){
    const expected=area(outer)-inner.reduce((s,p)=>s+area(p),0);
    const path=vectors(outer),holes=inner.map(vectors);
    if(valid(path,holes,expected))continue;
    let solved=false;
    for(let n=1;n<path.length;n++)if(valid(path.slice(n).concat(path.slice(0,n)),holes,expected)){
      repaired.push([key,i,n]);solved=true;break;
    }
    if(!solved)throw Error(key+' '+i+' '+expected);
  }
}
process.stdout.write(JSON.stringify(repaired));
