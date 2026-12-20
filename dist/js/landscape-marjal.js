// Use the shared core directly: the terrain worker has no HTML import map.
import * as THREE from '../assets/vendor/three.core.js';
import {ESTANY_WAY,ESTANY_WOOD_BATCH,ESTANY_BOARDWALK_MARK,isEstanyAuthoredBoardwalk} from './territory-marjal-estany-boardwalk.js';
import {MARJAL_ERA_ROOF,MARJAL_SENILLAR_ROOF,MARJAL_FOTGES_ROOF} from './territory-marjal-era-claim.js';

// Marjal dels Moros. Geographic alignments from OSM; plant communities and
// minor timber architecture are explanatory approximations, never a live census.
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function random(seed=27031){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function inside(p,x,z){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].z>z)!==(p[j].z>z)&&x<(p[j].x-p[i].x)*(z-p[i].z)/(p[j].z-p[i].z)+p[i].x)yes=!yes;return yes;}
function clean(cs,project){const p=cs.map(c=>project(...c));if(p.length>2&&Math.hypot(p[0].x-p.at(-1).x,p[0].z-p.at(-1).z)<.01)p.pop();return p;}
function ringBox(p){return{minX:Math.min(...p.map(v=>v.x)),maxX:Math.max(...p.map(v=>v.x)),minZ:Math.min(...p.map(v=>v.z)),maxZ:Math.max(...p.map(v=>v.z))};}
const inBox=(b,x,z,m=0)=>x>=b.minX-m&&x<=b.maxX+m&&z>=b.minZ-m&&z<=b.maxZ+m;
function distanceSegment(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);}
const COLORS={wood:'#84715a',woodDark:'#675641',woodRoof:'#a46b4f',marTile:'#b9815b',marWood:'#796955',porchBeam:'#733f38',porchTile:'#ae8163',fastener:'#3c4441',panel:'#e3d2a6',panelGold:'#daae50',panelMap:'#dedcc6',golaConcrete:'#a49d8a',golaPatch:'#655f56',golaSteel:'#85867b',historicSoil:'#89765c',historicRows:'#836850',historicCover:'#6d744e',historicDry:'#9a8463',stone:'#c3baa3',reed:'#8c9163',reedHead:'#a19b79',cattail:'#756249',rush:'#5e7950',salt:'#809171',flower:'#a78f9c',leaf:'#6e845c',bark:'#81735e'};
function mat(key,vertexColors=true){return new THREE.MeshStandardMaterial({color:COLORS[key]||key,roughness:key==='fastener'?.65:1,metalness:key==='fastener'?.18:0,vertexColors,side:THREE.DoubleSide});}
class Batch{
 constructor(){this.parts=new Map();this.boxGeometry=new THREE.BoxGeometry(1,1,1).toNonIndexed();}
 add(key,geometry,matrix=new THREE.Matrix4(),tint=1){const g=geometry.index?geometry.toNonIndexed():geometry;let o=this.parts.get(key);if(!o){o={p:[],n:[],c:[]};this.parts.set(key,o);}if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nn=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(matrix),color=typeof tint==='number'?new THREE.Color(tint,tint,tint):new THREE.Color(tint);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(matrix);nn.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();o.p.push(v.x,v.y,v.z);o.n.push(nn.x,nn.y,nn.z);o.c.push(color.r,color.g,color.b);}if(g!==geometry)g.dispose();}
 box(key,x,y,z,w,h,d,yaw=0,tint=1){if(Math.min(w,h,d)<=0)return;this.add(key,this.boxGeometry,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(key,p,tint=1){if(p.length<9)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.add(key,g,new THREE.Matrix4(),tint);g.dispose();}
 beam(key,a,b,r=.055,tint=1,radial=6){const aa=new THREE.Vector3(...a),bb=new THREE.Vector3(...b),d=bb.clone().sub(aa),len=d.length();if(len<.001)return;const g=new THREE.CylinderGeometry(r,r,len,radial);this.add(key,g,new THREE.Matrix4().compose(aa.add(bb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,1,1)),tint);g.dispose();}
 finish(name){const group=new THREE.Group();group.name=name;for(const[k,d]of this.parts){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(d.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(d.c,3));g.computeBoundingSphere();g.computeBoundingBox();const authoredRoof=k==='eraRoof'?MARJAL_ERA_ROOF:k==='senillarRoof'?MARJAL_SENILLAR_ROOF:k==='fotgesRoof'?MARJAL_FOTGES_ROOF:null;const mesh=new THREE.Mesh(g,mat(authoredRoof?'woodRoof':k));mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=authoredRoof||name+' · '+k;group.add(mesh);}this.boxGeometry.dispose();return group;}
}
function frame(x,z,yaw){const c=Math.cos(yaw),s=Math.sin(yaw);return{p:(xx,y,zz)=>[x+xx*c+zz*s,y,z-xx*s+zz*c],point:(xx,zz)=>({x:x+xx*c+zz*s,z:z-xx*s+zz*c}),box:(b,k,xx,y,zz,w,h,d,tint=1)=>b.box(k,x+xx*c+zz*s,y,z-xx*s+zz*c,w,h,d,yaw,tint)};}
function quad(b,k,a,c,d,e,tint=1){b.raw(k,[...a,...c,...d,...a,...d,...e],tint);}
function deck(b,f,y,w,d){for(let z=-d/2+.085;z<d/2;z+=.19)f.box(b,'wood',0,y-.055,z,w,.11,Math.min(.175,d/2-z+.085),.91+.12*Math.sin(z*17));for(const x of[-w*.34,w*.34])f.box(b,'woodDark',x,y-.22,0,.16,.24,d);}
function rail(b,f,x0,z0,x1,z1,y,ground,withMiddle=true){const len=Math.hypot(x1-x0,z1-z0),count=Math.ceil(len/1.55);for(let i=0;i<=count;i++){const t=i/count,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,p=f.point(x,z);b.beam('woodDark',f.p(x,Math.min(y-.26,ground(p.x,p.z)-.3),z),f.p(x,y+1.06,z),.065,.88,8);for(const yy of[y+.35,y+.95]){const q=f.p(x,yy,z);b.box('fastener',q[0],q[1],q[2],.016,.034,.14,0,.8);}}b.beam('wood',f.p(x0,y+1,z0),f.p(x1,y+1,z1),.052);if(withMiddle)b.beam('woodDark',f.p(x0,y+.48,z0),f.p(x1,y+.48,z1),.037);}
function panel(b,f,y,x=0,z=0){for(const xx of[-.45,.45])b.beam('woodDark',f.p(x+xx,y,z),f.p(x+xx,y+1.05,z),.055);f.box(b,'woodDark',x,y+1.08,z,1.16,.09,.69);f.box(b,'panel',x,y+1.135,z,1.06,.018,.58);for(let i=0;i<4;i++)f.box(b,'woodDark',x-.13,y+1.147,z-.19+i*.1,.62,.007,.014,.8);}
function screen(b,f,y,w=3.7){for(const x of[-w/2,w/2])b.beam('woodDark',f.p(x,y,0),f.p(x,y+1.88,0),.07);for(let i=0;i<9;i++){const yy=y+.12+i*.195;if(i===6)continue;f.box(b,'wood',0,yy,0,w,.17,.075,.88+Math.sin(i*7)*.06);}for(const x of[-w*.22,w*.22])f.box(b,'woodDark',x,y+1.30,.055,.065,.36,.05);}
function squareTimber(b,f,key,from,to,section,tint=1){
 const a=new THREE.Vector3(...f.p(...from)),c=new THREE.Vector3(...f.p(...to)),delta=c.clone().sub(a),length=delta.length();
 b.add(key,b.boxGeometry,new THREE.Matrix4().compose(a.addScaledVector(delta,.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize()),new THREE.Vector3(section,length,section)),tint);
}
function senillarTower(b,f,base,heightAt){
 // The two flanks of the ICV 2025 roof define the plan. Elevations and
 // carpentry sizes are descriptive approximations, not measured dimensions.
 const floor=base+1.52,eaves=floor+2.03,ridge=eaves+.70,halfW=1.65,halfD=1.35;
 const roofW=1.98,roofD=1.69,stairZ=.26,halfStair=.59;
 const beam=(a,c,section=.13,tint=.83)=>squareTimber(b,f,'woodDark',a,c,section,tint);
 const foot=(x,z)=>{const p=f.point(x,z);return heightAt(p.x,p.z)-.04;};
 deck(b,f,floor,2*halfW,2*halfD);
 for(const x of[-halfW,halfW])for(const z of[-halfD,halfD])beam([x,foot(x,z),z],[x,eaves,z],.18);
 // The photographed X braces and front information board are beneath the deck.
 beam([-halfW,foot(-halfW,halfD)+.16,halfD],[halfW,floor-.2,halfD],.11);
 beam([halfW,foot(halfW,halfD)+.16,halfD],[-halfW,floor-.2,halfD],.11);
 const balusters=(x0,z0,x1,z1)=>{
  const n=Math.max(1,Math.round(Math.hypot(x1-x0,z1-z0)/.29));
  beam([x0,floor+.96,z0],[x1,floor+.96,z1],.11,1.04);
  for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;beam([x,floor,z],[x,floor+.95,z],.082,.97);}
 };
 balusters(-halfW,halfD,halfW,halfD);
 balusters(-halfW,-halfD,halfW,-halfD);
 balusters(-halfW,-halfD,-halfW,halfD);
 balusters(halfW,-halfD,halfW,stairZ-halfStair);
 balusters(halfW,stairZ+halfStair,halfW,halfD);
 const run=3.1,start=halfW,end=start+run,stairBase=foot(end,stairZ)+.04,steps=10;
 for(let i=0;i<steps;i++){
  const t=(i+.5)/steps,y=floor-(floor-stairBase)*(i+1)/steps;
  f.box(b,'wood',start+t*run,y-.045,stairZ,run/steps-.012,.09,2*halfStair,.95+.055*Math.sin(i));
 }
 for(const z of[stairZ-halfStair,stairZ+halfStair]){
  beam([start,floor-.11,z],[end,stairBase-.09,z],.13);
  beam([start,floor+.94,z],[end,stairBase+.94,z],.095,1.02);
  for(const t of[0,.5,1]){
   const x=start+run*t,yy=floor+(stairBase-floor)*t;
   beam([x,yy-.12,z],[x,yy+.98,z],.10);
  }
 }
 // The upper side screen beside the stair is visible in the 2024 and 2026 photos.
 // Leave the lower panel and the stair opening as documented; dimensions are interpretive.
 const z0=-halfD+.03,z1=stairZ-halfStair-.060;
 const band=(y0,y1,tint)=>f.box(b,'woodDark',halfW-.01,floor+(y0+y1)/2,(z0+z1)/2,.06,y1-y0,z1-z0,0,tint);
 band(.965,1.31,.91);
 band(1.63,1.94,.97);
 f.box(b,'woodDark',halfW,(floor+.96+eaves-.04)/2,z1,.09,eaves-floor-1,.09,0,.86);
 f.box(b,'panel',-1.10,floor-.69,halfD+.10,.94,.68,.041,.88);
 f.box(b,'woodDark',-1.10,floor-.70,halfD+.07,1.01,.72,.035,.94);
 for(const z of[-halfD,halfD]){
  beam([-halfW,eaves,z],[halfW,eaves,z],.13);
  beam([-halfW,eaves,z],[0,ridge,z],.11);
  beam([0,ridge,z],[halfW,eaves,z],.11);
  beam([0,eaves,z],[0,ridge,z],.09);
 }
 for(const side of[-1,1]){
  const a=f.p(0,ridge,-roofD),c=f.p(0,ridge,roofD),d=f.p(side*roofW,eaves,roofD),e=f.p(side*roofW,eaves,-roofD),under=v=>[v[0],v[1]-.075,v[2]];
  const face=(p,q,r,s,tint)=>side===1?quad(b,'senillarRoof',p,q,r,s,tint):quad(b,'senillarRoof',s,r,q,p,tint);
  face(a,c,d,e,.95);
  face(under(e),under(d),under(c),under(a),.77);
  for(const [u,v]of[[a,e],[e,d],[d,c]])face(u,v,under(v),under(u),.81);
 }
}
function senillarPlaqueRock(item,project,heightAt){
 // ICV RGB 2025 places the light body, not its NE shadow, here (about 1 m precision).
 // The 2022–23 field views show a low irregular stone and blankly modelled plaque.
 const p=project(-.25626372,39.62653397),f=frame(p.x,p.z,item.bearing*Math.PI/180);
 const y=heightAt(p.x,p.z),b=new Batch();
 const front=h=>.27-.18*h;
 const rim=[[-.55,front(-.04)],[-.50,-.16],[-.17,-.27],[.43,-.20],[.59,.08],[.48,front(-.04)]];
 const crest=[[-.48,.70,.144],[-.40,.63,-.12],[-.13,.73,-.17],[.37,.57,-.11],[.47,.42,.05],[.41,.49,.182]];
 const lo=rim.map(([u,v])=>f.p(u,y-.04,v));
 const hi=crest.map(([u,h,v])=>f.p(u,y+h,v));
 const cap=f.p(-.09,y+.74,-.03);
 for(let i=0;i<lo.length;i++){
  const j=(i+1)%lo.length;
  quad(b,'stone',lo[i],hi[i],hi[j],lo[j],[.91,.84,.83,.88,.90,.96][i]);
  b.raw('stone',[...cap,...hi[j],...hi[i]],.93+.015*(i%3));
 }
 const face=(u,h)=>f.p(u,y+h,front(h)+.008);
 quad(b,'stone',face(-.22,.47),face(-.22,.29),face(.15,.29),face(.15,.47),'#a6b0bd');
 const rock=b.finish('Senillar · roca con placa');
 // Existing decorative-stone channel: no walk barrier or public deck.
 rock.children[0].userData.materialKind='guijarros';
 return rock;
}
function fotgesHide(b,f,h){
 // The footprint and the long roofline are visible in ICV 2025. The
 // boarding and approximate aperture sizes are from exterior field photos.
 const halfW=2.76,halfD=1.30,floor=h-.30,high=floor+2.35,low=floor+1.93;
 const doorX=1.13,doorPost=halfW-.14;
 const beam=(a,c,section=.12,tint=.89)=>squareTimber(b,f,'woodDark',a,c,section,tint);
 f.box(b,'stone',0,floor-.085,.18,2*halfW+.21,.17,2*halfD+.72,.90);
 const wall=(w,z0,z1,x0,x1,y0,y1)=>{
  const n=Math.ceil((y1-y0)/.17);
  for(let k=0;k<n;k++){
   const yy=y0+(y1-y0)*(k+.5)/n;
   const tint=.88+.16*Math.sin(k*2.7+w)*.5+.05*Math.sin(k*.71-w);
   f.box(b,'wood', (x0+x1)/2,yy,(z0+z1)/2,Math.max(.075,Math.abs(x1-x0)),(y1-y0)/n-.006,Math.max(.075,Math.abs(z1-z0)),tint);
  }
 };
 // Two solid front bays and the recessed, open entry on the northeast end.
 wall(0,halfD,halfD,-halfW,doorX,floor,high);
 for(const x of[-halfW,(-halfW+doorX)/2,doorX,doorPost,halfW])beam([x,floor,halfD],[x,high,halfD],.128);
 beam([-halfW,high,halfD],[halfW,high,halfD],.14);
 beam([doorX,floor+1.88,halfD],[doorX+.30,high-.04,halfD],.085);
 beam([doorPost,floor+1.88,halfD],[doorPost-.30,high-.04,halfD],.085);
 // The rear viewing slit is kept as a single opening; the exact internal
 // subdivisions have not been surveyed. The side panels remain timber.
 wall(1,-halfD,-halfD,-halfW,halfW,floor,floor+1.03);
 wall(2,-halfD,-halfD,-halfW,halfW,floor+1.44,low);
 for(const x of[-halfW,0,halfW])beam([x,floor,-halfD],[x,low,-halfD],.11);
 for(const x of[-halfW,halfW]){
  wall(3,-halfD,halfD,x,x,floor,low);
  const a=f.p(x,low,-halfD),c=f.p(x,low,halfD),d=f.p(x,high,halfD);
  b.raw('wood',[...a,...c,...d],.87);
 }
 const ext=1.5,rx=3.15,slope=(high-low)/(2*halfD),roofRear=low+.095-(ext-halfD)*slope,roofFront=high+.095+(ext-halfD)*slope;
 const a=f.p(-rx,roofRear,-ext),c=f.p(-rx,roofFront,ext),d=f.p(rx,roofFront,ext),e=f.p(rx,roofRear,-ext),under=v=>[v[0],v[1]-.08,v[2]];
 quad(b,'fotgesRoof',a,c,d,e,.93);quad(b,'fotgesRoof',under(e),under(d),under(c),under(a),.73);
 for(const [u,v]of[[a,c],[c,d],[d,e],[e,a]])quad(b,'fotgesRoof',u,v,under(v),under(u),.81);
 for(let x=-2.64;x<2.8;x+=.57)beam([x,low-.04,-ext],[x,high-.04,ext],.075);
 const fence=(a,c)=>{
  for(const yy of[floor+.16,floor+1.43])beam([a,yy,halfD+.02],[c,yy,halfD+.02],.085);
  f.box(b,'reed', (a+c)/2,floor+.79,halfD+.02,c-a,1.49,.05,1.01);
  for(let x=a+.06,i=0;x<c;x+=.11,i++)f.box(b,'reed',x,floor+.79,halfD+.055,.014,1.46,.021,1.04+.15*Math.sin(i*2.1));
 };
 fence(-halfW-2.44,-halfW);fence(halfW,halfW+1.83);
 f.box(b,'panel',-halfW-1.42,floor+.99,halfD+.085,.72,.56,.035,1);
 f.box(b,'wood',1.80,floor+.46,-halfD+.32,1.50,.095,.34,.80);
 // Visible support below the existing seat (April 2026 doorway view).
 // Its section and spacing are interpretative; do not extend to the hidden side.
 for(const z of[-1.108,-.852])f.box(b,'woodDark',2.39,floor+.2075,z,.075,.415,.072,.85);
 f.box(b,'woodDark',2.39,floor+.175,-.98,.062,.073,.260,.85);
}
function eraShelter(b,f,heightAt){
 // The rebuilding appears in the 2025 orthophoto and in a dated exterior
 // photo. The roof footprint is measurable, not the vertical dimensions.
 const halfW=1.88,halfD=.98,roofW=2.15,roofD=1.10,stairX=.86,stairHalf=.46;
 const beam=(a,c,section=.115,tint=.88)=>squareTimber(b,f,'woodDark',a,c,section,tint);
 const foot=(x,z)=>{const p=f.point(x,z);return heightAt(p.x,p.z)-.04;};
 const floor=foot(0,0)+1.19,front=floor+2.06,back=floor+1.74;
 deck(b,f,floor,2*halfW,2*halfD);
 for(const x of[-halfW,halfW])for(const z of[-halfD,halfD])beam([x,foot(x,z),z],[x,z<0?front:back,z],.16);
 beam([-halfW,foot(-halfW,-halfD)+.09,-halfD],[halfW,floor-.13,-halfD],.095);
 beam([halfW,foot(halfW,-halfD)+.09,-halfD],[-halfW,floor-.13,-halfD],.095);
 beam([0,floor-.12,-halfD],[0,front,-halfD],.13);
 beam([0,floor,halfD],[0,back,halfD],.10);
 const boarding=(x0,x1,z0,z1,a,c,key='wood')=>{
  const n=Math.ceil((c-a)/.145);
  for(let i=0;i<n;i++)f.box(b,key,(x0+x1)/2,a+(c-a)*(i+.5)/n,(z0+z1)/2,Math.max(.07,x1-x0),(c-a)/n-.006,Math.max(.07,z1-z0),.82+.19*Math.sin(i*1.6)*.41);
 };
 // A long rear slit and two shorter side slots. Keep the entrance front open.
 boarding(-halfW,halfW,halfD,halfD,floor,floor+.82);
 boarding(-halfW,halfW,halfD,halfD,floor+1.23,back);
 for(const x of[-halfW,halfW]){
  boarding(x,x,-halfD,halfD,floor,floor+.82);
  boarding(x,x,-halfD,halfD,floor+1.22,back);
  boarding(x,x,-halfD,-.08,floor+.82,floor+1.22);
  boarding(x,x,.42,halfD,floor+.82,floor+1.22);
  b.raw('wood',[...f.p(x,back,-halfD),...f.p(x,back,halfD),...f.p(x,front,-halfD)],.83);
 }
 const guardY=[floor+.16,floor+.84],longEnd=stairX-stairHalf;
 // The broad front bay has upright balusters; do not extend them into the
 // stair opening or infer carpentry in the narrow obscured return.
 for(const yy of guardY)beam([-halfW,yy,-halfD],[longEnd,yy,-halfD],.09,.92);
 for(let i=1;i<10;i++){
  const x=-halfW+(longEnd+halfW)*i/10;
  if(Math.abs(x)<.092)continue; // existing central structural post
  beam([x,guardY[0]+.018,-halfD],[x,guardY[1]-.018,-halfD],.046,.92);
 }
 for(const yy of[floor+.16,floor+.38,floor+.62,floor+.84])
  beam([stairX+stairHalf,yy,-halfD],[halfW,yy,-halfD],.09,.92);
 const stairTip=-2.78,landing=foot(stairX,stairTip)+.04,n=7;
 for(let i=0;i<n;i++){
  const z=-halfD+(stairTip+halfD)*(i+.5)/n;
  f.box(b,'wood',stairX,floor+(landing-floor)*(i+1)/n-.04,z,stairHalf*2,.08,(-stairTip-halfD)/n-.013,.90);
 }
 for(const x of[stairX-stairHalf,stairX+stairHalf]){
  beam([x,floor-.1,-halfD],[x,landing-.1,stairTip]);
  beam([x,floor+.92,-halfD],[x,landing+.92,stairTip],.084);
  beam([x,landing-.03,stairTip],[x,landing+.94,stairTip],.09);
 }
 for(let x=-halfW;x<=halfW+.001;x+=halfW/2)beam([x,front,-roofD],[x,back,roofD],.082);
 const a=f.p(-roofW,front+.075,-roofD),c=f.p(-roofW,back+.075,roofD),d=f.p(roofW,back+.075,roofD),e=f.p(roofW,front+.075,-roofD),under=v=>[v[0],v[1]-.075,v[2]];
 quad(b,'eraRoof',a,c,d,e,.94);quad(b,'eraRoof',under(e),under(d),under(c),under(a),.73);
 for(const [u,v]of[[a,c],[c,d],[d,e],[e,a]])quad(b,'eraRoof',u,v,under(v),under(u),.81);
 // The low interpretation panel on the gravel apron is exterior, not a gate.
 const infoX=-2.92,infoZ=-1.24,infoBase=foot(infoX,infoZ);
 for(const x of[infoX-.43,infoX+.43])beam([x,infoBase,infoZ],[x,infoBase+1.65,infoZ],.09);
 f.box(b,'panel',infoX,infoBase+1.18,infoZ-.04,.99,.73,.041,.98);
}
// Deck and flight seen together from the NE approach (2024 and 2025).
// Resolve the landmark in the local orientation of the mapped boardwalk;
// the four-post tower is SE of its axis, not over the lower look-out.
function estanyTower(b,f,base,heightAt,landingLength){
 const floor=(x,z)=>{const p=f.point(x,z);return heightAt(p.x,p.z);};
 const beam=(a,c,r,tint=1)=>b.beam('woodDark',f.p(...a),f.p(...c),r,tint,8);
 const shifted=(x,z)=>{
  const p=f.point(x,z),axis=f.point(x,z+1);
  return frame(p.x,p.z,Math.atan2(axis.x-p.x,axis.z-p.z));
 };
 // Side landing and short nose extend the existing deck, without a second
 // deck sitting on top of it. The cut in the SE rail opens onto this landing.
 deck(b,shifted(1.89,(.90-landingLength)/2),base,1.98,landingLength+.90);
 deck(b,shifted(0,.45),base,1.80,.90);
 rail(b,f,-.9,0,-.9,.9,base,heightAt);
 rail(b,f,-.9,.9,2.88,.9,base,heightAt);
 rail(b,f,2.88,-landingLength,2.88,.9,base,heightAt);
 rail(b,f,.90,-landingLength,2.88,-landingLength,base,heightAt);
 const top=base+1.78,tx=2.07,tz=-.46,halfW=.81,halfD=.84;
 const innerX=tx-halfW,outerX=tx+halfW,frontZ=tz-halfD,backZ=tz+halfD;
 deck(b,shifted(tx,tz),top,2*halfW,2*halfD);
 for(const x of[innerX,outerX])for(const z of[frontZ,backZ]){
  beam([x,floor(x,z)-.15,z],[x,top+1.02,z],.086,.86);
 }
 for(const [x0,z0,x1,z1]of[[innerX,frontZ,innerX,backZ],[outerX,frontZ,outerX,backZ],[innerX,backZ,outerX,backZ]]){
  for(const [h,r]of[[.88,.06],[.48,.052],[.14,.047]])beam([x0,top+h,z0],[x1,top+h,z1],r,h>.8?.97:.82);
  for(const y of[base+.37,top-.10])squareTimber(b,f,'woodDark',[x0,y,z0],[x1,y,z1],.13,.91);
 }
 for(const z of[frontZ,backZ]){
  beam([outerX+.49,floor(outerX+.49,z)-.05,z],[outerX,base+.43,z],.047,.72);
 }
 const run=1.77,start=frontZ-run,stepCount=9,runStep=run/stepCount,rise=(top-base)/stepCount;
 for(let i=0;i<stepCount;i++)f.box(b,'wood',tx,base+(i+1)*rise-.04,start+(i+.5)*runStep,1.14,.08,runStep+.012,.96);
 for(const side of[-1,1]){
  const x=tx+side*.62;
  squareTimber(b,f,'woodDark',[x,base-.12,start],[x,top-.12,frontZ],.145,.83);
  for(const h of[.44,.89])beam([x,base+h,start],[x,top+h,frontZ],.052,h>.8?.94:.85);
  beam([x,base-.05,start],[x,base+.96,start],.066,.87);
 }
 // Two October 2025 views show the tilted bird panel seated on the NW rail.
 // The existing balustrade stays intact; sizes approximate, no copied diagram.
 const back=-1.34,band=-1.26,front=-.914,z0=-1.08,z1=.14;
 const plate=(x,z,dy=0)=>f.p(x,base+1.065+(front-x)*.54+dy,z);
 f.box(b,'wood',-.93,base+1.022,(z0+z1)/2,.16,.09,z1-z0+.08,.98);
 quad(b,'panelMap',plate(band,z0),plate(band,z1),plate(front,z1),plate(front,z0),.99);
 quad(b,'panelGold',plate(back,z0),plate(back,z1),plate(band,z1),plate(band,z0),.96);
 quad(b,'woodDark',plate(front,z0,-.013),plate(front,z1,-.013),plate(back,z1,-.013),plate(back,z0,-.013),.83);
 for(const [x,z,u,v]of[[back,z0,back,z1],[back,z1,front,z1],[front,z1,front,z0],[front,z0,back,z0]]){
  quad(b,'woodDark',plate(x,z),plate(u,v),plate(u,v,-.013),plate(x,z,-.013),.81);
 }
 return top;
}
// Observatori de la Mar: mineral sill, timber walls and an open entry
// facing the coastal track. The footprint is from ICV; heights are illustrative.
function marHide(b,f,heightAt){
 const floor=(x,z)=>{const p=f.point(x,z);return heightAt(p.x,p.z);};
 const w=2.22,d=1.43,y=floor(0,0)+.07,front=y+2.18,back=y+2.39;
 const door=.17,slotBottom=y+1.22,slotTop=y+1.62;
 const frameTop=z=>back+(front-back)*(z+d)/(2*d);
 const beam=(a,c,r=.102,tint=.86)=>squareTimber(b,f,'woodDark',a,c,r,tint);
 const boards=(x0,x1,z0,z1,a,c,seed)=>{
  const n=Math.ceil((c-a)/.148);
  f.box(b,'marWood',(x0+x1)/2,(a+c)/2,(z0+z1)/2,Math.max(.075,x1-x0),(c-a),Math.max(.075,z1-z0),.63);
  for(let i=0;i<n;i++)f.box(b,'marWood',(x0+x1)/2,a+(c-a)*(i+.5)/n,(z0+z1)/2,Math.max(.085,x1-x0),(c-a)/n-.005,Math.max(.085,z1-z0),.78+.12*Math.sin(i*1.83+seed)+.08*Math.sin(i*.62-seed));
 };
 // Thin sill and the photographed mineral forestep, not a raised walkway.
 f.box(b,'stone',0,y-.09,0,2*w+.035,.18,2*d+.04,.86);
 const step=(x,z)=>f.p(x,z>d+.30?Math.min(y-.03,floor(x,z)+.035):y-.028,z);
 quad(b,'stone',step(door,d),step(door,d+.62),step(w-.10,d+.62),step(w-.10,d),.93);
 boards(-w,door,d,d,y,front,1);
 for(const x of[-w,door,w])beam([x,y-.025,d],[x,front,d],.13,.91);
 beam([-w,front,d],[w,front,d],.16,.83);
 f.box(b,'panelMap',-.23,y+1.48,d+.049,.24,.21,.014,.96);
 f.box(b,'panelGold',-.23,y+1.538,d+.058,.13,.042,.008,.94);
 beam([door,y+1.79,d],[door+.32,front-.05,d],.10,.91);
 beam([w,y+1.76,d],[w-.32,front-.05,d],.10,.91);
 // The long slot faces the wetland and wraps onto the ends. On the
 // wetland side a timber mullion and a bird panel remain visible inside.
 boards(-w,w,-d,-d,y,slotBottom,2);
 boards(-w,w,-d,-d,slotTop,back,3);
 for(const x of[-w,0,w])beam([x,y,-d],[x,back,-d],.15,.85);
 for(const x of[-w,w]){
  boards(x,x,-d,.36,y,slotBottom,4);
  boards(x,x,-d,.36,slotTop,front,5);
  boards(x,x,.36,d,y,front,6);
  for(const z of[-d,.36,d])beam([x,y,z],[x,frameTop(z),z],.126,.85);
  quad(b,'marWood',f.p(x-.043,front,-d),f.p(x+.043,front,-d),f.p(x+.043,back,-d),f.p(x-.043,back,-d),.81);
  b.raw('marWood',[...f.p(x,front,-d),...f.p(x,back,-d),...f.p(x,front,d)],.81);
 }
 for(const [x0,x1]of[[-w,0],[0,w]])beam([x0,slotBottom+.012,-d+.045],[x1,slotBottom+.012,-d+.045],.10,.95);
 // Bare header and pale board only: their copyrighted print is not copied.
 f.box(b,'panelMap',1.05,y+.90,-d+.058,1.94,.29,.020,.96);
 f.box(b,'panelGold',1.05,y+1.065,-d+.058,1.94,.042,.020,.99);
 // Low open-sided timber assembly in the left bay, documented from the
 // doorway and inside (Oct/Nov 2026). Only the visible tiered form is inferred;
 // no change to the floor, threshold or standing-height sightlines.
 const x0=-2.065,x1=-.15,wx=x1-x0,cx=(x0+x1)/2;
 for(const [back,front,top,n]of[[-d+.09,-.74,.139,4],[-d+.09,-.98,.296,3]]){
  const pitch=(front-back)/n;
  for(let j=0;j<n;j++)
   f.box(b,'marWood',cx,y+top-.025,back+(j+.5)*pitch,wx,.05,pitch-.008,.75+j*.055);
 }
 // Short blocks expose the two dark gaps in the photographed cut end.
 // Keep the entire prop inside the documented bay; no construction claim.
 for(const x of[x1-.06,-1.27]){
  f.box(b,'woodDark',x,y+.045,-1.035,.10,.09,.57,.72);
  f.box(b,'woodDark',x,y+.195,-1.155,.10,.112,.29,.69);
 }
 // Tiled eave sampled at a low polycount; the images do not fix the slope.
 const rx=2.49,rz=1.67,tileCount=29;
 const roof=(x,z,h=0)=>f.p(x,frameTop(z)+.095+h,z);
 for(let i=0;i<18;i++)for(let j=0;j<7;j++){
  const a=-rx+2*rx*i/18,c=-rx+2*rx*(i+1)/18,u=-rz+2*rz*j/7,v=-rz+2*rz*(j+1)/7;
  quad(b,'woodDark',roof(a,u,-.044),roof(a,v,-.044),roof(c,v,-.044),roof(c,u,-.044),.86+.065*Math.sin(i*3.1));
 }
 for(let x=-w+.045;x<=w+.1;x+=.57)beam([x,back-.045,-rz],[x,front-.045,rz],.085,.82);
 for(let i=0;i<tileCount;i++){
  const a=-rx+2*rx*i/tileCount,c=a+2*rx/tileCount,m=(a+c)/2,tint=.88+.16*Math.sin(i*1.7)*.5+.05*Math.sin(i*.51);
  for(const [x0,x1,h0,h1]of[[a,m,.02,.061],[m,c,.061,.02]]){
   quad(b,'marTile',roof(x0,-rz,h0),roof(x0,rz,h0),roof(x1,rz,h1),roof(x1,-rz,h1),tint);
   quad(b,'marTile',roof(x1,rz,-.04),roof(x1,rz,h1),roof(x0,rz,h0),roof(x0,rz,-.04),tint*.84);
  }
 }
}
function montcadaTower(b,f,heightAt){
 // ICV fixes the upper deck and the descending axis. 2023–24 ground
 // photos show an open four-post tower and a lower landing, not a screen.
 const halfW=.99,back=-.81,front=.81,landingIn=3.63,landingOut=4.47;
 const foot=(x,z)=>{const p=f.point(x,z);return heightAt(p.x,p.z);};
 const upper=foot(0,0)+2.46,lower=foot(0,4.0)+.52;
 const beam=(a,c,section=.12,tint=.84)=>squareTimber(b,f,'woodDark',a,c,section,tint);
 const frameAt=(x,z)=>{const p=f.point(x,z),axis=f.point(x,z+1);return frame(p.x,p.z,Math.atan2(axis.x-p.x,axis.z-p.z));};
 deck(b,f,upper,2*halfW,front-back);
 for(const x of[-halfW,halfW])for(const z of[back,front])beam([x,foot(x,z)-.06,z],[x,upper+1.12,z],.145,.84);
 const slats=(x0,z0,x1,z1,y,levels)=>{
  const a=f.point(x0,z0),c=f.point(x1,z1),dx=c.x-a.x,dz=c.z-a.z;
  for(let i=0;i<levels.length;i++)b.box('wood',(a.x+c.x)/2,y+levels[i],(a.z+c.z)/2,Math.hypot(dx,dz),.095,.055,Math.atan2(-dz,dx),.82+i*.034);
 };
 for(const x of[-halfW,halfW]){
  slats(x,back,x,front,upper,[.14,.36,.59,.82,1.02]);
  beam([x,upper-.25,back],[x,upper-.25,front],.16,.85);
  beam([x,upper-1.42,back],[x,upper-1.42,front],.12,.76);
 }
 slats(-halfW,back,halfW,back,upper,[.14,.36,.59,.82,1.02]);
 beam([-halfW,upper-1.42,back],[halfW,upper-1.42,back],.12,.76);
 // The stair/landing sill sits inside the open platform edge. The lower
 // step to the bank is hidden by reeds; leave it out, not a new walkable path.
 const stair=.55,n=10;
 for(const x of[-halfW,halfW]){
  const side=Math.sign(x)*stair;
  slats(Math.min(x,side),front,Math.max(x,side),front,upper,[.14,.36,.59,.82,1.02]);
 }
 const dz=(landingIn-front)/n;
 for(let i=0;i<n;i++){
  const t=(i+1)/(n+1),y=upper+t*(lower-upper);
  f.box(b,'wood',0,y-.045,front+(i+.5)*dz,2*stair,.09,dz-.023,.91+.08*Math.sin(i*1.7));
 }
 for(const x of[-stair,stair]){
  beam([x,upper-.18,front],[x,lower-.14,landingIn],.145,.86);
  beam([x,upper+.98,front],[x,lower+.91,landingIn],.086,.99);
  beam([x,upper+.55,front],[x,lower+.49,landingIn],.062,.99);
  beam([x,upper-.24,front],[x,upper+1.08,front],.11,.86);
 }
 deck(b,frameAt(0,(landingIn+landingOut)/2),lower,2*stair,landingOut-landingIn);
 for(const x of[-stair,stair]){
  for(const z of[landingIn,landingOut])beam([x,foot(x,z)-.06,z],[x,lower+1.02,z],.133,.83);
  slats(x,landingIn,x,landingOut,lower,[.30,.58,.87]);
 }
 // Small sign seen on the side post; do not make the old posted
 // capacity a current statement, or model the temporary 2024 cordon.
 f.box(b,'panelMap',halfW+.095,upper-1.13,front,.024,.37,.28,.97);
 f.box(b,'panelGold',halfW+.109,upper-.968,front,.014,.042,.28,.95);
}
function timberPlatform(b,item,project,heightAt,walkLevels,walks){const p=project(...item.coordinate),yaw=item.bearing*Math.PI/180,f=frame(p.x,p.z,yaw),base=walkLevels.get(item.id)??heightAt(p.x,p.z)+.46,ground=heightAt;
 if(item.type==='montcada-tower'){
  const deckCenter=project(...item.deckCoordinate);
  montcadaTower(b,frame(deckCenter.x,deckCenter.z,yaw),heightAt);
  return{point:new THREE.Vector3(p.x,base+.6,p.z),ground:base-.4};
 }
 if(item.type==='mar-hide'){
  const roof=project(...item.roofCoordinate);
  marHide(b,frame(roof.x,roof.z,yaw),heightAt);
  return{point:new THREE.Vector3(p.x,base+.9,p.z),ground:base};
 }
 if(item.type==='era-shelter'){
  // Retain the published stop; the roof centre is independently registered
  // just east/south of its OSM point, on the edge of the gravel apron.
  eraShelter(b,frame(p.x+1.45,p.z+.67,yaw),heightAt);
  return{point:new THREE.Vector3(p.x,base+.9,p.z),ground:base};
 }
 if(item.type==='fotges-hide'){
  fotgesHide(b,f,base);
  return{point:new THREE.Vector3(p.x,base+.9,p.z),ground:base};
 }
 if(item.type==='senillar-tower'){
  senillarTower(b,f,base,heightAt);
  return{point:new THREE.Vector3(p.x,base+.9,p.z),ground:base};
 }
 if(item.type==='estany-tower'){
  const walk=walks['1134646169'],a=walk.coordinates.at(-2),c=walk.coordinates.at(-1),fyaw=Math.atan2(c.x-a.x,c.z-a.z);
  const top=estanyTower(b,frame(c.x,c.z,fyaw),base,heightAt,walk.sideLandingM);
  return{point:new THREE.Vector3(p.x,base+2.85,p.z),ground:base,top};
 }
 if(item.type==='tower'){
  deck(b,f,base,3.4,3.0);deck(b,frame(f.point(-1.45,-2.4).x,f.point(-1.45,-2.4).z,yaw),base,4.1,1.8);rail(b,f,-1.7,-1.5,-1.7,1.5,base,ground);rail(b,f,1.7,-1.5,1.7,1.5,base,ground);rail(b,f,-1.7,1.5,1.7,1.5,base,ground);panel(b,f,base,0,.87);
  const top=base+2.05,xx=-2.6,zz=.35;deck(b,frame(...[f.point(xx,zz).x,f.point(xx,zz).z],yaw),top,1.8,1.8);
  for(const x of[xx-.9,xx+.9])for(const z of[zz-.9,zz+.9])b.beam('woodDark',f.p(x,heightAt(...[f.point(x,z).x,f.point(x,z).z])-.3,z),f.p(x,top+1.06,z),.085,.9,8);
  for(const z of[zz-.9,zz+.9]){b.beam('wood',f.p(xx-.9,top+1,z),f.p(xx+.9,top+1,z),.06);b.beam('woodDark',f.p(xx-.9,top+.5,z),f.p(xx+.9,top+.5,z),.045);}
  b.beam('wood',f.p(xx-.9,top+1,zz-.9),f.p(xx-.9,top+1,zz+.9),.06);
  const steps=11,startZ=-3.2,run=2.7;for(let i=0;i<steps;i++)f.box(b,'wood',xx,base+(i+1)*(top-base)/steps-.06,startZ+(i+.5)*run/steps,1.1,.12,run/steps+.018,.94);for(const side of[-1,1]){b.beam('woodDark',f.p(xx+side*.48,base-.15,startZ),f.p(xx+side*.48,top-.15,startZ+run),.085);b.beam('wood',f.p(xx+side*.57,base+1,startZ),f.p(xx+side*.57,top+1,startZ+run),.055);}
  return{point:new THREE.Vector3(p.x,top+.8,p.z),ground:base,top};
 }
 if(item.type==='screen'){screen(b,f,base-.4,4.4);panel(b,f,base-.4,3,0);return{point:new THREE.Vector3(p.x,base+.6,p.z),ground:base-.4};}
 deck(b,f,base,4.2,2.7);rail(b,f,-2.1,-1.35,-2.1,1.35,base,ground);rail(b,f,2.1,-1.35,2.1,1.35,base,ground);rail(b,f,-2.1,1.35,2.1,1.35,base,ground);if(item.type==='hide')screen(b,f,base,4.2);else panel(b,f,base,0,.84);
 return{point:new THREE.Vector3(p.x,base+.9,p.z),ground:base};
}
// Only the photographed double timber railing on the SE edge is resolved.
// A cartographic apron outline is not evidence of a kerb, or of a full fence.
function panoramaDetails(b,item,project,heightAt){
 if(!item.fence){
  const outline=clean(item.polygon,project),p=project(...item.coordinate),y=heightAt(p.x,p.z)+.10;
  for(let i=0;i<outline.length;i++){
   const a=outline[i],c=outline[(i+1)%outline.length];
   b.beam('stone',[a.x,heightAt(a.x,a.z)+.10,a.z],[c.x,heightAt(c.x,c.z)+.10,c.z],.12,.9,5);
  }
  panel(b,frame(p.x,p.z,.35),y);
  return;
 }
 const line=item.fence.map(c=>project(...c));
 const floor=p=>heightAt(p.x,p.z);
 const at=(p,h)=>[p.x,floor(p)+h,p.z];
 for(let i=1;i<line.length;i++){
  const a=line[i-1],c=line[i],divisions=Math.ceil(Math.hypot(c.x-a.x,c.z-a.z)/2.45);
  for(let j=0;j<=divisions;j++){
   if(j===0&&i!==1)continue;
   const f=j/divisions,p={x:a.x+(c.x-a.x)*f,z:a.z+(c.z-a.z)*f};
   b.beam('woodDark',at(p,-.12),at(p,1.02),.085,.84,8);
  }
  for(const [h,r,tint]of[[.88,.063,.95],[.42,.054,.78]])b.beam('wood',at(a,h),at(c,h),r,tint,8);
 }
 const p=project(...item.panelCoordinate),a=line[0],c=line[2],f=frame(p.x,p.z,Math.atan2(a.z-c.z,c.x-a.x)),y=floor(p);
 for(const x of[-.57,.57]){
  const foot=f.point(x,0);
  squareTimber(b,f,'woodDark',[x,floor(foot)-.08,0],[x,y+.96,0],.115,.88);
 }
 const h=z=>y+1+z*.37,point=(x,z,dy=0)=>f.p(x,h(z)+dy,z),w=.86,front=-.42,back=.42;
 const surface=(k,x0,z0,x1,z1,tint=1)=>quad(b,k,point(x0,z0),point(x0,z1),point(x1,z1),point(x1,z0),tint);
 surface('panelMap',-w,front,w,back-.105);
 surface('panelGold',-w,back-.105,w,back);
 for(const [x0,z0,x1,z1]of[[-w,front,-w,back],[-w,back,w,back],[w,back,w,front],[w,front,-w,front]]){
  quad(b,'woodDark',point(x0,z0),point(x1,z1),point(x1,z1,-.052),point(x0,z0,-.052),.86);
 }
}
// Only the mapped Gola crossing; the neighbouring gates, deck of the
// hydraulic works and any ability to walk through their enclosure are not modelled.
function golaCrossing(b,cs,width,heightAt){
 const [a,c]=cs,dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz),f=frame(a.x,a.z,Math.atan2(dx,dz));
 const north=heightAt(a.x,a.z),south=heightAt(c.x,c.z),half=width/2;
 const surface=(x,t)=>{
  const p=f.point(x,t*len),chord=north+(south-north)*t;
  return Math.max(chord,heightAt(p.x,p.z))+.025;
 };
 const p=(x,t,offset=0)=>f.p(x,surface(x,t)+offset,t*len);
 const strip=(key,x0,x1,t0,t1,dt=0)=>{
  const segments=Math.max(1,Math.ceil((t1-t0)*len/1.1));
  for(let i=0;i<segments;i++){
   const u=t0+(t1-t0)*i/segments,v=t0+(t1-t0)*(i+1)/segments;
   quad(b,key,p(x0,u,dt),p(x0,v,dt),p(x1,v,dt),p(x1,u,dt),.92+.045*Math.sin(i*2.9));
  }
 };
 strip('golaConcrete',-half,0,0,1);strip('golaConcrete',0,half,0,1);
 strip('golaPatch',.02,half-.13,.31,.52,.008);
 const curb0=half-.12,curb1=half+.105,fenceX=(curb0+curb1)/2;
 strip('golaConcrete',curb0,curb1,.04,1,.16);
 for(const x of[curb0,curb1])for(let i=0;i<12;i++){
  const u=.04+.96*i/12,v=.04+.96*(i+1)/12;
  quad(b,'golaConcrete',p(x,u,-.11),p(x,v,-.11),p(x,v,.16),p(x,u,.16),.88);
 }
 for(let i=0;i<=7;i++){
  const t=.04+.96*i/7;
  b.beam('golaSteel',p(fenceX,t,.135),p(fenceX,t,1.30),.032,.87,6);
 }
 for(let i=0;i<7;i++){
  const a=.04+.96*i/7,c=.04+.96*(i+1)/7;
  for(const h of[.22,1.23])b.beam('golaSteel',p(fenceX,a,h),p(fenceX,c,h),.012,.85,5);
  // Sparse oblique wires suggest the photographed mesh without imitating
  // the exact grid or extending the enclosure beyond the walkway.
  for(const orientation of[-1,1])for(let j=0;j<7;j++){
   const t=a+j*(c-a)/7,e=Math.min(c,t+.43/len);
   const h0=orientation>0?.23:1.21,h1=h0+orientation*.98*(e-t)/(.43/len);
   b.beam('golaSteel',p(fenceX,t,h0),p(fenceX,e,h1),.006,.77,4);
  }
 }
 return{coordinates:cs,base:north+.025,length:len};
}
function boardwalk(b,item,project,heightAt){
 const cs=item.coordinates.map(c=>project(...c)),w=item.width;
 if(item.edgeProfile?.kind==='gola-mineral-crossing'&&cs.length===2)return golaCrossing(b,cs,w,heightAt);
 const base=Math.max(...cs.map(p=>heightAt(p.x,p.z)))+.46,edges=[],lowCurbsThrough=item.edgeProfile?.kind==='low-timber-curb'?item.edgeProfile.throughVertex:0;let length=0;
 // A shared miter at every mapped vertex keeps both deck and rails continuous.
 for(let i=0;i<cs.length;i++){const p=cs[i],prev=cs[Math.max(0,i-1)],next=cs[Math.min(cs.length-1,i+1)];let ax=p.x-prev.x,az=p.z-prev.z,bx=next.x-p.x,bz=next.z-p.z;const al=Math.hypot(ax,az),bl=Math.hypot(bx,bz);if(al){ax/=al;az/=al;}else{ax=bx/bl;az=bz/bl;}if(bl){bx/=bl;bz/=bl;}else{bx=ax;bz=az;}let nx=-az-bz,nz=ax+bx;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;const half=w/2/Math.max(.3,nx*(-bz)+nz*bx);edges.push({left:{x:p.x+nx*half,z:p.z+nz*half},right:{x:p.x-nx*half,z:p.z-nz*half}});}
 const mix=(a,c,t)=>({x:a.x+(c.x-a.x)*t,z:a.z+(c.z-a.z)*t});
 const solid=(p,tint)=>{const hi=p.map(v=>[v.x,base,v.z]),lo=p.map(v=>[v.x,base-.11,v.z]);quad(b,'wood',hi[0],hi[1],hi[2],hi[3],tint);quad(b,'wood',lo[3],lo[2],lo[1],lo[0],tint*.85);for(let j=0;j<4;j++)quad(b,'wood',lo[j],lo[(j+1)%4],hi[(j+1)%4],hi[j],tint*.92);};
 for(let i=1;i<cs.length;i++){const a=cs[i-1],c=cs[i],len=Math.hypot(c.x-a.x,c.z-a.z);if(len<.05)continue;length+=len;const before=edges[i-1],after=edges[i],steps=Math.ceil(len/.19),lowCurbs=i<=lowCurbsThrough;
  for(let j=0;j<steps;j++){const t0=(j+.027)/steps,t1=(j+.973)/steps;solid([mix(before.left,after.left,t0),mix(before.left,after.left,t1),mix(before.right,after.right,t1),mix(before.right,after.right,t0)],.89+.10*Math.sin(j*1.7+i));}
  for(const side of['left','right']){
   const aa=before[side],cc=after[side],fullRailLength=Math.hypot(cc.x-aa.x,cc.z-aa.z);
   const opening=side==='right'&&i===cs.length-1?(item.sideLandingM??0):0;
   const railLength=Math.max(.01,fullRailLength-opening),stop=opening?mix(aa,cc,railLength/fullRailLength):cc,count=Math.ceil(fullRailLength/1.55);
   for(let j=i===1||i===lowCurbsThrough+1?0:1;j<=count;j++){
    if(lowCurbs&&i===lowCurbsThrough&&i<cs.length-1&&j===count)continue;
    if(opening&&j<count&&j*fullRailLength/count>=railLength-.18)continue;
    const p=opening&&j===count?stop:mix(aa,cc,j/count);
    b.beam('woodDark',[p.x,Math.min(base-.26,heightAt(p.x,p.z)-.3),p.z],[p.x,base+(lowCurbs?-.11:1.06),p.z],.065,.88,8);
    if(!lowCurbs)for(const yy of[base+.35,base+.95])b.box('fastener',p.x,yy,p.z,.016,.034,.14,0,.8);
   }
   if(lowCurbs){
    // The photographed saladar crossing has low timber stops. Share the same
    // miters as its existing deck; the 6 × 12 cm section is an approximation.
    const at=mix(aa,a,.12/w),ct=mix(cc,c,.12/w),upper=base+.12;
    const pt=(p,y)=>[p.x,y,p.z];
    const face=(p,q,r,s,tint)=>side==='left'?quad(b,'wood',p,q,r,s,tint):quad(b,'wood',s,r,q,p,tint);
    face(pt(aa,upper),pt(cc,upper),pt(ct,upper),pt(at,upper),.97);
    face(pt(aa,base),pt(cc,base),pt(cc,upper),pt(aa,upper),.84);
    face(pt(ct,base),pt(at,base),pt(at,upper),pt(ct,upper),.90);
    if(i===1)face(pt(at,base),pt(aa,base),pt(aa,upper),pt(at,upper),.88);
    if(i===Math.min(cs.length-1,lowCurbsThrough))face(pt(cc,base),pt(ct,base),pt(ct,upper),pt(cc,upper),.88);
   }else{
    for(const [offset,r,key]of[[1,.052,'wood'],[.48,.037,'woodDark']])b.beam(key,[aa.x,base+offset,aa.z],[stop.x,base+offset,stop.z],r);
   }
   const ba=mix(a,aa,.66),bc=mix(c,cc,.66);
   b.beam('woodDark',[ba.x,base-.2,ba.z],[bc.x,base-.2,bc.z],.10,.9,6);
  }
 }
 return{coordinates:cs,base,length,sideLandingM:item.sideLandingM};
}
function template(kind){const b=new Batch(),rnd=random(kind==='reed'?7:kind==='rush'?14:21),p=[];
 if(kind==='reed')for(let i=0;i<5;i++){const a=rnd()*TAU,x=Math.cos(a)*rnd()*.5,z=Math.sin(a)*rnd()*.5,h=.8+rnd()*.7,lean=(rnd()-.5)*.18;b.beam('reed',[x,0,z],[x+lean,h,z],.012,.78+rnd()*.2,3);for(let k=0;k<3;k++){const yy=h*(.28+k*.2),dir=a+k*2.2,tip=[x+Math.cos(dir)*(.25+rnd()*.16),yy+.12,z+Math.sin(dir)*.33];b.raw('reed',[x-.015,yy,z,x+.015,yy,z,...tip],.95);}const g=new THREE.ConeGeometry(.055,.30,4);b.add('reedHead',g,new THREE.Matrix4().makeTranslation(x+lean,h+.12,z),.95);g.dispose();}
 if(kind==='cattail')for(let i=0;i<4;i++){const a=rnd()*TAU,x=Math.cos(a)*rnd()*.4,z=Math.sin(a)*rnd()*.4,h=1.0+rnd()*.55;b.beam('rush',[x,0,z],[x,h+.24,z],.015,.9,4);b.beam('cattail',[x,h-.05,z],[x,h+.21,z],.042,.9,7);for(let k=0;k<3;k++){const aa=a+k*2.1,tip=[x+Math.cos(aa)*.35,h*.83,z+Math.sin(aa)*.35];b.raw('rush',[x-.028,0,z,x+.028,0,z,...tip],.88);}}
 if(kind==='rush')for(let i=0;i<9;i++){const a=rnd()*TAU,r=.12+rnd()*.38,h=.28+rnd()*.58;const x=Math.cos(a)*r,z=Math.sin(a)*r;b.raw('rush',[0,0,0,x-.025,h*.5,z,x,h,z,x,h,z,x+.025,h*.5,z,0,0,0],.78+rnd()*.22);}
 if(kind==='salt')for(let i=0;i<5;i++){const a=rnd()*TAU,r=rnd()*.43,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.22+rnd()*.25;b.beam('salt',[x,0,z],[x,h*1.25,z],.016,.88,3);for(let k=0;k<2;k++){const aa=a+k*2.2,yy=h*(.38+k*.30),tx=x+Math.cos(aa)*.19,tz=z+Math.sin(aa)*.19;b.raw('salt',[x-.022,yy,z,x+.022,yy,z,tx,h*.94,tz,x,yy,z-.022,x,yy,z+.022,tx,h*.94,tz],.84+rnd()*.12);}const g=new THREE.IcosahedronGeometry(1,0);b.add('salt',g,new THREE.Matrix4().compose(new THREE.Vector3(x,h*1.22,z),new THREE.Quaternion(),new THREE.Vector3(.12,h*.29,.12)),.83+rnd()*.18);g.dispose();}
 return b.finish('Plantilla '+kind);
}
function meshInstances(templateGroup,points,name){const group=new THREE.Group();group.name=name;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();for(const src of templateGroup.children){const mesh=new THREE.InstancedMesh(src.geometry,src.material,points.length);mesh.name=name+' · '+src.name;points.forEach((p,i)=>{q.setFromAxisAngle(new THREE.Vector3(0,1,0),p.r);m.compose(new THREE.Vector3(p.x,p.y,p.z),q,new THREE.Vector3(p.s,p.h,p.s));mesh.setMatrixAt(i,m);c.setRGB(p.tint,p.tint,p.tint);mesh.setColorAt(i,c);});mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();group.add(mesh);}return group;}
function spatialIndex(items,size=40){const cells=new Map();for(const item of items){const b=item.box;for(let x=Math.floor(b.minX/size);x<=Math.floor(b.maxX/size);x++)for(let z=Math.floor(b.minZ/size);z<=Math.floor(b.maxZ/size);z++){const key=x+','+z;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(item);}}return(x,z)=>cells.get(Math.floor(x/size)+','+Math.floor(z/size))||[];}

