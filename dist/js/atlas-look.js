// OrbitControls builds a level camera from its eye and target on every update.
// Turning in place changes only that target. Bank is applied after the update.
export const lookRate = Math.PI / 2.5;
export const bankRate = Math.PI / 3;
export const uprightLimit = Math.PI / 2 - .10;

export function atlasLook(camera, controls) {
  let bank = 0, travel = null, originalLimit = null;

  function aim(bounds) {
    originalLimit ??= controls.maxPolarAngle;
    const eye = camera.position, target = controls.target;
    const polar = Math.atan2(Math.hypot(eye.x-target.x, eye.z-target.z), eye.y-target.y);
    controls.maxPolarAngle = Math.max(originalLimit, polar + 1e-8);
    // An eye at the map edge can look outward without snapping the pivot back.
    travel = [Math.min(bounds[0],target.x), Math.min(bounds[1],target.z),
              Math.max(bounds[2],target.x), Math.max(bounds[3],target.z)];
  }

  function turn(right, up, leftBank, dt, bounds) {
    bank = (bank + leftBank * bankRate * dt) % (2*Math.PI);
    rotate(right * lookRate * dt, up * lookRate * dt, bounds);
  }

  function rotate(yawDelta, pitchDelta, bounds) {
    if (!yawDelta && !pitchDelta) return;
    const eye = camera.position, target = controls.target;
    const dx = target.x-eye.x, dy = target.y-eye.y, dz = target.z-eye.z;
    const horizontal = Math.hypot(dx,dz), distance = Math.hypot(horizontal,dy);
    if (!distance) return;
    const yaw = Math.atan2(dx,-dz) + yawDelta;
    const pitch = Math.max(-uprightLimit, Math.min(uprightLimit,
      Math.atan2(dy,horizontal) + pitchDelta));
    const reach = distance * Math.cos(pitch);
    target.set(eye.x+reach*Math.sin(yaw), eye.y+distance*Math.sin(pitch), eye.z-reach*Math.cos(yaw));
    aim(bounds);
  }

  function reset() {
    if (originalLimit !== null) controls.maxPolarAngle = originalLimit;
    originalLimit = null; travel = null; bank = 0;
  }

  return {
    turn, rotate, reset, level() { bank=0; },
    bounds(region) { return travel || region; },
    get aimed() { return travel !== null; },
    applyBank() { if (bank) { camera.rotateZ(-bank); camera.updateMatrixWorld(); } },
    snapshot() { return {aimed:travel!==null,bank}; },
    restore(saved,bounds) {
      if (saved?.aimed) aim(bounds);
      if (Number.isFinite(saved?.bank)) bank=saved.bank%(2*Math.PI);
    }
  };
}

// Discard residual mouse damping without changing either end of the visible ray.
export function settleAtlasOrbit(camera, controls) {
  const eye = camera.position.clone(), target = controls.target.clone();
  const damping = controls.enableDamping;
  controls.enableDamping = false;
  controls.update(0);
  camera.position.copy(eye); controls.target.copy(target);
  controls.enableDamping = damping;
  controls.update(0);
}
