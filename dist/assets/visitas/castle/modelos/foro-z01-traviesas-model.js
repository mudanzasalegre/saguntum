// Saguntum · Reading model of RACONS Z.01, EP.03 (not georeferenced).
// The viewpoint unfolds a short representative section around a landing.
// It does not encode the overall stair count or the local registration datum.
export const Z01_DETAIL=Object.freeze({
  rise:.16, going:.30, pineSection:.20, pineHeight:.16, overlap:.10,
  guardHeight:1, landingLength:1.205, illustratedWidth:1.5, stepsPerSide:5,
  georeferenced:false, walkable:false
});

export function modelZ01StairDetail(T) {
  const d=Z01_DETAIL,g=new T.Group();g.name='RACONS Z01 · detalle de proyecto';
  g.userData={...d};
  const paint=new T.MeshStandardMaterial({color:'#823e34',roughness:.72,metalness:.18});
  const rock=new T.MeshStandardMaterial({color:'#ae9b7f',roughness:1});
  const rocks=[.84,.93,1.08,.96,1.14,.91,.98].map(t=>{const m=rock.clone();m.color.multiplyScalar(t);return m;});
  const cut=new T.MeshStandardMaterial({color:'#6e6253',roughness:1});
  function pineTexture() {
    const n=128,a=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=4*(y*n+x),s=4*Math.sin(y*.78+Math.sin(x*.021))+
        8*Math.sin(y*.16+.14*Math.sin(x*.030))+2*Math.sin(x*11+y*17);
      a.set([132+s,115+s,89+s,255],i);
    }
    const t=new T.DataTexture(a,n,n,T.RGBAFormat);
    t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
  }
  const pine=new T.MeshStandardMaterial({map:pineTexture(),color:'#c6b69b',roughness:.97});
  // The photographs distinguish lighter tread faces and darker fronts.
  // This palette helps read the timber; it does not identify a treatment,
  // the age of individual sleepers or colour measured on site.
  const planks=[.93,1.03,1.11,1.06,.94].map((t,i)=>{
    const face=pine.clone(),top=pine.clone();
    face.color.multiplyScalar(t*(i===0?.81:.91));
    top.color.set('#d0c4ae').multiplyScalar(t);
    return [face,face,top,face,face,face];
  });
  let stepParts=0;
  function box(name,mat,x,y,z,w,h,b) {
    const m=new T.Mesh(new T.BoxGeometry(w,h,b),mat);
    m.name=name;m.position.set(x,y,z);g.add(m);return m;
  }
  function beam(name,mat,a,b,h,w) {
    const t=new T.Vector3(...a),s=new T.Vector3(...b),v=s.clone().sub(t),mid=t.add(s).multiplyScalar(.5);
    const m=box(name,mat,mid.x,mid.y,mid.z,v.length(),h,w);
    m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());
    return m;
  }
  const span=d.stepsPerSide*d.going;
  const skirting=(x,l,top)=>{
    box('corte esquemático del terreno',cut,x,top-.49,-.035,l,.30,d.illustratedWidth-.072);
    box('apoyo de mampostería y cal',rock,x,top-.29,0,l,.30,d.illustratedWidth-.018);
    // Small restrained blocks at the exposed cut only; not an inferred footing survey.
    for(let i=0;i<Math.max(1,Math.floor(l/.14));i++){
      const n=Math.max(1,Math.floor(l/.14)),p=l/n;
      for(let j=0;j<2;j++)box('fábrica del apoyo',rocks[(i*3+j*2)%7],x-l/2+(i+.50)*p,
       top-.23-j*.105,d.illustratedWidth*.5-.008,p*.96,.094,.035+(i%3)*.008);
    }
  };
  function step(x,y,i){
    skirting(x+d.going*.5,d.going,y);
    // The rear sleeper is lower where the next tread overlaps it in plan.
    box('traviesa delantera',planks[i%5],x+.5*d.pineSection,y-.5*d.pineHeight,0,d.pineSection,d.pineHeight,d.illustratedWidth);
    box('traviesa trasera',planks[(i+2)%5],x+1.5*d.pineSection,y-.5*d.pineHeight,0,d.pineSection,d.pineHeight,d.illustratedWidth-.014);
    stepParts+=2;
  }
  for(let i=0;i<d.stepsPerSide;i++)step(i*d.going,(i+1)*d.rise,i);
  const flat=(d.stepsPerSide+1)*d.rise,u=span+d.landingLength;
  skirting(span+.5*d.landingLength,d.landingLength,flat);
  const n=6,p=d.landingLength/n;
  for(let i=0;i<n;i++)box('traviesa de descansillo',planks[(i+1)%5],span+(i+.5)*p,flat-.08,0,p-.004,.16,d.illustratedWidth);
  for(let i=0;i<d.stepsPerSide;i++)step(u+i*d.going,flat+(i+1)*d.rise,i+5);

  const edge=-d.illustratedWidth*.5+.035;
  function barrier(x0,x1,y0,y1,sloped){
    const c=sloped?'tipo 4 · tramo inclinado':'tipo 3 · descansillo';
    const rail=(h,w,tag)=>beam(c+' · '+tag,paint,[x0,y0+h,edge],[x1,y1+h,edge],w,w*.92);
    rail(1,.039,'remate alto');rail(.059,.025,'perfil inferior');
    if(sloped)rail(.79,.029,'segundo pasamanos');
    const k=Math.round((x1-x0)/.108);
    for(let i=0;i<=k;i++){
      const t=i/k,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
      box(c+' · barrote',paint,x,y+.53,edge,.015,.94,.015);
    }
    for(const [x,y] of [[x0,y0],[x1,y1]]) {
      box(c+' · poste',paint,x,y+.50,edge,.04,1,.04);
      box(c+' · placa de base',paint,x,y+.009,edge,.088,.016,.072);
    }
  }
  barrier(.02,span,.16,flat,true);
  barrier(span,u,flat,flat,false);
  barrier(u,u+span,flat,flat+d.stepsPerSide*d.rise,true);
  g.userData.pineSleepers=stepParts;
  return g;
}
