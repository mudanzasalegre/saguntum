import {tenenciaElevation,emitTenenciaElevation,tenenciaPlaster,tenenciaWing,emitTenenciaWing} from './puerto-tenencia-frente.js';
import {escola28Roof} from './sagunto-sector21-escola28-roof.js';
import {romaRoof} from './sagunto-sector21-roma-roof.js';
import {palos24Roof} from './sagunto-sector21-palos24-roof.js';
import {santRamonRearRoof} from './sagunto-sector21-sant-ramon-roof.js';
import {sangNovaRoof} from './sagunto-sector21-sang-nova-roof.js';
import {palmeraRoof,palmeraTerrace} from './sagunto-sector21-palmera-roof.js';
import {ESCOLA_SOLAR_PART,emitEscolaSolar} from './sagunto-escola-solar.js';
import {saguntoB4Exterior} from './sagunto-b4-exterior.js';
import {petresRoofHeight} from './sagunto-petres-roof-recess.js';
import {giletFront,emitGiletFront} from './sagunto-gilet-fronts.js';
import {sector21Front,emitSector21Front} from './sagunto-sector21-fronts.js';
import {churchFront,emitChurchFront} from './sagunto-bon-succes-church.js';
import {escolaFront,emitEscolaFront} from './sagunto-darrere-escola-fronts.js';
import {cristReiFront,emitCristReiFront} from './sagunto-crist-rei-fronts.js';
import {santaAnnaTerritoryFront,santaAnnaAisle,emitSantaAnnaFront} from './sagunto-santa-anna.js';
import {majorFront,emitMajorFront} from './sagunto-major-elevations.js';
import {cavallersFront,emitCavallers} from './sagunto-cavallers.js';
import {Color} from '../assets/vendor/three.core.js';
import {insideRing} from './territory-coordinates.js';
import {buildingStyle,baysOn,edgeSeed,facadeBays} from './territory-building-style.js';
import {roofFabric} from './territory-building-roof.js';
import {recessedBay} from './territory-building-openings.js';
import {dormidaPart,dormidaElevation,emitDormida} from './puerto-ciudad-dormida.js';
import {golaTerrace,emitGola} from './almarda-gola.js';
import {moncofaFront,emitMoncofa} from './almarda-moncofa.js';
import {riberaFarm,hippedFarm,roofLights} from './sector-roof-studies.js';

