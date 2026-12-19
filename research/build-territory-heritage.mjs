// npm install --no-save --package-lock=false esbuild@0.25.12
// node research/build-territory-heritage.mjs
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {build}=require('esbuild');
const root=fileURLToPath(new URL('../',import.meta.url));
await build({
 absWorkingDir:root,entryPoints:['dist/js/territory-heritage-worker-source.js'],
 outfile:'dist/js/territory-heritage-worker.js',bundle:true,format:'esm',target:'es2020',minify:true,
 banner:{js:'// Reproducible worker build · research/build-territory-heritage.mjs'},
 plugins:[{name:'shared-three',setup(builder){
  // Direct imports and the bare alias must share Three's class identity in a worker.
  builder.onResolve({filter:/^(?:three|\.\.\/assets\/vendor\/three\.core\.js)$/},()=>({path:'../assets/vendor/three.core.js',external:true}));
  // Keep the live imports formerly applied by the three post-build scripts.
  // These modules already import the worker-safe Three core. The first
  // visit to any other place need not download a second copy of them.
  builder.onResolve({filter:/^\.\/(?:theatre|coast-pier|landscape-marjal|atlas-runtime-json)\.js$/},args=>({path:args.path,external:true}));
  // These two dependency-free image modules are also shipped for the Atlas.
  builder.onResolve({filter:/^\.\/(?:glorieta-romeu-patina|antiquarium-inscription)\.js$/},args=>({path:args.path,external:true}));
  builder.onResolve({filter:/^three\/addons\/utils\/BufferGeometryUtils\.js$/},()=>({path:fileURLToPath(new URL('../dist/assets/vendor/BufferGeometryUtils.js',import.meta.url))}));
 }}]
});
