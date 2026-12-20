import {Color} from '../assets/vendor/three.core.js';
import {openingBounds} from './territory-building-style.js';

// Local fittings are instanced inside the existing, bounded detail pool.
// Distances and projections are metres. They describe a plausible finish,
// never a claim about a particular household, business or opening.
export function detailPalette(finishes){
  const tone=(hex,material)=>{
    const tint=new Color(hex);finishes.set(tint,material);return tint;
  };
  return {
    render:tone('#e7dec9',0),skirt:tone('#ac9a7d',0),tile:tone('#b27150',1),
    brass:tone('#a58753',3),
    steel:tone('#788687',3),blue:tone('#405c67',2),timber:tone('#6d6953',2),
    flashing:tone('#a6b0ac',3),cement:tone('#888a84',0),dark:tone('#405258',3),
    chalk:tone('#e9e7da',2),canvas:tone('#e3d9ba',4),
    colours:['#647e79','#597a93','#b57c58','#728567'].map(hex=>tone(hex,4))
  };
}

export function regionalFittings({row:r,kind,j,seed,width,base,top,flat,distance,sign,palette:p,box,free}){
  const {type,storey,floor}=r;
  const portal=kind==='p',court=kind==='c',span=floor+storey-base;
  const works=type==='shed'||type==='store';
  if(span<2.1||top<base+2.35||distance>(works?165:64))return;
  let [l,u,s,b]=openingBounds(r.style,portal?2:r.domestic||court?1:3);
  if(court){
    // Invert the shader's courtyard mapping. Keep windows in the same
    // reveal and never infer an entrance from an open yard.
    l=(l-.5)/1.48+.5;u=(u-.5)/1.48+.5;
    s=(s-.61)/1.52+.61;b=(b-.61)/1.52+.61;
  }
  const mid=(l+u-1)*width*.5,w=(u-l)*width,head=base+b*span,sill=base+s*span;
  const rural=type==='farmhouse',beach=type==='beachHouse'||type==='promenade';
  const cottage=rural||type==='portHouse'||type==='beachHouse';
  if(works){
    const industrial=type==='shed';
    const tall=industrial&&top-base>10;
    const rib=industrial?p.steel:p.skirt,depth=tall?.28:industrial?.16:.092;
    if(flat&&top>head+.26){
      box(0,top-.11,depth*.43,width,tall?.34:.18,depth*1.1,rib);
      if(industrial)box(0,top-.035,depth,width,.075,.16,p.flashing);
    }
    const height=top-base-.26;
    const cx=-width*.5+(tall?.18:.11);
    box(cx,base+height*.5,depth*.44,tall?.36:.2,height,depth,rib);
    if(!portal&&sill>base+.4&&head<top-.07){
      const ledge=tall?.23:.13;
      box(mid,sill-ledge*.5,depth*.52,w+.16,ledge,depth*1.32,rib);
      if(industrial&&distance<88){
        const panes=Math.max(2,Math.round(w/1.38));
        for(let i=1;i<panes;i++)box(mid+w*(i/panes-.5),(head+sill)*.5,.043,.076,head-sill,.105,p.dark);
        box(mid,head+.022,.057,w+.12,.094,.155,p.flashing);
        if(head-sill>1.78)box(mid,(head+sill)*.5,.064,w,.09,.062,p.steel);
      }
      if(industrial){
        const h=Math.min(tall?2.36:.94,sill-base-.17);
        box(0,base+h*.5,.035,width,h,.093,p.cement);
        if(tall)box(0,base+h,.103,width,.17,.19,p.flashing);
        if(distance<72&&(j+seed)%3===0&&free(width,.37)){
          box(cx+.17,base+height*.5,.182,.113,height,.134,p.dark);
          for(let y=1.27;y<height;y+=3.8)box(cx+.17,base+y,.17,.144,.069,.19,p.steel);
        }
      }
    }else if(portal&&head<top-.06){
      const color=industrial?p.blue:p.timber;
      for(const side of [-1,1])box(mid+side*(w*.5+.066),(head+base)*.5,.088,.127,head-base,.195,color);
      box(mid,head+.032,.13,w+.31,.165,.29,rib);
      if(industrial&&distance<30){
        box(mid,base+.18,.051,w,.155,.077,p.dark);
        for(let y=base+.47;y<head-.15;y+=.37)box(mid,y,.044,w,.037,.047,p.flashing);
      }
      if(distance<43&&head>base+2.85&&free(w+.3,.77)){
        box(mid,head+.085,.38,w+.3,.063,.78,color,-sign*.096);
        box(mid,head+.044,.77,w+.34,.088,.048,rib);
      }
    }
    return;
  }
  if(!(beach||cottage||type==='portBlock'))return;
  if(flat&&top>head+.32){
    const material=rural?p.tile:type==='portHouse'?p.skirt:p.render;
    box(0,top-.20,.102,width,.135,.223,material);
    if(cottage&&distance<33)box(0,top-.105,.145,width,.065,.315,rural?p.tile:p.chalk);
  }
  if(!portal&&sill>base+.4&&head<top-.075){
    box(mid,sill-.025,.083,w+.12,.084,.18,beach?p.chalk:p.skirt);
    if(cottage&&distance<41){
      // Narrow paired shutters sit against the plaster, clear of the glass.
      const shutter=Math.min(.46,(width-w)*.41);
      const colour=rural?p.timber:beach?p.blue:p.tile;
      for(const side of [-1,1]){
        const x=mid+side*(w*.5+.064+shutter*.5);
        box(x,(head+sill)*.5,.057,shutter,head-sill,.095,colour);
        if(distance<19)for(const y of [.12,.87])box(x,sill+(head-sill)*y,.111,shutter,.054,.039,p.steel);
      }
    }
  }
  if(cottage&&!portal&&distance<39)box(0,base+.19,.032,width,.405,.085,rural?p.skirt:p.render);
  if(court)return;
  if(type==='portBlock'&&flat&&floor+storey<top-1){
    box(0,floor+storey+.08,.042,width,.118,.10,r.style===2?p.render:p.tile);
  }
  if(portal&&cottage&&distance<37&&head<top-.42&&head-base>2.12&&free(w+.45,.62)){
    box(mid,head+.156,.31,w+.45,.092,.66,beach?p.chalk:p.tile,-sign*.22);
    for(const side of [-1,1])box(mid+side*w*.48,head+.026,.19,.075,.103,.39,rural?p.timber:p.steel);
  }
  if(!beach||portal||distance>48)return;
  // Shade some coastal windows with two-tone canvas, following their heads.
  const levels=Math.max(1,Math.round((r.eaves-floor)/storey));
  const fabric=p.colours[r.seed%p.colours.length];
  for(let k=0;k<levels;k++){
    if((j+seed+k*7)%4!==0)continue;
    const y=k===0?head:floor+(k+b)*storey;
    if(y>top-.19||y<base+2.48)continue;
    const a=Math.min(width*.91,w+.39),projection=type==='promenade'?1.09:.83;
    if(!free(a,projection))continue;
    const fall=projection*.32,drop=Math.atan(.32),size=Math.hypot(fall,projection);
    const bands=distance<31?7:1;
    for(let i=0;i<bands;i++){
      const colour=i%2?p.canvas:fabric,x=mid+((i+.5)/bands-.5)*a;
      box(x,y+.075-fall*.5,projection*.5,a/bands+.002,.034,size,colour,-sign*drop);
      box(x,y+.006-fall,projection,a/bands+.002,.151,.032,colour);
    }
    box(mid,y+.102,.05,a+.11,.095,.105,p.chalk);
    if(distance<29)for(const side of [-1,1])
      box(mid+side*(a*.5-.046),y+.031-fall*.5,projection*.48,.029,.036,size*.96,p.steel,-sign*drop);
  }
}
