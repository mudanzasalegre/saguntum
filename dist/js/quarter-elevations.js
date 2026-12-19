import {windowSheet,bayUV,lightWindowSheet} from './context-joinery.js';

// Only called on ordinary exposed returns, after the hand-drawn frontages
// (Tarongers, Magdalena, Castell, Cavallers, Abril, etc.) have first refusal.
// Group all sashes and doors in one opaque draw per existing context batch.
const cells=Array.from({length:32},(_,i)=>bayUV(i));
const lime='#f0e9d8',slab='#b3a68e',bar='#393e3d',wood='#674933';
const enamel=['#62786a','#7f6a58','#ab9b84','#486762','#556c81','#7b5747'];
const ceramic=['#356a83','#315c86','#527d85','#f3dfae'];
export function oldTownMaterials(textures,resources){
 if(!textures.casement){
  textures.casement=windowSheet();resources.textures.push(textures.casement);
 }
 return textures.casement;
}
export {lightWindowSheet};

function axes(data,project){
 const parts=[];
 for(const road of [...data.roads||[],...data.surfaces||[]]){
  const points=(road.coordinates||[]).map(q=>project(...q));
  for(let i=1;i<points.length;i++){
   const a=points[i-1],dx=points[i].x-a.x,dz=points[i].z-a.z,len=dx*dx+dz*dz;
   if(len>.1)parts.push({a,dx,dz,len,name:road.name||road.component||''});
  }
 }
 return parts;
}
function frontage({mx,mz,nx,nz,length},parts){
 let score=-1,street='',width=0;
 for(const {a,dx,dz,len,name}of parts){
  const u=Math.min(1,Math.max(0,((mx-a.x)*dx+(mz-a.z)*dz)/len));
  const x=a.x+u*dx-mx,z=a.z+u*dz-mz,d2=x*x+z*z;
  if(d2>256||d2<.0064)continue;
  const d=Math.sqrt(d2),facing=(nx*x+nz*z)/d;
  if(facing<.53)continue;
  const parallel=Math.abs(nx*dz-nz*dx)/Math.sqrt(len);
  const rating=facing*(.4+.6*parallel)*Math.min(1,length/4.2)/(1+.18*d);
  if(rating>score){score=rating;street=name;width=d;}
 }
 return {score,street,width};
}

export function quarterElevations({contextData,ground,project,occupied,qa}){
 const parts=axes(contextData,project),faces=[],entries=new Map();
 const report=qa.houseFronts={doors:[],windows:0,rails:0,shutters:0,shops:0};
 function plan(face){
  const {mx,mz,nx,nz,length,eave,row}=face;
  const x=String(row.id),parent=String(row.parentId||x);
  function open(u,d){
   return !occupied(mx+nz*u+nx*d,mz-nx*u+nz*d,x);
  }
  const {score,street,width}=frontage(face,parts);
  const current={...face,open,score,street,width};
  faces.push(current);
  if(length<2.74||length>28||score<.156||score<=(entries.get(parent)?.score??0))return;
  const gy=ground(mx,mz);
  if(eave<gy+2.55)return;
  for(const u of [-.67,0,.67])for(const d of [.11,.43,.98])if(!open(u,d))return;
  entries.set(parent,current);
 }
 function emit(){
  for(const front of entries.values())front.entry=true;
  for(const front of faces)decorate(front,ground,report);
 }
 return {plan,emit};
}

