/** Exposed bare-earth toe west of San Fernando's curtain. CNIG MDT50cm
 * PNOA 2023, sheet 0668-6-8, CC BY 4.0. No wall, covered interior, or path.
 */
const anchors=[[-0.28133653370729755,39.67554519086274],[-0.2812200639464007,39.67554246226447],[-0.28133300272866246,39.67563519229293]];
const rows=[
 [-265,-266,-267,-234,-201,-165,-129,-96,-63,-30,3,25,47,66,85,104,124,140,156,229,301,379,457],
 [-243,-241,-239,-209,-180,-147,-114,-83,-53,-22,9,27,46,66,85,105,125,144,164,238,313,393,472],
 [-221,-215,-210,-184,-158,-128,-99,-71,-42,-14,14,30,46,65,85,106,127,149,171,248,326,407,488],
 [-197,-189,-180,-160,-139,-115,-92,-66,-39,-13,12,31,49,71,92,113,133,162,192,270,347,427,507],
 [-174,-162,-151,-135,-120,-102,-85,-61,-37,-13,10,32,53,77,100,119,138,176,213,291,369,447,526],
 [-154,-142,-130,-116,-102,-90,-78,-55,-31,-8,15,39,63,87,111,128,145,190,235,314,393,471,549],
 [-133,-121,-109,-96,-84,-78,-71,-49,-26,-3,20,47,74,97,121,136,151,204,258,337,416,494,572],
 [-113,-102,-91,-82,-73,-64,-55,-31,-8,17,41,64,88,110,133,144,155,208,261,346,430,508,587],
 [-93,-83,-73,-67,-62,-50,-39,-14,11,36,62,81,101,123,144,151,158,212,265,354,443,522,602],
 [-77,-70,-62,-57,-51,-34,-18,7,32,57,82,99,116,133,150,156,163,218,274,362,449,532,615],
 [-62,-57,-52,-46,-40,-18,4,29,54,79,103,117,130,143,157,162,167,225,283,369,455,542,628],
 [-39,-36,-34,-26,-19,3,26,50,75,96,118,130,143,153,164,169,174,242,310,392,474,556,638],
 [-15,-15,-16,-7,2,25,48,72,96,114,133,144,155,163,171,176,180,259,337,415,493,570,648],
 [2,2,2,14,27,48,70,92,115,129,144,157,170,175,180,195,211,281,351,424,497,575,653],
 [19,19,20,36,51,71,91,112,133,144,156,171,185,186,188,215,241,303,364,433,502,580,658],
 [51,48,46,61,77,95,114,131,148,158,168,180,193,194,195,234,272,338,403,467,532,604,677],
 [83,78,72,87,102,119,136,149,162,171,180,190,201,202,203,253,303,372,441,501,561,629,697],
 [99,102,105,116,127,141,155,166,176,185,194,198,203,205,207,258,310,382,455,522,589,658,728],
 [115,126,137,145,152,163,174,182,190,198,207,207,206,208,210,264,317,392,468,542,617,688,758],
 [141,150,159,165,172,182,192,198,205,209,212,212,211,215,219,272,326,401,476,551,626,699,772],
 [167,174,182,186,191,201,210,215,220,219,218,217,216,222,228,281,334,409,484,559,635,710,785],
 [183,192,201,204,208,214,220,223,225,225,225,226,227,231,236,298,361,435,509,583,657,730,803],
 [199,209,220,222,225,228,230,231,231,232,233,235,238,240,243,316,389,462,534,607,680,750,821],
 [213,223,233,234,236,237,238,238,239,240,242,242,243,256,270,336,402,472,543,614,686,753,820],
 [228,237,246,246,247,246,246,246,246,248,250,249,249,272,296,355,414,483,551,621,692,756,820],
 [238,245,252,252,252,252,253,251,249,250,251,252,253,286,319,379,439,504,568,634,699,759,818],
 [248,253,259,258,257,258,260,256,252,252,252,255,257,299,341,402,463,524,586,646,707,761,816],
 [255,260,264,265,265,264,262,259,255,256,257,259,261,305,350,413,476,539,602,664,727,771,815],
 [263,266,269,271,274,270,265,261,258,260,261,262,264,311,358,424,489,554,618,682,746,780,814],
 [280,282,283,282,282,276,271,267,263,264,266,271,276,328,380,444,507,570,633,700,767,790,814],
 [297,297,298,293,289,283,277,272,267,269,270,279,289,346,402,464,525,587,649,718,788,801,813]
];
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
export function createSanFernandoWallToe(project){
 const [p,e,n]=anchors.map(a=>project(...a));
 const ex=(e.x-p.x)/10,ez=(e.z-p.z)/10,nx=(n.x-p.x)/10,nz=(n.z-p.z)/10,det=ex*nz-ez*nx;
 const world=(u,v)=>({x:p.x+ex*u+nx*v,z:p.z+ez*u+nz*v});
 const box=[world(0,0),world(11,0),world(11,15),world(0,15)];
 const toeBounds={minX:Math.min(...box.map(q=>q.x)),maxX:Math.max(...box.map(q=>q.x)),
  minZ:Math.min(...box.map(q=>q.z)),maxZ:Math.max(...box.map(q=>q.z))};
 const detail={...toeBounds,step:.36};
 function toeGrade(x,z,raw){
  if(x<=toeBounds.minX||x>=toeBounds.maxX||z<=toeBounds.minZ||z>=toeBounds.maxZ)return raw;
  const dx=x-p.x,dz=z-p.z,u=(dx*nz-dz*nx)/det,v=(dz*ex-dx*ez)/det;
  if(u<=0||v<=0||u>=11||v>=15)return raw;
  // Follow the exterior foot obliquely without grading the wall foundation.
  // Leave the return, cover, service gate and the upper road outside the mask.
  const westOfFace=9.57-.207*v-u;
  const weight=smooth((u-1.6)/2.1)*smooth(v/2.5)*smooth((15-v)/3)
   *smooth((westOfFace-.51)/1.07);
  if(!weight)return raw;
  const i=Math.min(rows[0].length-2,Math.floor(u*2)),k=Math.min(rows.length-2,Math.floor(v*2));
  const A=rows[k],B=rows[k+1],fx=u*2-i,fy=v*2-k;
  const dem=130+.01*mix(mix(A[i],A[i+1],fx),mix(B[i],B[i+1],fx),fy);
  return raw-Math.min(2.42,Math.max(0,raw-dem))*weight;
 }
 // The outer paved landing is visible below the closed green leaf in
 // Aparici 2025, CASVA 7 p. 17. ICV 2015 surface cells on the clear side
 // bound this shallow support, but do not describe the leaf or stair.
 const [sw,se,nw]=[[-.281333353188,39.675774830934],[-.281286320379,39.675776161355],
  [-.281332420684,39.675816427965]].map(p=>project(...p));
 const ax=se.x-sw.x,az=se.z-sw.z,bx=nw.x-sw.x,bz=nw.z-sw.z,cross=ax*bz-az*bx;
 const ne={x:se.x+bx,z:se.z+bz};
 const corners=[sw,se,nw,ne],arrivalDetail={
  minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),
  minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z)),step:.36};
 const bounds={minX:Math.min(toeBounds.minX,arrivalDetail.minX),maxX:Math.max(toeBounds.maxX,arrivalDetail.maxX),
  minZ:Math.min(toeBounds.minZ,arrivalDetail.minZ),maxZ:Math.max(toeBounds.maxZ,arrivalDetail.maxZ)};
 function grade(x,z,raw){
  const base=toeGrade(x,z,raw);
  if(x<=arrivalDetail.minX||x>=arrivalDetail.maxX||z<=arrivalDetail.minZ||z>=arrivalDetail.maxZ)return base;
  const dx=x-sw.x,dz=z-sw.z,u=(dx*bz-dz*bx)/cross,v=(dz*ax-dx*az)/cross;
  if(u<=0||v<=0||u>=1||v>=1||!Number.isFinite(u+v))return base;
  // Leave the western rocks, wall foot and upper path at their existing
  // grade. The closed leaf and its surveyed approach are not opened.
  const blend=smooth(u/.24)*smooth((1-u)/.14)*smooth(v/.22)*smooth((1-v)/.28);
  const target=139.56+.07*u+.04*v;
  return base+Math.min(1.70,Math.max(0,target-base))*blend;
 }
 // Open toe across the path from the four-panel cover, not the space
 // beneath it. The ICV 2015 ground returns and 2025 orthophoto support
 // a diagonal break here. Keep the existing mesh and fade into its slope.
 const [n0,nE,nN]=[[-0.28109573550191536, 39.67581430607352], [-0.2810840884822445, 39.675814033193255], [-0.2810953823701436, 39.6758233062144]].map(c=>project(...c));
 const gx=nE.x-n0.x,gz=nE.z-n0.z,hx=nN.x-n0.x,hz=nN.z-n0.z,nt=gx*hz-gz*hx;
 const rotatedBounds=(points)=>{
  const world=points.map(([u,v])=>({x:n0.x+gx*u+hx*v,z:n0.z+gz*u+hz*v}));
  return {minX:Math.min(...world.map(x=>x.x)),maxX:Math.max(...world.map(x=>x.x)),
   minZ:Math.min(...world.map(x=>x.z)),maxZ:Math.max(...world.map(x=>x.z))};
 };
 const openBounds=rotatedBounds([[-4.5,-3.3],[-4.5,3.3],[6.2,-3.3],[6.2,3.3]]);
 // For Atlas refinement, enclose only the support of the nonzero mask.
 const meshDetail=rotatedBounds([[-2.65,-.48],[-2.65,1.39],[2.55,-.48],[2.55,1.39]]);
 const exposedScarp={bounds:openBounds,meshDetail,grade(x,z,raw){
  if(x<=openBounds.minX||x>=openBounds.maxX||z<=openBounds.minZ||z>=openBounds.maxZ)return raw;
  const dx=x-n0.x,dz=z-n0.z,u=(dx*hz-dz*hx)/nt,v=(dz*gx-dx*gz)/nt;
  // Follow the exposed foot, ending before the low plants to the east
  // and leaving the uphill rock face, path and canopy unchanged.
  const centre=.45-.085*u,weight=smooth((u+2.6)/1.15)*smooth((2.5-u)/1.15)*smooth((.68-Math.abs(v-centre))/.38);
  return raw-.43*weight;
 }};
 return {bounds,detail,arrivalDetail,grade,exposedScarp};
}
