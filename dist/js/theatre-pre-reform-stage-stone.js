import * as T from '../assets/vendor/three.core.js';

// The eastern interruption by the 1970 slab in AA-013_02/03/04.
// Only the larger raised patch is independently readable in the two photos.
// Heights and individual blocks are interpretative; do not extend to the
// smaller edge contour or infer what continued under the concrete.
export const LEGACY_STAGE_STONE=Object.freeze({
 footprint:Object.freeze([[-9.65,-9.6],[-5.65,-9.6],[-5.22,-10.65],[-4.15,-12.86],[-4.41,-13.03],[-6.58,-13.04],[-6.98,-12.55],[-8.26,-12.61],[-9.06,-13.02],[-10.81,-12.93],[-10.76,-12.04],[-10.52,-11.61],[-10.05,-11.02]].map(Object.freeze)),
 maxRise:.79,
 surveyedHeight:false
});
// Independent, seamless variation for the rough stone at the edge of the
// slab. Close archival photos resolve varied grain, not joints or a quarry.
function legacyStageStoneFinish(){
 const n=128,bytes=new Uint8Array(n*n*4);
 const salt=(x,y,n)=>{
  let h=(Math.imul(x%n+23,1597334677)^Math.imul(y%n+49,3812015801)^n)>>>0;
  h=Math.imul(h^(h>>>16),2146121005)>>>0;return ((h^(h>>>15))>>>0)/4294967295-.5;
 };
 const ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
 const noise=(u,v,k)=>{
  const x=Math.floor(u*k),y=Math.floor(v*k),du=ease(u*k-x),dv=ease(v*k-y);
  return mix(mix(salt(x,y,k),salt(x+1,y,k),du),mix(salt(x,y+1,k),salt(x+1,y+1,k),du),dv);
 };
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=i/n,v=j/n,c=Math.max(201,Math.min(255,Math.round(239+15*noise(u,v,6)+16*noise(u,v,23)+19*noise(u,v,53))));
  bytes.set([c,c,c,255],(j*n+i)*4);
 }
 const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 t.name='Moteado mineral del resto junto al tablero';
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
 return t;
}

export function createLegacyStageStone(deckY){
 const {footprint:ring,maxRise}=LEGACY_STAGE_STONE;
 const g=new T.Group();
 g.name='Teatro anterior a 1990 · resto junto al tablero de 1970';
 g.userData={historicalEra:'before-1990',component:'legacy-stage-stone',physicalAccess:false,surveyedHeight:false,source:'AA-013_02/03/04; UV p.6; Arquia p.6'};
 const store=Array.from({length:6},()=>({p:[],uv:[],col:[]}));
 let seed=41031;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 function emit(i,pts,t){
  const o=store[i];
  for(const [x,y,z] of pts){o.p.push(x,y,z);o.uv.push(x*.79+z*.37,y*.95+z*.31);o.col.push(t,t*.989,t*.979);}
 }
 const high=(x,z)=>{
  const l=Math.exp(-((x+8.08)**2/5.15+(z+11.52)**2/1.82));
  const r=Math.exp(-((x+6.53)**2/3.2+(z+11.21)**2/1.72));
  return Math.min(maxRise,.105+.55*l+.22*r);
 };
 function polygon(x,z){
  let a=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [u,v]=ring[i],[p,q]=ring[j];
   if((v>z)!==(q>z)&&x<(p-u)*(z-v)/(q-v)+u)a=!a;
  }
  return a;
 }
 // Neutral low core gives volume under the scattered stone faces. It is
 // no wall attribution or reconstruction of work beneath the slab.
 const [cx,cz]=[-7.55,-11.63],y0=deckY-.008;
 const section=(k,pt)=>{
  const x=cx+(pt[0]-cx)*k,z=cz+(pt[1]-cz)*k;
  const level=k===1?.018:Math.min(.36,high(x,z)*(.78+(1-k)*.15));
  return [x,deckY+level,z];
 };
 const bands=[1,.87,.61,.32];
 for(let j=1;j<bands.length;j++){
  const a=ring.map(p=>section(bands[j-1],p)),b=ring.map(p=>section(bands[j],p));
  for(let i=0;i<ring.length;i++){
   const k=(i+1)%ring.length,shade=.86+.14*rand();
   emit(0,[a[i],a[k],b[k],a[i],b[k],b[i]],shade);
  }
 }
 const inner=ring.map(p=>section(bands.at(-1),p));
 for(let i=0;i<inner.length;i++)emit(0,[inner[i],inner[(i+1)%inner.length],[cx,deckY+.36,cz]],.94+.08*rand());
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const a=section(1,ring[i]),b=section(1,ring[(i+1)%ring.length]);
  emit(0,[[x,y0,z],[u,y0,v],b,[x,y0,z],b,a],.91);
 }
 function chip(x,z,w,d,y,h,k){
  const ang=rand()*Math.PI,cs=Math.cos(ang),sn=Math.sin(ang);
  const xz=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3,dx=Math.cos(a)*w*(.74+.23*rand()),dz=Math.sin(a)*d*(.74+.24*rand());return [dx*cs-dz*sn,dx*sn+dz*cs];});
  if(!xz.every(([u,v])=>polygon(x+u,z+v)))return;
  const bottom=xz.map(([u,v])=>[x+u,y,z+v]);
  const top=xz.map(([u,v])=>[x+u*.72+.035,y+h*(.71+.28*rand()),z+v*.72-.02]);
  const mid=[x+.035,y+h,z-.02];
  for(let i=0;i<6;i++){
   const j=(i+1)%6;emit(k,[bottom[i],top[i],bottom[j],bottom[j],top[i],top[j]],.88+.12*rand());
   emit(k,[top[j],top[i],mid],.94+.10*rand());
  }
 }
 for(let x=-10.64;x<-4.20;x+=.32){
  for(let z=-12.89;z<-9.61;z+=.29){
   const u=x+.19*(rand()-.5),v=z+.16*(rand()-.5);
   if(!polygon(u,v))continue;
   const h=high(u,v);
   if(rand()>.13)chip(u,v,.175+.144*rand(),.14+.15*rand(),deckY+.009,Math.min(h+.035,.16+.203*rand()),1+Math.floor(rand()*5));
   if(h>.35&&rand()>.20)chip(u+.03,v-.035,.13+.10*rand(),.115+.07*rand(),deckY+.195,Math.min(h-.195,.18+.21*rand()),1+Math.floor(rand()*5));
   if(h>.49&&rand()>.24)chip(u+.06,v-.055,.095+.14*rand(),.11+.08*rand(),deckY+.31,Math.min(h-.31,.16+.18*rand()),1+Math.floor(rand()*5));
  }
 }
 const surface=legacyStageStoneFinish();
 const colors=['#8c826d','#aea28b','#a49784','#ada491','#969083','#b4a58c'];
 for(let i=0;i<store.length;i++){
  const a=store[i];if(!a.p.length)continue;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(a.col,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:colors[i],roughness:1,vertexColors:true,side:T.DoubleSide,map:surface,bumpMap:surface,bumpScale:.018});
  const m=new T.Mesh(geo,mat);m.name='Restos de piedra junto al tablero · lote '+i;m.castShadow=true;m.receiveShadow=true;g.add(m);
 }
 return g;
}

