import * as T from '../assets/vendor/three.core.js';
import {indexedNormals} from './atlas-indexed-normals.js';

// Architectural drawing in a local right / up / outward frame. Absolute
// vertices use either the Atlas projection or the Simulator's UTM grid.
// The axes are projected once. Useful for the flat blocks along the port.
export function streetBuilding({projectUtm,heightAt,origin,bearing,level,transform}){
  const [x0,z0]=origin,c=Math.cos(bearing),s=Math.sin(bearing);
  const a=projectUtm(x0,z0),b=projectUtm(x0+c,z0+s),d=projectUtm(x0-s,z0+c);
  const ux=b.x-a.x,uz=b.z-a.z,vx=d.x-a.x,vz=d.z-a.z;
  const at=(x,z)=>[a.x+ux*x+vx*z,a.z+uz*x+vz*z];
  level??=heightAt(a.x,a.z)+.193;
  const ground=(x,z)=>heightAt(...at(x,z))-level;
  const palette=new Map(),parts={};
  let pos=[],rgb=[],uv=[],index=[],begin=0;
  function face(color,...points){
    let tint=palette.get(color);
    if(!tint){
      tint=new T.Color(color).toArray().map(v=>Math.round(Math.min(1,v)*255));
      palette.set(color,tint);
    }
    const i=pos.length/3;
    for(let j=0;j<points.length;j++){
      const point=points[j],x=point[0],y=point[1],z=point[2];
      if(transform){const p=transform(x,z);pos.push(p.x,level+y,p.z);}
      else pos.push(a.x+ux*x+vx*z,level+y,a.z+uz*x+vz*z);
      rgb.push(tint[0],tint[1],tint[2]);
      uv.push(x*.423+z*.361,y*.479-z*.271+x*.13);
    }
    for(let j=2;j<points.length;j++)index.push(i,i+j-1,i+j);
  }
  function panel(tint,[u,v,U,V],a,b,c,d){
    const first=uv.length;
    face(tint,a,b,c,d);
    uv[first]=u;uv[first+1]=v;uv[first+2]=U;uv[first+3]=v;
    uv[first+4]=U;uv[first+5]=V;uv[first+6]=u;uv[first+7]=V;
  }
  function box(x,y,z,w,h,depth,tint){
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,u=y+h*.5,f=z+depth*.5,k=z-depth*.5;
    const A=[l,b,f],B=[r,b,f],C=[r,u,f],D=[l,u,f];
    const E=[l,b,k],F=[r,b,k],G=[r,u,k],H=[l,u,k];
    face(tint,A,B,C,D);
    face(tint,F,E,H,G);
    face(tint,G,H,D,C);
    face(tint,E,F,B,A);
    face(tint,E,A,D,H);
    face(tint,B,F,G,C);
  }
  function tube(p,q,r,tint,end=r,n=5){
    const dw=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize();
    const u=new T.Vector3().crossVectors(dw,Math.abs(dw.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
    const v=new T.Vector3().crossVectors(dw,u);
    const rim=(a,r)=>Array.from({length:n},(_,i)=>{
      const theta=2*Math.PI*i/n,A=Math.cos(theta)*r,B=Math.sin(theta)*r;
      return [a[0]+u.x*A+v.x*B,a[1]+u.y*A+v.y*B,a[2]+u.z*A+v.z*B];
    });
    const low=rim(p,r),high=rim(q,end);
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      face(tint,low[j],low[k],high[k],high[j]);
    }
    face(tint,...low.reverse());face(tint,...high);
  }
  function arch(x,spring,z,r,thick,depth,tint,n=21){
    const point=(i,R,b)=>[x+R*Math.cos(Math.PI*i/n),spring+R*Math.sin(Math.PI*i/n),z+b*depth*.5];
    for(let i=0;i<n;i++){
      const f=point(i,r,1),g=point(i+1,r,1),F=point(i,r+thick,1),G=point(i+1,r+thick,1);
      const a=point(i,r,-1),b=point(i+1,r,-1),A=point(i,r+thick,-1),B=point(i+1,r+thick,-1);
      face(tint,f,F,G,g);face(tint,b,B,A,a);
      face(tint,a,f,g,b);face(tint,F,A,B,G);
    }
  }
  function section(key){
    const end=index.length/3;
    parts[key]=end-begin;begin=end;
  }
  function mesh(name,map,options={}){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
    g.setIndex(index);indexedNormals(g);g.computeBoundingSphere();
    const m=streetMesh(g,name,map,parts,options);
    pos=[];uv=[];rgb=[];index=[];begin=0;
    for(const k of Object.keys(parts))delete parts[k];
    return m;
  }
  return {at,ground,level,face,panel,box,tube,arch,section,mesh};
}

// Each drawing owns fresh lighting and textures, even for an immutable
// building whose surveyed position and geometry are shared by two visits.
export function streetMesh(geometry,name,map,parts,options={}){
  const mat=new T.MeshStandardMaterial({roughness:.89,map:map||null,vertexColors:true,side:T.DoubleSide,...options});
  const m=new T.Mesh(geometry,mat);
  m.name=name;m.castShadow=true;m.receiveShadow=true;m.userData.parts={...parts};
  if(map)m.userData.ownedResources={textures:[map]};
  return m;
}

const letters={
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
  D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
  G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31]
};
export function sign(face,title,x,y,z,width,height,col){
  const pitch=width/(title.length*6-1),row=height/7;
  const dot=(u,v,w,h)=>face(col,[u,v,z],[u+w,v,z],[u+w,v+h,z],[u,v+h,z]);
  for(let i=0;i<title.length;i++){
    const char=title[i],glyph=letters[char.normalize('NFD')[0]];
    if(!glyph)continue;
    const px=x-width*.5+i*pitch*6;
    if(char==='À')dot(px+pitch*1.41,y+height*.56,pitch*1.11,row*.79);
    for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(glyph[j]&(16>>k)){
      let end=k;
      while(end<4&&(glyph[j]&(8>>end)))end++;
      dot(px+k*pitch,y+(2.5-j)*row,(end-k+1)*pitch,row);
      k=end;
    }
  }
}
