/** Visible stone stair beneath the northern wall-walk in Dos de Mayo.
 * Registered against the 2015 ground photograph, a later matching view and the
 * 2023 CNIG ground/surface. The individual treads and buried body are not surveyed.
 * This intentionally adds no route, opening, access marker or modern barrier.
 */
const axes=[[-.2825359,39.6767403],[-.282427259,39.676707743],[-.28256118,39.67668993]];
const id='dos-mayo-escalera-norte';
const rows=Object.freeze([
 [6.58,163.13,1.46,3.13],[6.15,163.37,1.49,3.14],
 [5.66,163.61,1.55,3.17],[5.16,163.85,1.61,3.20],
 [4.67,164.07,1.64,3.23],[4.18,164.31,1.73,3.28],
 [3.69,164.57,1.81,3.31],[3.22,164.84,1.90,3.36],
 [2.77,165.05,1.99,3.38],[.74,165.05,2.19,3.45]
].map(Object.freeze));

export function buildDosMayoNorthStair({batch,keyFor,project,qa}){
 const [p,e,q]=axes.map(a=>project(...a));
 const d=[(e.x-p.x)/10,(e.z-p.z)/10],n=[(q.x-p.x)/6,(q.z-p.z)/6];
 const pos=(t,o,y)=>[p.x+t*d[0]+o*n[0],y,p.z+t*d[1]+o*n[1]];
 const key=kind=>keyFor('dos-mayo',id,'unknown',kind);
 // A solid visible plinth and the lower landing backed by the wall. Neither is represented as a public deck or a vault.
 const plinth=160.65,faces=[],toe=162.98;
 function face(out,a,b,c,d,expected){
  const u=b.map((v,i)=>v-a[i]),v=c.map((z,i)=>z-a[i]);
  const dot=(u[1]*v[2]-u[2]*v[1])*expected[0]+(u[2]*v[0]-u[0]*v[2])*expected[1]+(u[0]*v[1]-u[1]*v[0])*expected[2];
  if(dot>=0)out.push(...a,...b,...c,...a,...c,...d);else out.push(...d,...c,...b,...d,...b,...a);
 }
 for(let i=0;i<rows.length-1;i++){
  const [a,y,lo,hi]=rows[i],[b,,li,hj]=rows[i+1];
  const low=i===0?toe:rows[i-1][1],wear=.975+((i*7)%9-4)*.009;
  const x=pos(a,lo,y),v=pos(a,hi,y),u=pos(b,hj,y),w=pos(b,li,y);
  const c0=pos(a,lo,plinth),c1=pos(a,hi,plinth),d0=pos(b,li,plinth),d1=pos(b,hj,plinth);
  const tread=[],rise=[],sid=[];
  face(tread,x,v,u,w,[0,1,0]);
  face(rise,pos(a,lo,low),pos(a,hi,low),v,x,[d[0],0,d[1]]);
  face(sid,c1,d1,u,v,[n[0],0,n[1]]);
  face(sid,d0,c0,x,w,[-n[0],0,-n[1]]);
  face(sid,c0,d0,d1,c1,[0,-1,0]);
  if(!i)face(sid,c0,c1,pos(a,hi,toe),pos(a,lo,toe),[d[0],0,d[1]]);
  if(i===rows.length-2)face(sid,d1,d0,w,u,[-d[0],0,-d[1]]);
  batch.raw(key('worn-ashlar'),tread,wear);
  batch.raw(key('east-masonry'),rise,.90+((i*5)%7-3)*.022);
  faces.push(...sid);
 }
 batch.raw(key('east-masonry'),faces,.88);
 qa.dosMayoNorthStair={component:id,treads:rows.length-2,landing:true,rise:rows.at(-1)[1]-toe,dimensions:'interpretive',openAccess:false,
  toe:pos(rows[0][0],rows[0][3],toe),top:pos(rows.at(-1)[0],rows.at(-1)[2],rows.at(-1)[1]),
  samples:rows.slice(0,-1).map(([ta,y,lo,hi],i)=>{
   const [tb,,li,hj]=rows[i+1],t=(ta+tb)*.5;
   return {level:y,walk:pos(t,(lo+li+hi+hj)*.25,y),contact:pos(t,(lo+li)*.5,y),outer:pos(t,(hi+hj)*.5,y)};
  })};
}
