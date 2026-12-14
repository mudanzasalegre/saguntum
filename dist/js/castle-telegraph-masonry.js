// Stone-family finish for the main vertical faces only. No photo pixels.
export const TELEGRAPH_MASONRY=Object.freeze({
 key:'telegraph-masonry',colour:'#e9e3d8',repeat:[3.40,2.38]
});
const frac=x=>x-Math.floor(x),rand=i=>frac(Math.sin(i*129.173+73.13)*43758.5453),
 mod=(x,w)=>(x%w+w)%w,clamp=x=>Math.max(0,Math.min(1,x));
export function makeTelegraphMasonry(THREE){
 const size=320,px=new Uint8Array(size*size*4),cols=9,rows=9;
 const seeds=[];
 const palette=[[169,156,132],[182,166,142],[182,176,160],[153,151,143],[202,191,167],[157,137,111],[177,173,165]];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=i*31+j*113;
  seeds.push({x:i+.22+rand(k+3)*.51,y:j+.24+rand(k+5)*.49,tone:palette[Math.floor(rand(k+7)*palette.length)],pit:rand(k+11)});
 }
 let idx=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,grain=rand(x+y*size),fine=rand((x>>2)*173+(y>>2)*53);
  const a=u*cols+.11*Math.sin(v*Math.PI*14)+.058*Math.cos(v*Math.PI*28+u*Math.PI*6);
  const b=v*rows+.08*Math.sin(u*Math.PI*10)+.041*Math.sin(u*Math.PI*38+v*Math.PI*8);
  const xi=Math.floor(a),yi=Math.floor(b);
  let min=1e9,next=min,owner;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const k=seeds[mod(yi+dy,rows)*cols+mod(xi+dx,cols)];
   const X=k.x+Math.floor((xi+dx)/cols)*cols-a,Y=k.y+Math.floor((yi+dy)/rows)*rows-b;
   const hit=X*X+Y*Y*1.12;
   if(hit<min){next=min;min=hit;owner=k;}else if(hit<next)next=hit;
  }
  const joint=1-clamp((next-min-.017)/.122);
  const mote=(fine-.5)*17+(grain-.5)*13+4*Math.sin(u*130+v*87+owner.pit*19);
  const rim=(joint>0&&joint<1?Math.sin(joint*Math.PI)*6:0);
  for(let k=0;k<3;k++){
   const mortar=[154,143,125][k]+(grain-.5)*14+(fine-.5)*12;
   px[idx++]=Math.max(0,Math.min(255,Math.round((owner.tone[k]+mote+rim)*(1-joint*.92)+mortar*joint*.92)));
  }
  px[idx++]=255;
 }
 const tex=new THREE.DataTexture(px,size,size,THREE.RGBAFormat);
 tex.name='Telégrafo · mampostería menuda';tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
