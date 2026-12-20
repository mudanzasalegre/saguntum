import * as T from 'three';
import {orchard} from './context-trees.js';

// Common garden wall modules for the north coast. The faces of the reed
// screen, clay capping and pierced blockwork are modelled on both sides.
function wall(m,style){
  const grid=style===0,fence=style===2,bottom=grid?.564:fence?.69:.64;
  const chalk=grid?'#ece7d9':fence?'#dac8a9':'#e0cba6',iron='#3e4543';
  const w=2.455,h=fence?1.32:1.04;
  m.box(0,bottom*.5-.133,0,w,bottom+.266,.17,chalk,1);
  m.box(0,bottom,0,w,.091,.235,fence?'#b0694b':'#bdb6a4');
  m.box(-1.154,(bottom+h)*.5,0,.159,bottom+h+.078,.216,grid?chalk:fence?'#a27659':chalk,1);
  m.box(-1.154,bottom+h+.059,0,.207,.079,.26,grid?chalk:'#af7152');
  if(fence){
    m.box(.09,bottom+h*.53,0,2.284,h,.042,'#53735d',1);
    for(let i=0;i<11;i++)m.box(i*.214-.957,bottom+h*.53,0,.032,h,.054,'#648167');
    for(const y of [.1,h+.039])m.box(.09,bottom+y,0,2.282,.032,.066,iron);
  }else if(!grid){
    for(let i=-6;i<=6;i++)m.box(.079+i*.173,bottom+h*.5,0,.029,h,.032,iron);
    for(const y of [.137,h-.137,h-.043])m.box(.079,bottom+y,0,2.33,.038,.045,iron);
  }else{
    // One rhombus row and a smaller horizontal ventilation slot below it.
    for(const y of [.27,.948])m.box(.079,bottom+y,0,2.332,.079,.13,chalk,1);
    for(let i=-3;i<=3;i++){
      const x=.079+i*.33;
      m.box(x,bottom+.153,0,.058,.232,.13,chalk,1);
      for(const s of [-1,1])m.add(new T.BoxGeometry(.061,.669,.127).rotateZ(s*.469),chalk,x,bottom+.61,0,1);
    }
    m.box(.079,bottom+.987,0,2.335,.045,.171,'#c48566');
  }
}
function garden(m,crown,trimmed){
  const batches=new Map(),drawing=orchard(batches);
  if(trimmed){
    m.beam([0,-.17,0],[0,.44,0],.056,.038,'#615644');
    drawing.shrub({y:.701,rx:.92,ry:.597,rz:.911,count:28});
  }else{
    for(let i=-1;i<=1;i++){
      const x=i*.463;
      m.beam([0,-.142,0],[x,1.11,0],.054,.031,'#6c6348');
      drawing.shrub({x,y:.89+.19*Math.cos(i*2),rx:.742,ry:.794,rz:.744,seed:i+10,count:13,colours:['#547448','#647e4a','#597547']});
    }
    for(let i=0;i<28;i++){
      const a=i*2.39,x=Math.sin(a)*.946,z=Math.cos(a)*.536;
      const y=1.114+Math.sin(i*1.122)*.315+(1-Math.abs(x))*.286;
      m.add(new T.IcosahedronGeometry(.081,0).scale(1.37,.78,1.02),['#cc6271','#d88888','#e5a89b'][i%3],x,y,z);
    }
  }
  drawing.emit();crown(batches.get('leaf-crown')[0]);
}
function spray(m,kind){
  const tall=kind==='cane',dust=kind==='strand',tuft=kind==='yucca';
  const palette=tuft?['#647c4c','#788e5b','#9caa78','#52693f']:tall?
    ['#757d40','#7d874d','#b2a46c','#8d9057']:dust?
    ['#a7a07c','#c3ac7f','#9da387','#998b63']:['#858752','#54683a','#8e9961','#657e48'];
  let seed=86724;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const chunks=[[],[],[],[]];
  const k=tuft?3:tall?19:11;
  for(let i=0;i<k;i++){
    const x=(rnd()-.5)*(tuft?.91:tall?3.5:2.61),z=(rnd()-.5)*(tuft?.59:tall?1.6:1.2);
    const ht=tuft?1.43+.973*rnd():tall?.84+1.673*rnd():dust?.12+.317*rnd():.23+.466*rnd();
    if(tuft)m.beam([0,-.2,0],[x,ht,z],.166,.084,'#846445');
    if(tall){
      const base=[x,-.16,z],tip=[x+.21,ht,z-.034];
      chunks[i%4].push(base,tip,[x+.041,-.16,z],tip,[x+.247,ht,z-.02],[x+.041,-.16,z]);
      if(i%4===0)chunks[2].push(tip,[x+.284,ht+.267,z],[x+.262,ht,z-.075]);
    }
    const leaves=tuft?42:tall?6:9;
    for(let j=0;j<leaves;j++){
      const a=rnd()*Math.PI*2,c=Math.cos(a),s=Math.sin(a),q=(j+.37)/leaves;
      const reach=(.22+.75*rnd())*(tuft?1.12:tall?.84:dust?.39:.44);
      const h=ht*(tuft?1:tall?q*.816:0)-(tuft||tall?0:.092);
      const up=tuft?(q-.327)*1.153:tall?.24+q*.219:ht*(.61+.62*rnd());
      const fall=tuft?.23:tall?.217:ht*.34,width=tuft?.066:tall?.043:dust?.028:.058;
      const point=(u,v)=>[x+reach*c*u-s*v+.21*(tall?q*.816:0),h+up*u-fall*u*u,z+reach*s*u+c*v];
      const p=point(.497,-width),b=point(.497,width);
      chunks[(j*3+i)%4].push(point(0,0),p,b,b,p,point(1,0));
    }
  }
  chunks.forEach((v,i)=>m.faces(v,palette[i],1));
}
function pine(m,crown){
  const batches=new Map(),drawing=orchard(batches);
  drawing.tree({i:13,p:{x:0,z:0},base:0,h:8.33,r:3.47,kind:'pine',
    cylinder:(_,x,y,z,rt,rb,d,c)=>m.beam([x-.879,y-d*.5-.213,z-.334],[x,y+d*.5,z],rb,rt,c),
    beam:(_,p,q,a,b,c)=>m.beam(p,q,a,b,c)});
  drawing.emit();crown(batches.get('leaf-crown')[0]);
}
function datePalm(m,crown){
  const batches=new Map(),drawing=orchard(batches);
  drawing.tree({i:45,p:{x:0,z:0},base:0,h:2.68,r:2.37,kind:'palm',
    cylinder:(_,x,y,z,rt,rb,d,c)=>m.beam([x,y-d*.5-.164,z],[x,y+d*.5,z],rb*1.35,rt*1.42,c)});
  for(let i=0;i<18;i++){
    const a=2.4*i,c=Math.cos(a),s=Math.sin(a),h=.41+i*.079;
    // Raised scars of sawn petioles and the fan of drying lower leaves.
    m.beam([0,h-.23,0],[.234*c,h+.167,.234*s],.132,.089,i%2?'#8f6f48':'#756047');
    if(i>10)m.beam([0,2.1,0],[.89*c,1.67,.89*s],.094,.018,'#987740');
  }
  drawing.emit();crown(batches.get('leaf-crown')[0]);
}
export const borders={
  bankGrass:['Juncos en la orilla',m=>spray(m,'sedge')],
  phoenix:['Palmeras de la rotonda de Corint',datePalm,.232],
  myrtle:['Mirtos recortados de Corint',(m,crown)=>garden(m,crown,true),.68],
  lattice:['Tapia con celosía',m=>wall(m,0)],
  bars:['Verjas y muretes',m=>wall(m,1)],
  reedFence:['Cercado de jardín',m=>wall(m,2)],
  roundBush:['Corint · isleta de mirtos',(m,crown)=>garden(m,crown,true),.68],
  adelfa:['Adelfas rosadas',(m,crown)=>garden(m,crown,false),.46],
  cane:['Cañas de marjal',m=>spray(m,'cane')],
  sedge:['Matorral de duna',m=>spray(m,'sedge')],
  strand:['Pastizal de arena',m=>spray(m,'strand')],
  yucca:['Yucas de jardín',m=>spray(m,'yucca'),.256],
  parasol:['Pinos de jardín',pine,.196]
};
