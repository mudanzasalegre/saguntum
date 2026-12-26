import assert from 'node:assert/strict';
import {cityAsphalt} from '../../dist/js/ciudad-calzada.js';
import {pavingTexture} from '../../dist/js/street-materials.js';
function inspect(map){
  const {data:v,width:n}=map.image;
  const length=n*n;
  const grey=new Float32Array(length);
  let mean=0,rough=0;
  for(let i=0;i<length;i++){
    assert.equal(v[4*i+3],255);
    grey[i]=(v[4*i]+v[4*i+1]+v[4*i+2])/3;
    mean+=grey[i]/length;
  }
  const span=[1,2,4,8,16,32,64];
  let edge=0,adjacent=0;
  for(let i=0;i<length;i++){
    const q=(grey[i]-mean);
    rough+=q*q/length;
    const k=i%n?i-1:i+n-1;
    const d=Math.abs(grey[i]-grey[k]);
    if(i%n)adjacent+=d/(n*(n-1));else edge+=d/n;
  }
  const spatial=span.map(d=>{
    let cov=0;
    for(let i=0;i<length;i++)cov+=(grey[i]-mean)*(grey[i+(i%n>=d?-d:n-d)]-mean);
    return +(cov/length/rough).toFixed(3);
  });
  return {n,mean:+mean.toFixed(2),sd:+Math.sqrt(rough).toFixed(2),seam:+(edge/adjacent).toFixed(3),spatial};
}
for(const size of ['original','compacto','completo']){
  const t=performance.now();
  const map=size==='original'?pavingTexture('asphalt'):cityAsphalt(size==='compacto');
  const ms=performance.now()-t;
  const q=inspect(map);
  console.log(size,JSON.stringify(q),ms.toFixed(2)+' ms');
  if(size!=='original'){
    const again=cityAsphalt(size==='compacto');
    assert.equal(again.image.data,map.image.data);
    assert.notEqual(again,map);
    assert.ok(q.mean>190&&q.mean<214&&q.sd>18&&q.sd<40);
    assert.ok(q.seam>.75&&q.seam<1.25);
    assert(q.spatial[0]>.24&&q.spatial[0]<.72);
    again.dispose();
  }
  map.dispose();
}
