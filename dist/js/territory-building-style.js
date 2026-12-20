// Facade families describe a possible finish; no survey of individual elevations is available.
import {riberaFarm} from './sector-roof-studies.js';
import {withShops} from './frontage-street.js';
const finishes=[
  ['#dfc8a7','#ebe0c9','#ceb28c','#d2a285','#e6d1b4','#cfb9a4'],
  ['#e1d3bb','#e6dacc','#c9c5b7','#cdc5af','#ddd4bc','#d7ba9e'],
  ['#b78368','#b89578','#b07963','#c59c79','#ae8c77','#b97f65'],
  ['#babeb8','#aeb4b2','#cacbc2','#a9ada5','#b3b9b7','#b8b3a2'],
  ['#e1d3b4','#d2bfa1','#dac9ad','#ddc6a6','#d3c1a3','#d9d1bd'],
  ['#c8c5b7','#d7cdbb','#d7cdc2','#bcbeb7','#cbc6b7','#d5c8ba']
];
// All renderers classify the same projected location, including the two
// banks of the river visible in multiple Atlas crops. These are visual
// environments, not administrative boundaries or a survey of paint colours.
const shore=[[ -9600,12820],[-8330,12278],[-6527,11320],[-5678,10983],
  [-4741,10690],[-3283,10300],[-2064,10113],[-1471,10032],[-254,10027],
  [-51,9842],[464,9645],[1550,9185],[2117,9286]];
function beachLine(z){
  for(let i=1;i<shore.length;i++){
    const [south,x]=shore[i],[north,prev]=shore[i-1];
    if(z<=south)return prev+(x-prev)*(z-north)/(south-north);
  }
  return -Infinity;
}
export function buildingSetting(x,z){
  if(z<1950&&x>8200&&x>beachLine(z)-555)return 'playa';
  if(x>6700&&x<9700&&z>=-390&&z<2080)return 'puerto';
  if(x>6250&&z>=2080&&z<4100)return 'grau';
  if(x>5600||z>=3300)return 'huerta';
  return 'sagunto';
}
const palettes={
  portHouse:['#ebd4b5','#d8b8a0','#ecdfcf','#d9c2a4','#d2cfc0','#d3ac88'],
  portBlock:['#e2d4bf','#dacbb7','#e8ddc8','#ddc9ae','#dbcebd','#eee4ce'],
  promenade:['#e7e4dc','#d6e0e1','#d8cbc1','#e9e2d0','#d1d8d2','#e1d4c2'],
  beachHouse:['#f0ebdd','#e5e3d8','#dfd8cc','#e2e7e4','#ede6d9','#e9d8bd'],
  farmhouse:['#d4c1a1','#e0cba8','#eee2cc','#c9ad8b','#e6d6c1','#d3bfaa'],
  shed:['#adb9b9','#bfc1ba','#a3acaf','#bdc8c8','#a7aaa5','#c6c7bd'],
  store:['#cebd9e','#b3aa99','#ccc6b5','#bba788','#d9c9b0','#bab4a2']
};
const plainUses=new Set(['annex','garage','garages','bunker','ruins','gate','carport','roof','service','parking','shed']);
export function buildingStyle(b,x,z,height,year){
  let seed=5381;
  for(const ch of String(b.id).split('_part')[0])seed=(Math.imul(seed,33)^ch.charCodeAt(0))>>>0;
  const index=seed%6,industrial=b.usage==='industrial',rural=b.usage==='agriculture';
  const center=((x-3420)/930)**2+((z+590)/760)**2<1;
  let family;
  if(industrial||rural&&height>6)family=3;
  else if(rural||b.usage==='detached')family=4;
  else if(['retail','office','publicServices'].includes(b.usage))family=5;
  else if(height<16&&(year?year<1940:center))family=0;
  else if(height>=8&&(seed>>>8)%(year>=1950&&year<=2000?3:6)===0)family=2;
  else family=1;
  const setting=buildingSetting(x,z),plain=plainUses.has(b.usage);
  let type='urban';
  if(plain)type='annex';
  else if(setting!=='sagunto'){
    const house=b.usage==='residential'||b.usage==='detached';
    if(industrial){family=3;type='shed';}
    else if(rural&&(b.id===riberaFarm||b.levels>=2&&height<=9&&year&&year<1970)){
      family=4;type='farmhouse';
    }else if(rural){family=3;type='store';}
    else if(house&&setting==='playa'){
      type=height<10.5?'beachHouse':'promenade';family=type==='beachHouse'?4:1;
    }else if(house&&setting==='puerto'){
      if(year&&year<1950&&height<10.5){type='portHouse';family=0;}
      else if(year&&year>=1940&&year<1990&&height>=8)type='portBlock';
    }else if(house&&height<10.5&&setting==='grau'){type='beachHouse';family=4;}
    else if(house&&height<9.5&&setting==='huerta'){type='farmhouse';family=4;}
    if(family===5)type='services';
  }
  const storey=family===3?height:b.levels&&height/b.levels>=2.5&&height/b.levels<=4.3?height/b.levels:3.05;
  // The cadastral epoch groups possible bay rhythms and finishes. Renovations
  // and the appearance of each individual street elevation are not surveyed.
  const recent=year>=1990&&family===1;
  const base=recent?['#e9dfcd','#e3dbcc','#dadbce','#d7c5aa','#e3d5bf','#d6d5c9'][index]:finishes[family][index];
  const finish=family===2?base:palettes[type]?.[index]??base;
  const module={portHouse:2.72,portBlock:3.05,promenade:3.65,beachHouse:3.36,farmhouse:3.72,store:5.7,shed:7.8}[type];
  const spacing=module?module*(.94+(seed%7)*.02):[2.95,3.42,3.45,8.2,3.4,3.8][family]*(recent?1.13:year&&year<1940?.92:1);
  // Avoid turning every street-level flat into a shop. Commercial premises,
  // public buildings and actual portal candidates keep their door variants.
  const residence=(b.usage==='residential'||b.usage==='detached')&&(family===1||family===2);
  const domestic=residence&&(setting!=='sagunto'||(seed>>>12)%100<
    (withShops(x,z)?19:height<14.5?76:year>=1990?63:48));
  return {family,seed:seed%997,finish,surface:[0,0,1,2,7,0][family],storey,spacing,setting,type,plain,domestic};
}
export const baysOn=(length,spacing)=>Math.max(1,Math.round(length/spacing));

