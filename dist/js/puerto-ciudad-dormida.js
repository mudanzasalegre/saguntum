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
const panes=['#657b80','#43565b','#788988','#566971','#859290'];
const blinds=['#b5bca9','#ded5be','#95a7a4','#d4c4a8','#c7b9a2'];

// Relief uses the same batch, normals and shadows as the wall beneath it.
// Every projection is measured out from the local plane, in metres.
export function wallRelief(a,b,sign,emit){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;
  const at=(u,y,v)=>[a[0]+tx*u+sign*tz*v,y,a[1]+tz*u-sign*tx*v];
  function quad(A,B,C,D,color,glass){
    emit(sign>0?[A,D,C,B]:[A,B,C,D],color,glass);
  }
  function pane(x0,x1,y0,y1,d,color,seed){
    quad(at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d),color,seed);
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
  return {at,quad,panel,pane,l,tx,tz};
}

export function emitDormida({block,kind,a,b,origin,sign,floor,roof,ground,emit}){
  const {at,quad,panel,pane,l,tx,tz}=wallRelief(a,b,sign,emit);
  const center=l*.5,stair=kind==='stairs';
  const bodyTop=stair?Math.min(roof-.37,floor+(block.w?13:14)):roof;
  const storey=(bodyTop-floor-.85)/4;
  const band=(y,t,d,col)=>panel(0,l,y,y+t,d,col,0);
  const step=Math.max(floor-.45,ground);
  if(stair){
    // Staircase lights are offset half a flight from the neighbouring flats.
    panel(0,l,Math.min(step,floor)-.35,roof-.03,.132,trim,0);
    for(const x of [.09,l-.09])panel(x-.07,x+.07,step-.12,roof-.1,.203,chalk,.13);
    const top=Math.min(step+2.58,floor+storey-.55);
    panel(center-.77,center+.77,step-.1,top+.19,.24,chalk,.13);
    panel(center-.63,center+.63,step-.12,top,.26,'#403f35');
    for(const s of [-1,1]){
      const x=center+s*.298;
      panel(x-.277,x+.277,step+.1,top-.49,.29,'#53645e');
      pane(x-.21,x+.21,step+.65,top-.58,.30,dark,55);
      panel(x-.21,x+.21,step+.185,step+.56,.301,'#394743');
      panel(x-.192,x+.192,step+.21,step+.536,.31,'#566862');
      panel(x-.213,x+.213,top-.89,top-.865,.316,'#67756c');
      panel(center+s*.09-.019,center+s*.09+.019,step+.94,step+1.24,.317,ochre);
    }
    pane(center-.57,center+.57,top-.4,top-.055,.30,panes[1],55);
    panel(center-.022,center+.022,top-.41,top-.04,.32,trim);
    panel(center-.83,center+.83,top+.11,top+.23,.39,trim,.13);
    panel(center-.7,center+.7,step-.14,step+.045,.43,shade,.13);
    // Letter slots and fittings are interpretations. The stairwell width
    // limits their placement. Keep even the narrowest doorway unobstructed.
    const side=sign>0?1:-1,call=center+side*.702;
    panel(call-.044,call+.044,step+1.12,step+1.47,.278,dark,.24);
    for(let i=0;i<5;i++){
      const y=step+1.15+.049*i;
      panel(call-.033,call+.033,y,y+.027,.287,'#c2b9a4');
    }
    panel(center-.12,center+.12,top+.24,top+.40,.287,'#615951',.135);
    panel(center-.096,center+.096,top+.25,top+.363,.304,'#f6edd2');
    if(l>2.18){
      const pipe=center-side*(l*.5-.24);
      panel(pipe-.043,pipe+.043,step-.095,roof-.18,.256,'#918c7c',.145);
      panel(pipe-.025,pipe+.005,step+.18,roof-.25,.265,'#b3a68e');
      for(let y=step+.43;y<roof-.22;y+=storey*.87)panel(pipe-.062,pipe+.062,y,y+.055,.274,shade,.14);
    }
    for(const level of [1,1.72,3.35]){
      const y=floor+storey*level,w=level>3?.47:.4;
      panel(center-w-.08,center+w+.08,y-.04,y+.85,.167,shade,.132);
      pane(center-w,center+w,y+.04,y+.79,.18,panes[0],55);
      panel(center-w,center+w,y+.53,y+.566,.197,trim);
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
        // Address the flat from a stable end even if Atlas reverses the ring.
        const order=(Math.abs(tx)>Math.abs(tz)?tx:tz)>0?axis:sets.reduce((a,b)=>a+b)-1-axis;
        const seed=(order*47+level*13+block.part*31+Math.round(l*3)+(tx*sign>0?17:0))%101;
        panel(x0-.064,x1+.064,sill-.022,head+.064,.03,shade);
        pane(x0,x1,sill,head,.052,panes[seed%panes.length],seed);
        // A curtain behind one leaf, inclined where it is gathered at the jamb.
        if(seed%3===0){
          const x=seed%2===0?x0:x1,d=seed%2===0?1:-1;
          quad(at(x,sill,.061),at(x+w*d*.38,sill,.061),at(x+w*d*.81,head-.33,.061),
            at(x,head-.33,.061),seed%4?'#bcb8a9':'#998773');
        }
        for(const x of [x0,x1]){
          const d=x===x0?-1:1;
          panel(x-.029,x+.029,sill,head,.122,trim);
          quad(at(x,sill,.048),at(x,sill,.122),at(x,head,.122),at(x,head,.048),'#948775');
          quad(at(x+.029*d,sill,.022),at(x+.029*d,sill,.122),at(x+.029*d,head,.122),at(x+.029*d,head,.022),ochre);
        }
        panel(mid-.023,mid+.023,sill,head,.079,chalk);
        panel(x0,x1,head-.365,head-.325,.083,trim);
        panel(x0,x1,head-.102,head-.031,.069,'#3f4b4c');
        panel(x0-.082,x1+.082,sill-.087,sill+.022,.196,chalk,.012);
        panel(x0-.055,x1+.055,head-.034,head+.055,.105,trim,.012);
        if(seed%7<4){
          const y=head-(head-sill)*(.17+.85*(seed%11)/11);
          panel(x0+.015,x1-.015,y,head-.035,.095,blinds[seed%blinds.length]);
          for(let t=y+.073;t<head-.045;t+=.082)panel(x0+.018,x1-.018,t-.009,t,.104,'#918773');
          panel(x0,x1,y-.035,y,.118,shade);
        }
        if(!level&&seed%4!==2){
          const iron=seed%3?'#5c615c':'#887f70';
          for(let j=0;j<=8;j++){
            const x=x0+(x1-x0)*j/8;
            panel(x-.011,x+.011,sill+.02,head-.025,.162,iron);
          }
          for(const y of [sill+.12,head-.16])panel(x0-.052,x1+.052,y,y+.036,.176,iron,.12);
        }
      }
    }
  }
  return {doors:0,windows:axis*4};
}
