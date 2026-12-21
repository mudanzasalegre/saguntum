import {BufferAttribute} from '../assets/vendor/three.core.js';

// New indexed triangle meshes with plain XYZ floats. Match Three's C-B x A-B
// order and round the accumulator to float32 after every incident triangle.
export function indexedNormals(geometry){
  const p=geometry.attributes.position.array,index=geometry.index.array;
  const n=new Float32Array(p.length);
  for(let i=0;i<index.length;i+=3){
    const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
    const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2];
    const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    n[a]+=x;n[a+1]+=y;n[a+2]+=z;
    n[b]+=x;n[b+1]+=y;n[b+2]+=z;
    n[c]+=x;n[c+1]+=y;n[c+2]+=z;
  }
  for(let i=0;i<n.length;i+=3){
    const x=n[i],y=n[i+1],z=n[i+2];
    const inverse=1/(Math.sqrt(x*x+y*y+z*z)||1);
    n[i]=x*inverse;n[i+1]=y*inverse;n[i+2]=z*inverse;
  }
  geometry.setAttribute('normal',new BufferAttribute(n,3));
}
