import {naMarcena13Front,emitNaMarcena13Front} from './sagunto-sector21-na-marcena13-front.js';
import {piscinaPalFront,emitPiscinaPalFront} from './sagunto-sector21-piscina-pal-front.js';
import {palos24Front,emitPalos24Front} from './sagunto-sector21-palos24-front.js';
import {santTomeuFront,emitSantTomeuFront} from './sagunto-sector21-tomeu-fronts.js';
import {penyaFront,emitPenyaFront} from './sagunto-sector21-penya-front.js';
import {amaliaDanesFront,emitAmaliaDanesFront} from './sagunto-sector21-amalia-fronts.js';
import {santRamonFront,emitSantRamonFront} from './sagunto-sector21-sant-ramon-fronts.js';
import {alcoi7Front,emitAlcoi7Front} from './sagunto-sector21-alcoi7-front.js';
import {alcoi9Front,emitAlcoi9Front} from './sagunto-sector21-alcoi9-front.js';
import {bon12Front,emitBon12Front} from './sagunto-sector21-bon12.js';
import {andreuOddFront,emitAndreuOddFront} from './sagunto-sector21-andreu-odd.js';
import {andreu14Front,emitAndreu14Front} from './sagunto-sector21-andreu14-front.js';
import {andreu12Front,emitAndreu12Front} from './sagunto-sector21-andreu12-front.js';
import {andreu16Front,emitAndreu16Front} from './sagunto-sector21-andreu16-front.js';
import {andreu10Front,emitAndreu10Front} from './sagunto-sector21-andreu10-front.js';
import {andreuEvenFront,emitAndreuEvenFront} from './sagunto-sector21-andreu-even.js';
import {andreu2Front,emitAndreu2Front} from './sagunto-sector21-andreu2-front.js';
import {abril9Front,emitAbril9Front} from './sagunto-sector21-abril9-front.js';
import {palmeraEvenFront,emitPalmeraEvenFront} from './sagunto-sector21-palmera-even.js';
import {palmera1Front,emitPalmera1Front} from './sagunto-sector21-palmera1.js';
import {abrilHospitalFront,emitAbrilHospitalFront} from './sagunto-sector21-abril-hospital-fronts.js';
import {abril12Front,emitAbril12Front} from './sagunto-sector21-abril12-front.js';
import {abril14Front,emitAbril14Front} from './sagunto-sector21-abril14-front.js';
import {abrilWestFront,emitAbrilWestFront} from './sagunto-sector21-abril-west-fronts.js';
import {abril11Front,emitAbril11Front} from './sagunto-sector21-abril11-front.js';
import {palmera3Front,emitPalmera3Front} from './sagunto-sector21-palmera-3.js';
import {palmeraWestFront,emitPalmeraWestFront} from './sagunto-sector21-palmera-west.js';
import {palmeraEndFront,emitPalmeraEndFront} from './sagunto-sector21-palmera-front.js';

// Documented sector 21 fronts matched to exact cadastral parts and street edges.
// References: PEPCHAS Tome I, cadastral photography and the corresponding sector notes.
// Approximate elevational proportions only: solid walls and roofs are unchanged.
const fronts={
 'cat-3259506YJ3935N_part4-0':{atlas:1,territory:12,face:-1,min:5.25,max:5.6,key:'bs9'},
 'cat-3259505YJ3935G_part2-0':{atlas:1,territory:1,face:-1,min:3.85,max:4.2,key:'bs11'},
 'cat-3259504YJ3935G_part2-0':{atlas:1,territory:1,face:-1,min:3.85,max:4.7,key:'bs13'},
 'cat-3259503YJ3935G_part4-0':{atlas:1,territory:14,face:-1,min:7.3,max:8.6,key:'bs15'},
 'cat-3259517YJ3935G_part2-0':{atlas:2,territory:4,face:1,min:3.6,max:4.5,key:'nm12'},
 'cat-3259502YJ3935G_part3-0':{atlas:1,territory:4,face:-1,min:8.8,max:9.8,key:'bs17'},
 'cat-3259515YJ3935G_part2-0':{atlas:4,territory:0,face:1,min:3.4,max:4.2,key:'nm8'},
 'cat-3259516YJ3935G_part1-0':{atlas:11,territory:5,face:1,min:2.8,max:3.5,key:'nm10'},
 'cat-3259518YJ3935G_part3-0':{atlas:3,territory:3,face:1,min:7.1,max:8.1,key:'nm14'},
 'cat-3259519YJ3935G_part2-0':{atlas:3,territory:5,face:1,min:5.25,max:6.25,key:'nm16'},
 'cat-3559815YJ3935H_part2-0':{atlas:3,territory:2,face:1,min:12.45,max:12.80,key:'enjouCastell15'},
 'cat-3360811YJ3936A_part1-0':{atlas:0,territory:14,axis:'south',min:12,max:12.36,key:'hospitalPlaque'},
 'cat-3360805YJ3936A_part15-0':{atlas:0,territory:2,axis:'south',min:15.36,max:15.84,key:'hospital11Lower'},
};

