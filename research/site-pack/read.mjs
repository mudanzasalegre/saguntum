// Local equivalent of reading a logical document. Keep raw working files
// usable during a GIS export; pack.py verify rejects duplicates in a release.
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
export function readDocument(file){
  if(existsSync(file))return JSON.parse(readFileSync(file,'utf8'));
  const packed=file instanceof URL?new URL(file.href+'.gz'):file+'.gz';
  return JSON.parse(gunzipSync(readFileSync(packed)).toString('utf8'));
}
