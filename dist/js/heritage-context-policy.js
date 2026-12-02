// Reviewed Atlas context labels. Keep photographic and non-building materials intact.
export const FAMILIES={
  context_plaster:{cell:0,metres:1,weight:.49},
  context_brick:{cell:1,metres:1.9,weight:.65},
  context_stone:{cell:3,metres:3,weight:.65},
  context_roof:{cell:4,metres:2,weight:.65},
  context_tile:{cell:5,metres:2.6,weight:.65}
};
const kinds={plaster:'context_plaster',brick:'context_brick',stone:'context_stone',roof:'context_roof',concrete:'context_roof',tile:'context_tile'};
const roles=new Set(['caserio','ayuntamiento','auditorio','mercado','biblioteca','cazadores','bancaja']);
const city={'fachadas':'context_plaster','azoteas':'context_roof','cornisas':'context_plaster','tejados de terracota':'context_tile','fachadas de contexto · vanos interpretativos':'context_plaster'};
export function contextFamily(name,kind){
  const n=String(name||'').trim().toLowerCase(),k=String(kind||'').trim().toLowerCase();
  if(Object.hasOwn(city,n))return city[n];
  const parts=n.split(' · ');
  if(parts.length<3||!(parts[0]==='caserío'||parts[0]==='glorieta'&&roles.has(parts[1])))return null;
  if(k&&k!==parts.at(-1))return null;
  return kinds[k||parts.at(-1)]||null;
}
export function eligibleMaterial(m){
  return !!m&&m.vertexColors===true&&!m.map&&!m.transparent&&(m.opacity??1)===1&&(m.alphaTest??0)===0
    &&(m.metalness??0)<=.05&&!m.normalMap&&!m.bumpMap&&!m.roughnessMap&&!m.metalnessMap&&!m.aoMap&&!m.emissiveMap&&!m.alphaMap;
}
export function metricUV(x,y,z,nx,ny,nz,repeat){
  const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz);
  if(ay>=ax&&ay>=az)return [x/repeat,z/repeat];
  if(az>=ax)return [x/repeat,y/repeat];
  return [z/repeat,y/repeat];
}
// A deterministic neutral micrograin fallback, not an observed facade.
export function fallbackPixels(size=64){
  const color=new Uint8Array(size*size*4),relief=new Uint8Array(color.length),rough=new Uint8Array(color.length);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const t=2*Math.PI*x/size,u=2*Math.PI*y/size;
    const h=Math.sin(7*t+3*u)*Math.cos(5*u-2*t)+.35*Math.sin(13*t-9*u);
    const i=4*(y*size+x),v=Math.round(238+7*h);
    color.set([v,v,v,255],i);relief.set([Math.round(128+8*Math.cos(7*t+3*u)),Math.round(128+8*Math.sin(5*u-2*t)),254,255],i);
    const r=Math.round(225+8*h);rough.set([r,r,r,255],i);
  }
  return {color,relief,rough};
}
