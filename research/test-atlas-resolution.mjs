import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {atlasProfile} from '../dist/js/atlas-render-policy.js';

registerThreeTestLoader();
globalThis.location=new URL('https://example.test/#atlas');
globalThis.window={addEventListener(){}};
const stored=new Map();
globalThis.localStorage={getItem:key=>stored.get(key)??null,setItem:(key,value)=>stored.set(key,value)};
const T=await import('three');
const {atlasResolution}=await import('../dist/js/atlas-graphics.js');

function fixture(width,height,dpr,coarse,constrained=false,safe=false){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height,devicePixelRatio:dpr,matchMedia:()=>({matches:coarse})});
 location.search=safe?'?atlas3d=seguro':'';
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{hardwareConcurrency:constrained?4:8,deviceMemory:constrained?4:8}});
 const profile=atlasProfile({width,height,dpr,coarse,threads:navigator.hardwareConcurrency,memory:navigator.deviceMemory,safe});
 const buffers=[];
 const renderer={atlasProfile:profile,domElement:{width:0,height:0},capabilities:{maxTextureSize:8192},setPixelRatio(value){
  const buffer=[Math.floor(innerWidth*value),Math.floor(innerHeight*value)];
  assert(buffer[0]*buffer[1]<=this.atlasProfile.maxPixels);
  [this.domElement.width,this.domElement.height]=buffer;buffers.push(buffer);
 }};
 const control=atlasResolution(renderer),camera=new T.PerspectiveCamera();
 let time=0;
 function frames(count,step,move=false){
  for(let n=0;n<count;n++){
   if(move)camera.position.x+=1;
   control.tick(time,camera);time+=step;
  }
 }
 return {control,camera,buffers,frames};
}

{
 const {control,frames,buffers}=fixture(1920,1080,2,false);
 frames(300,45,true);
 const moving=control.status().pixelRatio;
 assert(moving<1,'sustained slow movement should lower navigation resolution');
 frames(60,17);
 assert.equal(control.status().settled,true);
 assert.equal(control.status().bufferWidth,3840);assert.equal(control.status().bufferHeight,2160);
 assert.deepEqual(buffers.at(-1),[3840,2160],'stationary 1080p Retina camera should recover a 4K framebuffer');
 const changes=buffers.length;frames(300,16);
 assert.equal(changes,buffers.length,'steady pose must not repeatedly resize the framebuffer');
 frames(2,17,true);assert.equal(control.status().pixelRatio,moving,'reuse the previous navigation budget');
 control.setMode('high');frames(1,17,true);assert.equal(control.status().pixelRatio,2);
 control.setMode('invalid');assert.equal(control.status().mode,'high');
 assert.equal(fixture(1920,1080,2,false).control.status().mode,'high');
 control.setMode('eco');frames(60,17);assert(control.status().pixelRatio<=1);
 stored.clear();
}
{
 const {control,frames,buffers}=fixture(1024,1366,2,true);
 frames(60,17);assert.deepEqual(buffers.at(-1),[2048,2732]);
 Object.assign(globalThis,{innerWidth:1366,innerHeight:1024});
 control.resize();frames(60,17);assert.deepEqual(buffers.at(-1),[2732,2048]);
 frames(90,120);assert.equal(control.status().pixelRatio,2,'stationary labels stay sharp');
 frames(90,120,true);assert(control.status().pixelRatio>=.85&&control.status().pixelRatio<1.35,'sub-12 FPS during movement reduces the render cost');
 control.reset();frames(1,17);assert.equal(control.status().settled,false);
}
{
 const {frames,buffers}=fixture(375,812,3,true);frames(40,34);
 assert.deepEqual(buffers[0],[656,1421]);assert.deepEqual(buffers.at(-1),[1125,2436]);
}
for(const [width,height,coarse,safe] of [[3840,2160,false,false],[390,844,true,false],[390,844,true,true]]){
 const device=fixture(width,height,3,coarse,true,safe),profile=device.control.status();
 device.control.setMode('high');device.frames(3,34,true);
 const [w,h]=device.buffers.at(-1);assert(w*h<=profile.pixelBudget);
 if(safe){assert(w<=2*width&&h<=2*height&&w*h<=1200000);assert.equal(profile.shadowMap,0);}
 stored.clear();
}
console.log('PASS: movement, idle detail, framebuffer caps, stationary overload, stable allocations, recovery, tablet rotation, persisted modes.');
