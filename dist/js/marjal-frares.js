import * as T from '../assets/vendor/three.core.js';
import {streetBuilding} from './street-building.js';
import {grove} from './planted-grove.js';

// x runs along the seven-window wall from NE to SW, z towards the court.
// The CEACV guide, ICV 2015 normalized surface and 2025 orthophoto separate
// the four wings. Local corner offsets also work with the Atlas projection.
const prefix='Alqueria dels Frares · ';
export function fraresFrame(survey,project,heightAt,level){
 const wings=Object.fromEntries(survey.wings.map(w=>[w.id,w.outline.map(c=>project(...c))]));
 const [p,a,c,d,e]=wings.se;
 const length=Math.hypot(c.x-a.x,c.z-a.z),ux=(c.x-a.x)/length,uz=(c.z-a.z)/length;
 const xy=(x,z)=>({x:a.x+x*ux-z*uz,z:a.z+x*uz+z*ux});
 const local=(x,z)=>[(x-a.x)*ux+(z-a.z)*uz,(z-a.z)*ux-(x-a.x)*uz];
 const site=streetBuilding({projectUtm:xy,heightAt,origin:[0,0],bearing:0,level});
 const [corner,back,rear,,inner]=wings.ne;
 const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 const start=xy(-1.5,0),joint=xy(-1.5,12.18);
 const end=mix(back,corner,.393);
 // Close the gable on the far side of the ridge instead of cutting the
 // high wing diagonally across the roof. The lower rear strip continues
 // behind both volumes. Preserve the actual patio and the SW entry line.
 const outlines={se:[start,a,c,d,e,p,joint],ne:[corner,end,joint,p,inner],so:wings.so,
    'hombro-se':[end,back,rear,start]};
 return {...site,local,length,outlines};
}

function sheet(kind){
 const n=kind==='tile'?256:128,rgba=new Uint8Array(n*n*4);
 let state=317;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)-.5;
 const cells=Array.from({length:10},()=>Array.from({length:6},()=>[rand()*56,rand()*37,rand()*2]));
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const k=4*(i*n+j),s=j/n,t=i/n;
   let tone,shift;
   const wave=Math.sin(6*Math.PI*(2*t+s))*7+Math.sin(8*Math.PI*s)*6+Math.cos(6*Math.PI*(s-2*t))*5;
   if(kind==='tile'){
     const x=10*s,y=(6*t+cells[Math.floor(x)][0][2]+1)%6;
     const [light,hue]=cells[Math.floor(x)][Math.floor(y)];
     const u=x%1,v=y%1;
     const crest=Math.cos(u*Math.PI*2);
     tone=175+light+wave+39*crest+14*Math.sin(2*u*Math.PI)+rand()*46;
     if(v<.053)tone-=71;
     if(v>.9)tone+=18;
     shift=hue+rand()*12;
   }else if(kind==='stone'){
     const x=s*8,y=t*8;
     tone=211+wave+cells[Math.floor(x)][Math.floor(y*.75)][0]*.39+rand()*44;
     if(x%1<.041||y%1<.044)tone-=69;
     shift=rand()*11;
   }else{
     tone=230+wave*.21+rand()*41;shift=wave*.06+rand()*11;
   }
   for(const [lane,value]of [[0,tone+shift],[1,tone],[2,tone-shift]])rgba[k+lane]=Math.min(255,Math.max(0,Math.round(value)));
   rgba[k+3]=255;
 }
 const map=new T.DataTexture(rgba,n,n);map.name=prefix+({stone:'losas del patio',lime:'enlucido de cal',tile:'teja cerámica'})[kind];
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;
 return map;
}
export function fraresMaterials(){
 const finish=(kind,color,bumpScale)=>{
  const map=sheet(kind);
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale,color,roughness:.945,side:T.DoubleSide});
 };
 return [finish('tile',0xe8b581,.034),finish('lime',0xead6b4,.006)];
}
// Project courses down the pitch. The SE custom shell is already at its
// absolute height, unlike the three extruded volumes.
export function finishFraresBody(mesh,frame,ground,id){
 const g=mesh.geometry,p=g.attributes.position;
 const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
 const ranges=g.groups.slice(0,2);
 for(let i=0;i<p.count;i++){
   const [x,z]=frame.local(p.getX(i)+mesh.position.x,p.getZ(i)+mesh.position.z);
   if(id==='so'&&p.getY(i)>2){
    p.setY(i,ground+3.33+(Math.min(35.12,Math.max(22,z))-22)*.127-mesh.position.y);
   }
   const y=p.getY(i)+mesh.position.y;
   if(i<ranges[0].count){
     const transverse=id==='hombro-se';
     uv.setXY(i,transverse?z/1.94:x/1.94,transverse?x/2.01:z/2.01);
   }else uv.setXY(i,(x*.8+z*.86)/3.83,y/3.83);
 }
 g.setAttribute('uv',uv);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
}

