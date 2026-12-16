// Exterior finish of the closed green leaf: two unequal leaves, with
// rectangular perforated fields separated by flat steel bands (CASVA 7,
// Aparici 2025, p. 17). The darker cells are surface shading on the existing
// closed plane, not open sightlines or a reconstruction behind the door.
export function shadeSanFernandoDoor({batch,key,axis,start,end,leafStart,leafEnd,foot,head,tint=.49}){
 if(end-start<.001)return;
 const at=(u,v,h)=>{const p=axis.point(u,v);return[p.x,h,p.z];};
 const corners=[...[[start,1.78],[end,1.78],[end,1.87],[start,1.87]].map(([u,v])=>at(u,v,foot)),
   ...[[start,1.78],[end,1.78],[end,1.87],[start,1.87]].map(([u,v])=>at(u,v,head))];
 const outer=new Set([12,13,14,15,16,17]),original=[4,5,6,4,6,7,0,3,2,0,2,1,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7];
 batch.raw(key,original.filter((_,i)=>!outer.has(i)).flatMap(i=>corners[i]),tint);
 const tones=new Map();
 const U=s=>leafStart+(leafEnd-leafStart)*s, Y=s=>foot+(head-foot)*s;
 function face(a,b,c,d,shade){
  const lo=Math.max(start,U(a)),hi=Math.min(end,U(b));
  if(hi-lo<.000001||d-c<.000001)return;
  const A=at(lo,1.78,Y(c)),B=at(hi,1.78,Y(c)),C=at(hi,1.78,Y(d)),D=at(lo,1.78,Y(d));
  const out=tones.get(shade)??[];
  out.push(...A,...B,...C,...A,...C,...D);
  tones.set(shade,out);
 }
 // Fractions of the height are read from the photograph, not measured.
 // The number and spacing of individual holes are intentionally schematic.
 function panel(a,b,from,to,columns,rows,tone,seed){
  const du=(b-a)/columns,dv=(to-from)/rows,w=.205,h=.24;
  for(let j=0;j<rows;j++){
   const y=from+j*dv,low=y+dv*h*.5,high=y+dv*(1-h*.5);
   face(a,b,y,low,tone);face(a,b,high,y+dv,tone);
   for(let i=0;i<columns;i++){
    const x=a+i*du,left=x+du*w*.5,right=x+du*(1-w*.5);
    face(x,left,low,high,tone);face(right,x+du,low,high,tone);
    const variation=((i*7+j*11+seed)%13)/13;
    face(left,right,low,high,.105+.072*variation+.085*(from>.64?1:0));
   }
  }
 }
 function leaf(a,b,cols,fields,tone,seed){
  let y=0;
  fields.forEach(([lo,hi,rows],j)=>{
   face(a,b,y,lo,tone);
   panel(a,b,lo,hi,cols,rows,tone,seed+j*5);
   y=hi;
  });
  face(a,b,y,1,tone);
 }
 face(0,.039,0,1,.54);
 leaf(.039,.342,6,[[.079,.465,10],[.528,.950,11]],.559,5);
 face(.342,.416,0,1,.512);
 leaf(.416,.967,12,[[.061,.239,5],[.294,.449,5],[.525,.676,5],[.743,.958,6]],.635,9);
 face(.967,1,0,1,.548);
 for(const [shade,triangles] of tones)batch.raw(key,triangles,shade);
}
export const sanFernandoDoorBandTint=height=>height>2?.38:.62;
