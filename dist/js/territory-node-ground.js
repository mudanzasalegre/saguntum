import {Fn,If,Loop,bool,float,vec2,vec4,uniform,uniformArray,positionLocal,positionView,positionWorld,
  normalWorld,normalWorldGeometry,materialColor,materialNormal,materialRoughness,abs,max,dot,cross,dFdx,dFdy,
  sign,normalize,smoothstep,fract,clamp} from 'three/tsl';
import {groundEffectsOf} from './territory-ground-effects.js';
import {bound,boundTexture,atlasGrade,terrainColorAndHeight} from './territory-node-photography.js';
import {applyUrbanLightNodes} from './territory-node-urban-light.js';

// The sun is the single shadow-casting directional light in the territory.
// The planner adjusts its normal bias whenever the shadow footprint changes.
const sunNormalBias=uniform(0).onRenderUpdate(({scene})=>
  scene?.children.find(light=>light.isDirectionalLight&&light.castShadow)?.shadow.normalBias??0);

// The same section polygon, paving grid and excavation arrays are used by
// many independent surfaces. In r180 each fresh uniformArray receives a new
// buffer identifier inside the generated WGSL. Keep one node per live array
// so identical programs can be reused by the scene and shadow passes.
const liveArrays=new WeakMap();
function boundArray(values,type){
  let node=liveArrays.get(values);
  if(!node){
    node=uniformArray(values,type);
    liveArrays.set(values,node);
  }
  return node;
}

function excavationInside(p,rect,across){
  const delta=p.sub(rect.xy);
  return abs(dot(delta,rect.zw)).lessThanEqual(1).and(abs(dot(delta,across)).lessThanEqual(1));
}
function visibleSurface(effects){
  return Fn(()=>{
    const keep=bool(true).toVar(),p=positionLocal.xz;
    if(effects.excavation){
      const {rectangles,cuts,cross,nCuts,coarse,triangles,triangleCross,nTriangles}=effects.excavation;
      if(coarse){
        const boxes=boundArray(rectangles,'vec4');
        for(let i=0;i<rectangles.length;i++){
          const r=boxes.element(i);
          keep.assign(keep.and(p.greaterThanEqual(r.xy).all().and(p.lessThanEqual(r.zw).all()).not()));
        }
      }
      const spans=boundArray(cuts,'vec4'),axes=boundArray(cross,'vec2');
      for(let i=0;i<cuts.length;i++){
        const cut=bound(nCuts).greaterThan(i).and(excavationInside(p,spans.element(i),axes.element(i)));
        keep.assign(keep.and(cut.not()));
      }
      if(triangles){
        const starts=boundArray(triangles,'vec4'),basis=boundArray(triangleCross,'vec2');
        Loop({start:0,end:bound(nTriangles),type:'int'},({i})=>{
          const t=starts.element(i),delta=p.sub(t.xy),u=dot(delta,t.zw),v=dot(delta,basis.element(i));
          const cut=u.greaterThanEqual(0).and(v.greaterThanEqual(0)).and(u.add(v).lessThanEqual(1));
          keep.assign(keep.and(cut.not()));
        });
      }
    }
    if(effects.avenues){
      const {mask,axisX,axisZ}=effects.avenues;
      const a=bound(axisX),b=bound(axisZ),t=vec2(dot(a.xy,p).add(a.z),dot(b.xy,p).add(b.z));
      const inside=t.greaterThanEqual(vec2(0)).all().and(t.lessThan(vec2(1)).all());
      If(inside,()=>{keep.assign(keep.and(boundTexture(mask).sample(t).level(0).r.lessThan(.2)));});
    }
    if(effects.paving){
      const {ground,uniforms,names,packedMask}=effects.paving,pack=packedMask();
      const image=boundTexture(pack.map),rects=boundArray(pack.rects,'vec4');
      for(let i=0;i<names.length;i++){
        const r=bound(uniforms[names[i]+'Box']),t=p.sub(r.xy).mul(r.zw);
        const inside=t.greaterThanEqual(vec2(0)).all().and(t.lessThan(vec2(1)).all());
        If(inside.and(bound(uniforms.atlasMaskCount).greaterThan(i)),()=>{
          const addr=rects.element(i),mask=image.sample(addr.xy.add(t.mul(addr.zw))).level(0);
          keep.assign(keep.and(mask.r.lessThanEqual(ground?.98:.1)));
        });
      }
    }
    if(effects.section){
      const {rect,across,enabled,participates,triangles,triangleCross,nTriangles}=effects.section;
      const open=bound(enabled).mul(bound(participates)).greaterThan(.5);
      If(open,()=>{
        const inside=excavationInside(positionWorld.xz,bound(rect),bound(across)).toVar();
        if(triangles){
          const starts=boundArray(triangles,'vec4'),basis=boundArray(triangleCross,'vec2');
          If(bound(nTriangles).greaterThan(0),()=>{
            inside.assign(false);
            Loop({start:0,end:bound(nTriangles),type:'int'},({i})=>{
              const t=starts.element(i),delta=positionWorld.xz.sub(t.xy),u=dot(delta,t.zw),v=dot(delta,basis.element(i));
              inside.assign(inside.or(u.greaterThanEqual(0).and(v.greaterThanEqual(0)).and(u.add(v).lessThanEqual(1))));
            });
          });
        }
        keep.assign(keep.and(inside.not()));
      });
    }
    return keep;
  })();
}

