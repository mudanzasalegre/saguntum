// Compact transport only. Geometry, the sampler, worker and Classic retain
// the authored raw grid. Old world metadata and an incomplete deploy stay on
// the same legacy path; a new raw grid must publish an explicit matching stamp.
const format='row-delta-u16le+gzip-v1';
const legalGrid=/^heights(?:-core)?\.bin$/;
const digest=/^[a-f0-9]{64}$/;

export async function fetchTerritoryHeightBytes(grid,getBytes,{
  inflate=globalThis.DecompressionStream,
  subtle=globalThis.crypto?.subtle
}={}){
  const packed=grid.heightTransport;
  const cells=grid.width*grid.height;
  if(legalGrid.test(grid.heights)&&packed?.format===format&&digest.test(packed.rawSha256)&&
     Number.isSafeInteger(grid.width)&&grid.width>0&&Number.isSafeInteger(grid.height)&&grid.height>0&&cells<=2_000_000&&typeof inflate==='function'&&subtle){
    try{
      const filename=grid.heights.slice(0,-4)+'-row-delta-'+packed.rawSha256.slice(0,16)+'.gz';
      const payload=await getBytes(filename);
      const mark=new Uint8Array(payload,0,2);
      // A server can deliver the whole gzip file or apply HTTP gzip decoding.
      const bytes=mark[0]===31&&mark[1]===139?
        await new Response(new Blob([payload]).stream().pipeThrough(new inflate('gzip'))).arrayBuffer():payload;
      if(bytes.byteLength!==cells*2)throw new Error('size');
      const words=new DataView(bytes);
      for(let row=0;row<grid.height;row++){
        const start=row*grid.width*2,end=start+grid.width*2;
        let y=words.getUint16(start,true);
        for(let i=start+2;i<end;i+=2){
          y=(y+words.getUint16(i,true))&65535;
          words.setUint16(i,y,true);
        }
      }
      const hash=await subtle.digest('SHA-256',bytes);
      const hex=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
      if(hex!==packed.rawSha256)throw new Error('height data does not match the authored grid');
      return bytes;
    } catch {
      // Unavailable/invalid transport: do not feed changed elevations to anything.
    }
  }
  return getBytes(grid.heights);
}
