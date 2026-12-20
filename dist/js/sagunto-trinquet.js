// The long axis is edge 8 of the pilota hall. End steps, the two short
// returns and the offset gable follow the 12 corners of 3565901YJ3936N_3.
// The recessed bays face Tres Barrancs. The catalogue shows the exterior
// only. The mullion spacing, stairs and truss joints are interpretations.
export function trinquet(site,record){
 const p=record.model.parts[0],{ring,facades}=p;
 const f=site.frame([ring[8],ring[9]]),{width:w,local,ground,bar,box,tri,quad,panel}=f;
 const a=ring.map(local),[cx,cz]=local(p.coordinate);
 f.datum(ground(cx,cz));
 const wall=p.wall,foot=p.plinthColor,edge=p.corniceColor,iron=0x5c6363,shadow=0x353c3d;
 const peak=p.height+p.rise,mid=(a[0][1]+a[11][1])*.5;
 const left=a[5][0],right=a[0][0],eave=p.height;
 const authored=i=>facades.find(row=>row.edge===i)?.openings||[];
 const masonry=(i,h,openings=[],settings={})=>{
  const q=a[i],r=a[(i+1)%a.length];
  const wallAt=panel('block',wall,q,r,h,h,openings,{door:p.doorColor,trim:p.trimColor,...settings});
  const l=Math.hypot(q[0]-r[0],q[1]-r[1]);
  return (u,v,d)=>wallAt(u*l,v,d);
 };
 const sheet=(k,c,at,u,v,h,j,d)=>
  quad(k,c,at(u,h,d),at(v,h,d),at(v,j,d),at(u,j,d));
 function plinth(at,l,r,sill=p.plinth){
  if(r>l)sheet('block',foot,at,l,r,-.9,sill,-.019);
 }
 site.part('Trinquet · testero de la plaza');
 const front=masonry(11,11.44,authored(11));
 plinth(front,0,.379);plinth(front,.621,1);
 sheet('block',wall,front,0,1,11.4,11.66,-.034);
 bar('iron',0x815b42,front(0,5.25,-.064),front(1,5.25,-.064),.078,.087);
 const service=masonry(2,eave,authored(2));
 for(const [l,r] of [[0,.06],[.082,.925],[.949,1]])plinth(service,l,r);
 for(const i of [0,1,3,4,5,6,7,9,10]){
  const h=i===5?11.57:eave,at=masonry(i,h);
  plinth(at,0,1);
  if(i===5)continue;
  bar('iron',edge,at(0,h,-.024),at(1,h,-.024),.163,.098);
 }
 if(!site.portable){
  const u=front(.5,0,0)[0],z=front(.5,0,0)[2],rise=1.08-ground(u+1.6,z)-.13;
  for(let i=0;i<6;i++){
   const h=1.08-rise*i/6;
   box('block',0xc18061,u-.08+i*.344,Math.min(h-.25,ground(u+1.6,z)-.33),z-1.68,u+(i+1)*.344,h,z+1.68);
   box('ashlar',0xd09074,u+(i+1)*.344-.05,h-.035,z-1.709,u+(i+1)*.344+.027,h+.026,z+1.709);
  }
  for(const s of [-1,1]){
   const v=z+s*1.72;
   bar('block',0xcd815f,[u,1.14,v],[u+2.06,1.14-rise,v],.195,.35);
   box('iron',iron,u+.09,7.14,z+s*3.1-.14,u+.37,7.47,z+s*3.1+.14);
   box('shade',shadow,u+.3,7.09,z+s*3.1-.18,u+.55,7.34,z+s*3.1+.18);
  }
  sheet('iron',0xa7aaa0,front,.362,.638,4.14,4.87,-.065);
  sheet('iron',0x676f6a,front,.389,.611,4.47,4.59,-.085);
  for(let i=0;i<10;i++)
   bar('iron',0x8e9897,front(.448,8.17+i*.142,.09),front(.552,8.17+i*.142,.09),.128,.074);
 }
 site.part('Trinquet · pórtico de Tres Barrancs');
 const bays=authored(8),side=masonry(8,8.72,bays,{trim:0x987866,inset:0xb78a67,lining:'block'});
 const start=bays[0].u*w-2.38,end=bays.at(-1).u*w+2.38;
 plinth(side,0,start/w);plinth(side,end/w,1);
 for(const [i,r] of bays.entries()){
  const x=r.u*w,l=x-r.width*.5,j=x+r.width*.5;
  const z=-r.depth+.019;
  if(site.portable)continue;
  const h=ground(x,.4);
  box('ashlar',0xc0ad99,l-.406,h-.52,-.092,l-.019,8.14,.074);
  if(!i||i===bays.length-1){
   box('shade',0x5c493f,x-.968,.83,z,x+.968,3.54,z+.052);
   box('iron',0x4c575c,x-.824,.914,z+.04,x+.824,3.41,z+.115);
   box('iron',0x242c2d,x-.027,.914,z+.11,x+.027,3.41,z+.14);
   for(let n=0;n<6;n++)box('block',0xb47c65,x-1.27,Math.min(h-.33,.04),z+.21+n*.359,x+1.27,
    .95-n*(.95-h-.14)/6,z+.57+n*.359);
   for(const t of [-1,1]){
    const v=x+t*1.17;
    bar('iron',iron,[v,1.87,z+.39],[v,h+1.16,z+2.33],.066);
    for(const [d,b]of [[.39,.95],[2.33,h+.16]])bar('iron',iron,[v,b,z+d],[v,b+.95,z+d],.055);
   }
  }else{
   box('block',0xb97251,l,-.5,z,j,1.57,z+.024);
   bar('iron',iron,[l+.22,6.91,z+.054],[j-.22,6.91,z+.054],.074);
   if(i%3===0)bar('iron',iron,[j-.142,.17,z+.113],[j-.142,7.81,z+.113],.11);
  }
 }
 if(!site.portable)box('ashlar',0xc0ad99,end+.019,ground(end,0)-.52,-.092,end+.406,8.14,.074);
 for(const [l,j]of [[0,start],[end,w]])box('block',wall,l,8.71,-.28,j,eave,0);
 box('iron',0xcacac2,start-.14,8.59,-.15,end+.14,8.84,.045);
 box('glass',0x4f6165,start,8.8,-.25,end,9.94,-.157);
 box('iron',0x929e9d,start,9.91,-.153,end,eave,.051);
 const high=site.portable?11:44;
 for(let i=0;i<=high;i++){
  const x=start+(end-start)*i/high;
  box('iron',iron,x-.038,8.82,-.15,x+.038,9.999,.011);
  if(!site.portable)box('iron',0xb4b8ac,x-.017,9.94,.035,x+.017,eave,.066);
 }
 if(!site.portable){
  for(const x of [3.1,w-3.1]){
   bar('iron',iron,[x,.61,.09],[x,7.44,.09],.063);
   box('iron',iron,x-.25,7.29,.17,x+.25,7.69,.418);
   box('glass',0xe8dfce,x-.214,7.19,.224,x+.214,7.33,.429);
  }
 }

 site.part('Trinquet · cerchas y cubierta');
 for(const [x,sign,span]of [[left,-1,4.76],[right,1,5.23]]){
  const at=(d,h,r=0)=>[x+r*sign,h,mid+d];
  const e=11.54;
  const gable=(k,c,l,h,r,t,off)=>quad(k,c,at(l,h,off),at(r,h,off),at(r,t,off),at(l,t,off));
  gable('glass',0x6d7978,-span,e-.16,span,e+.99,-.036);
  tri('glass',0x536063,at(-span,e+.97,-.036),at(span,e+.97,-.036),at(0,peak,-.036));
  bar('iron',edge,at(-span,e),at(span,e),.148);
  bar('iron',0x46534e,at(-span,e+1),at(span,e+1),.124);
  for(const s of [-1,1]){
   const last=span*s,step=last/4;
   if(!site.portable){
    for(let i=1;i<=3;i++)
     bar('iron',iron,at(i*step,e),at(i*step,peak-(peak-e-1)*i/4),.088);
    bar('iron',edge,at(.72*s,e+1,.058),at(.72*s,peak-.43,.058),.11);
    bar('iron',edge,at(step*2,e+1,.058),at(.72*s,peak-.49,.058),.105);
    bar('iron',edge,at(last,e),at(3*step,e+1.6),.135);
   }
   bar('iron',iron,at(last,e+.98),at(0,peak),.196);
   bar('iron',edge,at(0,peak+.108,.24),at(last,e+1.08,.24),.186,.127);
  }
  bar('iron',iron,at(0,e),at(0,peak),.13);
 }
 // Ridge glazing and two banks of oxidised translucent panels at the west.
 for(const s of [-1,1]){
  const half=s<0?-mid+.09:-mid;
  const at=(x,d,h=0)=>[x,peak-p.rise*d/half+h,mid+d*s];
  const ribbon=(c,l,r,i,j,h=0)=>quad('sheet',c,at(l,i,h),at(r,i,h),at(r,j,h),at(l,j,h));
  const split=p.skylight/2,d=half+.31;
  ribbon(p.skylightColor,left-.26,right+.26,0,split);
  ribbon(s===1?p.cover:0x939d9f,-.35,w+.35,split,d);
  ribbon(0xb1b5b3,left-.26,-.35,split,4.91);
  ribbon(0xb1b5b3,w+.35,right+.26,split,5.37);
  bar('iron',edge,at(-.4,d),at(w+.4,d),.28,.235);
  bar('iron',0xcdcdbf,at(0,split),at(w,split),.094);
  bar('iron',0xa8afa9,at(left-.18,0),at(right+.23,0),.132);
  if(!site.portable){
   for(let i=0;i<15;i++){
    const u=7.85+i*.774,v=u+.723;
    for(let j=0;j<3;j++)
     ribbon(site.pick([0x65554a,0x765d51,0x83695a,0x8d7060]),u,v,1.18+1.37*j,2.4+1.37*j,.057);
   }
   for(let i=0;i<=37;i++){
    const x=i*w/37;
    bar('iron',0x98a39e,at(x,0,.045),at(x,d,.045),.039,.044);
   }
   for(const x of [3.8,w-3.8]){
    const z=mid+(half+.25)*s;
    bar('iron',iron,[x,.42,z],[x,eave-.07,z],.153);
    bar('iron',iron,[x,.24,z+s*.27],[x,.48,z],.154);
   }
  }
 }
}
