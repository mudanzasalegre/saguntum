// OSM 1155294551 joins two existing approach paths. Take the deck and
// route graph directly from the sector. Preserve all access flags and use
// the same 20 cm wearing course for walking, animation and the drawing.
export const south=[[10930.8,-5696.9],[10933.4,-5696],[10934.7,-5700.2],[10937.3,-5699.6]];
export const north=[[10925.5,-5723.8],[10944.9,-5714.9],[10939.6,-5704.7]];
function distance(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1]);}
export function approachLevels(points,top,heightAt){
 let remaining=0,next=points.at(-1),heights=[];
 const rise=Math.max(0,top-heightAt(...next));
 for(let i=points.length-1;i>=0;i--){
  const p=points[i];
  remaining+=distance(next,p);
  heights[i]=heightAt(...p)+rise*Math.max(0,1-remaining/7.04);
  next=p;
 }
 return heights;
}
export function rampToQueralt(roads,heightAt){
 const bridge=roads.find(r=>r.id==='1155294551:0'&&r.deck?.length===2);
 if(!bridge)return;
 for(const [id,path,end]of [['1155294549:0',south,0],['1155294550:0',north,1]]){
  const road=roads.find(r=>r.id===id);
  if(!road||road.deck||road.points.length!==path.length||road.points.some((p,i)=>distance(p,path[i])>.015)||
    distance(bridge.points[end],path.at(-1))>.015)continue;
  road.deck=approachLevels(road.points,bridge.deck[end],heightAt);
 }
}
