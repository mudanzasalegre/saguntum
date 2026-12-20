import {BufferAttribute,Float32BufferAttribute} from 'three';
const EPS=1e-7;
function clip(poly,k,value,sign){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=(a[k]-value)*sign,v=(b[k]-value)*sign;
    if(u>=-EPS)out.push(a);
    if((u>EPS&&v<-EPS)||(u<-EPS&&v>EPS)){
      const t=u/(u-v),q=[];
      for(let j=0;j<a.length;j++)q.push(a[j]+t*(b[j]-a[j]));
      q[k]=value;out.push(q);
    }
  }
  return out;
}
const unique=values=>values.sort((a,b)=>a-b).filter((x,i,a)=>i===0||x-a[i-1]>1e-5);
function intervals(axis,min,max){
  let lo=0,hi=axis.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(axis[mid]<=min+EPS)lo=mid+1;else hi=mid;}
  const result=[min];
  for(let i=lo;i<axis.length&&axis[i]<max-EPS;i++)result.push(axis[i]);
  result.push(max);
  return result;
}
// Preserve the original order of every triangle. Bulk-copy uninterrupted
// spans and splice in only the faces generated inside this local collar.
function replaceFaces(geometry,idx,offsets,changes){
  if(!offsets.length)return;
  const Type=idx instanceof Uint32Array||geometry.attributes.position.count>=65535?Uint32Array:Uint16Array;
  const out=new Type(idx.length-3*(offsets.length/2)+changes.length);
  let dest=0,src=0;
  for(let i=0;i<offsets.length;i+=2){
    const start=offsets[i],end=offsets[i+1],stop=offsets[i+3]??changes.length;
    if(src!==start){
      out.set(idx.subarray(src,start),dest);
      dest+=start-src;
    }
    for(let j=end;j<stop;j++)out[dest++]=changes[j];
    src=start+3;
  }
  out.set(idx.subarray(src),dest);
  geometry.setIndex(new BufferAttribute(out,1));
}
// Refine only triangles touching this small open collar. Shared-edge splits
// include the existing grid vertices so transitions have no hanging corners.
export function refineFosoTerrain(geometry,previous,{grade,detail,meshStep=.35,normalStep=.045,reuseGridVertices=true},finish=true){
  const at=geometry.attributes,old=at.position.array,idx=geometry.index.array;
  // Only keep the newly cut vertices as JS numbers. Each local correction
  // touches a few square metres, not the whole municipal mesh.
  const pos=[],uv=[],norm=[],indices=[],offsets=[],rawY=[];
  const X=[],Z=[],cells=new Map(),vertices=new Map(),step=meshStep,bin=.25;
  const {minX,maxX,minZ,maxZ}=detail;
  const originX=Math.round(minX*100000),originZ=Math.round(minZ*100000);
  const indexKey=(a,b)=>Math.abs(b)<32768&&Math.abs(a)<1e10?a*65536+b:a+','+b;
  // Dense, previously split triangles can carry thousands of redundant
 // vertex coordinates. A bounded fixed grid instead cuts both faces on
 // a shared edge with the same planes; only the selected grade can move it.
 if(reuseGridVertices)for(let i=0;i<old.length;i+=3){
    const x=old[i],z=old[i+2];
    if(x>=minX-1&&x<=maxX+1&&z>=minZ-1&&z<=maxZ+1){X.push(x);Z.push(z);}
  }
  for(let x=minX;x<maxX+EPS;x+=step)X.push(x);
  for(let z=minZ;z<maxZ+EPS;z+=step)Z.push(z);
  if(!reuseGridVertices){X.push(maxX);Z.push(maxZ);}
 const xgrid=unique(X),zgrid=unique(Z);
  const point=i=>[old[3*i],old[3*i+1],old[3*i+2],at.uv.array[2*i],at.uv.array[2*i+1],at.normal.array[3*i],at.normal.array[3*i+1],at.normal.array[3*i+2]];
  const add=([x,y,z,u,v,nx,ny,nz])=>{
    const ix=Math.round(x*100000)-originX,iz=Math.round(z*100000)-originZ;
    // Same 10-micrometre identity as the coordinate strings. The common
    // case has one elevation per planar point and fits in a safe integer.
    let k=Math.abs(ix)<134217728&&Math.abs(iz)<16777216?ix*33554432+iz:ix+','+iz;
    const existing=vertices.get(k);
    // Adjacent clipped faces often repeat the exact same vertex. Quantised
    // matches still need the full grade test if any source ordinate differs.
    if(existing!==undefined){
      const j=existing*3-old.length;
      if(pos[j]===x&&pos[j+2]===z&&rawY[j/3]===y)return existing;
    }
    const yy=grade(x,z,y),iy=Math.round(yy*100000);
    if(existing!==undefined){
      if(Math.round(pos[existing*3-old.length+1]*100000)===iy)return existing;
      k=ix+','+iz+','+iy;
      if(vertices.has(k))return vertices.get(k);
    }
    const i=(old.length+pos.length)/3,dx=normalStep,sx=-nx/Math.max(.15,ny),sz=-nz/Math.max(.15,ny);
    const gx=(grade(x+dx,z,y+dx*sx)-grade(x-dx,z,y-dx*sx))/(2*dx);
    const gz=(grade(x,z+dx,y+dx*sz)-grade(x,z-dx,y-dx*sz))/(2*dx);
    const length=Math.hypot(gx,1,gz);
    pos.push(x,yy,z);rawY.push(y);uv.push(u,v);norm.push(-gx/length,1/length,-gz/length);vertices.set(k,i);return i;
  };
  function addFace(a,b,c,changed){
    const offset=old.length/3;
    a-=offset;b-=offset;c-=offset;
    const x0=pos[a*3],z0=pos[a*3+2],x1=pos[b*3],z1=pos[b*3+2],x2=pos[c*3],z2=pos[c*3+2];
    const area=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0);
    if(Math.abs(area)<1e-8)return;
    indices.push(offset+a,offset+b,offset+c);
    if(!changed)return;
    const t=[x0,z0,pos[a*3+1],x1-x0,z1-z0,pos[b*3+1]-pos[a*3+1],x2-x0,z2-z0,pos[c*3+1]-pos[a*3+1],area];
    // A one-metre cell can hold thousands of tiny adjoining facets.
    // Split within it and include the barycentric edge tolerance, without
    // crossing any old metre boundary or changing the first matching face.
    const minBin=(low,high)=>Math.max(Math.floor(low)/bin,Math.floor((low-(1+high-low)*3e-7)/bin));
    const maxBin=(low,high)=>Math.min((Math.floor(high)+1)/bin-1,Math.floor((high+(1+high-low)*3e-7)/bin));
    const lx=Math.min(x0,x1,x2),hx=Math.max(x0,x1,x2),lz=Math.min(z0,z1,z2),hz=Math.max(z0,z1,z2);
    const ia=minBin(lx,hx),ib=maxBin(lx,hx),ja=minBin(lz,hz),jb=maxBin(lz,hz);
    for(let i=ia;i<=ib;i++)
      for(let j=ja;j<=jb;j++){
        const key=indexKey(i,j);let list=cells.get(key);
        if(!list)cells.set(key,list=[]);
        list.push(t);
      }
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const xa=old[3*a],xb=old[3*b],xc=old[3*c],za=old[3*a+2],zb=old[3*b+2],zc=old[3*c+2];
    const loX=Math.min(xa,xb,xc),hiX=Math.max(xa,xb,xc),loZ=Math.min(za,zb,zc),hiZ=Math.max(za,zb,zc);
    if(hiX<minX||loX>maxX||hiZ<minZ||loZ>maxZ)continue;
    offsets.push(i,indices.length);
    const pts=[point(a),point(b),point(c)];
    const X=intervals(xgrid,loX,hiX),Z=intervals(zgrid,loZ,hiZ);
    for(let xi=0;xi<X.length-1;xi++){
      const left=clip(clip(pts,0,X[xi],1),0,X[xi+1],-1);if(left.length<3)continue;
      for(let zi=0;zi<Z.length-1;zi++){
        const poly=clip(clip(left,2,Z[zi],1),2,Z[zi+1],-1);
        if(poly.length<3)continue;
        const first=add(poly[0]);let second=add(poly[1]);
        for(let i=2;i<poly.length;i++){
          const next=add(poly[i]);addFace(first,second,next,true);second=next;
        }
      }
    }
  }
  if(pos.length)for(const [name,added] of [['position',pos],['uv',uv],['normal',norm]]){
    const prev=at[name],out=new Float32BufferAttribute(prev.array.length+added.length,prev.itemSize);
    out.array.set(prev.array);out.array.set(added,prev.array.length);
    geometry.setAttribute(name,out);
  }
  replaceFaces(geometry,idx,offsets,indices);
  if(finish)geometry.computeBoundingSphere();
  return (x,z)=>{
    if(x<minX||x>maxX||z<minZ||z>maxZ)return previous(x,z);
    for(const [a,b,y,dx,dz,dy,ex,ez,ey,A] of cells.get(indexKey(Math.floor(x/bin),Math.floor(z/bin)))??[]){
      const X=x-a,Z=z-b,u=(X*ez-ex*Z)/A,v=(dx*Z-X*dz)/A;
      if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return y+u*dy+v*ey;
    }
    return previous(x,z);
  };
}

export function refineFosoSections(geometry,heightAt,sections){
  const x0=Math.min(...sections.map(s=>s.detail.minX)),x1=Math.max(...sections.map(s=>s.detail.maxX));
  const z0=Math.min(...sections.map(s=>s.detail.minZ)),z1=Math.max(...sections.map(s=>s.detail.maxZ));
  const fine=sections.reduce((previous,section,i)=>
    refineFosoTerrain(geometry,previous,section,i===sections.length-1),heightAt);
  return (x,z)=>x<x0||x>x1||z<z0||z>z1?heightAt(x,z):fine(x,z);
}
