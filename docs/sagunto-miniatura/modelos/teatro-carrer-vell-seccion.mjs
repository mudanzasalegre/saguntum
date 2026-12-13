// Explanatory sectional specimen. RACONS EP.08, CC' and CO.01 type 5.
// Local coordinates only; never use as a terrain profile or drawing of the existing road.
export const SECTION = Object.freeze({length:3,wallApprox:.30,rodHeight:.80,totalApprox:1.10,
  rodDiameter:.012,pitch:.10,mountEvery:1.50,lowerPlateClearance:.08,
  steelPlateWidth:.05,steelPlateThickness:.01,redRunoff:.45,graniteRunoff:.30});
export function createCarrerVellSection(THREE){
  const g=new THREE.Group(),d=SECTION,L=d.length;
  const mats=Object.fromEntries(Object.entries({wall:'#aaa38b',coping:'#d4c9ae',steel:'#545650',
    red:'#a46547',redJoint:'#804f39',granite:'#b9b9b0',graniteJoint:'#898e87',tarmac:'#61635d',
    aggregate:'#8b8274'}).map(([k,color])=>[k,new THREE.MeshStandardMaterial({color,roughness:.88,metalness:k==='steel'?.28:0})]));
  const box=(name,k,x0,x1,y0,y1,z0,z1)=>{
    const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mats[k]);
    m.name=name;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);g.add(m);return m;
  };
  const path=[];
  for(const [x,y] of [[-.16,-.18],[.16,-.18],[.16,.258],[.152,.282],[.127,.3],[-.127,.3],[-.152,.282],[-.16,.258]])path.push(new THREE.Vector2(x,y));
  const shape=new THREE.Shape(path);shape.closePath();
  const wall=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:L,bevelEnabled:false}),[mats.wall,mats.coping]);
  wall.name='Muret existent, perfil aproximat';g.add(wall);
  const W=d.wallApprox,H=W+d.rodHeight;
  for(const yy of [H-d.steelPlateThickness,W+d.lowerPlateClearance]){
    box('Pletina 50 × 10 mm','steel',-.025,.025,yy,yy+.01,0,L);
  }
  for(const z of [.05,1.50,2.95]) {
    box('Muntant 50 × 10 mm','steel',-.025,.025,W+.01,H,z-.005,z+.005);
    box('Xapa de base representada','steel',-.057,.057,W,W+.01,z-.052,z+.052);
  }
  for(let i=1;i<30;i++){
    const zz=i*d.pitch;if(Math.abs(zz-1.50)<.00001)continue;
    const r=d.rodDiameter/2,y0=W+d.lowerPlateClearance+.01,y1=H-.01;
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,y1-y0,10),mats.steel);
    m.name='Barra Ø12 mm';m.position.set(0,(y0+y1)/2,zz);g.add(m);
  }
  // The slot deliberately omits the intermediate, unscaled width of the road.
  const strip=(name,k,j,x0,width)=>{
    const x1=x0+width;
    box(name+' · junts',j,x0,x1,-.105,0,0,L);
    for(let i=0;i<9;i++)box(name,k,x0+.002,x1-.002,-.016,.005,i*L/9+.008,(i+1)*L/9-.008);
  };
  strip('Rigola de rodeno','red','redJoint',.16,d.redRunoff);
  strip('Rigola de granit','granite','graniteJoint',3.01,d.graniteRunoff);
  for(const [a,b] of [[.61,1.52],[2.12,3.01]]){
    box('Asfalt regularitzat','tarmac',a,b,-.07,0,0,L);
    box('Secció visual, no estrat mesurat','aggregate',a,b,-.18,-.07,0,L);
  }
  g.userData={...d,kind:'documentary-section',georeferenced:false,physicalAccess:false};
  return g;
}
