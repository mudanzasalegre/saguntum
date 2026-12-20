import * as T from 'three';
import {orchard} from './context-trees.js';

// All fixtures face local +X. The same offsets place their night sources.
export const lamps={
  globe:[.02,4.23],disc:[.85,5.37],elbow:[1.37,6.51],high:[1.13,8.13],
  double:[1.24,7.36],coast:[.45,5.91],beachpair:[.45,5.91],arm:[1.04,4.65],lantern:[.46,4.07]
};
const iron='#43494a',zinc='#969c99',pearl='#d8d9cf',lid='#555c60',bronze='#564f42';
const warm='#ffe1a4',neutral='#fff1d2';
function light(m,type){
  const [offset,bulb]=lamps[type];
  const globe=type==='globe',coast=type==='coast'||type==='beachpair',wall=type==='arm'||type==='lantern',angular=type==='elbow';
  const col=coast?pearl:angular||globe||type==='double'||wall?iron:zinc;
  if(wall){
    m.box(.007,bulb+.05,0,.146,.49,.204,col);
    for(const y of [-.137,.176])m.beam([.06,bulb+y,0],[.104,bulb+y,0],.035,.035,lid);
    m.beam([.078,bulb-.071,0],[offset*.6,bulb+.248,0],.028,.018,col);
  }else{
    m.beam([0,-.17,0],[0,.43,0],.143,.107,col);
    m.beam([0,.42,0],[0,bulb+(globe?-.13:.22),0],.096,.0485,col);
    m.box(0,.026,0,.32,.052,.32,col);
    m.beam([0,.462,0],[0,.494,0],.115,.115,globe?bronze:lid);
    if(!globe&&!angular)m.box(.068,1.02,0,.045,.346,.085,pearl);
  }
  if(globe){
    m.add(new T.SphereGeometry(.238,15,9),warm,0,bulb,0,0,0,1.14);
    m.add(new T.SphereGeometry(.246,15,5,0,Math.PI*2,0,1.19),iron,0,bulb,0);
    m.beam([0,bulb-.31,0],[0,bulb-.185,0],.067,.142,bronze);
    return;
  }
  if(type==='lantern'){
    m.beam([0,bulb+.23,0],[offset,bulb+.23,0],.031,.02,col);
    m.add(new T.CylinderGeometry(.208,.142,.368,6),warm,offset,bulb,0,0,0,1.05);
    for(let i=0;i<6;i++){
      const c=Math.cos(i*Math.PI/3),s=Math.sin(i*Math.PI/3);
      m.beam([offset+s*.149,bulb-.21,c*.149],[offset+s*.217,bulb+.199,c*.217],.012,.013,col);
    }
    m.add(new T.CylinderGeometry(.057,.265,.133,6),col,offset,bulb+.24,0);
    m.add(new T.CylinderGeometry(.177,.037,.113,6),col,offset,bulb-.246,0);
    return;
  }
  for(const s of type==='double'||type==='beachpair'?[1,-1]:[1]){
    const x=s*offset;
    if(angular){
      m.box(x*.47,bulb+.172,0,offset+.09,.145,.116,col);
      m.box(x,bulb+.084,0,.71,.111,.345,col);
      m.box(x,bulb+.01,0,.604,.042,.237,neutral,0,0,1.43);
      continue;
    }
    if(type==='disc'||type==='arm'){
      m.beam([0,bulb+.195,0],[x,bulb+.263,0],.048,.033,col);
      m.beam([x,bulb+.07,0],[x,bulb+.267,0],.036,.036,col);
      m.add(new T.CylinderGeometry(.12,.344,.108,14),lid,x,bulb+.096,0);
      m.add(new T.CylinderGeometry(.301,.233,.064,14),neutral,x,bulb+.01,0,0,0,1.47);
      continue;
    }
    m.beam([0,bulb+.132,0],[x*.86,bulb+.131,0],.046,.031,col);
    m.ellipse(x,bulb+.094,0,.417,.108,.197,lid);
    m.add(new T.SphereGeometry(1,10,5).scale(.337,.058,.154),neutral,x,bulb+.027,0,0,0,1.36);
  }
}

