import {BufferGeometry, Float32BufferAttribute, Matrix3, Vector3} from 'three';

// Parts share a material but retain the input triangle order. Write straight
// to the same precision used by the final GPU buffers. Coordinates for the
// projection still come from the unrounded, transformed position and normal.
function grow(array, size) {
 const next = new Float32Array(size);
 if (array) next.set(array);
 return next;
}

export class HeritageBatch {
 constructor(scale) {
  this.scale = scale;
  this.count = this.capacity = 0;
 }

 append(geometry, matrix, tint) {
  // With no normals, unpack first to retain the flat normal of each face.
  // Otherwise the index is already the precise order we need to visit.
  const source = geometry.index && !geometry.attributes.normal ? geometry.toNonIndexed() : geometry;
  if (!source.attributes.normal) source.computeVertexNormals();
  const {position, normal} = source.attributes;
  const index = source.index?.array;
  const length = index ? index.length : position.count;
  const end = this.count + length;
  if (end > this.capacity || !this.position) {
   this.capacity = Math.max(end, this.capacity * 2, 36);
   this.position = grow(this.position, this.capacity * 3);
   this.normal = grow(this.normal, this.capacity * 3);
   this.uv = grow(this.uv, this.capacity * 2);
   this.color = grow(this.color, this.capacity * 3);
  }
  const p = new Vector3(), n = new Vector3(), normalMatrix = new Matrix3().getNormalMatrix(matrix);
  let xyz = this.count * 3, uv = this.count * 2;
  this.color.fill(tint, xyz, end * 3);
  for (let i = 0; i < length; i++, xyz += 3) {
   const j = index ? index[i] : i;
   p.fromBufferAttribute(position, j).applyMatrix4(matrix);
   n.fromBufferAttribute(normal, j).applyMatrix3(normalMatrix).normalize();
   this.position[xyz] = p.x;
   this.position[xyz+1] = p.y;
   this.position[xyz+2] = p.z;
   this.normal[xyz] = n.x;
   this.normal[xyz+1] = n.y;
   this.normal[xyz+2] = n.z;
   const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
   const horizontal = ay > ax && ay > az;
   this.uv[uv++] = (!horizontal && ax > az ? p.z : p.x) / this.scale;
   this.uv[uv++] = (horizontal ? p.z : p.y) / this.scale;
  }
  this.count = end;
  if (source !== geometry) source.dispose();
 }

 geometry() {
  const mesh = new BufferGeometry();
  // Float32BufferAttribute copies just the used range. The unused capacity
  // is neither transferred to the worker client nor retained by the scene.
  for (const name of ['position','normal','uv','color']) {
   const size = name === 'uv' ? 2 : 3;
   mesh.setAttribute(name, new Float32BufferAttribute(this[name].subarray(0, this.count * size), size));
  }
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
  return mesh;
 }
}
