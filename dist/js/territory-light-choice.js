import {solarDirection,solarPreset} from './territory-solar.js';
import {weatherLightPlan} from './territory-render-policy.js';

export function phaseAt({light,hour},date){
  if(light==='golden'||light==='day')return light;
  const elevation=solarDirection(hour,date)[1];
  return weatherLightPlan({elevation}).daylight<.45?'night':'day';
}
// Preserve the exact quarter hour if it is already compatible with the
// requested phase. Sunset depends on the date, including during a reload.
export function matchPhase(current,phase,date){
  if(!phase||phaseAt(current,date)===phase)return current;
  if(phase==='night')return {light:'solar',hour:solarPreset('night',date),preset:'night'};
  return {light:phase,hour:phase==='golden'?17:12,preset:''};
}
export function daylightChoice(previous,date){
  if(previous&&Number.isFinite(previous.hour)&&['day','golden','auto','solar'].includes(previous.light)&&phaseAt(previous,date)!=='night')return previous;
  return {light:'solar',hour:15,preset:''};
}
