import * as T from '../assets/vendor/three.core.js';
import {axes,origin,streetFrame} from './street-frames.js';
import {beachWash} from './puerto-orilla.js';
import {sandLife,unbroken} from './puerto-arena.js';
import {beachParts,tennis,courts,arm} from './puerto-playa-data.js';
import {insideRing} from './territory-coordinates.js';
import {touchesSegment} from './territory-collision.js';
import {lightWindowSheet} from './context-joinery.js';
import {sign} from './street-building.js';

function terraceGlass(){
 // Each sheet runs continuously across one group of real mullions.
 // Warmth behind the panes is independent of the reflected blue sky.
 const w=256,h=192,data=new Uint8ClampedArray(w*h*4);
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const x=i/w,y=j/h,p=4*(i+w*j);
   const blur=4*Math.sin(x*17+y*3)+9*Math.sin(x*8.6);
   const grain=((i*2957+j*2137)%19-9)*.35;
   const blind=y>.835?.45:1;
   let tone=1-(1-y)*.34,lit=.45;
   const upper=.53+.04*Math.sin(10*x);
   const wall=y<upper||y>.663&&y<.698;
   const lamps=y>.691&&y<.742&&Math.cos(25*x)>.72;
   if(wall)tone*=.73;
   if((x>.256&&x<.277)||(x>.81&&x<.826)){tone*=.58;lit*=.44;}
   if(y<.292){
     const u=(x*5+.089)%1;
     const seat=y>.186&&y<.25&&u<.52;
     const foot=y<.226&&Math.abs(u-.27)<.048;
     if(foot||seat)tone*=.49;
     if(y>.251&&y<.266)tone*=1.53;
     lit*=.76;
   }
   if(lamps){tone=1.29;lit=.965;}
   const l=grain+blur*blind+(.846+Math.min(1,x*15,(1-x)*15)*.154)*tone*104;
   const sky=y>.64?39*(y-.64)/.36:0;
   data[p]=l-13+sky*.68+(lamps?56:0);data[p+1]=l+6+sky*.9;data[p+2]=l+11+sky;
   data[p+3]=lit*255;
 }
 const map=new T.DataTexture(new Uint8Array(data.buffer),w,h);
 map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;
 map.minFilter=T.LinearMipmapLinearFilter;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 map.name='Acristalamiento corrido del paseo';
 return map;
}

const red=0xa43530,ivory=0xf5ebd9,zinc=0xd0d1cb,limestone=0xceba97,iron=0x485153,shade=0x204c76;
const terrace=[0xe9ddd2,0xd1c4ad,0xe9dbcf,0xeae3d3];
const towards=(x,z,a)=>axes([x,z],[x+Math.cos(a),z+Math.sin(a)]);
const centre=ring=>ring.reduce(([x,z],[u,v])=>[x+u/ring.length,z+v/ring.length],[0,0]);

