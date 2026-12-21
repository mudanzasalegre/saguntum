// Classic service worker. build-atlas.mjs appends only the published file list
// and a clean, offline copy of the Atlas entry point. Never store navigation
// responses, URL parameters, remote origins, user content or partial downloads.
const root=self.registration.scope;
const storeName='saguntum-static-v1';
const key=path=>root+path+'?atlas='+files[path][0];
const active=new Map();
let epoch=0;
const counters={hits:0,saved:0,errors:0};

self.addEventListener('install',event=>{
 event.waitUntil(new URL(location.href).searchParams.get('v')===release?self.skipWaiting():
   Promise.reject(Error('Versión del Atlas pendiente de publicación')));
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 try{
  for(const name of await caches.keys())if(/^saguntum-readers-\d+$/.test(name))await caches.delete(name);
  const cache=await caches.open(storeName);
  const keep=new Set(Object.keys(files).map(key));
  for(const entry of await cache.keys())if(!keep.has(entry.url))await cache.delete(entry);
 }catch{} // Browsing still works with blocked storage.
})()));

async function validBytes(bytes,path){
 const [digest,size]=files[path];
 if(bytes.byteLength!==size&&/\.(js|css|json|svg|txt|md)$/.test(path)){
  // Windows local checkouts may use CRLF. The deployed Git blobs use LF.
  bytes=new TextEncoder().encode(new TextDecoder().decode(bytes).replace(/\r\n/g,'\n'));
 }
 if(bytes.byteLength!==size)return false;
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 return btoa(String.fromCharCode(...hash))===digest;
}

// A CDN can still serve the preceding bundle just after a deployment. Check
// executable code before handing it to import(), not just before cache.put().
async function moduleBytes(response,path){
 if(response.status!==200||response.redirected||response.headers.has('content-range')||
    /text\/html/i.test(response.headers.get('content-type')||''))return;
 const bytes=await response.clone().arrayBuffer();
 if(await validBytes(bytes,path))return bytes;
}

// A foreground request may overtake an idle download. Give both readers the
// same bytes and let the display proceed while the cache write finishes.
async function acquire(path,background){
 const revision=epoch;
 let cache,hit;
 try{
  cache=await caches.open(storeName);
  hit=await cache.match(key(path));
 }catch{}
 if(hit){counters.hits++;return {response:hit,written:Promise.resolve(true)};}
 const priority=background?'low':'auto';
 let response=await fetch(root+path,{priority}),verified;
 if(path.startsWith('js/')&&path.endsWith('.js')){
  verified=await moduleBytes(response,path);
  if(!verified){
   response=await fetch(key(path),{priority,cache:'reload'});
   verified=await moduleBytes(response,path);
   if(!verified)throw Error('Módulo del Atlas pendiente de actualización: '+path);
  }
 }
 if(!cache||response.status!==200||response.redirected||response.headers.has('content-range')||
    /text\/html/i.test(response.headers.get('content-type')||''))return {response,written:Promise.resolve(false)};
 const written=(async()=>{
  const data=verified??await response.clone().arrayBuffer();
  if((!verified&&!await validBytes(data,path))||revision!==epoch)return false;
  const headers=new Headers();
  for(const name of ['content-type','content-language']){
   const value=response.headers.get(name);
   if(value)headers.set(name,value);
  }
  await cache.put(key(path),new Response(data,{headers}));
  counters.saved++;
  return true;
 })().catch(()=>{counters.errors++;return false;});
 return {response,written};
}
function asset(path,background=false){
 if(!active.has(path)){
  const request=acquire(path,background);
  active.set(path,request);
  const done=()=>{if(active.get(path)===request)active.delete(path);};
  request.then(item=>item.written).then(done,done);
 }
 return active.get(path);
}
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(root)||request.headers.has('range')||request.headers.has('authorization'))return;
 let path=request.url.slice(root.length);
 // Only the two exact boot URLs for this release are aliases. All queries
 // stay outside the file cache, including older published module URLs.
 if(path==='js/entry.js?v='+release||path==='js/atlas-packed.js?v='+release)
  path=path.slice(0,path.indexOf('?'));
 if(request.mode==='navigate'){
  // Some engines preserve the fragment on a navigation FetchEvent, even
  // though it isn't sent over HTTP. A clean /#place/stop has no '?'.
  const page=path.split(/[?#]/,1)[0];
  if(page===''||page==='index.html'){
   event.respondWith(fetch(request).catch(()=>new Response(shell,{headers:{'Content-Type':'text/html;charset=utf-8'}})));
  }
  return;
 }
 if(!Object.hasOwn(files,path))return;
 const pending=asset(path);
 event.respondWith(pending.then(({response})=>response.clone()));
 event.waitUntil(pending.then(item=>item.written).catch(()=>false));
});

async function inventory(){
 const stored=new Set((await (await caches.open(storeName)).keys()).map(q=>q.url));
 let bytes=0,total=0;
 const missing=[];
 for(const [path,[,size]] of Object.entries(files)){
  total+=size;
  if(stored.has(key(path)))bytes+=size;
  else missing.push(path);
 }
 return {bytes,total,missing,counters};
}
async function prepare(paths){
 let failed=0,saved=0;
 const queue=[...new Set(paths.filter(p=>Object.hasOwn(files,p)))],revision=epoch;
 async function next(){
  while(queue.length&&revision===epoch){
   const path=queue.shift();
   try{
    if(await (await asset(path,true)).written)saved+=files[path][1];
    else failed++;
   }catch{failed++;}
  }
 }
 await Promise.all([next(),next()]);
 return {failed,saved,counters};
}
self.addEventListener('message',event=>{
 const port=event.ports[0],message=event.data;
 if(!port||message?.release!==release||!event.source?.url.startsWith(root))return;
 event.waitUntil((async()=>{
  try{
   if(message.type==='clear'){
    epoch++;active.clear();
    await caches.delete(storeName);
    port.postMessage({ok:true});
   }else if(message.type==='list')port.postMessage(await inventory());
   else if(message.type==='save')port.postMessage(await prepare(message.paths.slice(0,12)));
  }catch{port.postMessage({error:true});}
 })());
});
