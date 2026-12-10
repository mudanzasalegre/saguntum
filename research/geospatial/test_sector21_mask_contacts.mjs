import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isSector21MeasuredContact} from '../../dist/js/sagunto-sector21-mask-contacts.js';
const buildings=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url))).buildings;
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const get=id=>buildings.find(b=>b.id===id).coordinates.slice(0,-1).map(ll=>project(...ll));
for(const [part,mask] of [
 ['cat-3458208YJ3935G_part3-0','cat-3458211YJ3935G_part2-0'],
 ['cat-3461608YJ3936A_part2-0','cat-3461607YJ3936A_part2-0'],
 ['cat-3458208YJ3935G_part2-0','cat-3458219YJ3935G_part2-0'],
 ['cat-3458209YJ3935G_part1-0','cat-3458211YJ3935G_part1-0'],
 ['cat-3458209YJ3935G_part2-0','cat-3458211YJ3935G_part1-0'],
 ['cat-3560722YJ3935H_part1-0','cat-3560703YJ3936B_part1-0'],
 ['cat-3560722YJ3935H_part2-0','cat-3560703YJ3936B_part1-0'],
 ['cat-3559815YJ3935H_part2-0','cat-3559814YJ3935H_part2-0'],
 ['cat-3559815YJ3935H_part3-0','cat-3559816YJ3935H_part1-0'],
 ['cat-3558517YJ3935H_part3-0','cat-3558516YJ3935H_part3-0'],
 ['cat-3558505YJ3935H_part1-0','cat-3558510YJ3935H_part1-0'],
 ['cat-3557605YJ3935H_part1-0','cat-3557606YJ3935F_part1-0'],
 ['cat-3557605YJ3935H_part1-0','cat-3557606YJ3935F_part2-0'],
 ['cat-3557605YJ3935H_part1-0','cat-3557602YJ3935F_part2-0'],
 ['cat-3557605YJ3935H_part1-0','cat-3557602YJ3935F_part3-0'],
 ['cat-3557605YJ3935H_part1-0','cat-3557603YJ3935H_part1-0'],
 ['cat-3557607YJ3935F_part1-0','cat-3557606YJ3935F_part1-0'],
 ['cat-3560505YJ3936B_part2-0','cat-3560504YJ3936B_part3-0'],
 ['cat-3560505YJ3936B_part3-0','cat-3560504YJ3936B_part5-0'],
 ['cat-3560505YJ3936B_part4-0','cat-3560501YJ3936B_part3-0'],
 ['cat-3560505YJ3936B_part4-0','cat-3560504YJ3936B_part1-0'],
 ['cat-3560505YJ3936B_part4-0','cat-3560504YJ3936B_part3-0'],
 ['cat-3560505YJ3936B_part4-0','cat-3560504YJ3936B_part5-0'],
 ['cat-3457308YJ3935G_part2-0','cat-3457309YJ3935E_part2-0'],
 ['cat-3457308YJ3935G_part2-0','cat-3457309YJ3935E_part3-0'],
 ['cat-3458801YJ3935G_part2-0','cat-3458809YJ3935G_part2-0'],
 ['cat-3458801YJ3935G_part2-0','cat-3458802YJ3935G_part2-0'],
 ['cat-3458801YJ3935G_part2-0','cat-3458802YJ3935G_part3-0'],
 ['cat-3358401YJ3935G_part2-0','cat-3358420YJ3935G_part2-0'],
 ['cat-3458301YJ3935G_part1-0','cat-3458306YJ3935G_part1-0'],
 ['cat-3457905YJ3935G_part1-0','cat-3457905YJ3935G_part2-0'],
 ['cat-3457302YJ3935N_part3-0','cat-3457303YJ3935G_part3-0'],
 ['cat-3559808YJ3935H_part1-0','cat-3559805YJ3935H_part3-0'],
 ['cat-3559808YJ3935H_part1-0','cat-3559805YJ3935H_part6-0'],
 ['cat-3661313YJ3936B_part2-0','cat-3661312YJ3936B_part8-0'],
 ['cat-3661313YJ3936B_part3-0','cat-3661312YJ3936B_part8-0'],
 ['cat-3460807YJ3936A_part3-0','cat-3460808YJ3936A_part1-0'],
 ['cat-3460807YJ3936A_part3-0','cat-3460808YJ3936A_part2-0'],
 ['cat-3460807YJ3936A_part3-0','cat-3460808YJ3936A_part3-0'],
 ['cat-3358415YJ3935G_part2-0','cat-3358416YJ3935G_part1-0'],
 ['cat-3559806YJ3935H_part1-0','cat-3559805YJ3935H_part3-0'],
 ['cat-3558711YJ3935H_part4-0','cat-3558711YJ3935H_part1-0'],
 ['cat-3558711YJ3935H_part4-0','cat-3558702YJ3935H_part1-0'],
 ['cat-3558711YJ3935H_part4-0','cat-3558701YJ3935H_part1-0'],
 ['cat-3558711YJ3935H_part4-0','cat-3558701YJ3935H_part2-0'],
 ['cat-3560723YJ3936B_part3-0','1069373969'],
 ['cat-3560723YJ3936B_part3-0','cat-3560703YJ3936B_part1-0'],
 ['cat-3560723YJ3936B_part3-0','cat-3560724YJ3936S_part1-0'],
 ['cat-3560723YJ3936B_part3-0','cat-3560724YJ3936S_part2-0'],
 ['cat-3258720YJ3935G_part2-0','cat-3258723YJ3935G_part2-0'],
 ['cat-3258716YJ3935G_part1-0','cat-3258712YJ3935G_part1-0'],
 ['cat-3258720YJ3935G_part3-0','cat-3258721YJ3935G_part1-0'],
 ['cat-3258720YJ3935G_part3-0','cat-3258722YJ3935G_part2-0'],
 ['cat-3458301YJ3935G_part2-0','cat-3458306YJ3935G_part1-0'],
 ['cat-3459234YJ3935G_part3-0','cat-3459233YJ3935G_part1-0'],
 ['cat-3457102YJ3935E_part1-0','cat-3457103YJ3935E_part2-0']
]){
 test(part+' accepts the exact contact with '+mask,()=>{
  const a=get(part),b=get(mask),shift=(points)=>points.map((p,i)=>({...p,x:p.x+(i===0?.01:0)}));
  assert.equal(isSector21MeasuredContact(part,a,b,project),true);
  assert.equal(isSector21MeasuredContact(part,a,[...b,b[0]],project),true);
  assert.equal(isSector21MeasuredContact(part,a,[b[1],b[0],...b.slice(2)],project),false);
  assert.equal(isSector21MeasuredContact(part,shift(a),b,project),false);
  assert.equal(isSector21MeasuredContact(part,a,shift(b),project),false);
  assert.equal(isSector21MeasuredContact('other',a,b,project),false);
  assert.equal(isSector21MeasuredContact(part,a,b.slice(1),project),false);
 });
}
test('Castell back roofs cannot cross-match Enjou masks or enable the specialized street front',()=>{
  const a='cat-3559815YJ3935H_part2-0', b='cat-3559815YJ3935H_part3-0';
  const m='cat-3559814YJ3935H_part2-0', n='cat-3559816YJ3935H_part1-0';
  assert.equal(isSector21MeasuredContact(a,get(a),get(n),project),false);
  assert.equal(isSector21MeasuredContact(b,get(b),get(m),project),false);
  const front='cat-3559815YJ3935H_part1-0';
  assert.equal(isSector21MeasuredContact(front,get(front),get(m),project),false);
});
test('Abylix roof repair does not open the adjacent narrow strip or street body',()=>{
  const mask=get('cat-3558516YJ3935H_part3-0');
  for(const id of ['cat-3558517YJ3935H_part1-0','cat-3558517YJ3935H_part2-0']){
    assert.equal(isSector21MeasuredContact(id,get(id),mask,project),false);
  }
  const id='cat-3558517YJ3935H_part3-0';
  assert.equal(isSector21MeasuredContact(id,get(id),get('cat-3558516YJ3935H_part2-0'),project),false);
});
test('Abylix 8 restoration matches only its exact street body and southern mask',()=>{
  const mask=get('cat-3558510YJ3935H_part1-0');
  for(const id of ['cat-3558510YJ3935H_part1-0','cat-3558505YJ3935H_part2-0']){
    assert.equal(isSector21MeasuredContact(id,get(id),mask,project),false);
  }
  const id='cat-3558505YJ3935H_part1-0';
  assert.equal(isSector21MeasuredContact(id,get(id),get('cat-3558510YJ3935H_part2-0'),project),false);
});
test('Isabel Cuello contacts do not accept another listed part or a new adjacent mask',()=>{
  const north='cat-3557605YJ3935H_part1-0', south='cat-3557607YJ3935F_part1-0';
  const far="cat-3557607YJ3935F_part2-0";
  assert.equal(isSector21MeasuredContact(north,get(north),get(far),project),false);
  assert.equal(isSector21MeasuredContact(south,get(south),get(far),project),false);
  assert.equal(isSector21MeasuredContact(north,get(south),get(far),project),false);
  const neighbor='cat-3557605YJ3935H_part2-0';
  assert.equal(isSector21MeasuredContact(neighbor,get(neighbor),get(far),project),false);
});
test('Salt massing does not replace the two low bodies or cross-match contours',()=>{
  const north='cat-3560505YJ3936B_part2-0', south='cat-3560505YJ3936B_part4-0';
  const relevant='cat-3560501YJ3936B_part3-0', unrelated='cat-3560504YJ3936B_part2-0';
  assert.equal(isSector21MeasuredContact(north,get(north),get(relevant),project),false);
  assert.equal(isSector21MeasuredContact(south,get(south),get(unrelated),project),false);
  assert.equal(isSector21MeasuredContact(south,get(north),get(relevant),project),false);
  for(const low of ['cat-3560505YJ3936B_part1-0','cat-3560505YJ3936B_part5-0']){
    assert.equal(isSector21MeasuredContact(low,get(low),get(relevant),project),false);
  }
});
test('Escola and Ramos contacts preserve neighboring and lower bodies',()=>{
  const escola='cat-3457308YJ3935G_part2-0', ramos='cat-3458801YJ3935G_part2-0';
  const escolaMask='cat-3457309YJ3935E_part3-0', ramosMask='cat-3458809YJ3935G_part2-0';
  assert.equal(isSector21MeasuredContact(escola,get(escola),get(ramosMask),project),false);
  assert.equal(isSector21MeasuredContact(ramos,get(ramos),get(escolaMask),project),false);
  assert.equal(isSector21MeasuredContact(ramos,get(escola),get(ramosMask),project),false);
  for(const id of ['cat-3457308YJ3935G_part1-0','cat-3457308YJ3935G_part3-0','cat-3458801YJ3935G_part1-0','cat-3458801YJ3935G_part3-0']){
    assert.equal(isSector21MeasuredContact(id,get(id),get(ramosMask),project),false);
  }
});
test('C4 street bodies do not share their exception with an unreviewed roof',()=>{
 const armengol='cat-3358401YJ3935G_part2-0', corner='cat-3458301YJ3935G_part1-0';
 const calvari='cat-3358420YJ3935G_part2-0', santaMaria='cat-3458306YJ3935G_part1-0';
 assert.equal(isSector21MeasuredContact(armengol,get(armengol),get(santaMaria),project),false);
 assert.equal(isSector21MeasuredContact(corner,get(corner),get(calvari),project),false);
 for(const id of ['cat-3358401YJ3935G_part1-0','cat-3358401YJ3935G_part3-0','cat-3458302YJ3935G_part2-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(calvari),project),false);
  assert.equal(isSector21MeasuredContact(id,get(id),get(santaMaria),project),false);
 }
 assert.equal(isSector21MeasuredContact(corner,get(corner),get('cat-3458306YJ3935G_part2-0'),project),false);
 assert.equal(isSector21MeasuredContact(corner,get(santaMaria),get(santaMaria),project),false);
 assert.equal(isSector21MeasuredContact(corner,get('cat-3458301YJ3935G_part2-0'),get(santaMaria),project),false);
});
test('Rams, Escola and En Jou corrections preserve the existing heritage bodies',()=>{
 const rams='cat-3457905YJ3935G_part1-0', low='cat-3457905YJ3935G_part2-0';
 const escola='cat-3457302YJ3935N_part3-0', escolaMask='cat-3457303YJ3935G_part3-0';
 const enjou='cat-3559808YJ3935H_part1-0', plaza3='cat-3559805YJ3935H_part3-0', plaza6='cat-3559805YJ3935H_part6-0';
 for(const [part,own] of [[rams,[low]],[escola,[escolaMask]],[enjou,[plaza3,plaza6]]]){
  for(const other of [low,escolaMask,plaza3,plaza6].filter(id=>!own.includes(id))){
   assert.equal(isSector21MeasuredContact(part,get(part),get(other),project),false);
  }
  for(const protectedId of own){
   assert.equal(isSector21MeasuredContact(protectedId,get(protectedId),get(part),project),false);
   assert.equal(isSector21MeasuredContact(part,get(protectedId),get(protectedId),project),false);
  }
 }
 for(const existing of ['cat-3457302YJ3935N_part1-0','cat-3457302YJ3935N_part2-0','cat-3559813YJ3935H_part3-0']){
  assert.equal(isSector21MeasuredContact(existing,get(existing),get(escolaMask),project),false);
  assert.equal(isSector21MeasuredContact(existing,get(existing),get(plaza3),project),false);
 }
});
test('Bru i Vidal and Teruel restore only the registered parts',()=>{
 const bru='cat-3661313YJ3936B_part3-0', mask='cat-3661312YJ3936B_part8-0';
 const teruel='cat-3460807YJ3936A_part3-0', neighbor='cat-3460808YJ3936A_part1-0';
 for(const id of ['cat-3661313YJ3936B_part1-0','cat-3661313YJ3936B_part4-0','cat-3661314YJ3936B_part1-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(mask),project),false);
 }
 assert.equal(isSector21MeasuredContact(bru,get(bru),get(neighbor),project),false);
 assert.equal(isSector21MeasuredContact(teruel,get(teruel),get(mask),project),false);
 for(const id of ['cat-3460807YJ3936A_part1-0','cat-3460807YJ3936A_part2-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(neighbor),project),false);
 }
});
test('Bru i Vidal remains one uncut Simulador body across the sector 21/22 seam',()=>{
 const b=id=>JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/'+id+'.json',import.meta.url))).buildings;
 const west=b('6_-2'),east=b('7_-2'), id='cat-3661313YJ3936B_part3-0';
 const single=west.filter(x=>x.id===id);
 assert.equal(single.length,1);
 assert.equal(east.filter(x=>x.id===id).length,0);
 const ring=single[0].rings[0].map(([x])=>x);
 assert.ok(Math.min(...ring)<3500&&Math.max(...ring)>3500);
 assert.equal(west.filter(x=>x.id==='cat-3661313YJ3936B_part4-0').length,0);
 assert.equal(east.filter(x=>x.id==='cat-3661313YJ3936B_part4-0').length,1);
 assert.equal(east.filter(x=>x.id==='cat-3661314YJ3936B_part1-0').length,1);
});
test('Three scoped recoveries leave the neighboring courtyard and Camí Reial alone',()=>{
 const amalia='cat-3358415YJ3935G_part2-0', amaliaMask='cat-3358416YJ3935G_part1-0';
 const major='cat-3559806YJ3935H_part1-0', majorMask='cat-3559805YJ3935H_part3-0';
 const e4='cat-3558711YJ3935H_part4-0', e4Mask='cat-3558711YJ3935H_part1-0';
 assert.equal(isSector21MeasuredContact(amalia,get(amalia),get(majorMask),project),false);
 assert.equal(isSector21MeasuredContact(major,get(major),get(e4Mask),project),false);
 assert.equal(isSector21MeasuredContact(e4,get(e4),get(amaliaMask),project),false);
 for(const id of ['cat-3558711YJ3935H_part1-0','cat-3558711YJ3935H_part2-0','cat-3558711YJ3935H_part3-0','cat-3558711YJ3935H_part5-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(e4Mask),project),false);
 }
 const cami='cat-3659202YJ3935H_part2-0', beside='cat-3659201YJ3935H_part4-0';
 assert.equal(isSector21MeasuredContact(cami,get(cami),get(beside),project),false);
 assert.equal(isSector21MeasuredContact('845070321',get('845070321'),get(beside),project),false);
});
test('Camí Reial and Travessa keep their adjacent parts and Glorieta footprints',()=>{
 const cami='cat-3560723YJ3936B_part3-0', low='cat-3258720YJ3935G_part2-0', westMask='cat-3258723YJ3935G_part2-0';
 const specialty='1069373969', nextDoor='cat-3560724YJ3936S_part1-0';
 assert.equal(isSector21MeasuredContact(cami,get(cami),get(westMask),project),false);
 assert.equal(isSector21MeasuredContact(low,get(low),get(specialty),project),false);
 assert.equal(isSector21MeasuredContact(low,get(low),get(nextDoor),project),false);
 for(const id of ['cat-3560723YJ3936B_part1-0','cat-3560723YJ3936B_part2-0','cat-3560723YJ3936B_part4-0']){
  assert.equal(isSector21MeasuredContact(id,get(cami),get(specialty),project),false);
 }
 for(const id of ['cat-3258720YJ3935G_part1-0','cat-3258720YJ3935G_part3-0','cat-3258720YJ3935G_part4-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(westMask),project),false);
 }
});
test('Western inner roofs preserve the recessed parcels and Santa Maria context',()=>{
 const b4='cat-3258716YJ3935G_part1-0', low='cat-3258720YJ3935G_part3-0', east='cat-3458301YJ3935G_part2-0';
 const ramon='cat-3258712YJ3935G_part1-0', travessa='cat-3258721YJ3935G_part1-0', church='cat-3458306YJ3935G_part1-0';
 assert.equal(isSector21MeasuredContact(b4,get(b4),get(church),project),false);
 assert.equal(isSector21MeasuredContact(low,get(low),get(ramon),project),false);
 assert.equal(isSector21MeasuredContact(east,get(east),get(travessa),project),false);
 for(const id of ['cat-3258717YJ3935G_part2-0','cat-3258719YJ3935G_part2-0','cat-3458303YJ3935G_part1-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(church),project),false);
  assert.equal(isSector21MeasuredContact(id,get(id),get(ramon),project),false);
 }
});

test('Capellà Pallarés cannot unmask adjacent courtyard or nearby candidates',()=>{
 const capella='cat-3459234YJ3935G_part3-0', cavallers='cat-3459233YJ3935G_part1-0';
 for(const id of ['cat-3459230YJ3935G_part1-0','cat-3459234YJ3935G_part1-0','cat-3459234YJ3935G_part2-0','cat-3459234YJ3935G_part4-0','733325336']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(cavallers),project),false);
 }
 for(const other of ['cat-3459228YJ3935G_part4-0','cat-3459230YJ3935G_part1-0','733325336']){
  assert.equal(isSector21MeasuredContact(capella,get(capella),get(other),project),false);
 }
 assert.equal(isSector21MeasuredContact('cat-3459227YJ3935G_part1-0',get('cat-3459227YJ3935G_part1-0'),get('cat-3459228YJ3935G_part4-0'),project),false);
});

test('Escola 28 admits two documented parts, not the nearby unidentified bodies',()=>{
 const low='cat-3457102YJ3935E_part1-0', high='cat-3457102YJ3935E_part2-0', mask='cat-3457103YJ3935E_part2-0';
 for(const id of [low,high]){
  assert.equal(isSector21MeasuredContact(id,get(id),get(mask),project),true);
  assert.equal(isSector21MeasuredContact(id,get(id),get(low===id?high:low),project),false);
 }
 for(const id of ['cat-3458801YJ3935G_part3-0','cat-3657301YJ3935H_part2-0']){
  assert.equal(isSector21MeasuredContact(id,get(id),get(mask),project),false);
 }
 assert.equal(isSector21MeasuredContact(low,get(low),get(high),project),false);
});

test('Bru i Vidal upper cap only fills its original notch; no C4 roof or second stream body',()=>{
 const part='cat-3661313YJ3936B_part2-0', mask='cat-3661312YJ3936B_part8-0', neighbor='cat-3661313YJ3936B_part3-0';
 assert.equal(isSector21MeasuredContact(part,get(part),get(neighbor),project),false);
 assert.equal(isSector21MeasuredContact(part,get(neighbor),get(mask),project),false);
 for(const id of ['cat-3458302YJ3935G_part2-0','cat-3458303YJ3935G_part1-0','cat-3458208YJ3935G_part1-0'])
  assert.equal(isSector21MeasuredContact(id,get(id),get(mask),project),false);
 const b=id=>JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/'+id+'.json',import.meta.url))).buildings;
 const west=b('6_-2').filter(x=>x.id===part), east=b('7_-2').filter(x=>x.id===part);
 assert.equal(west.length,1);
 assert.equal(east.length,0);
 assert.ok(west[0].rings[0].every(([x])=>x<3500));
 assert.equal(west[0].height,12.2);
});
