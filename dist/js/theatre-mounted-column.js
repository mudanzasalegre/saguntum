// Shared rendering of the one reconstructed column seen in the
// images of the rehabilitated stage. This is not a Roman-era restitution.
import * as THREE from '../assets/vendor/three.core.js';
const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};
const quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
export function appendMountedStageColumn(b,K){
 const anastylosis={x:9.48,z:-8.98,deck:1.2,height:11.16};
 const ashlar=K('fragmentos','interpretation','displayAshlar'),fill=K('fragmentos','interpretation','displayFill'),carved=K('fragmentos','interpretation','displayCarved');
 const grain=K('fragmentos','interpretation','displayStoneGrain');
 const displayBox=(key,w,d,y0,y1,dx=0,dz=0,tint=1)=>{
  const {x,z,deck}=anastylosis;
  b.box(key,x+dx,deck+(y0+y1)/2,z+dz,w,y1-y0,d,0,tint);
 };
 function chippedBlock(key,w,d,y0,y1,seed,dx=0,dz=0,frontJoint=null){
  const {x,z,deck}=anastylosis;
  const cut=Math.min(w,d)*.078,rx=w/2,rz=d/2;
  const ring=[[-rx+cut,-rz],[-rx,-rz+cut],[-rx,rz-cut],[-rx+cut,rz],[rx-cut,rz],[rx,rz-cut],[rx,-rz+cut],[rx-cut,-rz]];
  const loop=(y,s)=>ring.map(([a,c],i)=>[x+dx+a*s,z+dz+c*s,deck+y+(noise(seed+i)*2-1)*.019]).map(([a,c,h])=>[a,h,c]);
  const bottom=loop(y0,.96),top=loop(y1,.99);
  for(let i=0;i<8;i++){
   const j=(i+1)%8,p=[];
   if(i===3&&frontJoint){
    // Visible joint between both moulded fragments. Balaguer and Dorieo
    // show the seam in the front, not the assembly behind the stones.
    const blend=(a,c,t)=>a.map((v,k)=>v+(c[k]-v)*t);
    const uv=(a,c,u)=>blend(a,c,u);
    const [lo,hi]=frontJoint,half=.018/w;
    const a=bottom[i],c=bottom[j],d=top[j],e=top[i];
    const l=uv(a,c,lo-half),r=uv(a,c,lo+half),t=uv(e,d,hi-half),u=uv(e,d,hi+half);
    const inset=k=>[k[0],k[1],k[2]-.037];
    const kl=inset(l),kr=inset(r),kt=inset(t),ku=inset(u);
    quad(p,a,l,t,e);quad(p,r,c,d,u);
    const rim=[],bed=[];
    quad(rim,l,kl,kt,t);quad(rim,kr,r,u,ku);
    quad(rim,l,r,kr,kl);quad(rim,kt,ku,u,t);
    quad(bed,kl,kr,ku,kt);
    b.raw(key,rim,.77);b.raw(key,bed,.635);
   }else quad(p,bottom[i],bottom[j],top[j],top[i]);
   p.push(x+dx,deck+y1,z+dz,...top[i],...top[j]);
   p.push(x+dx,deck+y0,z+dz,...bottom[j],...bottom[i]);
   // Gentle variation by face, not a copied photograph or fake inscription.
   b.raw(key,p,.87+noise(seed+i*11)*.13);
  }
 }
 function mouldedProfile(key,levels,tint=1,facets=24){
  const {x,z,deck}=anastylosis;
  const points=levels.map(([y,r])=>new THREE.Vector2(r,deck+y));
  const g=new THREE.LatheGeometry(points,facets);
  b.geometry(key,g,new THREE.Matrix4().makeTranslation(x,0,z),tint);g.dispose();
 }
 // Gris a dos hiladas, juntas de pocas centésimas y reverso de soporte claro.
 displayBox(fill,1.30,1.14,0,.24);
 displayBox(fill,1.02,.52,.24,1.62,0,-.31);
 chippedBlock(grain,1.02,.64,.24,.84,379,0,.18);
 chippedBlock(grain,1.01,.64,.87,1.45,907,0,.18);
 chippedBlock(carved,1.33,.79,1.45,1.56,329,0,.11,[.48,.506]);
 chippedBlock(carved,1.48,.86,1.56,1.66,855,0,.10,[.506,.49]);
 mouldedProfile(fill,[[1.65,.43],[1.72,.43],[1.77,.35],[1.83,.34],[1.88,.28]]);
 mouldedProfile(grain,[[1.88,.29],[3.57,.267]],.92,28);
 mouldedProfile(fill,[[3.57,.267],[5.29,.251]],1,28);
 // Transiciones visibles y relieves de silueta, sin inventar hojas ni talla.
 mouldedProfile(carved,[[5.29,.252],[5.40,.27],[5.48,.28],[5.62,.35],[5.77,.31],[5.91,.37],[6.02,.42]],.92,16);
 chippedBlock(carved,.93,.84,6.00,6.12,841);
 chippedBlock(carved,1.06,.92,6.12,6.35,810);
 chippedBlock(carved,1.13,.97,6.39,6.49,920);
 // The front of the interposed light block shows a shallow framed
 // panel in Pepa Balaguer’s close-up and Dorieo’s oblique view. Keep the
 // original envelope, make only the face toward the cavea recessed.
 const panel={width:1.01,depth:.90,base:6.50,top:7.23,reveal:.036,border:.091,upper:.105,lower:.088};
 const {width:pw,depth:pd,base:pb,top:pt,reveal:pr,border:pe,upper:pu,lower:pl}=panel;
 displayBox(fill,pw,pd-pr,pb,pt,0,-pr/2,.935);
 const faceZ=(pd-pr)/2;
 displayBox(fill,pw,pr,pb,pb+pl,0,faceZ,.975);
 displayBox(fill,pw,pr,pt-pu,pt,0,faceZ,.99);
 for(const side of [-1,1])displayBox(fill,pe,pr,pb+pl,pt-pu,side*(pw-pe)/2,faceZ,.985);
 displayBox(fill,1.58,.26,6.52,6.76,-.55,-.49);
 mouldedProfile(fill,[[7.24,.39],[7.34,.37],[7.41,.295]]);
 mouldedProfile(ashlar,[[7.41,.291],[8.49,.282]],.91,28);
 mouldedProfile(ashlar,[[8.48,.266],[8.52,.266]],.74,28);
 mouldedProfile(ashlar,[[8.51,.279],[9.66,.264]],.94,28);
 mouldedProfile(ashlar,[[9.65,.25],[9.70,.25]],.73,28);
 mouldedProfile(ashlar,[[9.69,.266],[10.61,.251]],.89,28);
 const metal=K('fragmentos','interpretation','metal');
 mouldedProfile(metal,[[10.51,.260],[10.61,.259]],.91);
 // PIAATRE IMG_2367 (28 Oct 2019) and Dorieo (2011) show the visible
 // tie returning from the dark collar to the adjacent brick pier.
 // Align it within the existing model, without inventing fixtures.
 const h=anastylosis.deck+10.56;
 const from=new THREE.Vector3(anastylosis.x,h,anastylosis.z),to=new THREE.Vector3(8.63,h,-9.650);
 const direction=to.clone().sub(from).normalize();
 from.addScaledVector(direction,.254);
 const axis=to.clone().sub(from),length=axis.length(),size=.035;
 const transform=new THREE.Matrix4().compose(from.clone().lerp(to,.5),
  new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()),new THREE.Vector3(size,length,size));
 b.geometry(metal,b.boxGeo,transform,.91);
 mouldedProfile(carved,[[10.60,.252],[10.75,.263],[10.88,.315],[11.00,.379],[11.06,.329],[11.11,.368]],.93,16);
 chippedBlock(carved,.73,.68,11.06,11.16,909);
 return {...anastylosis,scenicBlockFront:{...panel,interpretive:true,open:false}};
}

