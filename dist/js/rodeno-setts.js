import * as THREE from 'three';

// Authored approximation of the rodeno fans photographed at the foot of the
// stairs. This is a material only, not a reconstruction of individual setts.
export const pavingSpan=4.8;
const fanWidth=2.4,fanHeight=1.2;
const wrap=(n,m)=>((n%m)+m)%m;
const grain=n=>{const x=Math.sin(n*132.71+147.39)*43758.5453;return x-Math.floor(x);};
let master;
export function plazaSetts(){
 if(!master)master=paint();
 return {map:master.map.clone(),bump:master.bump.clone()};
}
function paint(){
 const size=1024,make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c;};
 const map=make(),relief=make(),albedo=map.getContext('2d'),height=relief.getContext('2d'),contexts=[albedo,height];
 for(const c of contexts)c.scale(size/pavingSpan,size/pavingSpan);
 albedo.fillStyle='#b9b3a5';height.fillStyle='#424242';
 for(const c of contexts)c.fillRect(0,0,pavingSpan,pavingSpan);
 const palette=['#967772','#9d817c','#987b74','#947772','#a68478','#a2857a','#996f69','#9b807b','#907875','#a08c85','#a98680','#908786'];
 const outline=(c,points)=>{c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();};
 for(let j=-1;j<5;j++)for(let k=-1;k<3;k++){
  const even=wrap(j,2)===0,cx=(k+(even?.5:1))*fanWidth,cy=j*fanHeight+1.57,fan=[];
  for(let i=0;i<=36;i++){
   const x=cx+fanWidth*(i/36-.5);
   fan.push([x,j*fanHeight-.24*Math.cos((x-cx)*2*Math.PI/fanWidth)]);
  }
  for(let i=36;i>=0;i--){
   const x=cx+fanWidth*(i/36-.5);
   fan.push([x,(j+1)*fanHeight-.24*Math.cos((x-cx+fanWidth/2)*2*Math.PI/fanWidth)]);
  }
  for(const c of contexts){c.save();outline(c,fan);c.clip();}
  for(let row=1;row<=17;row++){
   const radial=row*.118,offset=(row%2)*.49,sectors=Math.max(9,Math.ceil(Math.PI*radial/.149)),step=Math.PI/sectors;
   for(let col=-1;col<=sectors;col++){
    const seed=wrap(j,4)*39047+wrap(k,2)*5813+row*509+col*23+200;
    const edge=(c)=>-Math.PI/2+(c+offset+(grain(seed+(c-col)*23+5)-.5)*.24)*step;
    const a=edge(col)+.010/radial,b=edge(col+1)-.010/radial;
    if(b<=a)continue;
    const inner=radial-.050+grain(seed+9)*.010,outer=radial+.048-grain(seed+41)*.008;
    const p=(r,t)=>[cx+r*Math.sin(t),cy-r*Math.cos(t)];
    const f=Math.min(.09,.013/radial),cut=.013+grain(seed+21)*.004;
    const shape=[p(inner,a+f),p(inner,(a+b)*.5),p(inner,b-f),p(inner+cut,b),p(outer-cut,b),p(outer,b-f),p(outer,(a+b)*.5),p(outer,a+f),p(outer-cut,a),p(inner+cut,a)];
    outline(albedo,shape);albedo.fillStyle=palette[Math.floor(grain(seed+12)*palette.length)];albedo.fill();
    albedo.lineWidth=.004;albedo.strokeStyle='rgba(53,43,41,.25)';albedo.stroke();
    outline(height,shape);height.lineWidth=.008;height.strokeStyle='#878787';height.stroke();
    height.fillStyle=grain(seed+87)>.5?'#b8b8b8':'#ababab';height.fill();
   }
  }
  for(const c of contexts)c.restore();
 }
 for(let i=0;i<18000;i++){
  const x=grain(i*5+13)*pavingSpan,y=grain(i*19+23)*pavingSpan;
  albedo.fillStyle=i%2?'rgba(234,216,198,.16)':'rgba(59,47,45,.11)';
  albedo.fillRect(x,y,.002+grain(i+17)*.011,.002+grain(i+21)*.007);
 }
 const texture=(c,name,srgb)=>{
  const t=new THREE.CanvasTexture(c);t.name=name;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 };
 return {map:texture(map,'Sang Nova · rodeno dispuesto en abanicos',true),bump:texture(relief,'Sang Nova · relieve de juntas',false)};
}
