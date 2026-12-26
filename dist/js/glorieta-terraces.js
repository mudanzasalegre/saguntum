import {dianaPatioTop,isDianaPatioPart} from './sagunto-sector21-diana-patios.js';
import {Color} from '../assets/vendor/three.core.js';

// These four pairs have a measured polygon intersection / union above 98%.
// Keep the cadastral storeys and entrances. A changed source, missing part
// or new frontage leaves that pair untouched until its geometry is reviewed.
const matches=[
 ['1069373969','3560724YJ3936S',2,1926062137],
 ['1069373971','3560701YJ3936B',2,922025309],
 ['845434925','3461601YJ3936A',1,3950368614],
 ['846323552','3460809YJ3936A',2,1032466835]
];
export function plazaDuplicates(data){
 const rows=new Map(data.buildings.map(b=>[b.id,b])),replace=new Map();
 for(const [id,parent,count,check] of matches){
  if(!rows.has(id)||data.portals?.some(pt=>String(pt.ref)===id))continue;
  const ids=Array.from({length:count},(_,i)=>'cat-'+parent+'_part'+(i+1)+'-0');
  const signature=JSON.stringify([[id,...ids].map(key=>rows.get(key)),[data.frontages[id],data.frontages[parent]]]);
  let value=0;
  for(let i=0;i<signature.length;i++)value=(Math.imul(value,31)+signature.charCodeAt(i))>>>0;
  if(value===check)replace.set(id,ids);
 }
 return replace;
}

const area=ring=>ring.slice(1).reduce((s,p,i)=>s+ring[i][0]*p[1]-p[0]*ring[i][1],0)*.5;
function inside(ring,x,z){
 let hit=false;
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i];
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit;
 }
 return hit;
}

export function deckFrame(ring){
 let longest=0,x=0,z=0,u=1,v=0;
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],dx=ring[i][0]-a[0],dz=ring[i][1]-a[1],l=Math.hypot(dx,dz);
  if(l>longest){longest=l;x=a[0];z=a[1];u=dx/l;v=dz/l;}
 }
 return ([a,,b])=>[(a-x)*u+(b-z)*v,(b-z)*u-(a-x)*v];
}

// Some exported frontages span several contiguous building parts. Join the
// actual wall ends rather than extending a tall attic's balcony into the air.
export function frontageSpans(face,record,records,portal){
 const initial=[{face,part:record,portal}];
 if(!record.b.parentId)return initial;
 const [x,z]=face.a,dx=face.b[0]-x,dz=face.b[1]-z,L=Math.hypot(dx,dz),spans=[];
 const along=([u,v])=>((u-x)*dx+(v-z)*dz)/L;
 const across=([u,v])=>Math.abs((u-x)*dz-(v-z)*dx)/L;
 for(const part of records.values()){
  if(part.b.parentId!==record.b.parentId||part.role!==record.role)continue;
  for(let i=1;i<part.ring.length;i++){
   let a=part.ring[i-1],b=part.ring[i];
   if(across(a)>.235||across(b)>.235)continue;
   if(along(b)<along(a))[a,b]=[b,a];
   const from=along(a),to=along(b);
   if(from<-.06||to>L+.06||to-from<.12)continue;
   spans.push({from,to,a,b,part});
  }
 }
 spans.sort((a,b)=>a.from-b.from);
 if(spans.length<2||Math.abs(spans[0].from)>.08||Math.abs(spans.at(-1).to-L)>.08)return initial;
 const rows=[];
 for(const s of spans){
  const prev=rows.at(-1);
  if(prev&&Math.abs(prev.to-s.from)>.12)return initial;
  if(prev?.part===s.part){prev.to=s.to;prev.b=s.b;}
  else rows.push(s);
 }
 if(rows.length<2||rows.some(s=>s.to-s.from<1.38))return initial;
 if(portal!=null&&rows.some(s=>s.from>.1&&Math.abs(s.from-portal)<.82))return initial;
 return rows.map(({a,b,part,from,to})=>{
  const u=b[0]-a[0],v=b[1]-a[1],side=Math.sign(v*face.n[0]-u*face.n[1])/Math.hypot(u,v);
  return {face:{a,b,part:part.b.id,n:[side*v,-side*u]},part,
   portal:portal!=null&&portal>=from-.01&&portal<to?portal-from:null};
 });
}

