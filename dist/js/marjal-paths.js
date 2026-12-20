// Unsurfaced paths crossing the protected wetland. The two viewers use the same
// OSM centrelines (split and rounded to decimetres in the territory network).
// Only shape the visual surface. Do not infer access from the kind of path.
const tracks=new Set([77892872,77893186,78613703,78613709,78627839,164092475,
  1134646152,1032968622,1134646153]);
const trails=new Set([164648413,1134646160,1134646173,1134646145,1134646144]);

export function marshWidth(road){
  if(road.deck||road.bridge||road.tunnel||road.offset||road.surface&&road.surface!=='dirt')return 0;
  const id=+(road.osm??road.osmId??road.id);
  return road.kind==='track'&&tracks.has(id)?3.2:road.kind==='path'&&trails.has(id)?1.35:0;
}

// Two lighter worn ribbons on the broad tracks. The shoulder runs past the
// travelled width, becomes darker and disappears a few cm into the terrain.
const wide=[-1.42,-1,-.77,-.47,0,.47,.77,1,1.42];
const narrow=[-1.45,-1,0,1,1.45];
export function traceMarshTrail({points,width,heightAt,pos,idx,uv,profiles,colors,inside,way}){
  const sim=!!profiles,half=width*.5,full=width>2,across=full?wide:narrow;
  const size=across.length;
  let previous=-1,previousDirection=null;
  function row(x,z,dx,dz,bx,bz){
    if(inside&&!inside(x,z)){previous=-1;return;}
    const start=pos.length/3,den=Math.max(1.11,1+dx*bx+dz*bz);
    const nx=-(dz+bz)/den,nz=(dx+bx)/den;
    // The path to l’Era opens onto a single pale clearing. Keep the route
    // but feather the last few metres of its drawing into that gravel.
    const tip=points.at(-1),end=way===1134646160?Math.max(0,1-Math.hypot(x-tip[0],z-tip[1])/15):0;
    const wave=Math.sin(x*.45+z*.27)+.6*Math.cos(x*.17-z*.63);
    const wear=1+.054*Math.sin(.31*x-.56*z)+.039*Math.cos(x*.86+z*.474);
    for(let i=0;i<size;i++){
      const n=across[i],side=Math.sign(n),t=Math.abs(n);
      const border=t>1;
      const crinkle=.155*Math.sin(x*2.7+side*z*1.55)+.15*Math.sin(z*.92-side*x*1.39);
      const margin=(border?side*crinkle*half*.74:.046*wave*t);
      const r=half*n+margin,px=x+nx*r,pz=z+nz*r;
      // Preserve the movement plane on the centreline. A softer crown,
      // two shallow wheel marks and a variable edge meet the native soil.
      const rut=full&&t===.47;
      const lift=border?-.09:(full?(sim?.20:.12):.084-end*.068)-(rut?.013:t===1?(full?.06:.03):0);
      const tone=(border?.48:t===1?(full?.81:.94):rut?1.12:t===0&&full?.89:full?1:1.04)*wear*(1+end*.167);
      pos.push(px,heightAt(px,pz)+lift,pz);
      if(sim){
        // Profile 11 uses a world-aligned photo. The short ribbon coordinate
        // carries the variation in the exposed aggregate across the section.
        uv.push(half*n,tone);profiles.push(2,2,half,11);
      }else{
        uv.push(px*.47,pz*.47);colors.push(.644*tone,.517*tone,.378*tone);
      }
      if(i&&previous>=0){
        const a=previous+i-1,b=start+i-1;
        idx.push(a,a+1,b,b,a+1,b+1);
      }
    }
    previous=start;
  }
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],len=Math.hypot(u-x,v-z);
    if(len<.01)continue;
    const dx=(u-x)/len,dz=(v-z)/len;
    const [tx,tz]=previousDirection||[dx,dz];
    row(x,z,tx,tz,dx,dz);
    // Keep an evenly spaced section even over long, almost straight OSM ways.
    const count=Math.ceil(len/(full?1.56:1.04));
    for(let j=1;j<count;j++)row(x+(u-x)*j/count,z+(v-z)*j/count,dx,dz,dx,dz);
    previousDirection=[dx,dz];
  }
  if(previousDirection)row(points.at(-1)[0],points.at(-1)[1],...previousDirection,...previousDirection);
}

export function marshPaths({T,roads,project,heightAt,inside,pavingTexture}){
  const pos=[],uv=[],colors=[],idx=[],used=new Set();
  for(const road of roads){
    const width=marshWidth(road);
    if(!width)continue;
    const points=road.coordinates.map(c=>{const p=project(...c);return [p.x,p.z];});
    traceMarshTrail({points,width,heightAt,pos,idx,uv,colors,inside,way:+road.osmId});
    used.add(road.id);
  }
  if(!idx.length)return null;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(idx);geometry.computeVertexNormals();
  const map=pavingTexture('gravel');
  const material=new T.MeshStandardMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.036,
    roughness:.963,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  material.addEventListener('dispose',()=>map.dispose());
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Marjal · sendas y pistas de grava';
  mesh.receiveShadow=true;
  return {mesh,used};
}
