import * as T from 'three';
import {duneBands} from './dune-bands.js';

// Greyed exposed pine, with a lightly darkened bevel along both long edges.
export function slatSurface(random){
 const w=256,h=32,data=new Uint8Array(w*h*4),rnd=random(40719);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w,v=j/h,a=2*Math.PI*u;
  const fibre=j+.61*Math.sin(a+v*5)+.46*Math.sin(a*2+v*4);
  const knot=Math.hypot((u-.34)*9,v-.65);
  const delta=5.1*Math.sin(fibre*2.7)+7.3*Math.sin(fibre*.73)+15*(rnd()-.5)
    -Math.exp(-knot*6)*(41+21*Math.cos(knot*27))-(j===0||j===h-1?28:0);
  data.set([209+delta,194+delta,171+delta,255],(j*w+i)*4);
 }
 const t=new T.DataTexture(data,w,h);
 t.name='Madera expuesta al salitre';t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;
 return t;
}

// A loose tussock, a denser mat and dry grasses in the sheltered fringe.
// A few bent blades with dark root collars and lighter tips are enough at
// eye height. The formations share three draws over all five clipped areas.
export function tuft(type,rnd){
 const p=[],tint=[];
 const dry=type===2,green=type===1;
 const stem=dry?'#937856':green?'#536531':'#6a7042',tip=dry?'#d0b181':green?'#9ca562':'#b2ae74';
 const root=new T.Color(stem).multiplyScalar(.49),col=new T.Color(stem),edge=new T.Color(tip);
 const vert=(pt,c)=>{p.push(...pt);tint.push(c.r,c.g,c.b);};
 const n=type===0?10:17;
 for(let i=0;i<n;i++){
   const yaw=2.399963*i+rnd()*.41,s=Math.sin(yaw),c=Math.cos(yaw);
   const length=.32+rnd()*.34,bend=.24+rnd()*.22,r=.06+rnd()*.22;
   const h=(.46+.47*rnd())*(dry?1.14:green?.72:.87)-r*.39;
   const b=.021+rnd()*(green?.050:.032);
   const xyz=(depth,y,w)=>[c*(r+depth)-s*w,y,s*(r+depth)+c*w];
   const start=xyz(0,-.038,-b),other=xyz(0,-.038,b),mid=xyz(bend*.37,h*.71,0);
   const midR=xyz(bend*.66,h*.72,b*.73),end=xyz(length,h*(i%4?1:.75),-.048);
   vert(start,root);vert(other,root);vert(mid,col);
   vert(other,root);vert(midR,col);vert(mid,col);
   vert(mid,col);vert(midR,col);vert(end,edge);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}

export function duneGroundCover({coast,instances,vegetation,heightAt,random,clear,masks,paths}){
 const bags=[[],[],[]],rng=random(27826),alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
 const counts=[];
 for(const [x,z,cols,rows,packed] of duneBands){
  const area=coast.frame(x,z),north=x>11000,mask=masks.find(m=>m.id===(north?'microrreserva-norte':z<-4100?'corinto-sur':'almarda-sur'));
  // The official reserve boundary lies farther offshore than the public
  // footway. Use the PNOA clipping polygon for this extra ground cover. Do
  // not move the reserve polygon or any recorded ecological sample.
  const allowed=north?{p:[area.point(),area.point(cols*2.5),area.point(cols*2.5,rows*2.5),area.point(0,rows*2.5)],holes:[]}:mask;
  let count=0;
  if(allowed)for(let k=0;k<rows*cols;k++){
   const bits=alphabet.indexOf(packed[Math.floor(k/3)]),cover=(bits>>(k%3*2))&3;
   if(!cover)continue;
   const u=2.5*(k%cols+.5),v=2.5*(Math.floor(k/cols)+.5);
   const n=cover===1?1:cover===2?1+(rng()>.62):2+(rng()>.79);
   for(let j=0;j<n;j++){
    const p=area.point(u+(rng()-.5)*2.21,v+(rng()-.5)*2.21);
    if(!clear(p.x,p.z,allowed)||paths(p.x,p.z))continue;
    const h=heightAt(p.x,p.z);
    if(!Number.isFinite(h)||h<.40||h>5.42)continue;
    const type=cover===1?0:cover===2||north?1:2;
    const r=(.57+rng()*.49)*[0,.74,1,1.27][cover]*(north?.85:1);
    bags[type].push({...p,y:h-.02,r:rng()*6.28,sx:r,sz:r*(.74+rng()*.54),
      sy:r*(.45+rng()*.5),tint:.75+rng()*.44});
    count++;
   }
  }
  counts.push(count);
 }
 const mat=new T.MeshStandardMaterial({roughness:.985,side:T.DoubleSide,vertexColors:true});
 for(let i=0;i<bags.length;i++)instances(tuft(i,rng),mat,bags[i],
   ['Gramíneas sueltas · frente dunar','Vegetación rastrera · claros de playa','Herbazal seco · trasduna'][i],vegetation,false);
 return counts;
}

// Short runs traced from the ICV and IGN ground plates. The four measured
// OSM accesses stay in the original dataset and retain their identifiers.
export function duneApproaches(coast,heightAt,segmentDistance){
 const walk=[],protectedLines=[];
 const {frame,rng}=coast;
 function run(nodes,width,buffer=0){
  const coords=nodes.map(([x,z])=>frame(x,z).point());
  walk.push({p:coords,width});
  for(let i=1;i<coords.length;i++)protectedLines.push([coords[i-1],coords[i],width/2+.63+buffer]);
 }
 const fin=[[10354.5,-3981.9],[10372.4,-3977.4],[10392.5,-3971.2],[10412,-3966.9],[10427.1,-3966.3]];
 const micro=[[11135.3,-6470.1],[11146,-6472.2],[11155.5,-6476.5],[11166.8,-6484.5],[11176.7,-6495.7],
   [11183.8,-6506.2],[11189.6,-6519.8],[11192.2,-6530.5],[11194,-6544.8],[11196.1,-6554],[11200.9,-6572.3]];
 run(fin,1.56,1.42);run(micro,3.54,.48);
 const sideLine=(nodes,side)=>{
  let old;
  for(let i=1;i<nodes.length;i++){
   const [x,z]=nodes[i-1],dx=nodes[i][0]-x,dz=nodes[i][1]-z,len=Math.hypot(dx,dz);
   const ref=frame(x,z,dx/len,dz/len),n=Math.ceil(len/3.46);
   for(let j=old?1:0;j<=n;j++){
    const u=j/n*len,v=side+rng()*.084,h=ref.height(u,v),p=ref.point(u,v);
    const top=h+.71+(rng()-.5)*.12;
    ref.beam([u,v,h-.12],[u,v,top+.057],.095,'#957256',true);
    if(old){
      const vx=old.x-p.x,vz=old.z-p.z,du=Math.cos(ref.angle)*vx-Math.sin(ref.angle)*vz,
       dv=Math.sin(ref.angle)*vx+Math.cos(ref.angle)*vz;
      const at=t=>[u+du*t,v+dv*t,top+(old.top-top)*t-.55*t*(1-t)];
      for(let m=0;m<4;m++)ref.beam(at(m/4),at((m+1)/4),.026,'#e1d4b8',true);
    }
    old={...p,top};
   }
  }
 };
 sideLine(fin,-2.14);sideLine(fin,2.14);
 sideLine([[10354.1,-3979.2],[10347,-3956.4]],0);
 sideLine([[10355.4,-3984.1],[10363.6,-4012.7]],0);
 // Calle Finlandia. Short pale poles, blue bin, light pavers, low palms.
 const inland=frame(10346,-3957,.307,-.9517);
 for(let i=0;i<38;i++){
  const u=i*1.52;
  inland.block(u,-.19,inland.height(u,-.19)-.20,1.53,5.28,.32,i%3?'#d6c5a5':'#d0bea1');
  inland.block(u,2.43,inland.height(u,2.43)-.14,1.53,.145,.32,'#c7af91');
 }
 for(const x of [3.4,16.3,30.5,44.7,54]){
  const y=inland.height(x,0);
  inland.beam([x,0,y-.12],[x,0,y+4.56],.089,'#dddcd5',true);
  inland.beam([x,0,y+4.33],[x,.44,y+4.44],.067,'#dcdeda',true);
  inland.block(x,.49,y+4.365,.29,.44,.144,'#dcdfde');
  inland.block(x,.49,y+4.30,.26,.4,.077,'#fff0c7',0,true);
 }
 inland.beam([18,2.17,inland.height(18,2.17)],[18,2.17,inland.height(18,2.17)+.98],.51,'#4689ab',true);
 for(const [x,z,h,r] of [[10372,-3990,4.52,4.31],[10378,-3991,5.23,3.56],[10365,-3965,3.74,2.93],[10361,-3971,2.7,2.62],[10355,-3944,3.1,2.51]]){
  frame(x,z).tree(0,0,h,r);
 }
 // Short shelter and access at the southern end of the reserve.
 const shade=frame(11194.1,-6543.55,.137,-.99057),y=shade.height()+3.16;
 for(const u of [-3.26,3.26])for(const v of [-1.97,1.97]){
  const base=shade.height(u,v);
  shade.block(u,v,base-.17,.177,.177,y-base+.19,'#594e41');
  shade.beam([u,v,y-.76],[u*.76,v,y-.08],.11,'#746354');
  shade.beam([u,v,y-.76],[u,v*.52,y-.08],.11,'#746354');
 }
 for(const v of [-1.97,0,1.97])shade.block(0,v,y-.12,7.21,.154,.18,'#615349');
 for(let i=-13;i<=13;i++)shade.block(i*.27,0,y+.045,.143,4.53,.11,'#96887a');
 const court=frame(11141.8,-6489.4,.15,-.98869);
 for(const [u,v] of [[8,-6],[8.6,2],[5.3,7],[-2,9],[-8,4.53],[-8,-5.39]])court.tree(u,v,4.3+rng()*1.7,2+rng()*.59);
 return {walk,paths:(x,z)=>protectedLines.some(([a,b,r])=>Math.abs(x-a.x)<35&&Math.abs(z-a.z)<35&&segmentDistance(x,z,a,b)<r)};
}
