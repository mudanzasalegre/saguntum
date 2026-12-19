// Ciudad Dormida, grupo G-V. Catálogo de protección del Puerto, fichas
// 2.3–2.10. The plan locates the typologies and the cadastral outline
// separates each stairwell. Finishes and the state of the blinds are inferred.
const west='cat-8142401YJ3984C_part',east='cat-8242901YJ3984C_part';
export function dormidaPart(id,n){
  if(typeof id!=='string')return null;
  const w=id.startsWith(west);
  if(!w&&!id.startsWith(east))return null;
  const token=id.slice(west.length);
  if(!/^\d+-0$/.test(token))return null;
  const part=parseInt(token,10);
  if(n===4&&part>=(w?2:5)&&part<=(w?11:16))return {w,part,stair:true};
  if(w?part===1&&n===60:(part===3||part===4)&&n===40)return {w,part,stair:false};
  return null;
}

// Atlas and UTM polygons are wound and indexed differently. Match on the
// exposed length and axis, never on a vertex number from the other crop.
export function dormidaElevation(block,classes,dx,dz){
  if(!block||!classes||classes.includes('s'))return null;
  const length=Math.hypot(dx,dz),across=Math.abs(dx)>Math.abs(dz);
  if(block.stair)return classes.includes('f')&&length>1.75&&length<3.12?'stairs':null;
  if(!across&&length>=7.6&&length<=8.65&&classes.includes('c'))return 'end';
  if(across&&length>=7.75&&length<8.95&&classes.includes('c'))return 'end';
  if(!classes.includes('f'))return null;
  if(!across){
    if(length>=17.8&&length<19.6)return 'fourFour';
    if(length>=8.9&&length<10.15)return 'four';
    if(block.w&&length>=6.3&&length<7.7)return 'two';
  }else{
    if(length>=6.8&&length<=8.1)return 'three';
    if(block.w&&length>17.7&&length<19.25)return 'threeFour';
    if(!block.w&&length>14.7&&length<16.25)return 'threeThree';
  }
  return null;
}
const axes={two:[2],end:[2],three:[3],four:[4],threeFour:[3,4],threeThree:[3,3],fourFour:[4,4]};
const chalk='#f4ead7',ochre='#d4c4a8',trim='#e7d9be',shade='#796954',dark='#35434a';
const panes=['#476169','#3a505a','#53676b','#46565a','#617779'];

// Relief uses the same batch, normals and shadows as the wall beneath it.
// Every projection is measured out from the local plane, in metres.
export function wallRelief(a,b,sign,emit){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;
  const at=(u,y,v)=>[a[0]+tx*u+sign*tz*v,y,a[1]+tz*u-sign*tx*v];
  function quad(A,B,C,D,color){
    emit(sign>0?[A,D,C,B]:[A,B,C,D],color);
  }
  function panel(x0,x1,y0,y1,d,color,from=null){
    if(y1<=y0||x1<=x0)return;
    const A=at(x0,y0,d),B=at(x1,y0,d),C=at(x1,y1,d),D=at(x0,y1,d);
    quad(A,B,C,D,color);
    if(from==null)return;
    const E=at(x0,y0,from),F=at(x1,y0,from),G=at(x1,y1,from),H=at(x0,y1,from);
    quad(E,A,D,H,color);quad(B,F,G,C,color);
    quad(D,C,G,H,color);quad(E,F,B,A,color);
  }
  return {at,quad,panel,l,tx,tz};
}