function ridge(outer,building,roofColor) {
  if(outer.length!==4||building.roofShape==='flat'||building.usage==='annex'||building.usage==='ruins')return null;
  const shed=['industrial','agriculture'].includes(building.usage);
  const tile=building.roofColor&&roofColor.r>roofColor.g*1.36&&building.levels<=3;
  if(!shed&&!tile)return null;
  const lengths=outer.map((p,i)=>Math.hypot(p[0]-outer[(i+1)%4][0],p[1]-outer[(i+1)%4][1]));
  for(let i=0;i<4;i++){
    const a=outer[(i+3)%4],b=outer[i],c=outer[(i+1)%4];
    const dot=(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
    if(lengths[i]<3||Math.abs(dot)>lengths[i]*lengths[(i+3)%4]*.20)return null;
  }
  const start=lengths[0]<lengths[1]?0:1;
  return {corners:[0,1,2,3].map(i=>outer[(i+start)%4]),rise:Math.min(building.height*.20,shed?2.8:1.55,lengths[start]*(shed?.075:.15))};
}
// Cadastral parts frequently meet halfway along an adjacent edge. Index polygons in
// metres and test the exterior of each wall, including mismatched edge subdivisions.
function occupiedIndex(buildings){
  const cells=new Map(),cellSize=48;
  for(const b of buildings){
    const ring=b.rings[0];if(!ring?.length)continue;
    let l=Infinity,t=Infinity,r=-Infinity,v=-Infinity;
    for(const [x,z] of ring){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);v=Math.max(v,z);}
    for(let ix=Math.floor(l/cellSize);ix<=Math.floor(r/cellSize);ix++){
      for(let iz=Math.floor(t/cellSize);iz<=Math.floor(v/cellSize);iz++){
        const key=ix+','+iz;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(b);
      }
    }
  }
  return (x,z,skip)=>{
    const candidates=cells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize))||[];
    return candidates.some(b=>b!==skip&&insideRing(x,z,b.rings[0])&&!b.rings.slice(1).some(h=>insideRing(x,z,h)));
  };
}
// The Atlas passes prefiltered, terrain-safe footprints in its own local frame.
// Only the Simulator may apply overrides indexed on the original UTM rings.
export function buildBuildingBatch(buildings,profiles,heightAt,{overview=false,fine=false,atlas=false}={}){
  const positions=[],colors=[],uv=[],metrics=[],surfaces=[],indices=[],rows=[];
  const occupied=overview||profiles?null:occupiedIndex(buildings);
  let openings=0;
  const roofPalette=['#b6a696','#bfa795','#c7b7a8','#bbb6a7'];
  for(const [ordinal,b] of buildings.entries()){
    const record=profiles?.[ordinal];
    const fabric=record?.[0]===b.id?record:null;
    const fronts=fabric?.[1].split('/');
    const rings=b.rings.map(loop=>{
      const ring=loop.slice();
      if(ring.length>1&&ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1])ring.pop();
      return ring;
    }).filter(r=>r.length>=3);
    if(!rings.length)continue;
    const outer=rings[0],ground=outer.map(p=>heightAt(...p)).sort((a,b)=>a-b);
    const documentedRoof=atlas?undefined:petresRoofHeight(b.id);
    const floor=b.base??ground[ground.length>>1],height=documentedRoof??Math.max(1,b.height||5.8),stockRoof=b.top??Math.max(floor+height,ground.at(-1)+.6);
    const minX=Math.min(...outer.map(p=>p[0])),maxX=Math.max(...outer.map(p=>p[0]));
    const minZ=Math.min(...outer.map(p=>p[1])),maxZ=Math.max(...outer.map(p=>p[1]));
    const x=(minX+maxX)/2,z=(minZ+maxZ)/2,style=buildingStyle(b,b.utm?.x??x,b.utm?.z??z,height,fabric?.[4]);
    const block=!overview&&fabric?dormidaPart(b.id,outer.length):null;
    let study;
    if(block){
      style.family=1;style.surface=0;style.finish=block.w?'#e7d4b8':'#e0cdb1';
      style.type='ciudadDormida';style.storey=height/4;style.plain=block.stair;
      study={doors:0,windows:0,fronts:0};
    }
    const palmera=!overview&&!atlas?palmeraRoof(b.id,x,z,ground.at(-1)):null;
    const terrace=!overview&&!atlas?palmeraTerrace(b.id,x,z,ground.at(-1)):null;
    const plane=!overview&&!atlas?santRamonRearRoof(b.id,rings,ground.at(-1))??escola28Roof(b.id,rings,ground.at(-1)):null;
    const palosSection=!overview&&!atlas?palos24Roof(b.id,rings,ground.at(-1),stockRoof,undefined,stockRoof-(style.family!==3?.34:0)):null;
    const measuredSection=palosSection||(!overview&&!atlas?romaRoof(b.id,rings,ground.at(-1),stockRoof):null);
    const localRoof=!overview&&!atlas?sangNovaRoof(b.id,x,z,ground.at(-1)):null,roof=plane?.peak??localRoof??palmera?.peak??terrace?.peak??stockRoof;
    const platform=atlas?null:saguntoB4Exterior(b.id);
    const wall=new Color(platform?.wall||style.finish),recess=wall.clone().multiplyScalar(.62),lid=new Color(platform?.roof||b.roofColor||roofPalette[style.seed%4]);
    const begin=indices.length;
    const pitched=!block&&!plane&&localRoof===null&&documentedRoof===undefined&&rings.length===1&&ridge(outer,b,lid);
    const observedProfile=palmera?.profile??(!plane&&localRoof===null&&documentedRoof===undefined?fabric?.[3]:null);
    const hip=b.id===riberaFarm&&!observedProfile&&rings.length===1;
    const eaves=hip?roof-Math.min(1.37,(roof-ground.at(-1))*.21):palmera||terrace?stockRoof:!observedProfile&&pitched?roof-pitched.rise:roof,outerEdges=[],edgeKinds=[];
    const wallHeight=eaves-floor,storeys=Math.max(1,Math.round(wallHeight/style.storey));
    // On a gable the roof rises above the last complete storey. Repeating
    // the facade shader up to the ridge paints a partial extra window.
    const lintel=palmera||terrace?stockRoof:pitched&&!observedProfile&&!hip&&!measuredSection?eaves:Infinity;
    style.storey=wallHeight/storeys;
    let axis=[1,0],longest=0;
    for(let i=0;i<outer.length;i++){
      const a=outer[i],q=outer[(i+1)%outer.length],dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz);
      if(len>longest){longest=len;axis=[dx/len,dz/len];}
    }
    function vertex(px,py,pz,u,v,mx,my,c,surface,family,seed,groundStart=0,bayRise=0){
      positions.push(px,py,pz);colors.push(c.r,c.g,c.b);uv.push(u,v);
      metrics.push(mx,my,groundStart,bayRise);surfaces.push(surface,family,seed,Math.round(wallHeight*10));
    }
    const roofPoint=(p,y,surf,c,family)=>vertex(p[0],y,p[1],0,0,
      (p[0]-x)*axis[0]+(p[1]-z)*axis[1],-(p[0]-x)*axis[1]+(p[1]-z)*axis[0],c,surf,family,style.seed);
    const face=(points,heights,surface,color,family=-2)=>{
      const start=positions.length/3;
      points.forEach((p,i)=>roofPoint(p,heights[i],surface,color,family));
      for(let j=1;j<points.length-1;j++)indices.push(start,start+j+1,start+j);
    };
    const farmRoof=hip&&hippedFarm(outer,roof,ground.at(-1),face);
    const cover=farmRoof||roofFabric({rings,profile:observedProfile,roof,height,groundHigh:ground.at(-1),rect:pitched,style,lid,x,z,face,terrace,allowRim:localRoof===null&&!style.plain,absolutePlane:plane?.at,section:measuredSection});
    const tenencia=tenenciaElevation(b.id,outer,cover,roof,!overview&&!!observedProfile);
    if(!overview&&observedProfile){
      const panels=roofLights(b.id,outer,cover,face);
      if(panels)study={panels};
    }
    if(!overview&&!atlas&&b.id===ESCOLA_SOLAR_PART&&!observedProfile&&!pitched){
      emitEscolaSolar({id:b.id,deckAt:()=>cover.deck,
        contains:(x,z)=>insideRing(x,z,outer)&&!rings.slice(1).some(r=>insideRing(x,z,r)),
        emit:(points,tint)=>face(points.map(([x,,z])=>[x,z]),points.map(p=>p[1]),4,new Color(tint),-3)});
    }
    for(const [ri,r] of rings.entries()){
      const area=r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1];},0);
      for(let i=0;i<r.length;i++){
        const a=r[i],c=r[(i+1)%r.length],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
        if(len<.001){
          if(ri===0){outerEdges.push(false);edgeKinds.push('s');}
          continue;
        }
        const y0=heightAt(...a)-1.2,y1=heightAt(...c)-1.2;
        const bays=baysOn(len,style.spacing),seed=edgeSeed(style.seed,i);
        const obstruction=ri===0&&fabric?.[5]?parseInt(fabric[5][i],32)||0:0;
        const facadeCode=seed+1024*obstruction;
        const sign=Math.sign(area)*(ri===0?1:-1),nx=dz*sign/(len||1),nz=-dx*sign/(len||1);
        let classes=ri===0?fronts?.[i]:'c';
        if(platform)classes='s';
        if(!classes&&atlas)classes='s';
        if(!classes){
          const shared=occupied&&[.25,.5,.75].filter(t=>occupied(a[0]+dx*t+nx*.32,a[1]+dz*t+nz*.32,b)).length>=2;
          classes=shared?'s':'f';
        }
        const dormida=block&&ri===0&&dormidaElevation(block,classes,dx,dz);
        const gola=!overview&&ri===0&&b.id===golaTerrace&&nx>.9&&len>52&&len<54;
        const moncofa=!overview&&ri===0&&moncofaFront(b.id,nx,nz,len);
        if(dormida||gola||moncofa){
          const emit=(points,tint,glazing)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [px,py,pz] of points){
              vertex(px,py,pz,0,0,(px-a[0])*dx/len+(pz-a[1])*dz/len,py-floor,colour,0,
                glazing==null?-4:-5,glazing??style.seed);
            }
            indices.push(start,start+1,start+2,start,start+2,start+3);
          };
          if(moncofa)emitMoncofa({kind:moncofa,a,b:c,sign,heightAt,roofAt:(x,z)=>cover.at([x,z]),emit});
          else if(gola)study=emitGola({a,b:c,sign,heightAt,floor,roof,emit});
          else{
            const result=emitDormida({
              block,kind:dormida,a,b:c,sign,origin:[x,z],floor,roof,ground:(y0+y1)*.5+1.2,emit
            });
            study.fronts++;study.doors+=result.doors;study.windows+=result.windows;
          }
          classes='s';
        }
        const cavallers=!atlas&&!overview&&ri===0&&cavallersFront(b.id,i,'territory');
        if(cavallers){
          classes='s';
          emitCavallers(cavallers,outer,heightAt,(x,z)=>cover.at([x,z]),(points,tint,glazing)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [px,py,pz] of points){
              vertex(px,py,pz,0,0,(px-a[0])*dx/len+(pz-a[1])*dz/len,py-floor,colour,0,
                glazing==null?-4:-5,glazing??style.seed);
            }
            indices.push(start,start+1,start+2,start,start+2,start+3);
          });
        }
        const front=!atlas&&ri===0&&majorFront(b.id,i,'territory');
        if(front){
          // Keep the solid boundary, and suppress procedural windows and nearby
          // instanced balconies on every subsegment of this surveyed front.
          classes='s';
          emitMajorFront(front,b.id,outer,sign,heightAt,(x,z)=>cover.at([x,z]),(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            indices.push(start,start+1,start+2,start,start+2,start+3);
          });
        }
        const aisle=!atlas&&ri===0&&!overview&&santaAnnaAisle(b.id,i,'territory');
        const santa=!atlas&&ri===0&&!overview&&(santaAnnaTerritoryFront(b.id,i)||
          (aisle?{kind:aisle,start:i,end:(i+1)%outer.length,owner:i}:null));
        if(santa){
          // The wing's complete surveyed alignment is split across edges 6–7 in this stream.
          // Keep the solid boundary, but draw neither generic bays nor balconies here.
          classes='s';
          if(i===santa.owner){
            const A=outer[santa.start],B=outer[santa.end];
            emitSantaAnnaFront({
              kind:santa.kind,a:{x:A[0],z:A[1]},b:{x:B[0],z:B[1]},sign,
              roofY:Math.min(cover.at(A),cover.at(B)),groundAt:heightAt,
              // Wing's control vertex deviates by 7.2 cm from the chord; avoid wall z-fighting.
              faceOffset:santa.kind==='wing'?.04:0,
              emit:(points,tint)=>{
                const start=positions.length/3,colour=new Color(tint);
                for(const [x,y,z] of points){
                  vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
                }
                for(let j=1;j<points.length-1;j++)indices.push(start,start+j,start+j+1);
              }
            });
          }
        }
        const crist=!atlas&&ri===0&&!overview&&cristReiFront(b.id,i,'territory');
        if(crist&&emitCristReiFront({
          front:crist,a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,
          roofAt:(x,z)=>cover.at([x,z]),groundAt:heightAt,
          emit:(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            for(let j=1;j<points.length-1;j++)indices.push(start,start+j+1,start+j);
          }
        }))classes='s';
        const church=!atlas&&ri===0&&!overview&&churchFront(b.id,i,'territory');
        const escola=!atlas&&ri===0&&!overview&&escolaFront(b.id,i,'territory');
        const casa=!atlas&&ri===0&&!overview&&sector21Front(b.id,i,'territory');
        const drawFront=escola?emitEscolaFront:church?emitChurchFront:emitSector21Front;
        const surveyed=escola||church||casa;
        if(surveyed&&drawFront({
          front:surveyed,a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,
          roofAt:(x,z)=>cover.at([x,z]),groundAt:heightAt,
          emit:(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            for(let j=1;j<points.length-1;j++)indices.push(start,start+j,start+j+1);
          }
        }))classes='s';
        const gilet=!atlas&&ri===0&&!overview&&giletFront(b.id,i,'territory');
        if(gilet&&emitGiletFront({
          front:gilet,a:{x:a[0],z:a[1]},b:{x:c[0],z:c[1]},sign,
          roofAt:(x,z)=>cover.at([x,z]),groundAt:heightAt,
          emit:(points,tint)=>{
            const start=positions.length/3,colour=new Color(tint);
            for(const [x,y,z] of points){
              vertex(x,y,z,0,0,(x-a[0])*dx/len+(z-a[1])*dz/len,y-floor,colour,0,-4,style.seed);
            }
            for(let j=1;j<points.length-1;j++)indices.push(start,start+j,start+j+1);
          }
        }))classes='s';
        const tFront=tenencia&&ri===0&&i<3;
        const tWing=tenencia&&ri===0?tenenciaWing(i,a,c):null;
        const plaster=tFront||tWing;
        const edgeWall=plaster?new Color(tenenciaPlaster):wall;
        if(plaster)classes='s';
        if((tFront&&i===1)||tWing){
          const q=t=>[a[0]+dx*t,a[1]+dz*t];
          const panel={
            at:(t,y,d)=>[a[0]+dx*t+nx*d,y,a[1]+dz*t+nz*d],
            grade:t=>y0+1.2+(y1-y0)*t,coverAt:t=>cover.at(q(t)),
            emit:(points,tint,surface=0)=>{
              const start=positions.length/3,colour=new Color(tint);
              for(const [X,Y,Z] of points){
                const m=(X-a[0])*dx/len+(Z-a[1])*dz/len;
                vertex(X,Y,Z,m/len*bays,(Y-floor)/style.storey,m,Y-floor,colour,surface,-4,facadeCode,y0+1.2-floor,(y1-y0)/bays);
              }
              for(let j=1;j<points.length-1;j++){
                if(area>0)indices.push(start,start+j+1,start+j);
                else indices.push(start,start+j,start+j+1);
              }
            }
          };
          if(tWing)emitTenenciaWing(tWing,{
            ...panel,
            datumBottom:(heightAt(...outer[1])+heightAt(...outer[2]))*.5,
            datumTop:(cover.at(outer[1])+cover.at(outer[2]))*.5
          });
          else emitTenenciaElevation(tenencia.rise,panel);
        }
        const entrance=fabric?(ri===0&&fabric[2]?.[0]===i?Math.min(bays-1,Math.floor(fabric[2][1]*bays)):-1):seed%bays;
        const modes=facadeBays(style,classes,len,height,entrance);
        if(ri===0){
          const yard=modes.includes('c')&&['store','shed','beachHouse','farmhouse','portHouse'].includes(style.type);
          outerEdges.push(modes.includes('f')||modes.includes('p')||yard);edgeKinds.push(modes);
        }
        const point=t=>[a[0]+dx*t,a[1]+dz*t];
        const cuts=[0];
        for(let j=1;j<bays;j++)if(modes[j]!==modes[j-1]||fine&&modes[j]!=='s')cuts.push(j/bays);
        if(cover.cuts)cuts.push(...cover.cuts(a,c));
        if(cover.crest){const da=cover.crest(a),dc=cover.crest(c);if(da*dc<0)cuts.push(da/(da-dc));}
        cuts.push(1);cuts.sort((left,right)=>left-right);
        for(let j=1;j<cuts.length;j++){
          const lo=cuts[j-1],hi=cuts[j];if((hi-lo)*len<.003)continue;
          const p=point(lo),q=point(hi),start=positions.length/3;
          const kind=modes[Math.min(bays-1,Math.floor((lo+hi)*.5*bays))];
          // 0..5 portal, 6..11 standard ground bay, 12..17 court,
          // 18..23 residential window. All three shader paths use the same codes.
          const family=kind==='s'?-1:style.family+(kind==='p'?0:kind==='f'?(style.domestic?18:6):12);
          const surface=plaster||kind==='s'&&style.family===2?0:style.surface;
          const corner=(v,y,t,upper=false)=>vertex(v[0],y,v[1],t*bays,(y-floor)/style.storey,t*len,y-floor,
            edgeWall,surface,upper?-1:family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
          const capAt=cover.wallAt?.(point((lo+hi)*.5))??cover.at;
          const wallTop=v=>Math.min(lintel,capAt(v));
          const quad=(corners,reveal)=>{
            const off=positions.length/3;
            const jamb=reveal&&corners.every(([t])=>t===corners[0][0]);
            for(const [t,y,inset=0] of corners){
              // A return turns the material's metric axis into the wall. Sills
              // and soffits instead span bay width and depth, both in metres.
              const mx=jamb?t*len+inset:t*len,my=reveal&&!jamb?inset:y-floor;
              vertex(a[0]+dx*t-nx*inset,y,a[1]+dz*t-nz*inset,t*bays,(y-floor)/style.storey,mx,my,
                inset>0?recess:wall,surface,reveal?-4:family,facadeCode,y0+1.2-floor,(y1-y0)/bays);
            }
            if((area>0)===(ri===0))indices.push(off,off+2,off+1,off,off+3,off+2);
            else indices.push(off,off+1,off+2,off,off+2,off+3);
          };
          const recessed=fine&&(kind==='f'||kind==='p')&&Math.abs((hi-lo)*bays-1)<.00001&&recessedBay({
            bay:Math.round(lo*bays),family:style.family,portal:kind==='p',domestic:style.domestic,seed,left:lo,right:hi,
            groundLeft:y0+1.2+(y1-y0)*lo,groundRight:y0+1.2+(y1-y0)*hi,
            floor,storey:style.storey,topLeft:wallTop(p),topRight:wallTop(q),quad});
          if(recessed)openings+=recessed;
          else {
            corner(p,y0+(y1-y0)*lo,lo);corner(q,y0+(y1-y0)*hi,hi);corner(q,wallTop(q),hi);corner(p,wallTop(p),lo);
            if((area>0)===(ri===0))indices.push(start,start+2,start+1,start,start+3,start+2);
            else indices.push(start,start+1,start+2,start,start+2,start+3);
          }
          if(lintel!==Infinity&&Math.max(capAt(p),capAt(q))>lintel+.001){
            // Neutral upper wall above the existing procedural bays: do not infer new floors or openings.
            const cap=positions.length/3;
            corner(p,wallTop(p),lo,true);corner(q,wallTop(q),hi,true);
            corner(q,capAt(q),hi,true);corner(p,capAt(p),lo,true);
            const reverse=(area>0)===(ri===0);
            if(capAt(q)>lintel)indices.push(cap,cap+(reverse?2:1),cap+(reverse?1:2));
            if(capAt(p)>lintel)indices.push(cap,cap+(reverse?3:2),cap+(reverse?2:3));
          }
          if((cover.rim||cover.keepRimAt?.(point((lo+hi)*.5)))&&(kind!=='s'||dormida)){
            const thickness=.16,innerP=[p[0]-nx*thickness,p[1]-nz*thickness],innerQ=[q[0]-nx*thickness,q[1]-nz*thickness];
            face([p,q,innerQ,innerP],[roof,roof,roof,roof],4,wall,-3);
            face([innerQ,innerP,innerP,innerQ],[roof,roof,cover.deck,cover.deck],0,wall,-3);
          }
        }
      }
    }
    rows.push({id:b.id,rings,usage:b.usage,year:fabric?.[4],floor,roof,eaves,style:style.family,type:style.type,storey:style.storey,
      cover:observedProfile?'measured':farmRoof||pitched?'pitched':'flat',study,domestic:style.domestic,
      spacing:style.spacing,seed:style.seed,outerEdges,edgeKinds,outerHeights:outer.map(cover.at),outerGround:outer.map(p=>heightAt(...p)),
      bounds:[minX,minZ,maxX,maxZ],x,z,start:begin,end:indices.length,sector:b.sector});
  }
  return {position:new Float32Array(positions),color:new Float32Array(colors),uv:new Float32Array(uv),
    archMetric:new Float32Array(metrics),archData:new Int16Array(surfaces),index:new Uint32Array(indices),rows,openings};
}
