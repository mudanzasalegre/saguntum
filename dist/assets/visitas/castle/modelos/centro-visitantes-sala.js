import * as T from '../../../vendor/three.module.js';

// Fig. 6.86, MeLa, 2013. Shape for visual interpretation only:
// local units, no measured dimensions, location, accessibility or route.
export function buildVisitorStudy(){
 const model=new T.Group(),cuttable=new T.Group(),lighting=new T.Group();
 model.add(cuttable,lighting);
 const noise=(a,b,c)=>{const v=Math.sin(a*179.53+b*157.13+c*37.27)*43758.546;return v-Math.floor(v);};
 const material=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.90,...rest});
 const put=(name,w,h,d,x,y,z,mat,parent=model)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.name=name;o.position.set(x,y,z);parent.add(o);return o;
 };
 const floor=material('#555654'),mortar=material('#827b6e'),slab=material('#625f5a');
 const stone=['#a49d88','#aba28d','#837965','#a6987e','#aa8a6e','#918571','#897b69','#b0a38b'].map(c=>material(c,{side:T.DoubleSide}));
 const orange=material('#ab5e2a'),upper=material('#bc783e'),trim=material('#674329');
 const dark=material('#3e3b36'),light=material('#f6dfb4',{emissive:'#ffe4b9',emissiveIntensity:.71});
 put('Pavimento oscuro',4.9,.14,9,0,-.08,0,floor);
 // Independent treatment of the material, not photograph-derived textures.
 const batches=new Map(),add=(p,a,b,c)=>p.push(...a,...b,...c);
 for(const side of [-1,1,0]){
  const back=side===0,length=back?4.66:9,start=-length/2;
  for(let row=0;row<17;row++){
   const h=.173, bottom=row*h;
   let t=start,j=0;
   while(t<length/2-.025){
    const w=Math.min(length/2-t,.17+noise(row,j,side)*.41),y=bottom+h*.5;
    let left=t+.008,right=t+w-.008;
    let low=y-h*.46,high=y+h*.46;
    const aperture=side===1?[.275,1.455,.87,2.58]:back?[-1.80,.63,2.56,2.88]:null;
    if(aperture && high>aperture[2]&&low<aperture[3] && right>aperture[0]&&left<aperture[1]){
     if((left+right)*.5<aperture[0])right=aperture[0]-.008;
     else if((left+right)*.5>aperture[1])left=aperture[1]+.008;
     else if((low+high)*.5<aperture[2])high=aperture[2]-.008;
     else if((low+high)*.5>aperture[3])low=aperture[3]+.008;
     else{t+=w;j++;continue;}
    }
    if(right-left>.030&&high-low>.037){
     const rng=k=>noise(row,j*2,k+side*7);
     const x1=left+(right-left)*.13,x2=right-(right-left)*.16;
     const outline=[[x1,low+.011*rng(1)],[x2,low+.016*rng(2)],[right,low+(high-low)*(.30+.24*rng(3))],[x2+(right-x2)*.24,high-.015*rng(4)],[x1-(x1-left)*.24,high-.018*rng(5)],[left,low+(high-low)*(.34+.23*rng(6))]];
     const inset=.01+.023*rng(12),point=(u,v,d)=>back?[u,v,-4.47+d]:[side*(2.32-d),v,u];
     const center=point((left+right)*.5,(low+high)*.5,inset+.015*rng(13));
     const face=outline.map(([u,v],k)=>point(u,v,inset*(.68+.54*rng(20+k))));
     const color=Math.floor(rng(15)*stone.length),key=side+':'+color;
     if(!batches.has(key))batches.set(key,{side,color,pos:[]});
     const {pos}=batches.get(key);
     for(let k=0;k<6;k++){
      const n=(k+1)%6;add(pos,center,face[n],face[k]);
      const a=point(outline[k][0],outline[k][1],-.07),b=point(outline[n][0],outline[n][1],-.07);
      add(pos,face[k],face[n],b);add(pos,face[k],b,a);
     }
    }
    t+=w;j++;
   }
  }
 }
 for(const {side,color,pos} of batches.values()){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,stone[color]);o.name=side===0?'Sillarejo del fondo':side===1?'Muro lateral recortable':'Sillarejo longitudinal';
  (side===1?cuttable:model).add(o);
 }
 const floors=['#5c5b57','#595958','#62605b','#575855','#605e59'].map(c=>material(c));
 for(let row=0;row<11;row++)for(let col=0;col<7;col++){
  const w=.67,d=.795;
  put('Variación de tono del suelo',w-.012,.009,d-.013,(col-3)*w+(row%2-.5)*.11,.0005,(row-5)*d,floors[Math.floor(noise(row,col,31)*floors.length)]);
 }
 put('Trasdós de muro izquierdo',.17,3.0,9,-2.46,1.50,0,mortar);
 put('Trasdós inferior de luz lateral',.17,.85,9,2.46,.425,0,mortar,cuttable);
 put('Trasdós superior de luz lateral',.17,.44,9,2.46,2.78,0,mortar,cuttable);
 put('Muro junto al hueco',.17,1.80,4.76,2.46,1.75,-2.12,mortar,cuttable);
 put('Muro tras el hueco',.17,1.80,3.05,2.46,1.75,2.98,mortar,cuttable);
 put('Fondo bajo el claristorio',4.80,2.55,.14,0,1.275,-4.56,mortar);
 put('Recreación de luz en el hueco lateral',.018,1.70,1.19,2.535,1.72,.87,light,cuttable);
 put('Luz alta del fondo (ancho esquemático)',2.43,.31,.05,-.585,2.72,-4.55,light);
 for(let i=0;i<5;i++)put('Montante representativo',.052,.32,.053,-1.55+i*.47,2.72,-4.50,dark);
 put('Placa oscura de techo',4.96,.14,9.12,0,3.05,0,slab,cuttable);
 for(const x of [-1.88,1.87]){
  put('Carril suspendido',.045,.04,7.36,x,2.86,-.25,dark,cuttable);
  for(let i=0;i<7;i++){
   const z=-3.6+1.08*i;
   put('Foco pequeño indicativo',.078,.09,.078,x,2.795,z,slab,cuttable);
   put('Cara clara del foco',.064,.009,.061,x,2.746,z,light,cuttable);
  }
 }
 put('Frente del módulo de exposición',2.45,1.68,.22,-.79,.85,.39,orange);
 put('Costado del módulo de exposición',.12,1.68,3.05,.435,.85,-1.16,upper);
 put('Plano superior del módulo',2.48,.08,3.15,-.79,1.68,-1.10,orange);
 put('Panel lateral interior',.105,1.63,2.94,-1.97,.83,-1.19,orange);
 put('Veta de junta vertical',.015,1.62,.009,-.90,.84,.506,trim);
 put('Junta horizontal del primer módulo',2.43,.011,.009,-.79,.81,.506,trim);
 put('Segundo volumen sin contenidos',1.68,1.55,1.25,-.61,.78,-3.60,trim);
 put('Canto de madera más claro',.05,1.55,1.27,.24,.78,-3.60,upper);
 const side=new T.PointLight('#ffe3b2',9,8,.95);side.position.set(1.91,1.86,.97);lighting.add(side);
 const far=new T.PointLight('#fff0d3',5,9,1.12);far.position.set(-.6,2.7,-3.7);lighting.add(far);
 model.userData={cuttable,lighting,measured:false,georeferenced:false,navigable:false};
 return model;
}
const el=s=>document.querySelector(s),views={
 inside:{eye:[.79,1.61,4.31],to:[-.22,1.35,-1.25],label:'La fábrica de piedra, el mueble ocre y la luz lateral se distinguen bajo un techo oscuro.'},
 cut:{eye:[9,7.5,12],to:[-.04,.82,0],label:'Al retirar el techo y el muro lateral se ve el paso que deja libre el montaje. No es una planta medida ni señala accesos.'}
};
function start(){
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
 area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#243638');
 const fill=new T.HemisphereLight('#fff1dd','#83714f',1.35);sc.add(fill);
 const key=new T.DirectionalLight('#fff5df',2.25);key.position.set(4,6,6);sc.add(key);
 const model=buildVisitorStudy();sc.add(model);
 let mode='inside';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  const {eye,to,label}=views[mode],a=w/h,zoom=Math.max(4.65,5.75/a),cut=mode==='cut';
  const c=cut?new T.OrthographicCamera(-zoom*a,zoom*a,zoom,-zoom,.04,80):new T.PerspectiveCamera(a<1?79:64,a,.04,80);
  renderer.setSize(w,h,false);c.position.fromArray(eye);c.lookAt(...to);
  model.userData.cuttable.visible=!cut;model.userData.lighting.visible=!cut;fill.intensity=cut?1.95:1.32;key.intensity=cut?2.35:.52;
  renderer.render(sc,c);area.setAttribute('aria-label',label);
 }
 const bs=[...document.querySelectorAll('[data-view]')];
 for(const b of bs){
  b.disabled=false;b.addEventListener('click',()=>{mode=b.dataset.view;for(const x of bs)x.setAttribute('aria-pressed',String(x===b));el('#caption').textContent=views[mode].label;draw();});
 }
 draw();new ResizeObserver(draw).observe(area);el('#fallback').open=false;
}
function fallback(){document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='El visor no está disponible. Debajo se muestran las dos vistas sin 3D.';}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
