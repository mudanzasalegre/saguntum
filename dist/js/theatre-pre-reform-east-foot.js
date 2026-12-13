import * as T from '../assets/vendor/three.core.js';

// The east inner portal has a projecting masonry cheek with a paler foot,
// on the negative-x side of its opening. Read as fabric, never as steps.
// AA-013_02 fixes the side of the opening; AA-013_09 gives the relationship
// to the bay. Plate V (upper photo) and Garrabella no. 1 show the projection,
// not measured metre-by-metre offsets. Do not copy the west footing.
export const LEGACY_EAST_CHEEK = Object.freeze({
  bay: -28.90, left: -34.10, right: -30.88, reach: 2.74,
  measuredDepth: false, physicalAccess: false
});
const smooth = (x, a, b) => T.MathUtils.smoothstep(x, a, b);
export function legacyEastPortalGrade(x,z,raw){
  if(x<=-36.5||x>=-30.46||z<=-11.65||z>=-4.1)return raw;
  const w=smooth(x,-36.5,-34.45)*(1-smooth(x,-30.96,-30.46))*
    smooth(z,-11.65,-8.6)*(1-smooth(z,-5.7,-4.1));
  // Local scenic contact. The modern ground is a proxy, not historic survey.
  const ref = T.MathUtils.clamp(-.105-.026*(x+32.9)+.018*(z+8.22),-.23,-.025);
  return T.MathUtils.lerp(raw,ref,w);
}

// Each profile comprises outside side, faceted toe, and buried rear.
const rings=Object.freeze([
  [-.40,-34.10,-30.88,2.74], [ .12,-34.10,-30.88,2.74],
  [ .12,-33.95,-30.98,2.49], [ .32,-33.95,-30.98,2.49],
  [ .32,-33.81,-31.12,2.20], [1.32,-33.82,-31.15,2.14],
  [1.80,-33.78,-31.20,2.06], [1.80,-33.71,-31.30,1.82],
  [2.67,-33.67,-31.38,1.61], [2.71,-33.58,-31.46,1.42],
  [3.62,-33.53,-31.70,.96], [3.99,-33.40,-31.73,.62],
  [4.13,-33.26,-31.86,.10]
].map(Object.freeze));
export function createLegacyEastPortalCheek(portal,stone){
 const front=portal.z-portal.depth*.5;
 const geo=new T.BufferGeometry(),pos=[],rgb=[],uv=[];
 const pale=stone.clone(); pale.color.set('#e5d6b7'); pale.bumpScale=.021;
 const point=([y,l,r,d])=>{
   const z=front-d;
   return [[l,y,z+.25],[l+.20,y,z+.06],[r-.22,y,z],[r,y,z+.14],[r,y,front+.10],[l,y,front+.10]];
 };
 const emit=(points,tone,top=false)=>{
  for(const p of points){
   pos.push(...p); const t=tone+.033*Math.sin(p[0]*2.8+p[1]*7.6+p[2]*3.1);
   rgb.push(t,t,t);uv.push((p[0]+p[2]*.73)/4.2,(top?p[2]:p[1])/4.2);
  }
 };
 for(let j=1;j<rings.length;j++){
  const a=point(rings[j-1]),b=point(rings[j]),from=pos.length/3,level=rings[j-1][0]===rings[j][0];
  for(let i=0;i<6;i++){
   const k=(i+1)%6;emit([a[i],b[k],a[k],a[i],b[i],b[k]],level?.97:.89+.055*Math.sin(i*2.7+j*.5),level);
  }
  geo.addGroup(from,pos.length/3-from,j<=4?1:0);
 }
 const top=point(rings.at(-1)),from=pos.length/3;
 for(let i=1;i<top.length-1;i++)emit([top[0],top[i+1],top[i]],.93,true);
 geo.addGroup(from,pos.length/3-from,0);
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.computeVertexNormals();
 const m=new T.Mesh(geo,[stone,pale]);
 m.name='Aditus oriental anterior a 1990 · frente de la jamba y zócalo';
 m.userData={historicalEra:'before-1990',component:'east-portal-cheek',documentarySketch:true,physicalAccess:false};
 m.castShadow=true;m.receiveShadow=true;return m;
}
