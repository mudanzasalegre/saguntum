// Blend a verified crossing towards the local sidewalk on the same triangles
// as its asphalt. The pedestrian-height mask receives the identical profile.
// No extra draw calls. Preserve the stock rise on unsupported fragments.
const clip=v=>Math.max(0,Math.min(1,v));
const squared=(x,z)=>x*x+z*z;
function roadEdge(cells,start,layers){
  const roads=[];
  for(let i=start;i<cells.length;i++){
    const row=cells[i];
    if(layers[row[0]]!=='asphalt')continue;
    for(let k=2;k<row.length;k++){
      const path=row[k];
      for(let j=0,p=path.length-2;j<path.length;p=j,j+=2){
        const x=path[p]*.01,z=path[p+1]*.01,ex=path[j]*.01,ez=path[j+1]*.01;
        if((x===ex&&(x===0||x===160))||(z===ez&&(z===0||z===160)))continue;
        const dx=ex-x,dz=ez-z;
        roads.push({x,z,ex,ez,dx,dz,inv:1/Math.max(.0001,squared(dx,dz))});
      }
    }
  }
  return roads;
}
function slope(outer,roads,backRise){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(const p of outer){
    x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);
    z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);
  }
  const adjacent=roads.filter(r=>Math.min(r.x,r.ex)<=x1+2&&Math.max(r.x,r.ex)>=x0-2&&
    Math.min(r.z,r.ez)<=z1+2&&Math.max(r.z,r.ez)>=z0-2);
  if(!adjacent.length)return null;
  function distance(x,z){
    let best=Infinity;
    for(const edge of adjacent){
      const u=x-edge.x,v=z-edge.z,t=clip((u*edge.dx+v*edge.dz)*edge.inv);
      best=Math.min(best,squared(u-t*edge.dx,v-t*edge.dz));
    }
    return Math.sqrt(best);
  }
  let min=Infinity,max=0;
  for(const p of outer){
    const d=distance(p.x,p.z);
    min=Math.min(min,d);max=Math.max(max,d);
  }
  if(min>.05||max-min<.48)return null;
  const span=Math.max(.94,Math.min(1.43,max-min));
  return (x,z)=>.005+(backRise-.005)*clip((distance(x,z)-min)/span);
}
function profile(mask,n,a,b,c){
  const x0=a[0],z0=a[2],ux=b[0]-x0,uz=b[2]-z0,vx=c[0]-x0,vz=c[2]-z0;
  const det=ux*vz-uz*vx;
  if(Math.abs(det)<1e-10)return;
  const scale=n/160;
  const top=Math.max(0,Math.ceil(Math.min(z0,b[2],c[2])*scale-.5));
  const bottom=Math.min(n-1,Math.floor(Math.max(z0,b[2],c[2])*scale-.5));
  const left=Math.max(0,Math.ceil(Math.min(x0,b[0],c[0])*scale-.5));
  const right=Math.min(n-1,Math.floor(Math.max(x0,b[0],c[0])*scale-.5));
  for(let j=top;j<=bottom;j++){
    const z=(j+.5)/scale-z0;
    for(let i=left;i<=right;i++){
      const k=j*n+i;
      if(mask[k]!==121)continue;
      const x=(i+.5)/scale-x0,u=(x*vz-z*vx)/det,v=(z*ux-x*uz)/det;
      if(u < -1e-8||v < -1e-8||u+v>1+1e-8)continue;
      mask[k]=100+Math.round(1000*(a[3]+(b[3]-a[3])*u+(c[3]-a[3])*v));
    }
  }
}
export function crossingGrade(sample,{cells,cityFirst,layers,colours}){
  let index=-1,roads,grade=null,rise=0;
  const faces=[];
  const transform=p=>{
    const level=grade(p[0],p[2]);
    return [p[0],p[1]+level-rise,p[2],level];
  };
  return {
    info:sample.info,
    triangulate(outer,holes,emit){
      grade=null;index++;
      if(index<cityFirst)return sample.triangulate(outer,holes,emit);
      const kind=layers[cells[index][0]];
      if(kind==='ramp'){
        roads??=roadEdge(cells,cityFirst,layers);
        grade=slope(outer,roads,colours.slab[2]);
      }else if(kind==='zebra'){
        // Road paint is an overprint, not a row of raised concrete slabs.
        grade=()=>.0035;
      }
      if(!grade)return sample.triangulate(outer,holes,emit);
      rise=colours[kind][2];
      return sample.triangulate(outer,holes,(a,b,c)=>{
        const x=transform(a),y=transform(b),z=transform(c);
        if(kind==='ramp')faces.push(x,y,z);
        emit(x,y,z);
      });
    },
    edge(a,b,emit){
      if(!grade)return sample.edge(a,b,emit);
      return sample.edge(a,b,(p,q)=>emit(transform(p),transform(q)));
    },
    finish(mask,resolution){
      for(let i=0;i<faces.length;i+=3)profile(mask,resolution,faces[i],faces[i+1],faces[i+2]);
      faces.length=0;
    }
  };
}
