import {drawAvenueTile} from './avenue-surface.js';

self.onmessage=({data})=>{
  const result=drawAvenueTile(data);
  const transfers=[result.mask.buffer,result.visibility.buffer,result.grid.buffer];
  for(const mesh of Object.values(result.buffers)){
    transfers.push(mesh.positions.buffer,mesh.rgb.buffer,mesh.uv.buffer);
  }
  self.postMessage(result,transfers);
};