function fraresPorch(court,heightAt,siteGround){
 // The oblique field photo shows a single, lower tiled wing on each of
 // the two linked inner fronts. Leave the centre and the SW entry open.
 const b=new Batch(),width=1.68;
 const mid=court.reduce((sum,p)=>({x:sum.x+p.x/court.length,z:sum.z+p.z/court.length}),{x:0,z:0});
 const edgeNormal=(a,c)=>{
  const dx=c.x-a.x,dz=c.z-a.z,length=Math.hypot(dx,dz),sign=Math.sign(-dz*(mid.x-a.x)+dx*(mid.z-a.z));
  return{x:-dz/length*sign,z:dx/length*sign};
 };
 const n0=edgeNormal(court[0],court[1]),n1=edgeNormal(court[1],court[2]);
 const bisector={x:n0.x+n1.x,z:n0.z+n1.z},factor=width/(bisector.x*n0.x+bisector.z*n0.z);
 const outer=[{x:court[0].x+n0.x*width,z:court[0].z+n0.z*width},
  {x:court[1].x+bisector.x*factor,z:court[1].z+bisector.z*factor},
  {x:court[2].x+n1.x*width,z:court[2].z+n1.z*width}];
 const pt=(p,y)=>[p.x,y,p.z],mix=(a,c,t)=>({x:a.x+(c.x-a.x)*t,z:a.z+(c.z-a.z)*t});
 const ridge=siteGround+3.26,eave=siteGround+2.55;
 const beam=(a,c,section=.10)=>squareTimber(b,frame(0,0,0),'porchBeam',a,c,section,.95);
 for(let j=0;j<2;j++){
  const a=court[j],c=court[j+1],f=outer[j],g=outer[j+1];
  // Courses are bands on the real roof plane, not an image pasted onto it.
  for(let k=0;k<8;k++){
   const t=k/8,u=(k+1)/8,p=mix(a,f,t),q=mix(c,g,t),r=mix(c,g,u),s=mix(a,f,u);
   quad(b,'porchTile',pt(p,ridge+(eave-ridge)*t),pt(q,ridge+(eave-ridge)*t),pt(r,ridge+(eave-ridge)*u),pt(s,ridge+(eave-ridge)*u),.94+.08*Math.sin(k*1.6));
  }
  quad(b,'porchTile',pt(f,eave-.07),pt(g,eave-.07),pt(c,ridge-.07),pt(a,ridge-.07),.74);
  quad(b,'porchTile',pt(f,eave),pt(g,eave),pt(g,eave-.07),pt(f,eave-.07),.76);
  const [outside,inside,top]=j===0?[f,a,ridge]:[g,c,ridge];
  quad(b,'porchTile',pt(outside,eave-.07),pt(inside,top-.07),pt(inside,top),pt(outside,eave),.79);
  beam(pt(f,eave-.14),pt(g,eave-.14),.15);
  const count=Math.ceil(Math.hypot(g.x-f.x,g.z-f.z)/2.95);
  for(let k=j===0?0:1;k<=count;k++){
   const p=mix(f,g,k/count),foot=heightAt(p.x,p.z)-.04;
   beam(pt(p,foot),pt(p,eave-.11),.153);
  }
 }
 return b.finish('Alqueria dels Frares · porche del patio');
}

