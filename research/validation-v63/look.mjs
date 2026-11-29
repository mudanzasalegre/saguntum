import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {atlasLook, lookRate} from '../../dist/js/atlas-look.js';

registerThreeTestLoader();
const {PerspectiveCamera,Vector3} = await import('three');
const {OrbitControls} = await import('three/addons/controls/OrbitControls.js');
const camera = new PerspectiveCamera(38,1,.1,10000);
const controls = new OrbitControls(camera);
const limit = Math.PI*.485;
controls.maxPolarAngle = limit;
const region = [-20,-20,20,20], look = atlasLook(camera,controls);
const near = (a,b) => assert(a.distanceTo(b)<1e-7, `${a.toArray()} != ${b.toArray()}`);
const direction = () => camera.getWorldDirection(new Vector3());
function frame() { controls.update(1/60); look.applyBank(); }

for (const radius of [1.5,40,1500]) {
  controls.target.set(0,4,0);
  camera.position.set(0,4+radius*.1,radius);
  const eye=camera.position.clone(), reach=eye.distanceTo(controls.target);
  const firstTarget=controls.target.clone();
  frame();
  for (let i=0;i<240;i++) {
    look.turn(1,0,0,2*Math.PI/lookRate/240,region);
    frame();
    near(camera.position,eye);
    assert(Math.abs(eye.distanceTo(controls.target)-reach)<1e-7);
    const [w,n,e,s]=look.bounds(region),t=controls.target;
    assert(t.x>=w-1e-8 && t.z>=n-1e-8 && t.x<=e+1e-8 && t.z<=s+1e-8);
  }
  near(controls.target,firstTarget);
  for (const sign of [1,-1]) {
    for (let i=0;i<180;i++) { look.turn(0,sign,0,1/60,region); frame(); }
    near(camera.position,eye);assert(direction().y*sign>.98);
  }
  look.turn(0,1,0,.6,region);frame();
  const ray=direction(),target=controls.target.clone(),levelRotation=camera.quaternion.clone();
  look.turn(0,0,1,.4,region);frame();const banked=camera.quaternion.clone();
  for(let i=0;i<12;i++)frame();
  assert(banked.angleTo(camera.quaternion)<1e-7);near(direction(),ray);near(camera.position,eye);near(controls.target,target);
  assert(banked.angleTo(levelRotation)>.3);
  look.level();frame();assert(levelRotation.angleTo(camera.quaternion)<1e-7);near(direction(),ray);
  look.reset();assert.equal(controls.maxPolarAngle,limit);assert.equal(look.bounds(region),region);
}
console.log('Giro de 360°, inclinación vertical, eje óptico, horizonte y límites regionales verificados con OrbitControls.');
