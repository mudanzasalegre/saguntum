import {Color} from 'three';
import {plazaSetts,pavingSpan} from './rodeno-setts.js';
import {pavingTexture} from './street-materials.js';

// Widths and finishes are a visual interpretation. The source pavement
// envelopes, surveyed footprints and shared terrain triangles define the limits.
// A strip is a subdivision of the actual pavement, never another plane above it.
const profiles={
 'santa-maria-cavallers':[/Caballeros|Cavallers/,[
  [1.71,'asphalt','#666868'],[1.94,'slate','#a1604c'],[2.04,'slate','#bdab92'],[Infinity,'paving','#c6bdab']]],
 'berenguer-entorno':[/Escuela|Escola/,[
  [.115,'slate','#544e48'],[1.24,'sett','#aaa194'],[1.43,'slate','#aa6e56'],[Infinity,'sett','#b8ac99']]],
 'salvador-entorno':[/Valencia|València/,[
  [1.78,'slate','#757779'],[1.93,'slate','#bcb7aa'],[2.19,'sett','#d1c8b7'],[Infinity,'limestone','#bdb8ab']]],
 'domus-asfalto':[/Valencia|València/,[[2.3,'slate','#757779'],[Infinity,'sett','#97928c']]],
 'domus-aceras':[/Valencia|València/,[[5.2,'limestone','#c8c3b9'],[Infinity,'paving','#b78370']]],
 'juderia-memoria':[/Castillo|Castell/,[[1.54,'fan','#fffaf1'],[1.7,'sett','#78675c'],[Infinity,'fan','#fffaf1']]],
 'juderia-museo':[/Castillo|Castell/,[[1.6,'fan','#fffaf1'],[1.75,'sett','#685949'],[1.806,'slate','#ccab56'],[Infinity,'fan','#fffaf1']]],
 'plaza-carrer-castell':[/Castillo|Castell/,[[1.53,'fan','#fffaf1'],[1.69,'sett','#71615a'],[Infinity,'fan','#fffaf1']]]
};
const plain={
 'juderia-portalet':['fan','#fffaf1'],'juderia-sang-vella':['sett','#a8a394'],
 'juderia-sinagoga':['sett','#a59a90'],'juderia-teatro':['fan','#fff7ec'],
 'museo-plaza':['fan','#fffaf1'],'museo-entorno':['sett','#aaa397'],
 'santa-maria-sagrario':['sett','#b1a99c'],'salvador-plaza':['limestone','#c4bcac'],
 'calvario-accesos-exteriores':['sett','#b69d84'],'sangre-entorno':['sett','#b7a296'],
 'plaza-peixateria':['limestone','#b6aa95']
};
function finishFor(id){
 if(plain[id])return plain[id];
 if(id.endsWith('-asfalto'))return ['asphalt','#66686a'];
 if(id.endsWith('-aceras'))return ['paving','#bcb7ac'];
 if(id.startsWith('juderia-'))return ['sett','#ada294'];
 if(/^(portic|circo|forum-plaza)-(plaza|apron)$/.test(id))return ['limestone','#bfb9af'];
 return null;
}
function axis(data,project,match){
 const segments=[];
 for(const line of data.roads||[]){
  if(!match.test(line.name))continue;
  const points=line.coordinates.map(p=>project(...p));
  for(let i=1;i<points.length;i++){
   const {x,z}=points[i-1],dx=points[i].x-x,dz=points[i].z-z,L=Math.hypot(dx,dz);
   if(L>.025)segments.push({x,z,ux:dx/L,uz:dz/L,L});
  }
 }
 if(!segments.length)return null;
 // Consistent polarity even for mapped centre lines split into opposite ways.
 const first=segments.reduce((a,b)=>a.L>b.L?a:b);
 let tx=0,tz=0;
 for(const s of segments){
  s.sign=s.ux*first.ux+s.uz*first.uz<0?-1:1;
  tx+=s.L*s.sign*s.ux;tz+=s.L*s.sign*s.uz;
 }
 const den=Math.hypot(tx,tz);
 return {ux:tx/den,uz:tz/den,distance(x,z){
  let best=Infinity,side=1;
  for(const s of segments){
   const dx=x-s.x,dz=z-s.z,l=dx*s.ux+dz*s.uz,d=dz*s.ux-dx*s.uz;
   const outside=l<0?l:l>s.L?l-s.L:0,sq=d*d+outside*outside;
   if(sq<best){best=sq;side=s.sign*d<0?-1:1;}
  }
  return side*Math.sqrt(best);
 }};
}
function split(poly,bound){
 const lower=[],upper=[];
 let a=poly.at(-1),da=a[3]-bound;
 for(const b of poly){
  const db=b[3]-bound;
  if(da*db<0){
   const f=da/(da-db);
   const p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,bound];
   lower.push(p);upper.push(p);
  }
  if(db<=0)lower.push(b);
  if(db>=0)upper.push(b);
  a=b;da=db;
 }
 return [lower,upper];
}
function bands(list){
 const positive=list.map(([end,...args])=>[end,...args]),negative=[];
 for(let i=list.length-1;i>0;i--)negative.push([-list[i-1][0],list[i][1],list[i][2]]);
 return negative.concat(positive);
}
const width={slate:3.2,limestone:3.2,paving:3.2,sett:3.14,fan:pavingSpan,asphalt:2.6};
export function layCourse(batch,id,data,project,resources,textures){
 const profile=profiles[id],path=profile&&axis(data,project,profile[0]);
 const finish=finishFor(id),layers=path?bands(profile[1]):finish?[[Infinity,...finish]]:null;
 if(!layers)return;
 const palette=new Map(),parts=new Map();
 const feed=(style,colour,poly,key)=>{
  if(poly.length<3)return;
  // Preserve named registered surfaces at the Portal and Sang Vella.
  const slot=key.startsWith('setts-')?'street/'+style+'/'+key:'street/'+style;
  let p=parts.get(slot);
  if(!p){
   p={p:[],u:[],c:[],course:style,authored:key.startsWith('setts-')?key:null};parts.set(slot,p);
   const name='street/'+style;
   if(!textures[name]){
    if(style==='fan'){
     const pair=plazaSetts();textures[name]=pair.map;textures['street/fan-height']=pair.bump;
     resources.textures.push(pair.map,pair.bump);
    }else{
     textures[name]=pavingTexture(style);resources.textures.push(textures[name]);
    }
   }
   textures[slot]=textures[name];
  }
  if(!palette.has(colour))palette.set(colour,new Color(colour));
  const {r,g,b}=palette.get(colour),scale=width[style];
  // Long dimension across the road. World registration for adjoining fans.
  const a=path&&style!=='fan'?path.ux:.227,beta=path&&style!=='fan'?path.uz:.974;
  for(let i=2;i<poly.length;i++){
   const left=poly[0],mid=poly[i-1],end=poly[i];
   const area=(mid[0]-left[0])*(end[2]-left[2])-(mid[2]-left[2])*(end[0]-left[0]);
   if(Math.abs(area)<2e-8)continue;
   for(const [x,y,z]of [left,mid,end]){
    p.p.push(x,y,z);p.c.push(r,g,b);
    p.u.push((x*beta-z*a)/scale,(x*a+z*beta)/scale);
   }
  }
 };
 for(const [key,part]of batch.parts){
  if(key!=='paving'&&!key.startsWith('setts-'))continue;
  batch.parts.delete(key);
  const p=part.p;
  for(let i=0;i<p.length;i+=9){
   let poly=[],low=Infinity,high=-Infinity;
   for(let j=i;j<i+9;j+=3){
    const x=p[j],z=p[j+2],d=path?path.distance(x,z):0;
    poly.push([x,p[j+1],z,d]);low=Math.min(low,d);high=Math.max(high,d);
   }
   for(const [edge,style,colour]of layers){
    if(low>=edge&&high>edge)continue;
    if(high<=edge){feed(style,colour,poly,key);break;}
    const [below,above]=split(poly,edge);feed(style,colour,below,key);
    poly=above;low=edge;
   }
  }
 }
 for(const [slot,p]of parts)if(p.p.length)batch.parts.set(slot,p);
}
export function identifyCourse(mesh,part,textures){
 const d=mesh.userData;
 d.materialKind='paving';d.authoredPaving=part.authored;
 d.streetCourse=part.course;d.surfaceKind=part.course;d.normalizedSurface=true;
 mesh.name=mesh.name.split(' · street/')[0]+' · '+(part.authored||part.course);
 mesh.castShadow=false;
 const m=mesh.material;
 d.courseBump=part.course==='fan'?textures['street/fan-height']:d.baseMap;
 m.bumpMap=d.courseBump;m.bumpScale=part.course==='asphalt'?.009:part.course==='fan'?.026:.014;
}
export function readCourse(mesh,periods){
 const d=mesh.userData,m=mesh.material,bump=periods?null:d.courseBump;
 if(d.streetCourse&&m.bumpMap!==bump){m.bumpMap=bump;m.needsUpdate=true;}
}
