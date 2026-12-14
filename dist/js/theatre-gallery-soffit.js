// The underside of the high gallery is jointed across its depth. The dark
// lines are visible in Domus 756 (Jan 1994, oblique photo from the stage).
// Keep the signed deck envelope and its testable top, fascia and sides.
export const HIGH_GALLERY_DECK=Object.freeze({x:0,y:8.17,z:-16.95,w:44.4,h:.26,d:2.3});
const add=(a,p,q,r,s)=>a.push(...p,...q,...r,...p,...r,...s);

// The fascia facing the cavea reads lighter than the side returns and
// the jointed underside (Malagamba DM-019; Balaguer, archive photograph).
// Keep the box faces exactly where they are: only assign a different finish
// to the two triangles we already render at local +Z.
export function appendHighGallerySoffit(T,batch,key,fasciaKey) {
  const {x,y,z,w,h,d}=HIGH_GALLERY_DECK;
  const g=new T.BoxGeometry(1,1,1),idx=Array.from(g.index.array);
  const normal=g.getAttribute('normal');
  const faceIndices=(axis,value)=>{
    const groups=g.groups.filter(o=>idx.slice(o.start,o.start+o.count).every(i=>normal[axis](i)===value));
    if(groups.length!==1||groups[0].count!==6)throw new Error('High gallery: expected a box face');
    const {start,count}=groups[0];return idx.slice(start,start+count);
  };
  const soffit=faceIndices('getY',-1),fascia=faceIndices('getZ',1);
  const omitted=new Set([...soffit,...fascia]),front=g.clone(),matrix=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z);
  g.setIndex(idx.filter(i=>!omitted.has(i)));g.clearGroups();
  front.setIndex(fascia);front.clearGroups();
  batch.geometry(key,g,matrix);
  batch.geometry(fasciaKey,front,matrix,.92);
  g.dispose();front.dispose();

  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,low=y-h/2,inside=z0+.08,lip=z1-.075;
  const base=[],bevel=[],slot=[];
  const face=(out,a,b,c,e,Y=low)=>add(out,[a,Y,c],[b,Y,c],[b,Y,e],[a,Y,e]);
  face(base,x0,x1,z0,inside);
  face(base,x0,x1,lip,z1);
  let edge=x0;
  // The repeated marks describe the observed finish, not a counted survey
  // or an assumption about the composition of the deck behind the face.
  for(let i=1;i<27;i++){
    const c=x0+i*w/27+Math.sin(i*1.72)*.045,half=.017;
    const a=c-half,b=c+half,A=c-half*.55,B=c+half*.55,top=low+.010;
    face(base,edge,a,inside,lip);
    face(slot,A,B,inside+.007,lip-.007,top);
    add(bevel,[a,low,inside],[A,top,inside+.007],[A,top,lip-.007],[a,low,lip]);
    add(bevel,[B,top,inside+.007],[b,low,inside],[b,low,lip],[B,top,lip-.007]);
    add(bevel,[a,low,inside],[b,low,inside],[B,top,inside+.007],[A,top,inside+.007]);
    add(bevel,[A,top,lip-.007],[B,top,lip-.007],[b,low,lip],[a,low,lip]);
    edge=b;
  }
  face(base,edge,x1,inside,lip);
  batch.raw(key,base,1);
  batch.raw(key,bevel,.84);
  batch.raw(key,slot,.62);
}
