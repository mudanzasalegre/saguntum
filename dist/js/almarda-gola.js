import {wallRelief} from './puerto-ciudad-dormida.js';

// The eastern face is a single 53.18 m edge in DGC. The partitions in
// ICV 2025 are about 5.9 m apart. Only the plan and volumes are observed.
// Door and shutter positions, fence heights and finishes are a typology.
export const golaTerrace='cat-0497201YJ4909N_part3-0';
const white='#faf0dd',coping='#e7d8bd',trim='#e1ddc8',glass='#38515b';
const tile=['#cba684','#d4b28d','#c4977b','#c7aa91'];
const metal=['#375052','#445456','#82776b','#486061'];
const greens=['#627444','#697c50','#526a40'];

export function emitGola({a,b,sign,heightAt,floor,roof,emit}){
  const {at,panel,pane,quad,l,tz}=wallRelief(a,b,sign,emit);
  const bay=l/9;
  for(let i=0;i<9;i++){
    const slot=tz>0?i:8-i;
    const u=i*bay,m=u+bay*.5,end=u+bay;
    const [x,,z]=at(m,0,2);
    const base=heightAt(x,z)+.245;
    const mid=floor+(roof-floor)*.49;
    const finish=metal[(slot*3+1)%4];
    // Front garden and ceramic walk. Keep the pavement clear at the gate.
    const inset=4.83,top=base+1.03;
    panel(u,end,base-.48,base,inset,tile[slot%4],0);
    for(const s of [.26,.61])panel(u+bay*s,u+bay*s+.025,base,base+.009,inset,coping,.15);
    if([0,1,3,6,7].includes(slot)){
      panel(u+.17,end-2.27,base+.01,base+.03,inset-.19,greens[slot%3],.47);
      if(slot%3===0)panel(u+.24,u+.69,base,base+.52,inset-.23,greens[(slot+1)%3],1);
    }
    for(const t of i===0?[u,end]:[end]){
      panel(t-.07,t+.07,base-.19,top+.33,inset,white,.01);
      panel(t-.09,t+.09,top+.33,top+.4,inset+.015,coping,.01);
      panel(t-.082,t+.082,base,mid+.06,1.08,white,0);
    }
    const gate=end-1.88;
    panel(u+.03,gate,base-.16,top,inset,white,inset-.15);
    panel(u+.025,gate+.04,top,top+.075,inset+.025,coping,inset-.18);
    for(const t of [gate,end-.36]){
      panel(t-.11,t+.11,base-.2,top+.51,inset+.04,white,inset-.19);
      panel(t-.13,t+.13,top+.51,top+.585,inset+.06,coping,inset-.21);
    }
    panel(end-.36,end,base-.16,top,inset,white,inset-.15);
    panel(gate+.09,end-.46,base+.01,top+.39,inset-.04,finish,inset-.13);
    for(let j=1;j<=6;j++)panel(gate+.09,end-.46,base+j*.203,base+j*.203+.018,inset-.025,'#93958b');
    // White render, lintel and a pair of terrace doors per two-storey bay.
    panel(u,end,base-.26,roof-.05,.035,slot%4===0?'#eadfc5':white);
    panel(u,end,mid-.08,mid+.075,.52,coping,.01);
    panel(u,end,roof-.14,roof+.04,.29,white,.01);
    for(const upper of [false,true]){
      const foot=upper?mid+.10:base+.05,head=Math.min(upper?roof-.39:mid-.24,foot+2.18);
      const left=u+.72,right=end-2.06,side=end-1.38;
      panel(left-.08,right+.08,foot-.01,head+.11,.068,'#726858');
      const tone=(slot*39+(upper?58:21))%101;
      pane(left,right,foot,head,.076,glass,tone);
      panel(left+.04,left+.31,foot+.03,head-.11,.09,'#b9b9ac');
      panel(right-.43,right-.04,foot+.03,head-.11,.09,'#b9b9ac');
      for(const t of [left,(left+right)*.5,right])panel(t-.036,t+.036,foot,head,.125,trim,.068);
      panel(left,right,head-.11,head,.128,trim);
      const blind=.12+(slot*7+(upper?5:1))%9*.167;
      panel(left+.04,right-.04,head-blind,head-.06,.141,slot%4===1?'#e1c49b':trim);
      for(let y=head-.16;y>head-blind;y-=.087)panel(left+.04,right-.04,y,y+.009,.148,'#a49d90');
      panel(left,right,head-blind-.036,head-blind,.153,'#a49d90');
      if(upper){
        pane(side-.44,side+.44,foot+.72,head,.085,glass,tone);
        for(const x of [side-.44,side,side+.44])panel(x-.025,x+.025,foot+.72,head,.098,trim);
        panel(side-.52,side+.52,foot+.68,foot+.747,.24,white,.04);
        panel(left-.29,right+.27,foot-.08,foot,.65,white,.03);
        for(const t of [left-.18,(left+right)*.5,right+.18])panel(t-.018,t+.018,foot,foot+.95,.59,finish,.55);
        for(const h of [.31,.59,.95]){
          panel(left-.2,right+.2,foot+h,foot+h+.034,.60,finish,.55);
          for(const t of [left-.18,right+.18])panel(t-.017,t+.017,foot+h,foot+h+.034,.55,finish,.035);
        }
      }else{
        panel(side-.44,side+.44,foot,head,.085,finish);
        panel(side-.38,side+.38,foot+.11,foot+.73,.106,'#827b6e');
        panel(side-.35,side+.35,foot+.15,foot+.69,.117,finish);
        pane(side-.31,side+.31,foot+1.12,head-.13,.12,glass,51);
        for(const t of [side-.18,side,side+.18])panel(t-.017,t+.017,foot+1.12,head-.13,.133,finish);
        panel(side+.24,side+.28,foot+.9,foot+1.03,.135,'#ccbd95',.08);
        panel(side-.65,side+.68,head+.12,head+.23,.77,white,.04);
      }
    }
    // A ridge of low dividing walls continues across the exposed terraces.
    panel(u-.052,u+.052,roof-.12,roof+.32,.1,coping,-3.64);
    if(slot===1||slot===4||slot===7){
      const cloth=slot===1?'#c5a36d':'#7c9384';
      const left=u+.39;
      panel(left-.04,left+3.44,mid-.635,mid-.58,1.87,trim,1.81);
      for(const x of [left+.11,left+3.29]){
        quad(at(x,mid-1.08,.04),at(x,mid-.643,1.85),at(x,mid-.58,1.85),at(x,mid-1.014,.04),finish);
        panel(x-.046,x+.046,mid-1.15,mid-.94,.18,finish,.035);
      }
      for(let j=0;j<10;j++){
        const a=left+j*.34,b=a+.34;
        quad(at(a,mid-.58,1.87),at(b,mid-.58,1.87),at(b,mid-.15,.08),at(a,mid-.15,.08),j%2?white:cloth);
        panel(a,b,mid-.72,mid-.58,1.87,j%2?white:cloth);
      }
    }
  }
  return {courts:9};
}
