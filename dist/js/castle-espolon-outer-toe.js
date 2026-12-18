// Institut Cartogràfic Valencià, PNOA LiDAR MDT/MDS 2015, hoja 0668, EPSG:25830 (CC BY 4.0).
// The exposed slope between the mapped foot and lower path; no fabric or route edits.
const [origin,east,south]=[[-0.283744483559786, 39.6769415790649], [-0.283732836325163, 39.6769413064439], [-0.283744836361738, 39.676932578906]];
const cols=16,rows=18;
const ground=new Int16Array([15131, 15160, 15190, 15467, 15806, 16062, 16393, 16373, 16362, 16358, 16355, 16353, 16349, 16349, 16347, 16344, 15102, 15126, 15143, 15183, 15502, 15772, 16055, 16367, 16350, 16350, 16346, 16343, 16341, 16337, 16336, 16335, 15062, 15094, 15130, 15175, 15289, 15526, 15794, 16119, 16417, 16346, 16340, 16336, 16334, 16329, 16327, 16330, 15046, 15068, 15100, 15152, 15224, 15333, 15492, 15763, 16180, 16388, 16335, 16329, 16326, 16320, 16318, 16323, 15088, 15055, 15075, 15119, 15182, 15233, 15277, 15398, 15830, 16258, 16345, 16323, 16317, 16311, 16302, 16305, 15117, 15073, 15060, 15098, 15159, 15216, 15253, 15276, 15492, 15918, 16318, 16325, 16313, 16302, 16292, 16294, 15022, 15043, 15051, 15066, 15123, 15185, 15238, 15261, 15279, 15573, 15975, 16289, 16288, 16298, 16283, 16272, 15037, 15033, 15038, 15050, 15097, 15179, 15216, 15247, 15269, 15289, 15663, 15980, 16136, 16251, 16280, 16264, 14937, 15008, 15044, 15054, 15069, 15137, 15186, 15210, 15246, 15266, 15339, 15689, 16059, 16164, 16243, 16261, 14907, 14966, 15005, 15035, 15072, 15110, 15146, 15183, 15198, 15225, 15246, 15412, 15679, 16037, 16123, 16251, 14827, 14902, 14965, 14995, 15032, 15075, 15103, 15152, 15182, 15200, 15237, 15250, 15470, 15783, 16026, 16147, 14730, 14824, 14910, 14976, 14991, 15016, 15071, 15112, 15143, 15182, 15231, 15260, 15298, 15536, 15821, 16130, 14564, 14595, 14870, 14941, 14957, 14983, 15032, 15079, 15111, 15137, 15186, 15230, 15262, 15454, 15854, 16062, 14541, 14572, 14641, 14864, 14913, 14949, 14987, 15047, 15077, 15098, 15132, 15172, 15234, 15557, 16087, 16159, 14523, 14608, 14653, 14829, 14885, 14938, 14972, 15010, 15037, 15054, 15099, 15148, 15253, 15804, 16093, 16176, 14539, 14560, 14630, 14691, 14767, 14885, 14923, 14976, 15007, 15034, 15062, 15159, 15588, 15961, 16173, 16167, 14490, 14530, 14591, 14681, 14791, 14843, 14874, 14929, 14968, 15004, 15045, 15246, 15729, 16054, 16159, 16163, 14446, 14506, 14531, 14687, 14729, 14814, 14850, 14887, 14931, 14981, 15087, 15396, 15804, 16056, 16144, 16160]);
const surface=new Int16Array([15131, 15160, 15190, 15489, 15807, 16062, 16397, 16389, 16362, 16358, 16355, 16353, 16349, 16349, 16347, 16344, 15102, 15126, 15143, 15237, 15519, 15777, 16093, 16428, 16350, 16350, 16346, 16343, 16341, 16337, 16336, 16335, 15062, 15094, 15130, 15175, 15295, 15526, 15807, 16144, 16420, 16346, 16340, 16336, 16334, 16329, 16327, 16330, 15046, 15068, 15100, 15152, 15224, 15333, 15492, 15763, 16180, 16388, 16335, 16329, 16326, 16320, 16318, 16323, 15088, 15055, 15075, 15119, 15182, 15233, 15277, 15398, 15830, 16266, 16345, 16341, 16317, 16311, 16302, 16305, 15117, 15073, 15060, 15098, 15159, 15216, 15253, 15292, 15543, 15936, 16352, 16391, 16315, 16302, 16292, 16294, 15081, 15043, 15051, 15066, 15123, 15185, 15238, 15268, 15289, 15595, 16028, 16379, 16358, 16298, 16283, 16272, 15037, 15033, 15038, 15050, 15097, 15179, 15216, 15247, 15269, 15289, 15691, 16114, 16377, 16356, 16280, 16264, 14989, 15008, 15044, 15054, 15069, 15137, 15186, 15210, 15246, 15266, 15356, 15740, 16059, 16312, 16313, 16261, 14907, 14966, 15005, 15035, 15072, 15110, 15146, 15183, 15198, 15225, 15246, 15412, 15739, 16093, 16372, 16264, 14827, 14902, 14965, 14995, 15032, 15075, 15103, 15152, 15182, 15200, 15237, 15250, 15504, 15863, 16121, 16356, 14775, 14824, 14910, 14976, 14991, 15016, 15071, 15112, 15143, 15182, 15231, 15260, 15298, 15568, 15953, 16215, 14753, 14802, 14910, 14960, 14957, 14983, 15032, 15079, 15111, 15137, 15186, 15230, 15262, 15520, 15988, 16266, 14737, 14791, 14880, 14883, 14913, 14949, 14987, 15047, 15077, 15098, 15132, 15172, 15254, 15695, 16210, 16203, 14665, 14684, 14732, 14829, 14885, 14938, 14972, 15010, 15037, 15054, 15099, 15163, 15301, 15865, 16118, 16176, 14576, 14620, 14657, 14763, 14837, 14889, 14923, 14976, 15007, 15087, 15118, 15151, 15607, 16050, 16233, 16167, 14656, 14585, 14591, 14753, 14818, 14844, 14874, 14929, 14968, 15022, 15055, 15208, 15768, 16054, 16159, 16163, 14587, 14631, 14710, 14793, 14782, 14813, 14850, 14887, 14931, 14981, 15087, 15396, 15804, 16058, 16178, 16166]);
const path=[[1.3, 3.9], [3.99, 8.87], [6.3, 16.6], [9.95, 23.36]];
const foot=[[4.66, -2.02], [16.32, 10.61], [14.64, 14.48], [14.85, 16.0], [16.41, 17.18]];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};
function distance(u,v,line){
 let best=Infinity;
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[xx,zz]=line[i],dx=xx-x,dz=zz-z;
  const t=clamp(((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz));
  best=Math.min(best,Math.hypot(u-x-t*dx,v-z-t*dz));
 }
 return best;
}
function sample(grid,u,v){
 const i=Math.floor(u-.5),j=Math.floor(v-.5),x=u-.5-i,z=v-.5-j,k=j*cols+i;
 return .01*((1-x)*((1-z)*grid[k]+z*grid[k+cols])+x*((1-z)*grid[k+1]+z*grid[k+cols+1]));
}
export function createEspolonOuterToe(project){
 const p=project(...origin),e=project(...east),s=project(...south);
 const a=e.x-p.x,b=s.x-p.x,c=e.z-p.z,d=s.z-p.z,det=a*d-b*c;
 const corners=[[0,0],[cols,0],[0,rows],[cols,rows]].map(([u,v])=>({x:p.x+a*u+b*v,z:p.z+c*u+d*v}));
 const bounds={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const u=(d*(x-p.x)-b*(z-p.z))/det,v=(a*(z-p.z)-c*(x-p.x))/det;
  if(u<1||v<1||u>cols-1||v>rows-1||u<=4||u>=14.8||v<=5||v>=17)return raw;
  // Keep the outside grade tied to the trail and the masonry foot. Limit
  // the correction by outward distance as well as by measured elevation:
  // a deeper isolated correction forms a ditch across the lower slope.
  const trail=distance(u,v,path)-1.6;
  const wall=smooth((distance(u,v,foot)-2.65)/1.50);
  const ends=smooth((v-5)/4.3)*smooth((17-v)/4.3)*smooth((u-4)/2.3)*smooth((14.8-u)/1.5);
  if(trail<=0||!wall||!ends)return raw;
  const m=sample(ground,u,v),q=sample(surface,u,v);
  const clear=1-smooth((Math.abs(q-m)-.20)/.52);
  // Release a little more of the lower shoulder without changing the existing
  // wall/path masks. The gain fades along the measured transition, not at a
  // rectangle edge, and is zero in the steep upper contact.
  const openness=smooth((u-5.7)/3.4)*smooth((13.2-u)/1.8)*smooth((v-7.0)/2.0)*smooth((14.7-v)/2.0);
  const lowShelf=1-smooth((m-152.65)/.95);
  const allowance=(.50+.43*openness*lowShelf)*trail*smooth(trail/1.35);
  const toData=Math.max(0,(raw-Math.max(m,q)-.40)*.82);
  const previous=Math.min(3.2,allowance,toData)*wall*ends*clear;
  // Recover part of the continuous low shoulder shown by the 2009 and
  // 2015 ground returns. Ease across the slope, not toward a single low
  // cell. All original trail, end and masonry masks remain authoritative.
  const stations=[[6.2,0],[7,.19],[8,.39],[9,.32],[10,.70],[11,1.05],[12,.72],[13,0]];
  const i=stations.findIndex(([s])=>s>u);
  const lo=i>0?stations[i-1]:null,hi=i>0?stations[i]:null;
  const w=lo&&hi?lo[1]+(hi[1]-lo[1])*(u-lo[0])/(hi[0]-lo[0]):0;
  const band=smooth((v-7)/2.4)*smooth((14.6-v)/2.2);
  const taper=wall*ends*clear*smooth(trail/1.35)*band;
  const spare=Math.max(0,raw-previous-Math.max(m,q)-.23);
  return raw-previous-Math.min(spare,w*taper);
 }
 return {bounds,grade};
}
