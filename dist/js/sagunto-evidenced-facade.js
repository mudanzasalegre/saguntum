// Reviewed opening coordinates in a wall-local frame: distance along the
// source footprint edge, and height above the local grade. These are geometry,
// not photographs pasted over blind walls. All measurements remain traceable
// to the part's elevation notes.
export function wallFacets({length,front,topLeft,topRight,ground,bottom,openings=[],band=0,reverse=false}){
 const out={wall:[],plinth:[],stone:[],inset:[],door:[],metal:[]};
 const at=(u,v,d=0)=>front(u,v,d);
 function quad(key,a,b,c,d,flip=false){
  if(reverse!==flip)out[key].push([a,c,b],[a,d,c]);else out[key].push([a,b,c],[a,c,d]);
 }
 const top=u=>topLeft+(topRight-topLeft)*u/length;
 const clean=[];
 for(const a of openings){
  const center=a.u*length, u0=center-a.width/2,u1=center+a.width/2;
  const y0=ground+a.sill,y1=y0+a.height,depth=a.depth??.22;
  if(u0<.12||u1>length-.12||y0<bottom+.03||y1>Math.min(top(u0),top(u1))-.1||depth<=0)continue;
  if(clean.some(p=>u1>p.u0&&u0<p.u1&&y1>p.y0&&y0<p.y1))continue;
  clean.push({...a,u0,u1,y0,y1,depth});
 }
 const xs=[...new Set([0,length,...clean.flatMap(p=>[p.u0,p.u1])])].sort((a,b)=>a-b);
 const plinth=band>0?ground+band:bottom;
 for(let i=1;i<xs.length;i++){
  const a=xs[i-1],b=xs[i], middle=(a+b)/2;
  const holes=clean.filter(h=>h.u0<middle&&h.u1>middle);
  const levels=[...new Set([bottom,plinth,...holes.flatMap(p=>[p.y0,p.y1]),Infinity])].sort((a,b)=>a-b);
  for(let j=1;j<levels.length;j++){
   const lo=levels[j-1],hi=levels[j],m=hi===Infinity?Infinity:(lo+hi)/2;
   if(holes.some(p=>m>p.y0&&m<p.y1))continue;
   const la=Math.min(lo,top(a)),lb=Math.min(lo,top(b)),ha=Math.min(hi,top(a)),hb=Math.min(hi,top(b));
   if(ha-la+hb-lb<.00001)continue;
   quad(hi<=plinth?'plinth':'wall',at(a,la),at(a,ha),at(b,hb),at(b,lb));
  }
 }
 for(const h of clean){
  const {u0:a,u1:b,y0:c,y1:d,depth:i}=h;
  quad('stone',at(a,c),at(a,d),at(a,d,i),at(a,c,i));
  quad('stone',at(b,c,i),at(b,d,i),at(b,d),at(b,c));
  quad('stone',at(a,d),at(b,d),at(b,d,i),at(a,d,i));
  quad('stone',at(b,c),at(a,c),at(a,c,i),at(b,c,i));
  quad(h.kind==='door'?'door':'inset',at(a,c,i),at(a,d,i),at(b,d,i),at(b,c,i));
  if(h.frame){
   const f=Math.min(h.frame,(b-a)*.16,(d-c)*.18),j=-.043;
   for(const [x0,x1,y0,y1] of [[a-f,a,c-f,d+f],[b,b+f,c-f,d+f],[a,b,d,d+f],[a,b,c-f,c]])
    quad('stone',at(x0,y0,j),at(x0,y1,j),at(x1,y1,j),at(x1,y0,j));
  }
  if(h.bars){
   for(let bar=1;bar<=h.bars;bar++){
    const u=a+(b-a)*bar/(h.bars+1),half=Math.min(.016,(b-a)/26),j=.071;
    quad('metal',at(u-half,c,j),at(u-half,d,j),at(u+half,d,j),at(u+half,c,j));
   }
  }
 }
 return {out,openingCount:clean.length};
}
