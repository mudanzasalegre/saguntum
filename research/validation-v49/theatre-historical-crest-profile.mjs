import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import * as T from '../../dist/assets/vendor/three.core.js';
import {createPreReformTheatreCavea} from '../../dist/js/theatre-pre-reform-cavea.js';
import {LEGACY_OUTER_WALL} from '../../dist/js/theatre-pre-reform-outer-wall.js';

const axis = 2589;
const pxPerMetre = (3027 - 1714) / 30;
const design = [12, 14, 16, 18, 21, 23, 25];
const storedY = [[1360,1356],[1359,1356],[1358,1354],[1359,1352],[1358,1358],[1358,1355],[1359,1355]];
const storedSkew = [-.0007869117522415598,-.0013776650273825907,-.0017761258625313852];
const expectedPDF = 'dab756250ebb39b76aaa8fa920fef8ad862896e10d10346af4cdc9c92eeb5d30';
const xs = design.map(x => [-1,1].map(s => Math.round(axis + s*x*pxPerMetre)));
const round = v => +v.toFixed(5);

function inspect(path) {
 const pdf = readFileSync(path);
 assert.equal(createHash('sha256').update(pdf).digest('hex'),expectedPDF,'Not the measured AA-013_09 document');
 const raster = execFileSync('pdftoppm',['-gray','-scale-to','5200','-singlefile',path],{maxBuffer:24_000_000});
 const header = /^P5\n5200 3678\n255\n/.exec(raster.subarray(0,40).toString('ascii'));
 assert(header,'Expected Poppler P5, 5200 × 3678');
 const pixels = raster.subarray(header[0].length);
 assert.equal(pixels.length,5200*3678);
 function pickY(x,threshold=130) {
  let best=-1,pick;
  for(let y=1349;y<=1366;y++){
   let score=0;
   for(let p=x-16;p<=x+16;p++)if(pixels[y*5200+p]<threshold)score++;
   if(score>best){best=score;pick=y;}
  }
  assert(best>0, 'No ink in registered lip band');
  return pick;
 }
 function center(x,yMin,yMax){
  let sum=0,weight=0;
  for(let y=yMin;y<=yMax;y++)for(let p=x-25;p<x+25;p++){
   const w=Math.max(0,170-pixels[y*5200+p]);sum+=y*w;weight+=w;
  }
  assert(weight>0,'Missing horizontal control');
  return sum/weight;
 }
 const skew = [[1800,2900,2346,2355],[600,4600,1105,1118],[1100,4200,2598,2619]]
  .map(([l,r,t,b]) => (center(r,t,b)-center(l,t,b))/(r-l));
 return {y:xs.map(p => p.map(x=>pickY(x))),skew,sensitivity:xs.map(p=>[130,155,185].map(threshold=>p.map(x=>pickY(x,threshold))))};
}

assert(process.argv.length <= 3,'Usage: node theatre-historical-crest-profile.mjs [AA-013_09.pdf]');
const optionalPath = process.argv[2];
const paper = optionalPath ? inspect(optionalPath) : {y:storedY,skew:storedSkew};
if(optionalPath){
 assert.deepEqual(paper.y,storedY,'The newly sampled PDF pixels differ from the documented reading');
 for(const [i,v] of paper.skew.entries())assert(Math.abs(v-storedSkew[i])<.00015,'Horizontal reference skew differs');
 for(const [i,reads] of paper.sensitivity.entries())for(const pair of reads)assert(pair.every((y,j)=>Math.abs(y-storedY[i][j])<=1));
}
const g = createPreReformTheatreCavea();
g.updateMatrixWorld(true);
const wall = g.getObjectByName('Teatro anterior a 1990 · muro alto · cinco huecos documentados');
assert(wall?.isMesh && wall.userData.historicalEra === 'before-1990' && wall.userData.noPhysicalAccessClaim);
const geometry = wall.geometry;
const baseline = {vertices:geometry.attributes.position.count,triangles:geometry.index?geometry.index.count/3:geometry.attributes.position.count/3};
const warp = (angle,r) => r/34*(.15*Math.sin(4*angle+.2)+.10*Math.cos(3*angle+.26));

function modelY(x,off) {
 const r=LEGACY_OUTER_WALL.innerRadius;
 let low=0,high=Math.PI;
 for(let i=0;i<32;i++){
  const a=(low+high)/2;
  if((r+warp(a,r))*Math.cos(a)>x)low=a;else high=a;
 }
 const radius=r+warp((low+high)/2,r)+off;
 const z=Math.sqrt(radius*radius-x*x);
 const hit=new T.Raycaster(new T.Vector3(x,43,z),new T.Vector3(0,-1,0)).intersectObject(wall,false)[0];
 assert(hit?.face?.normal.y>.95, 'Expected upper face');
 return hit.point.y;
}
const rows=design.map((x,i) => {
 const [xe,xw]=xs[i],[ye,yw]=paper.y[i];
 const differences=paper.skew.map(m=>(yw-ye-m*(xw-xe))/pxPerMetre);
 const modelOffsets=[.035,.06,.12];
 const model=modelOffsets.map(offset => [-x,x].map(q=>modelY(q,offset)));
 return {x, sourceEast:[xe,ye], sourceWest:[xw,yw], rawEastMinusWest:round((yw-ye)/pxPerMetre),
  rectifiedRange:[round(Math.min(...differences)),round(Math.max(...differences))],
  readableRangeWithPixelAllowance:[round(Math.min(...differences)-2/pxPerMetre),round(Math.max(...differences)+2/pxPerMetre)],
  modelEastWest:model[0].map(round),modelEastMinusWestByOffset:model.map(([e,w])=>round(e-w))};
});
console.log(JSON.stringify({scope:'Historical cavea inner lip only; not a geometry acceptance test',pdfReread:!!optionalPath,
 pixelsPerMetre:pxPerMetre,axis,skew:paper.skew,thresholdReadings:paper.sensitivity,model:baseline,rows},null,2));
