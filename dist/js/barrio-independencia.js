import * as T from 'three';

// Only the first inferred bench is absent from the dated views. Keep the
// source data immutable and retain the other IDs on every ground rebuild.
export function independenciaContext(source){
  const benches=source.benches,b=benches?.[0];
  if(source.id!=='barrio-context'||source.schemaVersion!==1||source.stats?.benches!==4||
     benches?.length!==4||!benches.every((q,i)=>q.id==='barrio-bench-'+i)||
     b.coordinate?.[0]!==-.225142||b.coordinate?.[1]!==39.6622065||b.yaw!==-.59||
     b.sourceId!=='bo-pnoa-context'||b.interpretive!==true)return source;
  return {...source,benches:benches.slice(1),stats:{...source.stats,benches:3}};
}

const grateIndices=[
  2469,2474,2477,2467,2479,2476,2467,2476,2475,2467,2473,2471,
  2471,2465,2467,2472,2469,2468,2469,2472,2474,2469,2479,2467,
  2473,2467,2475,2478,2469,2477,2479,2469,2478,2467,2485,2484,
  2469,2482,2480,2484,2469,2467,2485,2467,2483,2469,2484,2482
];
const x0=4501.73951578,z0=1982.16392,radius=.4801;
export function divideTreePit(data,part,geometry){
  if(data.id!=='barrio-context'||part?.component!=='barrio-tree-pit'||part.indices.length!==432||
    !grateIndices.every((id,i)=>part.indices[i+318]===id)||
    data.trees?.filter(t=>t.id==='barrio-tree-19'&&t.coordinate?.[0]===-.225456&&t.coordinate?.[1]===39.661194).length!==1||
    data.treePits?.filter(p=>p.id==='barrio-tree-19-pit').length!==1)return null;
  const position=geometry.attributes.position;
  // Validate all 48 original world-space corners after Float32 conversion
  // and the usual sliver filter. Do not select by an approximate centre.
  let start=-1;
  for(let i=0;i<position.count;i+=3){
    if(i+48>position.count)break;
    const matches=grateIndices.every((id,j)=>{
      const [x,z]=data.pavementMesh.vertices[id];
      return Math.hypot(x-x0,z-z0)<radius+.001&&position.getX(i+j)===Math.fround(x)&&position.getZ(i+j)===Math.fround(z);
    });
    if(matches){
      if(start!==-1)return null;
      start=i;
    }
  }
  if(start<0)return null;
  const pit=new T.BufferGeometry(),grate=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(geometry.attributes)){
    const a=attr.array,w=attr.itemSize,begin=start*w,end=(start+48)*w;
    const rest=new Float32Array(a.length-48*w);
    rest.set(a.subarray(0,begin));rest.set(a.subarray(end),begin);
    pit.setAttribute(name,new T.BufferAttribute(rest,w));
    grate.setAttribute(name,new T.BufferAttribute(a.slice(begin,end),w));
  }
  const {uv,color}=grate.attributes;
  for(let i=0;i<48;i++){
    uv.setXY(i,.5+(position.getX(start+i)-x0)/(2*radius),.5+(position.getZ(start+i)-z0)/(2*radius));
    color.setXYZ(i,1,1,1);
  }
  geometry.dispose();
  return {pit,grate};
}

// Approximate annular cast metal, interpreted from 2018 and 2022 street
// views. It uses the tree pit's own triangles and receives the tree shadow.
export function treeGrateTexture(){
  const n=128,pixels=new Uint8Array(n*n*4);
  for(let i=0;i<n*n;i++){
    const x=2*((i%n+.5)/n)-1,z=2*((Math.floor(i/n)+.5)/n)-1;
    const r=Math.hypot(x,z),axis=Math.min(Math.abs(x),Math.abs(z));
    const gap=r<.2||axis>.045&&[.36,.55,.74].some(a=>Math.abs(a-r)<.047);
    const v=(gap?27:r>.86?70:88)+Math.round(Math.sin(i*3.771)*3);
    pixels.set([v,v,v-3,255],i*4);
  }
  const map=new T.DataTexture(pixels,n,n);
  map.name='Nou d’Octubre · rejilla anular interpretativa';
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}
