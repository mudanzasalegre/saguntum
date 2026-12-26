import * as T from '../assets/vendor/three.core.js';
import {beachPaths} from './puerto-playa-data.js';
import {lonjaPockets} from './ciudad-litoral.js';
import {tuft} from './coastal-dunes.js';
import {axes} from './street-frames.js';
import {touchesSegment} from './territory-collision.js';
import {sign} from './street-building.js';

const sandPaths=beachPaths.map(([,points])=>points);
// Also leave the Pantalán approaches open. The original drawing and
// walking grade of every one of those paths stay in the pier module.
const shared=sandPaths.concat([
 [[9219.4,1585.4],[9247,1601],[9269,1617],[9284.6,1621.6],[9309.3,1635.7]],
 [[9213.5,1643.9],[9405.4,1634.8]],
 [[9207.1,1708.3],[9236.2,1710.9],[9293.8,1705],[9324.5,1721.3],[9401.2,1727.6]]
]);
function crossing(x,z,radius){
 for(const path of shared){
   for(let i=1;i<path.length;i++){
     if(touchesSegment(x,z,radius,path[i-1],path[i]))return true;
   }
 }
 return false;
}
export function unbroken(a,b){
 const pieces=[],p=axes(a,b);
 let start=null;
 // The longest dimension of the wall cap is 40 cm. Leave a margin
 // either side of the 1.94 m walk, including both ends at a bend.
 const n=Math.ceil(p.L/.192);
 for(let i=0;i<=n;i++){
   const x=i*p.L/n;
   if(crossing(...p.at(x,0),1.74)||i===n){
     if(start!==null&&x-start>.98)pieces.push([p.at(start,0),p.at(x,0)]);
     start=null;
   }else if(start===null)start=x;
 }
 return pieces;
}

