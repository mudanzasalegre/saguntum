import * as T from '../../../vendor/three.module.js';

// A photographic study in local coordinates; no measured scale, full plan or path.
const view=document.querySelector('#viewport');
let renderer;
if(new URLSearchParams(location.search).get('vista')!=='plano'){
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch{}
}
document.documentElement.dataset.study=renderer?'webgl':'fallback';
if(renderer){
 const scene=new T.Scene();scene.background=new T.Color('#374748');
 const group=new T.Group();scene.add(group);
 scene.add(new T.HemisphereLight('#fff0d0','#624c3a',1.45));
 const key=new T.DirectionalLight('#fff0d4',2.45);key.position.set(-2.2,5.6,3);scene.add(key);
 const fill=new T.DirectionalLight('#e5d7c0',1.22);fill.position.set(0,.35,4);scene.add(fill);
 scene.add(new T.AmbientLight('#e1d3bb',.29));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
 const noise=i=>{const f=Math.sin(i*78.233+4.516)*43758.5453;return f-Math.floor(f);};
 const tex=document.createElement('canvas');tex.width=tex.height=256;
 const cx=tex.getContext('2d'),im=cx.createImageData(256,256);
 const mixNum=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
 function grain(x,y,step,salt){
  const n=256/step,i=Math.floor(x/step),j=Math.floor(y/step);
  const a=smooth(x/step-i),b=smooth(y/step-j),f=(x,y)=>noise((x%n)+n*(y%n)+salt);
  return mixNum(mixNum(f(i,j),f(i+1,j),a),mixNum(f(i,j+1),f(i+1,j+1),a),b);
 }
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const i=y*256+x;
  const c=157+18*noise(i)+21*grain(x,y,4,110)+32*grain(x,y,16,2031)+29*grain(x,y,32,8223),o=i*4;
  im.data[o]=c;im.data[o+1]=c;im.data[o+2]=c;im.data[o+3]=255;
 }
 cx.putImageData(im,0,0);
 const map=new T.CanvasTexture(tex);map.wrapS=map.wrapT=T.RepeatWrapping;
 const mat=(color,detail=.033)=>new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:detail,roughness:.99,side:T.DoubleSide});
 const lime=mat('#d7c6a9',.039), old=mat('#b4a089',.060), earth=mat('#927254',.072), face=mat('#9f8b70',.075),
  dark=new T.MeshBasicMaterial({color:'#3a2f26',side:T.DoubleSide});
 const rough=['#9d876f','#927e6b','#a18e76','#938676','#756857','#aa9679','#ab9f8d','#867a67'].map(c=>mat(c,.07));
 function path(points){const p=new T.Shape();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p;}
 function sheet(name,pts,material,z=0){
  const m=new T.Mesh(new T.ShapeGeometry(path(pts)),material);
  m.name=name;m.position.z=z;group.add(m);return m;
 }
 function quad(name,pts,material){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1.1,0,1.1,1.2,0,1.2],2));
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);mesh.name=name;group.add(mesh);return mesh;
 }
 const rise=[[-.099,-.005],[.635,-.005],[.644,.590],[.621,.738],[.564,.866],[.466,.955],[.351,.998],[.217,.986],[.106,.942],[.025,.863],[-.046,.744],[-.077,.627]];
 const crown=[[-1.10,2.37,0],[-.79,2.50,-.006],[-.48,2.51,-.008],[-.14,2.52,-.003],[.18,2.56,-.004],[.42,2.44,-.009],[.71,2.46,-.005],[1.10,2.42,0]];
 const back=path([[-1.10,0],[-.099,0],...rise.slice(2).reverse(),[.635,0],[1.10,0],...crown.slice().reverse().map(([x,y])=>[x,y-.012])]);
 const backMesh=new T.Mesh(new T.ExtrudeGeometry(back,{depth:.20,bevelEnabled:false,curveSegments:2}),[lime,face]);
 backMesh.position.z=-.20;backMesh.name='Paño posterior revocado con vano';group.add(backMesh);
 sheet('Cierre visual del estudio, no es el fondo real',rise,dark,-.212);
 // Irregular traces of missing finish are restrained to the shape visible.
 sheet('Pérdida de revoco en el zócalo',[[-1.09,.02],[-.16,.02],[-.19,.17],[-.36,.16],[-.53,.27],[-.72,.23],[-.86,.37],[-1.09,.48]],old,.013);
 sheet('Borde superior irregular del vano',[[-.12,.64],[-.095,.80],[-.01,.92],[.10,1.02],[.26,1.065],[.35,1.043],[.45,1.007],[.56,.943],[.445,.975],[.331,1.013],[.21,1.001],[.095,.954],[.018,.876],[-.053,.75],[-.078,.642]],old,.022);
 sheet('Pequeña marca oscura, sin función atribuida',[[.378,1.63],[.411,1.62],[.431,1.66],[.410,1.703],[.379,1.69]],dark,.016);
 const floor=quad('Piso visible, acaba en el corte',[[-1.14,-.008,-.15],[1.15,-.006,-.15],[1.19,-.025,2.57],[-1.17,-.017,2.59]],earth);
 floor.geometry.setAttribute('color',new T.Float32BufferAttribute([.59,.56,.52,.56,.51,.46,1,.97,.90,1,.98,.90],3));
 floor.material.vertexColors=true;
 function side(sign){
  const x=sign*1.10, z=sign<0?2.54:2.39, top=sign<0?2.84:2.72;
  quad('Arranque lateral revocado',[[x,0,0],[x,0,z],[x,top,z],[x,2.38,0]],lime);
  quad('Borde cortado del arranque',[[x,0,z],[x+sign*.17,0,z],[x+sign*.17,top,z],[x,top,z]],face);
  const lining=new T.Mesh(new T.ShapeGeometry(path([[0,.01],[z,.008],[z,.38],[z*.87,.45],[z*.76,.37],[z*.64,.48],[z*.51,.32],[z*.42,.29],[z*.29,.37],[z*.19,.28],[z*.12,.34],[0,sign<0?.24:.34]])),old);
  lining.position.x=x-sign*.012;lining.rotation.y=-Math.PI*.5;lining.name='Zócalo erosionado';group.add(lining);
 }
 side(-1);side(1);
 const rand=n=>noise(n+777);
 // The photograph gives a rough upper fragment, not a confirmed roof profile.
 // Leave its far edge open and never extrapolate a complete vault.
 const edge=[[-1.10,2.76,1.36],[-.84,2.86,1.20],[-.50,2.95,1.37],[-.16,2.90,1.22],[.17,2.82,1.09],[.45,2.87,.95],[.81,2.78,1.34],[1.10,2.70,1.43]];
 const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
 for(let j=0;j<crown.length-1;j++){
  const a=crown[j],b=crown[j+1],c=edge[j+1],d=edge[j];
  quad('Fábrica expuesta, arranque parcial',[a,b,c,d],face);
  quad('Canto no levantado',[d,c,[c[0],c[1]+.17,c[2]],[d[0],d[1]+.16,d[2]]],rough[j%rough.length]);
  for(let k=0;k<4;k++){
   const j0=k/4+.018,j1=(k+1)/4-.031, f=(x,y)=>mix(mix(a,b,x),mix(d,c,x),y),
       n=j*4+k, inset=.023+.040*rand(n), u=.07+.08*rand(n+19),v=.91-.14*rand(n+9);
   const p=[f(u,j0),f(v,j0+.018),f(v-.07,j1),f(u-.043,j1-.008)];
   p.forEach(p=>{p[1]-=inset;p[2]+=.0004;});
   quad('Piedra de lectura interpretativa',p,rough[n%rough.length]);
  }
 }
 const camera=new T.PerspectiveCamera(54,1,.04,24);
 const frames={
  inside:{eye:[-.25,1.50,3.98],fov:54,target:[.05,1.42,.18],text:'Revoco claro, un vano bajo de arco redondeado y fábrica expuesta por encima. Lo que queda detrás del vano no está reproducido.'},
  cut:{eye:[1.85,4.14,6.01],fov:42,target:[.05,1.29,1.0],text:'El corte deja ver dónde termina lo representado. No se conoce la planta completa, el perfil superior ni la posición exacta del interior bajo el terreno.'}
 };
 function draw(){
  renderer.setSize(view.clientWidth,view.clientHeight,false);
  camera.aspect=view.clientWidth/view.clientHeight;camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 const buttons=[...document.querySelectorAll('[data-frame]')];
 function select(id){
  const f=frames[id];if(!f)return;
  camera.position.set(...f.eye);camera.fov=f.fov;camera.lookAt(...f.target);draw();
  view.dataset.frame=id;document.querySelector('#description').textContent=f.text;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frame===id)));
 }
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
 renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();document.documentElement.dataset.study='fallback';
  view.replaceChildren(fallback);document.querySelector('#views').hidden=true;
  document.querySelector('#description').textContent=frames.inside.text;
 });
 const fallback=document.querySelector('#fallback');
 view.replaceChildren(renderer.domElement);
 select('inside');new ResizeObserver(()=>{if(document.documentElement.dataset.study==='webgl')draw();}).observe(view);
 document.querySelector('#views').hidden=false;buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.frame)));
}
