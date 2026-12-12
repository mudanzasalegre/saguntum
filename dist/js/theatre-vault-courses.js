// Shared by the Atlas model and the Simulador heritage worker.
// Procedural stone joints run along the barrel as in the 2011/2020 photos;
// the map is not derived from their pixels and is not an as-built survey.
export const THEATRE_VAULT_FINISH=Object.freeze({color:'#bbb5a5',roughness:1,bump:.014});
const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};
const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
export function theatreVaultCourseTexture(THREE){
 const canvas=document.createElement('canvas'),n=512;
 canvas.width=canvas.height=n;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#777269';ctx.fillRect(0,0,n,n);
 const forTiles=(x,y,w,h,draw)=>{for(const u of[0,-n])for(const v of[0,-n])if(x+u+w>0&&y+v+h>0)draw(x+u,y+v);};
 const rows=13;
 for(let row=0;row<rows;row++){
  const y=row*n/rows,h=n/rows,offset=Math.floor(noise(row*29+8)*n);
  const cuts=[0,97+noise(row*31)*29,211+noise(row*32)*29,336+noise(row*33)*28,429+noise(row*37)*26,n];
  for(let i=0;i<cuts.length-1;i++){
   const k=noise(row*101+i*53+7),x=(offset+cuts[i])%n,w=cuts[i+1]-cuts[i];
   forTiles(x,y,w,h,(u,v)=>{
    ctx.fillStyle='hsl('+(35+8*k)+','+(9+5*k)+'%,'+(53+16*k)+'%)';
    ctx.fillRect(u+1.55,v+1.5,w-2.8,h-3);
    ctx.fillStyle='rgba(236,225,199,.18)';ctx.fillRect(u+2,v+2,w-4,1.3);
   });
  }
 }
 for(let i=0;i<7350;i++){
  const x=noise(i*13+1)*n,y=noise(i*29+8)*n,w=.6+noise(i*7+11)*2.1,h=.7+noise(i*17+2)*1.8;
  ctx.fillStyle=i%4?'rgba(63,57,51,.10)':'rgba(226,215,195,.13)';
  forTiles(x,y,w,h,(u,v)=>ctx.fillRect(u,v,w,h));
 }
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}

// Join the documented interior treatment to the existing shell, without end caps.
export function appendTheatreVaultBarrel(batch,key,{x,y,z,length,width,height,thickness=.6,yaw=0,courseKey}){
 const radius=width/2,spring=height-radius,out=[],inner=[],uv=[],segments=48;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const point=(u,v,w)=>[x+u*c+w*s,y+v,z-u*s+w*c];
 const box=(u,v)=>batch.box(key,...point(u,v,0),thickness,spring,length,yaw);
 box(-radius-thickness/2,spring/2);box(radius+thickness/2,spring/2);
 for(let i=0;i<segments;i++){
  const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
  const P=(r,t,d)=>point(Math.cos(t)*r,spring+Math.sin(t)*r,d);
  const w=-length/2,e=length/2,R=radius+thickness;
  // The ceiling faces into the void; the outside and each end face away.
  quad(inner,P(radius,b,w),P(radius,a,w),P(radius,a,e),P(radius,b,e));
  const u=length/3.6,v0=radius*a/2.5,v1=radius*b/2.5;
  uv.push(0,v1,0,v0,u,v0,0,v1,u,v0,u,v1);
  quad(out,P(R,a,w),P(R,b,w),P(R,b,e),P(R,a,e));
  quad(out,P(radius,a,w),P(radius,b,w),P(R,b,w),P(R,a,w));
  quad(out,P(radius,b,e),P(radius,a,e),P(R,a,e),P(R,b,e));
 }
 batch.raw(key,out);
 batch.raw(courseKey,inner,1,0,uv);
}
