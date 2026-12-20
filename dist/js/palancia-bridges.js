import * as T from 'three';
import {axisFrame,crossingFloor,crossings,laneEdge} from './palancia-grades.js';

// One structure per geographic crossing. Build the axes in the coordinate
// system of the viewer, so that no registration error accumulates downriver.
// Offsets are measured towards the right in the direction of the OSM way.
const steel=0x9ca6a5,pale=0xe0ded3,dark=0x524344,red=0x774039,concrete=0xb0aba1;
const tau=2*Math.PI;
function finish(key){
 const side=128,pixels=new Uint8Array(side*side*4);
 let seed=37597;
 for(let j=0,k=0;j<side;j++)for(let i=0;i<side;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  let tone=237+(seed/4294967296-.5)*18,alpha=255;
  if(key==='road')tone+=7*Math.sin((i+2*j)*tau/side)*Math.cos(j*tau/side)+(seed/4294967296-.5)*12;
  if(key==='pavers')tone-=i%32===0||j%32===0?36:i%4===0||j%4===0?8:0;
  if(key==='board')tone-=i%16===0?101:(i%16===1?10:5*Math.sin(i*2.7+j*.13)+3*Math.sin(i*.14));
  if(key==='grating')tone=i%7<2||j%9<2?243:103;
  if(key==='mesh')alpha=i%16<2||j%16<2?255:0;
  if(key==='bars')alpha=i%16<3?255:0;
  if(key==='chain')alpha=(i+j)%16<2||(i-j+128)%16<2?255:0;
  tone=T.MathUtils.clamp(tone,0,255);
  pixels[k++]=tone;pixels[k++]=tone;pixels[k++]=tone;pixels[k++]=alpha;
 }
 const map=new T.DataTexture(pixels,side,side);
 map.name='Palancia · '+key;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;
 map.minFilter=T.LinearMipmapLinearFilter;map.colorSpace=T.SRGBColorSpace;
 map.needsUpdate=true;return map;
}
function batch(){
 const parts=new Map(),swatches=new Map(),p=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3();
 const part=k=>{
  if(!parts.has(k))parts.set(k,{points:[],colors:[],uv:[],index:[]});
  return parts.get(k);
 };
 const face=(a,b,c,d,hex,key='body',u=1,w=1)=>{
  const o=part(key),i=o.points.length/3;
  if(!swatches.has(hex))swatches.set(hex,new T.Color(hex));
  const color=swatches.get(hex);
  for(const q of [a,b,c,d]){
   o.points.push(q.x,q.y,q.z);o.colors.push(color.r,color.g,color.b);
  }
  o.uv.push(0,0,u,0,u,w,0,w);
  o.index.push(i,i+1,i+2,i,i+2,i+3);
 };
 function beam(a,b,width,height,color,key='body'){
  v.subVectors(b,a).normalize();
  n.set(-v.z,0,v.x);
  if(n.lengthSq()<1e-10)n.set(1,0,0);else n.normalize();
  p.crossVectors(n,v).normalize();
  const corner=(a,x,y)=>a.clone().addScaledVector(n,x*width*.5).addScaledVector(p,y*height*.5);
  const corners=q=>[corner(q,-1,-1),corner(q,1,-1),corner(q,1,1),corner(q,-1,1)];
  const A=corners(a),B=corners(b);
  face(A[0],A[1],A[2],A[3],color,key);face(B[3],B[2],B[1],B[0],color,key);
  for(let j=0;j<4;j++){const k=(j+1)%4;face(A[k],A[j],B[j],B[k],color,key);}
 }
 function attach(group,label){
  for(const [key,o] of parts){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(o.points,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(o.colors,3));
   geo.setIndex(o.index);geo.computeVertexNormals();geo.computeBoundingSphere();
   const material=new T.MeshStandardMaterial({roughness:key==='body'?.8:.96,vertexColors:true,side:T.DoubleSide});
   if(!['body','light'].includes(key)){
    geo.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2));
    material.map=finish(key);
    if(['bars','mesh','chain'].includes(key)){
     material.alphaTest=.33;material.alphaToCoverage=true;
    }
   }
   // Closed beams have outward normals. The underside casts onto the
   // bed without projecting the upper face through the paving above it.
   if(key==='body')material.shadowSide=T.BackSide;
   if(key==='light'){material.emissive.set(0xffe6bc);material.emissiveIntensity=0;}
   const mesh=new T.Mesh(geo,material);
   mesh.name=label+' · '+key;
   mesh.castShadow=key==='body';mesh.receiveShadow=key!=='light';
   if(key==='light')mesh.userData.streetLuminaire=true;
   group.add(mesh);
  }
 }
 return {beam,face,attach};
}

