import * as T from '../assets/vendor/three.core.js';
import {streetBuilding} from './street-building.js';
import {pavingTexture} from './street-materials.js';
import {createPavingTessellator} from './conforming-paving.js';
import {insideRing} from './territory-coordinates.js';
import {halls,berths,edges,slabs,dockParts} from './puerto-darsena-data.js';
import {harbourFleet} from './puerto-flota.js';

// All berths use metres along the face (x) and positive z towards the water.
// Coordinates are reprojected per local frame so even a long pier meets the
// existing OSM edge in both renderers. No changes to the water or DGC data.
const hyp=Math.hypot,iron=0x46525b,glass=0x486573,zinc=0xd4d8d6,ochre=0xcda040;
export {dockParts};
function axes([x,z],[u,v]){
 const L=hyp(u-x,v-z),c=(u-x)/L,s=(v-z)/L;
 return {L,c,s,x,z,at:(a,b)=>[x+a*c-b*s,z+a*s+b*c],local:(a,b)=>[(a-x)*c+(b-z)*s,(b-z)*c-(a-x)*s]};
}
export const quayAxes=berths.map(([a,b])=>axes(a,b));
const origin=axes([0,0],[1,0]);
const quayNames=['Norte 1','Centro 1','Sur 1','Pesquero','Varadero','Dique pesquero'];
const inLot=(x,z)=>slabs.some(([o,...holes])=>insideRing(x,z,o)&&!holes.some(h=>insideRing(x,z,h)));
export function dockLevel(x,z,h){
 if(x<8390||x>9730||z<1720||z>2700)return h;
 let y=h;
 // The DEM blends water and masonry. Use the dry survey floor as the
 // apron datum, confined to the slab itself, tapering to the inland grade.
 for(const [i,p]of quayAxes.entries()){
   const u=(x-p.x)*p.c+(z-p.z)*p.s,v=(z-p.z)*p.c-(x-p.x)*p.s;
   if(u< -24||u>p.L+24||v>12||v< -55)continue;
   const d=Math.max(0,-v,-u,u-p.L),width=[16,30,17,6,9,10][i];
   const floor=[3,3,3,2.1,2.32,1.81][i],w=Math.min(1,Math.max(0,(width+14-d)/14));
   y=Math.max(y,h+w*(floor-h));
 }
 if(x>9260&&x<9440&&z>2070&&z<2570)y=Math.max(y,1.78);
 return y;
}

