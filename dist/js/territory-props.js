import * as T from 'three';
import {registerUrbanMaterial} from './territory-urban-material-record.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

import {streetTrees} from './territory-street-trees.js';
import {insideRing} from './territory-coordinates.js';
import {palancaCrossingContact} from './sagunto-palanca-crossing-contact.js';
import {veraCrossingY,applyVeraCrossingY} from './sagunto-vera-crossing-contact.js';
import {terolCrossingY} from './sagunto-terol-crossing-contact.js';
import {albalatCrossingY} from './sagunto-albalat-crossing-contact.js';
import {piCrownVertical} from './sagunto-pi-crown-vertical.js';
import {emiliCrossingStripe} from './sagunto-emili-crossing-stripes.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const up=V(0,1,0), white=new T.Color();

// Build each prototype once. Components become vertex-coloured triangles in
// one mesh, so a bench with twenty slats and rails still costs one instance.
function model(){
  const parts=[];
  function add(geo,color,x=0,y=0,z=0,paint=0,limb=0,emission=0){
    geo.translate(x,y,z);
    if(geo.index){const flat=geo.toNonIndexed();geo.dispose();geo=flat;}
    const count=geo.attributes.position.count,cols=new Float32Array(count*3),params=new Float32Array(count*3);
    white.set(color);
    for(let i=0;i<count;i++){white.toArray(cols,i*3);params.set([paint,limb,emission],i*3);}
    geo.setAttribute('color',new T.BufferAttribute(cols,3));geo.setAttribute('part',new T.BufferAttribute(params,3));
    geo.deleteAttribute('uv');parts.push(geo);
  }
  function beam(a,b,r1,r2,color,paint=0,limb=0){
    const p=V(...a),q=V(...b),d=q.clone().sub(p);
    const g=new T.CylinderGeometry(r2,r1,d.length(),7);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
    p.lerp(q,.5);add(g,color,p.x,p.y,p.z,paint,limb);
  }
  function box(x,y,z,w,h,l,color,paint=0,limb=0,emission=0){add(new T.BoxGeometry(w,h,l),color,x,y,z,paint,limb,emission);}
  function ellipse(x,y,z,w,h,l,color,paint=0,limb=0){
    add(new T.SphereGeometry(1,9,6).scale(w,h,l),color,x,y,z,paint,limb);
  }
  function faces(coords,color,paint=0,emission=0){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));g.computeVertexNormals();add(g,color,0,0,0,paint,0,emission);
  }
  return {add,box,beam,ellipse,faces,finish(){
    const merged=mergeGeometries(parts);for(const p of parts)p.dispose();return merged;
  }};
}

