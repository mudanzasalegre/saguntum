import * as THREE from 'three';
import {grove} from './planted-grove.js';
import {leafPrint} from './context-trees.js';
// Present-day cartographic context. Roof shapes, cladding and small details are
// visual interpretations; neither interiors nor current port access are inferred.
const UP=new THREE.Vector3(0,1,0),ID=new THREE.Matrix4();
const naveRoja={id:'cat-8526165YJ3982N_part3-0',edge:3,color:'#99534f'};
const naveAzul={id:'cat-8526119YJ3982N_part1-0',edge:2,faces:new Set([1,2,3]),color:'#4b7fa8'};
function portSiding(record,edge,fallback){
 if(record.id===naveRoja.id&&edge===naveRoja.edge&&edge===record.promenadeFacingEdge?.index)return naveRoja.color;
 if(record.id===naveAzul.id&&record.promenadeFacingEdge?.index===naveAzul.edge&&naveAzul.faces.has(edge))return naveAzul.color;
 return fallback;
}
// Relative roof profiles read from ICV 2025 I3S and two adjacent yard controls.
// A registered building footprint is never moved to compensate for the mesh.
const measuredSheds={
 'cat-8526165YJ3982N_part1-0':{ridge:10.8,beach:8.5,port:8.3,t:.47,edge:0},
 'cat-8526165YJ3982N_part2-0':{ridge:10.5,beach:8.4,port:8.0,t:.47,edge:2}
};
const projectDefault=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const noise=n=>{const x=Math.sin(n*127.17+43.13)*43758.5453;return x-Math.floor(x);};
const ring=(coords,project)=>{const p=coords.map(q=>project(...q));if(p.length>1&&Math.hypot(p[0].x-p.at(-1).x,p[0].z-p.at(-1).z)<.001)p.pop();return p;};
const area=p=>p.reduce((v,a,i)=>{const b=p[(i+1)%p.length];return v+a.x*b.z-b.x*a.z;},0)/2;
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const quad=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d];
function texture(kind){const size=128,p=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){let v=230+(noise(x*1.71+y*97.1)-.5)*18;if(kind==='asphalt')v=216+(noise(x+y*133)-.5)*40;if(kind==='roof'||kind==='metal')v=236+9*Math.sin(x*.8)+(noise(x+y*171)-.5)*7;if(kind==='paving'){const row=Math.floor(y/16);v=(y%16<1||(x+(row%2)*16)%32<1)?177:224+(noise(Math.floor(x/32)+row*33)-.5)*25;}if(kind==='concrete')v+=5*Math.sin(x*.075)*Math.cos(y*.10);const i=(y*size+x)*4;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255;}const t=new THREE.DataTexture(p,size,size);t.name='Pantalán · contexto · '+kind;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
function splitPolygon(poly,a,b,sign){const inside=[],outside=[],distance=p=>((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x))*sign;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=distance(p),dq=distance(q),pi=dp>=-1e-8,qi=dq>=-1e-8;(pi?inside:outside).push(p);if(pi!==qi){const x=lerp(p,q,dp/(dp-dq));inside.push(x);outside.push(x);}}return{inside,outside};}
function outsideConvex(poly,clip){let remainder=poly,out=[];const sign=area(clip)>=0?1:-1;for(let i=0;i<clip.length&&remainder.length>=3;i++){const split=splitPolygon(remainder,clip[i],clip[(i+1)%clip.length],sign);if(split.outside.length>=3&&Math.abs(area(split.outside))>1e-7)out.push(split.outside);remainder=split.inside;}return out;}
function contains(p,poly){let value=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)value=!value;}return value;}
class Batch{
 constructor(resources,groups,materials){this.resources=resources;this.groups=groups;this.materials=materials;this.parts=new Map();this.cube=new THREE.BoxGeometry();}
 add(dest,kind,g,color,m=ID){const key=dest+'|'+kind;let out=this.parts.get(key);if(!out){out={p:[],n:[],u:[],c:[]};this.parts.set(key,out);}const geometry=g.index?g.toNonIndexed():g;if(!geometry.attributes.normal)geometry.computeVertexNormals();const p=geometry.attributes.position,no=geometry.attributes.normal,nm=new THREE.Matrix3().getNormalMatrix(m),v=new THREE.Vector3(),n=new THREE.Vector3(),rgb=new THREE.Color(color);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);n.fromBufferAttribute(no,i).applyMatrix3(nm).normalize();out.p.push(v.x,v.y,v.z);out.n.push(n.x,n.y,n.z);const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);out.u.push((ay>=ax&&ay>=az?v.x:ax>=az?v.z:v.x)/2,(ay>=ax&&ay>=az?v.z:v.y)/2);out.c.push(rgb.r,rgb.g,rgb.b);}if(geometry!==g)geometry.dispose();}
 raw(dest,kind,pts,color){const keep=[];for(let i=0;i<pts.length;i+=9){const a=new THREE.Vector3(...pts.slice(i,i+3)),b=new THREE.Vector3(...pts.slice(i+3,i+6)),c=new THREE.Vector3(...pts.slice(i+6,i+9));if(b.sub(a).cross(c.sub(a)).lengthSq()>1e-12)keep.push(...pts.slice(i,i+9));}if(!keep.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));g.computeVertexNormals();this.add(dest,kind,g,color);g.dispose();}
 box(dest,kind,x,y,z,w,h,d,yaw,color){this.add(dest,kind,this.cube,color,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)));}
 beam(dest,kind,a,b,w,h,color){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=B.clone().sub(A),l=delta.length();if(l<.0001)return;this.add(dest,kind,this.cube,color,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,delta.normalize()),new THREE.Vector3(w,l,h)));}
 cylinder(dest,kind,p,rt,rb,h,color,n=10){const g=new THREE.CylinderGeometry(rt,rb,h,n);this.add(dest,kind,g,color,new THREE.Matrix4().makeTranslation(...p));g.dispose();}
 finish(){for(const[key,data]of this.parts){const[dest,kind]=key.split('|'),g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',data.p,3],['normal',data.n,3],['uv',data.u,2],['color',data.c,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));g.computeBoundingBox();g.computeBoundingSphere();const mesh=new THREE.Mesh(g,this.materials[kind]);mesh.name='Pantalán · contexto · '+dest+' · '+kind;mesh.castShadow=dest!=='surfaces';mesh.receiveShadow=true;mesh.userData={pantalanContext:true,component:dest,materialKind:kind,terrainConforming:dest==='surfaces'};this.groups[dest].add(mesh);this.resources.geometries.push(g);}this.cube.dispose();}
}
export function createPantalanContext({contextData={},project=projectDefault,heightAt=()=>0}={}){
 const group=new THREE.Group(),buildings=new THREE.Group(),surfaces=new THREE.Group(),details=new THREE.Group(),vegetation=new THREE.Group();group.name='Pantalán · contexto portuario y acceso';buildings.name='Pantalán · naves y edificios cartografiados';surfaces.name='Pantalán · viales y accesos';details.name='Pantalán · bordillos y detalles';vegetation.name='Pantalán · arbolado de contexto';group.add(buildings,surfaces,details,vegetation);
 const groups={buildings,surfaces,details,vegetation},resources={geometries:[],materials:[],textures:[]},maps=Object.fromEntries(['asphalt','paving','concrete','roof','metal'].map(k=>[k,texture(k)])),materials={};resources.textures.push(...Object.values(maps));for(const kind of['asphalt','paving','concrete','roof','metal','leaf','wood']){const map=maps[kind]||null,m=new THREE.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map,bumpMap:map,bumpScale:kind==='roof'?.016:kind==='paving'?.008:.006,roughness:kind==='metal'?.59:kind==='roof'?.77:.94,metalness:kind==='metal'?.32:kind==='roof'?.13:0,side:THREE.DoubleSide});materials[kind]=m;resources.materials.push(m);}group.userData.ownedResources=resources;
 if(contextData.trees?.length){
   const foliage=leafPrint();
   resources.textures.push(foliage);
   Object.assign(materials.leaf,{map:foliage,alphaTest:.33,side:THREE.FrontSide});
 }
 const axis=contextData.axis||{},origin=axis.originWorld||[5748.957323,2732.471755],u=axis.unit||[.85600447,.51696842],at=(s,c)=>({x:origin[0]+u[0]*s-u[1]*c,z:origin[1]+u[1]*s+u[0]*c}),local=p=>({s:(p.x-origin[0])*u[0]+(p.z-origin[1])*u[1],c:-(p.x-origin[0])*u[1]+(p.z-origin[1])*u[0]});
 const ownershipMasks=[[-130,480,-24,15]].map(([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]].map(([s,c])=>at(s,c)));
 const approach=[[-130.29,-49.55],[-124.86,-31.54],[-119.54,-13.87],[-127.64,-1.67]].map(([s,c])=>at(s,c));for(let i=1;i<approach.length;i++){const a=approach[i-1],b=approach[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),nx=-dz/l*1.85,nz=dx/l*1.85;ownershipMasks.push([{x:a.x+nx,z:a.z+nz},{x:b.x+nx,z:b.z+nz},{x:b.x-nx,z:b.z-nz},{x:a.x-nx,z:a.z-nz}]);}
 const rows=[...(contextData.buildings||[]),...(contextData.photoDerivedBuildings||[])],footprints=rows.map(r=>({record:r,outer:ring(r.coordinates,project),holes:(r.holes||[]).map(h=>ring(h,project))})),exclusions=footprints.map(p=>p.outer),excludedBuildingIds=new Set(contextData.excludedBuildingIds||rows.map(r=>String(r.id))),excludedRoadIds=new Set(contextData.excludedRoadIds||[]),roadReplacements=contextData.roadReplacements||[],stats={...contextData.stats,modelVersion:'v31',bindCount:0},qa={buildings:[],surfaceSamples:[],curbSegments:0,maskedPieces:0,treeCount:0};
 let ground=heightAt,disposed=false;const gh=(x,z)=>{const y=ground(x,z);return Number.isFinite(y)?y:0;};
 function build(){for(const g of resources.geometries)g.dispose();resources.geometries.length=0;for(const g of Object.values(groups))g.clear();qa.buildings=[];qa.surfaceSamples=[];qa.curbSegments=qa.maskedPieces=qa.treeCount=0;const b=new Batch(resources,groups,materials);
  const flat=(dest,kind,outer,holes,y,color)=>{const verts=[outer,...holes].flat(),ix=THREE.ShapeUtils.triangulateShape(outer.map(p=>new THREE.Vector2(p.x,p.z)),holes.map(h=>h.map(p=>new THREE.Vector2(p.x,p.z)))),pts=[];for(const t of ix)pts.push(...t.flatMap(i=>[verts[i].x,y,verts[i].z]));b.raw(dest,kind,pts,color);};
  for(const {record:r,outer,holes}of footprints){if(outer.length<3)continue;const cx=outer.reduce((s,p)=>s+p.x,0)/outer.length,cz=outer.reduce((s,p)=>s+p.z,0)/outer.length,floor=gh(cx,cz),survey=outer.length===4&&!holes.length&&measuredSheds[r.id]?.edge===r.promenadeFacingEdge?.index?measuredSheds[r.id]:null,height=survey?.ridge||r.displayHeightM||3,top=Math.max(floor+height,...outer.map(p=>gh(p.x,p.z)+1.2)),industrial=r.renderingType==='industrial'&&r.footprintUnchanged!==false,profile=r.roofForm==='four-facet-canopy'&&outer.length===4&&!holes.length?r.roofSection:null,roofRise=profile?Math.max(...profile.map(q=>q[1])):industrial?Math.min(1.5,height*.14):0,eaves=top-roofRise,facade=r.facadeColor||(industrial?(r.id.includes('part2')?'#b0b0a3':r.id.includes('part3')?'#b29d89':'#c6c5b8'):'#d4cebd'),roofColor=r.roofColor||'#b5b4aa';
   const beachVertex=i=>survey&&(i===survey.edge||i===(survey.edge+1)%4);
   const edgeTop=i=>survey?top-height+(beachVertex(i)?survey.beach:survey.port):eaves;
   const crossRidge=(a,d,i)=>lerp(a,d,survey?(beachVertex(i)?survey.t:1-survey.t):.5);
   for(const outline of[outer,...holes])for(let i=0;i<outline.length;i++){const a=outline[i],c=outline[(i+1)%outline.length],L=Math.hypot(c.x-a.x,c.z-a.z);if(L<.05)continue;const bottomA=gh(a.x,a.z)-.20,bottomC=gh(c.x,c.z)-.20,ya=edgeTop(i),yc=edgeTop((i+1)%outline.length);const wallColor=outline===outer?portSiding(r,i,facade):facade;b.raw('buildings','concrete',quad([a.x,bottomA,a.z],[c.x,bottomC,c.z],[c.x,yc,c.z],[a.x,ya,a.z]),wallColor);if(!profile)b.beam('details','metal',[a.x,ya+.045,a.z],[c.x,yc+.045,c.z],.12,.13,'#939c96');if(industrial&&outline===outer&&i===r.promenadeFacingEdge?.index){const sign=area(outer)>=0?1:-1,nx=(c.z-a.z)/L*sign,nz=-(c.x-a.x)/L*sign,count=Math.max(1,Math.floor(L/1.4));for(let j=1;j<count;j++){const p=lerp(a,c,j/count),y=gh(p.x,p.z)+.72;b.beam('details','metal',[p.x+nx*.025,y,p.z+nz*.025],[p.x+nx*.025,ya+(yc-ya)*(j/count)-.15,p.z+nz*.025],j%5===0?.10:.028,.035,wallColor===naveAzul.color?(j%5===0?'#4c7da4':'#5685ae'):(j%5===0?'#9caaa2':'#bbbeb1'));}b.beam('details','concrete',[a.x+nx*.035,floor+.45,a.z+nz*.035],[c.x+nx*.035,floor+.45,c.z+nz*.035],.9,.07,'#989f92');}}
   if(profile){
    // Bounded reconstruction of one modern port canopy; roof stations run
    // along the first ring edge on the promenade-facing gable, not along c.
    const [A,B,C,D]=outer, p=(q,y)=>[q.x,y,q.z];
    const near=profile.map(([t,h])=>p(lerp(A,B,t),eaves+h)),far=profile.map(([t,h])=>p(lerp(D,C,t),eaves+h));
    for(let i=1;i<profile.length;i++){
     const n=near[i-1],m=near[i],f=far[i-1],g=far[i];
     b.raw('buildings','roof',quad(n,f,g,m),roofColor);
     b.raw('buildings','concrete',quad([n[0],eaves,n[2]],n,m,[m[0],eaves,m[2]]),facade);
     b.raw('buildings','concrete',quad([f[0],eaves,f[2]],[g[0],eaves,g[2]],g,f),facade);
    }
   }
   else if(industrial&&outer.length===4&&!holes.length){const edges=outer.map((p,i)=>({i,l:Math.hypot(outer[(i+1)%4].x-p.x,outer[(i+1)%4].z-p.z)})).sort((a,c)=>c.l-a.l),i=edges[0].i,A=outer[i],B=outer[(i+1)%4],C=outer[(i+2)%4],D=outer[(i+3)%4],RA=crossRidge(A,D,i),RB=crossRidge(B,C,(i+1)%4),[ya,yb,yc,yd]=[0,1,2,3].map(l=>edgeTop((i+l)%4)),p=(q,y)=>[q.x,y,q.z];b.raw('buildings','roof',[...quad(p(A,ya),p(B,yb),p(RB,top),p(RA,top)),...quad(p(RA,top),p(RB,top),p(C,yc),p(D,yd))],roofColor);if(r.id===naveAzul.id&&r.promenadeFacingEdge?.index===naveAzul.edge){b.raw('buildings','concrete',[...p(A,ya),...p(RA,top),...p(D,yd)],portSiding(r,(i+3)%4,facade));b.raw('buildings','concrete',[...p(B,yb),...p(C,yc),...p(RB,top)],portSiding(r,(i+1)%4,facade));}else b.raw('buildings','concrete',[...p(A,ya),...p(RA,top),...p(D,yd),...p(B,yb),...p(C,yc),...p(RB,top)],facade);b.beam('details','metal',p(RA,top+.045),p(RB,top+.045),.10,.13,'#bfc1b7');const n=Math.max(2,Math.ceil(edges[0].l/2.8));for(let j=1;j<n;j++){const a=lerp(A,B,j/n),d=lerp(D,C,j/n),r=survey?lerp(RA,RB,j/n):lerp(a,d,.5);b.beam('details','metal',p(a,ya+(yb-ya)*(j/n)+.027),p(r,top+.027),.028,.045,'#b6bbb3');b.beam('details','metal',p(r,top+.027),p(d,yd+(yc-yd)*(j/n)+.027),.028,.045,'#b6bbb3');}}
   else flat('buildings','roof',outer,holes,top,roofColor);
   qa.buildings.push({id:r.id,coordinates:r.coordinates,holes:r.holes||[],displayHeightM:height,floor,top,source:r.footprintStatus||'cartographic-footprint',heightInterpretive:r.heightInterpretive!==false});
  }
  const subdivide=(a,c,d,offset,color,kind,depth=0)=>{const sides=[[a,c,d],[c,d,a],[d,a,c]].map(q=>({q,l:Math.hypot(q[0].x-q[1].x,q[0].z-q[1].z)})).sort((x,y)=>y.l-x.l);if(sides[0].l>2.8&&depth<18){const[p,q,r]=sides[0].q,m=lerp(p,q,.5);subdivide(p,m,r,offset,color,kind,depth+1);subdivide(m,q,r,offset,color,kind,depth+1);return;}const y=[a,c,d].map(p=>gh(p.x,p.z));if(Math.max(...y)<-.15)return;b.raw('surfaces',kind,[a.x,y[0]+offset,a.z,c.x,y[1]+offset,c.z,d.x,y[2]+offset,d.z],color);qa.surfaceSamples.push({x:(a.x+c.x+d.x)/3,z:(a.z+c.z+d.z)/3,offset});};
  for(const r of contextData.surfaces||[]){const outer=ring(r.coordinates,project),holes=(r.holes||[]).map(h=>ring(h,project)),vertices=[outer,...holes].flat(),indices=THREE.ShapeUtils.triangulateShape(outer.map(p=>new THREE.Vector2(p.x,p.z)),holes.map(h=>h.map(p=>new THREE.Vector2(p.x,p.z))));for(const ix of indices){let pieces=[ix.map(i=>vertices[i])];for(const mask of ownershipMasks)pieces=pieces.flatMap(p=>outsideConvex(p,mask));qa.maskedPieces+=pieces.length;for(const p of pieces)for(let i=1;i<p.length-1;i++)subdivide(p[0],p[i],p[i+1],r.heightOffsetM??r.heightOffset??.04,r.color||'#bdb5a4',r.material==='asphalt'?'asphalt':r.material==='concrete'?'concrete':'paving');}}
  for(const r of contextData.curbLines||[]){const p=r.coordinates.map(q=>project(...q)),width=r.widthM||.16,h=r.heightM||.11;for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],L=Math.hypot(c.x-a.x,c.z-a.z),n=Math.ceil(L/.9);for(let j=0;j<n;j++){const q=lerp(a,c,j/n),v=lerp(a,c,(j+1)/n),mid=lerp(q,v,.5);if(ownershipMasks.some(mask=>contains(mid,mask)||contains(q,mask)||contains(v,mask)))continue;if(gh(mid.x,mid.z)<-.15)continue;b.beam('details','concrete',[q.x,gh(q.x,q.z)+h/2+.025,q.z],[v.x,gh(v.x,v.z)+h/2+.025,v.z],width,h,'#c4c1b3');qa.curbSegments++;}}}
  const shade=grove();
  for(const [i,r]of(contextData.trees||[]).entries()){
    const p=project(...r.coordinate);
    if(ownershipMasks.some(mask=>contains(p,mask)))continue;
    shade.tree({i,p,base:gh(p.x,p.z),h:r.heightM||5.5,r:r.crownRadiusM||2,kind:'broadleaf'});
    qa.treeCount++;
  }
  for(const [k,g]of Object.entries(shade.geometry())){
    if(!g)continue;
    const leaf=k==='foliage',kind=leaf?'leaf':'wood';
    const mesh=new THREE.Mesh(g,materials[kind]);
    mesh.name='Pantalán · contexto · vegetación · '+kind;
    mesh.userData={pantalanContext:true,component:'vegetation',materialKind:kind,leafPrint:leaf,
      baseMap:mesh.material.map,baseColor:mesh.material.color.clone()};
    mesh.castShadow=true;mesh.receiveShadow=true;
    g.computeBoundingBox();g.computeBoundingSphere();
    resources.geometries.push(g);vegetation.add(mesh);
  }
  b.finish();let triangles=0,meshCount=0;group.traverse(o=>{if(o.isMesh){meshCount++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});Object.assign(stats,{renderedBuildings:qa.buildings.length,sourceBuildingParts:(contextData.buildings||[]).length,photoDerivedEnvelopes:(contextData.photoDerivedBuildings||[]).length,renderedTrees:qa.treeCount,meshes:meshCount,triangles,terrainConforming:true,ownershipClipped:true,flattenedTerrain:false});
 }
 const bindGround=sampler=>{if(disposed||typeof sampler!=='function')return;ground=sampler;stats.bindCount++;build();},dispose=()=>{if(disposed)return;disposed=true;for(const list of Object.values(resources))for(const r of list)r.dispose();};build();return{group,buildings,architecture:buildings,surfaces,details,vegetation,excludedBuildingIds,excludedRoadIds,exclusions,roadReplacements,ownershipMasks,stats,qa,resources,bindGround,dispose,patches:[],vegetationExclusions:exclusions};
}
