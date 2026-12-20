import * as T from 'three';
import {infantSchoolParts,createInfantSchool} from './sagunto-blasco.js';
import {agermanatsParts,createAgermanats} from './sagunto-agermanats.js';
import {createNorthVisit} from './sagunto-north-visits.js';
import {marigilParts,createMarigil} from './sagunto-marigil.js';
import {santMiquelPart,createSantMiquel} from './sagunto-sant-miquel.js';

// The Palancia crop overlaps the northern edge of the city. Draw the same
// buildings on this DTM, without registering extra visits, cameras or markers.
export function palanciaNeighbours({northVisits,project,projectUtm,heightAt,renderer,compact}){
 const buildings=new T.Group(),monuments=new T.Group(),parts=new Set();
 buildings.name='Palancia · ciudad al otro lado de los puentes';
 monuments.name='Palancia · lugares de la orilla norte';
 for(const id of ['trinquet-municipal','ermita-sant-cristofol','alqueria-aigua-fresca']){
  const entry=northVisits.get(id);
  if(!entry)continue;
  const {record,data}=entry;
  const {group}=createNorthVisit({record,guide:data,project,heightAt,renderer});
  group.name=record.name;group.userData.neighbour=id;
  monuments.add(group);
  for(const key of record.buildingIds){
   parts.add(key);
   if(key.startsWith('osm-'))parts.add(key.slice(4));
  }
 }
 const options={projectUtm,heightAt,compact};
 buildings.add(createMarigil(options),createSantMiquel(options),createInfantSchool(options),createAgermanats(options));
 for(const k of [...infantSchoolParts,...agermanatsParts])parts.add(k);
 for(const k of marigilParts)parts.add(k);
 parts.add(santMiquelPart);
 return {buildings,monuments,parts};
}
