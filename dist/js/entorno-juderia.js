// Public corners of Sang Vella, Segovia and Antigons, registered to the
// existing atlas projection. The original source tables remain immutable.
import {fachadas03,rincones03} from './entorno-juderia-huellas.js';
import {createPavingTessellator} from './conforming-paving.js';

const sang='juderia-sang-vella',antigons='juderia-antigons',segovia='juderia-segovia';
const compatible=data=>data.id==='juderia-context'&&data.pavementMesh?.coverage?.visita03SangVellaPublicMargin;
const cross=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
const clamp=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

// A point on a street edge belongs to the old triangle, even when its height
// came from the footway grid and differs from a fresh terrain sample.
// Footway source outlines are rounded to the millimetre. At a shared
// boundary their 2.5 m grid can disagree with the original vertex height.
// Interpolate along the owning edge before trimming any private returns.
function juntas(data,ground,batchFor){
 const {vertices,boundaryEdges,groups,terrainGrid}=data.pavementMesh,edges=[];
 const grid=createPavingTessellator(ground,{step:terrainGrid.spacingM,offset:.105});
 const region=(x,z)=>x>-32&&x<1.6&&z>75&&z<97||x>-22&&x<1&&z>122&&z<152;
 for(const [a,b] of boundaryEdges){
  const [x,z]=vertices[a],[u,v]=vertices[b];
  if(!region(x,z)&&!region(u,v))continue;
  const dx=u-x,dz=v-z,q=dx*dx+dz*dz;
  if(q>1e-14){
   const y=ground(x,z)+.105;
   edges.push({x,z,dx,dz,q,y,dy:ground(u,v)+.105-y});
  }
 }
 for(const id of [sang,segovia,antigons]){
  const p=batchFor(id).parts.get('paving')?.p;
  if(!p)continue;
  const start=id===sang?0:groups.reduce((s,g)=>g.component===id?s+g.indices.length*3:s,0);
  for(let i=start;i<p.length;i+=3){
   const x=p[i],z=p[i+2];
   if(!region(x,z))continue;
   let best=1.6e-6,precise,correction=0,weights=0;
   for(const e of edges){
    const t=clamp(((x-e.x)*e.dx+(z-e.z)*e.dz)/e.q);
    const d=(x-e.x-t*e.dx)**2+(z-e.z-t*e.dz)**2;
    if(d>=.36**2)continue;
    const h=e.y+t*e.dy;
    if(d<best){precise=h;best=d;continue;}
    if(precise!==undefined)continue;
    // Fade the mismatch into the apron. Otherwise an adjoining sliver
    // only a centimetre wide could absorb the entire correction.
    const separation=Math.sqrt(d),weight=1/(.001+separation);
    correction+=(h-grid.at(e.x+t*e.dx,e.z+t*e.dz))*weight*(1-separation/.36);
    weights+=weight;
   }
   p[i+1]=precise??(p[i+1]+(weights?correction/weights:0));
  }
 }
}

function alturas(ground,batchFor){
 const edges=[];
 for(const id of [sang,segovia,antigons,'juderia-memoria','juderia-portalet']){
  for(const {p} of batchFor(id).parts.values())for(let i=0;i<p.length;i+=9){
   for(let j=0;j<9;j+=3){
    const l=i+j,r=i+(j+3)%9,x=p[l],z=p[l+2],x2=p[r],z2=p[r+2];
    if(Math.max(x,x2)<-30||Math.min(x,x2)>1.1||Math.max(z,z2)<79||Math.min(z,z2)>151)continue;
    const dx=x2-x,dz=z2-z,lengthSq=dx*dx+dz*dz;
    if(lengthSq>1e-14)edges.push({x,z,dx,dz,lengthSq,y:p[l+1],dy:p[r+1]-p[l+1]});
   }
  }
 }
 return ([u,v])=>{
  const x=u/1e5,z=v/1e5;
  let y,nearest,distance=.36**2;
  for(const edge of edges){
   const a=x-edge.x,b=z-edge.z,t=clamp((a*edge.dx+b*edge.dz)/edge.lengthSq);
   const d=(a-t*edge.dx)**2+(b-t*edge.dz)**2;
   if(d<distance){distance=d;y=edge.y+edge.dy*t;nearest=[edge.x+edge.dx*t,edge.z+edge.dz*t];}
  }
  if(distance<1.6e-9)return [x,y,z];
  const h=ground(x,z)+.105;
  if(!nearest)return [x,h,z];
  const adjustment=(y-ground(...nearest)-.105)*(1-Math.sqrt(distance)/.36);
  return [x,h+adjustment,z];
 };
}

