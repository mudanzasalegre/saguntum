import * as T from 'three';
import {streetBuilding} from './street-building.js';
import {piruli} from './sagunto-piruli.js';

export const agermanatsParts=new Set();
for(const [plot,first,last] of [['3064201YJ3936S',2,19],['3164401YJ3936S',2,41]]){
 for(let i=first;i<=last;i++)agermanatsParts.add('cat-'+plot+'_part'+i+'-0');
}
export function agermanatsBoundary(x,z,r){
 const a=x-2966.12,b=z+1226.25,d=Math.hypot(a,b);
 if(d>14.66+r)return false;
 return d<=4.32+r||d>12.98-r&&Math.abs(.97761*a-.21041*b)>2.01-r;
}

export function createAgermanats(options){
 const group=new T.Group();
 group.name='Millau y Agermanats';
 group.add(piruli(options),apartments(options,false),apartments(options,true));
 return group;
}

// Residential fronts at the end of the footbridge. Bulky cadastral
// projections become actual open terraces, not 17 m solid commercial plinths.
// Vertices in local UTM metres (x east, z south). Shared by the three crops.
const white=0xefe9d8,pearl=0xdedbc9,sand=0xc6ac95,ash=0xb09279,ashlar=0xb8a795,
  shadow=0x524f4c,slate=0x353942,alum=0xc9c9bf,bronze=0x595854,marine=0x425969,
  glass=[0x455b67,0x6a8290,0x364353,0x587076,0x537079,0x9ca6a2],
  accents=[0xa19487,0xbbb96e,0x984f44,0x7d8b98],canvas=[0xf6efda,0xe3dbc7,0xf5ebcf];
