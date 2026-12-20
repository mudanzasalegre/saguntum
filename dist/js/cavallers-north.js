// North return of the plot facing Tarongers. See the street survey of
// Cavallers. The stone courses are level and the pavement falls to the east.
// Proportions of the reveals and the rendered wall are visual estimates.
export function cavallersNorth(b,a,c,sign,eave,ground){
  const length=Math.hypot(c.x-a.x,c.z-a.z);
  const x=(c.x-a.x)/length,z=(c.z-a.z)/length,nx=z*sign,nz=-x*sign;
  const angle=-Math.atan2(z,x);
  const point=(u,y,v=0)=>[a.x+x*u+nx*v,y,a.z+z*u+nz*v];
  const base=u=>ground(a.x+x*u,a.z+z*u);
  const panel=(type,l,r,low,high,d,colour)=>{
    b.quad(type,point(l,low,d),point(r,low,d),point(r,high,d),point(l,high,d),colour);
  };
  const beam=(k,u,y,v,w,h,d,col)=>{
    const [X,,Z]=point(u,y,v);b.box(k,X,y,Z,w,h,d,angle,col);
  };
  const mean=base(length*.5),H=eave-mean;
  const ochre='#b58a6e',lime='#dfcab3',iron='#433d36';
  const low=Math.max(mean+H*.256,base(2.4)+1.85);
  const high=Math.min(low+2.59,eave-H*.436);
  const head=eave-Math.min(2.58,H*.223),sill=head-Math.min(1.81,H*.172);
  const openings=[],step=length*.0891;
  for(let i=0;i<9;i++){
    const u=length*.091+step*i;
    openings.push({u,w:step*.705,l:low,t:high,i});
    if(i>=2)openings.push({u,w:step*.707,l:sill,t:head,i,upper:true});
  }
  const plinth=low-1.026;
  const xs=[0,length,...openings.flatMap(o=>[o.u-o.w*.5,o.u+o.w*.5])].sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++){
    const l=xs[i-1],r=xs[i];
    if(r-l<.0001)continue;
    const u=(l+r)*.5;
    let y=Math.max(plinth,Math.max(base(l),base(r))+.089);
    b.quad('plaster',point(l,base(l)-.748),point(r,base(r)-.748),point(r,y),point(l,y),ochre);
    beam('stone',u,y,.009,r-l,.049,.043,'#c59877');
    for(const o of openings.filter(o=>Math.abs(o.u-u)<o.w*.5)){
      if(o.l>y)panel('plaster',l,r,y,o.l,0,lime);
      y=o.t;
    }
    panel('plaster',l,r,y,eave,0,lime);
  }
  const deep=-.247;
  for(const {u,w,l,t,i,upper} of openings){
    const L=u-w*.5,R=u+w*.5;
    const A=point(L,l),B=point(R,l),C=point(R,t),D=point(L,t);
    const aa=point(L,l,deep),bb=point(R,l,deep),cc=point(R,t,deep),dd=point(L,t,deep);
    for(const strip of [[A,aa,dd,D],[B,C,cc,bb],[A,B,bb,aa],[D,dd,cc,C]])
      b.quad('plaster',...strip,'#ba9f86');
    const surround=upper?.14:.213;
    for(const d of [-1,1])beam('stone',u+d*(w+surround)*.5,(l+t)*.5,.024,surround,t-l,.06,i===6?'#ebe0cd':'#d6bfa4');
    beam('stone',u,t+surround*.5,.024,w+2*surround,surround,.06,'#cfb699');
    beam('stone',u,l-.084,.042,w+2*surround,.168,.104,i%2?'#b69d86':'#b09a80');
    if(upper){
      panel('glass',L,R,l,t,deep,'#574f42');
      if(i===4){
        panel('wood',L,L+w*.6,l,t,-.053,'#ae8167');
        for(const s of [.03,.303,.604,.917])beam('wood',L+w*s,(t+l)*.5,-.029,.046,t-l,.047,'#764638');
      }else{
        panel('wood',L,R,l,t,-.076,i%3===0?'#dcd8cb':'#dfdccf');
        for(let j=1;j<16;j++)panel('wood',L,R,l+(t-l)*j/16,l+(t-l)*j/16+.012,-.066,'#bebba9');
      }
    }else{
      // The factory-like windows are 3 by 3. Seal the entire back, then
      // place glazing and steel at different depths in front of it.
      panel('glass',L,R,l,t,deep,'#89775e');
      for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        panel('glass',L+w*j/3,R-w*(2-j)/3,l+(t-l)*k/3,t-(t-l)*(2-k)/3,deep+.014,
          ['#90826b','#97896f','#958369','#a09378','#8c816e'][(i*4+j*7+k*3)%5]);
      }
      for(let j=0;j<=3;j++){
        beam('iron',L+w*j/3,(t+l)*.5,deep+.035,.033,t-l,.037,iron);
        beam('iron',u,l+(t-l)*j/3,deep+.038,w,.032,.039,iron);
      }
    }
    for(let n=0;n<11;n++){
      const d=(i+1)*791+n*271,amount=.04+.276*(1+Math.cos(d*.674+u))*.5;
      const x=u+Math.sin(d*3.579)*w*.51,y=l-.157;
      panel('plaster',x-.035,x+.034,y-amount,y,.011,n%2?'#c6a68c':'#d1b49c');
      panel('stone',x-.038,x+.027,y+.006,y+.104,.099,n%2?'#987c65':'#a38470');
    }
  }
  for(const u of [length*.091+step*2.5,length*.091+step*7.5,.156]){
    const bottom=base(u)-.174,joint=low-.65;
    beam('iron',u,(joint+bottom)/2,.089,.123,joint-bottom,.132,'#774d41');
    beam('iron',u,(joint+eave)/2,.091,.143,eave-joint,.151,'#c9b9a2');
    for(let y=joint-.03;y<eave-.33;y+=2.835)beam('iron',u,y,.095,.173,.086,.173,'#99836d');
  }
  beam('stone',length/2,eave-.123,.036,length,.244,.157,'#bbab96');
  beam('iron',length*.44,low-.205,.088,length*.876,.032,.032,'#52483d');
  // Small ventilator beside the open eastern apron.
  const air=length-1.457,baseY=base(air)+.836;
  panel('iron',air-.568,air+.568,baseY,baseY+.368,.037,'#514739');
  for(let j=-4;j<=4;j++)beam('iron',air+j*.12,baseY+.184,.052,.022,.371,.038,'#827564');
  return {length,openings,nx,nz,x,z,deep,a};
}