function dividir(poly,side){
 const positive=[],negative=[];
 let prev=poly.at(-1),d=side(prev);
 for(const p of poly){
  const next=side(p);
  if(d*next<0){
   const v=mix(prev,p,d/(d-next));
   positive.push(v);negative.push(v);
  }
  if(next>=0)positive.push(p);
  if(next<=0)negative.push(p);
  prev=p;d=next;
 }
 return [positive,negative];
}
function triangular(poly,emit){
 for(let i=2;i<poly.length;i++)if(Math.abs(cross(poly[0],poly[i-1],poly[i]))>4e-7)
  emit(poly[0],poly[i-1],poly[i]);
}

// Trim only the inside of a closed parcel. Keeping the outside of successive
// half-planes produces disjoint residual pieces, with the original slope.
function patio(part,polygon){
 if(!part)return;
 const xs=polygon.map(p=>p[0]),zs=polygon.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 const sides=polygon.map(([x,z],i)=>{
  const [a,b]=polygon[(i+1)%polygon.length];
  return p=>(a-x)*(p[2]-z)-(b-z)*(p[0]-x);
 });
 const p=part.p,out=[];
 for(let i=0;i<p.length;i+=9){
  if(Math.max(p[i],p[i+3],p[i+6])<x0||Math.min(p[i],p[i+3],p[i+6])>x1||
     Math.max(p[i+2],p[i+5],p[i+8])<z0||Math.min(p[i+2],p[i+5],p[i+8])>z1){
   for(let k=i;k<i+9;k++)out.push(p[k]);continue;
  }
  let poly=[p.slice(i,i+3),p.slice(i+3,i+6),p.slice(i+6,i+9)];
  if(sides.some(test=>poly.every(v=>test(v)<=0))){out.push(...poly.flat());continue;}
  for(const test of sides){
   const [inside,outside]=dividir(poly,test);
   triangular(outside,(a,b,c)=>out.push(...a,...b,...c));
   poly=inside;
   if(poly.length<3)break;
  }
 }
 // layCourse rebuilds colour and metric UV from exactly these positions.
 part.p=out;
}

// Two detached Calle del Castell apron polygons were mapped into the
// recessed south front of Sang Vella. Transfer the whole triangles before
// applying the registered courses. No buried duplicate fan is retained.
function devolverRetornos(batchFor){
 const old=batchFor('juderia-memoria').parts.get('paving');
 if(!old)return;
 const target=batchFor(sang).parts.get('paving');
 if(!target)return;
 const p=old.p,kept=[];
 for(let i=0;i<p.length;i+=9){
  let corner=true;
  for(let k=i;k<i+9;k+=3){
   const x=p[k],z=p[k+2];
   if(!(x>-6.92&&x<-2.98&&z>93.43&&z<94.6||x>-.34&&x<.11&&z>92.48&&z<93.05))corner=false;
  }
  const out=corner?target.p:kept;
  for(let k=i;k<i+9;k++)out.push(p[k]);
 }
 old.p=kept;
}

export function completarJuderia(contextData,ground,batchFor){
 if(!compatible(contextData))return;
 devolverRetornos(batchFor);
 juntas(contextData,ground,batchFor);
 const y=alturas(ground,batchFor);
 const a=fachadas03['3557802'],s=fachadas03['3558230'];
 patio(batchFor(antigons).parts.get('paving'),[a[0],a[1],a[2],a[3],a[5],[-10.04,146.58],[-15.7,152]]);
 patio(batchFor(segovia).parts.get('paving'),[s[1],s[3],s[4],[-33.30,86.61]]);
 const r=fachadas03['3557907'],t=fachadas03['3557908'];
 patio(batchFor(sang).parts.get('setts-sang'),[t[0],t[1],r[1],[-7.848,95.911],[-13.754,94.86]]);
 for(const [id,points,index] of rincones03){
  const lot=batchFor(id),v=points.map(y);
  for(let k=0;k<index.length;k+=3)
   lot.triangle('paving',v[index[k]],v[index[k+1]],v[index[k+2]],'#bdb7a8');
 }
}

