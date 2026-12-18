// Exposed west retaining platform, not the rear of the high scenic tower.
// Plan: true ICV 2025 orthophoto, corroborated by PNOA 2024.
// Grassi/Portaceli's west elevation puts it at +1.20. Use the existing
// podium's +1.05 model surface (do not represent an as-built relevel).
export const WEST_REAR_PLATFORM=Object.freeze({
 minX:-36.05,maxX:-28.15,north:-29.10,south:-24.25,
 top:1.05,wallTop:1.01,minimumFoot:-7.40,groundBuriedBy:1.40,
 source:'ICV 2025 verdadera · PNOA 2024 · Grassi/Portaceli, alzado oeste',
 exactFootHeight:false,physicalAccess:false
});

export function appendWestRearPlatform(batch,key,ground){
 const R=WEST_REAR_PLATFORM,A=[R.minX,R.north],B=[R.maxX,R.north];
 const C=[R.maxX,R.south],D=[R.minX,R.south];
 const top=[],stone=[],wallUV=[];
 const at=([x,z],y)=>[x,y,z];
 const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
 const boxTop=([x,z])=>at([x,z],R.top);
 // At z = south this is a shared edge with the old podium, not a second
 // superimposed surface or a continuation down towards the street.
 quad(top,boxTop(A),boxTop(D),boxTop(C),boxTop(B));
 for(const [a,b] of [[D,A],[A,B],[B,C]]){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/.78);
  const point=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const foot=p=>Math.min(R.minimumFoot,ground(...p)-R.groundBuriedBy);
  for(let i=0;i<n;i++){
   const p=point(i/n),q=point((i+1)/n),pFoot=foot(p),qFoot=foot(q);
   const p1=at(p,R.wallTop),q1=at(q,R.wallTop);
   quad(top,boxTop(p),boxTop(q),q1,p1);
   quad(stone,p1,q1,at(q,qFoot),at(p,pFoot));
   const u=length*i/n/9.3,v=length*(i+1)/n/9.3;
   // Same west-podium masonry finish, with continuously spaced UVs
   // along each face. The buried mesh edge is not a surveyed foundation.
   const by=y=>(y+10)/11.05;
   wallUV.push(u,by(R.wallTop),v,by(R.wallTop),v,by(qFoot),
               u,by(R.wallTop),v,by(qFoot),u,by(pFoot));
  }
 }
 batch.raw(key('entorno-zocalo-poniente','mixed','westRearPodium'),stone,1,0,wallUV);
 batch.raw(key('entorno-zocalo-poniente','mixed','limestone'),top,.91);
 return{...R,footprint:[A,B,C,D],triangles:(stone.length+top.length)/9};
}
