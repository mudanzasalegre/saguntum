import {streetBuilding,streetMesh,sign} from './street-building.js';
import {pavingTexture} from './street-materials.js';

// ICV 2025, parcel 8841210YJ3984B and the August 2022 avenue survey.
// The four replaced parts sit under and behind the arcade. Retain the
// existing two buildings backing onto Sagasta. See docs/edificios/calles.
export const stadiumParts=new Set([3,4,5,6].map(k=>'cat-8841210YJ3984B_part'+k+'-0'));
const origin=[8705.54,1057.17],bearing=.57;
export function fornasLocal(x,z){
  const u=x-origin[0],v=z-origin[1],c=Math.cos(bearing),s=Math.sin(bearing);
  return [u*c+v*s,v*c-u*s];
}
export function stadiumBoundary(x,z,r){
  if(Math.abs(x-origin[0])>106+r||Math.abs(z-origin[1])>106+r)return false;
  const [u,v]=fornasLocal(x,z);
  return u>=-79-r&&u<79.4+r&&v>=-44-r&&v<54.88+.016*u+r;
}
const plaster=0xece1c9,rock=0xb19d83,block=0xb0a694,top=0x9ea5a4,
  rail=0x697778,white=0xe9ebe5,ruby=0xb34b40,red=0xad352e,grey=0xaaaead,
  shadow=0x4c4941,iron=0x464e50,glass=0x486573,concrete=0xb4afa1;

