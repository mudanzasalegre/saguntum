import * as T from '../assets/vendor/three.core.js';

// The lower photograph in Almagro's Plate I resolves separate roadside
// blocks. The coloured oblique view and the 1977 orthophoto locate the run
// alongside the climb, but not each block. This is only the short run
// above the former museum, not a reconstruction of the entire barrier.
export const LEGACY_VIAL_BLOCKS=Object.freeze({
 positions:Object.freeze([
  [-60.40,-18.04,1.10,.58,.40],[-57.70,-22.00,1.13,.62,.44],
  [-54.57,-25.72,1.03,.59,.41],[-50.91,-29.41,1.24,.62,.45],
  [-47.82,-33.16,1.31,.65,.43],[-44.73,-36.92,1.26,.63,.46]
 ].map(Object.freeze)),
 references:Object.freeze(['Almagro, lámina I, 1979','AA-013_01','ICV 1977','Engramma 103, Malcovati 2013, lámina aérea']),
 surveyedPositions:false,surveyedLevels:false,physicalAccess:false
});

export function createLegacyVialBlocks(sheet,sampleWorld){
 const g=new T.Group();
 g.name='Antes de 1990 · bloques junto a la subida del antiguo museo';
 g.userData={historicalEra:'before-1990',visualOnly:true,layout:LEGACY_VIAL_BLOCKS};
 const p=[],col=[],tone=new T.Color();
 function tri(a,b,c,shade,index){
  p.push(...a,...b,...c);
  tone.set('#b2a488').multiplyScalar(shade*(.91+.045*(index%4)));
  for(let i=0;i<3;i++)col.push(tone.r,tone.g,tone.b);
 }
 function quad(a,b,c,d,shade,index){
  tri(a,b,c,shade,index);tri(a,c,d,shade,index);
 }
 const rows=LEGACY_VIAL_BLOCKS.positions;
 const sample=(x,z)=>{
  const w=sheet.localToWorld(new T.Vector3(x,0,z)),base=sampleWorld(w.x,w.z);
  return Number.isFinite(base)?sheet.worldToLocal(new T.Vector3(w.x,base,w.z)).y:NaN;
 };
 rows.forEach(([x,z,len,depth,height],index)=>{
  const a=rows[Math.max(0,index-1)],b=rows[Math.min(rows.length-1,index+1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],norm=Math.hypot(dx,dz),u=dx/norm,v=dz/norm;
  const e=.08+.015*(index%3),L=len/2,D=depth/2;
  const outline=[[-L+e,-D],[L-e,-D],[L,-D+e],[L,D-e],[L-e,D],[-L+e,D],[-L,D-e],[-L,-D+e]];
  const pt=([i,k],y,scale=1)=>[x+scale*(u*i-v*k),y,z+scale*(v*i+u*k)];
  const yy=sample(x,z);
  if(!Number.isFinite(yy))return;
  const bottom=outline.map(q=>{const [f,,h]=pt(q,0),base=sample(f,h);return pt(q,(Number.isFinite(base)?base:yy)-.10);});
  const shoulder=outline.map((q,i)=>pt(q,yy+height-.064+Math.sin(index+i*1.7)*.016));
  const top=outline.map((q,i)=>pt(q,yy+height+Math.sin(1.7+index+i*1.2)*.020,.89));
  for(let i=0;i<8;i++){
   const k=(i+1)%8;
   quad(bottom[i],shoulder[i],shoulder[k],bottom[k],.82+.055*((i+index)%4),index);
   quad(shoulder[i],top[i],top[k],shoulder[k],.95+.016*(i%3),index);
   tri([x,yy+height,z],top[k],top[i],1.02+.016*((i+index)%4),index);
  }
  g.userData['center'+index]=[x,yy,z];
 });
 if(!p.length)return g;
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3));geom.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
 const blocks=new T.Mesh(geom,mat);blocks.name='Bloques bajos del borde del vial · reconstrucción aproximada';
 blocks.castShadow=true;blocks.receiveShadow=true;g.add(blocks);return g;
}
