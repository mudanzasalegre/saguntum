// Raised rectangular features observed on the 2023 cloud and cross-checked
// in the 2025 ICV orthophoto. Dark strips are traced in 2025 only. Their small
// pitch is illustrative and does not change the measured height of the roof.
const list=(v,n)=>Array.isArray(v)&&v.length%n===0&&v.every(Number.isSafeInteger);
export function roofEquipment(spec,point,roof,knots){
  if(!Array.isArray(spec)||spec.length!==4)return null;
  const [ww,dd,lights,strips]=spec;
  if(!list([ww,dd],2)||Math.min(ww,dd)<100||Math.max(ww,dd)>500||
      !list(lights,3)||!list(strips,4)||lights.length>1500||strips.length>4200)return null;
  const rect=(u,v,w,d)=>[point(u-w,v-d),point(u+w,v-d),point(u+w,v+d),point(u-w,v+d)];
  return (face,lid,fine)=>{
    const rim=lid.clone().set('#777f83'),glass=lid.clone().set('#b1bec3');
    const slate=lid.clone().set('#414656'),lip=lid.clone().set('#626871');
    const draw=(pts,ys,tint)=>face(pts,ys,8,tint,-6);
    const close=(a,b,h,g,shade)=>{
      for(let j=0;j<4;j++){
        const l=(j+1)%4;
        draw([a[j],a[l],b[l],b[j]],[h[j],h[l],g[l],g[j]],shade);
      }
    };
    for(let i=0;i<lights.length;i+=3){
      const u=.05*lights[i],v=.05*lights[i+1],raise=.01*lights[i+2];
      if(raise<.14||raise>.68||Math.max(Math.abs(u),Math.abs(v))>210)continue;
      const base=rect(u,v,.005*ww,.005*dd);
      const head=rect(u,v,.005*ww-.075,.005*dd-.075);
      const lower=base.map(p=>roof(p)-.032),upper=head.map(p=>roof(p)+raise);
      if(fine){
        const edge=base.map(p=>roof(p)+raise-.056);
        close(base,base,lower,edge,rim);
        close(base,head,edge,upper,glass);
      }else close(base,head,lower,upper,rim);
      draw(head,upper,glass);
    }
    for(let i=0;i<strips.length;i+=4){
      const u=.05*strips[i],v=.05*strips[i+1],w=.025*strips[i+2],d=.025*strips[i+3];
      if(w<.55||w>1.3||d<.27||d>26||Math.max(Math.abs(u),Math.abs(v))>210)continue;
      const cuts=[u-w];
      // The short dimension can cross a fold. Add a vertex at that fold on
      // both long faces so even the shallow bevel meets the measured deck.
      for(let k=2;k<knots.length-2;k+=2){
        const x=knots[k]*.01;
        if(x>u-w+.001&&x<u+w-.001)cuts.push(x);
      }
      cuts.push(u+w);
      const tilt=x=>(x-u+w)*.065/w;
      for(let k=1;k<cuts.length;k++){
        const a=cuts[k-1],b=cuts[k];
        const pts=[point(a,v-d),point(b,v-d),point(b,v+d),point(a,v+d)];
        const h=pts.map(roof);
        const top=[h[0]+tilt(a),h[1]+tilt(b),h[2]+tilt(b),h[3]+tilt(a)];
        draw(pts,top,slate);
        if(k===cuts.length-1)draw([pts[1],pts[2],pts[2],pts[1]],[h[1],h[2],top[2],top[1]],lip);
        for(const [j,l] of [[0,1],[3,2]]){
          const side=[pts[j],pts[l],pts[l]],ys=[h[j],h[l],top[l]];
          if(k>1){side.push(pts[j]);ys.push(top[j]);}
          if(j===3){side.reverse();ys.reverse();}
          draw(side,ys,lip);
        }
      }
    }
  };
}
