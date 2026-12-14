import * as T from '../../../vendor/three.module.js';

// Relative positions read from two views towards the old stores. Units
// are illustrative. No model is added to the walkable terrain.
export const FIGURES=Object.freeze({
 info:Object.freeze({x:-1.47,z:.3,width:.92,height:1.55,foot:.04}),
 name:Object.freeze({x:1.45,z:.51,width:.64,height:.32,foot:.78}),
 pathWidth:1.8, measured:false, physicalAccess:false
});
const rand=(x,z)=>{const a=Math.sin(x*129.1+z*79.7)*43758.54;return a-Math.floor(a);};
function graphics(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{alpha:false});draw(ctx,w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function grit(path){
 return graphics(448,448,(g,w,h)=>{
  g.fillStyle=path?'#bcbdb7':'#9f8c66';g.fillRect(0,0,w,h);
  for(let i=0;i<27000;i++){
   const x=rand(i,1)*w,y=rand(i,2)*h,n=rand(i,3);
   g.fillStyle=path?(n<.42?'#8f918c':n<.78?'#cbccc7':'#e1e2db'):(n<.45?'#7d6a4c':n<.75?'#bca77e':'#d0bc93');
   g.fillRect(x,y,1+2*rand(i,4),1.2+1.6*n);
  }
 });
}
function face(info){
 return graphics(584,info?950:282,(g,w,h)=>{
  g.fillStyle=info?'#e4e6e5':'#eaeceb';g.fillRect(0,0,w,h);
  g.fillStyle='#15394b';g.fillRect(0,0,w,info?80:38);g.fillRect(0,h-(info?40:32),w,h);
  g.font=(info?'bold 36px':'bold 60px')+' system-ui,sans-serif';g.textAlign='center';
  g.fillStyle='#163a4d';
  g.fillText(info?'PLAÇA DOS DE MAIG':'PLAÇA',w/2,info?204:112);
  g.fillText(info?'GUERRA DE LA INDEPENDÈNCIA':'DOS DE MAIG',w/2,info?268:184);
  g.font=(info?'27px':'23px')+' system-ui,sans-serif';
  if(info){
   g.fillStyle='#254b59';g.fillText('Cartell interpretatiu',w/2,385);
   g.fillStyle='#a1aca9';for(let i=0;i<8;i++){const ww=i%4===3?160:325;
    g.fillRect((w-ww)/2,464+i*16,ww,3);
   }
   g.beginPath();g.moveTo(117,771);g.lineTo(211,700);g.lineTo(349,712);g.lineTo(466,754);g.lineTo(396,802);g.lineTo(210,823);g.closePath();g.fillStyle='#a89573';g.fill();
   g.strokeStyle='#c2b694';g.lineWidth=7;g.stroke();
  }else{
   g.fillText('PLAZA DOS DE MAYO',w/2,218);
  }
 });
}
export function signageStudy(){
 const group=new T.Group();
 function mat(color){return new T.MeshStandardMaterial({color,roughness:.86});}
 function box(parent,name,w,h,d,x,y,z,material){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.name=name;m.position.set(x,y,z);parent.add(m);return m;
 }
 const [soil,gravel]=[false,true].map(x=>new T.MeshStandardMaterial({map:grit(x),roughness:.98}));
 box(group,'terrain-swatch',6,.08,6.6,0,-.078,-.43,soil);
 box(group,'gravel-path',FIGURES.pathWidth,.08,6.12,0,-.036,-.34,gravel);
 const edge=mat('#7d7f73');
 for(const s of [-1,1])box(group,'path-edge',.046,.075,6.12,s*.92,-.003,-.34,edge);
 const metal=mat('#9ba0a0');
 for(const [key,f] of Object.entries(FIGURES)){
  if(key!=='info'&&key!=='name')continue;
  const panel=new T.Group();panel.name=key;panel.position.set(f.x,0,f.z);
  panel.rotation.y=key==='info'?-.22:.09;group.add(panel);
  const mid=f.foot+f.height/2;
  for(const s of [-1,1]){
   const h=key==='info'?f.foot+f.height:.94;
   box(panel,'support',.032,h,.037,s*(f.width/2+.016),h/2,0,metal);
  }
  box(panel,'frame',f.width+.05,f.height+.054,.045,0,mid,0,metal);
  const sheet=new T.Mesh(new T.PlaneGeometry(f.width,f.height),new T.MeshStandardMaterial({map:face(key==='info'),roughness:.82}));
  sheet.name='graphic-face';sheet.position.set(0,mid,.024);panel.add(sheet);
 }
 group.userData={measured:false,physicalAccess:false};
 return group;
}