function fraresWithoutFace(geometry,anchor,a,c){
 // Excise only the two vertical triangles on the surveyed interior front;
 // the existing roof, exterior faces, and adjacent wings remain identical.
 const dx=c.x-a.x,dz=c.z-a.z,length=Math.hypot(dx,dz),position=geometry.attributes.position;
 const isOnFront=i=>Math.abs(((position.getX(i)+anchor.x-a.x)*dz-(position.getZ(i)+anchor.z-a.z)*dx)/length)<.0008;
 const shape=new THREE.BufferGeometry(),attrs=Object.entries(geometry.attributes),values=attrs.map(()=>[]);
 let count=0;
 for(const row of geometry.groups){
  const start=count;
  for(let i=row.start;i<row.start+row.count;i+=3){
   if(row.materialIndex===1&&isOnFront(i)&&isOnFront(i+1)&&isOnFront(i+2))continue;
   for(let p=0;p<3;p++)for(let j=0;j<attrs.length;j++){
    const source=attrs[j][1];for(let k=0;k<source.itemSize;k++)values[j].push(source.array[(i+p)*source.itemSize+k]);
   }
   count+=3;
  }
  if(count>start)shape.addGroup(start,count-start,row.materialIndex);
 }
 for(let j=0;j<attrs.length;j++)shape.setAttribute(attrs[j][0],new THREE.Float32BufferAttribute(values[j],attrs[j][1].itemSize));
 geometry.dispose();return shape;
}
function fraresInnerFront(court,windows,floor,siteGround,top){
 const [a,c]=court,dx=c.x-a.x,dz=c.z-a.z,length=Math.hypot(dx,dz);
 const sign=Math.sign(-dz*(court[2].x-a.x)+dx*(court[2].z-a.z));
 const nx=-dz/length*sign,nz=dx/length*sign;
 const frame=(u,y,depth=0)=>[a.x+u*dx/length+depth*nx,y,a.z+u*dz/length+depth*nz];
 const rect=(path,x0,y0,x1,y1)=>{path.moveTo(x0,y0);path.lineTo(x1,y0);path.lineTo(x1,y1);path.lineTo(x0,y1);path.closePath();return path;};
 const main=rect(new THREE.Shape(),0,floor,length,top),b=new Batch(),depth=.105;
 const q=(key,u,v,w,x,y0,y1,y2,y3,z0=0,z1=0,z2=0,z3=0,tint=1)=>quad(b,key,frame(u,y0,z0),frame(v,y1,z1),frame(w,y2,z2),frame(x,y3,z3),tint);
 for(const opening of windows){
  const x0=length*(opening.along-opening.fraction/2),x1=length*(opening.along+opening.fraction/2),y0=siteGround+opening.low,y1=siteGround+opening.high;
  main.holes.push(rect(new THREE.Path(),x0,y0,x1,y1));
  q('woodDark',x0,x0,x0,x0,y0,y1,y1,y0,0,0,-depth,-depth,1.08);
  q('woodDark',x1,x1,x1,x1,y0,y1,y1,y0,-depth,-depth,0,0,1.08);
  q('woodDark',x0,x1,x1,x0,y0,y0,y0,y0,-depth,-depth,0,0,.92);
  q('woodDark',x0,x1,x1,x0,y1,y1,y1,y1,0,0,-depth,-depth,.95);
  q('fastener',x0,x1,x1,x0,y0,y0,y1,y1,-depth,-depth,-depth,-depth,.51);
  for(let i=1;i<opening.lights;i++){
   const x=x0+(x1-x0)*i/opening.lights;
   q('woodDark',x-.028,x+.028,x+.028,x-.028,y0,y0,y1,y1,-.068,-.068,-.068,-.068,1.03);
  }
 }
 const g=new THREE.ShapeGeometry(main),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setXYZ(i,...frame(p.getX(i),p.getY(i)));
 g.computeVertexNormals();
 const facade=new THREE.Mesh(g,mat('#d6c6a9',false));facade.castShadow=true;facade.receiveShadow=true;
 facade.name='Alqueria dels Frares · frente interior NE';
 const group=b.finish('Alqueria dels Frares · vanos NE');group.add(facade);return group;
}

