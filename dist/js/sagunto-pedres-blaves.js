// Lower Pedres Blaves stair, ICV pedestrian axis 12040724.
// Shared, display-only interpretation at the Gilet end: see the survey note.
export const PEDRES_BLAVES_LOWER=[
 [-.2863138059724983,39.68024787285006],
 [-.2863551970186342,39.680090022380256]
];
export function pedresBlavesLowerProfile(project,heightAt){
 const [a,b]=PEDRES_BLAVES_LOWER.map(p=>project(...p));
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!Number.isFinite(length)||length<15||length>22)return null;
 const dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
 const plan=(s,u=0)=>[a.x+dx*s+dz*u,a.z+dz*s-dx*u];
 const ground=(s,u=0)=>heightAt(...plan(s,u));
 const levels=[ground(0),ground(length)];
 if(!levels.every(Number.isFinite)||levels[1]-levels[0]<2||levels[1]-levels[0]>7)return null;
 const tread=.65,n=Math.round(length/tread);
 const runs=[];
 let y=levels[0]+.10;
 for(let i=0;i<n;i++){
  const s=i*length/n,e=(i+1)*length/n;
  // A landing separates the entrance from the upper treads. Heights
  // are rendered-world estimates, never a count/measurement of real risers.
  const next=ground(e)+.095;
  if(!Number.isFinite(next))return null;
  runs.push({s,e,bottom:y,top:i===6?y:Math.max(y,next)});
  y=runs.at(-1).top;
 }
 return {length,plan,ground,runs};
}

export function createPedresBlavesLower({T,project,heightAt}){
 const group=new T.Group();
 group.name='Pedres Blaves · arranque de la escalera';
 const profile=pedresBlavesLowerProfile(project,heightAt);
 if(!profile)return group;
 const {plan,ground,runs,length}=profile;
 const p=(s,u,y)=>{const [x,z]=plan(s,u);return [x,y,z];};
 const vertices=[],colors=[];
 const quad=(a,b,c,d,hex)=>{
  const t=new T.Color(hex);
  for(const v of [a,b,c,a,c,d]){vertices.push(...v);colors.push(t.r,t.g,t.b);}
 };
 for(const {s,e,bottom,top} of runs){
  const lo=-.90,hi=.26;
  quad(p(s,lo,top),p(e,lo,top),p(e,hi,top),p(s,hi,top),'#9d876f');
  if(top-bottom>.01)quad(p(s,lo,bottom),p(s,hi,bottom),p(s,hi,top),p(s,lo,top),'#706054');
  // The narrow lateral band is not certified as an accessible ramp.
  const u=.91;
  quad(p(s,hi,ground(s,hi)+.105),p(e,hi,ground(e,hi)+.105),
       p(e,u,ground(e,u)+.105),p(s,u,ground(s,u)+.105),'#a9947f');
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
 const steps=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.98}));
 steps.receiveShadow=true;group.add(steps);
 const mat=new T.MeshStandardMaterial({color:'#3e4248',roughness:.83});
 const cylinder=new T.CylinderGeometry(.019,.019,1,6);
 const v=q=>new T.Vector3(...q),up=new T.Vector3(0,1,0);
 const bar=(a,b)=>{
  const d=v(b).sub(v(a)),obj=new T.Mesh(cylinder,mat);
  obj.position.copy(v(a)).addScaledVector(d,.5);obj.scale.y=d.length();
  obj.quaternion.setFromUnitVectors(up,d.normalize());group.add(obj);
 };
 let previous;
 for(let s=4.8;s<length-.4;s+=1.9){
  const y=ground(s,.29)+.12;
  const tip=p(s,.29,y+.85);
  bar(p(s,.29,y),tip);
  if(previous)bar(previous,tip);
  previous=tip;
 }
 group.userData={source:'ICV Callejero axis 12040724; SEMCV 2023 visual reference',modeledM:length,treads:runs.length};
 return group;
}
