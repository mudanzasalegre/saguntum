import * as T from 'three';

// Analytic stones, interpreted edge wear. No photographic pixels.
const clamp=(x,low=0,high=1)=>x<low?low:x>high?high:x;
const smooth=x=>x*x*(3-2*x);
function rand(i,j){
 let n=(Math.imul(i,73856093)^Math.imul(j,19349663)^390027)>>>0;
 n=Math.imul(n^n>>>16,0x21f0aaad);n=Math.imul(n^n>>>15,0x735a2d97);
 return ((n^n>>>15)>>>0)/4294967296;
}

function texture(t,name,srgb=false){
 t.name='Plaça Major · '+name;t.flipY=false;
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.anisotropy=4;t.needsUpdate=true;
 return t;
}
function relief(w,h,elevation,rough,steps,role){
 const normal=new Uint8Array(4*w*h);
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
  const [dx,dz]=steps[y];
  const a=(elevation[y*w+(x+w-1)%w]-elevation[y*w+(x+1)%w])/(2*dx);
  const b=(elevation[((y+h-1)%h)*w+x]-elevation[((y+1)%h)*w+x])/(2*dz);
  const scale=127.5/Math.sqrt(1+a*a+b*b),j=4*k;
  normal[j]=Math.round(127.5+scale*a);normal[j+1]=Math.round(127.5+scale*b);
  normal[j+2]=Math.round(127.5+scale);normal[j+3]=255;
  rough[2*k]=Math.round(255*clamp((elevation[k]+.009)/.018));
 }
 return {normalMap:texture(new T.DataTexture(normal,w,h),role+' · juntas'),
  roughnessMap:texture(new T.DataTexture(rough,w,h,T.RGFormat),role+' · altura y rugosidad')};
}
function field(size){
 const c=document.createElement('canvas');c.width=c.height=size;return c;
}
function draw(ctx,points,color){
 ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
 ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
// The normal gradients are evaluated in metres, independently from the
// albedo resolution. Each polygon shares its chipped corners with the paint.
function lip(points,n,scale,relief){
 const p=points.map(([x,z])=>[x*scale,z*scale]),edges=[];
 let x0=n,z0=n,x1=0,z1=0;
 for(let j=0;j<p.length;j++){
  const [x,z]=p[j],[a,b]=p[(j+1)%p.length],u=z-b,v=a-x,l=Math.hypot(u,v);
  edges.push([u/l,v/l,-(x*u+z*v)/l]);
  x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1);
 }
 for(let z=Math.max(0,Math.floor(z0));z<Math.min(n,z1);z++)
  for(let x=Math.max(0,Math.floor(x0));x<Math.min(n,x1);x++){
   let d=10;
   for(let j=0;j<edges.length;j++){
    const e=edges[j];
    d=Math.min(d,e[0]*(x+.5)+e[1]*(z+.5)+e[2]);
    if(d<=0)break;
   }
   if(d>0){
    const k=x+n*z;
    relief[k]=Math.max(relief[k],smooth(clamp(d/1.76)));
   }
  }
}

