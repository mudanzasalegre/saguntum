// Stage-facing fragment next to the documented column mounting.
// Shape and colour are visual interpretations within the prior footprint.
export function appendStageStoneBesideColumn(batch,key){
 const x0=9.685,x1=11.615,y0=1.2,back=-9.37;
 const zOld=-8.67,u=[0,.17,.34,.48,.66,.83,1],top=[.61,.80,.85,.904,.883,.908,.8895];
 const quad=(o,a,b,c,d)=>o.push(...a,...b,...c,...a,...c,...d);
 const rockHeight=t=>{let i=u.findIndex(g=>g>t)-1;if(i<0)i=t<=0?0:u.length-2;return top[i]+(top[i+1]-top[i])*(t-u[i])/(u[i+1]-u[i]);};
 const X=t=>x0+(x1-x0)*t;
 const core=[],corner=t=>t<.22?.11*(1-t/.22):0;
 const face=(t,upper)=>zOld-(upper?.14:.067)-corner(t)+.018*Math.sin(t*21.6);
 for(let i=0;i<u.length-1;i++){
  const a=u[i],b=u[i+1],A=X(a),B=X(b),ya=y0+rockHeight(a),yb=y0+rockHeight(b),ledge=y0+.36;
  quad(core,[A,y0,face(a,false)],[B,y0,face(b,false)],[B,ledge,face(b,false)],[A,ledge,face(a,false)]);
  quad(core,[A,ledge,face(a,false)],[B,ledge,face(b,false)],[B,ledge,face(b,true)],[A,ledge,face(a,true)]);
  quad(core,[A,ledge,face(a,true)],[B,ledge,face(b,true)],[B,yb,face(b,true)],[A,ya,face(a,true)]);
  quad(core,[A,ya,face(a,true)],[B,yb,face(b,true)],[B,yb,back],[A,ya,back]);
  quad(core,[B,y0,back],[A,y0,back],[A,ya,back],[B,yb,back]);
 }
 for(const i of [0,1]){
  const x=X(i),y=y0+rockHeight(i),r=y0+.36;
  const side=(a,b,c,d)=>i?quad(core,d,c,b,a):quad(core,a,b,c,d);
  side([x,y0,back],[x,y0,face(i,false)],[x,r,face(i,false)],[x,r,back]);
  side([x,r,back],[x,r,face(i,true)],[x,y,face(i,true)],[x,y,back]);
 }
 batch.raw(key,core,.76);
 const rows=[
  [.023,.182,.34,.45,.63,.79,.976],[.012,.12,.315,.50,.70,.85,.989],
  [.017,.182,.30,.474,.63,.759,.97],[.027,.149,.38,.514,.63,.86,.977]
 ];
 for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length-1;i++){
  const a=rows[j][i],b=rows[j][i+1],c=(a+b)*.5,span=X(b)-X(a),upper=j>=2;
  const H=rockHeight(c),edges=[.029,.17,.35,.525,.94*H],lo=edges[j]+.016*Math.sin(i*9+j*3),hi=Math.min(H-.019,edges[j+1]-.02+.032*Math.sin(i*7+j));
  if(hi-lo<.08)continue;
  const cx=X(c),z=Math.min(zOld-.001,face(c,upper)+.033+.030*Math.sin(i*2.7+j*3.1)),o=[];
  const shape=[[-.42,-.45],[.25,-.50],[.46,-.32],[.49,.22],[.30,.42],[-.18,.5],[-.46,.30],[-.49,-.13]];
  const pt=(n,level)=>[cx+n[0]*span,y0+(lo+hi)/2+n[1]*(hi-lo),level];
  for(let k=0;k<shape.length;k++){
   const a=shape[k],b=shape[(k+1)%shape.length],p=pt(a,z),r=pt(b,z);
   o.push(cx,y0+(lo+hi)/2,z+.001,...p,...r);
   quad(o,pt(a,z-.075),pt(b,z-.075),r,p);
  }
  const base=batch.parts.get(key)?.c.length??0,tint=.79+.18*(.5+.5*Math.sin(i*13.162+j*26.9));
  batch.raw(key,o,tint);
  const c0=batch.parts.get(key)?.c,m=(i+j*3)%11;
  if(c0&&(m===1||m===5||m===9))for(let k=base;k<c0.length;k+=3){c0[k]*=1.11;c0[k+1]*=.95;c0[k+2]*=.84;}
 }
}
