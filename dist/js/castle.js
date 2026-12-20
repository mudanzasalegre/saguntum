import {buildEstudiantesLowerTerrace,buildEstudiantesUpperArm,buildEstudiantesWestFlank} from './castle-estudiantes-terraces.js';
import {buildEspolonLining} from './castle-espolon-lining.js';
import {buildEspolonFront,buildEspolonReturn,espolonCrestAtSeam,espolonNorthRim} from './castle-espolon-front.js';
import {MUSEUM_EAST_COAT,MUSEUM_SHAFT_FINISH,MUSEUM_PORCH_WALL} from './castle-museo-militar-render.js';
import {EST_TAPIA,isEstudiantesTapiaEdge,appendEstudiantesTapiaFace} from './castle-estudiantes-tapia.js';
import {addForumLaderaRetaining} from './castle-forum-ladera.js';
import {FORUM_ROUTE_GRAVEL,FORUM_ROUTE_GRAVEL_TINT,forumRouteGravelApplies,makeForumRouteGravel} from './castle-forum-route-gravel.js';
import {appendTelegraphNorthSight} from './castle-telegraph-north-sight.js';
import {telegraphFootprintFrame} from './castle-telegraph-footprint.js';
import {TELEGRAPH_MASONRY} from './castle-telegraph-masonry.js';
import {isDosMayoPaleFinish,appendDosMayoPaleFace,PALER_DOS_MAYO_TAPIA,dosMayoCrownChain,dosMayoSouthCrest,appendDosMayoUpperBlocks,makeDosMayoPaleFinish} from './castle-dos-mayo-tapia-clara.js';
import {appendTelegraphNorthLintel,appendTelegraphMixedQuoins,appendTelegraphCordon,appendTelegraphSouthPlinth,appendTelegraphEastSkirt} from './castle-telegraph-north-lintel.js';
import {matchMuseumAnnexWall,buildMuseumAnnexWall} from "./castle-museo-militar-anexo.js";
import {MILITARY_MUSEUM_ID,buildMilitaryMuseumPortico} from './castle-museo-militar-portico.js';
import {SAN_FERNANDO_TRACK,isSanFernandoTrack,appendSanFernandoTrack,appendSanFernandoRampRim} from './castle-san-fernando-track.js';
import {MONEDA_PLINTH} from './castle-moneda-plinth.js';
import {installForum2025Path} from './castle-forum-2025-path.js';
import {buildRefectorio, buildRefectorioHouse} from './castle-refectorio.js';
import {towerFocus,centralBounds,isRefectorioPerimeter} from './castle-refectorio-plan.js';
import {buildCiudadela,CIUDADELA_REPLACED_WALL_IDS} from './castle-ciudadela.js';
import {buildSanFernando,SAN_FERNANDO_REPLACED_WALL_IDS,isSanFernandoPerimeterSegment} from './castle-san-fernando.js';
import {buildSantJordiRims} from './castle-sant-jordi-brocles.js';
import {buildDosMayoStores} from './castle-dos-mayo-almacenes.js';
import {buildDosMayoNorthStair} from './castle-dos-mayo-escalera-norte.js';
import {buildDosMayoEntrySigns} from './castle-dos-mayo-entry-signs.js';
import {buildCiudadelaFosoCurve} from './castle-ciudadela-foso-curva.js';
import {buildDosMayoGravel,replacesDosMayoGravel,bindDosMayoGravel,makeDosMayoLandingCut,isDosMayoLandingExit} from './castle-dos-mayo-recorrido.js';
import {WEST_MAP_EXCLUSIONS} from './castle-west-plan.js';
import {buildWestRock} from './castle-west-rock.js';
import {westView} from './castle-west-views.js';
import {antiquariumViews,buildAntiquarium,attachInscription} from './castle-antiquarium.js';
import {ARMAS_THRESHOLD,buildArmasThreshold,frameArmasThreshold} from './castle-armas-umbral.js';
import {buildConejeraRims,bindConejeraRims,coneJeraClose} from './castle-conejera-anillos.js';
import * as THREE from 'three';
import {ANTIQUARIUM_JAMB_FINISH,ANTIQUARIUM_PLAZA_FABRIC} from './antiquarium-plaza-fabric.js';
import {ANTIQUARIUM_WINDOW_TIMBER} from './antiquarium-window-timber.js';
import {ANTIQUARIUM_SOFFIT} from './antiquarium-soffit.js';
import {ANTIQUARIUM_REAR_FABRIC} from './antiquarium-rear-fabric.js';
import {createCastleTexture,CASTLE_TEXTURE_METRES} from './castle-materials.js';
import {ALMENARA_SPEC,buildAlmenara} from './castle-almenara.js';
import {batchVisitorRoof,makeVisitorRoofTexture} from './castle-visitor-roof.js';
import {almenaraDeparture} from './castle-almenara-departure.js';
import {buildForum,FORUM_REPLACED_WALL_IDS} from './castle-forum.js';
import {createCastleGround} from './castle-ground.js';
import {buildCastleEast,EAST_REPLACED_BUILDING_IDS,isEastPerimeterSegment} from './castle-east.js';
import {EAST_STOPS,EAST_REPLACED_WALL_IDS,EAST_ROUTE_DEFS} from './castle-east-layout.js';
import {applyEastCamera} from './castle-east-cameras.js';
import {EAST_EXTERIOR_REPLACED_WALL_IDS} from './castle-east-exterior-layout.js';

// Present-day castle fabric. Plans: OSM / PNOA; structure identification: municipal
// Plan Director (2000), Aranegui and FORTMED (2020). Heights are visual estimates.
// Compact mapped subsets preserve the same castle in the Palancia context.
const MAPPED_ROADS=[{"id":"82897957","coordinates":[[-0.27716,39.6757934],[-0.2773102,39.6758347],[-0.2776428,39.675878],[-0.2780077,39.6759468],[-0.2780262,39.6759438]],"kind":"path","surface":"unpaved"},{"id":"82897961","coordinates":[[-0.2767898,39.6757541],[-0.2768972,39.6757479],[-0.2769481,39.6758615],[-0.27716,39.6758347]],"kind":"path","surface":"paved"},{"id":"82897967","coordinates":[[-0.277222,39.6759601],[-0.27716,39.6759503],[-0.27716,39.6758347],[-0.27716,39.6757934],[-0.2770902,39.6756448],[-0.2770213,39.6755288],[-0.2767255,39.6755683],[-0.2767898,39.6757541],[-0.2767125,39.6757594],[-0.2767152,39.6757712],[-0.2766879,39.6758264],[-0.2763833,39.675873],[-0.276409,39.6760844],[-0.2763875,39.6760989],[-0.2763204,39.6761402],[-0.2762767,39.6762128]],"kind":"path","surface":"unpaved"},{"id":"82898197","coordinates":[[-0.2801052,39.6756886],[-0.2801869,39.6757056],[-0.28073,39.6758058],[-0.2813049,39.6759971],[-0.2817394,39.6760302],[-0.2817689,39.6760467],[-0.2818172,39.6760611],[-0.2817314,39.6760838],[-0.2814865,39.6761138],[-0.2813797,39.6761269],[-0.2813263,39.6761334],[-0.2812352,39.6761333]],"kind":"path","surface":"unpaved","incline":"up"},{"id":"180732342","coordinates":[[-0.2761072,39.6762588],[-0.2760466,39.676152],[-0.2760123,39.6759944],[-0.2758613,39.6759716],[-0.2757727,39.6759892],[-0.2756922,39.6760016],[-0.2755098,39.6760955],[-0.2753583,39.6761802],[-0.2752538,39.676281],[-0.2751505,39.6764461],[-0.2750997,39.6765512],[-0.2751017,39.676662],[-0.2753692,39.6767052],[-0.2756687,39.6767173],[-0.2757619,39.6766915],[-0.2759405,39.6765958],[-0.2762502,39.6764297],[-0.2761935,39.6762303]],"kind":"path","surface":"unpaved"},{"id":"180732348","coordinates":[[-0.2829223,39.6768136],[-0.2831476,39.6767795],[-0.28322,39.6767919],[-0.2834077,39.676763],[-0.2834587,39.6767816],[-0.2835955,39.6769086],[-0.2836438,39.6770417],[-0.2835875,39.6770748],[-0.2834801,39.6771088],[-0.2833863,39.6770995],[-0.2833179,39.6770789],[-0.2832817,39.6770438],[-0.2831878,39.6770025],[-0.2831207,39.6769158],[-0.2829223,39.6768136],[-0.2827399,39.6767197],[-0.2823255,39.6765958],[-0.2824033,39.676473],[-0.2822222,39.6764028],[-0.2821981,39.6764781],[-0.2821203,39.6765411],[-0.2820573,39.6765798],[-0.2820023,39.6765968],[-0.2819379,39.6765968],[-0.2818708,39.6765793],[-0.2818199,39.6765442],[-0.2818159,39.676473],[-0.2817394,39.6764472],[-0.2815936,39.6764322],[-0.2812779,39.6763997],[-0.2811949,39.6763625],[-0.2810957,39.6762882],[-0.2810581,39.6762077],[-0.2810995,39.676162],[-0.2811198,39.6761396],[-0.2812352,39.6761333]],"kind":"path","surface":"unpaved"},{"id":"733215256","coordinates":[[-0.2761783,39.6762352],[-0.2761072,39.6762588],[-0.2758453,39.6763669],[-0.2756898,39.6764401],[-0.2755162,39.6765318],[-0.2753987,39.6765897],[-0.2752538,39.6766],[-0.2751519,39.6766228],[-0.2751017,39.676662],[-0.2749082,39.6767495]],"kind":"path","surface":"unpaved"},{"id":"733215257","coordinates":[[-0.2762767,39.6762128],[-0.2761935,39.6762303],[-0.2761783,39.6762352]],"kind":"path","surface":"paved","tunnel":"yes","layer":"-1"},{"id":"733219596","coordinates":[[-0.2780077,39.6759468],[-0.2780036,39.6758194],[-0.278015,39.6758183]],"kind":"steps","surface":null},{"id":"733222858","coordinates":[[-0.2815936,39.6764322],[-0.2817037,39.6763695],[-0.2818606,39.6763334],[-0.2819143,39.6763427],[-0.28198,39.6764542],[-0.2819781,39.6764901],[-0.281976,39.6765305]],"kind":"path","surface":"unpaved"},{"id":"733222859","coordinates":[[-0.2819781,39.6764901],[-0.2820404,39.6764294],[-0.2820538,39.6763582],[-0.282043,39.6762921],[-0.281976,39.6762787],[-0.2819116,39.6763138],[-0.2818606,39.6763334]],"kind":"path","surface":"unpaved"},{"id":"733224021","coordinates":[[-0.2791916,39.6764399],[-0.2791437,39.6764449],[-0.2791434,39.6763967],[-0.2791762,39.6763445],[-0.2791847,39.676331],[-0.2792016,39.6763041],[-0.2792348,39.6762513],[-0.2794118,39.6760986],[-0.2797015,39.675983],[-0.2799616,39.6758735],[-0.2798517,39.6758157],[-0.279739,39.675793],[-0.2797219,39.6757099]],"kind":"path","surface":"unpaved","incline":"up"},{"id":"733225506","coordinates":[[-0.2770213,39.6755288],[-0.2769931,39.6754937],[-0.2769616,39.6755015],[-0.2769395,39.6754865],[-0.2769688,39.6754748],[-0.2769661,39.6754438],[-0.276895,39.6754448]],"kind":"steps","surface":null},{"id":"733408112","coordinates":[[-0.28073,39.6758058],[-0.2806462,39.6758179],[-0.2807474,39.6758734],[-0.280966,39.6759884],[-0.2814865,39.6761138]],"kind":"path","surface":"unpaved"},{"id":"733408113","coordinates":[[-0.2812969,39.675803],[-0.2811128,39.6757844],[-0.2808365,39.6757091],[-0.2804803,39.6756034],[-0.2802798,39.6756407],[-0.2802169,39.6756533],[-0.2801052,39.6756886]],"kind":"path","surface":"unpaved"},{"id":"1204891830","coordinates":[[-0.2780262,39.6759438],[-0.2785011,39.6759172],[-0.2791444,39.6757826],[-0.2797219,39.6757099],[-0.2797778,39.6757025],[-0.2799366,39.6756958],[-0.2801052,39.6756886]],"kind":"path","surface":"unpaved"},{"id":"1204891831","coordinates":[[-0.2791434,39.6763967],[-0.2791261,39.6763879],[-0.2791104,39.6763799]],"kind":"path","surface":null},{"id":"1204891832","coordinates":[[-0.2788346,39.676343],[-0.2791847,39.676331]],"kind":"path","surface":null},{"id":"1204891833","coordinates":[[-0.2791444,39.6757826],[-0.2790687,39.6755699]],"kind":"path","surface":"unpaved"},{"id":"1419350907","coordinates":[[-0.2764478,39.6762914],[-0.2764431,39.6762722]],"kind":"steps","surface":null}];
const MAPPED_BUILDINGS=[{"id":"cat-3555856YJ3935N_part1-0","coordinates":[[-0.2769996,39.6755704],[-0.2770291,39.6756934],[-0.2768965,39.6757128],[-0.2769009,39.6757284],[-0.2768657,39.6757323],[-0.2768691,39.6757422],[-0.2768126,39.6757485],[-0.2767861,39.6756471],[-0.2767665,39.6756097],[-0.276765,39.6755901],[-0.2769321,39.6755658],[-0.2769996,39.6755704]],"kind":"yes","height":null,"levels":1,"roofColor":"#b1a796","surfaceHeightEstimate":5.0},{"id":"82897960","coordinates":[[-0.2769106,39.6757356],[-0.2769782,39.6757232],[-0.2769703,39.6756992],[-0.2770245,39.6756901],[-0.2770634,39.6758119],[-0.2769535,39.6758305],[-0.2769106,39.6757356]],"kind":"yes","height":null,"levels":null,"surfaceHeightEstimate":6.0,"roofColor":"#a6a091"},{"id":"180732338","coordinates":[[-0.2787769,39.6756389],[-0.2790687,39.6755699],[-0.2792342,39.6755308],[-0.2792406,39.6755293],[-0.2792183,39.6754852],[-0.2787338,39.6755786],[-0.2787769,39.6756389]],"name":"Arxiu Epigrafic","kind":"yes","height":null,"levels":null,"surfaceHeightEstimate":6.0,"roofColor":"#a49a8c"},{"id":"733215254","coordinates":[[-0.2781942,39.6757759],[-0.278015,39.6758183],[-0.278,39.6757684],[-0.2780567,39.6757563],[-0.2780464,39.6757275],[-0.2780304,39.6756832],[-0.2779987,39.6755949],[-0.2780537,39.6755903],[-0.2780695,39.6756269],[-0.2781315,39.6755974],[-0.2781942,39.6757759]],"kind":"yes","height":null,"levels":null,"roofColor":"#b7afa1"},{"id":"733215260","coordinates":[[-0.275971,39.6760301],[-0.2759857,39.6760631],[-0.2758248,39.6761117],[-0.2757846,39.6760342],[-0.2759321,39.6760002],[-0.2759453,39.6760367],[-0.275971,39.6760301]],"kind":"ruins","height":null,"levels":null,"roofColor":"#b6ada2"},{"id":"733215261","coordinates":[[-0.2752977,39.6763646],[-0.2752387,39.6763264],[-0.2752749,39.6762933],[-0.2753299,39.6763357],[-0.2752977,39.6763646]],"kind":"ruins","height":null,"levels":null,"roofColor":"#afa799"},{"id":"733215262","coordinates":[[-0.2754467,39.6763742],[-0.2753993,39.6764042],[-0.275352,39.67636],[-0.2753837,39.6763398],[-0.2754021,39.6763571],[-0.2754178,39.6763471],[-0.2754467,39.6763742]],"kind":"ruins","height":null,"levels":null,"roofColor":"#b0a79a"},{"id":"733215263","coordinates":[[-0.275655,39.6765208],[-0.2756286,39.6764879],[-0.2756555,39.6764752],[-0.2756819,39.6765081],[-0.275655,39.6765208]],"kind":"ruins","height":null,"levels":null,"roofColor":"#b9af9f"},{"id":"733219600","coordinates":[[-0.2807981,39.6759544],[-0.2807849,39.676006],[-0.2807434,39.6759997],[-0.2807567,39.6759481],[-0.2807981,39.6759544]],"kind":"yes","height":null,"levels":null,"roofColor":"#aaa494"},{"id":"1199456167","coordinates":[[-0.2790931,39.6764521],[-0.279086,39.6764103],[-0.2791142,39.6764062],[-0.2791104,39.6763799],[-0.2791065,39.6763525],[-0.2788376,39.6763654],[-0.2788346,39.676343],[-0.2788319,39.6763228],[-0.2785244,39.6763796],[-0.2785533,39.6764663],[-0.2786418,39.6764658],[-0.2788245,39.6764307],[-0.2788815,39.6764733],[-0.2790931,39.6764521]],"kind":"yes","height":null,"levels":null,"surfaceHeightEstimate":5.0,"roofColor":"#c5afa2"}];

export const castleRoadIds=new Set([...MAPPED_ROADS.map(r=>r.id),'1204891834']);
// The distant OSM envelope would seal Almenara when the detailed open arch is loaded.
export const castleBuildingIds=new Set([...MAPPED_BUILDINGS.map(b=>b.id),'1419384279','733215255']);

const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const noise=n=>{const v=Math.sin(n*127.13+43.7)*43758.5453;return v-Math.floor(v);};
const COLORS={stone:'#c7b99e',[TELEGRAPH_MASONRY.key]:TELEGRAPH_MASONRY.colour,ashlar:'#dfd4bd',rubble:'#b6aa90',tapial:'#c3b08a',[PALER_DOS_MAYO_TAPIA]:'#e4d7bf',brick:'#bd9276',mortar:'#8e8470',paving:'#bdb39d',path:'#c7b998',roof:'#a99d87','visitor-roof':'#a14447','visitor-fascia':'#a04c3a','visitor-quoin':'#aaa7a0',tile:'#b88769',metal:'#575e55',glass:'#424b45','san-fernando-cover-pane':'#6d8791',wood:'#807157','gate-timber':'#a39c90',
 'gate-stone':'#c5b9a3',[MONEDA_PLINTH.key]:MONEDA_PLINTH.colour,[MUSEUM_EAST_COAT.key]:MUSEUM_EAST_COAT.color,[MUSEUM_SHAFT_FINISH.key]:MUSEUM_SHAFT_FINISH.color,[MUSEUM_PORCH_WALL.key]:MUSEUM_PORCH_WALL.color,[SAN_FERNANDO_TRACK.key]:'#f4f3ef','gate-brick':'#be9576','almenara-outer-arch':'#c3ac94','almenara-mixed-fabric':'#c5bfb0',plaster:'#c9b58b','forum-earth':'#b7a78f','forum-gravel':'#c0b39c','forum-stone':'#d2cbbb','worn-ashlar':'#ded9cd','forum-grey-limestone':'#a8a4a0',
 'dos-mayo-stair-flank':'#bc957d','east-concrete':'#9b968a','east-recess':'#49483d','east-masonry':'#c3bba8','san-fernando-armas-wear':'#d0c3ab','east-render':'#c5b4a1','san-fernando-cover-render':'#d7c6a9','almenara-north-render':'#c5b4a1','almenara-east-hall-wall':'#c5b4a1','east-rock':'#bcb7a6','east-earth':'#b9ad94','east-scrub':'#707951','dry-grass':'#a19769'};
Object.assign(COLORS,{[ANTIQUARIUM_REAR_FABRIC.key]:ANTIQUARIUM_REAR_FABRIC.color,'gallery-floor':'#4c5153','gallery-wall':'#c3b8a4','gallery-arch-render':'#b87354','gallery-ground':'#c3b398','gallery-slab':'#b6afa3','gallery-lintel-face':'#cbd0cc','gallery-timber':'#624633',[ANTIQUARIUM_JAMB_FINISH.key]:ANTIQUARIUM_JAMB_FINISH.color,[ANTIQUARIUM_PLAZA_FABRIC.key]:ANTIQUARIUM_PLAZA_FABRIC.color,[ANTIQUARIUM_WINDOW_TIMBER.key]:ANTIQUARIUM_WINDOW_TIMBER.color,[ANTIQUARIUM_SOFFIT.key]:ANTIQUARIUM_SOFFIT.color,'iron':'#4d4841','ramp-panel-grey':'#a9b5b9','sign-cream':'#e6e1d0','sign-blue':'#3e677f','gallery-green':'#81918a','panel-clay':'#ac705a','lamp-glaze':'#fff9ee','vault-plaster':'#b8aa94','vault-floor':'#a9977d','blue-limestone':'#969e9c','cut-groove':'#606b68','shelter-grey':'#b5b2a4','shelter-oxide':'#9a7167','refectorio-tapia':'#c39a77','refectorio-ashlar':'#d2bca1'});
COLORS[EST_TAPIA.key]=EST_TAPIA.color;
Object.assign(COLORS,{'armas-gate-oxide':'#51352c','armas-gate-rim':'#624736','armas-paving':'#a7a29b','conejera-recess':'#52473b'});
const PERIOD_COLORS={ancient:'#e1c18b',medieval:'#8ad3ca',modern:'#f0b192',unknown:'#c0cbc9'};
const ROMAN_WALL_IDS=new Set(['733215272','733215273','733215274','733215275','733215276','733215277','733215278','733215279','733215280','733215281','733215282','733215283','733215284','733215285','733215286','1199456162','1199456163','1419350908','1419350909','1419350910','1419350911','1419350912','1419350913','1419350914']);
// Precinct limits are a visitor-oriented segmentation of the mapped footprint,
// not seven newly surveyed archaeological polygons. All have mixed fabric.
const REGION_DEFS=[
 {id:'armas',label:'Plaza de Armas',coordinates:[-.2764992,39.6758828]},
 {id:'almenara',label:'Plaza de Almenara',coordinates:[-.2758659,39.6764949]},
 {id:'conejera',label:'Plaza de la Conejera',coordinates:[-.2765862,39.676737]},
 {id:'san-fernando',label:'Plaza de San Fernando',coordinates:[-.2798156,39.6756028]},
 {id:'estudiantes',label:'Plaza de Estudiantes',coordinates:[-.2803067,39.6760944]},
 {id:'ciudadela',label:'Plaza de la Ciudadela',coordinates:[-.2818811,39.6763446]},
 {id:'dos-mayo',label:'Plaza del Dos de Mayo',coordinates:[-.2831876,39.6768604]}
];
const DEFAULT_STOPS=[
 ['conjunto','Los siete recintos','all',[-.27916,39.67613],100],
 ['acceso','Entrada al castillo','armas',[-.277222,39.6759601],17],
 ['foro','El foro de Saguntum','armas',[-.27658,39.676],47],
 ['templo','El templo del foro','armas',[-.27670,39.67637],17],
 ['curia','La curia','armas',[-.27643,39.67636],18],
 ['basilica','La basílica','armas',[-.27695,39.67594],28],
 ['cisterna-foro','La gran cisterna del foro','armas',[-.27660,39.67561],36],
 ['cisterna-norte','La cisterna del flanco norte','armas',[-.27670,39.67643],20],
 ['inscripcion','El pavimento y su inscripción','armas',[-.27658,39.676],16],
 ['puerta-almenara','Puerta de Almenara','almenara',[-.2762665022,39.676214945],15],
 ['almenara','Plaza de Almenara','almenara',[-.2758659,39.6764949],80],
 ['almenara-bateria','Las baterías del norte','almenara',[-.27534,39.676758],26],
 ['almenara-aljibes','Depósitos y reserva de agua','almenara',[-.2756553,39.676498],10],
 ['almenara-baluarte','El baluarte oriental','almenara',[-.27499,39.676712],25],
 ['almenara-dependencias','Las dependencias de Almenara','almenara',[-.275907,39.676046],16],
 ['conejera','Plaza de la Conejera','conejera',[-.2765862,39.676737],65],
 ['puerta-san-fernando','Puerta de San Fernando','san-fernando',[-.2780262,39.6759438],18],
 ['torre-moneda','La Torre de la Moneda','san-fernando',towerFocus,18],
 ['san-fernando','Plaza de San Fernando','san-fernando',[-.2798156,39.6756028],115],
 ['antiquarium','Antiquarium epigráfico','san-fernando',[-.278987,39.675568],31],
 ['antiquarium-sala','Dentro del Antiquarium','san-fernando',[-.27904,39.67555],7],
 ['antiquarium-tumulos','Los túmulos de Morvedre','san-fernando',[-.27899,39.67555],5],
 ['estudiantes','Plaza de Estudiantes','estudiantes',[-.2803067,39.6760944],116],
 ['ciudadela','Plaza de la Ciudadela','ciudadela',[-.2818811,39.6763446],65],
 ['dos-mayo','Plaza del Dos de Mayo','dos-mayo',[-.2831876,39.6768604],70]
];
function visitorWestFacadePart(id,index,points){
 if(String(id)!=='1199456167'||points.length!==13)return '';
 return index===2?'recesses':index===3?'quoin-west':index===4?'quoin-south':'';
}
function appendVisitorWestWindows(batch,key,a,b,top,clockwise,bottomA,bottomB,tint){
 // El hueco doble consta en fotografías; no se abre un paso a un interior.
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),orient=clockwise?1:-1;
 const nx=-dz/l*orient,nz=dx/l*orient,mid=l*.48,half=.225;
 const breaks=[0,mid-half,mid+half,l];
 const windows=[[top-2.87,top-1.96],[top-1.80,top-.86]];
 const on=(u,y,v=0)=>[a.x+dx*u/l+nx*v,y,a.z+dz*u/l+nz*v];
 const base=u=>bottomA+(bottomB-bottomA)*u/l;
 const face=(u,v,y0,y1,y2,y3)=>{
  const o=[on(u,y0),on(v,y1),on(v,y2),on(u,y3)];
  const p=clockwise?[...o[3],...o[2],...o[1],...o[3],...o[1],...o[0]]:[...o[0],...o[1],...o[2],...o[0],...o[2],...o[3]];
  batch.raw(key('stone'),p,tint);
 };
 for(let i=0;i<3;i++){
  const u=breaks[i],v=breaks[i+1];
  if(i===1){
   face(u,v,base(u),base(v),windows[0][0],windows[0][0]);
   face(u,v,windows[0][1],windows[0][1],windows[1][0],windows[1][0]);
   face(u,v,windows[1][1],windows[1][1],top,top);
  }else face(u,v,base(u),base(v),top,top);
 }
 const add=(name,u,y,v,w,h,d,t)=>{const [x,,z]=on(u,y,v);batch.box(key(name),x,y,z,w,h,d,yaw,t);};
 for(const [lo,hi] of windows){
  add('glass',mid,(lo+hi)/2,.195,2*half,hi-lo,.030,.67);
  for(const s of [-1,1])add('visitor-quoin',mid+s*(half-.014),(lo+hi)/2,.085,.028,hi-lo,.21,.94);
  add('visitor-quoin',mid,lo+.021,.080,2*half,.042,.22,.93);
  add('visitor-quoin',mid,hi-.019,.081,2*half,.038,.216,.96);
 }
 add('visitor-quoin',mid,windows[0][1]+.077,.018,.55,.145,.116,1);
 add('visitor-quoin',mid,windows[1][1]+.035,.018,.53,.071,.11,1);
}
function appendVisitorWestQuoins(batch,key,a,b,top,clockwise,part){
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),orient=clockwise?1:-1;
 const nx=-dz/l*orient,nz=dx/l*orient,west=part==='quoin-west';
 const heights=[.37,.34,.41,.30,.38,.35,.32,.39];
 let y=top-3.57;
 for(let i=0;i<heights.length;i++){
  const h=heights[i],wide=(i%2===0)===west;
  const w=(wide?.48:.31)+.032*Math.sin(i*3.71);
  const u=west?l-w*.5:w*.5;
  batch.box(key('visitor-quoin'),a.x+dx*u/l-nx*.016,y+h*.5,a.z+dz*u/l-nz*.016,w,h-.014,.032,yaw,
   .88+.085*Math.cos(i*2.35)+.035*Math.sin(i*3.19));
  y+=h;
 }
}

