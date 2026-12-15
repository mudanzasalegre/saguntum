import * as T from '../../../vendor/three.module.js';

// Local photographic reading, not a measured room or an access.
export function buildLleoneresDoor(){
 const group=new T.Group();group.name='Puerta interior fotografiada en 2013';
 group.userData={survey:false,physicalAccess:false};
 const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.99,...p});
 const seed=(x,y,k)=>{const a=Math.sin(x*63.1+y*227.7+k*19.1)*7919.314;return a-Math.floor(a);};
 function texture(wood){
  const n=192,bytes=new Uint8Array(n*n*4);
  const wave=(x,y,k)=>Math.sin(x*1.11+y*.42+k)*Math.cos(x*.57-y*.82+k);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,i=(x+y*n)*4;
   const band=wave(u*18,v*8,2)*16+wave(u*64,v*36,9)*8+(seed(x,y,3)-.5)*23;
   const vgrain=wood?Math.sin(u*166+v*1.55+1.6*wave(u*8,v*4,1))*12+wave(u*17,v*3,3)*18:0;
   const patch=wave(u*7,v*7,8)+.39*wave(u*27,v*18,1);
   const bare=T.MathUtils.smoothstep(patch,-.12,.60);
   const upper=T.MathUtils.smoothstep(v,.56,.90);
   const mottled=Math.max(0,wave(u*13,v*6,7)+.40*wave(u*47,v*17,2));
   const stains=wood?0:bare*(31+13*Math.sin(v*6))+upper*mottled*28;
   const a=wood?146:222;
   bytes[i]=a+band+vgrain-stains*.58;bytes[i+1]=a-(wood?37:7)+band+vgrain-stains;
   bytes[i+2]=a-(wood?71:16)+band+vgrain-stains*1.2;bytes[i+3]=255;
  }
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
 }
 const coat=texture(false),wood=texture(true);
 const plaster=mat('#eee8de',{map:coat,bumpMap:coat,bumpScale:.024});
 const timber=mat('#cba884',{map:wood,bumpMap:wood,bumpScale:.009});
 const lintel=mat('#a39475'),metal=mat('#664731'),floor=mat('#8d7452',{map:coat});
 const black=new T.MeshBasicMaterial({color:'#272220'});
 const shape=new T.Shape();shape.moveTo(-1.18,0);shape.lineTo(1.18,0);shape.lineTo(1.18,1.73);
 for(let i=1;i<=38;i++){const a=i/38*Math.PI;shape.lineTo(1.18*Math.cos(a),1.73+.90*Math.sin(a));}
 shape.closePath();
 const door=new T.Path();door.moveTo(.23,.05);door.lineTo(.22,1.72);door.quadraticCurveTo(.25,1.84,.32,1.85);
 door.lineTo(.89,1.87);door.lineTo(.88,.05);door.closePath();
 const eye=new T.Path();eye.absellipse(.39,2.14,.087,.083,0,Math.PI*2,true,.14);
 shape.holes.push(door,eye);
 function add(n,g,m,x=0,y=0,z=0,to=group){const o=new T.Mesh(g,m);o.name=n;o.position.set(x,y,z);to.add(o);return o;}
 function box(n,m,x,y,z,w,h,d,to=group){return add(n,new T.BoxGeometry(w,h,d),m,x,y,z,to);}
 const end=new T.ExtrudeGeometry(shape,{depth:.115,bevelEnabled:false,curveSegments:18});
 const pts=end.attributes.position,uv=end.attributes.uv;
 for(let i=0;i<pts.count;i++)uv.setXY(i,.50+pts.getX(i)/2.36,pts.getY(i)/2.63);
 add('Testero revocado con dos huecos separados',end,plaster,0,0,-.115);
 box('Fondo neutro; no se representa una sala siguiente',black,.53,1.12,-.17,.80,2.35,.025);
 box('Piso del encuadre',floor,0,-.055,1.0,2.36,.1,2.35);
 box('Umbral irregular, proporción visual',lintel,.55,.058,.018,.68,.11,.25);
 box('Marco superior sin cota',lintel,.56,1.82,.019,.66,.095,.075);
 const leaf=new T.Group();leaf.name='Hoja de tablones en posición fotográfica';leaf.position.set(.84,.13,.035);leaf.rotation.y=.30;group.add(leaf);
 [.136,.157,.128,.148].forEach((w,i)=>{
  const x=[-.068,-.217,-.362,-.501][i],h=1.62+(i%2)*.018;
  box('Tablón interpretativo',timber,x,h/2,0,w,h,.040,leaf);
 });
 for(const y of [.22,.82,1.44])box('Pletina visible en la foto cercana',metal,-.204,y,.033,.41,.035,.017,leaf);
 const rubbleMat=[mat('#8d775c'),mat('#9a8365'),mat('#ab9478')],rock=new T.IcosahedronGeometry(.118,0);
 for(let i=0;i<38;i++){
  const scale=.3+seed(i,12,1)*.70;
  const rockMesh=add('Piedra suelta interpretativa',rock,rubbleMat[i%3],-.98+.85*seed(i,4,0),.052+scale*.046,seed(i,6,0)*.59+.01);
  rockMesh.rotation.set(i*.65,i*.76,i*.41);rockMesh.scale.set(scale*(1.1+seed(i,12,8)*.49),scale*(.48+seed(i,8,2)*.37),scale);
 }
 return {group,leaf};
}
