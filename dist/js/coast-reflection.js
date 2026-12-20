import {Frustum,Matrix4} from 'three';

// The horizon triangles extend for tens of kilometres. A sphere around them
// overlaps the whole municipality, even when looking down into a small room.
// Clip each flat XY triangle against the camera planes in the water's frame.
// The 5 cm guard covers float rounding on the outer edge. No depth estimate,
// distance cutoff or direction test can hide a strip of water in a far view.
export function waterInView(){
 const frustum=new Frustum(),matrix=new Matrix4();
 // A triangle clipped by six half-planes has at most nine vertices.
 const a=new Float64Array(20),b=new Float64Array(20);
 return (water,camera)=>{
  const geometry=water.geometry,position=geometry.attributes.position;
  if(!position||position.isInterleavedBufferAttribute||position.itemSize!==3)return true;
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(water.matrixWorld);
  frustum.setFromProjectionMatrix(matrix);
  const pos=position.array,index=geometry.index?.array,count=index?.length??position.count;
  for(let i=0;i<count;i+=3){
   for(let j=0;j<3;j++){
    const k=3*(index?index[i+j]:i+j);
    if(pos[k+2]!==0)return true;
    a[2*j]=pos[k];a[2*j+1]=pos[k+1];
   }
   let input=a,output=b,n=6;
   for(const plane of frustum.planes){
    const u=plane.normal.x,v=plane.normal.y,c=plane.constant+.05;
    let x=input[n-2],y=input[n-1],prev=u*x+v*y+c,end=0;
    for(let j=0;j<n;j+=2){
     const X=input[j],Y=input[j+1],d=u*X+v*Y+c;
     if((prev<0)!==(d<0)){
      const t=prev/(prev-d);
      output[end++]=x+(X-x)*t;output[end++]=y+(Y-y)*t;
     }
     if(d>=0){output[end++]=X;output[end++]=Y;}
     x=X;y=Y;prev=d;
    }
    n=end;if(!n)break;
    const tmp=input;input=output;output=tmp;
   }
   if(n)return true;
  }
  return false;
 };
}