// CEAM, Plaça de l'Hospital 10: only the two east-facing stretches visible
// in the 2021 photograph. Source ring subdivision differs between viewers.
const ceamStrip=(key,min,max,u0,u1)=>({key,face:1,min,max,u0,u1});
const ceam={
 'cat-3360812YJ3936A_part4-0':{
  atlas:{0:ceamStrip('ceamCenter',7.45,7.88,0,1)},
  territory:{5:ceamStrip('ceamCenter',2.92,3.15,0,.395),6:ceamStrip('ceamCenter',4.50,4.82,.395,1)}
 },
 'cat-3360812YJ3936A_part5-0':{
  atlas:{13:ceamStrip('ceamEntry',8.00,8.38,0,1.249)},
  territory:{1:ceamStrip('ceamEntry',6.42,6.74,0,1)}
 }
};

// Bon Succés 7: one frontage turns slightly before reaching the building to
// the north. Keep the two exposed edges separate from the rear and party walls.
const bon7='cat-3259507YJ3935G_part3-0';
const bon7Main={key:'bs7Main',face:-1,min:4.26,max:4.62};
const bon7Bend={key:'bs7Bend',face:-1,min:2.17,max:2.42,normalMin:.75};
const bon7Edges={atlas:{1:bon7Main,2:bon7Bend},territory:{8:bon7Main,7:bon7Bend}};

// Bon Succés 14, photographed from the east in 2014. The Atlas has
// one continuous street edge; the Simulator has a lower part in front
// of two shorter edges of the upper part. Clip one elevation, don't
// duplicate the same row of openings on the overlapping solids.
const bon14Lower='cat-3259429YJ3935G_part1-0';
const bon14Upper='cat-3259429YJ3935G_part3-0';
const bon14Strip=(min,max,u0,u1,v0,v1)=>({key:'bs14',face:1,normalMin:.80,min,max,u0,u1,v0,v1});
const bon14Edges={
 atlas:{[bon14Upper]:{5:bon14Strip(5.31,5.63,0,1,0,1)}},
 territory:{
  [bon14Lower]:{4:bon14Strip(5.34,5.65,0,1,0,.61)},
  [bon14Upper]:{3:bon14Strip(2.03,2.21,0,.385,.61,1),4:bon14Strip(3.29,3.49,.385,1,.61,1)}
 }
};

export function sector21Front(id,edge,viewer='atlas'){
 const naMarcena13=naMarcena13Front(id,edge,viewer);
 if(naMarcena13)return naMarcena13;
 const piscina=piscinaPalFront(id,edge,viewer);
 if(piscina)return piscina;
 const palos=palos24Front(id,edge,viewer);
 if(palos)return palos;
 const tomeu=santTomeuFront(id,edge,viewer);
 if(tomeu)return tomeu;
 const penya=penyaFront(id,edge,viewer);
 if(penya)return penya;
 const amalia=amaliaDanesFront(id,edge,viewer);
 if(amalia)return amalia;
 const sant=santRamonFront(id,edge,viewer);
 if(sant)return sant;
 const alcoi7=alcoi7Front(id,edge,viewer);
 if(alcoi7)return alcoi7;
 const alcoi9=alcoi9Front(id,edge,viewer);
 if(alcoi9)return alcoi9;
 const bon12=bon12Front(id,edge,viewer);
 if(bon12)return bon12;
 const odd=andreuOddFront(id,edge,viewer);
 if(odd)return odd;
 const andreu14=andreu14Front(id,edge,viewer);
 if(andreu14)return andreu14;
 const andreu12=andreu12Front(id,edge,viewer);
 if(andreu12)return andreu12;
 const andreuSouth=andreu16Front(id,edge,viewer);
 if(andreuSouth)return andreuSouth;
 const andreu10=andreu10Front(id,edge,viewer);
 if(andreu10)return andreu10;
 const andreuPair=andreuEvenFront(id,edge,viewer);
 if(andreuPair)return andreuPair;
 const andreu=andreu2Front(id,edge,viewer);
 if(andreu)return andreu;
 const number9=abril9Front(id,edge,viewer);
 if(number9)return number9;
 const palmera=palmeraEndFront(id,edge,viewer);
 if(palmera)return palmera;
 const west=palmeraWestFront(id,edge,viewer);
 if(west)return west;
 const number3=palmera3Front(id,edge,viewer);
 if(number3)return number3;
 const even=palmeraEvenFront(id,edge,viewer);
 if(even)return even;
 const number1=palmera1Front(id,edge,viewer);
 if(number1)return number1;
 const abril=abril11Front(id,edge,viewer);
 if(abril)return abril;
 const abrilWest=abrilWestFront(id,edge,viewer);
 if(abrilWest)return abrilWest;
 const number14=abril14Front(id,edge,viewer);
 if(number14)return number14;
 const number12=abril12Front(id,edge,viewer);
 if(number12)return number12;
 const hospital=abrilHospitalFront(id,edge,viewer);
 if(hospital)return hospital;
 const bon14=bon14Edges[viewer]?.[id]?.[edge];
 if(bon14)return bon14;
 if(id===bon7)return bon7Edges[viewer]?.[edge]??null;
 const section=ceam[id]?.[viewer]?.[edge];
 if(section)return section;
 const row=fronts[id];
 return row?.[viewer]===edge?row:null;
}

