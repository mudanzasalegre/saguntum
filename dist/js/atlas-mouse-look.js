// Only a plain left mouse drag is claimed. OrbitControls keeps wheel, pan,
// modified drags and touch gestures, including on hybrid devices.
export function bindAtlasMouseLook(canvas, {menu, enabled, rotate, start, end, onMode, signal}) {
  const label = document.createElement('label');
  label.className = 'atlas-drag-choice';
  label.append('Arrastre del ratón');
  const choice = document.createElement('select');
  choice.setAttribute('aria-label', 'Arrastre del ratón');
  choice.add(new Option('Mirar desde aquí', 'look'));
  choice.add(new Option('Orbitar', 'orbit'));
  const preference = 'saguntum-atlas-mouse-drag';
  try { if (localStorage.getItem(preference) === 'orbit') choice.value = 'orbit'; } catch {}
  label.append(choice);
  if (menu.tagName === 'DETAILS') menu.querySelector('summary').after(label);
  else menu.prepend(label);
  onMode?.(choice.value);

  let pointer = null, lastX = 0, lastY = 0;
  const capture = {capture:true, signal};
  function cancel() {
    if (pointer === null) return;
    const id = pointer;
    pointer = null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    end?.();
  }

  choice.addEventListener('change', () => {
    cancel();
    try { localStorage.setItem(preference, choice.value); } catch {}
    onMode?.(choice.value);
  }, {signal});

  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.buttons !== 1 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        choice.value !== 'look' || !enabled()) return;
    event.stopImmediatePropagation();
    event.preventDefault();
    canvas.closest('[tabindex]')?.focus({preventScroll:true});
    pointer = event.pointerId;
    lastX = event.clientX; lastY = event.clientY;
    canvas.setPointerCapture(pointer);
    start?.();
  }, capture);

  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer) return;
    event.stopImmediatePropagation();
    if (!(event.buttons & 1) || !enabled()) { cancel(); return; }
    const dx = event.clientX - lastX, dy = event.clientY - lastY;
    lastX = event.clientX; lastY = event.clientY;
    // Across one viewport height the visitor can turn half a revolution.
    const radiansPerPixel = Math.PI / Math.max(240, canvas.clientHeight);
    if (dx || dy) rotate(dx * radiansPerPixel, -dy * radiansPerPixel);
  }, capture);

  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type, event => {
      if (event.pointerId !== pointer) return;
      event.stopImmediatePropagation();
      cancel();
    }, capture);
  }
  window.addEventListener('blur', cancel, {signal});
  window.addEventListener('pagehide', cancel, {signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); }, {signal});
  signal?.addEventListener('abort', () => { cancel(); label.remove(); }, {once:true});
  return cancel;
}
