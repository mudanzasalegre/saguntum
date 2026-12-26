// Rebuild with node research/night/build.mjs at the repository root.
// Street and site coordinates are those of this atlas, not a city inventory.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {readDocument} from '../site-pack/read.mjs';
import assert from 'node:assert/strict';
import {terrainSampler,insideRing} from '../../dist/js/territory-coordinates.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {floods} from './monuments.mjs';
registerThreeTestLoader();
const {lamps}=await import('../../dist/js/avenue-models.js');
const {dormidaStreet}=await import('../../dist/js/puerto-dormida-street.js');
const {atlasToUtm}=await import('../../dist/js/sagunto-urban-extension.js');
const base='dist/assets/territory/';
const json=readDocument;
const world=json(base+'world.json');
function load(g){
 const data=readFileSync(base+g.heights);
 return {...g,data:new Int16Array(data.buffer,data.byteOffset,data.length/2)};
}
const regional=json(base+'atlas-relief/index.json').map(g=>{
 const raw=gunzipSync(readFileSync(base+g.file));
 const data=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
 for(let j=0;j<g.height;j++)for(let i=1;i<g.width;i++)data[j*g.width+i]+=data[j*g.width+i-1];
 return {...g,data};
});
const heightAt=terrainSampler({base:load(world.terrain),detail:load(world.terrain.detail),regional});
const counts={},rows=[],places={};
const occupy=new Map();
const key=(u,v)=>u*10000+v;
const cell=x=>Math.floor(x/20);
function accept(type,x,y,z,range,power,shade=1,angle=78,head=1,aim=null,layer){
 // Streets, local furniture, heritage and the pier (also in the Puerto scene).
 layer??=type==='site'||type==='indoor'||type==='flood'?2:type==='dormida'||type==='osm'?1:0;
 const row=[Math.round(100*x),Math.round(100*y),Math.round(100*z),+range.toFixed(2),+power.toFixed(2),shade,+angle.toFixed(1),head,layer];
 if(aim)row.push(...aim.map(value=>Math.round(value*100)));
 assert.ok(row.every(Number.isFinite),type+' '+row);
 rows.push(row);
 const id=key(cell(x),cell(z));
 if(!occupy.has(id))occupy.set(id,[]);
 if(!aim&&y-heightAt(x,z)>2)occupy.get(id).push([x,z]);
 counts[type]=(counts[type]||0)+1;
}
function clear(x,z,d){
 const u=cell(x),v=cell(z);
 for(let j=v-1;j<=v+1;j++)for(let i=u-1;i<=u+1;i++){
   for(const [a,b]of occupy.get(key(i,j))||[])if((a-x)**2+(b-z)**2<d*d)return false;
 }
 return true;
}
const fixtures=json('research/night/fixtures.json');
for(const [tag,points] of Object.entries(fixtures)){
 const tower=tag.endsWith('UTM'),arm=tag.startsWith('Bru')||tag.startsWith('Torres Torres');
 const room=/presbOpal|stairOpal|lentes-luz|balizas|museografia|lamparas|luminarias/.test(tag);
 const highHall=/Talleres|Industrial/.test(tag)&&room;
 const accent=tag.includes('balizas');
 const shelter=/Santa María|Calvario|presbOpal|Begoña/.test(tag);
 const shade=tower?3:shelter?0:room?2:arm?3:/Paseo/.test(tag)?2:1;
 for(const [a,y,b]of points){
   const {x,z}=tower?{x:a,z:b}:atlasToUtm(a,b);
   const alongPier=tag.startsWith('Paseo construido'),shortMast=tower&&y<20;
   const length=shortMast?23:alongPier?(y>=10?16.1:8.7):tower?53:highHall?17:accent?2.45:room?5.8:arm?16:12.4;
   const power=shortMast?69:alongPier?(y>=10?34:7.8):tower?608:highHall?30:accent?.58:room?2.9:arm?31:shelter?12:19;
   accept(tower?'docks':room?'indoor':arm?'bridge':'site',x,y-.055,z,length,power,shade,room?86:shelter?100:78,tower?3:room?0:1,null,alongPier?3:undefined);
 }
}
for(const {x,y,z}of dormidaStreet({heightAt,projectUtm:(x,z)=>({x,z})}).lamps)
 accept('dormida',x,y,z,15.2,33,2);
