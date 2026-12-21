// A single generation of district buffers. Never retain a Mesh, a material,
// its parent scene or the closures used to sample a previous terrain.
// Values here are finite JSON cartography. The ordered input includes every
// ring, exclusion result, profile, roof correction and floor elevation.
export function districtBlocks(previous){
  const blocks=new Map();
  let bytes=0,hits=0;
  const budget=6*1024*1024;
  function lookup(key,items,heightAt){
    // The existing facade rows store the full polygon coordinates already.
    const inputs=JSON.stringify(items.map(({shape,profile})=>[
      shape.id,shape.height,shape.base,shape.top,shape.utm,shape.sector,
      shape.roofColor,shape.levels,shape.roofShape,shape.usage,profile
    ]));
    const old=previous?.get(key);
    if(old&&old.inputs===inputs&&sameRings(items,old.rows)&&sameGrade(old.samples,heightAt)){
      keep(key,old);
      hits++;
      return {ready:old};
    }
    const heights=[],seen=new Int32Array(512).fill(-1);
    function sample(x,z){
      const key=(Math.imul(Math.floor(x*16),31)^Math.floor(z*16))&511;
      const pos=seen[key];
      if(pos>=0&&heights[pos]===x&&heights[pos+1]===z)return heights[pos+2];
      const y=heightAt(x,z);
      seen[key]=heights.length;
      heights.push(x,z,y);
      return y;
    }
    return {sample,save(geometry,rows){
      if(bytes+2*inputs.length+8*heights.length<=budget)
        keep(key,{inputs,samples:new Float64Array(heights),geometry,rows});
    }};
  }
  function keep(key,record){
    // Geometry and facade rows already belong to this drawing. Bound only
    // the extra comparison data, independently of the size of the district.
    const extra=2*record.inputs.length+record.samples.byteLength;
    if(bytes+extra>budget)return;
    bytes+=extra;
    blocks.set(key,record);
  }
  function finish(){
    previous=null;
    return {blocks,hits,bytes};
  }
  return {lookup,finish};
}

function sameRings(items,rows){
  if(items.length!==rows.length)return false;
  for(let i=0;i<items.length;i++){
    const a=items[i].shape.rings,b=rows[i].rings;
    if(a.length!==b.length)return false;
    for(let j=0;j<a.length;j++){
      const left=a[j],right=b[j];
      if(left.length!==right.length)return false;
      for(let k=0;k<left.length;k++)
        if(left[k][0]!==right[k][0]||left[k][1]!==right[k][1])return false;
    }
  }
  return true;
}

function sameGrade(points,heightAt){
  for(let i=0;i<points.length;i+=3)
    if(heightAt(points[i],points[i+1])!==points[i+2])return false;
  return true;
}
