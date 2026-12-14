import * as T from '../../../vendor/three.module.js';

// Aranegui, fig. 13 and the heading "El templete de las estatuillas de
// bronce" (2004). Local illustration, no geographical origin or wall heights.
export const TEMPLET=Object.freeze({
 side:7.5, dividerOffset:.27, perimeterWidth:.53, dividerWidth:.36, documentedRooms:2,
 // Open intervals indicate absent fabric in the drawing; not doors.
 retainedRear:[[-3.75,2.73]], retainedFront:[[-3.75,1.42],[2.12,3.75]], retainedRight:[[-2.63,3.75]]
});
const panel=document.querySelector('#visor'),nav=document.querySelector('#views'),note=document.querySelector('#reading'),fallback=document.querySelector('#fallback');
const show=ok=>{panel.hidden=!ok;nav.hidden=!ok;note.hidden=!ok;fallback.hidden=ok;};
try {
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene();scene.background=new T.Color('#253d41');
 const shadow=new T.DirectionalLight('#fff0d9',2.30);shadow.position.set(-5.4,10,5.6);
 shadow.castShadow=true;shadow.shadow.mapSize.set(1024,1024);
 Object.assign(shadow.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:25});shadow.shadow.normalBias=.026;
 scene.add(shadow,new T.HemisphereLight('#fff4e3','#78877a',2.07));
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.99});
 const stone=['#aa9d87','#aca28f','#b5a68e','#9f907c','#aba59a','#bcb299','#a9997c','#998e7c'].map(material);
 const sandy=material('#92866c'),base=material('#655e50'),binding=material('#8f816d');
 const gold=new T.MeshBasicMaterial({color:'#ffdf9a'}),cut=new T.MeshBasicMaterial({color:'#b8a382'});
 let seed=31787;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const speck=document.createElement('canvas');speck.width=speck.height=256;
 const ctx=speck.getContext('2d');ctx.fillStyle='#ded9ce';ctx.fillRect(0,0,256,256);
 for(let i=0;i<6800;i++){const f=Math.round(133+111*rnd());ctx.fillStyle='rgba('+f+','+f+','+(f-3)+',.31)';ctx.fillRect(rnd()*256,rnd()*256,.43+rnd()*3.5,.39+rnd()*2.9);}
 const grit=new T.CanvasTexture(speck);grit.colorSpace=T.SRGBColorSpace;sandy.map=grit;
 const tex=grit.clone();tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,2);
 for(const m of [...stone,binding])m.map=tex;
 const group=new T.Group(),rule=new T.Group();scene.add(group,rule);
 const object=(g,m,geo,x,y,z)=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;g.add(a);return a;};
 const box=(g,m,x,y,z,w,h,d)=>object(g,m,new T.BoxGeometry(w,h,d),x,y,z);
 const v=TEMPLET,b=v.side/2;
 function rock(x,y,z,w,h,d,angle,k){
  const n=rnd();
  const shape=new T.Shape();
  shape.moveTo(-w*.5,-h*(.2+.22*n));shape.lineTo(-w*.27,-h*.5);shape.lineTo(w*.37,-h*.43);
  shape.lineTo(w*.5,-h*.12);shape.lineTo(w*(.43+.03*n),h*.36);
  shape.lineTo(w*.14,h*.5);shape.lineTo(-w*(.34+.1*n),h*.43);shape.closePath();
  const p=new T.ExtrudeGeometry(shape,{depth:Math.max(.039,d-.028),bevelEnabled:true,bevelSegments:1,bevelSize:.014,bevelThickness:.014,steps:1});p.translate(0,0,-(d-.028)/2);
  const a=object(group,stone[k%stone.length],p,x,y,z);a.rotation.set(.075*(rnd()-.5),angle+.035*(rnd()-.5),.09*(rnd()-.5));
 }
 const ground=(x,z)=>-.065+.047*Math.sin(x*1.13+z*.44)+.034*Math.cos(z*2.7-x*.59)+.033*Math.sin(z*1.99+x*1.31)-.013*z;
 const slope=new T.PlaneGeometry(9.26,9.12,50,48);slope.rotateX(-Math.PI/2);
 const ap=slope.attributes.position;
 const colors=[];
 for(let i=0;i<ap.count;i++){
  const x=ap.getX(i),z=ap.getZ(i),y=ground(x,z);ap.setY(i,y);
  const q=.83+.11*Math.sin(x*.71+z*1.7)+.11*rnd();colors.push(q,q*.98,q*.92);
 }
 slope.setAttribute('color',new T.Float32BufferAttribute(colors,3));sandy.vertexColors=true;slope.computeVertexNormals();
 box(group,base,0,-.358,0,9.26,.19,9.12);object(group,sandy,slope,0,0,0);
 const edge=[],edgeCols=[];
 const skirt=(a,b)=>{
  const at=[ap.getX(a),ap.getY(a),ap.getZ(a)],bt=[ap.getX(b),ap.getY(b),ap.getZ(b)],ab=[at[0],-.264,at[2]],bb=[bt[0],-.264,bt[2]];
  const tint=i=>colors.slice(i*3,i*3+3);edge.push(...at,...ab,...bt,...bt,...ab,...bb);edgeCols.push(...tint(a),...tint(a),...tint(b),...tint(b),...tint(a),...tint(b));
 };
 for(let i=0;i<50;i++){skirt(i+1,i);skirt(2448+i,2449+i);}
 for(let i=0;i<48;i++){skirt(51*i,51*(i+1));skirt(51*(i+1)+50,51*i+50);}
 const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(edge,3));eg.setAttribute('color',new T.Float32BufferAttribute(edgeCols,3));eg.computeVertexNormals();
 const sm=sandy.clone();sm.map=null;sm.side=T.DoubleSide;object(group,sm,eg,0,0,0);
 function wall(a,c,across,axis,depth,n,way){
  const to=(j,offset=0)=>axis? [across+offset,j]:[j,across+offset];
  const yAt=j=>ground(...to(j));
  for(let x=a;x<c;x+=.29){
   const w=Math.min(.29,c-x);
   const p=to(x+w/2);box(group,binding,p[0],yAt(x)+.115,p[1],axis?depth*.80:w,.29,axis?w:depth*.80);
  }
  for(let row=0;row<3;row++){
   let x=a+(row?Math.abs(Math.sin(n+row))*.15:0);
   while(x<c-.035){
    const l=Math.min(c-x,.275+rnd()*.41),p=to(x+l/2,(rnd()-.5)*.045);
    const step=row===2?.175:.236;
    if(l>.11&&(row<2||Math.sin(x*1.18+n)+.26*rnd()>way))
     rock(p[0],yAt(x+l/2)+.133+row*.21,p[1],l-.026,step*(.78+rnd()*.22),depth*(.79+.14*rnd()),axis?Math.PI/2:0,n+Math.floor(x*19)+200+row*23);
    x+=l;
   }
  }
 }
 const inset=.255;
 wall(-b,b,-b+inset,true,v.perimeterWidth,31,.46);
 for(const [a,c] of v.retainedRight)wall(a,c,b-inset,true,v.perimeterWidth,79,.14);
 for(const [a,c] of v.retainedRear)wall(Math.max(a,-b+.42),c,-b+inset,false,v.perimeterWidth,58,.33);
 for(const [a,c] of v.retainedFront)wall(Math.max(a,-b+.39),Math.min(c,b-.36),b-inset,false,v.perimeterWidth,70,.15);
 wall(-b+.49,b-.40,v.dividerOffset,false,v.dividerWidth,45,.68);
 for(let i=0;i<93;i++){
  const x=(rnd()-.5)*9.09,z=(rnd()-.5)*8.88;
  const w=.04+rnd()*.13;rock(x,ground(x,z)+.012,z,w,.03+rnd()*.028,w*.7,rnd()*3.14,i);
 }
 function mark(mat,a,b,r=.016){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
  const c=object(rule,mat,new T.CylinderGeometry(r,r,v.length(),6),...p.clone().lerp(q,.5).toArray());
  c.castShadow=false;c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 }
 mark(gold,[-b,.11,4.27],[b,.11,4.27],.022);
 for(const x of [-b,b]){mark(gold,[x,.11,4.08],[x,.11,4.45],.018);mark(cut,[x,.11,4.08],[x,.11,3.80],.010);}
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const content={
  restos:{at:[9.6,7.8,11.3],focus:[0,.13,.0],width:12.06,height:8.21,line:'Los dos ambientes se distinguen por el muro intermedio. El alzado de las piedras y el terreno son interpretativos.'},
  planta:{at:[0,14.4,.001],focus:[0,0,0],width:10.35,height:10.05,line:'La línea amarilla indica el lado de 7,50 m publicado por Aranegui. Los cortes en el perímetro indican interrupciones dibujadas, no puertas.'}
 };
 let mode='restos',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=panel;if(!(w&&h))return;
  const c=content[mode],ratio=w/h,range=Math.max(c.height,c.width/ratio);
  rule.visible=mode==='planta';renderer.setSize(w,h,false);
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

