// Restrained adjustment to the auditorium volume only. Derived from the 2008
// project section 3.2 and 25 useful IGN MDSn-E cells at a 2.5 m pitch.
// This is an envelope approximation, not an as-built architectural survey.
// Do not use this offset on the lower ramp, the floor, or any of its portals.
export function hornoReceptionRoofRise(id, t) {
  return id === 'horno-recepcion' && Number.isFinite(t) ? 2.1 - Math.max(0, Math.min(1, t)) : 0;
}