export function emitDormida({block,kind,a,b,origin,sign,floor,roof,ground,emit}){
  const {at,quad,panel,l,tx,tz}=wallRelief(a,b,sign,emit);
  const center=l*.5,stair=kind==='stairs';
  const bodyTop=stair?Math.min(roof-.37,floor+(block.w?13:14)):roof;
  const storey=(bodyTop-floor-.85)/4;
  const band=(y,t,d,col)=>panel(0,l,y,y+t,d,col,0);
  const step=Math.max(floor-.45,ground);
  if(stair){
    // Staircase lights are offset half a flight from the neighbouring flats.
    panel(0,l,Math.min(step,floor)-.35,roof-.03,.132,trim,0);
    for(const x of [.09,l-.09])panel(x-.07,x+.07,step-.12,roof-.1,.203,chalk,.13);
    const top=step+Math.min(2.66,storey*.88);
    panel(center-.77,center+.77,step-.1,top+.19,.24,chalk,.13);
    panel(center-.63,center+.63,step-.12,top,.26,'#403f35');
    for(const s of [-1,1]){
      const x=center+s*.298;
      panel(x-.277,x+.277,step+.1,top-.49,.29,'#53645e');
      panel(x-.21,x+.21,step+.65,top-.58,.30,dark);
      panel(center+s*.09-.019,center+s*.09+.019,step+.94,step+1.24,.317,ochre);
    }
    panel(center-.57,center+.57,top-.4,top-.055,.30,panes[1]);
    panel(center-.83,center+.83,top+.11,top+.23,.39,trim,.13);
    panel(center-.7,center+.7,step-.14,step+.045,.43,shade,.13);
    for(const level of [1,1.72,3.35]){
      const y=floor+storey*level,w=level>3?.47:.4;
      panel(center-w-.08,center+w+.08,y-.04,y+.85,.167,shade,.132);
      panel(center-w,center+w,y+.04,y+.79,.18,panes[0]);
      panel(center-.029,center+.029,y,y+.83,.20,chalk);
      panel(center-w-.08,center+w+.08,y-.086,y+.005,.266,chalk,.14);
    }
    band(bodyTop-.79,.135,.28,chalk);
    // Stepped pediment and two pitched shoulders above the narrow entrance.
    band(roof-.15,.15,.25,chalk);
    const x0=l*.16,x1=l*.84;
    panel(x0,x1,roof,roof+.21,.214,trim,-.1);
    for(const s of [-1,1]){
      const point=(k,y,d)=>at(center+s*(x1-center)*k,roof+y,d);
      const A=point(0,.20,.214),B=point(1,.20,.214),C=point(1,.26,.214),D=point(0,.62,.214);
      const E=point(0,.20,-.09),F=point(1,.20,-.09),G=point(1,.26,-.09),H=point(0,.62,-.09);
      quad(A,B,C,D,trim);quad(E,H,G,F,trim);quad(C,G,H,D,chalk);quad(B,F,G,C,trim);
    }
    return {doors:1,windows:3};
  }
  band(floor-.52,1.08,.044,'#af9f85');
  band(floor+.54,.078,.093,trim);
  for(const level of [1,3])band(floor+level*storey,.103,.119,chalk);
  band(roof-.95,.12,.128,trim);band(roof-.82,.13,.224,chalk);
  band(roof-.13,.128,.102,chalk);
  const sets=axes[kind].slice();
  if(kind==='threeFour'){
    // Three axes on the corner flat, four beside the middle stair.
    const toCentre=(origin[0]-a[0])*tx+(origin[1]-a[1])*tz;
    if(toCentre<center)sets.reverse();
  }
  let axis=0;
  for(let n=0;n<sets.length;n++){
    const pitch=l/sets.length/sets[n];
    for(let i=0;i<sets[n];i++,axis++){
      const mid=l*n/sets.length+(i+.5)*pitch;
      for(let level=0;level<4;level++){
        const sill=floor+(level+(level===3?.17:.285))*storey,head=floor+(level+.823)*storey;
        const w=Math.min(level===3?.725:.615,pitch*.321),x0=mid-w,x1=mid+w;
        const seed=(axis*47+level*13+block.part*31+Math.round(l*8))%101;
        panel(x0-.064,x1+.064,sill-.022,head+.064,.03,shade);
        panel(x0,x1,sill,head,.052,panes[seed%panes.length]);
        for(const x of [x0,mid,x1])panel(x-.023,x+.023,sill,head,.079,chalk);
        panel(x0,x1,head-.365,head-.325,.08,trim);
        panel(x0-.082,x1+.082,sill-.087,sill+.022,.196,chalk,.012);
        panel(x0-.055,x1+.055,head-.034,head+.055,.105,trim,.012);
        if(seed%7<3){
          const y=head-(head-sill)*(.18+.6*(seed%11)/11);
          panel(x0+.02,x1-.02,y,head-.035,.095,seed%5===1?'#91a39f':'#cabda3');
          panel(x0,x1,y-.034,y,.114,shade);
        }
      }
    }
  }
  return {doors:0,windows:axis*4};
}