function westDeck({kind,L,low,high,trim=0,id,plane,run,beam,post,pos,floor,lamps,draw}){
 const path=kind==='torres',a=trim,b=L-trim;
 const lamp=(s,v,h,delta,key)=>{
  const col=path?0x565a59:0xe9e5e0;
  post(s,v,path?0:.14,.78,.178,col);
  post(s,v,.78,h+(path?.29:0),path?.079:.131,col);
  if(path)beam([s,v-.289,h],[s,v+.99,h],.074,.089,col);
  const x=v+delta;
  beam([s,x-.38,h],[s,x+.38,h],.353,.14,0x93928d);
  beam([s,x-.31,h-.08],[s,x+.31,h-.08],.315,.042,0xffefd4,'light');
  const p=pos(s,x,h-.14);
  lamps.push({key:'puente-'+id+'-'+key,x:p.x,z:p.z,y:p.y,ground:floor(s)});
 };
 const rail=(v,h,l,r)=>{
  const n=Math.ceil((r-l)/1.93);
  for(let i=0;i<=n;i++){
   const u=l+(r-l)*i/n;
   post(u,v,h-.037,h+.92,.057,red,.083);
   beam([u,v,h+.85],[u,v+Math.sign(v)*.094,h],.091,.082,red);
   post(u,v,h+.9,h+1.106,.037,steel);
  }
  for(const z of [.57,1.10])run(v,h+z,.068,.054,steel,l,r);
  for(const z of [.09,.215,.34,.46,.675,.80,.91])run(v,h+z,.029,.028,red,l,r);
 };
 if(path){
  // The cantilever covers only the eastern portion. Alternating tinted
  // roof panels are traceable in the vertical image.
  plane(a-2,b+2,low,high,0,0xe5b597,'pavers',1.68);
  for(const v of [low+.089,high-.089]){
   rail(v,0,a,b);run(v,-.34,.19,.61,red,a,b);
   for(const u of [a,b])post(u,v,-.22,1.25,.397,0xb46e54,.45);
  }
  for(const u of [a-.46,b+.46])for(const x of [-1.76,0,1.76]){
   post(u,x,-.036,.73,.079,0x424443);post(u,x,.71,.803,.116,dark);
  }
  const spans=24,step=(b-a)/spans;
  for(let i=0;i<=spans;i++){
   const s=a+i*step;
   post(s,2.754,-.024,3.54,.185,pale,.203);
   beam([s,-.058,3.42],[s,2.87,3.42],.166,.239,0xe8e8d9);
   if(i%4===0)for(const y of [.14,3.37])beam([s,2.73,y],[s+(i? -step:step),2.73,3.51-y],.024,.024,steel);
   if(i===spans)continue;
   const length=i%2===0?.735:.36;
   const start=s+step*(1-length)*.5;
   plane(start,start+step*length,-.08,2.9,3.55,i%2===0?0xcbd1cb:0xbd9a76);
   for(let j=0;j<7;j++){
    const u=s+(j+.5)*step/7;
    beam([u,-.031,3.419],[u,2.884,3.419],.184,.079,0xc0986c);
   }
  }
  for(const v of [0,2.88])run(v,3.49,.117,.18,pale,a,b);
  for(let i=0;i<8;i++){
   const s=a+i*(b-a)/7;
   lamp(s,-2.83,4.23,.816,i);
   if(i===7)continue;
   for(const side of [-1,1]){
    const u=s+(side===1?4.21:6.34);
    const v=side*2.114;
    for(const delta of [-.77,.77]){
     post(u+delta,v,0,.451,.08,dark,.274);
     post(u+delta,v+side*.237,.4,.861,.059,dark,.061);
    }
    for(let n=0;n<5;n++)run(v-.21+n*.105,.46,.091,.063,0xa96d47,u-.918,u+.918);
    for(let n=0;n<3;n++)run(v+side*.206,.597+n*.105,.071,.089,0xb07c4c,u-.918,u+.918);
   }
  }
  return;
 }
 // Sant Cristòfol. Single vehicle lane on either side of the raised
 // median, galvanised grating between the two lengths of concrete.
 plane(0,L,low,high,0,0x898886,'road',3.65);
 for(const side of [-1,1]){
  const outer=side>0?high:low;
  const cut=(s,d=0,h=.14)=>pos(s,side*(laneEdge(s,L)+d),h);
  const edge=[0,10,L-10,L];
  for(let i=1;i<edge.length;i++){
   const s=edge[i-1],e=edge[i];
   const paver=[cut(s),cut(e),pos(e,outer,.14),pos(s,outer,.14)];
   if(side>0)paver.reverse();
   draw.face(...paver,0xe3b38f,'pavers',(e-s)/1.7,1.62);
   draw.face(cut(s),cut(s,0,-.076),cut(e,0,-.076),cut(e),0xbbb2a1);
   draw.face(cut(s,-.21,.012),cut(e,-.21,.012),cut(e,-.097,.012),cut(s,-.097,.012),0xe2dfd2);
   draw.face(cut(s,0,.151),cut(e,0,.151),cut(e,.17,.151),cut(s,.17,.151),0xbab5a5);
  }
  run(outer-side*.12,.028,.245,.224,0xbdb7a6);
  rail(outer-side*.12,.14,5.9,L-5.8);
  const v=side*1.044;
  run(v,.415,.325,.814,concrete,6,L-6);
  run(v,.091,.532,.194,concrete,6,L-6);
  run(v,.847,.357,.053,0xd1c3ac,6,L-6);
  plane(6,L-6,v+side*.38,v+side*.48,.012,0xf1eddd);
  for(let u=9;u<L-7;u+=4.13)run(v,.877,.15,.017,0x93806a,u,u+.19);
  for(let i=0;i<5;i++)lamp(9+i*(L-18)/4,side*6.79,7.45,-side*.19,side+'-'+i);
  for(const end of [0,L]){
   const d=end===0?1:-1;
   for(let x=1.28;x<4.88;x+=.902)
    plane(end+d*2,end+d*5.47,x*side,(x+.438)*side,.015,0xe8e6d8);
  }
 }
 plane(6,L-6,-1.03,1.03,.82,0x919a99,'grating',.91);
 for(let u=7;u<L-6;u+=.985)beam([u,-.961,.779],[u,.961,.779],.045,.055,dark);
}

