// Terol and Quartell. Only the paint is retessellated. XZ coverage comes
// from the observed bands, elevations from the actual indexed carriageway.
const epsilon=1e-10;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);

export function crossingFrame(object,project){
  const {x,z,heading}=object,cos=Math.cos(heading),sin=Math.sin(heading);
  const a=project(x,z),b=project(x+cos,z-sin),c=project(x+sin,z+cos);
  const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,det=dx*ez-ex*dz;
  if(!Number.isFinite(det)||det<.5||det>1.5)return null;
  return {det,origin:a,
    local:(x,z)=>[((x-a.x)*ez-(z-a.z)*ex)/det,((z-a.z)*dx-(x-a.x)*dz)/det],
    world:(s,t)=>[a.x+dx*s+ex*t,a.z+dz*s+ez*t]};
}

// Convex polygon / half-plane intersection in local double precision.
function clip(poly,distance){
  if(poly.length<3)return [];
  const output=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=distance(a),v=distance(b);
    if(u>=-epsilon)output.push(a);
    if(Math.min(u,v)<-epsilon&&Math.max(u,v)>epsilon){
      const t=u/(u-v);
      output.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
  }
  return output;
}
function area(poly){
  let sum=0;
  for(let i=2;i<poly.length;i++)sum+=cross(poly[0],poly[i-1],poly[i]);
  return Math.abs(sum)*.5;
}
function facet(triangle,y,owner,index){
  const [a,b,c]=triangle,det=cross(a,b,c);
  if(Math.abs(det)<epsilon)return null;
  const u=y[1]-y[0],v=y[2]-y[0];
  const slopeS=(u*(c[1]-a[1])-v*(b[1]-a[1]))/det;
  const slopeT=(v*(b[0]-a[0])-u*(c[0]-a[0]))/det;
  const base=y[0]-slopeS*a[0]-slopeT*a[1];
  return {triangle,owner,index,height:([s,t])=>slopeS*s+slopeT*t+base,
    edges:triangle.map((p,i)=>q=>Math.sign(det)*cross(p,triangle[(i+1)%3],q))};
}

// At a junction the original strips can overlap. Subtract the part of each
// facet owned by a higher facet. Coincident planes use the first source face.
// Separating the polygons before triangulating avoids alpha stacking.
function visible(piece,a,b){
  const delta=p=>b.height(p)-a.height(p);
  const heights=piece.map(delta);
  const same=heights.every(h=>Math.abs(h)<1e-8);
  if(same?b.index>a.index:Math.max(...heights)<=epsilon)return [piece];
  const bounds=same?b.edges:[...b.edges,delta];
  const kept=[];
  let overlap=piece;
  for(const test of bounds){
    const outside=clip(overlap,p=>-test(p));
    if(area(outside)>epsilon)kept.push(outside);
    overlap=clip(overlap,test);
    if(area(overlap)<=epsilon)return [piece];
  }
  return kept;
}

