import * as T from 'three';
import {streetBuilding} from './street-building.js';
import {bayUV,windowSheet,lightWindowSheet} from './context-joinery.js';
import {pavingTexture} from './street-materials.js';
import {rippleMap} from './courtyard-water.js';

const units=Array.from({length:32},(_,i)=>bayUV(i));
const glass=0x9caead,edge=0xd6d6c9,iron=0x4c575c;

// Upper floors, porticoes and glazing keep the same axes in both viewers.
// Only one set of window textures is needed for all the local blocks.
export function streetHouse(options,site){
  const cfg={...options,...site},compact=!!options.compact;
  const body=streetBuilding(cfg),open=streetBuilding({...cfg,level:body.level});
  let water;
  const {face,box,tube,ground,level,section}=body;
  let windows=0,panels=0,pools=0;

  // u increases towards the right as seen from outside. A positive offset
  // projects the element in front of the elevation.
  function wall(x,z,dx,dz){
    const L=Math.hypot(dx,dz);
    dx/=L;dz/=L;
    const at=(u,y,v)=>[x+dx*u-dz*v,y,z+dz*u+dx*v];
    function plane(u,y,v,w,h,c){
      face(c,at(u-w/2,y-h/2,v),at(u+w/2,y-h/2,v),at(u+w/2,y+h/2,v),at(u-w/2,y+h/2,v));
    }
    function bar(u,y,v,w,h,d,c){
      if(Math.abs(dx*dz)<.00001){
        const [px,,pz]=at(u,y,v);
        box(px,y,pz,Math.abs(dx)>.7?w:d,h,Math.abs(dx)>.7?d:w,c);
        return;
      }
      const l=u-w/2,r=u+w/2,k=v-d/2,f=v+d/2,a=y-h/2,b=y+h/2;
      face(c,at(l,a,f),at(r,a,f),at(r,b,f),at(l,b,f));
      face(c,at(r,a,k),at(l,a,k),at(l,b,k),at(r,b,k));
      face(c,at(l,b,f),at(r,b,f),at(r,b,k),at(l,b,k));
      face(c,at(l,a,k),at(r,a,k),at(r,a,f),at(l,a,f));
      face(c,at(l,a,k),at(l,a,f),at(l,b,f),at(l,b,k));
      face(c,at(r,a,f),at(r,a,k),at(r,b,k),at(r,b,f));
    }
    function pane(u,y,v,w,h,id,tint=0xffffff){
      const l=u-w/2,r=u+w/2,a=y-h/2,b=y+h/2;
      open.panel(tint,units[id],at(l,a,v),at(r,a,v),at(r,b,v),at(l,b,v));
      windows++;
    }
    function rail(u,y,v,w,h=1.05){
      // Narrow glass panels sit above a solid bottom rail. Leave the top
      // clear to preserve daylight between the handrail and the glass.
      plane(u,y+h*.454,v,w,h*.883,glass);
      if(!compact){
        plane(u,y+h*.18,v+.012,w,.043,0xc0cac6);
        plane(u,y+h*.75,v+.014,w,.023,0xd7d5c6);
        const n=Math.max(1,Math.round(w/1.53));
        for(let i=0;i<=n;i++)plane(u+w*(i/n-.5),y+h*.49,v+.022,.036,h*.965,iron);
      }
      bar(u,y+h-.032,v,w,.065,.058,edge);
    }
    return {L,at,plane,bar,pane,rail};
  }
  function pv(x,y,z,cols,rows,scale=1){
    const step=1.044*scale;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const l=x+(i-cols*.5)*step+.024,r=l+step-.048,f=z+(j-rows*.5)*1.79*scale+.04,k=f+1.67*scale;
      const t=y+.205*scale;
      face((i+j)%3===1?0x3e4a5b:0x354153,[l,t,f],[l,y,k],[r,y,k],[r,t,f]);
      face(0x899093,[r,y,f],[l,y,f],[l,t,f],[r,t,f]);
      if(!compact)face(0x667480,[l,t-.095*scale,f+.8*scale],[l,t-.099*scale,f+.842*scale],
        [r,t-.099*scale,f+.842*scale],[r,t-.095*scale,f+.8*scale]);
      panels++;
    }
  }
  function pool(x,y,z,w,d){
    water??=streetBuilding({...cfg,level});
    const depth=y+.032;
    water.face(0x58b2bf,[x-w/2,depth,z-d/2],[x-w/2,depth,z+d/2],[x+w/2,depth,z+d/2],[x+w/2,depth,z-d/2]);
    for(const s of [-1,1]){
      box(x,y+.05,z+s*(d+.31)*.5,w+.62,.15,.31,0xeee7d6);
      box(x+s*(w+.31)*.5,y+.05,z,.31,.15,d,0xeee7d6);
    }
    pools++;
  }
  function basin(path,y){
    water??=streetBuilding({...cfg,level});
    const indices=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[]);
    for(const tri of indices)water.face(0x489eaa,...tri.reverse().map(i=>[path[i][0],y,path[i][1]]));
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i],[u,v]=path[(i+1)%path.length];
      const side=wall((x+u)*.5,(z+v)*.5,u-x,v-z);
      side.bar(0,y+.024,0,side.L+.32,.114,.32,0xf5ebd7);
    }
    pools++;
  }
  function roof(path,y,col){
    const indices=T.ShapeUtils.triangulateShape(path.map(p=>new T.Vector2(...p)),[]);
    for(const tri of indices)face(col,...tri.reverse().map(i=>[path[i][0],y,path[i][1]]));
  }
  function finish(){
    const group=new T.Group();
    group.name=site.name;
    const frame=body.mesh(site.name+' · obra',pavingTexture('render'));
    group.add(frame);
    if(windows){
      const sash=open.mesh(site.name+' · carpinterías',windowSheet(),{roughness:.43});
      lightWindowSheet(sash.material);
      sash.castShadow=false;group.add(sash);
    }
    if(water){
      const mirror=water.mesh(site.name+' · agua',rippleMap(),{roughness:.2});
      mirror.castShadow=false;group.add(mirror);
    }
    group.userData={origin:site.origin,panels,windows,pools,base:level};
    return group;
  }
  return {face,box,tube,ground,level,section,compact,wall,pv,pool,basin,roof,finish};
}
