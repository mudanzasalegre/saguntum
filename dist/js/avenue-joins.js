// Both terrain densities meet the same pavement at a heritage boundary.
// The packed sector carries only weights, never a fixed datum or a second
// height map. Use the actual ground in the current visitor's coordinate frame.
export function pavingBoundary(keys,size,frame,heightAt,target){
  if(!keys?.length)return null;
  const [x0,z0,xx,xz,zx,zz]=frame;
  const values=new Float32Array((size+1)**2*2);
  let entry=0;
  for(const delta of keys){
    entry+=delta;
    const i=entry>>8,x=i%(size+1),z=Math.floor(i/(size+1)),w=(entry&255)/255;
    const h=heightAt(x0+xx*x+zx*z,z0+xz*x+zz*z);
    if(!Number.isFinite(h))continue;
    values[2*i]=w;values[2*i+1]=w*(h+target);
  }
  return values;
}

// Bilinear interpolation of premultiplied samples. Thin road markings
// retain their height over the stone while the kerb tapers to zero.
export function joinedHeight(samples,size,x,z,y){
  if(!samples)return y;
  const i=Math.min(size-1,Math.max(0,Math.floor(x))),j=Math.min(size-1,Math.max(0,Math.floor(z)));
  const a=2*(j*(size+1)+i),c=a+2*(size+1),u=x-i,v=z-j;
  if(!samples[a]&&!samples[a+2]&&!samples[c]&&!samples[c+2])return y;
  const l=samples[a+1]-samples[a]*y,r=samples[a+3]-samples[a+2]*y;
  const m=samples[c+1]-samples[c]*y,n=samples[c+3]-samples[c+2]*y;
  return y+(l+(r-l)*u)*(1-v)+(m+(n-m)*u)*v;
}