// CEACV IPA 5117: catalogue position and 14.8 m height (DOGV 9568,
// 2023/3268, p.42); crown and bark are a restrained interpretation.
// Folded, tapered pinnae (as in Glorieta), no atlas tiles or facing planes.
function ceacvDatePalm(){
  const m=model(),faces=new Map(),tau=2*Math.PI;
  const tri=(color,...p)=>{if(!faces.has(color))faces.set(color,[]);faces.get(color).push(...p);};
  const quad=(color,a,b,c,d)=>{tri(color,a,b,c);tri(color,a,c,d);};
  const stem=[
    [-.07,.27,0,0],[.26,.235,0,0],[3.3,.195,.017,-.01],[7.3,.175,.038,-.019],
    [10.7,.169,.054,-.034],[11.68,.207,.061,-.040],[12.15,.222,.064,-.050],[12.42,.155,.066,-.056]
  ];
  const rough=['#766650','#8a7860','#806d53','#756650'];
  const loops=stem.map(([y,r,x,z],j)=>Array.from({length:9},(_,i)=>{
    const a=tau*i/9,rr=r*(1+.045*Math.sin(i*3.1+j*.82));
    return [x+rr*Math.cos(a),y,z+rr*Math.sin(a)];
  }));
  for(let j=1;j<loops.length;j++)for(let i=0;i<9;i++){
    const k=(i+1)%9,a=loops[j-1],b=loops[j];
    quad(rough[(i+j*3)%rough.length],a[i],b[i],b[k],a[k]);
  }
  for(const [j,order] of [[0,1],[loops.length-1,-1]])for(let i=1;i<8;i++){
    const a=loops[j];tri(rough[0],a[0],a[i+(order<0?1:0)],a[i+(order<0?0:1)]);
  }
  for(let i=0;i<13;i++){
    const a=.43+i*2.39996,u=Math.cos(a),v=Math.sin(a),dy=(i%5)*.10;
    const at=(d,s,y)=>[.06+u*d-v*s,y,-.049+v*d+u*s];
    const tip=at(.30,0,11.50+dy),root=at(.148,0,12.12+dy*.40);
    quad(i%2?'#8a7651':'#766542',root,at(.231,-.053,11.82+dy),tip,at(.232,.055,11.84+dy));
  }
  const greens=['#627448','#728259','#566942','#7b895a'];
  // Relative tier variation is not an individual frond survey.
  for(const [count,inner,rise,drop,length,angle] of [
    [8,12.07,.85,1.40,3.55,.18],[6,12.23,1.41,.63,2.77,.57],[3,12.36,2.40,0,1.10,1.25]
  ])for(let i=0;i<count;i++){
    const a=tau*i/count+angle+.115*Math.sin(i*2.9+angle),u=Math.cos(a),v=Math.sin(a);
    const len=length*(.92+.08*Math.cos(i*2.4+angle));
    // Tapered triangular rachis. Leaflets start inside its cross-section,
    // interpolated along exactly the same segments as the solid centreline.
    const knots=[0,.25,.5,.75,1];
    const heights=knots.map(t=>inner+rise*Math.sin(t*Math.PI*.65)-drop*t*t);
    if(count===3&&i===0)heights[4]=14.8;
    const point=(t,y,s=0,dy=0)=>[.066+u*(len*t)-v*s,y+dy,-.056+v*(len*t)+u*s];
    const at=(t,s=0,dy=0)=>{
      const seg=Math.min(3,Math.floor(t*4));
      return point(t,T.MathUtils.lerp(heights[seg],heights[seg+1],t*4-seg),s,dy);
    };
    const tube=knots.map((t,j)=>{
      const w=(1-t)**.70*(count===3?.67:1);
      return [point(t,heights[j],-.047*w,-.016*w),point(t,heights[j],.047*w,-.016*w),point(t,heights[j],0,.029*w)];
    });
    for(let s=1;s<tube.length;s++)for(let k=0;k<3;k++){
      const a=tube[s-1],b=tube[s],q=(k+1)%3;
      if(s===4)tri('#84915c',a[k],a[q],b[k]);
      else quad('#84915c',a[k],a[q],b[q],b[k]);
    }
    for(let j=0;j<7;j++){
      for(const side of [-1,1]){
        const s=(j+.85+(side===1?.26:0))/8.5;
        const span=(.08+.43*Math.sin(Math.PI*s)**.83)*(count===3?.46:1);
        const width=(.033+.033*Math.sin(Math.PI*s))*(count===3?.60:1);
        const base=at(s),tipLeaf=at(s+.085,side*span,-.10*span);
        const edgeA=at(s+.032-width/len,side*span*.42,-.01);
        const edgeB=at(s+.032+width/len,side*span*.42,-.02);
        const crest=at(s+.032,side*span*.44,count===3?.020:.027);
        const c=greens[(i*3+j+((side+1)>>1))%greens.length];
        tri(c,base,edgeA,crest);tri(c,base,crest,edgeB);
        tri(c,crest,edgeA,tipLeaf);tri(c,crest,tipLeaf,edgeB);
      }
    }
  }
  for(const [color,vertices] of faces)m.faces(vertices,color);
  return m.finish();
}

function virgenBegonaPilotLaunch(){
  const m=model();
  const stations=[[-4.8,.72,.95,.30],[-4.35,1.14,1.05,.14],[-2.8,1.43,1.15,.06],[-.8,1.48,1.24,.04],[1.6,1.37,1.30,.06],[3.25,.84,1.46,.17],[4.32,.37,1.57,.35],[4.8,.03,1.68,.56]];
  const red=[],deck=[],rail=[];
  const quad=(s,a,b,c,d)=>s.push(a,b,c,a,c,d);
  const ring=([x,w,y,k])=>[[x,y,w],[x,k+.42*(y-k),w*.74],[x,k,0],[x,k+.42*(y-k),-w*.74],[x,y,-w]];
  for(let i=1;i<stations.length;i++){
    const s=stations[i-1],t=stations[i],a=ring(s),b=ring(t);
    for(let j=0;j<4;j++)quad(red,a[j],a[j+1],b[j+1],b[j]);
    quad(deck,a[4],a[0],b[0],b[4]);
    const edge=([x,w,y],f,dy)=>[x,y+dy,w*f];
    quad(rail,edge(s,.995,-.08),edge(s,.955,-.19),edge(t,.955,-.19),edge(t,.995,-.08));
    quad(rail,edge(s,-.995,-.08),edge(t,-.995,-.08),edge(t,-.955,-.19),edge(s,-.955,-.19));
  }
  for(const [idx,reverse] of [[0,true],[stations.length-1,false]]){
    const a=ring(stations[idx]);for(let j=1;j<4;j++)red.push(a[0],a[reverse?j+1:j],a[reverse?j:j+1]);
  }
  m.faces(red,'#b74726');m.faces(deck,'#b8b2a1');m.faces(rail,'#2a2a27');
  m.box(-.07,1.74,0,5.25,.92,1.91,'#dedbd0');
  m.box(-1.65,2.67,0,1.96,1.28,1.76,'#e3dfd1');
  m.box(-1.63,3.33,0,2.08,.12,1.87,'#e3dfd1');
  for(const sign of [-1,1]){
    for(const x of [-2.05,-1.47,-.91])m.box(x,2.76,sign*.887,.41,.58,.023,'#535756');
    for(const x of [-.47,.37,1.30,2.04]){
      m.add(new T.CircleGeometry(.119,8).rotateY(sign>0?0:Math.PI),'#465358',x,1.76,sign*.959);
    }
  }
  m.box(-.657,2.73,0,.024,.60,1.44,'#535756');
  return m.finish();
}


