import * as T from '../assets/vendor/three.core.js';

// The exterior masonry meets the slope in Almagro's opposite views of
// the same A/B section. This detail only closes a digital air gap: the
// local terrain interpolates a modern survey, not the pre-1990 foot.
export const LEGACY_STAGE_CONTACT=Object.freeze({
 upper:-5.68,oldFoot:-5.70,minimumFoot:-7.92,
 margin:.27,section:'AA-013_07/08 · eje de AA-013_02',
 historicalFootMeasured:false,physicalAccess:false
});

export function attachLegacyStageContact(stage,{outline,groundAt,material}){
 const limits=LEGACY_STAGE_CONTACT,[r,l]=outline.slice(2);
 const verts=[],colors=[],uv=[],n=Math.ceil((r[0]-l[0])/.53),samples=[];
 const at=t=>{
  const x=T.MathUtils.lerp(l[0],r[0],t),z=T.MathUtils.lerp(l[1],r[1],t);
  const ground=groundAt(x,z-.04);
  const foot=Number.isFinite(ground)?Math.max(limits.minimumFoot,Math.min(limits.oldFoot,ground-limits.margin)):limits.oldFoot;
  return {x,z,ground,foot};
 };
 for(let i=0;i<=n;i++)samples.push(at(i/n));
 const pts=([x,y,z],tone)=>{
  verts.push(x,y,z);uv.push(x*1.3,y*1.3);
  colors.push(tone,tone*.984,tone*.956);
 };
 for(let i=1;i<samples.length;i++){
  const a=samples[i-1],b=samples[i];
  if(a.foot>=limits.oldFoot&&b.foot>=limits.oldFoot)continue;
  // Same plane as the visible base, a few mm out to avoid joining exact
  // coplanar faces. A low-relief surface only, no interior or new walls.
  const A=[a.x,limits.upper,a.z-.006],B=[b.x,limits.upper,b.z-.006];
  const C=[b.x,b.foot,b.z-.006],D=[a.x,a.foot,a.z-.006];
  const shade=t=>.86+.024*Math.sin(t*.77)+.013*Math.cos(t*2.7);
  pts(A,shade(a.x));pts(B,shade(b.x));pts(C,shade(b.x)*.91);
  pts(A,shade(a.x));pts(C,shade(b.x)*.91);pts(D,shade(a.x)*.91);
 }
 if(!verts.length)return null;
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();
 const contact=new T.Mesh(geometry,material);
 contact.name='Teatro anterior a 1990 · encuentro del podio posterior con el suelo';
 contact.userData={historicalEra:'before-1990',component:'legacy-stage-ground-contact',...limits};
 contact.castShadow=true;contact.receiveShadow=true;stage.add(contact);
 return contact;
}
