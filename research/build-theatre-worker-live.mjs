// Keeps the verified historical bundle intact apart from dispatch for the
// Teatro Romano. Rebuild the full worker with build-territory-heritage.mjs
// when the rest of the compiled modules are also ready to synchronize.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const input=process.argv[2],output=process.argv[3]||fileURLToPath(new URL('../dist/js/territory-heritage-worker.js',import.meta.url));
if(!input||input===output)throw Error('Usage: node research/build-theatre-worker-live.mjs <historical-parent.js> [output.js]');
const bytes=readFileSync(input),gitHash=x=>createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex');
if(gitHash(bytes)!=='260a33c36b180dc89f8fa603485fed4ef9dc07d7')throw Error('Expected the verified 04-A worker blob; no files written.');
const source=bytes.toString('utf8');
const before='theatre:["theatre","createTheatre",()=>Promise.resolve().then(()=>(E4(),w4))]';
const after='theatre:["theatre","createTheatre",()=>import("./theatre.js")]';
if(source.indexOf(before)<0||source.indexOf(before)!==source.lastIndexOf(before))throw Error('Expected the exact single theatre loader.');
const result=source.replace(before,after);
if(result.replace(after,before)!==source)throw Error('Unrelated worker content changed.');
writeFileSync(output,result);
console.log(gitHash(Buffer.from(result)));