// Reduce sampled exposure to bays once. Geometry, decals and railings must
// agree on party walls, mixed stretches and the unique entrance candidate.
export function facadeBays(style,classes,length,height,entry=-1){
  const bays=baysOn(length,style.spacing);
  if(style.plain||length<(style.family===3?3.2:1.85)||height<2.6)return 's'.repeat(bays);
  let result='';
  for(let j=0;j<bays;j++){
    const kind=classes[Math.min(classes.length-1,Math.floor((j+.5)/bays*classes.length))];
    result+=kind==='f'&&j===entry?'p':kind==='f'||kind==='c'?kind:'s';
  }
  return result;
}
// Balconies stack on a column of openings, as in the Atlas house constructors.
export const balconyBay=(bay,storey,seed)=>(bay+seed)%4===0||
  (seed%3===0&&(bay+seed)%4===1)||(storey===1&&seed%5===0&&(bay+seed)%2===0);
export function edgeSeed(seed,index){return (seed+index*13)%997;}
export function joineryTone(bay,level,seed){return ((bay+seed*3)*17+level*37+(seed%7)*bay*5)%97/97;}

// Bounds of the existing joinery assets, in fractional bay and storey units.
// These same bounds define the void and the reveals in the close shell.
export function openingBounds(family,variant){
  const old=family===0||family===4,shop=family===1||family===2||family===5;
  let l,t,r,b;
  if(family===3)[l,t,r,b]=variant===2?[35,52,218,242]:[14,48,242,105];
  else if(variant<2)[l,t,r,b]=[old?74:57,family===0?40:49,old?182:199,variant===0?225:181];
  else if(variant===2)[l,t,r,b]=[old?79:64,47,old?177:192,251];
  else [l,t,r,b]=shop?[30,54,226,240]:[72,56,184,177];
  return [(l+3)/256,(r-3)/256,1-(b-3)/256,1-(t+3)/256];
}
