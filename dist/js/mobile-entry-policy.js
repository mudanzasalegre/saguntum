// The short side stays stable in landscape. Tablets retain their editorial Atlas.
export function isPhone({touch,shortSide}){
 return touch && shortSide>0 && shortSide<600;
}
export function phoneScreen(){
 return isPhone({touch:navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches,
  shortSide:Math.min(screen.width||innerWidth,screen.height||innerHeight,Math.max(innerWidth,innerHeight))});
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
