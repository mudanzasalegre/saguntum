// Tenencia del Puerto · current plaza elevation. Catastro fixes the projecting
// body and its two short returns. Municipal directory, IMG_9495 (10 Dec 2024)
// and the two APIPS photographs anchor the portal axis and elevation rhythm.
// Normalised ratios and colour families are interpretive, never measured
// openings, physical depth, a roof survey or a new access.
const ID='cat-8739501YJ3983H_part1-0';
const fixed=[[8668.8,1229.6],[8670.8,1230.7],[8679.8,1217.2],[8678,1216.1]];
export const tenenciaPlaster='#d9b677';
const brick='#9f5945',back='#495355',dark='#4f4940',frame='#776b57';
const edgeShape=[[0,0],[.017,.14],[.055,.16],[.11,.22],[.17,.37],[.23,.54],[.28,.63],
 [.34,.70],[.386,.76],[.423,.84],[.46,.94],[.481,.986],[.5,1],
 [.519,.986],[.54,.94],[.577,.84],[.614,.76],[.66,.70],[.72,.63],[.77,.54],
 [.83,.37],[.89,.22],[.945,.16],[.983,.14],[1,0]];
export function tenenciaElevation(id,outer,cover,roof,eligible){
 if(!eligible||id!==ID||outer.length!==12||!fixed.every((p,i)=>outer[i]?.every((v,k)=>v===p[k])))return null;
 const a=outer[1],b=outer[2],f=cover.crest;
 if(!f||f(a)*f(b)<=0)return null;
 const rise=.84*(roof-Math.max(cover.at(a),cover.at(b)));
 return Number.isFinite(rise)&&rise>.3?{rise}:null;
}
export function emitTenenciaElevation(rise,{at,grade,coverAt,emit}){
 const between=(a,b,t)=>a+(b-a)*t;
 const cap=t=>{
  const j=edgeShape.findIndex(([u])=>u>=t);
  if(j<1)return coverAt(t);
  const a=edgeShape[j-1],b=edgeShape[j];
  return coverAt(t)+rise*between(a[1],b[1],(t-a[0])/(b[0]-a[0]));
 };
 const point=(u,y,d)=>at(u,Math.min(y,cap(u)-.012),d);
 const uv=(u,v,d)=>point(u,between(grade(u),coverAt(u),v),d);
 const rect=(l,r,b,t,c,s,d)=>emit([uv(l,b,d),uv(r,b,d),uv(r,t,d),uv(l,t,d)],c,s);
 for(let i=1;i<edgeShape.length;i++){
  const [l,h]=edgeShape[i-1],[r,k]=edgeShape[i];
  const a=at(l,coverAt(l),0),b=at(r,coverAt(r),0),c=at(r,coverAt(r)+rise*k,0),d=at(l,coverAt(l)+rise*h,0);
  emit(h===0?[a,b,c]:k===0?[a,b,d]:[a,b,c,d],tenenciaPlaster,0);
 }
 // Render-only glazing masks suppress the false industrial ribbon. Do not cut
 // the solid wall, add a clearance, or recreate unknown sash construction.
 const pane=(l,r,b,t,c=back)=>{
  rect(l,r,b,t,frame,0,.026);
  rect(l+.006,r-.006,b+.017,t-.017,c,0,.041);
 };
 for(const [l,r] of [[.055,.153],[.191,.287],[.713,.809],[.847,.945]]){
  pane(l,r,.111,.363);pane(l,r,.575,.818);
 }
 for(const [l,r] of [[.371,.430],[.469,.531],[.570,.629]])pane(l,r,.575,.811);
 pane(.375,.428,.071,.362);pane(.572,.625,.071,.362);
 pane(.452,.548,.008,.364,dark);
 // An unlettered brick surround, not an inferred sign or balcony.
 rect(.316,.350,.006,.866,brick,1,.030);rect(.650,.684,.006,.866,brick,1,.030);
 const bands=[[.316,.818,.866],[.350,.819,.903],[.389,.859,.944],[.421,.898,.974],
  [.452,.942,1.015],[.477,.968,1.039],[.500,.967,1.038],
  [.523,.968,1.039],[.548,.942,1.015],[.579,.898,.974],[.611,.859,.944],[.650,.819,.903],[.684,.818,.866]];
 for(let i=1;i<bands.length;i++){
  const a=bands[i-1],b=bands[i];
  emit([uv(a[0],a[1],.033),uv(b[0],b[1],.033),uv(b[0],b[2],.033),uv(a[0],a[2],.033)],brick,1);
 }
}

// Plaza wings only: municipal directory (day) + IMG_9495 (10 Dec 2024).
// Plaster continues to the outer corners. Two high panes per wing are visible;
// trees/foreground mask the low storey. The slots express rhythm, not dimensions.
const wingEdges={
  11:{start:[8666,1233.9],end:fixed[0],slots:[[.13,.377],[.592,.838]]},
  3:{start:fixed[3],end:[8680.7,1211.8],slots:[[.128,.374],[.589,.835]]}
};
export function tenenciaWing(edge,a,b){
 const w=Object.hasOwn(wingEdges,edge)?wingEdges[edge]:null;
 return w&&a[0]===w.start[0]&&a[1]===w.start[1]&&b[0]===w.end[0]&&b[1]===w.end[1]?w:null;
}
export function emitTenenciaWing(wing,{at,coverAt,grade,datumBottom,datumTop,emit}){
 const height=datumTop-datumBottom;
 const low=datumBottom+.577*height,high=datumBottom+.818*height;
 if(!Number.isFinite(low+high)||height<6||height>9||Math.min(coverAt(0),coverAt(1))-high<.08||
    low-Math.max(grade(0),grade(1))<.2)return;
 const rect=(a,b,h,k,c,offset)=>emit([at(a,h,offset),at(b,h,offset),at(b,k,offset),at(a,k,offset)],c);
 for(const [a,b] of wing.slots){
   rect(a,b,low,high,frame,.026);
   rect(a+.017,b-.017,low+.09,high-.09,back,.041);
 }
}