// A compact and an estate, each instanced as a single mesh. +Z is the
// front of the vehicle. Only the paintwork takes the instance colour.
function carGeometry(estate=false){
  const m=model(),groups=new Map();
  const panel='#fefefe',waist='#dadbd9',skirt='#a7acac',frame='#2a3033',
    bumper='#32373b',chrome='#b9c1c3',glass='#35505c',tread='#26292b',hub='#5b6669';
  const face=(colour,points,paint=0,glow=0)=>{
    const key=colour+'/'+paint+'/'+glow;
    if(!groups.has(key))groups.set(key,{colour,paint,glow,triangles:[]});
    groups.get(key).triangles.push(...points);
  };
  const quad=(colour,a,b,c,d,paint=0,glow=0)=>face(colour,[a,b,c,a,c,d],paint,glow);
  const height=estate?.105:0;
  // Sills, shoulder, bonnet and the rolled edges of the bumper.
  const stations=[[-1.95,.676,.29,.88],[-1.849,.826,.24,.971],[-1.602,.891,.214,1.016],
    [-1.22,.903,.192,1.01],[-.65,.893,.188,.973],[.428,.898,.188,.933],[1.19,.903,.197,.836],
    [1.579,.887,.214,.804],[1.883,.784,.246,.727],[1.96,.622,.284,.678]];
  const rings=stations.map(([z,w,b,y])=>[
    [-w*.88,b,z],[-w*.982,b+.079,z],[-w,b+.206,z],[-w,y-.141,z],[-w*.944,y-.047,z],
    [-w*.824,y,z],[0,y+.021,z],[w*.824,y,z],[w*.944,y-.047,z],[w,y-.141,z],
    [w,b+.206,z],[w*.982,b+.079,z],[w*.88,b,z]
  ]);
  for(let i=1;i<rings.length;i++)for(let j=0;j<13;j++){
    const a=rings[i-1],b=rings[i],k=(j+1)%13;
    quad(j===12?frame:j===11||j===0?skirt:j===10||j===1?waist:panel,a[j],b[j],b[k],a[k],j===12?0:1);
  }
  for(const i of [0,rings.length-1]){
    const r=rings[i];
    for(let j=1;j<r.length-1;j++)face(panel,i?[r[0],r[j],r[j+1]]:[r[0],r[j+1],r[j]],1);
  }
  // Wrap the windscreen, roof and rear window continuously into the
  // window line. Glass is inset between the two painted A/C pillars.
  const top=1.472+height,tail=estate?-1.479:-1.145;
  const roof=[[-1.803,.76,.972],[-1.718,.744,1.054],[tail,.643,top-.041],
    [tail+.103,.632,top],[-.532,.63,top+.035],[.007,.616,top-.034],
    [.149,.637,top-.102],[.901,.771,.947],[1.033,.798,.83]];
  const strips=roof.map(([z,w,y])=>[-1,-.944,0,.944,1].map(k=>[k*w,y-.039*k*k,z-.022*(1-k*k)]));
  for(let i=1;i<strips.length;i++){
    const a=strips[i-1],b=strips[i];
    for(let j=0;j<4;j++){
      const pane=(i===2||i===7)&&(j===1||j===2);
      quad(pane?(i===2?glass:'#425b67'):panel,a[j],b[j],b[j+1],a[j+1],pane?0:1);
    }
  }
  for(const sign of [-1,1]){
    const right=sign>0;
    const side=(points,c,paint=0,glow=0)=>{
      const [a,b,d,e]=points.map(([x,y,z])=>[x*sign,y,z]);
      quad(c,a,right?b:e,d,right?e:b,paint,glow);
    };
    const edge=strips.map(a=>a[4]);
    for(let j=1;j<edge.length;j++){
      const a=edge[j-1],b=edge[j];
      side([[.815,.808,a[2]],a,b,[.814,.799,b[2]]],panel,1);
    }
    const edgeHigh=top-.105;
    side([[.795,1.019,-1.647],[.687,edgeHigh,tail+.078],[.678,edgeHigh+.025,-.405],[.803,.978,-.361]],frame);
    side([[.803,.978,-.363],[.678,edgeHigh+.025,-.409],[.681,edgeHigh-.039,.139],[.803,.932,.892]],frame);
    side([[.809,1.048,-1.532],[.695,edgeHigh-.026,tail+.123],[.689,edgeHigh-.003,-.475],[.816,.999,-.425]],glass);
    side([[.815,.997,-.322],[.688,edgeHigh+.001,-.335],[.696,edgeHigh-.053,.104],[.814,.954,.799]],'#3e5863');
    side([[.835,.993,-1.64],[.832,1.011,-1.64],[.824,.935,.843],[.828,.921,.843]],chrome);
    // Door gaps, recessed handles and mirrors.
    for(const z of [-.357,.784])side([[.91,.261,z],[.905,.851,z-.017],[.905,.851,z-.006],[.91,.261,z+.012]],skirt,1);
    for(const z of [-1.133,-.194])side([[.905,.814,z],[.905,.84,z],[.907,.836,z+.169],[.907,.811,z+.169]],chrome);
    m.box(sign*.897,.991,.628,.232,.053,.083,frame);
    m.box(sign*.989,1.029,.629,.171,.09,.147,waist,1);
    for(const z of [-1.22,1.19]){
      const arc=(r,x,t)=>[x,.305+r*Math.cos(t),z+r*Math.sin(t)];
      // Shallow flared arches above the tyres and the shadowed wheel well.
      for(let j=-5;j<5;j++){
        const a=j*.358,b=a+.358;
        side([arc(.318,.928,a),arc(.353,.918,a),arc(.353,.918,b),arc(.318,.928,b)],waist,1);
        side([arc(.28,.92,a),arc(.319,.924,a),arc(.319,.924,b),arc(.28,.92,b)],tread);
      }
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8,b=(j+1)*Math.PI/8;
        side([arc(.31,.711,a),arc(.31,.912,a),arc(.31,.912,b),arc(.31,.711,b)],tread);
        side([arc(.197,.922,a),arc(.31,.912,a),arc(.31,.912,b),arc(.197,.922,b)],'#202224');
        side([arc(.061,.931,a),arc(.197,.922,a),arc(.197,.922,b),arc(.061,.931,b)],j%2?hub:chrome);
        const point=t=>[sign*.711,.305+.31*Math.cos(t),z+.31*Math.sin(t)];
        face(tread,[[sign*.711,.305,z],point(a),point(b)]);
        face(chrome,[[sign*.931,.305,z],...[a,b].map(t=>[sign*.931,.305+.061*Math.cos(t),z+.061*Math.sin(t)])]);
      }
    }
    // Light clusters wrap around the corners. The white reflectors and
    // rear position lamps have separate gains in the night shader.
    for(const [a,b] of [[[.321,.589,1.966],[.616,.562,1.968]],[[.616,.562,1.968],[.78,.6,1.898]],[[.78,.6,1.898],[.868,.658,1.637]]]){
      const up=([x,y,z])=>[x,y+.073,z];
      side([a,up(a),up(b),b],'#f4f1d8',0,.87);
    }
    side([[.331,.717,-1.961],[.347,.814,-1.963],[.694,.827,-1.959],[.733,.719,-1.934]],'#ad2723',0,.47);
    side([[.712,.719,-1.946],[.687,.826,-1.962],[.834,.852,-1.861],[.843,.738,-1.852]],'#ad2723',0,.47);
    side([[.843,.738,-1.852],[.834,.852,-1.861],[.892,.886,-1.644],[.894,.791,-1.658]],'#a8332c',0,.34);
    side([[.467,.335,1.97],[.48,.445,1.97],[.681,.461,1.954],[.662,.356,1.965]],bumper);
    side([[.437,.303,-1.959],[.418,.346,-1.96],[.673,.375,-1.96],[.655,.33,-1.963]],'#b43124');
  }
  m.box(0,.429,1.968,.827,.194,.027,bumper);
  m.box(0,.551,1.969,.596,.039,.028,frame);
  for(const d of [-1,1]){
    const z=d<0?-1.963:1.992,y=d<0?.575:.434;
    m.box(0,y,z,.462,.093,.017,'#eee9d9');
    m.box(d*-.21,y,z+d*.011,.039,.093,.01,'#31538a');
  }
  if(estate)for(const s of [-1,1]){
    m.box(.532*s,top+.029,-.745,.047,.046,1.339,frame);
    for(const z of [-1.324,-.187])m.box(.532*s,top-.026,z,.052,.096,.141,frame);
  }
  for(const {colour,paint,glow,triangles} of groups.values())m.faces(triangles,colour,paint,glow);
  return m.finish();
}