export function emitSector21Front({front,a,b,sign,roofAt,groundAt,emit}){
 if(front?.key==='naMarcena13Main')return emitNaMarcena13Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='piscinaPal')return emitPiscinaPalFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='palos24')return emitPalos24Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='santTomeu')return emitSantTomeuFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='penya2a')return emitPenyaFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='amaliaDanes5'||front?.key==='amaliaDanes10')return emitAmaliaDanesFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='santRamon6'||front?.key==='santRamon10')return emitSantRamonFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='alcoi7')return emitAlcoi7Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='alcoi9')return emitAlcoi9Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='bon12')return emitBon12Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreuOdd')return emitAndreuOddFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreu14')return emitAndreu14Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreu12')return emitAndreu12Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreu16')return emitAndreu16Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreu10')return emitAndreu10Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreu4'||front?.key==='andreu6')return emitAndreuEvenFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='andreu2')return emitAndreu2Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='abril9North'||front?.key==='abril9Return')return emitAbril9Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='abril21'||front?.key==='abril23')return emitAbrilHospitalFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='abril12')return emitAbril12Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='abril14')return emitAbril14Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='abril15'||front?.key==='abril19')return emitAbrilWestFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='abril11')return emitAbril11Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='palmera2'||front?.key==='palmera4')return emitPalmeraEvenFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='palmera1')return emitPalmera1Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='palmera3')return emitPalmera3Front({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='palmeraWest')return emitPalmeraWestFront({front,a,b,sign,roofAt,groundAt,emit});
 if(front?.key==='palmeraEnd')return emitPalmeraEndFront({front,a,b,sign,roofAt,groundAt,emit});
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<front.min||length>front.max)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 const south=front.axis==='south';
 if((south?nz:nx*front.face)<(front.normalMin??(south?.92:.85)))return 0;
 // West face: north is left. East face: south is left. South face: west is left.
 const start=(south?a.x<b.x:(a.z-b.z)*front.face>0)?a:b,end=start===a?b:a;
 const at=(u,level,d)=>{
  const x=start.x+(end.x-start.x)*u,z=start.z+(end.z-start.z)*u;
  const g=groundAt(x,z),r=roofAt(x,z);
  return [x+nx*d,g+(r-g)*level,z+nz*d];
 };
 if(![0,.25,.5,.75,1].every(u=>{
  const lo=at(u,0,0)[1],hi=at(u,1,0)[1];
  return Number.isFinite(lo+hi)&&hi-lo>4.5;
 }))return 0;
 let count=0;
 const poly=(ps,c)=>{emit(ps,c);count++;};
 const rect=(l,r,b,t,c,d=.03)=>{
  if(l<0||r>1||r<=l||t<=b)return;
  poly([at(l,b,d),at(r,b,d),at(r,t,d),at(l,t,d)],c);
 };
 const shutter=(l,r,b,t,c,d=.055)=>{
  rect(l,r,b,t,'#c7ab82',d);
  rect(l+.013,r-.013,b+.009,t-.01,c,d+.006);
  for(let i=1;i<18;i++)rect(l+.016,r-.016,b+(t-b)*i/18,b+(t-b)*i/18+.0016,'#95846e',d+.009);
 };
 const opening=(l,r,b,t,{frame='#c8c0ab',glass='#483c31',bars=0,kind='window'}={})=>{
  rect(l-.016,r+.016,b-.009,t+.009,frame,.062);
  rect(l,r,b,t,glass,.074);
  for(let i=1;i<=bars;i++){
   const u=l+(r-l)*i/(bars+1);
   rect(u-.003,u+.003,b,t,kind==='door'?'#6e5945':'#3e3b32',.087);
  }
  if(kind==='window')rect(l-.013,r+.013,b-.01,b,'#958576',.102);
 };
 const balcony=(l,r,b,span)=>{
  poly([at(l,b,.036),at(r,b,.036),at(r,b,span),at(l,b,span)],'#9b7a56');
  rect(l,r,b-.022,b,'#a4764c',span);
  poly([at(l,b-.022,.033),at(l,b-.022,span),at(l,b,span),at(l,b,.033)],'#8b6949');
  poly([at(r,b-.022,.033),at(r,b,.033),at(r,b,span),at(r,b-.022,span)],'#8b6949');
  const rail='#524a3b';
  rect(l,r,b+.092,b+.098,rail,span+.007);
  rect(l,r,b+.014,b+.019,rail,span+.007);
  for(let i=0;i<18;i++){
   const u=l+.007+(r-l-.014)*i/17;
   rect(u-.002,u+.002,b+.017,b+.094,rail,span+.008);
  }
 };

 const base=(wall,socle,h)=>{
  rect(.002,.998,-.015,.992,wall);
  rect(.004,.996,-.012,h,socle,.039);
 };
 const timber=(l,r,b,t,c,frame='#9b7c55')=>{
  rect(l-.012,r+.012,b,t+.011,frame,.062);
  rect(l,r,b,t,c,.074);
  for(let i=1;i<13;i++){
   const u=l+(r-l)*i/13;
   rect(u-.0018,u+.0018,b,t,'#71593b',.081);
  }
  rect(l,r,t-.035,t-.024,'#6f563b',.084);
 };
 const grille=(l,r,b,t,c='#655a4b')=>{
  opening(l,r,b,t,{frame:'#a49680',glass:'#39382e',bars:0,kind:'door'});
  for(let i=0;i<8;i++){
   const u=l+(r-l)*(i+.5)/8;
   rect(u-.003,u+.003,b,t,c,.099);
  }
  rect(l,r,t-.043,t-.033,c,.106);
 };
 const line=(y,c='#968774')=>rect(.008,.992,y,y+.009,c,.058);
 if(front.key==='bs7Main'||front.key==='bs7Bend'){
  // Two cadastral views show the barred side of the entrance and confirm the
  // junction with No. 9. Use modeled openings, not the contents of the images.
  base('#d9d3c5','#8d8377',.197);
  rect(.009,.991,.948,.988,'#bb9780',.045);
  if(front.key==='bs7Main'){
   opening(.151,.444,.013,.412,{frame:'#c0b9a7',glass:'#342f2b',bars:5,kind:'door'});
   rect(.151,.444,.365,.382,'#a8a29a',.111);
   opening(.710,.930,.222,.399,{frame:'#b9b29f',glass:'#494640',bars:7});
   opening(.226,.570,.558,.837,{frame:'#bcb4a7',glass:'#3f3933'});
   balcony(.108,.711,.530,.34);
   rect(.111,.707,.511,.529,'#c7bca9',.343);
  }else{
   opening(.330,.714,.013,.450,{frame:'#aba99d',glass:'#414341',bars:6,kind:'door'});
   rect(.329,.714,.191,.213,'#a8aaa4',.108);
   rect(.329,.714,.365,.384,'#a0a49d',.108);
  }
 }else if(front.key==='bs14'){
  // Lower part ends at its own eave; the split upper edges retain their
  // original setback. The ratio is a visual registration, not a survey.
  const du=front.u1-front.u0;
  const patch=(l,r,b,t,c,d=.043)=>{
   const u=Math.max(.001,(l-front.u0)/du),v=Math.min(.999,(r-front.u0)/du);
   if(v<=u)return;
   const band=front.v1-front.v0;
   // Upper edges already extend from grade to the upper eave. Hide
   // everything below their overlap with the separate street-front part.
   const lo=Math.max(front.v0,b),hi=Math.min(front.v1,t);
   if(hi<=lo)return;
   const scale=front.v0===0?band:1;
   rect(u,v,lo/scale,hi/scale,c,d);
  };
  patch(0,1,0,1,'#993e33');
  patch(0,1,0,.387,'#b28a68',.063);
  for(let i=1;i<23;i++){
   const y=.016*i;
   patch(.003,.997,y,y+.0017,'#c1a085',.065);
   if(i<5)continue;
   for(let j=0;j<12;j++){
    const u=(j+(i%2?.5:0))/12;
    patch(u,u+.0018,y+.002,y+.016,'#bda085',.067);
   }
  }
  patch(0,1,0,.092,'#8e877d',.077);
  patch(0,1,.091,.102,'#b8ab9a',.087);
  patch(0,1,.381,.394,'#4b4038',.098);
  const bay=(l,r,b,t,cap,inside,depth)=>{
   patch(l-.024,r+.024,b-.013,t+.017,cap,depth);
   patch(l,r,b,t,inside,depth+.019);
   patch(l-.010,r+.010,t+.009,t+.022,'#ded0ad',depth+.008);
   patch(l-.015,r+.015,b-.007,b+.003,'#c2af8d',depth+.035);
  };
  // Looking west, the dark grille is to the left of the door by No. 12.
  patch(.332,.573,.107,.323,'#806653',.083);
  patch(.352,.557,.115,.314,'#2c3030',.102);
  for(let i=1;i<9;i++){
   const u=.352+i*.205/9;
   patch(u-.003,u+.003,.117,.311,'#544b43',.119);
  }
  patch(.350,.559,.207,.213,'#544b43',.121);
  patch(.719,.950,0,.320,'#67584c',.088);
  patch(.742,.930,0,.310,'#362f29',.109);
  patch(.751,.916,.015,.243,'#584235',.124);
  patch(.743,.928,.248,.300,'#535651',.124);
  patch(.876,.896,.116,.128,'#aa8c62',.134);

  bay(.273,.447,.475,.601,'#c1a786','#45423e',.085);
  bay(.634,.809,.478,.606,'#c1a786','#45423e',.085);
  // Two short attic lights under the eave, separate from the red wall.
  patch(0,1,.770,.974,'#be9c7d',.065);
  patch(0,1,.767,.780,'#a88a6f',.088);
  bay(.278,.439,.826,.918,'#c4ab93','#6b5650',.085);
  bay(.604,.772,.828,.921,'#c4ab93','#6b5650',.085);
  for(const u of [.345,.683])patch(u,u+.012,.832,.919,'#c2a790',.127);
  patch(0,1,.970,.991,'#8e6d55',.094);
 }else if(front.key==='bs9'){
  // Cadastral views from both plots (2014): narrow recess north of the double garage.
  // Stable arrangement only; materials are approximated from those views, not a current survey.
  base('#a76854','#bda587',.085);
  rect(.024,.976,.012,.327,'#875847',.046);
  opening(.110,.290,.016,.276,{frame:'#ab917a',glass:'#342b24',bars:5,kind:'door'});
  opening(.377,.912,.012,.283,{frame:'#6c5848',glass:'#555751',kind:'door'});
  for(let i=1;i<16;i++){
   const u=.377+.535*i/16;
   rect(u-.0017,u+.0017,.015,.280,'#60605a',.085);
  }
  rect(.638,.648,.016,.281,'#414544',.092);
  rect(.636,.653,.128,.145,'#b4a996',.097);
  rect(.020,.964,.313,.327,'#7d4939',.050);
  rect(.056,.636,.327,.974,'#b47661',.044);
  const sash=(l,r,b,t)=>{
   opening(l,r,b,t,{frame:'#c1ab96',glass:'#64645e'});
   const m=(l+r)/2;
   rect(m-.006,m+.006,b,t,'#c7b5a2',.090);
  };
  sash(.167,.527,.445,.582);
  sash(.199,.541,.754,.881);
  opening(.734,.851,.430,.566,{frame:'#b9a493',glass:'#696154'});
  opening(.738,.850,.734,.856,{frame:'#b9a493',glass:'#695b50'});
 }else if(front.key==='bs11'){
  // Only the free west edge; no manufactured openings on the party walls.
  base('#ded8c4','#aa967a',.128);
  timber(.199,.447,.014,.283,'#775b45','#a99477');
  opening(.636,.870,.117,.263,{frame:'#b09b82',glass:'#53473a',bars:5});
  line(.311,'#aa9c87');
  opening(.297,.724,.421,.632,{frame:'#b2a898',glass:'#52493d'});
  shutter(.363,.701,.472,.628,'#a1937e',.085);
  balcony(.206,.813,.401,.34);
  opening(.299,.716,.726,.915,{frame:'#b9ac96',glass:'#5a5043'});
  shutter(.364,.698,.779,.910,'#a89780',.085);
  balcony(.225,.801,.707,.30);
  rect(.017,.982,.965,.980,'#bca98c',.054);
 }else if(front.key==='bs13'){
  rect(.002,.998,-.018,.993,'#dcd6c4');
  rect(.004,.996,-.016,.082,'#a86042',.035);
  opening(.54,.948,.014,.278,{frame:'#ad9b83',glass:'#615044',bars:8,kind:'door'});
  opening(.105,.392,.094,.253,{frame:'#ab9e85',glass:'#504437',bars:6});
  opening(.68,.918,.398,.656,{frame:'#a59681',glass:'#51473d'});
  balcony(.652,.943,.389,.15);
  opening(.692,.914,.752,.918,{frame:'#b2a692',glass:'#473e35',bars:4});
  rect(.01,.99,.293,.304,'#9b8a73',.06);
 }else if(front.key==='bs15'){
  rect(.002,.998,-.013,.994,'#ac6b45');
  rect(.002,.998,-.009,.12,'#ba9e7a',.038);
  shutter(.067,.404,.013,.254,'#83775d');
  shutter(.598,.946,.013,.254,'#8e8067');
  opening(.451,.542,.012,.274,{frame:'#dbc2a0',glass:'#3b3931',bars:6,kind:'door'});
  rect(.02,.98,.300,.615,'#987454',.038);
  for(const [l,r] of [[.102,.291],[.411,.574],[.697,.885]])shutter(l,r,.366,.577,'#b59f7b');
  balcony(.025,.975,.342,.54);
  rect(.04,.96,.714,.938,'#c18259',.04);
  for(const [l,r] of [[.121,.295],[.39,.562],[.658,.846]])shutter(l,r,.738,.887,'#aa8a6c');
  balcony(.044,.956,.717,.42);
  rect(.035,.968,.933,.969,'#a06c4e',.093);
 }else if(front.key==='nm12'){
  rect(.004,.996,-.014,.99,'#d4c9ac');
  rect(.006,.994,-.012,.108,'#8f8b81',.038);
  opening(.638,.934,.017,.284,{frame:'#9b8f79',glass:'#444942',bars:5,kind:'door'});
  opening(.174,.503,.103,.257,{frame:'#9c8b70',glass:'#4d4941',bars:7});
  shutter(.561,.783,.448,.552,'#bdad93');
  opening(.565,.735,.81,.929,{frame:'#a4957c',glass:'#514c42'});
 }else if(front.key==='bs17'){
  base('#d3ccb4','#a39682',.105);
  timber(.079,.484,.015,.436,'#a37b4c');
  timber(.593,.794,.015,.469,'#776047');
  line(.493);
  opening(.178,.279,.646,.772,{frame:'#a9977d',glass:'#635744'});
  opening(.585,.771,.570,.851,{frame:'#a99377',glass:'#4c453b'});
  balcony(.561,.794,.557,.24);
  opening(.849,.925,.626,.747,{frame:'#b0a18a',glass:'#594c3d'});
 }else if(front.key==='nm8'){
  base('#d6c6a9','#6e6c63',.162);
  timber(.325,.666,.012,.31,'#827056','#ac9b82');
  line(.334,'#9b8b73');
  shutter(.331,.638,.405,.658,'#a29479');
  balcony(.215,.756,.395,.25);
  shutter(.347,.65,.762,.901,'#9f7d61');
 }else if(front.key==='nm10'){
  base('#c4874b','#a28765',.114);
  grille(.108,.389,.132,.426,'#544031');
  rect(.527,.882,.01,.486,'#514035',.055);
  timber(.57,.846,.014,.452,'#ad7846');
  rect(.572,.843,.274,.284,'#4e4339',.095);
  rect(.397,.477,.123,.192,'#b4a58c',.06);
  rect(.195,.764,.567,.806,'#594635',.050);
  shutter(.237,.717,.589,.784,'#c7aa82');
  for(let i=1;i<8;i++){
   const u=.246+(.705-.246)*i/8;
   rect(u-.004,u+.004,.585,.628,'#5e4d3e',.081);
  }
  rect(.204,.738,.877,.918,'#664f37',.060);
 }else if(front.key==='nm14'){
  base('#b59b78','#c6b69f',.175);
  timber(.068,.464,.014,.319,'#b0804a');
  grille(.627,.859,.009,.311,'#ad9f89');
  rect(.487,.975,.375,.972,'#c3a582',.043);
  rect(.486,.977,.366,.382,'#80705b',.098);
  opening(.105,.393,.451,.67,{frame:'#b8a484',glass:'#685d4b'});
  balcony(.058,.442,.439,.36);
  shutter(.59,.86,.480,.639,'#b39a79');
  shutter(.608,.845,.782,.89,'#b09a78');
  for(const [b,t] of [[.476,.511],[.777,.811]])for(let i=1;i<10;i++){
   const u=.602+.246*i/10;
   rect(u-.003,u+.003,b,t,'#5c4d3c',.109);
  }
  opening(.136,.352,.768,.892,{frame:'#bba78a',glass:'#685c4b'});
 }else if(front.key==='enjouCastell15'){
  // PEPCHAS Tome I p. 218: historic En Jou elevation, not the low Castell entrance.
  // Read south to north. Neutral finishes; no claimed present-day survey or Gothic openings.
  base('#d5cbbb','#a59b8c',.075);
  rect(.008,.992,.943,.960,'#a49a87',.056);
  rect(.008,.992,.960,.972,'#b5a994',.083);
  for(const [l,r] of [[.055,.101],[.279,.339],[.544,.593],[.804,.854]]) {
   rect(l-.005,r+.005,.852,.947,'#b3a896',.042);
   rect(l,r,.864,.938,'#71675b',.061);
  }
  opening(.302,.371,.008,.201,{frame:'#b5a99a',glass:'#6b5b4b',kind:'door'});
  opening(.540,.605,.083,.234,{frame:'#b8ac9b',glass:'#786b60'});
  opening(.816,.852,.147,.228,{frame:'#b8ac9b',glass:'#807265'});
  opening(.038,.085,.393,.481,{frame:'#b9ad9d',glass:'#776c60'});
  opening(.302,.359,.381,.511,{frame:'#b8ac9b',glass:'#71655a'});
  opening(.399,.511,.275,.499,{frame:'#ad9f8c',glass:'#67594d'});
  rect(.392,.518,.506,.521,'#9b8c78',.099);
  opening(.812,.864,.421,.512,{frame:'#b8ac9b',glass:'#776b60'});
 }else if(front.key==='hospitalPlaque'){
  // Cadastral view (2014) and plaque photo (2021). No reinterpretation of
  // the adjoining wall's house number or upper roof beyond the photograph.
  base('#e3dace','#aba290',.102);
  timber(.046,.167,.008,.247,'#6d5645','#a79984');
  timber(.378,.582,.012,.271,'#805e47','#a79984');
  for(const y of [.093,.177])rect(.379,.581,y,y+.007,'#6b503d',.092);
  timber(.617,.724,.015,.248,'#75533c','#a89a85');
  rect(.623,.639,.021,.221,'#a9a28d',.091);
  rect(.617,.725,.221,.248,'#a8a798',.092);
  rect(.679,.687,.109,.137,'#c7ab80',.096);
  opening(.792,.912,.105,.254,{frame:'#ad9e89',glass:'#493c35',bars:8});
  for(let j=0;j<5;j++){
   const u=.795+j*.023;
   poly([at(u,.108,.103),at(u+.003,.108,.103),at(u+.024,.251,.103),at(u+.021,.251,.103)],'#3c3830');
  }
  rect(.928,.980,.230,.281,'#a59463',.087);
  rect(.932,.976,.234,.277,'#dcd0a7',.093);
  rect(.941,.968,.248,.265,'#dfd9be',.098);
  rect(.010,.992,.298,.984,'#ad7a65',.045);
  // Shallow handmade course marks, occluded naturally by the window frames.
  // Never imported photographs or a tiled image of another frontage.
  for(let j=1;j<=54;j++){
   const y=.298+j*.01255;
   rect(.012,.610,y,y+.0010,j%4===0?'#ab806c':'#b18875',.051);
  }
  rect(.030,.975,.282,.302,'#d2cab8',.22);
  for(const y of [.319,.624]){
   // Two brick-framed windows to the west; one projecting gallery to the east.
   opening(.107,.273,y+.069,y+.194,{frame:'#b9a493',glass:'#666963'});
   rect(.181,.187,y+.071,y+.189,'#ccc4ae',.088);
   opening(.332,.587,y+.050,y+.203,{frame:'#ab9480',glass:'#716252'});
   shutter(.348,.568,y+.101,y+.201,'#9d876f',.087);
   rect(.614,.916,y+.002,y+.242,'#684e40',.051);
   opening(.641,.889,y+.011,y+.209,{frame:'#9b8c76',glass:'#5f625e'});
   for(const u of [.705,.774,.843])rect(u,u+.005,y+.014,y+.205,'#bbb69d',.093);
   const l=.608,r=.932,d=.73,ra='#665f51';
   poly([at(l,y,.054),at(r,y,.054),at(r,y,d),at(l,y,d)],'#c4baa5');
   rect(l,r,y-.021,y,'#b3a995',d);
   for(const u of [l,r])poly([at(u,y-.021,.054),at(u,y-.021,d),at(u,y,d),at(u,y,.054)],'#b8ae98');
   rect(l,r,y+.013,y+.019,ra,d+.008);
   rect(l,r,y+.085,y+.092,ra,d+.008);
   for(let j=0;j<=9;j++){
    const u=l+.003+(r-l-.006)*j/9,v=u+(r-l-.006)/9;
    rect(u-.0018,u+.0018,y+.016,y+.089,ra,d+.009);
    if(j<9)poly([at(u,y+.019,d+.011),at(u+.002,y+.019,d+.011),at(v+.002,y+.085,d+.011),at(v,y+.085,d+.011)],ra);
   }
   for(const u of [l,r])poly([at(u,y+.085,.065),at(u,y+.085,d),at(u,y+.092,d),at(u,y+.092,.065)],ra);
  }
  rect(.923,.982,.300,.981,'#a46b55',.119);
  for(let j=1;j<=54;j++){
   const y=.299+j*.01255;
   rect(.924,.981,y,y+.0010,j%4===0?'#a87863':'#b08571',.124);
  }
  rect(.608,.939,.868,.885,'#c9bfab',.45);
 }else if(front.key==='hospital11Lower'){
  // Catastro 2014: west-to-east base order and the three lower lines of balconies.
  // Part 15 alone faces the plaza here. Higher setbacks are separate bodies.
  base('#a78766','#c2b29a',.074);
  for(let j=1;j<=67;j++){
   const y=.023+j*.0141;
   if(y>.078)rect(.004,.996,y,y+.0010,j%4===0?'#ab8c6e':'#b39677',.060);
  }
  for(const [l,r] of [[.032,.201],[.402,.568],[.647,.968]]){
   rect(l-.007,r+.007,.004,.237,'#826f57',.080);
   rect(l,r,.004,.224,'#50524d',.105);
   for(let j=1;j<15;j++)rect(l+.002,r-.002,.004+.22*j/15,.0056+.22*j/15,'#5b5c55',.130);
  }
  rect(.239,.346,.004,.239,'#665445',.083);
  rect(.255,.333,.009,.221,'#302e29',.108);
  for(const [u,v] of [[.239,.255],[.346,.333]])
   poly([at(u,.004,.193),at(v,.008,.110),at(v,.221,.110),at(u,.232,.193)],'#6e5f51');
  for(let j=1;j<=7;j++){
   const u=.255+.078*j/8;
   rect(u-.001,u+.001,.021,.206,'#514c40',.135);
  }
  rect(.250,.337,.017,.024,'#aaa293',.13);
  rect(.008,.989,.234,.246,'#716052',.12);
  const slab=(l,r,y,d,railed)=>{
   const apron=railed?'#997759':'#a19a8b';
   poly([at(l,y,.056),at(r,y,.056),at(r,y,d),at(l,y,d)],'#ad9678');
   rect(l,r,y-.022,y+.010,apron,d);
   for(const u of [l,r])poly([at(u,y-.022,.061),at(u,y-.022,d),at(u,y+.010,d),at(u,y+.010,.061)],apron);
   if(railed){
    const rail='#b4a890';
    rect(l,r,y+.015,y+.021,rail,d+.029);
    rect(l,r,y+.083,y+.088,rail,d+.029);
    const bars=Math.max(9,Math.round((r-l)*74));
    for(let i=1;i<bars;i++){
     const u=l+(r-l)*i/bars;
     rect(u-.0014,u+.0014,y+.017,y+.087,'#998e77',d+.024);
    }
   }else{
    const m=(l+r)/2;
    for(const [s,t] of [[l,m],[m,r]]){
     const mid=(s+t)/2;
     poly([at(s,y+.009,d+.025),at(t,y+.009,d+.025),at(t,y+.059,d+.025),
      at(mid,y+.073,d+.025),at(s,y+.059,d+.025)],'#a6a296');
    }
   }
  };
  for(const y of [.265,.504,.744]){
   for(const [l,r] of [[.045,.154],[.190,.303],[.386,.541],[.638,.846],[.867,.946]]){
    rect(l-.007,r+.007,y+.006,y+.170,'#8e775d',.080);
    rect(l,r,y+.014,y+.158,'#c7c0ad',.105);
    for(let j=1;j<10;j++)rect(l+.002,r-.002,y+.027+j*.0125,y+.028+j*.0125,'#b8b09d',.130);
   }
   slab(.026,.178,y,.51,false);
   slab(.184,.316,y,.59,true);
   slab(.364,.558,y,y===.265?.91:.64,false);
   slab(.617,.978,y,y===.265?.91:.74,true);
  }
 }else if(front.key==='ceamCenter'||front.key==='ceamEntry'){
  const entry=front.key==='ceamEntry';
  const span=front.u1-front.u0;
  const patch=(l,r,b,t,c,d=.043)=>{
   const m=Math.max(.001,(l-front.u0)/span),n=Math.min(.999,(r-front.u0)/span);
   if(n>m)rect(m,n,b,t,c,d);
  };
  // Bare plaster, low stone-grey band, and the shallow projecting belt.
  patch(0,1,-.01,.993,'#dbd5b5');
  patch(0,1,-.005,.082,'#b1aa97',.075);
  patch(0,1,.470,.492,'#c7c0a3',.122);
  patch(0,1,.955,.979,'#ded9bf',.085);
  const lights=(left,right,lo,hi,lower)=>{
   patch(left-.018,right+.018,lo-.012,hi+.012,lower?'#837d69':'#b0a88b',.078);
   patch(left,right,lo,hi,lower?'#5c6872':'#707b7f',.108);
   const m=(left+right)/2;
   patch(left+.009,m-.009,lo+.018,hi-.019,'#87949a',.132);
   patch(m+.009,right-.009,lo+.018,hi-.019,'#838f92',.132);
   patch(m-.005,m+.005,lo,hi,'#cbc6ae',.153);
   patch(left-.014,right+.014,lo-.014,lo,'#b1ab93',.180);
   if(lower){
    patch(left-.010,right+.010,hi-.001,hi+.009,'#524e45',.205);
    patch(left-.010,right+.010,lo+.012,lo+.020,'#4e4b42',.205);
    const n=Math.max(9,Math.ceil((right-left)*(entry?34:37)));
    for(let i=0;i<n;i++){
     const u=left+(right-left)*(i+.5)/n;
     patch(u-.0024,u+.0024,lo+.018,hi+.001,'#4e4a42',.212);
    }
   }else patch(left-.013,right+.013,hi+.009,hi+.018,'#a9a38b',.160);
  };
  if(entry){
   lights(.020,.379,.135,.373,true);
   lights(.167,.350,.598,.791,false);
   lights(.499,.685,.603,.786,false);
   patch(.479,.695,.008,.390,'#8a8069',.083);
   patch(.497,.673,.010,.378,'#725137',.110);
   for(const u of [.521,.551,.581,.611,.641])patch(u,u+.004,.014,.374,'#826647',.132);
   patch(.633,.655,.171,.189,'#b2a081',.170);
   patch(.461,.707,.001,.012,'#b4ac96',.194);
   patch(.760,.798,.315,.355,'#ccc6ab',.104);
   patch(.765,.791,.321,.349,'#a29a85',.135);
  }else{
   lights(.083,.337,.142,.358,true);
   lights(.460,.963,.136,.368,true);
   lights(.478,.661,.588,.774,false);
   lights(.754,.934,.589,.770,false);
   patch(.982,.990,.070,.927,'#a39c83',.098);
  }
 }else if(front.key==='nm16'){
  base('#d7cfb9','#b4a48b',.122);
  opening(.108,.324,.104,.267,{frame:'#9b896d',glass:'#5e5444',bars:5});
  rect(.438,.874,.004,.334,'#b98253',.051);
  grille(.499,.819,.011,.301,'#b0a38b');
  line(.368);
  opening(.173,.345,.475,.635,{frame:'#b8a88a',glass:'#7b715d'});
  shutter(.558,.797,.449,.665,'#b29b77');
  balcony(.465,.877,.435,.22);
  shutter(.224,.405,.775,.91,'#b29372');
 }
 return count;
}
