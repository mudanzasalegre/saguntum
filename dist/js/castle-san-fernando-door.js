// Visual reading of the closed green leaf in Ricsol photos 56 and 74.
// Local UV-like bands, not an opening, maintenance indication or survey.
export function shadeSanFernandoDoor({batch,key,axis,start,end,foot,head,tint=.49}){
 if(end-start<.001)return;
 const at=(u,v,h)=>{const p=axis.point(u,v);return[p.x,h,p.z];};
 const corners=[...[[start,1.78],[end,1.78],[end,1.87],[start,1.87]].map(([u,v])=>at(u,v,foot)),
   ...[[start,1.78],[end,1.78],[end,1.87],[start,1.87]].map(([u,v])=>at(u,v,head))];
 const outer=new Set([12,13,14,15,16,17]),original=[4,5,6,4,6,7,0,3,2,0,2,1,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7];
 batch.raw(key,original.filter((_,i)=>!outer.has(i)).flatMap(i=>corners[i]),tint);
 const ranges=[[0,.12,.43],[.12,.27,.54],[.27,.47,.49],[.47,.67,.53],[.67,.77,.44],[.77,1,.28]];
 for (const [a,b,t] of ranges){
  const y0=foot+a*(head-foot),y1=foot+b*(head-foot),A=at(start,1.78,y0),B=at(end,1.78,y0),C=at(end,1.78,y1),D=at(start,1.78,y1);
  batch.raw(key,[...A,...B,...C,...A,...C,...D],t);
 }
}
export const sanFernandoDoorBandTint=height=>height>2?.38:.62;
