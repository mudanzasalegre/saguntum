import * as THREE from 'three';

export function waveNormals(size,strength) {
  const bytes=new Uint8Array(size*size*4),n=new THREE.Vector3();
  for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
    const u=x/size*Math.PI*2,v=y/size*Math.PI*2;
    const dx=strength*(.65*Math.cos(7*u+3*v)+.27*Math.cos(17*u-5*v)+.12*Math.cos(31*u+19*v));
    const dy=strength*(.56*Math.cos(3*u+9*v)+.23*Math.cos(11*u-21*v)+.10*Math.cos(29*u+23*v));
    n.set(-dx,-dy,1).normalize();const i=(y*size+x)*4;
    bytes[i]=Math.round((n.x*.5+.5)*255);bytes[i+1]=Math.round((n.y*.5+.5)*255);bytes[i+2]=Math.round((n.z*.5+.5)*255);bytes[i+3]=255;
  }
  const texture=new THREE.DataTexture(bytes,size,size,THREE.RGBAFormat);
  texture.name='Ondulación procedural del paisaje';texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;return texture;
}