function appendVisitorSouthWindows(batch,key,a,b,roofY,wallY,clockwise,bottomA,bottomB,tint){
 // La vista de enero de 2024 desde la entrada muestra tres huecos debajo
 // del alero occidental (IPCE S3-06); la foto de 2026 publicada sólo deja ver dos.
 // El hueco más alejado se sitúa aproximadamente; no se abre un paso.
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),orient=clockwise?1:-1;
 const nx=-dz/l*orient,nz=dx/l*orient;
 const spans=[
  {u:l*.28,half:.40,lo:roofY-2.37,hi:roofY-1.42},
  {u:l*.54,half:.36,lo:roofY-2.33,hi:roofY-1.43},
  {u:l*.76,half:.36,lo:roofY-2.33,hi:roofY-1.43}
 ];
 const on=(u,y,v=0)=>[a.x+dx*u/l+nx*v,y,a.z+dz*u/l+nz*v];
 const base=u=>bottomA+(bottomB-bottomA)*u/l;
 const face=(u,v,y0,y1,y2,y3)=>{
  const o=[on(u,y0),on(v,y1),on(v,y2),on(u,y3)];
  const p=clockwise?[...o[3],...o[2],...o[1],...o[3],...o[1],...o[0]]:[...o[0],...o[1],...o[2],...o[0],...o[2],...o[3]];
  batch.raw(key('stone'),p,tint);
 };
 const add=(name,u,y,v,width,height,depth,value)=>{
  const [x,,z]=on(u,y,v);batch.box(key(name),x,y,z,width,height,depth,yaw,value);
 };
 let start=0;
 for(const {u,half,lo,hi} of spans){
  const left=u-half,right=u+half;
  face(start,left,base(start),base(left),wallY,wallY);
  face(left,right,base(left),base(right),lo,lo);face(left,right,hi,hi,wallY,wallY);
  add('glass',u,(lo+hi)/2,.195,2*half,hi-lo,.030,.62);
  for(const s of [-1,1])add('stone',u+s*(half-.018),(lo+hi)/2,.089,.036,hi-lo,.21,.79);
  add('stone',u,lo+.018,.089,2*half,.036,.21,.89);
  add('stone',u,hi-.018,.089,2*half,.036,.21,.80);
  // El dintel gris solo se confirma en el hueco próximo a la esquina.
  if(start===0)add('visitor-quoin',u,hi+.032,-.012,2*half+.14,.077,.071,.96);
  start=right;
 }
 face(start,l,base(start),base(l),wallY,wallY);
}

function visitorClerestoryEdge(id,index,points){
 // South-facing wings of the mapped footprint; the alternating returns
 // between them are solid and the north wall is intentionally unchanged.
 return String(id)==='1199456167'&&points.length===13&&(index===4||index===7);
}
function appendVisitorClerestory(batch,key,a,b,top,clockwise,index){
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx),orient=clockwise?1:-1;
 const nx=-dz/l*orient,nz=dx/l*orient;
 const center=t=>[a.x+dx*t,a.z+dz*t];
 const add=(name,t,inside,y,w,h,d,tint)=>{
  const [x,z]=center(t);batch.box(key(name),x+nx*inside,y,z+nz*inside,w,h,d,yaw,tint);
 };
 // References determine the continuous recessed band, but not its exact
 // height, divisions or material; glazing remains a non-walkable surface.
 add('glass',.5,.32,top-.428,l-.29,.472,.062,.61);
 add('metal',.5,.29,top-.216,l-.18,.065,.09,.75);
 add('metal',.5,.26,top-.644,l-.14,.052,.11,.73);
 for(const end of [.075,l-.075])add('stone',end/l,.135,top-.43,.15,.46,.28,1);
 const divisions=index===4?[.08,.15,.21,.33,.41,.53,.59,.65,.78,.91]:[.07,.15,.24,.31,.39,.45,.56,.64,.78,.84,.93];
 for(let i=0;i<divisions.length;i++)add('stone',divisions[i],.225,top-.433,i%3===0?.104:.092,.453,.11,.68+(i%3)*.10);
}

// The west-facing run from the north corner to the first small projection:
// ICV 2025 fixes the line; the two photo angles constrain the visible band.
const CONEJERA_COURSE_EDGE=[[-.2765699,39.6772773],[-.2768621,39.6770558]];
const samePoint=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.0000006;
const conejeraCourseEdge=(a,b)=>CONEJERA_COURSE_EDGE.every(p=>samePoint(a,p)||samePoint(b,p));

// Northern curtain of Dos de Mayo, west of the high run by the narrows.
// The 2023 surface profiles and current PNOA orthophoto support the
// falling crest here, but not a new count or exact heights of merlons.
// Adjust the existing wall and crown together without changing the foot.
const DOS_MAYO_NORTH_PROFILE=[
 [-.2827058,39.6767871],[-.2829479,39.6769499],[-.2830794,39.6771037]
];
const DOS_MAYO_NORTH_CREST_ADJUSTMENTS=[
 [[0,0],[.15,.84],[.65,.85],[.82,1.66],[1,1.09]],
 [[0,1.09],[.30,.43],[.56,.64],[.70,1.15],[.86,.75],[1,0]]
];
// Stepped north return below Ciudadela. The inside crest is offset
// from the paved foot seen in the orthophoto. Controls approximate the
// standing masonry band in CNIG 2023 / ICV 2025, not a phase or opening.
const CIUDADELA_NORTH_RETURN=[
 [-.2817244,39.6765935],[-.2818725,39.6766176],[-.2818695,39.6766315],
 [-.2820296,39.6766571],[-.2820461,39.6766078],[-.2820964,39.6765882]
];
const CIUDADELA_NORTH_CREST=[
 [[0,165.34],[.24,164.80],[.74,164.70],[1,165.13]],
 [[0,165.13],[1,165.24]],
 [[0,165.24],[.55,165.38],[.81,166.06],[1,165.47]],
 [[0,165.47],[.35,165.90],[.62,166.65],[1,167.29]],
 [[0,167.29],[1,167.70]]
];
// The exterior wall and projecting cubo are separate from the interior
// north terraces. Use the masonry band in the 2025 orthophoto and
// 2023 CNIG MDS, leaving bases, footprint and existing crown spacing.
const EST_NORTH_CREST=Object.freeze([[-0.2795659,39.6763263,124.55],[-0.279875,39.6763767,125.06],[-0.2799561,39.6763935,125.7],[-0.2799111,39.6764481,125.92],[-0.2799962,39.6765015,126.05],[-0.2800457,39.6764517,125.96],[-0.2800989,39.6764847,125.93],[-0.2801497,39.6764306,125.98]].map(Object.freeze));
// Short connection west of the Visitor Centre terrace. The exterior
// projections in edges 7-9 have mixed-height returns and stay untouched.
const EST_CENTRE_JOIN=Object.freeze([[-0.2791916,39.6764399,124.64],[-0.2791855,39.6764114,124.51],[-0.2793948,39.6763386,124.12],[-0.2794758,39.6763338,124.45],[-0.2795155,39.676328,124.92]].map(Object.freeze));
// Low masonry and bedrock terrace at the south of Plaza de Armas.
 // The crest of the outer ribbon lies below the inner surface sampled by
 // wider cross sections. Align only the exposed ribbon, not the plaza.