const noise=n=>((n*176539+98773)%78049+78049)%78049/78049;
function apartments(options,east){
 const origin=east?[3014,-1260]:[2919,-1246];
 const b=streetBuilding({...options,origin,bearing:0}),{compact}=options;
 const face=(c,...p)=>b.face(c,...p.map(([x,y,z])=>[x-origin[0],y,z-origin[1]]));
 const strip=(p,q,lo,hi,col)=>face(col,[p[0],lo,p[1]],[q[0],lo,q[1]],[q[0],hi,q[1]],[p[0],hi,p[1]]);
 const horizontal=(points,h,col)=>{
  const vs=points.map(([x,z])=>new T.Vector2(x,z));
  for(const tri of T.ShapeUtils.triangulateShape(vs,[]))face(col,...tri.map(i=>[points[i][0],h,points[i][1]]));
 };
 const solid=(p,lo,hi,col,lid=pearl)=>{
  for(let i=0;i<p.length;i++)strip(p[i],p[(i+1)%p.length],lo,hi,col);
  horizontal(p,hi,lid);
 };
 const frame=([x,z],[a,d])=>{
  const w=Math.hypot(a-x,d-z),c=(a-x)/w,s=(d-z)/w;
  const point=(u,t=0)=>[x+u*c-t*s,z+u*s+t*c];
  const pt=(u,h,t)=>[x+u*c-t*s,h,z+u*s+t*c];
  const pane=(u,v,lo,hi,t,col)=>strip(point(u,t),point(v,t),lo,hi,col);
  const ledge=(u,v,h,j,k,col)=>face(col,pt(u,h,j),pt(u,h,k),pt(v,h,k),pt(v,h,j));
  const fin=(u,lo,hi,j,k,col)=>strip(point(u,j),point(u,k),lo,hi,col);
  const block=(u,v,lo,hi,j,k,col,top=col)=>{
   pane(u,v,lo,hi,k,col);pane(u,v,hi,lo,j,col);
   ledge(u,v,hi,j,k,top);ledge(u,v,lo,k,j,col);
   fin(u,lo,hi,k,j,col);fin(v,lo,hi,j,k,col);
  };
  function awning(u,v,h,d,seed,base=.31){
   const tone=canvas[seed%3];
   face(tone,pt(u,h,base),pt(u,h-.53,d),pt(v,h-.53,d),pt(v,h,base));
   pane(u,v,h-.659,h-.529,d,white);
   for(const a of [u+.096,v-.096]){
    face(bronze,pt(a,h-.7,base),pt(a,h-.616,base),pt(a,h-.491,d),pt(a,h-.549,d));
   }
   if(!compact&&seed%3!==0){
    for(let i=u+.19;i<v-.17;i+=.327)
     face(0x9e9d8c,pt(i,h+.016,base),pt(i,h-.514,d),pt(i+.076,h-.514,d),pt(i+.076,h+.016,base));
   }
  }
  // A glazed pair and a lowered shutter. Real depth at the reveals.
  function window(u,v,y,h,d,id,slender=false){
   const n=Math.floor(6*noise(id)),blind=noise(id*31+91),mid=(u+v)*.5;
   pane(u,v,y,y+h,d,slate);
   const p=slender?.066:.091;
   pane(u+p,v-p,y+p,y+h-p,d+.021,glass[n]);
   if(!compact&&v-u>1.16)pane(mid-.034,mid+.034,y+p,y+h-p,d+.032,alum);
   if(blind>.45){
    const amt=blind>.903?.93:.14+(blind-.45)*.82;
    pane(u+p,v-p,y+h*(1-amt),y+h-p,d+.045,blind>.64?pearl:0xb0aca3);
    if(!compact)pane(u+p,v-p,y+h*(1-amt),y+h*(1-amt)+.043,d+.049,ashlar);
   }
   if(!slender){
    pane(u-.058,v+.058,y-.082,y+.014,d+.12,white);
    ledge(u-.058,v+.058,y+.014,d-.03,d+.12,pearl);
   }
  }
  return {point,pt,w,block,ledge,pane,fin,window,awning};
 };
 const deck=5.13,step=3.155;
 function retail(a,d,mode=0){
  const {w,pane,fin,ledge,window,awning}=frame(a,d);
  if(w<1)return;
  const n=Math.max(1,Math.round(w/5.86)),pitch=w/n;
  pane(0,w,-1,.29,.037,ash);
  pane(0,w,deck-.57,deck-.42,.023,ashlar);
  for(let j=0;j<n;j++){
   const x=j*pitch+.32,v=(j+1)*pitch-.32;
   const blank=(j+mode)%5<3;
   pane(x-.063,v+.063,-.42,3.54,.063,shadow);
   pane(v+.091,v+.114,-.59,deck-.57,.034,0x8f7e6a);
   ledge(x-.074,v+.073,3.54,.024,.156,pearl);
   if(blank){
    pane(x,v,-.471,3.49,.084,0xded7c7);
    const slit=(v-x)/Math.max(3,Math.floor((v-x)/.346));
    for(let i=0;i<Math.round((v-x)/slit);i++){
     const y=i%2?2.54:2.79;
     pane(x+i*slit+.036,x+i*slit+.203,y,y+.187,.103,bronze);
     if(!compact)pane(x+i*slit+.036,x+i*slit+.203,y+.43,y+.617,.103,bronze);
    }
    if(j%2)pane((x+v)*.5-.57,(x+v)*.5+.57,-.46,2.38,.123,alum);
    if(!compact)for(let k=0;k<8;k++)pane(x,v,.66+k*.22,.681+k*.22,.128,0xcac5b9);
   }else{
    window(x,v,-.41,3.814,.093,j*76+mode,true);
    for(let m=1;m<4;m++)pane(x+(v-x)*m/4-.041,x+(v-x)*m/4+.032,-.51,3.49,.157,alum);
    pane(x,v,3.52,4.29,.125,j%2?0x91afb0:0x617c80);
    if(j%3===0)awning(x,v,3.41,1.52,1);
   }
   for(const u of [x,v])fin(u,-.41,3.54,.082,.164,ashlar);
  }
  pane(0,w,deck+.71,deck+.78,.04,alum);
  for(let j=0,m=Math.ceil(w/1.76);j<m;j++){
   const u=(j+.47)/m*w;pane(u-.024,u+.024,deck,deck+.754,.04,alum);
  }
 }
 function roof(p,q,y,depth){
  const {block,w,pane}=frame(p,q);
  block(-.12,w+.12,y-.2,y+.46,-depth,.23,pearl,0xb5ab9e);
  block(0,w,y+.46,y+.61,-.1,.19,white);
  block(.1,w-.1,y+.46,y+.85,-depth,-depth+.22,white);
  const c=w*.5;
  block(c-3.1,c+3.1,y+.46,y+3.37,-depth+.82,-depth+4.57,ashlar);
  block(c-3.26,c+3.26,y+3.36,y+3.57,-depth+.71,-depth+4.71,pearl);
  for(let k=0;k<4;k++){
   const u=(k+1)*w/6;
   block(u,u+.66,y+.46,y+1.23,-depth*.49,-depth*.49+.89,alum,0x897e70);
  }
  pane(.05,w-.05,y-.265,y-.21,.211,slate);
 }
 // Apartments facing the river and the back courtyards. Their windows
 // share the rhythm of the slab, with a different reveal on the ends.
 function back(p,q,L,id,side=false){
  const {w,pane,window}=frame(p,q);
  const n=Math.max(2,Math.round(w/(side?3.56:3.1))),dw=w/n;
  for(let l=0;l<L;l++){
   const y=deck+l*step;
   for(let j=0;j<n;j++){
    const u=(j+.5)*dw,v=j%3===1?1.77:1.235;
    if(side&&j===0)continue;
    window(u-v/2,u+v/2,y+1.01,1.346,.045,id+j*137+l*731,side);
   }
   if(!side)pane(.03,w-.03,y,y+.115,.049,white);
  }
 }
 function panelTower(p,q,id){
  // The slot between the two towers remains open from the first slab up.
  const {w,point,block,pane,window,awning}=frame(p,q);
  const depth=16.78,high=deck+8*step;
  block(0,w,deck-.08,high,-depth,-2.16,white);
  block(.064,w-.064,deck-.03,high,-2.22,-1.96,shadow);
  for(const u of [0,w-.61])block(u,u+.61,deck,high+.35,-2.33,.048,white);
  const n=4,pitch=(w-1.22)/n;
  for(let l=0;l<8;l++){
   const y=deck+l*step,choice=l+id;
   block(.59,w-.59,y,y+.263,-2.06,0,slate,0xb0a38f);
   for(let j=0;j<n;j++){
    const u=.61+j*pitch,v=u+pitch,i=choice*7+j;
    const c=accents[(13-j+((l+id)%2)*2)%4],left=!!((id+j)%2);
    const start=left?u+.12:v-.974;
    window(left?u+1.087:u+.093,left?v-.095:v-1.028,y+.262,2.38,-1.934,i);
    // Stagger the vertical fins, preserving the projecting colour panels.
    block(start,start+.827,y+.238,y+step,-1.989,l%2===0?-.63:-1.08,c);
    if((i*3)%11<2)awning(u+.03,v-.06,y+2.821,.146,i,-1.901);
    if(!compact&&i%7===1){
     block(u+.216,u+.746,y+.274,y+.666,-.978,-.62,0x996547);
     block(u+.161,u+.795,y+.644,y+.978,-1.041,-.568,0x68844f);
    }
   }
   pane(.646,w-.646,y+.288,y+.447,-.148,marine);
   pane(.646,w-.646,y+1.204,y+1.295,-.117,slate);
   const posts=compact?33:70;
   for(let j=0;j<=posts;j++){
    const x=.676+j*(w-1.352)/posts;
    pane(x-.019,x+.019,y+.313,y+1.225,-.12,slate);
   }
  }
  for(const side of [1,-1]){
   const u=side<0?w:0;
   const a=point(u,side>0?-depth:-2.16),b=point(u,side>0?-2.16:-depth);
   back(a,b,8,id*47+side,true);
  }
  back(point(w,-depth),point(0,-depth),8,id*104);
  roof(p,q,high,depth);
 }
 function ribbon(p,q,len,n,id,depth,ends=0,terrace=true){
  const front=frame(p,q),{w,block,point,pane,window,awning}=front;
  const high=deck+len*step,pitch=w/n;
  block(0,w,deck-.073,high,-depth,.01,white);
  if(terrace){
   for(let l=0;l<len;l++){
    const y=deck+l*step,u0=ends<0?.154:.083;
    pane(0,w,y,y+step,.043,shadow);
    for(let i=0;i<n;i++){
     const a=i*pitch,v=a+pitch,m=(a+v)*.5,k=l*n+id+i;
     block(a+.04,v-.041,y,y+.372,-.018,2.38,white,ashlar);
     block(a+.124,v-.124,y+.417,y+1.267,2.299,2.37,l%3?0x87a5a9:0x9eb8b8,slate);
     pane(a+.13,v-.13,y+1.301,y+1.386,2.341,slate);
     for(const j of [a+.158,m,v-.158])pane(j-.028,j+.028,y+.38,y+1.324,2.396,slate);
     window(a+.35,m-.16,y+.38,2.28,.074,31*k+151);
     window(m+.16,v-.35,y+1,1.52,.083,101*k+363);
     block(a+u0,a+.36,y+.373,y+step,.014,1.997,white);
     if(k%5===1)awning(a+.26,v-.079,y+2.874,2.76,k);
    }
    block(w-.36,w-.077,y+.372,y+step,.038,2.06,white);
   }
   for(let i=0;i<Math.round(w/.697);i++){
    const u=i*.697;block(u,u+.149,high+.698,high+.851,-.18,2.653,white);
   }
   block(0,w,high+.52,high+.698,2.487,2.654,pearl);
   for(let i=0;i<=n;i++)block(i*pitch-.061,i*pitch+.061,high-.16,high+.58,2.461,2.567,pearl);
  }else back(p,q,len,id);
  back(point(w,-depth),point(0,-depth),len,id+261);
  if(ends<=0)back(point(0,-depth),p,len,id*37,true);
  if(ends>=0)back(q,point(w,-depth),len,id*84,true);
  roof(p,q,high,depth);
 }
 function curve(){
  // SW elevation. A dark open-work gallery separates the two curved
  // stacks. All the glazing, lips and coping share this centre and axis.
  const centre=[3015.56,-1268.11],span=Math.PI/2-.163;
  // Left to right, seen from the roundabout.
  const splay=(u,r)=>[centre[0]-r*Math.cos(.102+u*span),centre[1]+r*Math.sin(.102+u*span)];
  const count=compact?18:30,d=1/count;
  const rear=2.24,inner=15.56,high=deck+8*step;
  const plate=(i,lo,hi,r,R,col,cap=pearl)=>{
   const a=splay(i*d,r),b=splay((i+1)*d,r),c=splay((i+1)*d,R),e=splay(i*d,R);
   strip(e,c,lo,hi,col);strip(b,a,lo,hi,shadow);
   const p=([x,z],h)=>[x,h,z];
   face(cap,p(a,hi),p(e,hi),p(c,hi),p(b,hi));
   face(col,p(b,lo),p(c,lo),p(e,lo),p(a,lo));
  };
  for(let i=0;i<count;i++){
   const k=(i+.5)*d,mid=k>1/3&&k<2/3;
   const a=splay(i*d,inner),c=splay((i+1)*d,inner);
   strip(a,c,deck,high,shadow);
   strip(splay(i*d,rear),splay((i+1)*d,rear),deck,high,ashlar);
   const edge=mid?17.43:18.33;
   for(let l=0;l<8;l++){
    const y=deck+step*l,code=Math.floor(k*6)+l*131;
    const lite=glass[code%6];
    strip(a,c,y+.416,y+2.788,lite);
    strip(splay(i*d,15.639),splay((i+.081)*d,15.639),y+.385,y+2.88,alum);
    plate(i,y,y+.398,inner-.17,edge,mid?0x44434a:white,ashlar);
    if(mid){
     const u=splay(i*d,edge+.028),v=splay((i+1)*d,edge+.028);
     strip(u,v,y+.39,y+1.35,0x41404a);
     const open=(code+7)%5<2;
     strip(u,v,y+(open?2.36:1.75),y+step,0x393844);
     if(!compact){
      for(const q of [0,.28,.56,.84]){
       strip(splay((i+q)*d,edge+.062),splay((i+q+.048)*d,edge+.062),y+.394,y+step,slate);
      }
     }
    }else{
     const u=splay(i*d,edge-.047),v=splay((i+1)*d,edge-.047);
     strip(u,v,y+.447,y+1.303,[0x81a3ab,0x96aeb0,0xabc0bc][(l+Math.floor(k*3))%3]);
     strip(u,v,y+1.312,y+1.406,slate);
     strip(splay(i*d,edge+.018),splay((i+.048)*d,edge+.018),y+.406,y+1.388,bronze);
     if(code%5===1){
      const f=(t,r,h)=>{const [x,z]=splay(t*d,r);return [x,h,z];};
      face(white,f(i,16.3,y+2.831),f(i,18.47,y+2.27),f(i+1,18.47,y+2.27),f(i+1,16.3,y+2.831));
      strip(splay(i*d,18.47),splay((i+1)*d,18.47),y+2.1,y+2.27,pearl);
     }
    }
   }
   plate(i,high-.07,high+.552,rear,15.63,pearl,0xb7af9e);
   plate(i,high+.46,high+.697,18.34,18.6,white);
   const k0=i*d,k1=(i+.18)*d;
   const bar=(h,r,t)=>{const [x,z]=splay(t,r);return [x,h,z];};
   face(white,bar(high+.71,15.5,k0),bar(high+.71,18.69,k0),bar(high+.71,18.69,k1),bar(high+.71,15.5,k1));
  }
  for(const t of [0,.061,.302,.341,.66,.698,.939,1]){
   const column=frame(splay(t-.006,17.716),splay(t+.006,17.716));
   column.block(-.018,column.w+.018,deck,high+.623,-2.36,.454,white);
  }
  for(const t of [0,1])strip(splay(t,rear),splay(t,inner),deck,high,pearl);
 }
 if(!east){
  // West: three freestanding frames and the taller rear wing. Leave the
  // open yard and its hooked pool (drawn by the street layer) uncovered.
  const west=[[2892.3,-1213.4],[2887,-1222.2],[2896.2,-1226],[2890.9,-1239.1],
   [2882.4,-1235.3],[2878.9,-1239.6],[2877,-1238],[2865.2,-1257.8],
   [2890.5,-1261.9],[2916,-1262.9],[2917,-1253.6],[2911.8,-1253],[2912.4,-1247.6],
   [2903.5,-1244.3],[2908.8,-1231.1],[2920,-1235.7],[2920.3,-1232.1],
   [2934.6,-1233.5],[2929.1,-1287.9],[2841.8,-1279.1],[2845.3,-1245],[2871.1,-1202.3]];
  solid(west,-4.21,deck,sand,ashlar);
  for(const k of [14,16,17,18,19,20,21,1])retail(west[k],west[(k+1)%west.length],k%5);
  b.section('locales');
  panelTower([2930.31,-1238.81],[2928.71,-1254.71],21);
  panelTower([2927.34,-1267.68],[2925.68,-1283.75],8);
  panelTower([2865.72,-1229.04],[2875.78,-1216.52],10);
  b.section('miradores');
  ribbon([2854.13,-1262.81],[2909.51,-1268.34],8,8,1213,13.55,0,false);
  ribbon([2908.9,-1231.23],[2919.98,-1235.74],6,2,41,12.69,0,false);
  ribbon([2887.02,-1222.35],[2896.04,-1226.1],6,2,15,12.12,0,false);
  b.section('patio');
 }else{
  const corner=[[2990.1,-1295.1],[2993.3,-1263],[2996.3,-1256.1],[3000,-1251.8],
   [3005.8,-1248],[3011.9,-1246.3],[3056.2,-1243.6],[3054.2,-1264.2],[3013.8,-1266.73],[3010.6,-1297]];
  const rear=[[3026.9,-1295.1],[3028,-1278.8],[3070.6,-1284],[3072.7,-1281.4],[3076.4,-1242.3],
   [3093.2,-1241.3],[3088.7,-1288.2],[3087,-1293],[3083.7,-1296.7],[3075,-1299.7]];
  solid(corner,-3.43,deck,ashlar,0xb7af9f);
  solid(rear,-2.62,deck,ashlar,0xb7af9f);
  for(let i=0;i<7;i++)retail(corner[i],corner[i+1],i%4);
  for(let i=4;i<10;i++)retail(rear[i],rear[(i+1)%rear.length],i%5);
  b.section('locales');
  curve();
  b.section('balcones');
  ribbon([2997.61,-1291.92],[3000.09,-1266.52],8,4,272,13.50,-1);
  // Dropping one storey at a time toward Blasco Estellés.
  let p=[3014.51,-1252.597];
  for(const [x,n] of [[3024.51,8],[3029.96,7],[3034.57,6],[3039.42,5],[3044.23,4],[3048.09,3],[3052.89,1]]){
   const q=[x,p[1]+(x-p[0])*.062];
   ribbon(p,q,n,n===8?2:1,572+n*5,13.89,1);p=q;
  }
  b.section('terrazas');
  // Return at the other side of the garden and its narrower rear wing.
  ribbon([3089.82,-1245.76],[3086.09,-1281.41],8,5,333,12.25,0,false);
  ribbon([3074.93,-1297.2],[3028.36,-1292.79],8,7,533,12.23,0,false);
  // The outside faces of both wings meet on the NE arc.
  const p1=[3074.93,-1297.2],p2=[3086.09,-1281.41];
  const turn=[p2,[3085.8,-1287.5],[3084,-1291.7],[3081.3,-1294.7],[3078.4,-1296.3],p1,[3074.9,-1283.76],[3073.52,-1281.98]];
  solid(turn,deck-.04,deck+8*step+.465,pearl,0xb9b0a3);
  for(let i=0;i<5;i++)back(turn[i],turn[i+1],8,95+i);
  b.section('retorno');
  // The missing pool is supplied by the courtyard layer. Its concave
  // yard extends to a separate fenced strip above the low garden wall.
  const garden=[[3056.41,-1243.91],[3076.01,-1242.68],[3073.09,-1275.27],[3071.21,-1275.19],[3070.57,-1266.87],[3056.37,-1267.41]];
  solid(garden,-1.79,-.014,ashlar,0x77865a);
  const gate=frame(garden[0],garden[1]);
  gate.block(0,gate.w,-1.2,1.29,-.27,.03,ashlar,white);
  gate.pane(0,gate.w,2.29,2.36,-.09,slate);
  const n=compact?43:91;
  for(let i=0;i<n;i++){
   const u=gate.w*(i+.5)/n;
   gate.pane(u-.024,u+.024,1.28,2.32,-.09,slate);
  }
  for(const s of [-3.61,-6.57]){
   gate.block(1,gate.w-.3,-.03,.16,s-.45,s+.36,ashlar);
   gate.block(1.09,gate.w-.39,.16,.51,s-.36,s+.21,0x526836);
  }
  b.section('jardin');
 }
 const mesh=b.mesh(east?'Millau · galerías y vuelos curvos':'Agermanats · paneles y terrazas');
 mesh.userData.buildings=[...agermanatsParts].filter(id=>id.startsWith(east?'cat-31':'cat-30'));
 return mesh;
}
