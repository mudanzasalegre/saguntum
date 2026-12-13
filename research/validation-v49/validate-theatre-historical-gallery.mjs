import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Serve dist separately. Example:
// node research/validation-v49/validate-theatre-historical-gallery.mjs http://127.0.0.1:8000/
// Optional flags: --3d (desktop WebGL2), --prior (reproduces the missing gallery).
const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) {
  throw new Error('Use a local server for the Atlas checkout.');
}
const flags = new Set(process.argv.slice(3));
const threeD = flags.has('--3d');
const prior = flags.has('--prior');
const spec = process.env.PLAYWRIGHT_MODULE;
const {webkit} = await import(spec ? (spec.startsWith('/') ? pathToFileURL(resolve(spec)).href : spec) : 'playwright');
const executablePath = process.env.PLAYWRIGHT_WEBKIT;
const browser = await webkit.launch(executablePath ? {executablePath} : {});
const page = await browser.newPage({viewport: threeD ? {width: 860, height: 610} : {width: 390, height: 704}});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
if (threeD) await page.addInitScript(() => localStorage.setItem('saguntum-renderer-v4', 'webgl2'));
const route = (id, stop) => {
  const url = new URL('./index.html', base);
  if (!threeD) url.searchParams.set('vista', 'plano');
  url.hash = 'simulador/' + id + (stop ? '/' + stop : '');
  return url.href;
};
const waitFor = (check, args, timeout = 40000) =>
  page.waitForFunction(check, args, {timeout, polling: 250});
const historyImg = '#sim-theatre-photos img[src*="preobra-museo-recerco-dintel-visores"]';
const castleImg = '#sim-theatre-photos img[src*="foro-recorrido-grava-visores"]';
const button = async id => {
  const hit = await page.evaluate(id => {
    const el = document.getElementById(id);
    if (!el || el.hidden || el.disabled) return false;
    el.click();
    return true;
  }, id);
  assert(hit, 'The production button must be available: ' + id);
};
const state = () => page.evaluate(() => ({
  era: window.territoryStatus?.theatreEra,
  stop: window.territoryStatus?.stop,
  selected: window.territoryStatus?.selected,
  mode: window.territoryStatus?.mode,
  presentationMode: window.territoryStatus?.presentationMode,
  hash: location.hash,
  shown: !document.getElementById('sim-theatre-photos')?.hidden,
  photoCount: document.querySelectorAll('#sim-theatre-photos img').length
}));
const decode = selector => page.evaluate(async selector => {
  const img = document.querySelector(selector);
  if (!img) return null;
  img.closest('details').open = true;
  img.loading = 'eager';
  await img.decode();
  return [img.naturalWidth, img.naturalHeight];
}, selector);
const capture = async selector => {
  const out = process.env.SAGUNTUM_GALLERY_CAPTURE;
  if (!out) return;
  await page.evaluate(s => document.querySelector(s)?.scrollIntoView({block: 'center'}), selector);
  await page.screenshot({path:out, timeout:25000});
};
try {
  await page.goto(route('theatre', 'teatro-conjunto'), {waitUntil:'domcontentloaded'});
  await waitFor(() => window.territoryStatus?.ready && window.territoryStatus.stop === 'teatro-conjunto', undefined, 90000);
  const initial = await state();
  assert.equal(initial.era, 'current');
  assert.equal(initial.selected, 'theatre');
  assert.equal(initial.mode, threeD ? 'orbit' : 'mapa 2D');
  assert(initial.shown && initial.photoCount > 0, 'Present-day stop gallery must still load');
  assert.equal(await page.evaluate(s => !!document.querySelector(s), historyImg), false);

  await button('sim-theatre-earlier');
  await waitFor(() => window.territoryStatus?.theatreEra === 'historical');
  const earlier = await state();
  assert.equal(earlier.stop, null, 'Selecting an era must not move to a present-day stop');
  assert.equal(earlier.hash, '#simulador/theatre');
  assert.equal(earlier.presentationMode, 'theatre-pre-1990');
  if (prior) {
    assert.equal(earlier.shown, false);
    assert.equal(earlier.photoCount, 0);
    console.log(JSON.stringify({prior:true, initial, earlier}));
  } else {
    assert(earlier.shown && earlier.photoCount > 0, 'Historical overview must show its own gallery');
    assert.deepEqual(await decode(historyImg), [1072,650]);
    assert(await page.evaluate(() => Array.from(document.querySelectorAll('#sim-theatre-photos a')).some(a => a.href.includes('254_36_El_museo_arqueologico'))));
    await capture(historyImg);

    await button('sim-theatre-current');
    await waitFor(() => window.territoryStatus?.theatreEra === 'current');
    assert.equal((await state()).shown, false, 'The present-day overview keeps its previous behaviour');
    assert.equal(await page.evaluate(s => !!document.querySelector(s), historyImg), false);
    await button('sim-next');
    await waitFor(() => window.territoryStatus?.stop === 'teatro-conjunto');
    assert.equal((await state()).photoCount, initial.photoCount);
    assert.equal(await page.evaluate(s => !!document.querySelector(s), historyImg), false);

    let castle = null;
    // The same photo controls run without WebGL. Check repeat entry and
    // cross-monument navigation there, independently of model streaming.
    if (!threeD) {
      // Check entry from the overview directly (no selected stop).
      await page.evaluate(() => {location.hash = '#simulador/theatre';});
      await waitFor(() => window.territoryStatus?.selected === 'theatre' && window.territoryStatus.stop === null);
      await button('sim-theatre-earlier');
      await waitFor(() => window.territoryStatus?.theatreEra === 'historical');
      assert.deepEqual(await decode(historyImg), [1072,650]);
      await page.evaluate(() => {location.hash = '#simulador/castle/foro';});
      await waitFor(() => window.territoryStatus?.selected === 'castle' && window.territoryStatus.stop === 'foro');
      assert.equal(await page.evaluate(s => !!document.querySelector(s), historyImg), false);
      assert.deepEqual(await decode(castleImg), [1072,650]);
      castle = await state();
    }
    assert.deepEqual(errors, [], 'No uncaught exceptions');
    console.log(JSON.stringify({fixed:true, initial, earlier, castle}));
  }
} finally {
  await browser.close();
}