// Exterior finish only: between the documented threshold and the existing
// footway edge. The photographed joints are not individually located.
function fraresPavedContact(vertex,heightAt,span,cfg){
 const [length,n0,n1]=[cfg.lengthM,cfg.edgeAtCornerM,cfg.edgeAtEndM];
 if(![length,n0,n1].every(Number.isFinite)||length<3||length>6||length>span||Math.min(n0,n1)<1.5||Math.max(n0,n1)>3)return null;
 const geometry=new THREE.BufferGeometry(),positions=[],uv=[],index=[],rows=5,cols=10;
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows,n=.006+((n0+(n1-n0)*u)-.006)*v,p=vertex(length*u,0,n);
  p[1]=heightAt(p[0],p[2])+.018;
  positions.push(...p);uv.push(u,v);
  if(i<cols&&j<rows){
   const a=j*(cols+1)+i,b=a+cols+1;
   index.push(a,a+1,b,b,a+1,b+1);
  }
 }
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geometry.setIndex(index);geometry.computeVertexNormals();
 const w=256,h=128,rgba=new Uint8Array(w*h*4);
 const rand=(x,y,n)=>{
  let k=Math.imul(x+95,374761393)^Math.imul(y+64,668265263)^Math.imul(n+33,1274126177);
  k=Math.imul(k^(k>>>13),1274126177);
  return ((k^(k>>>16))>>>0)/4294967296;
 };
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5)/w,x=u*length/.148,y=((j+.5)/h)*2.44/.126,ix=Math.floor(x),iy=Math.floor(y);
  let nearest=Infinity,second=Infinity,seed=0,tone=0;
  for(let cy=iy-1;cy<=iy+1;cy++)for(let cx=ix-1;cx<=ix+1;cx++){
   const dx=x-(cx+.5+(rand(cx,cy,0)-.5)*.62),dy=y-(cy+.5+(rand(cx,cy,1)-.5)*.62),d=dx*dx+dy*dy;
   if(d<nearest){second=nearest;nearest=d;seed=rand(cx,cy,2);tone=rand(cx,cy,3);}
   else if(d<second)second=d;
  }
  const edge=THREE.MathUtils.smoothstep(second-nearest,.09,.38);
  const relief=1-Math.min(1,nearest*.69),light=(rand(i,j,7)-.5)*13;
  const shade=121+(seed-.5)*53+relief*16+light,warm=Math.max(0,tone-.58)*20;
  const constant=[127,119,108],stone=[shade+warm+7,shade+warm*.3,shade-warm*.5-5];
  const k=(j*w+i)*4;
  for(let c=0;c<3;c++)rgba[k+c]=Math.round(THREE.MathUtils.lerp(constant[c],stone[c],edge));
  // Do not turn the undocumented lateral extent into a physical joint.
  rgba[k+3]=255*(1-THREE.MathUtils.smoothstep(u*length,length-.34,length));
 }
 const map=new THREE.DataTexture(rgba,w,h,THREE.RGBAFormat);
 map.name='Alqueria dels Frares · variación de canto y junta';map.colorSpace=THREE.SRGBColorSpace;
 map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
 const material=new THREE.MeshStandardMaterial({map,roughness:.96,transparent:true,opacity:1,depthWrite:false,alphaTest:.02});
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Alqueria dels Frares · acabado a pie de puerta SW';
 mesh.receiveShadow=true;return mesh;
}