// Distances in metres from the arch. Outside each short profile all
// positions, UVs and vertex colours retain the ordinary street treatment.
// For Sang Vella use the cadastral changes of direction at each corner.
const lanes={
 [antigons]:{
  origin:[-1.84465,124.16685],axis:[-.455,.890491],
  limits:[[-.412,-1.30,1.30,0],[-.244,-1.30,1.30,0],[.024,-1.30,1.30,0],[.18,-1.30,1.30,0],[.57,-1.34,1.34,1],[14.68,-2.16,2.13,1],[15.18,-2.19,2.15,0]],
  centre:true
 },
 [sang]:{
  origin:[0,90],axis:[-1,0],
  limits:[[-1.1,-.988,3.257,0],[.24,-.847,2.97,0],[.55,-.82,2.90,1],[2.811,-.57,2.406,1],[4.13,-.427,3.535,1],
   [7.479,-.057,3.828,1],[9.733,.191,3.367,1],[13.744,-1.73,2.574,1],[20.86,-5.14,-.47,1],[21.4,-5.40,-.70,0]]
 }
};
const hues={
 fog:[.265,.253,.242],middle:[.167,.165,.161],edge:[.391,.338,.281],
 channel:[.121,.109,.094],bevel:[.29,.226,.173]
};
// Closed covers seen just inside Antigons in the 2011 street photographs.
// No markings or guessed utility provider. All sections stay within the
// original triangle plane except for the millimetric cast lip and ribs.
const lids=[[.607,.652,.39,.364],[2.015,-.814,.574,.586]];
function registros(tri,dst,street){
 function insert(poly,n){
  if(poly.length<3)return;
  if(n===lids.length){street(poly);return;}
  const [s,d,long,width]=lids[n],half=long/2,side=width/2;
  const cuts=[v=>v[8]-s+half,v=>s+half-v[8],v=>v[9]-d+side,v=>d+side-v[9]];
  if(cuts.some(c=>poly.every(v=>c(v)<=0))){insert(poly,n+1);return;}
  const paint=(face,shade,rise)=>{
   triangular(face,(a,b,c)=>{
    for(const v of [a,b,c]){
     const distance=Math.min(half-Math.abs(v[8]-s),side-Math.abs(v[9]-d));
     const y=rise??(distance<.004?0:distance<.023?.003:distance<.039?-.002:.0005);
     dst.p.push(v[0],v[1]+y,v[2]);
     dst.c.push(shade,shade*.96,shade*.91);
     dst.u.push(.026+(v[8]-s)*.026,.018+(v[9]-d)*.044);
    }
   });
  };
  for(const c of cuts){
   if(poly.length<3)return;
   const [inside,trim]=dividir(poly,c);
   insert(trim,n+1);
   poly=inside;
  }
  // Mitre the casting at each corner. Each of the four slopes is planar,
  // so its seam is identical even across two different road triangles.
  for(const c of cuts){
   let rim=poly;
   for(const test of cuts){
    if(c===test||rim.length<3)continue;
    rim=dividir(rim,v=>test(v)-c(v))[0];
   }
   for(const [offset,shade]of [[.018,.076],[.029,.038],[.041,.103]]){
    if(rim.length<3)break;
    const [inside,trim]=dividir(rim,v=>c(v)-offset);
    paint(trim,shade);rim=inside;
   }
  }
  for(const c of cuts){
   if(poly.length<3)return;
   poly=dividir(poly,v=>c(v)-.041)[0];
  }
  const count=n?5:3,step=(width-.082)/count;
  for(let j=1;j<count&&poly.length>=3;j++){
   const line=d-side+.041+j*step;
   for(const [span,tint]of [[-.005,.089],[.005,.046]]){
    if(poly.length<3)return;
    const [part,remainder]=dividir(poly,v=>line+span-v[9]);
    paint(part,tint,.0005);poly=remainder;
   }
  }
  paint(poly,.089,.0005);
 }
 insert(tri,0);
}

