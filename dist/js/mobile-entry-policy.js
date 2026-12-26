// The short side stays stable in landscape. Tablets retain their editorial Atlas.
export function isPhone({touch,shortSide}){
 return touch && shortSide>0 && shortSide<600;
}
export function phoneScreen(){
 return isPhone({touch:navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches,
  shortSide:Math.min(screen.width||innerWidth,screen.height||innerHeight,Math.max(innerWidth,innerHeight))});
}
// Touch tablets keep their own layout. Stage the 3D visits on memory-limited
// devices, including WebKit where deviceMemory is deliberately unavailable.
export function compactVisit(safe=false){
 const touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer:coarse)').matches;
 return phoneScreen()||touch&&(safe||!navigator.deviceMemory||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4);
}
// Loading a place and setting the quality of its materials are independent.
// The complete diagnostic view is available only on devices with headroom.
export function stageVisits(safe=false){
 return compactVisit(safe)||new URLSearchParams(globalThis.location?.search).get('carga')!=='completa';
}
// v57 shared ?vista=movil as the normal phone link. It now opens the editorial Atlas.
export function mobileAtlasUrl(href){
 const url=new URL(href);
 url.searchParams.delete('atlas3d');url.searchParams.delete('recuperar');url.searchParams.set('vista','ligera');
 return url.href;
}
export function useMobileAtlas(){
 const url=new URL(location.href);
 return !/^#simulador(?:\/|$)/.test(url.hash)&&url.searchParams.get('vista')==='ligera';
}
