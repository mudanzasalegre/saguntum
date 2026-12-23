import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshStandardMaterial} from 'three';
import {createJuderiaContext} from './juderia-context.js';

// Sant Ramon 3: cadastral photo 3358417YJ3935G (2014), street views 2017/2022
// and 2025 orthophoto. Only the closed street boundary is represented. Crest,
// wall depth and door proportions are modeled estimates, not surveyed.
const RAMON_CLOSURE='calvario-sant-ramon-3-cierre';
function santRamonClosure(data,project,context){
 if(data?.id!=='calvario-context'||typeof project!=='function')return null;
 const anchor=(id,lon,lat)=>data.buildings?.find(r=>r.id===id&&r.contextComponent==='calvario-caserio-norte')
   ?.coordinates?.find(p=>p[0]===lon&&p[1]===lat);
 const west=anchor('cat-3358418YJ3935G_part2-0',-.2805303,39.678714);
 const east=anchor('cat-3358416YJ3935G_part1-0',-.2804436,39.6786946);
 if(!west||!east||data.buildings.some(r=>r.parentId==='3358417YJ3935G'))return null;
 const a=project(...west),b=project(...east),dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
 if(!(L>7.64&&L<7.88&&dx/L>.94&&dz/L>.19&&dz/L<.30))return null;
 const nx=dz/L,nz=-dx/L; // lot side, away from the public street
 const D=.18,J=.046,U=.515,V=.647,ts=[0,.12,.24,.36,.44,U,V,.77,.89,1];
 const at=(u,d)=>[a.x+u*dx+d*nx,a.z+u*dz+d*nz];
 const geometry=new BufferGeometry(),material=new MeshStandardMaterial({
  vertexColors:true,roughness:.92,side:DoubleSide
 });
 const mesh=new Mesh(geometry,material);
 mesh.name='Sant Ramon · cierre de parcela y puerta cerrada';
 mesh.userData={component:RAMON_CLOSURE,sourceId:'3358417YJ3935G',period:'mixed',
  baseColor:material.color.clone(),baseMap:null,materialKind:'plaster',interpretive:true};
 mesh.castShadow=mesh.receiveShadow=true;
 const wall=new Color('#afa083'), cap=new Color('#958b77'), leaf=new Color('#758087');
 function bind(ground){
  const g=(u,d)=>ground(...at(u,d)),h0=g(0,0),h1=g(1,0);
  const levels=ts.flatMap(u=>[g(u,0),g(u,D)]);
  if([...levels,h0,h1].some(v=>!Number.isFinite(v))||Math.abs(h1-h0)>.75){mesh.visible=false;return;}
  const crest=u=>h0+2.52+(h1-h0+.10)*u,foot=(u,d)=>g(u,d)-.12;
  const sill=Math.max(g(U,0),g(V,0))+.015,lintel=sill+2.0;
  if(Math.min(crest(U),crest(V))<lintel+.18){mesh.visible=false;return;}
  const pos=[],rgb=[];
  const point=(u,y,d)=>{const [x,z]=at(u,d);return [x,y,z];};
  const q=(A,B,C,E,c)=>{for(const p of [A,B,C,A,C,E]){pos.push(...p);rgb.push(c.r,c.g,c.b);}};
  const vertical=(u,v,d,lo,hi,c)=>q(point(u,lo(u),d),point(v,lo(v),d),point(v,hi(v),d),point(u,hi(u),d),c);
  for(let i=1;i<ts.length;i++){
   const u=ts[i-1],v=ts[i],over=u===U&&v===V;
   if(over){
    vertical(u,v,0,t=>foot(t,0),()=>sill,wall);
    vertical(u,v,0,()=>lintel,crest,wall);
    vertical(u,v,J,()=>sill,()=>lintel,leaf);
    for(const t of [u,v])q(point(t,sill,0),point(t,sill,J),point(t,lintel,J),point(t,lintel,0),cap);
    for(const y of [sill,lintel])q(point(u,y,0),point(v,y,0),point(v,y,J),point(u,y,J),cap);
   }else vertical(u,v,0,t=>foot(t,0),crest,wall);
   vertical(v,u,D,t=>foot(t,D),crest,wall);
   q(point(u,crest(u),0),point(v,crest(v),0),point(v,crest(v),D),point(u,crest(u),D),cap);
  }
  for(const u of [0,1])q(point(u,foot(u,0),0),point(u,foot(u,D),D),point(u,crest(u),D),point(u,crest(u),0),wall);
  const prior=geometry.getAttribute('position');
  if(prior?.array.length===pos.length){prior.array.set(pos);prior.needsUpdate=true;}
  else{
   geometry.setAttribute('position',new Float32BufferAttribute(pos,3));
   geometry.setAttribute('color',new Float32BufferAttribute(rgb,3));
  }
  geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();mesh.visible=true;
 }
 context.group.add(mesh);
 context.ownedResources.geometries.push(geometry);context.ownedResources.materials.push(material);
 return {mesh,bind};
}

// The ordinary houses share the source-preserving renderer used by the
// neighbouring quarter. Selection, paving, boundaries and resource ownership
// are independent. The Calvario enclosure belongs exclusively to calvario.js.
export function createCalvarioContext(options={}){
 // The rose street elevation is visible in the 2016 views of the plaza.
 const data=options.contextData;
 const buildings=data?.buildings?.map(b=>b.parentId==='3457201YJ3935G'?{...b,facadeColor:'#c99581'}:b);
 const context=createJuderiaContext(buildings?{...options,contextData:{...data,buildings}}:options);
 const normalize=()=>{
  context.group.name='Calvario · caserío y accesos exteriores';
  context.group.userData.id='calvario-context';
  context.group.userData.stats.preservedJuderia=true;
  context.group.traverse(object=>{
   if(object.userData.component==='juderia-pavimento')object.userData.component='calvario-pavimento-exterior';
   if(!object.isMesh)return;
   delete object.userData.juderiaContext;
   object.userData.calvarioContext=true;
  });
 };
 const closure=santRamonClosure(data,options.project,context);
 closure?.bind(options.heightAt||(()=>0));
 const bindGround=context.bindGround;
 context.bindGround=ground=>{
  if(closure?.mesh.parent===context.group&&typeof ground==='function')closure.bind(ground);
  bindGround(ground);normalize();return context;
 };
 normalize();
 return context;
}
