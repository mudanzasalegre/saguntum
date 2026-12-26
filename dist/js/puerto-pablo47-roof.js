// Pablo Iglesias 47, cadastral industrial ground-floor warehouse.
// Measured CNIG 2023 absolute asymmetric gable (no roof finish prescription).
const target={"id":"cat-8441609YJ3984A_part1-0","height":9.4,"heightSource":"lidar","usage":"industrial","levels":1,"roofColor":"#908576","rings":[[[8397.8,1041.5],[8393.3,1038.8],[8391.6,1041.7],[8388.8,1046.7],[8392.9,1049.2]]]},profile=["cat-8441609YJ3984A_part1-0","f/s/s/c/s",[0,.5],null,1930,"3dnen"],
 aerial=["8441609YJ3984A_part1-0",94,9471350,1,[[796,83,787,78,778,93,786,98]]],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const A=[8393.3,1038.8],U=[.8574929257125404,.5144957554275329],S=[-.5144957554275329,.8574929257125404],coef=[11.894732479501757,5.667115624319313,0.3531593061503512,0.38034932607061545,0.004684692587175212,-0.015120071168027242];
const depth=p=>(p[0]-A[0])*S[0]+(p[1]-A[1])*S[1],cross=p=>(p[0]-A[0])*U[0]+(p[1]-A[1])*U[1];
const crest=p=>depth(p)-coef[1]-coef[5]*(cross(p)-2.6);
const at=p=>coef[0]+coef[4]*(cross(p)-2.6)+Math.min(coef[2]*crest(p),-coef[3]*crest(p));
const peak=rings=>Math.max(...rings[0].flatMap((a,i,r)=>{const b=r[(i+1)%r.length],u=crest(a),v=crest(b);return [at(a),...(u*v<0?[at([a[0]+(b[0]-a[0])*u/(u-v),a[1]+(b[1]-a[1])*u/(u-v)])]:[])];}));
const top=peak(target.rings);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function clipped(poly,sign){
 const out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],d=sign*crest(a),e=sign*crest(b);
  if(d>=-1e-8)out.push(a);if((d<-1e-8&&e>1e-8)||(d>1e-8&&e<-1e-8))out.push(mix(a,b,d/(d-e)));
 }
 return out.filter((p,i,r)=>Math.hypot(p[0]-r[(i+r.length-1)%r.length][0],p[1]-r[(i+r.length-1)%r.length][1])>1e-7);
}
function gableSection(){
 return {finish:'neutral',at,wallAt:()=>at,inside:()=>true,rear:()=>top,cuts(a,b){
  const u=crest(a),v=crest(b);return u*v<0&&u/(u-v)>.001&&u/(u-v)<.999?[u/(u-v)]:[];
 },emit(triangles,face){for(const tri of triangles)for(const sign of [-1,1]){
  const polygon=clipped(tri,sign);if(polygon.length>=3)face(polygon,polygon.map(at),'rear');
 }}};
}

const datumOK=(floor,high)=>floor>=6.92&&floor<=7.02&&high>=floor&&high<=7.08;
export function pablo47LocalRoof(b,rings,fabric,floor,groundHigh,overview=false){
 if(b.id!==target.id||b.usage!==target.usage||b.heightSource!==target.heightSource||b.height!==target.height||
    b.levels!==target.levels||b.roofColor!==target.roofColor||!same(b.rings,target.rings)||!same(rings,target.rings)||
    (!same(fabric,profile)&&!(overview===true&&fabric==null))||!datumOK(floor,groundHigh))return null;
 return {top,section:gableSection(),profile,eaves:Math.min(at(rings[0][0]),at(rings[0][1]))};
}
export function pablo47Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=[];for(const [k,rs] of Object.entries(parcels))for(const r of rs)if(r[0]===aerial[0]||r[0]===':'+target.id)matches.push([k,r]);
 if(matches.length!==1||matches[0][0]!=='16_2'||!same(matches[0][1],aerial))return null;
 const g=aerial[4].flatMap(a=>a.map((v,i)=>i%2===0?heightAt(8000+v*.5,1000+a[i+1]*.5):null).filter(x=>x!==null)).sort((a,b)=>a-b);
 if(!datumOK(g[g.length>>1],g.at(-1)))return null;
 const rings=aerial[4].map(a=>a.flatMap((v,i)=>i%2===0?[[8000+v*.5,1000+a[i+1]*.5]]:[]));
 return new Map([[matches[0][1],{top:peak(rings),section:gableSection()}]]);
}
