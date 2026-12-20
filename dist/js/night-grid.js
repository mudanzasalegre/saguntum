// Every entry is in metres, in the coordinate system of its renderer.
// Store the list for each 16 m cell once. Walking and changing the hour
// never change a program's number of lights, or require shadow maps per lamp.
export const cellSize=16, rowSize=1024, cellLimit=72;
// Linear lamp colours. Amber glass, warm, opal, neutral, blue, marine, red.
export const tints=[
 [1,.47,.16],[1,.64,.34],[1,.77,.53],[1,.89,.73],[.72,.87,1],[.21,.66,1],[1,.15,.075]
];

export function lightGrid(lights){
 const start=performance.now();
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const {x,z,range} of lights){
   x0=Math.min(x0,x-range);x1=Math.max(x1,x+range);
   z0=Math.min(z0,z-range);z1=Math.max(z1,z+range);
 }
 if(!lights.length){x0=z0=x1=z1=0;}
 x0=Math.floor(x0/cellSize)*cellSize;z0=Math.floor(z0/cellSize)*cellSize;
 const col=x=>Math.floor((x-x0)/cellSize),row=z=>Math.floor((z-z0)/cellSize);
 const nx=col(x1)+1,nz=row(z1)+1;
 const cells=new Map();
 let excess=0,maxLights=0,used=0;
 for(let i=0;i<lights.length;i++){
   const {x,y,z,range}=lights[i];
   for(let v=row(z-range),end=row(z+range);v<=end;v++){
     const dv=Math.max(0,Math.abs(z-z0-(v+.5)*cellSize)-cellSize/2);
     for(let u=col(x-range),last=col(x+range);u<=last;u++){
       const du=Math.max(0,Math.abs(x-x0-(u+.5)*cellSize)-cellSize/2);
       if(du*du+dv*dv>=range*range)continue;
       const index=u+nx*v;
       let list=cells.get(index);
       if(!list){list=[];cells.set(index,list);}
       list.push(i);
       maxLights=Math.max(maxLights,list.length);
     }
   }
 }
 const begin=nx*nz;
 let at=begin+3*lights.length;
 for(const list of cells.values())at+=Math.ceil(Math.min(list.length,cellLimit)/4);
 const ny=Math.ceil(at/rowSize),data=new Float32Array(rowSize*ny*4);
 // The axis points from the source into the light cone. The fourth
 // component stores the cosine of its outer angle. No normalised bytes.
 for(let i=0;i<lights.length;i++){
   const {x,y,z,range,dx,dy,dz,edge,colour,power,core,layer=0}=lights[i];
   const p=(begin+3*i)*4;
   data[p]=x;data[p+1]=y;data[p+2]=z;data[p+3]=range*range;
   data[p+4]=dx;data[p+5]=dy;data[p+6]=dz;data[p+7]=edge;
   data[p+8]=power*tints[colour][0];data[p+9]=power*tints[colour][1];data[p+10]=power*tints[colour][2];
   // The cosine is strictly between 0 and 1. Its integer part selects the layer.
   data[p+11]=layer+core;
 }
 at=begin+3*lights.length;
 for(const [index,list]of cells){
   if(list.length>cellLimit){
     const u=x0+((index%nx)+.5)*cellSize,v=z0+(Math.floor(index/nx)+.5)*cellSize;
     const weight=({x,z,range,power})=>power/(range*range*.08+(x-u)**2+(z-v)**2);
     list.sort((a,b)=>weight(lights[b])-weight(lights[a])||a-b);
     excess+=list.length-cellLimit;list.length=cellLimit;
   }
   let lo=Infinity,hi=-Infinity;
   for(let j=0;j<list.length;j++){
     const i=list[j],{y,range}=lights[i];
     lo=Math.min(lo,y-range);hi=Math.max(hi,y+range);
     data[4*at+j]=begin+3*i;
   }
   const k=index*4;
   data[k]=at;data[k+1]=list.length;data[k+2]=lo;data[k+3]=hi;
   at+=Math.ceil(list.length/4);used+=list.length;
 }
 return {data,rows:ny,frame:[x0,z0,nx,nz],stats:{count:lights.length,bytes:data.byteLength,cells:cells.size,maxLights,
   mean:+(used/Math.max(1,cells.size)).toFixed(2),excess,ms:Math.round(performance.now()-start)}};
}
