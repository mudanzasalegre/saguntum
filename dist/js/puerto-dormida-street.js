// SIGAS public light points, checked visually against the two stairwells
// on Dolores Ibárruri and the adjoining corner on Sant Josep. Galvanised
// wall arms. Heights and profiles are estimates, not specified by SIGAS.
// Local metres along the two DGC blocks. Place the backplate on the wall
// (small offset from the cartographic marker), never on a window or a tree.
import * as T from 'three';
import {fixtureBatch} from './territory-props.js';
import {dormidaPoint} from './puerto-dormida-ground.js';
const lights=[[97.69,16.84,-1,0],[97.72,39.17,-1,0],[107.24,53.13,0,1]];
const arm=2.28,bulb=6.38;
const metal='#778084';
function bracket(m){
  m.box(.134,5.99,0,.37,.69,.156,metal);
  m.beam([.19,6.12,0],[1.56,6.47,0],.065,.047,'#96a2a3');
  m.beam([.23,5.73,0],[1.47,6.44,0],.034,.031,metal);
  m.beam([1.54,6.47,0],[arm,6.47,0],.049,.039,'#a8b0af');
  for(const y of [5.74,6.24])m.box(.33,y,0,.054,.072,.077,'#465055');
  m.ellipse(arm,6.47,0,.394,.122,.179,'#677174');
  m.ellipse(arm,bulb,0,.32,.077,.146,'#f8e9c2',0,0);
  m.box(arm,bulb-.071,0,.402,.018,.156,'#ffeaca',0,0,1.3);
}

// ICV 2025 shows the smaller street trees below the threshold of the
// existing canopy crop. Keep the two rows out of both LiDAR gardens.
const planters=[
 [94.34,3.8,.91],[94.4,8.2,1.04],[94.1,13.4,.95],[94.4,20.8,1.04,true],
 [94.36,28.5,1.08],[94.24,33.2,.96],[94.1,39.4,1.01],[94,43.6,.88],[93.93,48.1,.78],
 [81.21,6.5,.87],[81.21,12,.98],[81.21,19.1,1.03],[81.21,25,.89],[81.21,32.4,1.05],
 [81.21,38.3,.99],[81.21,43.1,.89],[81.21,48,.81]
];
function pit(m){
  m.box(0,0,0,.94,.06,.94,'#67533d');
  for(const i of [-1,1]){
    m.box(i*.5,.014,0,.079,.102,1.08,'#bdb4a4');
    m.box(0,.014,i*.5,.94,.102,.079,'#c7bfad');
    m.box(i*.39,.036,0,.11,.025,.91,'#8a7958');
  }
}
function tree(m){
  m.beam([0,-.18,0],[.04,2.25,.04],.091,.054,'#725844');
  for(let i=0;i<8;i++){
    const a=2.4*i,x=Math.cos(a),z=Math.sin(a),high=i%3===0;
    const c=high?.343:.637,h=high?3.44:2.79+.15*Math.sin(i);
    m.beam([.04,1.75+.043*i,0],[x*c,h,z*c],.042,.016,'#736049');
    const t=new T.IcosahedronGeometry(1,1);
    const v=t.attributes.position;
    for(let k=0;k<v.count;k++){
      const s=.723+.114*Math.sin(v.getY(k)*23+v.getZ(k)*14+v.getX(k)*18+i);
      v.setXYZ(k,s*v.getX(k),s*v.getY(k)*.95,s*v.getZ(k));
    }
    t.computeVertexNormals();
    m.add(t,['#728046','#566d39','#5e783d','#788b4b'][i%4],x*c,h,z*c,1);
    // Outlying leaf sprays give a broken outline even without alpha textures.
    for(let j=0;j<21;j++){
      const b=j*2.39+i,dy=(j%7)*.255-.77,r=.73*Math.sqrt(1-dy*dy);
      const px=x*c+r*Math.cos(b),pz=z*c+r*Math.sin(b),py=h+.73*dy;
      m.faces([[px-.13,py-.08,pz+.05],[px+.135,py-.07,pz-.067],[px+.04,py+.136,pz+.09],
        [px-.075,py+.036,pz-.15],[px+.109,py+.12,pz+.05],[px-.013,py-.109,pz+.136]],
        high?'#889951':j%2?'#687c41':'#49633c',1);
    }
  }
}
function palm(m){
  m.beam([0,-.17,0],[.09,4.35,.03],.176,.126,'#7c6347');
  for(let i=0;i<25;i++){
    const t=i/25,y=.08+t*4.25;
    m.beam([.09*t,y,.03*t],[.09*t,y+.072,.03*t],.18-.043*t,.153-.026*t,i%2?'#977b54':'#a1855c');
  }
  for(let k=0;k<23;k++){
    const a=2.39996*k,c=Math.cos(a),s=Math.sin(a),reach=1.6-.81*(k%5)/5;
    const along=(t,b=0)=>{
      const h=4.25+Math.sin(t*2.74)*.69+t*(-.76+.484*(k%5));
      return [.09+t*c*reach-b*s,h,.03+t*s*reach+b*c];
    };
    const tint=['#627641','#75833e','#526532','#566e38'][k%4];
    for(let j=0;j<7;j++){
      const p=along(j/7),q=along((j+1)/7);
      const w=.153*Math.sin((j+.5)/7*Math.PI)+.01;
      for(const b of [w,-w])m.faces([p,along((j+.87)/7,b),q],tint);
    }
  }
}

export function dormidaStreet({projectUtm,heightAt}){
  const group=new T.Group();
  group.name='Dolores Ibárruri · arbolado y alumbrado mural';
  const world=(u,v)=>projectUtm(...dormidaPoint(u,v));
  const place=(u,v,du,dv)=>{
    const p=world(u,v),b=world(u+du,v+dv);
    return {x:p.x,y:heightAt(p.x,p.z),z:p.z,yaw:Math.atan2(p.z-b.z,b.x-p.x)};
  };
  const walls=lights.map(args=>place(...args));
  const arms=fixtureBatch('Brazos murales galvanizados',bracket,walls);
  group.add(arms);
  const lamps=walls.map(({x,y,z,yaw},i)=>({
    key:'dormida-wall-'+i,baseX:x,baseZ:z,x:x+arm*Math.cos(yaw),z:z-arm*Math.sin(yaw),
    y:y+bulb-.09,ground:y+.16
  }));
  const trees=planters.map(([u,v,scale,isPalm],i)=>{
    const p=place(u,v,1,0);
    return {...p,y:p.y+.197,scale,isPalm,tint:['#fafaff','#eefbdf','#e3e7d2','#ffffff'][i%4]};
  });
  group.add(fixtureBatch('Alcorques · Dolores Ibárruri',pit,trees.map(p=>({...p,scale:1}))));
  group.add(fixtureBatch('Alineaciones · Dolores Ibárruri',tree,trees.filter(p=>!p.isPalm).map((p,i)=>({...p,yaw:p.yaw+i*2.4}))));
  group.add(fixtureBatch('Palmera junto a la acera este',palm,trees.filter(p=>p.isPalm)));
  return {group,lamps,trees,setNight(value){arms.material.userData.night.value=value;},
    dispose(){for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose();}}};
}
