// Two ordinary façades on n'Amàlia Danés, supported by exact 30-06-2014
// Catastro photos. Workshop proportions are not a survey of height or finish.
const five=Object.freeze({
 key:'amaliaDanes5',id:'cat-3458301YJ3935G_part1-0',atlas:1,territory:3,
 min:10.0,max:10.4,nx:-.983,nz:-.185
});
const ten=Object.freeze({
 key:'amaliaDanes10',id:'cat-3358415YJ3935G_part1-0',atlas:3,territory:3,
 min:6.60,max:6.96,nx:.694,nz:.720
});
export function amaliaDanesFront(id,edge,viewer){
 const front=id===five.id?five:id===ten.id?ten:null;
 return front&&(viewer==='atlas'||viewer==='territory')&&front[viewer]===edge?front:null;
}
export function emitAmaliaDanesFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(front===five||front===ten)||!(L>front.min&&L<front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(Math.abs(nx-front.nx)<.04&&Math.abs(nz-front.nz)<.048))return 0;
 const isTen=front===ten;
 const [s,t]=(isTen?a.x<b.x:a.z<b.z)?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u)),base=ground(.50);
 const us=Array.from({length:13},(_,i)=>.002+.996*i/12),g=us.map(ground),e=us.map(top);
 const cap=Math.min(...e)-base;
 if(![base,...g,...e].every(Number.isFinite)||cap<4.2||Math.max(...g)-Math.min(...g)>2.35)return 0;
 const grade=u=>ground(u)-base;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.020),z+nz*d];};
 let count=0;
 const polygon=(points,col)=>{
  emit(points.map(p=>at(...p)),col);count++;
 };
 const box=(l,r,b,t,c,d)=>{
  if(t>b&&r>l&&l>.001&&r<.999)polygon([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 };
 const baseBand=(l,r,h,col,d)=>polygon([[l,grade(l)-.06,d],[r,grade(r)-.06,d],[r,h,d],[l,h,d]],col);
 const archColors=['#b8a78c','#b3a28b','#ae9c81','#baac95'];
 const plaster=isTen?['#cb9e7f','#c89a7b','#cf9f80']:['#e1d9c7','#e4dccb','#ded6c4'];
 for(let i=1;i<us.length;i++){
  const l=us[i-1],r=us[i];
  baseBand(l,r,cap+1.6,plaster[i%3],.019);
  if(isTen){
   baseBand(l,r,.82,archColors[i%4],.028);
   const v=l+.002;
   box(v,r-.002,.47,.488,'#9b8a71',.031);
  }else{
   baseBand(l,r,Math.min(3.30,cap*.52),['#bcb09d','#c3b6a4','#b9ac9a','#c5b8a6'][i%4],.027);
  }
 }
 const window=(l,r,b,t,lime,screen='shutter')=>{
  box(l-.011,r+.011,b-.039,t+.049,lime,.047);
  box(l,r,b,t,'#48433c',.055);
  if(screen==='shutter')box(l+.008,r-.008,b+.043,t-.035,'#c1b399',.061);
  if(screen==='grille'){
   box(l+.008,r-.008,b+.039,t-.042,'#68533e',.062);
   for(let j=1;j<=7;j++){const v=l+j*(r-l)/8;box(v-.0019,v+.0019,b+.024,t-.028,'#443e35',.084);}
   for(const z of [b+.094,(b+t)/2,t-.11])box(l-.003,r+.003,z,z+.025,'#443e35',.093);
  }
  box(l-.014,r+.014,b-.056,b-.022,lime,.119);
 };
 if(isTen){
  // Stone voussoirs around the timber arch, with a glazed sidelight each side.
  const m=.394,inner=.162,outer=.202,dg=grade(m),foot=dg+.032,spring=dg+1.52;
  const innerRise=1.03,outerRise=1.34;
  const arc=(angle,rise,r,d)=>[m+r*Math.cos(angle),spring+rise*Math.sin(angle),d];
  box(m-outer,m-inner,foot,spring,archColors[0],.065);
  box(m+inner,m+outer,foot,spring,archColors[2],.065);
  const wood='#a67446';
  box(m-inner,m+inner,foot,spring,'#3f3831',.057);
  for(let j=0;j<18;j++){
   const h=Math.PI*(1-j/18),k=Math.PI*(1-(j+1)/18);
   polygon([[m,spring,.057],arc(k,innerRise,inner,.057),arc(h,innerRise,inner,.057)],'#3f3831');
   polygon([arc(h,innerRise,inner,.069),arc(k,innerRise,inner,.069),
    arc(k+.005,outerRise,outer,.071),arc(h-.005,outerRise,outer,.071)],archColors[j%4]);
  }
  const l=m-.080,r=m+.061;
  box(l,r,foot+.02,spring,wood,.077);
  const woodTop=u=>spring+innerRise*Math.sqrt(1-((u-m)/inner)**2)-.018;
  for(let j=0;j<8;j++){
   const x=l+(r-l)*j/8,y=l+(r-l)*(j+1)/8;
   polygon([[x,spring,.077],[y,spring,.077],[y,woodTop(y),.077],[x,woodTop(x),.077]],wood);
  }
  for(let j=0;j<8;j++){
   const b=foot+.17+j*.234;
   polygon([[l+.005,b,.085],[r-.005,b+.13,.085],[r-.005,b+.157,.085],[l+.005,b+.027,.085]],j%2?'#8f5d35':'#c99860');
  }
  for(const [x,y] of [[m-.151,l-.005],[r+.006,m+.151]]){
   box(x,y,foot+.07,spring-.03,'#46423b',.079);
   box(x,y,foot+.60,foot+.665,'#aa8051',.090);
   box(x-.002,x+.007,foot+.04,spring-.018,'#af8253',.090);
   box(y-.007,y+.002,foot+.04,spring-.018,'#af8253',.090);
  }
  box(m-.002,m+.033,foot+.95,foot+.981,'#c1b079',.111);
  box(m-inner-.01,m+inner+.01,foot-.035,foot+.028,'#a29784',.125);
  window(.664,.835,grade(.755)+1.08,grade(.755)+2.22,'#ac8c75','grille');
  const upper=Math.max(2.84,Math.min(3.72,cap-1.42));
  window(.247,.488,upper,upper+1.43,'#e1c4a6','open');
  for(let j=0;j<12;j++){const v=.252+j*.229/11;box(v-.00145,v+.00145,upper+.01,upper+.49,'#4e4840',.102);}
  box(.247,.488,upper+.48,upper+.505,'#4e4840',.110);
  window(.664,.817,upper+.090,upper+1.37,'#ba9b80','grille');
 }else{
  // Wooden gate and two fully visible upstairs openings; the partial left
  // opening is not reconstructed from the crop.
  const l=.359,r=.689,dg=grade(.526),lo=dg+.05,hi=dg+2.28;
  box(l-.018,r+.019,lo-.047,hi+.173,'#968c7e',.039);
  box(l,r,lo,hi,'#80533b',.052);
  for(let i=0;i<34;i++){
   const u=l+.004+i*(r-l-.008)/34;
   box(u,u+.00675,lo+.035,hi-.039,i%4===0?'#ab7751':i%3===0?'#8c6044':'#9c6a48',.066);
   if(i%2===0)box(u+.001,u+.0035,lo+1.01,lo+1.043,'#493f35',.083);
  }
  box(.523,.528,lo+.028,hi-.032,'#604536',.082);
  box(.592,.607,lo+.91,lo+.938,'#554a3b',.087);
  const upper=Math.max(3.05,Math.min(4.44,cap-1.60));
  for(const [x,y] of [[.374,.536],[.707,.848]]){
   window(x,y,upper,upper+1.46,'#b3906b');
   for(let j=0;j<8;j++){const z=x+j*(y-x)/7;box(z-.0014,z+.0014,upper+.015,upper+.285,'#89775c',.087);}
   box(x-.003,y+.003,upper+.279,upper+.299,'#89775c',.092);
  }
  box(.009,.991,cap-.32,cap-.274,'#c0ab8b',.067);
 }
 return count;
}
