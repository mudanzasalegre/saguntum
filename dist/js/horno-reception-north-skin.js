// Four bays × five rows on the short north frontage of the auditorium only.
// Opposed photographs rule out the generic one-way diagonal pattern.
// The currently modeled face plane, edges and finish materials are retained;
// subdivisions are a visual reading, not measured precast-panel dimensions.
const MIX=(a,b,t)=>a+(b-a)*t;
const PALETTE=['#b8bcb6','#c3c5bd','#b4b9b1','#c8c9bf'];
export function emitHornoReceptionNorthSkin(a,b,lowA,lowB,highA,highB,{face,beam,bolt}){
 const component='horno-entorno',p=(u,v)=>[MIX(a.x,b.x,u),MIX(MIX(lowA,lowB,u),MIX(highA,highB,u),v),MIX(a.z,b.z,u)];
 for(let c=0;c<4;c++)for(let r=0;r<5;r++){
  const u0=c/4+.0024,u1=(c+1)/4-.0024,v0=r/5+.0024,v1=(r+1)/5-.0024;
  face('pavilion-panel',component,[p(u0,v0),p(u1,v0),p(u1,v1),p(u0,v1)],PALETTE[(c+r)%4]);
  const vL=MIX(v0,v1,c<2?.25:.75),vR=MIX(v0,v1,c<2?.75:.25);
  beam('panel-seam',component,p(u0,vL),p(u1,vR),.011,.011,'#6e756b');
  // Keep the existing size and budget of the modeled fasteners, inset on the
  // new panel edges. This does not assign a survey count to each concrete piece.
  for(const u of [.15,.85])for(const v of [.15,.85])bolt(p(MIX(u0,u1,u),MIX(v0,v1,v)),component);
 }
}
