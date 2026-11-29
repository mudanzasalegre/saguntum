// Movement is expressed in camera-relative axes. Keyboard repeat varies by OS,
// so one tap takes a small step and a held key advances on animation frames.
const directions = new Map([
  ['arrowleft','left'], ['a','left'], ['arrowright','right'], ['d','right'],
  ['arrowup','forward'], ['w','forward'], ['arrowdown','back'], ['s','back'],
  ['e','rise'], ['q','lower']
]);
const viewKeys = new Map([
  ['j','lookLeft'], ['l','lookRight'], ['i','lookUp'], ['k','lookDown'],
  ['u','tiltLeft'], ['o','tiltRight']
]);
const widget = 'input,select,textarea,dialog,[role="dialog"],[role="textbox"],[role="slider"],[role="listbox"],[role="tablist"],[role="menu"],[role="radiogroup"]';
const editing = node => node?.isContentEditable || !!node?.closest?.(widget);

export function atlasKeyboard({enabled,move,look,level,pad,start,end,vertical=true,signal}) {
  const held = new Map();
  let frame = 0, previous = 0;
  const opts = {capture:true,signal};

  function reset() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (held.size) { held.clear(); end?.(); }
  }
  function advance(dt) {
    const active = new Set(held.values());
    const x = Number(active.has('right')) - Number(active.has('left'));
    const z = Number(active.has('forward')) - Number(active.has('back'));
    const y = Number(active.has('rise')) - Number(active.has('lower'));
    const length = Math.hypot(x,z,y);
    if (look) {
      const yaw = Number(active.has('lookRight')) - Number(active.has('lookLeft'));
      const pitch = Number(active.has('lookUp')) - Number(active.has('lookDown'));
      const roll = Number(active.has('tiltLeft')) - Number(active.has('tiltRight'));
      if (yaw || pitch || roll) {
        const scale = Math.max(1, Math.hypot(yaw,pitch));
        look(yaw/scale,pitch/scale,roll,dt);
      }
    }
    if (length) move(x/length,z/length,y/length,dt);
  }
  function tick(now) {
    frame = 0;
    if (!enabled() || document.hidden || editing(document.activeElement)) { reset(); return; }
    advance(Math.max(0, Math.min(.075,(now-previous)/1000)));
    previous = now;
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) { reset(); return; }
    const key = event.key.toLowerCase();
    const action = directions.get(key) || (look && viewKeys.get(key)) || (level && key==='0' && 'level');
    if (!action || (!vertical && (action==='rise' || action==='lower'))) return;
    if (event.defaultPrevented || event.isComposing || editing(event.target) || !enabled()) return;
    event.preventDefault();
    // OrbitControls also listens on the main canvas for modified arrow keys.
    // Handle ordinary directions exactly once when that canvas has focus.
    event.stopPropagation();
    const code = event.code || event.key;
    if (event.repeat || held.has(code)) return;
    if (action==='level') { reset(); start?.(); level(); end?.(); return; }
    press(code,action);
  },opts);
  function press(code,action) {
    const first = !held.size;
    const alreadyMoving = [...held.values()].includes(action);
    held.set(code,action);
    if (first) start?.();
    if (!alreadyMoving) advance(1/35);
    if (!frame) { previous=performance.now(); frame=requestAnimationFrame(tick); }
  }
  function release(code) {
    if (!held.has(code)) return;
    if (held.size===1) reset(); else held.delete(code);
  }
  if (pad) {
    const buttonFor = event => event.target.closest?.('button[data-view-key]');
    const pointerCode = event => 'pointer-' + event.pointerId;
    pad.addEventListener('pointerdown',event=>{
      const button=buttonFor(event);
      if (!enabled() || event.button!==0 || !button || button.dataset.viewKey==='0') return;
      button.setPointerCapture(event.pointerId);
      press(pointerCode(event),viewKeys.get(button.dataset.viewKey));
    },{signal});
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      pad.addEventListener(type,event=>release(pointerCode(event)),{signal});
    }
    pad.addEventListener('click',event=>{
      const key=buttonFor(event)?.dataset.viewKey;
      if (!enabled() || !key) return;
      if (key==='0') { reset(); start?.(); level(); end?.(); }
      else if (event.detail===0) { press('activation',viewKeys.get(key)); release('activation'); }
    },{signal});
    pad.addEventListener('toggle',()=>{if (!pad.open) reset();},{signal});
    window.addEventListener('pointerdown',event=>{if (pad.open&&!pad.contains(event.target)) pad.open=false;},opts);
    window.addEventListener('keydown',event=>{
      if (event.key==='Escape' && pad.open) {
        event.preventDefault(); pad.open=false; pad.querySelector('summary').focus();
      }
    },opts);
    pad.addEventListener('focusout',event=>{
      if (event.relatedTarget&&!pad.contains(event.relatedTarget)) pad.open=false;
    },{signal});
  }
  window.addEventListener('keyup', event => {
    release(event.code || event.key);
  },opts);
  window.addEventListener('blur',reset,{signal});
  window.addEventListener('pagehide',reset,{signal});
  window.addEventListener('hashchange',reset,{signal});
  window.addEventListener('pointerdown',reset,opts);
  document.addEventListener('focusin',event=>{if(editing(event.target))reset();},opts);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();},{signal});
  signal?.addEventListener('abort',reset,{once:true});
  return reset;
}

const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));

// Translate both ends of the viewing ray together, including at regional edges.
// Bounds use [west, north, east, south] in the Atlas' projected X/Z coordinates.
export function moveAtlasCamera(camera,controls,bounds,floor,right,forward,vertical,dt) {
  const eye=camera.position, target=controls.target;
  const rx=eye.x-target.x, rz=eye.z-target.z, distance=Math.hypot(rx,rz);
  const sideX=distance>1e-6?rz/distance:camera.matrixWorld.elements[0];
  const sideZ=distance>1e-6?-rx/distance:camera.matrixWorld.elements[2];
  const speed=Math.max(1.6,2*eye.distanceTo(target)*Math.tan(camera.fov*Math.PI/360)*.68);
  const step=dt*speed;
  const dx=clamp(target.x+(sideX*right+sideZ*forward)*step,bounds[0],bounds[2])-target.x;
  const dz=clamp(target.z+(sideZ*right-sideX*forward)*step,bounds[1],bounds[3])-target.z;
  const minY=floor(eye.x+dx,eye.z+dz);
  const dy=clamp(eye.y+vertical*step,minY,Math.max(eye.y,controls.maxDistance))-eye.y;
  eye.x+=dx; eye.y+=dy; eye.z+=dz;
  target.x+=dx; target.y+=dy; target.z+=dz;
}