function bench(m){
  for(const x of [-.21,-.105,0,.105,.21]){
    m.box(x,.45,0,.094,.056,1.83,'#a3784c');
    m.box(-.25-(x+.21)*.11,.734+x*.784,0,.055,.073,1.83,'#9b7145');
  }
  for(const s of [-1,1]){
    const z=s*.706;
    for(const x of [-.18,.18])m.beam([x,-.06,z],[x*.68,.413,z],.05,.037,iron);
    m.box(0,.397,z,.53,.069,.061,iron);
    m.beam([-.162,.378,z],[-.278,.925,z],.031,.024,iron);
    m.beam([.187,.433,z],[.187,.671,z],.025,.022,iron);
    m.box(.004,.678,z,.403,.04,.055,iron);
  }
}
function litter(m){
  m.beam([0,-.074,0],[0,.23,0],.083,.076,iron);
  m.add(new T.CylinderGeometry(.217,.19,.587,12),'#4d5a50',0,.499,0);
  m.add(new T.CylinderGeometry(.226,.216,.041,12),zinc,0,.802,0);
  for(let j=0;j<12;j++){
    const a=2*Math.PI*j/12;
    m.beam([.19*Math.sin(a),.214,.19*Math.cos(a)],[.215*Math.sin(a),.79,.215*Math.cos(a)],.011,.011,iron);
  }
  m.add(new T.CylinderGeometry(.19,.187,.014,12),'#22282a',0,.819,0);
}
function pit(m){
  m.box(0,-.021,0,1.06,.08,1.06,'#6b533c');
  for(const i of [-1,1]){
    m.box(i*.537,.021,0,.07,.092,1.137,'#c7bfad');
    m.box(0,.021,i*.537,1.008,.092,.07,'#bbb3a0');
  }
}
function drain(m){
  m.box(0,.007,0,.711,.024,.313,'#373937');
  for(let i=-6;i<=6;i++)m.box(i*.0531,.022,0,.026,.014,.287,'#727775');
  for(const sign of [-1,1])m.box(0,.024,sign*.144,.704,.023,.025,'#797977');
}
function manhole(m){
  m.add(new T.CylinderGeometry(.356,.36,.038,23),'#444242',0,.002,0);
  m.add(new T.CylinderGeometry(.318,.32,.018,23),'#736d65',0,.018,0);
  for(let i=-5;i<=5;i++)m.box(i*.052,.029,0,.013,.008,2*Math.sqrt(.085-i*i*.002704),'#504e49');
  m.box(0,.035,0,.135,.006,.25,lid);
}
function bollard(m){
  m.beam([0,-.081,0],[0,.841,0],.058,.048,'#333b40');
  for(const y of [.61,.768])m.beam([0,y,0],[0,y+.045,0],.054,.054,pearl);
  m.ellipse(0,.838,0,.052,.043,.052,iron);
}
function hedge(m,crown,low){
  const h=low?.365:.789,d=low?.244:.535;
  const batches=new Map(),drawing=orchard(batches);
  for(let i=-2;i<=2;i++){
    m.box(i*.605,h*.231,0,.048,h*.59,.051,'#645644');
    drawing.shrub({x:i*.605,y:h*.515,rx:.548,ry:h*.51,rz:d,seed:i+41,count:5});
  }
  drawing.emit();crown(batches.get('leaf-crown')[0]);
}
function rail(m){
  const tint='#5a6061';
  m.box(0,.067,0,2.4,.221,.245,'#b1aa97');
  for(const x of [-1.17,0])m.box(x,.608,0,.055,1,.065,tint);
  for(const y of [.29,.54,.79])m.box(0,y,0,2.382,.033,.036,tint);
  m.box(0,1.093,0,2.403,.073,.092,iron);
}
function tub(m,crown){
  const green='#385d50';
  for(const x of [-.395,.395])m.box(x,.077,0,.155,.19,.61,iron);
  m.box(0,.364,0,1.12,.501,.63,'#3f4537');
  for(const s of [-1,1]){
    for(let i=-5;i<=5;i++)m.box(i*.10,.386,s*.33,.092,.528,.038,green);
    for(let i=-3;i<=3;i++)m.box(s*.566,.386,i*.093,.038,.528,.086,green);
    for(const y of [.16,.597])m.box(0,y,s*.352,1.176,.04,.031,'#507565');
  }
  const batches=new Map(),drawing=orchard(batches);
  drawing.shrub({y:.771,rx:.65,ry:.27,rz:.408,seed:215});
  drawing.emit();crown(batches.get('leaf-crown')[0]);
}
function cycleDivider(m){
  m.box(0,.049,0,1.06,.094,.145,'#3b3e40');
  for(const s of [-1,1]){
    m.box(s*.425,.097,0,.132,.023,.146,'#e5e3d8');
    m.add(new T.BoxGeometry(.172,.084,.144).rotateZ(-s*.34),'#3b3e40',s*.584,.022,0);
  }
}
export const planting={small:[4.25,1.67],plane:[6.72,2.38],palm:[7.92,2.18],pine:[7.51,3.54],citrus:[3.04,1.06]};
function trunk(m,kind,crown){
  const [h,r]=planting[kind],batches=new Map(),drawing=orchard(batches);
  const cylinder=(_,x,y,z,rt,rb,d,c)=>m.beam([x,y-d*.5-.134,z],[x,y+d*.5,z],rb,rt,c);
  const beam=(_,p,q,a,b,c)=>m.beam(p,q,a,b,c);
  drawing.tree({i:kind==='plane'?5:kind==='pine'?4:kind==='palm'?6:8,p:{x:0,z:0},base:0,h,r,kind,cylinder,beam});
  drawing.emit();crown(batches.get('leaf-crown')[0]);
  if(kind==='palm'){
    for(let y=.4;y<h*.8;y+=.28)m.beam([0,y-.045,0],[0,y,0],.194-y*.005,.205-y*.005,'#836949');
  }
}
function hoop(m){
  for(const s of [-1,1]){
    m.beam([s*.386,-.096,0],[s*.386,.688,0],.028,.028,zinc);
    m.beam([s*.386,.683,0],[s*.326,.764,0],.028,.028,zinc);
    m.beam([s*.386,-.026,0],[s*.386,.035,0],.078,.078,iron);
  }
  m.beam([-.337,.761,0],[.337,.761,0],.028,.028,zinc);
}
function container(m,colour){
  const w=1.48;
  m.box(0,.141,0,w,.153,1.04,'#292e31');
  m.box(0,.624,0,w,.91,1.12,'#454e52');
  m.box(0,1.058,0,w+.09,.108,1.204,'#313538');
  // Half barrel and narrow rubber flap, both facing the footway.
  const lid=new T.CylinderGeometry(.573,.573,w+.032,14,1,false,-Math.PI,Math.PI);
  m.add(lid.rotateZ(-Math.PI/2),colour,0,1.105,0);
  m.box(0,1.334,.531,1.152,.213,.086,'#20272b');
  m.box(0,1.427,.587,1.203,.053,.085,colour);
  m.box(0,.81,.565,.402,.26,.013,'#e1e2d6');
  m.box(0,.878,.576,.373,.077,.009,colour);
  for(const s of [-1,1]){
    m.box(s*.639,.609,.565,.131,.657,.018,'#e7e7dd');
    for(let i=0;i<4;i++)
      m.add(new T.BoxGeometry(.143,.081,.013).rotateZ(s*.421),'#bc462e',s*.639,.372+i*.155,.578);
    m.box(s*.743,.659,0,.057,.653,.306,'#2b363a');
    m.box(s*.534,.058,0,.153,.127,.993,'#303435');
    m.beam([s*.11,.25,.612],[s*.58,.25,.61],.034,.034,zinc);
  }
}
export const profiles={
  bay:['Plazas de aparcamiento en Corint',null],
  binGrey:['Contenedor de resto',m=>container(m,'#383f42'),.68],
  binBlue:['Recogida de papel',m=>container(m,'#2f6d9a'),.68],
  binYellow:['Recogida de envases',m=>container(m,'#e0ad25'),.68],
  rack:['Arcos para bicicletas',hoop,.316],
  parasolTree:['Fornàs · poda aparasolada',(m,crown)=>{
    const batches=new Map(),drawing=orchard(batches);
    m.beam([0,-.17,0],[.04,2.14,0],.176,.12,'#806f57');
    for(let i=0;i<8;i++){
      const x=Math.cos(i*2.39),z=Math.sin(i*2.39);
      m.beam([.012,1.71+i*.061,0],[x,2.911,z],.081,.032,'#887960');
      drawing.shrub({x:x*1.25,z:z*1.25,y:3.37,rx:1.021,ry:.571,rz:1.021,seed:i+7,count:9});
    }
    drawing.shrub({y:3.69,rx:1.66,ry:.711,rz:1.66,count:16,seed:232});
    drawing.emit();crown(batches.get('leaf-crown')[0]);
  },.169],
  islandTree:['Alcalà Galiano · rotonda',(m,crown)=>trunk(m,'plane',crown),.168],
  bench:['Bancos de listones',bench,1.03],basket:['Papeleras',litter,.29],
  pit:['Alcorques',pit],drain:['Imbornales',drain],cover:['Tapas de registro',manhole],
  bollard:['Bolardos con bandas',bollard,.075],hedge:['Seto de mediana',(m,leaves)=>hedge(m,leaves,false),.46],
  low:['Mata de mediana',(m,leaves)=>hedge(m,leaves,true),.21],park:['Coches estacionados',null,1.04],
  rail:['Baranda del Palancia',rail],tub:['Jardinera de lamas',tub,.53],separator:['Separadores del carril bici',cycleDivider]
};
for(const name of Object.keys(planting))profiles[name]=['Arbolado · '+name,(m,crown)=>trunk(m,name,crown),name==='palm'?.23:.156];
for(const name of Object.keys(lamps))profiles['light-'+name]=['Alumbrado · '+name,m=>light(m,name),['arm','lantern'].includes(name)?0:.113];
