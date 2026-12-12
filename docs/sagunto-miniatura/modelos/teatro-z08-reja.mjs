// Reja del vano alto oeste, comparación documental 2020–2023.
// Dimensiones de encaje tomadas de la maqueta, no de un levantamiento de la reja.
// No se importa en las escenas ni se usa para navegación o colisiones.
export const FIT = Object.freeze({ half: 1.04, spring: 1.57, rise: .89 });

export function buildWestGrille(T) {
  const { half, spring, rise } = FIT;
  const root = new T.Group();
  root.name = 'Reja documentada antes de las obras de accesos';
  const frame = new T.Group(), fan = new T.Group(), lattice = new T.Group();
  frame.name = 'Marco y dos hojas'; fan.name = 'Abanico y aros'; lattice.name = 'Paños de rombos';
  root.add(frame, fan, lattice);
  const iron = new T.MeshStandardMaterial({color:0x313a38, roughness:.74, metalness:.3});
  const thin = new T.MeshStandardMaterial({color:0x414a46, roughness:.78, metalness:.25});
  const stone = new T.MeshStandardMaterial({color:0xb5a897, roughness:.98});
  const stoneDark = new T.MeshStandardMaterial({color:0x998e7c, roughness:.97});
  const geom = new T.CylinderGeometry(1,1,1,7,1);
  const axis = new T.Vector3(0,1,0);

  const bar = (group, a, b, r, mat=iron) => {
    const p = new T.Vector3(...a), q = new T.Vector3(...b);
    const d = q.clone().sub(p);
    if(d.lengthSq()<1e-8) return;
    const tube = new T.Mesh(geom, mat);
    tube.position.copy(p).lerp(q,.5);
    tube.scale.set(r,d.length(),r);
    tube.quaternion.setFromUnitVectors(axis,d.normalize());
    group.add(tube);
  };
  const beam = (group, x,y,z,w,h,d,material) => {
    const m = new T.Mesh(new T.BoxGeometry(w,h,d),material);
    m.position.set(x,y,z); group.add(m);
  };
  const open = half-.065, y0=.06, y1=spring-.025;
  for(const s of [-1,1]) {
    beam(frame,s*(open+.018),spring/2,0,.045,spring,.05,iron);
    beam(frame,s*.028,(y0+y1)/2,.008,.035,y1-y0,.042,iron);
    beam(frame,s*(open+.045)/2,y0,0,open-.035,.039,.037,iron);
    // Each lattice ends at the edge of its own leaf, not in the hinge gap.
    const lo=s<0?-open:.046, hi=s<0?-.046:open;
    for(const dir of [-1,1]) for(let y=-1.05;y<2.82;y+=.112) {
      // Parameter in absolute distance from the left edge of this leaf.
      const r0=dir>0?(y0+.02-y):(y-y1+.02);
      const r1=dir>0?(y1-.02-y):(y-y0-.02);
      const u0=Math.max(0,r0), u1=Math.min(hi-lo,r1);
      if(u1-u0>.012) bar(lattice,[lo+u0,y+dir*u0,s*.01],[lo+u1,y+dir*u1,s*.01],.006,thin);
    }
  }
  beam(frame,0,spring,0,open*2,.054,.042,iron);

  const ringPoint=(a,scale,z)=>[open*scale*Math.cos(a),spring+(rise-.051)*scale*Math.sin(a),z];
  for(const [scale,r,segments,z] of [[1,.023,42,0],[.57,.013,32,.006],[.33,.012,25,.01]]) {
    for(let i=0;i<segments;i++) bar(fan,ringPoint(Math.PI*i/segments,scale,z),ringPoint(Math.PI*(i+1)/segments,scale,z),r);
  }
  for(let i=1;i<16;i++) bar(fan,[0,spring,.006],ringPoint(Math.PI*i/16,1,.006),.0085);

  // Neutral framing to clarify the fit, not a reconstruction of stone-by-stone masonry.
  const context=new T.Group();
  context.name='Arco de encaje, volumen neutro';
  for(const s of [-1,1]) for(let i=0;i<5;i++) {
    beam(context,s*(half+.13+(i%2?.02:0)),.154+i*.313,0,.32+(i%2?.04:0),.309,.39,i%3?stone:stoneDark);
  }
  for(let i=0;i<15;i++) {
    const shape=new T.Shape(), a=Math.PI*(i+.034)/15, b=Math.PI*(i+.966)/15;
    for(let j=0;j<=4;j++){
      const t=a+(b-a)*j/4,x=half*Math.cos(t),y=spring+rise*Math.sin(t);
      if(j===0)shape.moveTo(x,y); else shape.lineTo(x,y);
    }
    for(let j=4;j>=0;j--){
      const t=a+(b-a)*j/4;
      shape.lineTo((half+.25)*Math.cos(t),spring+(rise+.25)*Math.sin(t));
    }
    shape.closePath();
    const m=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:false}),i%4?stone:stoneDark);
    m.position.z=-.19; context.add(m);
  }
  root.add(context);
  return {root, frame, fan, lattice, context};
}