function courses(part,profile,ground){
 const {origin:[x,z],axis:[tx,tz],limits:L,centre}=profile;
 const {p,u,c}=part,dst={p:[],u:[],c:[]};
 const station=(x1,z1)=>(x1-x)*tx+(z1-z)*tz;
 const feed=spec=>(a,b,c)=>{
  for(const v of [a,b,c]){
   const [x,y,z,tu,tv,r,g,b,s,d]=v;
   if(!spec){
    dst.p.push(x,y,z);dst.c.push(r,g,b);dst.u.push(tu,tv);
    continue;
   }
   const [style,bounds,side]=spec;
   const [left,right,ramp]=bounds(s),hue=hues[style];
   const kerb=side<0?d-left:right-d;
   const y1=style==='edge'?.031:style==='bevel'?.031*clamp((.226-kerb)/.046):0;
   // The original grate uses ground + 105 mm + 29 mm for its dark bed.
   // Seat it on the very same ground function, allowing 7 mm of clearance.
   const weight=centre?clamp((s+.412)/.168)*clamp((.18-s)/.156)*clamp((1.33-Math.abs(d))/.09):0;
   const tray=weight?(ground(x,z)+.127-y)*weight:0;
   dst.p.push(x,y+y1*ramp+tray,z);
   dst.c.push(...hue);
   if(style==='edge'||style==='bevel')dst.u.push(s/6.92,kerb/(.22*22));
   else if(style==='middle')dst.u.push(s/2.09,(d+.168)/(.112*22));
   else dst.u.push(d/3.03,s/3.02);
  }
 };
 const native=feed(null);
 function detail(poly,A,B,subdivided=false){
  if(centre&&B[0]<=.18&&!subdivided){
   // Resolve changes of grade along the width of the old gutter.
   for(let j=-8;j<8&&poly.length>=3;j++){
    const [stripe,next]=dividir(poly,v=>j*.155-v[9]);
    if(stripe.length>=3)detail(stripe,A,B,true);
    poly=next;
   }
   if(poly.length<3)return;
  }
  const at=s=>{
   const t=clamp((s-A[0])/(B[0]-A[0]));
   return [1,2,3].map(i=>A[i]+(B[i]-A[i])*t);
  };
  const course=(test,style,side=0)=>{
   if(poly.length<3)return;
   const [marked,other]=dividir(poly,v=>test(v[9],...at(v[8])));
   triangular(marked,feed([style,at,side]));
   poly=other;
  };
  course((d,l)=>l+.18-d,'edge',-1);
  course((d,l)=>l+.226-d,'bevel',-1);
  course((d,l)=>l+.264-d,'channel',-1);
  course((d,l,r)=>d-r+.18,'edge',1);
  course((d,l,r)=>d-r+.226,'bevel',1);
  course((d,l,r)=>d-r+.264,'channel',1);
  if(centre){
   course(d=>-.168-d,'fog');
   course(d=>.168-d,'middle');
  }
  triangular(poly,feed(['fog',at,0]));
 }
 for(let i=0;i<p.length;i+=9){
  const s0=station(p[i],p[i+2]),s1=station(p[i+3],p[i+5]),s2=station(p[i+6],p[i+8]);
  if(Math.max(s0,s1,s2)<=L[0][0]||Math.min(s0,s1,s2)>=L.at(-1)[0]){
   for(let j=i;j<i+9;j++){dst.p.push(p[j]);dst.c.push(c[j]);}
   for(let j=i/3*2;j<i/3*2+6;j++)dst.u.push(u[j]);
   continue;
  }
  let rest=[i,i+3,i+6].map(k=>[p[k],p[k+1],p[k+2],u[k/3*2],u[k/3*2+1],c[k],c[k+1],c[k+2],
   station(p[k],p[k+2]),(p[k]-x)*tz-(p[k+2]-z)*tx]);
  for(let j=0;j<L.length&&rest.length>=3;j++){
   const [covered,next]=dividir(rest,v=>L[j][0]-v[8]);
   if(covered.length>=3){
    if(j===0)triangular(covered,native);
    else if(centre)registros(covered,dst,face=>detail(face,L[j-1],L[j]));
    else detail(covered,L[j-1],L[j]);
   }
   rest=next;
  }
  triangular(rest,native);
 }
 Object.assign(part,dst);
}
export function perfilarJuderia(contextData,id,b,ground){
 if(!compatible(contextData)||!lanes[id])return;
 for(const part of b.parts.values())if(part.course==='sett')courses(part,lanes[id],ground);
}
