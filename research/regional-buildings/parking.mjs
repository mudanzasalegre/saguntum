// Bake-time clearance test against the same directed routes used by traffic.
// Use local coordinates as packed in tiles. The simulator receives only
// spaces that leave room for traffic, mirrors, turns and passing walkers.
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {routePose,carsOverlap,touchesCar} from '../../dist/js/territory-traffic.js';

export function available(input,step=.375){
  const dir=new URL('../../dist/assets/network/',import.meta.url),groups=new Map();
  const key=(x,z)=>Math.floor(x/12)*4096+Math.floor(z/12);
  const slots=input.map(([x,z,a])=>({x,z,dx:Math.cos(a),dz:Math.sin(a),y:.2,open:true}));
  for(const s of slots){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const k=key(s.x,s.z)+i*4096+j;
      if(!groups.has(k))groups.set(k,[]);
      groups.get(k).push(s);
    }
  }
  const height=()=>0;
  let samples=0;
  for(const name of readdirSync(dir).filter(v=>v.endsWith('.json')).sort()){
    const data=JSON.parse(readFileSync(new URL(name,dir)));
    for(const road of data.roads||[]){
      if((!road.car&&!road.foot)||road.deck||road.bridge||road.points.length<2)continue;
      for(const d of [1,-1]){
        const car=road.car&&(!road.oneway||d===road.oneway);
        if(!car&&!road.foot)continue;
        const path=d>0?road.points:road.points.slice().reverse(),dist=[0];
        let near=false;
        for(let i=1;i<path.length;i++){
          const [x,z]=path[i-1],[u,v]=path[i];
          const len=Math.hypot(u-x,v-z);
          dist.push(dist.at(-1)+len);
          if(!near){
            const n=Math.max(1,Math.ceil(len/8));
            for(let j=0;j<=n&&!near;j++)near=groups.has(key(x+(u-x)*j/n,z+(v-z)*j/n));
          }
        }
        if(!near||dist.at(-1)<2)continue;
        const edge={path,dist,road,len:dist.at(-1)};
        for(const motor of [true,false]){
          if(motor?!car:!road.foot)continue;
          for(let i=1;i<dist.length;i++){
            const l=dist[i]-dist[i-1],n=Math.max(1,Math.ceil(l/step));
            for(let j=0;j<=n;j++){
              const p=routePose(edge,dist[i-1]+l*j/n,motor,height);
              const row=groups.get(key(p.x,p.z));
              if(!row)continue;
              samples++;
              for(const s of row){
                if(!s.open)continue;
                if(motor?carsOverlap(s,p,.381):touchesCar(s,p.x,p.z,.454,0))s.open=false;
              }
            }
          }
        }
      }
    }
  }
  return {open:slots.map(s=>s.open),samples};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  process.stdout.write(JSON.stringify(available(JSON.parse(readFileSync(0,'utf8')))));