function readSupport(geometry,frame,spec,runs){
  const {position,streetProfile}=geometry.attributes,index=geometry.index;
  const classic=!!runs;
  if(position?.itemSize!==3||!index||index.count%3||
     (!classic&&(streetProfile?.itemSize!==4||streetProfile.count!==position.count)))return null;
  const support=[],x0=frame.origin.x,z0=frame.origin.z;
  let previous=0;
  for(const [start,count] of runs||[[0,index.count]]){
    const end=start+count;
    if(!Number.isInteger(start)||!Number.isInteger(count)||start<previous||start%3||count%3||count<0||end>index.count)return null;
    previous=end;
    for(let i=start;i<end;i+=3){
      const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
      if(Math.max(a,b,c)>=position.count||Math.min(a,b,c)<0)return null;
      const ax=position.getX(a),bx=position.getX(b),cx=position.getX(c);
      if(Math.min(ax,bx,cx)>x0+10||Math.max(ax,bx,cx)<x0-10)continue;
      const az=position.getZ(a),bz=position.getZ(b),cz=position.getZ(c);
      if(Math.min(az,bz,cz)>z0+10||Math.max(az,bz,cz)<z0-10)continue;
      const ids=[a,b,c],owner=classic||ids.every(j=>streetProfile.getX(j)===0&&streetProfile.getW(j)===spec.mode);
      if(!owner&&!spec.exclusive)continue;
      const tri=ids.map(j=>frame.local(position.getX(j),position.getZ(j))),y=ids.map(j=>position.getY(j));
      if(!tri.flat().every(Number.isFinite)||!y.every(Number.isFinite))return null;
      if([0,1].some(k=>tri.every(p=>p[k]<-3)||tri.every(p=>p[k]>3)))continue;
      const face=facet(tri,y,owner,i);
      if(face)support.push(face);
    }
  }
  if(classic){
    const expected=spec.support;
    if(support.length!==expected.length||support.some((f,i)=>f.triangle.some((p,j)=>
      p.some((q,k)=>Math.abs(q-expected[i][j][k])>2e-6))))return null;
  }
  return support;
}

export function paintStrips(geometry,frame,spec,runs=null){
  if(!frame||!geometry?.attributes)return null;
  const support=readSupport(geometry,frame,spec,runs);
  if(!support?.length)return null;
  const rows=[];
  for(const [s,lo,hi,width,opacity] of spec.bands){
    const left=s-width/2,right=s+width/2;
    const rect=[q=>q[0]-left,q=>right-q[0],q=>q[1]-lo,q=>hi-q[1]];
    const cells=[];
    for(const f of support){
      const poly=rect.reduce(clip,f.triangle);
      if(area(poly)<=epsilon)continue;
      if(!f.owner)return null;
      cells.push({f,poly});
    }
    const vertices=[],samples=[];
    let planned=0,packed=0,collapsed=0;
    for(const {f,poly} of cells){
      let visibleParts=[poly];
      if(!spec.exclusive)for(const other of cells){
        if(f===other.f)continue;
        visibleParts=visibleParts.flatMap(q=>visible(q,f,other.f));
      }
      for(const q of visibleParts)for(let k=2;k<q.length;k++){
        const a=q[0],b=q[k-1],c=q[k],orientation=cross(a,b,c);
        if(Math.abs(orientation)<epsilon)continue;
        const triangle=orientation<0?[a,b,c]:[a,c,b],size=Math.abs(orientation)*.5;
        planned+=size;
        const out=triangle.map(p=>{
          const [x,z]=frame.world(...p);
          return [Math.fround(x),Math.fround(f.height(p)+.006),Math.fround(z)];
        });
        const [u,v,w]=out;
        const packedSize=((v[2]-u[2])*(w[0]-u[0])-(v[0]-u[0])*(w[2]-u[2]))*.5;
        if(!out.flat().every(Number.isFinite)||!Number.isFinite(packedSize))return null;
        if(packedSize<=epsilon){
          if(size>.00001||spec.exclusive)return null;
          collapsed+=size;continue;
        }
        vertices.push(...out.flat());packed+=packedSize;
      }
    }
    const target=width*(hi-lo),existingGap=spec.deficits?.[rows.length]??0;
    if(!vertices.length||Math.abs(target-existingGap-planned)>.000001||collapsed>.00002||
       Math.abs(packed-planned*frame.det)>.001||
       spec.counts&&vertices.length!==9*spec.counts[rows.length])return null;
    const intervals=Math.ceil((hi-lo)/.2);
    for(let i=0;i<=intervals;i++)for(const u of [left,s,right])samples.push(frame.world(u,lo+i*(hi-lo)/intervals));
    rows.push({s,lo,hi,width,opacity,samples,positions:new Float32Array(vertices),area:packed,sourceMissingArea:target-planned});
  }
  return rows;
}
