// node rec.mjs <outdir> <slug>=<url> ...   (Chrome already running with --remote-debugging-port=9333)
// Records each site at 60 fps with its own animations playing. Scrolls in steps; at every stop it waits while the
// screen is still changing (Chrome's screencast only sends a frame when something on screen moves), so animations
// finish before the next scroll. Writes <outdir>/<slug>/NNNN.jpg + times.json (frame timestamps in seconds).
import { writeFileSync, mkdirSync } from 'node:fs';
const [out, ...pairs] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs = [];
for (let k = 0; k < 30 && !tabs.some((t) => t.type === 'page'); k++) { try { tabs = await (await fetch('http://127.0.0.1:9333/json')).json(); } catch {} await sleep(500); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = {}; let onFrame = null;
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Page.screencastFrame') { onFrame?.(m.params); return; }
  if (wait[m.id]) { wait[m.id](m.result); delete wait[m.id]; }
};
const send = (method, params = {}) => new Promise((r) => { const id = ++n; wait[id] = r; ws.send(JSON.stringify({ id, method, params })); });
const js = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.value;

const W = 1440, H = 960, MAX = 7200;            // record at most 7200 px of page
const STEP = 0.85 * H, GLIDE = 1200;            // each scroll: 85% of a screen, eased over 1.2 s
const QUIET = 450, MIN_HOLD = 700, MAX_HOLD = 2500, TOP_MAX = 5000; // "still" = no new frame for 450 ms

for (const pair of pairs) {
  const [slug, url] = pair.split(/=(.*)/s);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1.3333, mobile: false });
  await send('Page.navigate', { url }); await sleep(7000);
  await js('window.scrollTo(0, 0)'); await sleep(500);
  const dir = `${out}/${slug}`; mkdirSync(dir, { recursive: true });
  const frames = []; let last = 0;
  onFrame = (p) => { frames.push({ t: p.metadata.timestamp, data: p.data }); last = Date.now(); send('Page.screencastFrameAck', { sessionId: p.sessionId }); };
  // Wait until nothing has moved for QUIET ms (at least minMs, at most maxMs).
  const settle = async (minMs, maxMs) => {
    const t0 = Date.now();
    while (true) { await sleep(50); const el = Date.now() - t0; if (el >= maxMs || (el >= minMs && Date.now() - last >= QUIET)) return el; }
  };
  await send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: 1440, maxHeight: 960, everyNthFrame: 1 });
  last = Date.now();
  const holds = [await settle(1200, TOP_MAX)];
  const end = Math.min(MAX, await js('document.documentElement.scrollHeight - innerHeight'));
  let y = 0;
  while (y < end - 2) {
    const to = Math.min(end, y + STEP);
    await js(`new Promise((done) => { const a = ${y}, b = ${to}, t0 = performance.now(), d = ${GLIDE};
      const ease = (x) => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2;
      const step = (now) => { const k = Math.min(1, (now - t0) / d); scrollTo(0, a + (b - a) * ease(k)); k < 1 ? requestAnimationFrame(step) : done(); };
      requestAnimationFrame(step); })`);
    y = to;
    holds.push(await settle(MIN_HOLD, MAX_HOLD));
  }
  await sleep(600);
  await send('Page.stopScreencast'); onFrame = null;
  frames.forEach((f, i) => writeFileSync(`${dir}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64')));
  writeFileSync(`${dir}/times.json`, JSON.stringify(frames.map((f) => f.t)));
  console.log(slug, frames.length, 'frames,', (frames.at(-1).t - frames[0].t).toFixed(1), 's, stops', holds.length, 'holds ms', holds.join(' '));
}
process.exit(0);
