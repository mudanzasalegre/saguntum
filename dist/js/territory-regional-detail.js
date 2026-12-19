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
    steel:tone('#788687',3),blue:tone('#405c67',2),timber:tone('#6d6953',2),
    chalk:tone('#e9e7da',2),canvas:tone('#e3d9ba',4),
    colours:['#647e79','#597a93','#b57c58','#728567'].map(hex=>tone(hex,4))
  };
}

export function regionalFittings({row:r,kind,j,seed,width,base,top,flat,distance,sign,palette:p,box,free}){
  const {type,storey,floor}=r;
  const portal=kind==='p',span=floor+storey-base;
  if(span<2.1||top<base+2.35||distance>64)return;
  const [l,u,s,b]=openingBounds(r.style,portal?2:r.domestic?1:3);
  const mid=(l+u-1)*width*.5,w=(u-l)*width,head=base+b*span,sill=base+s*span;
  const rural=type==='farmhouse',beach=type==='beachHouse'||type==='promenade';
  const cottage=rural||type==='portHouse'||type==='beachHouse';
  if(type==='shed'||type==='store'){
    const industrial=type==='shed';
    const rib=industrial?p.steel:p.skirt,depth=industrial?.16:.092;
    if(flat&&top>head+.26)box(0,top-.11,depth*.43,width,.18,depth*1.1,rib);
    const height=top-base-.26;
    box(-width*.5+.09,base+height*.5,depth*.44,.16,height,depth,rib);
    if(!portal&&sill>base+.4){
      box(mid,sill-.067,.077,w+.085,.13,.175,rib);
      if(distance<38&&industrial){
        const panes=Math.max(2,Math.round(w/1.3));
        for(let i=1;i<panes;i++)box(mid+w*(i/panes-.5),(head+sill)*.5,.034,.064,head-sill,.088,p.blue);
      }
    }else if(portal&&head<top-.06){
      const color=industrial?p.blue:p.timber;
      for(const side of [-1,1])box(mid+side*(w*.5+.066),(head+base)*.5,.088,.127,head-base,.195,color);
      box(mid,head+.032,.13,w+.31,.165,.29,rib);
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
  if(rural&&!portal&&distance<39)box(0,base+.21,.032,width,.46,.085,p.skirt);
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
