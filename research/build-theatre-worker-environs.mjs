// Update only the theatre environs instantiation in the audited historical worker.
// Full rebuild: use research/build-territory-heritage.mjs with the canonical worker
// source tree. This narrowly scoped path preserves every unrelated compiled module.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const input=process.argv[2],output=process.argv[3]||fileURLToPath(new URL('../dist/js/territory-heritage-worker.js',import.meta.url));
if(!input||input===output)throw Error('Usage: node research/build-theatre-worker-environs.mjs <historical-parent.js> [output.js]');
const expected='85a6ce81d7d0e8f97489b9a7d9c1fe864bcb24c7',bytes=fs.readFileSync(input);
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
if(hash(bytes)!==expected)throw Error('Expected the verified R5 worker blob; no files written.');
const source=bytes.toString('utf8');
const before='let j=m4({batch:f,key:p,plan:x,localWorld:c,toLocal:u,heightAt:t,base:r});m.environs=j.qa;';
const after=before.replace('=m4(', '=saguntumTheatreEnvirons04A(');
if(source.indexOf(before)<0||source.indexOf(before)!==source.lastIndexOf(before))throw Error('The theatre call must resolve exactly once.');
const head='// Reproducible worker build · research/build-territory-heritage.mjs\n';
const line='import{appendTheatreEnvirons as saguntumTheatreEnvirons04A}from"./theatre-environs.js";\n';
if(!source.startsWith(head))throw Error('Unexpected base header.');
const bundle=source.replace(head,head+line).replace(before,after);
if(bundle.replace(head+line,head).replace(after,before)!==source)throw Error('Unrelated worker content changed.');
fs.writeFileSync(output,bundle);
console.log(hash(Buffer.from(bundle)));