function pedestrianGeometry(){
  const m=model(),skin='#b58a72';
  m.ellipse(0,1.13,0,.206,.31,.135,'#e1dfd3',1);
  m.ellipse(0,.895,-.015,.171,.136,.128,'#48515b');
  m.beam([0,1.385,0],[0,1.49,0],.064,.061,skin);
  m.ellipse(0,1.594,.009,.099,.139,.103,skin);
  m.ellipse(0,1.656,-.011,.103,.085,.104,'#4a4038');
  for(const s of [-1,1]){
    m.beam([s*.088,.878,0],[s*.092,.484,.024],.088,.058,'#525b68',0,s);
    m.beam([s*.092,.484,.024],[s*.091,.111,-.015],.058,.043,'#48515a',0,s);
    m.ellipse(s*.091,.077,.043,.058,.052,.118,'#403f3b',0,s);
    m.beam([s*.165,1.306,0],[s*.233,1.088,-.015],.072,.051,'#e3e1d5',1,-2*s);
    m.beam([s*.233,1.089,-.015],[s*.221,.919,.069],.049,.031,skin,0,-2*s);
    m.ellipse(s*.221,.891,.071,.033,.048,.033,skin,0,-2*s);
  }
  return m.finish();
}

function modelMaterial(dynamic=false){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide});
  const night={value:0};m.userData.night=night;
  m.onBeforeCompile=s=>{
    s.uniforms.propNight=night;
    s.vertexShader='attribute vec3 part;varying float vPropGlow;\n'+(dynamic?'attribute float stride;\n':'')+s.vertexShader
      .replace('#include <color_vertex>',`#include <color_vertex>
         #ifdef USE_INSTANCING_COLOR
           vColor.xyz=color*mix(vec3(1.),instanceColor.xyz,part.x);
         #endif
         vPropGlow=part.z;`)
      .replace('#include <begin_vertex>',dynamic?`#include <begin_vertex>
        float joint=abs(part.y)>1.5?1.31:.88;
        float angle=sign(part.y)*sin(stride)*(abs(part.y)>1.5?.29:.39);
        if(abs(part.y)>.5){
          vec2 leg=transformed.yz-vec2(joint,0.);
          transformed.yz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*leg+vec2(joint,0.);
        }`:'#include <begin_vertex>');
    s.fragmentShader='varying float vPropGlow;uniform float propNight;\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vPropGlow*propNight*2.4;');
  };
  m.customProgramCacheKey=()=>dynamic?'street-animated-person':'street-static-parts';
  return registerUrbanMaterial(m,'street-prop',{dynamic,night});
}

