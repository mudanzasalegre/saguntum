import * as T from '../../../vendor/three.module.js';

// ARSE 55, pp. 118, 121–122. Only the timber detail uses published dimensions.
export const TREAD=Object.freeze({width:1.50,tie:.20,bodyHeight:.16,going:.30,rise:.16,overlap:.10});
const panel=document.querySelector('#visor'),nav=document.querySelector('#views'),note=document.querySelector('#reading'),fallback=document.querySelector('#fallback');
const show=ok=>{panel.hidden=!ok;nav.hidden=!ok;note.hidden=!ok;fallback.hidden=ok;};
try {
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene();scene.background=new T.Color('#253d41');
 const shadow=new T.DirectionalLight('#fff0d4',2.45);shadow.position.set(-5,9,5);
 shadow.castShadow=true;shadow.shadow.mapSize.set(1024,1024);
 Object.assign(shadow.shadow.camera,{left:-4.6,right:4.6,top:4.6,bottom:-4.6,near:.1,far:23});
 shadow.shadow.normalBias=.023;scene.add(shadow,new T.HemisphereLight('#fff2da','#687761',2.13));
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.98});
 const metal=material('#705045'),earth=material('#837858'),old=material('#9a9075'),pale=material('#af9e82'),tan=material('#95805d');
 const timber=['#877357','#9c8464','#a68d67','#8c7557','#ab9170'].map(material);
 const stone=['#af9f82','#9f917a','#bcb299','#a99878','#beb093','#958673'].map(material);
 let seed=76287;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const speck=document.createElement('canvas');speck.width=speck.height=256;
 const ctx=speck.getContext('2d');ctx.fillStyle='#ded9ca';ctx.fillRect(0,0,256,256);
 for(let i=0;i<6200;i++){const f=Math.round(145+105*rnd());ctx.fillStyle='rgba('+f+','+f+','+f+',.34)';ctx.fillRect(rnd()*256,rnd()*256,.7+rnd()*2.9,.45+rnd()*2);}
 const grit=new T.CanvasTexture(speck);grit.colorSpace=T.SRGBColorSpace;
 for(const m of [...stone,earth,pale,old,tan])m.map=grit;
 const c=document.createElement('canvas');c.width=256;c.height=64;const wood=c.getContext('2d');
 wood.fillStyle='#e6dcc9';wood.fillRect(0,0,256,64);
 for(let i=0;i<460;i++){const y=rnd()*64,x=rnd()*256;wood.strokeStyle=rnd()>.5?'#654b3920':'#b8a78c72';wood.lineWidth=.2+rnd()*1.08;wood.beginPath();wood.moveTo(x,y);wood.bezierCurveTo(x+21,y-1,x+85,y+1,x+40+rnd()*96,y);wood.stroke();}
 const grain=new T.CanvasTexture(c);grain.colorSpace=T.SRGBColorSpace;
 for(const m of timber)m.map=grain;
 const gold=new T.MeshBasicMaterial({color:'#ffdf9a'});
 const model=new T.Group(),section=new T.Group();scene.add(model,section);
 const o=(g,m,geo,x,y,z)=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;g.add(a);return a;};
 const box=(g,m,x,y,z,w,h,d)=>o(g,m,new T.BoxGeometry(w,h,d),x,y,z);
 const bar=(g,m,a,b,r=.012)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
  const c=o(g,m,new T.CylinderGeometry(r,r,v.length(),6),...p.clone().lerp(q,.5).toArray());
  c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 };
 const stoneBox=(g,m,x,y,z,w,h,d,n)=>{
  const shape=new T.Shape();
  shape.moveTo(-w*.45,-h*.5);shape.lineTo(w*.37,-h*.5);shape.lineTo(w*.5,-h*(.27+.11*(n%2)));
  shape.lineTo(w*.47,h*.28);shape.lineTo(w*.30,h*.48);shape.lineTo(-w*.38,h*.46);shape.lineTo(-w*.5,h*.25);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:d-.027,bevelEnabled:true,bevelSegments:1,bevelSize:.014,bevelThickness:.014,steps:1});geo.translate(0,0,-(d-.027)/2);
  const a=o(g,m,geo,x,y,z);a.rotation.z=.049*Math.sin(n*2.9);a.rotation.y=.041*Math.sin(n*1.14);
 };
 const {width:w,tie,bodyHeight:h,going:g,rise:r,overlap}=TREAD;
 const treads=(group,count)=>{
  for(let i=0;i<count;i++){
   const y=i*r,z=-i*g;
   for(let j=0;j<2;j++)box(group,timber[(i+j*2)%5],0,y-h/2,z-j*tie,w,h,tie-.003);
  }
 };
 box(model,earth,-.24,-.382,-1.03,4.80,.38,4.5);
 box(model,pale,-.18,-.141,.51,3.54,.108,.82);
 treads(model,8);
 for(let i=0;i<8;i++){
  const y=i*r,z=-i*g,j=i%3;
  box(model,old,.0,y-.105,z-.097,w-.05,.045,.36);
  // From below the stone seats are to the left of the timber stair; the
  // exposed blocks have irregular widths and a staggered edge, not a second stair.
  if(i>=1&&i<=5){
   const start=-2.00+Math.max(0,i-2)*.08,end=-.745-.028*j;
   box(model,old,(start+end)/2,y-.137,z-.208,end-start,.135,.64);
   let x=start;
   for(let k=0;x+.045<end;k++){
    const n=i*17+k,v=Math.min(end-x,.224+rnd()*.23);
    stoneBox(model,stone[n%stone.length],x+v/2,y-.081,z-.065+.031*rnd(),v-.040,.135+.037*rnd(),.43+.076*rnd(),n);x+=v;
   }
  }
 }
 // One continuous sloping earth flank, not a second staircase.
 const terrainMaterial=material('#8e8667');terrainMaterial.vertexColors=true;terrainMaterial.map=grit;
 const ground=new T.PlaneGeometry(1.38,2.77,12,23);ground.rotateX(-Math.PI/2);ground.translate(1.44,0,-1.05);
 const ap=ground.attributes.position,col=[];
 for(let i=0;i<ap.count;i++){
  const x=ap.getX(i),z=ap.getZ(i),edge=Math.max(0,Math.min(1,(x-.75)/1.31));
  ap.setY(i,Math.max(-.151,-z*(.40+.035*edge)-.05)+edge*(.063*Math.sin(z*12+x*9)+.025*Math.cos(x*31))-.18*edge);
  const c=new T.Color().setRGB(.73+.20*rnd(),.76+.18*rnd(),.55+.28*rnd());col.push(c.r,c.g,c.b);
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(col,3));ground.computeVertexNormals();
 o(model,terrainMaterial,ground,0,0,0);
 const edgeVertices=[],edgeColors=[];
 const skirt=(a,b)=>{
  const at=[ap.getX(a),ap.getY(a),ap.getZ(a)],bt=[ap.getX(b),ap.getY(b),ap.getZ(b)];
  const ab=[at[0],-.195,at[2]],bb=[bt[0],-.195,bt[2]];
  const tint=i=>col.slice(i*3,i*3+3);
  edgeVertices.push(...at,...ab,...bt,...bt,...ab,...bb);
  edgeColors.push(...tint(a),...tint(a),...tint(b),...tint(b),...tint(a),...tint(b));
 };
 for(let i=0;i<12;i++){skirt(i+1,i);skirt(299+i,300+i);}
 for(let j=0;j<23;j++){skirt(13*j,13*(j+1));skirt(13*(j+1)+12,13*j+12);}
 const edgeGeo=new T.BufferGeometry();
 edgeGeo.setAttribute('position',new T.Float32BufferAttribute(edgeVertices,3));
 edgeGeo.setAttribute('color',new T.Float32BufferAttribute(edgeColors,3));
 edgeGeo.computeVertexNormals();
 const earthEdge=terrainMaterial.clone();earthEdge.map=null;earthEdge.side=T.DoubleSide;
 o(model,earthEdge,edgeGeo,0,0,0);
 const grassMat=material('#777a49');grassMat.side=T.DoubleSide;
 for(let i=0;i<36;i++){
  const x=.91+rnd()*1.08,z=.21-rnd()*2.58,b=Math.max(-.153,-z*.41-.05)-.15*(x-.75)/1.31,s=.021+rnd()*.044;
  const vertices=[x-s,b-.017,z,x+s,b-.013,z,x+s*.23,b+s*1.6,z+.02, x,b-.012,z-s,x,b-.013,z+s,x+.01,b+s*1.8,z];
  const patch=new T.BufferGeometry();patch.setAttribute('position',new T.Float32BufferAttribute(vertices,3));patch.computeVertexNormals();
  const grass=o(model,grassMat,patch,0,0,0);grass.castShadow=false;
 }
 // Short silhouettes indicate the slope and its contemporary rail;
 // neither is an as-built coordinate or a complete depiction of the path.
 for(let i=1;i<=7;i++){const y=i*r,z=-i*g;bar(model,metal,[.815,y,z],[.815,y+.73,z],i%3===1?.018:.009);}
 bar(model,metal,[.815,.89,-.30],[.815,1.85,-2.10],.019);
 const berm=box(model,earth,-1.55,.34,-2.22,1.66,1.01,1.48);berm.rotation.x=-.13;
 for(let i=0;i<28;i++){
  const x=-2.07+rnd()*1.12,y=.38+rnd()*.48,z=-2.77+rnd()*.65;
  const a=o(model,stone[i%stone.length],new T.DodecahedronGeometry(.052+rnd()*.1,0),x,y,z);a.scale.set(1.5,.67,1);
 }
 const trunk=material('#7c6e57'),foliage=[material('#687749'),material('#566a3e'),material('#788653')];
 bar(model,trunk,[-2.00,.53,-2.60],[-2.08,2.44,-2.68],.123);
 for(let i=0;i<10;i++){
  const a=o(model,foliage[i%3],new T.DodecahedronGeometry(.23+rnd()*.26,1),-2.08+(rnd()-.5)*1.01,2.39+rnd()*.59,-2.68+(rnd()-.5)*.81);
  a.scale.set(1.28,.68,1.19);
 }
 treads(section,3);box(section,tan,0,-.191,-.30,w-.08,.07,1.01);
 // Along the side: the lower rear tie and the next front tie overlap
 // longitudinally by .10 m, with a .16 m rise between their top faces.
 const z1=-g-overlap,z2=-g,x=.83,y=-.084;
 bar(section,gold,[x,y,z1],[x,y,z2],.009);
 for(const z of [z1,z2]){
  bar(section,gold,[x,y-.041,z],[x,y+.061,z],.007);
  bar(section,gold,[w/2,y,z],[x,y,z],.007);
 }
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const content={
  subida:{at:[4.3,4.1,7.3],focus:[-.38,1.01,-1.19],width:6.6,height:4.48,line:'Desde abajo: las gradas de piedra quedan a la izquierda; la escalera de traviesas sigue subiendo por la derecha.'},
  detalle:{at:[3.35,1.62,2.45],focus:[.13,.027,-.43],width:2.22,height:1.25,line:'Detalle de escalera: la marca amarilla muestra los 10 cm de solape entre peldaños. No es la sección de la grada de piedra.'}
 };
 let mode='subida',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=panel;if(!(w&&h))return;
  const c=content[mode],ratio=w/h,range=Math.max(c.height,c.width/ratio);
  model.visible=mode==='subida';section.visible=mode==='detalle';renderer.setSize(w,h,false);
  Object.assign(camera,{left:-range*ratio/2,right:range*ratio/2,top:range/2,bottom:-range/2});
  camera.position.set(...c.at);camera.lookAt(...c.focus);camera.updateProjectionMatrix();renderer.render(scene,camera);
  panel.dataset.mode=mode;panel.setAttribute('aria-label',c.line);note.textContent=c.line;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 panel.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;render();});
 new ResizeObserver(render).observe(panel);show(true);render();
}catch{show(false);}

