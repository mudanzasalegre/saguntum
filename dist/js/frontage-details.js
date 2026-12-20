import {openingBounds,joineryTone} from './territory-building-style.js';

const oldTown=new Set(['major','valencia','gilet','cami']);
const stores=new Set(['cami','horts','pais','nou','llorente','camp','mediterrani','sagasta']);
const port=new Set(['nou','llorente','cendoya','llibertat','camp','sagasta']);
const parade=new Set(['pais','nou','camp','mediterrani','america','sants','sagasta','hispanitat']);
const pitched=new Set(['cami','major','gilet','valencia','llorente','cendoya','llibertat','horts']);

// At foot level the Atlas centre uses a separate, slightly narrower
// joinery sheet. Register both versions against the same physical aperture.
export function frontageBounds(r,kind,width,base,top){
  const first=r.classic?base+.06:base;
  const span=r.classic?Math.min(r.storey-.04,top-first-.12):r.floor+r.storey-first;
  const [l,h,a,b]=openingBounds(r.style,kind==='p'?2:r.domestic?1:3);
  const bay=width*(r.classic?.974:1);
  return {span,w:(h-l)*bay,mid:(h+l-1)*bay*.5,sill:first+a*span,head:first+b*span};
}

function canopy(box,axis,mid,top,width,sign,p,seed,distance){
  const reach=parade.has(axis)?1.13:.79,fall=reach*.266;
  const drop=Math.atan(.266),pitch=Math.hypot(reach,fall);
  const strip=axis==='pais'||axis==='mediterrani'||seed%4===0;
  const n=strip&&distance<29?9:1;
  const fabric=p.colours[seed%p.colours.length];
  const valance=strip?.145:.124;
  for(let i=0;i<n;i++){
    const c=i%2?p.canvas:fabric,x=mid+((i+.5)/n-.5)*width;
    box(x,top-fall*.5,reach*.5,width/n+.002,.043,pitch,c,-sign*drop);
    box(x,top-fall-valance*.5,reach,width/n+.003,valance,.033,c);
  }
  box(mid,top+.018,.086,width+.043,.098,.173,p.flashing);
  box(mid,top-fall-valance,reach,width+.009,.023,.039,p.canvas);
  if(distance<24)for(const side of [-1,1]){
    box(mid+side*(width*.5-.087),top-fall-.117,reach*.49,.04,.034,.98*reach,p.steel);
  }
}

// Two strings of registered flats, viewed from the river promenade.
// Keep the original joinery and cadastral heights. Only their exposed
// front receives the rails, continuous bands and roller doors.
export function riverFront(id,axis){
  if(axis==='roda'){
    if(id?.startsWith('cat-4061801YJ3946A_'))return 1;
    if(id?.startsWith('cat-4061802YJ3946A_'))return 2;
    if(id?.startsWith('cat-4160901YJ3946A_'))return 3;
  }
  if(axis==='sants'&&(id?.startsWith('cat-3961102YJ3936B_')||id?.startsWith('cat-3961103YJ3936B_')))return 4;
  return 0;
}

