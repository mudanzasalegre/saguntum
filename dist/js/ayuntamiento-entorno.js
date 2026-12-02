import * as THREE from 'three';

// Surveyed overlay for the thresholds of Autonomia 2. Roads, square, gardens
// and adjacent façades are already supplied by the Glorieta ensemble.
const orthoBounds = [-.27910, 39.67958, -.27760, 39.68080];
const orthoPixels = 1200;
const frontEdge = [[-14.30,3.23],[-.49,2.60],[-.20,2.60],[10.66,3.35],[14.30,3.28]];
function kerbWidth(u) {
  const end = frontEdge.findIndex(a => a[0] >= u);
  if (end <= 0) return frontEdge[end === 0 ? 0 : frontEdge.length-1][1];
  const [a,b] = [frontEdge[end-1],frontEdge[end]];
  return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]);
}
function orthophotoPoint(project, px, py) {
  const [w,s,e,n]=orthoBounds;
  return project(w+(e-w)*px/orthoPixels,n+(s-n)*py/orthoPixels);
}

export function buildAyuntamientoEntorno({project,heightAt,frame}) {
  const group = new THREE.Group();
  group.name = 'Ayuntamiento · pavimento, cruces y esquina de la Glorieta';
  const surfaces = new Map();
  function batch(name) {
    if (!surfaces.has(name)) surfaces.set(name,{positions:[],colors:[]});
    return surfaces.get(name);
  }
  function triangle(name,a,b,c,color) {
    const dst=batch(name);
    dst.positions.push(...a,...b,...c);
    const tint=new THREE.Color(color);
    for(let i=0;i<3;i++) dst.colors.push(tint.r,tint.g,tint.b);
  }
  function quad(name,a,b,c,d,color) {
    triangle(name,a,b,c,color);triangle(name,a,c,d,color);
  }
  function floorPoint(u,v,lift) {
    const p=frame.point(u,0,v);
    return [p.x,heightAt(p.x,p.z)+lift,p.z];
  }
  function rectangle(name,u0,u1,v0,v1,lift,color) {
    quad(name,floorPoint(u0,v0,lift),floorPoint(u0,v1,lift),
      floorPoint(u1,v1,lift),floorPoint(u1,v0,lift),color);
  }
  function upright(name,foot,u,v,w,d,y0,y1,color,cap=color) {
    const ring=y=>[[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]].map(([x,z])=>{
      const p=frame.point(u+x,0,v+z);
      return [p.x,foot+y,p.z];
    });
    const low=ring(y0),high=ring(y1);
    for(let j=0;j<4;j++) quad(name,low[j],low[(j+1)%4],high[(j+1)%4],high[j],color);
    quad(name,...high,cap);
  }

  // Stone flags, individually laid in the narrow slab walk. A shallow fan at
  // the carriageway leads from the glass entrance to the pedestrian crossing.
  const paving='Losas y bordillo de l’Autonomia';
  const joint=.011,pavers=['#b6aea2','#c0b9ad','#c3bcaf','#bbb2a7','#b8b2a7'];
  for(let row=0;row<5;row++){
    const start=row%2 ? -14.77 : -14.30;
    for(let u=start,col=0;u<14.30;u+=.93,col++){
      const lo=Math.max(u,-14.30)+joint,hi=Math.min(u+.93,14.30)-joint;
      if(hi-lo<.08)continue;
      const v0=.065+row*.68;
      const vlo=Math.min(kerbWidth(lo)-.14,v0+.68)-joint;
      const vhi=Math.min(kerbWidth(hi)-.14,v0+.68)-joint;
      if(Math.min(vlo,vhi)<=v0+joint)continue;
      const lift=.177+.001*((row+col)%3);
      quad(paving,floorPoint(lo,v0+joint,lift),floorPoint(lo,vlo,lift),floorPoint(hi,vhi,lift),floorPoint(hi,v0+joint,lift),pavers[(3*row+col)%pavers.length]);
    }
  }
  for(let u=-14.30;u<14.30;u+=.86){
    const hi=Math.min(u+.853,14.30),wa=kerbWidth(u),wb=kerbWidth(hi);
    const opening=u > -2.6 && u < 1.45;
    const top=opening?.168:.181,face=opening?'#b4aa95':'#beaa6b';
    quad(paving,floorPoint(u,wa-.14,top),floorPoint(u,wa+.015,top),floorPoint(hi,wb+.015,top),floorPoint(hi,wb-.14,top),'#bdb3a2');
    quad(paving,floorPoint(u,wa+.015,top),floorPoint(u,wa+.025,.081),floorPoint(hi,wb+.025,.081),floorPoint(hi,wb+.015,top),face);
  }
  // The return along the north wall is wider. The joints follow the turn
  // along the wall rather than continuing through the road junction.
  for(let row=0;row<4;row++){
    const u0=14.34+row*.66, u1=u0+.644;
    for(let v=-16.72,col=0;v<-.02;v+=.96,col++){
      rectangle(paving,u0,u1,v,Math.min(v+.945,-.02),.176,pavers[(col+2*row)%pavers.length]);
    }
  }

  // Coordinates were traced on a 1,200 px IGN PNOA crop. Endpoints are stripe
  // centrelines; each crossing follows its own street direction and gradient.
  function crossing(id,start,end,step,count,widthPx) {
    const dx=end[0]-start[0],dy=end[1]-start[1],l=Math.hypot(dx,dy);
    const nx=-dy/l*widthPx/2,ny=dx/l*widthPx/2;
    const p=(a,b)=>{const q=orthophotoPoint(project,a,b);return [q.x,heightAt(q.x,q.z)+.112,q.z];};
    for(let j=0;j<count;j++){
      const x=start[0]+j*step[0],y=start[1]+j*step[1];
      const midX=x+dx/2,midY=y+dy/2;
      for(const [a,b,ex,ey] of [[x,y,midX,midY],[midX,midY,x+dx,y+dy]]){
        quad(id,p(a+nx,b+ny),p(ex+nx,ey+ny),p(ex-nx,ey-ny),p(a-nx,b-ny),j%3===0?'#d1cec0':'#dedbcf');
      }
    }
  }
  crossing('Paso de peatones frente a la puerta',[545,802],[552,775],[7.55,2.1],7,3.95);
  crossing('Paso de peatones hacia la Glorieta',[555,556],[582,564],[-2.25,6.48],6,3.75);
  crossing('Línea de detención de l’Autonomia',[551,756],[579,765],[0,0],1,2.5);

  // The rectangular planters and clipped trees flank the principal opening.
  // Both appear in the daylight frontage photograph as well as the night view.
  function planter(u,index) {
    const v=.60,foot=floorPoint(u,v,0)[1];
    const wood='#665341',pot='#b7a383',soil='#5e5343';
    upright('Jardineras del portal',foot,u,v,.67,.67,.18,.27,'#877968');
    upright('Jardineras del portal',foot,u,v,.74,.72,.26,.68,pot);
    upright('Jardineras del portal',foot,u,v,.77,.75,.66,.72,'#c7b497');
    upright('Jardineras del portal',foot,u,v,.66,.64,.72,.731,soil);
    upright('Jardineras del portal',foot,u,v,.081,.083,.73,1.30,wood);
    const leaves=['#657534','#657237','#788343','#57692f'];
    const r=.49,levels=[[-.42,.58],[-.22,.96],[.04,1],[.28,.82],[.39,.38]];
    const canopy='Bojes recortados';
    function vertex(level,segment) {
      const [y,scale]=levels[level],angle=(segment%10)*2*Math.PI/10+.18*level;
      const p=frame.point(u+Math.cos(angle)*r*scale,0,v+Math.sin(angle)*r*scale*.92);
      return [p.x,foot+1.57+y,p.z];
    }
    for(let j=0;j<levels.length-1;j++)for(let i=0;i<10;i++)
      quad(canopy,vertex(j,i),vertex(j,i+1),vertex(j+1,i+1),vertex(j+1,i),leaves[(i*3+j+index)%leaves.length]);
    for(const level of [0,levels.length-1]){
      const mid=frame.point(u,0,v),center=[mid.x,foot+1.57+levels[level][0],mid.z];
      for(let i=0;i<10;i++)triangle(canopy,vertex(level,i),vertex(level,i+1),center,leaves[2]);
    }
  }
  planter(-3.87,0);planter(3.87,1);

  // Back of the four-panel direction sign beside the north corner. The
  // inscriptions face away from the façade and are illegible in the source.
  const signU=15.81,signV=.24,foot=floorPoint(signU,signV,0)[1];
  upright('Señal direccional de la esquina',foot,signU,signV,.105,.115,.17,3.46,'#686d68');
  for(let j=0;j<4;j++){
    const bottom=2.04+j*.36;
    upright('Señal direccional de la esquina',foot,signU+.33,signV+.061,1.12,.071,bottom,bottom+.224,'#a9aca5','#c1c1b6');
  }

  for(const [name,values] of surfaces) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(values.positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(values.colors,3));
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name;mesh.receiveShadow=true;
    mesh.castShadow=/Jardineras|Bojes|Señal/.test(name);
    group.add(mesh);
  }
  return group;
}