// Small authored furniture groups use the same material as streamed props.
// The caller supplies placements and owns the geometry and material.
export function fixturePool(name,draw,limit,estate=false){
  const shape=draw?model():null;
  if(shape)draw(shape);
  const mesh=new T.InstancedMesh(shape?shape.finish():carGeometry(estate),modelMaterial(),limit);
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return mesh;
}

export function fixtureBatch(name,draw,placements){
  const mesh=fixturePool(name,draw,placements.length);
  mesh.count=placements.length;
  const pose=new T.Object3D();
  for(const [i,{x,y,z,yaw=0,scale=1,tint='#ffffff'}] of placements.entries()){
    pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(scale);pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(tint));
  }
  mesh.computeBoundingSphere();
  return mesh;
}

// Static scale reference for Atlas parking bays. The Simulator populates
// its own street actors and never receives these display instances.
export function parkedVehicles(slots,project,heightAt){
  const group=new T.Group();
  const mesh=new T.InstancedMesh(carGeometry(),modelMaterial(),slots.length);
  const pose=new T.Object3D();
  mesh.name='Vehículos estacionados · distribución interpretativa';
  mesh.castShadow=mesh.receiveShadow=true;
  for(const [i,[u,v,sign,tint,angle=0]] of slots.entries()){
    const at=k=>project(u+k*sign*Math.sin(angle),v+k*sign*Math.cos(angle)),a=at(-1.3),b=at(1.3),p=at(0);
    const slope=heightAt(b.x,b.z)-heightAt(a.x,a.z);
    pose.position.set(p.x,heightAt(p.x,p.z)+.161,p.z);
    pose.rotation.set(-Math.atan2(slope,2.6),Math.atan2(b.x-a.x,b.z-a.z),0,'YXZ');
    pose.scale.set(1,1+(i%3)*.035,.97+(i%4)*.035);
    pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(tint));
  }
  mesh.computeBoundingSphere();group.add(mesh);
  // Soft contact under the chassis also reads on mobile without a shadow
  // map. All vehicles share one small falloff and a single instanced draw.
  const foot=vehicleContact(slots.length);
  for(let i=0;i<slots.length;i++){
    mesh.getMatrixAt(i,pose.matrix);pose.matrix.elements[13]+=.014;foot.setMatrixAt(i,pose.matrix);
  }
  foot.computeBoundingSphere();group.add(foot);
  return group;
}

export function vehicleContact(limit){
  const pixels=new Uint8Array(32*32*4);
  for(let i=0;i<32*32;i++){
    const x=(i%32-15.5)/15.5,y=((i>>5)-15.5)/15.5;
    pixels[i*4+3]=Math.round(148*Math.max(0,1-x**4-y**4)**2);
  }
  const map=new T.DataTexture(pixels,32,32);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const foot=new T.InstancedMesh(new T.PlaneGeometry(2.42,4.76).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),limit);
  foot.name='Contacto de los vehículos';
  return foot;
}

