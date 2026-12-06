// Display-only infill between two existing parcel-front sidewalk bands.
// EPSG:25830, ICV 2025 ortho / 2014 oblique photos. No curb or route added.
export const GILET_SIDEWALK_RING=[
 [732700.10,4395780.98],[732709.10,4395784.74],
 [732706.60,4395785.40],[732700.80,4395783.40],
];
export function giletSidewalkRows({projectUtm,heightAt,lift,inside=()=>true}){
 const [a,b,c,d]=GILET_SIDEWALK_RING;
 const span=20,cols=6,rows=[];
 for(let i=0;i<=span;i++){
  const t=i/span;
  const row=[];
  for(let j=0;j<=cols;j++){
   const k=j/cols;
   const mix=g=>(a[g]+(b[g]-a[g])*t)*(1-k)+(d[g]+(c[g]-d[g])*t)*k;
   const {x,z}=projectUtm(mix(0)-730000,4395000-mix(1));
   if(![x,z].every(Number.isFinite)||!inside(x,z))return null;
   const y=heightAt(x,z)+lift;
   if(!Number.isFinite(y))return null;
   row.push([x,y,z]);
  }
  rows.push(row);
 }
 return rows;
}
export function createGiletSidewalk({T,projectUtm,heightAt,inside}){
 const group=new T.Group();
 const rows=giletSidewalkRows({projectUtm,heightAt,lift:.095,inside});
 if(!rows)return group;
 const p=[],color=[];
 const palette=['#b8aa96','#b4a592','#bba995','#b1a38f'].map(s=>new T.Color(s));
 for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++){
  const a=rows[i-1][j-1],b=rows[i-1][j],c=rows[i][j-1],d=rows[i][j],t=palette[(i*7+j*3)%4];
  for(const v of [a,c,b,b,c,d]){p.push(...v);color.push(t.r,t.g,t.b);}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});
 const m=new T.Mesh(g,mat);m.name='Gilet · acera entre 81 y 83';m.receiveShadow=true;group.add(m);
 return group;
}

export function appendGiletSidewalk(origin,heightAt,pos,uv,profiles,indices){
  // Gap between the two known sidewalk bands near Gilet 81–83, in
  // sector 2_-1 only. Same material and nominal lift as the parcel paving.
  if(origin[0]===2000&&origin[1]===-1000){
    const rows=giletSidewalkRows({projectUtm:(x,z)=>({x,z}),heightAt,lift:.32});
    if(rows){
      const ids=rows.map(row=>row.map(([x,y,z])=>{
        pos.push(x,y,z);uv.push(x*.94-z*.34,z*.94+x*.34);
        profiles.push(1,2.24,0,5);return pos.length/3-1;
      }));
      for(let i=1;i<ids.length;i++)for(let j=1;j<ids[i].length;j++){
        const a=ids[i-1][j-1],b=ids[i-1][j],c=ids[i][j-1],d=ids[i][j];
        indices.push(a,c,b,b,c,d);
      }
    }
  }
}
