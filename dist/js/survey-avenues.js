// Reviewed placements are in municipal metres. Preserve the compressed plans
// and their raw identifiers, and apply the same decisions to both renderers.
const puerto=[
  // Historical inferred objects in the Puerto recovery bundle.
  {tile:'51_8',count:64,kind:'palm',record:[16,9114,5505,572]},
  {tile:'50_7',count:46,kind:'bench',record:[3,11640,12578,-999]},
  {tile:'50_7',count:46,kind:'basket',record:[1,11490,12473,572]},
  // Llorente 152, Llibertat 18 and Llibertat 37. The last arm belongs on
  // the opposite facade. Coordinates and drop use the modeled wall and eave.
  {tile:'52_7',count:44,kind:'light-arm',record:[9,1934,7761,2117],
    receiver:[833880,1073,119850,13.16,19.46,0,89,1,0]},
  {tile:'52_8',count:52,kind:'light-arm',record:[9,13742,14041,-991],
    receiver:[845799,878,141954,13.16,19.46,0,89,1,0]},
  {tile:'52_8',count:52,kind:'light-arm',record:[9,9431,11211,-1000],
    receiver:[841487,890,139123,13.16,19.46,0,89,1,0],
    move:{x:8416.28,z:1386.40,a:2.139,mountDrop:.76},
    destination:[841572,800,138728,13.16,19.46,0,89,1,0]}
];
const same=(r,a)=>Array.isArray(r)&&r.length===a.length&&r.every((x,j)=>x===a[j]);
const once=(rows,a)=>rows.filter(r=>same(r,a)).length===1;
const camiAnchors=[[17,9474,2271,286],[17,10357,2531,286],[17,11240,2790,286],[17,12122,3049,286]];
const camiPalms=[[3439.17,-781.56,14.93],[3445.78,-779.34,16.61]];
const trees=new Set(['palm','small','plane','pine','citrus','islandTree','parasolTree']);

export function surveyFixtures(plan,region,key,i,j,projectUtm,inside){
  const raw=plan.tiles[key][1],result=[],size=plan.step;
  const stock=plan.schema===1&&size===160&&key===i+'_'+j;
  const changes=stock&&region==='puerto'?puerto.filter(p=>p.tile===key&&p.count===raw.length&&
    plan.items[p.record[0]]===p.kind&&once(raw,p.record)):null;
  function insert(item){
    const p=projectUtm(item.x,item.z);
    if(!inside||inside(p.x,p.z))result.push({...item,px:p.x,pz:p.z});
  }
  for(const record of raw){
    const [type,ux,uz,a]=record;
    const change=changes?.find(p=>same(record,p.record));
    if(change&&!change.move)continue;
    insert({kind:plan.items[type],x:i*size+ux/100,z:j*size+uz/100,a:a*.001,...change?.move});
  }
  // Camí Reial, 2022–25. The two inferred centres sit inside this tile.
  // Check all source plants before clipping the result to the Atlas viewport.
  if(stock&&region==='sagunto'&&key==='21_-5'&&raw.length===147&&plan.items[17]==='palm'&&
     camiAnchors.every(a=>once(raw,a))&&camiPalms.every(([x,z])=>
       raw.every(([t,u,v])=>!trees.has(plan.items[t])||Math.hypot(i*size+u/100-x,j*size+v/100-z)>=2.5))){
    for(const [x,z,heightM] of camiPalms)insert({kind:'palm',x,z,a:.286,heightM});
  }
  return result;
}

export function surveyLights(data){
  const {version,rows,counts}=data;
  if(version!==2||rows?.length!==7123||counts?.['avenue-puerto']!==786)return data;
  // All three tests refer to the unmodified inventory, including the full
  // nine-field source tuple. Another lamp shares the Llibertat 18 abscissa.
  const changes=puerto.filter(p=>p.receiver&&once(rows,p.receiver)&&
    (!p.destination||!rows.some(r=>same(r,p.destination))));
  if(!changes.length)return data;
  const output=[];
  for(const row of rows){
    const change=changes.find(p=>same(row,p.receiver));
    if(!change)output.push(row);
    else if(change.destination)output.push(change.destination.slice());
  }
  return {...data,rows:output,counts:{...counts,'avenue-puerto':786+output.length-rows.length}};
}
