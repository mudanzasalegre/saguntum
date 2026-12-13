// Two projecting tubes visible on the west scenic body in the July 2014
// photograph by Mike1979 Russia and in the Grassi–Portaceli elevation.
// Location relative to the drawn face; proportions inferred. Function unknown.
export const WEST_SCENIC_TUBES=Object.freeze({
 positions:Object.freeze([.116,.76]),height:16.31,depth:.91,measured:false
});
export function appendWestScenicTubes(batch,key,slot){
 const {positions,height,depth}=WEST_SCENIC_TUBES,x=slot.outer-.006,[a,b]=slot.ends;
 const body=[],rim=[];
 const quad=(o,A,B,C,D)=>o.push(...A,...D,...C,...A,...C,...B);
 const pt=(X,y,z,r,i)=>{const a=i*Math.PI/8;return [X,y+r*Math.cos(a),z+r*Math.sin(a)];};
 for(const t of positions){
  const z=a+t*(b-a),tip=x-depth,tipY=height-.045,tipZ=z-.020;
  for(let i=0;i<16;i++){
   const j=i+1,base=k=>pt(x,height,z,.151,k),disc=k=>pt(x-.033,height,z,.150,k);
   const sleeve=k=>pt(x-.034,height,z,.055,k),stem=k=>pt(tip,tipY,tipZ,.035,k),lip=k=>pt(tip-.004,tipY,tipZ,.025,k);
   quad(body,base(i),base(j),disc(j),disc(i));
   quad(body,disc(i),disc(j),sleeve(j),sleeve(i));
   quad(body,sleeve(i),sleeve(j),stem(j),stem(i));
   quad(rim,stem(i),stem(j),lip(j),lip(i));
   const inside=k=>pt(tip+.065,tipY,tipZ,.024,k);
   quad(body,lip(i),lip(j),inside(j),inside(i));
   body.push(tip+.065,tipY,tipZ,...inside(j),...inside(i));
  }
 }
 batch.raw(key,body,.96);batch.raw(key,rim,1.35);
}