const trim=0xe0c49c,wall=0xd4bb92,brick=0xb57d58,sill=0xb99575,
     bars=0x424841,wood=0x67432e,dark=0x352a26,glass=0x485153;

function campana({box,face,arch,tube}){
 // Bell, open arch, curved shoulders and iron cross. The two photographs
 // show one bay, close to the NE corner beyond the seventh opening.
 const x=.04,z=.69,foot=8.32;
 box(x,foot+.375,z,1.66,.75,.49,wall);
 box(x,9.055,z,1.77,.084,.57,sill);
 for(const dir of [-1,1]){
   box(x+dir*.394,9.687,z,.362,1.226,.43,trim);
   const haunch=Array.from({length:8},(_,i)=>{
    const a=Math.PI*.5*i/7;
    return [x+dir*(.572+.256*Math.cos(a)),9.09+.65*Math.sin(a)];
   });
   for(let j=1;j<haunch.length;j++){
    const [u,h]=haunch[j-1],[v,t]=haunch[j];
    face(wall,[u,h,z-.214],[u,h,z+.214],[v,t,z+.214],[v,t,z-.214]);
    for(const k of [-.21,.21])face(trim,[u,h,z+k],[v,t,z+k],[x+dir*.571,t,z+k],[x+dir*.571,h,z+k]);
   }
   box(x+dir*.398,9.80,z,.412,.07,.485,sill);
 }
 arch(x,9.804,z,.213,.194,.44,trim,18);
 for(let i=0;i<16;i++){
   const a=Math.PI*i/16,b=Math.PI*(i+1)/16;
   for(const k of [-.21,.21]){
    const u=x+.4*Math.cos(a),v=x+.4*Math.cos(b);
    face(trim,[u,9.804+.4*Math.sin(a),z+k],[v,9.804+.4*Math.sin(b),z+k],[v,10.312,z+k],[u,10.312,z+k]);
   }
 }
 for(const [w,y,h,tint]of [[1.14,10.27,.15,trim],[1.27,10.37,.073,sill],[1.118,10.466,.116,wall],[.934,10.56,.087,trim],[.57,10.661,.141,wall]]){
   box(x,y,z,w,h,.44+w*.071,tint);
 }
 tube([x,10.67,z],[x,11.28,z],.017,bars,.01);
 tube([x-.135,11.04,z],[x+.135,11.04,z],.013,bars);
 tube([x-.25,9.72,z],[x+.25,9.72,z],.032,bars);
 box(x,9.651,z,.188,.107,.116,wood);
 for(const [r,R,y,Y]of [[.059,.083,9.624,9.577],[.083,.113,9.577,9.415],[.113,.147,9.415,9.366],[.147,.152,9.366,9.344]]){
   tube([x,y,z],[x,Y,z],r,0x645239,R,12);
 }
 tube([x,9.368,z],[x,9.28,z],.017,bars,.026);
}
function facade({length,box,face,tube,section,arch}){
 const centres=[.0958,.23025,.35126,.46992,.60269,.74521,.88269].map(t=>length*(1-t));
 // Glazing belongs at the back of the existing deep upper openings.
 // The lower row is closed. No access is cut into unsurveyed rooms.
 function opening(x,y,w,h,recess,side=1){
   const z=recess?.158:side>0?-.036:13.6;
   const pane=(u,v,W,H,d,t=.032,col=wood)=>box(x+u,y+v,z-d*side,W,H,t,col);
   pane(0,0,w,h,0,.012,glass);
   for(const dir of [-1,1]){
     pane(dir*(w*.5-.028),0,.055,h,.016);
     pane(0,dir*(h*.5-.034),w,.068,.017);
     pane(.22*w*dir,0,.022,h,.018);
   }
   pane(0,0,.039,h,.024);
   pane(0,.15*h,w,.033,.024);
   pane(0,-h*.5-.032,w+.133,.071,recess?.157:.044,recess?.26:.17,sill);
   if(recess)return;
   for(const dir of [-1,1])pane(dir*(w*.5+.039),0,.082,h,.031,.072,sill);
   const curve=(u,v)=>[x+w*.61*Math.sin(u),y+h*.5+.103*Math.cos(u)+v,z-.059*side];
   for(let i=0;i<13;i++){
    const a=-Math.PI*.5+i*Math.PI/13,b=a+Math.PI/13-.01;
    face(i%3===0?brick:sill,curve(a,0),curve(b,0),curve(b,.15),curve(a,.15));
   }
 }
 centres.forEach((x,i)=>{
   opening(x,7.106,i<5?.743:.676,1.014,true);
   opening(x,4.35,i===0?1.32:.895,1.29,false);
 });
 const front=centres[0];
 for(let i=-6;i<=6;i++)tube([front+i*.117,3.54,-.27],[front+i*.117,5.17,-.27],.0145,bars,.0145,5);
 for(const y of [3.54,4.41,5.17]){
   box(front,y,-.27,1.5,.034,.036,bars);
   for(const side of [-.735,.735])box(front+side,y,-.16,.031,.033,.27,bars);
 }
 for(let i=-5;i<=5;i++)tube([front+.147*i,5.278,-.016],[front+.147*i,5.181,-.39],.083,brick,.079,6);
 for(let j=0;j<2;j++){
   const z=2.78+j*5.79;
   box(-1.532,7.015,z,.076,1.22,.95,sill);
   box(-1.574,6.99,z,.035,1.10,.81,dark);
   box(-1.61,6.99,z,.04,1.10,.041,wood);
   box(-1.623,6.39,z,.18,.069,1.015,trim);
 }
 // Two rows along the inside of the high wing, above the timber gallery.
 for(let i=0;i<4;i++){
   const x=11.32+i*2.63;
   const z=12.267+(x-9.73)*.106;
   for(const h of [4.27,7.01]){
     box(x,h,z,.69,1.13,.34,sill);
     box(x,h,z+.181,.603,1.008,.034,glass);
     box(x,h,z+.208,.046,1.008,.034,wood);
     box(x,h-.514,z+.19,.79,.048,.155,trim);
   }
 }
 for(const t of [.4,.82]){
   const x=length*t;
   tube([x,8.34,-.13],[x,1.05,-.13],.033,0x887563);
   for(let i=0;i<8;i++)box(x,1.19+i*.96,-.062,.17,.031,.171,0x786558);
 }
 box(11.65,8.37,-.081,26.61,.156,.238,trim);
 box(11.65,8.22,-.034,26.43,.061,.161,sill);
 box(11.65,8.11,-.028,26.42,.061,.123,trim);
 for(let i=0;i<130;i++){
   const u=-1.5+i*.204;
   tube([u,8.436,-.222],[u,8.514,.116],.074,i%5===1?0xb87f59:0xbf946d,.083,6);
 }
 tube([-1.53,10.028,6.69],[24.99,10.028,6.69],.141,0xc1895d,.133,8);
 section('alero y carpintería');
 campana({box,face,tube,arch});section('espadaña');
}

