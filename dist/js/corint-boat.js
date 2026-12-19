import * as T from 'three';
import {orchard} from './context-trees.js';

// The boat occupies the southern half of the Europa / Les Salines island.
// Its long axis, tree line and gravel are registered against the 2025 ICV
// orthophoto. The turned planks, ribs, seats and rig are an interpretation.
export const corintBoat=[10042.66,-4498.36,.196];
export const corintRow=[
 ['boat',...corintBoat],['mast-light',10045.2,-4502.79,.19],
 ['pollard',10037.04,-4505.14,1],['pollard',10038.33,-4508.52,2],
 ['pollard',10041.52,-4509.76,3],['pollard',10045.69,-4509.6,4],
 ['pollard',10047.59,-4508.39,5],['pollard',10051.56,-4505.45,6],
 ['pollard',10050.49,-4497.24,2.4],['fan',10048.33,-4502.66,5.1],
 ['fan',10049.19,-4502.47,1.8],['dwarf',10049.85,-4499.26,.86],
 ['dwarf',10038.25,-4503.84,1.74],['dwarf',10045.96,-4506.74,-2.62],
 ['stones',10042.66,-4498.36,.196]
];
const glyphs={P:[30,17,17,30,16,16,16],L:[16,16,16,16,16,16,31],
 A:[14,17,17,31,17,17,17],T:[31,4,4,4,4,4,4],J:[7,2,2,2,2,18,12],
 C:[14,17,16,16,16,17,14],O:[14,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],
 I:[14,4,4,4,4,4,14],N:[17,25,25,21,19,19,17]};