const ARMAS_SOUTH_CREST=Object.freeze([[-0.2769365,39.6753846,124.53],[-0.2765592,39.6754308,126.42],[-0.2765588,39.675422,126.49],[-0.2765101,39.6754266,126.52],[-0.2765132,39.6754473,126.58],[-0.2763908,39.6754731,127.2]].map(Object.freeze));
// The east climb has two registered wall levels separated by the
// existing return. From the 2023 MDS and the 2025 orthophoto; no
// new street, accessible ramp or inferred opening.
const ARMAS_EAST_RISE=Object.freeze([[-0.276074,39.6757064,134.58],[-0.2760038,39.6757239,136.78],[-0.2759683,39.6757328,136.72],[-0.2760264,39.675842,146.15],[-0.2758918,39.6758643,146.03]].map(Object.freeze));
// Short two-turn return below the high ascent to Almenara; the
// interior level does not tilt as sharply as the generic wall model.
const ARMAS_LOW_EAST_RETURN=[[-0.2763239,39.6755691],[-0.2761483,39.6756079],[-0.2761705,39.6756816],[-0.276074,39.6757064],[-0.2760038,39.6757239]];
function armasLowEastReturn(a,b,from,to){
 const i=ARMAS_LOW_EAST_RETURN.findIndex((p,j)=>j<4&&samePoint(a,p)&&samePoint(b,ARMAS_LOW_EAST_RETURN[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz,l=Math.sqrt(n);
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  // Keep the low band across the join, then climb at the observed
  // shoulder of the third span, not at the geometric corner.
  const target=i===0?130.95+1.17*t*t:i===1?132.12+1.36*t:
   i===2?133.48+1.00*Math.min(1,t/.48):134.48+2.25*clamp((t*l-3.68)/1.12,0,1);
  const f=i===0?clamp((t*l-(l-4))/3.80,0,1):1;
  return raw+f*f*(3-2*f)*(target-raw);
 };
}
// The exposed stone strip of the steep eastern rise lies behind the toe.
 // Keep both terminal levels and the existing slope of the crest.
const ARMAS_EAST_RISE_RIBBON=[[-0.2759683,39.6757328],[-0.2760264,39.675842]];
function armasEastRiseRibbon(a,b,from,to,inward){
 if(!samePoint(a,ARMAS_EAST_RISE_RIBBON[0])||!samePoint(b,ARMAS_EAST_RISE_RIBBON[1]))return null;
 const x=to.x-from.x,z=to.z-from.z,L=Math.hypot(x,z),normal=[-z/L,x/L];
 return{inward,keepBase:true,section(t){
  const u=t*L,w=clamp(Math.min((u-.24)/2.05,(L-u-.35)/3.2),0,1),f=w*w*(3-2*w);
  return{f,offset:(1.16+.20*Math.sin(Math.PI*t))*f,top:0,heightWeight:0,normal};
 }};
}
function armasEastRise(a,b,from,to){
 const i=ARMAS_EAST_RISE.findIndex((p,j)=>j<ARMAS_EAST_RISE.length-1&&samePoint(a,p)&&samePoint(b,ARMAS_EAST_RISE[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const len=Math.sqrt(n);
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const controls=i===0?[[0,134.58],[.62,134.55],[1,136.78]]:
   i===2?[[0,136.72],[.09,136.65],[.19,136.25],[.38,136.22],[.44,136.80],
    [.50,137.98],[.575,138.79],[.65,140.60],[.72,141.41],[.79,141.64],
    [.85,142.88],[.94,145.18],[1,146.15]]:
   [[0,ARMAS_EAST_RISE[i][2]],[1,ARMAS_EAST_RISE[i+1][2]]];
  const j=Math.max(1,controls.findIndex(([s])=>s>=t));
  const [s,a]=controls[j-1],[e,b]=controls[j];
  const target=a+(b-a)*(t-s)/(e-s);
  const f=i===0?clamp(t*len/1.1,0,1):1;
  return raw+f*f*(3-2*f)*(target-raw);
 };
}

// The mapped short shoulder and the start of the oblique wall must read as
// one low ascent, not as the notch produced by the coarse terrain sampler.
// Crossed 2015 ICV floor/surface returns and 2024/25 orthos; crest is interpretive.
const ARMAS_SOUTH_SHOULDER=[
 [-0.2765132,39.6754473],[-0.2763908,39.6754731],
 [-0.2763738,39.6754848],[-0.2763239,39.6755691]
];
function armasSouthShoulder(a,b,from,to){
 const i=ARMAS_SOUTH_SHOULDER.findIndex((p,j)=>j<3&&samePoint(a,p)&&samePoint(b,ARMAS_SOUTH_SHOULDER[j+1]));
 if(i<0)return null;
 const x=to.x-from.x,z=to.z-from.z,n=x*x+z*z;
 if(n<1e-4)return null;
 const prior=i===0?armasSouthCrest(a,b,from,to):null;
 const profile=i===0?[[0,126.58],[.72,127.00],[1,127.16]]:
  i===1?[[0,127.16],[1,127.54]]:
  [[0,127.54],[.25,128.13],[.52,129.03],[.72,129.65],[1,130.62]];
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*x+(p.z-from.z)*z)/n,0,1);
  const j=Math.max(1,profile.findIndex(([s])=>s>=t));
  const [l,h]=profile[j-1],[r,k]=profile[j],target=h+(k-h)*(t-l)/(r-l);
  const w=i===0?clamp((t-.58)/.32,0,1):i===2?clamp((1-t)/.32,0,1):1;
  const base=prior?prior(p,raw):raw;
  return base+w*w*(3-2*w)*(target-base);
 };
}

function armasSouthCrest(a,b,from,to){
 const i=ARMAS_SOUTH_CREST.findIndex((p,j)=>j<ARMAS_SOUTH_CREST.length-1&&samePoint(a,p)&&samePoint(b,ARMAS_SOUTH_CREST[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const len=Math.sqrt(n);
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  // Slightly lower exposed stretch before the rise at the small returns.
  let along=ARMAS_SOUTH_CREST[i][2]+t*(ARMAS_SOUTH_CREST[i+1][2]-ARMAS_SOUTH_CREST[i][2]);
  if(i===0){
   const profile=[[0,124.53],[.18,123.78],[.70,124.08],[.90,124.48],[1,126.42]];
   const j=Math.max(1,profile.findIndex(([s])=>s>=t));
   const [s,a]=profile[j-1],[e,b]=profile[j]; along=a+(b-a)*(t-s)/(e-s);
  }
  const f=i===0?clamp(t*len/2.70,0,1):i===4?clamp((1-t)*len/3.15,0,1):1;
  return raw+f*f*(3-2*f)*(along-raw);
 };
}

// Low outer return of Conejera, beside the west slope. The reliable
// 2023 MDS strip ends before the wooded continuation. Blend there rather
// than treating canopy heights as a new masonry line.
const CONEJERA_WEST_RIM=Object.freeze([[-0.2770314,39.6767102,114.65],[-0.2769795,39.6766335,115.3],[-0.2769717,39.6766337,115.16],[-0.2769639,39.6766205,115.18],[-0.2769571,39.6766192,115.24],[-0.2769472,39.6766006,115.53],[-0.2769503,39.6765978,115.58],[-0.2768851,39.6764753,117.73]].map(Object.freeze));
// Measured middle of the long diagonal descending to Conejera.
 // Both end zones retain the adjoining geometry amid trees and returns.
const CONEJERA_DESCENT=[[-0.2760484,39.6767319],[-0.2763899,39.6770923]];
function conejeraDescent(a,b,from,to,crown){
 if(!samePoint(a,CONEJERA_DESCENT[0])||!samePoint(b,CONEJERA_DESCENT[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz);
 const profile=[[12.40,127.44],[15.50,126.90],[18.60,126.23],[21.70,125.10],
  [24.80,124.02],[27.90,122.92],[31.00,121.99],[34.10,120.30],[37.20,118.71],[40.30,117.62],[46.50,115.34]];
 const offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const j=profile.findIndex(([m])=>m>=t),hi=profile[j<0?profile.length-1:j],lo=profile[Math.max(0,(j<0?profile.length-1:j)-1)];
  const target=hi[0]===lo[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((t-lo[0])/(hi[0]-lo[0]),0,1);
  const f=clamp(Math.min((t-9.75)/5.5,(l-t)/5.2),0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Low north point of Conejera. Use the observed adjacent masonry bands,
 // not isolated cells at the acute corner or the projecting returns.
const CONEJERA_NORTH_POINT=[[-0.2764269,39.6771302],[-0.2765699,39.6772773],[-0.2768621,39.6770558]];
function conejeraNorthPoint(a,b,from,to,crown){
 const i=CONEJERA_NORTH_POINT.findIndex((p,j)=>j<2&&samePoint(a,p)&&samePoint(b,CONEJERA_NORTH_POINT[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const target=i===0?111.38+.27*clamp((t-(l-5))/5,0,1):111.65+.32*clamp(t/5,0,1);
  const f=i===0?clamp(t/4,0,1):clamp((l-t)/4.3,0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Short western return by the Governor's Palace court. The measured
 // band here is continuous; the parallel high shelf further east is not
 // used to calibrate the outer curtain.
const GOVERNOR_WEST_RETURN=[[-0.2778951,39.6755891],[-0.2778477,39.6754762]];
const GOVERNOR_WEST_LOW_LINK=[[-0.2779987,39.6755949],[-0.2778951,39.6755891]];
// Cap the low descending south return without absorbing the high battered
// palace end in the first few metres or the neighbouring interior rooms.
function governorSouthLowReturn(a,b,from,to){
 if(!samePoint(a,[-.2774071,39.6755058])||!samePoint(b,[-.2772591,39.6755305]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const levels=[[4.1,141.65],[5,140.99],[6,140.77],[7,140.37],[8,139.77],[9,139.47],[10.2,139.12],[12.35,139.04]];
 return(p,raw)=>{
  const t=13*clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const j=levels.findIndex(([m])=>m>=t),hi=levels[j<0?levels.length-1:j],lo=levels[Math.max(0,(j<0?levels.length-1:j)-1)];
  const target=hi[0]===lo[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((t-lo[0])/(hi[0]-lo[0]),0,1);
  const f=clamp(Math.min((t-2.95)/2.20,(13-t)/1.8),0,1);
  return raw+f*f*(3-2*f)*(target-raw);
 };
}
function governorWestLowLink(a,b,from,to,crown){
 if(!samePoint(a,GOVERNOR_WEST_LOW_LINK[0])||!samePoint(b,GOVERNOR_WEST_LOW_LINK[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const target=143.22+1.13*clamp((t-(l-2.15))/2.15,0,1);
  const f=clamp(t/1.35,0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// The visible upper band here is wider than the generic 2.45 m mesh.
// ICV true ortho 2025 and ICV 2024 show its inward edge on the straight
// leg; FORTMED 2019 fig. 7 separates the band from the court and rock.
// Extend only the visual envelope. The section, masonry thickness and
// function of the inner strip are not established. No path is inferred.
function governorCourtInnerFace(a,b,inward){
 if(!samePoint(a,GOVERNOR_WEST_RETURN[0])||!samePoint(b,GOVERNOR_WEST_RETURN[1]))return null;
 const controls=[[0,0],[.09,0],[.31,2.38],[.43,2.42],[.57,2.42],[.73,2.46],[.82,1.98],[.95,0],[1,0]];
 return {side:inward,offset:t=>{
  const j=Math.max(1,controls.findIndex(([u])=>u>=t)),[a,x]=controls[j-1],[b,y]=controls[j];
  const w=clamp((t-a)/(b-a),0,1);
  return x+(y-x)*w;
 }};
}
function governorWestReturn(a,b,from,to,crown){
 if(!samePoint(a,GOVERNOR_WEST_RETURN[0])||!samePoint(b,GOVERNOR_WEST_RETURN[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const target=144.15+.25*clamp((t-4)/6,0,1)+.20*clamp(1-t/2.4,0,1);
  const f=clamp((l-t)/2.4,0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Along this section the charted ring is the foot of the battered face,
 // not its higher crown. Keep that foot and the adjoining low terraces.
const GOV_SOUTH_BATTER=[[-0.2776118,39.6754758],[-0.277489,39.6754775],[-0.2774478,39.6754917],[-0.2774071,39.6755058]];
// Short stone crest beside the paved approach. The mapped axis is
// the edge of the exterior face; the bright rim sits on its inner side.
const CENTRAL_APPROACH_CREST=[[-0.2775514,39.6759634],[-0.2777235,39.6759933],[-0.2777712,39.6759932],[-0.2780128,39.6760569]];
// Short return before the longer battered face. Beyond the exposed
// lower half, high cells may belong to the perpendicular wall.
const CENTRAL_APPROACH_SHORT=[[-0.2775663,39.6759079],[-0.2775514,39.6759634]];
function centralApproachShortCap(a,b,from,to){
 if(!samePoint(a,CENTRAL_APPROACH_SHORT[0])||!samePoint(b,CENTRAL_APPROACH_SHORT[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz,l=Math.sqrt(n);
 return(p,raw)=>{
  const u=l*clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const f=clamp(Math.min(u/.75,(4.1-u)/1.30),0,1);
  return raw+f*f*(3-2*f)*(135.52+.08*Math.sin(u*Math.PI/2.1)-raw);
 };
}
// Low visible rim of the square shoulder west of the visitor centre.
 // Do not put the higher inner or roof samples on this outside span.
const VISITOR_WEST_LOW_RIM=[[-0.2790986,39.6765224],[-0.2792065,39.6765146]];
// Low west side of the recess beside the Visitors Centre. The taller
// arrivals from the ramp at either end are not used to set this crest.
function visitorWestReturnCrest(a,b,from,to){
 if(!samePoint(a,[-.2792065,39.6765146])||!samePoint(b,[-.2791916,39.6764399]))return null;
 const x=to.x-from.x,z=to.z-from.z,n=x*x+z*z;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*x+(p.z-from.z)*z)/n,0,1);
  const target=119.96+.77*clamp((t-.35)/.31,0,1);
  const f=clamp(Math.min((t-.15)/.15,(.77-t)/.10),0,1);
  return raw+f*f*(3-2*f)*(target-raw);
 };
}
// Only the short upper branch beside the western end of the red roof.
// The lower U-shaped surround and access on the other side keep their
// existing levels. The high stripe is visible in both surface campaigns.
function visitorWestUpperRim(a,b,from,to,inward){
 if(!samePoint(a,[-.2790918,39.6764633])||!samePoint(b,VISITOR_WEST_LOW_RIM[0]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,L=Math.hypot(dx,dz),normal=[-dz/L,dx/L];
 const stops=[[0,125.55],[.55,125.49],[1.35,125.23],[1.76,124.83],[2.65,124.72],[2.95,124.42],[3.32,121.80],[3.72,120.23]];
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 return {inward,keepBase:true,detailStops:[.40,.75,1.35,1.76,2.38,2.95,3.32,3.72].map(m=>m/L),section(t){
  const u=t*L,f=ease(u/.62)*ease((3.83-u)/.48);
  const j=stops.findIndex(([m])=>m>=u),hi=stops[j<0?stops.length-1:j],lo=stops[Math.max(0,(j<0?stops.length-1:j)-1)];
  const y=lo[0]===hi[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((u-lo[0])/(hi[0]-lo[0]),0,1);
  return {f,offset:(.48+.14*t)*f,top:y,normal};
 }};
}
function visitorWestLowRim(a,b,from,to,inward){
 if(!samePoint(a,VISITOR_WEST_LOW_RIM[0])||!samePoint(b,VISITOR_WEST_LOW_RIM[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),normal=[-dz/l,dx/l];
 return{inward,keepBase:true,section(t){
  const u=t*l,r=clamp(Math.min(u/1.82,(l-u)/1.50),0,1),f=r*r*(3-2*r);
  return{f,offset:(1.72+.21*t)*f,top:119.96+.34*Math.sin(Math.PI*t),normal};
 }};
}
// Outside face below the paved northern approach. Its crest stands above
// the paving but does not follow the lower toe up the slope.
const APPROACH_PLATEAU_RIM=[[-0.2773402,39.6758892],[-0.2774874,39.6759059],[-0.2775663,39.6759079]];
// Short rim west of the lower square return. The perpendicular rim is
// separately visible and lower; do not extend this crest into that return.
const APPROACH_SHORT_SHOULDER=[[-0.2772735,39.6758743],[-0.2773402,39.6758892]];
// The perpendicular return beside the square sits below the long rim.
const APPROACH_SQUARE_RETURN=[[-0.277266,39.6759353],[-0.2772735,39.6758743]];
function approachSquareReturn(a,b,from,to,inward){
 if(!samePoint(a,APPROACH_SQUARE_RETURN[0])||!samePoint(b,APPROACH_SQUARE_RETURN[1]))return null;
 const x=to.x-from.x,z=to.z-from.z,L=Math.hypot(x,z),normal=[-z/L,x/L];
 return{inward,keepBase:true,section(t){
  const u=t*L,w=clamp(Math.min((u-.55)/1.07,(L-u)/.95),0,1),f=w*w*(3-2*w);
  return{f,offset:0,top:134.48-.49*Math.exp(-((u-3.90)**2)/.88),normal};
 }};
}
function approachShortShoulder(a,b,from,to,inward){
 if(!samePoint(a,APPROACH_SHORT_SHOULDER[0])||!samePoint(b,APPROACH_SHORT_SHOULDER[1]))return null;
 const x=to.x-from.x,z=to.z-from.z,L=Math.hypot(x,z),normal=[-z/L,x/L];
 return{inward,keepBase:true,section(t){
  const u=t*L,w=clamp(Math.min(u/1.82,(L-u)/1.31),0,1),f=w*w*(3-2*w);
  return{f,offset:(1.02+.08*t)*f,top:135.32+.09*Math.sin(Math.PI*t),normal};
 }};
}
function approachPlateauRim(a,b,from,to,inward,project){
 const j=APPROACH_PLATEAU_RIM.findIndex((p,i)=>i<2&&samePoint(a,p)&&samePoint(b,APPROACH_PLATEAU_RIM[i+1]));
 if(j<0)return null;
 const n=(p,q)=>{const x=q.x-p.x,z=q.z-p.z,L=Math.hypot(x,z);return[-z/L,x/L,L];};
 const v=n(from,to),q=project(...APPROACH_PLATEAU_RIM[j===0?2:0]),w=j===0?n(to,q):n(q,from);
 const k=1+v[0]*w[0]+v[1]*w[1],m=[(v[0]+w[0])/k,(v[1]+w[1])/k];
 const smooth=x=>x*x*(3-2*x);
 return{inward,keepBase:true,section(t){
  const u=t*v[2],f=smooth(clamp(j===0?u/1.72:(v[2]-u)/1.52,0,1));
  const g=smooth(clamp(1-(j===0?v[2]-u:u)/1.0,0,1));
  const off=j===0?1.50-.29*t:1.21-.48*t;
  const top=j===0?135.18+.28*t:135.46+.15*t;
  return {f,offset:off*f,top,normal:[v[0]+g*(m[0]-v[0]),v[1]+g*(m[1]-v[1])]};
 }};
}
function centralApproachBatter(a,b,inward,project){
 const j=CENTRAL_APPROACH_CREST.findIndex((p,i)=>i<3&&samePoint(a,p)&&samePoint(b,CENTRAL_APPROACH_CREST[i+1]));
 if(j<0)return null;
 const line=CENTRAL_APPROACH_CREST.map(p=>project(...p));
 const norms=line.slice(1).map((b,i)=>{
  const a=line[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  return[-dz/l,dx/l,l];
 });
 const n=norms[j],miter=(a,b)=>{
  const d=1+a[0]*b[0]+a[1]*b[1];
  return[(a[0]+b[0])/d,(a[1]+b[1])/d];
 };
 const first=j?miter(norms[j-1],n):n,last=j<2?miter(n,norms[j+1]):n;
 const smooth=x=>x*x*(3-2*x);
 return{inward,keepBase:true,section(t){
  const u=t*n[2],f=smooth(j===0?clamp((u-.35)/2.35,0,1):j===2?clamp(1-u/4.15,0,1):1);
  const target=j===0?136.38+1.05*t:j===1?137.43+.67*Math.min(1,t/.48):138.10-.32*clamp(u/3.3,0,1);
  const shift=j===0?1.87-.32*t:j===1?1.55+.10*t:1.65;
  const g0=smooth(clamp(1-u/.95,0,1)),g1=smooth(clamp(1-(1-t)*n[2]/.95,0,1));
  const normal=[0,1].map(k=>n[k]+g0*(first[k]-n[k])+g1*(last[k]-n[k]));
  return{f,offset:shift*f,top:target,normal};
 }};
}
function governorSouthBatter(a,b,inward,project){
 const j=GOV_SOUTH_BATTER.slice(0,-1).findIndex((p,i)=>samePoint(a,p)&&samePoint(b,GOV_SOUTH_BATTER[i+1]));
 if(j<0)return null;
 const line=GOV_SOUTH_BATTER.map(p=>project(...p));
 const norms=line.slice(1).map((b,i)=>{
  const a=line[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  return [-dz/l,dx/l,l];
 });
 const n=norms[j],miter=(a,b)=>{
  const d=1+a[0]*b[0]+a[1]*b[1];
  return [(a[0]+b[0])/d,(a[1]+b[1])/d];
 };
 const first=j>0?miter(norms[j-1],n):n,last=j<2?miter(n,norms[j+1]):n;
 const smooth=x=>x*x*(3-2*x);
 return {
  inward,
  section(t){
   const f=smooth(j===0?clamp(t/.26,0,1):j===2?clamp((1-t)/.30,0,1):1);
   const shift=j===0?2.45+.70*t:j===1?3.15-1.10*t:2.05*(1-t);
   const top=j===0?144.75+.48*t:j===1?145.23:145.23+.16*t;
   const g0=smooth(clamp(1-t*n[2]/.85,0,1)),g1=smooth(clamp(1-(1-t)*n[2]/.85,0,1));
   const normal=[0,1].map(k=>n[k]+g0*(first[k]-n[k])+g1*(last[k]-n[k]));
   return {f,offset:shift*f,top,normal};
  }
 };
}
// The outer diagonal leading to Armas has a break in the measured
 // slope. Keep the end returns and the higher shelf behind it separate.
const ARMAS_WEST_LOWER_LINK=[[-0.2770926,39.6755797],[-0.2770093,39.6754069]];
function armasWestLowerLink(a,b,from,to,crown){
 if(!samePoint(a,ARMAS_WEST_LOWER_LINK[0])||!samePoint(b,ARMAS_WEST_LOWER_LINK[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 const profile=[[0,138.6],[2.5,138.35],[5.3,137.35],[7.9,136.88],[9.8,133.95],
  [12.5,132.82],[15.2,131.94],[18.8,130.23],[20.5,129.36]];
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const j=profile.findIndex(([m])=>m>=t),hi=profile[j<0?profile.length-1:j],lo=profile[Math.max(0,(j<0?profile.length-1:j)-1)];
  const target=hi[0]===lo[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((t-lo[0])/(hi[0]-lo[0]),0,1);
  const f=clamp(Math.min(t/2.5,(l-t)/2.7),0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Narrow current rim facing the theatre, separate from the roof and
 // from the lower courtyard. Match the crest without changing wall plan.
const FORUM_NORTH_LOWER_CURTAIN=[[-0.2781684,39.6761252],[-0.2784136,39.6762032]];
function forumNorthLowerCurtain(a,b,from,to,crown){
 if(!samePoint(a,FORUM_NORTH_LOWER_CURTAIN[0])||!samePoint(b,FORUM_NORTH_LOWER_CURTAIN[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const target=135.83-.9*clamp((t-8.5)/9.3,0,1)-.79*clamp((t-18)/3.35,0,1);
  const f=clamp(Math.min(t/2.5,(l-t)/2.45),0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Short pair immediately west of the Estudiantes cubo. Use the
 // coherent masonry strip, not higher vegetation at the northern bend.
const ESTUDIANTES_WEST_NEXT=[[-0.2801497,39.6764306],[-0.2802522,39.6765128],[-0.2802853,39.67654],[-0.2803238,39.6765464],[-0.280353,39.6765291]];

// Northern tip west of the Estudiantes shoulder: the visible cap is
// narrower than the generic outer face. Only inset the outer crown.
function estudiantesWestOuterCap(a,b){
 const nodes=[[0,0],[.04,.38],[.13,.77],[.18,.88],[.62,.92],[0,0]];
 const route=[...ESTUDIANTES_WEST_NEXT,[-0.2804002,39.6764538]];
 const j=route.findIndex((p,i)=>i+1<route.length&&samePoint(p,a)&&samePoint(route[i+1],b));
 if(j<0)return null;
 const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 return t=>{
  const u=j===0?sm((t-.52)/.48):j===4?sm(t/.55):t;
  return nodes[j].map((q,k)=>q+u*(nodes[j+1][k]-q));
 };
}
function estudiantesWestNext(a,b,from,to,crown){
 const i=ESTUDIANTES_WEST_NEXT.findIndex((p,j)=>j<4&&samePoint(a,p)&&samePoint(b,ESTUDIANTES_WEST_NEXT[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  // The return follows the pale masonry band inside the foliage line.
  // High cells beyond the north face do not belong to the crown.
  const node=[127.92,128.32,128.28,128.62,128.35];
  const target=node[i]+(node[i+1]-node[i])*t/l;
  const f=i===0?clamp(t/2.0,0,1):i===3?clamp((l-t)/.8,0,1):1;
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Registered acute north shoulder on the Estudiantes-Ciudadela side.
 // Keep the source ring separate from the current crest alignment.
const ESTUDIANTES_NW_KINK=[[[-0.2809338,39.6768197],[-0.2809311530774567,39.67681288167098]],[[-0.2810755,39.6768769],[-0.2810599002220778,39.67685851767805]],[[-0.281134,39.6768237],[-0.281126588239898,39.67681947256393]]];
function estudiantesNorthKink(a,b,from,to,crown){
 const i=ESTUDIANTES_NW_KINK.findIndex(([p],j)=>j<2&&samePoint(a,p)&&samePoint(b,ESTUDIANTES_NW_KINK[j+1][0]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz,l=Math.sqrt(n),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const target=i===0?138.9+1.6*clamp((t-.05)/.40,0,1)+4.95*clamp((t-.46)/.19,0,1):145.45+.25*t;
  const f=i===0?clamp(t*l/1.6,0,1):clamp((1-t)*l/1.65,0,1);
  const previous=raw+f*f*(3-2*f)*(target-offset-raw);
  // One continuous crest inside the NW corner, visible in the older and
  // recent ICV orthophotos. Follow the CNIG ribbon only through the middle.
  // Leave the prior miter, the stepped return and the surviving crown alone.
  const blend=k=>{const u=clamp(k,0,1);return u*u*(3-2*u);};
  return previous+(i===1?.88*blend((t-.18)/.27)*blend((.97-t)/.24):0);
 };
}
// Low diagonal west of Estudiantes. Follow the measured masonry
 // rim, keeping the outer slope and its wooded upper returns apart.
const ESTUDIANTES_LOW_DIAGONAL=[[-0.2804002,39.6764538],[-0.2807201,39.6766425]];
function estudiantesLowDiagonal(a,b,from,to,crown){
 if(!samePoint(a,ESTUDIANTES_LOW_DIAGONAL[0])||!samePoint(b,ESTUDIANTES_LOW_DIAGONAL[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz),offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/l,0,l);
  const target=131.05-.43*clamp((t-8)/9,0,1)+.72*clamp((t-21)/9,0,1)+.95*clamp((t-30)/3.2,0,1);
  const f=clamp(Math.min(t/3.2,(l-t)/3.0),0,1);
  return raw+f*f*(3-2*f)*(target-offset-raw);
 };
}
// Conejera's outer flank: fit the visible stone strip between the two
// turns, excluding the taller bands of the inland ruins and tree crowns.
function conejeraOuterFlank(a,b,from,to){
 if(!samePoint(a,[-.2769882,39.6762863])||!samePoint(b,[-.2769471,39.6760505]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const levels=[[5.8,127.08],[8.2,127.25],[9.2,128.35],[10.5,129.36],[12.2,129.75],
  [13.2,129.89],[14.5,129.42],[15.4,129.02],[16.4,128.37],[18.2,128.01],[20.7,128.08]];
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1)*26.42;
  const j=levels.findIndex(([m])=>m>=t),hi=levels[j<0?levels.length-1:j],lo=levels[Math.max(0,(j<0?levels.length-1:j)-1)];
  const target=hi[0]===lo[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((t-lo[0])/(hi[0]-lo[0]),0,1);
  const f=clamp(Math.min((t-4.1)/3,(23.0-t)/3),0,1);
  return raw+f*f*(3-2*f)*(target-raw);
 };
}
// Low turn from the outer Conejera flank towards Armas. The crown at
// ~132 m belongs to the existing wall, not the higher generic screen.
const CONEJERA_ARMAS_TURN=[[-.2769882,39.6762863],[-.2769471,39.6760505],
 [-.2770831,39.6760369],[-.2771083,39.6760302],[-.2772112,39.6759868]];
function conejeraArmasTurn(a,b,from,to){
 const i=CONEJERA_ARMAS_TURN.findIndex((v,j)=>j<4&&samePoint(a,v)&&samePoint(b,CONEJERA_ARMAS_TURN[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const prior=i===0?conejeraOuterFlank(a,b,from,to):null;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  if(i===1)return 131.55+.10*t+.23*Math.sin(Math.PI*t);
  if(i===2)return 131.65-1.24*t;
  const before=prior?prior(p,raw):raw;
  if(i===3){
   // Compare the narrow outer band, leaving the gate-side end and higher
   // disconnected interior surfaces untouched.
   const transition=clamp(1-t/.24,0,1);
   const join=before+transition*transition*(3-2*transition)*(130.41-before);
   const pick=clamp(Math.min((t-.135)/.135,(1-t)/.125),0,1);
   const crest=129.30+.13*Math.sin(Math.PI*clamp((t-.24)/.66,0,1));
   return join+pick*pick*(3-2*pick)*(crest-join);
  }
  // The exposed outer band crosses two low shoulders and climbs towards
  // Armas. The deep sag before the corner follows terrain, not masonry.
  const profile=[[.14,128.60],[.22,128.52],[.34,128.65],[.42,129.54],
   [.50,129.78],[.57,129.20],[.63,128.55],[.75,128.65],[.79,128.83],
   [.83,129.82],[.87,130.56],[.92,131.37],[1,131.55]];
  const j=Math.max(1,profile.findIndex(([u])=>u>=t));
  const [u,h]=profile[j-1],[v,k]=profile[j],f=clamp((t-.14)/.07,0,1);
  return before+f*f*(3-2*f)*(h+(k-h)*clamp((t-u)/(v-u),0,1)-before);
 };
}
// The ICV aerial view and CNIG surface separate this transverse crown
// from the forward projections and from the taller interior ruin.
const CONEJERA_TRANSVERSE=[[-.2768851,39.6764753],[-.2768012,39.6763042],[-.2769882,39.6762863],[-.2769471,39.6760505]];
const CONEJERA_TRANSVERSE_AXIS=[
 [CONEJERA_TRANSVERSE[1],[-.276797786157,39.676282500198]],
 [CONEJERA_TRANSVERSE[2],[-.276985715253,39.676261596420]]
];
function conejeraTransverse(a,b,from,to,project){
 const k=CONEJERA_TRANSVERSE.findIndex((v,i)=>i<3&&samePoint(a,v)&&samePoint(b,CONEJERA_TRANSVERSE[i+1]));
 if(k<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const outer=k===2?conejeraArmasTurn(a,b,project(...a),project(...b)):null;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  if(k===1)return 129.28-.49*t-.17*Math.exp(-Math.pow((t-.53)/.12,2));
  if(k===0){
   const f=clamp((t-.74)/.26,0,1);
   return raw+f*f*(3-2*f)*(129.28-raw);
  }
  const prev=outer?outer(p,raw):raw;
  const f=clamp(1-t/.13,0,1);
  return prev+f*f*(3-2*f)*(128.79-prev);
 };
}
// The exposed start of the north visitor-centre flank keeps its own
// crest. Past this short measured run, trees and the roof hide the wall.
function visitorCentreExposedFlank(a,b,from,to,crown){
 if(!samePoint(a,[-.27845,39.6762113])||!samePoint(b,[-.2785475,39.6765182]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const levels=[[2.7,133.12],[3.6,133.27],[4.55,133.95],[5.3,133.61],[6.35,132.54],
  [7.2,131.83],[8.2,130.90],[9.2,130.47],[10.45,129.44]];
 const capOffset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=35.1*clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const j=levels.findIndex(([m])=>m>=t),hi=levels[j<0?levels.length-1:j],lo=levels[Math.max(0,(j<0?levels.length-1:j)-1)];
  const target=hi[0]===lo[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((t-lo[0])/(hi[0]-lo[0]),0,1);
  const f=clamp(Math.min((t-.8)/2.15,(11.5-t)/1.8),0,1);
  return raw+f*f*(3-2*f)*(target-capOffset-raw);
 };
}
function conejeraWestRim(a,b,from,to,crown){
 const i=CONEJERA_WEST_RIM.findIndex((p,j)=>j<CONEJERA_WEST_RIM.length-1&&samePoint(a,p)&&samePoint(b,CONEJERA_WEST_RIM[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const l=Math.sqrt(n),offset=crown?.height!=null?crown.height+.47:0;
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const a=CONEJERA_WEST_RIM[i][2],b=CONEJERA_WEST_RIM[i+1][2],target=a+(b-a)*t-offset;
  const f=i===0?clamp(t*l/3.6,0,1):i===6?clamp((1-t)*l/4.2,0,1):1;
  return raw+f*f*(3-2*f)*(target-raw);
 };
}

function estudiantesNorthCrest(a,b,from,to,crown){
 const oldRun=EST_NORTH_CREST.findIndex((p,j)=>j<EST_NORTH_CREST.length-1&&samePoint(a,p)&&samePoint(b,EST_NORTH_CREST[j+1]));
 const nearCentre=oldRun<0;
 const line=nearCentre?EST_CENTRE_JOIN:EST_NORTH_CREST;
 const i=nearCentre?line.findIndex((p,j)=>j<line.length-1&&samePoint(a,p)&&samePoint(b,line[j+1])):oldRun;
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const length=Math.sqrt(n),offset=crown?.height!=null?crown.height+.47:0;
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const target=line[i][2]+t*(line[i+1][2]-line[i][2])-offset;
  const fadeIn=nearCentre?1.70:2.60,fadeOut=nearCentre?1.45:1.80;
  const f=i===0?clamp(t*length/fadeIn,0,1):i===line.length-2?clamp((1-t)*length/fadeOut,0,1):1;
  return raw+f*f*(3-2*f)*(target-raw);
 };
}

// Low, open northern return between the buttresses at Ciudadela.
 // Keep the broken wall contour: the court and its adjoining path are separate.
const CIUDADELA_LOW_NORTH_RETURN=[[-0.2813472,39.6766236],[-0.2813559,39.6765712],[-0.2814236,39.676584],[-0.2815047,39.6765813],[-0.2815101,39.6766],[-0.2816232,39.6766032],[-0.2817252,39.676606],[-0.2817244,39.6765935]];
const CIUDADELA_LOW_NORTH_CREST=[
 [[0,166.1],[.55,165.1],[1,165.8]],
 [[0,165.8],[.45,166.3],[1,164.5]],
 [[0,164.5],[.45,164.35],[1,164.55]],
 [[0,164.55],[1,164.0]],
 [[0,164.0],[.55,164.1],[1,164.65]],
 [[0,164.65],[.6,164.48],[1,163.7]],
 [[0,163.7],[.3,163.2],[1,165.34]],
];
function ciudadelaLowNorthReturn(a,b,from,to){
 const index=CIUDADELA_LOW_NORTH_CREST.findIndex((_q,i)=>samePoint(a,CIUDADELA_LOW_NORTH_RETURN[i])&&samePoint(b,CIUDADELA_LOW_NORTH_RETURN[i+1]));
 if(index<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const nodes=CIUDADELA_LOW_NORTH_CREST[index];
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const i=Math.max(1,nodes.findIndex(([u])=>u>=t));
  const [a,y0]=nodes[i-1],[b,y1]=nodes[i],u=(t-a)/(b-a);
  const f=index===0?clamp(t*Math.sqrt(n)/2.0,0,1):1;
  // Only the open part of the outer face, not the higher partitions behind it.
  const taper=index===5?clamp(Math.min((t-.12)/.17,(.82-t)/.18),0,1):0;
  return raw+f*f*(3-2*f)*(y0+(y1-y0)*u-raw)+.28*taper*taper*(3-2*taper);
 };
}

// Low projecting south return below the hollow tower. Do not copy the
 // higher inner wall, or level the change of grade at the next cliff edge.
// The terrace edge and the telegraph tower are separate. The high
// LiDAR band behind this wall follows the tower, not its low outer curtain.
const CIUDADELA_TELEGRAPH_CURTAIN=[[-0.2820489,39.676246],[-0.282051,39.6762268],[-0.2819821,39.6761821]];
function ciudadelaTelegraphCurtain(a,b,from,to){
 const i=CIUDADELA_TELEGRAPH_CURTAIN.findIndex((p,j)=>j<2&&samePoint(a,p)&&samePoint(b,CIUDADELA_TELEGRAPH_CURTAIN[j+1]));
 if(i<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  // The short elbow starts at the preceding crest and meets the next span.
  const target=i===0?(t<=.5?172.36-2.96*t:170.88-.50*(t-.5)):170.63-2.60*t*t;
  return target;
 };
}
const CIUDADELA_LOW_SOUTH_RETURN=[[-0.2819821,39.6761821],[-0.2819817,39.6761214],[-0.2819411,39.6761208]];
function ciudadelaLowSouthReturn(a,b,from,to){
 const index=CIUDADELA_LOW_SOUTH_RETURN.findIndex((p,i)=>i<2&&samePoint(a,p)&&samePoint(b,CIUDADELA_LOW_SOUTH_RETURN[i+1]));
 if(index<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const target=index===0?167.1+.93*clamp(1-t*Math.sqrt(n)/1.70,0,1)-.45*clamp((t-.45)/.55,0,1):166.65+.46*Math.sin(t*Math.PI*.65);
  const f=index===0?1:clamp((1-t)*Math.sqrt(n)/.98,0,1);
  return raw+f*f*(3-2*f)*(target-raw);
 };
}

// Low outer lip on the west side of the southern return.
 // The high, slanting curtain a few metres behind it has its own mesh.
const CIUDADELA_OUTER_LIP=[[-0.2819411,39.6761208],[-0.2819322,39.6759933]];
function ciudadelaOuterLip(a,b,from,to){
 if(!samePoint(a,CIUDADELA_OUTER_LIP[0])||!samePoint(b,CIUDADELA_OUTER_LIP[1]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const target=155.88+4.0*(1-clamp(t/.51,0,1))**2.5;
  const f=clamp(Math.min(t/.13,(1-t)/.11),0,1);
  return raw+f*f*(3-2*f)*(target-raw);
 };
}

// Northern climb toward Ciudadela. The outer ring sits on the outer
 // edge of a visible coping; register the centre of its width, and keep
 // the wooded slope and the inner path separate from this wall.
const CIUDADELA_STEEP_NORTH=[[-0.2811998,39.6768264],[-0.2812014,39.6768083],[-0.2812274,39.6768002],[-0.281274,39.6767421],[-0.2813067,39.6767094],[-0.2813095,39.6766826]];
const CIUDADELA_STEEP_NORTH_AXIS=[[[-0.2812014,39.6768083],[-0.28118693,39.67680265]],[[-0.2812274,39.6768002],[-0.28121066,39.67679008]],[[-0.281274,39.6767421],[-0.28125846,39.67673417]],[[-0.2813067,39.6767094],[-0.28129207,39.67670491]]];
const CIUDADELA_STEEP_NORTH_LEVELS=[
 [[0,144.1],[.48,147.2],[1,151.75]],
 [[0,151.75],[.56,154.25],[1,155.48]],
 [[0,155.48],[.66,156.1],[1,157.95]],
 [[0,157.95],[.42,158.55],[1,159.82]],
 [[0,159.82],[.52,160.8],[1,163.05]],
];
function ciudadelaSteepNorth(a,b,from,to,crown){
 const j=CIUDADELA_STEEP_NORTH_LEVELS.findIndex((_q,i)=>samePoint(a,CIUDADELA_STEEP_NORTH[i])&&samePoint(b,CIUDADELA_STEEP_NORTH[i+1]));
 if(j<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const nodes=CIUDADELA_STEEP_NORTH_LEVELS[j],offset=crown?.height!=null?crown.height+.47:0;
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const i=Math.max(1,nodes.findIndex(([u])=>u>=t));
  const [a,y0]=nodes[i-1],[b,y1]=nodes[i],u=(t-a)/(b-a);
  const f=j===0?clamp(t/.78,0,1):j===4?clamp((1-t)/.47,0,1):1;
  return raw+f*f*(3-2*f)*(y0+(y1-y0)*u-offset-raw);
 };
}

// The lower notch on the northern Ciudadela rise has a pale upper rim
// set into the slope. Register that rim without relocating the mapped toe.
const CIUDADELA_LOWER_NOTCH=[
 [-.281134,39.6768237],[-.2811652,39.6768236],[-.2811684,39.6768302],
 [-.2811998,39.6768264],[-.2812014,39.6768083],
];
function ciudadelaLowerNotch(a,b,from,to,thickness,crown,joints){
 const j=CIUDADELA_LOWER_NOTCH.findIndex((p,i)=>i<4&&samePoint(p,a)&&samePoint(CIUDADELA_LOWER_NOTCH[i+1],b));
 if(j<0)return null;
 const moves=[[0,0],[.27,1.90],[.20,2.34],[.92,1.96],[0,0]],ys=[null,147.40,147.72,149.04,null];
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const prior=ciudadelaSteepNorth(a,b,from,to,crown);
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
 const mix=(v,w,k)=>v+(w-v)*k;
 const w=t=>j===0?ease(t):j===3?ease(1-t):1;
 return {
  edgeJoints:[joints[j-1],joints[j]],
  crestShift:t=>moves[j].map((v,k)=>mix(v,moves[j+1][k],j===0?w(t):j===3?1-w(t):t)),
  topWidth:t=>mix(thickness,1.54,w(t)),
  topCap:(p,raw)=>{
   const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
   const existing=prior?.(p,raw)??raw;
   return mix(existing,mix(ys[j]??ys[j+1],ys[j+1]??ys[j],t),w(t));
  },
 };
}

// Set the outer crest on the visible stone ribbon ahead of the crossing.
 // The adjacent high samples are also carried by the inner walking surface.
const CIUDADELA_NORTH_LEDGE=[[-0.2818695,39.6766315],[-0.2820296,39.6766571]];
// Plain exterior ribbon at the heads of the northern almacenes. The larger
// peaks on transverse profiles enter the interior walls, not this crest.
const CIUDADELA_STORES_NORTH_RIM=[[-0.2815101,39.6766],[-0.2816232,39.6766032],[-0.2817252,39.676606]];
function ciudadelaStoresNorthRim(a,b,from,to,inward,project){
 const j=CIUDADELA_STORES_NORTH_RIM.findIndex((p,i)=>i<2&&samePoint(a,p)&&samePoint(b,CIUDADELA_STORES_NORTH_RIM[i+1]));
 if(j<0)return null;
 const n=(p,q)=>{const x=q.x-p.x,z=q.z-p.z,L=Math.hypot(x,z);return[-z/L,x/L,L];};
 const v=n(from,to),q=project(...CIUDADELA_STORES_NORTH_RIM[j===0?2:0]),w=j===0?n(to,q):n(q,from);
 const k=1+v[0]*w[0]+v[1]*w[1],m=[(v[0]+w[0])/k,(v[1]+w[1])/k],smooth=x=>x*x*(3-2*x);
 return{inward,keepBase:true,section(t){
  const u=t*v[2],f=smooth(clamp(j===0?u/2.1:(v[2]-u)/2.0,0,1));
  const g=smooth(clamp(1-(j===0?v[2]-u:u)/1.10,0,1));
  return{f,offset:(j===0?.55+.26*t:.81+.14*t)*f,top:0,heightWeight:0,
   normal:[v[0]+g*(m[0]-v[0]),v[1]+g*(m[1]-v[1])]};
 }};
}
function ciudadelaNorthLedge(a,b,from,to,inward){
 // The outer strip of the long bend is visibly narrow and inland of the
 // mapped edge; the higher returns farther inside are the verge, not a cap.
 // Keep the existing foot, top levels, and both short connecting returns.
 if(samePoint(a,CIUDADELA_NORTH_RETURN[0])&&samePoint(b,CIUDADELA_NORTH_RETURN[1])){
  const x=to.x-from.x,z=to.z-from.z,L=Math.hypot(x,z),normal=[-z/L,x/L];
  return {inward,keepBase:true,section(t){
   const u=t*L,w=clamp(Math.min((u-.35)/2.30,(L-.35-u)/2.30),0,1),f=w*w*(3-2*w);
   return {f,offset:(.59+.10*t)*f,top:0,heightWeight:0,normal};
  }};
 }
 if(!samePoint(a,CIUDADELA_NORTH_LEDGE[0])||!samePoint(b,CIUDADELA_NORTH_LEDGE[1]))return null;
 const x=to.x-from.x,z=to.z-from.z,L=Math.hypot(x,z),normal=[-z/L,x/L];
 return{inward,keepBase:true,section(t){
  const u=t*L,w=clamp(Math.min((u-1.10)/2.70,(L-u)/2.20),0,1),f=w*w*(3-2*w);
  return{f,offset:(1.15+.28*t)*f,top:0,heightWeight:0,normal};
 }};
}
// Upper half of the short northern rise. Fit the continuous stone band
// against the paired surface model without raising the adjacent terrace.
function isCiudadelaNorthElbow(a,b){
 return samePoint(a,[-.2813095,39.6766826])&&samePoint(b,[-.2813013,39.6766748]);
}
// The short joining face continues the rise instead of making a level box
// above both adjoining crests. Limits use the stone band, not the inner slope.
function ciudadelaNorthElbow(a,b,from,to){
 if(!isCiudadelaNorthElbow(a,b))return null;
 const x=to.x-from.x,z=to.z-from.z,n=x*x+z*z;
 return p=>160.62+2.60*clamp(((p.x-from.x)*x+(p.z-from.z)*z)/n,0,1);
}
function ciudadelaUpperNorthRampCrest(a,b,from,to){
 if(!samePoint(a,[-.2813013,39.6766748])||!samePoint(b,[-.2813064,39.6766491]))return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 const knots=[[0,163.48],[.24,163.82],[.50,165.48],[.69,165.94],[.95,165.78],[1,165.96]];
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const j=Math.max(1,knots.findIndex(([u])=>u>=t));
  const [u,h]=knots[j-1],[v,k]=knots[j],f=clamp(t/.34,0,1);
  return raw+f*f*(3-2*f)*(h+(k-h)*(t-u)/(v-u)-raw);
 };
}
function ciudadelaNorthCrest(a,b,from,to){
 const index=CIUDADELA_NORTH_CREST.findIndex((_q,i)=>samePoint(a,CIUDADELA_NORTH_RETURN[i])&&samePoint(b,CIUDADELA_NORTH_RETURN[i+1]));
 if(index<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
 if(n<.001)return null;
 const nodes=CIUDADELA_NORTH_CREST[index];
 return (p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const i=Math.max(1,nodes.findIndex(([u])=>u>=t));
  const [a,y0]=nodes[i-1],[b,y1]=nodes[i],u=(t-a)/(b-a);
  const f=index===4?clamp((1-t)/.55,0,1):1;
  return raw+f*f*(3-2*f)*(y0+(y1-y0)*u-raw);
 };
}

// Surviving crenellated arms on either side of the northern setback.
 // Fit the envelope, not individual LiDAR peaks (the merlon rhythm is kept).
const DOS_MAYO_NORTH_SETBACK_ARMS=[[[-0.282318,39.676675],[-0.2825359,39.6767403]],[[-0.2825399,39.6767242],[-0.2827058,39.6767871]]];
function dosMayoSetbackArms(a,b,from,to,crown){
 const j=DOS_MAYO_NORTH_SETBACK_ARMS.findIndex(([p,q])=>samePoint(a,p)&&samePoint(b,q));
 if(j<0||!crown)return null;
 const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz,l=Math.sqrt(n);
 return(p,raw)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
  const target=j===0?166.84+.32*clamp((t-.18)/.55,0,1):167.17-.42*clamp((t-.41)/.46,0,1);
  const f=clamp(Math.min(t*l/(j===0?3.1:2.5),(1-t)*l/(j===0?2.45:3.3)),0,1);
  return raw+f*f*(3-2*f)*(target-crown.height-.47-raw);
 };
}

// Measured high band at the Dos de Mayo setback (not a survey of the wall face).
// Keep both bases and top elevations; adjacent sections share a crest offset at
// each end of the short return. Fade back to the existing arms away from the turn.
const DOS_MAYO_NORTH_SETBACK=[...DOS_MAYO_NORTH_SETBACK_ARMS[0],...DOS_MAYO_NORTH_SETBACK_ARMS[1]];
function dosMayoSetbackShift(a,b,project){
 const j=DOS_MAYO_NORTH_SETBACK.findIndex((p,i)=>i<3&&samePoint(p,a)&&samePoint(DOS_MAYO_NORTH_SETBACK[i+1],b));
 if(j<0)return null;
 const pp=DOS_MAYO_NORTH_SETBACK.map(p=>project(...p));
 const inside=(a,b,m)=>{
  const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),sign=dx<0?-1:1;
  return [-dz*sign*m/L,dx*sign*m/L];
 };
 const A=inside(pp[0],pp[1],1.0),B=inside(pp[2],pp[3],1.36);
 const L=Math.hypot(pp[j+1].x-pp[j].x,pp[j+1].z-pp[j].z);
 const smooth=w=>{w=clamp(w,0,1);return w*w*(3-2*w);};
 return t=>j===1?[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]:
  (j===0?A:B).map(offset=>offset*smooth(1-L*(j===0?1-t:t)/(j===0?7.2:6.5)));
}

// Narrow only the exterior upper face at the Dos de Mayo return. Preserve
// the two-flight high band and the known low exterior wall foot. Adjacent
// arms share exact taper vectors with the short return.
function dosMayoOuterShoulder(a,b,project){
 const points=DOS_MAYO_NORTH_SETBACK;
 const j=points.findIndex((p,i)=>i<3&&samePoint(a,p)&&samePoint(b,points[i+1]));
 if(j<0)return null;
 const pp=points.map(p=>project(...p));
 const L=Math.hypot(pp[j+1].x-pp[j].x,pp[j+1].z-pp[j].z);
 const A=[.16,.62],B=[.38,.47];
 const smooth=w=>{w=clamp(w,0,1);return w*w*(3-2*w);};
 return t=>j===1?A.map((v,k)=>v+(B[k]-v)*t):
   (j===0?A:B).map(v=>v*smooth(1-L*(j===0?1-t:t)/(j===0?11.2:10.0)));
}

// Three short folds of the backing wall above the Ciudadela crossing.
// Use a shared shift at each join. The standing-height band is inward of the
// outer footprint in both elevation flights; foot and the roadway stay fixed.
const CIUDADELA_CROSSING_CAP=[
 [-.2818695,39.6766315],[-.2820296,39.6766571],[-.2820461,39.6766078],
 [-.2820964,39.6765882],[-.2821253,39.6766085],[-.2822056,39.6766439],
];
function ciudadelaCrossingCapShift(a,b,project){
 const points=CIUDADELA_CROSSING_CAP;
 const j=points.findIndex((p,i)=>i<points.length-1&&samePoint(p,a)&&samePoint(b,points[i+1]));
 if(j<0)return null;
 const pp=points.map(p=>project(...p));
 // Local axes are east and south. Taper at the two longer neighboring runs.
 const nodes=[[0,0],[0,0],[1.08,.72],[.17,1.24],[.24,1.0],[0,0]];
 const smooth=w=>{w=clamp(w,0,1);return w*w*(3-2*w);};
 return t=>{
  const u=j===0?smooth((t-.53)/.47):j===4?smooth(t/.65):t;
  return nodes[j].map((v,k)=>(v+(nodes[j+1][k]-v)*u));
 };
}

// Broad portion of the north curtain. The first metres cross shadow/rock
// and are not recalibrated; retain the merlon pattern and both corner levels.
const DOS_MAYO_NORTH_MID=[[-0.2827058,39.6767871],[-0.2829479,39.6769499]];
function dosMayoNorthMid(a,b,from,to,crown){
 if(!samePoint(a,DOS_MAYO_NORTH_MID[0])||!samePoint(b,DOS_MAYO_NORTH_MID[1]))return null;
 const x=to.x-from.x,z=to.z-from.z,L=Math.hypot(x,z);
 const prior=dosMayoNorthCrest(a,b,from,to);
 const nodes=[[9,163.48],[12,163.48],[16.4,163.04],[19.1,162.83],
  [21.0,162.47],[23.6,162.48],[25.4,162.38]];
 return(p,raw)=>{
  const u=clamp(((p.x-from.x)*x+(p.z-from.z)*z)/L,0,L);
  const k=nodes.findIndex(([v])=>v>=u),hi=nodes[k<0?nodes.length-1:k],lo=nodes[Math.max(0,(k<0?nodes.length-1:k)-1)];
  const y=lo[0]===hi[0]?hi[1]:lo[1]+(hi[1]-lo[1])*clamp((u-lo[0])/(hi[0]-lo[0]),0,1);
  const w=clamp(Math.min((u-9.5)/2.3,(L-u)/2.5),0,1),f=w*w*(3-2*w);
  // Match the narrow plain parapet; apply only part of any correction
  // where it would also raise the existing higher merlons.
  const base=prior?prior(p,raw):raw;
  const body=y-(crown?.height!=null?.30:0);
  return base+clamp((body-base)*.75,-.46,.65)*f;
 };
}
function dosMayoNorthCrest(a,b,from,to){
 const index=DOS_MAYO_NORTH_PROFILE.findIndex((p,i)=>i<2&&samePoint(a,p)&&samePoint(b,DOS_MAYO_NORTH_PROFILE[i+1]));
 if(index<0)return null;
 const dx=to.x-from.x,dz=to.z-from.z,length2=dx*dx+dz*dz;
 if(length2<.001)return null;
 const nodes=DOS_MAYO_NORTH_CREST_ADJUSTMENTS[index];
 return (p,top)=>{
  const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/length2,0,1);
  const i=nodes.findIndex(([s])=>s>=t);
  if(i<1)return top-nodes[0][1];
  const [a,d0]=nodes[i-1],[b,d1]=nodes[i];
  const z=(t-a)/(b-a);
  return top-(d0+(d1-d0)*z*z*(3-2*z));
 };
}

// Partition the existing two triangles instead of pasting a second face over
// the stone. Depth here is a visual scale below the surviving crest, not a survey.
// Only the photographed northeast face; no inferred continuation on the return.
const CONEJERA_QUOIN_WIDTH=.62;
const CONEJERA_QUOIN_EDGE=[[-.2764269,39.6771302],CONEJERA_COURSE_EDGE[0]];
const conejeraQuoinEdge=(a,b)=>CONEJERA_QUOIN_EDGE.every(p=>samePoint(a,p)||samePoint(b,p));
function conejeraCourses(A,B,C,D){
 const a={p:A,y:D[1]-A[1]},b={p:B,y:C[1]-B[1]},c={p:C,y:0},d={p:D,y:0};
 const clip=(poly,h,lower)=>{
  const keep=q=>lower?q.y>=h:q.y<=h;
  return poly.flatMap((u,i)=>{
   const v=poly[(i+1)%poly.length],k=keep(u),j=keep(v);
   if(k===j)return k?[u]:[];
   const t=(h-u.y)/(v.y-u.y),cross={y:h,p:u.p.map((p,n)=>p+(v.p[n]-p)*t)};
   return k?[u,cross]:[cross];
  });
 };
 const parts=[[],[],[]];
 for(const tri of [[a,b,c],[a,c,d]]){
  const zones=[clip(tri,.47,true),clip(clip(tri,.47,false),.31,true),clip(tri,.31,false)];
  zones.forEach((poly,i)=>{
   for(let j=1;j+1<poly.length;j++)parts[i].push(...poly[0].p,...poly[j].p,...poly[j+1].p);
  });
 }
 return parts;
}

function inside(x,z,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)c=!c;}return c;}
function distanceToSegment(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/l,0,1):0;return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}
function distanceToOutline(p,poly){let d=Infinity;for(let i=0;i<poly.length;i++)d=Math.min(d,distanceToSegment(p,poly[i],poly[(i+1)%poly.length]));return d;}
function regionAt(x,z){
 if(x< -370)return'dos-mayo';
 if(x< -280&&z<340)return'ciudadela';
 if(x<0){const split=x< -150?351+(x+280)*.08:362-(x+150)*.135;return z>split?'san-fernando':'estudiantes';}
 if(x<85)return'armas';
 if(z<304&&x<154+(304-z)*.92)return'conejera';
 if(x>149+(z-310)*.24)return'almenara';
 return'armas';
}
function quad(out,a,b,c,d){out.push(...a,...b,...c,...a,...c,...d);}
// Keep the limestone blocks on the same triplanar scale and share the ashlar map.
const castleTextureFamily=kind=>kind===PALER_DOS_MAYO_TAPIA?'tapial':kind==='forum-grey-limestone'?'worn-ashlar':(kind==='almenara-outer-arch'||kind==='almenara-mixed-fabric')?'gate-brick':kind;
class CastleBatch{
 constructor(){this.parts=new Map();this.boxGeo=new THREE.BoxGeometry(1,1,1).toNonIndexed();}
 geometry(key,geometry,matrix=new THREE.Matrix4(),tint=1){
  const g=geometry.index?geometry.toNonIndexed():geometry;if(!g.attributes.normal)g.computeVertexNormals();
  let out=this.parts.get(key);if(!out){out={p:[],n:[],c:[],uv:[]};this.parts.set(key,out);}
  const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.castleSurfaceUv,v=new THREE.Vector3(),normal=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(matrix);
  const scale=CASTLE_TEXTURE_METRES[castleTextureFamily(key.split('|')[3])]||[5,4];
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);normal.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
   out.p.push(v.x,v.y,v.z);out.n.push(normal.x,normal.y,normal.z);const t=Array.isArray(tint)?tint[i]:tint;out.c.push(t,t,t);
   const ax=Math.abs(normal.x),ay=Math.abs(normal.y),az=Math.abs(normal.z);
   if(uv)out.uv.push(uv.getX(i),uv.getY(i));
   else out.uv.push((ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale[0],(ay>ax&&ay>az?v.z:v.y)/scale[1]);
  }
  if(g!==geometry)g.dispose();
 }
 raw(key,positions,tint=1){if(!positions.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();this.geometry(key,g,new THREE.Matrix4(),tint);g.dispose();}
 box(key,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw),new THREE.Vector3(w,h,d));this.geometry(key,this.boxGeo,m,tint);}
 cylinder(key,x,y,z,rt,rb,h,tint=1,segments=14){const g=new THREE.CylinderGeometry(rt,rb,h,segments);this.geometry(key,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 finish(group,finishes){
  const textures=new Map(),materials=[];
  const textureBatch={finishes};
  for(const key of this.parts.keys()){const kind=key.split('|')[3],tex='vault-plaster'===kind?'east-render':'vault-floor'===kind?'gallery-ground':kind==='gallery-arch-render'?'east-render':castleTextureFamily(kind);if(kind===PALER_DOS_MAYO_TAPIA){if(!textures.has(kind))textures.set(kind,makeDosMayoPaleFinish(THREE));continue;}if(kind==='visitor-roof'&&!textures.has(kind))textures.set(kind,makeVisitorRoofTexture(THREE));else if(CASTLE_TEXTURE_METRES[tex]&&!textures.has(castleTextureFamily(kind)))textures.set(castleTextureFamily(kind),createCastleTexture(tex,textureBatch));}
  for(const[key,part]of this.parts){
   const[regionId,component,period,kind]=key.split('|'),g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(part.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(part.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(part.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(part.uv,2));g.computeBoundingSphere();g.computeBoundingBox();
   const forumGravel=forumRouteGravelApplies(component,kind);
   if(forumGravel&&!textures.has(FORUM_ROUTE_GRAVEL))textures.set(FORUM_ROUTE_GRAVEL,makeForumRouteGravel(THREE));
   const material=new THREE.MeshStandardMaterial({color:forumGravel?FORUM_ROUTE_GRAVEL_TINT:(COLORS[kind]||COLORS.stone),roughness:kind==='gallery-floor'?.49:kind==='metal'?.63:(kind==='glass'||kind==='san-fernando-cover-pane')?.4:.96,metalness:kind==='metal'?.18:0,vertexColors:true,map:textures.get(forumGravel?FORUM_ROUTE_GRAVEL:kind===PALER_DOS_MAYO_TAPIA?kind:castleTextureFamily(kind))||null});
   if(kind===ANTIQUARIUM_PLAZA_FABRIC.key){material.bumpMap=material.map;material.bumpScale=ANTIQUARIUM_PLAZA_FABRIC.bump;}
   if(kind===ANTIQUARIUM_SOFFIT.key){material.bumpMap=material.map;material.bumpScale=ANTIQUARIUM_SOFFIT.bump;}
   if(kind===ANTIQUARIUM_REAR_FABRIC.key){material.bumpMap=material.map;material.bumpScale=ANTIQUARIUM_REAR_FABRIC.bump;}
   if(kind===EST_TAPIA.key){material.bumpMap=material.map;material.bumpScale=EST_TAPIA.bump;}
   if(kind===MONEDA_PLINTH.key){material.bumpMap=material.map;material.bumpScale=MONEDA_PLINTH.bump;}
   if(kind===MUSEUM_EAST_COAT.key){material.bumpMap=material.map;material.bumpScale=MUSEUM_EAST_COAT.bump;}
   if(kind===MUSEUM_SHAFT_FINISH.key){material.bumpMap=material.map;material.bumpScale=MUSEUM_SHAFT_FINISH.bump;}
   if(kind===MUSEUM_PORCH_WALL.key){material.bumpMap=material.map;material.bumpScale=MUSEUM_PORCH_WALL.bump;}
   material.name='Castillo · '+component+' · '+kind;materials.push(material);
   const mesh=new THREE.Mesh(g,material);mesh.name='Castillo · '+component+' · '+kind;mesh.castShadow=true;mesh.receiveShadow=true;
   mesh.userData={castleFabric:true,regionId,component,period,materialKind:kind,sourceConfidence:period==='unknown'?'cartographic-plan-undated-fabric':'identified-structure-approximate-elevation',baseColor:material.color.clone(),baseMap:material.map};group.add(mesh);
  }
  this.boxGeo.dispose();return{materials,textures:[...textures.values()]};
 }
}
const keyFor=(region,component,period='unknown',kind='stone')=>[region,component,period,kind].join('|');

/** Present fabric; visit views and reading controls are owned by this instance. */
export function createCastle({project,heightAt,data={},visitData=data.castleVisit,detail='full',finishes}={}){
 if(typeof project!=='function'||typeof heightAt!=='function')throw new TypeError('El castillo necesita proyección y consulta de la malla del terreno.');
 const outline=data.castlePolygon;
 if(!Array.isArray(outline)||outline.length<3)throw new Error('Falta la planta cartográfica del Castillo de Sagunto.');
 const world=outline.map(c=>project(...c)),group=new THREE.Group(),batch=new CastleBatch();group.name='castillo-sagunto';
 const stats={perimeterSource:'OpenStreetMap, polygon in cartography.json',elevationSource:'Supplied rendered terrain sampler; architectural heights are visual estimates',perimeterVertices:outline.length,perimeterLengthM:0,wallWayCount:0,wallLengthM:0,duplicateSegmentsSkipped:0,outsideSegmentsSkipped:0,gates:[],routeSegments:0,routeLengthM:0,mappedBuildings:0,romanWallWays:0,periods:['ancient','medieval','modern','unknown'],interpretiveDimensions:true,undergroundReconstruction:false,sourceKeys:['refectorio-restauracion','refectorio-puerta-norte','refectorio-foto-paso','refectorio-foto-torre','plan-director-2000','cisterna-norte-1984','fortmed-2020','civera-cisternas-2007','osm-castillo','templo-aranegui-1991','seranco-2019','foto-ricsol-2022','almagro-planta','almagro-alzados','partal-restauracion-oeste','mdt-icv-oeste','pnoa-oeste','ipce-telegrafia','foro-terrazas-1998','aranegui-2004','bivaldi-jh4-388','almenara-restoration-2017','commons-almenara-2010','commons-almenara-2014','foto-almenara-2022','municipal-02b-2020','aparici-casva7-2025'],detail};
 const qa={surfaces:[],wallBases:[],portals:[],routes:[],floorSamples:[],buildings:[],crowns:[],features:[]};
 const gateSpecs=[
  ARMAS_THRESHOLD,
  ALMENARA_SPEC,
  {id:'puerta-san-fernando',regionId:'san-fernando',coordinate:[-.2780262,39.6759438],yaw:-1.58285553,width:3.05,height:3.47,depth:1.65,top:8.48,period:'unknown',type:'segmental'}
 ];
 const museumSource=MAPPED_BUILDINGS.find(b=>b.id==='180732338');
 const museumPlan=(data.buildings||[]).find(b=>b.id===museumSource.id)||museumSource;
 const museum=buildAntiquarium({batch,keyFor,project,heightAt,poly:museumPlan.coordinates.slice(0,-1).map(c=>project(...c)),detail});
 const localGround=createCastleGround({project,heightAt});
 const gates=gateSpecs.map(g=>{const p=project(...g.coordinate),gate={...g,...p,base:heightAt(p.x,p.z)+.14,cutWidth:g.frontWidth||g.width+1.9};
  if(g.id==='puerta-almenara'){
   gate.base=localGround.almenara.frontLevel+.105;
   gate.floorAt=(u,v)=>{const p=localGround.almenara.world(u,v);return Math.max(localGround.almenara.profile(v),heightAt(p.x,p.z))+.105;};
  }
  return gate;
 });
 const clippedByGate=(x,z,padding=0,skipAlmenara=false)=>gates.some(g=>{if(skipAlmenara&&g.id==='puerta-almenara')return false;const dx=x-g.x,dz=z-g.z,c=Math.cos(g.yaw),s=Math.sin(g.yaw),u=dx*c-dz*s,v=dx*s+dz*c;return Math.abs(u)<g.cutWidth*.5+padding&&(g.id==='puerta-almenara'?v>=-g.cutBack-padding&&v<=g.cutFront+padding:Math.abs(v)<g.depth*.5+1.7+padding);});
 const almenaraGate=gates.find(g=>g.id==='puerta-almenara');
 function wallOutsideAlmenara(a,b,ta,tb){
  const g=almenaraGate,c=Math.cos(g.yaw),s=Math.sin(g.yaw),ax=a.x-g.x,az=a.z-g.z,dx=b.x-a.x,dz=b.z-a.z;
  let enter=ta,exit=tb;
  for(const [origin,delta,min,max]of[[ax*c-az*s,dx*c-dz*s,-g.cutWidth/2+.18,g.cutWidth/2-.18],[ax*s+az*c,dx*s+dz*c,-g.cutBack,g.cutFront]]){
   if(Math.abs(delta)<1e-9){if(origin<min||origin>max)return[[ta,tb]];continue;}
   const t0=(min-origin)/delta,t1=(max-origin)/delta;enter=Math.max(enter,Math.min(t0,t1));exit=Math.min(exit,Math.max(t0,t1));
   if(enter>=exit)return[[ta,tb]];
  }
  return [[ta,enter],[exit,tb]].filter(([a,b])=>b-a>1e-8);
 }
 // Clip only the mapped path faces hidden by the authored gate floor. Keeping
 // the outside pieces avoids both coincident surfaces and gaps at the jambs.
 const gateFloor=(()=>{const a=localGround.almenara,w=ALMENARA_SPEC.width/2-.012;
  return [a.world(-w,.25),a.world(w,.25),a.world(w-.12,-ALMENARA_SPEC.depth-.5),a.world(-w-.12,-ALMENARA_SPEC.depth-.5)];})();
 const gateFloorBounds={x0:Math.min(...gateFloor.map(p=>p.x)),x1:Math.max(...gateFloor.map(p=>p.x)),z0:Math.min(...gateFloor.map(p=>p.z)),z1:Math.max(...gateFloor.map(p=>p.z))};
 function outsideGateFloor(polygon){
  if(polygon.every(p=>p.x<gateFloorBounds.x0)||polygon.every(p=>p.x>gateFloorBounds.x1)||polygon.every(p=>p.z<gateFloorBounds.z0)||polygon.every(p=>p.z>gateFloorBounds.z1))return[polygon];
  const area=gateFloor.reduce((a,p,i)=>{const q=gateFloor[(i+1)%gateFloor.length];return a+p.x*q.z-q.x*p.z;},0),sign=Math.sign(area);
  const outside=[];let remaining=polygon;
  for(let i=0;i<gateFloor.length&&remaining.length>=3;i++){
   const a=gateFloor[i],b=gateFloor[(i+1)%gateFloor.length],value=p=>sign*((b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)),inner=[],outer=[];
   for(let j=0;j<remaining.length;j++){
    const p=remaining[j],q=remaining[(j+1)%remaining.length],vp=value(p),vq=value(q);
    (vp>=0?inner:outer).push(p);
    if((vp>=0)!==(vq>=0)){const t=vp/(vp-vq),cross={x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t};inner.push(cross);outer.push(cross);}
   }
   if(outer.length>=3)outside.push(outer);remaining=inner;
  }
  return outside;
 }
 function wall(line,{height=4.2,thickness=1.8,period='unknown',component='lienzos',seed=1,perimeter=false,regionId=null,gateCuts=true,coursed=false,fabric=null,crown=null,arcStart=0,broken=false,topCap=null,dosMayoFinish=0,dosMayoCrown=null,dosMayoOuterTone=0,estTapiaSide=0,conejeraCourseSide=0,conejeraQuoinSide=0,conejeraQuoinAtEnd=false,espolonSeam=null,joinEndpoint=null,battered=null,plainCoping=false,crestShift=null,outerShoulder=null,dosMayoNorthSkin=0,dosMayoNorthUpper=false,wallSpan=null,edgeJoints=null,topWidth=null,wallPlainSpan=null,insideFaceOffset=null}={}){
  for(let k=0;k<line.length-1;k++){
   const a=line[k],b=line[k+1],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);if(length<.07)continue;
   const nx=-dz/length,nz=dx/length,n=Math.max(1,Math.ceil(length/1.8)),yaw=-Math.atan2(dz,dx);
   const breaks=[...(battered?.detailStops??[]),...(wallPlainSpan??[])].sort((a,b)=>a-b);
   const detailSplit=spans=>breaks.length?spans.flatMap(([lo,hi])=>{
    const cuts=[lo,...breaks.filter(t=>t>lo+1e-8&&t<hi-1e-8),hi];
    return cuts.slice(1).map((t,i)=>[cuts[i],t]);
   }):spans;
   for(let j=0;j<n;j++)for(const [start,end]of(detailSplit(gateCuts?wallOutsideAlmenara(a,b,j/n,(j+1)/n):[[j/n,(j+1)/n]]))){
    const ta=wallSpan?Math.max(start,wallSpan[0]):start,tb=wallSpan?Math.min(end,wallSpan[1]):end;
    if(wallSpan&&tb-ta<1e-8)continue;
    const pa={x:a.x+dx*ta,z:a.z+dz*ta},pb={x:a.x+dx*tb,z:a.z+dz*tb},cx=(pa.x+pb.x)/2,cz=(pa.z+pb.z)/2,segmentLength=length*(tb-ta);
    if(gateCuts&&clippedByGate(cx,cz,.4,true))continue;
    const region=regionId||regionAt(cx,cz),baseKind=fabric||(height<1.5?'rubble':'stone'),nearAlmenara=Math.hypot(cx-almenaraGate.x,cz-almenaraGate.z)<22;
    const kind=baseKind==='stone'&&nearAlmenara?'gate-stone':baseKind,key=keyFor(region,component,period,kind);
    const at=p=>{const l=heightAt(p.x+nx*thickness*.6,p.z+nz*thickness*.6),r=heightAt(p.x-nx*thickness*.6,p.z-nz*thickness*.6),center=heightAt(p.x,p.z);return{base:Math.min(l,r,center)-.35,top:Math.max(l,r,center)+height};};
    const ha=at(pa),hb=at(pb),v=[];
    const weather=height<.3?.02:broken?Math.min(1.12,height*.32):Math.min(.32,height*.08);
    ha.top+=(noise(seed+k*71+j)-.5)*weather;hb.top+=(noise(seed+k*71+j+1)-.5)*weather;
    if(espolonSeam){
     const u=espolonSeam.side===0?ta:1-ta,w=espolonSeam.side===0?tb:1-tb;
     const blend=t=>Math.max(0,1-t*length/4);
     ha.top+=(espolonSeam.y-ha.top)*blend(u);hb.top+=(espolonSeam.y-hb.top)*blend(w);
    }
    if(conejeraCourseSide){
     // The photographed coping is nearly continuous within the run. Suppress
     // short DEM ripples without moving either corner or setting a surveyed level.
     const y0=at(a).top+(noise(seed+k*71)-.5)*weather,y1=at(b).top+(noise(seed+k*71+n)-.5)*weather;
     const follow=(h,t)=>{
      const continuity=Math.min(1,length*Math.min(t,1-t)*.50);
      const delta=y0+(y1-y0)*t-h.top;
      h.top+=Math.min(.78,Math.max(-.78,delta))*continuity;
     };
     follow(ha,ta);follow(hb,tb);
    }
    if(topCap){ha.top=Math.max(ha.base+.45,topCap(pa,ha.top));hb.top=Math.max(hb.base+.45,topCap(pb,hb.top));}
    const alter=(h,t)=>{
     const q=battered.section(t);
     h.top+=(q.top-h.top)*(q.heightWeight??q.f);h.offset=q.offset;h.topHalf=thickness*.5+(.7-thickness*.5)*q.f;h.normal=q.normal;
    };
    if(battered){alter(ha,ta);alter(hb,tb);}
    const offsetA=crestShift?.(ta)??[0,0],offsetB=crestShift?.(tb)??[0,0];
    const moved=offsetA.some(Boolean)||offsetB.some(Boolean);
    const outside=outerShoulder?(inside(cx+nx*3,cz+nz*3,world)?-1:1):0;
    const insetA=outerShoulder?.(ta)??[0,0],insetB=outerShoulder?.(tb)??[0,0];
    const insetMoved=insetA.some(Boolean)||insetB.some(Boolean);
    const insetAt=t=>insetA.map((v,k)=>v+(insetB[k]-v)*t);
    const parapetAngle=insetMoved?-Math.atan2(pb.z+offsetB[1]+insetB[1]-pa.z-offsetA[1]-insetA[1],pb.x+offsetB[0]+insetB[0]-pa.x-offsetA[0]-insetA[0]):null;
    const crestAngle=moved?-Math.atan2(pb.z+offsetB[1]-pa.z-offsetA[1],pb.x+offsetB[0]-pa.x-offsetA[0]):yaw;
    const crestLength=moved?Math.hypot(pb.z+offsetB[1]-pa.z-offsetA[1],pb.x+offsetB[0]-pa.x-offsetA[0]):segmentLength;
    const shiftAt=t=>[offsetA[0]+(offsetB[0]-offsetA[0])*t,offsetA[1]+(offsetB[1]-offsetA[1])*t];
    const p=(a,h,side,top)=>{
     if(battered&&top){
      const w=side*h.topHalf+battered.inward*h.offset;
      return[a.x+h.normal[0]*w,h.top,a.z+h.normal[1]*w];
     }
     const w=side*(top&&topWidth?topWidth(h===ha?ta:tb)*.5:thickness*(top?.5:.57));
     const shift=battered&&!battered.keepBase&&side===battered.inward?battered.inward*h.offset:0;
     const q=top&&moved?(h===ha?offsetA:offsetB):[0,0];
     const i=top&&side===outside?(h===ha?insetA:insetB):[0,0];
     const inner=insideFaceOffset?.side===side?side*insideFaceOffset.offset(h===ha?ta:tb):0;
     return[a.x+nx*(w+inner)+(shift?h.normal[0]*shift:0)+q[0]+i[0],top?h.top:h.base,a.z+nz*(w+inner)+(shift?h.normal[1]*shift:0)+q[1]+i[1]];
    };
    const faceTint=.91+noise(seed+j+k*17)*.16;
    if(joinEndpoint||edgeJoints){
     const record=(joint,slot,q,h)=>joint[slot]={q,h,dx:dx/length,dz:dz/length,region,key,tint:faceTint,corners:[-1,1].map(side=>[p(q,h,side,false),p(q,h,side,true)])};
     if(joinEndpoint?.end&&k===line.length-2&&tb>1-1e-8)record(joinEndpoint,'incoming',pb,hb);
     if(joinEndpoint?.start&&k===0&&ta<1e-8)record(joinEndpoint,'outgoing',pa,ha);
     if(edgeJoints?.[1]&&k===line.length-2&&Math.abs(tb-(wallSpan?.[1]??1))<1e-8)record(edgeJoints[1],'incoming',pb,hb);
     if(edgeJoints?.[0]&&k===0&&Math.abs(ta-(wallSpan?.[0]??0))<1e-8)record(edgeJoints[0],'outgoing',pa,ha);
    }
    const addFace=(side,A,B,C,D)=>{
     if(side===dosMayoNorthSkin&&(1-(ta+tb)*.5)*length<10.5){
      // These are the existing triangles on the inner face of the straight
      // northern arm at the stair. Do not extrapolate into its short return.
      // Clip on each diagonal; do not lay another surface over the wall.
      const station=(1-(ta+tb)*.5)*length;
      const weight=clamp((11-station)/3,0,1);
      const hA=side>0?ha:hb,hB=side>0?hb:ha;
      const breakAt=(h,t)=>clamp((h.top-2.25+.13*Math.sin(t*.88)-h.base)/(h.top-h.base),.28,.75);
      const f=breakAt(hA,side>0?length*(1-ta):length*(1-tb)),g=breakAt(hB,side>0?length*(1-tb):length*(1-ta));
      const pos=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
      const X=pos(A,C,f),Y=pos(B,C,g),Z=pos(A,D,f);
      const lower=[...A,...B,...Y,...A,...Y,...X,...A,...X,...Z];
      const upper=[...X,...Y,...C,...X,...C,...D,...X,...D,...Z];
      batch.raw(keyFor(region,component,period,'east-masonry'),lower,faceTint*(.97-.16*weight));
      batch.raw(key,upper,faceTint*(1+.035*weight));
      qa.dosMayoNorthSkin??={segments:0,lengthM:0,measurement:false,innerFaceOnly:true};
      qa.dosMayoNorthSkin.segments++;qa.dosMayoNorthSkin.lengthM+=segmentLength;
     }else if(side===dosMayoFinish)appendDosMayoPaleFace(batch,keyFor(region,component,period,PALER_DOS_MAYO_TAPIA),v,A,B,C,D,faceTint);
     else if(side===estTapiaSide)appendEstudiantesTapiaFace(THREE,batch,keyFor(region,component,period,EST_TAPIA.key),[A,B,C,D],side>0?ta:tb,side>0?tb:ta,faceTint);
     else if(side===conejeraQuoinSide&&(conejeraQuoinAtEnd?(1-tb)*length:ta*length)<CONEJERA_QUOIN_WIDTH){
      const meters=Math.min(segmentLength,CONEJERA_QUOIN_WIDTH-(conejeraQuoinAtEnd?(1-tb)*length:ta*length));
      const fromA=conejeraQuoinAtEnd===(side<0),r=fromA?meters/segmentLength:1-meters/segmentLength;
      // Preserve the original quad diagonal: clip its triangles, not a second
      // coplanar plate. Keep the existing masonry color beyond the quoin.
      const vs=[{p:A,t:0},{p:B,t:1},{p:C,t:1},{p:D,t:0}],stone=[],other=[];
      for(const tri of [[vs[0],vs[1],vs[2]],[vs[0],vs[2],vs[3]]]){
       const u=[],z=[];
       for(let i=0;i<3;i++){
        const a=tri[i],b=tri[(i+1)%3],as=fromA?a.t<=r:a.t>=r,bs=fromA?b.t<=r:b.t>=r;
        (as?u:z).push(a.p);
        if(as!==bs){const t=(r-a.t)/(b.t-a.t),p=a.p.map((x,k)=>x+(b.p[k]-x)*t);u.push(p);z.push(p);}
       }
       for(const [poly,array]of[[u,stone],[z,other]])for(let i=1;i+1<poly.length;i++)array.push(...poly[0],...poly[i],...poly[i+1]);
      }
      batch.raw(keyFor(region,component,period,'ashlar'),stone,faceTint*1.03);
      v.push(...other);
      qa.conejeraQuoin={edge:CONEJERA_QUOIN_EDGE,widthM:CONEJERA_QUOIN_WIDTH,measuredWidth:false};
     }else if(side===conejeraCourseSide){
      const [lower,edge,upper]=conejeraCourses(A,B,C,D);
      v.push(...lower);
      batch.raw(keyFor(region,component,period,'worn-ashlar'),edge,faceTint*.94);
      batch.raw(key,upper,faceTint*.86);
      qa.conejeraCornice??={edges:CONEJERA_COURSE_EDGE,segments:0,lengthM:0,depthsBelowCrown:[.31,.47],measuredElevation:false};
      qa.conejeraCornice.segments++;qa.conejeraCornice.lengthM+=segmentLength;
     }else quad(v,A,B,C,D);
    };
    const outerToneSpans=[];
    const face=(side,A,B,C,D)=>{
     const from=v.length;addFace(side,A,B,C,D);
     if(side===dosMayoOuterTone&&v.length-from===18)outerToneSpans.push([from,v.length]);
    };
    face(1,p(pa,ha,1,false),p(pb,hb,1,false),p(pb,hb,1,true),p(pa,ha,1,true));
    face(-1,p(pb,hb,-1,false),p(pa,ha,-1,false),p(pa,ha,-1,true),p(pb,hb,-1,true));
    quad(v,p(pa,ha,-1,true),p(pa,ha,1,true),p(pb,hb,1,true),p(pb,hb,-1,true));
    // This straight run is continuous. The subdivisions share their end
    // sections; two coincident interior caps at each join can bleed through
    // the outer face. Keep the end caps at real angles and at every cut.
    const continuousWest=dosMayoFinish&&dosMayoCrown?.[0]===0;
    if(!continuousWest||j===0||Math.abs(ta-j/n)>1e-8)
     quad(v,p(pa,ha,-1,false),p(pa,ha,1,false),p(pa,ha,1,true),p(pa,ha,-1,true));
    if(!continuousWest||j===n-1||Math.abs(tb-(j+1)/n)>1e-8)
     quad(v,p(pb,hb,1,false),p(pb,hb,-1,false),p(pb,hb,-1,true),p(pb,hb,1,true));
    if(outerToneSpans.length&&dosMayoCrown){
     // Carry the existing stone across the light band. A soft transition in
     // tone, not a second plate or an attribution of construction phase.
     const clamp01=x=>Math.max(0,Math.min(1,x)),ease=x=>{const y=clamp01(x);return y*y*(3-2*y);};
     const tint=new Array(v.length/3).fill(faceTint),[lo,hi]=dosMayoCrown;
     for(const [from,to] of outerToneSpans)for(let q=from;q<to;q+=3){
      const t=clamp01(((v[q]-a.x)*dx+(v[q+2]-a.z)*dz)/(length*length));
      const u=clamp01((t-ta)/(tb-ta)),base=ha.base+(hb.base-ha.base)*u,top=ha.top+(hb.top-ha.top)*u;
      const station=lo+(hi-lo)*t,band=ease((station-15.44)/1.8)*ease((28.92-station)/1.8);
      const vertical=ease(((v[q+1]-base)/Math.max(.1,top-base)-.27)/.57);
      tint[q/3]=faceTint*(1+.29*band*vertical);
     }
     batch.raw(key,v,tint);
    }else batch.raw(key,v,faceTint);
    if(dosMayoCrown&&dosMayoFinish)appendDosMayoUpperBlocks(batch,keyFor(region,'dos-mayo-merlones-sur',period,PALER_DOS_MAYO_TAPIA),dosMayoCrown,ta,tb,pa,pb,ha,hb,nx,nz,dosMayoFinish,thickness);
    if(coursed&&j%2===0&&height>2.5){
     const base=Math.max(heightAt(cx+nx*thickness*.51,cz+nz*thickness*.51),heightAt(cx-nx*thickness*.51,cz-nz*thickness*.51));
     for(let y=base+.8;y<Math.min(ha.top,hb.top)-.4;y+=.95)for(const side of[-1,1])batch.box(keyFor(region,component,period,'mortar'),cx+nx*side*thickness*.507,y,cz+nz*side*thickness*.507,segmentLength*.94,.025,.025,yaw,.83);
    }
    const noCapHere=wallPlainSpan&&(ta+tb)*.5>=wallPlainSpan[0]&&(ta+tb)*.5<=wallPlainSpan[1];
    if(!noCapHere&&!plainCoping&&height>1.5&&j%4===0&&noise(seed+j+k)>.52){
     const u=battered?battered.inward*(ha.offset+hb.offset)/2:0,w=battered?(ha.topHalf+hb.topHalf)*.77:thickness*.77;
     const os=shiftAt(.5);
     batch.box(keyFor(region,component,period,'ashlar'),cx+nx*u+os[0],(ha.top+hb.top)/2+.08,cz+nz*u+os[1],Math.min(1.3,crestLength*.9),.16,w,crestAngle,.90+noise(seed+j)*.09);
    }
    // The documented crenellated runs have a narrow outer parapet and a
    // walk behind it. Other curtains deliberately retain a broken plain crown.
    if(crown&&!noCapHere){
     const inward=inside(cx+nx*3,cz+nz*3,world)?1:-1,outward=-inward,shift=outward*(thickness/2-.35);
     const y=(ha.top+hb.top)/2;
     const walkKey=keyFor(region,'adarves',period,'ashlar'),width=Math.max(.5,thickness-.75);
     const pFaceAt=(point,h,side)=>p(point,h,side,true);
     if(!moved&&!insetMoved)batch.box(walkKey,cx+nx*inward*.25,y+.045,cz+nz*inward*.25,segmentLength+.025,.09,width,yaw,.91);
     else{
      // The shifted coping is ruled between the two masonry end sections.
      // A rotated horizontal box over a varying crest would leave a dark slit.
      const walkEnd=(p,h,q,i)=>{
       const pt=(side,dy)=>{
        if(insetMoved){
         const outer=pFaceAt(p,h,outside),inner=pFaceAt(p,h,-outside);
         const w=Math.hypot(inner[0]-outer[0],inner[2]-outer[2]);
         const t=side===outside?Math.min(.46,.69/w):Math.max(.54,1-.23/w);
         return[outer[0]+(inner[0]-outer[0])*t,h.top+dy,outer[2]+(inner[2]-outer[2])*t];
        }
        const u=side===outside?i:[0,0];
        return[p.x+nx*(inward*.25+side*width*.5)+q[0]+u[0],h.top+dy,p.z+nz*(inward*.25+side*width*.5)+q[1]+u[1]];
       };
       return[pt(-1,0),pt(1,0),pt(-1,.09),pt(1,.09)];
      };
      const [a0,a1,a2,a3]=walkEnd(pa,ha,offsetA,insetA),[b0,b1,b2,b3]=walkEnd(pb,hb,offsetB,insetB),walk=[];
      quad(walk,a2,a3,b3,b2);
      quad(walk,a0,b0,b1,a1);
      quad(walk,a0,a2,b2,b0);
      quad(walk,a1,b1,b3,a3);
      quad(walk,a0,a1,a3,a2);
      quad(walk,b1,b0,b2,b3);
      batch.raw(walkKey,walk,.91);
     }
     const pp=[],pr=(point,h,side,upper)=>{
      const q=h===ha?offsetA:offsetB;
      const i=h===ha?insetA:insetB;
      return[point.x+nx*(shift+side*.34)+q[0]+i[0],h.top+(upper?.49:.01),point.z+nz*(shift+side*.34)+q[1]+i[1]];
     };
     quad(pp,pr(pa,ha,1,false),pr(pb,hb,1,false),pr(pb,hb,1,true),pr(pa,ha,1,true));
     quad(pp,pr(pb,hb,-1,false),pr(pa,ha,-1,false),pr(pa,ha,-1,true),pr(pb,hb,-1,true));
     quad(pp,pr(pa,ha,-1,true),pr(pa,ha,1,true),pr(pb,hb,1,true),pr(pb,hb,-1,true));
     batch.raw(keyFor(region,'parapetos',period,kind),pp,.96);
     // This photographed northern arm has a continuous high band with narrow
     // recessed rectangles on its plaza face. Retain the lower coping and
     // deck; do not infer through-openings or apply this treatment to the turn.
     const retainedBand=[1.6,17.9],stations=[2.6,4.23,5.87,7.44,9.12,10.64,12.36,13.97,15.46,17.01];
     if(dosMayoNorthUpper){
      const holes=stations.map((u,j)=>({x:u,a:u-(j%3===1?.20:.26),b:u+(j%3===1?.19:.25),j}));
      const u0=Math.max(ta*length,retainedBand[0]),u1=Math.min(tb*length,retainedBand[1]);
      if(u1-u0>.001){
       const faceKey=keyFor(region,'dos-mayo-north-upper',period,'east-masonry');
       const backingKey=keyFor(region,'dos-mayo-north-upper','unknown','east-recess');
       const points=[u0,...holes.flatMap(h=>[h.a,h.b]).filter(v=>v>u0+.000001&&v<u1-.000001),u1].sort((a,b)=>a-b);
       const F=[],M=[],D=[];
       const atU=(u,d,y)=>{
        const t=clamp((u/length-ta)/(tb-ta),0,1),q=shiftAt(t),i=insetAt(t);
        return[a.x+dx*u/length+nx*(shift+inward*d)+q[0]+i[0],
         ha.top+(hb.top-ha.top)*t+y,a.z+dz*u/length+nz*(shift+inward*d)+q[1]+i[1]];
       };
       const base=.478,crest=u=>1.385+.04*Math.sin(u*1.12)-.028*Math.cos(u*2.7);
       const outwardSide=-.36,inner=.365,back=-.06;
       function panel(out,a,b,c,d,expected){
        const p=b.map((x,j)=>x-a[j]),q=c.map((x,j)=>x-a[j]);
        const dot=(p[1]*q[2]-p[2]*q[1])*expected[0]+(p[2]*q[0]-p[0]*q[2])*expected[1]+(p[0]*q[1]-p[1]*q[0])*expected[2];
        if(dot>=0)quad(out,a,b,c,d);else quad(out,d,c,b,a);
       }
       const I=[nx*inward,0,nz*inward],O=I.map(v=>-v),U=[dx/length,0,dz/length],V=U.map(v=>-v);
       const front=(out,d,l,r,lo0,lo1,hi0,hi1,expected)=>panel(out,atU(l,d,lo0),atU(r,d,lo1),atU(r,d,hi1),atU(l,d,hi0),expected);
       for(let j=0;j<points.length-1;j++){
        const l=points[j],r=points[j+1],tl=crest(l),tr=crest(r),h=holes.find(h=>(l+r)*.5>h.a&&(l+r)*.5<h.b);
        front(F,outwardSide,l,r,base,base,tl,tr,O);
        panel(F,atU(l,outwardSide,tl),atU(r,outwardSide,tr),atU(r,inner,tr),atU(l,inner,tl),[0,1,0]);
        if(!h){front(F,inner,l,r,base,base,tl,tr,I);continue;}
        const floor=.52+(h.j%3)*.035,ceiling=1.19-(h.j%4)*.027;
        front(F,inner,l,r,base,base,floor,floor,I);
        front(F,inner,l,r,ceiling,ceiling,tl,tr,I);
        front(D,back,l,r,floor,floor,ceiling,ceiling,I);
        panel(M,atU(l,back,floor),atU(r,back,floor),atU(r,inner,floor),atU(l,inner,floor),[0,1,0]);
        panel(M,atU(l,back,ceiling),atU(r,back,ceiling),atU(r,inner,ceiling),atU(l,inner,ceiling),[0,-1,0]);
        if(Math.abs(l-h.a)<.00001)panel(M,atU(l,back,floor),atU(l,inner,floor),atU(l,inner,ceiling),atU(l,back,ceiling),U);
        if(Math.abs(r-h.b)<.00001)panel(M,atU(r,back,floor),atU(r,inner,floor),atU(r,inner,ceiling),atU(r,back,ceiling),V);
       }
       for(const [u,normal]of [[u0,V],[u1,U]])if(retainedBand.some(x=>Math.abs(x-u)<.00001)){
        const c=crest(u);
        panel(F,atU(u,outwardSide,base),atU(u,inner,base),atU(u,inner,c),atU(u,outwardSide,c),normal);
       }
       batch.raw(faceKey,F,.97);batch.raw(faceKey,M,.8);batch.raw(backingKey,D,.97);
       qa.dosMayoNorthUpper??={lengthM:retainedBand[1]-retainedBand[0],openingCount:stations.length,reliefOnly:true,unsurveyed:true,slots:[]};
       for(const h of holes)if(h.x>=u0&&h.x<u1)qa.dosMayoNorthUpper.slots.push(atU(h.x,inner,.84));
      }
     }
     const step=crown.spacing||1.85,start=arcStart+length*ta,end=arcStart+length*tb;
     for(let along=Math.ceil(start/step)*step;along<end;along+=step){
      const local=(along-arcStart)/length,t=clamp((along-start)/(end-start),0,1),q=shiftAt(t),i=insetAt(t),angle=parapetAngle??crestAngle,mx=a.x+dx*local+nx*shift+q[0]+i[0],mz=a.z+dz*local+nz*shift+q[1]+i[1],mb=ha.top+(hb.top-ha.top)*t+.47,mh=crown.height||.87,mw=crown.width||.82;
      if(dosMayoNorthUpper&&length*local+(mw+.05)*.5>retainedBand[0]&&length*local-(mw+.05)*.5<retainedBand[1])continue;
      if(clippedByGate(mx,mz,1)||noise(Math.round(along)*19)<(crown.loss||.10))continue;
      const kk=keyFor(region,'merlones',period,kind),slit=crown.slits&&noise(Math.round(along)*11)>.16;
      if(slit){
       const opening=.12,side=(mw-opening)/2;
       for(const sign of[-1,1])batch.box(kk,mx+Math.cos(angle)*sign*(opening+side)/2,mb+mh/2,mz-Math.sin(angle)*sign*(opening+side)/2,side,mh,.68,angle,.98);
       batch.box(kk,mx,mb+.115,mz,opening,.23,.68,angle,.97);
       batch.box(kk,mx,mb+mh-.13,mz,opening,.26,.68,angle,.97);
      }else batch.box(kk,mx,mb+mh/2,mz,mw,mh,.68,angle,.94+noise(along)*.08);
      batch.box(keyFor(region,'merlones',period,'ashlar'),mx,mb+mh+.025,mz,mw+.05,.05,.73,angle,.91);
      qa.crowns.push({x:mx,z:mz,bottom:mb,top:mb+mh,regionId:region,slit,yaw:angle,slitCenter:mb+(.23+mh-.26)/2,source:'foto-ricsol-2022',elevation:'visual-estimate'});
     }
    }
    qa.wallBases.push({x:cx,z:cz,bottom:Math.min(ha.base,hb.base),top:Math.max(ha.top,hb.top),component,kind,thickness});
    stats.wallLengthM+=segmentLength;if(perimeter)stats.perimeterLengthM+=segmentLength;
   }
  }
 }
 // Present silhouettes follow different surviving defensive runs. Heights and
 // crenel dimensions are estimated from dated photographs, not a restitution of
 // the nineteenth-century military drawings. The OSM footprint stays unchanged.
 const southJoinCrest=(a,b,from,to,crown)=>{
  // Continue the San Fernando crest on the masonry band beside the museum.
  // Leave the roof and the far end of this fabric untouched.
  if(!samePoint(a,[-.2796268,39.6754067])||!samePoint(b,[-.2792479,39.6754702]))return null;
  const dx=to.x-from.x,dz=to.z-from.z,n=dx*dx+dz*dz;
  if(n<.001)return null;
  return (p,raw)=>{
   const t=clamp(((p.x-from.x)*dx+(p.z-from.z)*dz)/n,0,1);
   const shoulder=146.20+.51*Math.min(1,t/.16);
   const target=shoulder-(crown?.height??0);
   const f=clamp((.69-t)/.37,0,1);
   return raw+f*f*(3-2*f)*(target-raw);
  };
 };
 const espolon=buildEspolonFront({outline,world,batch,keyFor,heightAt,qa,stats,inside,noise});
 const espolonReturn=buildEspolonReturn({outline,world,batch,keyFor,heightAt,qa,stats,inside,noise});
 const espolonEnds=espolon&&espolonReturn?[espolon[0],espolonReturn[1]]:null;
 const estudiantesCornerJoint={incoming:null,outgoing:null};
 // Convex outside of the documented northern return. The neighbouring
 // corners open toward the passage or have a change of crest; leave them.
 const crossingOutsideReturn={vertex:CIUDADELA_CROSSING_CAP[1],incoming:null,outgoing:null};
 const crossingInnerReturn={vertex:CIUDADELA_CROSSING_CAP[2],incoming:null,outgoing:null};
 const dosMayoSouthJoint={vertex:[-.2827018,39.6765129],incoming:null,outgoing:null};
 const ciudadelaTelegraphWestJoint={vertex:[-.282072,39.6762629],incoming:null,outgoing:null};
 // Two turns of one continuous tapial face to the south of the ditch.
 // The location guards keep the adjoining stone wall and mixed joins out.
 const dosMayoOuterJoints=[
  {vertex:[-.28243,39.6764494],maxFootStep:.48},
  // The straight facing continues through the intermediate turn. Its two
  // modeled toes differ in height: join only above the higher existing foot.
  {vertex:[-.2825553,39.6764718],maxFootStep:1.18,component:'dos-mayo-empalme-106'}
 ].map(joint=>({...joint,incoming:null,outgoing:null}));
 const ciudadelaDitchOuterJoints=[[-.2822434,39.6763732],[-.2822021,39.6763688]]
  .map(vertex=>({vertex,incoming:null,outgoing:null}));
 // Photo-backed continuous face half way up the northern kink.
 const ciudadelaCorner={vertex:CIUDADELA_STEEP_NORTH[2],incoming:null,outgoing:null};
 const conejeraJoin={vertex:CONEJERA_TRANSVERSE[2],incoming:null,outgoing:null};
 const conejeraNorthCorner={vertex:CONEJERA_NORTH_POINT[1],incoming:null,outgoing:null};
 const estudiantesProjectionJoints=[19].map(index=>({index,vertex:ESTUDIANTES_WEST_NEXT[index-17],incoming:null,outgoing:null}));
 const armasLowCorner={vertex:ARMAS_LOW_EAST_RETURN[1],incoming:null,outgoing:null};
 const armasEastRiseCorner={vertex:ARMAS_EAST_RISE_RIBBON[0],incoming:null,outgoing:null};
 const armasAlmenaraJoin={vertex:ARMAS_EAST_RISE.at(-1),incoming:null,outgoing:null};
 const centreEastJoin={index:266,incoming:null,outgoing:null},centreWestJoin={index:267,incoming:null,outgoing:null};
 // Keep the low footprint: the upper rim near the notch follows a separate
 // inward line, visible in the orthophoto and in both surface campaigns.
 const centreNotchLine=[[-.2794758,39.6763338],[-.2795155,39.676328],[-.2795195,39.6763473],[-.2795683,39.6763466],[-.2795659,39.6763263],[-.279875,39.6763767]];
 const centreNotchUpper=centreNotchLine.map((p,j)=>project(...(j===2?[-0.279519765,39.676330038]:j===3?[-0.279568383,39.676329916]:p)));
 const centreNotchEnds=Array.from({length:4},(_,j)=>({index:7+j,incoming:null,outgoing:null}));

 const ciudadelaLowerJoints=Array.from({length:3},(_,j)=>({index:28+j,incoming:null,outgoing:null,lowerCiudadela:true}));
 let perimeterArc=0;
 for(let i=0;i<world.length-1;i++){
  const u=world[i],v=world[i+1],cx=(u.x+v.x)/2,cz=(u.z+v.z)/2,r=regionAt(cx,cz);
  const mapEnd=(p,q)=>{const entry=ESTUDIANTES_NW_KINK.find(([k])=>samePoint(p,k))||CIUDADELA_STEEP_NORTH_AXIS.find(([k])=>samePoint(p,k))||CONEJERA_TRANSVERSE_AXIS.find(([k])=>samePoint(p,k));return entry?project(...entry[1]):q;};
  const a=mapEnd(outline[i],u),b=mapEnd(outline[i+1],v),length=Math.hypot(b.x-a.x,b.z-a.z);
  if(length<.07)continue;
  if([espolon,espolonReturn].some(range=>range&&i>=range[0]&&i<range[1])){perimeterArc+=length;continue;}
  if(isRefectorioPerimeter(outline[i],outline[i+1])||isEastPerimeterSegment(outline[i],outline[i+1])||isSanFernandoPerimeterSegment(outline[i],outline[i+1])){perimeterArc+=length;stats.perimeterLengthM+=length;continue;}
  const nx=-(b.z-a.z)/length,nz=(b.x-a.x)/length,inward=inside(cx+nx*3,cz+nz*3,world)?1:-1,northFace=-inward*nz<-.34,southFace=-inward*nz>.34;
  let height=4.3,thickness=2.25,fabric='stone',crown=null,broken=true;
  if(r==='dos-mayo'){height=northFace?4.25:4.85;thickness=2.9;if(northFace)crown={height:.91,spacing:1.92,width:.84,slits:true,loss:.04};}
  else if(r==='ciudadela'){height=northFace?4.55:5.35;thickness=2.75;fabric=southFace?'tapial':'stone';}
  else if(r==='estudiantes'){height=northFace?3.75:4.1;thickness=2.2;if(northFace&&cx< -75)crown={height:.84,spacing:1.80,width:.78,slits:true,loss:.12};}
  else if(r==='san-fernando'){height=southFace?4.8:3.55;thickness=2.3;if(southFace&&cx< -125&&cx> -275)crown={height:.75,spacing:1.85,width:.80,slits:false,loss:.19};else if(cx< -200)fabric='tapial';}
  else if(r==='conejera'){height=4.45;thickness=2.45;}
  else if(r==='almenara'){height=cx>220?3.1:4.7;thickness=2.05;}
  else{height=cz>370?5.75:4.35;thickness=2.45;}
  // The southern curtain projects above the gallery roof in the plaza photographs.
  const overMuseum=southFace&&outline[i][0]>=-.27928&&outline[i][0]<=-.27874&&Math.abs(cz-museum.world(museum.length/2,7).z)<10;
  if(overMuseum){crown={height:.70,spacing:1.75,width:.76,loss:.025};fabric='east-masonry';}
  // The mapped northern tip of this projection is outside both surface
  // surveys. Only its present exterior masonry band is registered here;
  // no roof, floor or inside structure is inferred for the enclosure.
  const centreHighTip=coords=>samePoint(coords,[-.2785475,39.6765182]);
  const centreLowTip=coords=>samePoint(coords,[-.2786526,39.6765307]);
  const highFace=centreHighTip(outline[i])&&centreLowTip(outline[i+1]);
  const highApproach=samePoint(outline[i],[-.27845,39.6762113])&&centreHighTip(outline[i+1]);
  const highReturn=centreLowTip(outline[i])&&samePoint(outline[i+1],[-.2786515,39.6764707]);
  const cutE=.928,cutW=.335;
  const lerpPoint=(q,w,t)=>({x:q.x+(w.x-q.x)*t,z:q.z+(w.z-q.z)*t});
  const track=(q,w,p)=>clamp(((p.x-q.x)*(w.x-q.x)+(p.z-q.z)*(w.z-q.z))/((w.x-q.x)**2+(w.z-q.z)**2),0,1);
  if(highFace){
   const east=lerpPoint(world[i-1],a,cutE),west=lerpPoint(b,world[i+2],cutW);
   wall([east,west],{height,thickness:1.55,fabric,seed:400+i*13,perimeter:true,
    component:'muralla-exterior',edgeJoints:[centreEastJoin,centreWestJoin],plainCoping:true,topCap:p=>{
     const t=track(east,west,p);
     return 126.13-.45*t-.13*Math.sin(Math.PI*t);
    }});
   perimeterArc+=length;
   continue;
  }
  const centreShape=highApproach?{
   wallSpan:[0,cutE],edgeJoints:[null,centreEastJoin],topCap:(p,raw)=>{
    const t=track(a,b,p),init=visitorCentreExposedFlank(outline[i],outline[i+1],a,b,crown)?.(p,raw)??raw;
    const f=clamp((t-.815)/(.918-.815),0,1);
    return init+f*f*(3-2*f)*(126.13-init);
   }
  }:highReturn?{
   wallSpan:[cutW,1],edgeJoints:[centreWestJoin,null],topCap:p=>{
    const f=clamp((track(a,b,p)-cutW)/(1-cutW),0,1);
    return 125.68+.46*Math.sin(f*Math.PI)-.45*f;
   },plainCoping:true
  }:null;
  const notchI=centreNotchLine.findIndex((v,j)=>j<5&&samePoint(outline[i],v)&&samePoint(outline[i+1],centreNotchLine[j+1]));
  const visitorNotch=notchI>=0?(()=>{
   const j=notchI,xa=centreNotchUpper[j],xb=centreNotchUpper[j+1];
   const p=[124.72,124.91,125.01,125.02,124.90,124.70];
   const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
   const blend=t=>j===0?ease((t-.53)/.47):j===4?ease(1-t/.087):1;
   const mix=(v,w,t)=>v+(w-v)*t;
   return {
    edgeJoints:[centreNotchEnds[j-1],centreNotchEnds[j]],
    ...(j===0?{wallPlainSpan:[.53,1]}:j===4?{wallPlainSpan:[0,.087]}:{crown:null,plainCoping:true}),
    crestShift:t=>[mix(xa.x-a.x,xb.x-b.x,t),mix(xa.z-a.z,xb.z-b.z,t)],
    topWidth:t=>mix(thickness,1.52,blend(t)),
    topCap:(q,raw)=>{const t=track(a,b,q),w=blend(t);const prior=estudiantesNorthCrest(outline[i],outline[i+1],a,b,crown)?.(q,raw)??raw;return mix(prior,mix(p[j],p[j+1],t),w);}
   };
  })():null;
  const visitorLow=visitorWestLowRim(outline[i],outline[i+1],a,b,inward);
  const visitorHigh=visitorWestUpperRim(outline[i],outline[i+1],a,b,inward);
  if(visitorHigh)crown=null;
  if(visitorLow)crown=null; // The low square shoulder has a plain, continuous rim.
  const museumCrown=overMuseum?(p,top)=>Math.max(top,museum.floor+5.78):null;
  const dosMayoCrest=dosMayoSouthCrest(outline[i],outline[i+1],a,b),northRim=espolonNorthRim(outline[i],outline[i+1],a,b);
  // Trim only the narrow DEM-driven peak at the northwest shoulder. The
  // adjacent terraces are at different levels. Keep every footprint and base
  // and retain a short rise and the parapet construction, not a surveyed crest.
  const westShoulderCap=(()=>{
   const chain=[[-.2831201,39.6771187],[-.2832137,39.6771578],[-.2832074,39.6771683]];
   const k=chain.findIndex((p,j)=>j<2&&samePoint(p,outline[i])&&samePoint(chain[j+1],outline[i+1]));
   if(k<0)return null;
   return (p,raw)=>{
    const t=track(a,b,p);
    const cap=k===0?164.56:164.56-.26*t;
    const u=k===0?clamp((t-.53)/.27,0,1):1;
    return raw-u*u*(3-2*u)*Math.max(0,raw-cap);
   };
  })();
  const joinAtEnd=samePoint(outline[i+1],ESTUDIANTES_NW_KINK[1][0]),joinAtStart=samePoint(outline[i],ESTUDIANTES_NW_KINK[1][0]);
  estudiantesCornerJoint.end=joinAtEnd;estudiantesCornerJoint.start=joinAtStart;
  ciudadelaCorner.end=samePoint(outline[i+1],ciudadelaCorner.vertex);
  ciudadelaCorner.start=samePoint(outline[i],ciudadelaCorner.vertex);
  ciudadelaTelegraphWestJoint.end=samePoint(outline[i+1],ciudadelaTelegraphWestJoint.vertex);
  ciudadelaTelegraphWestJoint.start=samePoint(outline[i],ciudadelaTelegraphWestJoint.vertex);
  conejeraJoin.end=samePoint(outline[i+1],conejeraJoin.vertex);
  conejeraJoin.start=samePoint(outline[i],conejeraJoin.vertex);
  dosMayoSouthJoint.start=samePoint(outline[i],dosMayoSouthJoint.vertex);
  dosMayoSouthJoint.end=samePoint(outline[i+1],dosMayoSouthJoint.vertex);
  armasLowCorner.start=samePoint(outline[i],armasLowCorner.vertex);
  armasLowCorner.end=samePoint(outline[i+1],armasLowCorner.vertex);
  const projectionJoin=estudiantesProjectionJoints.find(j=>samePoint(outline[i],j.vertex)||samePoint(outline[i+1],j.vertex));
  if(projectionJoin){projectionJoin.start=samePoint(outline[i],projectionJoin.vertex);projectionJoin.end=samePoint(outline[i+1],projectionJoin.vertex);}
  wall([a,b],{height,thickness,fabric,battered:visitorHigh||visitorLow||(crown?null:(armasEastRiseRibbon(outline[i],outline[i+1],a,b,inward)||ciudadelaStoresNorthRim(outline[i],outline[i+1],a,b,inward,project)||ciudadelaNorthLedge(outline[i],outline[i+1],a,b,inward)||approachSquareReturn(outline[i],outline[i+1],a,b,inward)||approachShortShoulder(outline[i],outline[i+1],a,b,inward)||approachPlateauRim(outline[i],outline[i+1],a,b,inward,project)||centralApproachBatter(outline[i],outline[i+1],inward,project)||governorSouthBatter(outline[i],outline[i+1],inward,project))),joinEndpoint:ciudadelaTelegraphWestJoint.start||ciudadelaTelegraphWestJoint.end?ciudadelaTelegraphWestJoint:joinAtEnd||joinAtStart?estudiantesCornerJoint:(ciudadelaCorner.end||ciudadelaCorner.start?ciudadelaCorner:(conejeraJoin.start||conejeraJoin.end?conejeraJoin:projectionJoin??(armasLowCorner.start||armasLowCorner.end?armasLowCorner:(dosMayoSouthJoint.start||dosMayoSouthJoint.end?dosMayoSouthJoint:null)))),crown:northRim?null:crown,topCap:museumCrown||conejeraDescent(outline[i],outline[i+1],a,b,crown)||conejeraNorthPoint(outline[i],outline[i+1],a,b,crown)||governorSouthLowReturn(outline[i],outline[i+1],a,b)||governorWestLowLink(outline[i],outline[i+1],a,b,crown)||governorWestReturn(outline[i],outline[i+1],a,b,crown)||armasWestLowerLink(outline[i],outline[i+1],a,b,crown)||forumNorthLowerCurtain(outline[i],outline[i+1],a,b,crown)||estudiantesWestNext(outline[i],outline[i+1],a,b,crown)||estudiantesNorthKink(outline[i],outline[i+1],a,b,crown)||estudiantesLowDiagonal(outline[i],outline[i+1],a,b,crown)||conejeraTransverse(outline[i],outline[i+1],a,b,project)||conejeraArmasTurn(outline[i],outline[i+1],a,b)||conejeraWestRim(outline[i],outline[i+1],a,b,crown)||armasLowEastReturn(outline[i],outline[i+1],a,b)||armasEastRise(outline[i],outline[i+1],a,b)||armasSouthShoulder(outline[i],outline[i+1],a,b)||armasSouthCrest(outline[i],outline[i+1],a,b)||southJoinCrest(outline[i],outline[i+1],a,b,crown)||ciudadelaTelegraphCurtain(outline[i],outline[i+1],a,b)||dosMayoCrest||northRim||westShoulderCap||dosMayoSetbackArms(outline[i],outline[i+1],a,b,crown)||dosMayoNorthMid(outline[i],outline[i+1],a,b,crown)||dosMayoNorthCrest(outline[i],outline[i+1],a,b)||ciudadelaOuterLip(outline[i],outline[i+1],a,b)||ciudadelaLowSouthReturn(outline[i],outline[i+1],a,b)||ciudadelaLowNorthReturn(outline[i],outline[i+1],a,b)||ciudadelaSteepNorth(outline[i],outline[i+1],a,b,crown)||ciudadelaNorthElbow(outline[i],outline[i+1],a,b)||ciudadelaUpperNorthRampCrest(outline[i],outline[i+1],a,b)||ciudadelaNorthCrest(outline[i],outline[i+1],a,b)||centralApproachShortCap(outline[i],outline[i+1],a,b)||visitorWestReturnCrest(outline[i],outline[i+1],a,b)||visitorCentreExposedFlank(outline[i],outline[i+1],a,b,crown)||estudiantesNorthCrest(outline[i],outline[i+1],a,b,crown),arcStart:perimeterArc,broken:!crown,seed:400+i*13,perimeter:true,component:'muralla-exterior',coursed:false,plainCoping:!!visitorHigh||isCiudadelaNorthElbow(outline[i],outline[i+1]),crestShift:dosMayoSetbackShift(outline[i],outline[i+1],project),outerShoulder:estudiantesWestOuterCap(outline[i],outline[i+1])||ciudadelaCrossingCapShift(outline[i],outline[i+1],project)||dosMayoOuterShoulder(outline[i],outline[i+1],project),
   espolonSeam:espolonEnds&&(i+1===espolonEnds[0]?{side:1,y:espolonCrestAtSeam(espolonEnds,i+1)}:i===espolonEnds[1]?{side:0,y:espolonCrestAtSeam(espolonEnds,i)}:null),
   dosMayoNorthUpper:northFace&&samePoint(outline[i],DOS_MAYO_NORTH_SETBACK[0])&&samePoint(outline[i+1],DOS_MAYO_NORTH_SETBACK[1]),
   dosMayoNorthSkin:northFace&&samePoint(outline[i],DOS_MAYO_NORTH_SETBACK[0])&&samePoint(outline[i+1],DOS_MAYO_NORTH_SETBACK[1])?inward:0,
   edgeJoints:[outline[i],outline[i+1]].map(p=>samePoint(p,crossingOutsideReturn.vertex)?
    crossingOutsideReturn:samePoint(p,crossingInnerReturn.vertex)?crossingInnerReturn:samePoint(p,armasEastRiseCorner.vertex)?armasEastRiseCorner:samePoint(p,armasAlmenaraJoin.vertex)?armasAlmenaraJoin:samePoint(p,conejeraNorthCorner.vertex)?conejeraNorthCorner:[...ciudadelaDitchOuterJoints,...dosMayoOuterJoints].find(j=>samePoint(p,j.vertex))),
   insideFaceOffset:governorCourtInnerFace(outline[i],outline[i+1],inward),
   ...(centreShape??{}),
   ...(visitorNotch??{}),
   ...(ciudadelaLowerNotch(outline[i],outline[i+1],a,b,thickness,northRim?null:crown,ciudadelaLowerJoints)??{}),
   dosMayoOuterTone:southFace&&dosMayoCrownChain(outline[i],outline[i+1])?.[0]>=15.4?-inward:0,
   dosMayoFinish:isDosMayoPaleFinish(outline[i],outline[i+1])?inward:0,dosMayoCrown:dosMayoCrownChain(outline[i],outline[i+1]),estTapiaSide:isEstudiantesTapiaEdge(outline[i],outline[i+1])?-inward:0,conejeraCourseSide:conejeraCourseEdge(outline[i],outline[i+1])?-inward:0,
   conejeraQuoinSide:conejeraQuoinEdge(outline[i],outline[i+1])?-inward:0,conejeraQuoinAtEnd:samePoint(outline[i+1],CONEJERA_QUOIN_EDGE[1])});
  perimeterArc+=Math.hypot(v.x-u.x,v.z-u.z);
 }
 // The exterior return is continuous in plan. Two straight, capped wall
 // meshes leave a convex wedge between their ends. Complete the visible
 // face only within the existing end sections, retaining both crests.
 {
  const {incoming:i,outgoing:o}=crossingOutsideReturn;
  if(i&&o&&i.region==='ciudadela'&&i.key===o.key&&i.key.endsWith('|stone')&&
    Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.002){
   const turn=i.dx*o.dz-i.dz*o.dx,foot=Math.max(i.h.base,o.h.base);
   const [ib,it]=i.corners[1],[ob,ot]=o.corners[1];
   const width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
   if(turn<-.92&&width>1.75&&width<2.03&&Math.abs(it[1]-ot[1])<.10&&
     Math.abs(ib[1]-ob[1])<1.6&&Math.min(it[1],ot[1])-foot>1){
    const trim=(b,t)=>{const u=(foot-b[1])/(t[1]-b[1]);return [b[0]+(t[0]-b[0])*u,foot,b[2]+(t[2]-b[2])*u];};
    const ia=trim(ib,it),oa=trim(ob,ot),base=[i.q.x,foot,i.q.z];
    const centre=[i.q.x,(it[1]+ot[1])/2,i.q.z],v=[];
    const turnXZ=(it[0]-centre[0])*(ot[2]-centre[2])-(it[2]-centre[2])*(ot[0]-centre[0]);
    if(turnXZ>0){v.push(...centre,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...centre,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'ciudadela-junta-exterior-paso','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.ciudadelaCrossingOutsideReturn={coordinate:crossingOutsideReturn.vertex,centre,base,
     limits:[it,ot],outerFeet:[ia,oa],width,triangleCount:v.length/9};
   }
  }
 }
 // The inward turn below the documented northern return remains continuous
 // in plan. Join the visible outer ends of the two existing sections only;
 // keep the lower, differently crowned bend by the path untouched.
 {
  const {incoming:i,outgoing:o}=crossingInnerReturn;
  if(i&&o&&i.region===o.region&&i.key===o.key&&i.key.endsWith('|stone')&&
    Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.002){
   const turn=i.dx*o.dz-i.dz*o.dx,foot=Math.max(i.h.base,o.h.base);
   const [ib,it]=i.corners[0],[ob,ot]=o.corners[0];
   const width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
   if(turn>.65&&turn<.84&&width>.76&&width<1.18&&Math.abs(it[1]-ot[1])<.13&&
     Math.abs(ib[1]-ob[1])<.50&&Math.min(it[1],ot[1])-foot>1.0){
    const trim=(b,t)=>{const u=(foot-b[1])/(t[1]-b[1]);return [b[0]+(t[0]-b[0])*u,foot,b[2]+(t[2]-b[2])*u];};
    const ia=trim(ib,it),oa=trim(ob,ot),base=[i.q.x,foot,i.q.z];
    const centre=[i.q.x,(it[1]+ot[1])/2,i.q.z],v=[];
    const turnXZ=(it[0]-centre[0])*(ot[2]-centre[2])-(it[2]-centre[2])*(ot[0]-centre[0]);
    if(turnXZ>0){v.push(...centre,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...centre,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'ciudadela-junta-interior-paso','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.ciudadelaCrossingInnerReturn={coordinate:crossingInnerReturn.vertex,centre,base,
     limits:[it,ot],outerFeet:[ia,oa],width,triangleCount:v.length/9};
   }
  }
 }
 // Join the photographed continuous south curtain where two straight
 // mesh spans previously left an open wedge. Both existing crests stay.
 {
  const {incoming:i,outgoing:o}=dosMayoSouthJoint;
  if(i&&o&&i.region==='dos-mayo'&&i.key===o.key&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.002){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1,foot=Math.max(i.h.base,o.h.base);
   const [i0,it]=i.corners[side],[o0,ot]=o.corners[side],width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
   if(Math.abs(turn)>.15&&width<.66&&Math.abs(i.h.top-o.h.top)<.08&&Math.abs(i.h.base-o.h.base)<1.50&&Math.min(it[1],ot[1])-foot>1){
    const trim=(a,b)=>{const t=(foot-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,foot,a[2]+(b[2]-a[2])*t];};
    const ia=trim(i0,it),oa=trim(o0,ot),base=[i.q.x,foot,i.q.z],centre=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],v=[];
    const cross=(it[0]-centre[0])*(ot[2]-centre[2])-(it[2]-centre[2])*(ot[0]-centre[0]);
    if(cross>0){v.push(...centre,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...centre,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'dos-mayo-junta-sur','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.dosMayoSouthJoint={centre,base,limits:[it,ot],outerFeet:[ia,oa],width,triangleCount:v.length/9};
   }
  }
 }
 // Fill only the missing convex-face wedges between the existing end
 // profiles. Do not straighten the mapped turns or alter either wall.
 for(const joint of ciudadelaDitchOuterJoints){
  const {incoming:i,outgoing:o}=joint;
  if(!i||!o||i.region!=='ciudadela'||i.key!==o.key||!i.key.endsWith('|tapial')||
   Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)>.002)continue;
  const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1,foot=Math.max(i.h.base,o.h.base);
  const [i0,it]=i.corners[side],[o0,ot]=o.corners[side],width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
  if(Math.abs(turn)<.30||width<.48||width>.80||Math.abs(i.h.top-o.h.top)>.06||
   Math.abs(i.h.base-o.h.base)>.40||Math.min(it[1],ot[1])-foot<1)continue;
  const trim=(a,b)=>{const t=(foot-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,foot,a[2]+(b[2]-a[2])*t];};
  const ia=trim(i0,it),oa=trim(o0,ot),base=[i.q.x,foot,i.q.z],centre=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],v=[];
  const cross=(it[0]-centre[0])*(ot[2]-centre[2])-(it[2]-centre[2])*(ot[0]-centre[0]);
  if(cross>0){v.push(...centre,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
  else{v.push(...centre,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
  batch.raw(keyFor(i.region,'ciudadela-juntas-sur-foso','unknown','tapial'),v,(i.tint+o.tint)/2);
  (qa.ciudadelaDitchOuterJoints??=[]).push({coordinate:joint.vertex,centre,base,limits:[it,ot],outerFeet:[ia,oa],width,triangleCount:v.length/9});
 }
 // Small open joint in the continuous south curtain. Close only the
 // exterior wedge with the existing abutments; preserve all wall axes and levels.
 for(const joint of dosMayoOuterJoints){
  const {incoming:i,outgoing:o}=joint;
  if(!i||!o||i.region!=='dos-mayo'||i.key!==o.key||!i.key.endsWith('|stone')||
   Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)>.002)continue;
  const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1,foot=Math.max(i.h.base,o.h.base);
  const [i0,it]=i.corners[side],[o0,ot]=o.corners[side],width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
  if(Math.abs(turn)<.22||width<.32||width>.65||Math.abs(i.h.top-o.h.top)>.035||
   Math.abs(i.h.base-o.h.base)>joint.maxFootStep||Math.min(it[1],ot[1])-foot<1)continue;
  const trim=(a,b)=>{const t=(foot-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*t,foot,a[2]+(b[2]-a[2])*t];};
  const ia=trim(i0,it),oa=trim(o0,ot),base=[i.q.x,foot,i.q.z],centre=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],v=[];
  const cross=(it[0]-centre[0])*(ot[2]-centre[2])-(it[2]-centre[2])*(ot[0]-centre[0]);
  if(cross>0){v.push(...centre,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
  else{v.push(...centre,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
  batch.raw(keyFor(i.region,joint.component||'dos-mayo-juntas-menores-sur','unknown','stone'),v,(i.tint+o.tint)/2);
  (qa.dosMayoOuterJoints??=[]).push({coordinate:joint.vertex,centre,base,limits:[it,ot],outerFeet:[ia,oa],width,triangleCount:v.length/9});
 }
 // This physically continuous turn is emitted as two straight spans
 // above. Close only the open outside triangular seam between their
 // existing end faces; leave their axes, crest and inner walks alone.
 {
  const {incoming:i,outgoing:o}=estudiantesCornerJoint;
  if(i&&o&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.02){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1;
   if(Math.abs(turn)>.15){
    const [ia,it]=i.corners[side],[oa,ot]=o.corners[side],
     center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,Math.min(i.h.base,o.h.base),i.q.z];
    const v=[],cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
    if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'estudiantes-junta-noroeste','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.estudiantesCornerJoint={center,base,limits:[it,ot],triangleCount:v.length/9};
   }
  }
 }
 {
  const {incoming:i,outgoing:o}=ciudadelaCorner;
  if(i&&o&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.02){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1;
   if(Math.abs(turn)>.16&&Math.abs(i.h.top-o.h.top)<.55){
    const [ia,it]=i.corners[side],[oa,ot]=o.corners[side];
    const center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,Math.min(i.h.base,o.h.base),i.q.z];
    const v=[],cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
    if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'ciudadela-junta-ascenso','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.ciudadelaNorthJoins=[{vertex:32,center,base,limits:[it,ot],triangleCount:v.length/9}];
   }
  }
 }
 // The two consecutive tapial spans below the telegraph share the same
 // crest and the orthophoto shows a continuous turn. Close only the small
 // outside mesh seam at this vertex, not the inner ledge or the hillside.
 {
  const {incoming:i,outgoing:o}=ciudadelaTelegraphWestJoint;
  if(i&&o&&i.region===o.region&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.02){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1,foot=Math.max(i.h.base,o.h.base);
   const [i0,it]=i.corners[side],[o0,ot]=o.corners[side],width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
   if(Math.abs(turn)>.15&&width<.40&&Math.abs(i.h.top-o.h.top)<.05&&Math.abs(i.h.base-o.h.base)<.15&&Math.min(it[1],ot[1])-foot>1){
    const edge=(a,b)=>{const f=(foot-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*f,foot,a[2]+(b[2]-a[2])*f];};
    const ia=edge(i0,it),oa=edge(o0,ot);
    const center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,foot,i.q.z],v=[];
    const cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
    if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'ciudadela-junta-oeste-telegrafo','unknown','tapial'),v,(i.tint+o.tint)/2);
    qa.ciudadelaTelegraphWestJoint={center,base,limits:[it,ot],outerFeet:[ia,oa],width,triangleCount:v.length/9};
   }
  }
 }
 // The exposed crown makes a continuous turn around the north projection.
 // Seal only the exterior mesh seams; not the parapet or the walking surface.
 for(const {incoming:i,outgoing:o,index} of [...estudiantesProjectionJoints,centreEastJoin,centreWestJoin]){
  if(!i||!o||Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)>.02)continue;
  const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1;
  if(Math.abs(turn)<.16||Math.abs(i.h.top-o.h.top)>.10||Math.abs(i.h.base-o.h.base)>.85)continue;
  const [ia,it]=i.corners[side],[oa,ot]=o.corners[side];
  const center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,Math.min(i.h.base,o.h.base),i.q.z];
  const v=[],cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
  if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
  else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
  batch.raw(keyFor(i.region,'estudiantes-junta-saliente','unknown','stone'),v,(i.tint+o.tint)/2);
  (qa.estudiantesProjectionJoints??=[]).push({index,center,base,limits:[it,ot],triangleCount:v.length/9});
 }
 // Exterior mitres at the separately registered narrow crest. Top and toe
 // have different plan positions: keep their vertices separate at the joins.
 for(const {incoming:i,outgoing:o,index,lowerCiudadela} of [...centreNotchEnds,...ciudadelaLowerJoints]){
  if(!i||!o||Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)>.02)continue;
  const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1;
  if(Math.abs(turn)<.12||Math.abs(i.h.top-o.h.top)>.10)continue;
  const [ia,it]=i.corners[side],[oa,ot]=o.corners[side];
  const center=it.map((_,k)=>(i.corners[0][1][k]+i.corners[1][1][k]+o.corners[0][1][k]+o.corners[1][1][k])/4);
  const base=[i.q.x,Math.min(i.h.base,o.h.base),i.q.z],v=[];
  const cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
  if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
  else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
  batch.raw(keyFor(i.region,lowerCiudadela?'ciudadela-junta-arranque':'estudiantes-junta-saliente','unknown','stone'),v,(i.tint+o.tint)/2);
  (qa[lowerCiudadela?'ciudadelaLowerJoints':'estudiantesProjectionJoints']??=[]).push({index,center,base,limits:[it,ot],triangleCount:v.length/9});
 }
 // The ICV orthophotos show uninterrupted exterior masonry at these turns.
 // Keep each existing top; join only the overlap above the higher foot.
 for(const [joint,index,component,name,maxFootStep=2] of [
  [armasLowCorner,180,'armas-junta-giro-bajo','armasLowCornerJoint'],
  [armasEastRiseCorner,184,'armas-junta-subida-este','armasEastRiseCornerJoint'],
  [conejeraNorthCorner,228,'conejera-junta-angulo-norte','conejeraNorthCornerJoint',.8]
 ]){
  const {incoming:i,outgoing:o}=joint;
  if(i&&o&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.02&&
     (index!==228||i.region==='conejera'&&i.key===o.key&&i.key.endsWith('|stone'))){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1;
   if(Math.abs(turn)>.16&&Math.abs(i.h.top-o.h.top)<.10&&Math.abs(i.h.base-o.h.base)<maxFootStep){
    const [i0,it]=i.corners[side],[o0,ot]=o.corners[side];
    // Both faces overlap here; leave the unequal footings open below.
    const foot=Math.max(i.h.base,o.h.base),edge=(a,b)=>{const f=(foot-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*f,foot,a[2]+(b[2]-a[2])*f];};
    const ia=edge(i0,it),oa=edge(o0,ot);
    const center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,foot,i.q.z];
    const v=[],cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
    if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,component,'unknown','stone'),v,(i.tint+o.tint)/2);
    qa[name]={index,center,base,limits:[it,ot],triangleCount:v.length/9};
    if(index===228)Object.assign(qa[name],{outerFeet:[ia,oa],sections:[i.h,o.h]});
   }
  }
 }
 // Only bridge the triangular opening at the mapped western joint.
 // The eastern end and nearby transverse projections are left alone.
 {
  const {incoming:i,outgoing:o}=conejeraJoin;
  if(i&&o&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.02){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1;
   if(Math.abs(turn)>.16&&Math.abs(i.h.top-o.h.top)<.10){
    const [ia,it]=i.corners[side],[oa,ot]=o.corners[side];
    const center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,Math.min(i.h.base,o.h.base),i.q.z];
    const v=[],cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
    if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'conejera-junta-transversal','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.conejeraTransverseJoins=[{vertex:243,center,base,limits:[it,ot],triangleCount:v.length/9}];
   }
  }
 }
 // Both photographed faces show the gateway rising above its immediate
 // curtain walls. The generic 7.2 m rampart previously overtopped the frontis.
 // Only the two mapped walls adjoining this gate receive a local height cap;
 // their original profile returns smoothly 12–28 m along either flank. These
 // relative 2.9/4.1 m heights are visual estimates, not surveyed elevations.
 const almenaraWallTop=(p,original)=>{
  const g=almenaraGate,dx=p.x-g.x,dz=p.z-g.z,u=dx*Math.cos(g.yaw)-dz*Math.sin(g.yaw);
  const t=clamp((Math.abs(u)-12)/16,0,1),weight=1-t*t*(3-2*t);
  const cap=g.base+(u<0?2.9:4.1)+Math.sin(u*.63)*.10;
  return original+(Math.min(original,cap)-original)*weight;
 };
 const allWays=data.castleWalls||[];
 addForumLaderaRetaining({ways:allWays,project,wall,isInside:(x,z)=>inside(x,z,world),qa});
 for(const source of allWays){
  if(['733219598','733219595'].includes(String(source.id)))continue; // Surveyed western annex, with open apertures.
  if(CIUDADELA_REPLACED_WALL_IDS.has(String(source.id))||SAN_FERNANDO_REPLACED_WALL_IDS.has(String(source.id)))continue;
  if(FORUM_REPLACED_WALL_IDS.has(String(source.id)))continue;
  if(EAST_REPLACED_WALL_IDS.includes(String(source.id))||EAST_EXTERIOR_REPLACED_WALL_IDS.has(String(source.id)))continue;
  const coords=source.coordinates||source.geometry?.coordinates;if(!coords?.length)continue;
  let accepted=false;const points=coords.map(c=>project(...c));
  const roman=ROMAN_WALL_IDS.has(source.id),tabernae=source.name==='Tavernae';
  const idNum=Number(source.id),basilica=roman&&idNum>=733215275&&idNum<=733215286||source.id==='1199456162'||source.id==='1199456163';
  // Unknown wall ways share batches by precinct: their mapped shape is kept,
  // without a separate draw call for every undated survey line.
  const component=roman?(tabernae?'tabernae':basilica?'basilica':'curia'):'lienzos-interiores';
  const explicit=source.height!==null&&source.height!==undefined&&Number.isFinite(Number(source.height));
  // Height 0 is an archaeological trace, never a fallback defensive rampart.
  const h=explicit?(Number(source.height)===0?.16:clamp(Number(source.height),.12,11)):roman?.85:source.id==='733215258'?7.2:['82898193','733219599','733219606'].includes(source.id)?4.8:3.3;
  // The straight-to-curved divider east of the open Students passage is
  // a low continuous crest, not the generic 4.8 m internal wall. The two
  // mapped arms share the same profile. ICV 2015 narrow crest samples and
  // the September 2026 oblique view distinguish the raised end at the gap.
  const eastDivider=source.id==='733219599'&&points.length===3;
  const crestStations=[[0,140.38],[1.8,139.57],[5.3,139.08],[12,138.79],[25,138.67],
   [42,138.29],[60.86,138.31],[78,138.37],[94,138.51],[108,138.64]];
  let eastDividerOffset=0;
  for(let i=0;i<points.length-1;i++){
   const a=points[i],b=points[i+1],mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
   const length=Math.hypot(b.x-a.x,b.z-a.z),offset=eastDividerOffset;
   eastDividerOffset+=length;
   const eastDividerCap=eastDivider?p=>{
    const station=clamp(offset+Math.hypot(p.x-a.x,p.z-a.z),0,crestStations.at(-1)[0]);
    const j=crestStations.findIndex(([u])=>u>=station);
    if(j<=0)return crestStations[j===0?0:crestStations.length-1][1];
    const [u,y]=crestStations[j-1],[v,z]=crestStations[j];
    return y+(z-y)*(station-u)/(v-u);
   }:null;
   if(distanceToOutline(mid,world)<.5&&distanceToOutline(a,world)<.7&&distanceToOutline(b,world)<.7){stats.duplicateSegmentsSkipped++;continue;}
   if(!inside(mid.x,mid.z,world)){stats.outsideSegmentsSkipped++;continue;}
   if(String(source.id)==='82898193'&&i>=1)continue; // Portal shoulders, northern wall, Moneda and south return.
   if(String(source.id)==='733222867'&&i===2&&coords.length===4
      &&Math.abs(coords[2][0]+.2800341)<.000002&&Math.abs(coords[3][0]+.2796358)<.000002
      &&Math.abs(coords[2][1]-39.676304)<.000002&&Math.abs(coords[3][1]-39.6762276)<.000002){
    // Retain the estimated high return and its shared section. Do not blanket
    // the lower east arm with a 3 m generic wall or decorative coping blocks.
    const d=Math.hypot(a.x-b.x,a.z-b.z),nx=(b.z-a.z)/d,nz=(a.x-b.x)/d;
    const h0=[-.93,0,.93].map(k=>heightAt(a.x+nx*k,a.z+nz*k)),seed=(idNum%1737)+i*11;
    const seam={base:Math.min(...h0)-.35,top:Math.max(...h0)+3+(noise(seed)-.5)*.96};
    stats.wallLengthM+=buildEstudiantesUpperArm({batch,keyFor,heightAt,qa,a,b,seam});accepted=true;continue;
   }
   wall([a,b],{height:h,thickness:roman?.68:h<.5?.8:source.id==='733215258'?2.7:1.55,period:roman?'ancient':'unknown',regionId:roman?'armas':null,component,seed:(idNum%1737)+i*11,broken:!roman&&h>1.5,coursed:false,fabric:roman?'forum-stone':null,plainCoping:eastDivider,topCap:eastDividerCap||(['733215258','733215259'].includes(String(source.id))?almenaraWallTop:null)});accepted=true;
   if(eastDivider&&i===0&&length>50){
    // Separate stone edging beside the eastern divider, not a plinth bonded
    // to the wall. Keep the intervening strip and the gap toward Estudiantes.
    // PNOA plan, photographic reading; individual stone positions are interpretive.
    const nx=-(b.z-a.z)/length,nz=(b.x-a.x)/length;
    const start=12.8,end=32.4,v0=1.38,v1=1.92;
    const edgeKey=keyFor('san-fernando','san-fernando-divisoria-este-borde-bajo','unknown','worn-ashlar');
    const toeKey=keyFor('san-fernando','san-fernando-divisoria-este-borde-bajo','unknown','east-masonry');
    const p=(u,v,r)=>{const x=a.x+(b.x-a.x)*u/length+nx*v,z=a.z+(b.z-a.z)*u/length+nz*v;return[x,heightAt(x,z)+r,z];};
    let blocks=0;
    for(let u=start;u<end-.22;){
     const t=Math.min(end,u+.78+noise(blocks*47+812)*.25),inset=.03+noise(blocks*23+81)*.035;
     const s0=u+.012,s1=t-.012;
     const h=.125+noise(blocks*52+12)*.040,j=(noise(blocks*41+31)-.5)*.045;
     const slots=[[s0,v0+j],[s1,v0],[s1,v1-inset],[s0,v1]];
     const [a0,b0,c0,d0]=slots.map(([u,v])=>p(u,v,-.09));
     const [a1,b1,c1,d1]=slots.map(([u,v])=>p(u,v,h));
     const cap=[],sides=[];
     quad(cap,a1,d1,c1,b1);
     quad(sides,a0,a1,b1,b0);quad(sides,b0,b1,c1,c0);
     quad(sides,c0,c1,d1,d0);quad(sides,d0,d1,a1,a0);
     batch.raw(edgeKey,cap,.72+noise(blocks*73+44)*.17);
     batch.raw(toeKey,sides,.76+noise(blocks*53+64)*.10);
     blocks++;u=t;
    }
    qa.sanFernandoEasternEdging={way:String(source.id),start,end,blocks,minOffset:v0,maxOffset:v1,walkable:false,estimate:true};
   }

  }
  if(accepted){stats.wallWayCount++;if(roman)stats.romanWallWays++;}
 }
 function drapedTriangle(a,b,c,positions,offset,cell,component,depth=0){
  const ab={x:(a.x+b.x)/2,z:(a.z+b.z)/2},ac={x:(a.x+c.x)/2,z:(a.z+c.z)/2},bc={x:(b.x+c.x)/2,z:(b.z+c.z)/2};
  const ya=heightAt(a.x,a.z)+offset,yb=heightAt(b.x,b.z)+offset,yc=heightAt(c.x,c.z)+offset;
  const minClearance=Math.min((ya+yb)/2-heightAt(ab.x,ab.z),(ya+yc)/2-heightAt(ac.x,ac.z),(yb+yc)/2-heightAt(bc.x,bc.z),(ya+yb+yc)/3-heightAt((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3));
  const d=Math.max(Math.hypot(a.x-b.x,a.z-b.z),Math.hypot(a.x-c.x,a.z-c.z),Math.hypot(b.x-c.x,b.z-c.z));
  // Splitting on the sampler's slope changes avoids a short path triangle
  // interpolating below a ridge even though all of its corners are clear.
  if(depth<8&&(d>cell||minClearance<.035)){
   drapedTriangle(a,ab,ac,positions,offset,cell,component,depth+1);drapedTriangle(ab,b,bc,positions,offset,cell,component,depth+1);drapedTriangle(ac,bc,c,positions,offset,cell,component,depth+1);drapedTriangle(ab,bc,ac,positions,offset,cell,component,depth+1);return;
  }
  const signed=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x),order=signed>0?[a,c,b]:[a,b,c];
  for(const p of order){const y=heightAt(p.x,p.z)+offset;positions.push(p.x,y,p.z);if(qa.floorSamples.length<20000)qa.floorSamples.push({x:p.x,y,z:p.z,offset,component});}
 }
 function conformingPolygon(poly,{regionId,component,period='unknown',kind='paving',offset=.10,cell=1.3}={}){
  const px=poly.map(p=>p.x),pz=poly.map(p=>p.z),x0=Math.min(...px),x1=Math.max(...px),z0=Math.min(...pz),z1=Math.max(...pz),key=keyFor(regionId,component,period,kind);
  const boundary=poly.map(p=>new THREE.Vector2(p.x,p.z)),triangles=THREE.ShapeUtils.triangulateShape(boundary,[]);
  // Subdivide each triangle, sampling the *rendered* mesh at every vertex.
  const positions=[];
  for(const t of triangles)drapedTriangle(poly[t[0]],poly[t[1]],poly[t[2]],positions,offset,cell,component);
  batch.raw(key,positions,.97);qa.surfaces.push({component,offset,box:{x0,x1,z0,z1},sampled:true});
 }
 const eastDeparture=almenaraDeparture(almenaraGate,conformingPolygon);
 eastDeparture.draw();
 // Mapped pedestrian tracks are independent of the circuit's camera jumps.
 const cutDosMayoLanding=makeDosMayoLandingCut(project);
 const roads=MAPPED_ROADS.map(r=>EAST_ROUTE_DEFS.find(s=>s.id===r.id)||(data.roads||[]).find(s=>s.id===r.id)||r);
 for(const road of roads){
  const line=road.coordinates.map(c=>project(...c)),width=road.id==='82898197'?2.9:road.id==='733408113'?1.35:road.id==='733215257'?2.4:road.kind==='steps'?1.25:road.surface==='paved'?2.5:2.05;
  const forumLimit=installForum2025Path({road,project,heightAt,conformingPolygon,batch,keyFor,qa,stats});
  for(let k=0;k<Math.min(line.length-1,forumLimit);k++){
   if(replacesDosMayoGravel(road.id,road.coordinates,k))continue;
   const a=line[k],b=line[k+1],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);if(l<.1)continue;const nx=-dz/l,nz=dx/l,n=Math.ceil(l/1.1);
   for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n,ax=a.x+dx*t,az=a.z+dz*t,bx=a.x+dx*u,bz=a.z+dz*u,cx=(ax+bx)/2,cz=(az+bz)/2;
    const polygon=[{x:ax+nx*width/2,z:az+nz*width/2},{x:bx+nx*width/2,z:bz+nz*width/2},{x:bx-nx*width/2,z:bz-nz*width/2},{x:ax-nx*width/2,z:az-nz*width/2}],p=[];
    // Seat just the short existing continuation after the paved landing on
    // the same render mesh as the gravel. Its width and axis do not change.
    const exitLanding=isDosMayoLandingExit(road,k);
    const roadComponent=exitLanding?'dos-mayo-salida-rellano':'caminos';
    for(const piece of outsideGateFloor(polygon).flatMap(p=>eastDeparture.cut(road.id,p)).flatMap(p=>cutDosMayoLanding(road,k,p)))for(let j=1;j<piece.length-1;j++)drapedTriangle(piece[0],piece[j],piece[j+1],p,.095,exitLanding?.18:1.4,roadComponent);
    const roadTint=.92+noise(i+k*13)*.09;
    if(isSanFernandoTrack(road,k))appendSanFernandoTrack({THREE,batch,key:keyFor('san-fernando','caminos','modern',SAN_FERNANDO_TRACK.key),p,a,b,width,tint:roadTint});
    else batch.raw(keyFor(regionAt(cx,cz),roadComponent,'modern','path'),p,roadTint);
    appendSanFernandoRampRim({batch,key:keyFor('san-fernando','san-fernando-rampa-ribete','modern','ramp-panel-grey'),road,k,p,a,b,width});
    if(['180732342','733215256'].includes(road.id)){
     // The 9.5 cm visual clearance keeps tracks above the terrain. Give their
     // edges a shallow gravel shoulder so the surface does not look suspended.
     const sides=[];for(const sign of[-1,1]){
      const a={x:ax+nx*width/2*sign,z:az+nz*width/2*sign},b={x:bx+nx*width/2*sign,z:bz+nz*width/2*sign};
      const side=[[a.x,heightAt(a.x,a.z)-.035,a.z],[b.x,heightAt(b.x,b.z)-.035,b.z],[b.x,heightAt(b.x,b.z)+.095,b.z],[a.x,heightAt(a.x,a.z)+.095,a.z]];
      quad(sides,...(sign>0?side:side.reverse()));
     }batch.raw(keyFor('almenara','east-path-edges','modern','east-earth'),sides,.94);
    }
    qa.routes.push({roadId:road.id,x:cx,z:cz,height:heightAt(cx,cz)+.095,width});stats.routeSegments++;stats.routeLengthM+=l/n;
    if(road.kind==='steps'&&detail==='full'){
     const rise=Math.abs(heightAt(bx,bz)-heightAt(ax,az));if(rise>.14)batch.box(keyFor(regionAt(cx,cz),'escalones','modern','ashlar'),cx,Math.max(heightAt(ax,az),heightAt(bx,bz))+.10,cz,width,.16,.22,-Math.atan2(dz,dx)+Math.PI/2,.94);
    }
   }
  }
 }
 // A portal has a genuine opening through the curtain; no black blocking cube.
 let armasApproachMask=null;
 function portal(g){
  if(g.id==='puerta-san-fernando')return buildRefectorio({batch,keyFor,project,heightAt,gate:g,qa,stats,detail});
  if(g.id==='puerta-almenara')return buildAlmenara({THREE,batch,keyFor,g,heightAt,qa,stats,detail});
  armasApproachMask=buildArmasThreshold({batch,keyFor,gate:g,project,heightAt,qa,stats});
 }
 gates.forEach(portal);
 // Identified surviving forum: north temple, NE curia, W basilica, E tabernae.
 const from=(coordinates)=>coordinates.map(c=>project(...c));
 buildForum({THREE,batch,keyFor,project,heightAt,qa,stats,detail,conformingPolygon,wall,forumLevel:localGround.level});
 // South forum cistern: its long covered footprint remains under the terrace.
 // Dimensions come from Civera 2007; position is aligned to the municipal forum
 // plan and PNOA, with metres of uncertainty. No below-ground spaces are exposed.
 const cisternCenter=project(-.27660,39.67561),cisternYaw=-.15,cc=Math.cos(cisternYaw),cs=Math.sin(cisternYaw),cisternLocal=(x,z)=>({x:cisternCenter.x+x*cc+z*cs,z:cisternCenter.z-x*cs+z*cc});
 const cisternCorners=[cisternLocal(-32.8,-2.07),cisternLocal(32.8,-2.07),cisternLocal(32.8,2.07),cisternLocal(-32.8,2.07)];
 // Only the unoccupied terrace ends are traced; present-day museum roofs above
 // the western part keep priority over this interpretive archaeological footprint.
 const occupied=MAPPED_BUILDINGS.filter(b=>['82897960','cat-3555856YJ3935N_part1-0'].includes(b.id)).map(b=>from(b.coordinates));
 for(let side of[-1,1])for(let x=-32.8;x<32.8;x+=1.5){const a=cisternLocal(x,side*2.07),b=cisternLocal(Math.min(x+1.42,32.8),side*2.07),m={x:(a.x+b.x)/2,z:(a.z+b.z)/2};if(occupied.some(p=>inside(m.x,m.z,p)))continue;wall([a,b],{height:.19,thickness:.33,period:'ancient',component:'cisterna-foro',seed:901,regionId:'armas',gateCuts:false});}
 qa.cistern={id:'cisterna-foro',length:65.6,width:4.14,documentedVaultHeight:3.45,documentedCentralPiers:21,coordinateConfidence:'approximate-plan-alignment',undergroundVisible:false,corners:cisternCorners};
 // No footprint is invented for the northern cistern: its focus is a documented
 // sector, not a claim of a georeferenced excavation position.
 function roofPolygon(poly,height,key,tint=1){
  const shape=poly.map(p=>new THREE.Vector2(p.x,p.z)),triangles=THREE.ShapeUtils.triangulateShape(shape,[]),p=[];
  for(const t of triangles){const a=poly[t[0]],b=poly[t[1]],c=poly[t[2]],signed=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);for(const q of signed>0?[a,c,b]:[a,b,c])p.push(q.x,height,q.z);}
  if(key.endsWith('|visitor-roof'))batchVisitorRoof(THREE,batch,poly,key,p,tint);
  else batch.raw(key,p,tint);
 }

 // IPCE, Inventario de la telegrafía óptica (2012), L2_32: 5.7 x 5.7 m.
 // Current roofless survivor, not the original complete telegraph installation.
 // N/S openings and blind E/W faces follow the inventory. Heights are estimated
 // from present photographs; the southern plinth follows the actual mesh.
 function telegraphTower(){
  const coordinate=[-.281978,39.676237],p=project(...coordinate),half=2.85,thick=.56,bodyHeight=5.8;
  const footprint=telegraphFootprintFrame(batch,p,heightAt);
  const corners=[[-half,-half],[half,-half],[half,half],[-half,half]].map(([x,z])=>({x:p.x+x,z:p.z+z}));
  const base=Math.max(...corners.map(q=>heightAt(q.x,q.z)))+.08,key=keyFor('ciudadela','telegrafo','modern','stone'),brick=keyFor('ciudadela','telegrafo','modern','brick');
  const box=(kind,x,y,z,w,h,d)=>batch.box(kind,p.x+x,base+y,p.z+z,w,h,d,0,.97);
  for(let i=0;i<4;i++){
   const a=corners[i],b=corners[(i+1)%4],positions=[],bottomA=Math.min(footprint.ground(a.x,a.z)-.23,base-.12),bottomB=Math.min(footprint.ground(b.x,b.z)-.23,base-.12);
   if(i===2)appendTelegraphSouthPlinth({batch,key,a,b,loA:bottomA,loB:bottomB,top:base+.05});
   else if(i===1)appendTelegraphEastSkirt({batch,key,a,b,ground:footprint.ground,top:base+.05});
   else{quad(positions,[b.x,bottomB,b.z],[a.x,bottomA,a.z],[a.x,base+.05,a.z],[b.x,base+.05,b.z]);batch.raw(key,positions,.93);}
  }
  const faceStone=keyFor('ciudadela','telegrafo','modern',TELEGRAPH_MASONRY.key);
  for(const side of[-1,1]){
   // East and west faces are solid. The narrow cap is irregular, not crenellated.
   box(faceStone,side*(half-thick/2),bodyHeight/2,0,thick,bodyHeight,5.7);
   const z=side*(half-thick/2),opening=1.02,leg=(5.7-opening)/2;
   for(const sign of[-1,1]){
    if(side===-1&&sign===1)appendTelegraphNorthSight({batch,stone:faceStone,brick,p,base,half,thick,opening,height:bodyHeight});
    else box(faceStone,sign*(opening+leg)/2,bodyHeight/2,z,leg,bodyHeight,thick);
   }
   box(faceStone,0,.075,z,opening,.15,thick);
   box(faceStone,0,(2.24+3.68)/2,z,opening,3.68-2.24,thick);
   // The upper opening is a small square, rather than an invented balcony.
   const upper=.62;
   for(const sign of[-1,1])box(faceStone,sign*(upper+(opening-upper)/2)/2,(3.68+4.40)/2,z,(opening-upper)/2,4.40-3.68,thick);
   box(faceStone,0,(4.40+bodyHeight)/2,z,opening,bodyHeight-4.40,thick);
   for(const [y,w,h]of[[.15,1.02,2.09],[3.68,.62,.72]]){
    for(const sign of[-1,1])box(brick,sign*(w/2+.11),y+h/2,side*(half+.015),.22,h+.22,.07);
    box(brick,0,y+h+.105,side*(half+.018),w+.44,.21,.08);
    box(brick,0,y-.045,side*(half+.025),w+.40,.10,.11);
   }
  }
  // Brick quoins and the band between floors are the tower's identifying fabric.
  appendTelegraphMixedQuoins({batch,brick,stone:key,p,base,half});
 appendTelegraphCordon({batch,brick,p,base,half});
  for(const side of[-1,1]){
   // Surviving rough cap: the missing roof and upper loss remain visible.
   for(let i=0;i<9;i++){
    const d=-2.52+i*.63,h=.06+noise(i+side*37)*.18;
    box(key,d,bodyHeight+h/2,side*(half-thick/2),.64,h,thick);
    box(key,side*(half-thick/2),bodyHeight+h/2,d,thick,h,.64);
   }
  }
  if(detail==='full')appendTelegraphNorthLintel({batch,brick,p,base,half,thick});
  // IPCE L2_32 documents metal closures to both ground-level apertures.
  // Leave their brick jambs and level unchanged; the leaf shape is schematic.
  const gateMetal=keyFor('ciudadela','telegrafo','modern','metal');
  for(const side of [-1,1])batch.box(gateMetal,p.x,base+1.195,p.z+side*(half-.24),1.02,2.09,.042,0,.54);
  // A dark interior floor makes the real apertures read as depth at close range.
  batch.box(keyFor('ciudadela','telegrafo','modern','rubble'),p.x,base+.045,p.z,4.55,.08,4.55,0,.72);
  if(detail==='full')for(const dx of[-1.8,1.8])batch.cylinder(keyFor('ciudadela','telegrafo','modern','metal'),p.x+dx,base+bodyHeight+.75,p.z-1.75,.021,.021,1.5,.76,6);
  footprint.apply();
  qa.features.push({id:'telegrafo',coordinate,width:5.7,depth:5.7,base,bodyHeight,roof:false,openings:['north-door','south-door','north-window','south-window'],blindFaces:['east','west'],orientation:'grid-east edge 18 degrees clockwise (ICV 2025; ICV 2020 cross-check)',source:'ipce-telegrafia',heightConfidence:'photographic-estimate'});
 }
 telegraphTower();
 function pitchedRoof(poly,top,{regionId,component,period,rise=1.15,kind='tile'}={}){
  let longest=0,axis={x:1,z:0};
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],l=Math.hypot(b.x-a.x,b.z-a.z);if(l>longest){longest=l;axis={x:(b.x-a.x)/l,z:(b.z-a.z)/l};}}
  const clockwise=poly.reduce((sum,p,i)=>sum+p.x*poly[(i+1)%poly.length].z-poly[(i+1)%poly.length].x*p.z,0)>0;
  const normal={x:-axis.z,z:axis.x},values=poly.map(p=>p.x*normal.x+p.z*normal.z),v0=Math.min(...values),v1=Math.max(...values),ridge=(v0+v1)/2,span=(v1-v0)/2;
  const v=p=>p.x*normal.x+p.z*normal.z-ridge,roofY=p=>top+rise*Math.max(0,1-Math.abs(v(p))/span);
  function clip(sign){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],va=v(a)*sign,vb=v(b)*sign;if(va>=-.00001)out.push(a);if(va*vb<0){const t=va/(va-vb);out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}}return out;}
  for(const sign of[-1,1]){
   const piece=clip(sign);if(piece.length<3)continue;
   const tris=THREE.ShapeUtils.triangulateShape(piece.map(p=>new THREE.Vector2(p.x,p.z)),[]),positions=[];
   for(const tri of tris){const a=piece[tri[0]],b=piece[tri[1]],c=piece[tri[2]],signed=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);for(const q of signed>0?[a,c,b]:[a,b,c])positions.push(q.x,roofY(q),q.z);}
   batch.raw(keyFor(regionId,component,period,kind),positions,.98);
  }
  // Close gables and short irregular returns along the surveyed perimeter.
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],line=[a];if(v(a)*v(b)<0){const t=v(a)/(v(a)-v(b));line.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}line.push(b);
   for(let j=0;j<line.length-1;j++){const a=line[j],b=line[j+1],positions=[];if(clockwise)quad(positions,[b.x,top,b.z],[a.x,top,a.z],[a.x,roofY(a),a.z],[b.x,roofY(b),b.z]);else quad(positions,[a.x,top,a.z],[b.x,top,b.z],[b.x,roofY(b),b.z],[a.x,roofY(a),a.z]);batch.raw(keyFor(regionId,component,period,'stone'),positions,.93);}
  }
  return {type:'pitched',ridgeHeight:top+rise,axis,source:'foto-ricsol-2022',elevation:'visual-estimate'};
 }
 const buildings=MAPPED_BUILDINGS.map(b=>(data.buildings||[]).find(s=>s.id===b.id)||b);
 for(const building of buildings){
  if(String(building.id)==='180732338'){
   qa.buildings.push({id:building.id,component:'antiquarium',base:museum.floor,top:museum.floor+museum.roofY(museum.depth(museum.length))+.18,eaveHeight:museum.floor+museum.roofY(0),period:'modern',terrainMaximum:museum.floor-.13,roof:{type:'pitched',source:'levante-antiquarium-2022',elevation:'visual-estimate'},polygon:museum.poly});
   stats.mappedBuildings++;continue;
  }
  if(String(building.id)==='733215254'){
   qa.buildings.push(buildRefectorioHouse({THREE,batch,keyFor,project,heightAt,building,detail}));
   stats.mappedBuildings++;continue;
  }
  if(EAST_REPLACED_BUILDING_IDS.has(String(building.id)))continue;
  let poly=from(building.coordinates);if(poly.length>2&&Math.hypot(poly[0].x-poly.at(-1).x,poly[0].z-poly.at(-1).z)<.02)poly=poly.slice(0,-1);
  const center={x:poly.reduce((s,p)=>s+p.x,0)/poly.length,z:poly.reduce((s,p)=>s+p.z,0)/poly.length},regionId=regionAt(center.x,center.z),ruin=building.kind==='ruins',component='edificio-'+building.id;
  if(String(building.id)===MILITARY_MUSEUM_ID){
   const evidence=buildMilitaryMuseumPortico({THREE,batch,keyFor,project,heightAt,poly,regionId,component,detail});
   if(evidence){qa.buildings.push({id:building.id,component,...evidence});stats.mappedBuildings++;continue;}
  }
  if(ruin){wall([...poly,poly[0]],{height:building.id==='733215260'?2.2:1.1,thickness:.8,component,regionId,gateCuts:false,seed:Number(building.id)%217});stats.mappedBuildings++;continue;}
  const period=['1199456167','82897960','cat-3555856YJ3935N_part1-0'].includes(building.id)?'modern':'unknown',h=({'82897960':4.0,'cat-3555856YJ3935N_part1-0':3.7,'1199456167':4.1})[building.id]||clamp(building.surfaceHeightEstimate||building.height||5,3,8),base=Math.max(...poly.map(p=>heightAt(p.x,p.z)))+.08,top=base+h;
  const key=keyFor(regionId,component,period,'stone'),clockwise=poly.reduce((s,p,i)=>s+p.x*poly[(i+1)%poly.length].z-poly[(i+1)%poly.length].x*p.z,0)>0;
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<.05)continue;
   const annexSpec=matchMuseumAnnexWall(building.id,a,b,project);
   if(annexSpec){
    const feature=buildMuseumAnnexWall({batch,keyFor,regionId,component,period,a,b,base,top,clockwise,heightAt,spec:annexSpec});
    (qa.museumAnnexFacades??=[]).push(feature);
    batch.box(keyFor(regionId,component,period,'ashlar'),(a.x+b.x)/2,top-.20,(a.z+b.z)/2,l,.2,.38,-Math.atan2(b.z-a.z,b.x-a.x),.94);
    continue;
   }
   const clerestory=visitorClerestoryEdge(building.id,i,poly),wallTop=clerestory?top-.66:top;
   const positions=[],bottomA=Math.min(base,heightAt(a.x,a.z)-.2),bottomB=Math.min(base,heightAt(b.x,b.z)-.2);
   const visitorWestPart=visitorWestFacadePart(building.id,i,poly),visitorWestKey=kind=>keyFor(regionId,component,period,kind);
   const lowerSouth=visitorWestPart==='quoin-south';
   if(visitorWestPart==='recesses')appendVisitorWestWindows(batch,visitorWestKey,a,b,top,clockwise,bottomA,bottomB,.94+noise(i*19)*.09);
   else if(lowerSouth)appendVisitorSouthWindows(batch,visitorWestKey,a,b,top,wallTop,clockwise,bottomA,bottomB,.94+noise(i*19)*.09);
   else{if(clockwise)quad(positions,[b.x,bottomB,b.z],[a.x,bottomA,a.z],[a.x,wallTop,a.z],[b.x,wallTop,b.z]);else quad(positions,[a.x,bottomA,a.z],[b.x,bottomB,b.z],[b.x,wallTop,b.z],[a.x,wallTop,a.z]);batch.raw(key,positions,.94+noise(i*19)*.09); }
   if(visitorWestPart.startsWith('quoin-'))appendVisitorWestQuoins(batch,visitorWestKey,a,b,top,clockwise,visitorWestPart);
   // A roof edge and modest recesses describe the mapped present building;
   // opening counts and elevations remain explicitly interpretive.
   const yaw=-Math.atan2(b.z-a.z,b.x-a.x),nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;
   if(clerestory)appendVisitorClerestory(batch,kind=>keyFor(regionId,component,period,kind),a,b,top,clockwise,i);
   else batch.box(keyFor(regionId,component,period,'ashlar'),(a.x+b.x)/2,top-.20,(a.z+b.z)/2,l,.2,.38,yaw,.94);
   if(!lowerSouth&&l>7&&h>4&&detail==='full')for(let j=1;j<Math.floor(l/4.7);j++){
    const t=j/Math.floor(l/4.7),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
    for(const side of[-1,1]){
     batch.box(keyFor(regionId,component,period,'glass'),x+nx*.025*side,base+h*.54,z+nz*.025*side,1.05,1.6,.055,yaw,.9);
     batch.box(keyFor(regionId,component,period,'ashlar'),x+nx*.06*side,base+h*.54-.87,z+nz*.06*side,1.2,.12,.18,yaw,.9);
    }
   }
  }
  const pitched=['82897960','cat-3555856YJ3935N_part1-0'].includes(building.id);
  const roof=pitched?pitchedRoof(poly,top,{regionId,component,period,rise:1.55}):{type:'flat',ridgeHeight:top,source:'mapped-current-footprint'};
  if(!pitched){
   const visitorRoof=String(building.id)==='1199456167';
   roofPolygon(poly,top,keyFor(regionId,component,period,visitorRoof?'visitor-roof':'roof'),.95);
   // October 2026 reopening photo: a red panel cover with a thin red fascia.
   // The existing perimeter and roof plane remain undisturbed.
   if(visitorRoof)roof.finishReference='October 2026 reopening photo · approximate red finish and panel direction';
   for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],l=Math.hypot(b.x-a.x,b.z-a.z);batch.box(keyFor(regionId,component,period,visitorRoof?'visitor-fascia':'ashlar'),(a.x+b.x)/2,top+(visitorRoof?-.10:.10),(a.z+b.z)/2,l,.20,.21,-Math.atan2(b.z-a.z,b.x-a.x),.94);}
  }
  qa.buildings.push({id:building.id,component,base,top:roof.ridgeHeight,eaveHeight:top,terrainMaximum:Math.max(...poly.map(p=>heightAt(p.x,p.z))),period,roof,polygon:poly});stats.mappedBuildings++;
 }
 const east=buildCastleEast({THREE,batch,keyFor,project,heightAt,ground:localGround,outline,qa,stats,detail,
  captureArmasAlmenaraStart:end=>{armasAlmenaraJoin.outgoing=end;}});
 // Close only the exterior seam where the Armas wall meets the separate
 // Almenara constructor. Both orthoimages show a continuous turn. Keep the
 // two existing crests and leave the unequal footings untouched below.
 {
  const {incoming:i,outgoing:o}=armasAlmenaraJoin;
  if(i&&o&&Math.hypot(i.q.x-o.q.x,i.q.z-o.q.z)<.02){
   const turn=i.dx*o.dz-i.dz*o.dx,side=turn>0?0:1,foot=Math.max(i.h.base,o.h.base);
   const [i0,it]=i.corners[side],[o0,ot]=o.corners[side];
   const center=[i.q.x,(i.h.top+o.h.top)/2,i.q.z],base=[i.q.x,foot,i.q.z];
   const width=Math.hypot(it[0]-ot[0],it[2]-ot[2]);
   const outside=!inside((center[0]+it[0]+ot[0])/3,(center[2]+it[2]+ot[2])/3,world);
   if(outside&&Math.abs(turn)>.16&&width<1.6&&Math.abs(i.h.top-o.h.top)<.10&&
    Math.abs(i.h.base-o.h.base)<1.20&&Math.min(it[1],ot[1])-foot>1){
    const edge=(a,b)=>{const f=(foot-a[1])/(b[1]-a[1]);return[a[0]+(b[0]-a[0])*f,foot,a[2]+(b[2]-a[2])*f];};
    const ia=edge(i0,it),oa=edge(o0,ot),v=[];
    const cross=(it[0]-center[0])*(ot[2]-center[2])-(it[2]-center[2])*(ot[0]-center[0]);
    if(cross>0){v.push(...center,...ot,...it,...base,...ia,...oa);quad(v,ia,it,ot,oa);}
    else{v.push(...center,...it,...ot,...base,...oa,...ia);quad(v,oa,ot,it,ia);}
    batch.raw(keyFor(i.region,'armas-almenara-junta-186','unknown','stone'),v,(i.tint+o.tint)/2);
    qa.armasAlmenaraJoin={center,base,limits:[it,ot],outerFeet:[ia,oa],sections:[i.h,o.h],triangleCount:v.length/9};
   }
  }
 }
 const westBuild={THREE,batch,keyFor,project,heightAt,ground:localGround,outline,qa,detail};
 buildCiudadela(westBuild);
 buildSanFernando(westBuild);
 buildSantJordiRims(westBuild);
 buildDosMayoStores(westBuild);
 buildDosMayoNorthStair(westBuild);
 buildDosMayoEntrySigns(westBuild);
 buildCiudadelaFosoCurve({...westBuild,heightAt});
 buildDosMayoGravel(westBuild);
 buildEspolonLining(westBuild);
 buildEstudiantesLowerTerrace(westBuild);
 buildEstudiantesWestFlank(westBuild);
 buildConejeraRims(westBuild);
 buildWestRock(westBuild);
 const resources=batch.finish(group,finishes);
 const bindRoadGround=bindDosMayoGravel(group,heightAt),bindNorthGround=bindConejeraRims(group,heightAt);
 const bindGround=heightAt=>{bindRoadGround(heightAt);bindNorthGround(heightAt);};
 for(const exhibit of museum.exhibits.filter(h=>h.face))attachInscription(THREE,group,resources,exhibit.id,exhibit.face.map(museum.point));
 qa.antiquarium={floor:museum.floor,length:museum.length,exhibits:museum.exhibits.map(h=>h.id),cameras:museum.views};
 const forumWalkingRails=new Map(qa.features.filter(f=>f.walkingRails).map(f=>[f.id,f.walkingRails]));
 for(const mesh of group.children)if(mesh.isMesh){const d=mesh.userData;
  if(d.materialKind==='shelter-grey'&&forumWalkingRails.has(d.component))d.walkingRails=forumWalkingRails.get(d.component);
  const westDeck=d.materialKind==='worn-ashlar'&&['san-fernando-muralla-oeste','san-fernando-baluarte-sur'].includes(d.component);
  d.publicWalkingSurface=d.component==='armas-umbral-firme'||westDeck||(d.component==='ciudadela-baluarte'&&d.materialKind==='east-earth')||(d.component==='ciudadela-almacenes'&&d.materialKind==='gallery-ground')||(d.component==='antiquarium'&&d.materialKind==='gallery-floor')||(d.component==='antiquarium-plaza'&&d.materialKind==='forum-gravel')||d.component==='almenara-suelo'&&d.materialKind==='path'||d.component==='foro'&&d.materialKind==='forum-earth'||d.component==='foro-recorrido-2025'&&d.materialKind==='forum-gravel'||(d.component==='almenara-antepuerta-clara'||d.component==='almenara-salida-oriental')&&d.materialKind==='worn-ashlar'||d.component.endsWith('-floor')&&d.materialKind==='east-earth'||d.component==='east-stairs'&&d.materialKind==='worn-ashlar';
 }
 group.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(group),regions=REGION_DEFS.map(region=>{
  const box=new THREE.Box3();for(const child of group.children)if(child.userData.regionId===region.id)box.union(child.geometry.boundingBox);
  const p=project(...region.coordinates);return{id:region.id,label:region.label,coordinate:region.coordinates,period:'unknown',planConfidence:'visitor segmentation of current mapped structures; no newly surveyed polygon',bounds:box,center:new THREE.Vector3(p.x,heightAt(p.x,p.z),p.z)};
 });
 const focuses={},sourceStops=new Map((visitData?.stops||[]).map(stop=>[stop.id,stop]));
 const componentFor={acceso:['acceso'],'puerta-almenara':['puerta-almenara','almenara-suelo'],'puerta-san-fernando':['puerta-san-fernando','refectorio-lienzo','refectorio-puerta-norte'],'torre-moneda':['torre-moneda','refectorio-lienzo'],foro:['foro','templo','curia','basilica','tabernae'],templo:['templo'],curia:['curia'],basilica:['basilica'],'cisterna-foro':['cisterna-foro'],'cisterna-norte':['templo'],inscripcion:['foro'],antiquarium:['antiquarium']};
 for(const id of antiquariumViews)componentFor[id]=id==='antiquarium'?['antiquarium','antiquarium-plaza']:['antiquarium-coleccion','antiquarium'];
 for(const stop of EAST_STOPS)componentFor[stop.id]=stop.featureIds.flatMap(id=>[id,id+'-floor']);
 for(const[id,label,regionId,coordinates,radius]of DEFAULT_STOPS){
  const source=sourceStops.get(id),coord=source?.coordinate||source?.coordinates||coordinates,p=project(...coord),target=new THREE.Vector3(p.x,heightAt(p.x,p.z)+2.2,p.z);
  let focusBounds=new THREE.Box3();
  if(id==='conjunto')focusBounds.copy(bounds);
  else if(REGION_DEFS.some(r=>r.id===id))focusBounds.copy(regions.find(r=>r.id===id).bounds);
  else for(const child of group.children)if(componentFor[id]?.includes(child.userData.component))focusBounds.union(child.geometry.boundingBox);
  if(focusBounds.isEmpty()||['cisterna-norte','inscripcion'].includes(id))focusBounds.setFromCenterAndSize(target,new THREE.Vector3(radius*2,10,radius*2));
  // A documented point stays the target; the overview instead centers all fabric.
  if(id==='conjunto')focusBounds.getCenter(target);
  if(id==='puerta-almenara')target.y=almenaraGate.base+4.2;
  const size=focusBounds.getSize(new THREE.Vector3()),distance=id==='conjunto'?1250:Math.max(radius*2.05,Math.max(size.x,size.z)*1.85,42);
  const direction=id==='puerta-almenara'||id==='puerta-san-fernando'?new THREE.Vector3(-.78,.62,.25):id==='basilica'?new THREE.Vector3(-.49,.88,.58):new THREE.Vector3(.23,.82,.70);
  direction.normalize();const offset=direction.clone().multiplyScalar(distance).toArray(),closeOffset=direction.clone().multiplyScalar(Math.max(20,distance*.57)).toArray();
  if(id==='acceso')frameArmasThreshold({project,heightAt,gate:qa.portals.find(g=>g.id===id),target,offset,near:closeOffset});
  if(id==='foro'){offset.splice(0,3,-50,62,-60);closeOffset.splice(0,3,-26,26,-34);}
  if(id==='puerta-almenara'){offset.splice(0,3,-24,7.5,8);closeOffset.splice(0,3,-15,1.4,4.5);}

  // Clamp both camera heights to the supplied mesh for every preset.
  for(const v of[offset,closeOffset])v[1]=Math.max(v[1],heightAt(target.x+v[0],target.z+v[2])+4-target.y);
  const eastCamera=applyEastCamera({id,target,offset,closeOffset,heightAt,project,eastQA:qa.east});
  const westernCamera=westView(id,target,offset,closeOffset,focusBounds,project,heightAt,qa.ciudadela);
  const sectorView=id==='puerta-san-fernando'||id==='torre-moneda';
  let sectorNear;
  if(sectorView){
   const tower=id==='torre-moneda';
   if(tower)target.set(p.x,qa.refectorio.towerY-2.0,p.z);
   else {
    const yard=project(-.27829,39.675745);
    target.set(yard.x,heightAt(yard.x,yard.z)+1.8,yard.z);
   }
   const closePoint=tower?p:project(...gateSpecs[2].coordinate);
   sectorNear=new THREE.Vector3(closePoint.x,tower?qa.refectorio.towerY-2.0:qa.refectorio.gateBase+3.35,closePoint.z);
   offset.splice(0,3,...(tower?[-26,16,-31]:[10,43,-65]));
   closeOffset.splice(0,3,...(tower?[-18,-.6,-7]:[-20,.45,-2.9]));
   for(const [vector,tgt] of [[offset,target],[closeOffset,sectorNear]])vector[1]=Math.max(vector[1],heightAt(tgt.x+vector[0],tgt.z+vector[2])+1.65-tgt.y);
  }
  const galleryView=museum.views[id];
  if(galleryView){
   target.fromArray(galleryView.target);
   for(const [out,eye] of [[offset,galleryView.eye],[closeOffset,galleryView.near]])out.splice(0,3,...eye.map((n,i)=>n-(out===closeOffset&&galleryView.nearTarget?galleryView.nearTarget:galleryView.target)[i]));
  }
  focuses[id]={id,label:source?.title||source?.label||label,regionId,coordinates:coord,target,offset,closeOffset,bounds:focusBounds,sourceConfidence:source?.coordinateConfidence||'approximate documented sector',components:componentFor[id]||[],kind:REGION_DEFS.some(r=>r.id===id)?'precinct':id==='conjunto'?'overview':'feature',...eastCamera,...westernCamera,...(id==='acceso'?{fitBounds:false,closeScale:false,fov:49}:{}),...(id==='conejera'?coneJeraClose({T:THREE,project,heightAt,target,offset:closeOffset}):{}),...(sectorView?{fitBounds:false,closeScale:false,closeTarget:sectorNear,markerTarget:sectorNear,fov:51}:{}),...(galleryView?{fitBounds:false,closeScale:false,interiorView:galleryView.interior,requiresSection:false,closeTarget:galleryView.nearTarget&&new THREE.Vector3(...galleryView.nearTarget),fov:galleryView.fov}:{})};
 }
 // Subtle ground ring marks the selected *visit point*; it does not pretend to
 // outline an excavation for which no georeferenced plan exists.
 const markerGeometry=new THREE.BufferGeometry(),markerMaterial=new THREE.LineBasicMaterial({color:'#91d5ca',transparent:true,opacity:.95,depthTest:true}),marker=new THREE.Line(markerGeometry,markerMaterial);marker.name='Parada seleccionada del castillo';marker.visible=false;marker.renderOrder=3;marker.userData.selectionHelper=true;group.add(marker);
 let selected=null,readingMode='materials';
 function applyMaterials(){
  const focus=selected?focuses[selected]:null;
  for(const mesh of group.children){if(!mesh.isMesh||!mesh.userData.castleFabric)continue;const d=mesh.userData,m=mesh.material;
   const nextMap=readingMode==='periods'?null:d.baseMap;if(m.map!==nextMap){m.map=nextMap;m.needsUpdate=true;}
   if(d.materialKind===MONEDA_PLINTH.key)m.bumpMap=nextMap;
   m.color.copy(d.baseColor);
   if(readingMode==='periods')m.color.set(PERIOD_COLORS[d.period]||PERIOD_COLORS.unknown);
   const match=focus&&(focus.kind==='overview'||focus.kind==='precinct'&&d.regionId===focus.regionId||focus.components.includes(d.component));
   if(d.materialKind.startsWith('armas-gate-')||d.materialKind==='conejera-recess'){m.emissive.set('#000000');m.emissiveIntensity=0;}
   else if(d.materialKind==='lamp-glaze'){m.emissive.set('#fff5e8');m.emissiveIntensity=.65;}
   else if(d.materialKind==='vault-plaster'||d.materialKind==='vault-floor'){m.emissive.set('#000000');m.emissiveIntensity=0;}
   else if(d.materialKind==='gallery-floor'&&readingMode==='materials'){m.emissive.set(match?'#505051':'#000000');m.emissiveIntensity=match?.07:0;}
   else {m.emissive.set(match?'#3e776b':'#000000');m.emissiveIntensity=match?.16:0;}
  }
 }
 function selectFocus(id){
  selected=id&&focuses[id]?id:null;applyMaterials();marker.visible=!!selected&&selected!=='conjunto'&&selected!=='acceso'&&!focuses[selected]?.interiorView;
  if(marker.visible){const f=focuses[selected],p=f.markerTarget||f.target,r=f.kind==='precinct'?8.2:3.8,positions=[];for(let i=0;i<=80;i++){const a=i*TAU/80,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;positions.push(x,heightAt(x,z)+.23,z);}markerGeometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));markerGeometry.computeBoundingSphere();}
  return selected?focuses[selected]:null;
 }
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';applyMaterials();return readingMode;}
 stats.triangles=0;stats.meshes=0;group.traverse(o=>{if(o.isMesh){stats.meshes++;stats.triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 group.userData={id:'castle',label:'Castillo de Sagunto',interpretation:true,cartographicOutline:true,currentMasks:armasApproachMask?[...east.currentMasks,armasApproachMask]:east.currentMasks,vegetationExclusions:[centralBounds.map(c=>project(...c)),...east.vegetationExclusions,...WEST_MAP_EXCLUSIONS.map(poly=>poly.map(c=>project(...c)))],visit:{focuses,regions,bounds,stats,bindGround,bindRoadGround,selectFocus,setReadingMode,getState:()=>({selected,readingMode}),qa,plan:{east:east.qa}},ownedResources:{materials:resources.materials,textures:resources.textures},metadata:{plan:'Mapped present-day footprints and walls; eastern crujias, interior remains, Daoiz chamber and descending Tres Castellets curtain registered to OSM/PNOA',fabric:'Surviving temple foundations distinguished from restitutions; three curia steps and fragment groups; thin Almenara facade with chamber, rear arch and physical openings; eastern roofless crujias with physical doorways, two-level northern wall walk and longitudinal stair; joined round tower with blocked exterior arch; low hollow Daoiz machine-gun position; mapped descending Tres Castellets wall and existing portillos; differentiated interior remains',west:'San Fernando west curtain, postern and access ramp; Ciudadela ditch, curved bastion, visible magazines, ruined rooms and optical tower. Ground derived from ICV 2015 LiDAR MDT01.',elevations:'Wall elevations approximate from photographs; footprints mapped; telegraph width 5.7 m from IPCE inventory; no complete historical reconstruction',cisternaNorte:'Sector focus only; no invented footprint',selection:'Camera itinerary; not a walking accessibility route'}};
 return group;
}