function rearTile(frame,roof){
 const {face,panel,box,mesh,outlines,local}=frame;
 const [k,l,r,a,g]=outlines.ne.map(p=>local(p.x,p.z));
 const across=(u,v,t)=>u.map((val,i)=>val+t*(v[i]-val));
 const front=[a,g,k],back=[r,across(r,l,(g[1]-r[1])/(l[1]-r[1])),l];
 const top=(pt,y)=>[pt[0],y,pt[1]];
 const ridge=front.map((p,j)=>across(back[j],p,.714));
 for(let j=0;j<2;j++){
   const patch=(b,c,H,h)=>{
    const u=b[j][1]/1.89,U=b[j+1][1]/1.89;
    const V=Math.hypot(H-h,b[j][0]-c[j][0])/2.1;
    panel(0xe4b17a,[u,0,U,V],top(b[j],H),top(b[j+1],H),top(c[j+1],h),top(c[j],h));
   };
   patch(back,ridge,5.646,7.263);
   patch(ridge,front,7.263,5.557);
 }
 const tiled=mesh(prefix+'cubierta de la crujía NE',roof.map,{bumpMap:roof.map,bumpScale:.029});
 for(const j of [0,2]){
   face(wall,top(back[j],5.49),top(back[j],5.646),top(ridge[j],7.263),
        top(front[j],5.557),top(front[j],5.49));
 }
 for(let j=0;j<2;j++){
   face(trim,top(front[j],5.4),top(front[j+1],5.4),top(front[j+1],5.565),top(front[j],5.565));
 }
 face(wall,top(l,5.48),top(l,5.65),top(r,5.65),top(r,5.48));
 const crown=top(ridge[0],7.282),finish=top(ridge[2],7.282);
 frame.tube(crown,finish,.12,brick,.118);
 box(16.27,5.004,35.131,17.74,.146,.26,trim);
 box(-4.452,4.008,16.18,5.94,.087,32.45,0xc09465);
 return tiled;
}
function courtyard(frame){
 const {box,face,tube,ground,length}=frame;
 // The low wall is oblique to the SW facade. The double door, bench and
 // planters are surface details on the existing closed wall.
 const x=length+.21,z=18.16;
 box(x,1.27,z,.115,2.52,2.02,0x3e544c);
 for(let i=0;i<16;i++)box(x+.064,1.14,z-.896+i*.119,.017,2.205,.013,0x253c36);
 box(x+.078,1.19,z,.037,2.318,.032,bars);
 for(const dir of [-1,1]){
   const v=z+dir*.083;
   tube([x+.09,1.134,v],[x+.09,.987,v],.021,0xb9986c);
   box(x+.009,1.26,z+dir*1.082,.141,2.57,.14,trim);
 }
 box(x,2.562,z,.202,.143,2.49,trim);
 const plaque=(u,v,w,h,col)=>{
   box(length+.105,v,u,.057,h,w,col);
   for(let j=0;j<3;j++)box(length+.14,v+.11-h*.068*j,u,.015,.013,w*.64,0xd1cdc3);
 };
 plaque(.481,1.75,.616,.71,0xab4434);plaque(3.8,2.21,.47,.35,0xd4c0a3);
 const oak=0x456047;
 for(const v of [13.77,15.48]){
   box(x+.55,.289+ground(x+.55,v),v,.53,.42,.089,bars);
   box(x+.32,.668+ground(x+.32,v),v,.078,.561,.084,bars);
 }
 for(let j=0;j<5;j++){
   box(x+.327+j*.104,.519+ground(x+.52,14.61),14.61,.092,.057,1.99,oak);
   if(j<3)box(x+.293,.637+ground(x+.32,14.61)+j*.134,14.61,.068,.117,2.03,oak);
 }
 for(const v of [16.18,19.67,21.47]){
  const h=ground(x+.39,v);
  tube([x+.39,h+.033,v],[x+.39,h+.496,v],.202,brick,.266,9);
  tube([x+.39,h+.488,v],[x+.39,h+.571,v],.29,sill,.283,9);
  tube([x+.39,h+.569,v],[x+.39,h+.576,v],.251,0x564835,.251,9);
 }
 for(let i=0;i<2;i++){
   const lo=i===0?13.11:19.3,hi=i===0?17.14:21.9;
   box(25.02,2.549,(lo+hi)*.5,.328,.13,hi-lo,0xdebd93);
 }
 // Mitred gallery ends and rounded leading tiles beneath the upper windows.
 const [q,w]=frame.outlines.ne.slice(3).map(p=>frame.local(p.x,p.z));
 const joins=[[w,q],[q,frame.local(frame.outlines.se[4].x,frame.outlines.se[4].z)]];
 for(const [a,b]of joins){
  const n=55,angle=Math.atan2(b[1]-a[1],b[0]-a[0]),ex=Math.cos(angle),ez=Math.sin(angle);
  const nx=-ez,nz=ex;
  for(let i=0;i<n;i++){
   const t=i/n;
   const u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t;
   const p=[u+nx*.04,3.257,v+nz*.04],r=[u+nx*1.697,2.573,v+nz*1.697];
   if(u+nx*1.69<11.38||v+nz*1.69<14.09)continue;
   tube(p,r,.048,i%4===0?brick:0xb18466,.052,5);
  }
 }
}
export function fraresDetail(frame,roof){
 const group=new T.Group();group.name=prefix+'entorno';
 group.add(rearTile(frame,roof));
 frame.section('crujía posterior');facade(frame);courtyard(frame);frame.section('portón y bancos');
 group.add(frame.mesh(prefix+'remates de fachada y espadaña'));
 grounds(group,frame);
 return group;
}

