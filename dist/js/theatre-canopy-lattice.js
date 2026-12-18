// Duccio Malagamba's inside view: thin steel lattice following the long
// timber lines. This is the visual rhythm only, not a counted structural
// schedule, cross-section, load-bearing model or as-built survey.
export const THEATRE_CANOPY_LATTICE=Object.freeze({
 width:50.8, nominalDepthSpacing:.98, panels:20,
 lowerFromSlope:.54, upperFromSlope:.255, chord:.046, diagonal:.031,
 startInset:.395, endInset:.34,
 alignment:'longitudinal, parallel to the stage frontage',asBuilt:false
});
export function appendTheatreCanopyLattice(beam,roofBack,roofFront,roofTop,roofWidth=52.1) {
 const s=THEATRE_CANOPY_LATTICE,width=Math.min(s.width,roofWidth-1.3),min=-width/2,max=width/2;
 let rows=0,members=0;
 for(let z=roofBack+s.startInset;z<=roofFront-s.endInset;z+=s.nominalDepthSpacing){
  const upper=roofTop(z)-s.upperFromSlope,lower=roofTop(z)-s.lowerFromSlope;
  const emit=(a,y,b,h,w)=>{beam([a,y,z],[b,h,z],w);members++;};
  emit(min,upper,max,upper,s.chord);
  emit(min,lower,max,lower,s.chord);
  for(let i=0;i<s.panels;i++){
   const a=min+(max-min)*i/s.panels,b=min+(max-min)*(i+1)/s.panels;
   emit(a,i%2?upper:lower,b,i%2?lower:upper,s.diagonal);
  }
  rows++;
 }
 return {rows,members};
}

// In the oblique and frontal photos there are thin dark pairs in the direction
// of the slope. Spacing here follows the existing model bay rhythm, not an
// as-built count. The profile is nominal; no joints or anchors are inferred.
export const THEATRE_CANOPY_CROSSING=Object.freeze({
 startX:-25.5,lastX:25.6,bay:4.25,halfPair:.073,
 backInset:.16,frontInset:.09,offsetFromSlope:.465,width:.058,depth:.088,
 alignment:'downslope double metal profiles on the underside',asBuilt:false
});
export function appendTheatreCanopyCrossing(beam,roofBack,roofFront,roofTop,roofWidth=52.1) {
 const s=THEATRE_CANOPY_CROSSING,z0=roofBack+s.backInset,z1=roofFront-s.frontInset;
 let pairs=0,members=0;
 for(let x=s.startX;x<=s.lastX;x+=s.bay){
  if(Math.abs(x)+s.halfPair+s.width/2>=roofWidth/2)continue;
  for(const sign of [-1,1]){
   const at=x+sign*s.halfPair;
   beam([at,roofTop(z0)-s.offsetFromSlope,z0],[at,roofTop(z1)-s.offsetFromSlope,z1],s.width,s.depth);members++;
  }
  pairs++;
 }
 return {pairs,members};
}

// The pale front and the upper skin carry different tonal readings. Keep
// the four remaining faces exact; no new rib, thickness or displacement.
export function appendTheatreCanopyFront(THREE,batch,key,slab,transform){
  const front=slab.groups.find(g=>g.materialIndex===4),top=slab.groups.find(g=>g.materialIndex===2);
  const position=slab.getAttribute('position'),normal=slab.getAttribute('normal');
  const indices=Array.from(slab.index.array);
  const face=indices.slice(front.start,front.start+front.count),topFace=indices.slice(top.start,top.start+top.count);
  if(face.length!==6||face.some(i=>normal.getZ(i)!==1))throw new Error('Canopy front is not the +Z side');
  if(topFace.length!==6||topFace.some(i=>normal.getY(i)!==1))throw new Error('Canopy top is not the +Y side');
  const x0=Math.min(...face.map(i=>position.getX(i))),x1=Math.max(...face.map(i=>position.getX(i)));
  const y0=Math.min(...face.map(i=>position.getY(i))),y1=Math.max(...face.map(i=>position.getY(i)));
  const z=position.getZ(face[0]);
  slab.setIndex(indices.filter((_,i)=>!(i>=front.start&&i<front.start+front.count)&&!(i>=top.start&&i<top.start+top.count)));
  slab.clearGroups();
  batch.geometry(key,slab,transform);
  const limits=[y0,y0+(y1-y0)*.20,y0+(y1-y0)*.84,y1];
  for(let i=0;i<3;i++){
    const a=limits[i],b=limits[i+1],strip=new THREE.BufferGeometry();
    strip.setAttribute('position',new THREE.Float32BufferAttribute([
      x0,a,z,x1,a,z,x1,b,z,x0,a,z,x1,b,z,x0,b,z,
    ],3));
    strip.computeVertexNormals();
    batch.geometry(key,strip,transform,[.63,1.04,1.16][i]);
    strip.dispose();
  }
  // ICV's orthophoto shows weak light/dark variation parallel to the slope.
  // This is not a seam count or a mapping of the aerial photograph. The
  // strips remain exactly coplanar to the old upper face.
  const zz0=Math.min(...topFace.map(i=>position.getZ(i))),zz1=Math.max(...topFace.map(i=>position.getZ(i)));
  const topY=position.getY(topFace[0]),strips=34;
  for(let i=0;i<strips;i++){
    const a=THREE.MathUtils.lerp(x0,x1,i/strips),b=THREE.MathUtils.lerp(x0,x1,(i+1)/strips);
    const k=Math.sin(i*37.56+6.17)*43758.5463,r=k-Math.floor(k);
    const tint=.987+.022*Math.sin(i*.43)+.017*Math.cos(i*1.35)+.051*(r-.5);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute([
       a,topY,zz1,b,topY,zz1,b,topY,zz0,a,topY,zz1,b,topY,zz0,a,topY,zz0
    ],3));g.computeVertexNormals();
    batch.geometry(key,g,transform,tint);
    g.dispose();
  }
}
