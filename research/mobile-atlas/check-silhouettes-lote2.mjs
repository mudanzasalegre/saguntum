import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
const dist=resolve(process.argv[2]||'dist');
const read=pathname=>JSON.parse(readFileSync(join(dist,pathname),'utf8'));
const plan=JSON.parse(readFileSync(new URL('./territorial-silhouettes-lote2.json',import.meta.url)));
const seen=new Set(),claims=new Set();
for(const target of plan.records){
 assert(!seen.has(target.id));seen.add(target.id);
 assert(existsSync(join(dist,'js',target.constructor)),target.constructor);
 for(const source of target.sources)assert(existsSync(join(dist,'assets/data',source)),source);
 if(target.stop){
  const found=read('assets/data/'+target.id+'-visit.json').stops.map(s=>s.id);
  for(const s of [target.stop,target.pairedStop])assert(found.includes(s),target.id+'/'+s);
 }
 const rows=read('assets/territory/b/'+target.sector+'.json').buildings;
 const present=new Set(rows.map(r=>r.id));
 for(const id of target.claimCandidates){assert(!claims.has(id),id);claims.add(id);assert(present.has(id),id);}
 if(target.kind==='facade-overlay')assert.equal(target.claimCandidates.length,0);
 console.log(JSON.stringify({id:target.id,kind:target.kind,sector:target.sector,claimedWhenVerified:target.claimCandidates,
  cadastralParts:target.cadastralStem?rows.filter(b=>b.id.includes(target.cadastralStem)).map(b=>b.id):[]}));
}
assert.equal(plan.budgetProposal.maxInteractiveMobile,1);