function workshop(b,frame,floor,row,index,compact){
 const {face,box,tube}=b,[ref,part,height,hut,ring,...holes]=row;
 const outline=ring.map(p=>new T.Vector2(...p)),triangles=T.ShapeUtils.triangulateShape(outline,holes.map(r=>r.map(p=>new T.Vector2(...p))));
 const pts=[ring,...holes].flat();
 const {x,z}=outline.reduce((a,p)=>({x:a.x+p.x/ring.length,z:a.z+p.y/ring.length}),{x:0,z:0});
 const base=floor(x,z),h=hut?Math.max(2.64,height):height;
 const roof=ref===103?0x839098:ref===101&&part===32?0xb86a50:[0xc9c9bf,0xe0dfd6,0xc0c0b9,0xc0c4c6][index%4];
 const paint=hut?0xe0d5c1:[0xbfb9a9,0xc0c9c8,0xd7d8d0,0x948f82][index%4];
 const section=ring.map((a,i)=>axes(a,ring[(i+1)%ring.length]));
 const side=section.reduce((p,q)=>p.L>q.L?p:q);
 const xs=ring.map(p=>side.local(...p)[0]),zs=ring.map(p=>side.local(...p)[1]);
 const start=Math.min(...xs),left=Math.min(...zs),end=Math.max(...xs),right=Math.max(...zs);
 const length=end-start,depth=right-left;
 const rectangle=Math.abs(T.ShapeUtils.area(outline))>length*depth*.972;
 const pitch=!hut&&ref!==103&&rectangle&&depth>9&&h>=5;
 const loft=pitch?Math.min(h*.18,2.65,depth*.081):0;
 const eaves=base+h-loft;
 const spans=depth>43&&h>=9?2:1;
 const top=(u,v)=>{
   if(!pitch)return eaves;
   const r=(side.local(u,v)[1]-left)/depth*spans;
   return eaves+loft*(1-2*Math.abs(r-Math.floor(r)-.5));
 };
 // Original polygon and inner courtyards remain exact. Fold the roof at
 // each ridge and valley, even where a cadastral corner is not square.
 const split=(a,b)=>{
   const us=[0,1],za=side.local(...a)[1],zb=side.local(...b)[1];
   if(pitch)for(let k=1;k<2*spans;k++){
     const v=left+depth*k/(2*spans),t=(v-za)/(zb-za);
     if(t>1e-5&&t<.99999)us.push(t);
   }
   return us.sort((l,r)=>l-r);
 };
 const ridge=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const point=p=>[p[0],top(...p),p[1]];
 frame(origin);
 for(const ix of triangles){
   let poly=ix.map(i=>pts[i]);
   const emit=q=>{for(let j=2;j<q.length;j++)face(roof,point(q[0]),point(q[j-1]),point(q[j]));};
   if(pitch)for(let k=1;k<2*spans&&poly.length;k++){
     let a=poly.at(-1),d=side.local(...a)[1]-left-depth*k/(2*spans);
     const low=[],high=[];
     for(const q of poly){
       const e=side.local(...q)[1]-left-depth*k/(2*spans);
       if(d*e<0){const m=ridge(a,q,d/(d-e));low.push(m);high.push(m);}
       if(e<=0)low.push(q);if(e>=0)high.push(q);
       a=q;d=e;
     }
     emit(low);poly=high;
   }
   emit(poly);
 }
 let portal=-1,score=-Infinity;
 if(hut)for(let i=0;i<ring.length;i++){
   const a=section[i],p=a.at(a.L*.5,0);
   const r=-quayAxes[3].local(...p)[1];
   if(r>score&&a.L>=1.55){portal=i;score=r;}
 }
 for(const loop of [ring,...holes]){
   const sign=T.ShapeUtils.area(loop.map(p=>new T.Vector2(...p)))>0?-1:1;
   for(let j=0;j<loop.length;j++){
     const a=loop[j],d=loop[(j+1)%loop.length],line=axes(a,d),l=line.L;
     if(l<.01)continue;
     const cuts=split(a,d);
     frame(line);
     for(let i=1;i<cuts.length;i++){
       const t=cuts[i-1],s=cuts[i];
       face(paint,[l*t,base-3,0],[l*s,base-3,0],[l*s,top(...ridge(a,d,s)),0],[l*t,top(...ridge(a,d,t)),0]);
     }
     if(loop!==ring||l<1.38)continue;
     if(hut){
       if(j!==portal)continue;
       const c=l*.5,w=Math.min(l-.36,2.48),col=[0x476d7e,0x64837a,0x3e6578,0x828d82][index%4];
       box(c,base+1.05,.05*sign,w,2.17,.155,col);
       for(const dx of [-1,1])box(c+dx*w*.5,base+1.07,.08*sign,.093,2.2,.18,0xe7ded0);
       box(c,base+2.28,.11*sign,w+.32,.106,.29,iron);
       box(c,base+h-.025,0,l,.14,.42,0xb7b9af);
       for(let i=1;i<=(compact?4:9);i++){
         const y=base+i*(compact?.42:.213);
         face(0x334950,[c-w/2,y,sign*.134],[c+w/2,y,sign*.134],[c+w/2,y+.029,sign*.134],[c-w/2,y+.029,sign*.134]);
       }
       box(c,base+.91,sign*.16,.19,.04,.063,0xdcd4c2);
       continue;
     }
     if(l<4)continue;
     const courses=Math.max(1,Math.round(l/6.62)),bw=l/courses;
     box(l*.5,base+.36,.017*sign,l,.89,.073,0x928d82);
     box(l*.5,eaves-.106,.03*sign,l,.19,.25,iron);
     for(let i=0;i<courses;i++){
       const c=bw*(i+.5);
       if(h>=5.1)box(bw*i+.13,(base+eaves)/2,.094*sign,.24,eaves-base,.22,0xabaea9);
       if(h>=4.5&&((i+part)%5===0||i===0&&l>13)){
         const H=Math.min(6.6,eaves-base-.72),w=Math.min(bw-.62,5.1);
         box(c,base+H*.5,.035*sign,w,H+.12,.18,index%3?0x687a80:0x436379);
         box(c,base+H,.23*sign,w+.34,.24,.68,iron);
         for(let j=1;j<6;j++){
           const y=base+H*j/6;
           face(0x485864,[c-w/2,y,sign*.135],[c+w/2,y,sign*.135],[c+w/2,y+.067,sign*.135],[c-w/2,y+.067,sign*.135]);
         }
       }else if(h>=4.1){
         const y=eaves-1.42,w=bw*.72;
         box(c,y,.062*sign,w,.82,.16,glass);
         for(let p=-1;p<=1;p++)box(c+p*w/4,y,.155*sign,.083,.9,.071,zinc);
         if(!compact&&i%3===0)tube([bw*i+.41,base,.16*sign],[bw*i+.41,eaves,.16*sign],.084,iron);
       }
     }
   }
 }
 frame(side);
 if(pitch){
   for(let k=1;k<2*spans;k++){
     const z=left+depth*k/(2*spans),y=eaves+loft*(k%2);
     box((start+end)/2,y+.034,z,length,.145,.43,k%2?zinc:iron);
   }
   const count=Math.floor(length/(compact?4.6:2.45));
   for(let i=1;i<count;i++)for(let j=0;j<spans*2;j++){
     const c=start+length*i/count,z=left+depth*j/(2*spans),Z=left+depth*(j+1)/(2*spans);
     const y=eaves+loft*(j%2)+.052,Y=eaves+loft*((j+1)%2)+.052;
     const strip=i%5===1&&length>32,half=strip?.51:.046;
     face(strip?0xa9bbc0:0xa6a7a1,[c-half,y,z],[c+half,y,z],[c+half,Y,Z],[c-half,Y,Z]);
   }
 }else if(ref===103){
   // Long dark photovoltaic fields on the repair yard roof (ICV 2025).
   frame(origin);
   const c=Math.cos(-.015),s=Math.sin(-.015);
   for(let v=2349;v<2421;v+=11.8)for(let u=9507;u<9575;u+=6.55){
     const corners=[[0,0],[6.26,0],[6.26,9.17],[0,9.17]].map(([a,b])=>[u+a*c-b*s,v+a*s+b*c]);
     if(corners.every(p=>insideRing(...p,ring)))face(0x394857,...corners.map(([x,z])=>[x,eaves+.22+(z-v)*.033,z]));
   }
 }
}

