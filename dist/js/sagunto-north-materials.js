// Repeatable hand-drawn materials. All relief and colour come from the same
// surface. Photographs serve only as references for scale, finish and wear.
import * as T from 'three';

export const repeats={block:2.4,sheet:4.15,rubble:4.33,chalk:4.26,limewash:6.4,render:4.7,ashlar:2.8,earth:3.2,cobbles:1.55,
 tiles:2.16,wood:1.4,rock:1.63,walk:2.63,foliage:1,grass:1};

const images=new Map();
function surface(tile,kind){
 const map=new T.CanvasTexture(tile);
 map.name='Sagunto norte · '+kind;
 if(kind!=='grass'&&kind!=='foliage')map.wrapS=map.wrapT=T.RepeatWrapping;
 if(kind==='limewash')map.wrapT=T.ClampToEdgeWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function fabricMap(kind){
 if(!(kind in repeats)||typeof document==='undefined'||typeof CanvasRenderingContext2D==='undefined')return null;
 const reused=images.get(kind)?.deref();
 if(reused)return surface(reused,kind);
 const n=['rubble','chalk','tiles','foliage','limewash'].includes(kind)?512:256;
 const tile=document.createElement('canvas');tile.width=tile.height=n;
 const ctx=tile.getContext('2d',{willReadFrequently:true});
 if(!ctx)return null;
 let state=431+kind.charCodeAt(1)*23;
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 function rect(x,y,w,h,fill){
  ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
 }
 function wrap(x,y,w,h,draw){
  for(const u of [x,x-n,x+n])for(const v of [y,y-n,y+n]){
   if(u<n&&v<n&&u+w>0&&v+h>0)draw(u,v);
  }
 }
 const rgb=(r,g=r,b=g)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
 if(typeof WeakRef==='function')images.set(kind,new WeakRef(tile));
 if(kind==='foliage'||kind==='grass'){
  sprig(ctx,n,kind==='grass',rnd,rgb);
  return surface(tile,kind);
 }
 rect(0,0,n,n,kind==='render'?'#fbfaf8':'#efedea');
 const stone=kind==='rubble'||kind==='chalk'||kind==='limewash';
 if(stone){
  masonry(ctx,n,kind==='chalk',rnd,rgb,wrap);
 }else if(kind==='block'){
  const w=n/6,h=n/12;
  rect(0,0,n,n,'#c7c1bc');
  for(let i=0;i<6;i++)for(let j=0;j<12;j++){
   const x=i*w,y=j*h,l=236+18*rnd();
   rect(x+.7,y+.7,w-1,h-1,rgb(l,l-3*rnd(),l-7*rnd()));
   rect(x+1,y+.91,w-1.6,.68,'rgba(255,255,255,.55)');
  }
 }else if(kind==='sheet'){
  const pitch=n/32;
  for(let j=0;j<32;j++){
   const x=j*pitch,l=229+rnd()*23;
   rect(x,0,pitch,n,rgb(l,l,l-4));
   rect(x,0,1.3,n,'#9b9d98');rect(x+1.3,0,1.08,n,'#fffef9');
  }
 }else if(kind==='cobbles'){
  const w=n/21;
  rect(0,0,n,n,'#b3aca5');
  for(let i=0;i<21;i++)for(let j=0;j<21;j++){
   const p=187+64*rnd(),x=w*i,y=w*j;
   rect(x+1,y+1,w-1.6,w-1.63,rgb(p,p-1,p-6));
   rect(x+1,y+1,w-2.67,.74,'rgba(255,255,255,.54)');
  }
 }else if(kind==='tiles'){
  // Nine pan/cover pairs and six overlaps. V increases up the roof.
  const w=n/9,h=n/6;
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){
   const x=i*w,y=j*h,t=rnd(),hue=rnd();
   const l=183+58*t;
   const gradient=ctx.createLinearGradient(x,0,x+w,0);
   for(const [f,d] of [[0,1.05],[.16,.94],[.30,.66],[.47,.84],[.68,.92],[.78,.74],[.92,1.02],[1,1.05]]){
    gradient.addColorStop(f,rgb(l*d,(l+18*hue-8)*d,(l+28*hue-14)*d));
   }
   rect(x,y,w+.8,h+1,gradient);
   rect(x,y,w,2.4,'rgba(55,30,18,.48)');rect(x,y+h-2,w,1.7,'rgba(255,243,210,.56)');
  }
 }else if(kind==='rock'){
  // Fine bedding and short fissures run through the limestone, independent
  // of the size and tilt of each fragment.
  for(let i=0;i<34;i++){
   const y=rnd()*n,start=rnd()*n;
   ctx.lineWidth=.47+rnd()*1.6;
   ctx.strokeStyle=i%3?'rgba(75,62,54,.43)':'rgba(246,239,214,.66)';
   ctx.beginPath();ctx.moveTo(start,y);
   let h=y;
   for(let j=1;j<=16;j++){
    h+=rnd()*2.9-1.11;
    ctx.lineTo(start+j*3,h);
   }
   ctx.stroke();
  }
 }else if(kind==='wood'){
  for(let i=0;i<10;i++){
   const w=n/10,x=w*i,l=201+45*rnd();
   rect(x,0,w+1,n,rgb(l,l-6,l-12));rect(x,0,1.4,n,'#7c6753');
   for(let j=0;j<12;j++)rect(x+rnd()*w,0,.65,n,'rgba(79,48,30,.14)');
  }
 }
 const pale=kind==='chalk'||kind==='render';
 for(let i=0;i<n*(pale?1:2);i++){
  const r=rnd()*n*(pale?.065:.037)+1,x=rnd()*n,y=rnd()*n;
  const c=rnd()>.48?'rgba(255,249,230,.1)':'rgba(98,72,48,.048)';
  wrap(x-r,y-r,2*r,2*r,(u,v)=>{
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(u+r,v+r,r,r*.75,.16,0,2*Math.PI);ctx.fill();
  });
 }
 const gritty=kind==='earth'||kind==='walk'||kind==='rock';
 weather(ctx,n,rnd,pale,stone,gritty?78:kind==='wood'?19:pale?21:stone?61:31,kind==='limewash');
 return surface(tile,kind);
}