function crossingSection(row,heightAt,draw,rocks,random,lamps,ramps){
 const {spec,frame}=row,{kind,low,high,spans,id,label}=spec;
 const {a,b,length:L,floor,location}=frame,bru=kind==='bru',canet=kind==='canet',
  wood=kind==='wood',llueca=kind==='llueca',cycle=kind==='cycle';
 const base=(u,v)=>heightAt(...location(u,v));
 const pos=(u,v,h=0)=>{
  const [x,z]=location(u,v);return new T.Vector3(x,floor(u)+h,z);
 };
 const beam=(a,b,width,height,color,key)=>draw?.beam(pos(...a),pos(...b),width,height,color,key);
 const run=(x,h,w,d,c,u=0,end=L)=>beam([u,x,h],[end,x,h],w,d,c);
 const post=(u,v,h,top,w,c,depth=w)=>beam([u,v,h],[u,v,top],w,depth,c);
 const plane=(u,end,v,w,h,c,key='body',sx=1,sy=sx)=>{
  // The shadow map uses the original normal to offset the receiver.
  // Keep the outside up on both pavements, including reverse stations.
  if((end-u)*(w-v)>0)[v,w]=[w,v];
  draw?.face(pos(u,v,h),pos(end,v,h),pos(end,w,h),pos(u,w,h),c,key,(end-u)/sx,(w-v)/sy);
 };
 const trim=spec.trim||0;
 const width=high-low,thick=wood?.42:canet?.55:1.04,mid=(low+high)*.5;
 const under=thick+(wood?.20:canet?.36:.74);
 let minimumSupportClearance=Infinity;
 // Place every pier independently, down through the actual ground. The
 // Llueca cycleway shares the concrete slab and the pile caps.
 for(let i=1;i<spans;i++){
  const u=i*L/spans;
  for(const v of wood||cycle?[0]:[-2.8,2.8]){
   const y=base(u,v)-floor(u);
   minimumSupportClearance=Math.min(minimumSupportClearance,-under-y);
   if(cycle)continue;
   post(u,v,y-.32,-under+.13,wood?.6:1,wood?red:0x9f9e94,wood?.69:1.22);
   post(u,v,y-.28,Math.min(y+.39,-under+.08),wood?1.12:1.62,0x928f86,wood?1.1:1.85);
   if(!wood&&rocks)for(let j=0;j<10;j++){
    const r=1+random()*.48,t=j*tau/10,[x,z]=location(u+r*Math.sin(t),v+r*Math.cos(t));
    rocks.push({x,z,y:heightAt(x,z)+.13,sx:.48+random()*.46,sy:.2+random()*.25,
     sz:.46+random()*.4,yaw:random()*tau,color:[0xc4b297,0xcac1ab,0xb6ab99][j%3]});
   }
  }
  if(!cycle)beam([u,low+.35,-under+.13],[u,high-.35,-under+.13],wood?.66:1.28,canet?.28:.48,wood?red:0x9f9c95);
 }
 const detail={id,label,start:a,end:b,width,length:L,spans,deckStart:floor(0),deckEnd:floor(L),
  sectionInferred:true,minimumSupportClearance,approachM:ramps?13:0,deckCorrectionM:0};
 if(cycle||!draw)return detail;
 run(mid,-thick/2-.025,width,thick-.05,wood?dark:concrete,trim?trim-2:0,trim?L-trim+2:L);
 for(let v=low+.66;v<high-.48;v+=wood?1.15:1.56)
  run(v,-thick-(canet?.08:.18),.38,canet?.21:.44,wood?red:0x928f86,trim,L-trim);
 for(const u of [trim,L-trim]){
  const sign=u===0?-1:1;
  const min=Math.min(base(u,low),base(u,mid),base(u,high))-floor(u);
  beam([u,low,min/2-.56],[u,high,min/2-.56],.86,Math.max(1.02,-min+.94),wood?0x9e988b:0xaaa79a);
  // Open the embankment at the river. Simulated traffic follows the
  // existing curves to the roundabouts, so only the Atlas uses a short
  // transition surface projected onto the bare-earth landings.
  if(ramps&&!trim&&kind!=='split'){
   const end=wood?5:canet?17:11,levels=[];
   for(let j=0;j<=4;j++){
    const t=j/4,s=u+sign*end*t;
    const edge=(x)=>pos(s,x,(base(u+sign*end,x)+.135-floor(s))*t);
    const section=[edge(low),edge(high)];levels.push(section);
    if(!j)continue;
    const [p,q]=levels[j-1];
    const upward=sign<0?[p,section[0],section[1],q]:[q,section[1],section[0],p];
    draw.face(...upward,wood?0xa89885:0x83827f,wood?'board':'road',end/8,width/2);
    for(const [i,v]of [[0,low],[1,high]]){
     const top=levels[j-1][i],next=section[i];
     const down=p=>new T.Vector3(p.x,heightAt(p.x,p.z)-.24,p.z);
     draw.face(top,next,down(next),down(top),0xb5ab96);
    }
   }
  }
 }
 function fence(v,y,key,c,silver=steel){
  const n=Math.ceil(L/(canet?2.36:llueca?2.65:2.08)),h=canet?1.13:1.07;
  for(let i=0;i<=n;i++)post(L*i/n,v,y,y+h,.054,c,.061);
  run(v,y+h,.072,.054,silver);
  run(v,y+.13,.038,.045,c);
  if(canet){
   for(let j=1;j<=8;j++)run(v,y+.13+.105*j,.017,.017,pale);
  }else{
   const top=llueca?.86:h-.03;
   draw.face(pos(0,v,y+.13),pos(L,v,y+.13),pos(L,v,y+top),pos(0,v,y+top),c,key,
    Math.round(L/(key==='chain'?.62:1.14)),1);
   if(llueca)run(v,y+.86,.052,.04,silver);
  }
 }
 if(kind==='torres'||kind==='split'){
  westDeck({kind,L,low,high,trim,id,plane,run,beam,post,pos,floor,lamps,draw});
  return detail;
 }
 if(wood){
  plane(0,L,low,high,-.003,0xb49675,'board',1.18,2.4);
  const n=24;
  for(const side of [-1,1]){
   const v=side*1.72;
   fence(v,0,'chain',dark,dark);
   for(const h of [-.98,.86])run(v+side*.11,h,.19,.19,red);
   run(v,3.26,.14,.15,pale);
   for(let j=0;j<n;j++){
    const u=L*j/n,e=L*(j+1)/n;
    for(const [p,q,h,k]of [[u,(u+e)/2,.86,-.98],[(u+e)/2,e,-.98,.86]])
     beam([p,v+side*.11,h],[q,v+side*.11,k],.154,.154,red);
    post(u,v,.78,3.28,.134,pale,.134);
    if(j%4===0)for(const h of [1.01,3.17])beam([u,v,h],[e,v,4.18-h],.021,.021,steel);
   }
   post(L,v,.78,3.28,.134,pale);
  }
  for(let j=0;j<=n;j++){
   const u=L*j/n;
   beam([u,low,3.22],[u,high,3.22],.19,.18,pale);
   if(j===n)continue;
   // Alternating spans of shade and open sky over the timber walk.
   const span=L/n;
   for(let k=0;k<8;k++){
    const s=u+(k+.5)*span/8;
    beam([s,low,3.31],[s,high,3.31],span*(j%2?.10:.055),.058,j%2?0xc0ad92:0xa6886c);
   }
  }
  return detail;
 }


 const asphalt=canet?4.13:3.52;
 plane(0,L,-asphalt,asphalt,0,0x777676,'road',3.65);
 for(const side of [-1,1]){
  const outer=side<0?low:high,inner=side*asphalt;
  if(canet&&side<0)continue;
  const h=canet?.08:.14,w=Math.abs(outer-inner),x=(outer+inner)*.5;
  run(x,(h-.075)/2,w,h+.07,canet?0x978775:0xbcb2a3);
  plane(0,L,inner,outer,h,canet?0xae8b75:llueca?0xdfb393:0xc9baa1,canet?'board':'pavers',canet?1.12:1.55);
  if(!canet){
   run(inner+side*.086,h-.074,.172,.158,0xd1c2ae);
   for(let j=0;j<L;j+=3.2)plane(j,j+.012,inner,outer,h+.003,0x9f9483);
  }
  if(llueca&&side<0){
   // The OSM end of the cycleway projects 48 cm past the road abutment.
   run(x,.028,w,.215,0xbcb2a3,L,L+.69);
   plane(L,L+.69,inner,outer,h,0xdfb393,'pavers',1.55);
   plane(0,L+.69,-5.18,-7.41,.148,0xc58276,'pavers',3.6);
  }
  fence(outer-side*.108,h,bru?'bars':'mesh',bru?steel:canet?pale:red,canet?pale:steel);
 }
 const edge=canet?3.12:3.32,begin=canet?0:4.85;
 plane(begin,L-begin,-.053,.053,.012,0xc9c6bb);
 for(const side of [-1,1]){
  if(!bru)plane(begin,L-begin,edge*side-.055,edge*side+.055,.009,0xe6e1d0);
  if(canet){
   const v=side*3.82;
   for(let u=0;u<L;u+=2.95){
    post(u,v,-.04,.7,.109,0x938e82,.12);
    beam([u,v,.58],[u,v+side*.16,1.08],.107,.11,0x9f9b93);
    const x=side*3.33;
    draw.face(pos(u,x,.012),pos(u+.31,x,.012),pos(u+1.02,x+side*.51,.012),pos(u+.7,x+side*.51,.012),0xe2dfcc);
   }
   for(const h of [.72,1.055])run(v+side*(h-.58)*.32,h,.064,.071,0xafa99b);
   run(v-side*.102,.53,.127,.258,0xafa99b);
   for(const h of [.465,.61])run(v-side*.161,h,.07,.07,0xc5c0b4);
  }
 }
 if(!canet)for(const end of [0,L]){
  const d=end===0?1:-1;
  for(let x=-3.19;x<3.19;x+=.97)
   plane(end+d*.41,end+d*3.86,x,x+.46,.014,0xe6e3d5);
  plane(end+d*4.48,end+d*4.78,-3.39*d,0,.013,0xe1dfd1);
 }
 for(let i=1;i<spans;i++){
  const u=L*i/spans;
  plane(u-.055,u+.055,-asphalt,asphalt,.016,0x494846);
  for(const x of [-.067,.067])plane(u+x-.009,u+x+.009,-asphalt,asphalt,.016,0xa59c8e);
 }
 // The 2022 street views show paired white poles at Llueca. On Bru i Vidal
 // the same post on the east side carries two heads on a transverse arm.
 const count=bru?5:llueca?6:0;
 for(let i=0;i<count;i++)for(const side of bru?[1]:[-1,1]){
  const u=(i+.5)*L/count,x=side*3.94,y=bru?8.12:7.54,color=bru?steel:0xe9e5e0;
  post(u,x,.145,.32,.217,color);
  post(u,x,.32,y,.134,color);
  if(bru)beam([u,x-1.42,y-.64],[u,x+1.42,y-.64],.083,.076,steel);
  for(const arm of bru?[-1.53,1.53]:[-side*.24]){
   const h=bru?y-.64:y;
   beam([u,x+arm-.345,h],[u,x+arm+.345,h],.345,.135,0x95948c);
   beam([u,x+arm-.265,h-.076],[u,x+arm+.265,h-.076],.292,.041,0xffefd4,'light');
   const p=pos(u,x+arm,h-.126);
   lamps.push({key:'puente-'+id+'-'+i+'-'+side+'-'+arm,x:p.x,z:p.z,y:p.y,ground:floor(u)});
  }
 }
 return detail;
}

