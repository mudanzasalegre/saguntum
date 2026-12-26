import * as T from 'three';

// Metric joints and chipped edges are drawn from scratch. No photographic
// pixels. Contexts own and dispose their packs even across terrain rebinds.
const specs={
 adoquin:{size:320,width:2.08,depth:1.76,cols:10,rows:14,joint:.007,lip:.007,drop:.005,bevel:.019,drift:.16,grain:1,rough:.86,seed:917,guard:68},
 huella:{size:256,width:2.76,depth:1.30,cols:3,rows:1,joint:.005,lip:.008,drop:.0026,bevel:.005,drift:.024,grain:.72,rough:.77,seed:318}
};
const clamp=(v,l=0,h=1)=>v<l?l:v>h?h:v;
const fract=x=>x-Math.floor(x);
const smooth=x=>x*x*(3-2*x);
function noise(seed){
 return (x,y)=>{
  let h=(Math.imul(x,73856093)^Math.imul(y,19349663)^seed)>>>0;
  h=Math.imul(h^h>>>16,0x21f0aaad);h=Math.imul(h^h>>>15,0x735a2d97);
  return ((h^h>>>15)>>>0)/4294967296;
 };
}
function field(size,n,rng,channel){
 const out=new Float32Array(size*size),grid=new Float32Array(n*n);
 for(let i=0;i<grid.length;i++)grid[i]=rng(i,channel)-.5;
 for(let y=0,k=0;y<size;y++){
  const a=y*n/size,j=Math.floor(a),t=smooth(a-j),l=n*j,m=n*((j+1)%n);
  for(let x=0;x<size;x++){
   const b=x*n/size,i=Math.floor(b),h=(i+1)%n,s=smooth(b-i);
   out[k++]=(1-t)*((1-s)*grid[l+i]+s*grid[l+h])+t*((1-s)*grid[m+i]+s*grid[m+h]);
  }
 }
 return out;
}
function channel(bytes,w,h,name,srgb=false,rough=false){
 // The street-course fallback reads height in R and standard materials
 // read roughness in G. The same RG8 buffer covers both renderer paths.
 if(rough){
  const dst=new Uint8Array(2*w*h);
  for(let i=0;i<w*h;i++){dst[2*i]=bytes[4*i];dst[2*i+1]=bytes[4*i+1];}
  bytes=dst;
 }
 const t=new T.DataTexture(bytes,w,h,rough?T.RGFormat:T.RGBAFormat);
 t.name=name;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.anisotropy=4;t.needsUpdate=true;
 return t;
}
// One material carries local setts and the smooth stones set into them.
// The wrap margin exceeds half of a diagonal in the half-metre paving
// grid. A second strip below it holds full-resolution unjointed limestone.
function atlas(size,guard,source,rng){
 const w=size+guard*2,h=w+96;
 const channels=source.map(input=>{
  const dst=new Uint8Array(4*w*h);
  for(let y=0;y<w;y++){
   const r=(size+y-guard)%size;
   for(let x=0;x<w;x++){
    const from=(r*size+(size+x-guard)%size)*4,to=(y*w+x)*4;
    for(let k=0;k<4;k++)dst[to+k]=input[from+k];
   }
  }
  return dst;
 });
 const [map,normal,rough]=channels;
 for(let y=0;y<96;y++)for(let x=0;x<w;x++){
  const k=4*((y+w)*w+x),n=rng(x,y+241)-.5,f=rng(x>>1,(y>>1)+71)-.5;
  const veins=Math.sin(x*.042+y*.09)+Math.cos(x*.020-y*.16+Math.sin(y*.19));
  const pore=n<-.46&&f<-.21;
  const light=234+26*n+13*f+4*veins-(pore?32:0);
  map[k]=clamp(light+2*veins,120,255);map[k+1]=clamp(light,120,255);
  map[k+2]=clamp(light-2*veins,120,255);map[k+3]=255;
  normal[k]=128+15*n+(pore?-15:0);normal[k+1]=128+13*f+(pore?9:0);
  normal[k+2]=254;normal[k+3]=255;
  rough[k]=166+15*n+12*f-(pore?24:0);
  rough[k+1]=207+29*n+17*f;
 }
 return {w,h,channels};
}
function bake(name,p){
 const {width,depth,cols,rows,drift,joint,lip,drop,bevel,grain,size:N}=p;
 const rng=noise(p.seed),n=N*N,h=new Float32Array(n);
 const diffuse=new Uint8Array(4*n),normals=new Uint8Array(4*n),matte=new Uint8Array(4*n);
 const broad=field(N,8,rng,3),grainy=field(N,43,rng,17),dust=field(N,115,rng,7);
 const w=width/cols,d=depth/rows;
 // Wrap the stone table itself, including the end joints.
 const stones=[];
 for(let j=0;j<rows;j++){
  const shift=j%2*.50+drift*(rng(j,19)-.5);
  const left=i=>i+shift+drift*2*(rng((i+cols)%cols,j+71)-.5);
  for(let i=0;i<cols;i++)stones.push({
   a:left(i),b:left(i+1),light:rng(i,j+13)-.5,warm:rng(i,j+109)-.5,
   erosion:rng(i,j+31),edge:joint*(.82+.38*rng(i,j+11))
  });
 }
 for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k++){
  const f=rng(k,-5)-.5,g=grainy[k],b=broad[k],s=dust[k];
  const v=(y+.5)*rows/N+drift*(g*.32+b*.43+s*.12);
  const row=(Math.floor(v)+rows)%rows;
  let ux=((x+.5)*cols/N+drift*(s*.15+b*.27+g*.34)+cols)%cols;
  let i=Math.floor(ux);
  const index=row*cols;
  if(ux<stones[index+i].a)i--;
  else if(ux>=stones[index+i].b)i++;
  if(i<0){ux+=cols;i+=cols;}else if(i>=cols){ux-=cols;i-=cols;}
  const a=stones[index+i];
  const dx=Math.min(ux-a.a,a.b-ux)*w,dz=(.5-Math.abs(fract(v)-.5))*d;
  const corner=(dx+dz-bevel*(.54+a.erosion*.9))*.7071;
  const dist=Math.min(dx,dz,corner)-a.edge*.5+(s*.006+f*.004)*grain;
  const rim=smooth(clamp(dist/lip)),edge=1-smooth(clamp(dist/(lip*2.7)));
  const speck=f*.8+g*.9+s*.7+b*.56;
  const pit=f<-.43&&s<-.26?1:0;
  const light=230+grain*(a.light*37+speck*29-pit*44);
  const value=(161+speck*28)*(1-rim)+light*rim-edge*5;
  const warm=(a.warm*15+b*8)*grain*rim;
  const q=4*k;
  diffuse[q]=clamp(value+warm,45,255);diffuse[q+1]=clamp(value,45,255);
  diffuse[q+2]=clamp(value-warm,45,255);diffuse[q+3]=255;
  h[k]=drop*(rim-1)+grain*(.00088*f+.00095*s+.0018*g+.0022*b-.0019*pit)+.0016*grain*a.light*rim;
  matte[q]=Math.round(255*clamp((h[k]+.008)/.012));
  matte[q+1]=Math.round(255*clamp(p.rough+edge*.11+grain*(s*.09+b*.13+f*.06)-a.erosion*.045));
  matte[q+3]=255;
 }
 for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++,k++){
  const dx=(h[y*N+(x+N-1)%N]-h[y*N+(x+1)%N])*N/(width*2);
  const dz=(h[((y+N-1)%N)*N+x]-h[((y+1)%N)*N+x])*N/(depth*2);
  const a=127.5/Math.sqrt(1+dx*dx+dz*dz),q=4*k;
  normals[q]=Math.round(127.5+a*dx);normals[q+1]=Math.round(127.5+a*dz);
  normals[q+2]=Math.round(127.5+a);normals[q+3]=255;
 }
 const mark='Suelo · '+name+' · ';
 const tile=p.guard?atlas(N,p.guard,[diffuse,normals,matte],rng):
  {w:N,h:N,channels:[diffuse,normals,matte]};
 const {w:W,h:H,channels}=tile;
 return {width,depth,cols,rows,guard:p.guard,span:N,
  map:channel(channels[0],W,H,mark+'albedo',true),normalMap:channel(channels[1],W,H,mark+'relieve'),
  roughnessMap:channel(channels[2],W,H,mark+'rugosidad',false,true)};
}
export function despiezado(resources,key){
 const cache=resources.entornoPiedra??=new Map();
 if(!cache.has(key)){
  const pack=bake(key,specs[key]);
  resources.textures.push(pack.map,pack.normalMap,pack.roughnessMap);
  cache.set(key,pack);
 }
 return cache.get(key);
}
// The edges have their own geometry. Use ~150 by 68 texels per slab.
export function canto(pack,u,v,variant){
 const {width:w,height:h}=pack.map.image;
 const start=10+(variant*53)%(w-172);
 return [(start+(variant%2?u:1-u)*150)/w,(w+14+(variant%3?v:1-v)*68)/h];
}
export function tesela(pack,a,b,c){
 const {width:w,height:h}=pack.map.image,{guard,span}=pack;
 const shift=k=>guard-span*Math.floor((Math.min(a[k],b[k],c[k])+Math.max(a[k],b[k],c[k]))*.5);
 const x=shift(0),z=shift(1);
 for(const p of [a,b,c]){p[0]=(x+p[0]*span)/w;p[1]=(z+p[1]*span)/h;}
}
export function vestirPiedra(mesh,pack,role,relief=1){
 const d=mesh.userData,m=mesh.material;
 const {map,normalMap,roughnessMap}=pack;
 const courseBump=d.streetCourse?roughnessMap:null;
 Object.assign(m,{map,normalMap,roughnessMap,bumpMap:courseBump,roughness:1});
 if(courseBump)m.bumpScale=.012*relief;
 m.normalScale.setScalar(relief);m.needsUpdate=true;
 Object.assign(d,{baseMap:map,baseNormalMap:normalMap,baseRoughnessMap:roughnessMap,
  courseBump,contextFinish:'entorno-'+role,entorno:role});
}
