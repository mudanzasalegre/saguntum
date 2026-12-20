import {Color,DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping,ShapeUtils,Vector2} from '../assets/vendor/three.core.js';

// Whole footprints live in the cell that owns the centre of the water.
// Coordinates at a tile edge can legitimately be negative or > size.
function ring(flat,left=0,top=0){
  const out=[];
  for(let i=0;i<flat.length;i+=2)out.push([left+flat[i]*.01,top+flat[i+1]*.01]);
  return out;
}

export function registerBasins(courts,left,top,project,ground,inside){
  const out=[];
  for(const [angle,water,edge] of courts||[]){
    const rim=ring(edge,left,top);
    let hi=-Infinity,lo=Infinity,sx=0,sz=0;
    for(const [x,z] of rim){
      sx+=x;sz+=z;
      const p=project(x,z);
      if(inside&&!inside(p.x,p.z)){hi=NaN;break;}
      const y=ground(p.x,p.z);
      hi=Math.max(hi,y);lo=Math.min(lo,y);
    }
    const c=project(sx/rim.length,sz/rim.length);
    hi=Math.max(hi,ground(c.x,c.z));
    if(!Number.isFinite(hi+lo))continue;
    out.push([angle,water,edge,hi+.094,lo-.46]);
  }
  return out;
}

export function basinColliders(basins,x,z){
  return basins.map(([,water,,y])=>{
    const loop=ring(water,x,z);
    const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1]);
    return {rings:[loop],y,minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)};
  });
}

// The water is level. The coping also stays flat, with a closed skirt that
// meets the relief on the low side. ShapeUtils keeps concave ends and steps.
const stone=new Color(0xe4d8bf),grout=new Color(0xb9ae91),shadow=new Color(0x887d70),tile=new Color(0x5ca7a7);
const waterColours=[0x4ab3bd,0x55adc6,0x5abdc1,0x469aba,0x68b8b8].map(t=>new Color(t));

// Only water occupies the negative range of the walking mask. Calibrated
// at 71 mm below the paving datum, still above the masked base terrain.
export const ditchMask=29;
export function drawBasins(buffers,basins,frame,origin){
  if(!basins?.length)return;
  const [x0,z0,xx,xz,zx,zz]=frame;
  const batch=kind=>buffers[kind]??={positions:[],uv:[],rgb:[]};
  const masonry=batch('paving'),water=batch('pool');
  for(const [angle,flat,outer,level,low] of basins){
    const c=Math.cos(angle*.001),s=Math.sin(angle*.001);
    const outside=ring(outer),inside=ring(flat);
    const tone=waterColours[Math.abs(Math.round(origin[0]+origin[1]+flat[0]+flat[1]))%waterColours.length];
    const emit=(buffer,p,y,t,scale)=>{
      const [x,z]=p;
      buffer.positions.push(x0+xx*x+zx*z,y,z0+xz*x+zz*z);
      buffer.uv.push((x*c+z*s)/scale,(z*c-x*s)/scale);
      buffer.rgb.push(Math.round(t.r*255),Math.round(t.g*255),Math.round(t.b*255));
    };
    const surface=(buffer,ring,hole,y,t,scale)=>{
      const vec=path=>path.map(p=>new Vector2(...p));
      const points=hole?ring.concat(hole):ring;
      for(const tri of ShapeUtils.triangulateShape(vec(ring),hole?[vec(hole)]:[])){
        for(let i=2;i>=0;i--)emit(buffer,points[tri[i]],y,t,scale);
      }
    };
    surface(water,inside,null,level,tone,3.8);
    surface(masonry,outside,inside,level+.105,stone,2.4);
    for(const path of [outside,inside])for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length];
      const bottom=path===inside?level-.024:low;
      const foot=path===inside?tile:shadow;
      const high=path===inside?tile:grout;
      const v=(p,top)=>emit(masonry,p,top?level+.105:bottom,top?high:foot,2.4);
      v(a,true);v(b,true);v(b,false);
      v(a,true);v(b,false);v(a,false);
    }
  }
}

export function rippleMap(){
  const n=128,pixels=new Uint8Array(n*n*4),tau=Math.PI*2;
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
    const x=i*tau/n,z=j*tau/n;
    const a=3*x+2*z+Math.sin(4*z-3*x)+.67*Math.sin(5*x+3*z);
    const b=2*x-5*z+1.14*Math.sin(x+4*z)+.61*Math.cos(8*x-5*z);
    const s=Math.sin(a*2.0)+Math.cos(b*2.0)+.31*Math.sin(a-b*3.0);
    const edge=Math.exp(-9*s*s);
    const col=Math.min(255,195+edge*55+14*Math.cos(a-b));
    pixels[k]=pixels[k+1]=pixels[k+2]=col;pixels[k+3]=255;
  }
  const map=new DataTexture(pixels,n,n);
  map.name='Reflejos sobre el gresite';
  map.wrapS=map.wrapT=RepeatWrapping;
  map.generateMipmaps=true;map.magFilter=LinearFilter;map.minFilter=LinearMipmapLinearFilter;
  map.needsUpdate=true;
  return map;
}