function quad(m,a,b,c,d,clr){m.faces([a,b,c,a,c,d],clr);}
export function llaut(m){
 const ivory='#f3eee1',trim='#e1ddd2',shoe='#303e42',inside='#c0b9a5';
 const x0=-2.41,length=5.1;
 // Cross-sections rise towards the stem. The inside has its own skin and
 // the stern closes with a transom instead of a second bow.
 function point(t,j,s){
   const x=x0+t*length;
   const width=1.054*(1-.184*(1-t)**3-.06*((t-.4)*2)**2-.876*t**4);
   const rise=.172*t**4+.051*(1-t)**4;
   const [w,h,hull]=[[.32,-.14,-.27],[.73,.19,-.141],[.86,.357,-.09],[1,.91,0],
     [1.01,.944,.003],[1.006,.995,0],[.916,.99,-.007],[.918,.795,-.013],[.74,.328,-.14]][j];
   return [x+t**4*hull,h+rise,s*(.018+Math.max(0,width)*w)];
 }
 const colours=[shoe,shoe,ivory,'#a8a798',ivory,trim,ivory,inside];
 for(let k=0;k<34;k++){
   const t=k/34,u=(k+1)/34;
   for(const s of [-1,1]){
     for(let j=0;j<8;j++)quad(m,point(t,j,s),point(u,j,s),point(u,j+1,s),point(t,j+1,s),colours[j]);
     if(k%4===0&&k>0)m.beam(point(t,8,s),point(t,7,s),.026,.041,trim);
   }
   for(const j of [0,8])quad(m,point(t,j,-1),point(t,j,1),point(u,j,1),point(u,j,-1),j===8?'#aa9f83':shoe);
 }
 for(let j=0;j<8;j++)for(const t of [0,1]){
   quad(m,point(t,j,1),point(t,j,-1),point(t,j+1,-1),point(t,j+1,1),colours[j]);
 }
 for(const t of [.125,.456,.726]){
   const [x,,w]=point(t,7,1);
   m.box(x,.696,0,.328,.074,2*w-.058,trim);
 }
 m.beam([.139,.291,0],[.144,5.853,0],.067,.041,'#dcd3bd');
 m.beam([.144,5.838,0],[.144,5.937,0],.066,.066,shoe);
 for(const [x,z] of [[2.66,0],[-2.26,.68],[-2.26,-.68],[.14,.99],[.14,-.99]]){
   m.beam([x,1.007,z],[.144,5.759,0],.009,.008,'#715e48');
 }
 for(const x of [-1.76,-.8,1.2])m.box(x,.375,0,.024,.016,1.24,'#716953');

 // A small original stencil follows the flare of the hull on each side.
 for(const s of [-1,1]){
   const face=(x,h)=>{
     const t=(x-x0)/length,u=t*34,j=Math.floor(u),lerp=(p,q,v)=>p.map((w,k)=>w+(q[k]-w)*v);
     const along=k=>lerp(point(j/34,k,s),point((j+1)/34,k,s),u-j);
     const p=lerp(along(2),along(3),(h-.357)/.553);
     p[2]+=s*.011;return p;
   };
   for(const [i,l] of [...'PLATJA CORINTO'].entries()){
     if(!glyphs[l])continue;
     for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(glyphs[l][j]&(16>>k)){
       const x=.357+s*((i*6+k)-41.5)*.026,h=.762-j*.028,d=.027*s;
       quad(m,face(x,h),face(x+d,h),face(x+d,h-.029),face(x,h-.029),'#303336');
     }
   }
 }
}
function topiary(m,crown){
 const batches=new Map(),drawing=orchard(batches);
 const bark='#74634f';
 m.beam([0,-.17,0],[.04,.92,0],.216,.143,bark);
 for(let i=0;i<8;i++){
   const x=Math.cos(i*2.4),z=Math.sin(i*2.4);
   m.beam([0,.6+i*.049,0],[x,1.821,z],.085,.045,bark);
   drawing.shrub({x:x*1.08,y:2.022+.046*x,z:z*1.08,rx:.808,ry:.349,rz:.846,seed:8+i,count:11});
 }
 drawing.shrub({y:2.05,rx:1.14,rz:1.18,ry:.37,count:19,seed:198});
 drawing.emit();crown(batches.get('leaf-crown')[0]);
}
function fan(m,short){
 const h=short?1.12:3.52,r=short?.143:.304;
 m.beam([0,-.18,0],[.054,h,0],r,r*.83,'#795d42');
 for(let i=0;i<36;i++){
   const a=i*2.39996,x=Math.cos(a),z=Math.sin(a);
   const f=i/35,dx=.81*Math.sqrt(1-(2*f-1)**2)+.155;
   const p=(u,v)=>[u*dx*x-z*v,h+(f*1.93-1.11)*u-.193*u*u,u*dx*z+x*v];
   const c=short?['#647534','#607133','#899444']:['#70816b','#849680','#a2ad89'];
   for(let b=-3;b<=3;b++)m.faces([p(.02,0),p(.74,b*.073),p(1,b*.09+.044),p(.02,0),p(1,b*.09+.044),p(.74,b*.073+.078)],c[i%3],1);
 }
}
function tower(m){
 m.beam([0,-.23,0],[0,11.4,0],.176,.068,'#dddcd5');
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2,x=Math.cos(a),z=Math.sin(a);
   m.beam([0,11.21,0],[x*.389,11.26,z*.389],.041,.039,'#898b89');
   m.box(x*.433,11.25,z*.433,.47,.23,.48,'#596469');
   m.box(x*.433,11.125,z*.433,.379,.042,.38,'#fff0c1',0,0,1.38);
 }
}
function stones(m){
 let seed=86629;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<412;i++){
   const t=rand()*Math.PI*2,r=Math.sqrt(rand()),x=Math.cos(t)*r*3.47,z=Math.sin(t)*r*1.94;
   if(Math.abs(x)<2.06&&Math.abs(z)<.846)continue;
   const k=.061+rand()*.082;
   m.add(new T.IcosahedronGeometry(1,0).scale(k*1.23,k*.641,k).rotateY(t),['#ddd2bb','#e1d8c6','#b9ac96','#a7967c'][i%4],x,.026,z);
 }
}
export const island={
 boat:['Platja Corinto · barca',llaut,1.81],stones:['Corint · canto rodado',stones],
 pollard:['Corint · poda baja',topiary,.227],fan:['Corint · yucas',m=>fan(m,false),.312],
 dwarf:['Corint · palmito',m=>fan(m,true),.254],'mast-light':['Corint · torre de luz',tower,.184]
};
