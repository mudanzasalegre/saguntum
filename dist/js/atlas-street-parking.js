import {parkedVehicles} from './territory-props.js';

// ICV 2025 shows the parking layout, not a persistent vehicle inventory.
// Keep these display instances out of the Simulator traffic model.
const paint=['#d7cfc2','#914535','#dbdbda','#536874','#867f76','#37546b','#dbdbce','#ac9b72'];
export function streetParking({region,projectUtm,inside,heightAt}){
  const slots=[];
  function park(x,z,sign,color,angle){
    const p=projectUtm(x,z);
    if(inside(p.x,p.z))slots.push([x,z,sign,paint[color],angle]);
  }
  if(region==='sagunto'){
    // Between the curb ramps, aligned with the diagonal stalls on Doctor Palos.
    for(const i of [0,1,3,5,6,9,10]){
      park(3067.86+2.52*i,-984.545+.13*i,i%3?-1:1,(i+2)%8,.49);
    }
    for(const i of [1,3,5])park(3041+5*i,-976.15-.31*i,1,i,1.63);
    // Parallel, east of the entrance to the steps on Gilet.
    for(const i of [0,1,3,4])park(2747.2+i*5.87,-788.92+i*1.38,1,(i+3)%8,1.336);
  }
  if(region==='puerto'){
    // South curb of the eastbound carriageway on Isla de Menorca.
    for(const i of [0,2,3,6,7])park(9301.1+i*5.07,760.91+i*2.50,1,i,1.11);
  }
  if(region==='almarda'){
    for(const i of [0,3,4])park(10317.04-i*1.81,-4540.76+i*6.04,1,i,-.29);
  }
  return slots.length?parkedVehicles(slots,projectUtm,heightAt):null;
}
