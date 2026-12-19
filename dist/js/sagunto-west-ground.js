import {ciudadelaNeckDetail} from './castle-ciudadela-neck.js';
import {createConejeraOuterSlope} from './castle-conejera-ladera.js';
import {createTresCastelletsGround} from './castle-tres-castellets-ground.js';
import {createTresCastelletsLowerGround} from './castle-tres-castellets-lower-ground.js';
import {createEspolonSouthBench} from './castle-espolon-south-bench.js';
import {createEspolonNorthShoulder} from './castle-espolon-north-shoulder.js';
import {createEspolonOuterToe} from './castle-espolon-outer-toe.js';
import {createDosMayoApron,createDitchFlank} from './castle-dos-mayo-apron.js';
import {createSanFernandoWallToe} from './castle-san-fernando-wall-toe.js';
import {createCiudadelaEastApron} from './castle-ciudadela-east-apron.js';
import {createFosoCurveToe} from './castle-ciudadela-foso-curva.js';
import {refineFosoTerrain} from './castle-ciudadela-foso-refine.js';
import {createAlmenaraLowStrip} from './castle-almenara-low-strip.js';
import {createCiudadelaFosoFirme} from './castle-ciudadela-foso-firme.js';
import {createDosMayoSouthRock} from './castle-dos-mayo-south-rock.js';
import {createDosMayoQuarryBench} from './castle-dos-mayo-quarry-bench.js';
import {createCiudadelaOuterScarp} from './castle-ciudadela-outer-scarp.js';
import {createCiudadelaInsideApron} from './castle-ciudadela-inside-apron.js';
import {createCiudadelaEastInsideStrip} from './castle-ciudadela-east-inside-strip.js';
import {createDosMayoLowerCut} from './castle-dos-mayo-lower-cut.js';
import {createFosoNorthShoulder} from './castle-foso-north-shoulder.js';
import {createCiudadelaFosoEastToe} from './castle-ciudadela-foso-east-toe.js';
import {createDosMayoInnerHollow} from './castle-dos-mayo-inner-hollow.js';

// Keep the order of the surveys. Each local correction is applied on top
// of the previous triangulation, including the transitions between them.
export function westGround(project,monuments,fullCastle){
 const conejeraSlope=createConejeraOuterSlope(project);
 const tresCastelletsGround=createTresCastelletsGround(project);
 const tresCastelletsLowerGround=createTresCastelletsLowerGround(project);
 const castleWestMeshDetail=[tresCastelletsGround.detail,conejeraSlope.detail,monuments.forumNorthSlope.detail,{minX:-389,maxX:-345,minZ:260,maxZ:311,step:2.5},{minX:-503,maxX:-433,minZ:193,maxZ:247,step:1.0}];
 const neckDetail=ciudadelaNeckDetail(project);
 const bench=createEspolonSouthBench(project);
 const shoulder=createEspolonNorthShoulder(project);
 const outerToe=createEspolonOuterToe(project);
 const apron=createDosMayoApron(project,{includeFlank:false,includeFosoToe:false}),ditchFlank=createDitchFlank(project);
 const wallToe=createSanFernandoWallToe(project);
 const ciudadelaEastApron=createCiudadelaEastApron(project);
 const fosoCurveToe=createFosoCurveToe(project);
 const almenaraStrip=createAlmenaraLowStrip(project);
 const fosoFirme=createCiudadelaFosoFirme(project);
 const southRock=createDosMayoSouthRock(project);
 const quarryBench=createDosMayoQuarryBench(project);
 const scar=createCiudadelaOuterScarp(project);
 const insideApron=createCiudadelaInsideApron(project);
 const eastInsideStrip=createCiudadelaEastInsideStrip(project);
 const lowerCut=createDosMayoLowerCut(project);
 const fosoNorthShoulder=createFosoNorthShoulder(project);
 const eastFosoToe=createCiudadelaFosoEastToe(project);
 const dosMayoInnerHollow=createDosMayoInnerHollow(project);
 const westLocalGrade=(x,z,y)=>outerToe.grade(x,z,shoulder.grade(x,z,bench.pocket.grade(x,z,bench.grade(x,z,monuments.castleNeck.grade(x,z,y)))));
 const westOverlay={
  detail:apron.detail,
  additionalDetails:[wallToe.detail,wallToe.arrivalDetail,ciudadelaEastApron.detail],
  grade:(x,z,y)=>ciudadelaEastApron.grade(x,z,wallToe.grade(x,z,apron.grade(x,z,y)))
 };
 if(fullCastle){
  const sections=[
   fosoFirme,almenaraStrip,southRock,{...tresCastelletsLowerGround,meshStep:.57},
   {...quarryBench,meshStep:.45},ditchFlank,fosoCurveToe,
   {...wallToe.exposedScarp,detail:wallToe.exposedScarp.meshDetail,meshStep:.32,
    grade:(x,z,y)=>y+.52*(wallToe.exposedScarp.grade(x,z,y)-y)},
   {...scar,meshStep:.26},{...insideApron,meshStep:.26},{...eastInsideStrip,meshStep:.26},
   lowerCut,fosoNorthShoulder,eastFosoToe,dosMayoInnerHollow
  ];
  westOverlay.postMesh=(geometry,heightAt)=>sections.reduce((previous,section)=>
    refineFosoTerrain(geometry,previous,section),heightAt);
 }
 return {castleWestMeshDetail,neckDetail,westLocalGrade,westOverlay,tresCastelletsLowerGround};
}
