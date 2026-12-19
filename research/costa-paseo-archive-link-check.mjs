import {strict as assert} from 'node:assert';

const escapeAttr=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function assertArchiveLinks(html,stop,required=[]){
 // Sources and licenses of local images are outside this archive list.
 const list=html.match(/<h3>Más imágenes en sus archivos<\/h3><ul>(.*?)<\/ul>/s)?.[1];
 assert.ok(list,stop.id);
 const expected=stop.gallery.archiveLinks.map(a=>{
  const url=new URL(a.url);
  assert.equal(url.protocol,'https:');
  return escapeAttr(url.href);
 });
 for(const url of required)assert.ok(expected.includes(escapeAttr(new URL(url).href)),stop.id+': missing '+url);
 assert.equal((list.match(/<a\b/g)||[]).length,expected.length);
 assert.deepEqual([...list.matchAll(/<a href="([^"]*)" target="_blank" rel="noopener noreferrer">/g)].map(([,href])=>href),expected,stop.id);
}
