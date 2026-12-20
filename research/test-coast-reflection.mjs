import test from 'node:test';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {waterInView}=await import('../dist/js/coast-reflection.js');
const {createWaterMask,createWaterGeometry}=await import('../dist/js/coast-environment.js');

const sea=({outer,holes=[]})=>{
 const mask=createWaterMask({polygons:[{outer,holes}]},(x,z)=>({x,z}));
 const water=new T.Mesh(createWaterGeometry(mask));
 water.rotation.x=-Math.PI/2;water.position.y=.08;water.updateMatrixWorld(true);
 return water;
};
function camera(eye,aim,aspect=1,fov=38,far=65000){
 const cam=new T.PerspectiveCamera(fov,aspect,.1,far);
 cam.position.fromArray(eye);cam.lookAt(...aim);cam.updateMatrixWorld(true);
 return cam;
}

test('Mediterráneo fuera del encuadre, horizonte, rasante y fondo de la calle',()=>{
 const inView=waterInView(),water=sea({outer:[[5000,-15000],[47000,-15000],[47000,39000],[5000,35000]]});
 for(const aspect of [.52,1,1.77,2.4]){
  assert.equal(inView(water,camera([0,24,0],[0,0,50],aspect)),false);
  assert.equal(inView(water,camera([0,30,0],[10,0,10],aspect)),false);
  assert.equal(inView(water,camera([0,150,0],[9000,0,100],aspect)),true);
  assert.equal(inView(water,camera([0,50,5],[0,50,100],aspect)),true);
  assert.equal(inView(water,camera([0,70,0],[9000,0,0],aspect,25,4000)),false);
  assert.equal(inView(water,camera([0,70,0],[-9000,0,0],aspect)),false);
 }
});
test('Cámara sobre el mar y en el interior de una isla, con y sin índices',()=>{
 const inView=waterInView(),water=sea({outer:[[-80,-80],[80,-80],[80,80],[-80,80]],holes:[[[-10,-10],[-10,10],[10,10],[10,-10]]]});
 for(let i=0;i<2;i++){
  assert.equal(inView(water,camera([0,8,0],[0,0,0])),false);
  assert.equal(inView(water,camera([0,40,0],[0,0,0])),true);
  assert.equal(inView(water,camera([50,4,50],[50,0,50])),true);
  assert.equal(inView(water,camera([2,4,50],[2,50,50])),false);
  if(!i)water.geometry=water.geometry.toNonIndexed();
 }
});
test('Toda intersección visible en el plano conserva el reflejo',()=>{
 const inView=waterInView(),water=sea({outer:[[3100,-240],[5417,387],[5250,1200],[3200,1820]]});
 const ray=new T.Raycaster(),ndc=new T.Vector2();
 let positives=0,negatives=0;
 for(let i=0;i<140;i++){
  const cam=camera([4000+Math.cos(i)*2200,3+(i*241)%770,650+Math.sin(7*i)*1670],
   [3800+Math.cos(i*3)*2100,0,550+Math.cos(i*4)*1800],i%2?.54:1.83,i%3?51:78);
  const hits=inView(water,cam);
  if(!hits)negatives++;
  let visible=false;
  for(let ix=-5;ix<=5;ix++)for(let iy=-5;iy<=5;iy++){
   ray.setFromCamera(ndc.set(ix/5,iy/5),cam);
   if(ray.intersectObject(water,false).length)visible=true;
  }
  if(visible){positives++;assert.ok(hits,'encuadre '+i);}
 }
 assert.ok(positives>=40&&negatives>=10);
});
