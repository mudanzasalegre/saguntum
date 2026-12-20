// Street elevations in local metres. The abscissa follows the actual chain
// of cadastral edges, including corners which the two viewers split differently.
// The surface behind a reveal remains the structural wall of the mapped part.
export function elevation(points,groundAt,roofAt,emit){
  let length=0,faces=0;
  const path=points.map((p,i)=>{
    const x=p.x??p[0],z=p.z??p[1];
    if(i){
      const o=points[i-1];
      length+=Math.hypot(x-(o.x??o[0]),z-(o.z??o[1]));
    }
    return {x,z,u:length,y:groundAt(x,z),h:roofAt(x,z)};
  });
  const a=path[0],b=path.at(-1),d=Math.hypot(b.x-a.x,b.z-a.z);
  const nx=(a.z-b.z)/d,nz=(b.x-a.x)/d;
  function site(u){
    let i=1;
    while(i<path.length-1&&u>path[i].u)i++;
    const p=path[i-1],q=path[i],t=(u-p.u)/(q.u-p.u);
    return {x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};
  }
  function base(u){const {x,z}=site(u);return groundAt(x,z);}
  function vertex(u,y,v){
    const p=site(u);
    return [p.x+nx*v,y,p.z+nz*v];
  }
  function quad(a,b,c,d,colour,glass){
    emit([vertex(...a),vertex(...b),vertex(...c),vertex(...d)],colour,glass);faces++;
  }
  function panel(l,r,low,high,v,colour,glass){
    if(high<=low||r<=l)return;
    for(let i=1;i<path.length;i++){
      const x=Math.max(l,path[i-1].u),z=Math.min(r,path[i].u);
      if(z-x>.0001)quad([x,low,v],[z,low,v],[z,high,v],[x,high,v],colour,glass);
    }
  }
  function block(l,r,low,high,back,front,c,cap=c,end=c){
    if(high<=low||r<=l||front<=back)return;
    panel(l,r,low,high,front,c);
    quad([l,low,back],[l,low,front],[l,high,front],[l,high,back],end);
    quad([r,low,front],[r,low,back],[r,high,back],[r,high,front],end);
    // At a bend a single cap joining the endpoints would run straight
    // through the openings on the other side of a recessed facade.
    for(let i=1;i<path.length;i++){
      const a=Math.max(l,path[i-1].u),b=Math.min(r,path[i].u);
      if(b-a<.0001)continue;
      quad([a,low,back],[b,low,back],[b,low,front],[a,low,front],end);
      quad([a,high,front],[b,high,front],[b,high,back],[a,high,back],cap);
    }
  }
  function edge(u,y,v,u2,y2,v2,w,c){
    // Thin forged and painted strips, crossed when the viewer can walk below.
    if(Math.abs(v2-v)<1e-7){
      const delta=Math.hypot(u2-u,y2-y);
      if(delta<1e-7)return;
      const dx=(y2-y)/delta*w*.5,dy=(u-u2)/delta*w*.5;
      quad([u+dx,y+dy,v],[u2+dx,y2+dy,v2],[u2-dx,y2-dy,v2],[u-dx,y-dy,v],c);
      return;
    }
    const side=Math.hypot(v2-v,y2-y);
    const dz=(y2-y)/side*w*.5,dy=(v-v2)/side*w*.5;
    quad([u,y+dy,v+dz],[u2,y2+dy,v2+dz],[u2,y2-dy,v2-dz],[u,y-dy,v-dz],c);
    quad([u-w/2,y,v],[u+w/2,y,v],[u2+w/2,y2,v2],[u2-w/2,y2,v2],c);
  }
  function pipe(u,y,h,colour){
    block(u-.058,u+.058,y,h,.04,.176,colour);
    for(let k=y+.61;k<h-.09;k+=2.79)block(u-.079,u+.079,k,k+.072,.045,.192,'#666057');
  }
  return {length,path,base,vertex,quad,panel,block,edge,pipe,get faces(){return faces;}};
}
