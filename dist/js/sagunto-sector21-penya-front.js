// Two north-facing stretches of one cadastral body. 2014 Catastro provides
// the opening sequence; colours and dimensions are interpreted, not surveyed.
const id='cat-3458211YJ3935G_part1-0';
const west=Object.freeze({key:'penya2a',part:'west',id,berenguer:1,territory:22,min:8.94,max:9.33});
const east=Object.freeze({key:'penya2a',part:'east',id,berenguer:2,territory:21,min:7.78,max:8.21});
export function penyaFront(partId,edge,viewer){
 if(partId!==id||!(viewer==='berenguer'||viewer==='territory'))return null;
 return [west,east].find(x=>x[viewer]===edge)??null;
}
export function emitPenyaFront({front,a,b,sign,roofAt,groundAt,emit}){
 if(front!==west&&front!==east)return 0;
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(L>front.min&&L<front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(Math.abs(nx)<.10&&nz<-.99))return 0;
 const [s,t]=a.x<=b.x?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u)),base=ground(.5);
 const g=Array.from({length:13},(_,i)=>ground(i/12)),r=g.map((_,i)=>top(i/12));
 if(![base,...g,...r].every(Number.isFinite)||Math.max(...g)-Math.min(...g)>1.65)return 0;
 const cap=Math.min(...r)-base;
 if(cap<6.45)return 0;
 const grade=u=>ground(u)-base,e=front===east;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];};
 let count=0;
 const put=(p,c)=>{emit(p.map(v=>at(...v)),c);count++;};
 const rect=(l,r,b,t,c,d)=>{if(r>l&&t>b&&l>.001&&r<.999)put([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);};
 const plaster=e?['#ded6c6','#e3daca','#e0d8c8']:['#ded7be','#dfd8bf','#e3dcc5'];
 const skirting=['#706963','#756e66','#706a64','#777067'];
 const stone=(u)=>.76+grade(u)*.70;
 for(let i=0;i<14;i++){
   const l=.002+i*.996/14,r=l+.996/14,d=.023;
   put([[l,grade(l)-.065,d],[r,grade(r)-.065,d],[r,cap+1.6,d],[l,cap+1.6,d]],plaster[i%3]);
   put([[l,grade(l)-.06,.029],[r,grade(r)-.06,.029],[r,stone(r),.029],[l,stone(l),.029]],skirting[i%4]);
   put([[l,stone(l)-.04,.037],[r,stone(r)-.04,.037],[r,stone(r)+.025,.037],[l,stone(l)+.025,.037]],'#a59b8c');
   put([[l,grade(l)+.13,.034],[r,grade(r)+.13,.034],[r,grade(r)+.16,.034],[l,grade(l)+.16,.034]],'#918677');
   rect(l,r,cap-.27,cap-.13,'#c7bdab',.048);
 }
 const opening=(m,w,foot,head,kind)=>{
   const l=m-w/2,r=m+w/2;
   rect(l-.012,r+.012,foot-.035,head+.062,'#9b8a73',.043);
   rect(l,r,foot,head,'#494336',.057);
   rect(l+.010,r-.010,foot+.044,head-.054,'#8e6242',.064);
   rect(m-.003,m+.003,foot+.055,head-.050,'#aa7751',.074);
   if(kind==='grille')rect(l+.016,r-.016,foot+.31,head-.055,'#b4a490',.071);
   const railTop=kind==='rail'?foot+.57:head-.065;
   const dark='#393833',nn=kind==='small'?6:11;
   for(let j=0;j<nn;j++){
     const v=l+.003+j*(r-l-.006)/(nn-1);
     rect(v-.0018,v+.0018,foot+.034,railTop,dark,.111);
   }
   for(const H of [foot+.036,railTop-.018,...(kind==='grille'?[(foot+railTop)*.5]:[])])rect(l-.003,r+.003,H,H+.026,dark,.117);
   rect(l-.013,r+.013,foot-.056,foot-.013,'#beb29d',.127);
 };
 const door=(m,w,isGarage)=>{
   const l=m-w/2,r=m+w/2,foot=grade(m)+.04,head=foot+(isGarage?2.36:2.08);
   rect(l-.016,r+.016,foot-.02,head+.10,'#8a7863',.044);
   rect(l,r,foot,head,'#805131',.058);
   if(isGarage){
     for(const [x,y] of [[l+.012,m-.006],[m+.006,r-.012]]){
       rect(x,y,foot+.045,head-.05,'#ac7649',.067);
       rect(x+.012,y-.012,head-.46,head-.19,'#302d27',.078);
       for(let j=1;j<10;j++){const v=x+.014+(y-x-.028)*j/10;rect(v-.0015,v+.0015,head-.45,head-.20,'#67533d',.089);}
       for(const h of [.11,.72,1.30,1.82])rect(x+.002,y-.002,foot+h,foot+h+.043,'#855535',.086);
       for(let j=1;j<9;j++){const v=x+(y-x)*j/9;rect(v-.001,v+.001,foot+.11,head-.50,j%2?'#9d663b':'#b28254',.074);}
     }
   }else{
     for(let j=1;j<8;j++){const v=l+(r-l)*j/8;rect(v-.0018,v+.0018,foot+.08,head-.067,'#9d6c44',.071);}
   }
   rect(l-.013,r+.013,foot-.045,foot-.012,'#8f8271',.122);
 };
 const low=Math.min(3.28,cap*.46),high=Math.min(5.74,cap-.88);
 const tall=(m,w)=>opening(m,w,low-.18,Math.min(low+1.52,high-.36),'grille');
 const upper=(m,w)=>opening(m,w,high-.25,Math.min(high+.97,cap-.37),'rail');
 if(e){
   door(.43,.42,true);
   tall(.424,.216);upper(.424,.152);
   // No copy of the gate onto the connected return, or to the separate
   // door partly visible beyond this portion in the cadastral image.
   opening(.091,.090,grade(.091)+.95,grade(.091)+1.58,'small');
 }else{
   door(.115,.158,false);
   for(const m of [.337,.571,.805])opening(m,.088,grade(m)+.88,grade(m)+1.55,'small');
   for(const m of [.194,.532,.826]){tall(m,.174);upper(m,.136);}
 }
 return count;
}
