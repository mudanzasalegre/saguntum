import {readFileSync} from 'node:fs';
import {exportScene} from './recorte-delta.mjs';
await exportScene({
  name:'sendas',title:'Palancia · caminos de grava interiores',
  cx:9472,cz:216,radius:208,y0:0,
  views:{general:[[97,-118,129],[10,0,3],180],oblicua:[[34,-87,65],[-9,-10,3],113],detalle:[[9,-51,27],[-14,-8,3],71]},
  leafNormals:true,
  async detail({store,include,info,adjusted,cx,cz,js,app}){
    const [{streetGeometry},{pavingTexture}]=await Promise.all([js('territory-street-surfaces'),js('street-materials')]);
    const roadIds=new Set([438965249,438965250,438965252,438965253]);
    const network=JSON.parse(readFileSync(new URL('assets/network/9_0.json',app)));
    const dataRoads=network.roads.filter(q=>roadIds.has(q.osm));
    const g=streetGeometry({roads:dataRoads},adjusted);
    const p=g.attributes.position.array,k=g.attributes.uv.array;
    const {width:side,data:texels}=pavingTexture('gravel').image;
    info.textures=[{kind:'gravel',side,...store(Float32Array.from(texels,x=>x/255))}];
    const values=[];
    for(let j=0;j<g.index.count;j+=3){
      const triangle=g.index.array.subarray(j,j+3);
      if(![...triangle].every(i=>include(p[i*3],p[i*3+2])))continue;
      for(const i of triangle){
        const x=p[i*3],y=p[i*3+1],z=p[i*3+2],tone=k[2*i+1];
        values.push(x-cx,cz-z,y,.644*tone,.517*tone,.378*tone,x*.47,z*.47,6);
      }
    }
    info.objects.push({name:'Perfiles de grava',kind:'pavimento',...store(values)});
    const position=(x,z,above)=>[x-cx,cz-z,adjusted(x,z)+.2+above];
    info.streetCamera=[position(9468.62,235.25,1.61),position(9450.0,212.4,1.9)];
    info.crossingCamera=[position(9506.82,264.93,1.57),position(9499.51,258.53,.1)];
  }
});
