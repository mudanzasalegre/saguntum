// Current ground across the western end of San Fernando and the Ciudadela.
// This footprint selects the castle sector on the PNOA orthophoto. It is not
// an archaeological boundary. The adjoining upper slope of Estudiantes and
// the Antiquarium keep the Atlas terrain.
import {createMagazineUndercut} from './castle-ciudadela-undercut.js';
import {polygonDistance} from './urban-surface.js';
import {columns, rows, northwest, southeast, westElevations} from './castle-west-dem.js';

const footprint = [
  [-.2825278,39.6765790],[-.2824228,39.6767383],[-.2820164,39.6767636],
  [-.2817572,39.6767564],[-.2813555,39.6767256],[-.2812808,39.6766207],
  [-.2810472,39.6764922],[-.2807763,39.6763420],[-.2807530,39.6761104],
  [-.2806806,39.6759493],[-.2802836,39.6758607],[-.2797605,39.6758010],
  [-.2796437,39.6758028],[-.2796087,39.6754445],[-.2801575,39.6753974],
  [-.2806246,39.6753504],[-.2811453,39.6753757],[-.2814933,39.6755512],
  [-.2819277,39.6757014],[-.2821098,39.6758914],[-.2822172,39.6761140],
  [-.2823574,39.6761810],[-.2825349,39.6762986]
];
const collar = 8;

export function createWestGround({project, heightAt}) {
  const grid = westElevations();
  const first = project(...northwest), last = project(...southeast);
  const gridX = (columns - 1) / (last.x-first.x), gridZ = (rows - 1) / (last.z-first.z);
  const polygon = footprint.map(p => project(...p));
  const bounds = {
    minX:Math.min(...polygon.map(p=>p.x))-collar, maxX:Math.max(...polygon.map(p=>p.x))+collar,
    minZ:Math.min(...polygon.map(p=>p.z))-collar, maxZ:Math.max(...polygon.map(p=>p.z))+collar
  };
  function surveyed(x,z) {
    const u=Math.min(columns-1,Math.max(0,(x-first.x)*gridX));
    const v=Math.min(rows-1,Math.max(0,(z-first.z)*gridZ));
    const i=Math.min(columns-2,Math.floor(u)), j=Math.min(rows-2,Math.floor(v));
    const a=j*columns+i, b=a+columns, fx=u-i, fz=v-j;
    return ((grid[a]+fx*(grid[a+1]-grid[a]))*(1-fz)+(grid[b]+fx*(grid[b+1]-grid[b]))*fz)*.1;
  }
  // Compare the independent western grid to its own interior probes. Thus
  // loading the upgraded west on a sector already graded for the forum works;
  // sampling a final triangulated Atlas mesh doesn't move it a second time.
  const probes=[
    [-.282108,39.676411],[-.282149,39.676286],[-.282171,39.676192],[-.282018,39.676406],
    [-.281896,39.676344],[-.281755,39.676350],[-.281604,39.676347],[-.281273,39.676137],
    [-.281428,39.676074],[-.280925,39.675902],[-.280385,39.675655],[-.279987,39.675554]
  ].map(p=>project(...p));
  // The app uses orthometric metres. Alternate scene samplers can use a local
  // vertical origin; transfer the datum only for a clearly displaced model.
  const errors=probes.map(p=>heightAt(p.x,p.z)-surveyed(p.x,p.z)).sort((a,b)=>a-b);
  const median=(errors[5]+errors[6])/2, datum=Math.abs(median)>25?median:0;
  const corrected=errors.map(e=>Math.abs(e-datum)).sort((a,b)=>a-b);
  const pregraded=corrected[8]<.25 && corrected[10]<.7;
  const entranceFloor=createMagazineUndercut(project,(x,z)=>surveyed(x,z)+datum);
  function grade(x,z,raw) {
    if(x<bounds.minX || x>bounds.maxX || z<bounds.minZ || z>bounds.maxZ) return raw;
    if(pregraded)return entranceFloor(x,z,raw);
    const d=polygonDistance(x,z,polygon);
    if(d>=collar) return raw;
    const h=surveyed(x,z)+datum;
    if(d===0) return entranceFloor(x,z,h);
    // The tolerance band opens continuously to the untouched ground and is
    // idempotent even when multiple consumers sample the shared surface.
    const allowance=d*d/(collar-d);
    return Math.min(h+allowance,Math.max(h-allowance,raw));
  }
  return {bounds,polygon,probes,surveyed,grade,pregraded,datum};
}