for(const district of ['sagunto','puerto','almarda']){
 const d=JSON.parse(gunzipSync(readFileSync(base+'streets/'+district+'.bin')));
 for(const [tile,[,items]]of Object.entries(d.tiles)){
  const [u,v]=tile.split('_').map(Number);
  for(const [k,s,t,a]of items){
   const kind=d.items[k];
   if(!kind.startsWith('light-'))continue;
   const name=kind.slice(6),[reach,bulb]=lamps[name];
   const bx=u*160+s/100,bz=v*160+t/100;
   const y=heightAt(bx,bz)+bulb+.077;
   const pair=name==='double'||name==='beachpair',bracket=name==='arm'||name==='lantern';
   for(const side of pair?[-1,1]:[1]){
    const x=bx+side*reach*Math.cos(a/1000),z=bz+side*reach*Math.sin(a/1000);
    const shade=bracket?0:name==='globe'?1:name==='disc'||name==='high'?3:2;
    const power=bulb*bulb*(bracket?.9:pair?.61:.83);
    accept('avenue-'+district,x,y,z,bulb*2.83,power,shade,name==='globe'||bracket?89:78,1);
   }
  }
 }
}
const network='dist/assets/network/';
const roads=[];
for(const file of readdirSync(network).filter(f=>/^-?\d+_-?\d+\.json$/.test(f)).sort()){
 const tile=json(network+file);
 roads.push(...tile.roads);
 for(const o of tile.objects||[]){
   if(!['lamp','street_lamp'].includes(o.kind))continue;
   let yaw=0,distance=12;
   for(const road of tile.roads)for(let i=1;i<road.points.length;i++){
    const [x,z]=road.points[i-1],[bx,bz]=road.points[i],dx=bx-x,dz=bz-z;
    const t=Math.max(0,Math.min(1,((o.x-x)*dx+(o.z-z)*dz)/(dx*dx+dz*dz||1)));
    const d=Math.hypot(o.x-x-t*dx,o.z-z-t*dz);
    if(d<distance){distance=d;yaw=Math.atan2(dx,dz);}
   }
   if(Number.isFinite(o.heading))yaw=o.heading;
   const x=o.x+.66*Math.cos(yaw),z=o.z-.66*Math.sin(yaw);
   if(clear(x,z,4.7))accept('osm',x,heightAt(o.x,o.z)+5.125,z,13.7,23,1,79,2);
 }
}

