// Four disjoint documented Sagunto roof fits. Individual helpers retain their exact
// cadastral footprint, fabric, terrain, height and packed aerial record guards.
import {naMarcena32Roof} from './sagunto-sector21-na-marcena-roof.js';
import {joseLermaRoof} from './sagunto-sector21-jose-lerma-roof.js';
import {joseLerma13Roof} from './sagunto-sector21-jose-lerma13-roof.js';
import {aqueducteRoof3259023} from './sagunto-sector21-aqueducte-3259023-roof.js';
export function sector21ARoof(args){
  switch(args.id){
    case 'cat-3258921YJ3935G_part3-0': return naMarcena32Roof(args);
    case 'cat-3259013YJ3935N_part2-0': return joseLermaRoof(args);
    case 'cat-3259009YJ3935G_part2-0': return joseLerma13Roof(args);
    case 'cat-3259023YJ3935G_part3-0': return aqueducteRoof3259023(args);
    default: return null;
  }
}