// The municipal service list records types, not an inventory for a given
// summer. Use the dry side of the mapped access lines for an illustrative
// layout. Keep the dune fringe free from seasonal furniture.
export function sandLife({b,frame,finish,at,solid,projectUtm,group,stats,compact}){
 const {face,tube,box}=b;
 const blue=0x3175a4,white=0xf9f3da,rust=0xcd5b38,wood=0xb99d73,iron=0x495e69;
 const sea=[0xcc7346,0xe3ce95,0xeaeee2,0x4583a6,0x247e85];
 const ground=(x,z)=>at(x,z)-.261;
 let seed=30147;
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const stand=(x,z,a=0)=>{frame(axes([x,z],[x+Math.cos(a),z+Math.sin(a)]));return ground(x,z);};
 const posts=[],shades=[],chairs=[];
 for(const [id,path]of beachPaths){
   const f=axes(path[0],path[1]),az=Math.atan2(f.s,f.c);
   const v=id===451050542?[9279.8,1373.61]:f.at(id===451052436?17:12,2.38);
   const y=stand(...v,az);
   // Double foot rinse over a slatted drain. No pool or simulated flow.
   box(0,y+.031,0,1.63,.19,1.48,0xb7b9b1);
   box(0,y+.142,0,1.4,.046,1.316,iron);
   for(let i=-6;i<=6;i++)box(.104*i,y+.18,0,.074,.058,1.32,wood);
   tube([0,y,0],[0,y+1.39,0],.078,blue,.12,8);
   tube([0,y+1.38,0],[0,y+1.477,0],.132,white,.066,8);
   for(const s of [-1,1]){
     tube([0,y+.61,0],[s*.202,y+.542,0],.028,white,.044);
     box(s*.121,y+1.25,0,.064,.053,.088,white);
   }
   solid(v,.12);posts.push(v);
   const info=f.at(1.47,-2.36);
   const base=stand(...info,az+Math.PI*.5);
   for(const u of [-.79,.79]){
     box(u,base+1.07,0,.117,2.62,.137,wood);
     solid([info[0]-u*f.s,info[1]+u*f.c],.071);
   }
   box(0,base+1.65,0,1.49,1.36,.127,white);
   box(0,base+2.188,.073,1.486,.289,.055,blue);
   sign(face,'PLATJA',0,base+2.197,.108,1.09,.145,white);
   for(let k=0;k<6;k++){
     const x=-.444+(k%3)*.44;
     box(x,base+1.808-(k>=3?.444:0),.074,.34,.342,.022,[blue,0x68a1bc,rust,iron,0x52735b,blue][k]);
     box(x,base+1.85-(k>=3?.444:0),.09,.194,.073,.02,white);
     box(x,base+1.69-(k>=3?.444:0),.09,.209,.03,.021,white);
   }
 }
 stats.footWashes=posts.length;
 b.section('Lavapiés y cartelería de los accesos');
 finish('Accesos a la arena',null);
 function parasol(x,z,az,tint){
   const base=stand(x,z,az);
   tube([0,base-.5,0],[0,base+2.29,0],.047,white,.024);
   const p=i=>[1.235*Math.cos(.785398*i),base+1.85,1.235*Math.sin(.785398*i)];
   for(let i=0;i<8;i++){
     const a=p(i),c=p(i+1),t=i%4===0?white:tint;
     face(t,a,c,[0,base+2.231,0]);
     face(t,[a[0],a[1]-.109,a[2]],[c[0],c[1]-.109,c[2]],c,a);
   }
   shades.push([x,z]);solid([x,z],.05);
 }
 function chaise(x,z,a,tint){
   const y=stand(x,z,a);
   box(.23,y+.306,0,1.46,.079,.712,tint);
   face(tint,[-.497,y+.343,.356],[-.96,y+.791,.356],[-.96,y+.791,-.356],[-.497,y+.343,-.356]);
   for(const s of [-1,1]){
     tube([-.55,y-.055,s*.33],[-.55,y+.314,s*.33],.032,white,.032,4);
     tube([.66,y-.071,s*.33],[.66,y+.314,s*.33],.032,white,.032,4);
     tube([-.49,y+.348,s*.363],[-.97,y+.803,s*.363],.031,white,.031,4);
   }
   chairs.push([x,z]);solid([x,z],.387);
 }
 for(const [x,z,n,az]of [[9513,709,6,.47],[9473,792,8,.35],[9457,922,7,.24],[9445,988,8,.144],[9443,1105,8,.096],[9440,1185,8,.069],[9439,1358,6,-.032]]){
   for(let i=0;i<n;i++){
     const X=x-i*4.62*Math.sin(az)+rnd()*.625,Z=z+i*4.62*Math.cos(az)+rnd()*.544;
     if(crossing(X,Z,3.98))continue;
     const colour=sea[Math.floor(rnd()*5)];
     parasol(X,Z,az,colour);
     for(const s of [-1,1])chaise(X+1.22-s*.793*Math.sin(az),Z+.23+s*.793*Math.cos(az),az+rnd()*.16,s===-1?white:colour);
   }
 }
 // Three shade huts by wider access platforms, with railings and step
 // ladders. They represent the service in season, not live beach status.
 for(const [x,z,a]of [[9477,871,.21],[9451,1082,.083],[9436,1438,-.091]]){
   const y=stand(x,z,a);
   const o=axes([x,z],[x+Math.cos(a),z+Math.sin(a)]);
   for(const s of [-1,1])for(const t of [-1,1]){
     const u=s*1.14,v=t*1.25;
     tube([u*1.17,y-.35,v*1.17],[u,y+2.93,v],.111,white);
     tube([u,y+2.9,v],[u,y+5.23,v],.081,blue);
     solid(o.at(u*1.17,v*1.17),.111);
   }
   box(0,y+2.97,0,2.74,.244,2.86,white);
   for(const s of [-1,1]){
     box(0,y+3.517,s*1.22,2.42,.823,.096,blue);
     box(0,y+3.991,s*1.22,2.41,.086,.146,white);
     tube([-1.06,y+3.09,.416*s],[-2.81,y-.308,.416*s],.056,white);
   }
   box(.61,y+3.44,0,.48,.708,1.56,0x7394a2);
   for(let i=0;i<10;i++)box(-2.51+.16*i,y+.24+i*.297,0,.196,.079,.84,wood);
   for(const s of [-1,1]){
     face(white,[-1.54,y+5.21,1.55*s],[1.54,y+5.21,1.55*s],[1.54,y+5.73,0],[-1.54,y+5.73,0]);
   }
   tube([0,y+3,1.31],[0,y+7.61,1.31],.058,white,.04);
   face(0x447cb5,[0,y+7.46,1.31],[1.36,y+7.29,1.46],[1.36,y+6.57,1.46],[0,y+6.61,1.31]);
 }
 stats.parasols=shades.length;stats.loungers=chairs.length;
 b.section('Servicio de temporada');
 finish('Playa del Port · temporada de verano',null);

 const pockets=[];
 // Relative cover follows the bare gaps and darker bands of ICV 2025.
 // Moving grasses never occupy the paths or overlap an equipment pad.
 for(const [a,d,width,count]of [
   [[9556,598],[9529.16,658],34,256],[[9511.6,653],[9482,714],13,103],
   [[9480.8,726],[9444.3,804.4],9.8,122],[[9423.81,862],[9386.11,936.14],11.23,82],
   [[9359,1141],[9315,1262],29,581],[[9304.8,1277],[9280.3,1356],63,369],
   [[9256.66,1430],[9232.11,1694],93,967],[[9230.43,1704],[9226.74,1755],54,191]
 ]){
   const f=axes(a,d);
   for(let i=0;i<count;i++){
     const [x,z]=f.at(rnd()*f.L,-width*rnd()**1.67);
     if(crossing(x,z,2.1)||posts.some(([u,v])=>(x-u)**2+(z-v)**2<2.7))continue;
     const h=ground(x,z);
     if(h<.56||h>5.23)continue;
     const r=.585+.68*rnd();
     pockets.push([projectUtm(x,z),h-.022,r*(.69+rnd()*.56),.41+rnd()*.5,rnd()*Math.PI*2]);
   }
 }
 lonjaPockets(pockets,projectUtm);
 const geo=tuft(0,rnd),material=new T.MeshStandardMaterial({roughness:.964,side:T.DoubleSide,vertexColors:true});
 const layer=new T.InstancedMesh(geo,material,compact?Math.ceil(pockets.length/2):pockets.length);
 const temp=new T.Object3D(),green=new T.Color();
 let j=0;
 for(let i=0;i<pockets.length;i+=compact?2:1){
   const [{x,z},y,r,h,a]=pockets[i];
   temp.position.set(x,y,z);temp.scale.set(r,h,r);temp.rotation.y=a;
   temp.updateMatrix();
   layer.setMatrixAt(j,temp.matrix);
   layer.setColorAt(j++,green.setRGB(.86+h*.21,.92+r*.07,.76+h*.33));
 }
 layer.name='Manchas de vegetación dunar · del Palancia al Pantalán';
 layer.count=j;layer.computeBoundingSphere();layer.receiveShadow=true;
 group.add(layer);stats.grasses=j;stats.meshes++;
 stats.triangles+=j*geo.attributes.position.count/3;
 return {posts,shades,chairs,pockets};
}
