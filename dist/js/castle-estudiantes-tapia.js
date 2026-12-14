// Compact bands and a stone base on one mapped exterior edge. Height and
// marks are interpretive; no photo pixels, apertures or new wall polygons.
export const EST_TAPIA=Object.freeze({
 key:'estudiantes-tapial-base',color:'#b8ad96',bump:.016,
 edge:Object.freeze([[-.2793948,39.6763386],[-.2794758,39.6763338]].map(Object.freeze))
});
const near=(a,b)=>a&&b&&Math.hypot((a[0]-b[0])*85650,(a[1]-b[1])*111050)<.17;
export const isEstudiantesTapiaEdge=(a,b)=>{
 const [p,q]=EST_TAPIA.edge;return near(a,p)&&near(b,q)||near(a,q)&&near(b,p);
};
export function appendEstudiantesTapiaFace(T,batch,key,[a,b,c,d],u0,u1,tint){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
 g.setAttribute('castleSurfaceUv',new T.Float32BufferAttribute([u0,0,u1,0,u1,1,u0,0,u1,1,u0,1],2));
 g.computeVertexNormals();batch.geometry(key,g,undefined,tint);g.dispose();
}
const f=x=>x-Math.floor(x),cl=x=>Math.max(0,Math.min(1,x));
const rand=(x,y,n=1)=>f(Math.sin(x*63.149+y*98.83+n*58.47)*43825.2404);
export function makeEstudiantesTapiaTexture(T){
 const w=512,h=384,data=new Uint8Array(w*h*4),holes=[];
 for(let row=0;row<3;row++)for(let i=0;i<17;i++){
  if(rand(i,row,4)<.21)continue;
  holes.push({u:(i+.45+.38*rand(i,row,3))/17,v:.37+row*.177+(rand(i,row,16)-.5)*.021,
   x:.004+.005*rand(i,row,19),y:.005+.006*rand(i,row,27)});
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,edge=.27+.017*Math.sin(u*11)+.010*Math.sin(u*67+.71)+.011*(rand(x>>3,0,9)-.5);
  const grain=19*(rand(x,y,7)-.5)+14*(rand(x>>2,y>>2,17)-.5);
  const patches=12*Math.sin(u*29+v*11)+9*Math.sin(u*51-v*17.4)+7*Math.cos(u*82+v*26);
  let t,r,g,b;
  if(v<edge){
   const rock=(v+.010*Math.sin(u*33)+.008*Math.sin(u*97))*13,course=Math.floor(rock),cut=f(rock);
   const p=(u+.02*Math.sin(v*18)+rand(course,5)*3.2)*11,cell=Math.floor(p),j=f(p),c=rand(cell,course,23);
   const joint=Math.min(cut,1-cut,j*1.17,(1-j)*1.17);
   t=169+grain+patches*.43+cl((joint-.016)/.095)*(9+48*c)-.45*Math.max(0,21-310*joint);
   r=t+8;g=t+1;b=t-13;
  }else{
   const lift=f((v+.004*Math.sin(u*16)+.003*Math.cos(u*53))*5.25);
   t=153+grain+patches*.68-(lift<.037?16:0)+10*cl(1-(v-edge)/.064)+7.5*Math.sin(v*21+u*5);
   for(const p of holes){
    if(Math.abs(u-p.u)>p.x||Math.abs(v-p.v)>p.y)continue;
    const d=((u-p.u)/p.x)**2+((v-p.v)/p.y)**2;
    if(d<1)t-=77*(1-d*.83);
   }
   r=t+5;g=t-2;b=t-14;
  }
  const i=(y*w+x)*4;
  data[i]=Math.round(255*cl(r/255));data[i+1]=Math.round(255*cl(g/255));data[i+2]=Math.round(255*cl(b/255));data[i+3]=255;
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat);
 tex.name='Estudiantes · piedra y paño alto';tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
