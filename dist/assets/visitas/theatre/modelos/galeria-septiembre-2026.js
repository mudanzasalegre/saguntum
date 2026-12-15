import * as T from '../../../vendor/three.module.js';

// A new local section from the September photo only. No link to the
// protected gallery photographed in March is known.
export function septemberGallery(){
 const g=new T.Group();g.name='Tramo de galería fotografiado en septiembre de 2026';
 g.userData={survey:false,physicalAccess:false};
 const R=.90,S=1.77,zEnd=-8.20,opening=[-4.25,-3.22],near=-.35;
 const frac=n=>{const x=Math.sin(9.71+n*18.77)*74623.41;return x-Math.floor(x);};
 function surfaces(kind){
  const n=192,b=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4,v=y/n,u=x/n;
   const fine=frac(x*27+y*357)-.5,f=kind==='floor';
   const wave=Math.sin(u*19+2.7*Math.sin(v*9)+v*18)*Math.cos(v*17-u*19);
   const patches=wave*(f?10:21)+11*Math.sin(u*68+v*87)*Math.sin(v*64-u*33);
   const rough=patches+9*frac(11+Math.floor(x/4)+Math.floor(y/3)*241);
   const p=(f?132:144)+fine*(f?27:40)+rough;
   b.set([p,p-14,p-31,255],k);
  }
  const t=new T.DataTexture(b,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;
 }
 const p=surfaces('wall'),f=surfaces('floor');
 const wall=new T.MeshStandardMaterial({color:'#ded5c5',map:p,bumpMap:p,bumpScale:.036,side:T.DoubleSide});
 const ground=new T.MeshStandardMaterial({vertexColors:true,map:f,bumpMap:f,bumpScale:.019,side:T.DoubleSide});
 const soot=new T.MeshStandardMaterial({color:'#594b3d',side:T.DoubleSide});
 const pale=new T.MeshStandardMaterial({color:'#beb3a2',side:T.DoubleSide});
 function geom(name,mat,pos,uv,colors){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(colors)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();const obj=new T.Mesh(geo,mat);obj.name=name;g.add(obj);return obj;
 }
 function quad(name,mat,a,b,c,d,uu=1,vv=1){
  return geom(name,mat,[...a,...b,...c,...a,...c,...d],[0,0,uu,0,uu,vv,0,0,uu,vv,0,vv]);
 }
 const shell=[],uv=[];
 for(let i=0;i<42;i++){
  const a=i/42*Math.PI,b=(i+1)/42*Math.PI,P=(q,z)=>[R*Math.cos(q),S+R*Math.sin(q),z];
  shell.push(...P(a,near),...P(b,near),...P(b,zEnd),...P(a,near),...P(b,zEnd),...P(a,zEnd));
  uv.push(a,0,b,0,b,7,a,0,b,7,a,7);
 }
 geom('Bóveda de lectura, altura no medida',wall,shell,uv);
 const side=(x,a,b,low,high)=>quad('Paño de galería',wall,[x,low,a],[x,low,b],[x,high,b],[x,high,a],Math.abs(b-a),high-low);
 side(R,near,zEnd,0,S);
 side(-R,near,opening[1],0,S);side(-R,opening[0],zEnd,0,S);
 side(-R,opening[1],opening[0],1.62,S);
 for(const z of opening)quad('Retorno breve de la abertura',pale,[-R,0,z],[-1.11,0,z],[-1.11,1.62,z],[-R,1.62,z]);
 const pGround=[],gUV=[],colors=[],col=new T.Color(),cols=26,rows=124;
 function floorPoint(i,j){
  const x=R*(i/cols*2-1),z=T.MathUtils.lerp(near,zEnd,j/rows);
  const mark=Math.exp(-Math.pow((z+2.89+.027*Math.sin(x*5))/.072,2));
  const day=Math.exp(-Math.pow((z+3.68+.54*(x+.48))/.61,2)-Math.pow((x+.08)/1.04,2));
  col.setRGB(.91+.03*day-.34*mark,.83+.14*day-.34*mark,.73+.27*day-.32*mark);
  pGround.push(x,.006,z);gUV.push(x*1.1,z*1.12);colors.push(col.r,col.g,col.b);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)for(const [x,y] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])floorPoint(x,y);
 geom('Piso con línea de junta y luz lateral interpretadas',ground,pGround,gUV,colors);
 const arch=new T.Shape();arch.moveTo(-R,0);arch.lineTo(R,0);arch.lineTo(R,S);
 for(let i=1;i<=38;i++){const a=i/38*Math.PI;arch.lineTo(R*Math.cos(a),S+R*Math.sin(a));}arch.closePath();
 const end=new T.Mesh(new T.ShapeGeometry(arch),wall);end.material=soot;end.position.z=zEnd;end.name='Límite neutro del encuadre';g.add(end);
 const day=new T.PointLight('#b7d5ff',15,7,2);day.position.set(-1.04,1.17,-3.62);g.add(day);
 const warm=new T.PointLight('#ffdeb0',5.1,6.6,2);warm.position.set(.03,2.52,-6.38);g.add(warm);
 return g;
}
