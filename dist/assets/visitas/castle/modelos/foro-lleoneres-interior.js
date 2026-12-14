import * as T from '../../../vendor/three.module.js';

// Interpret the visible interior in Murbiter's 2013 report, not any one
// of the four rooms in Civera's measured plan. Do not extend unseen depth.
export function buildLleoneresInterior(){
 const group=new T.Group();group.name='Paso bajo fotografiado, sala no identificada';
 const R=1.25,S=1.61,left=-.25,right=1.03,top=1.29;
 const rand=n=>{const f=Math.sin(412.19+n*71.97)*43217.8;return f-Math.floor(f);};
 function texture(){
  if(typeof document==='undefined')return null;
  const n=256,c=document.createElement('canvas');c.width=c.height=n;
  const ctx=c.getContext('2d'),img=ctx.createImageData(n,n);
  const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
  function sample(x,y,s,k){
   const u=x/s,v=y/s,i=u|0,j=v|0,p=n/s;
   const at=(a,b)=>rand(k+(a%p)*577+(b%p)*433);
   return mix(mix(at(i,j),at(i+1,j),ease(u-i)),mix(at(i,j+1),at(i+1,j+1),ease(u-i)),ease(v-j));
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(y*n+x),big=sample(x,y,64,104),s=sample(x,y,16,853),fine=sample(x,y,4,557);
   const patch=Math.max(0,.39-s),grain=(big-.5)*51+(fine-.5)*23+(rand(3706+x*109+y*241)-.5)*35;
   img.data[k]=228+grain-patch*74;
   img.data[k+1]=222+grain-patch*125;
   img.data[k+2]=211+grain-patch*146;
   img.data[k+3]=255;
  }
  ctx.putImageData(img,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
 }
 const plasterMap=texture();
 const plaster=new T.MeshStandardMaterial({color:'#ded0b8',map:plasterMap,bumpMap:plasterMap,bumpScale:.018,roughness:1,side:T.DoubleSide});
 const ground=new T.MeshStandardMaterial({color:'#9b8669',map:plasterMap,bumpMap:plasterMap,bumpScale:.018,roughness:1});
 const dark=new T.MeshBasicMaterial({color:'#211a15',side:T.DoubleSide});
 const beyond=new T.MeshStandardMaterial({color:'#98816b',map:plasterMap,roughness:1,side:T.DoubleSide});
 const palette=['#c2af90','#b8a183','#cdbea2','#a78e74','#ad987c','#b9ac94'].map(color=>new T.MeshStandardMaterial({color,roughness:.98}));
 function mesh(geo,material,name,x=0,y=0,z=0){
  const m=new T.Mesh(geo,material);m.name=name;m.position.set(x,y,z);group.add(m);return m;
 }
 const box=(n,x,y,z,w,h,d,m)=>mesh(new T.BoxGeometry(w,h,d),m,n,x,y,z);
 const v=(x,y,z)=>[x,y,z],barrel=(a,z)=>v(-R*Math.cos(a),S+R*Math.sin(a),z);
 const face=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
 const verts=[];
 for(let i=0;i<48;i++){
  const a=i*Math.PI/48,b=(i+1)*Math.PI/48;
  face(verts,barrel(a,-.21),barrel(b,-.21),barrel(b,3.35),barrel(a,3.35));
 }
 face(verts,v(-R,0,-.21),v(-R,S,-.21),v(-R,S,3.35),v(-R,0,3.35));
 face(verts,v(R,0,-.21),v(R,0,3.35),v(R,S,3.35),v(R,S,-.21));
 const go=new T.BufferGeometry(),uv=[];
 for(let i=0;i<verts.length;i+=3)uv.push((Math.atan2(verts[i+1]-S,verts[i])+.23*verts[i+1])*.68,verts[i+2]*.94);
 go.setAttribute('position',new T.Float32BufferAttribute(verts,3));go.setAttribute('uv',new T.Float32BufferAttribute(uv,2));go.computeVertexNormals();
 mesh(go,plaster,'Bóveda y paredes del encuadre, sin prolongación');
 // Unequal shoulders: curved broken outline on the left, near-vertical
 // right reveal. The rest of the vault behind the wall is not reconstructed.
 const p=new T.Shape();
 p.moveTo(-R,-.02);p.lineTo(left-.035,-.02);p.lineTo(left,.60);
 p.lineTo(left-.015,.72);p.quadraticCurveTo(-.21,1.14,.11,1.231);
 p.lineTo(.29,1.281);p.lineTo(.53,top);p.lineTo(right-.023,top+.013);
 p.lineTo(right+.008,.46);p.lineTo(right-.015,-.02);p.lineTo(R,-.02);p.lineTo(R,S);
 for(let i=1;i<=38;i++){const a=i*Math.PI/38;p.lineTo(R*Math.cos(a),S+R*Math.sin(a));}
 p.closePath();
 const facing=plaster.clone();
 if(plasterMap){
  const c=document.createElement('canvas'),n=384;c.width=c.height=n;const ctx=c.getContext('2d');
  ctx.drawImage(plasterMap.image,0,0,n,n);const image=ctx.getImageData(0,0,n,n),d=image.data;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,hill=(a,b,w,h)=>Math.max(0,1-Math.hypot((u-a)/w,(v-b)/h));
   const stem=hill(.38,.51,.19,.53),crown=hill(.51,.21,.33,.14),loss=Math.max(stem,crown)*(.62+rand(x*17+y*113)*.38);
   const patch=hill(.73,.38,.30,.22);
   const i=(y*n+x)*4;
   d[i]=d[i]-45*loss+13*patch;d[i+1]=d[i+1]-59*loss+10*patch;d[i+2]=d[i+2]-71*loss+9*patch;
  }
  ctx.putImageData(image,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;facing.map=t;facing.bumpMap=t;
 }
 const gEnd=new T.ExtrudeGeometry(p,{depth:.20,bevelEnabled:false,curveSegments:18});
 const points=gEnd.attributes.position,tx=gEnd.attributes.uv;
 for(let i=0;i<points.count;i++)tx.setXY(i,(points.getX(i)+1.25)/2.5,Math.max(0,points.getY(i))/2.86);
 const end=mesh(gEnd,facing,'Testero con paso bajo asimétrico',0,0,-.20);
 box('Plano neutro más allá de lo visible',.34,.73,-1.03,1.86,1.53,.022,dark);
 box('Retorno próximo de la jamba derecha',1.045,.64,-.51,.118,1.3,.65,beyond);
 box('Suelo de tierra y restos',0,-.05,1.15,2.5,.10,4.41,ground);
 function tile(i,x,z,angle,w,d){
  const mat=palette[Math.floor(rand(1813+i*37)*palette.length)];
  const p=new T.Shape();p.moveTo(-w*.48,-d*.29);p.lineTo(-w*.37,-d*.50);p.lineTo(w*.44,-d*.47);
  p.lineTo(w*.50,d*.37);p.lineTo(w*.29,d*.48);p.lineTo(-w*.48,d*.46);p.closePath();
  const g=new T.ExtrudeGeometry(p,{depth:.014+rand(422+i)*.010,bevelEnabled:true,bevelSegments:1,bevelSize:.004,bevelThickness:.004});
  g.rotateX(-Math.PI/2);
  const m=mesh(g,mat,'Baldosa visible '+(i+1),x,.008,z);m.rotation.y=angle;
 }
 // Only two recognisable remnants, not a reinstated floor or exact count.
 const front=[[-.86,1.08,-.13],[-.65,1.07,-.04],[-.42,1.04,.04],[-.18,1.12,-.17],[.05,1.15,.35]];
 const back=[[.42,-.34,.025],[.65,-.34,0],[.85,-.35,.04],[.65,-.10,.06],[.87,-.095,-.08],[.48,.15,.06],[.86,.13,-.055]];
 [...front,...back].forEach(([x,z,a],i)=>tile(i,x,z,a,.205+rand(i+90)*.033,i<5?.31:.229));
 const rock=new T.IcosahedronGeometry(.053,0);
 for(let i=0;i<97;i++){
  const x=(rand(i*239+1029)-.5)*2.34,z=rand(i*341+181)*2.0+.01;
  if((z>=.86&&z<1.38&&x>-1.02&&x<.20)||x>.34&&z<.38)continue;
  const a=mesh(rock,palette[i%palette.length],'Detrito interpretativo',x,.006,z);
  a.rotation.set(rand(i*13)*2,rand(i*91)*4,rand(i*113)*3);
  const s=.26+rand(i*81)*.56;a.scale.set(s*1.25,s*.59,s);
 }
 return {group,end};
}
