// Saguntum · visual study of the contemporary gallery, not georeferenced.
// The March 2026 photo documents stone, the net and two kinds of lighting.
// Local dimensions are illustrative; this model is not a route or a survey.
export const GALLERY_STUDY=Object.freeze({
 width:2.05,spring:1.75,length:6.60,meshInset:.065,meshRows:24,meshBays:39
});
export function createGalleryStudy(T,{net=true,opening=false}={}){
 const D=GALLERY_STUDY,{width,spring,length}=D,r=width/2,g=new T.Group();
 const s=n=>{const x=Math.sin(47.713*n+1.723)*43758.5453;return x-Math.floor(x);};
 const material=(color,roughness=.91)=>new T.MeshStandardMaterial({color,roughness});
 // For the live study only: locally generated stone grain softens the
 // regular blocks of the earlier plate. No photographic pixels are used.
 function grain(){
  const n=128,bytes=new Uint8Array(n*n*4);
  const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
  function tone(x,y,steps){
   const u=x*steps/n,v=y*steps/n,i=Math.floor(u),j=Math.floor(v),t=ease(u-i),f=ease(v-j);
   const r=(a,b)=>s((a%steps)+(b%steps)*steps+steps*257);
   return lerp(lerp(r(i,j),r(i+1,j),t),lerp(r(i,j+1),r(i+1,j+1),t),f);
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=y*n+x,grain=s(k*7+19)-.5,pit=s(k*13+2);
   const v=Math.max(0,Math.min(255,212+38*(tone(x,y,5)-.5)+31*(tone(x,y,19)-.5)+24*grain-(pit<.035?22:0)));
   bytes[k*4]=v;bytes[k*4+1]=v;bytes[k*4+2]=v;bytes[k*4+3]=255;
  }
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
 }
 const bump=opening?grain():null;
 const colours=opening?[[0x938b7f,0x827d73,0x9b9589,0xa9a294,0x777871,0x99978c],
                        [0xa6a39c,0x8a9090,0x9e9d96,0xb9b5ab,0x989692,0xaeb1a9]]
                       :[[0xa28b6e,0x927c62,0x8a755e,0xbca88d,0x796c59,0xab9a84]];
 const stone=colours.map(p=>p.map(c=>new T.MeshStandardMaterial({color:c,roughness:.92,map:bump,bumpMap:bump,bumpScale:opening?.012:0})));
 const mortar=material(opening?0x767671:0x73604b),brick=material(opening?0x867b6e:0x846b51),floor=material(opening?0x8b877d:0x93806a);
 if(opening){brick.map=bump;brick.bumpMap=bump;brick.bumpScale=.012;}
 const lightMetal=material(0x817d6a,.50),wire=new T.LineBasicMaterial({color:0xe9e5d7,transparent:true,opacity:.76,depthWrite:false});
 const add=(geom,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geom,mat);m.position.set(x,y,z);g.add(m);return m;};
 const block=(w,h,l,x,y,z,mat)=>add(new T.BoxGeometry(w,h,l),mat,x,y,z);
 block(width+.27,.14,length,0,-.071,-length/2,floor);
 // A bright arch appears at right in the March 2026 photo. Its obscured
 // lower limit is interpretative; this is not a new mapped passage.
 const az=-4.80,aw=.28,ay=.58,as=1.43,lo=az-aw,hi=az+aw;
 const rect=(low,high,y0,y1,mat)=>{if(y1>y0&&high>low)block(.20,y1-y0,high-low,r+.10,(y0+y1)/2,(low+high)/2,mat);};
 for(const sign of [-1,1]){
  const hasOpening=opening&&sign===1,palette=stone[hasOpening?1:0];
  if(!hasOpening)block(.20,spring,length,sign*(r+.10),spring/2,-length/2,mortar);
  else{
   rect(-length,lo,0,spring,mortar);rect(hi,0,0,spring,mortar);
   rect(lo,hi,0,ay,mortar);
   const rim=new T.Shape();rim.moveTo(lo,spring);rim.lineTo(lo,as);rim.absarc(az,as,aw,Math.PI,0,true);rim.lineTo(hi,spring);rim.closePath();
   const over=add(new T.ExtrudeGeometry(rim,{depth:.20,bevelEnabled:false,curveSegments:26}),brick,r+.20);
   over.rotation.y=-Math.PI/2;
   for(const z of [lo-.018,hi+.018])block(.225,as-ay,.030,r+.080,(as+ay)/2,z,stone[1][4]);
   block(.025,1.22,.84,r+.28,ay+.59,az,new T.MeshBasicMaterial({color:0xb9c3c6,side:T.DoubleSide}));
   const patch=new T.PointLight(0xddedf5,3.8,4,1.6);patch.position.set(r-.12,1.25,az);g.add(patch);
  }
  for(let row=0;row<8;row++){
   const h=spring/8,y=(row+.5)*h;
   for(let j=0;j<20;j++){
    const len=length/20,zz=(j+.5+((row%2)?.30:0))*len;
    if(zz>length-.09)continue;
    const k=j*19+row*79+(sign+1)*29,thick=.03+s(k)*.025;
    const min=-zz-(len-.020)/2,max=-zz+(len-.020)/2;
    if(!hasOpening||y+h*.5<=ay||y-h*.5>=as+aw||max<=lo||min>=hi){
     block(thick,h-.018,len-.020,sign*(r+thick*.28),y+(s(k+1)-.5)*.014,-zz,palette[Math.floor(s(k+2)*palette.length)]);continue;
    }
    const spans=[[min,Math.min(max,lo)],[Math.max(min,hi),max]];
    for(const [a,b] of spans)if(b-a>.012)block(thick,h-.018,b-a,sign*(r+thick*.28),y+(s(k+1)-.5)*.014,(a+b)/2,palette[Math.floor(s(k+2)*palette.length)]);
   }
  }
 }
 const shell=[],uv=[],M=48;
 const across=(u,z,rad=r)=>[Math.cos(u)*rad,spring+Math.sin(u)*rad,z];
 const triangle=(a,b,c)=>{
  shell.push(...a,...b,...c);
  if(opening)for(const p of [a,b,c])uv.push(Math.atan2(p[1]-spring,p[0])*2.4,-p[2]*2.05);
 };
 for(let i=0;i<M;i++){
  const a=i*Math.PI/M,b=(i+1)*Math.PI/M;
  triangle(across(a,0),across(b,0),across(b,-length));
  triangle(across(a,0),across(b,-length),across(a,-length));
 }
 const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(shell,3));h.computeVertexNormals();
 if(opening)h.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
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
  const mesh=new T.LineSegments(geo,wire);mesh.name='Red de protección';mesh.userData.role='safety-net-study';g.add(mesh);
 }
 // Photographed contrast: high warm sources and cool light by one side wall.
 for(const z of [-1.34,-4.18]){
  add(new T.SphereGeometry(.062,16,10),new T.MeshBasicMaterial({color:0xffd57f}),0,spring+r-.085,z);
  const lamp=new T.PointLight(0xffb875,8,7.2,1.43);lamp.position.set(0,spring+r-.14,z+.025);g.add(lamp);
 }
 block(.061,.098,.47,-r+.033,spring+.02,-.88,lightMetal);
 block(.017,.077,.41,-r+.068,spring+.006,-.88,new T.MeshBasicMaterial({color:0xe5f2ff}));
 const cool=new T.PointLight(0xd0eaff,4.7,6,1.65);cool.position.set(-r+.17,spring-.09,-.86);g.add(cool);
 g.userData={year:2026,georeferenced:false,navigable:false,openingInterpretation:Boolean(opening)};
 return g;
}