function cage(b,compact){
  const {face,box,tube,arch,section}=b;
  // Each infill spans between two independent piers. The middle two
  // openings are full-height gates. A second layer is visible through them.
  function screen(x,y,z,w,h,col,gate=false){
    const step=compact?.265:.153,nx=Math.round(w/step),ny=Math.round(h/step);
    const dx=w/nx,dy=h/ny,bar=Math.min(.071,.49*step);
    const l=x-w*.5,r=x+w*.5;
    for(let i=0;i<=nx;i++){
      const p=l+dx*i;
      face(col,[p-bar*.5,y,z],[p+bar*.5,y,z],[p+bar*.5,y+h,z],[p-bar*.5,y+h,z]);
    }
    for(let j=0;j<=ny;j++){
      const p=y+dy*j;
      face(col,[l,p-bar*.5,z+.004],[r,p-bar*.5,z+.004],[r,p+bar*.5,z+.004],[l,p+bar*.5,z+.004]);
    }
    for(const a of [y,y+h])box(x,a,z,w+.035,.058,.081,col);
    if(gate){
      box(x,y+h*.5,z,.059,h,.075,grey);
      box(x,y+h*.48,z+.048,w*.62,.44,.03,iron);
      box(x+.035,y+h*.48,z+.075,w*.33,.316,.025,gate===2?0xe0caa4:0x777779);
    }
  }
  const pitch=2.853,offset=.543,front=54.991;
  const spring=i=>i<2||i>9?2.97:i<4||i>7?5.41:7.78;
  for(let i=0;i<=12;i++){
    const x=offset+pitch*(i-6),h=Math.max(spring(Math.max(0,i-1)),spring(Math.min(11,i)));
    box(x,h*.5-.092,front,.361,h+.348,.544,plaster);
    box(x,h+.089,front,.389,.166,.585,0xd7cbb2);
    if(i===12)break;
    const px=x+pitch*.5,z=front-.04;
    arch(px,spring(i)+.161,front,pitch*.5-.181,.192,.524,plaster,compact?12:25);
    if(i===5||i===6){
      screen(px,.144,z,pitch-.34,2.105,grey,i-4);
    }else{
      box(px,.507,front,pitch-.357,1.176,.321,i%2?rock:0xbba990);
      box(px,1.12,front,pitch-.343,.096,.337,0xcfbfa3);
      if(!compact){
        for(let j=1;j<5;j++)box(px,.01+j*.212,front+.16,pitch-.366,.021,.022,0x897d6a);
        for(let j=0;j<5;j++)for(let k=0;k<4;k++){
          box(px-.97+k*.567+(j%2)*.217,.118+j*.212,front+.16,.018,.194,.019,0x91806d);
        }
      }
      screen(px,1.18,z,pitch-.361,.923,i%2?white:ruby);
    }
  }
  section('arcada');
  const cx=offset;
  // Separate grey press box and four mullioned glazed bays behind the sign.
  box(cx,6.52,51.58,11.86,3.54,6.12,0x939895);
  box(cx,4.78,51.58,12.05,.245,6.33,block);
  box(cx,8.29,51.58,12.01,.102,6.24,grey);
  for(let i=-2;i<=2;i++){
    const x=cx+i*pitch;
    box(x,2.35,53.79,.325,4.927,.354,concrete);
    box(x,2.38,49.05,.284,4.785,.39,i%2?red:concrete);
    if(i===2)break;
    const px=x+pitch*.5;
    box(px,6.385,54.674,2.115,.953,.138,0xd7d8cb);
    box(px,5.854,54.772,2.224,.117,.321,0xbbbdb3);
    for(let j=0;j<4;j++)for(let k=0;k<2;k++){
      const tint=j===1&&k&&i!==-1?red:!k&&j>0&&j<3&&i!==-1?0x2d3539:k?0x738b99:glass;
      box(px+(j-1.5)*.51,6.165+k*.443,54.753,.476,.403,.053,tint);
    }
  }
  box(cx,4.943,55.325,11.838,.922,.128,0x858f97);
  for(let j=0;j<6;j++)for(let i=0;i<83;i++){
    const x=cx+(i-41)*.139,y=4.943+(j-2.5)*.146;
    face(j>0&&j<5?0x68737c:0x50595a,[x-.043,y-.043,55.4],[x+.043,y-.043,55.4],[x+.043,y+.043,55.4],[x-.043,y+.043,55.4]);
  }
  sign(face,'ESTADIO MUNICIPAL FORNÀS',cx-.012,4.943,55.43,9.631,.414,0xffffff);
  for(const s of [-1,1]){
    const x=cx+s*8.34;
    box(x,5.65,46.84,5.86,2.346,4.44,0xa7a8a2);
    box(x,5.772,49.075,1.69,1.23,.093,white);
    for(const j of [-1,0,1])box(x+.526*j,5.77,49.144,.49,1.138,.061,j===0?red:glass);
    box(x,.92,52.016,.138,2.03,.145,0x3e6559);
    tube([x,1.84,52.016],[x,4.25,52.016],.048,0x38584d);
    tube([x,4.21,52.016],[x,4.53,52.016],.155,0xeee7d3,.223,10);
    tube([x,4.53,52.016],[x,4.72,52.016],.236,0x4b6755,.025,10);
  }
  section('cabina');
  // A canopy on lattice trusses, rising toward the pitch.
  for(let j=0;j<9;j++){
    const x=cx+(j-4)*4.782;
    box(x,3.324,48.38,.242,6.855,.29,concrete);
    tube([x,6.64,48.52],[x,7.04,35.35],.105,iron);
    tube([x,7.41,48.52],[x,7.394,35.35],.118,iron);
    for(let k=0;k<16;k++){
      const p=t=>[x,t%2?7.407:6.64+t*.025,48.52-t*.823];
      tube(p(k),p(k+1),.049,rail,.049,4);
    }
  }
  box(cx,7.568,42.187,39.67,.262,13.89,0xc0c6c2);
  for(const z of [35.249,49.143])box(cx,7.597,z,39.73,.377,.11,0xadb7b6);
  for(let i=-44;i<=44;i++){
    const x=cx+i*.443;
    box(x,7.719,42.168,.064,.043,13.866,0xb2b9b6);
    box(x,7.374,42.17,.064,.129,13.866,rail);
  }
  for(const s of [-1,1]){
    const x=s*13.04+cx;
    for(let j=0;j<9;j++){
      box(x,.324+j*.33,36.91+j*.844,11.54,.479,.875,j%2?grey:0xd9d8c8);
      box(x,.592+j*.33,36.902+j*.844,11.42,.099,.311,j%2?red:white);
    }
  }
  box(cx,2.123,41.53,13.29,4.526,6.838,shadow);
  for(let i=0;i<12;i++){
    box(cx,.337+i*.355,35.825+i*.614,17.33,.589,.67,block);
    box(cx,.651+i*.355,35.76+i*.614,17.277,.102,.412,i%4===0?white:red);
  }
  for(let i=0;i<=11;i++){
    box(cx-5.77+i*1.05,2.17,44.972,.04,4.252,.063,rail);
  }
  section('tribuna');
  // Solid return behind the arched screen, then the service door and wall.
  box(32.45,1.46,51.489,33.84,3.15,5.43,0xb2ab96);
  box(32.45,3.039,51.489,34.01,.155,5.54,top);
  box(23.5,1.023,43.782,16.333,2.57,5.498,block);
  for(const [x,w,z] of [[-67.13,22.64,54.596],[-36.63,38.5,54.596],[32.87,30.23,55.271],[63.2,29.88,55.398]]){
    box(x,1.182,z,w,2.631,.374,0xb3a58e);
    box(x,2.509,z,w,.106,.47,0xc5bfa9);
    for(let j=-1;j<2;j++)box(x+j*w*.307,1.232,z+.201,.243,2.687,.183,concrete);
    for(const s of [-1,1])box(x+s*1.056,1.103,z+.24,.46,.583,.132,0xe3dbc7);
  }
  for(const x of [-23.53,20.77,58.8]){
    const z=x<0?54.93:55.64;
    box(x,1.291,z,3.41,2.595,.094,0x767e80);
    for(let i=-12;i<=12;i++)box(x+i*.133,1.292,z+.058,.039,2.492,.046,0x929999);
    box(x,2.58,z,3.43,.144,.171,rail);
  }
  for(const x of [-78.41,79.18])box(x,1.133,4.05,.295,2.52,98.61,0xbfb8a4);
  box(7.5,1.07,-43.719,94,2.43,.255,0xb6b29f);
  for(const x of [65.3,-65.91])box(x,1.22,-44.031,26.8,2.883,.22,concrete);
  section('tapias');
}

