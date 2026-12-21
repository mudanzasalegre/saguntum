// Pure graphics policy, independently testable without a GPU.
export function atlasProfile({width=1,height=1,dpr=1,coarse=false,memory,threads,maxTextureSize=4096,safe=false}={}){
 const mobile=coarse||Math.min(width,height)<=760;
 const constrained=(Number.isFinite(memory)&&memory<=4)||(Number.isFinite(threads)&&threads<=4)||maxTextureSize<4096;
 const tablet=coarse&&Math.min(width,height)>=600;
 // Budget pixels separately from model memory. A small Retina screen can
 // reach native resolution without allocating a tablet-sized framebuffer.
 let maxPixels=8294400,maxRatio=2;
 if(mobile){
  maxPixels=tablet?(constrained?4000000:5600000):(constrained?2250000:3000000);
  maxRatio=tablet?2:3;
  if((Number.isFinite(memory)&&memory<=2)||maxTextureSize<4096)maxPixels=1450000;
 }else if(constrained){maxPixels=4400000;maxRatio=1.6;}
 if(safe){maxPixels=mobile?1200000:750000;maxRatio=mobile?2:1;}
 const ceiling=Math.min(Math.max(.1,dpr),maxRatio,Math.sqrt(maxPixels/Math.max(1,width*height)));
 const initialRatio=Math.min(ceiling,safe?1:mobile?(tablet?1.35:constrained?1.5:1.75):1.6);
 const minRatio=Math.min(ceiling,mobile?.85:.55);
 const textureSize=Math.max(1,Math.min(maxTextureSize,safe?1024:mobile?(Number.isFinite(memory)&&memory>=6&&!constrained?4096:2048):4096));
 const detailed=!safe&&maxTextureSize>=4096&&!(Number.isFinite(memory)&&memory<=2)&&
   (!mobile||tablet||!constrained);
 const shadowSize=Math.min(maxTextureSize,safe?512:mobile?1024:2048);
 return {mobile,constrained,detailed,safe,maxPixels,ceiling,initialRatio,minRatio,textureSize,shadowSize,shadows:!safe,concurrency:safe?2:mobile?4:8};
}
export function contextAttempts(mobile,safe){
 const primary={antialias:!mobile&&!safe,powerPreference:safe?'low-power':mobile?'default':'high-performance'};
 const fallback={antialias:false,powerPreference:'default'};
 return primary.antialias===fallback.antialias&&primary.powerPreference===fallback.powerPreference?[primary]:[primary,fallback];
}
export function nextAtlasRatio(profile,ratio,fps,stableWindows){
 if(!Number.isFinite(fps))return ratio;
 if(fps<(profile.mobile?25:27))return Math.max(profile.minRatio,ratio*.82);
 if(fps>=(profile.mobile?29:53)&&stableWindows>=3)return Math.min(profile.ceiling,ratio+.12);
 return ratio;
}
export function textureDimensions(width,height,limit){
 const scale=Math.min(1,limit/Math.max(1,width,height));
 return [Math.max(1,Math.floor(width*scale)),Math.max(1,Math.floor(height*scale))];
}
export async function boundedMap(items,limit,fn){
 const result=new Array(items.length);let cursor=0,failed=false;
 async function worker(){while(!failed&&cursor<items.length){const i=cursor++;try{result[i]=await fn(items[i],i);}catch(error){failed=true;throw error;}}}
 await Promise.all(Array.from({length:Math.min(items.length,Math.max(1,limit|0))},worker));return result;
}
export function compatibilityUrl(href){
 const u=new URL(href);const route=u.hash.slice(1),[place,...stop]=route.split('/');
 const overviews=['','atlas','overview','forum','sagunto','puerto','coast','marjal','almarda','palancia'];
 const regionEntry={sagunto:'plaza-mayor',forum:'castle/foro',puerto:'horno',coast:'grau-vell',marjal:'marjal-moros',almarda:'dunas-almarda',palancia:'rio-palancia'};
 u.searchParams.delete('vista');u.searchParams.delete('atlas3d');u.searchParams.delete('recuperar');
 const destination=overviews.includes(place)?regionEntry[place]||'':[place,...stop].join('/');
 u.hash='simulador'+(destination?'/'+destination:'');return u.href;
}

export function atlasEngine(href){
 const u=new URL(href);
 if(/^#simulador(?:\/|$)/.test(u.hash))return 'simulator';
 return u.searchParams.get('atlas3d')==='progresivo'?'progressive':'atlas';
}
export function atlasLink(href,mode='auto',hash){
 const u=new URL(href);if(hash!==undefined)u.hash=hash;
 for(const key of ['vista','recuperar','atlas3d'])u.searchParams.delete(key);
 if(mode==='safe')u.searchParams.set('atlas3d','seguro');
 if(mode==='progressive')u.searchParams.set('atlas3d','progresivo');
 return u.href;
}
export function progressiveRoute(hash){
 const [id,stop]=String(hash||'').replace(/^#/,'').split('/');
 const aliases={forum:['castle','foro'],marjal:['marjal-moros'],almarda:['dunas-almarda'],palancia:['rio-palancia']};
 if(['','atlas','overview'].includes(id))return {id:null,stop:null,region:null};
 if(['sagunto','puerto','coast'].includes(id))return {id:null,stop:null,region:id};
 const alias=aliases[id];return {id:alias?.[0]||id,stop:stop||alias?.[1]||null,region:null};
}
export function atlasRecoveryLink(href){return atlasLink(href,new URL(href).searchParams.get('atlas3d')==='seguro'?'progressive':'safe');}

export function detailedPlanLink(href,hash){const u=new URL(atlasLink(href,'auto',hash));u.searchParams.set('vista','plano');return u.href;}
