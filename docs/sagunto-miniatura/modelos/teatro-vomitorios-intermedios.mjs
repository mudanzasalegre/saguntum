// Documentary view of the pair near the central axis in Almagro's section C.
// y is relative to each portal sill. Depths are diagrammatic: not a tunnel,
// georeferenced entrance, or supply of physical access information.
export const PORTALS = Object.freeze([
 {side:'izquierda del dibujo',xOnSection:-4.45,clear:.79,head:2.06,drop:2.12,toe:1.20,swing:.38,stepCount:8,run:3.24},
 {side:'derecha del dibujo',xOnSection:4.81,clear:.94,head:2.10,drop:1.73,toe:1.43,swing:-.39,stepCount:7,run:3.04}
].map(Object.freeze));

export function makeVomitorium(T,s){
 const root=new T.Group();
 root.name='Boca documentada en sección C · '+s.side;
 const pier=new T.MeshStandardMaterial({color:0xb39f83,roughness:.96});
 const paving=new T.MeshStandardMaterial({color:0xb1a797,roughness:.96});
 const dark=new T.MeshStandardMaterial({color:0x51483c,roughness:.96});
 const wedges=new T.MeshStandardMaterial({color:0xc2b098,roughness:.96,vertexColors:true,side:T.DoubleSide});
 const frame=new T.Group(),stair=new T.Group();
 frame.name='Boca abovedada y muretes';stair.name='Escalones documentados en el alzado';
 root.add(frame,stair);
 const r=s.clear/2,beam=.27,depth=.61;
 const spring=s.head-.40;
 const g=new T.Shape();
 g.moveTo(-1.22,-.16);g.lineTo(-r,-.16);g.lineTo(-r,spring);
 for(let i=1;i<=16;i++){const a=Math.PI-i*Math.PI/16;g.lineTo(Math.cos(a)*r,spring+Math.sin(a)*(s.head-spring));}
 g.lineTo(r,-.16);g.lineTo(1.22,-.16);g.lineTo(1.22,s.head+.34);g.lineTo(-1.22,s.head+.34);g.closePath();
 const arch=new T.Mesh(new T.ExtrudeGeometry(g,{depth,bevelEnabled:false}),pier);
 arch.name='Marco exterior de lectura; no reproduce el muro completo';frame.add(arch);
 const back=new T.Mesh(new T.PlaneGeometry(s.clear+.32,s.head+.22),dark);
 back.position.set(0,s.head/2,.67);back.rotateY(Math.PI);frame.add(back);
 const pieces=[],colors=[];
 const v=(ang,outer,z)=>[(r+(outer?beam:0))*Math.cos(ang),spring+(s.head-spring+(outer?beam:0))*Math.sin(ang),z];
 for(let i=0;i<9;i++){
   const a=Math.PI*i/9+.008,b=Math.PI*(i+1)/9-.008;
   const shade=.90+.11*(i*7%5)/5;
   for(let j=0;j<3;j++){
    const u=a+(b-a)*j/3,t=a+(b-a)*(j+1)/3,d=-.034+i%3*.008;
    pieces.push(...v(u,false,d),...v(t,true,d),...v(t,false,d),...v(u,false,d),...v(u,true,d),...v(t,true,d));
    for(let k=0;k<6;k++)colors.push(shade,shade,shade);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pieces,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 frame.add(new T.Mesh(geo,wedges));
 const shape=(key,x0,x1,z0,z1,u0,u1,h0,h1,mat,group) => {
  const pos=[],q=(x,y,z)=>[x,y,z],a=q(x0-u0,h0,z0),b=q(x0+u0,h0,z0),c=q(x1+u1,h0,z1),d=q(x1-u1,h0,z1);
  const A=q(x0-u0,h1,z0),B=q(x0+u0,h1,z0),C=q(x1+u1,h1,z1),D=q(x1-u1,h1,z1);
  const add=(a,b,c,d)=>pos.push(...a,...b,...c,...a,...c,...d);
  add(A,B,C,D);add(a,b,B,A);add(b,c,C,B);add(c,d,D,C);add(d,a,A,D);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat);mesh.material.side=T.DoubleSide;mesh.name=key;group.add(mesh);
 };
 // The cheek-walls spread in the projection. Longitudinal spacing is an
 // interpretation and deliberately stops at the back plate of the arch.
 for(let i=0;i<s.stepCount;i++){
   const f0=i/s.stepCount,f1=(i+1)/s.stepCount;
   const z0=-s.run*f0,z1=-s.run*f1,x0=s.swing*f0,x1=s.swing*f1;
   const w0=r+.5*(s.toe-s.clear)*f0,w1=r+.5*(s.toe-s.clear)*f1;
   const y=-s.drop*f0,next=-s.drop*f1;
   shape('Peldaño '+(i+1),x0,x1,z0,z1,w0,w1,next-.045,y,paving,stair);
   for(const side of [-1,1]){
    const a=side*(w0+.13),b=side*(w1+.13);
    const top=.24+.05*Math.sin((i+1)*1.78)+.04*Math.cos(i*.77);
    shape('Murete '+side+' · '+(i+1),x0+a,x1+b,z0-.010,z1+.010,.13,.13,next-.025,y+top,pier,frame);
   }
 }
 root.userData={historicalEra:'before-1990',physicalAccess:false,georeferenced:false,source:'Almagro, sección C (1979), PDF 24–25'};
 return {root,frame,stair};
}