// Entrance on the high SW gable, identifiable both in the CEACV overview
// and close photograph. Relative openings are interpreted, not surveyed.
function fraresSouthwestEntry(a,c,split,floor,roof,entry,heightAt,wallMaterial){
 const dx=c.x-a.x,dz=c.z-a.z,length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length;
 // The documented SW end faces the approach, away from the courtyard.
 const nx=uz,nz=-ux;
 const vertex=(x,y,n=0)=>[a.x+x*ux+nx*n,y,a.z+x*uz+nz*n];
 const yaw=Math.atan2(-uz,ux),b=new Batch();
 const face=(material,x,y,u,v,n,tint=1)=>quad(b,material,vertex(x,y,n),vertex(u,y,n),vertex(u,v,n),vertex(x,v,n),tint);
 const box=(key,x,y,n,w,h,d,tint=1)=>b.box(key,...vertex(x,y,n),w,h,d,yaw,tint);
 const lower=vertex(entry.along,0);
 const grade=heightAt(lower[0],lower[2]),openingBase=grade+.025;
 const eave=roof({x:lower[0],z:lower[2]})-.10;
 const span=eave-grade;
 const wall=new THREE.Shape();
 wall.moveTo(0,floor);wall.lineTo(length,floor);wall.lineTo(length,roof(c));
 if(split)wall.lineTo(Math.hypot(split.x-a.x,split.z-a.z),roof(split));
 wall.lineTo(0,roof(a));wall.closePath();
 const hole=(x0,y0,x1,y1)=>{const p=new THREE.Path();p.moveTo(x0,y0);p.lineTo(x1,y0);p.lineTo(x1,y1);p.lineTo(x0,y1);p.closePath();wall.holes.push(p);};
 const openings=entry.openings.map(({width,low,high})=>({
  x0:entry.along-width/2,x1:entry.along+width/2,y0:low===0?openingBase:grade+span*low,y1:grade+span*high}));
 const recess=(opening,depth)=>{const {x0,x1,y0,y1}=opening;hole(x0,y0,x1,y1);
  quad(b,'stone',vertex(x0,y0),vertex(x0,y1),vertex(x0,y1,-depth),vertex(x0,y0,-depth),.86);
  quad(b,'stone',vertex(x1,y0),vertex(x1,y0,-depth),vertex(x1,y1,-depth),vertex(x1,y1),.82);
  quad(b,'stone',vertex(x0,y0),vertex(x0,y0,-depth),vertex(x1,y0,-depth),vertex(x1,y0),.88);
  quad(b,'stone',vertex(x0,y1),vertex(x1,y1),vertex(x1,y1,-depth),vertex(x0,y1,-depth),.72);
  face('fastener',x0,y0,x1,y1,-depth,.56);
 };
 const brick='#a66e51',wood='woodDark',tile='marTile';
 const [portal,barred,upper]=openings;
 // Distinct brick reveal around the lower, closed entrance. The dark plane
 // inside is a proxy for the photographed doors, not an interactive portal.
 recess(portal,.23);recess(barred,.29);recess(upper,.19);
 const brickSide=(x)=>{const n=Math.ceil((portal.y1-portal.y0)/.17),h=(portal.y1-portal.y0)/n;
  for(let i=0;i<n;i++)box(brick,x,portal.y0+(i+.5)*h,.033,.146,h-.013,.066,.88+.14*Math.sin(i*1.7)**2);};
 for(const x of[portal.x0-.073,portal.x1+.073])brickSide(x);
 for(let i=0,n=12;i<n;i++){const w=(portal.x1-portal.x0+.292)/n;box(brick,portal.x0-.146+(i+.5)*w,portal.y1+.071,.032,w-.013,.14,.065,.88+.11*Math.sin(i)**2);}
 box(wood,entry.along,(portal.y0+portal.y1)/2,-.196,.044,portal.y1-portal.y0,.035,.97);
 // Recessed upper frame and distinct iron bars on the larger window.
 for(const x of[upper.x0+.045,upper.x1-.045])box(wood,x,(upper.y0+upper.y1)/2,-.127,.091,upper.y1-upper.y0,.047,.97);
 for(const y of[upper.y0+.047,upper.y1-.047])box(wood,entry.along,y,-.128,upper.x1-upper.x0,.09,.05,.96);
 box(wood,entry.along,(upper.y0+upper.y1)/2,-.122,.048,upper.y1-upper.y0,.044,.96);
 for(const x of[barred.x0+.047,barred.x1-.047])box(wood,x,(barred.y0+barred.y1)/2,-.19,.084,barred.y1-barred.y0,.052,.96);
 const grilleSpan=barred.x1-barred.x0;
 for(let i=0;i<5;i++)box('fastener',barred.x0+grilleSpan*(i+1)/6,(barred.y0+barred.y1)/2,.125,.027,barred.y1-barred.y0+.04,.035,.88);
 for(const y of[barred.y0+.08,(barred.y0+barred.y1)/2,barred.y1-.05])box('fastener',entry.along,y,.121,grilleSpan+.18,.027,.037,.89);
 box(brick,entry.along,barred.y0-.044,.10,grilleSpan+.25,.10,.26,1);
 // Shallow tejaroz only over the barred opening, as shown on the guide.
 const width=grilleSpan+.34,lip=.39,top=barred.y1+.15,tiles=9;
 box(wood,entry.along,top-.134,.135,width,.08,.26,.97);
 for(let i=0;i<tiles;i++){
  const u=entry.along-width/2+width*i/tiles,v=u+width/tiles,m=(u+v)/2;
  for(const [a,c,y0,y1]of[[u,m,.008,.049],[m,v,.049,.008]])
   quad(b,tile,vertex(a,top+y0,.02),vertex(a,top+y0-.128,lip),vertex(c,top+y1-.128,lip),vertex(c,top+y1,.02),.86+.11*Math.sin(i*3)**2);
 }
 // The historic ceramic sundial is represented by its frame, field and
 // projecting needle. Printed numerals, crests and signs are not copied.
 const dial=entry.dial,dialY=grade+span*dial.level,dialFace='#dccdb8';
 box(brick,dial.along,dialY,.029,dial.width+.08,dial.height+.08,.052,.84);
 box(dialFace,dial.along,dialY,.061,dial.width,dial.height,.025,1.04);
 b.beam('fastener',vertex(dial.along,dialY+.11,.071),vertex(dial.along-.055,dialY+.007,.195),.016,1,6);
 const g=new THREE.ShapeGeometry(wall),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setXYZ(i,...vertex(p.getX(i),p.getY(i)));
 g.computeVertexNormals();
 const wallMesh=new THREE.Mesh(g,wallMaterial);
 wallMesh.castShadow=true;wallMesh.receiveShadow=true;wallMesh.name='Alqueria dels Frares · testero suroeste';
 const group=b.finish('Alqueria dels Frares · acceso SW');group.add(wallMesh);
 if(entry.baseTrim){
  const cfg=entry.baseTrim,plinth=new Batch();
  const base=(u,n)=>{const p=vertex(u,0,n);return heightAt(p[0],p[2]);};
  const height=Math.min(cfg.maxHeight,(portal.y1-portal.y0)*cfg.heightToPortal);
  // Both independent views show the break at the door. Only the corner-
  // side run has a documented physical end; fade the other at the crop.
  const ranges=[[0,portal.x0-.150,0],[portal.x1+.150,portal.x1+.150+cfg.widthFromLeftJamb,cfg.fadeM]];
  const depth=cfg.relief,plaster='#b09c81',coping='#a37d64';
  for(const [u,v,fade] of ranges){
   if(!(u>=0&&v<=length&&v>u+fade+.20&&height>.18))continue;
   const breaks=fade?[u,(u+v-fade)/2,v-fade,v]:[u,(u+v)/2,v];
   const level=Math.min(grade+height,...breaks.map(x=>base(x,depth)+.448));
   for(let i=1;i<breaks.length;i++){
    const a=breaks[i-1],z=breaks[i],isTail=fade&&i===breaks.length-1;
    const endDepth=isTail ? .003 : depth,footA=Math.max(floor,base(a,depth)-.028),footZ=Math.max(floor,base(z,endDepth)-.028);
    const topZ=isTail?Math.max(footZ+.028,level-.054):level;
    if(level<footA+.05||topZ<footZ+.026)continue;
    const n0=depth,n1=endDepth,cap=.026;
    quad(plinth,plaster,vertex(a,footA,n0),vertex(z,footZ,n1),vertex(z,topZ-cap,n1),vertex(a,level-cap,n0),isTail?1.13:1);
    quad(plinth,coping,vertex(a,level-cap,n0),vertex(z,topZ-cap,n1),vertex(z,topZ,n1),vertex(a,level,n0),isTail?1.09:1);
    quad(plinth,coping,vertex(a,level,n0),vertex(z,topZ,n1),vertex(z,topZ,0),vertex(a,level,0),1.01);
   }
   for(const [x,n,flip] of [[u,depth,false],[v,fade ? .003 : depth,true]]){
    const lower=Math.max(floor,base(x,n)-.028),top=fade&&flip?Math.max(lower+.028,level-.054):level;
    if(top<=lower)continue;
    const rect=[vertex(x,lower,0),vertex(x,lower,n),vertex(x,top,n),vertex(x,top,0)];
    if(flip)rect.reverse();quad(plinth,plaster,...rect,.89);
   }
  }
  group.add(plinth.finish('Alqueria dels Frares · zócalo de entrada SW'));
 }
 if(entry.pavedContact){
  const paving=fraresPavedContact(vertex,heightAt,length,entry.pavedContact);
  if(paving)group.add(paving);
 }
 return group;
}