// The open booths, festival shade and former concrete arcade must never
// acquire the opaque walls or pedestrian envelope of an industrial hall.
export function beachfront({projectUtm,heightAt,meshHeightAt,sandHeight,compact=false}){
 const group=new T.Group();group.name='Platja del Port · del espigón a la Travessia';
 const stats={triangles:0,meshes:0,shades:0,posts:0,panes:0,kiosks:0,arcades:0,courts:0,rocks:0,rails:0};
 const {b,frame,finish}=streetFrame({projectUtm,heightAt,stats,group});
 const {box,face,tube,panel}=b;
 const obstacles=[],lines=[],glass=[];
 const at=(x,z)=>{
   const a=projectUtm(x,z);
   return (meshHeightAt?meshHeightAt(a.x,a.z):heightAt(a.x,a.z))+(meshHeightAt?.262:.302);
 };
 const solid=(p,r)=>obstacles.push([...p,r]);
 const segment=(a,b,r)=>lines.push([a,b,r]);
 function blocked(x,z,r){
   if(x<9095||x>9590||z<511||z>1771)return false;
   for(const [u,v,w]of obstacles){
     if((x-u)**2+(z-v)**2<=(r+w)**2)return true;
   }
   for(const [a,b,w]of lines)if(touchesSegment(x,z,r+w,a,b))return true;
   return false;
 }
 function pavilion(ring,number,colour,cap,h,solidRoof=false){
   const footprint=ring.map(p=>new T.Vector2(...p)),tri=T.ShapeUtils.triangulateShape(footprint,[]);
   const [x,z]=centre(ring);
   const base=at(x,z),roof=base+h;
   const side=T.ShapeUtils.area(footprint)>0?-1:1;
   frame(origin);
   for(const ids of tri)face(0xdcd5c6,...ids.map(i=>[ring[i][0],roof,ring[i][1]]));
   const span=Math.max(...ring.map(([a,c],i)=>Math.hypot(a-ring[(i+1)%ring.length][0],c-ring[(i+1)%ring.length][1])));
   for(let i=0;i<ring.length;i++){
     const a=ring[i],q=ring[(i+1)%ring.length],p=axes(a,q),l=p.L;
     if(l<.01)continue;
     // Columns and the fascia turn at the actual corners. Use smaller
     // modules along the folded sea-facing facade than at the street.
     const y0=base+.34,y1=roof-.61,mid=l*.5;
     const other=number===22&&(insideRing(...p.at(mid,.13*side),veranda));
     const portico=number===22&&other;
     frame(p);
     face(colour,[0,base-2,0],[l,base-2,0],[l,roof,0],[0,roof,0]);
     box(mid,roof-.233,0,l+.034,.54,.277,cap);
     box(mid,roof+.097,0,l+.035,.154,.197,cap);
     if(l<.77)continue;
     box(mid,roof-.516,side*.018,l,.068,.291,0xd6c6b1);
     if((solidRoof&&l<span*.64)||l<1.04||number===22&&l<1.18&&!portico)continue;
     const uprights=Math.max(1,Math.floor(l/(solidRoof?2.45:3.88)));
     const width=l/uprights;
     for(let j=0;j<uprights;j++){
       const u=(j+.5)*width,pier=Math.min(.515,width*.16),w=width-pier;
       const entrance=number===15&&i===4&&j===uprights-1;
       const sill=entrance?base-.044:solidRoof?base+.86:y0;
       box(u,(y1+sill)/2,side*.046,w,y1-sill,.104,0x423e37);
       const blue=[0xd5ecf2,0xf1edee,0xeff6f7,0xdbe7f0,0xf3eeeb];
       const panes=Math.max(1,Math.round(w/(compact?1.27:.924)));
       for(let k=0;k<panes;k++){
         const dx=w/panes,lo=u-w/2+k*dx+.033,hi=lo+dx-.066;
         glass.push([p,lo,hi,sill,y1,.118*side,entrance?0x99a7aa:blue[(i+j+k)%5],k/panes,(k+1)/panes]);
         if(k>0)box(lo-.034,(sill+y1)/2,side*.12,.063,y1-sill,.066,ivory);
       }
       if(!solidRoof){
         box(u,y1-.61,side*.13,w,.067,.083,zinc);
         if(entrance){
           box(u,base-.024,side*.16,w+.142,.161,.44,0xb49675);
           for(const d of [-.097,.097]){
             box(u+d,base+1.052,side*.199,.032,.462,.035,zinc);
             for(const y of [.862,1.24])box(u+d,base+y,side*.175,.032,.041,.092,zinc);
           }
         }else box(u,base+.316,side*.096,w+.05,.073,.169,ivory);
         if(!compact&&number!==22)box(u,y1-.067,side*.11,w,.125,.103,ivory);
       }
       for(const s of [-1,1])box(u+s*w*.5,(sill+y1)/2,side*.094,.071,y1-sill,.103,ivory);
       box(j*width+pier*.5,base+h*.47,side*.073,pier,h*.945,.161,solidRoof?cap:ivory);
     }
     if(number===15&&(i===4||i===5)){
       // Dark nameboard above the west-facing dining room.
       const front=side<0?axes(q,a):p;frame(front);
       const w=Math.min(l-.01,5.668),u=(i===4)===(side>0)?l-w*.5:w*.5;
       box(u,roof+.108,.121,w,.887,.17,0x283237);
       sign(face,'PLENAMAR',u,roof+.211,.212,w*.846,.383,ivory);
       sign(face,'RESTAURANTE',u,roof-.128,.212,w*.517,.163,0xbbbdba);
     }
   }
   frame(origin);
   if(number===22)for(let k=-1;k<=1;k++){
     const f=towards(9331-k*4.4,1049+k*5.29,-.875);frame(f);
     box(0,roof+.312,0,3.8,.634,2.25,red);
     box(0,roof+.661,0,3.88,.094,2.29,0xbc6c5a);
     for(const s of [-1,1])box(.7*s,roof+.875,0,.29,.45,.29,0xd5c8b7);
   }
   stats.arcades++;
 }
 function canopy(p,w,d,{tint=ivory,rise=1.36,h=3.12,hip=false,slight=false}={}){
   frame(p);
   const y=at(p.x,p.z)+h;
   const x0=-w*.5,x1=w*.5,z0=-d*.5,z1=d*.5;
   const corner=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
   for(const [i,[x,,z]]of corner.entries()){
     const u=x*.934,v=z*.934,a=p.at(u,v),ground=at(...a);
     tube([u,ground-.57,v],[u,y+.04,v],hip?.131:.066,hip?0xdbd1be:zinc,.062,compact?4:7);
     box(u,ground+.12,v,hip?.48:.236,.49,hip?.48:.236,hip?limestone:zinc);
     solid(a,hip?.24:.113);
     const k=corner[(i+1)%4];
     tube([x,y-.056,z],[k[0],y-.056,k[2]],hip?.103:.064,zinc,.061);
     const top=[0,y+rise,0];
     if(slight){
       const g=(i%2?.207:-.207);
       face(tint,[x,y+g,z],[k[0],y-g,k[2]],top);
       face(tint,[x,y+g,z],[k[0],y-g,k[2]],[k[0],y-.15-g,k[2]],[x,y+g-.15,z]);
     }else{
       const inset=[x*.265,y+rise*.512,z*.265],end=[k[0]*.265,y+rise*.512,k[2]*.265];
       face(tint,[x,y,z],k,end,inset);
       face(tint,inset,end,top);
       face(tint,[x,y-.204,z],[k[0],y-.204,k[2]],k,[x,y,z]);
       if(!compact)tube([x,y-.03,z],inset,.019,zinc,.019,4);
     }
     stats.posts++;
   }
   tube([0,y+rise-.015,0],[0,y+rise+.112,0],.065,zinc,.023);
   stats.shades++;
 }
 function shop(ring){
   // A hip with buff edges and a recessed service shutter. Only the
   // sill and shutter project beyond the original plot.
   const [x,z]=centre(ring),y=at(x,z),roof=y+2.94;
   frame(origin);
   for(const [i,a]of ring.entries()){
     const q=ring[(i+1)%ring.length];
     segment(a,q,.02);
     face(0xd9c298,[a[0],y-1.6,a[1]],[q[0],y-1.6,q[1]],[q[0],roof,q[1]],[a[0],roof,a[1]]);
     face(0x95836e,[a[0],roof,a[1]],[q[0],roof,q[1]],[x,roof+1.79,z]);
   }
   for(const [i,a]of ring.entries()){
     const q=ring[(i+1)%ring.length],line=axes(a,q),l=line.L;
     frame(line);
     box(l*.5,roof,0,l+.27,.21,.617,0xc0ad8e);
     if(l<2.8)continue;
     const side=insideRing(...line.at(l*.5,.14),ring)?-1:1;
     const w=Math.min(l-.79,4.52);
     box(l*.5,y+1.59,side*.032,w,1.56,.158,i%2?0xb7b8b2:0x5e756e);
     box(l*.5,y+.812,side*.23,w+.17,.128,.537,ivory);
     for(let j=-1;j<=1;j++)box(l*.5+j*w*.49,y+1.6,side*.094,.096,1.71,.085,ivory);
     if(!compact)for(let j=0;j<7;j++)box(l*.5,y+2.15+.069*j,side*.142,w,.026,.067,0x969181);
   }
   stats.kiosks++;
 }
 const veranda=beachParts.find(([s,i])=>!s&&i===18)[2];
 for(const [south,id,ring]of beachParts){
   const [x,z]=centre(ring);
   if(south){
     if([22,27].includes(id))shop(ring);
     else canopy(towards(x,z,.351),8.24,8.07);
   }else if([15,16,22].includes(id)){
     pavilion(ring,id,red,red,id===22?4.7:3.84);
   }else if(id===19||id===20){
     pavilion(ring,id,0xf2eed9,0xc9cbc5,id===19?3.72:4.15,true);
   }else if(id===17){
     for(let i=-1;i<=1;i++){
       const f=towards(x-i*2.83,z+i*7.71,.352);
       if(i===1)shop(ring.slice(0,2).concat([f.at(4.17,-4.13),f.at(-4.17,-4.13)]));
       else canopy(f,8.29,8.14);
     }
   }else if([12,14].includes(id)){
     canopy(towards(x,z,.353),8.25,8.0);
   }else if(id===11||id===10){
     shop(ring);
   }else if([7,8,9].includes(id)){
     pavilion(ring,id,0xe2caa5,0xf6f0df,3.06,true);
   }
 }
 b.section('Plenamar, la heladería y puestos del paseo');
 finish('Pabellones de playa · patios, chiringuitos y terrazas');
 for(const [p,l,r,y,h,z,tint,u,v]of glass){
   frame(p);
   panel(tint,[u,0,v,1],[l,y,z],[r,y,z],[r,h,z],[l,h,z]);
 }
 stats.panes=glass.length;
 const glazing=finish('Miradores acristalados de la playa',null);
 const map=terraceGlass();
 Object.assign(glazing.material,{roughness:.27,map});
 glazing.userData.ownedResources={textures:[map]};
 lightWindowSheet(glazing.material);

 // Tensioned fabric sails, with alternating high and low corners.
 for(let i=0;i<5;i++){
   canopy(towards(9327.35-i*1.14,1092.86+i*5.87,.185),5.87,5.78,
     {tint:i%2?ivory:0x365796,h:3.37,rise:.15,slight:true});
 }
 for(let i=0;i<3;i++){
   canopy(towards(9306.09,1099.94+i*5.92,-.044),5.89,5.78,
      {tint:i%2?ivory:0x3c5c95,h:3.28,rise:.14,slight:true});
 }
 canopy(towards(9308.93,1079.98,-.673),10.18,7.92,{slight:true,h:3.74,rise:.44});
 // Garden beyond the car park. Canopies are separate from the small
 // enclosed service buildings and from the older OSM whole-lot polygon.
 for(const [x,z]of [[9242,1250.4],[9238.58,1259.9],[9258.24,1255.74],[9254.76,1265.18],[9263,1271.03]]){
   canopy(towards(x,z,.353),9.33,9.34,{tint:0xf8f2e7,h:3.76,rise:2.33});
 }
 function furniture(x,z,a,colour,withUmbrella=false){
   const f=towards(x,z,a),y=at(x,z);
   frame(f);
   solid([x,z],.41);
   box(0,y+.784,0,.81,.078,.796,ivory);
   tube([0,y-.126,0],[0,y+.761,0],.078,iron);
   box(0,y+.075,0,.48,.082,.48,iron);
   for(const s of [-1,1]){
     box(0,y+.479,s*.723,.396,.061,.434,colour);
     box(0,y+.657,s*.924,.403,.396,.055,colour);
     if(!compact){
       for(const dx of [-.169,.169])for(const dz of [-.171,.171]){
         tube([dx,y-.145,dz+s*.724],[dx,y+.464,dz+s*.724],.021,iron,.019,4);
       }
     }else box(0,y+.228,s*.72,.203,.48,.174,colour);
   }
   if(!withUmbrella)return;
   tube([0,y+.773,0],[0,y+2.873,0],.041,zinc,.026);
   for(let i=0;i<10;i++){
     const v=j=>[1.32*Math.cos(j*.62831853),y+2.184,1.32*Math.sin(j*.62831853)];
     face(i%5===1?ivory:colour,v(i),v(i+1),[0,y+2.816,0]);
     tube([0,y+2.762,0],v(i),.013,zinc,.016,3);
   }
 }
 const deck=axes([9331,1068.8],[9345.6,1043.1]);
 frame(deck);
 const roof=at(...deck.at(15,0))+3.11;
 for(let i=0;i<9;i++){
   const x0=deck.L*i/9,x1=deck.L*(i+1)/9;
   face(i%2?0xd4e1dc:0xf1eddc,[x0,roof+.37,-4.95],[x1,roof+.37,-4.95],[x1,roof,1.35],[x0,roof,1.35]);
   for(const z of [-4.94,1.37])box((x0+x1)*.5,roof+(z<0?.35:0),z,x1-x0,.131,.126,iron);
   tube([x0,roof+.35,-4.95],[x0,roof,1.36],.054,zinc);
   const p=deck.at(x0,1.31);
   tube([x0,roof,1.31],[x0,at(...p)-.31,1.31],.058,iron);
   solid(p,.077);
 }
 for(let i=0;i<8;i++){
   furniture(...deck.at(1.73+i*3.65,-.421),-1.053,terrace[i%4]);
   if(i>0&&i<7)furniture(...deck.at(2.14+i*3.69,3.54),-1.053,i%2?red:ivory,true);
 }
 b.section('Lonetas y veladores');
 finish('Concòrdia · pérgolas y sombra de verano');
 // Play area has three rubber floors and two A-frames, not solid blocks.
 function swings(x,z,a,yellow){
   const f=towards(x,z,a),y=at(x,z);
   frame(f);
   for(const s of [-1,1])for(const t of [-1,1]){
     tube([s*2.85,y-.165,t*1.194],[s*2.85,y+2.68,0],.091,yellow?0xdeac33:red);
     solid(f.at(s*2.85,t*1.194),.092);
   }
   tube([-3.09,y+2.7,0],[3.09,y+2.7,0],.113,shade,.113,8);
   for(const u of [-1.34,1.34]){
     for(const side of [-.33,.33])tube([u+side,y+2.66,0],[u+side,y+.49,0],.019,iron);
     box(u,y+.505,0,.721,.107,.323,shade);
   }
 }
 swings(9293.66,1076.4,1.989,false);
 swings(9287.93,1096.34,.413,true);
 function slide(x,z,a){
   const f=towards(x,z,a),y=at(x,z);
   frame(f);
   for(const dx of [-.82,.82])for(const dz of [-.775,.775]){
     tube([dx,y-.11,dz],[dx,y+3.01,dz],.077,shade);
     solid(f.at(dx,dz),.081);
     face(0x288478,[dx,y+2.96,dz],[-dz/.775*.82,y+2.96,dx/.82*.775],[0,y+3.93,0]);
   }
   for(let j=0;j<7;j++){
     box(-.97-j*.211,y+1.49-j*.218,0,.272,.118,1.26,0xdb8d42);
   }
   box(0,y+1.484,0,1.84,.17,1.71,red);
   for(const s of [-1,1]){
     tube([.81,y+1.622,s*.378],[3.45,y+.367,s*.378],.118,red);
     box(0,y+1.926,s*.78,1.62,.766,.094,0xeeb837);
   }
   face(0xb7bbb4,[.83,y+1.55,-.34],[3.48,y+.313,-.34],[3.48,y+.313,.34],[.83,y+1.55,.34]);
   box(3.683,y+.296,0,.495,.046,.74,zinc);
 }
 slide(9295.42,1081.21,.415);slide(9283.19,1106,.415);
 b.section('Juegos infantiles');
 // Mesh is translucent at a distance and open between the service lines.
 const link=[];
 function wire(a,c,h,net=false,screen=false){
   const p=axes(a,c),n=net?1:Math.ceil(p.L/3.62);
   const ground=x=>at(...p.at(x,0));
   segment(a,c,.065);
   frame(p);
   for(let i=0;i<=n;i++){
     const u=p.L*i/n,y=ground(u),height=y+h;
     tube([u,y-.34,0],[u,height+.093,0],net?.047:.051,screen?0x2a5452:iron);
     if(i===n)continue;
     const v=p.L*(i+1)/n,t=ground(v);
     tube([u,height,0],[v,t+h,0],net?.034:.024,net?ivory:iron);
     if(screen)face(0x275958,[u,y+.044,0],[v,t+.044,0],[v,t+2.034,0],[u,y+2.034,0]);
     link.push([p,u,v,y,t,h,net]);
   }
 }
 for(const [x,z]of tennis){
   const f=towards(x,z,.353);
   wire(f.at(-6.34,0),f.at(6.34,0),.968,true);
   stats.courts++;
 }
 for(let i=0;i<courts.length;i++){
   const a=courts[i],q=courts[(i+1)%courts.length];
   if(i===2){
     const f=axes(a,q);
     wire(a,f.at(6,0),3.12);wire(f.at(7.84,0),q,3.12);
   }else wire(a,q,3.12,false,i===0||i===3);
 }
 b.section('Vallas y redes de las tres pistas');
 finish('Tenis y juegos de la Concòrdia');
 // Repeating string pattern instead of thousands of individual wires.
 for(const [p,u,v,y,t,h,net]of link){
   const scale=net?1:1.75;
   frame(p);
   panel(net?0x514f47:0x56655e,[0,0,(v-u)/scale,h/scale],[u,y,0],[v,t,0],[v,t+h,0],[u,y+h,0]);
 }
 const fence=finish('Malla del cerramiento y red de tenis',null,false);
 const pixels=new Uint8Array(128*128*4);
 for(let i=0;i<128*128;i++){
   const x=i%128,y=i>>7;
   pixels.set([255,255,255,(x%10===0||y%10===0)?255:0],i*4);
 }
 const mesh=new T.DataTexture(pixels,128,128,T.RGBAFormat);
 mesh.wrapS=mesh.wrapT=T.RepeatWrapping;
 mesh.magFilter=T.LinearFilter;mesh.minFilter=T.LinearMipmapLinearFilter;mesh.generateMipmaps=true;mesh.needsUpdate=true;
 Object.assign(fence.material,{map:mesh,transparent:true,opacity:.88,depthWrite:false,polygonOffset:false});
 fence.userData.ownedResources={textures:[mesh]};

 // Low masonry between the planted strips, plaza and beach. Each run is
 // interrupted at the paths. Local heights follow the individual copings.
 function wall(a,c,h=.62,w=.327){
   const f=axes(a,c),n=Math.ceil(f.L/2.21);
   segment(a,c,w/2);frame(f);
   for(let i=0;i<n;i++){
     const x=f.L*i/n,u=f.L*(i+1)/n,y=at(...f.at(x,0))+h,v=at(...f.at(u,0))+h;
     for(const s of [-1,1]){
       const z=w*.5*s;
       panel(limestone,[x/3.6,0,u/3.6,(h+.45)/1.64],[x,y-h-.45,z],[u,v-h-.45,z],[u,v,z],[x,y,z]);
     }
     if(i===0||i===n-1){
       const end=(a,b)=>face(limestone,[a,b-h-.45,-w/2],[a,b-h-.45,w/2],[a,b,w/2],[a,b,-w/2]);
       if(i===0)end(x,y);if(i===n-1)end(u,v);
     }
     const dy=(y+v)/2;
     box((x+u)/2,dy+.025,0,u-x-.008,.115,w+.07,0xdac7a8);
     face(0xceba97,[x,y,-w*.5],[u,v,-w*.5],[u,v,w*.5],[x,y,w*.5]);
   }
 }
 for(const [a,q]of [
   [[9297,1063.5],[9315.41,1074.03]],[[9319.42,1076.36],[9342.36,1089.5]],
   [[9297,1063.5],[9285.67,1082.89]],[[9281.5,1089.84],[9271.21,1106.17]],
   [[9271.21,1106.17],[9290.58,1112.42]],[[9271.21,1106.17],[9244.84,1149.85]],
   [[9229.8,1214.65],[9289.27,1237.8]],[[9290.1,1243.6],[9271.8,1290.9]],
   [[9245.8,1303.61],[9228.18,1354.21]]
 ])wall(a,q);
 for(const [a,d]of [[[9542.6,555.7],[9521.9,604.2]],[[9519.1,610.2],[9497.4,657.8]],
                    [[9494.5,664.3],[9473.7,710.2]],[[9471.3,715.5],[9449,764.49]],
                    [[9446.68,769.62],[9427.3,812.3]],[[9425,817],[9413.87,841.03]],
                    [[9411.4,846.28],[9390.7,892.67]],[[9388,898.39],[9373.12,930.18]],
                    [[9371.6,935.6],[9369.6,984.1]],[[9368.6,989.9],[9363.61,1033]],
                    [[9362.3,1040.73],[9356.51,1089.74]],[[9355.91,1095.7],[9350.64,1133.49]]]){
   for(const [x,z]of unbroken(a,d))wall(x,z,.415);
 }
 b.section('Mampostería y remates');
 finish('Zócalos de piedra y jardineras de la avenida','limestone');
 function dune(a,c){
   const p=axes(a,c),n=Math.ceil(p.L/2.47);
   frame(p);
   for(let j=0;j<=n;j++){
     const u=p.L*j/n,y=at(...p.at(u,0))-.206;
     tube([u,y-.34,0],[u,y+.79,0],.081,0x927c5d,.062,5);
     if(j===n)continue;
     const v=p.L*(j+1)/n,t=at(...p.at(v,0))-.206;
     for(let k=0;k<3;k++){
       const sag=r=>[u+(v-u)*r,y+(t-y)*r+.66-.55*r*(1-r),0];
       tube(sag(k/3),sag((k+1)/3),.023,0xdac593,.023,3);
     }
     stats.rails++;
   }
 }
 for(const [a,q]of [[[9348.51,1139.46],[9308.74,1242.86]],[[9306.4,1250.29],[9288.38,1300.7]],
                     [[9286.4,1305.9],[9265.47,1364.6]],[[9243.18,1443.09],[9235.53,1528.64]],
                     [[9234.65,1533.48],[9229.24,1586]],[[9228.4,1591.55],[9223.36,1641.42]],
                     [[9222.71,1646.23],[9216.4,1704.23]],[[9215.96,1711.23],[9210.8,1755.16]]])for(const [u,v]of unbroken(a,q))dune(u,v);
 b.section('Postes y cuerdas');
 finish('Límite del cordón dunar',null);
 // Curved head of the breakwater and the north arm of the river mouth.
 // The water polygon remains authoritative. Its decimetric outline is
 // lined with detached angular rocks backed by a continuous low sill.
 let state=1721;
 const rng=()=>{state=(state*16807)%2147483647;return state/2147483647;};
 const rock=[0xad9d89,0x9e9a90,0xa79784,0x837d73,0xb7af9c,0x9f907c];
 function rocks(a,c,half){
   const p=axes(a,c),n=Math.ceil(p.L/(compact?2.36:1.923));
   frame(p);
   for(const s of [-1,1]){
     face(0x958877,[0,-1,s*half],[p.L,-1,s*half],[p.L,1.21,s*half*.33],[0,1.21,s*half*.33]);
   }
   face(0x827a6a,[0,1.21,-.335*half],[0,1.21,.335*half],[p.L,1.21,.335*half],[p.L,1.21,-.335*half]);
   for(let i=0;i<n;i++)for(let j=-Math.ceil(half/2);j<=Math.ceil(half/2);j++){
     const z=j*1.94+(rng()-.5)*1.02,x=p.L*(i+rng())/n;
     const h=1.38-Math.abs(z)/half*.995+rng()*.86,r=1.31+rng()*.612;
     const colour=rock[Math.floor(rng()*rock.length)],tint=rock[Math.floor(rng()*rock.length)];
     const ring=Array.from({length:5},(_,k)=>{
       const a=.27*k+1.01*k+rng()*.56,X=Math.cos(a),Z=Math.sin(a);
       return [[x+r*X,-.48,z+r*Z],[x+r*.86*X,h*.713,z+r*.86*Z],[x+.61*r*X,h+rng()*.25,z+.61*r*Z]];
     });
     for(let k=0;k<5;k++){
       const [p,q,t]=ring[k],[a,b,u]=ring[(k+1)%5];
       face(colour,p,q,b,a);face(tint,q,t,u,b);
       face(colour,t,u,[x,h+.24,z]);
     }
     stats.rocks++;
   }
 }
 const head=[[9626.6,659.1],[9648.97,669.75],[9660.3,684.06],[9665.22,700.3],[9662.7,715.08],[9658,726.74],[9651.5,734],[9643.2,734]];
 for(let i=1;i<head.length;i++)rocks(head[i-1],head[i],i>=5?9.72:7.11);
 rocks([9554,556.04],[9595.4,597.13],4.7);
 rocks([9595.4,597.13],arm[1],4.65);
 b.section('Dos escolleras');
 finish('Escollera curva del extremo norte',null);
 sandLife({b,frame,finish,at,solid,projectUtm,group,stats,compact});
 if(sandHeight)beachWash(b,frame,finish,origin,projectUtm,sandHeight);
 group.userData.beach=stats;
 return {group,stats,blocked};
}