export function texturasPlaca(project){
 const size=384,n=512,span=3.96,cols=22,rows=24;
 const stone=field(size),painted=field(size);
 const gray=stone.getContext('2d'),ink=painted.getContext('2d');
 const height=new Float32Array(n*n),matte=new Uint8Array(2*n*n);
 gray.fillStyle='#9f998e';gray.fillRect(0,0,size,size);
 ink.fillStyle='#aba07d';ink.fillRect(0,0,size,size);
 const dx=size/cols,dy=size/rows;
 for(let j=0;j<rows;j++){
  const cut=i=>i*dx+(i>1&&i<cols?((j&1)? .35 :0)*dx+(rand(i,j)-.5)*3.9:0);
  for(let i=0;i<cols;i++){
   const k=i+j*cols,f=rand(k,77),a=cut(i)+.62,b=cut(i+1)-.62;
   const shift=(rand(k,18)-.5)*1.25,top=j*dy+.7,bottom=(j+1)*dy-.62;
   const ul=.8+rand(k,9)*2.1,ur=.7+rand(k,28)*1.9;
   const dr=1+rand(k,37)*1.75,dl=1+rand(k,42)*1.85;
   const p=[[a+ul,top],[b-ur,top],[b,top+ur],[b+shift,bottom-dr],
    [b+shift-dr,bottom],[a+shift+dl,bottom],[a+shift,bottom-dl],[a,top+ul]];
   const band=i===0||j===0;
   const base=band?35+f*10:38+f*16;
   const hue=band?227+f*9:rand(k,14)>.27?13+rand(k,15)*24:238+rand(k,16)*37;
   draw(gray,p,'hsl('+hue+','+(hue>210?1.2+rand(k,23)*2.8:3+rand(k,23)*5)+'%,'+base+'%)');
   gray.strokeStyle='rgba(55,45,40,.34)';gray.lineWidth=.72;gray.stroke();
   draw(ink,p,'hsl('+(39+f*7)+','+(44+rand(k,32)*12)+'%,'+(48+f*13)+'%)');
   lip(p,n,n/size,height);
  }
 }
 // Deterministic porosity and occasional losses in the ochre paint.
 for(let layer=0;layer<2;layer++){
  gray.fillStyle=layer?'rgba(26,23,22,.15)':'rgba(250,246,225,.15)';
  ink.fillStyle=layer?'rgba(68,62,54,.36)':'rgba(250,237,200,.22)';
  for(let i=0;i<9150;i++){
   const k=i+layer*9150,x=rand(k,140)*size,y=rand(k,141)*size;
   const w=.43+1.6*rand(k,142),h=.44+1.44*rand(k,143);
   gray.fillRect(x,y,w,h);ink.fillRect(x,y,w*1.12,h);
  }
 }
 for(let z=0,k=0;z<n;z++)for(let x=0;x<n;x++,k++){
  const face=height[k],dust=rand(k,92)-.5,fleck=rand(x>>1,z>>1)-.5;
  const pit=dust<-.427&&fleck<-.137;
  height[k]=.0064*(face-1)+.00176*dust+.00162*fleck-(pit? .0022 :0);
  matte[k*2+1]=Math.round(255*clamp(.961-face*.17+dust*.083+fleck*.13));
 }
 const steps=Array(n).fill([span/n,span/n]);
 const kit={setts:texture(new T.CanvasTexture(stone),'adoquín gris irregular',true),
  paint:texture(new T.CanvasTexture(painted),'pintura sobre adoquín',true),
  ...relief(n,n,height,matte,steps,'mercado')};
 // Mean direction and spacing inferred from the visible dark courses
 // in ICV 2025 and cross-checked against PNOA 2021. Project a reference
 // line rather than applying a fixed UTM rotation in the local Atlas.
 const p=project(-.2785630033,39.6794475980),q=project(-.2783324693,39.6794211597);
 const angle=Math.atan2(q.z-p.z,q.x-p.x),c=Math.cos(angle),s=Math.sin(angle);
 const wrap=x=>x-Math.round(x);
 const u=wrap(.5/cols-(p.x*c+p.z*s)/span),v=wrap(.5/rows-(-p.x*s+p.z*c)/span);
 for(const t of Object.values(kit)){
  t.repeat.setScalar(1.80/span);t.rotation=angle;t.offset.set(u,v);t.updateMatrix();
 }
 return kit;
}
function finish(mesh,pack,role){
 const {normalMap,roughnessMap}=pack,d=mesh.userData,m=mesh.material;
 Object.assign(d,{contextFinish:'placa-'+role,baseNormalMap:normalMap,baseRoughnessMap:roughnessMap});
 Object.assign(m,{normalMap,roughnessMap,roughness:1});m.needsUpdate=true;
}
export function superficiePlaca(mesh,textures){
 finish(mesh,textures,'mercado');
}

