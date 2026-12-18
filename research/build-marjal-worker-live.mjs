// Retarget just the audited Marjal factory without refreshing other visits.
// A full build remains available through build-territory-heritage.mjs.
import {existsSync,readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const [input,output]=process.argv.slice(2);
if(!input||!output||resolve(input)===resolve(output)){
 throw Error('Usage: node research/build-marjal-worker-live.mjs <input.js> <output.js>');
}
const source=readFileSync(input,'utf8');
const header='// Reproducible worker build · research/build-territory-heritage.mjs\n';
if(!source.includes(header)||source.indexOf(header)!==source.lastIndexOf(header))throw Error('Unexpected base header; no files written.');
const before='"marjal-moros":["landscape-marjal","createMarshLandscape",()=>Promise.resolve().then(()=>(f9(),d9))]';
const after='"marjal-moros":["landscape-marjal","createMarshLandscape",()=>import("./landscape-marjal.js")]';
if(source.indexOf(before)<0||source.indexOf(before)!==source.lastIndexOf(before)||source.includes(after)){
 throw Error('Expected the verified single Marjal dispatch; no files written.');
}
const result=source.replace(before,after);
if(result.replace(after,before)!==source)throw Error('Unrelated worker content would change; no files written.');
if(existsSync(output)&&realpathSync(input)===realpathSync(output))throw Error('Input and output resolve to the same file.');
writeFileSync(output,result);
console.log('Marjal dispatch only; SHA-256:',createHash('sha256').update(result).digest('hex'));