function quayside(b,frame,paving,compact,stats){
 const {face,box,tube}=b,at=paving.at;
 // Follow every change in direction of the mapped quay, including the
 // perimeter of the slipway. Vertical faces continue below the water plane.
 frame(origin);
 let faceLength=0;
 for(let i=1;i<edges.length;i++){
   const [x,z]=edges[i-1],[u,v]=edges[i];
   faceLength+=hyp(u-x,v-z);
   paving.edge({x,z},{x:u,z:v},([a,y,d],[c,Y,e])=>{
     face(0x9b9485,[a,-1.7,d],[c,-1.7,e],[c,Y,e],[a,y,d]);
     const dx=c-a,dz=e-d,l=hyp(dx,dz),nx=-dz/l*.073,nz=dx/l*.073;
     if(l<.001)return;
     const band=(k,h,H)=>face(k,[a+nx,y+h,d+nz],[c+nx,Y+h,e+nz],[c+nx,Y+H,e+nz],[a+nx,y+H,d+nz]);
     band(0xc9c3b4,-.33,0);
     band(0x635c50,-.413,-.33);
     face(0x5a5e50,[a+nx,-.14,d+nz],[c+nx,-.14,e+nz],[c+nx,.41,e+nz],[a+nx,.41,d+nz]);
   });
 }
 stats.cantil=Math.round(faceLength*10)/10;
 b.section('cantil');
 for(const [i,p]of quayAxes.entries()){
   const L=p.L;
   const level=(u,v)=>at(...p.at(u,v));
   frame(p);
   const main=i<3,span=main?16.8:10,depth=main?.61:.29;
   const rails=main?[[-1.2,.23,0xeecc66],[-8.3,.16,0xe3dac7],[-14,.14,0xe0d5be]]:[[-.66,.14,0xe9c55c]];
   for(const [v,width,color] of rails)for(let u=1.5;u<L-2;u+=4){
     if(v===-14&&u%12>4)continue;
     const t=Math.min(u+4,L-1.5);
     const pt=(a,d)=>[a,level(a,d)+.039,d];
     face(color,pt(u,v),pt(t,v),pt(t,v-width),pt(u,v-width));
   }
   for(let u=span*.43;u<L-4;u+=span){
     const y=level(u,-1);
     if(main||i!==5&&i!==4){
       box(u,y*.51,depth*.34,main?1.54:.57,y*.69,depth,0x353838);
       box(u,y*.51,depth*.86,main?1.29:.48,y*.62,depth*.25,0x252a2d);
       if(!compact&&main)for(const d of [-.38,.38])tube([u+d,.52,depth],[u+d,y-.48,depth],.049,0x494e4a);
       stats.defences++;
     }
     if(i===5&&u>120)continue;
     const v=main?-1.98:-1.16,r=main?.28:.117,Y=level(u,v);
     box(u,Y+.066,v,3.8*r,.15,3.4*r,iron);
     tube([u,Y+.13,v],[u,Y+2.31*r,v],r,ochre,r*.89,compact?5:8);
     if(main)tube([u-.44,Y+2.13*r,v],[u+.44,Y+2.13*r,v],.19,ochre,.19,7);
     else box(u,Y+.311,v,.426,.094,.27,ochre);
     stats.bollards++;
   }
   if(!compact&&main)for(let u=26;u<L-5;u+=61){
     const y=level(u,0);
     for(const x of [u-.31,u+.31])tube([x,.11,.21],[x,y+.44,.21],.046,ochre);
     for(let v=.37;v<=y;v+=.38)box(u,v,.21,.65,.056,.066,ochre);
   }
   b.section(quayNames[i]);
 }
}

