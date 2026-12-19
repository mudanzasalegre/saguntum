// The sample at a grid corner is shared by every pixel between it and its
// neighbours. Preserve double precision and the original interpolation order.
export function stoneField(noise,n,dx,dy){
 return (step,salt)=>{
  const period=n/step,stride=period+1;
  const values=new Float64Array(stride*stride);
  for(let j=0;j<=period;j++)for(let i=0;i<=period;i++){
   values[j*stride+i]=noise(i%period*dx+j%period*dy+salt);
  }
  const ease=t=>t*t*(3-2*t);
  return (x,y)=>{
   const u=x/step,v=y/step,i=u|0,j=v|0,px=ease(u-i),py=ease(v-j);
   const a=j*stride+i,b=a+stride;
   const lo=values[a]+(values[a+1]-values[a])*px,hi=values[b]+(values[b+1]-values[b])*px;
   return lo+(hi-lo)*py;
  };
 };
}
