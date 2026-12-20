import {elevation} from './street-elevation.js';

// c. Moncofa looking north. The breather blocks, porch and sea-green
// house are interpretations of the 2016 panorama. Keep the 2026 plot
// outlines and use the registered eaves of each viewer, including slopes.
const fronts=new Map([
 ['cat-1009101YK4010N_part1-0','porch'],
 ['cat-1008401YK4010N_part1-0','corner'],
 ['cat-1008402YK4010N_part1-0','green'],
 ['cat-1008403YK4010N_part1-0','garage'],
 ['cat-1008404YK4010N_part1-0','white']
]);
export function moncofaFront(id,nx,nz,len){
 const kind=fronts.get(id);
 if(!kind)return;
 if(kind==='porch')return nx>.88&&len>10&&len<11.7?kind:null;
 if(kind==='corner'&&nz<-.89&&len>9)return 'canal';
 return nx<-.85&&len>3.5?kind:null;
}

export function emitMoncofa({kind,a,b,sign,heightAt,roofAt,emit}){
 const drawing=elevation(sign<0?[a,b]:[b,a],heightAt,roofAt,emit);
 const {length:w,path,base,quad,block,panel,pipe}=drawing;
 const floor=base(w*.5)+.165,roof=Math.min(...path.map(p=>p.h));
 const green=kind==='green'||kind==='corner',wall=green?'#66867a':'#e7e4dc';
 const concrete='#c4beb0',rust='#9a5440',ivory='#edebe3',steel='#727879',dark='#343434';
 const coping=green?'#a0543f':'#9e5347';
 let doors=0,windows=0;
 const sill=green?'#ba805e':'#c3c0b5';
 panel(.004,w-.004,floor-1.11,roof,.022,wall);
 panel(.004,w-.004,floor-.84,floor+.31,.0245,sill);
 panel(.004,w-.004,roof-.265,roof-.115,.025,green?'#82a099':'#ddd6cb');
 block(.004,w-.004,roof-.105,roof+.046,-.06,.143,coping);
 block(.03,w-.03,floor-.17,floor+.04,-.04,green?.52:.235,concrete,green?'#b4775d':concrete);
 function gate(x,width,h,colour,bars=false){
  const l=x-width/2,r=x+width/2,t=floor+h;
  doors++;
  panel(l-.08,r+.08,floor-.066,t+.14,.046,'#48403b');
  panel(l,r,floor+.019,t,.052,colour);
  for(let i=1;i<width/.125;i++)panel(l+i*.125,l+i*.125+.009,floor+.043,t,.059,'#59564f');
  for(const p of [l,r])block(p-.036,p+.036,floor-.012,t+.084,.052,.098,colour);
  block(l-.064,r+.064,t+.05,t+.131,.064,.121,colour);
  block(l+.084,l+.19,floor+1.06,floor+1.095,.055,.114,steel);
  if(!bars)return;
  panel(l,r,t-.43,t,.06,dark);
  for(let u=l+.04;u<r;u+=.136)panel(u,u+.028,t-.44,t,.073,steel);
  block(l,r,t-.472,t-.416,.072,.10,steel);
 }
 function windowAt(x,width,bottom=1,h=1.12){
  windows++;
  const l=x-width/2,r=x+width/2,k=floor+bottom;
  panel(l-.068,r+.068,k-.1,k+h+.074,.046,'#ccc8ba');
  panel(l,r,k,k+h,.06,'#2b4240',1+(x*109|0));
  for(let i=0;i<width/.145;i++){
   const u=l+.024+i*.145;
   block(u,u+.024,k,k+h,.075,.121,'#2b3734');
  }
  block(l-.094,r+.094,k-.073,k,.041,.178,concrete);
  block(l-.044,r+.044,k+h,k+h+.076,.063,.137,concrete);
 }
 function vents(l,r){
  const n=Math.floor((r-l)/.388),step=(r-l)/n;
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const a=l+i*step,b=a+step-.032,y=roof-.77+j*.191;
   panel(a,b,y,y+.14,.052,dark);
   for(const s of [-1,1]){
    const x=s>0?a:b;
    quad([x,y,.054],[x+s*.083,y+.045,.054],[x+s*.083,y+.091,.054],[x,y+.14,.054],ivory);
   }
  }
 }
 if(kind==='porch'){
  const depth=2.21,H=Math.min(roof-.13,floor+2.94);
  gate(w*.18,1.04,2.2,'#645853');
  windowAt(w*.58,1.12,1.56,.74);windowAt(w*.865,1.08,1.04,1.05);
  block(0,w,H-.18,H,-.08,depth,ivory,'#d7cdb7',ivory);
  for(let i=0;i<5;i++){
   const u=.125+i*(w-.25)/4;
   block(u-.115,u+.115,base(u)-.43,H-.17,depth-.224,depth,ivory);
  }
  block(.056,w*.49,floor-.52,floor+.85,depth-.17,depth,ivory);
  block(w*.49,w-.07,floor-.29,floor+.093,-.012,depth,'#beb6a5');
 }else if(kind==='garage'||kind==='white'){
  gate(w*.23,2.48,2.49,steel,true);
  gate(w*.506,.97,2.14,'#848580');
  vents(w*.185,w*.394);vents(w*.444,w*.59);vents(w*.66,w*.956);
  pipe(w*.618,floor-.17,roof-.12,'#b3b0a7');
 }else if(kind==='canal'){
  for(const t of [.21,.59,.82])windowAt(w*t,.95,1.47,.72);
  block(0,w,roof-.33,roof-.14,-.035,.312,ivory);
 }else{
  gate(w*.37,1.012,2.25,'#613c2c');
  windowAt(w*.776,.92);
  block(.014,w-.014,roof-.37,roof-.113,-.043,.72,'#b2ae98',coping,ivory);
  pipe(w*.09,floor-.21,roof-.372,'#b4b1a3');
 }
 return {kind,doors,windows,faces:drawing.faces};
}
