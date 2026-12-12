// Two visible, discontinuous low alignments in the south-east strip below
// the Curia. Coordinates read from the 2025 ICV orthophoto in the Atlas
// frame (EPSG:25830, x=easting-730000, z=4395000-northing). These are not
// a surveyed wall profile or a restitution of Roman rooms.
export const TABERNAE_LOW_TRACES = Object.freeze([
 {id:'tabernae-traza-interior',a:[603.34,-354.74],b:[604.99,-342.30],width:.51},
 {id:'tabernae-traza-oriental',a:[611.46,-346.20],b:[612.90,-337.24],width:.37}
].map(s=>Object.freeze({...s,a:Object.freeze(s.a),b:Object.freeze(s.b)})));

export function addTabernaeLowTraces({block,heightAt,qa,detail}){
 if(detail!=='full'&&detail!=='low')return;
 const rows=[];
 const noise=k=>{
   const t=Math.sin(k*57.724+4.09)*43758.54;
   return t-Math.floor(t);
 };
 for(let i=0;i<TABERNAE_LOW_TRACES.length;i++){
   const {id,a,b,width}=TABERNAE_LOW_TRACES[i];
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
   let count=0;
   for(let d=0,j=0;d<length-.14;j++){
     const n=i*313+j*31, e=Math.min(length,d+.33+.46*noise(n+3));
     if(e-d>.15){
       const mid=(d+e)/2,drift=.06*(noise(n+2)-.5);
       const x=a[0]+dx*mid/length-dz*drift/length,z=a[1]+dz*mid/length+dx*drift/length;
       const base=heightAt(x,z)+.101;
       const top=.115+.21*noise(n+1);
       const kind=noise(n+8)>.69?'forum-grey-limestone':'forum-stone';
       // Preserve small interruptions; leave the suspected transverse
       // alignments unmodelled rather than closing a sequence of rooms.
       block('tabernae',x,base,z,e-d-(j%8===5?.13:.041),top,width*(.72+.38*noise(n+9)),yaw,n+917,kind);
       count++;
     }
     d=e;
   }
   rows.push({id,start:a,end:b,source:'ICV 2025',height:'visual estimate; not surveyed',stoneCount:count,fullRoom:false});
 }
 qa.forum.tabernaeTraces=rows;
}