function scannedHeritage(material,grain){
  const p=positionWorld,dX=dFdx(p),dY=dFdy(p),axes=abs(cross(dX,dY));
  const metric=axes.y.greaterThanEqual(max(axes.x,axes.z)).select(p.xz,axes.x.greaterThan(axes.z).select(p.zy,p.xy));
  const coord=metric.div(.84),tile=vec2(grain.index%2,1-Math.floor(grain.index/2));
  const tex=boundTexture(grain.uniforms.heritageGrain);
  const uv=tile.add(fract(coord).mul(504/512).add(4/512)).mul(.5);
  const fine=tex.sample(uv).grad(dFdx(coord).mul(.4921875),dFdy(coord).mul(.4921875)).rgb.sub(.5)
    .mul(bound(grain.uniforms.grainReady)).mul(float(1).sub(smoothstep(9,36,positionView.z.negate())));
  const n=material.normalNode||materialNormal,sx=dFdx(positionView),sy=dFdy(positionView);
  const rx=cross(sy,n),ry=cross(n,sx),det=dot(sx,rx);
  const slope=rx.mul(dot(fine.xy,dFdx(metric))).add(ry.mul(dot(fine.xy,dFdy(metric))));
  material.normalNode=normalize(n.sub(slope.mul(sign(det).mul(.45).div(max(abs(det),1e-7)))));
  material.roughnessNode=clamp((material.roughnessNode||materialRoughness).add(fine.b.mul(.28)),.055,1);
}

// Apply after the object's original nodal family so that a road marking,
// a roof or a material in a temporary historical phase keeps its own shading.
export function groundNodeMaterial(source,object,base,renderer){
  const effects=groundEffectsOf(source);
  if(!effects)return base||null;
  const material=base||renderer.library.fromMaterial(source);
  if(!material)return null;
  if(effects.photo){
    const sample=terrainColorAndHeight(positionLocal.xz,effects.photo);
    material.colorNode=sample.rgb;
    const n=materialNormal,sx=dFdx(positionView),sy=dFdy(positionView),rx=cross(sy,n),ry=cross(n,sx),area=dot(sx,rx);
    const grad=rx.mul(dFdx(sample.a)).add(ry.mul(dFdy(sample.a)));
    material.normalNode=abs(area).greaterThan(1e-8).select(normalize(n.mul(abs(area)).sub(grad.mul(sign(area)))),n);
    applyUrbanLightNodes(material);
  }else if(effects.horizon){
    material.colorNode=atlasGrade(materialColor.rgb);
  }
  if(effects.grain)scannedHeritage(material,effects.grain);
  if(effects.roofLighting){
    // The Atlas shadow uses a different receiver bias on downward-wound roof
    // plates. Apply the difference in world metres on the same angular ramp.
    const adjust=bound(effects.roofLighting).mul(smoothstep(.9962,.9994,normalWorldGeometry.y.negate()));
    const delta=normalWorldGeometry.mul(.22).sub(normalWorld.mul(sunNormalBias));
    material.receivedShadowPositionNode=positionWorld.add(delta.mul(adjust));
  }
  if(effects.excavation||effects.paving||effects.section||effects.avenues){
    const visible=visibleSurface(effects);
    material.maskNode=material.maskNode?material.maskNode.and(visible):visible;
    // r180's shadow override propagates castShadowNode but not maskNode.
    const shadow=material.castShadowNode||vec4(0,0,0,1);
    material.castShadowNode=Fn(()=>{visible.not().discard();return shadow;})();
  }
  return material;
}
