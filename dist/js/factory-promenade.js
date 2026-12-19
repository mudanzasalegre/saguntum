// The avenue and the plaza share a few physical details, in the coordinates
// of their original owners. Anchors are cross-checked against the 2025 ICV
// orthophoto. Paving colours, small ironwork and tables are interpretations.
const iron='#344640',stone='#ded3bc',metal='garden-steel',masonry='garden-stone';
export function avenueLine({road,points,inside,paint}){
 if(!/Octubre/i.test(road.name||''))return false;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],x=b.x-a.x,z=b.z-a.z,n=Math.ceil(Math.hypot(x,z)/1.45);
  const at=t=>({x:a.x+x*t,z:a.z+z*t});
  for(let j=0;j<n;j++){
   const left=at(j/n),right=at((j+1)/n);
   if(inside(left)&&inside(right))paint(left,right,.096,'#e4e0cf');
  }
 }
 return true;
}

export function mainGate({contextData,project,ground,box,cylinder,face,beam,paint,contains,qa}){
 const row=contextData.gates[0];
 const p=project(...row.coordinate),c=Math.cos(row.yaw),s=Math.sin(row.yaw),w=row.clearWidthM/2;
 const groundAt=(x,z)=>[p.x+x*c+z*s,p.z-x*s+z*c];
 const at=(x,y,z=0)=>{const [a,b]=groundAt(x,z);return [a,ground(a,b)+y,b];};
 const block=(k,x,y,z,width,height,depth,col)=>box(k,...at(x,y,z),width,height,depth,row.yaw,col);
 qa.entrance={anchor:[p.x,p.z],piers:[],lamps:[],crossings:[]};
 // Carry the footway over the old service spur up to the garden fence.
 // The end of the asphalt is wider on the Casino side of the entrance.
 const last=u=>4.79+u*.012;
 const joints=[-14.4,-9.6,-4.8,0,4.8,9.6,14.4];
 for(let i=1;i<joints.length;i++){
  const u=joints[i-1];
  for(let col=0;col<6;col++){
   const a=u+col*.8,b=a+(col===5?.57:.8);
   for(const [x,X,color] of [[a,b,'#d7b99f'],...(col===5?[[b,b+.23,'#82827e']]:[])]){
    for(let row=0;row<5;row++){
     const point=(v,j)=>at(v,.093,j*last(v)/5);
     face('paving',[point(x,row),point(x,row+1),point(X,row+1),point(X,row)],color);
    }
   }
   const center=a+.4;
   block('kerb',center,.063,last(center),.789,.13,.147,'#c7c1ad');
  }
 }
 for(const sign of [-1,1]){
  const X=sign*(w+.33),brick='#a46349';
  qa.entrance.piers.push(groundAt(X,0));
  block(masonry,X,1.58,0,.66,3.19,.66,brick);
  for(const [y,height,width,shade] of [[.23,.42,.83,stone],[.49,.12,.76,'#c7ab8c'],[2.81,.12,.71,'#ce9273'],
   [3.02,.16,.77,brick],[3.16,.145,.89,stone],[3.29,.125,.79,'#c7af8e']])block(masonry,X,y,0,width,height,width,shade);
  for(let j=0;j<20;j++)block(masonry,X,.66+.109*j,0,.668,.012,.668,'#bc8163');
  block(metal,X,3.39,0,.36,.15,.36,iron);
  block('lamp',X,3.69,0,.315,.46,.315,'#eedfbb');
  qa.entrance.lamps.push(at(X,3.69));
  for(const dx of [-.17,.17])for(const dz of [-.17,.17])block(metal,X+dx,3.695,dz,.026,.495,.026,iron);
  block(metal,X,3.948,0,.46,.05,.46,iron);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>at(X+.24*x,3.97,.24*z));
  for(let j=0;j<4;j++)face(metal,[corners[j],corners[(j+1)%4],at(X,4.21)],iron);
  block(metal,X,4.235,0,.042,.148,.042,iron);
  // Leaves folded back along the inside of the garden, clear of the walk.
  const hinge=sign*(w-.02);
  for(let j=0;j<14;j++)block(metal,hinge,1.15,-.095-j*.145,.03,2.1,.03,iron);
  for(const y of [.22,.39,1.84,2.07])block(metal,hinge,y,-1.035,.059,.058,2.06,iron);
  for(const z of [.98,2.03]){
   const [x,b]=groundAt(sign*3.35,z),y=ground(x,b)+.087;
   if(contains('gerencia-road',x,b))continue;
   cylinder(metal,x,y+.31,b,.42,.335,.60,'#4b5049',16);
   cylinder(metal,x,y+.62,b,.44,.44,.07,'#414640',16);
   cylinder('earth',x,y+.662,b,.389,.39,.028,'#695343',16);
   for(let j=0;j<18;j++){
    const a=2.399*j,h=.19+.36*Math.abs(Math.sin(j));
    const tip=[x+.38*Math.cos(a),y+.63+h,b+.38*Math.sin(a)];
    face('foliage',[[x,y+.66,b],tip,[x+.22*Math.cos(a+.47),y+.65+h*.55,b+.22*Math.sin(a+.47)]],['#788858','#798547','#899558'][j%3]);
   }
  }
 }
 const n=28,top=x=>3.25+.55*Math.sin(Math.PI*(x+w)/(2*w));
 for(let j=0;j<n;j++){
  const a=-w+j*2*w/n,b=-w+(j+1)*2*w/n;
  beam(metal,at(a,top(a)),at(b,top(b)),.052,.052,iron);
  beam(metal,at(a,3.03),at(a,top(a)),.03,.03,iron);
 }
 beam(metal,at(-w,3.03),at(w,3.03),.06,.06,iron);

 // Each crossing follows the carriageway mesh and ends at the kerb.
 for(const coord of [[-.22272488,39.65965015],[-.222313667,39.659441405]]){
  const q=project(...coord);
  const point=(u,v)=>({x:q.x+c*u+s*v,z:q.z-s*u+c*v});
  let count=0;
  for(let j=-4;j<=4;j++){
   const a=point(-1.52,j*.82),b=point(1.52,j*.82);
   if(!contains('gerencia-road',a.x,a.z)||!contains('gerencia-road',b.x,b.z))continue;
   paint(a,b,.405,'#e0ddce');count++;
  }
  qa.entrance.crossings.push(count);
 }
}

