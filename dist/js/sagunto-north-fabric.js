import * as T from 'three';
import {wallFacets} from './sagunto-evidenced-facade.js';
import {fabricMap,repeats} from './sagunto-north-materials.js';

// Work in metres along the recorded facade, Y above a level floor and Z
// towards the observer. The caller supplies the ground actually rendered.
const tau=2*Math.PI;
const along=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const mix=(a,b,t)=>a+(b-a)*t;
const warm=[0xbca385,0xdac6a0,0xc0ad95,0xe1caaa,0xcdaf88,0x9c8b7b];
const leaves=[0x667847,0x738a54,0x8b9b66,0x819057,0x879a65,0x667f56];
const unitUV=[[0,0],[1,0],[1,1],[0,1]];

export function northFabric(group,project,heightAt,owned,portable=false){
 const paints=new Map(),layers=new Map(),finishes=new Map();
 let section='',seed=7354;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=bank=>bank[Math.floor(rnd()*bank.length)];
 const finish=kind=>{
  if(finishes.has(kind))return finishes.get(kind);
  const texture=portable?null:fabricMap(kind);
  if(texture)owned.push(texture);
  const roughness=kind==='iron'?.56:kind==='glass'?.24:.93;
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
   roughness,metalness:kind==='iron'?.48:0,map:texture});
  if(texture&&(kind==='grass'||kind==='foliage')){
   mat.alphaTest=kind==='grass'?.34:.466;
   mat.alphaToCoverage=true;
  }
  if(texture&&['rubble','chalk','tiles','rock','render','limewash','cobbles'].includes(kind)){
   mat.bumpMap=texture;mat.bumpScale=kind==='render'?.012:kind==='chalk'?.027:kind==='rubble'?.058:.041;
  }
  finishes.set(kind,mat);return mat;
 };
 const complete=()=>{
  for(const [name,{kind,p,c,t}]of layers){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
   if(!portable&&repeats[kind])geo.setAttribute('uv',new T.Float32BufferAttribute(t,2));
   geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,finish(kind));mesh.name=name;
   mesh.userData.materialKind=kind;
   mesh.userData.northernSite=true;
   if(kind==='foliage'||kind==='grass')mesh.userData.decorativePlanting=true;
   if(kind==='cobbles'||kind==='walk')mesh.userData.publicWalkingSurface=true;
   mesh.castShadow=!['grass','walk','earth','cobbles'].includes(kind);mesh.receiveShadow=true;
   group.add(mesh);
  }
  layers.clear();
 };
 const point=ll=>{const p=project(...ll);return [p.x,p.z];};
 function frame([start,end]){
  const [ox,oz]=point(start),[ex,ez]=point(end);
  const width=Math.hypot(ex-ox,ez-oz),c=(ex-ox)/width,s=(ez-oz)/width;
  const pos=(u,v)=>[ox+u*c-v*s,oz+u*s+v*c];
  const local=ll=>{
   const [x,z]=point(ll);
   return [(x-ox)*c+(z-oz)*s,(z-oz)*c-(x-ox)*s];
  };
  let elevation=0;
  const ground=(x,z)=>heightAt(...pos(x,z))-elevation;
  function tri(kind,tint,a,b,h,uv){
   const name=section+' · '+kind;
   let d=layers.get(name);
   if(!d){d={kind,p:[],c:[],t:[]};layers.set(name,d);}
   const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=h[0]-a[0],vy=h[1]-a[1],vz=h[2]-a[2];
   const nx=Math.abs(uy*vz-uz*vy),ny=Math.abs(uz*vx-ux*vz),nz=Math.abs(ux*vy-uy*vx);
   if(nx+ny+nz<1e-7)return;
   let col=paints.get(tint);
   if(!col){col=new T.Color(tint);paints.set(tint,col);}
   const visible=ny>=Math.max(nx,nz),i=visible||nz>=nx?0:2,j=visible?2:1,span=repeats[kind];
   let k=0;
   for(const p of [a,b,h]){
    d.p.push(ox+p[0]*c-p[2]*s,elevation+p[1],oz+p[0]*s+p[2]*c);
    // The fourth, optional component is diffuse occlusion, never a world
    // coordinate. It darkens the feet of bushes, bedding and road shoulders.
    const light=p[3]??1;
    d.c.push(col.r*light,col.g*light,col.b*light);
    if(!portable&&span){
     if(uv)d.t.push(uv[k][0],uv[k][1]);
     else d.t.push(p[i]/span,p[j]/span+(kind==='limewash'?.12:0));
    }
    k++;
   }
  }
  function quad(k,t,a,b,c,d,uv){
   tri(k,t,a,b,c,uv&&[uv[0],uv[1],uv[2]]);tri(k,t,a,c,d,uv&&[uv[0],uv[2],uv[3]]);
  }
  function solid(k,t,bottom,top,seal=true){
   const n=bottom.length;
   for(let i=0;i<n;i++){
    const j=(i+1)%n;
    quad(k,t,bottom[i],top[i],top[j],bottom[j]);
    if(i>0&&j){tri(k,t,top[0],top[i],top[j]);if(seal)tri(k,t,bottom[0],bottom[j],bottom[i]);}
   }
  }
  function box(k,t,x1,y1,z1,x2,y2,z2){
   const face=y=>[[x1,y,z1],[x1,y,z2],[x2,y,z2],[x2,y,z1]];
   solid(k,t,face(y1),face(y2));
  }
  function bar(k,t,p,q,w,d=w){
   const [x,y,z]=q.map((v,i)=>v-p[i]),r=Math.hypot(x,z),length=Math.hypot(r,y);
   if(length<.0005)return;
   const a=r?x/r:1,b=r?z/r:0;
   const end=pt=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>{
    const i=w*u*.5,j=d*v*.5/length;
    return [pt[0]-b*i-a*y*j,pt[1]+r*j,pt[2]+a*i-b*y*j];
   });
   solid(k,t,end(p),end(q));
  }
  function spindle(k,t,x,z,levels,n=12){
   const ring=(y,r,i)=>[x+r*Math.cos(i*tau/n),y,z+r*Math.sin(i*tau/n)];
   for(let j=1;j<levels.length;j++)for(let i=0;i<n;i++){
    const a=levels[j-1],b=levels[j];
    quad(k,t,ring(...a,i),ring(...b,i),ring(...b,i+1),ring(...a,i+1));
   }
  }
  // Constant batter along each course. A different height can be supplied
  // at either end for walls built into a slope and for broken parapets.
  function course(k,t,a,b,baseA,baseB,hA,hB,w,coping=true){
   const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(length<.001)return;
   const x=.5*w*(b[1]-a[1])/length,z=.5*w*(a[0]-b[0])/length;
   const pt=([u,v],y,f)=>[u+f*x,y,v+f*z];
   const r=(ha,hb)=>[pt(a,ha,1),pt(a,ha,-1),pt(b,hb,-1),pt(b,hb,1)];
   if(coping)solid(k,t,r(baseA,baseB),r(hA,hB),false);
   else{
    const bot=r(baseA,baseB),top=r(hA,hB);
    for(const i of [1,3]){
     const j=(i+1)%4;quad(k,t,bot[i],top[i],top[j],bot[j]);
    }
    quad(k,t,...top);
   }
  }
  function fence(k,t,a,b,h0,h1,w=.46,rough=.08){
   const n=portable?1:Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.46);
   let last=a,y=ground(...a),h=y+h0;
   for(let i=1;i<=n;i++){
    const q=along(a,b,i/n),v=ground(...q),top=v+mix(h0,h1,i/n)+(i<n?(rnd()-.5)*rough:0);
    course(k,t,last,q,y-.5,v-.5,h,top,w,i===1||i===n);
    last=q;y=v;h=top;
   }
  }
  function panel(k,t,a,b,ha,hb,openings=[],options={}){
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   const at=(u,y,depth=0)=>[a[0]+u*dx+depth*dz,y,a[1]+u*dz-depth*dx];
   const base=options.bottom??Math.min(ground(...a),ground(...b),ground(...along(a,b,.5)),...openings.map(h=>h.sill))-.52;
   if(portable||!openings.length){
    quad(k,t,at(0,base),at(L,base),at(L,hb),at(0,ha));
    if(portable)for(const h of openings){
     const u=L*h.u,x=u-h.width/2,a=h.sill,b=a+h.height,w=x+h.width;
     quad('shade',0x4a4036,at(x,a,-.05),at(w,a,-.05),at(w,b,-.05),at(x,b,-.05));
    }
    return at;
   }
   const {out,openingCount}=wallFacets({length:L,front:at,topLeft:ha,topRight:hb,ground:0,bottom:base,openings,reverse:true});
   const revealing=options.trim??(k==='chalk'?0xdad7ca:0xbca886);
   const surfaces={wall:[k,t],stone:['ashlar',revealing],metal:['iron',0x302d28],door:['wood',options.door??0x594330],inset:[options.lining||'glass',options.inset??0x292620]};
   for(const [key,faces]of Object.entries(out))for(const face of faces)tri(...surfaces[key],...face);
   group.userData.evidencedOpenings+=openingCount;
   for(const h of openings){
    const u=h.u*L,l=u-h.width/2,r=u+h.width/2,y=h.sill,j=y+h.height,b=h.depth??.22;
    if(h.frame){
     const f=h.frame;
     bar('ashlar',revealing,at(l-f,j+f*.42,-.038),at(r+f,j+f*.42,-.038),.126,f);
     if(h.kind!=='door')bar('ashlar',options.sill??revealing,at(l-f,y-f*.24,-.05),at(r+f,y-f*.24,-.05),.19,.079);
    }
    if(h.kind==='door'&&!h.sealed){
     for(const v of [.18,.76]){
      const z=mix(y,j,v);
      bar('iron',0x39352c,at(l,z,b-.025),at(r,z,b-.025),.046,.05);
     }
     if(h.width>.9)bar('wood',0x3c3025,at(u,y,b-.045),at(u,j,b-.045),.039);
    }
    if(h.bars){
     for(const y0 of [mix(y,j,.23),mix(y,j,.76)])bar('iron',0x322d26,at(l,y0,.062),at(r,y0,.062),.026);
    }
    if(h.sealed){
     const p=b-.046,t=h.kind==='door'?0xc6b7a3:0xb39f86;
     if(options.infill){
      quad('render',options.infill,at(l,y,p),at(r,y,p),at(r,j,p),at(l,j,p));
      bar('render',0xcbbca3,at(l,y+.327,p-.014),at(r,y+.327,p-.014),.018,.034);
      continue;
     }
     quad('rubble',t,at(l,y,p),at(r,y,p),at(r,j,p),at(l,j,p));
     const n=Math.ceil(h.height/.19);
     for(let i=0;i<n;i++){
      const lo=mix(y,j,i/n),hi=mix(y,j,(i+1)/n);
      let left=l;
      while(left<r){
       const end=Math.min(r,left+.21+.21*rnd());
       if(end-left>.1&&rnd()<.63){
        const d=p-.01-rnd()*.017;
        quad('ashlar',pick(warm),at(left,lo,d),at(end-.029,lo+.025,d),at(end-.032,hi-.021,d),at(left,hi-.019,d));
       }
       left=end;
      }
     }
    }
   }
   return at;
  }
  function roof(x0,x1,z0,z1,h0,h1,tint,across=false){
   const w=across?z1-z0:x1-x0,d=across?x1-x0:z1-z0;
   const at=(u,v,y=0)=>across?[x0+v,mix(h0,h1,v/d)+y,z0+u]:[x0+u,mix(h0,h1,v/d)+y,z0+v];
   const n=Math.max(2,Math.round(w/.24));
   const span=Math.hypot(h1-h0,d)/repeats.tiles;
   const uv=(u,v)=>[n*u/w/9,v/d*span*(h1>h0?1:-1)];
   const top=(l,r,a,b)=>{
    quad('tiles',tint,at(l,0,a),at(l,d,a),at(r,d,b),at(r,0,b),[uv(l,0),uv(l,d),uv(r,d),uv(r,0)]);
   };
   if(portable)top(0,w,0,0);
   else for(let i=0;i<n;i++){
    const a=w*i/n,b=w*(i+1)/n;
    top(a,mix(a,b,.31),.037,-.018);
    top(mix(a,b,.31),mix(a,b,.76),-.018,-.015);
    top(mix(a,b,.76),b,-.015,.037);
    const v=h0<h1?0:d;
    quad('plain',0x704d37,at(a,v,.037),at(b,v,.037),at(b,v,-.081),at(a,v,-.081));
   }
   for(const v of [0,d])quad('render',0xbba27d,at(0,v,-.15),at(w,v,-.15),at(w,v,-.018),at(0,v,-.018));
   for(const u of [0,w])quad('tiles',tint,at(u,0,-.15),at(u,d,-.15),at(u,d,.037),at(u,0,.037));
   quad('wood',0x967e63,at(0,0,-.15),at(w,0,-.15),at(w,d,-.15),at(0,d,-.15));
  }
  // Irregular rings keep exposed rock, shrubs and pine crowns out of the
  // collision/deck sampler. The vertical trunks and retaining walls are solid.
  function cluster(kind,tint,x,y,z,w,h,d,n=7){
   const angle=rnd()*tau;
   const ring=(r,k)=>Array.from({length:n},(_,i)=>{
    const a=angle+i*tau/n,t=r*(.80+.35*rnd());
    return [x+w*Math.cos(a)*t,y+h*(k+rnd()*.28),z+d*Math.sin(a)*t];
   });
   const lo=ring(.97,-.58),hi=ring(.91,.18),bottom=[x,y-h,z,.38],tip=[x+w*(rnd()-.5)*1.13,y+h*.89,z+d*(rnd()-.5)*.91];
   const top=ring(.61,.55);
   for(let i=0;i<n;i++){
    const j=(i+1)%n;
    lo[i][3]=lo[j][3]=.45;
    hi[i][3]=hi[j][3]=.84;
    tri(kind,tint,bottom,lo[i],lo[j]);
    quad(kind,tint,lo[i],hi[i],hi[j],lo[j]);
    quad(kind,tint,hi[i],top[i],top[j],hi[j]);
    tri(kind,tint,top[i],tip,top[j]);
   }
  }
  // Advect individual sprays with the branch direction. Four intersecting
  // silhouettes and the two shallow surfaces also read from overhead.
  function crown(bank,x,y,z,w,h,d){
   const angle=rnd()*tau;
   for(let i=0;i<6;i++){
    const a=angle+i*tau/6,s=Math.sin(a),c=Math.cos(a);
    const dx=x+c*w*.24,dz=z+s*d*.24,dy=y+h*(rnd()-.55)*.32;
    const spread=.81+rnd()*.32,tilt=i<4?.27+rnd()*.46:1.04;
    const at=(u,v)=>[dx+(u*s*spread-v*c*tilt)*w,dy+(i<4?1.12:.25)*h*v,dz+(-u*c*spread-v*s*tilt)*d,.93+.27*v];
    quad('foliage',pick(bank),at(-1,-1),at(1,-1),at(1,1),at(-1,1),unitUV);
   }
  }
  function pine(x,z,h,w,pale=false,foot=ground(x,z)){
   if(portable)return;
   const oak=pale?[0x859361,0x859860,0x8d995e,0x739055,0x96a96b]:leaves;
   const dx=.12*h*(rnd()-.5),dz=.13*h*(rnd()-.5),r=h*.027;
   bar('wood',0x604836,[x,foot-.4,z],[x+dx,foot+h*.74,z+dz],r*1.45);
   for(let i=0;i<5;i++){
    const a=i*tau/5,x1=x+dx+w*.58*Math.cos(a),z1=z+dz+w*.58*Math.sin(a),y1=foot+h*(.6+.18*rnd());
    bar('wood',0x6b513d,[x+dx*.7,foot+h*(.33+rnd()*.19),z+dz*.7],[x1,y1,z1],r*.63);
    const tip=[x1+.31*w*Math.cos(a+.75),y1+.09*h,z1+.31*w*Math.sin(a+.75)];
    bar('wood',0x5d4838,[x1,y1,z1],tip,r*.31);
    crown(oak,x1,y1,z1,.82*w,.218*h,.75*w);
    crown(oak,...tip,.46*w,.132*h,.47*w);
   }
   crown(oak,x+dx,foot+h*.84,z+dz,.84*w,.21*h,.83*w);
  }
  function scrub(x,z,w,h,foot=ground(x,z)){
   if(portable)return;
   crown(leaves,x,foot+.43*h,z,w*.96,h*.69,w);
   if(w>.46)crown(leaves,x+.41*w,foot+.5*h,z-.4*w,w*.64,h*.6,w*.64);
  }
  function grass(x,z,r){
   if(portable)return;
   const y=ground(x,z)-.08,u=rnd()*tau;
   for(let i=0;i<3;i++){
    const a=u+i*Math.PI/3,t=r*(.84+rnd()*.36),dx=Math.sin(a)*t,dz=Math.cos(a)*t;
    const at=(v,w)=>[x+dx*v+dz*w*.28,y+w*(.15+t*1.17),z+dz*v-dx*w*.28,.43+.92*w];
    quad('grass',pick([0xd7d298,0xc0ba83,0xdfc993,0xb0b776,0xd3c57c,0xa69e6e]),
     at(-1,0),at(1,0),at(1,1),at(-1,1),unitUV);
   }
  }
  function rock(x,z,w,h,foot=ground(x,z)){
   if(portable)return;
   const t=pick([0x99816c,0xc5b7a2,0xa98969,0xb5a089,0x968679,0xa09083]);
   cluster('rock',t,x,foot,z,w,h,w*(.48+rnd()*.37),7);
   if(w>.81){
    const u=x+w*(rnd()>.5?.77:-.82),v=z+w*.38;
    cluster('rock',t,u,ground(u,v),v,.39*w,.48*h,.44*w,5);
   }
  }
  function path(points,width,tint,rail=false,clearance=.105){
   if(portable)return;
   const route=[points[0]];
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.82);
    for(let j=1;j<=n;j++)route.push(along(a,b,j/n));
   }
   let before;
   for(let i=0;i<route.length;i++){
    const a=route[Math.max(i-1,0)],b=route[Math.min(i+1,route.length-1)],[x,z]=route[i];
    const l=width*.5/Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(a[1]-b[1])*l,dz=(b[0]-a[0])*l;
    const floor=ground(x,z)+clearance;
    const at=(s,h=0)=>[x+dx*s,(rail?Math.max(floor,ground(x+dx*s,z+dz*s)+clearance):ground(x+dx*s,z+dz*s)+clearance)+h,z+dz*s];
    const shoulder=side=>{
     const s=side*(1.22+.055*Math.sin(.53*x+z));
     const edge=at(s);edge[1]=ground(edge[0],edge[2])-.049;edge[3]=.8;
     return edge;
    };
    const sides=[shoulder(-1),rail?null:shoulder(1)];
    if(rail)bar('wood',0x5b483e,at(.94,-.09),at(.94,.88),.098);
    if(before){
     // Each pair of sections is stored before moving to the next bend.
     const p=before;
     const here=[at(-1),at(0),at(1)];
     for(let j=0;j<2;j++)quad(rail?'walk':'earth',tint,p[j],here[j],here[j+1],p[j+1]);
     quad('earth',tint,p[0],here[0],sides[0],p[5]);
     if(!rail)quad('earth',tint,p[2],here[2],sides[1],p[6]);
     if(rail){
      const lower=([x,y,z])=>[x,y-1.6,z,.6];
      quad('rubble',0xa29076,p[2],here[2],lower(here[2]),lower(p[2]));
      bar('wood',0x685044,p[3],at(.94,.35),.06,.14);
      bar('wood',0x655044,p[4],at(.94,.8),.07,.15);
     }
    }
    before=[at(-1),at(0),at(1),at(.94,.35),at(.94,.8),...sides];
   }
  }
  return {pos,local,width,ground,datum:y=>{elevation=y;},tri,quad,box,bar,solid,course,fence,
   spindle,panel,roof,pine,scrub,rock,grass,path};
 }
 group.userData.evidencedOpenings=0;
 return {frame,complete,rnd,pick,warm,portable,part:name=>{section=name;}};
}
