import {ciudadRoof,ciudadFoot} from './ciudad-cubiertas.js';
import {gomez1910Aerial} from './puerto-8341910-gable.js';
import {gomez1908Aerial} from './puerto-gomez1908-gable.js';
import {libertad22Aerial} from './puerto-libertad22-hip.js';
import {withGomez36P5Far} from './puerto-gomez36-p5-roof.js';
import {ARENAL124,arenal124Plan,withArenal124Aerial} from './puerto-arenal124-form.js';
import {emitLlorente196,withLlorente196Aerial} from './puerto-llorente196-canopy.js';
import {withLlorente111Far} from './puerto-llorente111-rear.js';
import {cendoya49Far,cendoya49FarTint} from './puerto-cendoya49-tower.js';
import {withLlorente156Aerial} from './puerto-llorente156-roof.js';
import {withLlorente151Aerial} from './puerto-llorente151-roof.js';
import {withCatorce51Aerial} from './puerto-catorce51-roof.js';
import {withCatorce55Aerial} from './puerto-catorce55-roof.js';
import {libertad28WallTint} from './puerto-libertad28-finish.js';
import {withLibertad28Aerial} from './puerto-libertad28-gable.js';
import {withLibertadP5P6Seam} from './puerto-libertad-p6-roof.js';
import {withLlombart45Aerial} from './puerto-llombart45-roof.js';
import {withCendoya154Aerial} from './puerto-cendoya154-roof.js';
import {withPabloInteriorAerial} from './puerto-pablo-interior-roof.js';
import {FURS_PART,fursPlan} from './sagunto-sector21-furs-front-roof.js';
import {dianaPatioTop,isDianaPatioPart} from './sagunto-sector21-diana-patios.js';
import {withEstellesAerial} from './puerto-estelles-roofs.js';
import {ramsRoofAerial} from './sagunto-sector21-rams-deck.js';
import {withSegorbe75Aerial} from './puerto-segorbe75-roofs.js';
import {withCatorce45Aerial} from './puerto-catorce45-roof.js';
import {pablo47Aerial} from './puerto-pablo47-roof.js';
import {BON_SUCCES_ERMITA_PART,bonSuccesErmitaPlan} from './sagunto-sector21-ermita-bon-succes.js';
import {palmeraRoof,palmeraTerrace} from './sagunto-sector21-palmera-roof.js';
import {saguntoB4Exterior} from './sagunto-b4-exterior.js';
import {petresRoofHeight} from './sagunto-petres-roof-recess.js';
import {Color,ShapeUtils,Vector2} from '../assets/vendor/three.core.js';
import {roofFabric} from './territory-building-roof.js';
import {sector21ARoof} from './sagunto-sector21-a-roofs.js';
import {buildingStyle} from './territory-building-style.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';
import {withObreroSkyline,obreroAerialTop} from './puerto-jesus-obrero-tower.js';
import {withArenal110Aerial,arenal110AerialTop} from './puerto-arenal-110-mass.js';
import {libertadRearAerialTop} from './puerto-libertad-rear-mass.js';
import {octubreRearAerialPlane} from './puerto-octubre-rear-plane.js';

const uses=['residential','industrial','agriculture','detached','retail','office','publicServices'];
// Representatives of the intervals tested by buildingStyle. They select a
// finish only; the street-level fabric holds the individual cadastral dates.
const epochs=[null,1930,1945,1970,1995,2005];

