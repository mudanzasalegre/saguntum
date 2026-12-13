// Historic oblique views: UV theatre dossier, p. 6; Arquia memory, p. 6.
// Read a darker, irregular masonry face under the pale concrete slab.
// No course count or individual block is measured in those views.
export function preReformPodiumFabric(right,left,top){
  const pos=[],cols=[],lo=-5.48,rows=20,n=(a,b,c)=>{
    const x=Math.sin(38.37+a*117.41+b*93.752+c*384.279)*43758.5453;
    return x-Math.floor(x);
  };
  const makeWeights=(count,row)=>Array.from({length:count},(_,i)=>.71+.58*n(row,i,2));
  const grid=(weights)=>{const total=weights.reduce((a,b)=>a+b,0);let t=0;return [0,...weights.map(w=>Math.min(1,(t+=w)/total))];};
  const courses=grid(makeWeights(rows,80)),distance=Math.hypot(left[0]-right[0],left[1]-right[1]);
  const mix=(a,b,t)=>a+(b-a)*t;
  const edge=(row,t)=>row===0||row===rows?0:.027*Math.sin(t*129+row*.83)+.013*Math.sin(t*271-row*1.63);
  function point(u,y,d){return [mix(right[0],left[0],u),y,mix(right[1],left[1],u)-d];}
  function v(src,tone){
    pos.push(...src);
    cols.push(tone,tone*.984,tone*.956);
  }
  for(let j=0;j<rows;j++){
    const y0=mix(top,lo,courses[j]),y1=mix(top,lo,courses[j+1]);
    const cnt=31+(j*3)%7+(j%3); // no repeated vertical joint grid
    const breaks=grid(makeWeights(cnt,j));
    for(let i=0;i<cnt;i++){
      const leftU=breaks[i],rightU=breaks[i+1],gap=.011/distance;
      const a=leftU+(i?gap:0),b=rightU-(i<cnt-1?gap:0);
      const h=y0-y1,m=h*.054,l=y1+m,u=y0-m;
      const q=(b-a)*(.065+.09*n(i,j,7));
      const d=.025+.022*n(i,j,3),e=.009*n(i,j,11),up=.037*n(i,j,19);
      const bend=.014+n(i,j,5)*.032;
      const topPoint=(x,jitter,depth)=>point(x,u+edge(j,x)+jitter,depth);
      const lowPoint=(x,jitter,depth)=>point(x,l+edge(j+1,x)+jitter,depth);
      const ring=[topPoint(a,-up,d-e),topPoint(a+q,0,d),topPoint(b-q,-.018*n(i,j,17),d-.003),topPoint(b,-h*bend,d-.007),
                  lowPoint(b,h*bend,d-.008),lowPoint(b-q,.014*n(i,j,21),d-.002),lowPoint(a+q,0,d-.004),lowPoint(a,up,d-e)];
      const tone=.78+.25*n(i,j,9);
      // Fan kept inside the slab plan, with restrained facet relief.
      const centre=point((a+b)*.5,(l+u)*.5,Math.min(.053,d+.004));
      for(let f=0;f<ring.length;f++){
        v(centre,tone);v(ring[(f+1)%ring.length],tone*(f<4?1.012:.974));v(ring[f],tone*(f<4?1.026:.947));
      }
    }
  }
  return {pos,cols};
}

// Periodic micrograin, generated independently of the archival photographs.
export function preReformPodiumGrain(size=128){
  const pixels=new Uint8Array(size*size*4),TAU=Math.PI*2;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x*TAU/size,v=y*TAU/size,k=(y*size+x)*4;
    const pore=Math.sin(23*u+19*v+1.25*Math.sin(7*u-13*v))*Math.sin(31*u-17*v);
    const fine=Math.sin(51*u+43*v+1.3*Math.sin(5*u))*Math.cos(41*u-29*v);
    const mottled=Math.sin(6*u+7*v)*Math.cos(11*u-8*v)+.55*Math.cos(3*u-4*v);
    const g=Math.round(224+8*pore+5*fine+8*mottled);
    pixels.set([g,g,g,255],k);
  }
  return pixels;
}
