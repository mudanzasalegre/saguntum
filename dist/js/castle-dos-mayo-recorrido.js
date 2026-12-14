// Gravel route observed in the ICV 2025 orthophoto and May 2025 ground photo.
// The two edging strips belong to the present path, not to the defensive fabric.
// End inside the patio: the eastern approach is not projected through the existing wall.
// Only the common eastward leg is registered here. The final point is the
// existing general path's node; the branch to the southwest remains separate.
export const DOS_MAYO_GRAVEL_LINE=[[-0.28341181,39.67710114],[-0.2833423,39.67707937],[-0.28328092,39.67704974],[-0.28322759,39.67701426],[-0.28317725,39.67696879],[-0.28313717,39.67692757],[-0.2830866,39.67688813],[-0.28304833,39.67685682],[-0.28299594,39.67682541],[-0.28292792,39.6768058],[-0.28283568,39.67677977],[-0.28276816,39.67674756],[-0.2827399,39.6767197]];
const side=(a,b)=>{const x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z);return{x:-z/l,z:x/l,l};};
const mix=(a,b,t)=>a+(b-a)*t;
// Preserve the width of the retained western stations. The replacement
// points do not rescale any of those cross-sections.
const w=i=>1.14+.15*Math.sin(.82*Math.PI*Math.min(i,11)/11);

export function replacesDosMayoGravel(roadId,coordinates,k){
  if(String(roadId)!=='180732348'||!coordinates||k<0||k+1>=coordinates.length)return false;
  const [a,b]=[coordinates[k],coordinates[k+1]];
  // Match the exact OSM trace of the already-rendered loop overlapping the
  // gravel. Keep the older loops to the south and the link to Ciudadela.
  const key=([x,z])=>x.toFixed(7)+','+z.toFixed(7);
  const old=key(a)+'>'+key(b);
  return CUTOVER.has(old);
}
const CUTOVER=new Set([
  '-0.2833863,39.6770995>-0.2833179,39.6770789',
  '-0.2833179,39.6770789>-0.2832817,39.6770438',
  '-0.2832817,39.6770438>-0.2831878,39.6770025',
  '-0.2831878,39.6770025>-0.2831207,39.6769158',
  '-0.2831207,39.6769158>-0.2829223,39.6768136',
  '-0.2829223,39.6768136>-0.2827399,39.6767197'
]);

export function buildDosMayoGravel({batch,keyFor,project,heightAt,qa={},detail='full'}){
  const key=kind=>keyFor('dos-mayo','dos-mayo-gravilla','modern',kind);
  const src=DOS_MAYO_GRAVEL_LINE.map(c=>project(...c)),n=src.length;
  const unit=src.slice(1).map((b,i)=>side(src[i],b));
  if(unit.some(f=>!Number.isFinite(f.l)||f.l<.1))return;
  const miter=src.map((_,i)=>{
    const a=unit[Math.max(0,i-1)],b=unit[Math.min(unit.length-1,i)],d=Math.max(.65,1+a.x*b.x+a.z*b.z);
    return {x:(a.x+b.x)/d,z:(a.z+b.z)/d};
  });
  const facets={gravel:[],edge:[],contact:[]};
  const xyz=(p,y)=>[p.x,y,p.z];
  const state=(i,t,v)=>{
    const a=src[i],b=src[i+1],q=miter[i],r=miter[i+1],u=v*mix(w(i),w(i+1),t);
    return {x:mix(a.x,b.x,t)+u*mix(q.x,r.x,t),z:mix(a.z,b.z,t)+u*mix(q.z,r.z,t)};
  };
  const top=(p,lift)=>xyz(p,heightAt(p.x,p.z)+lift);
  const faces=(a,b,c,d,buffer)=>{
    const upwards=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0;
    buffer.push(...(upwards?[a,b,c,a,c,d]:[a,c,b,a,d,c]).flat());
  };
  for(let i=0;i<unit.length;i++){
    const count=Math.ceil(unit[i].l/(detail==='full'?.235:.39));
    for(let k=0;k<count;k++){
      const a=k/count,b=(k+1)/count;
      const va=[-1,-.75,-.5,-.25,0,.25,.5,.75,1];
      for(let j=1;j<va.length;j++){
        const l=va[j-1],r=va[j];
        faces(top(state(i,a,l),.115),top(state(i,b,l),.115),top(state(i,b,r),.115),top(state(i,a,r),.115),facets.gravel);
      }
      for(const s of [-1,1]){
        const end=(t,v,d)=>top(state(i,t,s*v),d);
        faces(end(a,1,.122),end(b,1,.122),end(b,1.055,.122),end(a,1.055,.122),facets.edge);
        const j=end(a,1.055,-.065),k=end(b,1.055,-.065),l=end(b,1.055,.122),m=end(a,1.055,.122);
        facets.contact.push(...j,...k,...l,...j,...l,...m,...l,...k,...j,...m,...l,...j);
      }
    }
  }
  batch.raw(key('forum-gravel'),facets.gravel,1.10);
  batch.raw(key('iron'),facets.edge,1.23);
  batch.raw(key('east-earth'),facets.contact,.81);
  qa.dosMayoGravel={segments:unit.length,length:unit.reduce((s,n)=>s+n.l,0),bins:Object.fromEntries(Object.entries(facets).map(([k,v])=>[k,v.length/9])),terrainModified:false};
  return qa.dosMayoGravel;
}

// The worker grades the castle in a fine local sampler before the rendered
// terrain is assembled. This callback is invoked with that final terrain's
// shared, triangulated relief, so the gravel and both edges keep contact.
export function bindDosMayoGravel(group,initialHeightAt){
  const paths=[];
  group.traverse(mesh=>{
    if(!mesh.isMesh||mesh.userData.component!=='dos-mayo-gravilla')return;
    const position=mesh.geometry?.attributes.position;
    if(!position)return;
    const offset=new Float32Array(position.count);
    for(let i=0;i<position.count;i++){
      offset[i]=position.getY(i)-initialHeightAt(position.getX(i),position.getZ(i));
    }
    paths.push({mesh,position,offset});
    if(mesh.userData.materialKind==='forum-gravel'){
      mesh.material.color.set('#e5e3de');
      mesh.userData.baseColor?.copy(mesh.material.color);
    }
  });
  return function rebind(finalHeightAt){
    for(const {mesh,position,offset} of paths){
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i),h=finalHeightAt(x,z);
        if(Number.isFinite(h))position.setY(i,h+offset[i]);
      }
      position.needsUpdate=true;
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
      mesh.geometry.computeBoundingBox();
    }
  };
}