// Exact half-metre XY, encoded per 500 m sector. Long-distance triangles
// keep byte normals and colours. Geometry and illumination-facing normals
// are generated in the same worker as the local, detailed buildings.
export async function aerialGeometry(response,heightAt,key){
  return aerialBatches(await decodeAtlasPayload(response),heightAt,.5,key);
}
export function aerialBatches(parcels,heightAt,unit=.5,key=null){
  const groups=new Map();
  const obrero=withObreroSkyline(parcels,key),arenal110=withArenal110Aerial(parcels,key),packageKey=key;
  const estelles=withEstellesAerial(parcels,key,heightAt);
  const segorbe75=withSegorbe75Aerial(parcels,key,heightAt);
  const catorce=withCatorce45Aerial(parcels,key,heightAt);
  const pablo47=pablo47Aerial(parcels,key,heightAt);
  const pabloInterior=withPabloInteriorAerial(parcels,key,heightAt);
  const cendoya154=withCendoya154Aerial(parcels,key,heightAt);
  const llombart=withLlombart45Aerial(parcels,key,heightAt);
  const llorente196=withLlorente196Aerial(parcels,key,heightAt);
  const libertad6=withLibertadP5P6Seam(parcels,key,heightAt);
  const libertad28=withLibertad28Aerial(parcels,key,heightAt);
  const catorce55=withCatorce55Aerial(parcels,key,heightAt);
  const catorce51=withCatorce51Aerial(parcels,key,heightAt);
  const llorente151=withLlorente151Aerial(parcels,key,heightAt);
  const llorente156=withLlorente156Aerial(parcels,key,heightAt);
  const arenal124=withArenal124Aerial(parcels,key,heightAt);
  const llorente111=withLlorente111Far(parcels,key,heightAt);
  const cendoya49=cendoya49Far(parcels,key,heightAt);
  const gomez36P5=withGomez36P5Far(parcels,key,heightAt);
  const wall=new Color(),roof=new Color();
  for(const [sector,records] of Object.entries(parcels)){
    const [sx,sz]=sector.split('_').map(Number);
    const key=Math.floor(sx/8)+','+Math.floor(sz/8);
    if(!groups.has(key))groups.set(key,{position:[],normal:[],color:[],index:[],rows:[]});
    const g=groups.get(key);
    function vertex(x,y,z,nx,ny,nz,c){
      g.position.push(x,y,z);g.normal.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127));
      g.color.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255));
    }
    for(const row of records){
      const [raw,h,tint,usage,loops,facade,profile]=row;
      const id=raw[0]===':'?raw.slice(1):'cat-'+raw;
      const documentedRoof=petresRoofHeight(id),height=documentedRoof??h*.1;
      const rings=loops.map(flat=>{
        const loop=[];
        for(let i=0;i<flat.length;i+=2)loop.push(new Vector2(flat[i]*unit+sx*500,flat[i+1]*unit+sz*500));
        return loop;
      });
      const outer=rings[0],ground=outer.map(p=>heightAt(p.x,p.y)).sort((a,b)=>a-b);
      const stockTop=Math.max(ground[ground.length>>1]+height,ground.at(-1)+.6);
      const shade=raw.charCodeAt(3)%4,brick=usage===0?['#cdbfac','#ccb59c','#dfd7c2','#d0bdac'][shade]:'#b6b7ab';
      const minX=Math.min(...outer.map(p=>p.x)),maxX=Math.max(...outer.map(p=>p.x));
      const minZ=Math.min(...outer.map(p=>p.y)),maxZ=Math.max(...outer.map(p=>p.y));
      const x=(minX+maxX)/2,z=(minZ+maxZ)/2;
      const palmera=palmeraRoof(id,x,z,ground.at(-1)),terrace=palmeraTerrace(id,x,z,ground.at(-1));
      const octubrePlane=octubreRearAerialPlane(row,packageKey,sector,ground,outer);
      const estellesTop=estelles?.get(row),measured=segorbe75?.get(row)??pablo47?.get(row)??catorce51?.get(row),catorceRoof=catorce?.get(row),llombartRoof=llombart?.get(row),catorce55Roof=catorce55?.get(row),llorente156Roof=llorente156?.get(row);
      const dianaRoof=isDianaPatioPart(id)&&facade===24&&usage===0?dianaPatioTop(id,'aerial',rings.map(r=>r.map(p=>[p.x,p.y])),height,undefined,ground.at(-1),stockTop,null,profile):null;
      const ramsTop=documentedRoof===undefined&&!palmera&&!terrace&&!octubrePlane&&estellesTop===undefined&&!measured&&!catorceRoof&&!llombartRoof&&row!==pabloInterior&&row!==cendoya154&&!profile?ramsRoofAerial(row,packageKey,sector,ground,stockTop):null;
      const sector21Roof=ramsTop===null&&row!==obrero&&row!==pabloInterior&&row!==cendoya154&&estellesTop===undefined&&!measured&&!catorceRoof&&!llombartRoof&&!palmera&&!terrace&&!octubrePlane&&!dianaRoof&&documentedRoof===undefined?
        sector21ARoof({id,mode:'aerial',height,rings:rings.map(r=>r.map(p=>[p.x,p.y])),usage,profile,x,z,
          floor:ground[ground.length>>1],groundHigh:ground.at(-1),stockTop,coarseFacade:facade,coarseTint:tint}):null;
      const libertadGable=documentedRoof===undefined&&ramsTop===null&&!sector21Roof&&!measured&&!catorce55Roof&&!llorente156Roof&&row!==llorente151&&row===libertad28?.row?libertad28.section:null;
      const c49plane=documentedRoof===undefined&&!sector21Roof&&!profile&&!measured&&!catorce55Roof&&!llorente156Roof&&row===cendoya49?.row?cendoya49.plane:null;
      const libertad22=documentedRoof===undefined&&ramsTop===null&&!sector21Roof&&!measured&&!c49plane&&!libertadGable&&row!==libertad6&&!llorente111?.has(row)&&!gomez36P5?.has(row)&&!cendoya49?.neighbours.has(row)&&!catorceRoof&&!llombartRoof&&!catorce55Roof&&!llorente156Roof&&!palmera&&!terrace&&!octubrePlane&&estellesTop===undefined?(libertad22Aerial(row,packageKey,sector,ground,stockTop)??gomez1908Aerial(row,packageKey,sector,ground,stockTop)??gomez1910Aerial(row,packageKey,sector,ground,stockTop)):null;
      const ciudad=!sector21Roof&&!profile&&!measured&&!libertad22&&!terrace&&!palmera&&documentedRoof===undefined?
        ciudadRoof(id,rings,x,z,ground.at(-1),stockTop):null;
      const top=libertad22?.peak??dianaRoof??ramsTop??octubrePlane?.peak??arenal110AerialTop(row,arenal110)??libertadRearAerialTop(row,packageKey,sector,ground)??estellesTop??measured?.top??catorceRoof?.peak??llombartRoof?.peak??catorce55Roof?.peak??llorente156Roof?.peak??(documentedRoof===undefined&&ramsTop===null&&!sector21Roof&&!measured&&row!==llorente151&&row===libertad6?20.295:null)??libertadGable?.peak??(documentedRoof===undefined&&!sector21Roof&&!profile?llorente111?.get(row):null)??(documentedRoof===undefined&&!sector21Roof&&!profile?cendoya49?.neighbours.get(row):null)??c49plane?.peak??(documentedRoof===undefined&&!sector21Roof&&!profile?gomez36P5?.get(row):null)??(row===pabloInterior?23.74:row===cendoya154?12:row===llorente151?19.74:row===obrero?obreroAerialTop(heightAt):palmera?.peak??terrace?.peak??sector21Roof?.peak??ciudad?.peak??stockTop);
      const shape=sector21Roof?.profile??palmera?.profile??ciudad?.profile??profile;
      const style=facade===undefined?null:buildingStyle({id,usage:uses[facade%8]},x,z,height,epochs[facade>>3]);
      wall.set(style?.finish||brick);roof.setHex(tint>=0?tint:usage===1?0xa6a9a2:[0xbda48f,0xbca998,0xb0a292,0xc0b4a0][shade]);
      const platform=saguntoB4Exterior(id);
      if(platform){wall.set(platform.wall);roof.set(platform.roof);}
      const base=g.position.length/3,begin=g.index.length;
      if(id===ARENAL124&&packageKey==='aerial-puerto'&&sector==='16_2'){
        const p=arenal124Plan({mode:'aerial',id,raw:row,rings:rings.map(r=>r.map(v=>[v.x,v.y])),stockTop,groundAt:heightAt,sideTint:'#'+wall.getHexString(),farPart:arenal124});
        if(p){for(const piece of p.faces){const [a,b,c]=piece.points,hue=new Color(piece.tint),u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],L=Math.hypot(...n),first=g.position.length/3;if(L<.000001)continue;for(const [X,Y,Z] of piece.points)vertex(X,Y,Z,n[0]/L,n[1]/L,n[2]/L,hue);g.index.push(first,first+1,first+2);}
        g.rows.push({id,sector,x,z,start:begin,end:g.index.length});continue;}
        if(row===arenal124)continue;
      }
      if(id===FURS_PART&&packageKey==='aerial-sagunto'&&sector==='6_-2'){
        const furs=fursPlan({id,mode:'aerial',raw:row,rings:rings.map(r=>r.map(v=>[v.x,v.y])),stockTop,heightAt,
          groundAt:heightAt,sideTint:'#'+wall.getHexString(),roofTint:'#'+roof.getHexString()});
        if(furs){
          for(const piece of furs.faces){
            const ps=piece.points,c=new Color(piece.tint),[a,b,d]=ps;
            const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
            const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
            const len=Math.hypot(nx,ny,nz),start=g.position.length/3;
            if(len<1e-8)continue;
            for(const [x,y,z] of ps)vertex(x,y,z,nx/len,ny/len,nz/len,c);
            g.index.push(start,start+1,start+2);
          }
          g.rows.push({id,sector,x,z,start:begin,end:g.index.length});
          continue;
        }
      }
      if(id===BON_SUCCES_ERMITA_PART){
        const ermita=bonSuccesErmitaPlan({id,mode:'aerial',rings:rings.map(r=>r.map(v=>[v.x,v.y])),
          height,stockTop,heightAt});
        if(ermita){
          for(const piece of ermita.faces){
            const ps=piece.points,c=new Color(piece.tint),[a,b,d]=ps;
            const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
            const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
            const len=Math.hypot(nx,ny,nz),start=g.position.length/3;
            if(len<1e-8)continue;
            for(const [x,y,z] of ps)vertex(x,y,z,nx/len,ny/len,nz/len,c);
            for(let j=1;j<ps.length-1;j++)g.index.push(start,start+j,start+j+1);
          }
          g.rows.push({id,sector,x,z,start:begin,end:g.index.length});
          continue;
        }
      }
      let cover;
      if((shape||terrace||octubrePlane||estellesTop!==undefined||measured||catorceRoof||llombartRoof||catorce55Roof||llorente156Roof||row===pabloInterior||row===llorente151||libertadGable||c49plane||libertad22)&&documentedRoof===undefined){
        // Use the same LiDAR fit, clipping and courtyard tessellation as the
        // close LOD. Store one normal per plane, including opposite slopes.
        const polygon=rings.map(r=>r.map(p=>[p.x,p.y]));
        cover=roofFabric({rings:polygon,profile:shape,roof:top,height,groundHigh:ground.at(-1),style:style??{family:0},lid:roof,x,z,terrace,section:measured?.section??libertadGable??libertad22,absolutePlane:octubrePlane?.at??catorceRoof?.at??llombartRoof?.at??catorce55Roof?.at??llorente156Roof?.at??c49plane?.at,
          face(points,heights,surface){
            const first=g.position.length/3,ax=points[0][0],az=points[0][1],ay=heights[0];
            const bx=points[1][0]-ax,bz=points[1][1]-az,by=heights[1]-ay;
            const cx=points[2][0]-ax,cz=points[2][1]-az,cy=heights[2]-ay;
            const nx=cy*bz-cz*by,ny=cz*bx-cx*bz,nz=cx*by-cy*bx;
            const length=Math.hypot(nx,ny,nz);
            if(length<.000001)return;
            for(let i=0;i<points.length;i++)vertex(points[i][0],heights[i],points[i][1],nx/length,ny/length,nz/length,surface===0?wall:roof);
            for(let i=1;i<points.length-1;i++)g.index.push(first,first+i+1,first+i);
          }});
      }else{
        for(const loop of rings)for(const p of loop)vertex(p.x,top,p.y,0,1,0,roof);
        for(const [a,b,c] of ShapeUtils.triangulateShape(outer,rings.slice(1)))g.index.push(base+c,base+b,base+a);
      }
      for(const [ri,loop] of rings.entries()){
        const sign=(ShapeUtils.isClockWise(loop)?-1:1)*(ri===0?1:-1);
        for(let i=0;i<loop.length;i++){
          const a=loop[i],b=loop[(i+1)%loop.length],dx=b.x-a.x,dz=b.y-a.y,len=Math.hypot(dx,dz);
          if(len<.01)continue;
          const nx=sign*dz/len,nz=-sign*dx/len;
          const wallTint=libertadGable&&ri===0?libertad28WallTint([a.x,a.y],[b.x,b.y]):null;
          const tint49=c49plane&&ri===0?cendoya49FarTint([a.x,a.y],[b.x,b.y]):null,wallColour=wallTint||tint49?new Color(wallTint??tint49):wall;
          const wallSegment=(p,q,yp,yq)=>{
            const k=g.position.length/3;
            vertex(p.x,yp,p.y,nx,0,nz,wallColour);vertex(q.x,yq,q.y,nx,0,nz,wallColour);
            const capAt=cover?.wallAt?.([(p.x+q.x)*.5,(p.y+q.y)*.5])??cover?.at;
            vertex(q.x,capAt?capAt([q.x,q.y]):top,q.y,nx,0,nz,wallColour);
            vertex(p.x,capAt?capAt([p.x,p.y]):top,p.y,nx,0,nz,wallColour);
            if(sign>0)g.index.push(k,k+2,k+1,k,k+3,k+2);else g.index.push(k,k+1,k+2,k,k+2,k+3);
          };
          const lowA=heightAt(a.x,a.y)-1.2,lowB=heightAt(b.x,b.y)-1.2;
          const depth=ciudadFoot(id,a.x,a.y,lowA,b.x,b.y,lowB,heightAt);
          const ya=lowA-depth,yb=lowB-depth;
          if((libertad22||libertadGable||measured?.section||ciudad?.warehouse)&&cover?.cuts){
            const points=[0,...cover.cuts([a.x,a.y],[b.x,b.y]),1];
            for(let j=1;j<points.length;j++){
              const lo=points[j-1],hi=points[j];
              wallSegment(a.clone().lerp(b,lo),a.clone().lerp(b,hi),ya+(yb-ya)*lo,ya+(yb-ya)*hi);
            }
            continue;
          }
          if(cover?.crest){
            const da=cover.crest([a.x,a.y]),db=cover.crest([b.x,b.y]);
            if(da*db<0){
              const f=da/(da-db),mid=a.clone().lerp(b,f),ym=ya+(yb-ya)*f;
              wallSegment(a,mid,ya,ym);wallSegment(mid,b,ym,yb);
              continue;
            }
          }
          wallSegment(a,b,ya,yb);
        }
      }
      // This low-height P1 is missing from the packed skyline. The added
      // exact nonoverlapping row is masked by its ordinary resident sector.
      if(row===llorente196)emitLlorente196(stockTop,(P,surface,tone)=>{
        const start=g.position.length/3,colour=new Color(tone),[a,b,c]=P;
        const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2];
        const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,norm=Math.hypot(nx,ny,nz);
        if(norm<1e-8)return;
        for(const [X,Y,Z]of P)vertex(X,Y,Z,nx/norm,ny/norm,nz/norm,colour);
        for(let j=1;j<P.length-1;j++)g.index.push(start,start+j+1,start+j);
      });
      g.rows.push({id,sector,x,z,start:begin,end:g.index.length});
    }
  }
  return [...groups.values()].map(g=>({rows:g.rows,position:new Float32Array(g.position),normal:new Int8Array(g.normal),
    color:new Uint8Array(g.color),index:g.position.length/3<65536?new Uint16Array(g.index):new Uint32Array(g.index)}));
}
