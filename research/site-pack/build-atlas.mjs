// npm install --no-save --package-lock=false esbuild@0.25.12
// node research/site-pack/build-atlas.mjs [--check]
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFile,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const {build}=require('esbuild');
const root=fileURLToPath(new URL('../../',import.meta.url));
const file=new URL('../../dist/js/atlas-packed.js',import.meta.url);
// Share the larger self-contained models with the individual visits, keep
// the registered northern visits on their canonical URLs, and avoid a second
// copy of encoded images, ground data and street polygons in the deployment.
const shared=[
 'atlas-opening','territory-heritage-catalog','territory-realism','night-field',
 'ciudad-cubiertas','blender-render','asset-delivery','architecture-delivery',
 'sagunto-north-visits','theatre-pre-reform-assembly','theatre-pre-reform-atlas-ground',
 'antiquarium-inscription','glorieta-romeu-patina','quarter-footways','castle-west-dem',
 'atlas-overlaps-data','sector-streets-plan','territory-heritage-silhouettes',
 'santa-maria','plaza-mayor','calvario','juderia','sangre','berenguer','museo','salvador',
 'portic','domus','circo','forum-plaza','necropolis','coast-grau','coast-pier',
 'talleres','museo-industrial','gerencia','casino','begona','economato','barrio','sanatorio'
];
// The renderer, the loading guard and the fallback reader must keep the same
// module identity as entry.js. Workers and source-authored visits use real URLs.
const options={
 absWorkingDir:root,entryPoints:['dist/js/app.js'],outfile:'dist/js/atlas-packed.js',
 bundle:true,format:'esm',target:'es2022',charset:'utf8',minify:true,write:false,
 packages:'external',metafile:true,
 external:['../assets/*','./atlas-diagnostic.js','./render-session.js','./mobile-entry-policy.js',
  './atlas-render-policy.js','./atlas-runtime-json.js',...shared.map(name=>'./'+name+'.js')],
 banner:{js:'// SAGUNTUM · Atlas vivo · node research/site-pack/build-atlas.mjs'}
};
const result=await build(options);
const [artifact]=result.outputFiles;
if(result.outputFiles.length!==1)throw Error('Salida de Atlas inesperada');
if(process.argv.includes('--check')){
 if(!(await readFile(file)).equals(artifact.contents))throw Error('Regenera el Atlas con node research/site-pack/build-atlas.mjs');
}else await writeFile(file,artifact.contents);
console.log('Atlas',Object.keys(result.metafile.inputs).length,'módulos',artifact.contents.byteLength,'bytes');
await import('./build-cache.mjs');
