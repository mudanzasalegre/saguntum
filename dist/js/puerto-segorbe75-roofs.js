// Segorbe 75, RC8440412YJ3984A. DGC ground-floor dwelling, SV 2022
// confirms one public storey and tile eave. CNIG 2023 interior cap COG:
// P1 flat rear 11.77 m, P2 asymmetric gable (all 85 matched cells).
// Fitted levels are visual estimates, not an elevation survey.
const specimens={"cat-8440412YJ3984A_part1-0":{"rawHeight":10.6,"levels":1,"roofColor":"#ae9b8f","rings":[[[8343.1,1144.1],[8344.4,1144.8],[8345.1,1143.5],[8343.1,1142.4],[8344.8,1139.5],[8342.8,1138.3],[8341.4,1140.5],[8340.3,1142.4],[8340.8,1142.7]]],"profile":["cat-8440412YJ3984A_part1-0","s/s/c/c/s/s/s/s/c",null,null,1940,"44dcenm4d"],"top":12.11,"aerial":["8440412YJ3984A_part1-0",106,11443087,0,[[681,285,689,290,690,287,686,285,690,279,686,277]],16]},"cat-8440412YJ3984A_part2-0":{"rawHeight":10,"levels":1,"roofColor":"#ac9a8e","rings":[[[8346.8,1140.7],[8346.9,1140.5],[8351.4,1133],[8347.4,1130.6],[8345.8,1133.2],[8342.8,1138.3],[8344.8,1139.5]]],"profile":["cat-8440412YJ3984A_part2-0","s/s/f/s/s/s/c",[2,0.5],null,1940,"c34lned"],"top":11.22,"aerial":["8440412YJ3984A_part2-0",100,11311758,0,[[694,281,703,266,695,261,686,277]],16]}};
const sector='16_2', p1='cat-8440412YJ3984A_part1-0',p2='cat-8440412YJ3984A_part2-0';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const datumOK=(floor,high)=>Number.isFinite(floor)&&Number.isFinite(high)&&floor>=5.8&&floor<=6.4&&high>=floor&&high<=6.65;
// Ridge runs parallel to public e2. Preserve distinct front and rear slopes.
const depth=p=>-.5144957554*(p[0]-8351.4)+.8574929257*(p[1]-1133);
const cross=p=>-.8574929257*(p[0]-8351.4)-.5144957554*(p[1]-1133);
const crest=p=>depth(p)-5.06;
const at=p=>11.207+.2315*Math.min(crest(p),0)-.4123*Math.max(crest(p),0)-.00436*(cross(p)-2.33);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function clipped(poly,sign){
 const out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],d=sign*crest(a),e=sign*crest(b);
  if(d>=-1e-8)out.push(a);if((d<-1e-8&&e>1e-8)||(d>1e-8&&e<-1e-8))out.push(mix(a,b,d/(d-e)));
 }
 return out.filter((p,i,r)=>Math.hypot(p[0]-r[(i+r.length-1)%r.length][0],p[1]-r[(i+r.length-1)%r.length][1])>1e-7);
}
function gableSection(){
 return {finish:'tile',at,wallAt:()=>at,inside:()=>true,rear:()=>11.207,cuts(a,b){
  const u=crest(a),v=crest(b);return u*v<0&&u/(u-v)>.001&&u/(u-v)<.999?[u/(u-v)]:[];
 },emit(triangles,face){for(const tri of triangles)for(const sign of [-1,1]){
  const polygon=clipped(tri,sign);if(polygon.length>=3)face(polygon,polygon.map(at),'slope');
 }}};
}
const plan=(id,s)=>({top:s.top,profile:s.profile,section:id===p2?gableSection():null});
export function segorbe75LocalRoof(b,rings,fabric,floor,groundHigh){
 const s=specimens[b.id];
 if(!s||b.usage!=='residential'||b.heightSource!=='lidar'||b.height!==s.rawHeight||
    b.levels!==s.levels||b.roofColor!==s.roofColor||!same(rings,s.rings)||
    (fabric!=null&&!same(fabric,s.profile))||!datumOK(floor,groundHigh))return null;
 return plan(b.id,s);
}
export function withSegorbe75Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const front=[],rear=[];
 for(const [k,rs] of Object.entries(parcels))for(const r of rs){
  if(r[0]===p2.slice(4)||r[0]===':'+p2)front.push([k,r]);
  if(r[0]===p1.slice(4)||r[0]===':'+p1)rear.push([k,r]);
 }
 const f=specimens[p2],b=specimens[p1],frontRow=front[0]?.[1];
 if(front.length!==1||front[0][0]!==sector||
    (!same(frontRow,f.aerial.slice(0,5))&&!same(frontRow,f.aerial))||
    rear.length>1||(rear.length===1&&(rear[0][0]!==sector||!same(rear[0][1],b.aerial))))return null;
 for(const s of [f,b]){
  const ground=[];for(const ring of s.aerial[4])for(let i=0;i<ring.length;i+=2)ground.push(heightAt(8000+ring[i]*.5,1000+ring[i+1]*.5));
  ground.sort((a,b)=>a-b);if(!datumOK(ground[ground.length>>1],ground.at(-1)))return null;
 }
 const rearRow=rear[0]?.[1]??JSON.parse(JSON.stringify(b.aerial));
 if(!rear.length)parcels[sector]=[...parcels[sector],rearRow];
 return new Map([[frontRow,plan(p2,f)],[rearRow,plan(p1,b)]]);
}