// Interpret missing points only along named built-up streets. Keep dunes,
// orchards, railways and country paths dark. Never place a virtual source
// in a cadastral wall, nor next to a real lantern already in the field.
const fabric=new Map(),types=new Set(['living_street','residential','pedestrian','unclassified','tertiary','secondary','steps']);
for(const file of readdirSync(base+'b').filter(f=>f.endsWith('.json')).sort()){
 for(const b of json(base+'b/'+file).buildings){
   if(b.height<2.1)continue;
   const ring=b.rings[0];let ax=Infinity,bx=-Infinity,az=Infinity,bz=-Infinity;
   for(const [x,z]of ring){ax=Math.min(x,ax);az=Math.min(z,az);bx=Math.max(x,bx);bz=Math.max(z,bz);}
   if(bx<1400||ax>11300||az>4500||bz< -6510)continue;
   const record={ring,ax,bx,az,bz};
   for(let j=cell(az);j<=cell(bz);j++)for(let i=cell(ax);i<=cell(bx);i++){
     const id=key(i,j);
     if(!fabric.has(id))fabric.set(id,[]);
     fabric.get(id).push(record);
   }
 }
}
function built(x,z){
 let near=0;
 for(let j=cell(z)-1;j<=cell(z)+1;j++)for(let i=cell(x)-1;i<=cell(x)+1;i++){
   for(const b of fabric.get(key(i,j))||[]){
     if(x>b.bx+19||x<b.ax-19||z>b.bz+19||z<b.az-19)continue;
     if(i===cell(x)&&j===cell(z)&&insideRing(x,z,b.ring))return false;
     near++;
   }
 }
 return near>0;
}
const candidates=[];
for(const r of roads){
 if(!r.name||!types.has(r.kind)||r.bridge||!r.width)continue;
 let stride=0;
 const arterial=r.kind==='tertiary'||r.kind==='secondary';
 const step=arterial?27:r.width<4?18:22;
 let next=5+(Number(r.osm)%15)*.47;
 let side=(Number(r.osm)%2)*2-1;
 for(let i=1;i<r.points.length;i++){
   const [x,z]=r.points[i-1],[u,v]=r.points[i],d=Math.hypot(u-x,v-z);
   if(d<.02)continue;
   while(next<stride+d){
     const t=(next-stride)/d;
     const a=x+t*(u-x),b=z+t*(v-z),shift=side*Math.min(4,Math.max(.45,r.width/2-.64));
     next+=step;side*=-1;
     const historic=a>3070&&a<4100&&b> -851&&b< -250;
     const core=a>2030&&a<4820&&b> -1970&&b<975;
     const port=a>5320&&a<9640&&b>410&&b<3040;
     const north=a>7800&&a<11000&&b> -6250&&b<=710;
     const grau=a>6660&&a<8270&&b>3190&&b<4270;
     if(!core&&!port&&!north&&!grau)continue;
     if(port&&a>8600&&b>1815)continue;
     if(built(a,b)){
       const px=a-(v-z)/d*shift,pz=b+(u-x)/d*shift;
       if(!built(px,pz))continue;
       const narrow=!arterial&&(historic||r.kind==='steps'||r.kind==='pedestrian'||r.width<4.2);
       const h=arterial?7.3:narrow?4.21:north?5.07:5.86;
       const colour=narrow?(historic?0:1):north?2:arterial?3:Number(r.osm)%4?2:1;
       candidates.push({x:px,z:pz,h,colour,space:narrow?12.4:arterial?16:14.5,zone:north?'coast':port||grau?'port':'town'});
     }
   }
   stride+=d;
 }
}
for(const {x,z,h,space,colour,zone}of candidates.sort((a,b)=>b.h-a.h)){
 if(!clear(x,z,space))continue;
 accept('estimated-'+zone,x,heightAt(x,z)+h,z,h*2.85,h*h*.60,colour,81,2);
}

function lightSite(name,origin,aim,range,watts,tint,angle,head=0){
 const convert=([x,y,z])=>{const p=atlasToUtm(x,z);return [p.x,y,p.z];};
 const p=convert(origin),goal=convert(aim);
 assert.ok(Math.hypot(...goal.map((v,i)=>v-p[i]))>.01);
 accept('flood',...p,range,watts,tint,angle,head,goal,name==='sant-miquel'?0:name==='pantalan-paseo'?3:2);
 places[name]=(places[name]||0)+1;
}
const cartography=json('dist/assets/data/cartography.json');
const toPlan=([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320];
const outline=cartography.castlePolygon.map(toPlan);
const ground=(x,z)=>{const p=atlasToUtm(x,z);return heightAt(p.x,p.z);};
floods(lightSite,{ground,outline,inside:insideRing,pier:json('dist/assets/data/coast-pier.json'),toPlan});
const bytes=gzipSync(JSON.stringify({version:2,rows,counts,places}),{level:9});
console.log({counts,places,total:rows.length,bytes:bytes.length});
const file=base+'night.bin';
if(process.argv.includes('--check'))assert.ok(gunzipSync(readFileSync(file)).equals(gunzipSync(bytes)),'Rebuild the night field');
else writeFileSync(file,bytes);