function pavingField(projectUtm,heightAt,meshHeightAt){
 // At the old shoreline the DEM contains zeros from the water return.
 // Clip the correction to the profiled dry surfaces at triangulation time.
 const at=(x,z)=>{
   const a=projectUtm(x,z);
   let h=heightAt(a.x,a.z);
   // Terrain LOD diagonals differ from the paving mesh. Follow crests
   // of the rendered terrain in a half-cell neighbourhood at the join.
   if(meshHeightAt){
     h=Math.max(h,meshHeightAt(a.x,a.z));
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       if(i||j)h=Math.max(h,meshHeightAt(a.x+i*3.45,a.z+j*3.45)-.05);
     }
   }
   return dockLevel(x,z,h);
 };
 return createPavingTessellator(at,{step:7,offset:.131});
}

export function harbour({projectUtm,heightAt,meshHeightAt,compact=false}){
 const group=new T.Group();group.name='Dársena 1 · muelles, pesquero y varadero';
 const stats={halls:0,huts:0,defences:0,bollards:0,triangles:0,meshes:0,lamps:[]};
 const fields=pavingField(projectUtm,heightAt,meshHeightAt);
 const at=(x,z)=>fields.at(x,z);
 const batch=()=>{
   let local;
   const transform=(x,z)=>local(x,z);
   const b=streetBuilding({projectUtm,heightAt,origin:[9000,2300],bearing:0,level:0,transform});
   const frame=p=>{
     if(p===origin){
       // A small grid of exact anchors avoids projecting the large apron
       // with a single linearisation. Same points on all shared edges.
       const anchors=new Map();
       const anchor=(i,j)=>{
         const k=i*200+j;
         if(!anchors.has(k))anchors.set(k,projectUtm(i*100,j*100));
         return anchors.get(k);
       };
       local=(x,z)=>{
         const i=Math.floor(x/100),j=Math.floor(z/100),u=x/100-i,v=z/100-j;
         const a=anchor(i,j),b=anchor(i+1,j),c=anchor(i,j+1),d=anchor(i+1,j+1);
         const mix=(A,B,C,D)=>(A+(B-A)*u)*(1-v)+(C+(D-C)*u)*v;
         return {x:mix(a.x,b.x,c.x,d.x),z:mix(a.z,b.z,c.z,d.z)};
       };
     }else{
       const a=projectUtm(p.x,p.z),b=projectUtm(...p.at(1,0)),d=projectUtm(...p.at(0,1));
       const ux=b.x-a.x,uz=b.z-a.z,vx=d.x-a.x,vz=d.z-a.z;
       local=(x,z)=>({x:a.x+x*ux+z*vx,z:a.z+x*uz+z*vz});
     }
   };
   const finish=(name,kind='concrete',cast=true)=>{
     const mesh=b.mesh(name,kind?pavingTexture(kind):null);
     mesh.castShadow=cast;
     if(!cast)Object.assign(mesh.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
     stats.triangles+=mesh.geometry.index.count/3;stats.meshes++;
     group.add(mesh);
     return mesh;
   };
   frame(origin);
   return {b,frame,finish};
 };
 const {b,frame,finish}=batch();
 const point=([x,z])=>({x,z});
 for(const [outer,...holes] of slabs){
   const colour=outer.some(([x])=>x<9000)?0x9c9b97:0xc2bdb2;
   fields.triangulate(outer.map(point),holes.map(r=>r.map(point)),(a,c,d)=>{
     b.face(colour,a,c,d);
   });
 }
 b.section('hormigón');
 finish('Soleras de la primera dársena','asphalt',false);
 quayside(b,frame,fields,compact,stats);
 finish('Cantiles, defensas y noráis');
 for(const [i,row]of halls.entries()){
   workshop(b,frame,at,row,i,compact);
   if(row[3])stats.huts++;else stats.halls++;
   b.section(row[0]+'-'+row[1]);
 }
 finish('Naves y casetas de la cofradía');
 harbourFleet({b,frame,finish,compact,stats,quayAxes,at,axes});
 group.userData.harbour=stats;
 const walkTop=(x,z)=>x<8390||x>9730||z<1720||z>2700||!inLot(x,z)?-Infinity:at(x,z);
 return {group,stats,walkTop};
}
