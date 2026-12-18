// Retarget only the two-part Pantalán factory in the audited worker.
// A full rebuild still uses research/build-territory-heritage.mjs.
import {existsSync,readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const [input,output]=process.argv.slice(2);
if(!input||!output||resolve(input)===resolve(output)||(existsSync(output)&&realpathSync(input)===realpathSync(output))){
 throw Error('Usage: node research/build-pantalan-worker-live.mjs <input.js> <output.js>');
}
const source=readFileSync(input,'utf8');
const header='// Reproducible worker build · research/build-territory-heritage.mjs\n';
if(!source.includes(header)||source.indexOf(header)!==source.lastIndexOf(header))throw Error('Unexpected base header; no files written.');
const before='pantalan:["coast-pier","createCoastPier",()=>Promise.resolve().then(()=>(Jx(),$x))]';
const after='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
if(source.indexOf(before)<0||source.indexOf(before)!==source.lastIndexOf(before)||source.includes(after)){
 throw Error('Expected the verified single Pantalán dispatch; no files written.');
}
const result=source.replace(before,after);
if(result.replace(after,before)!==source)throw Error('Unrelated worker content would change; no files written.');
writeFileSync(output,result);
console.log('Pantalán dispatch only; SHA-256:',createHash('sha256').update(result).digest('hex'));
