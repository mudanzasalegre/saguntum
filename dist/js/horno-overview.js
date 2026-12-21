import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HORNO_FRAME,HORNO_SECTION_PROFILE,HORNO_TOWER,HORNO_SKIP,HORNO_BLEEDERS} from './horno-profile.js';

// Drawing-frame LOD only: no textures, interior, controls, lamps, or visit I/O.
// The open armature is important at the scale of the skyline, not just close by.
export function hornoOverview({place,heightAt,maskRing,frame}){
 const group=new THREE.Group(),v=(x,y,z)=>new THREE.Vector3(x,y,z),up=v(0,1,0);
 const material=color=>new THREE.MeshStandardMaterial({color,roughness:.88});
 const lathe=(profile,segments,color)=>new THREE.Mesh(
  new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),segments),material(color)
 );
 const vessel=lathe([...HORNO_SECTION_PROFILE.map(p=>[p.outerRadius,p.y]),[2.23,28.6],[1.45,31.8]],10,0x777e81);
 vessel.name='Vaso y tragante · silueta';group.add(vessel);
 const plinth=lathe([[0,0],[8.7,0],[8.7,.60],[5.50,.60],[5.50,1.65],[3.88,1.65]],12,0xa9a290);
 plinth.name='Cimiento a rasante · silueta';group.add(plinth);
 const beams=[],ducts=[];
 function add(out,a,b,width,depth=width){
  const A=v(...a),B=v(...b),dir=B.clone().sub(A),length=dir.length();
  if(length<.0001)return;
  out.push(new THREE.Matrix4().compose(A.addScaledVector(dir,.5),
   new THREE.Quaternion().setFromUnitVectors(up,dir.multiplyScalar(1/length)),v(width,length,depth)));
 }
 const beam=(a,b,w,d)=>add(beams,a,b,w,d),duct=(a,b,r)=>add(ducts,a,b,r*2,r*2);
 const {x,z,bottom,top,levels}=HORNO_TOWER;
 for(const i of [-x,x])for(const j of [-z,z])beam([i,bottom,j],[i,top,j],.47);
 for(const y of levels){
  for(const j of [-z,z])beam([-x,y,j],[x,y,j],.43);
  for(const i of [-x,x])beam([i,y,-z],[i,y,z],.41);
 }
 for(let k=1;k<levels.length;k++){
  const a=levels[k-1],b=levels[k],d=k%2?-1:1;
  for(const j of [-z,z])beam([-x*d,a,j],[x*d,b,j],.26);
  for(const i of [-x,x])beam([i,a,-z*d],[i,b,z*d],.23);
 }
 for(const [y,end,drop] of [[42,16.45,9],[51,11.1,6]])for(const t of [-4.05,4.05]){
  beam([-5.2,y-.23,t],[end,y-.23,t],.55);
  beam([x,y-drop,t],[end-.12,y-.32,t],.34);
 }
 const {start,end,width,topChordOffset}=HORNO_SKIP;
 const skip=(t,side,rise=0)=>[start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t+rise,side];
 for(const z of [-width*.5,width*.5]){
  beam(skip(0,z),skip(1,z),.34);
  beam(skip(0,z,topChordOffset),skip(1,z,topChordOffset),.29);
  for(let n=0;n<11;n+=2)beam(skip(n/11,z),skip((n+1)/11,z,topChordOffset),.25);
  for(const t of [.08,.35,.66]){const p=skip(t,z);beam([p[0],.17,z],p,.28);}
 }
 const purge=HORNO_BLEEDERS;
 for(const z of purge.z){
  for(const s of [-1,1]){
   const pts=[[s*2.72,27.2,z],[s*4.25,30.5,z],[s*4.25,44.2,z],[s*3.55,47.2,z],[0,purge.bottom,z]];
   for(let i=1;i<pts.length;i++)duct(pts[i-1],pts[i],.61);
  }
  duct([0,purge.bottom,z],[0,purge.cap+purge.radius*.6,z],purge.radius);
  duct([0,61.95,z],[0,64.025,z],.10);
  duct([0,56,z],[1,55.4,z],.65);
  duct([1,55.4,z],[6.7,52.7,z],.65);
  beam([-1.86,purge.top-.10,z],[1.86,purge.top-.10,z],.20,.15);
 }
 function mount(geo,name,color,items){
  const m=new THREE.InstancedMesh(geo,material(color),items.length);
  m.name=name;items.forEach((value,i)=>m.setMatrixAt(i,value));m.computeBoundingSphere();group.add(m);
 }
 // Keep the near model's two transverse end girders between the side beams.
 // The decks, railings and the bays under these cantilevers stay open here.
 beam([16.27,41.74,-4.05],[16.27,41.74,4.05],.24,.42);
 beam([11,50.75,-4.05],[11,50.75,4.05],.20,.38);
 mount(new THREE.BoxGeometry(1,1,1),'Celosía y skip abierto · silueta',0x667678,beams);
 mount(new THREE.CylinderGeometry(.5,.5,1,6),'Tubos pantalón y purgas · silueta',0x979e9d,ducts);
 // Carry the near model's maintenance tiers through the distant hand-off.
 // Visible envelope only; no detailed rails or walk surface.
 const lips=[[10.4,6.0440625],[13.3,5.73224649],[16.4,5.37195008],[19.5,5.35],[22.2,5.35],[24.9,5.35],[28.4,5.65]];
 const rimProfile=[[.35,-.5],[1,-.5],[1,.5],[.35,.5],[.35,-.5]];
 const rims=new THREE.InstancedMesh(new THREE.LatheGeometry(
  rimProfile.map(([r,y])=>new THREE.Vector2(r,y)),12),material(0x788081),lips.length);
 rims.name='Cantos de las pasarelas · silueta';
 lips.forEach(([y,r],i)=>rims.setMatrixAt(i,new THREE.Matrix4()
  .makeScale(r,y===24.9?.24:.08,r).setPosition(0,y-.045,0)));
 rims.computeBoundingSphere();group.add(rims);
 // Preserve the main air ring below the maintenance tiers. These are the
 // detailed model's local dimensions, with no small outlets or access geometry.
 const airRing=new THREE.TorusGeometry(6,.43,6,24);
 airRing.rotateX(-Math.PI/2);airRing.translate(0,9.20,0);
 // Exterior air-feed bend from the detailed model, kept open at the mouth.
 // Match the near alignment and outer radius, without interior lining or access.
 const inletCurve=new THREE.CatmullRomCurve3([[-8.6,9.2,-2],[-7.3,9.2,-2],[-6,9.2,-1.2]].map(p=>v(...p)),false,'centripetal');
 const inlet=new THREE.TubeGeometry(inletCurve,4,.43,6,false);
 const air=new THREE.Mesh(mergeGeometries([airRing,inlet]),material(0xb4bebd));
 airRing.dispose();inlet.dispose();
 air.name='Tubo anular de aire · silueta';group.add(air);
 // The detail constructor rotates in the older drawing grid before
 // projecting to UTM. Register the extended skip in that exact local
 // frame as well, or the end of the incline slides sideways.
 group.matrixAutoUpdate=false;
 group.matrix.makeRotationY(HORNO_FRAME.yaw).premultiply(new THREE.Matrix4().set(
  frame.a,0,frame.b,place.x,0,1,0,heightAt(place.x,place.z),frame.c,0,frame.d,place.z,0,0,0,1
 ));
 // Reuse the authored reception envelope in the same registered drawing frame.
 // Coordinates are the four mainCoordinates of horno-context (not the corridor).
 const shell=[[8.2743378,29.3248061,4.4,10.7],[2.0177709,34.183887,4.3947908,10.6883978],[-10.1786584,18.7307775,2.2,5.8],[-4.0797642,13.9241667,2.2020223,5.8045043]];
 const pos=[],q=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d);
 const box=(low,high)=>{q(...low);q(...high.slice().reverse());
  for(let i=0;i<4;i++){const j=(i+1)%4;q(low[i],high[i],high[j],low[j]);}};
 box(shell.map(([x,z,b])=>[x,b,z]),shell.map(([x,z,b,t])=>[x,t,z]));
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const base=group.matrix.elements[13];
 for(const t of [.62,.86])for(const u of [.18,.82]){
  const [x,z,b]=mix(mix(shell[0],shell[3],t),mix(shell[1],shell[2],t),u);
  const wp=v(x,0,z).applyMatrix4(group.matrix),low=heightAt(wp.x,wp.z)-base-.12;
  const ring=y=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*.12,y,z+j*.12]);
  if(low<b)box(ring(low),ring(b));
 }
 // Independent covered corridor, only its existing near-model envelope.
 // Drawing-frame corners derived from the native corridor (not cat heights).
 // Keep both ends and the space below its raised deck open.
 const corridor=[[13.023412,23.5390787,1.2],[9.3066113,26.7209993,1.2],
  [-6.6669883,8.0622416,5.7],[-2.9501877,4.880321,5.7]];
 const at=(p,dy)=>[p[0],p[2]+dy,p[1]];
 const roof=2.415,head=2.4,sill=.22;
 const roofEnd=[mix(corridor[1],corridor[2],.9973333333),mix(corridor[0],corridor[3],.9973333333)];
 q(at(corridor[0],roof),at(corridor[1],roof),...roofEnd.map(p=>at(p,roof)));
 for(const [a,b] of [[corridor[0],corridor[3]],[corridor[1],corridor[2]]])
  q(at(a,sill),at(b,sill),at(b,head),at(a,head));
 const inset=(1-2.6/4.8927727935)/2;
 q(at(mix(corridor[0],corridor[1],inset),.03),at(mix(corridor[1],corridor[0],inset),.03),
  at(mix(corridor[2],corridor[3],inset),.03),at(mix(corridor[3],corridor[2],inset),.03));
 const building=new THREE.BufferGeometry();building.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 building.computeVertexNormals();
 const cabin=new THREE.Mesh(building,new THREE.MeshStandardMaterial({color:0xbabbb3,roughness:.88,side:THREE.DoubleSide}));
 cabin.name='Pabellón audiovisual · reserva';group.add(cabin);
 // Replace the exact vertical proxy only for drawing; it still guards walking.
 group.userData.legacyVisualClaimIds=['cat-8532501YJ3983S_part3-0','cat-8532501YJ3983S_part2-0'];
 // Preserve the deployed legacy mask byte-for-byte, including its current
 // navigation semantics. The visual representation is not a new exclusion.
 group.userData.claims=[maskRing(Array.from({length:16},(_,i)=>({x:place.x+8.8*Math.cos(i*Math.PI/8),z:place.z+8.8*Math.sin(i*Math.PI/8)})))];
 return group;
}
