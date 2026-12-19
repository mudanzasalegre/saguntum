import {Float32BufferAttribute} from 'three';
const EPS=1e-7;
function clip(poly,k,value,sign){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=(a[k]-value)*sign,v=(b[k]-value)*sign;
    if(u>=-EPS)out.push(a);
    if((u>EPS&&v<-EPS)||(u<-EPS&&v>EPS)){
      const t=u/(u-v);const q=a.map((w,j)=>w+t*(b[j]-w));q[k]=value;out.push(q);
    }
  }
  return out;
}
const unique=values=>values.sort((a,b)=>a-b).filter((x,i,a)=>i===0||x-a[i-1]>1e-5);
function intervals(axis,min,max){
  const i=axis.findIndex(v=>v>min+EPS),last=axis.findIndex(v=>v>=max-EPS);
  return [min,...(i<0?[]:axis.slice(i,last<0?axis.length:last)),max];
}
// Refine only triangles touching this small open collar. Shared-edge splits
// include the existing grid vertices so transitions have no hanging corners.
export function refineFosoTerrain(geometry,previous,{grade,detail,meshStep=.35,normalStep=.045,reuseGridVertices=true}){
  const at=geometry.attributes,old=at.position.array,idx=geometry.index.array;
  // Only keep the newly cut vertices as JS numbers. Each local correction
  // touches a few square metres, not the whole municipal mesh.
  const pos=[],uv=[],norm=[],indices=[];
  const X=[],Z=[],cells=new Map(),vertices=new Map(),step=meshStep,bin=1;
  const {minX,maxX,minZ,maxZ}=detail;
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
    const yy=grade(x,z,y),k=[x,z,yy].map(v=>Math.round(v*100000)).join(',');
    if(vertices.has(k))return vertices.get(k);
    const i=(old.length+pos.length)/3,dx=normalStep,sx=-nx/Math.max(.15,ny),sz=-nz/Math.max(.15,ny);
    const gx=(grade(x+dx,z,y+dx*sx)-grade(x-dx,z,y-dx*sx))/(2*dx);
    const gz=(grade(x,z+dx,y+dx*sz)-grade(x,z-dx,y-dx*sz))/(2*dx);
    const length=Math.hypot(gx,1,gz);
    pos.push(x,yy,z);uv.push(u,v);norm.push(-gx/length,1/length,-gz/length);vertices.set(k,i);return i;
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
    for(let i=Math.floor(Math.min(x0,x1,x2)/bin);i<=Math.floor(Math.max(x0,x1,x2)/bin);i++)
      for(let j=Math.floor(Math.min(z0,z1,z2)/bin);j<=Math.floor(Math.max(z0,z1,z2)/bin);j++){
        const key=i+','+j;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(t);
      }
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const xa=old[3*a],xb=old[3*b],xc=old[3*c],za=old[3*a+2],zb=old[3*b+2],zc=old[3*c+2];
    const loX=Math.min(xa,xb,xc),hiX=Math.max(xa,xb,xc),loZ=Math.min(za,zb,zc),hiZ=Math.max(za,zb,zc);
    if(hiX<minX||loX>maxX||hiZ<minZ||loZ>maxZ){indices.push(a,b,c);continue;}
    const pts=[point(a),point(b),point(c)];
    const X=intervals(xgrid,loX,hiX),Z=intervals(zgrid,loZ,hiZ);
    for(let xi=0;xi<X.length-1;xi++){
      const left=clip(clip(pts,0,X[xi],1),0,X[xi+1],-1);if(left.length<3)continue;
      for(let zi=0;zi<Z.length-1;zi++){
        const poly=clip(clip(left,2,Z[zi],1),2,Z[zi+1],-1);
        if(poly.length<3)continue;
        const cut=poly.map(add);
        for(let i=1;i<cut.length-1;i++)addFace(cut[0],cut[i],cut[i+1],true);
      }
    }
  }
  for(const [name,added] of [['position',pos],['uv',uv],['normal',norm]]){
    const prev=at[name],out=new Float32BufferAttribute(prev.array.length+added.length,prev.itemSize);
    out.array.set(prev.array);out.array.set(added,prev.array.length);
    geometry.setAttribute(name,out);
  }
  geometry.setIndex(indices);geometry.computeBoundingSphere();
  return (x,z)=>{
    if(x<minX||x>maxX||z<minZ||z>maxZ)return previous(x,z);
    for(const [a,b,y,dx,dz,dy,ex,ez,ey,A] of cells.get(Math.floor(x/bin)+','+Math.floor(z/bin))??[]){
      const X=x-a,Z=z-b,u=(X*ez-ex*Z)/A,v=(dx*Z-X*dz)/A;
      if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)return y+u*dy+v*ey;
    }
    return previous(x,z);
  };
}