// A tile of mixed fieldstone in lime mortar. Pack large stones first and
// work smaller fragments into the gaps. A periodic grid keeps joints from
// lining up at the edge, including where a stone wraps onto the next face.
function masonry(ctx,n,chalk,rnd,rgb,wrap){
 ctx.fillStyle=chalk?'#faf9f7':'#dad6cc';ctx.fillRect(0,0,n,n);
 const grid=64,occupied=new Uint8Array(grid*grid),cell=n/grid;
 for(let k=0;k<4500;k++){
  const w=k<375?3+Math.floor(4*rnd()):k<1280?2+Math.floor(3*rnd()):1+Math.floor(rnd()*2);
  const h=k<375?2+Math.floor(3*rnd()):k<1280?1+Math.floor(3*rnd()):1;
  const x=Math.floor(grid*rnd()),y=Math.floor(grid*rnd());
  const pixels=[];
  let free=true;
  for(let i=0;i<w&&free;i++)for(let j=0;j<h;j++){
   const ix=(x+i)%grid+grid*((y+j)%grid);
   if(occupied[ix]){free=false;break;}
   pixels.push(ix);
  }
  if(!free)continue;
  for(const ix of pixels)occupied[ix]=1;
  const l=chalk?239+rnd()*17:168+rnd()*86,ochre=chalk?rnd()*4:42*rnd()-18;
  const tint=rgb(l,l-ochre*.54,l-ochre),width=w*cell,height=h*cell;
  const points=[],count=7+Math.floor(rnd()*5),shift=rnd()*Math.PI;
  for(let i=0;i<count;i++){
   const a=(i+rnd()*.55)*Math.PI*2/count+shift;
   const r=.87+rnd()*.26;
   const side=v=>Math.sign(v)*Math.pow(Math.abs(v),.64)*r*.495+.5;
   points.push([side(Math.cos(a))*width,side(Math.sin(a))*height]);
  }
  const shade=chalk?'rgba(130,123,110,.18)':'rgba(72,58,50,.51)';
  wrap(x*cell-5,y*cell-5,width+10,height+10,(u,v)=>{
   ctx.beginPath();
   for(const [a,b]of points)ctx.lineTo(u+5+a,v+5+b);
   ctx.closePath();ctx.lineJoin='round';
   ctx.lineWidth=chalk?1.09:1.75;ctx.strokeStyle=shade;ctx.stroke();
   ctx.fillStyle=tint;ctx.fill();
   ctx.beginPath();
   for(let i=0;i<count;i++){
    const [a,b]=points[i],[c,d]=points[(i+1)%count];
    if(c>a){ctx.moveTo(u+5+a,v+6+b);ctx.lineTo(u+5+c,v+6+d);}
   }
   ctx.lineWidth=1.15;ctx.strokeStyle='rgba(255,255,255,.5)';ctx.stroke();
  });
 }
}