// Seven closed upper recesses in the external SE wall. The two ends and
// the order/relative rhythm are seen in the March 2026 garden view;
// the separate 2016 close view shows shallow arches and the wall return.
// The depth and vertical placement below the proxy eave are illustrative.
function fraresHighOuterFront(p,q,roof,floor,enc,positions,backing) {
 const length=Math.hypot(q.x-p.x,q.z-p.z),top=roof(p);
 if(Math.abs(top-roof(q))>.001||length<23||length>27||top-floor<7)return false;
 const ux=(q.x-p.x)/length,uz=(q.z-p.z)/length;
 const vertex=(x,y,n=0)=>enc({x:p.x+x*ux+uz*n,z:p.z+x*uz-ux*n},y);
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const low=top-3.54, floorP=vertex(0,floor),floorQ=vertex(length,floor),highQ=vertex(length,top),highP=vertex(0,top);
 const f=(low-floor)/(top-floor),midP=mix(floorP,highP,f),midQ=mix(floorQ,highQ,f),midCross=mix(floorP,highQ,f);
 // Keep each lower face on its former plane and retain the original exterior
 // diagonal. The lower edge and both vertical contacts remain untouched.
 positions.push(...floorP,...floorQ,...midQ,...floorP,...midQ,...midCross,...floorP,...midCross,...midP);
 const holes=[],face=[new THREE.Vector2(0,low),new THREE.Vector2(length,low),
  new THREE.Vector2(length,top),new THREE.Vector2(0,top)];
 const centres=[.0958,.23025,.35126,.46992,.60269,.74521,.88269];
 for(let i=0;i<centres.length;i++){
  const x=(1-centres[i])*length,w=i<5?.79:.74,y=top-1.83,topWall=top-.65,rise=.092;
  const shape=[[-.5,0],[.5,0],[.5,topWall-y-rise],[.31,topWall-y-.036],[0,topWall-y],[-.31,topWall-y-.036],[-.5,topWall-y-rise]];
  holes.push(shape.reverse().map(([u,v])=>new THREE.Vector2(x+w*u,y+v)));
 }
 const openingDepth=-.17,draw=(a,b,c)=>positions.push(...a,...b,...c);
 const outerTris=THREE.ShapeUtils.triangulateShape(face,holes),outline=[...face,...holes.flat()];
 for(const tri of outerTris){
  const [a,b,c]=tri.map(i=>outline[i]);
  draw(...[a,b,c].map(v=>vertex(v.x,v.y)));
 }
 for(const ring of holes){
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],u=vertex(a.x,a.y),v=vertex(b.x,b.y);
   const p=vertex(a.x,a.y,openingDepth),q=vertex(b.x,b.y,openingDepth);
   draw(u,p,q);draw(u,q,v);
  }
  for(const tri of THREE.ShapeUtils.triangulateShape(ring,[])){
   const points=tri.map(i=>ring[i]).map(v=>vertex(v.x,v.y,openingDepth));
   backing.push(...points.flat());
  }
 }
 return true;
}