// Three bands in one image. The ordinary arcade repeats horizontally.
// Number 16 and the Almudín each use their own single, framed patch.
const W=256,H=224,D=3.82;
function galleryPack(rows){
 const widths=[4.10,rows[1].front.len+.34,rows[2].front.len+.34],n=W*H*3;
 const diffuse=new Uint8Array(4*n),height=new Float32Array(n),rough=new Uint8Array(2*n);
 const steps=[];
 for(let band=0,k=0;band<3;band++){
  const span=widths[band],depth=rows[band].depth;
  const cols=band?Math.round(span/.175):20;
  for(let z=0;z<H;z++){
   const v=(z+.5)*D/H-.22,row=Math.floor(v/.161);
   steps.push([span/W,D/H]);
   for(let x=0;x<W;x++,k++){
    const u=((x+.5)/W-.5)*span,grain=rand(k,161)-.5,f=rand(x>>1,z>>1)-.5;
    const a=(u/span+.5)*cols+(row&1)*.34+grain*.028;
    const b=v/.161+f*.023,i=Math.floor(a);
    const cell=rand(((i%cols)+cols)%cols,row+133)-.5;
    const dx=.5-Math.abs(a-i-.5),dz=.5-Math.abs(b-row-.5);
    const rim=smooth(clamp((Math.min(dx,dz,(dx+dz-.071)*.68)-.017)*9));
    const wear=grain*29+f*16;
    let light=131+wear+rim*(cell*26-14)-(grain<-.452&&f<-.27?26:0);
    let warm=7+cell*6,high=(rim-1)*.0057+grain*.00147+f*.00131;
    let matte=.91-.068*rim+.09*grain+.07*f;
    if(band===1){
     // Rectangular flush panel inside the transverse arch, Rutas Jaume I 03.
     const d=Math.max(Math.abs(u+.98)-.304,Math.abs(v-1.10)-.256);
     if(d<.011){
      const edge=d>-.012;
      light=edge?68+wear*.38:109+wear*.87;warm=4;
      high=edge?-.0041:grain*.001;matte=edge? .93 :.77+grain*.1;
     }
    }
    if(band===2){
     const y=depth-v;
     // Low worn sill and small square cover in front of the wooden leaves.
     // Its central ring is legible, inscriptions and function are unknown.
     const d=Math.max(Math.abs(u)-1.06,Math.abs(y-.091)-.223);
     if(d<.019){
      const t=smooth(clamp((.02-d)/.05));
      light=86+t*38+wear*.64;warm=9;
      high=grain*.001;matte=.85+grain*.13;
     }
     const x=u-.018,z=y-.532,r=Math.sqrt(x*x+z*z);
     const edge=Math.max(Math.abs(x),Math.abs(z))-.166;
     if(edge<.013){
      const joint=edge>-.008,ring=smooth(clamp((.015-Math.abs(r-.088))/.013));
      light=(joint?53:78+ring*65)+wear*.54;warm=6;
      high=(joint?-.0051:ring*.0023-.001)+grain*.00089;
      matte=(joint ? .91 : .79-.15*ring)+grain*.06;
     }
    }
    const j=4*k;
    diffuse[j]=light+warm;diffuse[j+1]=light;diffuse[j+2]=light-warm*.84;diffuse[j+3]=255;
    height[k]=high;rough[2*k+1]=Math.round(255*clamp(matte));
   }
  }
 }
 return {widths,map:texture(new T.DataTexture(diffuse,W,H*3),'pasos cubiertos',true),
  ...relief(W,H*3,height,rough,steps,'pasos cubiertos')};
}