function decorate({b,row,mx,mz,nx,nz,length:L,seed,eave,open,score,street,width,entry,floors,columns},ground,report){
 const at=(u,y,v=.04)=>[mx+nz*u+nx*v,y,mz-nx*u+nz*v];
 const height=(u,v=0)=>ground(mx+nz*u+nx*v,mz-nx*u+nz*v);
 const retail=entry&&/Reial|Real|Huertos|Horts|Trinidad|Valencia|València|Plaza Mayor|Autonom/i.test(street)&&L>6.15&&seed%4!==2;
 const lane=score>0&&width<2.65;
 const panel=(type,u,y,w,h,d,c,cell)=>{
  b.quad(type,at(u-w/2,y,d),at(u+w/2,y,d),at(u+w/2,y+h,d),at(u-w/2,y+h,d),c);
  if(cell!=null){
   const [l,v,r,t]=cells[cell],a=b.parts.get(type).u;
   a.length-=12;a.push(l,v,r,v,r,t,l,v,r,t,l,t);
  }
 };
 const lip=(u,y,w,h,d,c,kind='stone')=>{
  panel(kind,u,y,w,h,d,c);
  const l=u-w/2,r=u+w/2;
  b.quad(kind,at(l,y+h,d),at(r,y+h,d),at(r,y+h,.015),at(l,y+h,.015),c);
  for(const a of [l,r])b.quad(kind,at(a,y,.015),at(a,y,d),at(a,y+h,d),at(a,y+h,.015),c);
 };
 const colour=enamel[seed%enamel.length],gy=height(0);
 let lintel=-Infinity;
 if(entry){
  const w=1.04+(seed%5)*.084,reach=w*.5+.125;
  const left=height(-reach,.23),right=height(reach,.23);
  const top=Math.max(left,right,gy,height(0,.23),height(-reach),height(reach))+.166;
  const bed=Math.min(left,right,gy)-.086,t=Math.min(2.36,eave-top-.235);
  const surround=seed%3===0?slab:lime;
  panel('plaster',0,top-.037,w+.29,t+.21,.057,surround);
  panel('casement',0,top,w,t,.081,'#ffffff',seed%2===0?24:25);
  lip(0,bed,w+.25,top-bed,.23,'#b7aa91');
  // On the steep approaches to the castle, step out only on the downhill side.
  const rise=Math.abs(left-right),extra=rise>.205;
  if(extra){
   const offset=(left<right?-1:1)*reach*.42;
   lip(offset,bed-.032,1.16*reach,top-bed-Math.min(.172,.5*rise)+.032,.437,'#aa9f89');
  }
  lip(0,top+t+.015,w+.36,.137,.137,surround);
  lintel=top+t+.173;
  panel('iron',w*.5+.09,top+1.18,.063,.151,.078,bar);
  // A small glazed ceramic tile. House numbers are deliberately omitted.
  if(seed%3===1&&L>3.32){
   panel('wood',-w*.5-.27,top+1.79,.187,.15,.043,'#285274');
   panel('wood',-w*.5-.27,top+1.809,.146,.11,.05,lime);
  }
  report.doors.push({id:row.id,parent:row.parentId||row.id,street,x:mx,z:mz,height:gy,threshold:top,extra,span:w,nx,nz,inferred:true});
 }
 // Ground-floor shutters and barred windows belong to the same frontage
 // as the door. Above them the floor rhythm follows the actual roof line.
 if(entry&&L>4.89){
  const w=retail?Math.min(3.21,L*.5-1.42):.91;
  for(const sign of [-1,1]){
   const u=sign*L*.296,y=height(u),base=retail?Math.max(y,height(u-w/2),height(u+w/2))+.16:y;
   if(!open(u,.12)||!open(u-w/2,.12)||!open(u+w/2,.12))continue;
   if(retail&&base+2.57<eave){
    panel('casement',u,base,w,2.25,.057,'#ffffff',sign>0?27:28+seed%2*2);
    lip(u,base+2.25,w+.14,.21,.157,colour,'wood');
    lip(u,2*y-base-.032,w+.053,2*(base-y)+.032,.12,slab);
    lintel=Math.max(lintel,base+2.48);
    report.shops++;
   }else if(y+2.26<eave){
    panel('plaster',u,y+.88,w+.155,1.37,.043,lime);
    panel('casement',u,y+.98,w,1.19,.058,'#ffffff',seed%2===1?22:20);
    lip(u,y+.847,w+.19,.094,.165,slab);
    for(const dy of [1.32,1.82])panel('iron',u,y+dy,w,.035,.092,bar);
   }
  }
 }
 for(let n=0;n<columns;n++){
  const u=L*((n+1)/(columns+1)-.5),level=height(u);
  if(!open(u,.085))continue;
   const sill=Math.max(lintel,level+(entry?(retail?2.77:2.68):1.66));
  for(let f=0;f<floors;f++){
   const y=eave-1.05-f*3.05,low=y-1.45,key=(seed+43*n+7*f)>>>0,w=.91+(seed%4)*.06;
   if(low-.13<sill)continue;
   const shade=1+key%8;
   const balcony=score>.13&&low-.21>sill&&L>3.64&&columns<=6&&
     (f===floors-1||low-3.18<sill||key%6===0)&&open(u,.77)&&open(u-.76,.71)&&open(u+.76,.71);
   const shutter=!balcony&&score>.1&&key%3===1&&L/(columns+1)>1.96;
   panel('plaster',u,low-.067,w+.21,1.631,.043,seed%9===1?'#99afaf':lime);
   panel('casement',u,low,w,1.45,.068,'#ffffff',shade);
   lip(u,low-.103,w+.22,.094,.161,'#c7bca6');
   report.windows++;
   if(shutter){
    for(const dir of [-1,1]){
     const v=u+dir*(w*.5+.176);
     panel('wood',v,low,.292,1.45,.062,colour);
     for(const h of [.14,1.23])panel('iron',v,low+h,.26,.033,.074,bar);
    }
    report.shutters++;
   }
   if(!balcony)continue;
   const depth=lane?.405:.62,span=Math.min(1.68,L/(columns+1)-.21),base=low-.16;
   lip(u,base,span,.129,depth,'#d7c7ac');
   b.quad('stone',at(u-span/2,base,.01),at(u-span/2,base,depth),at(u+span/2,base,depth),at(u+span/2,base,.01),'#aa9b84');
   if(seed%4===0){
    panel('wood',u,base+.052,span,.054,depth+.003,ceramic[(seed>>>2)%ceramic.length]);
    for(let i=1;i<9;i+=2)panel('wood',u+span*(i-4.5)/9,base+.054,span/18,.048,depth+.006,'#e1c781');
   }
   const z=depth-.03;
   for(const h of [.185,.93])panel('iron',u,base+h,span-.032,.043,z,bar);
   for(let j=0;j<=9;j++)panel('iron',u+(j/9-.5)*(span-.073),base+.115,.026,.833,z,bar);
   for(const side of [-.5,.5]){
    const v=u+side*(span-.063);
    b.quad('iron',at(v,base+.93,.033),at(v,base+.93,z),at(v,base+.973,z),at(v,base+.973,.033),bar);
    for(let j=1;j<=3;j++){
     const d=depth*j/4;
     b.quad('iron',at(v,base+.106,d),at(v,base+.106,d+.025),at(v,base+.95,d+.025),at(v,base+.95,d),bar);
    }
   }
   report.rails++;
  }
 }
 if(entry&&L>4.2&&seed%3!==1){
  const u=.5*L-.174,foot=height(u)+.14;
  if(open(u,.13)&&eave>foot+.7){
   lip(u,foot,.085,eave-.27-foot,.125,seed%2?wood:'#929389','wood');
   for(let y=foot+.3;y<eave-.27;y+=2.79)panel('iron',u,y,.115,.04,.13,bar);
  }
 }
}
