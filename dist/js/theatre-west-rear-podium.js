// The western block seen from Pere Cartagena: paler courses over an irregular,
// warmer stone base. Original procedural finish; no photographic pixels.
export function makeWestRearPodiumTexture(THREE){
 const size=512,data=new Uint8Array(size*size*4);
 const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 const hash=(a,b)=>{let x=Math.imul(a+173,1597334677)^Math.imul(b+229,3812015801);x=Math.imul(x^(x>>>16),2246822519);return ((x^(x>>>13))>>>0)/4294967295;};
 const frac=x=>x-Math.floor(x);
 const edge=x=>Math.min(x,1-x);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=(i+.5)/size,v=(j+.5)/size;
  const boundary=.49+.038*Math.sin(u*5.2+.65)+.016*Math.sin(u*21.9)+.005*Math.sin(u*113.2);
  const a=smooth(boundary-.018,boundary+.022,v);
  const k=v*(41+20*a)+(1-a)*.30*Math.sin(u*58+v*27)+a*.045*Math.sin(u*46+v*16);
  const row=Math.floor(k);
  const h=u*(42+10*a)+.5*(row&1)+hash(row,17)*.72+(1-a)*.23*Math.sin(v*109+u*24);
  const col=Math.floor(h),joint=Math.min(edge(frac(k)),edge(frac(h))*.92);
  const stone=smooth(.018,.155-.049*a,joint);
  const variation=(hash(row,col)-.5)*(29-11*a)+(hash(i,j)-.5)*12
   +Math.sin(u*36+v*22)*2.5+Math.cos(u*22-v*13)*(3.1-1.6*a);
  const grout=1-stone;
  const o=(j*size+i)*4;
  data[o]=clamp(155+14*a+variation-grout*(21+6*a),0,255);
  data[o+1]=clamp(126+36*a+variation-grout*(19+8*a),0,255);
  data[o+2]=clamp(102+49*a+variation-grout*(18+9*a),0,255);
  data[o+3]=255;
 }
 const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 tex.name='Teatro · aparejo del zócalo occidental';
 tex.colorSpace=THREE.SRGBColorSpace;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}

// Reassign exactly the original two north-facing box triangles, not a second skin.
export function appendWestRearPodium(THREE,b,{x,y,z,w,h,d,masonry,finish}){
 const indexed=new THREE.BoxGeometry(1,1,1),box=indexed.toNonIndexed();indexed.dispose();
 const p=box.attributes.position,n=box.attributes.normal,values=[{p:[],n:[],uv:[]},{p:[],n:[],uv:[]}];
 for(let i=0;i<p.count;i++){
  const a=n.getZ(i)===-1?values[1]:values[0];
  a.p.push(p.getX(i),p.getY(i),p.getZ(i));a.n.push(n.getX(i),n.getY(i),n.getZ(i));
  a.uv.push(p.getX(i)+.5,p.getY(i)+.5);
 }
 box.dispose();
 const matrix=new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
 values.forEach((v,i)=>{
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(v.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.n,3));
  b.geometry(i?finish:masonry,g,matrix,1,0,i?v.uv:null);
  g.dispose();
 });
}

// Malagamba's detail of the lower exterior landing shows a pale upper
// face and a dark edge borne by two braces. Retain the existing box and
// split only its upper triangles; no new obstacle or projection.
export function appendLowerRearLanding(THREE,batch,structure,finish,{x,y,z,w,h,d}){
 const parts=[{p:[],n:[]},{p:[],n:[]}],g=batch.boxGeo,p=g.attributes.position,n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const out=n.getY(i)===1?parts[1]:parts[0];
  out.p.push(p.getX(i),p.getY(i),p.getZ(i));out.n.push(n.getX(i),n.getY(i),n.getZ(i));
 }
 const m=new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
 parts.forEach(({p,n},i)=>{
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
  batch.geometry(i?finish:structure,geometry,m);geometry.dispose();
 });
}

// Thin, pale heads above the two flanking podium windows (Malagamba,
// DM-010 and the 2015 rear view). Split only the existing front plane;
// neither the real stone thickness nor a forward projection is known.
export function appendRearFlankLintels(batch,masonry,finish,windows,front){
 const base=batch.parts.get(masonry),pick=windows.filter(v=>v.x!==0);
 if(!base||pick.length!==2)return false;
 const cols=[['p',3],['n',3],['u',2],['c',3]],eps=1e-5;
 const make=()=>Object.fromEntries(cols.map(([k])=>[k,[]]));
 const partition=make(),light=make(),seen=pick.map(()=>0);
 const point=i=>Object.fromEntries(cols.map(([k,n])=>[k,base[k].slice(i*n,(i+1)*n)]));
 const emit=(out,ps)=>{
  for(let i=1;i<ps.length-1;i++)for(const p of [ps[0],ps[i],ps[i+1]])for(const [k] of cols)out[k].push(...p[k]);
 };
 function cut(ps,y,towardTop){
  const out=[],k=towardTop?1:-1;
  for(let i=0;i<ps.length;i++){
   const a=ps[i],b=ps[(i+1)%ps.length],m=(a.p[1]-y)*k,n=(b.p[1]-y)*k;
   if(m>=0)out.push(a);
   if((m>=0)!==(n>=0)){
    const t=m/(m-n),q=Object.fromEntries(cols.map(([k])=>[k,a[k].map((v,j)=>v+(b[k][j]-v)*t)]));
    q.p[1]=y;out.push(q);
   }
  }
  return out;
 }
 for(let i=0;i<base.p.length/3;i+=3){
  const ps=[point(i),point(i+1),point(i+2)];
  const j=ps.every(v=>Math.abs(v.p[2]-front)<eps&&v.n[2]<-.999)?pick.findIndex(o=>{
   const l=o.x-o.width/2,r=o.x+o.width/2,head=o.bottom+o.height;
   return ps.every(v=>v.p[0]>=l-eps&&v.p[0]<=r+eps&&v.p[1]>=head-eps)
     &&Math.abs(Math.min(...ps.map(v=>v.p[1]))-head)<eps;
  }): -1;
  if(j<0){emit(partition,ps);continue;}
  seen[j]++;
  const o=pick[j],cutAt=o.bottom+o.height+.128;
  emit(partition,cut(ps,cutAt,true));
  const l=cut(ps,cutAt,false).map(v=>({...v,c:[.88,.89,.90]}));
  emit(light,l);
 }
 if(seen.some(n=>n!==2))return false;
 for(const [k] of cols)base[k]=partition[k];
 const dest=batch.parts.get(finish)||make();
 for(const [k] of cols)dest[k].push(...light[k]);
 batch.parts.set(finish,dest);
 return true;
}
