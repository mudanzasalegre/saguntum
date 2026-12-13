// Six low perforated stones visible in the open east pavilion, Pol Mayer
// (2010) and Mike1979 Russia (2014). Dimensions follow visual proportions;
// the purpose, date and presence of any obscured pieces are not inferred.
const loc=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const STONES=Object.freeze([
 [.19,.61,.725,.160], [.325,.59,.70,.153], [.449,.57,.67,.149],
 [.583,.61,.70,.149], [.704,.54,.67,.125], [.818,.55,.69,.129]
]);
export function almenaraEastFloorStones({batch,key,id,poly,floor,detail}){
 const dst=[], ashlar=key(id,'worn-ashlar'),stone=key(id,'east-masonry'),shade=key(id,'east-recess');
 const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
 for(const [i,[t,diam,w,h]] of STONES.entries()){
  const a=loc(poly[0],poly[3],t),b=loc(poly[1],poly[2],t),c=loc(a,b,.51),y=floor+h,top=y+.097-(i%3)*.008;
  const yaw=-Math.atan2(poly[3].z-poly[0].z,poly[3].x-poly[0].x)+.09*(i%3-1);
  batch.box(stone,c.x,floor+.043,c.z,w+.12,.105,w+.027,yaw,.83+(i%3)*.025);
  batch.box(ashlar,c.x,floor+h*.50,c.z,w,h,w*.87,yaw+.04,.86+(i%3)*.03);
  const n=detail==='full'?22:12,inner=diam*.287,out=diam*.5,q=[],recess=[];
  const point=(r,y,j)=>{const a=j*Math.PI*2/n,chip=1+.016*Math.sin((j%n)*13.2+i*.83);return [c.x+Math.cos(a)*r*chip,y,c.z+Math.sin(a)*r*chip];};
  const vertex=(r,j)=>point(r,top-.009*(.5+.5*Math.sin((j%n)*2.7+i)),j);
  const bottom=y+.027;
  for(let j=0;j<n;j++){
   const k=j+1,oj=vertex(out,j),ok=vertex(out,k),ij=vertex(inner,j),ik=vertex(inner,k);
   quad(q,point(out,y,j),oj,ok,point(out,y,k));
   quad(q,oj,ij,ik,ok);
   quad(recess,point(inner,bottom,k),ik,ij,point(inner,bottom,j));
  }
  batch.raw(ashlar,q,.89+(i%3)*.02);batch.raw(shade,recess,.82);
  // A shallow depression, never a shaft. The stone base remains solid.
  dst.push({center:[c.x,floor,c.z],height:top-floor,diameter:diam});
 }
 return {stones:dst,observedCount:STONES.length,interpretiveDimensions:true,documentedUse:null,addsRoute:false};
}