function fraresPitchedWing(outline,anchor,floor,ground,wing,materials,entry){
 // The ridge follows the long SE outer wall visible in the oblique image.
 // MDSnE gives the coarse highest band, not the pitch or the eaves.
 const a=outline[1],c=outline[2],dx=c.x-a.x,dz=c.z-a.z,length=Math.hypot(dx,dz);
 const span=p=>(-(p.x-a.x)*dz+(p.z-a.z)*dx)/length;
 const limits=outline.map(span),left=Math.min(...limits),right=Math.max(...limits),mid=(left+right)*.5;
 const eaves=wing.eavesProxy,peak=wing.proxyMaxHeight;
 const roof=p=>{
  const delta=span(p)-mid,normalized=Math.min(1,Math.abs(delta)/(delta>0?right-mid:mid-left));
  return ground+peak-(peak-eaves)*normalized;
 };
 const intersect=(p,q)=>{
  const u=(mid-span(p))/(span(q)-span(p));return{x:p.x+(q.x-p.x)*u,z:p.z+(q.z-p.z)*u};
 };
 const clip=side=>{
  const out=[];
  for(let i=0;i<outline.length;i++){
   const p=outline[i],q=outline[(i+1)%outline.length],insideP=side*(span(p)-mid)>=0,insideQ=side*(span(q)-mid)>=0;
   if(insideP)out.push(p);
   if(insideP!==insideQ)out.push(intersect(p,q));
  }
  return out;
 };
 const enc=(p,y)=>[p.x-anchor.x,y,p.z-anchor.z],positions=[],backing=[];
 for(const side of[-1,1]){
  const ring=clip(side),vectors=ring.map(p=>new THREE.Vector2(p.x-anchor.x,p.z-anchor.z));
  for(const tri of THREE.ShapeUtils.triangulateShape(vectors,[])){
   const [u,v,w]=tri.map(i=>ring[i]);
   const positiveY=(v.z-u.z)*(w.x-u.x)-(v.x-u.x)*(w.z-u.z)>0;
   const path=positiveY?[u,v,w]:[u,w,v];positions.push(...path.flatMap(p=>enc(p,roof(p))));
  }
 }
 const roofPoints=positions.length/3;
 const walls=(p,q)=>{
  const a=enc(p,floor),c=enc(q,floor),d=enc(q,roof(q)),e=enc(p,roof(p));
  positions.push(...a,...c,...d,...a,...d,...e);
 };
 for(let i=0;i<outline.length;i++){
  const p=outline[i],q=outline[(i+1)%outline.length];
  if(entry&&i===2)continue;
  if(i===1&&fraresHighOuterFront(p,q,roof,floor,enc,positions,backing))continue;
  if((span(p)-mid)*(span(q)-mid)<0){const split=intersect(p,q);walls(p,split);walls(split,q);}
  else walls(p,q);
 }
 const g=new THREE.BufferGeometry(),wallPoints=positions.length/3;
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions.concat(backing),3));
 g.computeVertexNormals();g.addGroup(0,roofPoints,0);g.addGroup(roofPoints,wallPoints-roofPoints,1);
 if(backing.length)g.addGroup(wallPoints,backing.length/3,2);
 const building=new THREE.Mesh(g,backing.length?[...materials,mat('#534238',false)]:materials);building.position.set(anchor.x,0,anchor.z);
 building.name='Alqueria dels Frares · se';building.castShadow=true;building.receiveShadow=true;
 if(entry){
  const [a,c]=outline.slice(2,4),cut=(span(a)-mid)*(span(c)-mid)<0?intersect(a,c):null;
  entry.group.add(fraresSouthwestEntry(a,c,cut,floor,roof,entry.data,entry.heightAt,materials[1]));
 }
 return building;
}

function fraresPatioWater(court,heightAt){
 // The CEACV guide locates the well near the SW end of the patio and
 // photographs the grate, pulley and two masonry basins. Positions and
 // dimensions are inferences from the plan and the photograph, not a survey.
 const b=new Batch(),[c0,,c2,c3]=court,dx=c2.x-c3.x,dz=c2.z-c3.z,length=Math.hypot(dx,dz);
 const sign=Math.sign(-dz*(c0.x-c3.x)+dx*(c0.z-c3.z));
 const x=c3.x+(2.05*dx-1.42*dz*sign)/length,z=c3.z+(2.05*dz+1.42*dx*sign)/length;
 const f=frame(x,z,Math.atan2(-dz,dx)),base=heightAt(x,z);
 const box=(key,x,y,z,w,h,d,tint=1)=>f.box(b,key,x,base+y,z,w,h,d,tint);
 const wall='stone',grate='fastener';
 const trough=(cx,cz,w,d,h)=>{
  const t=.112;
  box(wall,cx,.06,cz,w,.12,d,1.08);
  for(const z of[cz-d/2+t/2,cz+d/2-t/2])box(wall,cx,h/2,z,w,h,t,1.11);
  for(const x of[cx-w/2+t/2,cx+w/2-t/2])box(wall,x,h/2,cz,t,h,d-2*t,1.06);
 };
 // A low rectangular stone mouth is closed by the visible grille. There
 // is no representation of the unknown shaft, nor an underground access.
 trough(-.64,.07,1.01,.92,.52);
 box(grate,-.64,.511,.07,.80,.037,.68,.89);
 for(let u=-.98;u<-.26;u+=.116)box(grate,u,.548,.07,.024,.021,.63,1.09);
 for(let v=-.20;v<.35;v+=.126)box(grate,-.64,.552,v,.77,.018,.024,1.02);
 trough(.53,.08,1.24,.95,.45);
 trough(.48,-.82,1.14,.55,.42);
 // The raised pulley and visible rope are symbolic at visitor scale.
 const beam=(a,c,r,tint=1)=>b.beam(grate,f.p(a[0],base+a[1],a[2]),f.p(c[0],base+c[1],c[2]),r,tint,6);
 beam([-.97,.51,-.39],[-.97,1.54,-.39],.025,.94);
 beam([-.98,1.54,-.39],[-.57,1.64,.05],.022,.88);
 beam([-.57,1.64,.05],[-.57,1.48,.05],.049,1.02);
 b.beam('woodDark',f.p(-.57,base+1.49,.05),f.p(-.57,base+.61,.05),.009,1.14,5);
 const bucket=new THREE.CylinderGeometry(.076,.060,.12,9);
 b.add('#6f8890',bucket,new THREE.Matrix4().makeTranslation(...f.p(-.57,base+.61,.05)));bucket.dispose();
 return b.finish('Alqueria dels Frares · pozo y pilas del patio');
}

function fraresShell(survey,project,heightAt){
 // The CEACV guide and ICV 2025 independently confirm the open patio.
 // Separate proxy roof bands use the median heights read from the IGN 2.5 m
 // MDSnE. Eaves, pitches and room partitions are not inferred from that grid.
 const anchor=project(...survey.coordinate),outer=clean(survey.polygon,project),court=clean(survey.courtyard,project);
 const trace=(points,path)=>{
  const [a,...rest]=points;path.moveTo(a.x-anchor.x,anchor.z-a.z);
  for(const p of rest)path.lineTo(p.x-anchor.x,anchor.z-p.z);
  path.closePath();return path;
 };
 const floor=Math.min(...outer.map(p=>heightAt(p.x,p.z)))-.08,siteGround=heightAt(anchor.x,anchor.z);
 const group=new THREE.Group();group.name='Alqueria dels Frares · volumen con patio abierto';
 const materials=[mat('#ae906d',false),mat('#d6c6a9',false)];
 const body=(shape,proxyRoof,label)=>{
  let geometry=new THREE.ExtrudeGeometry(shape,{depth:proxyRoof-floor,bevelEnabled:false,steps:1});
  geometry.rotateX(-Math.PI/2);
  if(label==='ne'&&survey.neFront?.length)geometry=fraresWithoutFace(geometry,anchor,court[0],court[1]);
  const shell=new THREE.Mesh(geometry,materials);
  shell.position.set(anchor.x,floor,anchor.z);shell.name='Alqueria dels Frares · '+label;
  shell.castShadow=true;shell.receiveShadow=true;group.add(shell);
 };
 if(survey.wings?.length){
  for(const wing of survey.wings){
   const outline=clean(wing.outline,project);
   if(wing.id==='se'&&Number.isFinite(wing.eavesProxy)){
    const entry=survey.swEntry?{data:survey.swEntry,group,heightAt}:null;
    group.add(fraresPitchedWing(outline,anchor,floor,siteGround,wing,materials,entry));
   }
   else body(trace(outline,new THREE.Shape()),siteGround+wing.proxyMaxHeight,wing.id);
  }
  // Six ground-level samples corroborate the unroofed approach from the SW.
  // Keep the possible closing wall low and unlabeled; its exact height is not measured.
  const [a,b]=survey.courtWall.map(c=>project(...c)),dx=b.x-a.x,dz=b.z-a.z,scale=.12/Math.hypot(dx,dz);
  const q=(p,side)=>({x:p.x-side*dz*scale,z:p.z+side*dx*scale});
  body(trace([q(a,1),q(b,1),q(b,-1),q(a,-1)],new THREE.Shape()),siteGround+1.65,'cierre bajo del patio');
  if(survey.innerPorch===true)group.add(fraresPorch(court,heightAt,siteGround));
  if(survey.patioEquipment===true)group.add(fraresPatioWater(court,heightAt));
  if(survey.neFront?.length){
   const top=siteGround+survey.wings.find(w=>w.id==='ne').proxyMaxHeight;
   group.add(fraresInnerFront(court,survey.neFront,floor,siteGround,top));
  }
 }else{
  const shape=trace(outer,new THREE.Shape());shape.holes.push(trace(court,new THREE.Path()));
  body(shape,siteGround+7,'envolvente de referencia');
 }
 return group;
}

