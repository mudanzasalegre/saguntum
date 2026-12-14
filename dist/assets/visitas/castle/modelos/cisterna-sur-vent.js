import * as T from '../../../vendor/three.module.js';

// Local elevation study, from the two published surface photographs.
// It does not georeference a vent or reproduce its top, shaft or connection.
export function buildForumVentExterior(){
 const g=new T.Group(),face0=-2.03,face1=2.15,base=.19,height=1.31,r=.49;
 g.name='Respiradero del Foro — frente exterior interpretativo';
 const rand=n=>{const f=Math.sin(63.237*n+.661)*43758.54;return f-Math.floor(f);};
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.98,side:T.DoubleSide});
 const groutMap=(()=>{
  const n=96,d=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=y*n+x,v=203+rand(k+25)*27+9*Math.sin(x*.45)*Math.cos(y*.68);d.set([v,v,v,255],k*4);
  }
  const m=new T.DataTexture(d,n,n);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;
  m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;return m;
 })();
 const mortar=material('#ad9475'),plaster=material('#b5aa9a');
 for(const m of [mortar,plaster]){m.map=groutMap;m.bumpMap=groutMap;m.bumpScale=.008;}
 const stone=['#ad9c84','#bbb09d','#c2b6a1','#b5a18a','#c8bcaa','#a49687','#c4b197'].map(material);
 const clay=['#a47250','#a36748','#ba8967','#925d45'].map(material);
 const foot=['#b39e80','#b8a286','#a58e6f','#bcaa90'].map(material);
 const point=(a,y,R)=>[Math.sin(a)*R,y,Math.cos(a)*R];
 const make=(buf,mat,name)=>{
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(buf,3));geo.computeVertexNormals();
  if(mat.map){
   const uv=[];
   for(let i=0;i<buf.length;i+=3)uv.push(Math.atan2(buf[i],buf[i+2])*1.55,buf[i+1]*2.1);
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  }
  const o=new T.Mesh(geo,mat);o.name=name;g.add(o);if(mat.map)o.userData.proceduralGrain=true;return o;
 };
 const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
 const lip=a=>.010*Math.sin(a*7.7)+.011*Math.cos(a*13.8);
 const shell=(a,b,y0,y1,radius,k,name)=>{
  const p=[];
  for(let i=0;i<36;i++){
   const t=a+(b-a)*i/36,s=a+(b-a)*(i+1)/36;
   const lower=z=>typeof y0==='function'?y0(z):y0,upper=z=>typeof y1==='function'?y1(z):y1;
   quad(p,point(t,lower(t),radius),point(s,lower(s),radius),point(s,upper(s),radius),point(t,upper(t),radius));
  }
  make(p,k,name);
 };
 shell(face0,face1,base,a=>height+lip(a)-Math.max(0,Math.abs(a)-1.4)*.105,r,mortar,'Soporte exterior de mortero');
 shell(.86,face1,base-.009,a=>height-.12+.038*Math.cos(a*4),r+.004,plaster,'Resto de revoco en el lateral');
 shell(face0,face1,.026,base+.029,r+.095,mortar,'Arranque más ancho');
 const putStone=({a,b,y,h,seed,R,brick=false,chip=false,k})=>{
  const mid=(a+b)*.5,w=b-a,dh=h-y;
  const ring=brick?[[a,y+dh*.04],[b,y],[b-w*.025,h],[a+w*.020,h-dh*.07]]:
   [[a+w*.09,y+dh*.20],[a+w*.34,y],[b-w*.06,y+dh*.10],[b,h-dh*.31],[b-w*.20,h],[a+w*.16,h-dh*.08],[a,h-dh*.38]];
  const outer=ring.map(([a,t],i)=>point(mid+(a-mid)*.81,y+dh*.5+(t-y-dh*.5)*.81,R+.014+(brick?.006:.012*rand(seed+i*3))));
  const inner=ring.map(([a,t])=>point(a,t,R-.018));
  const midP=point(mid,y+dh*.48,R+.018+(brick?.004:.010*rand(seed+.5)));
  const p=[];
  for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length;quad(p,inner[i],inner[j],outer[j],outer[i]);
   p.push(...outer[i],...outer[j],...midP);
  }
  make(p,k,chip?'Piedra menuda entre juntas':brick?'Fragmento fino de ladrillo':'Piedra de contorno irregular');
 };
 for(let row=0;row<10;row++){
  let a=face0-.003,i=0;
  while(a<1.10){
   const seed=row*79+i*7.3,brick=rand(seed+.32)<.28;
   const b=Math.min(.91+Math.sin(row*1.1)*.25,a+.21+.31*rand(seed+1)+(brick?.12:0));
   if(b-a<.08)break;
   const a0=a+.006,b0=b-.005,y0=base+(height-base)*row/10+(rand(seed+3)-.45)*.039;
   const h=Math.min(height+lip((a+b)*.5),y0+(height-base)/10*(brick?.64:.97));
   putStone({a:a0,b:b0,y:y0,h,seed,R:r,brick,k:(brick?clay:stone)[Math.floor(rand(seed+5)*(brick?clay:stone).length)]});
   if(row<9&&rand(seed+317)<.57){
    const c=a+(b-a)*.15;
    putStone({a:c,b:c+(b-a)*.28,y:h+.002,h:Math.min(height+lip(c),h+.019),seed:seed+313,R:r-.005,brick:true,chip:true,k:stone[1+(i%3)]});
   }
   a=b;i++;
  }
 }
 for(let i=0;i<15;i++){
  const a=face0+i*(face1-face0)/15,step=(face1-face0)/15;
  putStone({a:a+.008,b:a+step-.013,y:.028+rand(i+177)*.025,h:base+.008+rand(i*3+.4)*.060,seed:i+841,R:r+.097,k:foot[i%foot.length]});
 }
 const soil=new T.Mesh(new T.CircleGeometry(.96,48),material('#9f8c71'));
 soil.name='Base esquemática, no terreno medido';soil.rotation.x=-Math.PI*.5;g.add(soil);
 g.userData={fragmentOnly:true,openCrownNotDocumented:true,georeferenced:false,navigable:false};
 return g;
}