export function groundLevel({row:r,kind,j,seed,width,base,top,distance,sign,p,free,box,put,axis}){
  if(distance>39||kind==='c'||kind==='s'||r.type==='ciudadDormida'||r.style===3||width<1.46)return;
  const {w,sill,head,mid,span}=frontageBounds(r,kind,width,base,top);
  if(span<1.91||head>top-.09||head<sill+.86)return;
  const door=kind==='p',modern=r.year>=1990,historic=r.style===0||r.style===4;
  const old=oldTown.has(axis),harbour=port.has(axis),open=joineryTone(j,0,seed)<.644;
  if((old||harbour||axis==='horts'||historic)&&!modern&&width<5.68&&span>2.42){
    const y=Math.min(top-.22,r.floor+.93*r.storey);
    if(y>head+.124){
      put('line',0,y,.145,width,1,1);
      if(distance<21&&(j+seed)%5===0){
        box(width*.364,y-.111,.184,.198,.264,.14,p.cement);
        box(width*.364,y-.108,.261,.152,.19,.021,p.flashing);
      }
    }
  }
  // Separate metal shopfronts from residential windows, garages and
  // industrial panels. No text or business identity is inferred.
  const cash=stores.has(axis),accent=axis==='cami'?p.brass:harbour?p.blue:p.dark;
  const shop=!r.domestic&&!historic&&sill-base<.68;
  if(door){
    if(distance<24&&w>.71){
      const offset=mid+w*.5+.24;
      const jamb=old||historic?p.skirt:p.cement;
      if(offset+.072<width*.5){
        box(offset,base+1.411,.063,.133,.274,.101,p.dark);
        box(offset,base+1.446,.121,.092,.146,.018,p.flashing);
        box(offset,base+1.364,.124,.057,.024,.016,p.brass);
        if(historic||old)box(mid-w*.5-.153,base+.261,.077,.198,.558,.196,jamb);
      }
      const canopyY=head+.233;
      if(canopyY<top-.119&&canopyY>base+2.42&&modern&&r.type==='urban'&&free(w+.41,.59)){
        box(mid,canopyY,.26,w+.412,.091,.55,p.render,-sign*.089);
        box(mid,canopyY-.046,.54,w+.442,.055,.061,accent);
      }
    }
    return;
  }
  if(!shop){
    if(sill-base<.58||w>.88*width)return;
    if(r.type==='urban'||!r.type||r.type==='services'){
      box(mid,sill-.049,.108,w+.17,.103,.228,historic?p.skirt:p.render);
      const stone=(old||historic)&&r.type==='urban';
      const h=stone?Math.min(sill-base-.156,.637+(seed%4)*.104):.398;
      const course=stone?[p.skirt,p.tile,p.cement,p.timber][r.seed%4]:p.cement;
      box(0,base+h*.5-.118,.025,width-.01,h+.236,.068,course);
      if(stone&&distance<21)box(0,base+h-.012,.046,width-.01,.044,.087,p.skirt);
    }
    if(!modern&&distance<32&&r.style!==5&&((seed+j)%3!==1||old||harbour)){
      put(harbour&&(seed+j)%2===0?'lozenge':'grid',mid,(head+sill)*.5,.117,w+.037,head-sill+.071,1);
    }
    return;
  }
  // A wide, non-commercial bay on a residential street. Keep the entrance
  // candidate and surveyed commercial uses independent of these infills.
  const river=riverFront(r.id,axis);
  const carriageStreet=river===3||river===2&&(j+seed)%3!==0||river===1&&(j+seed)%2===0||axis==='major'||axis==='gilet'||axis==='valencia'||axis==='llibertat'||axis==='cendoya';
  if(!cash&&r.type==='urban'&&r.style!==5&&distance<38&&head-base>1.91&&w>1.48&&
     (carriageStreet||r.eaves-r.floor<13&&(seed+3*j)%7>2)){
    const timber=!river&&(axis==='major'||axis==='llibertat'&&!modern||!modern&&(seed+j)%3===1);
    const gate=timber?((seed+j)%4?'stable':'greenDoor'):'garage';
    const floor=base+.106;
    put(gate,mid,(head+floor)*.5,.063,w+.097,head-floor+.024,1);
    box(mid,head+.104,.068,w+.274,.198,.16,timber?p.skirt:p.cement);
    for(const s of [-1,1])box(mid+s*(w*.5+.108),(head+floor)*.5,.072,.118,head-floor+.047,.178,timber?p.skirt:p.render);
    box(mid,floor-.057,.118,w+.219,.144,.264,p.cement);
    return;
  }
  const tone=old||axis==='cami'?p.skirt:axis==='horts'?p.render:harbour?p.cement:p.flashing;
  const fascia=head+.172;
  if(distance<31){
    for(const s of [-1,1])box(mid+s*(w*.5+.057),(head+base)*.5,.045,.099,head-base+.09,.112,tone);
    box(mid,sill-.049,.067,w+.216,.102,.164,p.skirt);
    const border=Math.min(width-.021,w+.286);
    box(mid,head+.058,.064,border,.129,.15,tone);
    if(open&&cash){
      // Projecting mullions and a transom under the lintel.
      const metal=(seed%3===0||axis==='cami')?accent:p.steel;
      const u=mid+(j%2?-.146:.146)*w;
      box(u,(head+sill)*.5,.048,.045,head-sill,.095,metal);
      box(mid,head-.38,.049,w,.036,.091,metal);
      if(head-base>1.92)box(u+.096,base+1.189,.127,.026,.467,.031,p.flashing);
      box(mid,head+.081,.098,border,.176,.139,accent);
    }else if(!open&&head<top-.271){
      box(mid,head-.023,.095,w+.139,.199,.204,p.cement);
      box(mid,sill+.062,.05,w-.036,.087,.09,p.dark);
    }
  }
  if(cash&&open&&fascia>base+2.663&&fascia<top-.119&&seed%4!==1&&
     free(width*.935,parade.has(axis)?1.16:.826)){
    canopy(box,axis,mid,fascia,width*.935,sign,p,seed,distance);
  }
}

export function balconyFittings({row:r,level,seed,j,distance,w,depth,h,y,box,put,p,axis,rail,solid,historic}){
  if(w<.75||distance>39)return;
  if(distance<26){
    const u=w*.5-.064;
    for(const side of [-1,1]){
      if(solid){
        box(side*u,y+.33,depth*.486,.079,.561,depth-.1,p.cement);
        box(side*u,y+.62,depth*.483,.1,.036,depth-.08,p.render);
      }else{
        box(side*u,y+.12,depth*.483,.034,.039,depth-.057,rail);
      }
      const n=depth>.9?4:3;
      for(let i=1;i<=n;i++){
        const bottom=solid?.633:.129;
        box(side*u,y+(bottom+h)*.5,i*depth/(n+1),.027,h-bottom,.036,rail);
      }
    }
  }
  const hash=seed*31+j*49+level*13;
  if(historic&&distance<28&&y-r.floor>3.026&&level<4&&w>1.03)
    put('knee',0,y-.067,.003,w,1,depth/.69);
  const planted=axis==='cami'||axis==='major'||axis==='llorente'||axis==='nou'||r.type==='promenade';
  if(hash%13<(planted?5:3)&&level<6&&distance<34){
    const u=(w-.735)*(hash%17/17-.5)*.81;
    put('flower',u,y+h,depth-.045,.92+(hash%5)*.037,1,1);
  }
}

export function upperFittings({row:r,seed,j,level,y,width,box,put,p,distance,axis,shadeTone}){
  if(distance>29||r.style===5||r.type==='ciudadDormida')return;
  const historic=r.style===0||r.style===4;
  if(!historic&&level<5&&level>0&&width>2.53&&y-r.floor>3.411&&
    (seed+43*j+level*21)%17<2&&r.type!=='farmhouse'){
    // Compressor on a pair of steel brackets below the windowsill.
    put('ice',width*.124,y-.398,.031);
  }
  if(historic&&distance<23&&shadeTone>.64){
    for(const side of [-1,1]){
      for(const h of [.391,.742])
        box(side*width*.336,r.floor+(level+h)*r.storey,.12,width*.171,.039,.037,p.dark);
    }
  }
  if(distance<32&&pitched.has(axis)&&level===1&&historic&&shadeTone<.23&&width>2.1)
    put('grid',0,y+.254,.098,width*.404,.469,1);
}
