import {replacements} from './atlas-overlaps-data.js';

// Evaluate supplementary outlines last. Keep the original cartography intact.
// All decisions use parts that survived the crop, terrain and heritage checks.
export function atlasOutlines(sources){
  const built=new Set(),pending=[];
  const stats={suppressed:0,retained:0};
  function* ordered(){
    for(const source of sources){
      if(Object.hasOwn(replacements,source.id))pending.push(source);
      else yield source;
    }
    for(const source of pending){
      let visible=0;
      for(const [part,weight] of replacements[source.id])if(built.has(part))visible+=weight;
      if(visible>=500){stats.suppressed++;continue;}
      stats.retained++;
      yield source;
    }
  }
  return {ordered,stats,add:id=>built.add(id)};
}