// Four times four visible beds in the Historical Garden, not four invented
// planting plans. Only surface colours are read from the 2025 orthophoto.
// Keep the mapped pathways and central circle clear; do not model plants by species.
function historicGarden(survey,project,heightAt,roads){
 const corners=survey.corners.map(c=>project(...c)),b=new Batch(),n=4,gap=.019;
 const at=(u,v)=>{const a=(1-u)*(1-v),e=u*(1-v),c=u*v,d=(1-u)*v;return{x:a*corners[0].x+e*corners[1].x+c*corners[2].x+d*corners[3].x,z:a*corners[0].z+e*corners[1].z+c*corners[2].z+d*corners[3].z};};
 const p=(u,v,h)=>{const q=at(u,v);return[q.x,heightAt(q.x,q.z)+h,q.z];};
 const keepRoundabout=clean(roads.find(road=>road.id===survey.centralRoundabout)?.coordinates||[],project);
 const v0=at(.5,.5),center=keepRoundabout.length?{
  x:keepRoundabout.reduce((a,b)=>a+b.x,0)/keepRoundabout.length,z:keepRoundabout.reduce((a,b)=>a+b.z,0)/keepRoundabout.length,
 }:v0;
 const radius=Math.max(4,...keepRoundabout.map(v=>Math.hypot(v.x-center.x,v.z-center.z)))+1.10;
 // Bevel the four adjacent inner corners, leaving the full mapped circle
 // plus a narrow margin. No extra path or central furnishing is inserted.
 const clip=(poly,h)=>{
  if(!h)return poly;
  const side=([u,v])=>{const p=at(u,v);return(p.x-center.x)*h[0]+(p.z-center.z)*h[1]-radius;},out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],c=poly[(i+1)%poly.length],s=side(a),t=side(c);
   if(s>=0)out.push(a);
   if((s>=0)!==(t>=0))out.push([a[0]+(c[0]-a[0])*s/(s-t),a[1]+(c[1]-a[1])*s/(s-t)]);
  }
  return out;
 };
 const patch=(key,x0,x1,z0,z1,h,nu,nv,seed,hole)=>{
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const u0=x0+(x1-x0)*i/nu,u1=x0+(x1-x0)*(i+1)/nu,v0=z0+(z1-z0)*j/nv,v1=z0+(z1-z0)*(j+1)/nv;
   const poly=clip([[u0,v0],[u0,v1],[u1,v1],[u1,v0]],hole).map(([u,v])=>p(u,v,h));
   for(let k=1;k+1<poly.length;k++)b.raw(key,[...poly[0],...poly[k],...poly[k+1]],.88+.09*Math.sin(seed+i*.77+j*1.72));
  }
 };
 const colors={e:'historicRows',v:'historicCover',s:'historicDry'};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u0=i/n+gap,u1=(i+1)/n-gap,v0=j/n+gap,v1=(j+1)/n-gap,seed=i*3.71+j*5.31;
  const point=at((u0+u1)/2,(v0+v1)/2),dx=point.x-center.x,dz=point.z-center.z,dist=Math.hypot(dx,dz);
  const hole=i>0&&i<3&&j>0&&j<3?[dx/dist,dz/dist]:null;
  patch('historicSoil',u0,u1,v0,v1,.06,7,7,seed,hole);
  survey.bands[j*n+i].split('').forEach((band,k)=>{
   const a=v0+(v1-v0)*(.12+k*.30),c=a+(v1-v0)*.20;
   patch(colors[band],u0+.012,u1-.012,a,c,.09,7,2,seed+k*.73,hole);
  });
 }
 return b.finish('Huerto Histórico del CEACV · parcelas superficiales');
}
export function createMarshLandscape({heightAt,project,records,data}){
 const record=records['marjal-moros'],s=record.survey,group=new THREE.Group(),currentGroup=new THREE.Group(),vegetation=new THREE.Group(),b=new Batch();group.name='Marjal dels Moros';currentGroup.name='Observatorios y pasarelas';vegetation.name='Comunidades vegetales de la marjal';group.add(currentGroup,vegetation);
 const wet=clean(s.wetland.outer,project),wetHoles=s.wetland.holes.map(h=>clean(h,project)),wb=ringBox(wet),water=s.water.map(w=>{const p=clean(w.outer,project);return{p,holes:(w.holes||[]).map(h=>clean(h,project)),box:ringBox(p)};}),saladar=clean(s.saladar.outer,project);
 const isWater=(x,z)=>water.some(w=>inBox(w.box,x,z)&&inside(w.p,x,z)&&!w.holes.some(h=>inside(h,x,z)));
 const roadSegments=[];for(const road of data.roads||[]){const p=road.coordinates.map(c=>project(...c));for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],margin=['path','footway','track'].includes(road.kind)?2.0:5;roadSegments.push({a,c,margin,box:{minX:Math.min(a.x,c.x)-margin,maxX:Math.max(a.x,c.x)+margin,minZ:Math.min(a.z,c.z)-margin,maxZ:Math.max(a.z,c.z)+margin}});}}
 const landExclusions=(data.landcover||[]).filter(v=>['industrial','construction','residential','farmland','orchard','garden','park'].includes(v.kind)&&v.coordinates?.length>=4).map(v=>{const p=clean(v.coordinates,project);return{p,box:ringBox(p)};}),landQuery=spatialIndex(landExclusions);
 const pathQuery=spatialIndex(roadSegments),buildings=(data.buildings||[]).filter(x=>x.coordinates?.length>=3).map(x=>{const p=clean(x.coordinates,project);return{p,box:ringBox(p)};}),buildingQuery=spatialIndex(buildings),walkLevels=new Map(),walks={};
 let markEstany=false;
 const singleEstany=s.boardwalks.filter(w=>w.id===ESTANY_WAY).length===1;
 for(const walk of s.boardwalks){
  const before=b.parts.get('wood')?.p.length||0;
  walks[walk.id]=boardwalk(b,walk,project,heightAt);
  if(walk.id===ESTANY_WAY){
   walkLevels.set('estany',walks[walk.id].base);
   markEstany=singleEstany&&isEstanyAuthoredBoardwalk(walk)&&(b.parts.get('wood')?.p.length||0)>before;
  }
 }
 const obs={};for(const item of s.observatories)obs[item.id]=timberPlatform(b,item,project,heightAt,walkLevels,walks);
 const pan=project(...s.panorama.coordinate),panBase=heightAt(pan.x,pan.z)+.10;panoramaDetails(b,s.panorama,project,heightAt);
 const carpentry=b.finish('Carpintería y detalles del humedal');
 // The existing worker format round-trips material.name. Keep the same
 // render batch, geometry, material parameters and ordinary mesh name.
 if(markEstany)carpentry.getObjectByName(ESTANY_WOOD_BATCH).material.name=ESTANY_BOARDWALK_MARK;
 currentGroup.add(carpentry);
 const senillar=s.observatories.find(o=>o.id==='senillar'&&o.type==='senillar-tower');
 if(senillar)currentGroup.add(senillarPlaqueRock(senillar,project,heightAt));
 if(s.ceacv.courtyard?.length>=4)currentGroup.add(fraresShell(s.ceacv,project,heightAt));
 if(s.ceacv.historicGarden?.corners?.length===4&&s.ceacv.historicGarden.bands?.length===16)currentGroup.add(historicGarden(s.ceacv.historicGarden,project,heightAt,data.roads||[]));
 const rnd=random(),points={reed:[],cattail:[],rush:[],salt:[]};let blockedWater=0,blockedRoad=0,blockedBuilding=0;const allObs=s.observatories.map(o=>project(...o.coordinate));
 const shape=data.terrainShape;const clear=(x,z)=>{
  if(shape&&((x-shape.cx)/(shape.rx-12))**2+((z-shape.cz)/(shape.rz-12))**2>=1)return false;
  if(!inBox(wb,x,z)||!inside(wet,x,z)||wetHoles.some(p=>inside(p,x,z)))return false;
  if(isWater(x,z)){blockedWater++;return false;}
  if(landQuery(x,z).some(v=>inBox(v.box,x,z)&&inside(v.p,x,z)))return false;
  if(pathQuery(x,z).some(v=>distanceSegment(x,z,v.a,v.c)<v.margin)){blockedRoad++;return false;}
  if(buildingQuery(x,z).some(v=>inBox(v.box,x,z,3)&&(inside(v.p,x,z)||v.p.some((a,i)=>distanceSegment(x,z,a,v.p[(i+1)%v.p.length])<3)))){blockedBuilding++;return false;}
  if(allObs.some(p=>Math.hypot(x-p.x,z-p.z)<6)||Math.hypot(x-pan.x,z-pan.z)<8)return false;
  return true;
 };
 const waterDistance=(x,z)=>{let min=Infinity;for(const w of water){if(!inBox(w.box,x,z,95))continue;for(let i=0;i<w.p.length;i++)min=Math.min(min,distanceSegment(x,z,w.p[i],w.p[(i+1)%w.p.length]));}return min;};
 const add=(type,x,z,scale=1)=>{const y=heightAt(x,z);if(y<-.15||y>10)return;points[type].push({x,y:y-.025,z,r:rnd()*TAU,s:(['reed','cattail'].includes(type)?1.6:type==='salt'?2.2:2.4)*(.7+rnd()*.6)*scale,h:(['reed','cattail'].includes(type)?1.3:type==='salt'?1.3:1.4)*(.7+rnd()*.6),tint:.78+rnd()*.27});};
 for(let z=wb.minZ;z<=wb.maxZ;z+=13)for(let x=wb.minX;x<=wb.maxX;x+=13){if(rnd()>.67)continue;const xx=x+(rnd()-.5)*10,zz=z+(rnd()-.5)*10;if(!clear(xx,zz))continue;const dist=waterDistance(xx,zz);const type=inside(saladar,xx,zz)?'salt':dist<20&&rnd()<.38?'cattail':dist<65?'reed':rnd()<.63?'rush':'salt';add(type,xx,zz);}
 // Extra tufts beside mapped walking surfaces make low viewpoints readable.
 for(const walk of Object.values(walks))for(let i=1;i<walk.coordinates.length;i++){const a=walk.coordinates[i-1],c=walk.coordinates[i],len=Math.hypot(c.x-a.x,c.z-a.z),nx=-(c.z-a.z)/len,nz=(c.x-a.x)/len;for(let d=1;d<len;d+=2.9)for(const side of[-1,1])for(const distance of[3.1,5.8,9.4]){const x=a.x+(c.x-a.x)*d/len+nx*side*(distance+rnd()),z=a.z+(c.z-a.z)*d/len+nz*side*(distance+rnd());if(clear(x,z))add(inside(saladar,x,z)?'salt':'reed',x,z,.65);}}
 for(const type of['reed','cattail','rush','salt'])vegetation.add(meshInstances(template(type),points[type],type==='reed'?'Carrizal':type==='cattail'?'Eneas de las orillas':type==='rush'?'Juncos y pradera húmeda':'Matorral de saladar'));
 const center=project(...record.coordinate),ceacv=project(...s.ceacv.coordinate),walk=walks['164647482'],near=walk.coordinates[Math.min(5,walk.coordinates.length-2)],toward=walk.coordinates[Math.min(6,walk.coordinates.length-1)],lookAhead=walk.coordinates[Math.min(7,walk.coordinates.length-1)],sal=project(-.25375,39.62395);
 const focuses={estany:{label:'L’Estany y su observatorio',point:obs.estany.point,offset:[24,14,27],note:'Observatorio abierto de madera, con un rellano conectado a la pasarela y una torre lateral de dos niveles. Alzado y peldaños aproximados.'},pasarela:{label:'Pasarela · a baja altura',point:new THREE.Vector3(lookAhead.x,walk.base+1.0,lookAhead.z),position:new THREE.Vector3(near.x+(toward.x-near.x)*.381,walk.base+1.65,near.z+(toward.z-near.z)*.381),target:new THREE.Vector3(lookAhead.x,walk.base+1.0,lookAhead.z),note:'En la curva del saladar se ven tablones y listones bajos, no barandillas altas. La visita virtual no confirma el estado ni la apertura de la pasarela.'},saladar:{label:'El saladar',point:new THREE.Vector3(sal.x,heightAt(sal.x,sal.z)+.45,sal.z),offset:[90,60,65],note:'Vegetación baja y tolerante a la sal. La distribución de las plantas es ilustrativa, apoyada en las comunidades documentadas.'},senillar:{label:'Observatori del Senillar',point:obs.senillar.point,offset:[25,16,28],note:'Atalaya de madera con escalera lateral y cubierta a dos aguas. Las alturas y las medidas menores son aproximadas.'},panoramica:{label:'Mirador panorámico',point:new THREE.Vector3(pan.x,panBase+1.5,pan.z),offset:[320,250,300],note:'Explanada y mesa inclinada ante una barandilla de madera de dos travesaños. Alturas aproximadas; la posición y el tramo visible están contrastados con fotografías.'},fotges:{label:'Observatori de les Fotges',point:obs.fotges.point,offset:[24,14,25],note:'Caseta de observación de madera con cubierta de un faldón, entrada lateral en el frente y pantallas de cañizo. Las alturas y el reparto interior son aproximados.'},era:{label:'Observatori de l’Era',point:obs.era.point,offset:[-4.8,5.5,-17.5],note:'Caseta elevada de madera junto a la explanada, con cubierta de un faldón, ranuras para observar aves y escalera frontal. Alturas aproximadas.'},ceacv:{label:'Alqueria dels Frares',point:new THREE.Vector3(ceacv.x,heightAt(ceacv.x,ceacv.z)+3,ceacv.z),offset:[82,55,85],note:'Sede del CEACV. Patio abierto con galerías, pozo protegido por rejilla y pilas. El conjunto hidráulico sólo se representa en superficie, con dimensiones aproximadas.'}};
 let triangles=0,meshes=0;group.traverse(o=>{if(!o.isMesh)return;meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);});
 const site={id:record.id,group,currentGroup,vegetation,point:new THREE.Vector3(center.x,heightAt(center.x,center.z)+1,center.z),views:{offset:[1500,1700,1450],closeOffset:[450,350,500]},focuses,patches:[],exclusions:[],excludedRoadIds:s.boardwalks.map(x=>x.id),stats:{meshes,triangles,plantClumps:Object.fromEntries(Object.entries(points).map(([k,v])=>[k,v.length])),boardwalkLengthM:Object.values(walks).reduce((a,v)=>a+v.length,0),mappedObservatories:s.observatories.length,waterPolygonsForVegetationMask:water.length,rejectedWaterPoints:blockedWater,rejectedRoadPoints:blockedRoad,rejectedBuildingPoints:blockedBuilding,interpretation:'Plant distributions and minor architecture are interpretative; no live wildlife observations.'}};
 return{group,sites:{[record.id]:site}};
}
