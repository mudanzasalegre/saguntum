// Interpretive skin for the San Fernando side of the northern divider.
// The retained south face shows large, softly faceted rubble inside pale
// mortar, not exposed brickwork. Geometry/stone positions are not a survey.
export const SAN_FERNANDO_DIVIDER_SKIN=Object.freeze({
 reference:'Alfredo Barberan, 19-07-2025, second photo of Plaza de San Fernando; ICV 2025 north divider',
 insetStart:4.5,insetEnd:5.0,maxRelief:.034,measuredCourses:false
});
export function appendSanFernandoDividerSkin({batch,axis,start,end,placement,bottom,top,faceKey,stoneKey,stoneAltKey}){
 const spec=SAN_FERNANDO_DIVIDER_SKIN, limit=axis.at[1];
 if(start<spec.insetStart||end>limit-spec.insetEnd)return 0;
 const vec=(u,v,h)=>placement(axis,u,v,h);
 const corners=[vec(start,-.63,bottom),vec(end,-.63,bottom),vec(end,-.49,top),vec(start,-.49,top)];
 const point=(u,t,lift=0)=>{
  const weights=u>=t?[1-u,u-t,t,0]:[1-t,0,u,t-u];
  const a=axis.point(start+(end-start)*u,-.49),b=axis.point(start+(end-start)*u,-.69);
  const k=lift/Math.hypot(b.x-a.x,b.z-a.z);
  const p=[0,0,0];for(let i=0;i<4;i++)for(let j=0;j<3;j++)p[j]+=weights[i]*corners[i][j];
  p[0]+=(b.x-a.x)*k;p[2]+=(b.z-a.z)*k;
  return p;
 };
 const seed=Math.floor(start*149);
 const noise=i=>{const x=Math.sin((i+seed)*93.719)*12941.427;return x-Math.floor(x);};
 // Only this panel's two outward triangles receive a pale mortar overlay.
 // Keep the entire inner, end, lower and cap faces of the supporting model.
 const p0=point(0,0,.002),p1=point(1,0,.002),p2=point(1,1,.002),p3=point(0,1,.002);
 batch.raw(faceKey,[...p0,...p1,...p2,...p0,...p2,...p3],.949);
 let count=0;
 const groups=new Map();
 function add(material,vertices,tone){
  const level=Math.round(tone*50)/50,id=material+':'+level;
  let bundle=groups.get(id);
  if(!bundle){bundle={material,level,vertices:[]};groups.set(id,bundle);}
  bundle.vertices.push(...vertices);
 }
 const bands=[.048,.193,.342,.499,.650,.808,.964];
 for(let row=0;row<bands.length-1;row++){
  const n=4+Math.floor(noise(row*7+164)*3),offset=(row%2===0?.34:.67)/n;
  const cuts=[0,...Array.from({length:n-1},(_,i)=>(i+1)/n+(noise(row*61+i)-.50)*.135+(offset-.50/n)),1];
  for(let col=0;col<cuts.length-1;col++){
   const k=row*541+col*17,left=cuts[col]+.009,right=cuts[col+1]-.009;
   if(right-left<.044)continue;
   const top=bands[row+1]-.012+(noise(k+19)-.5)*.064,bottom=bands[row]+.012+(noise(k+22)-.5)*.064;
   const band=top-bottom,c=(left+right)*.5,v=(top+bottom)*.5;
   const x=[left,left+(right-left)*.13,c+(noise(k+36)-.5)*(right-left)*.60,right-.018,right,right-(right-left)*.15,c+(noise(k+5)-.5)*(right-left)*.39,left+.013];
   const y=[v-band*(.15+.28*noise(k+72)),bottom+.01,bottom+(noise(k+2)-.5)*.021,bottom+.008,v+band*(-.24+.52*noise(k+13)),top-.012,top+(noise(k+6)-.5)*.021,top-.020];
   const outer=x.map((u,i)=>point(u,y[i],.006)), cap=x.map((u,i)=>point(c+(u-c)*.87,v+(y[i]-v)*.84,.020+noise(k+i+23)*.014));
   const center=point(c,v+.006,Math.min(.034,.024+noise(k+1)*.01)), material=noise(k+2)<.29?stoneAltKey:stoneKey,tint=.81+noise(k+74)*.22;
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    add(material,[...outer[i],...outer[j],...cap[j],...outer[i],...cap[j],...cap[i]],tint*.90);
    add(material,[...cap[i],...cap[j],...center],tint*(.94+.08*noise(k+i+451)));
   }count++;
  }
 }
 for(const cell of groups.values())batch.raw(cell.material,cell.vertices,cell.level);
 return count;
}