// Fit a real sill into the top surface of the slab. The original bottom
// and four skirt faces stay intact. The small projection at the back
// reaches under the door, where the jamb and wall end on the same plane.
function sill(mesh,row,span){
 const g=mesh.geometry,{position:p,normal:n,uv,color}=g.attributes;
 const {mx,mz,nx,nz,len}=row.front;
 if(p.count!==36||len<2.8)return;
 const pos=[],tex=[],tint=[];
 for(let i=0;i<p.count;i++){
  if(n.getY(i)>.9)continue;
  pos.push(p.getX(i),p.getY(i),p.getZ(i));tex.push(uv.getX(i),uv.getY(i));
  tint.push(color.getX(i),color.getY(i),color.getZ(i));
 }
 if(pos.length!==90)return;
 const x=len*.5,z=row.depth+.05,r=1.061;
 function vertex(u,v,rise,shade){
  const k=v-row.depth;
  pos.push(mx+nx*k+nz*u,row.floor+rise,mz+nz*k-nx*u);
  tex.push(.5+u/span,(2+(.22-k)/D)/3);
  const c=shade*(1-.19*clamp(-k/row.depth)**2);
  tint.push(c,c,c);
 }
 function quad(a,b,c,d,shade=1){
  for(const [u,v,h] of [a,b,c,a,c,d])vertex(u,v,h,shade);
 }
 function stripe(l,h,a,b,y=0,t=y,shade=1){
  quad([l,a,y],[l,b,t],[h,b,t],[h,a,y],shade);
 }
 stripe(-x,-r,-.05,z);
 stripe(r,x,-.05,z);
 stripe(-r,r,.312,z);
 stripe(-r,r,-.125,.272,.012,.012,1.20);
 stripe(-r,r,.272,.286,.012,.010,1.37);
 stripe(-r,r,.286,.303,.010,.001,.73);
 stripe(-r,r,.303,.312,.001,0,.54);
 stripe(-r,r,-.125,-.125,0,.012,.55);
 // End returns are hidden in the bases of the two stone jambs.
 for(const side of [-r,r]){
  quad([side,-.125,0],[side,.303,0],[side,.286,.010],[side,-.125,.012],.67);
 }
 // Keep the position attribute referenced by asentarPorticos so a later
 // terrain rebind can still move the skirt. The mask retains the original
 // level tread, independently of this 12 mm bevel.
 Object.defineProperty(g,'entornoRasante',{value:p.clone()});
 p.copy(new T.Float32BufferAttribute(pos,3));p.needsUpdate=true;
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 g.deleteAttribute('normal');g.computeVertexNormals();
 g.computeBoundingBox();g.computeBoundingSphere();
}

export function piedraPorticos(bindings,resources){
 const slabs=new Map();
 for(const row of bindings){
  const mesh=row.group.children.find(o=>o.userData.component==='soportal-'+row.number&&
   o.userData.materialKind==='paving');
  if(mesh?.geometry.attributes.position.count===36)slabs.set(row.number,{row,mesh});
 }
 if(!slabs.has(16)||!slabs.has(17))return;
 const ordinary=[...slabs].find(([id])=>id!==16&&id!==17);
 if(!ordinary)return;
 const pack=galleryPack([ordinary[1].row,slabs.get(16).row,slabs.get(17).row]);
 resources.textures.push(pack.map,pack.normalMap,pack.roughnessMap);
 for(const [id,{row,mesh}] of slabs){
  const band=id===17?2:id===16?1:0,span=pack.widths[band];
  const {mx,mz,nx,nz,len}=row.front;
  const {position:p,normal:n,uv,color}=mesh.geometry.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)-mx,z=p.getZ(i)-mz,u=x*nz-z*nx,v=x*nx+z*nz;
   const top=Math.abs(n.getY(i))>.7,side=Math.abs(n.getX(i)*nz-n.getZ(i)*nx)>.8;
   const a=side?v+(row.depth*.5):u+(band?0:len*.5-.15);
   const b=top?-v:.02+row.floor-p.getY(i);
   uv.setXY(i,.5+a/span,(band+(b+.22)/D)/3);
   const shade=top?1-.19*clamp(-v/row.depth)**2:.83;
   color.setXYZ(i,shade,shade,shade);
  }
  uv.needsUpdate=color.needsUpdate=true;
  if(band===2)sill(mesh,row,span);
  const m=mesh.material,d=mesh.userData;
  m.map=d.baseMap=pack.map;m.color.set(0xffffff);d.baseColor.copy(m.color);
  finish(mesh,pack,'portico');
 }
}
