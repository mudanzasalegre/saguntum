// Interior finish at the two end windows. Same finish in Atlas and Simulador.
// Photographic interpretation, not a survey of the paint line or a new wall.
export function finishAntiquariumEnd({sheet,u,length,v0,v1,width}){
  const west=u===0,x=west?.109:length-.109;
  const left=west?[.58,.44,.51,.71,.57,.53,.42,.49,.59]:[.30,.41,.31,.51,.44,.36,.33,.32,.40];
  const right=west?[.29,.34,.44,.39,.57,.68,.59,.63,.54]:[.36,.40,.48,.46,.39,.38,.45,.36,.32];
  for(const [a,b,base] of [[.055,v0-.16,left],[v1+.16,width-.23,right]]){
    if(b-a<.25)continue;
    for(let i=0;i<base.length-1;i++){
      const v=a+(b-a)*i/(base.length-1),vn=a+(b-a)*(i+1)/(base.length-1);
      const top=west?2.36:2.33;
      sheet('gallery-arch-render',[x,base[i],v],[x,base[i+1],vn],[x,top,vn],[x,top,v],
        .97+.024*Math.sin(i*1.6+(a>v1?1:0)));
    }
  }
}
