// Visible recessed face at the interruption of the high portico; not a new
// passage or an extension of the 04-A walkway. Sections A-A and PIAATRE 2019
// establish the reading, not detailed measured heights or stone by stone.
const stations=[
 [-1.70,39.12,16.91],[-1.03,39.16,16.77],[-.40,39.20,16.86],
 [.22,39.22,16.74],[.89,39.17,16.80],[1.70,39.13,16.98]
];
export function appendPorticoAxisBacking(b,key){
 const lower=[],upper=[];
 // Ordered to face the orchestra. Horizontal head is below the 04-A deck.
 const face=(out,a,b,c,d)=>out.push(...a,...d,...c,...a,...c,...b);
 for(let i=1;i<stations.length;i++){
  const [u,z,y]=stations[i-1],[v,w,h]=stations[i];
  const joinL=[u,y,z],joinR=[v,h,w];
  face(lower,[u,13.07,z-.027],[v,13.07,w-.027],joinR,joinL);
  face(upper,joinL,joinR,[v,18.42,w],[u,18.42,z]);
 }
 b.raw(key('portico','mixed','archaeology'),lower,.79);
 b.raw(key('portico','mixed','passageMasonry'),upper,.98,0);
}