export function streetActors(parent,maxCars,maxPeople){
  const make=(g,m,n)=>{const inst=new T.InstancedMesh(g,m,n);inst.count=0;inst.frustumCulled=false;inst.castShadow=true;parent.add(inst);return inst;};
  const carMat=modelMaterial(),walkMat=modelMaterial(true);
  const cars=make(carGeometry(),carMat,maxCars),walkers=make(pedestrianGeometry(),walkMat,maxPeople);
  const stride=new T.InstancedBufferAttribute(new Float32Array(maxPeople),1);
  walkers.geometry.setAttribute('stride',stride);
  const assign=(mesh,colors,n)=>{for(let i=0;i<n;i++)mesh.setColorAt(i,new T.Color(colors[i%colors.length]));};
  assign(cars,['#a45649','#e0e2dc','#375867','#6a736f','#b6bbbd','#444853','#bdad91'],maxCars);
  assign(walkers,['#728a9e','#bd7b62','#919e72','#ded5bd','#54626e','#a2aaa4'],maxPeople);
  return {cars,walkers,stride,setNight(n){carMat.userData.night.value=n;}};
}

// Carrer d'en Pere Cartagena, behind the theatre. PNOA 2024 resolves the
// three plan-view marks around OSM 11166861807; two ground photographs resolve
// the open baskets and the lower third arm. Pole position, existing lighting
// proxy and obstacle data stay untouched. Heights are visual, not a survey.
const rearTheatreLamp=(o)=>(o.kind==='street_lamp'||o.kind==='lamp')&&
 o.id===11166861807&&o.x===3458.67&&o.z===-481.27;
function theatreRearLamp(){
 const m=model(),iron='#303332',edge='#3b3e39',shade='#62645d';
 m.beam([0,0,0],[0,.54,0],.085,.065,edge);
 m.beam([0,.52,0],[0,5.08,0],.058,.046,iron);
 m.add(new T.CylinderGeometry(.065,.057,.085,7),edge,0,5.06,0);
 for(const [x,z,y] of [[-.844,-.102,5.175],[.352,-.769,5.175],[.408,.452,4.745]]){
  const at=(t,h)=>[t*x,h,t*z];
  m.beam(at(.02,y-.59),at(.91,y-.215),.036,.025,iron);
  m.beam(at(.05,y-.46),at(.75,y-.275),.026,.018,edge);
  m.beam(at(.36,y-.46),at(.36,y-.41),.018,.015,iron);
  m.add(new T.CylinderGeometry(.067,.043,.075,8),iron,x,y-.22,z);
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3,c=Math.cos(a),s=Math.sin(a);
   m.beam([x+.027*c,y-.188,z+.027*s],[x+.255*c,y-.028,z+.255*s],.012,.013,iron);
  }
  m.add(new T.CylinderGeometry(.255,.285,.038,12),edge,x,y-.018,z);
  m.add(new T.CylinderGeometry(.146,.255,.041,12),shade,x,y+.019,z);
  // One existing light pool, not three. Only add the visible underside panes.
  m.box(x,y-.04,z,.138,.014,.096,'#ddd7bc',0,0,.33);
 }
 return m.finish();
}

function structures(){
  const prototypes={},metal='#536065',timber='#92734f';
  let m=model();
  for(const x of [-.61,.61]){
    m.box(x,.245,.006,.08,.436,.39,metal);
    m.beam([x,.42,-.16],[x,.85,-.24],.031,.03,metal);
  }
  for(let z=-.18;z<=.19;z+=.09)m.box(0,.472,z,1.68,.054,.075,timber);
  for(let i=0;i<3;i++)m.box(0,.61+i*.09,-.218,1.68,.074,.045,timber);
  prototypes.bench=m.finish();
  m=model();m.beam([0,0,0],[0,5.08,0],.081,.043,metal);m.beam([0,4.96,0],[.60,5.18,0],.047,.027,metal);
  m.ellipse(.66,5.17,0,.258,.073,.108,metal);m.box(.66,5.125,0,.34,.027,.137,'#f8ddac',0,0,1);
  prototypes.street_lamp=m.finish();prototypes.lamp=prototypes.street_lamp;
  m=model();m.beam([0,0,0],[0,.85,0],.087,.074,metal);m.add(new T.CylinderGeometry(.078,.080,.044,9),'#a4b0a8',0,.725,0);
  prototypes.bollard=m.finish();
  m=model();m.beam([-.34,0,0],[-.34,.74,0],.033,.033,metal);
  m.beam([-.34,.74,0],[.34,.74,0],.033,.033,metal);m.beam([.34,.74,0],[.34,0,0],.033,.033,metal);
  prototypes.bicycle_parking=m.finish();
  for(const name of ['stop','give_way','traffic_signals']){
    m=model();m.beam([0,0,0],[0,2.14,0],.042,.036,metal);
    if(name==='traffic_signals'){
      m.box(0,2.34,0,.263,.70,.178,'#373e3d');
      for(let i=0;i<3;i++)m.add(new T.CylinderGeometry(.065,.065,.022,10).rotateX(Math.PI/2),['#355341','#916d36','#a94735'][i],0,2.14+i*.192,.098,0,0,i===2?.5:0);
    }else{
      const stop=name==='stop',n=stop?8:3,angle=stop?Math.PI/8:0;
      for(const [r,z,c] of [[.33,.005,stop?'#e5e2d5':'#aa4238'],[.296,.02,stop?'#aa4238':'#eee8d6']]){
        m.add(new T.CylinderGeometry(r,r,.012,n,1,false,angle).rotateX(Math.PI/2),c,0,2.18,z);
      }
      if(stop){
        const letters=[[[1,1],[0,1],[0,.52],[1,.48],[1,0],[0,0]],
          [[0,1],[1,1],[.5,1],[.5,0]],[[0,0],[0,1],[1,1],[1,0],[0,0]],[[0,0],[0,1],[1,1],[1,.49],[0,.49]]];
        letters.forEach((line,i)=>{
          for(let j=1;j<line.length;j++){
            const point=([x,y])=>[-.217+i*.112+x*.078,2.106+y*.148,.03];
            m.beam(point(line[j-1]),point(line[j]),.009,.009,'#f1ecda');
          }
        });
      }
    }
    prototypes[name]=m.finish();
  }
  m=model();m.box(0,.007,0,1,.014,1,'#dcdcd2');prototypes.crossing=m.finish();
  return prototypes;
}

