import {THREE,data,project} from './theatre-scene.mjs';
const {createHeightSampler}=await import('../../dist/js/terrain.js');
const {createTheatre}=await import('../../dist/js/theatre.js');
const ctx=new Proxy({measureText:s=>({width:String(s).length*8})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>ctx}),querySelector:()=>({checked:true})};
const heightAt=createHeightSampler(data('elevation')),g=createTheatre({heightAt,project,data:data('cartography'),visitData:data('theatre-visit')});g.updateMatrixWorld(true);
const q=g.userData.visit.qa.westExit08,r=g.userData.environs.qa.westAccess08;
const ring=[],deck=[];g.traverse(o=>{if(o.isMesh&&o.userData.component==='segundo-anillo')ring.push(o);if(o.isMesh&&o.userData.component==='entorno-pasarela-oeste')deck.push(o);});
const check=(x,s)=>{if(!x)throw Error(s);};
check(q&&ring.length&&deck.length&&q.beyondRingCertified===false,'presence and scope');
const ray=new THREE.Raycaster(),a=q.angle,origin=(rx,y,side=0)=>g.localToWorld(new THREE.Vector3(Math.cos(a)*rx-Math.sin(a)*side,y,Math.sin(a)*rx+Math.cos(a)*side)),dir=new THREE.Vector3(-Math.cos(a),0,-Math.sin(a)).transformDirection(g.matrixWorld);
const fixtures=[{label:'sill',y:.25,side:0,expected:false},{label:'head',y:1.55,side:0,expected:false},{label:'jamb-left',y:1.25,side:-.69,expected:false},{label:'jamb-right',y:1.25,side:.69,expected:false},{label:'beyond-frame',y:1.25,side:1.23,expected:true},{label:'crown',y:2.6,side:0,expected:true}];
for(const x of fixtures){ray.set(origin(43.1,q.level+x.y,x.side),dir);ray.far=2.65;x.hit=!!ray.intersectObjects(ring,false).length;check(x.hit===x.expected,x.label);}
let floorDelta=Math.abs(r.ends.at(-1).deck-q.level);check(floorDelta<.005,'deck top matches aperture sill');
const d={pass:true,ringChecks:fixtures,floorDelta,nativeDatumUnregistered:true,beyondRingCertified:false,gate:q,passage:r};
console.log(JSON.stringify(d,null,2));
