import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {registerThreeTestLoader} from '../three-test-loader.mjs';

registerThreeTestLoader();
if(process.env.HORNO_CONTEXT_BASELINE){
  const original=fs.readFileSync(process.env.HORNO_CONTEXT_BASELINE,'utf8');
  registerHooks({load(url,context,nextLoad){
    if(url.endsWith('/dist/js/horno-context.js'))return {format:'module',source:original,shortCircuit:true};
    return nextLoad(url,context);
  }});
}
const THREE=await import('three');
const {createHornoContext}=await import('../../dist/js/horno-context.js');
const {createCanvas}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.document={createElement:()=>createCanvas(128,128)};
const data=JSON.parse(fs.readFileSync(new URL('../../dist/assets/data/horno-context.json',import.meta.url)));
const visit=JSON.parse(fs.readFileSync(new URL('../../dist/assets/data/horno-visit.json',import.meta.url)));
const context=createHornoContext({contextData:data,visitData:visit,heightAt:()=>3});
try{
 const ramp=context.qa.ramps.find(({id})=>id==='horno-reception-covered-ramp');
 const bridge=context.qa.ramps.find(({id})=>id==='horno-crisol-connection');
 const [x,y,z]=bridge.start;
 const [ax,,az]=ramp.start,[bx,,bz]=bridge.end;
 const [dx,dz]=[x-ax,z-az],[vx,vz]=[bx-x,bz-z];
 const L=Math.hypot(dx,dz),B=Math.hypot(vx,vz);
 const side=Math.sign(dx*vz-dz*vx);
 const rampOutside=[x+side*1.3*dz/L,z-side*1.3*dx/L];
 const bridgeOutside=[x+side*vz/B,z-side*vx/B];
 const rp=[rampOutside[0]-x,rampOutside[1]-z];
 const bp=[bridgeOutside[0]-x,bridgeOutside[1]-z];
 const expectedArea=Math.abs(rp[0]*bp[1]-rp[1]*bp[0])/2;

 // Test mesh, not an asserted metadata tag: measure at the deck level and do
 // not count any lower road, furnace foundation, or walls below that level.
 const ray=new THREE.Raycaster(),meshes=[];
 context.group.traverse(o=>{
  if(o.isMesh&&o.userData.component==='horno-acceso'&&o.userData.materialKind==='pavilion-floor')meshes.push(o);
 });
 const at=(u,v)=>[x+rp[0]*u+bp[0]*v,z+rp[1]*u+bp[1]*v];
 const cast=(xx,zz)=>{
  ray.set(new THREE.Vector3(xx,y+.19,zz),new THREE.Vector3(0,-1,0));
  ray.far=.22;
  return ray.intersectObjects(meshes,false).find(h=>Math.abs(h.point.y-y)<.02)??null;
 };
 const rays=[];
 for(let i=1;i<=7;i++)for(let j=1;j<=7-i;j++)rays.push(at(i/8,j/8));
 const hits=rays.filter(p=>cast(...p)).length;
 const controls=[at(.6,.55),at(.98,.35),at(.28,1)].map(p=>Boolean(cast(...p)));
 const deckControls=[cast(x-dx/L*.1,z-dz/L*.1),cast(x+vx/B*.15,z+vz/B*.15)].map(Boolean);
 const result={
  pass:ramp.end.every((a,k)=>a===bridge.start[k])&&Math.abs(y-(3+5.73))<1e-8&&bridge.widthM===2&&Number.isFinite(expectedArea)&&Math.abs(expectedArea-.6135)<.004&&
    controls.every(c=>!c)&&deckControls.every(Boolean)&&(process.env.HORNO_CONTEXT_BASELINE?hits===0:hits===rays.length&&Math.abs(bridge.deckJoin.areaM2-expectedArea)<1e-8),
  result:process.env.HORNO_CONTEXT_BASELINE?'baseline':'candidate',
  raysThroughFormerGap:rays.length,deckHits:hits,areaM2:+expectedArea.toFixed(5),
  outsideControls:controls,adjacentDeckControls:deckControls,
  unchangedCenters:{rampStart:ramp.start,rampEnd:ramp.end,bridgeEnd:bridge.end,widthM:bridge.widthM,surfaceLiftM:bridge.surfaceLiftM},
 };
 console.log(JSON.stringify(result,null,2));
 if(!result.pass)process.exitCode=1;

 if(process.env.HORNO_DECK_DIAGRAM&&!process.env.HORNO_CONTEXT_BASELINE){
  const canvas=createCanvas(944,469),c=canvas.getContext('2d');
  c.fillStyle='#13242d';c.fillRect(0,0,944,469);
  const words=(s,X,Y,color='#dfe6dc',font='16px sans-serif')=>{c.fillStyle=color;c.font=font;c.fillText(s,X,Y)};
  const panel=(X,after)=>{
   const Y=136, scale=64, p=([u,v])=>[X+210+(u-x)*scale,Y+128+(v-z)*scale], pivot=[x,z];
   const draw=(positions,fill,stroke='#293a40')=>{
    c.beginPath();positions.map(p).forEach(([U,V],i)=>i?c.lineTo(U,V):c.moveTo(U,V));c.closePath();
    c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=1.5;c.fill();c.stroke();
   };
   c.fillStyle='#22343b';c.fillRect(X+5,118,437,268);
   const rm=[2*x-rampOutside[0],2*z-rampOutside[1]],bm=[2*x-bridgeOutside[0],2*z-bridgeOutside[1]];
   const rz=2.1,be=2.0;
   draw([rampOutside,rm,[rm[0]-dx/L*rz,rm[1]-dz/L*rz],[rampOutside[0]-dx/L*rz,rampOutside[1]-dz/L*rz]],'#9aaea8');
   draw([bridgeOutside,bm,[bm[0]+vx/B*be,bm[1]+vz/B*be],[bridgeOutside[0]+vx/B*be,bridgeOutside[1]+vz/B*be]],'#9aaea8');
   draw([pivot,rampOutside,bridgeOutside],after?'#7fb79c':'#b36052',after?'#518d74':'#ffb3a4');
   for(const [a,b] of rays.map(p)){c.beginPath();c.arc(a,b,1.8,0,2*Math.PI);c.fillStyle=after?'#153e37':'#512920';c.fill();}
   words(after?'Después · suelo continuo':'Antes · hueco en el giro',X+12,105,after?'#ade3c7':'#ffc5b4','bold 23px sans-serif');
   words('Rampa cubierta',X+19,148,'#e2eee6','14px sans-serif');
   words('Hacia el crisol',X+21,351,'#e2eee6','14px sans-serif');
   c.lineWidth=3;c.strokeStyle='#e2eee6';c.beginPath();c.moveTo(X+340,357);c.lineTo(X+404,357);c.stroke();
   words('1 m',X+363,349,'#e2eee6','13px sans-serif');
  };
  words('Alto Horno n.º 2 · unión de la pasarela de visita',25,46,'#fff2d6','bold 28px sans-serif');
  words('Planta esquemática de las mallas del Atlas y del Simulador, no levantamiento del edificio.',25,71);
  panel(17,false);panel(486,true);
  words('21 rayos sobre el hueco: 0 impactos antes, 21 después. Se mantienen centros, cota y recorrido.',25,418,'#c7ddd4','16px sans-serif');
  words('Superficie incorporada en el modelo: '+expectedArea.toFixed(2).replace('.',',')+' m². No representa una medición in situ.',25,442,'#a5bbb4','14px sans-serif');
  fs.writeFileSync(path.resolve(process.env.HORNO_DECK_DIAGRAM),canvas.toBuffer('image/webp'));
 }
}finally{context.dispose();}
