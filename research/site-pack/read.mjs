// Local equivalent of reading a logical document. Keep raw working files
// usable during a GIS export; pack.py verify rejects duplicates in a release.
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
export function readDocument(file){
  const stored=existsSync(file)?file:file instanceof URL?new URL(file.href+'.gz'):file+'.gz';
  const bytes=readFileSync(stored);
  return JSON.parse((bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes).toString('utf8'));
}