export async function streetFurniture(){
  const prototypes=structures(),tree=await streetTrees(),solid=modelMaterial(),dummy=new T.Object3D();
  Object.assign(prototypes,tree.geometry);
  // Contact darkening makes the root legible even when shadow maps are disabled.
  // A small planting well is only shown on a tree inside a mapped paved square.
  const floor=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const contact=new T.MeshBasicMaterial({color:'#252b20',transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  contact.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 vContact;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvContact=uv*2.-1.;');
    s.fragmentShader='varying vec2 vContact;\n'+s.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\nfloat r=length(vContact);diffuseColor.a*=1.-smoothstep(.03,.98,r);');
  };
  const pit=new T.MeshStandardMaterial({roughness:1,color:'#645843',polygonOffset:true,polygonOffsetFactor:-3});
  pit.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 vPit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPit=uv;');
    s.fragmentShader='varying vec2 vPit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float r=length(vPit-.5)*2.;
      if(r>.98)discard;
      float fleck=fract(sin(dot(floor(vPit*185.),vec2(12.77,35.89)))*43758.54);
      float rim=smoothstep(.88,.9,r);diffuseColor.rgb=mix(diffuseColor.rgb*(.80+.37*fleck),vec3(.116,.122,.115),rim);`);
  };
  prototypes.treeContact=prototypes.treePit=floor;
  registerUrbanMaterial(contact,'tree-contact');
  registerUrbanMaterial(pit,'tree-pit');
  const projected=new Set(['crossing','treeContact','treePit']);
  function build(group,objects,roads,areas,heightAt,heritage,onSolid,avenues){
    const pooled=new Map();
    const add=(kind,x,y,z,yaw,sx=1,sy=sx,sz=sx,era,contactY)=>{
      if(!pooled.has(kind))pooled.set(kind,[]);
      const slopeX=projected.has(kind)?(heightAt(x+.5,z)-heightAt(x-.5,z)):0;
      const slopeZ=projected.has(kind)?(heightAt(x,z+.5)-heightAt(x,z-.5)):0;
      pooled.get(kind).push({x,y,z,yaw,sx,sy,sz,era,contactY,pitch:-Math.atan(slopeX*Math.sin(yaw)+slopeZ*Math.cos(yaw)),
        roll:Math.atan(slopeX*Math.cos(yaw)-slopeZ*Math.sin(yaw))});
    };
    const direction=(o)=>{
      if(Number.isFinite(o.heading))return o.heading;
      let yaw=0,distance=12;
      for(const road of roads)for(let i=1;i<road.points.length;i++){
        const [x,z]=road.points[i-1],[bx,bz]=road.points[i],dx=bx-x,dz=bz-z;
        const t=T.MathUtils.clamp(((o.x-x)*dx+(o.z-z)*dz)/(dx*dx+dz*dz||1),0,1);
        const d=Math.hypot(o.x-x-t*dx,o.z-z-t*dz);if(d>=distance)continue;
        distance=d;yaw=Math.atan2(dx,dz);
      }
      return yaw;
    };
    for(const o of objects){
      const y=heightAt(o.x,o.z);
      if(o.kind==='virgenBegonaPilotLaunch')prototypes.virgenBegonaPilotLaunch??=virgenBegonaPilotLaunch();
      if(o.kind==='tree'){
        const noise=Math.abs(Math.sin(o.x*.13+o.z*1.71)),scale=1.14+noise*.48;
        onSolid?.(o,y,0,scale);
        // Approximate silhouette in the Chabret school garden, 2022–24.
        // Keep the existing walking barrier, root and projected shadow centre.
        const young=o.id===6865910155&&o.x===3466.54&&o.z===-957.9&&Math.abs(y-48)<.15;
        const spread=young?.38:scale;
        if(o.id===13092901625&&o.x===4573&&o.z===4523.98){
          prototypes.ceacvDatePalm??=ceacvDatePalm();
          add('ceacvDatePalm',o.x,y,o.z,0);
        }else {
          const vertical=young?.56:piCrownVertical(o,y,areas,scale*(.91+noise*.14));
          for(const k of ['trunk','crown','treeView'])add(k,o.x,y,o.z,noise*14.19,spread,vertical,spread);
        }
        const square=areas.some(a=>a.kind==='square'&&a.rings.length&&insideRing(o.x,o.z,a.rings[0])&&!a.rings.slice(1).some(r=>insideRing(o.x,o.z,r)));
        add('treeContact',o.x,y+(square?.140:.055),o.z,noise*6,spread*2.2,1,spread*1.80);
        if(square)add('treePit',o.x,y+.146,o.z,0,.99,1,.99);
      }else if(o.kind==='crossing'&&Number.isFinite(o.heading)){
        const w=Math.min(14,o.width||5),n=Math.max(2,Math.floor((w-.3)/.90));
        const contactOffsets=palancaCrossingContact(o,roads,n,heightAt);
        const contactPlanes=veraCrossingY(o,roads,n,heightAt)??terolCrossingY(o,roads,n,heightAt)??albalatCrossingY(o,roads,n,heightAt,areas);
        for(let i=0;i<n;i++){
          const s=(i-(n-1)/2)*.90,measured=emiliCrossingStripe(o,roads,n,i);
          let x=o.x+s*Math.cos(o.heading),z=o.z-s*Math.sin(o.heading);
          if(measured){x+=measured.along*Math.sin(o.heading);z+=measured.along*Math.cos(o.heading);}
          add('crossing',x,heightAt(x,z)+.234+(contactOffsets?.[i]??0),z,o.heading,.45,1,measured?.length??2.45,undefined,contactPlanes?.[i]);
          pooled.get('crossing').at(-1).centre=o;
        }
      }else if(prototypes[o.kind]){
        const yaw=direction(o)+(o.kind==='bench'?Math.PI/2:0);
        if(rearTheatreLamp(o)){
          prototypes.theatreRearLamp??=theatreRearLamp();
          add('theatreRearLamp',o.x,y,o.z,-.5027,1,1,1,'current');
          add(o.kind,o.x,y,o.z,yaw,1,1,1,'historical');
        }else add(o.kind,o.x,y,o.z,yaw);
        if(!projected.has(o.kind)&&!o.displayOnly)onSolid?.(o,y,yaw,1);
      }
    }
    const batches=[];
    for(const [kind,items] of pooled){
      const material=tree.material[kind]||(kind==='treeContact'?contact:kind==='treePit'?pit:solid);
      const mesh=new T.InstancedMesh(prototypes[kind],material,items.length);
      const isCeacvPalm=kind==='ceacvDatePalm';
      if(isCeacvPalm)mesh.name='CEACV · palmera datilera IPA 5117';
      if(kind==='virgenBegonaPilotLaunch')mesh.name='Virgen de Begoña · lancha (2024)';
        if(kind==='crown')mesh.customDepthMaterial=tree.crownDepth;
      mesh.castShadow=!projected.has(kind)&&kind!=='treeView';mesh.receiveShadow=true;group.add(mesh);
      let previous='';
      const eraSensitive=items.some(row=>row.era);
      const apply=(x,z,budget,heritageKey)=>{
        const isTree=isCeacvPalm||Boolean(tree.material[kind])||kind==='treeContact'||kind==='treePit';
        const crownReady=tree.crownReady();
        const key=heritageKey+(isTree&&!isCeacvPalm?'/'+Math.round(x/12)+'/'+Math.round(z/12)+'/'+budget+'/'+crownReady:
          kind==='crossing'?'/'+(avenues?.stats?.revision||0):'');
        const era=heritage?.stats?.theatreEra==='historical'?'historical':'current',revision=eraSensitive?key+'/'+era:key;
        if(revision===previous)return;previous=revision;
        const radius=[38,58,85][budget];
        let i=0;
        for(const row of items){
          if(row.era&&row.era!==era)continue;
          if(row.centre&&avenues?.covers(row.centre.x,row.centre.z))continue;
          if(isTree&&!isCeacvPalm){
            const near=crownReady&&Math.hypot(row.x-x,row.z-z)<radius;
            if((kind==='treeView')===near)continue;
          }
          if(heritage?.isReplaced('',row.x,row.z)||(isTree?heritage?.ownsVegetation(row.x,row.z):heritage?.ownsFurniture(row.x,row.z)))continue;
          dummy.position.set(row.x,row.y,row.z);dummy.rotation.set(row.pitch,row.yaw,row.roll,'YXZ');dummy.scale.set(row.sx,row.sy,row.sz);
          dummy.updateMatrix();if(row.contactY)applyVeraCrossingY(dummy.matrix,row.contactY);mesh.setMatrixAt(i++,dummy.matrix);
        }
        mesh.count=i;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
      };
      mesh.count=0;batches.push(apply);
    }
    return (x,z,budget,heritageKey)=>batches.forEach(apply=>apply(x,z,budget,heritageKey));
  }
  return {build,setNight(n){solid.userData.night.value=n;}};
}
