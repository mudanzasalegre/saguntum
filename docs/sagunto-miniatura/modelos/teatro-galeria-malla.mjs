// Saguntum · visual study of the contemporary gallery, not georeferenced.
// The March 2026 photo documents stone, the net and two kinds of lighting.
// Local dimensions are illustrative; this model is not a route or a survey.
export const GALLERY_STUDY=Object.freeze({
 width:2.05,spring:1.75,length:6.60,meshInset:.065,meshRows:24,meshBays:39
});
export function createGalleryStudy(T,{net=true}={}){
 const D=GALLERY_STUDY,{width,spring,length}=D,r=width/2,g=new T.Group();
 const s=n=>{const x=Math.sin(47.713*n+1.723)*43758.5453;return x-Math.floor(x);};
 const material=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness});
 const stone=[0xa28b6e,0x927c62,0x8a755e,0xbca88d,0x796c59,0xab9a84].map(c=>material(c));
 const mortar=material(0x73604b),brick=material(0x846b51),floor=material(0x93806a);
 const lightMetal=material(0x817d6a,.50),wire=new T.LineBasicMaterial({color:0xe9e5d7,transparent:true,opacity:.76,depthWrite:false});
 const add=(geom,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geom,mat);m.position.set(x,y,z);g.add(m);return m;};
 const block=(w,h,l,x,y,z,mat)=>add(new T.BoxGeometry(w,h,l),mat,x,y,z);
 block(width+.27,.14,length,0,-.071,-length/2,floor);
 for(const sign of [-1,1]){
  block(.20,spring,length,sign*(r+.10),spring/2,-length/2,mortar);
  for(let row=0;row<8;row++){
   const h=spring/8,y=(row+.5)*h;
   for(let j=0;j<20;j++){
    const len=length/20,zz=(j+.5+((row%2)?.30:0))*len;
    if(zz>length-.09)continue;
    const k=j*19+row*79+(sign+1)*29,thick=.03+s(k)*.025;
    block(thick,h-.018,len-.020,sign*(r+thick*.28),y+(s(k+1)-.5)*.014,-zz,stone[Math.floor(s(k+2)*stone.length)]);
   }
  }
 }
 const shell=[],M=48;
 const across=(u,z,rad=r)=>[Math.cos(u)*rad,spring+Math.sin(u)*rad,z];
 const triangle=(a,b,c)=>{shell.push(...a,...b,...c)};
 for(let i=0;i<M;i++){
  const a=i*Math.PI/M,b=(i+1)*Math.PI/M;
  triangle(across(a,0),across(b,0),across(b,-length));
  triangle(across(a,0),across(b,-length),across(a,-length));
 }
 const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(shell,3));h.computeVertexNormals();
 brick.side=T.DoubleSide;add(h,brick);
 // Curved masonry joints are simple bands, not an inventory of stone or brick.
 const seams=[];
 for(let j=2;j<40;j++){const v=-j*length/40;for(let i=0;i<34;i++)seams.push(...across(i*Math.PI/34,v,r-.005),...across((i+1)*Math.PI/34,v,r-.005));}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(seams,3));
 g.add(new T.LineSegments(sg,new T.LineBasicMaterial({color:0x575041,transparent:true,opacity:.52})));
 if(net){
  const vertices=[];
  const point=(i,j)=>{const a=Math.PI*i/D.meshRows,z=-.13-(length-.27)*j/D.meshBays;
   const dr=D.meshInset+.041*Math.sin(a)*(.34+.66*Math.sin(j*Math.PI/8)**2);
   return across(a,z,r-dr);
  };
  for(let i=0;i<=D.meshRows;i++)for(let j=0;j<=D.meshBays;j++){
   if(i<D.meshRows)vertices.push(...point(i,j),...point(i+1,j));
   if(j<D.meshBays)vertices.push(...point(i,j),...point(i,j+1));
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.add(new T.LineSegments(geo,wire));
 }
 // Photographed contrast: high warm sources and cool light by one side wall.
 for(const z of [-1.34,-4.18]){
  add(new T.SphereGeometry(.062,16,10),new T.MeshBasicMaterial({color:0xffd57f}),0,spring+r-.085,z);
  const lamp=new T.PointLight(0xffb875,8,7.2,1.43);lamp.position.set(0,spring+r-.14,z+.025);g.add(lamp);
 }
 block(.061,.098,.47,-r+.033,spring+.02,-.88,lightMetal);
 block(.017,.077,.41,-r+.068,spring+.006,-.88,new T.MeshBasicMaterial({color:0xe5f2ff}));
 const cool=new T.PointLight(0xd0eaff,4.7,6,1.65);cool.position.set(-r+.17,spring-.09,-.86);g.add(cool);
 return g;
}