function grounds(group,frame){
 const {at,level,ground,box,tube,panel,mesh}=frame;
 // Use the real path outside the paved entrance. The first 4.57 m at the
 // door have a separate, registered finish in fraresPavedContact.
 function bed(x,z,u,v,tint,lift=.049){
  const nx=Math.ceil((u-x)/1.44),nz=Math.ceil((v-z)/1.44);
  const p=(s,t)=>[s,ground(s,t)+lift,t];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const a=x+i*(u-x)/nx,b=z+j*(v-z)/nz,c=x+(i+1)*(u-x)/nx,d=z+(j+1)*(v-z)/nz;
   panel(tint,[a/3.09,b/3.09,c/3.09,d/3.09],p(a,b),p(c,b),p(c,d),p(a,d));
  }
 }
 const sand=0xcdbca7;
 bed(24.91,4.562,27.368,22.058,sand);
 bed(24.96,22.058,27.368,35.27,0xd5c4ad);
 bed(27.29,-1.16,29.484,4.562,sand);
 bed(27.368,4.562,29.484,35.27,sand);
 bed(10.03,12.32,24.988,21.94,0xcca989,.033);
 bed(29.484,14.555,48.518,17.92,0xd5c3a9);
 bed(29.484,35.27,33.18,37.14,sand);
 const groundMap=sheet('stone');
 const paving=mesh(prefix+'losas y patio',groundMap,{bumpMap:groundMap,bumpScale:.012});
 paving.castShadow=false;group.add(paving);
 const trees=grove(),assets={textures:[],geometries:[],materials:[]};
 let next=1;
 function tree(u,v,h,r,kind,density=13){
   const [x,z]=at(u,v);
   trees.tree({i:next++,p:{x,z},base:ground(u,v)+level-.043,h,r,kind,density});
 }
 function bush(u,v,h,r,tints){
   const [x,z]=at(u,v);
   trees.shrub({x,z,y:ground(u,v)+level+h*.395,rx:r,rz:r*1.03,ry:h*.51,count:9,colours:tints||['#748745','#577040','#88945a']});
 }
 for(const v of [16.18,19.67,21.47])bush(25.50,v,.752,.36);
 // The forecourt has two trees flanking the approach, three narrow
 // cypresses by the west path and palms shielding the end of the car park.
 tree(36.51,8.35,10.63,4.848,'pine',28);tree(35.95,23.36,8.31,4.019,'broadleaf',24);
 tree(36.78,34.65,4.63,2.4,'olive');tree(39.57,42.23,4.13,2.356,'broadleaf');
 tree(37.14,47.76,3.8,2.1,'palm');
 for(const [u,v]of [[4.8,40.31],[9.69,40.741],[24.05,46.23]]){
   tree(u,v,8.81,.889,'cypress',17);
 }
 for(const [x,z,h]of [[35.68,2.73,9.42],[38.3,-4.75,7.36],[34.06,-6.8,8.08],
    [16.51,-7.822,9.42],[1.27,-7.481,8.884],[15.18,44.22,8.46],[29.24,41.19,3.73]]){
   tree(x,z,h,h*.386,'palm');
 }
 for(const [x,z,h]of [[35,1.3,1.1],[41.83,6.41,1.347],[31.15,32.31,1.15],[9,44,2.22],[2.5,49,1.17]]){
   bush(x,z,h,h*1.232);
 }
 const edge=(x,z,u,v,n,h,r)=>{
   for(let j=0;j<=n;j++){
     const t=j/n;
     bush(x+(u-x)*t,z+(v-z)*t,h*(1+.144*Math.sin(9*j)),r);
   }
 };
 edge(1,-1.05,19.9,-1.48,14,.942,.92);
 edge(-14,-3.48,-12,32.05,18,3.511,2.43);
 edge(-16.29,31.29,-13.08,-7.76,15,2.57,2.3);
 edge(34.15,-7,43.59,-8.07,6,2.171,1.5);
 edge(40.21,21.448,39.77,34.185,9,.76,.914);
 for(let i=0;i<5;i++){
   for(let j=0;j<4;j++){
    const u=-4+i*6.267+.37*Math.sin(i+5*j),v=-14.54-j*5.58-.058*u+.44*Math.sin(j+.7*i);
    tree(u,v,3.811+.726*Math.sin(u),2.02+.32*Math.cos(v),'olive');
   }
 }
 // Tree rows border the parking bay. They are distinct from the orchard.
 for(let i=0;i<11;i++)tree(-10.11+i*5.341,60.43,4.65+.42*Math.cos(i),3.49,'broadleaf');
 for(let i=0;i<7;i++){
   tree(52.23,i*6.56-3.348,5.102+.72*Math.cos(i),3.48,'broadleaf',16);
   bush(52.23,i*6.56-3.348,3.73,3.12,['#63723e','#715784','#9676a1','#806ead']);
 }
 // Low border along the approaches. Leave all mapped crossings open.
 function border(x,z,u,v){
  const n=Math.ceil(Math.hypot(u-x,v-z)/1.7);
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t;
   box(a,ground(a,b)+.047,b,.094+Math.abs(u-x)/n,.151,.093+Math.abs(v-z)/n,sill);
  }
 }
 for(const a of [[29.589,17.986,29.589,31.53],[29.589,17.986,47.53,17.986],
   [29.589,14.49,47.53,14.49],[29.589,1.28,29.589,14.49],[.99,38.552,29.98,38.552]]){
  border(...a);
 }
 for(const [u,v]of [[46.51,18.653],[46.65,3.23],[29.95,43.83],[2.07,39.03]]){
   const y=ground(u,v);
   tube([u,y-.1,v],[u,y+3.99,v],.064,bars,.038,7);
   tube([u,y+3.987,v],[u,y+4.18,v],.101,0xdedbc3,.202,8);
   tube([u,y+4.18,v],[u,y+4.259,v],.271,bars,.133,8);
 }
 for(const [u,v]of [[3.31,110.81],[7.19,106.91],[11.86,101.27],[69.52,81.68]]){
  const b=ground(u,v),d=u===69.52?-1.353:-.845;
  const point=(a,h,c)=>[u+a*Math.cos(d)-c*Math.sin(d),b+h,v+a*Math.sin(d)+c*Math.cos(d)];
  for(let j=-5;j<=5;j++){
   const a=j*1.43;
   frame.face(0x364762,point(a-.698,2.15,-1.19),point(a+.698,2.15,-1.19),point(a+.698,1.03,1.19),point(a-.698,1.03,1.19));
   tube(point(a+.721,2.16,-1.19),point(a+.721,1.042,1.19),.03,0xb6b8b2,.03,4);
   if(j%2===0)tube(point(a,-.42,0),point(a,1.635,0),.087,0x827a6a);
  }
 }
 group.add(mesh(prefix+'bordillos, farolas y paneles solares'));
 trees.attach(group,assets,{},prefix+'jardines y olivar');
}