export function buildCrossings({project,heightAt,selected=crossings,rocks,random,draw=true,ramps=false}){
 const group=new T.Group(),details=[],frames=[],lamps=[];
 group.name='Puentes del Palancia';
 // Canet is 4.5 km from the two urban crossings. Independent bounding
 // spheres keep the mesh and the sub-pixel railings out of unrelated views.
 const groups=new Map();
 for(const spec of selected){
  if(draw&&!groups.has(spec.tile))groups.set(spec.tile,batch());
  const row={frame:axisFrame(spec,project),spec};
  frames.push(row);
  details.push(crossingSection(row,heightAt,groups.get(spec.tile),rocks,random,lamps,ramps));
 }
 for(const [tile,output] of groups)output.attach(group,tile==='8_-1'?'Canet':tile==='2_-2'?'Torres Torres y Sant Cristòfol':'Bru i Vidal y Llueca');
 group.userData.streetLamps=lamps;
 const bulbs=group.children.filter(m=>m.userData.streetLuminaire);
 return {group,frames,details,lamps,
  heightAt:(x,z)=>crossingFloor(frames,x,z),
  setNight(night){for(const bulb of bulbs)bulb.material.emissiveIntensity=night*2.7;},
  dispose(){
   group.removeFromParent();
   for(const mesh of group.children){mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose();}
  }
 };
}
