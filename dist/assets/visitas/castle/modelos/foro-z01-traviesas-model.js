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

// Reading of the junction in the January 2026 downhill photograph.
// Separate from the project detail and the geographic model. Neither the
// number of old steps nor their extent/levels are asserted.
export function modelZ01StoneTimberJunction(T){
 const g=new T.Group();g.name='RACONS · encuentro fotografiado en enero';
 g.userData={georeferenced:false,walkable:false,illustrative:true,reference:'Ayuntamiento enero 2026, c3pb IMG_6394; ATG, enero 2026'};
 function grain(wood=false){
  const n=128,data=new Uint8Array(n*n*4);
  const hash=(x,y)=>{const a=Math.sin(x*127.1+y*311.7+17.1)*43758.31;return a-Math.floor(a);};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,r=hash(x,y),f=hash(Math.floor(x/4),Math.floor(y/4));
   const range=wood?14*Math.sin((u*25+.17*Math.sin(v*18))*6.283)+5*Math.sin(u*253+v*.8):
    8*Math.sin(u*14+v*9)*Math.cos(v*20+u*5)+9*(f-.5);
   const p=(y*n+x)*4,c=219+(r-.5)*(wood?21:34)+range;
   data.set([c,c-(wood?2:1),c-(wood?5:1),255],p);
  }
  const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
 }
 const timberMap=grain(true),stoneMap=grain();
 const mat=(color,map=null)=>new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:.012,roughness:.985});
 const timber=['#a39c90','#b2aa9b','#9e9690','#ada292','#a9a197'].map(c=>mat(c,timberMap));
 const stone=['#aca9a3','#a09e99','#b3ae9f','#969ca1','#a18679','#b9b1a1','#9fa2a2'].map(c=>mat(c,stoneMap));
 const lime=mat('#c5baa4',stoneMap),strata=mat('#7e6e57',stoneMap),soil=mat('#797457',stoneMap),green=mat('#757952');
 const rail=new T.MeshStandardMaterial({color:'#753e36',roughness:.71,metalness:.18});
 const seed=(a,b)=>{const q=Math.sin(a*83.87+b*179.13)*43582.13;return q-Math.floor(q);};
 function box(name,m,w,h,d,x,y,z){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);g.add(o);return o;
 }
 function railEdge(a,b,baseA,baseB){
  for(const height of [.09,.91]){
   const p=new T.Vector3(a[0],baseA+height,a[1]),q=new T.Vector3(b[0],baseB+height,b[1]),v=q.clone().sub(p),c=p.clone().add(q).multiplyScalar(.5);
   const o=box('perfil de acero',rail,v.length(),.028,.027,c.x,c.y,c.z);
   o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());
  }
  for(let i=0;i<13;i++){
   const k=i/12;
   box('barrote',rail,i===0||i===12?.032:.014,.92,i===0||i===12?.034:.014,
    T.MathUtils.lerp(a[0],b[0],k),T.MathUtils.lerp(baseA,baseB,k)+.46,T.MathUtils.lerp(a[1],b[1],k));
  }
 }
 function stoneBlock(i,x,y,z,depth,width){
  const g0=new T.BoxGeometry(depth,.15,width,2,1,2),a=g0.attributes.position;
  for(let k=0;k<a.count;k++){
   let l=a.getX(k),h=a.getY(k),t=a.getZ(k);
   const id=Math.round(l*100)*11+Math.round(h*100)*19+Math.round(t*100)*41+i*659;
   if(Math.abs(l)>.49*depth&&Math.abs(t)>.49*width){l*=.92;t*=.93;}
   a.setXYZ(k,l+(seed(id,3)-.5)*.021,h+(seed(id,7)-.5)*.034,t+(seed(id,11)-.5)*.023);
  }
  g0.computeVertexNormals();const m=new T.Mesh(g0,stone[i%stone.length]);m.name='pieza irregular de piedra';m.position.set(x,y-.07,z);
  m.rotation.y=(seed(i,91)-.5)*.073;g.add(m);
 }
 // Short timber landing at the foot of the group and the first visible
 // departure at an angle on the other side. Not a complete route.
 box('apoyo simplificado del tramo inferior',strata,1.52,.36,1.64,-.77,-.205,-.068);
 for(let i=0;i<8;i++){
  const cx=-1.52+(i+.5)*.19;
  box('tabla del descansillo',timber[i%5],.184,.061,1.65,cx,.022,0);
 }
 for(let i=0;i<4;i++){
  const x=.165+i*.329,y=.14*(i+1),w=1.69+i*.06,z=.035+i*.006;
  box('plano de cal entre las piedras',lime,.332,.14,w,x,y-.086,z);
  box('mampostería de apoyo esquemática',strata,.331,.35+i*.073,w-.016,x,y-.247-i*.014,z);
  let u=-w*.5+.019,j=0;
  while(u<w*.5-.073){
   const id=84+i*12+j++,p=Math.min(w*.5-u,.17+seed(id,4)*.31);
   if(p>.065)stoneBlock(id,x+(seed(id,9)-.5)*.031,y,z+u+p*.5,.315+(seed(id,5)-.5)*.011,p-.019);
   u+=p;
  }
 }
 for(let i=0;i<7;i++){
  const x=1.33+(i+.5)*.185,z=-.50-i*.033,y=.585+.026*i;
  box('tabla del empalme superior',timber[(i+2)%5],.181,.073,1.19,x,y-.036,z).rotation.y=-.176;
 }
 box('corte esquemático de ladera',soil,4.42,.34,2.52,.51,-.47,.07);
 for(let i=0;i<23;i++){
  const x=-1.55+seed(i,79)*4.0,z=(i%2?.99:-1.1)+(seed(i,6)-.5)*.20;
  const h=.025+seed(i,63)*.083;
  if(i%3===0)box('piedra de ladera esquemática',soil,.086+seed(i,2)*.11,h,.08,x,-.275+h/2,z);
  else{
   const a=[];
   for(let j=0;j<7;j++){
    const dx=(seed(i,j+21)-.5)*.16,dz=(seed(i,j+31)-.5)*.14;
    a.push(x+dx-.012,-.30,z+dz,x+dx+.011,-.30,z+dz,x+dx*1.6,-.30+h+seed(i,j)*.045,z+dz*1.45);
   }
   const patch=new T.BufferGeometry();patch.setAttribute('position',new T.Float32BufferAttribute(a,3));patch.computeVertexNormals();
   const blades=green.clone();blades.side=T.DoubleSide;g.add(new T.Mesh(patch,blades));
  }
 }
 railEdge([-1.46,.82],[-.04,.82],.055,.055);
 railEdge([.05,-.86],[1.3,-.88],.13,.53);
 railEdge([1.37,-1.03],[2.50,-1.26],.585,.741);
 return g;
}