// Draw branches in the back first. The same cutout casts the dappled
// shadow. Each crown combines several tilting, non-camera-facing sprays.
function sprig(ctx,n,grass,rnd,rgb){
 const line=(x,y,u,v,r,c)=>{
  ctx.strokeStyle=c;ctx.lineWidth=r;ctx.beginPath();
  ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
 };
 if(grass){
  for(let i=0;i<94;i++){
   const lean=(rnd()-.5)*n*.59,x=n*(.32+.36*rnd()),h=n*(.23+.72*rnd()*(1-Math.abs(lean)/n));
   const b=x+lean*.32,t=n-h*.62,e=170+84*rnd();
   ctx.fillStyle=rgb(e,e-8,e-19);ctx.beginPath();ctx.moveTo(x,n);
   ctx.quadraticCurveTo(b,t,x+lean,n-h);ctx.quadraticCurveTo(b+3.4,t,x+2+rnd()*5,n);ctx.fill();
   if(i%8===0)for(let k=0;k<8;k++){
    const u=x+lean+(b-x-lean)*k*.046,v=n-h+.016*n*k;
    line(u,v,u+(k%2?5:-5),v-10,2.4,'#fff9d6');
   }
  }
  return;
 }
 const twigs=[];
 for(let i=0;i<83;i++){
  const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*.382;
  const x=n*(.5+Math.cos(a)*r),y=n*(.5+Math.sin(a)*r);
  twigs.push([x,y,.84+(.5-y/n)*.38+rnd()*.16]);
 }
 for(const [x,y]of twigs){
  const u=n*(.47+rnd()*.06),v=n*.71;
  line(u,v,(x+u)*.5,(y+v)*.5+13,5.6,'#60483b');
  line((x+u)*.5,(y+v)*.5+13,x,y,2.7,'#6f5945');
 }
 for(const [x,y,b]of twigs){
  for(let i=0;i<7;i++){
   const a=rnd()*Math.PI*2,t=n*(.023+.063*rnd());
   const dx=Math.cos(a)*t,dy=Math.sin(a)*t;
   line(x,y,x+dx,y+dy,1.8,'#898260');
   for(let j=0;j<13;j++){
    const f=j/13,q=a+(j%2?1:-1)*(.36+.83*rnd()),l=n*(.014+.021*rnd());
    const u=x+dx*f+l*.41*Math.cos(q),v=y+dy*f+l*.41*Math.sin(q);
    const e=(129+98*f+40*rnd())*b;
    ctx.fillStyle=rgb(e+.28*(e-157),e,e-16);
    ctx.beginPath();ctx.ellipse(u,v,l*.56,l*(.14+.146*rnd()),q,0,Math.PI*2);ctx.fill();
   }
  }
 }
}

// Small changes of level and roughness over several scales give plaster
// and stone their worn edges. Repeat exactly at tile boundaries.
function weather(ctx,n,rnd,pale,stone,grit,wash){
 const raw=ctx.getImageData(0,0,n,n),p=raw.data;
 if(stone||pale){
  const warp=new Float32Array(n*n);
  for(const size of [8,32,128]){
   const g=Float32Array.from({length:size*size},()=>rnd()*2-1);
   const step=n/size;
   for(let y=0;y<n;y++){
    const j=Math.floor(y/step),v=y/step-j,t=j*size,s=(j+1)%size*size;
    for(let x=0;x<n;x++){
     const i=Math.floor(x/step),u=x/step-i,a=(i+1)%size;
     warp[y*n+x]+=((g[t+i]*(1-u)+g[t+a]*u)*(1-v)+(g[s+i]*(1-u)+g[s+a]*u)*v);
    }
   }
  }
  const original=p.slice();
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=y*n+x,grain=warp[k],i=k*4;
   const u=(n+x+Math.round(grain*1.35+rnd()*1.7-.85))%n;
   const v=(n+y+Math.round(warp[x*n+y]*1.48+rnd()*1.9-.95))%n;
   const j=(v*n+u)*4,s=grain*(pale?4.7:14);
   if(wash){
    // At ground level the exposed backing breaks through the lime. Blend
    // the two surfaces along a weathered edge instead of floating flakes.
    const level=(.88-y/n)*repeats.limewash;
    const edge=level-.18+.32*grain+.26*warp[x*n+y]+(rnd()-.5)*.24;
    const cover=Math.min(.96,Math.max(0,edge*8));
    const rim=Math.max(0,1-Math.abs(edge)*32);
    for(let a=0;a<3;a++)p[i+a]=(original[j+a]+s*.59)*(1-cover)+(245+grain*6-rim*30)*cover;
   }else for(let a=0;a<3;a++)p[i+a]=original[j+a]+s;
  }
 }
 for(let i=0;i<p.length;i+=4){
  const k=(rnd()+rnd()-1)*grit-(rnd()>.976?(pale?23:56):0);
  p[i]+=k;p[i+1]+=k;p[i+2]+=k;
 }
 ctx.putImageData(raw,0,0);
}
