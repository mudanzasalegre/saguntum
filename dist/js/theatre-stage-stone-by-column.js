import {stoneField} from './theatre-stone-field.js';
// Stage-facing fragment next to the documented column mounting.
// Shape and colour are visual interpretations within the prior footprint.
export function appendStageStoneBesideColumn(batch,key,crownKey){
 const x0=9.685,x1=11.615,y0=1.2,back=-9.37;
 const zOld=-8.67,u=[0,.17,.34,.48,.66,.83,1],top=[.61,.80,.85,.904,.883,.908,.8895];
 const quad=(o,a,b,c,d)=>o.push(...a,...b,...c,...a,...c,...d);
 const rockHeight=t=>{let i=u.findIndex(g=>g>t)-1;if(i<0)i=t<=0?0:u.length-2;return top[i]+(top[i+1]-top[i])*(t-u[i])/(u[i+1]-u[i]);};
 const X=t=>x0+(x1-x0)*t;
 const core=[],crown=[],corner=t=>t<.22?.11*(1-t/.22):0;
 const face=(t,upper)=>zOld-(upper?.14:.067)-corner(t)+.018*Math.sin(t*21.6);
 for(let i=0;i<u.length-1;i++){
  const a=u[i],b=u[i+1],A=X(a),B=X(b),ya=y0+rockHeight(a),yb=y0+rockHeight(b),ledge=y0+.36;
  quad(core,[A,y0,face(a,false)],[B,y0,face(b,false)],[B,ledge,face(b,false)],[A,ledge,face(a,false)]);
  quad(core,[A,ledge,face(a,false)],[B,ledge,face(b,false)],[B,ledge,face(b,true)],[A,ledge,face(a,true)]);
  quad(core,[A,ledge,face(a,true)],[B,ledge,face(b,true)],[B,yb,face(b,true)],[A,ya,face(a,true)]);
  quad(crownKey?crown:core,[A,ya,face(a,true)],[B,yb,face(b,true)],[B,yb,back],[A,ya,back]);
  quad(core,[B,y0,back],[A,y0,back],[A,ya,back],[B,yb,back]);
 }
 for(const i of [0,1]){
  const x=X(i),y=y0+rockHeight(i),r=y0+.36;
  const side=(a,b,c,d)=>i?quad(core,d,c,b,a):quad(core,a,b,c,d);
  side([x,y0,back],[x,y0,face(i,false)],[x,r,face(i,false)],[x,r,back]);
  side([x,r,back],[x,r,face(i,true)],[x,y,face(i,true)],[x,y,back]);
 }
 batch.raw(key,core,.76);
 if(crownKey){
  const uv=[];
  for(let i=0;i<crown.length;i+=3)uv.push((crown[i]-x0)/(x1-x0),(crown[i+2]-back)/(zOld-back));
  batch.raw(crownKey,crown,.76,0,uv);
 }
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


// The original geometry already carries the outline of each fragment.
// A second map of generic masonry adds false courses within the stones.
// Use only irregular fine aggregate, grey grains and restrained warm patches.
export const STAGE_RUBBLE_FINISH=Object.freeze({color:'#bdb3a7',roughness:1,bump:.013});
export function makeStageRubbleFinish(T){
 const n=512,canvas=document.createElement('canvas');
 canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n),d=img.data;
 const rnd=n=>{const f=Math.sin(773.71+n*57.17)*42297.23;return f-Math.floor(f);};
 const field=stoneField(rnd,n,1571,2837);
 const cloud=field(32,701),flakes=field(8,1573),sand=field(2,6739),tone=field(16,2541);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const broad=cloud(x,y),chips=flakes(x,y),grain=sand(x,y),pigment=tone(x,y);
  const scatter=rnd(1070+x*41+y*667);
  const pits=Math.max(0,.35-chips)*(46+grain*35)*(broad*.78+.61);
  const light=(broad-.5)*27+(chips-.5)*42+(grain-.5)*36+(scatter-.5)*19-pits;
  const warm=Math.max(0,pigment-.54)*32;
  const i=4*(y*n+x);
  d[i]=224+light+warm;d[i+1]=222+light-warm*.10;d[i+2]=219+light-warm*.55;d[i+3]=255;
 }
 ctx.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}

// Exposed upper face, not a cut-stone cap. Primary photographs indicate
// pale granular binding and larger irregular fragments. None give levels.
export const STAGE_RUBBLE_CROWN=Object.freeze({color:'#cfc0b0',roughness:1,bump:.018});
export function makeStageRubbleCrown(T){
 const w=512,h=256,canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h),pixels=img.data;
 const rnd=n=>{const f=Math.sin(171.21+n*73.33)*42157.35;return f-Math.floor(f);};
 // Two extra cells cover both the distorted edge and its 3×3 search.
 const cols=Math.ceil(w/39)+4,rows=Math.ceil(h/57)+4;
 const sites=Array.from({length:cols*rows},(_,i)=>{
  const k=(i%cols-2)*1289+(Math.floor(i/cols)-2)*739;
  return {x:.68*rnd(k),y:.68*rnd(k+9),p:rnd(k+4)};
 });
 const clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x);};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=x/39+.16*Math.sin(y*.116+x*.021)+.083*Math.sin(y*.266-x*.123);
  const b=y/57+.12*Math.sin(x*.126+y*.062)+.071*Math.sin(x*.217+y*.157);
  const i=Math.floor(a),j=Math.floor(b);let d0=Infinity,d1=Infinity,p=0;
  for(let v=j-1;v<=j+1;v++)for(let u=i-1;u<=i+1;u++){
   const site=sites[(v+2)*cols+u+2];
   const dx=a-u-.15-site.x,dy=b-v-.15-site.y,r=dx*dx+dy*dy;
   if(r<d0){d1=d0;d0=r;p=site.p;}else if(r<d1){d1=r;}
  }
  const seam=1-sm((Math.sqrt(d1)-Math.sqrt(d0))/.11);
  const broad=Math.sin(x*.043+.58*Math.sin(y*.071))*.5+Math.sin(y*.082-x*.036)*.5;
  const grain=(rnd(x+771*y)-.5)*16+(rnd((x>>2)+131*(y>>2))-.5)*18;
  const body=220+(p-.5)*28+broad*9+grain-seam*(15+6*broad)-Math.max(0,d0-.25)*12;
  const warm=11*Math.max(0,p-.29),n=4*(y*w+x);
  pixels[n]=body+warm;pixels[n+1]=body;pixels[n+2]=body-4-warm*.47;pixels[n+3]=255;
 }
 ctx.putImageData(img,0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;tex.anisotropy=4;return tex;
}
