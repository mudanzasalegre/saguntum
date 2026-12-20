import {streetHouse} from './street-house.js';

// La Rodana has the DGC footprint at each storey. The other row of
// terracotta roofs along Assalí de Gudal is visible in the 2025 ICV flight
// and is kept as a separate, approximate piece. No floor survey exists.
export const assali={id:'assali',origin:[2833.55,-1488.18],bearing:2.186,
  name:'Assalí de Gudal · hilera de teja',bounds:[-14.54,-7.31,14.54,7.31]};

const brick=0xab5e3d, frame=0xd6c6ab, stone=0xc6b399;
function tileRoof(b,width,depth,base,rise,divisions){
  const half=width/2;
  for(const s of [-1,1]){
    for(let i=0;i<divisions;i++){
      const l=width*i/divisions-half,r=width*(i+1)/divisions-half;
      const col=[0xc27d57,0xb86c49,0xb86848,0xca845c,0xbd7958][(divisions+i+(s<0?2:1))%5];
      b.face(col,[l,base+rise,0],[r,base+rise,0],[r,base,s*depth],[l,base,s*depth]);
      if(!b.compact){
        const n=Math.round((r-l)/.197);
        for(let j=0;j<n;j++){
          const u=l+(.5+j)*(r-l)/n;
          b.face(0xcc8660,[u-.034,base+rise+.015,0],[u+.034,base+rise+.016,0],
            [u+.034,base+.016,s*depth],[u-.034,base+.015,s*depth]);
        }
      }
      if(i){
        b.face(frame,[l-.049,base+rise+.04,0],[l+.049,base+rise+.04,0],
          [l+.049,base+.04,s*depth],[l-.049,base+.04,s*depth]);
      }
    }
    b.face(0xdbc2a6,[s*half,base,-depth],[s*half,base,depth],[s*half,base+rise,0]);
    b.box(0,base-.041,s*depth,width+.101,.161,.129,frame);
    b.box(0,base-.071,s*(depth+.074),width+.1,.102,.076,0x928571);
  }
  b.box(0,base+rise-.015,0,width+.1,.143,.247,brick);
}

export function approach(b,w,u,span,width=1.94){
  const point=(d,t)=>{
    const [x,,z]=w.at(u+d,0,t);
    const y=b.ground(x,z)+.238;
    const blend=Math.min(1,Math.max(0,(t-.73)/(span-.98)));
    return [x,.067+blend*(y-.067),z];
  };
  const n=Math.max(2,Math.ceil(span/.95));
  for(let i=0;i<n;i++){
    const start=span*i/n,end=span*(i+1)/n,a=point(-width*.5,start),c=point(width*.5,start);
    const d=point(-width*.5,end),e=point(width*.5,end);
    b.face(i%2===1?0xc0ad96:0xd9cbb9,a,c,e,d);
    for(const [p,q] of [[a,d],[c,e]]){
      const bottom=v=>[v[0],Math.min(v[1],b.ground(v[0],v[2]))-.14,v[2]];
      b.face(stone,p,q,bottom(q),bottom(p));
    }
  }
}

export function assaliHouses(options){
  const b=streetHouse(options,assali);
  const {box,wall,section}=b;
  box(0,3.319,0,29.03,9.117,14.559,0xe0c7a6);
  for(const s of [-1,1]){
    const f=wall(0,7.283*s,s,0);
    for(let j=0;j<5;j++){
      const p=5.81*(j-2);
      if(s>0){
        f.pane(p-.81,1.22,.04,2.471,2.453,30);
        f.pane(p+1.577,1.214,.04,1.212,2.45,25);
        approach(b,f,p+1.54,4.76);
      }else f.pane(p,1.25,.04,2.26,2.38,12);
      for(const y of [4.053,6.531]){
        for(const k of [-1,1])f.pane(p+1.291*k,y,.024,1.288,1.53,9+(j+k+8)%8);
        if(s>0){
          f.bar(p,y-1.153,.209,4.37,.19,.57,frame);
          f.rail(p,y-1.058,.465,4.33,.906);
        }
      }
      if(j<4)f.bar(p+2.86,3.938,.039,.249,7.977,.234,stone);
    }
    for(const k of [-1,1])box(k*14.52,3.821,s*7.29,.21,8.084,.24,frame);
  }
  tileRoof(b,29.53,7.54,7.881,1.654,5);
  section('hilera');
  return b.finish();
}

export function rodanaRoof(options,site){
  const b=streetHouse(options,{...site,origin:[2843.803,-1464.14],bearing:-.0974});
  b.box(0,9.683,.398,21.78,.52,11.347,frame);
  tileRoof(b,22.07,6.65,9.901,1.277,4);
  return b.finish();
}