// Preserve observed elevations. A small unsurveyed, contiguous one-storey
// rise above a measured terrace needs local headroom rather than n × 3.03.
export function arrangeDecks(data,project,heightAt){
 const omitted=plazaDuplicates(data),records=new Map(),lots=new Map();
 for(const b of data.buildings){
  if(omitted.has(b.id))continue;
  const ring=b.coordinates.map(project),holes=(b.holes||[]).map(r=>r.map(project));
  const bases=ring.map(([x,z])=>heightAt(x,z)).sort((a,b)=>a-b),gy=bases[bases.length>>1];
  const stockHeight=Math.max(2.5,b.height||b.surfaceHeightEstimate||(b.levels?b.levels*3.03:8.5));
  const diana=isDianaPatioPart(b.id)&&b.role==='caserio'&&b.parentId==='3562208YJ3936B'&&
    !Object.values(data.frontages||{}).some(faces=>faces.some(face=>face.part===b.id))?
    dianaPatioTop(b.id,'geo',[b.coordinates,...(b.holes||[])],stockHeight,b.levels,bases.at(-1),gy+stockHeight):null;
  const h=diana===null?stockHeight:diana-gy;
  const part={b,ring,holes,gy,h,top:gy+h,area:Math.abs(area(ring)),role:b.role,levels:b.levels};
  records.set(b.id,part);
  if(!b.parentId||b.role!=='caserio')continue;
  if(!lots.has(b.parentId))lots.set(b.parentId,[]);
  lots.get(b.parentId).push(part);
 }
 for(const parts of lots.values())for(const part of parts){
  if(part.area<6||part.area>20||!(part.levels>=3)||part.holes.length)continue;
  const platforms=parts.filter(p=>p.area>2.6*part.area&&p.levels===part.levels-1);
  let length=0;
  const sign=Math.sign(area(part.ring));
  for(let i=1;i<part.ring.length;i++){
   const [x,z]=part.ring[i-1],[r,s]=part.ring[i],dx=r-x,dz=s-z,l=Math.hypot(dx,dz);
   if(l<1.6||l<=length)continue;
   const nx=sign*dz/l,nz=-sign*dx/l;
   const lower=platforms.find(p=>[.22,1.30].every(t=>[-.65,.65].every(u=>{
    const a=x+.5*dx+dx*u/l+nx*t,b=z+.5*dz+dz*u/l+nz*t;
    return inside(p.ring,a,b)&&!p.holes.some(q=>inside(q,a,b));
   })));
   if(!lower)continue;
   length=l;part.door={a:[x,z],b:[r,s],n:[nx,nz],lower};
  }
  if(!part.door)continue;
  const base=part.door.lower.top;
  if(!part.b.height&&!part.b.surfaceHeightEstimate&&part.top<base+2.35){
   part.top=base+2.59; part.h=part.top-part.gy;
  }
  if(part.top<base+2.25||part.top>base+4.25)part.door=null;
 }
 return {records,omitted};
}

// The geometry, entrances and number of floors come from the register.
// Parapets, copings, access doors and service grilles are interpretations.
export function dressTerrace(part,records,surface,wallTools){
 if(part.role!=='caserio')return 0;
 const {door,top,ring,holes}=part;
 if(door){
  const level=door.lower.top,w=wallTools(k=>surface('caserio',k),door,level);
  const mid=Math.hypot(door.b[0]-door.a[0],door.b[1]-door.a[1])*.5;
  w.box(mid,.01,1.24,.11,-.01,.31,'#af9d82');
  w.box(mid,.1,1.06,2.01,-.01,.096,'#efe0c8');
  w.plate(mid,.12,.91,1.91,.099,'#3f4038');
  w.plate(mid,.14,.84,1.85,.102,'#6a7a74');
  w.box(mid+.289,1.03,.185,.035,.10,.155,'#e1cc9e');
  w.box(mid,2.11,1.24,.067,-.01,.21,'#ad7051');
  for(let j=0;j<7;j++)w.plate(mid,.36+.044*j,.52,.021,.107,'#2c3936');
 }
 if(part.area<5)return 0;
 const coping=surface('caserio','stone'),brick=surface('caserio','plaster');
 const light=new Color('#e1d3b9'),warm=new Color('#d1bd9f'),dark=new Color('#837466');
 const shade=new Color('#91735e'),paint=new Color('#c7ba9f');
 let count=0;
 for(const loop of [ring,...holes]){
  const dir=Math.sign(area(loop))*(loop===ring?1:-1);
  for(let i=1;i<loop.length;i++){
   const [x,z]=loop[i-1],dx=loop[i][0]-x,dz=loop[i][1]-z,len=Math.hypot(dx,dz);
   if(len<.52)continue;
   const nx=dir*dz/len,nz=-dir*dx/len;
   const p=(u,y,v)=>[x+dx*u/len+nx*v,top+y,z+dz*u/len+nz*v];
   const q=p(len*.5,0,.115);
   // No parapet along a taller party wall or through an access door.
   let party=false;
   for(const other of records.values()){
    if(other===part||other.top<top-.12)continue;
    if(inside(other.ring,q[0],q[2])&&!other.holes.some(h=>inside(h,q[0],q[2]))){party=true;break;}
   }
   if(party)continue;
   const height=door||part.area<23?.105:.38;
   const strip=(target,dy,v,dy2,v2,c)=>target.quad(p(0,dy,v),p(len,dy,v),p(len,dy2,v2),p(0,dy2,v2),c);
   strip(brick,-.02,.007,height,.007,paint);
   strip(brick,height,-.127,.002,-.127,warm);
   strip(coping,height,.037,height+.052,.037,light);
   strip(coping,height+.052,.037,height+.052,-.155,light);
   strip(coping,height+.052,-.155,height,-.155,dark);
   strip(coping,.004,-.128,.004,-.228,shade);
   for(const at of [0,len])brick.quad(p(at,0,.007),p(at,height+.052,.007),p(at,height+.052,-.127),p(at,0,-.127),paint);
   count++;
  }
 }
 return count;
}
