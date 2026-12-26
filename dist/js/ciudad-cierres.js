// ICV CV05 linear survey, adjusted only where a 2023 PNOA height band
// can be followed. Keep the street grid and the existing material batches.
const validTile=/^-?\d+_-?\d+$/;
const within=(u,a,b)=>Number.isInteger(u)&&u>=a&&u<=b;
const coordinate=u=>within(u,0,16000);

export function streetEdges(plan,edges){
  if(!edges||typeof edges!=='object'||Array.isArray(edges))return plan;
  const entries=Object.entries(edges);
  if(!entries.length||entries.length>700)return plan;
  const tiles={...plan.tiles};
  for(const [key,rows] of entries){
    if(!validTile.test(key)||!Array.isArray(rows)||rows.length>128)return plan;
    const [i,j]=key.split('_').map(Number);
    if(!within(i,10,70)||!within(j,-39,15))return plan;
    for(const row of rows){
      if(!Array.isArray(row)||row.length!==7)return plan;
      const [x,z,u,v,h,rail,tone]=row;
      if(!coordinate(x)||!coordinate(z)||!coordinate(u)||!coordinate(v)||!within(h,55,335)||
         !(rail===0||within(rail,h+48,336))||!within(tone,0,3)||Math.hypot(u-x,v-z)>8500)return plan;
    }
    if(!tiles[key])tiles[key]=[[],[]];
  }
  return {...plan,tiles,cityEdges:edges};
}

const chalk=[188,170,140],grey=[162,157,150],brick=[178,134,103],cool=[171,176,178];
const palettes=[chalk,grey,brick,cool];
const iron=[73,87,86],trim=[200,193,179];
const byte=v=>Math.min(255,Math.round(v));
const linear=value=>255*((value/255+.055)/1.055)**2.4;
const convert=c=>c.map(linear);
const palette=palettes.map(convert),metal=convert(iron),cap=convert(trim);
const clamp=(v,b)=>Math.max(0,Math.min(v,b));

export function drawStreetEdges(buffers,edges,frame,grid,steps,base){
  if(!edges?.length)return;
  const compact=steps<60;
  const batch=buffers.asphalt??={positions:[],uv:[],rgb:[]};
  const [x0,z0,xx,xz,zx,zz]=frame;
  const points=batch.positions,uv=batch.uv,rgb=batch.rgb;
  function ground(x,z){
    const u=clamp(x*steps/160,steps),v=clamp(z*steps/160,steps);
    const i=Math.min(steps-1,Math.floor(u)),j=Math.min(steps-1,Math.floor(v));
    const a=u-i,b=v-j,p=j*(steps+1)+i,k=p+steps+1;
    const y=b>=a?grid[p]+(grid[k+1]-grid[k])*a+(grid[k]-grid[p])*b:
      grid[p]+(grid[p+1]-grid[p])*a+(grid[k+1]-grid[p+1])*b;
    return y+base+.032;
  }
  function put(p,light,tone){
    const [x,y,z,s]=p;
    points.push(x0+x*xx+z*zx,y,z0+x*xz+z*zz);
    uv.push((s+.78*z+.52*x)/2.28,y/2.28);
    rgb.push(byte(light*tone[0]),byte(light*tone[1]),byte(light*tone[2]));
  }
  function panel(a,b,c,d,colour,l=.92,m=l){
    put(a,l,colour);put(b,l,colour);put(c,m,colour);
    put(c,m,colour);put(d,m,colour);put(a,l,colour);
  }
  for(const row of edges){
    const x=row[0]*.01,z=row[1]*.01,dx=(row[2]-row[0])*.01,dz=(row[3]-row[1])*.01;
    const length=Math.hypot(dx,dz);
    if(length<.025)continue;
    const h=row[4]*.01,upper=row[5]*.01,tone=palette[row[6]],ux=dx/length,uz=dz/length;
    const n=Math.ceil(length/(compact?3.14:2.52));
    const point=(s,side,up)=>[x+ux*s-uz*side,up,z+uz*s+ux*side,s];
    const section=(s,side,dy)=>point(s,side,ground(x+ux*s,z+uz*s)+dy);
    function endFace(s,invert){
      const w=invert?.095:-.095;
      panel(section(s,w,-.96),section(s,-w,-.96),section(s,-w,h),section(s,w,h),tone,.58,.94);
    }
    function cross(S,y,from,to,w,lateral){
      const u=lateral?0:w,v=lateral?w:0;
      panel(point(S-u,-v,y+from),point(S+u,v,y+from),point(S+u,v,y+to),point(S-u,-v,y+to),metal,.73,1.08);
    }
    function band(a,b,baseA,baseB,bottom,top){
      panel(point(a,0,baseA+bottom),point(b,0,baseB+bottom),point(b,0,baseB+top),point(a,0,baseA+top),metal,.88,1.11);
    }
    for(let i=0;i<n;i++){
      const a=i*length/n,b=(i+1)*length/n;
      const y=ground(x+ux*a,z+uz*a),k=ground(x+ux*b,z+uz*b);
      const face=(s,w,t)=>point(s,w,(s===a?y:k)+t);
      const shoulder=compact?h:h-.068;
      for(const dir of [-1,1]){
        const w=.095*dir;
        const s=dir>0?a:b,t=dir>0?b:a;
        panel(face(s,w,-.96),face(t,w,-.96),face(t,w,shoulder),face(s,w,shoulder),tone,.56,.99);
        if(!compact){
          panel(face(s,w,shoulder),face(t,w,shoulder),face(t,dir*.12,h),face(s,dir*.12,h),cap,.68,.94);
        }
      }
      const w=compact?.095:.12;
      panel(face(a,w,h),face(b,w,h),face(b,-w,h),face(a,-w,h),cap,1);
      if(!upper)continue;
      // Preserve the measured open band. Repeated ironwork is interpretive.
      const rods=Math.max(1,Math.floor((b-a)/(compact?.25:.156)));
      cross(a,y,h,upper,.031,false);cross(a,y,h,upper,.031,true);
      if(i+1===n){cross(b,k,h,upper,.031,false);cross(b,k,h,upper,.031,true);}
      band(a,b,y,k,upper-.052,upper);
      band(a,b,y,k,h+.044,h+.078);
      for(let j=1;j<rods;j++){
        const s=a+(b-a)*j/rods,v=y+(k-y)*j/rods;
        cross(s,v,h+.063,upper-.04,compact?.017:.011,false);
        if(!compact)cross(s,v,h+.063,upper-.04,.011,true);
      }
    }
    endFace(0,false);endFace(length,true);
  }
}

// Simulator collision in the original metric frame. The Atlas has no avatar.
// Avoid sampling ground until the foot circle actually approaches a wall.
export function touchesStreetEdge(edges,x,z,i,j,radius,feetY,gradeAt){
  if(!edges?.length)return false;
  const q=x-i*160,r=z-j*160,gap=radius+.122;
  if(q< -gap||r< -gap||q>160+gap||r>160+gap)return false;
  for(const [a,b,c,d,h,rail] of edges){
    const dx=(c-a)*.01,dz=(d-b)*.01,u=q-a*.01,v=r-b*.01;
    const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz||1),1);
    if((u-t*dx)**2+(v-t*dz)**2>gap*gap)continue;
    const px=x-u+t*dx,pz=z-v+t*dz;
    if(feetY<=gradeAt(px,pz,px,pz)+.238+Math.max(h,rail)*.01)return true;
  }
  return false;
}
