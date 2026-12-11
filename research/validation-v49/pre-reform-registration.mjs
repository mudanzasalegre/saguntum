import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_CONTROL as c,registerPreReformTheatre} from '../../dist/js/theatre-pre-reform-registration.js';
import {PRE_REFORM_STAGE as s} from '../../dist/js/theatre-pre-reform.js';
const p=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const sheet=new T.Group(),root=registerPreReformTheatre(sheet,p);root.updateMatrixWorld(true);
const o=sheet.localToWorld(new T.Vector3()),e=sheet.localToWorld(new T.Vector3(-40,0,0));
const a=p(...c.eastAxisPoint);
assert(e.x>o.x&&e.z>o.z&&new T.Vector2(e.x-a.x,e.z-a.z).length()<.09);
const t=s.outline.slice(2).map(([x,z])=>sheet.localToWorld(new T.Vector3(x,s.deckY,z)));
assert(t[0].x<o.x&&t[0].z<o.z&&t[1].x>o.x&&t[1].z<o.z);
assert(Math.abs(t[0].distanceTo(t[1])-37.09)<.03);assert(Math.abs(o.y-86.1)<.01);
const z=sheet.localToWorld(new T.Vector3(0,0,37.18));assert(z.x<o.x&&z.z>o.z);
assert(root.userData.historicalEra==='before-1990');
console.log(JSON.stringify({pass:true,mirroredX:true,rearStageWidthM:t[0].distanceTo(t[1]),datumM:o.y}))