function pitch(b,compact){
  const {face,box,tube,section}=b;
  const cx=.802,cz=-.767;
  function paint(x0,z0,x1,z1,w=.113,col=0xd6ddca){
    const l=Math.hypot(x1-x0,z1-z0),dx=(z1-z0)/l*w*.5,dz=(x0-x1)/l*w*.5;
    const at=(x,z)=>[x+cx,.153,z+cz];
    face(col,at(x0+dx,z0+dz),at(x0-dx,z0-dz),at(x1-dx,z1-dz),at(x1+dx,z1+dz));
  }
  function circle(x,z,r,start=0,end=Math.PI*2,n=52){
    const p=t=>[x+r*Math.cos(t),z+r*Math.sin(t)];
    for(let i=0;i<n;i++)paint(...p(start+(end-start)*i/n),...p(start+(end-start)*(i+1)/n));
  }
  for(let i=0;i<20;i++){
    box(cx-47.5+5*i,-.156,cz,5,.56,69.95,i%2?0x4c6a5a:0x536e61);
  }
  for(let s of [-1,1]){
    box(cx+s*50.853,-.156,cz,1.71,.56,69.95,0x45684b);
    paint(s*50,-33,s*50,33);paint(-50,s*33,50,s*33);
    for(const j of [1,-1]){
      paint(50*s,j*20.16,s*33.5,j*20.16);
      paint(50*s,j*9.16,44.5*s,j*9.16);
      tube([50*s+cx,.135,j*3.66+cz],[50*s+cx,2.6,j*3.66+cz],.064,white);
      tube([50*s+cx,2.6,j*3.66+cz],[51.75*s+cx,.138,j*3.66+cz],.038,grey);
      tube([50*s+cx,.134,j*33+cz],[50*s+cx,1.842,j*33+cz],.02,white);
      face(0xe3aa38,[50*s+cx,1.833,33*j+cz],[50*s+cx,1.55,33*j+cz],[50*s+cx+.315,1.67,33*j+cz]);
      const a=s===1?Math.PI:0;
      circle(50*s,33*j,1,a,a+s*j*Math.PI*.5,9);
    }
    const a=s===1?Math.PI:0;
    paint(s*33.5,-20.16,s*33.5,20.16);paint(s*44.5,-9.16,s*44.5,9.16);
    circle(s*39,0,9.15,a-.926,a+.926,23);
    tube([50*s+cx,2.6,-3.66+cz],[50*s+cx,2.6,3.66+cz],.064,white);
    const n=compact?17:33;
    for(let j=0;j<=n;j++){
      const z=cz-3.66+7.32*j/n;
      tube([50*s+cx,2.6,z],[51.75*s+cx,.134,z],.007,grey,.007,3);
    }
    for(let i=1;i<=9;i++){
      const x=(50+1.75*i/9)*s+cx,y=2.6-2.46*i/9;
      tube([x,y,-3.66+cz],[x,y,3.66+cz],.007,grey,.007,3);
    }
  }
  paint(0,-33,0,33);circle(0,0,9.15);
  for(const x of [-39,0,39])paint(x-.155,0,x+.155,0,.33);
  for(const x of [-68.7,68.33]){
    box(x,-.174,-.717,15.2,.56,75.2,0x727d67);
    for(const s of [-1,1])box(x+s*7.0,.13,-.717,.075,.015,72.3,0xcdccbb);
    for(let j=-2;j<3;j++)box(x,.13,-.717+j*18.05,14.028,.015,.072,0xcdccbb);
    for(let i=-5;i<=5;i++)tube([x+7.48,.08,i*7.416],[x+7.48,4.963,i*7.416],.049,rail);
    for(let i=1;i<=8;i++)tube([x+7.48,.62*i,-37.09],[x+7.48,.62*i,37.09],.013,rail,.013,3);
  }
  // Below the steps and the synthetic turf is a continuous agglomerate bed.
  box(0,-.725,4.3,156.71,1.56,97.26,0xb7af99);
  section('campo');
  for(const [x,z,axis,width,rows] of [[.33,-36.96,1,55.41,6],[-37.81,36.29,-1,30.52,6],[36.83,36.21,-1,30.41,6]]){
    for(let i=0;i<rows;i++){
      box(x,.227+i*.265,z-.796*axis*i,width,.343,.84,0xada895);
      for(let j=-1;j<2;j++){
        const w=width/3-.72,s=x+(width/3)*j;
        box(s,.452+i*.265,z-.796*axis*i,w,.141,.49,(i+j+3)%3?white:red);
      }
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=cx+s*(53.24+i*.84);
      box(x,.226+i*.316,cz,.888,.491,66,concrete);
      for(let j=-2;j<=2;j++)box(x,.52+i*.316,cz+j*12.67,.419,.148,11.44,j%2?white:red);
    }
    for(let i=-16;i<=16;i++)box(cx+s*53.03,.718,cz+i*2.08,.044,1.218,.044,iron);
    box(cx+s*53.03,1.336,cz,.072,.054,66.64,white);
  }
  section('gradas');
  for(const [x,z] of [[-54,-37],[55,-37],[-51.6,43.2],[53.882,43.41]]){
    tube([x,-.46,z],[x,20.28,z],.243,rail,.139,9);
    for(let j=0;j<52;j++)box(x,1.181+j*.351,z+.251,.526,.036,.035,rail);
    for(const s of [-1,1])box(x+s*.241,10.116,z+.251,.049,19.031,.057,rail);
    box(x,19.27,z,3.114,.161,.654,iron);
    for(let j=-2;j<3;j++)for(let k=0;k<2;k++){
      box(x+j*.556,19.629+k*.547,z,.494,.492,.286,iron);
      box(x+j*.556,19.617+k*.547,z-Math.sign(z)*.151,.41,.388,.043,0xf2eee3);
    }
  }
  section('torres');
}

export function createFornas(options,previous){
  const name='Camp de Morvedre · Estadio Municipal Fornàs',surface=pavingTexture('grass');
  let mesh;
  if(previous){
    mesh=streetMesh(previous.geometry,name,surface,previous.parts);
  }else{
    const b=streetBuilding({...options,origin,bearing});
    cage(b,options.compact);
    pitch(b,options.compact);
    mesh=b.mesh(name,surface);
  }
  mesh.userData.origin=origin;
  mesh.userData.buildings=[...stadiumParts];
  return mesh;
}