// A synthetic, tileable surface. The two rough courses and the lower shaft
// are contrasted in the reference photos with the plain, light infill.
// Do not derive a lithology, a scale of wear, or masonry joints from these.
export const COLUMN_STONE_FINISH=Object.freeze({color:'#b8b2a7',roughness:1,bump:.010});
export function makeColumnStoneGrain(T){
 const n=512,canvas=document.createElement('canvas');
 canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n),d=img.data;
 const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
 function field(x,y,step,salt){
  const u=x/step,v=y/step,i=u|0,j=v|0,p=n/step;
  const at=(a,b)=>noise((a%p)*1777+(b%p)*4729+salt);
  return lerp(lerp(at(i,j),at(i+1,j),ease(u-i)),lerp(at(i,j+1),at(i+1,j+1),ease(u-i)),ease(v-j));
 }
 for(let y=0;y<n;y++) for(let x=0;x<n;x++){
  const mottles=field(x,y,32,331),facets=field(x,y,8,1213),fine=field(x,y,2,8711);
  const scatter=noise(1673+x*29+y*557),hue=field(x,y,16,3311)-.5;
  const pore=Math.max(0,.27-facets)*(-68-26*fine)*(mottles*.62+.69);
  const lift=(mottles-.5)*22+(facets-.5)*30+(fine-.5)*36+(scatter-.5)*16+pore;
  const i=4*(y*n+x);
  d[i]=224+lift+hue*12;d[i+1]=222+lift;d[i+2]=218+lift-hue*10;d[i+3]=255;
 }
 ctx.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 return map;
}