export function alameda({project,ground,box,cylinder,beam,face,qa,grove}){
 const yaw=-.593,C=Math.cos(yaw),S=Math.sin(yaw);
 const axis=(lon,lat)=>{
  const p=project(lon,lat);
  return (x,y,z=0)=>{
   const a=p.x+x*C+z*S,b=p.z-x*S+z*C;
   return [a,ground(a,b)+y,b];
  };
 };
 const at=axis(-.220641311,39.658316221),origin=at(0,0);
 qa.alameda={kiosk:origin,trees:[],circles:[]};
 // Open pavilion. Four hipped pitches with half-round terracotta ridges.
 const pitch=2.59,level=3.12;
 for(const i of [-1,1])for(const j of [-1,1]){
  box(masonry,...at(1.92*i,1.52,1.92*j),.34,2.99,.34,yaw,'#eddfc0');
  box(masonry,...at(1.92*i,.35,1.92*j),.43,.68,.43,yaw,'#bbad93');
  box(masonry,...at(1.92*i,2.84,1.92*j),.51,.21,.51,yaw,stone);
 }
 box('garden-wood',...at(0,2.991),4.96,.21,4.96,yaw,'#80543d');
 box(masonry,...at(0,3.098),5.18,.076,5.18,yaw,'#b88359');
 box(masonry,...at(0,.60),3.12,1.14,3.12,yaw,'#ebd3a9');
 box(metal,...at(0,1.19),3.42,.09,3.42,yaw,'#75746a');
 const roof=(i,t,v)=>{
  const side=(1-v)*pitch;
  const x=side*(2*t-1);
  const [a,b]=[[x,-side],[side,x],[-x,side],[-side,-x]][i];
  const p=at(a,0,b);
  p[1]=origin[1]+level+v*1.41;return p;
 };
 for(let i=0;i<4;i++){
  face(masonry,[roof(i,0,0),roof(i,1,0),roof(i,.5,1)],['#b9603f','#ae593b','#b46d49','#ac593a'][i]);
  beam(masonry,roof(i,0,0),roof(i,.5,1),.115,.115,'#d58b5e');
  for(let j=0;j<24;j++){
   const t=(j+.5)/24;
   beam(masonry,roof(i,t,0),roof(i,t,.928),.044,.045,j%3===0?'#c06c44':'#d28859');
  }
 }
 cylinder(masonry,origin[0],origin[1]+4.552,origin[2],.062,.17,.22,'#ac593a',8);
 // Two circular seats in the next bay, low trees in the surrounding paving.
 const garden=axis(-.220481997,39.658232683);
 for(const sign of [-1,1]){
  const [x,y,z]=garden(3*sign,0);
  cylinder(masonry,x,y+.266,z,1.03,1.02,.435,'#cbc6b4',28);
  cylinder(masonry,x,y+.496,z,1.13,1.13,.098,'#e2dac7',28);
  qa.alameda.circles.push([x,y,z]);
  for(const side of [-1,1]){
   const [x,y,z]=garden(sign*5.61,0,side*2.93);
   box('earth',x,y+.06,z,1.43,.049,1.43,yaw,'#927966');
   grove.tree({i:93+sign+side*2,p:{x,z},base:y,h:3.85,r:1.55,kind:'broadleaf',cylinder,beam});
   qa.alameda.trees.push([x,y,z]);
  }
 }
 for(const i of [-1,0,1])for(const j of [-1,1]){
  const [x,y,z]=at(-12.2+i*3.23,0,j*2.12);
  cylinder(metal,x,y+.414,z,.057,.086,.74,iron,8);
  cylinder(masonry,x,y+.783,z,.54,.54,.052,stone,14);
  for(let k=0;k<3;k++){
   const a=k*2.094+i,cx=x+.816*Math.cos(a),cz=z+.816*Math.sin(a);
   cylinder(metal,cx,y+.25,cz,.035,.16,.45,'#64665e',6);
   cylinder('garden-wood',cx,y+.48,cz,.204,.204,.065,'#a57755',10);
  }
 }
}
