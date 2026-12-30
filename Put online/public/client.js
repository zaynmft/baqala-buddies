const $ = id => document.getElementById(id);
const { B, T } = Sim;
const INK = Art.INK;
const EMOTES = ['Over here!', 'Jump now!', 'Hold on!', 'Hahaha'];
const fine = (c, k) => { c.width *= k; c.height *= k; const x = c.getContext('2d'); x.scale(k, k); return x; };
const coarse = matchMedia('(pointer: coarse)').matches;
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem('baqala') || '{}') || {}; } catch (e) {}
  d = { name: '', k: 0, skin: 0, hat: 0, face: 0, neck: 0, rope: 0, coins: {}, cleared: 0, lock: 1, ...d };
  if ((d.v || 0) < 3 && d.v !== undefined) { const h = [0, 1, 2, 3, 4, 0, 6, 7, 0, 5, 8, 9, 0, 10, 11][d.hat] || 0, f = { 5: 2, 8: 5, 12: 7 }[d.hat] || 0; d.hat = h; d.face = f; d.neck = d.rope === 4 ? 3 : 0; d.v = 3; }
  if (!d.v) { if (d.cleared === 9) d.cleared = 10; d.v = 3; }
  return { d, save() { try { localStorage.setItem('baqala', JSON.stringify(d)); } catch (e) {} } };
})();
const ME = () => G.rp ? G.rp.f : G.me;
const who = i => G.rp ? G.rp.pl[i] : G.room && G.room.players[i];
const label = i => (G.rp ? G.rp.pl[i] : G.room.players[i] || { name: '' }).name;
const LAST = Levels.LEVELS.length - 1;
const secTotal = () => Object.keys(store.d.sec || {}).length, owns = o => coinTotal() >= o.need && secTotal() >= (o.sec || 0);
const coinTotal = () => Object.values(store.d.coins).reduce((a, m) => a + [1, 2, 4].filter(b => m & b).length, 0);

const G = { ws: null, id: 0, code: '', token: '', room: null, S: null, D: null, me: -1, ep: -1, pend: [], seq: 0, out: [], ping: 0, lv: 0, off: [], phase: 'home', retry: 0, emotes: {}, pings: [], clock: 0, bot: null };

function show(p) {
  G.phase = p; if (p !== 'replay') G.rp = null;
  $('home').classList.toggle('hidden', p !== 'home'); $('lobby').classList.toggle('hidden', p !== 'lobby');
  $('hud').classList.toggle('hidden', p !== 'play'); $('touch').classList.toggle('hidden', !(coarse && p === 'play'));
  $('result').classList.toggle('hidden', p !== 'result'); $('select').classList.toggle('hidden', p !== 'select'); if (p !== 'play') $('arms').classList.add('hidden'); if (p !== 'play') { $('pause').classList.add('hidden'); $('card').classList.add('hidden'); $('hold').classList.add('hidden'); }
  document.body.classList.toggle('playing', p === 'play');
  if (p !== 'play') { Sound.music(-1); unlock(); }
}
let noteT = 0;
function note(t) { const n = $('note'); n.textContent = t; n.classList.add('show'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('show'), 2600); }
const tx = o => { if (G.ws && G.ws.readyState === 1) G.ws.send(JSON.stringify(o)); };
const look = () => Object.fromEntries(Wear.SETS.map(([key,, L]) => [key, L[store.d[key]] && owns(L[store.d[key]]) ? store.d[key] : 0]));

function connect(code) {
  const name = $('name').value.trim();
  if (name) { store.d.name = name; store.save(); }
  $('homeMsg').textContent = 'Opening the shop...';
  let token = '';
  try { const q = JSON.parse(sessionStorage.getItem('bbRoom') || 'null'); if (q && q.code === code) token = q.token; } catch (e) {}
  const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  G.ws = ws;
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', code, token, name, k: store.d.k, look: look() }));
  ws.onmessage = e => { if (G.ws === ws) recv(JSON.parse(e.data)); };
  ws.onclose = () => {
    if (G.ws !== ws) return;
    G.ws = null;
    if (G.code && G.retry < 8) { G.retry++; note('Connection lost. Getting you back in...'); setTimeout(() => connect(G.code), 900); }
    else if (G.phase !== 'home') { home('You were disconnected from the room.'); }
    else if ($('homeMsg').textContent === 'Opening the shop...') $('homeMsg').textContent = 'Could not reach the server. Check your connection and try again.';
  };
}
function home(msg) { G.code = ''; G.room = null; G.S = null; G.retry = 0; history.replaceState(null, '', location.pathname); $('joinRow').classList.remove('hidden'); $('create').textContent = 'Open a new room'; $('create').onclick = () => connect(''); $('homeMsg').textContent = msg || ''; show('home'); }

function recv(m) {
  if (m.t === 'hi') {
    G.id = m.id; G.code = m.code; G.token = m.token; G.retry = 0; G.seq = m.ack; G.pend = []; G.ep = -1;
    try { sessionStorage.setItem('bbRoom', JSON.stringify({ code: m.code, token: m.token })); } catch (e) {}
    history.replaceState(null, '', '?room=' + m.code);
  } else if (m.t === 'err') {
    if (G.phase === 'lobby' || G.phase === 'result' || G.phase === 'select') { $('lobbyMsg').textContent = m.text; note(m.text); }
    else { const w = G.ws; G.ws = null; if (w) w.close(); home(m.text); }
  } else if (m.t === 'room') {
    const was = G.phase; G.room = m; G.me = m.players.findIndex(p => p.id === G.id);
    if (m.phase === 'lobby') { G.S = null; G.lv = Math.min(G.lv, store.d.cleared, LAST); if (was !== 'lobby') show('lobby'); drawLobby(); }
    else if (m.phase === 'select') { G.S = null; if (was !== 'select') show('select'); drawSelect(); }
    else if (m.phase === 'play') { if (was !== 'play') show('play'); }
    else if (m.phase === 'result' && was === 'replay') return;
    else if (m.phase === 'result' && was !== 'result') { if (was === 'play' && G.clip && G.clip.lv === m.res.lv) replay(G.clip, m.res); else finish(m.res); G.clip = null; }
    else if (m.phase === 'result') resultButtons();
  } else if (m.t === 'clip') G.clip = m;
  else if (m.t === 's') { if (!G.rp) state(m); }
  else if (m.t === 'note') note(m.text);
  else if (m.t === 'e') { G.emotes[m.id] = { e: m.e, t: 130 }; Sound.play('emote'); }
  else if (m.t === 'p') { G.pings.push({ x: m.x, y: m.y, id: m.id, t: 200 }); Sound.play('ping'); }
  else if (m.t === 'pong') { const v = performance.now() - m.at; G.ping = G.ping ? G.ping * 0.7 + v * 0.3 : v; }
}
setInterval(() => { if (G.phase === 'play') tx({ t: 'ping', at: performance.now() }); }, 2000);

function state(m) {
  const s = m.s, fresh = s.ep !== G.ep || !G.S;
  if (fresh) {
    const newLv = !G.D || G.lvOn !== s.lv || s.t < 5;
    G.ep = s.ep; G.D = Levels.def(s.lv, s.n === 1); G.lvOn = s.lv; G.pend = [];
    G.off = s.P.map(() => [0, 0]); FX.reset(s, G.D);
    if (newLv) intro(s.lv);
    Sound.music(SONG(G.D.world)); G.offE = s.E.map(() => [0, 0]); G.bst = s.bo ? s.bo.st : -1;
  }
  const old = fresh ? null : G.S.P.map(p => [p.x, p.y]), oldE = fresh ? null : G.S.E.map(e => [e.x, e.y, e.dead]);
  G.pend = G.pend.filter(q => q.n > m.ack);
  if (G.pend.length > 45) G.pend.splice(0, G.pend.length - 45);
  for (const q of G.pend) { const inp = s.inp.slice(); inp[G.me] = q.v; Sim.step(s, G.D, inp); }
  if (old) s.P.forEach((p, i) => {
    const o = G.off[i], dx = old[i][0] + o[0] - p.x, dy = old[i][1] + o[1] - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 60) o[0] = o[1] = 0; else { o[0] = dx; o[1] = dy; }
  });
  if (oldE) s.E.forEach((e, i) => {
    const o = G.offE[i] || (G.offE[i] = [0, 0]), q = oldE[i]; if (!q || q[2] || e.dead) { o[0] = o[1] = 0; return; }
    const dx = q[0] + o[0] - e.x, dy = q[1] + o[1] - e.y; if (Math.abs(dx) + Math.abs(dy) > 70) o[0] = o[1] = 0; else { o[0] = dx; o[1] = dy; }
  });
  G.S = s;
}
const SONG = w => [0, 1, 3, 4, 5, 6][w];

function intro(lv) {
  const L = Levels.LEVELS[lv], c = $('card');
  $('cardNo').textContent = 'LEVEL ' + (lv + 1) + ' · ' + Art.WORLDS[L.world].name.toUpperCase();
  $('cardName').textContent = L.name; $('cardPlace').textContent = L.place + ', ' + L.era; $('cardAr').textContent = L.ar; const TW = { goat: 'GOAT RODEO', karak: 'TAKEAWAY ORDER' }[L.twist]; $('cardTwist').textContent = TW || ''; $('cardTwist').classList.toggle('hidden', !TW);
  c.classList.remove('hidden'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
  Sound.play('stamp'); FX.iris = 0; setTimeout(() => c.classList.add('hidden'), 2600);
  $('hudLv').textContent = (lv + 1) + '. ' + L.name;
}

const keys = new Set(), touch = { x: 0, y: 0, j: 0, g: 0, ab: 0, act: 0, sw: 0 }, mouse = { x: 0, y: 0, l: false, r: false, used: false };
const typing = () => document.activeElement && document.activeElement.tagName === 'INPUT' && !document.activeElement.readOnly;
addEventListener('keydown', e => {
  Sound.unlock(); if (G.phase === 'replay') { if (!e.repeat) skipReplay(); return; }
  if (typing() || G.phase !== 'play') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') { pause(!paused()); return; }
  if (paused()) return;
  if (['ShiftLeft', 'ShiftRight', 'AltLeft', 'AltRight', 'F3', 'Slash', 'Quote'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyM' || e.code === 'KeyZ') { mapView(); return; }
  if (e.code === 'Equal' || e.code === 'NumpadAdd') { zoomBy(1); return; } if (e.code === 'Minus' || e.code === 'NumpadSubtract') { zoomBy(-1); return; }
  keys.add(e.code);
  if (/^Digit[1-4]$/.test(e.code)) tx({ t: 'e', e: +e.code[5] - 1 });
  if (e.code === 'KeyF') { const w = mouse.used ? toWorld(mouse.x, mouse.y) : pingSpot(); if (w) tx({ t: 'p', x: w[0], y: w[1] }); }
});
addEventListener('keyup', e => keys.delete(e.code));
const letGo = () => { keys.clear(); mouse.l = mouse.r = false; touch.x = touch.y = touch.j = touch.g = touch.ab = touch.act = 0; };
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (G.phase === 'play') tx({ t: 'i', q: [[++G.seq, 0, 1, -1]] }); } });
const cv = $('game');
const paused = () => !$('pause').classList.contains('hidden');
const locked = () => document.pointerLockElement === cv;
let meant = false, lockAt = 0;
function lock() { if (coarse || !store.d.lock || locked() || G.phase !== 'play' || paused() || !$('arms').classList.contains('hidden') || !cv.requestPointerLock || performance.now() - lockAt < 1300) return; try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (e) {} }
function unlock() { if (locked()) { meant = true; document.exitPointerLock(); } }
function pause(on) { if (G.phase !== 'play') return; $('pause').classList.toggle('hidden', !on); if (on) { letGo(); unlock(); } else lock(); }
document.addEventListener('pointerlockchange', () => { if (locked()) { mouse.used = true; return; } lockAt = performance.now(); const m = meant; meant = false; mouse.l = mouse.r = false; if (!m && G.phase === 'play' && $('arms').classList.contains('hidden')) pause(true); });
cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (locked()) { if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; mouse.x = Math.max(0, Math.min(innerWidth, mouse.x + e.movementX)); mouse.y = Math.max(0, Math.min(innerHeight, mouse.y + e.movementY)); } else { mouse.x = e.clientX; mouse.y = e.clientY; } mouse.used = true; });
cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || G.phase !== 'play') return; if (!locked()) { mouse.x = e.clientX; mouse.y = e.clientY; lock(); } mouse.used = true; });
const inPlay = () => G.phase === 'play' && !paused();
for (const n of ['mousedown', 'mouseup', 'auxclick', 'contextmenu', 'dragstart', 'selectstart']) addEventListener(n, e => {
  if (!inPlay()) return;
  if (e.button || n === 'contextmenu' || n === 'dragstart' || n === 'selectstart') e.preventDefault();
  const on = n === 'mousedown' && (e.target === cv || locked());
  if (n === 'mousedown' || n === 'mouseup') { if (e.button === 0 && (on || n === 'mouseup')) mouse.l = on; if (e.button === 2 && (on || n === 'mouseup')) mouse.r = on; }
}, { capture: true, passive: false });
cv.addEventListener('wheel', e => { if (!inPlay()) return; e.preventDefault(); wheel += e.deltaY; if (Math.abs(wheel) > 45) { zoomBy(wheel > 0 ? -1 : 1); wheel = 0; } }, { passive: false });
let wheel = 0;
function zoomBy(d) { const v = Math.max(1, Math.min(view.norm + 2, (view.want || view.norm) + d)); if (v !== view.want) { view.want = v; view.map = 0; note(v === view.norm ? 'Normal zoom' : v < view.norm ? 'Zoomed out' : 'Zoomed in'); } }
function mapView() { if (view.map) { view.want = view.map; view.map = 0; } else { view.map = view.want || view.norm; view.want = 1; } }
document.addEventListener('pointerdown', () => { Sound.unlock(); if (G.phase === 'replay') skipReplay(); });
{
  const st = $('stick'), kn = st.firstElementChild; let id = null;
  const mv = e => { const r = st.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const L = Math.max(1, Math.hypot(x, y)); x /= L; y /= L; touch.x = x; touch.y = y; kn.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  st.addEventListener('pointerdown', e => { id = e.pointerId; st.setPointerCapture(id); mv(e); });
  st.addEventListener('pointermove', e => { if (e.pointerId === id) mv(e); });
  for (const n of ['pointerup', 'pointercancel']) st.addEventListener(n, () => { id = null; touch.x = touch.y = 0; kn.style.transform = ''; });
  document.querySelectorAll('.tb').forEach(b => {
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); touch[b.dataset.b] = 1; b.classList.add('down'); });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { touch[b.dataset.b] = 0; b.classList.remove('down'); });
  });
}

const view = { s: 3, w: 480, h: 270, x: 0, y: 100, dpr: 1 };
const toWorld = (px, py) => [px * view.dpr / view.s + view.x, (view.flip ? cv.height - py * view.dpr : py * view.dpr) / view.s + view.y];
function pingSpot() { const p = G.S && G.S.P[ME()]; if (!p) return null; const q = autoAim(p, 0); return q ? [q.x, q.y] : [Sim.cx(p), p.y - 24]; }
function autoAim(p, m) {
  const dir = (m & B.R ? 1 : 0) - (m & B.L ? 1 : 0), dn = m & B.DN;
  const x = dir ? dir : p.f * 0.35;
  return Sim.aim(G.S, G.D, ME(), x, dn ? 1 : -1, 0.15) || Sim.aim(G.S, G.D, ME(), p.f, 0.5, -0.2) || Sim.aim(G.S, G.D, ME(), 0, 1, -1);
}
const hold = { q: 0, r: 0, fire: 0 };
function readInput() {
  const p = G.S.P[ME()], k = c => keys.has(c); let m = 0;
  if (paused()) return [0, 1, -1];
  if (k('KeyA') || k('ArrowLeft') || touch.x < -0.35) m |= B.L;
  if (k('KeyD') || k('ArrowRight') || touch.x > 0.35) m |= B.R;
  if (k('Space') || touch.j) m |= B.J;
  if (k('KeyW') || k('ArrowUp') || touch.y < -0.5) m |= B.UP;
  if (k('KeyS') || k('ArrowDown') || touch.y > 0.55) m |= B.DN;
  const auto = k('KeyJ') || touch.g;
  if (k('ShiftLeft') || k('ShiftRight') || auto) m |= B.G;
  const bo = G.S.bo, fight = bo && bo.st === 3 && p.wp > 0, shoot = mouse.r || k('KeyK') || touch.ab;
  const near = fight && [...G.D.vends.map(v => v.x), G.D.boss.rack].some(x => Math.abs(Sim.cx(p) - x * T - 16) < 26) && p.g, gun = mouse.l || k('KeyL') || fight && touch.act && !near;
  if (mouse.l && !hold.l && !fight && (hold.tip = (hold.tip || 0) + 1) < 4) note('Grapple with Shift. Left click fires your weapon in boss fights'); hold.l = mouse.l;
  if (shoot) m |= B.AB; if (fight && gun) m |= B.FIRE;
  if (k('KeyE') || touch.act && (!fight || near)) m |= B.ACT;
  hold.q = k('KeyQ') ? hold.q + 1 : 0; hold.r = k('KeyR') ? hold.r + 1 : 0;
  if (hold.q === 36) m |= B.QUIT;
  if (hold.r === 60) tx({ t: 'retry' });
  const h = hold.q && hold.q < 36 ? [hold.q / 36, 'Going back to the checkpoint'] : hold.r && hold.r < 60 ? [hold.r / 60, 'Sending everyone back'] : null;
  $('hold').classList.toggle('hidden', !h);
  if (h) { $('hold').firstElementChild.textContent = h[1]; $('hold').lastElementChild.style.transform = `scaleX(${h[0]})`; }
  let ax = p.f * 0.8, ay = -1;
  G.aimAt = null;
  if (mouse.used && !auto && !coarse) { const w = toWorld(mouse.x, mouse.y); ax = w[0] - Sim.cx(p); ay = w[1] - Sim.cy(p) + 2; G.aimAt = Sim.aim(G.S, G.D, ME(), ax, ay, 0.93); }
  else { const q = autoAim(p, m); G.aimAt = q; if (q && (m & B.G)) { ax = q.x - Sim.cx(p); ay = q.y - Sim.cy(p) + 2; } }
  if (p.R.m === 2 && p.R.k === 8) { const C = v => Math.round(Math.max(-127, Math.min(127, v))); if (mouse.used && !auto && !coarse) { const w = toWorld(mouse.x, mouse.y); return [m, C(w[0] - Sim.cx(p)), C(w[1] - Sim.cy(p))]; } return [m, (m & (B.L | B.R) || !hold.hx ? (hold.hx = p.f) : hold.hx) * 74, m & B.UP ? -96 : m & B.DN ? 6 : -34]; } hold.hx = 0;
  const grab = (m & B.G) && !hold.g; hold.g = m & B.G;
  if ((shoot || p.cg > 0) && !(m & B.G) && !(mouse.used && !coarse)) {
    const q = G.S.E.filter(e => !e.dead && e.k !== 5 && (Sim.cx(e) - Sim.cx(p)) * p.f > 0 && Math.hypot(Sim.cx(e) - Sim.cx(p), Sim.cy(e) - Sim.cy(p)) < 190).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (m & B.UP) { ax = p.f * 20; ay = -60; } else if (q) { ax = Sim.cx(q) - Sim.cx(p); ay = Sim.cy(q) - Sim.cy(p); } else { ax = p.f * 60; ay = 0; }
  }
  if (fight && (shoot || gun || p.cg > 0) && !grab && !(mouse.used && !coarse && !auto)) { const side = Sim.cx(p) < bo.x ? 0 : 1, w = bo.wk > 400 ? Sim.WEAK[side] : [0, 0]; ax = bo.x + w[0] - Sim.cx(p); ay = bo.y + w[1] - Sim.cy(p); }
  if (G.S.ck && G.S.ck.by === ME() && (k('KeyK') || coarse || !mouse.used)) { const q = G.S.P.filter((z, i) => i !== ME() && !z.dead && !z.out).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (q) { ax = q.x - p.x; ay = q.y - p.y - Math.abs(ax) * 0.45 - 6; } }
  const L = Math.max(Math.abs(ax), Math.abs(ay), 0.001);
  return [m, Math.round(ax / L * 127), Math.round(ay / L * 127)];
}
function simTick() {
  const s = G.S; if (!s || G.me < 0 || !s.P[ME()]) return;
  const v = G.bot ? G.bot(s) : readInput(), n = ++G.seq;
  G.pend.push({ n, v }); G.out.push([n, ...v]);
  if (G.out.length >= 2) { tx({ t: 'i', q: G.out }); G.out = []; }
  const inp = s.inp.slice(); inp[G.me] = v;
  Sim.step(s, G.D, inp);
}

const FX = {
  parts: [], drips: [], rings: [], A: [], shake: 0, red: 0, iris: 0, pulse: [], flakes: [],
  reset(s, D) {
    this.parts = []; this.drips = []; this.rings = []; this.pulse = [];
    this.A = s.P.map(() => ({ q: 1, qv: 0, rot: 0, run: 0, puff: 0, g: 1, R: 0, dead: 0, ds: 0, k: -1, vy: 0, out: 0, pop: 1, ca: -1, ch: 0, sl: 0, sv: 0, vx: 0, st: 0 }));
    this.ceil = []; for (let x = 0; x < D.W; x++) if (Sim.SOLID[D.g[x]]) this.ceil.push([x * T, T, 0]);
    this.tiles = Art.tiles(D); Fx.reset(); PuzDraw.reset(s, D); this.pz = null; this.scene = this.scene && this.sn === D.scene ? this.scene : Art.scene(D); this.sn = D.scene;
    Power.reset(s); this.yell = null; this.beat = -1; this.sky = Art.skyline(D.world); this.prev = null; this.F = s.E.map(() => ({})); this.trail = [];
    const p = s.P[ME()] || s.P[0]; view.x = p.x - view.w / 2; view.y = p.y - view.h * 0.6;
  },
  burst(x, y, n, cols, sp, up = 0, g = 0.16) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.8); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g, l: 26 + Math.random() * 22, c: cols[i % cols.length], z: Math.random() < 0.4 ? 3 : 2 }); } if (this.parts.length > 500) this.parts.splice(0, this.parts.length - 500); },
  puff(x, y, n, c, v = 0.5) { for (let i = 0; i < n; i++) this.parts.push({ x: x + (Math.random() - 0.5) * 12, y: y - Math.random() * 3, vx: (Math.random() - 0.5) * v * 3, vy: -Math.random() * v, g: -0.005, l: 14 + Math.random() * 14, c, z: 3 }); },
  drop(p, a, d, n, up) { const z = p.w / 16, rx = Math.cos(a.rot), ry = Math.sin(a.rot); for (let i = 0; i < n; i++) { const u = d * (6 + Math.random() * 4) * z, h = 24 * z; this.drips.push({ x: Sim.cx(p) + u * rx + h * ry, y: p.y + p.h + u * ry - h * rx, vx: p.vx * 0.55 + d * (0.3 + Math.random() * 0.9), vy: Math.min(0, p.vy * 0.4) - up * (0.6 + Math.random() * 0.7), r: (1 + Math.random() * 0.9) * z, l: 100, s: 0 }); } if (this.drips.length > 140) this.drips.splice(0, this.drips.length - 140); },
  slosh(p, a) {
    const ax = Math.max(-2, Math.min(2, p.vx - a.vx)), d0 = Math.sign(p.vx) || p.f; a.vx = p.vx; a.sv += -ax * 0.11 - a.sl * 0.05; if (a.run) a.sv += Math.sin(a.run * 2) * 0.02; a.sv *= 0.93; a.sl += a.sv; if (Math.abs(a.sl) > 1.1) { a.sl = Math.sign(a.sl) * 1.1; a.sv *= 0.4; }
    const d = Math.sign(a.sl) || 1, k = Math.floor(a.run / Math.PI); if (a.wet) a.wet--;
    if (Math.abs(a.sl) > 0.55 && !a.wet) { this.drop(p, a, d, 2 + (Math.random() * 3 | 0), 1.5); a.wet = 14; }
    if (a.run && k !== a.st) { a.sv -= d0 * 0.035; this.drop(p, a, k % 2 ? -d0 : d0, 1 + (Math.random() < 0.35 ? 1 : 0), 1.3); } a.st = a.run ? k : 0;
    if (!p.g && Math.hypot(p.vx, p.vy) > 2.4 && G.clock % 7 === 0) this.drop(p, a, Math.random() < 0.5 ? -1 : 1, 1, 0.5);
  },
  ring(x, y, c, r = 18) { this.rings.push({ x, y, c, t: 0, r }); },

  says: [], say(x, y, t) { this.says.push({ x, y, t, l: 46 }); }, clock3() { return G.clock % 3 === 0; },

  watch(s, D) {
    Power.watch(s); this.fx(s, D); if (this.pz) { const v = PuzDraw.watch(s, D, this.pz); this.pz = { ...v, sec: s.sec, tm: s.tm, mid: s.mid, bo: s.bo ? { sd: s.bo.sd, tink: s.bo.tink } : null }; } else this.pz = { ...PuzDraw.watch(s, D, null), sec: s.sec, tm: s.tm, mid: s.mid, bo: s.bo ? { sd: s.bo.sd } : null };
    const pv = this.prev, W = Art.WORLDS[D.world];
    s.P.forEach((p, i) => {
      const a = this.A[i], S = Art.SNACKS[p.k], x = Sim.cx(p), y = p.y + p.h, mine = i === ME();
      if (a.k >= 0 && a.k !== p.k) { this.burst(x, y - 13, 16, [S.col, S.light, '#fff4dc'], 2); this.ring(x, y - 13, S.light, 30); a.qv = 0.25; Sound.play('swap'); }
      a.k = p.k;
      if (p.bn && p.vy < -1.5 && a.vy > 2.3 && s.cz && s.cz.e.includes('bounce')) Sound.play('boing');
      if (p.dead && !a.dead) { this.burst(x, y - 13, 34, [S.col, S.dark, S.light, '#fff4dc'], 2.6, 1.2); this.ring(x, y - 13, '#fff', 34); if (mine) this.shake = 8; Sound.play('die'); }
      if (!p.dead && a.dead) { a.pop = 0; this.puff(x, y, 8, '#fff4dc'); }
      a.dead = p.dead;
      if (p.out && !a.out) { this.burst(x, y - 12, 18, ['#ffd23f', '#fff4dc', S.col], 2.2, 1.5); Sound.play('check'); a.out = p.out; }
      if (p.dead || p.out) { a.R = 0; return; }
      if (p.k === 0) { if (p.g && !a.g && a.vy > 1.5) { const n = Math.min(5, 1 + a.vy | 0); this.drop(p, a, -1, n, 1.4 + a.vy * 0.16); this.drop(p, a, 1, n, 1.4 + a.vy * 0.16); } this.slosh(p, a); }
      if (p.g && !a.g && a.vy > 2) { a.qv -= Math.min(0.34, a.vy * 0.05); this.puff(x, y, Math.min(8, a.vy | 0), W.top); if (a.vy > 3) Sound.play('land'); }
      if (!p.g && a.g && p.vy < -3) { a.qv += 0.2; this.puff(x, y, 4, W.top); if (p.vy > -5.2) Sound.play('jump'); }
      if (p.vy < a.vy - 5 && !p.g) { a.qv += 0.3; if (p.k === 0 && a.ch) { Sound.play('fizz'); this.burst(x, y, 24, ['#fff', S.light, '#c98a5a'], 2.4, -1); this.ring(x, y, S.light, 24); } else if (a.vy > 1) { Sound.play('bounce'); this.ring(x, y, '#fff', 16); } }
      if (p.k === 0 && a.ch && !p.ch && p.vy < -3.6 && a.vy >= p.vy + 2 && a.vy <= p.vy + 5) { Sound.play('fizz'); this.burst(x, y, 18, ['#fff4dc', S.light, S.col], 2.2, -1); }
      a.ch = p.ch;
      if (p.ds && !a.ds) { Sound.play('dash'); this.burst(x - p.f * 6, y - 8, 12, ['#8f5029', '#c07a45', S.col], 1.8); }
      if (p.ds) this.parts.push({ x: x - p.f * 11, y: y - 4 - Math.random() * 20, vx: -p.f * 0.6, vy: -Math.random() * 0.5, g: -0.02, l: 16, c: Math.random() < 0.5 ? '#8f5029' : '#c07a45', z: 3 });
      if (p.k === 0 && p.ch > 4 && G.clock % 4 === 0) this.parts.push({ x: x + (Math.random() - 0.5) * 8, y: p.y, vx: (Math.random() - 0.5) * 0.8, vy: -1 - p.ch / 40, g: 0.04, l: 14, c: '#fff4dc', z: 2 });
      a.ds = p.ds; a.vy = p.vy; a.g = p.g;
      if (a.ca >= 0 && p.ca < 0) { a.qv += 0.18; Sound.play('throw'); }
      a.ca = p.ca;
      const m = p.R.m;
      if (m !== a.R) {
        if (m === 1) { Sound.play('shoot'); a.qv += 0.1; this.ring(x, y - 15, S.rope, 13); a.rt = 0; }
        if (m === 2) { const q = Sim.anchor(s, D, p.R); this.burst(q.x, q.y, 12, [S.rope, S.light, '#fff4dc'], 1.9); this.ring(q.x, q.y, S.rope, 20); this.pulse.push({ x: q.x, y: q.y, t: 0, c: S.rope }); a.rt = 0; Sound.play(p.R.k === 3 ? 'friend' : 'stick'); if (p.R.k === 3 && this.A[p.R.i]) this.A[p.R.i].qv += 0.14; }
        if (m === 3 && a.R === 1 && p.R.lk !== undefined) { const c = Sim.SOLID[Sim.tile(D, Math.floor(p.R.x / T), Math.floor(p.R.y / T))]; if (c) { this.burst(p.R.x, p.R.y, 6, ['#fff', '#ffd23f'], 1.5); Sound.play('clink'); } }
        a.R = m;
      }
      a.rt = (a.rt || 0) + 1;
    });
    if (pv) {
      s.K.forEach((k, i) => { if (k >= 15 && pv.bell[i] < 15 || k > pv.bell[i] + 12) { const q = D.cords[i], X = q.x * T + 8, Y = q.y * T + 8; if (Math.abs(X - view.x - view.w / 2) > view.w * 0.8) return; Sound.play('bell'); this.ring(X, Y, '#fff', 40); this.ring(X, Y, '#ffd23f', 62); this.burst(X, Y, 16, ['#ffd23f', '#fff', '#f0a020'], 2.6); this.say(X, Y - 20, 'DING!'); } });
      if (s.n > 1) { s.P.forEach((p, i) => { const w = pv.wait[i]; if (p.wait && !w) { Sound.play('warn'); const b = s.bo && s.bo.st === 3, nm = label(i); if (i !== ME() && !s.over) G.hint = { t: 420, s: nm + (b ? ' is out of respawns. Beat the boss without them' : ' is out of respawns. Reach the next flag to bring them back. Stuck? Hold R') }; } if (!p.wait && w && !p.dead) { this.ring(Sim.cx(p), Sim.cy(p), '#ffd23f', 50); this.say(Sim.cx(p), p.y - 16, 'BACK IN!'); Sound.play('check'); } }); if (s.over && !pv.over) { Sound.play('roar'); G.hint = null; } }
      s.coins.forEach((c, i) => { if (c && !pv.coins[i]) { const q = D.coins[i]; this.burst(q.x * T + 8, q.y * T + 8, 20, ['#ffd23f', '#fff0a8', '#fff'], 2.2, 0.6, 0.06); this.ring(q.x * T + 8, q.y * T + 8, '#ffd23f', 28); Sound.play('coin'); } });
      if (s.cp > pv.cp) { const c = D.cps[s.cp]; this.burst(c.x * T + 8, c.y * T - 30, 26, ['#ffd23f', '#e23d3d', '#29a99b', '#fff4dc'], 2.4, 1.5); Sound.play('check'); }
      s.D.forEach((v, i) => { if (v && !pv.D[i]) Sound.play('door'); }); if (s.n === 1) D.plates.forEach((q, i) => { if (q.tm && s.S[i] > 0 && s.S[i] < q.tm - 2 && s.S[i] % 20 === 0) Sound.play('tick3'); });
      s.I.forEach((v, i) => { if (v && !pv.I[i]) { const q = D.ices[i]; for (let j = 0; j < q.h; j++) this.burst(q.x * T + 8, (q.y + j) * T + 8, 7, q.crack ? ['#b5a088', '#8a7660', '#5c4c3c'] : q.net ? ['#ff7a1f', '#8a5230', '#ffe27a'] : ['#d9f6ff', '#9be2ff', '#fff'], 1.8); Sound.play('melt'); } });
      s.X.forEach((v, i) => { if (v >= Sim.CRUMBLE && pv.X[i] < Sim.CRUMBLE) { const q = D.crumbles[i]; this.burst(q.x * T + 8, q.y * T + 8, 16, ['#5c3a28', '#8a5230', '#ff7a1f'], 1.6); Sound.play('clink'); } });
      s.E.forEach((e, i) => {
        const o = pv.E[i], x = Sim.cx(e), y = e.y + e.h; if (!o) return; const C = FOEC[e.k];
        if (e.dead && !o.dead) {
          if (e.how === 'stomp') { Sound.play('squash'); this.ring(x, y - 6, '#fff', 26); if (0) this.say(x, y - 22, ['SPLAT!', 'CRUNCH!', 'BONK!', 'YUM!'][(s.t + i) % 4]); this.shake = Math.max(this.shake, 4); } else Sound.play(e.how === 'water' ? 'flood' : 'smallboom');
          this.burst(x, y - 8, 22, C, 2.6, 1.2);
        } else if (!e.dead && o.dead) { this.puff(x, y, 10, '#fff4dc', 1); Sound.play('spawn'); }
        if (e.hb >= 0 && o.hb < 0) Sound.play('squeak'); if (e.thr > 60 && !o.thr) Sound.play('throw');
        if (e.k === 4) { if (e.ch === 2 && o.ch !== 2) Sound.play('bleat'); if (e.ch > 26 && this.clock3()) this.puff(x - e.d * 10, y, 1, '#e6dcc4', 0.6); if (e.st > 160 && !(o.st > 160)) { Sound.play('slam'); this.shake = Math.max(this.shake, 8); this.puff(x + e.d * 12, y, 10, '#e6dcc4', 2); } }
      });
      s.P.forEach((p, i) => { if (p.tp === 13 && pv.tp[i] !== 13) { Sound.play('warp'); this.ring(Sim.cx(p), Sim.cy(p), '#c9a0ff', 34); this.burst(Sim.cx(p), Sim.cy(p), 18, ['#c9a0ff', '#4cc3f5', '#fff'], 2.4); } if (p.st.prank > pv.pk[i]) { this.say(Sim.cx(p), p.y - 14, 'OOPS!'); Sound.play('laugh'); } });
      s.E.forEach((e, i) => { const o = pv.E[i]; if (!o || e.k !== 5) return; const x = Sim.cx(e), y = e.y + e.h; if (e.rd >= 0 && o.rd < 0) { Sound.play('bleat'); this.ring(x, y - 12, '#ffd23f', 30); this.say(x, y - 44, 'YEEHAW!'); } if (e.rd >= 0) { if (e.g && Math.abs(e.vx) > 1.2 && G.clock % 13 === 0) { Sound.play('gallop'); this.puff(x - e.d * 12, y, 3, '#e6dcc4', 0.9); } if (!e.g && o.g && e.vy < -3) Sound.play('boing'); } if (o.rd >= 0 && e.rd < 0 && e.st > 90 && !e.dead) { Sound.play('slam'); this.shake = 9; this.puff(x + e.d * 12, y, 12, '#fff', 2); this.say(x, y - 40, 'WHOA!'); } });
      s.P.forEach((p, i) => { if (p.bp > 43 && !(pv.bp[i] > 43)) { Sound.play('dink'); Sound.play('boing'); this.burst(Sim.cx(p), Sim.cy(p), 14, ['#fff', '#ffd23f', Art.SNACKS[p.k].col], 2.4); this.say(Sim.cx(p), p.y - 10, ['BONK!', 'OOF!', 'YALLA!'][i % 3]); if (i === ME()) this.shake = 8; } });
      if (s.ck && pv.ck) { const k = s.ck, o = pv.ck, K = ['#c9803a', '#fff4dc', '#8a5230'];
        if (k.by >= 0 && o.by !== k.by) { Sound.play('sip'); this.ring(k.x, k.y, '#ffd98a', 20); if (o.st === 1) this.say(k.x, k.y - 16, 'CAUGHT!'); }
        if (k.st === 1 && o.st !== 1 && o.by >= 0) Sound.play('throw');
        if (k.st === 2 && o.st !== 2) { Sound.play('smash'); this.burst(k.x, k.y, 30, K, 2.6, 0.8); this.say(k.x, k.y - 12, k.boom !== o.boom ? 'BOOM!' : 'SPILLED!'); if (k.boom !== o.boom) { Sound.play('boom'); this.shake = 20; this.burst(k.x, k.y, 60, ['#ff7a1f', '#ffe27a', '#fff', '#c9803a'], 5, 1); this.ring(k.x, k.y, '#fff', 60); this.ring(k.x, k.y, '#ff7a1f', 46); } G.hint = { t: 260, s: 'The cup is back at the flag. Hold Q to go and get it.' }; }
        if (k.st === 0 && o.st === 2) { this.puff(k.x, k.y, 10, '#fff4dc', 1); Sound.play('spawn'); }
        if (k.by >= 0 && k.ht > Sim.HOT * 0.7) { const z = k.ht > Sim.HOT * 0.9 ? 8 : 20; if (Math.floor(k.ht / z) !== Math.floor(o.ht / z)) Sound.play('tick3'); } }
      if (s.cz) this.chaos(s, D, pv);
      if (s.T !== pv.T) { Sound.play('flip'); D.blocks.forEach(b => { if (b.c === s.T) for (let k = 0; k < b.w; k++) this.puff((b.x + k) * T + 8, (b.y + b.h / 2) * T, 2, '#fff', 0.6); }); }
      s.Q.forEach((v, i) => { const q = D.frags[i]; if (v === 1 && pv.Q[i] === 0) Sound.play('creak'); if (v >= Sim.FRAG && pv.Q[i] < Sim.FRAG) { this.burst((q.x + q.w / 2) * T, q.y * T + 4, 16, ['#a8743c', '#5c3a28', '#e0b060'], 1.8); Sound.play('clink'); } });
      if (s.bo && pv.bo) this.boss(s, D, pv.bo);
      if (s.win && !pv.win) Sound.play('win');
    }
    this.prev = { bell: s.K.slice(), wait: s.P.map(p => p.wait), over: s.over, coins: s.coins.slice(), cp: s.cp, D: s.D.slice(), I: s.I.slice(), X: s.X.slice(), Q: s.Q.slice(), T: s.T, E: s.E.map(e => ({ dead: e.dead, hb: e.hb, thr: e.thr, ch: e.ch, st: e.st, rd: e.rd, g: e.g })), bp: s.P.map(p => p.bp), ck: s.ck ? { ...s.ck } : null, cz: s.cz ? { e: s.cz.e.slice(), t: s.cz.t, ring: s.cz.ring, pr: s.cz.pr.map(q => [q.x, q.y]) } : null, tp: s.P.map(p => p.tp), pk: s.P.map(p => p.st.prank), bo: s.bo ? { ...s.bo, pr: s.bo.pr.length, sh: s.bo.sh.map(q => ({ ...q })), K: s.K.slice(), ph: s.bo.ph, php: s.P.map(p => p.hp), pwc: s.P.map(p => p.wc), pwp: s.P.map(p => p.wp) } : null, win: s.win };
  },
  fx(s, D) {
    const o = this.fo || (this.fo = {}); if (o.ep !== s.ep || o.D !== D) { this.fo = { ep: s.ep, D, p: s.P.map(p => ({ aq: p.aq, g: p.g, vy: 0, dead: p.dead, am: 0, R: 0, tp: 0 })), cp: s.cp, c: s.coins.slice(), I: s.I.slice(), E: s.E.map(e => e.dead), W: 0, b: s.bo ? { a: '', at: 0, st: s.bo.st, t: 0, down: 0, bang: 0 } : null }; return; }
    s.P.forEach((p, i) => {
      const a = o.p[i], x = Sim.cx(p), y = p.y + p.h; if (!a || p.md >= 0) return;
      if (p.aq !== a.aq && !p.dead && s.t - p.aq < 12) {
        if (p.an === 3) Fx.play('dash', x - p.f * 10, y, { f: p.f }); if (p.an === 5) Fx.play('fist', x + p.f * 24, y - 12, { s: 0.7, f: p.f }); if (p.an === 7) Fx.play('flurry', x + p.f * 26, y - 16, { s: 1, f: p.f, v: 1.5 });
        if (p.an === 10) Fx.play('shock', x, y, { s: 0.8 }); if (p.an === 11) { Fx.play('meteor', x, y, { s: 1.5, v: 1.7 }); Fx.play('shock', x, y, { s: 2, d: 6 }); } if (p.an === 12) Fx.play('steam', x, y, { s: 0.9 });
        if (p.an === 14) Fx.play('flash', x, y - 12, { s: 1.3 }); if (p.an === 15) for (let k = 0; k < 3; k++) Fx.play('fist', x + p.f * (50 + k * 46), y - 14, { s: 1.5 + k * 0.5, f: p.f, d: k * 4 }); if (p.an === 16) Fx.play('shatter', x, y - 12, { s: 1.4, v: 1.8 });
      }
      if (p.k === 0 && a.am > 0 && !(p.am > 0) && p.len) Fx.play('big', x + p.ux * p.len, y - 13 + p.uy * p.len + 16, { s: 1.3, v: 1.9 });
      if (p.g && !a.g && a.vy > 3.4) Fx.play('land', x, y, { s: Math.min(1, a.vy / 7) });
      if (!p.dead && a.dead) Fx.play('spawn', x, y, { s: 0.9 }); if (p.dead && !a.dead) { if (p.why === 'water') Fx.play('splash', x, y - 6, { s: 1.1 }); else Fx.play('poof', x, y - 4, { s: 1 }); }
      if (p.R.m === 2 && a.R !== 2) { const q = Sim.anchor(s, D, p.R); Fx.play('snap', q.x, q.y, { s: 0.7 }); }
      if (p.tp === 13 && a.tp !== 13) Fx.play('portal', x, y, { s: 0.7, v: 2.4 });
      a.aq = p.aq; a.g = p.g; a.vy = p.vy; a.dead = p.dead; a.am = p.am; a.R = p.R.m; a.tp = p.tp;
    });
    if (s.cp > o.cp) { const c = D.cps[s.cp]; Fx.play('flag', c.x * T + 12, c.y * T, { s: 1.1 }); } o.cp = s.cp;
    s.coins.forEach((c, i) => { if (c && !o.c[i]) Fx.play('coin', D.coins[i].x * T + 8, D.coins[i].y * T + 14); o.c[i] = c; });
    s.I.forEach((v, i) => { if (v && !o.I[i]) { const q = D.ices[i]; Fx.play(q.crack ? 'slam' : 'shatter', (q.x + q.w / 2) * T, (q.y + q.h) * T, { s: 1, v: 1.8 }); } o.I[i] = v; });
    s.E.forEach((e, i) => { if (e.dead && !o.E[i]) { if (e.how === 'power') Fx.play('small', Sim.cx(e), e.y + e.h - 4, { s: 0.9 }); else if (e.how !== 'water') Fx.play('poof', Sim.cx(e), e.y + e.h, { s: 0.7 }); } o.E[i] = e.dead; });
    const b = s.bo, v = o.b; if (b && v) {
      const fy = 20 * T; if (b.st === 3) { if (b.a === 'slam' && b.at >= 84 && v.at < 84 && v.a === 'slam') { Fx.play('slam', b.x, fy, { s: 1.8, v: 1.6 }); Fx.play('shock', b.x, fy, { s: 1.8 }); } if (b.bang !== v.bang && b.bang > 0) Fx.play('slam', b.x, fy, { s: 1.6, v: 1.6 }); if (b.down && !v.down) Fx.play('slam', b.x, fy, { s: 1.8, v: 1.5 }); }
      if (b.st === 4) { if (v.t < 176 && b.t >= 176) Fx.play('implode', b.x, b.y, { s: 1.8, v: 4 }); if (v.t < 200 && b.t >= 200) for (let k = 0; k < 5; k++) Fx.play('big', b.x - 70 + k * 35, b.y + 40 - (k % 2) * 50, { s: 1.5, d: k * 5, v: 1.6 }); }
      o.b = { a: b.a, at: b.at, st: b.st, t: b.t, down: b.down, bang: b.bang };
    }
  },
  chaos(s, D, pv) {
    const c = s.cz, o = pv.cz; if (!o) return; const n = Sim.chaosAt(c, D, s.n === 1), hit = v => o.t < v && c.t >= v;
    if (hit(130)) { Sound.play('alarm'); this.shake = 14; }
    if (n.next.length && Math.floor(n.left / 60) !== Math.floor((n.left + c.t - o.t) / 60)) Sound.play('tick3');
    if (c.e.length && !o.e.length) { Sound.play('chaosOn'); this.shake = 12; } if (!c.e.length && o.e.length) Sound.play('chaosOff');
    if (c.ring !== o.ring) { Sound.play('whistle'); s.P.forEach(p => { if (!p.dead && !p.out) { this.ring(Sim.cx(p), Sim.cy(p), '#fff', 40); this.burst(Sim.cx(p), Sim.cy(p), 20, ['#c9a0ff', '#ffd23f', '#4cc3f5'], 2.6); } }); }
    if (c.e.includes('chairs') && n.left % Sim.CL.ring < 121 && n.left % 30 === 0 && n.left > 30) Sound.play('tick3');
    if (c.e.includes('quake')) { if (c.t % 150 === 0) { Sound.play('slam'); this.shake = 18; } else if (c.t % 150 > 110) this.shake = Math.max(this.shake, 2.5); }
    if (o.pr.length) for (const q of o.pr) if (!c.pr.some(z => Math.abs(z.x - q[0]) < 1 && z.y >= q[1])) { this.burst(q[0], q[1] + 6, 10, FOEC[0], 2, 0.6); if (Math.abs(q[0] - view.x - view.w / 2) < view.w / 2) Sound.play('land'); }
    if (c.e.includes('wind') && this.clock3()) { const d = Math.floor(c.t / 420) % 2 ? -1 : 1; this.parts.push({ x: d > 0 ? view.x - 8 : view.x + view.w + 8, y: view.y + Math.random() * view.h, vx: d * (7 + Math.random() * 4), vy: 0.3, g: 0, l: 70, c: '#ffeab8', z: 3, w: 12 }); if (c.t % 420 < 3) Sound.play('wind'); }
    if (c.e.includes('moon') && this.clock3()) this.parts.push({ x: view.x + Math.random() * view.w, y: view.y + view.h, vx: 0, vy: -0.7, g: 0, l: 120, c: '#c9b8ff', z: 2 });
  },
  boss(s, D, v) {
    const b = s.bo, C = BOSS[D.boss.type].C, fy = 20 * T;
    this.lag = this.lag === undefined || b.hp > this.lag ? b.hp : this.lag + (b.hp - this.lag) * 0.03;
    if (b.st !== v.st) {
      if (b.st === 1) { Sound.music(-1); Sound.play('drum'); armory(true); } else armory(false);
      if (b.st === 3) { Sound.music(2); this.lag = b.hp; }
      if (b.st === 4) { Sound.music(-1); Sound.play('topple'); this.shake = 14; }
      if (b.st === 5) { Sound.music(SONG(D.world)); Sound.play('win'); }
    }
    if (b.st === 1) armory(true);
    const was = v.t, now = b.t, hit = n => was < n && now >= n;
    if (b.st === 2) {
      if (hit(4)) Sound.play('riser'); for (const n of [30, 60, 90]) if (hit(n)) { Sound.play('drum'); this.shake = 3; }
      if (hit(128)) { Sound.play('boom'); this.shake = 26; this.puff(b.x, fy, 26, '#fff', 3); this.burst(b.x, fy - 8, 50, C, 4, 1); this.ring(b.x, fy - 20, '#fff', 90); }
      if (hit(165)) { Sound.play('roar'); this.shake = 16; } if (b.t > 165 && b.t < 225) { this.shake = Math.max(this.shake, 7); if (b.t % 6 === 0) this.ring(b.x, b.y + 12, C[0], 110); }
      if (hit(196)) Sound.play('sting'); if (hit(170)) yell(YELL[D.boss.type][0], 126, 1);
    }
    if (b.st === 4) {
      if (b.t < 190 && b.t % 13 === 0) { const x = b.x + (Math.random() - 0.5) * 60, y = b.y + (Math.random() - 0.5) * 80; this.burst(x, y, 16, C, 3, 0.5); this.ring(x, y, '#fff', 26); Sound.play('smallboom'); this.shake = 8; }
      if (hit(60)) { Sound.play('growl'); yell(YELL.end[0], 125, 1); } if (hit(150)) Sound.play('riser');
      if (hit(200)) { Sound.play('boom'); Sound.play('team'); this.shake = 34; for (let i = 0; i < 4; i++) this.burst(b.x, b.y, 70, C, 3 + i * 1.6, 1.5, 0.1); this.ring(b.x, b.y, '#fff', 150); this.ring(b.x, b.y, C[0], 100); }
      if (hit(228)) Sound.play('win');
      if (b.t > 200 && b.t % 4 === 0) this.parts.push({ x: view.x + Math.random() * view.w, y: view.y - 4, vx: (Math.random() - 0.5), vy: 1 + Math.random(), g: 0.01, l: 110, c: ['#ffd23f', '#e23d3d', '#29a99b', '#ff5db0', '#fff4dc'][Math.random() * 5 | 0], z: 3 });
    }
    if (b.st !== 3 || v.st !== 3) return;
    const beat = Math.floor(s.t / 400), pick = L => L[beat % L.length];
    if (b.ph > v.ph) yell(YELL.mad[(b.ph - 1) % 2], 130, 1); else if (b.down && !v.down) yell(pick(YELL.ow), 110, 1); else if (s.P.some((p, i) => p.hp <= 0 && v.php[i] > 0)) yell(pick(YELL.kill), 110);
    if (beat !== this.beat) { this.beat = beat; if (b.t > 60 && !b.down && !b.hid) yell(beat % 4 === 3 ? YELL[D.boss.type][1] : YELL.fight[beat % YELL.fight.length], 110); }
    if (b.hp < v.hp) { const big = b.big !== v.big; if (big) { this.shake = 22; Sound.play('team'); this.burst(b.x, b.y - 10, 60, C, 5, 1); this.ring(b.x, b.y, '#fff', 80); G.say = { t: 80, s: b.bc > 1200 && v.bc <= 0 ? 'BELL SMASH!' : 'TEAM HIT!' }; } else if (v.hp - b.hp >= 10 || G.clock % 4 === 0) Sound.play('dink'); }
    if (b.ph > v.ph) { Sound.play('roar'); this.shake = 20; this.ring(b.x, b.y, C[0], 120); G.say = { t: 90, s: b.ph === 2 ? 'IT IS FURIOUS!' : 'IT IS GETTING ANGRY!' }; }
    if (b.down && !v.down) { Sound.play('topple'); this.shake = 24; this.puff(b.x, fy, 24, '#fff4dc', 3); G.say = { t: 100, s: 'IT IS DOWN! DOUBLE DAMAGE!' }; }
    if (!b.down && v.down) Sound.play('growl');
    if (b.bal > 1 && b.bal > v.bal && G.clock % 9 === 0) { Sound.play('strain'); this.shake = Math.max(this.shake, 2 + b.bal / 30); }
    if (b.wk > 400 && v.wk <= 400) Sound.play('open');
    for (const k of [0, 1]) if (b.wh[k] !== v.wh[k] && b.wh[k] > 0) { Sound.play('weak'); this.ring(b.x + Sim.WEAK[k][0], b.y + Sim.WEAK[k][1], '#fff', 22); this.burst(b.x + Sim.WEAK[k][0], b.y + Sim.WEAK[k][1], 10, ['#8ee36b', '#fff'], 2.4); }
    if (b.a === 'slam' && b.at >= 84 && v.at < 84) { Sound.play('slam'); this.shake = 16; this.puff(b.x, fy, 18, '#fff', 3); }
    if (b.a === 'slam' && b.at >= 35 && v.at < 35) Sound.play('growl');
    if (b.bang !== v.bang) { Sound.play('slam'); this.shake = 14; this.puff(b.x, fy, 18, '#fff', 3); }
    if (b.a !== v.a && b.a) { if (b.a === 'roll' || b.a === 'dive' || b.a === 'burrow') Sound.play('growl'); if (b.a === 'gust') Sound.play('wind'); if (b.a === 'spawn') Sound.play('warn'); }
    if (b.lz && (!v.lz || v.lz[1] !== b.lz[1])) Sound.play(b.lz[1] ? 'zap' : 'charge');
    if (b.hid && b.a === 'burrow' && b.at > 40 && G.clock % 3 === 0) this.puff(b.x, fy, 3, C[0], 1.6); if (b.hid && b.a === 'dive' && b.at > 40 && G.clock % 3 === 0) this.parts.push({ x: b.x + (Math.random() - 0.5) * 40, y: fy, vx: 0, vy: -1.6, g: 0, l: 24, c: '#c9fbff', z: 3 });
    if (b.a === 'roll' && b.at > 45 && G.clock % 2 === 0) this.puff(b.x - b.rs * 22, fy, 2, C[1], 1);
    if (b.gw && G.clock % 1 === 0) this.parts.push({ x: b.gw > 0 ? D.boss.x0 * T : D.boss.x1 * T, y: fy - Math.random() * 220, vx: b.gw * 60, vy: 0.2, g: 0, l: 70, c: C[2], z: 2 });
    if (b.pr.length > v.pr) Sound.play(b.a === 'ring' ? 'fizz' : 'lob');
    if (b.rain.length && !v.rain.length) Sound.play('warn'); if (!b.rain.length && v.rain.length) Sound.play('drop');
    if (b.sg !== v.sg) { if (b.sg === 1) Sound.play('warn'); if (b.sg === 2) Sound.play('flood'); }
    if (b.bc <= 0 && v.bc > 0) { Sound.play('bell'); }
    s.P.forEach((p, i) => {
      if (p.hp < v.php[i] && p.hp >= 0) { Sound.play('hurt'); if (i === ME()) { this.shake = 10; this.red = 14; } this.burst(Sim.cx(p), Sim.cy(p), 12, [Art.SNACKS[p.k].col, '#fff'], 2); }
      if (p.wc > v.pwc[i] && p.wp === v.pwp[i]) { const W = Sim.WEAPONS[p.wp]; if (W) { Sound.play(W.id); this.A[i].qv -= 0.05; this.A[i].kick = 6; } }
      if (p.wp !== v.pwp[i]) Sound.play('equip');
    });
    if (v.sh.length) for (const q of v.sh) if (!b.sh.some(r => r.o === q.o && r.w === q.w && Math.abs(r.x - q.x) + Math.abs(r.y - q.y) < 26)) { const W = Sim.WEAPONS[q.w]; if (W.blast && q.l < W.life - 3) { this.burst(q.x, q.y, 18, ['#ffe27a', '#ff7a1f', '#fff'], 3); this.ring(q.x, q.y, '#ffe27a', W.blast); Sound.play('smallboom'); } else if (!W.melee) this.burst(q.x, q.y, 3, SHOT[W.id] || ['#fff'], 1.2); }
  },
  tick(s, D) {
    Fx.tick();
    for (const q of this.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.l--; }
    this.parts = this.parts.filter(q => q.l > 0);
    for (const q of this.drips) { q.l--; if (q.s) { q.s++; continue; } const y0 = q.y; q.vy = Math.min(6, q.vy + 0.17); q.x += q.vx; q.y += q.vy; const X = Math.floor(q.x / T); if (q.vy > 0 && Sim.SOLID[Sim.tile(D, X, Math.floor(q.y / T))]) { const Y = Math.floor(q.y / T) * T; if (y0 <= Y + 0.01) { q.y = Y; q.s = 1; q.l = 55; } else q.l = 0; } else if (Sim.SOLID[Sim.tile(D, X, Math.floor(q.y / T))]) q.vx = 0; }
    this.drips = this.drips.filter(q => q.l > 0);
    if (this.red) this.red--; if (G.say && --G.say.t <= 0) G.say = null; this.A.forEach(a => { if (a.kick) a.kick--; });
    if (this.yell && --this.yell.l <= 0) this.yell = null;
    for (const q of this.says) { q.l--; q.y -= 0.5; } this.says = this.says.filter(q => q.l > 0); for (const o of G.offE || []) { o[0] *= 0.84; o[1] *= 0.84; }
    for (const r of this.rings) r.t++; this.rings = this.rings.filter(r => r.t < 18);
    for (const r of this.pulse) r.t++; this.pulse = this.pulse.filter(r => r.t < 16);
    if (this.shake) this.shake *= 0.86; if (this.shake < 0.3) this.shake = 0;
    s.P.forEach((p, i) => {
      const a = this.A[i], o = G.off[i]; o[0] *= 0.86; o[1] *= 0.86;
      const want = p.g ? 1 : 1 + Math.max(-0.1, Math.min(0.2, Math.abs(p.vy) * 0.03 - 0.03));
      a.qv += ((p.k === 0 && p.ch ? 0.86 - p.ch / 400 + Math.sin(G.clock * 1.4) * p.ch / 500 : want) - a.q) * 0.2; a.qv *= 0.74; a.q = Math.max(0.55, Math.min(1.5, a.q + a.qv));
      a.run = p.g && Math.abs(p.vx) > 0.3 ? a.run + Math.abs(p.vx) * 0.17 : 0;
      let rot = p.g ? p.vx * 0.04 : Math.max(-0.35, Math.min(0.35, p.vx * 0.06));
      if (p.R.m === 2 && !p.g) { const q = Sim.anchor(s, D, p.R); rot = Math.max(-0.9, Math.min(0.9, Math.atan2(q.x - Sim.cx(p), Math.max(6, Sim.cy(p) - q.y)) * 0.75)); }
      if (p.ds) rot = p.f * 0.4; if (p.by >= 0) rot = Math.sin(G.clock * 0.3) * 0.25;
      a.rot += (rot - a.rot) * 0.25; a.puff += ((p.pf ? 1 : 0) - a.puff) * 0.25; a.pop = Math.min(1, a.pop + 0.07);
    });
    for (const k in G.emotes) if (--G.emotes[k].t <= 0) delete G.emotes[k];
    for (const q of G.pings) q.t--; G.pings = G.pings.filter(q => q.t > 0);
    this.iris = Math.min(1, this.iris + 0.018);
  }
};

const FOEC = [['#a8642a', '#c98544', '#5f9a3a'], ['#fff8e8', '#8ee36b', '#3c9d3a'], ['#4a5a8a', '#e23d3d', '#fff'], ['#8aa83a', '#e8f0a0', '#5f7a26'], ['#fff8ea', '#d9ccb0', '#b58a55'], ['#fff8ea', '#e23d3d', '#ffd23f'], ['#ffe27a', '#ff8a3c', '#fff']];
const BOSS = {
  ice: { name: 'THE BRAIN FREEZE', sub: 'Two scoops of trouble. Well, three.', end: 'MELTED!', C: ['#ff9fc4', '#9be2c9', '#fff0c9', '#fff'], cold: 1 },
  gold: { name: 'THE GOLDEN DALLAH', sub: 'Serving coffee since forever. Very, very hot.', end: 'POURED OUT!', C: ['#ffd23f', '#fff0a8', '#ff7a1f', '#6b3a1c'] },
  melon: { name: 'THE ROTTEN MELON', sub: 'Somebody left it in the sun since July.', end: 'SMOOTHIE!', C: ['#ff5d6b', '#4f9a3a', '#a6d96a', '#1f5a2a'] },
  fish: { name: 'UNCLE HAMMOUR', sub: 'The catch of the day would like a word.', end: 'GRILLED!', C: ['#8fe0f5', '#b5764a', '#f0cfa0', '#8a5230'], cold: 1 },
  scorp: { name: 'THE STING', sub: 'It has been under the sand the whole time.', end: 'SQUASHED!', C: ['#ffd98a', '#d98a3a', '#fff0c9', '#a85a22'] },
  claw: { name: 'THE CLAW', sub: 'Nobody has ever won a prize. Nobody.', end: 'JACKPOT!', C: ['#3ff0d0', '#ff3fa4', '#ffd23f', '#8a1f5c'], cold: 1 }
};
const YELL = {
  fight: [['يا حمار!', 'You donkey!'], ['يا غبي!', 'You idiot!'], ['جدتي أقوى منكم!', 'My grandma is stronger than you!'], ['يا أهبل!', 'You fool!'], ['يا تيس!', 'You billy goat!'], ['يا مخ البطاطس!', 'Potato brain!'], ['يا ثور!', 'You ox!'], ['يا كيس شيبس فاضي!', 'You empty bag of crisps!'], ['يا فاشل!', 'You failure!'], ['يا وجه البصل!', 'Onion face!'], ['ارجعوا للرف يا أغبياء!', 'Back to the shelf, idiots!'], ['يا خروف!', 'You sheep!'], ['يا منتهي الصلاحية!', 'You are expired!']],
  kill: [['هاهاها! يا حمار!', 'Hahaha! Donkey!'], ['مع السلامة يا غبي!', 'Bye bye, idiot!'], ['ما تعرف تلعب يا أهبل!', 'You can\'t even play, fool!']],
  ow: [['آي! يا حمير!', 'Ow! You donkeys!'], ['آخ يا ظهري! يا أغبياء!', 'Ow, my back! Idiots!']],
  mad: [['الحين زعلت يا أغبياء!', 'Now I\'m angry, you idiots!'], ['خلاص! بأكلكم يا حمير!', 'Enough! I will eat you, donkeys!']],
  end: [['لااا! خسرت من حمير!', 'Nooo! I lost to donkeys!']],
  ice: [['أهلاً يا حمير! بجمد مخكم الفاضي!', 'Hello, donkeys! I\'ll freeze your empty brains!'], ['مخك مجمد يا غبي!', 'Your brain is frozen, idiot!']],
  gold: [['مين هالأغبياء؟ بصبكم في الفنجان!', 'Who are these idiots? I\'ll pour you into a cup!'], ['حتى القهوة أذكى منك!', 'Even coffee is smarter than you!']],
  melon: [['يا حمير! ريحتكم أخس من ريحتي!', 'Donkeys! You smell worse than me!'], ['يا راس البطيخة!', 'Melon head!']],
  fish: [['تعالوا يا أغبياء! اليوم أنتو الغدا!', 'Come here, idiots! Today you are lunch!'], ['يا مخ السمكة!', 'Fish brain!']],
  scorp: [['صحيتوني من النوم يا حمير!', 'You woke me up, donkeys!'], ['يا جمل ضايع!', 'You lost camel!']],
  claw: [['ولا واحد منكم بيفوز يا فاشلين!', 'None of you will win, you failures!'], ['حتى الجائزة ما تبيك يا غبي!', 'Even the prize doesn\'t want you, idiot!']]
};
function yell(q, l = 120, force) { if (G.rp || (FX.yell && FX.yell.l > 15 && !force)) return; FX.yell = { ar: q[0], en: q[1], l, m: l }; Sound.speak(q[0]); }
function yellDraw(b, t, cine) {
  const q = FX.yell; if (!q) return; const age = q.m - q.l, u = Math.min(1, age / 6), z = (age < 6 ? 0.4 + u * 0.8 : Math.max(1, 1.2 - (age - 6) * 0.04)) * Math.min(1, q.l / 8), W = view.w, H = view.h;
  g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const F = '700 18px "Segoe UI",Tahoma,"Geeza Pro","Noto Sans Arabic",Arial,sans-serif', E = '400 12px "Jersey 10",monospace'; g.font = F; let w = g.measureText(q.ar).width; g.direction = 'ltr'; g.font = E; w = Math.max(w, g.measureText(q.en).width) / 2 + 17;
  const h = 24, bx = b.x - view.x, by = b.y - view.y, side = bx < W / 2 + 1 ? 1 : -1, x = Math.max(w + 8, Math.min(W - w - 8, cine ? bx + side * (w + 46) : bx)), y = cine ? Math.max(H * 0.24 + 66, by - 8) : Math.max(54, Math.min(H - 120, by - 84));
  g.translate(x + (age < 24 ? Math.sin(t * 2.3) * 1.5 : 0), y); g.scale(z, z); const spikes = k => { g.beginPath(); for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, o = i % 2 ? 1 : 1.17 + (i % 4) * 0.02; g.lineTo(Math.cos(a) * (w + k) * o, Math.sin(a) * (h + k) * o); } g.closePath(); };
  const tail = k => { const X = Math.max(-w * 0.6, Math.min(w * 0.6, bx - x)), dx = bx - x, dy = by - y, L = Math.hypot(dx, dy) || 1, M = Math.min(L * 0.62, cine ? w + 22 : h + 24); g.beginPath(); g.moveTo(cine ? 0 : X - 9 - k, cine ? -8 - k : 0); g.lineTo(dx / L * (M + k * 2), dy / L * (M + k * 2)); g.lineTo(cine ? 0 : X + 9 + k, cine ? 8 + k : 0); g.closePath(); };
  g.fillStyle = INK; spikes(3); g.fill(); tail(3); g.fill(); g.fillStyle = '#fff'; spikes(0); g.fill(); tail(0); g.fill();
  g.direction = 'rtl'; g.font = F; g.fillStyle = '#d4182c'; g.fillText(q.ar, 0, -6); g.direction = 'ltr'; g.font = E; g.fillStyle = INK; g.fillText(q.en, 0, 12); g.restore();
}
const SHOT = { soda: ['#e8409a', '#ffc9de'], chilli: ['#e23d3d', '#ff9a3c'], peas: ['#4caf50', '#8ee36b'], khubz: ['#f2cf8a', '#b5763c'], straw: ['#e23d3d', '#fff'], gum: ['#ff7ab8', '#ffc9de'], garlic: ['#fff4dc', '#e6dcb8'], popcorn: ['#fff4dc', '#ffd23f'], skewer: ['#fff'], loomi: ['#6b4a2a', '#b5763c'], rocket: ['#e23d3d', '#ffe27a'], dates: ['#8a5230', '#c98a3a'] };
const g = cv.getContext('2d');
function resize() {
  view.dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(innerWidth * view.dpr); cv.height = Math.round(innerHeight * view.dpr);
  view.norm = view.s = Math.max(1, Math.round(Math.min(cv.height / 285, cv.width / 440))); view.want = 0; view.map = 0; view.w = cv.width / view.s; view.h = cv.height / view.s;
}
addEventListener('resize', resize); resize();
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const q1 = v => Math.round(v * view.s) / view.s;
const HUES = ['#ffd23f', '#4cc3f5', '#ff5db0', '#8ee36b', '#ff9a3c', '#c9a0ff'];

function par(c, f, y) { const w = c.width, o = -((view.x * f) % w + w) % w; for (let x = o; x < view.w; x += w) g.drawImage(c, q1(x), q1(y)); }
function backdrop(D) {
  const W = Art.WORLDS[D.world], n = W.sky.length, tall = Math.max(0, view.h - 422), vy = view.y; g.setTransform(view.s, 0, 0, view.s, 0, 0); g.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) R(0, Math.floor(i * view.h / n / 1.35), view.w, Math.ceil(view.h), W.sky[i]);
  const t = G.clock;
  Art.disc(g, Math.round(view.w * 0.78 - view.x * 0.02), Math.round(40 - vy * 0.06), 13, W.orb);
  par(FX.sky, 0.12, 95 - vy * 0.72 + (tall ? -vy * 0 : 0)); R(0, 264 - vy * 0.72, view.w, 400, W.far2);
  par(FX.scene, 0.42, 332 - 260 - vy); R(0, 331 - vy, view.w, Math.max(400, view.h), W.base);
  g.globalAlpha = 0.34; R(0, 0, view.w, view.h, W.tint); g.globalAlpha = 1;
  const num = Math.min(220, 60 * Math.max(1, view.w * view.h / 130000)), w = D.world;
  for (let i = 0; i < num; i++) {
    const r = i * 137.5, sp = 0.3 + (i % 5) * 0.14, X = v => ((v % view.w) + view.w) % view.w, Y = v => ((v % view.h) + view.h) % view.h;
    if (w === 0) R(q1(X(r * 3 + Math.sin(t * 0.02 + i) * 14 - t * sp * 0.5 - view.x * (0.4 + (i % 3) * 0.2))), q1(Y(r * 7 + t * sp - vy)), i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#eafaff');
    else if (w === 2) R(q1(X(r * 3 + Math.sin(t * 0.03 + i) * 22 - view.x * 0.6)), q1(Y(r * 7 + t * sp * 0.8 - vy)), i % 4 ? 2 : 3, 2, ['#ff9fc4', '#ffe27a', '#b9e86a', '#fff4dc'][i % 4]);
    else if (w === 3) R(q1(X(r * 3 - t * 1.2 - view.x * 0.7)), q1(Y(r * 7 + t * (3 + sp * 3) - vy)), 1, 4, '#bfeefc66');
    else if (w === 4) { g.globalAlpha = 0.35 + 0.3 * Math.sin(i); R(q1(X(r * 3 + t * (1.5 + sp * 3) - view.x * 0.6)), q1(Y(r * 7 + Math.sin(t * 0.04 + i) * 8 - vy)), 4 + i % 5, 1, '#ffeab8'); g.globalAlpha = 1; }
    else { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.06 + i)); R(q1(X(r * 3 + Math.sin(t * 0.03 + i) * 10 - view.x * 0.6)), q1(Y(-r * 7 - t * sp * 1.3 - vy)), i % 4 ? 1 : 2, i % 4 ? 1 : 2, w === 5 ? ['#ff3fa4', '#3ff0d0', '#8a5fff'][i % 3] : i % 2 ? '#ff9a3c' : '#ffe27a'); g.globalAlpha = 1; }
  }
}

function drawBoss(s, D, t) {
  const b = s.bo, d = D.boss; if (b.st === 5 || b.st === 4 && b.t > 200) return;
  const floor = 20 * T - Sim.FOOT[d.type]; let x = b.x, y = b.y, rot = 0, sx = 1, sy = 1, look = 0;
  const n = s.P.filter(p => !p.dead).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0]; if (n) look = Math.sign(Sim.cx(n) - b.x);
  if (b.st < 2 || b.hid && b.y > floor + 60) return;
  if (b.st === 2) { const u = Math.min(1, Math.max(0, (b.t - 100) / 28)); if (b.t < 100) return; y = floor - 330 * (1 - u * u); const q = b.t - 128; if (q > 0) { sy = 1 - 0.3 * Math.exp(-q * 0.12) * Math.cos(q * 0.4); sx = 2 - sy; } if (b.t > 165 && b.t < 225) { sx = sy = 1.1 + Math.sin(t * 1.3) * 0.03; } look = 0; }
  if (b.st === 3) {
    if (b.a === 'slam') { if (b.at < 35) { sy = 1 - b.at / 35 * 0.22; sx = 1 + b.at / 35 * 0.15; } else if (b.at < 84) { sy = 1.1; sx = 0.94; } else { const q = b.at - 84; sy = 1 - 0.3 * Math.exp(-q * 0.15) * Math.cos(q * 0.4); sx = 2 - sy; } }
    else if (b.a === 'roll') { if (b.at < 45) { sy = 1 - b.at / 45 * 0.2; sx = 1 + b.at / 45 * 0.12; } }
    else if (b.a === 'dive' && b.at >= 85 && b.at < 150) rot = b.rs * (b.at - 117) * 0.018;
    else if (b.a === 'ring' && b.at < 40) { sx = sy = 1 - b.at / 40 * 0.12; }
    if (b.bal) rot = Math.sin(t * 0.5) * b.bal / 100 * 0.16;
    if (b.down) { const u = Math.min(1, (330 - b.down) / 16), w = b.down < 24 ? b.down / 24 : 1; rot = 1.35 * u * u * w; y -= 22 * u * w; }
  }
  if (b.st === 4) { x += Math.sin(t * 1.9) * (2 + b.t / 40); sy = 1 - b.t / 200 * 0.35; sx = 1 + b.t / 200 * 0.2; }
  const ft = Sim.FOOT[d.type], sh = Math.max(8, 34 - (floor - y) * 0.15); g.globalAlpha = 0.35; R(x - sh, 20 * T - 2, sh * 2, 3, INK); g.globalAlpha = 1;
  if (b.a === 'roll' && b.st === 3 && b.at >= 45) drawBoss.spin = (drawBoss.spin || 0) + b.rs * 0.07;
  g.save(); if (b.hid || b.a === 'dive' || b.a === 'burrow') { g.beginPath(); g.rect(x - 120, -80, 240, 80 + 20 * T); g.clip(); } g.translate(x, y + ft); g.rotate(rot); g.scale(sx, sy); g.translate(0, -ft);
  const bc = drawBoss.c || (drawBoss.c = Object.assign(document.createElement('canvas'), { width: 170, height: 170 })), bx = bc.getContext('2d'); bx.clearRect(0, 0, 170, 170);
  Art.boss(bx, d.type, 85, 95, t, { hurt: b.st === 3 ? (b.down || b.stun ? 9 : b.hurt > 3 ? 4 : 0) : b.st === 4 ? 9 : 0, hp: 3 - (b.st === 3 ? b.ph : b.st === 4 ? 2 : 0), look, spin: drawBoss.spin || 0 });
  g.drawImage(bc, -85, -95);
  if (b.st === 3 && !b.down && !b.hid) {
    if (Sim.ringOk(s)) for (const r of Sim.RING) { const w = Math.sin(t * 0.14) * 1.5; R(r[0] - 7, r[1] - 7, 14, 14, INK); R(r[0] - 6, r[1] - 6, 12, 12, '#4cc3f5'); R(r[0] - 3, r[1] - 3, 6, 6, INK); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R(r[0] + a * (10 + w) - 1, r[1] + c * (10 + w) - 1, 3, 3, '#4cc3f5'); }
    if (b.wk > 400) Sim.WEAK.forEach((w, k) => { const on = s.t - b.wh[k] < 40, z = 9 + Math.sin(t * 0.3) * 2; Art.disc(g, w[0], w[1], Math.round(z) + 2, INK); Art.disc(g, w[0], w[1], Math.round(z), on ? '#fff' : '#8ee36b'); Art.disc(g, w[0], w[1], 4, '#e23d3d'); });
  }
  g.restore();
  if (b.st === 3 && b.down) for (let k = 0; k < 4; k++) { const q = t * 0.1 + k * 1.57; R(b.x + 40 + Math.cos(q) * 22, 20 * T - 70 + Math.sin(q) * 6, 4, 4, INK); R(b.x + 41 + Math.cos(q) * 22, 20 * T - 69 + Math.sin(q) * 6, 2, 2, '#ffd23f'); }
}
function fightFx(s, D, t, pos) {
  const b = s.bo, d = D.boss, BS = BOSS[d.type], ice = BS.cold, x0 = d.x0 * T, w = 30 * T, fy = 20 * T;
  const X = d.rack * T; R(X, fy - 34, 32, 34, INK); R(X + 1, fy - 33, 30, 32, '#8a5230'); for (let k = 0; k < 3; k++) { R(X + 3, fy - 24 + k * 10, 26, 2, '#5c3a28'); Art.weapon(g, Sim.WEAPONS[Sim.PICK[((t >> 6) + k * 2) % 5]].id, X + 16, fy - 28 + k * 10); }
  const me = s.P[ME()]; if (me && Math.abs(Sim.cx(me) - X - 16) < 26 && me.g) bubble(X + 16, fy - 42, 'E: ' + Sim.WEAPONS[me.wp].name, '#ffd23f');
  for (const x of b.rain) { if ((t >> 2) % 2) { R(x - 1, view.y, 2, fy - view.y, '#ff4d5e88'); } R(x - 7, fy - 3, 14, 3, '#ff4d5e'); }
  if (b.lz) { const y = b.lz[0]; if (b.lz[1]) { R(x0, y - 5, w, 10, '#ff3fa455'); R(x0, y - 3, w, 6, '#ff3fa4'); R(x0, y - 1, w, 2, '#fff'); } else if ((t >> 2) % 2) R(x0, y - 1, w, 2, '#ff4d5e88'); for (const X of [x0, x0 + w - 8]) { R(X, y - 7, 8, 14, INK); R(X + 1, y - 6, 6, 12, '#ff3fa4'); } }
  for (const q of b.pr) {
    const x = q1(q.x), y = q1(q.y);
    if (q.k === 4) { R(x - 1, view.y, 2, y - view.y, '#d9dcf5'); R(x - 7, y - 10, 14, 8, INK); R(x - 6, y - 9, 12, 6, '#d9dcf5'); for (const z of [-6, 4]) { R(x + z, y - 3, 3, 12, INK); R(x + z + 1, y - 2, 1, 10, '#fff'); } continue; }
    if (q.k === 1) { const h = 13 + Math.sin(t * 0.6) * 2; for (let i = 0; i < 4; i++) { R(x - 8 + i * 4, fy - h + i % 2 * 4, 4, h - i % 2 * 4, INK); R(x - 7 + i * 4, fy - h + 1 + i % 2 * 4, 2, h, ice ? '#c9f4ff' : '#ff9a3c'); } }
    else if (q.k === 2) { R(x - 5, y - 12, 10, 18, INK); R(x - 4, y - 11, 8, 12, ice ? '#c9f4ff' : '#ffd23f'); R(x - 2, y + 1, 4, 4, ice ? '#fff' : '#fff0a8'); R(x - 3, y - 11, 2, 10, '#fff'); }
    else { const r = q.k === 3 ? 4 : 7; Art.disc(g, x, y, r + 1, INK); Art.disc(g, x, y, r, BS.C[q.k === 3 ? (d.type === 'gold' ? 2 : 0) : (d.type === 'gold' ? 3 : 1)]); Art.disc(g, x - 1, y - 1, r >> 1, ice ? '#fff' : '#ffb45e'); }
  }
  if (b.sg) { const y = d.flood * T; if (b.sg === 1) { g.globalAlpha = 0.22 + 0.18 * Math.sin(t * 0.4); R(x0, y, w, 48, ice ? '#c9f4ff' : '#ff7a1f'); g.globalAlpha = 1; if (t % 2) FX.parts.push({ x: x0 + Math.random() * w, y: fy, vx: 0, vy: -1.4, g: 0, l: 22, c: ice ? '#fff' : '#ffe27a', z: 2 }); } else { g.save(); g.beginPath(); g.rect(x0, y - 10, w, 60); g.clip(); liquid(x0, w, y, Art.WORLDS[D.world], t, Art.WORLDS[D.world].hot); g.restore(); } }
  for (const q of b.sh) {
    const W = Sim.WEAPONS[q.w], x = q1(q.x), y = q1(q.y), c = SHOT[W.id];
    if (W.melee) { const u = q.l / W.life; g.globalAlpha = u; for (let i = -3; i <= 3; i++) R(x + q.vx * 14 - q.vy * i * 5 - 2, y + q.vy * 14 + q.vx * i * 5 - 2, 5, 5, i % 2 ? '#fff' : '#ffe27a'); g.globalAlpha = 1; continue; }
    if (W.id === 'straw') { for (let i = 0; i < 6; i++) R(x - q.vx * i * 0.35 - 1, y - q.vy * i * 0.35 - 1, 3, 3, i % 2 ? '#fff' : '#e23d3d'); continue; }
    if (W.id === 'garlic') { const r = 2 + (W.life - q.l) / 3; g.globalAlpha = 0.75; Art.disc(g, x, y, Math.round(r), c[q.l % 2]); g.globalAlpha = 1; continue; }
    if (W.boom) { const z = (t >> 1) % 4, ww = [14, 10, 6, 10][z]; R(x - ww / 2 - 1, y - 4, ww + 2, 8, INK); R(x - ww / 2, y - 3, ww, 6, c[0]); R(x - ww / 2 + 2, y - 1, 2, 1, c[1]); continue; }
    const r = W.id === 'gum' ? (q.st ? 6 + Math.round(Math.sin(t * 0.8) * (1 - q.l / 60) * 2) : 5) : W.id === 'chilli' ? 5 : W.id === 'rocket' || W.id === 'loomi' ? 4 : 3;
    Art.disc(g, x, y, r, INK); Art.disc(g, x, y, r - 1, c[0]); R(x - 1, y - r + 2, 2, 2, c[1]);
    if ((W.accel || W.home || W.id === 'chilli') && t % 2) FX.parts.push({ x: q.x, y: q.y, vx: -q.vx * 0.1, vy: -q.vy * 0.1, g: -0.01, l: 12, c: c[1], z: 2 });
  }
}
function bossHud(s, D, t, cine) {
  const b = s.bo, BS = BOSS[D.boss.type], name = BS.name, big = (txt, x, y, sz, c) => { g.font = `400 ${sz}px Bungee,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = sz / 5; g.strokeStyle = INK; g.strokeText(txt, x, y + sz / 14); g.fillStyle = c; g.fillText(txt, x, y); };
  if (cine) {
    const h = 30 * Math.min(1, cine.t / 20) * (cine.t > (cine.st === 2 ? 280 : 310) ? 0.5 : 1); R(0, 0, view.w, h, INK); R(0, view.h - h, view.w, h + 1, INK);
    if (cine.st === 2) { if (cine.t > 196) { const u = Math.min(1, (cine.t - 196) / 10), z = 1 + (1 - u) * 2; g.globalAlpha = u; big(name, view.w / 2, view.h * 0.24, 26 * z, '#ffd23f'); g.globalAlpha = 1; bubble(view.w / 2, view.h * 0.24 + 24, BS.sub, '#fff4dc'); } if (cine.t >= 128 && cine.t < 134) { g.globalAlpha = 1 - (cine.t - 128) / 6; R(0, 0, view.w, view.h, '#fff'); g.globalAlpha = 1; } }
    else { if (cine.t >= 200 && cine.t < 222) { g.globalAlpha = 1 - (cine.t - 200) / 22; R(0, 0, view.w, view.h, '#fff'); g.globalAlpha = 1; } if (cine.t > 226) { const u = Math.min(1, (cine.t - 226) / 8); big(BS.end, view.w / 2, view.h * 0.42, 34 * (1 + (1 - u) * 2), BS.C[0]); } }
    return;
  }
  if (b.st !== 3) return;
  const w = Math.min(300, view.w - 120), x = Math.round(view.w / 2 - w / 2), y = view.h - 22, f = b.hp / b.max, lg = Math.max(f, (FX.lag || 0) / b.max);
  R(x - 2, y - 2, w + 4, 13, INK); R(x, y, w, 9, '#4a2a2e'); R(x, y, w * lg, 9, '#fff4dc'); R(x, y, w * f, 9, b.ph === 2 ? '#ff3b2a' : b.ph === 1 ? '#f2802a' : '#e23d5d'); R(x, y, w * f, 2, '#ffffff66'); for (const k of [0.33, 0.66]) R(x + w * k - 1, y, 2, 9, INK);
  g.font = '400 13px "Jersey 10",monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; for (const [a, c] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { g.fillStyle = INK; g.fillText(name, x + a, y - 9 + c); } g.fillStyle = '#fff'; g.fillText(name, x, y - 9);
  if (b.bal > 1) { R(x + w - 102, y - 14, 104, 8, INK); R(x + w - 100, y - 12, b.bal, 4, '#4cc3f5'); }
  const me = s.P[ME()]; if (me && me.dead && !me.wait && !s.over) big('BACK IN ' + Math.ceil(me.dead / 60), view.w / 2, view.h * 0.4, 22, '#ff8a6b');
  if (me && !me.dead && me.wp > 0 && !G.rp) { const f = G.gun && G.gun.ep === s.ep ? G.gun : (G.gun = { ep: s.ep, n: 0, idle: 0 }); if (me.wc > 0) { f.n++; f.idle = 0; } else f.idle++; if (f.n < 30 || f.idle > 900) bubble(Sim.cx(me) - view.x, me.y - view.y - 24, coarse ? 'Hold SWAP to fire' : 'Hold LEFT CLICK to fire', t % 40 < 20 ? '#ffd23f' : '#fff4dc'); }
  if (G.say) { const u = Math.min(1, (100 - G.say.t) / 6); big(G.say.s, view.w / 2, view.h * 0.27, 18, G.say.t % 8 < 4 ? '#ffd23f' : '#fff'); }
  if (FX.red) { g.globalAlpha = FX.red / 40; R(0, 0, view.w, view.h, '#ff2a3a'); g.globalAlpha = 1; }
}

const boards = {};
function board(D, i, q) {
  const id = D.name + i, k = view.s;
  let c = boards[id];
  if (!c || c.k !== k || (!c.ok && document.fonts.status === 'loaded')) {
    const words = (coarse ? q.text.replace('Hold Shift or J', 'Hold HOOK') : q.text).split(' '), lines = ['']; for (const w of words) { const l = lines[lines.length - 1]; if ((l + ' ' + w).trim().length > 23) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); }
    c = document.createElement('canvas'); c.w = 118; c.h = lines.length * 10 + 10; c.width = c.w * k; c.height = c.h * k; c.k = k; c.ok = document.fonts.status === 'loaded';
    const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = INK; x.fillRect(0, 0, c.w, c.h); x.fillStyle = '#fff4dc'; x.fillRect(1, 1, c.w - 2, c.h - 2); x.fillStyle = Art.WORLDS[D.world].trim; x.fillRect(1, 1, c.w - 2, 2);
    x.fillStyle = INK; x.font = '400 12px "Jersey 10",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, j) => x.fillText(l, c.w / 2, 10 + j * 10)); boards[id] = c;
  }
  const X = q.x * T, Y = (q.y - 0.5) * T - c.h; for (let y = Math.min(-40, Math.floor(view.y / 6) * 6); y < Y; y += 6) { R(X + 16, y, 2, 4, INK); R(X + 100, y, 2, 4, INK); R(X + 17, y + 3, 1, 3, '#b9c9d6'); R(X + 101, y + 3, 1, 3, '#b9c9d6'); } g.drawImage(c, X, Y, c.w, c.h); if (q.seq) PuzDraw.poster(q, X, Y + c.h + 26);
}

function liquid(x, w, y, W, t, hot) {
  const x0 = Math.max(x, Math.floor(view.x) - 2), x1 = Math.min(x + w, view.x + view.w + 2);
  for (let i = x0 - (x0 - x) % 2; i < x1; i += 2) { const a = Math.round(Math.sin(i * 0.13 + t * 0.06) * 1.5 + Math.sin(i * 0.05 - t * 0.03)); R(i, y + a, 2, 480 - y, W.liquid[0]); R(i, y + a, 2, 2, W.liquid[2]); R(i, y + a + 10, 2, 480 - y, W.liquid[1]); }
  for (let i = 0; i < w / 40; i++) { const b = (t * 0.4 + i * 37) % 60, X = x + (i * 53 + 20) % w; if (b < 40) R(X, y + 40 - b, 2, 2, W.liquid[2]); }
  if (hot) { g.globalAlpha = 0.14; for (let i = 1; i < 5; i++) R(x0, y - i * 5, x1 - x0, i * 5, '#ffb347'); g.globalAlpha = 1; }
}

function ropePaint(R, pts, st, S, t) {
  for (const q of pts) R(q1(q[0]) - 2, q1(q[1]) - 2, 4, 4, INK);
  pts.forEach((q, k) => {
    let c = k % 4 < 2 ? S.rope : S.light, z = 2;
    if (st === 1) c = k % 6 < 3 ? S.rope : '#fff4dc';
    if (st === 4) c = k % 4 < 2 ? '#ffd23f' : '#b8791a';
    if (st === 6) c = HUES[((k + (t >> 2)) >> 2) % 6];
    R(q1(q[0]) - 1, q1(q[1]) - 1, z, z, c);
  });
  if (st === 2) for (let k = 3; k < pts.length; k += 6) { const q = pts[k]; R(q1(q[0]) - 3, q1(q[1]) - 3, 6, 6, INK); R(q1(q[0]) - 2, q1(q[1]) - 2, 4, 4, S.col); R(q1(q[0]) - 2, q1(q[1]) - 2, 1, 1, '#fff'); }
  if (st === 5) for (let k = 2; k < pts.length; k += 5) { const q = pts[k]; R(q1(q[0]) - 4, q1(q[1]) - 3, 8, 6, INK); R(q1(q[0]) - 3, q1(q[1]) - 2, 6, 4, '#c9563a'); R(q1(q[0]) - 2, q1(q[1]) - 2, 3, 1, '#ffb08a'); }
  if (st === 3) for (let k = 4; k < pts.length; k += 7) { const q = pts[k], on = (k + (t >> 3)) % 3; R(q1(q[0]) - 2, q1(q[1]), 4, 5, INK); R(q1(q[0]) - 1, q1(q[1]) + 1, 2, 3, on ? ['#ffd23f', S.light, '#8ee36b'][k % 3] : '#6b5a4a'); }
}
function rope(s, D, i, pos) {
  const p = s.P[i], r = p.R, a = FX.A[i]; if (!r.m || p.dead || p.md >= 0) return;
  const S = Art.SNACKS[p.k], st = who(i) ? who(i).look.rope : 0, t = G.clock;
  const x0 = pos[i][0], y0 = pos[i][1] - p.h + 11;
  let x1 = r.x, y1 = r.y;
  if (r.m === 2) { if (r.k === 3 && pos[r.i]) { x1 = pos[r.i][0]; y1 = pos[r.i][1] - 15; } else { const q = Sim.anchor(s, D, r); x1 = q.x; y1 = q.y; } }
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(2, Math.ceil(L / 2)), age = a.rt || 0;
  const sag = r.m === 2 && r.k !== 8 ? Math.min(34, Math.sqrt(Math.max(0, r.len * r.len - L * L)) * 0.42) : 0;
  const amp = r.m === 1 ? Math.min(9, L * 0.11) : r.m === 3 ? 7 * Math.min(1, L / 40) : 9 * Math.exp(-age * 0.11);
  const twang = G.S.t - r.w < 26 && r.m === 2 && age > 26 ? 6 * Math.exp(-(G.S.t - r.w) * 0.12) : 0;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n, env = Math.sin(Math.PI * u), d = u * L;
    const w = (r.m === 1 ? Math.sin(d * 0.16 - t * 0.95) * env * amp * (0.35 + u) : r.m === 3 ? Math.sin(d * 0.2 + t * 0.7) * env * amp : Math.sin(u * Math.PI * 3 - age * 0.15) * Math.cos(age * 0.75) * env * amp) + Math.cos((G.S.t - r.w) * 0.9) * env * twang;
    pts.push([x0 + dx * u + nx * w, y0 + dy * u + ny * w + sag * 4 * u * (1 - u)]);
  }
  ropePaint(R, pts, st, S, t);
  const X = q1(x1), Y = q1(y1), sp = r.m === 2 ? 0 : (t >> 1) % 2;
  if (r.m === 2 && age < 10) { g.globalAlpha = 1 - age / 10; R(X - 8, Y - 8, 16, 16, '#fff'); g.globalAlpha = 1; }
  R(X - 4, Y - 4, 8, 8, INK);
  if (p.k === 0) { R(X - 4, Y - 3, 8, 6, '#6f9a3c'); R(X - 3, Y - 2, 6, 2, '#a9cf6a'); R(X - 1 + sp, Y, 2, 2, '#4a6b24'); R(X - 5, Y - 1, 1, 2, '#6f9a3c'); R(X + 4, Y - 1, 1, 2, '#6f9a3c'); }
  else if (p.k === 1) { R(X - 3, Y - 2, 5, 4, '#ff3b2a'); R(X + 1, Y - 3, 2, 2, '#4caf50'); R(X - 2, Y - 1, 2, 1, '#ffb3a3'); }
  else if (p.k === 2) { R(X - 3, Y - 3, 6, 6, '#ffe14d'); R(X - 1, Y - 3, 1, 6, '#fff8c9'); R(X - 3, Y - 1, 6, 1, '#fff8c9'); }
  else { R(X - 3, Y - 3, 6, 6, '#ffd98a'); R(X - 2, Y - 1 + sp, 1, 1, '#c98a3a'); R(X + 1, Y - 2, 1, 1, '#c98a3a'); R(X, Y + 1, 1, 1, '#c98a3a'); }
}

function things(s, D) {
  const W = Art.WORLDS[D.world], t = G.clock, see = (x, w) => x + w > view.x - 20 && x < view.x + view.w + 20;
  D.signs.forEach((q, i) => { if (see(q.x * T, 120)) board(D, i, q); });
  D.cps.forEach((c, i) => {
    const X = c.x * T, Y = c.y * T; if (!i || !see(X, 60)) return; const on = s.cp >= i, w = Math.sin(t * 0.1 + i) * 1.5;
    R(X + 2, Y - 40, 4, 40, INK); R(X + 3, Y - 39, 2, 39, '#fff4dc'); for (let k = 0; k < 18; k++) { const yy = Math.round(Math.sin(k * 0.4 - t * 0.12) * (on ? 1.5 : 0.5)); R(X + 6 + k, Y - 39 + yy, 1, 14, INK); R(X + 6 + k, Y - 38 + yy, 1, 12, on ? (k >> 2) % 2 ? '#8ee36b' : '#5fbf4a' : (k >> 2) % 2 ? '#bdb3a0' : '#9c927f'); }
    if (s.cp === i - 1 && s.cm) for (let k = 0; k < s.n; k++) { R(X + 8 + k * 8, Y - 50, 7, 7, INK); R(X + 9 + k * 8, Y - 49, 5, 5, s.cm & (1 << k) ? Art.SNACKS[s.P[k].k].col : '#fff4dc'); }
  });
  for (const v of D.vends) {
    const X = v.x * T, Y = v.y * T; if (!see(X, 40)) continue;
    R(X, Y - 44, 32, 44, INK); R(X + 1, Y - 43, 30, 42, '#e23d3d'); R(X + 1, Y - 43, 3, 42, '#ff7a6b'); R(X + 4, Y - 33, 18, 24, INK); R(X + 5, Y - 32, 16, 22, '#bfeaff');
    for (let k = 0; k < 4; k++) { const S = Art.SNACKS[k]; R(X + 6 + (k % 2) * 8, Y - 30 + (k >> 1) * 11, 6, 8, INK); R(X + 7 + (k % 2) * 8, Y - 29 + (k >> 1) * 11, 4, 6, S.col); R(X + 24, Y - 31 + k * 6, 5, 4, (t >> 4) % 4 === k ? '#fff' : S.col); }
    R(X + 5, Y - 7, 20, 5, INK); R(X + 4, Y - 41, 24, 6, (t >> 5) % 2 ? '#ffd23f' : '#fff0a8'); Art.text(g, 'SNACKS', X + 5, Y - 40, INK);
    const p = s.P[ME()]; if (p && Math.abs(Sim.cx(p) - X - 16) < 24 && p.g) bubble(X + 16, Y - 50 + Math.sin(t * 0.1) * 2, coarse ? 'SWAP' : 'E: swap', '#ffd23f');
  }
  const srcHue = id => { const i = D.doors.findIndex(d => d.src.includes(id)); if (i >= 0) return HUES[i % 6]; const l = D.lasers.findIndex(q => q.src && q.src.includes(id)); if (l >= 0) return HUES[l % 6]; const w = D.winds.findIndex(q => q.src && q.src.includes(id)); if (w >= 0) return '#8ee36b'; const f = D.freezes.findIndex(q => q.src.includes(id)); return f >= 0 ? HUES[(f + 1) % 6] : '#ffd23f'; };
  D.plates.forEach((p, i) => { const X = p.x * T, Y = p.y * T, w = p.w * T, on = s.S[i], c = srcHue('P' + i); if (!see(X, w)) return; R(X, Y - (on ? 2 : 5), w, 5, INK); R(X + 1, Y - (on ? 1 : 4), w - 2, 3, c); R(X + 1, Y - (on ? 1 : 4), w - 2, 1, '#fff8'); if (on) { g.globalAlpha = 0.2; R(X + 2, Y - 26, w - 4, 24, c); g.globalAlpha = 1; } if (p.all) { const n = s.P.filter(q => q.x + q.w > X && q.x < X + w && Math.abs(q.y + q.h - Y) < 3).length; bubble(X + w / 2, Y - 34, n + '/' + s.n, c); } });
  D.doors.forEach((d, i) => {
    const h = d.h * T - s.D[i], X = d.x * T, Y = d.y * T, w = d.w * T, c = d.boss || d.entry ? '#e23d3d' : HUES[i % 6]; if (!see(X, w)) return;
    if (d.w > 1) { if (h > 0) { const o = s.D[i] * 3; for (const sd of [0, 1]) { const ww = Math.max(0, w / 2 - o / 2 * 1), x = sd ? X + w - ww : X; R(x, Y, ww, T, INK); R(x + 1, Y + 1, ww - 2, T - 2, '#8fa3b5'); for (let k = 3; k < ww - 2; k += 5) R(x + k, Y + 1, 2, T - 2, '#b9c9d6'); } R(X + w / 2 - 4, Y + 5, 8, 6, c); } return; }
    R(X - 2, Y - 4, w + 4, 6, INK); R(X - 1, Y - 3, w + 2, 4, c); const ti = !d.boss && !d.entry && (s.n === 1 || d.src.every(q => q[0] === 'K')) ? d.src.map(q => q[0] === 'P' ? [s.S[+q.slice(1)], D.plates[+q.slice(1)].tm] : q[0] === 'K' ? [s.K[+q.slice(1)] - 15, D.cords[+q.slice(1)].tm || 150] : [0, 0]).sort((a, b) => b[0] - a[0])[0] : null; if (ti && ti[1] && ti[0] > 0) { const u = Math.min(1, ti[0] / ti[1]); R(X - 12, Y - 15, 40, 8, INK); R(X - 11, Y - 14, 38 * u, 6, u < 0.35 && t % 10 < 5 ? '#fff' : u < 0.35 ? '#ff5d4d' : c); } if (d.foe && h > 0) { const n = s.E.filter(e => !e.dead && e.gr === +d.src[0].slice(1)).length; if (n) bubble(X + 8, Y - 14, n + ' left', '#ff8a6b'); }
    if (h > 0) { R(X + 1, Y, w - 2, h, INK); for (let k = 0; k < h; k += 4) { R(X + 2, Y + h - k - 4, w - 4, 3, '#b9c9d6'); R(X + 2, Y + h - k - 2, w - 4, 1, '#7d92a5'); } R(X + 2, Y + h - 4, w - 4, 3, c); }
  });
  D.freezes.forEach((f, i) => { const X = f.x * T, Y = f.y * T, w = f.w * T, z = s.Z[i]; if (!see(X, w)) return; if (z > 0) { const k = z < 30 ? (z >> 2) % 2 : 0; R(X, Y - 1, w, 10, INK); R(X, Y, w, 8, k ? '#8fd4ea' : '#c9f4ff'); R(X, Y, w, 2, '#fff'); for (let a = 6; a < w; a += 22) { R(X + a, Y + 3, 8, 1, '#fff'); if (z < f.hold - 4) { R(X + a + 9, Y + 2, 1, 4, '#4fa3c0'); R(X + a + 10, Y + 5, 3, 1, '#4fa3c0'); } } } else for (let a = 4; a < w; a += 16) R(X + a, Y + 3, 5, 1, '#ffffff66'); });
  D.crumbles.forEach((c, i) => { const v = s.X[i], X = c.x * T, Y = c.y * T; if (!see(X, 16)) return; if (v >= Sim.CRUMBLE) { if (v > Sim.CRUMBLE + Sim.REGROW - 40) { g.globalAlpha = 0.35; Art.hook(g, X, Y, '#a0522d', '#5c2f1a'); g.globalAlpha = 1; } return; } const j = v ? Math.round(Math.sin(t * 1.7) * (v / 70)) : 0; Art.hook(g, X + j, Y, v > 90 ? '#ff7a1f' : '#b5623a', '#5c2f1a'); R(X + j + 2, Y + 1, 1, 5, INK); R(X + j + 3, Y + 5, 3, 1, INK); if (v > 40) { R(X + j + 12, Y + 9, 1, 6, INK); R(X + j + 9, Y + 13, 4, 1, INK); } if (v && t % 5 === 0) FX.puff(X + 8, Y + 16, 1, '#8a5230', 0.1); });
  D.ices.forEach((c, i) => { const X = c.x * T, Y = c.y * T, w = c.w * T, h = c.h * T; if (!see(X, w)) return; if (s.I[i]) { if (s.I[i] < 120 && (s.I[i] >> 3) % 2) { g.globalAlpha = 0.3; R(X, Y, w, h, '#fff'); g.globalAlpha = 1; } return; } R(X, Y, w, h, INK); if (c.crack) { for (let y = 0; y < h; y += 8) { R(X + 1, Y + y + 1, w - 2, 7, (y >> 3) % 2 ? '#b5a088' : '#a08c74'); R(X + ((y >> 3) % 2 ? 5 : 10), Y + y + 1, 1, 7, '#7a6854'); } for (const z of [[3, 10], [5, 16], [8, 22], [6, 30], [10, 40], [7, 50], [4, 60]]) { R(X + z[0], Y + z[1], 2, 7, INK); R(X + z[0] - 2, Y + z[1] + 5, 5, 1, INK); } } else if (c.net) { for (let y = 0; y < h; y += 4) R(X + 1, Y + y + 1, w - 2, 3, (y >> 2) % 2 ? '#c9853f' : '#8a5230'); for (let y = 6; y < h; y += 16) { R(X + 5, Y + y, 6, 6, '#ff7a1f'); R(X + 7, Y + y - 2, 2, 4, '#ffe27a'); } } else { R(X + 1, Y + 1, w - 2, h - 2, '#9fe0f5'); R(X + 2, Y + 1, 3, h - 2, '#dff8ff'); for (let y = 6; y < h - 4; y += 13) { R(X + 8, Y + y, 4, 1, '#fff'); R(X + 10, Y + y + 3, 2, 1, '#6fc4e0'); } } });
  D.rails.forEach((r, i) => { const n = 60; for (let k = 0; k <= n; k++) { const X = (r.x0 + (r.x1 - r.x0) * k / n) * T + 8, Y = (r.y0 + (r.y1 - r.y0) * k / n) * T - 6; R(X - 4, Y, 9, 3, INK); R(X - 4, Y + 1, 9, 1, '#d9c9a0'); } const q = Sim.railPos(D, s, i); R(q.x - 10, q.y - 16, 20, 8, INK); R(q.x - 9, q.y - 15, 18, 5, '#e23d3d'); for (const k of [-6, 3]) R(q.x + k, q.y - 18, 4, 4, INK); R(q.x - 1, q.y - 8, 2, 4, INK); Art.hook(g, q1(q.x - 8), q1(q.y - 8), '#4cc3f5', '#17608f'); });
  D.cords.forEach((c, i) => { const X = c.x * T + 8, Y = c.y * T + 8, on = Math.min(1, s.K[i] / 20), h = srcHue('K' + i), act = Sim.bellOk(s, D, i); if (!see(X - 8, 20)) return; const col = D.boss && D.boss.phases.flat().includes(i) ? '#ffd23f' : h, sw = Math.round(Math.sin(t * (on ? 0.9 : 0.06) + i) * (on ? 2 : 1)); g.globalAlpha = act ? 1 : 0.3; R(X - 1, Y - 24, 2, 18, INK); R(X - 7 + sw, Y - 7, 14, 12, INK); R(X - 6 + sw, Y - 6, 12, 10, col); R(X - 5 + sw, Y - 5, 3, 8, '#fff8'); R(X - 8 + sw, Y + 4, 16, 3, INK); R(X - 2 - sw, Y + 7, 4, 4, INK); if (act && D.boss && s.bo.st === 3) { const z = 13 + Math.sin(t * 0.15) * 2; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(X + a * z - 2, Y + b * z - 1, 5, 2, '#fff'); R(X + a * z - 1 + a, Y + b * z - 2, 2, 5, '#fff'); } } if (on) { R(X - 9, Y - 30, 18, 4, INK); R(X - 8, Y - 29, 16 * on, 2, '#8ee36b'); } g.globalAlpha = 1; });
  D.winds.forEach((w, i) => { const X = w.x * T, Y = w.y * T, ww = w.w * T, h = w.h * T, on = s.W[i]; if (!see(X, ww)) return; const fy = Math.min(Y + h, 22 * T + 2); R(X + 2, fy - 4, ww - 4, 6, INK); for (let k = 0; k < ww - 8; k += 8) R(X + 4 + k + (on ? (t * 2) % 6 : 0), fy - 3, 4, 2, on ? '#8ee36b' : '#8fa3b5'); if (on) { g.globalAlpha = 0.5; for (let k = 0; k < ww / 5; k++) { const yy = fy - ((t * (2.2 + k % 3 * 0.6) + k * 61) % (fy - Y)); R(X + 3 + (k * 23) % (ww - 6), yy, 1, 9 + k % 3 * 4, '#fff'); } g.globalAlpha = 0.1; R(X, Y, ww, fy - Y, '#fff'); g.globalAlpha = 1; } });
  for (const q of D.portals) [q.a, q.b].forEach((e, k) => { const c = k ? '#ff9a3c' : '#4cc3f5', v = e.nx !== 0, X = e.x * T, Y = e.y * T; if (!see(X, 40)) return; const L = v ? 48 : 32; for (let i = 0; i < L; i += 2) { const z = Math.sin(i / L * Math.PI) * 5 + Math.sin(i * 0.5 + t * 0.2) * 1.2 + 2; if (v) { const x = e.nx > 0 ? X + T : X; R(x - (e.nx > 0 ? 2 : z), Y + i, z + 2, 2, i % 4 ? c : '#fff'); R(x - (e.nx > 0 ? 4 : -2), Y + i, 2, 2, INK); } else { const y = e.ny < 0 ? Y : Y + T; R(X + i, y - (e.ny < 0 ? z : 2), 2, z + 2, i % 4 ? c : '#fff'); R(X + i, y + (e.ny < 0 ? 2 : -4), 2, 2, INK); } } if (t % 5 === k) FX.parts.push({ x: v ? X + (e.nx > 0 ? 22 : -4) : X + Math.random() * 32, y: v ? Y + Math.random() * 48 : Y - 4, vx: e.nx * 0.5, vy: e.ny * 0.5, g: 0, l: 22, c, z: 2 }); });
  D.blocks.forEach(b => { const X = b.x * T, Y = b.y * T, w = b.w * T, h = b.h * T, c = b.c ? ['#ff5db0', '#a3206a'] : ['#4cc3f5', '#17608f']; if (!see(X, w)) return; if (b.c === s.T) { R(X, Y, w, h, INK); R(X + 1, Y + 1, w - 2, h - 2, c[0]); g.save(); g.beginPath(); g.rect(X + 1, Y + 1, w - 2, h - 2); g.clip(); for (let k = -h; k < w; k += 10) for (let j = 0; j < h; j += 2) R(X + k + j, Y + j, 4, 2, c[1]); g.restore(); R(X + 1, Y + 1, w - 2, 1, '#fff8'); } else { g.globalAlpha = 0.65; for (let k = 0; k < w; k += 6) { R(X + k, Y, 3, 1, c[0]); R(X + k, Y + h - 1, 3, 1, c[0]); } for (let k = 0; k < h; k += 6) { R(X, Y + k, 1, 3, c[0]); R(X + w - 1, Y + k, 1, 3, c[0]); } g.globalAlpha = 1; } });
  D.levers.forEach((l, i) => { if (!Sim.leverOk(s, l)) return; const X = l.x * T + 8, Y = l.y * T + 16, up = l.solo; if (!see(X - 12, 24)) return; const c = s.T ? '#ff5db0' : '#4cc3f5', d = s.T ? 5 : -5; if (up) { R(X - 7, Y - 15, 14, 14, INK); R(X - 6, Y - 14, 12, 12, c); R(X - 2, Y - 11, 4, 6, '#fff'); return; } R(X - 7, Y - 5, 14, 5, INK); R(X - 6, Y - 4, 12, 3, '#8fa3b5'); for (let k = 0; k < 11; k++) R(X - 1 + d * k / 10, Y - 5 - k, 3, 2, INK); Art.disc(g, Math.round(X + d), Y - 16, 4, INK); Art.disc(g, Math.round(X + d), Y - 16, 3, c); const p = s.P[ME()]; if (p && Math.abs(Sim.cx(p) - X) < 24 && Math.abs(Sim.cy(p) - Y + 8) < 26) bubble(X, Y - 30 + Math.sin(t * 0.1) * 2, coarse ? 'SWAP' : 'E: pull', '#ffd23f'); });
  D.frags.forEach((q, i) => { const v = s.Q[i], X = q.x * T, Y = q.y * T, w = q.w * T; if (!see(X, w)) return; if (v >= Sim.FRAG) { if (v > Sim.FRAG + 130) { g.globalAlpha = 0.3; R(X, Y, w, 8, W.plank); g.globalAlpha = 1; } return; } const j = v ? Math.round(Math.sin(t * 1.8) * (v / 18)) : 0; R(X, Y, w, 10, INK); for (let k = 0; k < w; k += 12) { R(X + k + 1 + j, Y + 1, 10, 7, v > 24 ? '#c9803a' : W.plank); R(X + k + 1 + j, Y + 1, 10, 1, '#fff6'); R(X + k + 3 + j, Y + 4, 2, 1, INK); } if (v > 12) { R(X + w / 2, Y + 1, 1, 7, INK); R(X + w / 4, Y + 2, 1, 5, INK); } });
  D.scales.forEach((q, i) => { const P2 = Sim.pans(s, q, i), X = P2[0].x; if (!see(X, 160)) return; const top = (q.y - 11) * T, a = P2[0], b = P2[1]; for (const z of [a, b]) { const c = z.x + z.w / 2; for (let y = top; y < z.y - 10; y += 6) R(c - 1, y, 2, 4, '#8fa3b5'); for (let k = 0; k < 10; k++) { R(c - 1 - k * (z.w / 2 - 3) / 10, z.y - 10 + k, 2, 1, INK); R(c + k * (z.w / 2 - 3) / 10, z.y - 10 + k, 2, 1, INK); } Art.disc(g, c, top, 6, INK); Art.disc(g, c, top, 4, '#ffd23f'); R(z.x, z.y, z.w, 8, INK); R(z.x + 1, z.y + 1, z.w - 2, 5, '#ffd23f'); R(z.x + 1, z.y + 1, z.w - 2, 1, '#fff0a8'); } R(a.x + a.w / 2, top - 4, b.x - a.x, 3, INK); R(a.x + a.w / 2, top - 3, b.x - a.x, 1, '#ffd23f'); });
  if (D.lasers.length) { const dy = Sim.solids(s, D); D.lasers.forEach((l, i) => { const X = l.x * T, Y = l.y * T; if (!see(X, 16)) return; const e = Sim.beam(s, D, dy, l), c = l.src ? srcHue(l.src[0]) : '#ff4d5e'; if (!e && l.per && (s.t + (l.ph || 0)) % l.per > l.per - 26) { const w = Sim.beam(s, D, dy, { ...l, per: 0 }); if (w && t % 6 < 3) R(w.x + 1, w.y, 2, w.h, '#ff8a94'); } if (e) { const z = t % 4 < 2 ? 3 : 2, x = e.x + 2, y1 = e.y + e.h; g.globalAlpha = 0.3; R(x - 5, Y, 10, y1 - Y, '#ff2a4a'); g.globalAlpha = 1; R(x - z, Y, z * 2, y1 - Y, '#ff4d5e'); R(x - 1, Y, 2, y1 - Y, '#fff'); if (t % 2) FX.parts.push({ x, y: y1, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, g: 0.12, l: 12, c: t % 4 < 2 ? '#ffd23f' : '#ff4d5e', z: 2 }); } R(X + 1, Y - 5, 14, 9, INK); R(X + 2, Y - 4, 12, 6, e ? '#ff4d5e' : '#5c6b7a'); R(X + 5, Y + 2, 6, 3, INK); if (l.src) R(X + 5, Y - 3, 6, 3, c); }); }
  for (const j of D.jets) { const X = j.x * T, Y = j.y * T, h = j.h * T, ph = (s.t + j.ph) % j.per, on = ph < j.on, warn = ph > j.per - 26; if (!see(X, 16)) continue; R(X + 1, Y - 4, 14, 5, INK); R(X + 2, Y - 3, 12, 3, W.pipe); if (on) { const e = Math.min(1, ph / 6, (j.on - ph) / 6 + 0.2), C = W.jet; for (let y = 0; y < h * e; y += 3) { const w = 12 - Math.abs(Math.sin(y * 0.22 - t * 0.55)) * 4 - y / h * 3; R(X + 8 - w / 2, Y - 4 - y, w, 3, C[0]); R(X + 8 - w / 2 + 2, Y - 4 - y, w - 4, 3, C[1]); if (y < h * 0.6) R(X + 7, Y - 4 - y, 2, 3, C[2]); } if (t % 3 === 0) FX.puff(X + 8, Y - h, 1, C[1], 0.7); } else if (warn && t % 4 === 0) FX.puff(X + 8, Y - 6, 1, W.jet[1], 0.9); }
  D.coins.forEach((c, i) => { if (s.coins[i]) return; const X = c.x * T + 8, Y = c.y * T + 8 + Math.round(Math.sin(t * 0.07 + i) * 2); if (!see(X - 8, 16)) return; const w = Math.max(2, Math.round(Math.abs(Math.cos(t * 0.05 + i)) * 12)); R(X - w / 2 - 1, Y - 7, w + 2, 14, INK); R(X - w / 2, Y - 6, w, 12, '#ffd23f'); R(X - w / 2, Y - 6, Math.ceil(w / 4), 12, '#fff0a8'); if (w > 6) { R(X - 1, Y - 3, 2, 6, '#b8791a'); R(X - 2, Y + 2, 4, 1, '#b8791a'); } if ((t + i * 31) % 80 < 10) { R(X + 5, Y - 9, 1, 5, '#fff'); R(X + 3, Y - 7, 5, 1, '#fff'); } });
  for (const c of s.C) { const X = q1(c.x), Y = q1(c.y); R(X, Y, 16, 16, INK); R(X + 1, Y + 1, 14, 14, '#c98a3a'); R(X + 1, Y + 1, 14, 3, '#e8b05c'); R(X + 1, Y + 12, 14, 3, '#9c6422'); for (let k = 0; k < 8; k++) R(X + 4 + k, Y + 4 + k, 2, 1, '#9c6422'); R(X + 5, Y + 6, 6, 4, '#fff4dc'); }
  const e = D.exit, X = e.x * T, Y = e.y * T; if (see(X, 40)) { const ready = s.cp === D.cps.length - 1, sw = ready ? Math.sin(t * 0.12) : 0; s.P.filter(p => p.out).forEach((p, k) => Art.character(g, { k: p.k, wear: wearOf(s.P.indexOf(p)), x: X + 2 + k * 10, y: Y - 10 + Math.abs(Math.sin(t * 0.14 + k)) * -4, mood: 'happy', t })); R(X - 3, Y - 28 - sw, 38, 28 + sw, INK); R(X - 2, Y - 27 - sw, 36, 27 + sw, '#d9a860'); for (let k = 0; k < 36; k += 4) R(X - 2 + k, Y - 29 - sw, 2, 3, '#d9a860'); R(X - 2, Y - 27 - sw, 5, 27 + sw, '#e8c07c'); Art.text(g, 'BAQALA', X + 4, Y - 16, '#a8242a'); if (ready && !s.win) bubble(X + 16, Y - 48 + sw * 2, 'Hop in! ' + s.P.filter(p => p.out).length + '/' + s.n, '#8ee36b'); }
}
const wearOf = i => who(i) ? who(i).look : null;

function bubble(x, y, t, c) { g.font = '400 11px "Jersey 10",monospace'; const w = Math.ceil(g.measureText(t).width) + 9; x = q1(x); y = q1(y); R(x - w / 2 - 1, y - 8, w + 2, 15, INK); R(x - w / 2, y - 7, w, 13, c); R(x - 2, y + 7, 4, 2, INK); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }

function zoom(v) { if (view.s === v) return; const cx = view.x + view.w / 2, b = view.y + view.h; view.s = v; view.w = cv.width / v; view.h = cv.height / v; view.x = cx - view.w / 2; view.y = b - view.h; }
function draw() {
  if (Power.hold()) return; if (Power.st.hit && Power.st.hit.shot && Power.frames()) return;
  const s = G.S, D = G.D, W = Art.WORLDS[D.world], t = G.clock;
  { const want = G.rp ? view.norm + (G.rp.zoom ? 1 : 0) : view.want || view.norm, bz = Math.max(1, Math.floor(Math.min(cv.height / 335, cv.width / 480))), tz = s.bo && s.bo.st >= 1 && s.bo.st < 5 ? Math.min(want, bz) : want; view.base = s.bo && s.bo.st >= 1 && s.bo.st < 5 ? Math.min(view.norm, bz) : view.norm; zoom(tz); }
  let f = s.P[ME()]; if (!f || (f.out || f.wait) && !G.rp) f = s.P.find(p => !p.out && !p.dead) || f || s.P[0];
  const fi = s.P.indexOf(f), fo = G.off[fi] || [0, 0];
  if (!f.dead) {
    let tx2 = Sim.cx(f) + fo[0] + f.f * (G.rp ? 4 : 22) + f.vx * 8 + PuzDraw.pan(s, D) - view.w / 2, ty = f.y + f.h - 26 + fo[1] - view.h * 0.64;
    ty = Math.max(ty, Math.min(362 - view.h, f.y + fo[1] - 62));
    const ar = D.boss && s.bo.st === 3 && f.x > D.boss.x0 * T - 10; if (ar) { const mid = (D.boss.x0 + 15) * T - view.w / 2; tx2 = view.w >= 480 ? mid : mid * 0.5 + (f.x - view.w / 2) * 0.5; ty = view.h > 422 ? 181 - view.h / 2 : 392 - view.h; }
    view.x += (tx2 - view.x) * 0.09; view.y += (ty - view.y) * 0.1;
  }
  view.x = D.W * T < view.w ? (D.W * T - view.w) / 2 : Math.max(0, Math.min(D.W * T - view.w, view.x)); view.y = view.h > 422 ? 181 - view.h / 2 : Math.max(-30, Math.min((view.mx = (view.mx || 392) + ((f.y > 336 ? 474 : 392) - (view.mx || 392)) * 0.12) - view.h, view.y));
  { const fl = PuzDraw.flip(s, D); if (fl !== !!view.flip) { view.flip = fl; cv.style.transform = fl ? 'scaleY(-1)' : ''; } }
  const cine = s.bo && (s.bo.st === 2 || s.bo.st === 4) ? s.bo : null, base = view.s;
  if (cine) { const u = Math.min(1, cine.t / 50); view.x += (cine.x - view.w / 2 - view.x) * 0.12 * (0.3 + u); view.y += ((view.h > 422 ? 181 - view.h / 2 : Math.min(392 - view.h, 13 * T - view.h / 2)) - view.y) * 0.12; }
  const cx = view.x, cy = view.y; view.x = q1(view.x); view.y = q1(view.y);
  backdrop(D);
  const sx = FX.shake ? (Math.random() - 0.5) * FX.shake : 0, sy = FX.shake ? (Math.random() - 0.5) * FX.shake : 0;
  g.setTransform(view.s, 0, 0, view.s, Math.round((-view.x + sx) * view.s), Math.round((-view.y + sy) * view.s)); g.imageSmoothingEnabled = false;
  if (D.boss) drawBoss(s, D, t);
  for (const w of D.waters) if ((w.x + w.w) * T > view.x && w.x * T < view.x + view.w) liquid(w.x * T, w.w * T, w.y * T, W, t, W.hot);
  D.lavas.forEach((l, i) => { if (s.V[i].y < 20 * T + 40) liquid(l.x0 * T, (l.x1 - l.x0) * T, s.V[i].y, D.world === 0 ? Art.WORLDS[1] : W, t, 1); });
  if (view.y < 0) for (const q of FX.ceil) R(q[0], view.y, q[1], -view.y + 1, q[2] ? INK : W.rock2); if (view.y + view.h > 480) R(view.x, 480, view.w, view.y + view.h - 480, W.rock2);
  const tx0 = Math.max(0, Math.floor(view.x)), tw = Math.min(Math.ceil(view.w) + 2, FX.tiles.width - tx0); g.drawImage(FX.tiles, tx0, 0, tw, 480, tx0, 0, tw, 480);
  things(s, D); const pos0 = s.P.map((p, i) => [p.x + G.off[i][0] + p.w / 2, p.y + G.off[i][1] + p.h]); PuzDraw.world(s, D, t, pos0); PuzDraw.ghosts(s, D, t);
  for (const r of FX.pulse) { const k = Math.sin(r.t / 16 * Math.PI) * 4; g.globalAlpha = 1 - r.t / 16; R(r.x - 8 - k, r.y - 8 - k, 16 + k * 2, 2, r.c); R(r.x - 8 - k, r.y + 6 + k, 16 + k * 2, 2, r.c); R(r.x - 8 - k, r.y - 8 - k, 2, 16 + k * 2, r.c); R(r.x + 6 + k, r.y - 8 - k, 2, 16 + k * 2, r.c); g.globalAlpha = 1; }
  const me = s.P[ME()];
  if (me && !me.dead && !me.out && me.R.m !== 2 && G.aimAt) { const c = Art.SNACKS[me.k].rope, z = (G.aimAt.p ? 18 : G.aimAt.e ? 14 : 10) + Math.sin(t * 0.18) * 1.5, q = G.aimAt; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(q1(q.x + a * z) - (a > 0 ? 4 : 0), q1(q.y + b * z) - 1, 4, 2, c); R(q1(q.x + a * z) - 1, q1(q.y + b * z) - (b > 0 ? 4 : 0), 2, 4, c); } }
  const pos = s.P.map((p, i) => [p.x + G.off[i][0] + p.w / 2, p.y + G.off[i][1] + p.h]);
  s.E.forEach((e, i) => {
    const o = (G.offE || [])[i] || [0, 0], x = Sim.cx(e) + o[0], y = e.y + e.h + o[1]; if (x < view.x - 30 || x > view.x + view.w + 30) return;
    if (e.dead) { if (e.dead < 16 && e.how === 'stomp') Art.foe(g, e.k, q1(x), q1(y), { t, d: e.d, flat: Math.min(1, e.dead / 4), st: 1, w: D.world }); return; }
    Art.foe(g, e.k, q1(x), q1(y), { t: t + i * 17, d: e.d, st: e.st || (e.thr > 10 ? 1 : 0), ch: e.k === 5 ? (e.rd >= 0 && Math.abs(e.vx) > 1 ? 40 : 0) : e.ch, held: e.hb >= 0 ? 1 : 0, air: !e.g && e.k !== 2, w: D.world, hot: e.iv > 11, mad: e.go > 0 });
    if (e.k === 6) { const mx = Sim.MINI.hp[s.n - 1], Y = q1(y) - 21; if (e.go > 0 && e.go < 16) { R(q1(x) - 2, Y - 10, 5, 12, INK); R(q1(x) - 1, Y - 9, 3, 6, '#ff3b2a'); R(q1(x) - 1, Y - 2, 3, 3, '#ff3b2a'); } else if (e.hp < mx) for (let k = 0; k < mx; k++) { R(q1(x) - mx * 2.5 + k * 5, Y, 5, 5, INK); R(q1(x) - mx * 2.5 + k * 5 + 1, Y + 1, 3, 3, k < e.hp ? '#ff4d5e' : '#5c3a3a'); } }
  });
  if (s.cz && s.cz.e.includes('tied')) for (let i = 1; i < s.P.length; i++) if (s.cz.tl & (1 << i)) { const a = pos[i - 1], b = pos[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = Math.min(s.P[i].g || s.P[i - 1].g ? 8 : 24, Math.max(0, 104 - L) * 0.25); for (let k = 0; k <= 26; k++) { const u = k / 26, X = a[0] + (b[0] - a[0]) * u, Y = a[1] - 11 + (b[1] - a[1]) * u + sag * 4 * u * (1 - u); R(q1(X) - 2, q1(Y) - 2, 5, 5, INK); R(q1(X) - 1, q1(Y) - 1, 3, 3, k % 2 ? '#ffd23f' : '#e23d3d'); } }
  Power.behind(s, t, pos); s.P.forEach((p, i) => rope(s, D, i, pos));
  s.P.forEach((p, i) => {
    if (p.dead || p.out || p.md >= 0) return; const a = FX.A[i], S = Art.SNACKS[p.k], x = q1(pos[i][0]), y = q1(pos[i][1]);
    if (p.ds) for (let k = 1; k < 4; k++) { g.globalAlpha = 0.28 - k * 0.07; Art.character(g, { k: p.k, wear: wearOf(i), x: x - p.f * k * 12, y, f: p.f, rot: a.rot }); } g.globalAlpha = p.inv > 0 && !p.am && !p.sm && (t >> 2) % 2 ? 0.55 : 1;
    const held = s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i && !q.g);
    const mood = s.win ? 'happy' : p.sm || p.am || p.cg > 12 && p.k !== 3 ? 'effort' : p.by >= 0 ? 'scared' : p.ca >= 0 || (held && p.g) || (p.R.m === 2 && s.inp[i] && s.inp[i][0] & B.UP) ? 'effort' : !p.g && p.vy > 5 && p.R.m !== 2 ? 'scared' : p.R.m === 2 && !p.g || p.pf || p.ds ? 'happy' : G.emotes[who(i)?.id] ? 'happy' : 'normal';
    if (Power.body(s, p, i, x, y, a, t)) { g.globalAlpha = 1; return; } if (p.cg > 8 && p.mt < 0 || p.am) g.translate((Math.random() - 0.5) * 1.6, 0);
    const pf = a.puff * (p.ga >= 100 && p.cg > 24 || p.sm === 2 ? 1.5 : 1), e = a.pop < 1 ? 1 - Math.pow(1 - a.pop, 3) * (1 - 2.2 * a.pop) : 1, br = p.g && !a.run ? Math.sin(t * 0.08 + i) * 0.015 : 0;
    Art.character(g, { k: p.k, wear: wearOf(i), x, y, f: p.f, sx: (2 - a.q) * (1 + pf * 0.55) * e * p.w / 16, sy: (a.q + br) * (1 + pf * 0.2) * e * p.w / 16, rot: p.mt >= 0 ? (s.E[p.mt] && s.E[p.mt].bk > 125 ? Math.sin(t * 1.2) * 0.12 : 0) + p.vy * -0.02 * p.f : a.rot, mood: p.mt >= 0 ? (Math.abs(p.vy) > 2 ? 'scared' : 'happy') : mood, t, run: p.mt >= 0 ? 0 : a.run, air: !p.g || p.mt >= 0, sl: a.sl });
    g.globalAlpha = 1; if (s.bo && s.bo.st === 3 && p.wp) { const kk = a.kick || 0, W = Sim.WEAPONS[p.wp], st = W.melee && kk ? 10 : -kk * 0.7; Art.weapon(g, W.id, x + p.f * (14 + st), y - 11 + (a.run ? Math.sin(a.run) : 0), p.f); const hn = Sim.HEARTS; for (let k = 0; k < hn; k++) { const hx = x + (k - hn / 2) * 8; R(hx + 1, y - 37, 6, 5, INK); R(hx + 2, y - 36, 4, 3, k < p.hp ? '#ff4d5e' : '#5c3a3a'); } }
  }); g.setTransform(view.s, 0, 0, view.s, Math.round((-view.x + sx) * view.s), Math.round((-view.y + sy) * view.s)); Power.front(s, D, t, pos);
  if (s.cz) for (const q of s.cz.pr) if (q.x > view.x - 10 && q.x < view.x + view.w + 10) Art.falafel(g, q1(q.x), q1(q.y), t);
  if (s.ck && s.ck.st < 2) { const k = s.ck, h = k.ht / Sim.HOT, b = k.by >= 0 ? pos[k.by] : null, X = q1(b ? b[0] : k.x), Y = q1(b ? b[1] - s.P[k.by].h - 9 : k.y) + (h > 0.7 ? Math.round(Math.sin(t * 1.9)) : 0); Art.cup(g, X, Y, h, t); if (h > 0.02) { R(X - 11, Y - 19, 22, 5, INK); R(X - 10, Y - 18, 20 * h, 3, h > 0.7 ? '#ff4d5e' : h > 0.4 ? '#ff9a3c' : '#ffd98a'); } else if (!b && k.st === 0 && k.lp < 0) bubble(X, Y - 18 + Math.sin(t * 0.1) * 2, 'Deliver me!', '#ffd98a'); if (k.by === ME() && me && !G.rp && (h > 0.4 || s.t < 1500 || s.n === 1 && h > 0.3)) bubble(X, Y - 28, h > 0.7 ? s.n === 1 ? 'TOO HOT! Put it down to cool' : 'TOO HOT! Throw it or put it down' : coarse ? 'POWER: throw. Down + POWER: put down' : 'Right click: throw. S + right click: put down', h > 0.7 && t % 20 < 10 ? '#ff8a6b' : '#ffd98a'); const nx = D.cps[s.cp + 1]; if (nx && s.cm === (1 << s.n) - 1) bubble(nx.x * T + 14, nx.y * T - 62 + Math.sin(t * 0.15) * 2, 'Where is the order?', '#ff8a6b'); }
  if (s.ck && s.cp === D.cps.length - 1 && s.ck.st < 3 && s.ck.by !== ME() && !s.win) bubble(D.exit.x * T + 16, D.exit.y * T - 64, 'The order goes first!', '#ffd98a');
  if (me && !me.dead && !me.out && !G.rp && D.twist === 'goat') { const sc = D.secs.find(q => ['ride', 'race', 'wild', 'joust'].includes(q.type) && me.x > q.x * T && me.x < (q.x + q.w - 6) * T), e = me.mt >= 0 ? s.E[me.mt] : null; if (e) { if (e.bk > 120) bubble(Sim.cx(me), me.y - 16, '!', '#ff8a6b'); else if (me.st.ride < 260) bubble(Sim.cx(me), me.y - 16, coarse ? 'SWAP: get off' : 'Space: jump. E: get off', '#ffd23f'); } else if (sc) { const n = s.E.find(z => z.k === 5 && !z.dead && z.rd < 0 && Math.abs(Sim.cx(z) - Sim.cx(me)) < 120); if (n) bubble(Sim.cx(n), n.y - 12 + Math.sin(t * 0.12) * 2, 'Jump on me!', '#ffd23f'); else if (me.x > (sc.x + 22) * T && me.g && t % 400 > 100) bubble(Sim.cx(me), me.y - 16, 'No goat? Hold Q', '#ffd98a'); } }
  if (s.bo && s.bo.st === 3) fightFx(s, D, t, pos);
  for (const q of FX.drips) if (q.x > view.x - 10 && q.x < view.x + view.w + 10) Hero.drip(g, q);
  for (const q of FX.parts) { g.globalAlpha = Math.min(1, q.l / 10); R(q1(q.x), q1(q.y), q.w || q.z, q.w ? 2 : q.z, q.c); } g.globalAlpha = 1;
  for (const q of FX.says) { g.font = `400 ${Math.round(14 * Math.min(1, (50 - q.l) / 5))}px Bungee,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = INK; g.globalAlpha = Math.min(1, q.l / 10); g.strokeText(q.t, q.x, q.y); g.fillStyle = '#ffd23f'; g.fillText(q.t, q.x, q.y); g.globalAlpha = 1; }
  for (const r of FX.rings) { const k = 1 - Math.pow(1 - r.t / 18, 3), rad = r.r * k; g.globalAlpha = 1 - r.t / 18; for (let a = 0; a < 20; a++) R(q1(r.x + Math.cos(a * 0.314) * rad) - 1, q1(r.y + Math.sin(a * 0.314) * rad) - 1, 2, 2, r.c); } g.globalAlpha = 1;
  Fx.draw(g, view); PuzDraw.over(s, D, t, pos);
  const far = view.s < view.base ? Math.min(3, view.base / view.s) : 1;
  if (far > 1.4) s.P.forEach((p, i) => { if (p.dead || p.out) return; const X = pos[i][0], Y = pos[i][1] - 34 - Math.sin(t * 0.12) * 2, z = 5 * far; for (let k = 0; k < z; k++) R(X - (z - k) - 1, Y - z + k - 1, (z - k) * 2 + 2, 2, INK); for (let k = 0; k < z - 1; k++) R(X - (z - k) + 1, Y - z + k, (z - k) * 2 - 2, 1, i === ME() ? '#ffd23f' : Art.SNACKS[p.k].light); });
  g.font = `400 ${Math.round(10 * far)}px "Jersey 10",monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
  s.P.forEach((p, i) => { const r = who(i); if (!r || p.dead || p.md >= 0) return; const x = q1(pos[i][0]), y = q1(pos[i][1]) - (p.h - 26) - (s.bo && s.bo.st === 3 ? 8 : 0) - (s.P.some((q, j) => j < i && !q.out && !q.dead && Math.abs(pos[j][0] - pos[i][0]) < 30 && Math.abs(pos[j][1] - pos[i][1]) < 8) ? 9 : 0); if (!p.out && (i !== ME() || G.rp)) { g.fillStyle = INK; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(label(i), x + a, y - (far > 1.4 ? 34 + 10 * far : 36) + b); g.fillStyle = '#fff'; g.fillText(label(i), x, y - (far > 1.4 ? 34 + 10 * far : 36)); } const em = G.emotes[r.id]; if (em) bubble(x, y - 50 - Math.sin(Math.min(1, (130 - em.t) / 10) * 1.57) * 4, EMOTES[em.e], Art.SNACKS[p.k].light); });
  for (const q of G.pings) { const r = G.room.players.findIndex(p => p.id === q.id), c = r >= 0 && s.P[r] ? Art.SNACKS[s.P[r].k].rope : '#fff', z = (200 - q.t) % 40; g.globalAlpha = Math.min(1, q.t / 20); R(q.x - 1, q.y - 14, 3, 10, INK); R(q.x - 5, q.y - 22 + Math.sin(t * 0.2) * 2, 11, 11, INK); R(q.x - 4, q.y - 21 + Math.sin(t * 0.2) * 2, 9, 9, c); R(q.x - 2, q.y, 5, 3, c); g.globalAlpha *= 1 - z / 40; for (let a = 0; a < 16; a++) R(q.x + Math.cos(a * 0.393) * z * 0.6, q.y + Math.sin(a * 0.393) * z * 0.6, 2, 2, c); g.globalAlpha = 1; }
  g.setTransform(view.s, 0, 0, view.s, 0, 0);
  const edge = (x, y, c, k, i) => { if (cine) return; const X = x - view.x, Y = y - view.y; if (X > -6 && X < view.w + 6 && Y > -6 && Y < view.h + 6) return; const ex = Math.max(18, Math.min(view.w - 18, X)), ey = Math.max(38, Math.min(view.h - 19, Y)); R(ex - 15, ey - 16, 30, 32, INK); R(ex - 14, ey - 15, 28, 30, c); if (k >= 0) Art.character(g, { k, wear: wearOf(i), x: ex, y: ey + 14, t }); };
  s.P.forEach((p, i) => { if (i !== ME() && !p.dead && !p.out) edge(pos[i][0], pos[i][1] - 14, Art.SNACKS[p.k].light, p.k, i); });
  if (Power.st.hit && !Power.st.hit.shot && Power.frames()) { view.x = cx; view.y = cy; return; }
  if (s.cz && !s.win) chaosHud(s, D, t, pos); Power.hud(s, t); duoHud(s, t); if (s.n > 1 && !G.rp && !cine) livesHud(s, t);
  if (G.hint && !G.rp) { if (--G.hint.t <= 0) G.hint = null; else bubble(view.w / 2, view.h - 48, G.hint.s, '#ffd98a'); }
  if (s.bo) { bossHud(s, D, t, cine); if (!G.rp && !s.tm && s.bo.st > 1 && s.bo.st < 5) yellDraw(s.bo, t, cine); }
  if (locked() && !cine) { const X = q1(mouse.x * view.dpr / view.s), Y = q1(mouse.y * view.dpr / view.s), c = me ? Art.SNACKS[me.k].rope : '#fff', k = Math.max(1, 3 / view.s); for (const [a, b, w, h] of [[-6, -1, 4, 2], [2, -1, 4, 2], [-1, -6, 2, 4], [-1, 2, 2, 4]]) { R(X + (a - 1) * k, Y + (b - 1) * k, (w + 2) * k, (h + 2) * k, INK); R(X + a * k, Y + b * k, w * k, h * k, G.aimAt ? '#ffd23f' : c); } }
  const ir = s.win ? Math.max(0, 1 - (s.win - 60) / 45) : FX.iris;
  if (ir < 1) { const c = f ? [Sim.cx(f) - view.x, f.y - view.y + 13] : [view.w / 2, view.h / 2], rad = Math.hypot(view.w, view.h) * ir * ir, st = 8; g.fillStyle = INK; for (let y = 0; y < view.h; y += st) { const d = y + 4 - c[1], w = Math.abs(d) < rad ? Math.floor(Math.sqrt(rad * rad - d * d) / st) * st : -1; if (w < 0) g.fillRect(0, y, view.w, st); else { if (c[0] - w > 0) g.fillRect(0, y, c[0] - w, st); if (c[0] + w < view.w) g.fillRect(c[0] + w, y, view.w, st); } } }
  if (G.rp) replayHud(t);
  view.x = cx; view.y = cy;
}
const loud = (txt, x, y, sz, c, rot = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = `400 ${sz}px Bungee,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = sz / 4.5; g.strokeStyle = INK; const w = g.measureText(txt).width, k = Math.min(1, (view.w - 20) / w); g.scale(k, k); g.strokeText(txt, 0, sz / 14); g.fillStyle = c; g.fillText(txt, 0, 0); g.restore(); };
function duoHud(s, t) {
  const m = s.P[ME()]; if (!m || s.n < 2 || G.rp || s.win || s.tm || m.dead || m.out || m.ga < 100 || m.am || m.mu || m.md >= 0) { G.duo = 0; return; } const o = s.P.find((p, i) => i !== ME() && !p.dead && !p.out && p.ga >= 100 && !p.mu && !p.am && Math.abs(Sim.cx(p) - Sim.cx(m)) < 110 && Math.abs(Sim.cy(p) - Sim.cy(m)) < 90); if (!o) { G.duo = 0; return; } G.duo = (G.duo || 0) + 1; if (G.duo > 300) return;
  const k = Math.min(m.k, o.k) * 4 + Math.max(m.k, o.k); g.globalAlpha = Math.min(1, G.duo / 12, (300 - G.duo) / 30) * 0.9; g.font = '400 8px "Jersey 10",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = INK; g.fillStyle = '#ffd23f'; const txt = 'Team move: both hold ' + (coarse ? 'POWER' : 'right click') + ', then let go'; g.strokeText(txt, view.w / 2, 10); g.fillText(txt, view.w / 2, 10); g.globalAlpha = 1;
}
function livesHud(s, t) {
  const W = view.w, H = view.h, me = s.P[ME()]; if (s.win) return;
  s.P.forEach((p, i) => {
    const x = 5, y = coarse ? 34 + i * 19 : H - 6 - (s.n - i) * 19, S = Art.SNACKS[p.k]; R(x, y, 62, 17, INK); R(x + 1, y + 1, 60, 15, p.wait ? '#4a4458' : i === ME() ? '#fff4dc' : '#d9ccb0');
    g.save(); if (p.wait) g.globalAlpha = 0.45; g.translate(x + 11, y + 15); g.scale(0.5, 0.5); Art.character(g, { k: p.k, wear: wearOf(i), x: 0, y: 0, t }); g.restore();
    if (p.wait) { g.font = '400 11px "Jersey 10",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('WAITING', x + 41, y + 9); }
    else for (let q = 0; q < Sim.lives(s.lv); q++) { const m = Sim.lives(s.lv) > 3 ? 7.6 : 13, z = m < 10 ? 6 : 10, X = x + 22 + q * m, on = q < p.lv; R(X, y + 4, z, 9, INK); R(X + 1, y + 5, z - 2, 7, on ? S.col : '#8a8292'); if (on) R(X + 1, y + 5, z - 2, 2, '#ffffff77'); }
  });
  if (s.over) { const b = s.bo && s.bo.st === 3, u = Math.min(1, (170 - s.over) / 10); g.globalAlpha = 0.72 * u; R(0, H * 0.28, W, H * 0.34, INK); g.globalAlpha = u; loud('EVERYONE IS OUT', W / 2, H * 0.4, 30 * (1 + (1 - u) * 1.4), '#ff5a3c', -0.03); loud(b ? 'The boss fight starts again' : 'Back to the start of the level', W / 2, H * 0.53, 13, '#fff'); g.globalAlpha = 1; return; }
  if (me && me.wait) { const b = s.bo && s.bo.st === 3; loud('OUT OF RESPAWNS', W / 2, H * 0.24, 20, '#ffd23f'); loud(b ? 'You come back if your team beats the boss' : 'You come back at the next flag', W / 2, H * 0.24 + 19, 11, '#fff'); }
  else if (me && me.dead && !(s.bo && s.bo.st === 3)) loud(me.lv === 0 ? 'LAST LIFE' : me.lv + (me.lv === 1 ? ' RESPAWN' : ' RESPAWNS') + ' LEFT', W / 2, H * 0.3, 18, me.lv === 0 ? '#ff5a3c' : '#ffd23f');
}
const shade = document.createElement('canvas');
function chaosHud(s, D, t, pos) {
  const c = s.cz, n = Sim.chaosAt(c, D, s.n === 1), C = Sim.CHAOS, W = view.w, H = view.h;
  if (c.e.includes('dark')) {
    const z = 4, w = Math.ceil(W / z), h = Math.ceil(H / z); if (shade.width !== w || shade.height !== h) { shade.width = w; shade.height = h; } const x = shade.getContext('2d'), u = Math.min(1, (n.len - n.left) / 30, n.left / 30); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.fillStyle = `rgba(4,3,14,${0.965 * u})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out';
    s.P.forEach((p, i) => { if (p.dead || p.out) return; const X = (pos[i][0] - view.x) / z, Y = (pos[i][1] - 13 - view.y) / z; for (const [r, a] of [[19, 0.4], [15, 0.6], [11, 1]]) { x.globalAlpha = a; x.beginPath(); x.arc(X, Y, r + Math.sin(t * 0.1 + i) * 0.5, 0, 7); x.fill(); } }); x.globalAlpha = 1;
    for (const e of s.E) if (!e.dead) { x.fillRect((Sim.cx(e) - view.x) / z - 1, (Sim.cy(e) - view.y) / z - 1, 1, 1); x.fillRect((Sim.cx(e) - view.x) / z + 1, (Sim.cy(e) - view.y) / z - 1, 1, 1); }
    g.imageSmoothingEnabled = false; g.drawImage(shade, 0, 0, w * z, h * z);
  }
  if (c.e.length) { const a = 0.35 + 0.25 * Math.sin(t * 0.12), col = HUES[(t >> 5) % 6]; g.globalAlpha = a; R(0, 0, W, 3, col); R(0, H - 3, W, 3, col); R(0, 0, 3, H, col); R(W - 3, 0, 3, H, col); g.globalAlpha = 1; }
  if (c.t > 130 && c.t < Sim.CL.lead) { const u = Math.min(1, (c.t - 130) / 9), z = Math.min(1, (Sim.CL.lead - c.t) / 12); g.globalAlpha = 0.45 * z; R(0, H * 0.3, W, H * 0.3, INK); g.globalAlpha = z; loud('CHAOS MODE', W / 2 + Math.sin(t * 1.7) * 1.5, H * 0.42, 44 * (1 + (1 - u) * 2.5), HUES[(t >> 3) % 6], -0.05); if (c.t > 170) loud('Surprises at random. Stay ready', W / 2, H * 0.54, 11, '#fff'); g.globalAlpha = 1; }
  else if (n.next.length) { const q = Math.ceil(n.left / 60), v = 1 - n.left % 60 / 60, y = H * 0.25; loud(n.next.map(k => C[k][0]).join(' + '), W / 2, y, 24, '#ffd23f', -0.02); loud(n.next.length > 1 ? 'Both at once. Good luck' : C[n.next[0]][1], W / 2, y + 20, 10, '#fff'); loud(q, W / 2, y + 46, 22 * (1.5 - v * 0.5), '#ff8a6b'); }
  else if (c.e.length && !G.rp) { const txt = c.e.map(k => C[k][0]).join(' + '); g.font = '400 12px "Jersey 10",monospace'; const w = Math.max(90, g.measureText(txt).width + 16), x = Math.round(W / 2 - w / 2), y = 8 + (view.h < 240 ? 18 : 0); R(x - 1, y - 1, w + 2, 22, INK); R(x, y, w, 20, '#6b2fa0'); R(x, y + 16, w * n.left / n.len, 4, '#ffd23f'); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, y + 8);
    if (c.e.includes('chairs')) { const z = n.left % Sim.CL.ring; if (z < 121 && n.left > 30) loud('SWAP IN ' + Math.ceil(z / 60 + 0.01), W / 2, H * 0.22, 18, z % 20 < 10 ? '#ffd23f' : '#fff'); }
    if (c.e.includes('back') && n.left > n.len - 120) loud('LEFT IS RIGHT', W / 2, H * 0.22, 18, '#ffd23f'); }
}

const fmt = e => {
  const nm = i => (G.rp.pl[i] || { name: 'Someone' }).name, A = nm(e.i), Z = e.who >= 0 ? nm(e.who) : '';
  const M = { prank: Z + ' fed ' + A + ' to a monster', boom: Z ? Z + '\'s order got ' + A + ' too' : A + ' held the order too long', rammed: Z + ' knocked ' + A + ' flying', thrown: 'Goats have no brakes, ' + A, spill: A + ' spilled the order', catch: 'What a catch, ' + A, squash: A + ' made a snack of it', foe0: A + ' lost to a falafel', foe1: A + ' lost to an onion', foe2: A + ' got swatted by a fly', foe3: 'Not a pillow, ' + A, foe4: A + ' met the goat', foe6: A + ' lost to the smallest one here', water: Art.WORLDS[G.D.world].hot ? A + ' got deep fried' : A + ' cannot swim', fall: A + ' found the floor', spike: A + ' sat on something sharp', jet: A + ' is well done', laser: A + ' is extra crispy', lava: 'Soup of the day: ' + A, boss: A + ' got served', dark: 'Something in the dark ate ' + A, crush: A + ' is now a flat snack', storm: 'The sandstorm got ' + A, clean: 'No funny deaths. Suspicious' };
  if (e.mt && (e.why === 'water' || e.why === 'fall')) return A + ' took the goat swimming'; if (e.fl && (e.why === 'water' || e.why === 'fall')) return A + ' went flying'; return M[e.why] || A + ' had a bad time';
};
function replay(c, res) {
  G.rp = { f: c.e.i, pl: c.pl, inp: c.inp, at: c.at, q: 0, acc: 0, t: 0, end: 0, e: c.e, more: c.more, cz: c.cz, zoom: 0, res };
  G.S = c.s; G.D = Levels.def(c.s.lv, c.s.n === 1); G.off = c.s.P.map(() => [0, 0]); G.offE = c.s.E.map(() => [0, 0]); G.emotes = {}; G.pings = []; G.hint = null; G.aimAt = null; G.ep = -1; G.pend = [];
  const rp = G.rp; show('replay'); G.rp = rp; $('hud').classList.add('hidden'); FX.reset(G.S, G.D); FX.iris = 1; FX.says = []; Sound.play('rewind');
}
function skipReplay() { if (G.rp && G.rp.t > 24) endReplay(); }
function endReplay() { const r = G.rp.res; G.rp = null; if (!G.room || G.room.phase !== 'result') return; finish(r); }
function replayTick() {
  const r = G.rp; r.t++; if (r.t < 26) return;
  if (r.q >= r.inp.length) { if (++r.end > 75) endReplay(); return; }
  const d = r.q - r.at; r.acc += d < -58 ? 1 : d < 10 ? 0.28 : 0.55; if (d > -58 && !r.zoom) { r.zoom = 1; Sound.play('slow'); }
  while (r.acc >= 1 && r.q < r.inp.length) { r.acc--; Sim.step(G.S, G.D, r.inp[r.q++]); FX.watch(G.S, G.D); FX.tick(G.S, G.D); if (r.q === r.at + 1) { Sound.play('punch'); FX.shake = 14; } }
}
function replayHud(t) {
  const r = G.rp, W = view.w, H = view.h, b = Math.min(26, r.t * 2); R(0, 0, W, b, INK); R(0, H - b, W, b + 1, INK); g.globalAlpha = 0.07; for (let y = 0; y < H; y += 3) R(0, y, W, 1, '#000'); g.globalAlpha = 1;
  if (r.t < 26) { const y = (r.t * 37) % H; g.globalAlpha = 0.5; for (let k = 0; k < 7; k++) R(0, (y + k * 31) % H, W, 2 + k % 3 * 2, k % 2 ? '#fff' : '#9be2ff'); g.globalAlpha = 1; }
  if ((r.t >> 4) % 3) Art.disc(g, 13, Math.round(b / 2), 4, '#e23d3d'); g.font = '400 14px "Jersey 10",monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(r.zoom && r.q < r.at + 10 ? 'REPLAY  SLOW MOTION' : 'REPLAY', 22, b / 2); g.textAlign = 'right'; if (r.t > 24) g.fillText(coarse ? 'Tap to skip' : 'Press any key to skip', W - 10, H - b / 2);
  if (r.q > r.at + 5) { const u = Math.min(1, (r.q - r.at - 5) / 8), z = 1 + (1 - u) * 1.8; g.globalAlpha = u; loud(fmt(r.e).toUpperCase(), W / 2, H * 0.25, 20 * z, '#ffd23f', -0.03); const sub = [r.more ? (r.more === 1 ? 'and one friend went too' : 'and ' + r.more + ' friends went too') : '', r.cz.length ? 'during ' + r.cz.map(k => Sim.CHAOS[k][0]).join(' + ') : ''].filter(Boolean).join(', '); if (sub) loud(sub, W / 2, H * 0.25 + 22, 10, '#fff'); g.globalAlpha = 1; }
}

PuzDraw.bind({ g, R, q1, view, bubble, loud, ME, label, coarse, FX, Fx, Sound, wear: wearOf, near: p => p.x > view.x - 40 && p.x < view.x + view.w + 40, rp: () => !!G.rp, say: h => { if (!G.rp) G.hint = { t: 460, s: h }; }, big: h => { G.say = { t: 100, s: h }; }, cut: () => {}, secret: () => { if (G.rp) return; store.d.sec = store.d.sec || {}; const n = secTotal(); store.d.sec[G.S.lv] = 1; store.save(); const k = secTotal(), all = Wear.SETS.flatMap(q => q[2]).filter(q => q.sec).sort((a, b) => a.sec - b.sec), h = all.find(q => q.sec > n && q.sec <= k), nx = all.find(q => q.sec > k); G.hint = { t: 420, s: h ? 'New outfit unlocked: ' + h.name + '! Put it on in the lobby.' : 'Secret room ' + k + ' of 15.' + (nx ? ' Next outfit at ' + nx.sec + '.' : '') }; } });
const mini = fine($('homeShelf'), 5), shelf = fine($('shelf'), 5), homeD = { world: 0, scene: 'baqala', name: 'home' };
function attract() {
  const D = homeD; if (!FX.sky) { FX.sky = Art.skyline(0); FX.scene = Art.scene(D); FX.sn = 'baqala'; }
  view.x += 0.25; view.y = 70; backdrop(D);
  mini.clearRect(0, 0, 220, 52);
  for (let k = 0; k < 4; k++) { const q = (G.clock * 0.05 + k * 0.8) % 6.283, h = Math.max(0, Math.sin(q)) * 10, sq = h < 1.5 ? 0.9 : 1.06; Art.character(mini, { k, x: 38 + k * 48, y: 51 - h, sx: 2 - sq, sy: sq, mood: h > 5 ? 'happy' : 'normal', t: G.clock, air: h > 2, f: k < 2 ? 1 : -1 }); }
}
function shelfDraw() {
  shelf.fillStyle = '#4fb8dd'; shelf.fillRect(0, 0, 260, 60); shelf.fillStyle = '#7fd0ec'; for (let i = 0; i < 260; i += 26) shelf.fillRect(i, 0, 13, 60); shelf.fillStyle = INK; shelf.fillRect(0, 54, 260, 6); shelf.fillStyle = '#d99a52'; shelf.fillRect(0, 55, 260, 5);
  G.room.players.forEach((p, i) => { const h = Math.max(0, Math.sin(G.clock * 0.06 + i * 1.3)) * 7; shelf.globalAlpha = p.on ? 1 : 0.4; shelf.save(); shelf.translate(32 + i * 65, 54 - h); shelf.scale(1.2, 1.2); Art.character(shelf, { k: p.k, wear: p.look, x: 0, y: 0, mood: h > 4 ? 'happy' : 'normal', t: G.clock, air: h > 2 }); shelf.restore(); shelf.globalAlpha = 1; });
  for (let i = G.room.players.length; i < 4; i++) { shelf.fillStyle = '#1d1b1a33'; shelf.fillRect(20 + i * 65, 26, 24, 28); }
}

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
function pick(ch) { Object.assign(store.d, ch); store.save(); tx({ t: 'pick', look: look(), name: store.d.name }); Sound.play('click'); }
const dress = fine($('dressView'), 4), thumbs = [];
function drawDress(n = coinTotal()) {
  const w = G.wear || 'skin', L = Wear.SETS.find(q => q[0] === w)[2], on = look(), t = G.trying, hint = $('dressHint');
  $('dressTabs').replaceChildren(...Wear.SETS.map(([key, name]) => { const b = el('button', 'dtab' + (key === w ? ' on' : ''), name); b.setAttribute('aria-pressed', key === w); b.onclick = () => { G.wear = key; G.trying = null; Sound.play('click'); drawDress(); }; return b; }));
  const what = o => o.sec ? o.sec + ' secret rooms' : o.need + ' coins'; thumbs.length = 0;
  $('dressGrid').replaceChildren(...L.map((o, i) => {
    const ok = owns(o), b = el('button', 'ditem' + (on[w] === i ? ' on' : '') + (ok ? '' : ' shut') + (t && t.i === i ? ' try' : '')), c = el('canvas'); c.width = 34; c.height = 36; const x = fine(c, 4); thumbs.push([x, w, i]);
    b.append(c, el('span', '', o.name), el('small', '', ok ? on[w] === i ? 'Wearing' : 'Owned' : what(o))); b.setAttribute('aria-pressed', on[w] === i);
    b.onclick = () => { if (ok) { G.trying = null; pick({ [w]: i }); } else { G.trying = { key: w, i }; Sound.play('click'); } drawDress(); }; return b;
  }));
  const o = t && L[t.i]; hint.textContent = o ? 'Trying on ' + o.name + '. Unlocks at ' + what(o) + '.' : 'Tap a locked item to try it on.'; paintThumbs();
}
function dressK() { const p = G.room && G.room.players[G.me]; return G.dk === undefined ? p ? p.k : 0 : G.dk; }
function paintThumbs() {
  const k = dressK(), on = look();
  for (const [x, w, i] of thumbs) { x.clearRect(0, 0, 34, 36); x.save(); if (w === 'rope') { const pts = []; for (let q = 0; q <= 22; q++) pts.push([4 + q * 1.2, 6 + q * 1.1 + Math.sin(q / 22 * Math.PI) * 5]); ropePaint((a, b, c, d, f) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), c, d); }, pts, i, Art.SNACKS[k], 0); } else { const z = w === 'hat' ? 0.78 : w === 'skin' ? 1.05 : 0.98; x.translate(17, w === 'hat' ? 35 : 34); x.scale(z, z); Art.character(x, { k, wear: { ...on, [w]: i, hat: w === 'hat' ? i : 0, face: w === 'face' ? i : 0, neck: w === 'neck' ? i : 0 }, x: 0, y: 0, t: 40 }); } x.restore(); }
}
function dressDraw() {
  const x = dress, t = G.clock, k = dressK(), T0 = G.trying, w = { ...look(), ...(T0 ? { [T0.key]: T0.i } : {}) }, S = Art.SNACKS[k], F = (a, b, c, d, f) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), c, d); };
  F(0, 0, 200, 92, '#2b2448'); for (let i = 0; i < 200; i += 20) F(i, 0, 10, 92, '#342b57'); x.globalAlpha = 0.16; x.fillStyle = S.light; x.beginPath(); x.moveTo(52, 0); x.lineTo(80, 0); x.lineTo(112, 86); x.lineTo(18, 86); x.fill(); x.globalAlpha = 1; F(0, 84, 200, 8, INK); F(0, 85, 200, 7, '#d99a52'); F(0, 85, 200, 2, '#f0bd78');
  const u = t % 260, hop = u < 34 ? Math.sin(u / 34 * Math.PI) * 9 : 0; x.save(); x.translate(64, 85 - hop); x.scale(1.75, 1.75); Art.character(x, { k, wear: w, x: 0, y: 0, t, mood: u < 60 ? 'happy' : 'normal', air: hop > 2, sx: hop < 1 && u < 44 && u > 30 ? 1.08 : 1, sy: hop < 1 && u < 44 && u > 30 ? 0.92 : 1 }); x.restore();
  const a = Math.sin(t * 0.045) * 0.42, L = 48, X = 150 + Math.sin(a) * L, Y = 6 + Math.cos(a) * L, pts = []; for (let q = 0; q <= 24; q++) pts.push([150 + Math.sin(a) * L * q / 24, 4 + Math.cos(a) * L * q / 24]); F(142, 0, 16, 5, INK); F(143, 0, 14, 4, '#ffd23f'); ropePaint(F, pts, w.rope, S, t); x.save(); x.translate(X, Y + 22); x.rotate(-a * 0.6); Art.character(x, { k, wear: w, x: 0, y: 0, t: t + 90, mood: 'happy', air: true, f: a > 0 ? -1 : 1, sl: -a }); x.restore();
}
function drawLobby() {
  const r = G.room, me = r.players[G.me], host = r.host === G.id, n = coinTotal(); if (!me) return;
  $('coinTotal').textContent = n + ' of ' + (LAST + 1) * 3; const local = /^(localhost|127\.)/.test(location.hostname); $('link').value = (local && r.pub ? r.pub + '/' : location.origin + location.pathname) + '?room=' + r.code; $('lobbyMsg').textContent = local && !r.pub ? 'This link only works on this computer. To play online, use Play with friends.bat.' : '';
  $('names').replaceChildren(...[0, 1, 2, 3].map(i => { const p = r.players[i], d = el('div', '', p ? p.name : 'Empty'); d.append(el('small', '', p ? (!p.on ? 'reconnecting' : p.id === r.host ? 'host' : 'ready') : 'spot')); return d; }));
  drawDress(n);
  const w0 = G.tab === undefined ? Levels.LEVELS[G.lv].world : G.tab, W = Art.WORLDS[w0];
  $('tabs').replaceChildren(...Art.WORLDS.map((q, i) => { const first = Levels.LEVELS.findIndex(L => L.world === i), b = el('button', 'tab' + (i === w0 ? ' on' : ''), i + 1); b.style.setProperty('--a', q.sky[2]); b.style.setProperty('--b', q.top); b.disabled = first > store.d.cleared; b.title = q.name; b.setAttribute('aria-label', 'World ' + (i + 1) + ', ' + q.name); b.onclick = () => { G.tab = i; Sound.play('click'); drawLobby(); }; return b; }));
  $('worldName').textContent = W.name; $('world').style.background = `linear-gradient(${W.sky[3]}66, ${W.sky[3]}66), var(--paper)`;
  $('w0').replaceChildren(...Levels.LEVELS.map((L, i) => [L, i]).filter(q => q[0].world === w0).map(([L, i]) => { const li = el('li'), b = el('button', 'lv' + (G.lv === i ? ' on' : '')), m = store.d.coins[i] || 0, d = el('span', '', L.name); d.append(el('small', '', L.place)); if (L.twist === 'goat' || L.twist === 'karak') d.append(el('em', 'tw ' + L.twist, L.twist === 'goat' ? 'Goat rodeo' : 'Takeaway order')); b.append(el('i', '', i + 1), d, el('i', '', [1, 2, 4].map(q => m & q ? '●' : '○').join(''))); b.disabled = i > store.d.cleared; b.onclick = () => { G.lv = i; Sound.play('click'); drawLobby(); }; li.append(b); return li; }));
  const b = $('start'); b.disabled = !host; b.textContent = !host ? 'Waiting for the host' : (r.players.length < 2 ? 'Play solo: level ' : 'Start level ') + (G.lv + 1);
}

let selT = 0;
function drawSelect() {
  const r = G.room, me = r.players[G.me]; if (!me) return;
  const left = r.players.filter(p => !p.sel), alone = r.players.length === 1;
  $('selTitle').textContent = 'PICK YOUR SNACK';
  $('selBack').classList.toggle('hidden', r.host !== G.id);
  clearInterval(selT);
  if (r.go) { let n = 3; const f = () => { $('selSub').textContent = n > 0 ? 'Starting in ' + n : 'Go!'; Sound.play('drum'); n--; }; f(); selT = setInterval(() => { if (n < 0 || G.phase !== 'select') clearInterval(selT); else f(); }, 1000); }
  else $('selSub').textContent = alone ? 'Playing solo. Every snack can beat every level.' : !me.sel ? 'First come, first served. Grab one before your friends do!' : 'Waiting for ' + left.map(p => p.name).join(' and ');
  $('cards').replaceChildren(...Art.SNACKS.map((S, k) => {
    const own = r.players.find(p => p.sel && p.k === k), mine = own === me, b = el('button', 'pcard' + (mine ? ' mine' : own ? '' : ' free')), c = el('canvas');
    c.width = 50; c.height = 42; fine(c, 6); c.dataset.k = k; c.wear = own ? own.look : null; c.dataset.on = own ? 1 : 0;
    b.style.setProperty('--c', S.light); b.disabled = !!own && !mine; b.append(c, el('strong', '', S.name), el('b', '', S.power), el('p', '', S.tip), el('span', 'tag', mine ? 'YOU' : own ? own.name : 'FREE'));
    b.onclick = () => { tx({ t: 'claim', k, look: look() }); Sound.play('equip'); }; return b;
  }));
}
function animateCards() { document.querySelectorAll('.pcard canvas').forEach(c => { const x = c.getContext('2d'), k = +c.dataset.k, on = +c.dataset.on, h = Math.max(0, Math.sin(G.clock * (on ? 0.14 : 0.06) + k)) * (on ? 8 : 3); x.clearRect(0, 0, 50, 42); x.imageSmoothingEnabled = false; x.fillStyle = '#1d1b1a44'; x.fillRect(17 + Math.round(h / 3), 39, 16 - Math.round(h / 1.5), 2); x.save(); x.translate(25, 40 - Math.round(h)); Art.character(x, { k, wear: c.wear, x: 0, y: 0, mood: on ? 'happy' : 'normal', t: G.clock, air: h > 2, sx: h < 1 ? 1.06 : 0.97, sy: h < 1 ? 0.94 : 1.04 }); x.restore(); }); }
let armKey = '';
function armory(on) {
  const s = G.S, box = $('arms'); if (!on || !s || !s.bo || s.bo.st !== 1) { if (!box.classList.contains('hidden')) { box.classList.add('hidden'); armKey = ''; } return; }
  const key = s.P.map(p => p.wp + ':' + p.rd + ':' + p.k).join() + '|' + Math.floor(s.bo.t / 60); if (key === armKey) return; const first = !armKey, picks = s.P.map(p => p.wp + ':' + p.rd + ':' + p.k).join(); armKey = key;
  const wait = s.P.map((p, i) => p.rd ? '' : i === ME() ? 'you' : G.room.players[i].name).filter(Boolean);
  $('armWait').textContent = (wait.length ? 'Waiting for ' + wait.join(' and ') : 'Here it comes...') + ' · ' + Math.max(0, 45 - Math.floor(s.bo.t / 60)) + 's';
  box.classList.remove('hidden'); unlock();
  if (!first && picks === armory.p) return; armory.p = picks;
  $('snacks').replaceChildren(...Art.SNACKS.map((S, k) => {
    const me = s.P[ME()], b = el('button', 'snack' + (me.k === k ? ' on' : '')), c = el('canvas'); c.width = 34; c.height = 34; const x = c.getContext('2d'); fine(c, 4); x.save(); x.translate(17, 33); Art.character(x, { k, wear: me.k === k ? wearOf(ME()) : null, x: 0, y: 0, mood: me.k === k ? 'happy' : 'normal', t: 0 }); x.restore();
    const who = el('div', 'who'); s.P.forEach((p, q) => { if (p.k === k) { const d = el('span', '', q === G.me ? 'You' : G.room.players[q].name); d.style.background = S.light; who.append(d); } });
    b.style.setProperty('--c', S.light); b.disabled = !!me.rd; b.append(c, el('strong', '', S.name), el('span', '', S.power), who); b.onclick = () => { tx({ t: 'snack', k }); Sound.play('equip'); }; return b;
  }));
  $('guns').replaceChildren(...Sim.PICK.map(i => {
    const W = Sim.WEAPONS[i], me = s.P[ME()], b = el('button', 'gun' + (me.wp === i && me.rd ? ' on' : '')), c = el('canvas'); c.width = 20; c.height = 15; Art.weapon(c.getContext('2d'), W.id, 10, 7);
    const bars = el('div', 'bars'); ['Power', 'Speed', 'Range'].forEach((t, q) => { const d = el('span', '', t), v = el('i'); v.style.setProperty('--v', W.bars[q] * 20 + '%'); d.append(v); bars.append(d); });
    const who = el('div', 'who'); s.P.forEach((p, q) => { if (p.wp === i && p.rd) { const d = el('span', '', q === G.me ? 'You' : G.room.players[q].name); d.style.background = Art.SNACKS[p.k].light; who.append(d); } });
    b.append(c, el('strong', '', W.name), el('span', '', W.desc), bars, who); b.onclick = () => { tx({ t: 'weapon', w: i }); Sound.play('equip'); }; return b;
  }));
}

function finish(r) {
  const before = coinTotal(), bits = r.coins.reduce((a, c, i) => a | (c ? 1 << i : 0), 0);
  store.d.coins[r.lv] = (store.d.coins[r.lv] || 0) | bits; store.d.cleared = Math.max(store.d.cleared, Math.min(LAST, r.lv + 1)); store.save();
  const after = coinTotal(), L = Levels.LEVELS[r.lv], R0 = $('receipt'), mm = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'), line = (a, b, i) => { const d = el('div', 'line', a); d.append(el('b', '', b)); d.style.animationDelay = 0.7 + i * 0.12 + 's'; return d; };
  const nm = id => { const p = G.room.players.find(q => q.id === id); return p ? p.name : 'Someone'; }, kids = [el('h2', '', L.name), el('p', 'sub', L.place), el('hr'), line('Time', mm(r.secs), 0), line('Falls', r.falls, 1), line('Grapples', r.grap, 2), line('Dirham coins', r.coins.filter(Boolean).length + ' of 3', 3)];
  const st = el('div', 'stamps'); ['SPEEDY', 'TIDY', 'THRIFTY'].forEach((s, i) => { const d = el('div', 'stamp' + (r.medals[i] ? '' : ' no'), s); d.style.animationDelay = 1.3 + i * 0.3 + 's'; st.append(d); if (r.medals[i]) setTimeout(() => Sound.play('stamp'), 1400 + i * 300); }); kids.push(st, el('hr'));
  const aw = [['Most falls', 'falls'], ['Best catch', 'catch'], ['Dropped everyone', 'drop'], ['Rope fiend', 'grap'], ['Most monsters squashed', 'squash'], ['Worst friend', 'prank'], ['Spilled the most orders', 'spill']]; let k = 8; for (const [t, f] of aw) { const b = r.stats.reduce((a, q) => q[f] > a[f] ? q : a, r.stats[0]); if (b && b[f] > 0) kids.push(line(t, nm(b.id) + ' (' + b[f] + ')', k++)); }
  const un = Wear.SETS.flatMap(q => q[2]).filter(q => !q.sec).map(q => [q.need, q.name]).filter(q => q[0] > before && q[0] <= after); for (const q of un) kids.push(el('div', 'new', 'Unlocked: ' + q[1]));
  kids.push(Object.assign(el('div'), { id: 'resBtns' })); R0.replaceChildren(...kids); show('result'); R0.style.animation = 'none'; void R0.offsetWidth; R0.style.animation = ''; for (let i = 0; i < 8; i++) setTimeout(() => Sound.play('print'), i * 80); resultButtons();
}
function resultButtons() {
  const box = $('resBtns'); if (!box || !G.room.res) return; const lv = G.room.res.lv, host = G.room.host === G.id; if (!host) { box.replaceChildren(el('p', 'sub', 'Waiting for the host to pick what\'s next')); return; }
  const go = (t, c, f) => { const b = el('button', 'btn ' + c, t); b.onclick = f; return b; }; box.replaceChildren(...(lv < LAST ? [go('Next level', 'red big', () => { G.lv = lv + 1; G.tab = undefined; tx({ t: 'start', lv: lv + 1 }); })] : [el('p', 'sub', 'That was the last level. You saved Dubai!')]), go('Play it again', '', () => tx({ t: 'start', lv })), go('Back to room', '', () => { G.lv = Math.min(LAST, lv + 1); G.tab = undefined; tx({ t: 'lobby' }); }));
}

$('name').value = store.d.name; $('name').oninput = () => { store.d.name = $('name').value.trim(); store.save(); };
$('code').oninput = () => { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, ''); };
$('join').onclick = () => { const c = $('code').value; if (c.length === 4) connect(c); else $('homeMsg').textContent = 'Room codes are 4 letters.'; };
$('code').onkeydown = e => { if (e.key === 'Enter') $('join').click(); }; $('name').onkeydown = e => { if (e.key === 'Enter') $('create').click(); };
$('copy').onclick = async () => { const l = $('link'); try { await navigator.clipboard.writeText(l.value); } catch (e) { l.select(); document.execCommand('copy'); } $('copy').textContent = 'Copied, send it to friends'; setTimeout(() => { $('copy').textContent = 'Copy invite link'; }, 2200); };
$('start').onclick = () => tx({ t: 'start', lv: G.lv }); const leave = () => { G.code = ''; tx({ t: 'leave' }); const w = G.ws; G.ws = null; if (w) setTimeout(() => w.close(), 100); try { sessionStorage.removeItem('bbRoom'); } catch (e) {} home(''); };
$('dressNext').onclick = () => { G.dk = (dressK() + 1) % 4; Sound.play('click'); paintThumbs(); };
$('selBack').onclick = () => tx({ t: 'lobby' }); $('leave').onclick = leave; $('quit').onclick = leave; $('menu').onclick = () => pause(true); $('resume').onclick = () => { lockAt = 0; pause(false); }; $('zin').onclick = e => { zoomBy(1); e.target.blur(); }; $('zout').onclick = e => { zoomBy(-1); e.target.blur(); };
const flashTxt = () => { $('flashBtn').textContent = 'Impact flashes: ' + { full: 'full', soft: 'soft', off: 'off' }[Power.mode]; }; $('flashBtn').onclick = () => { Power.next(); flashTxt(); }; flashTxt();
const lockTxt = () => { $('lockBtn').textContent = store.d.lock ? 'Keep mouse in game: on' : 'Keep mouse in game: off'; }; $('lockBtn').onclick = () => { store.d.lock = store.d.lock ? 0 : 1; store.save(); lockTxt(); }; lockTxt();
$('toLobby').onclick = () => { if (G.room.host === G.id) tx({ t: 'lobby' }); else note('Only the host can take everyone back to the room'); };
const muteTxt = () => { $('mute').textContent = Sound.muted ? 'Sound off' : 'Sound on'; }; $('mute').onclick = e => { Sound.toggle(); muteTxt(); e.target.blur(); }; muteTxt();
$('menu').addEventListener('click', e => e.target.blur());

const invite = new URLSearchParams(location.search).get('room') || '';
home('');
{ const c = invite.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (c.length === 4) { let back = false; try { const z = JSON.parse(sessionStorage.getItem('bbRoom') || 'null'); back = z && z.code === c; } catch (e) {} history.replaceState(null, '', '?room=' + c); $('joinRow').classList.add('hidden'); $('create').textContent = 'Join room ' + c; $('create').onclick = () => connect(c); if (back) connect(c); } }

let lastT = performance.now(), acc = 0, hudT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  acc = Math.min(acc + now - lastT, 120); lastT = now;
  while (acc >= 1000 / 60) { acc -= 1000 / 60; G.clock++; if (G.phase === 'play' && G.S) { simTick(); FX.watch(G.S, G.D); FX.tick(G.S, G.D); } else if (G.phase === 'replay' && G.rp) replayTick(); }
  if (G.phase === 'replay' && G.rp) { draw(); return; }
  if (G.phase === 'play' && G.S && G.room) {
    draw(); if (++hudT % 15 === 0) { const v = Math.floor(G.S.t / 60); $('hudTime').textContent = Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); $('hudCoins').textContent = G.S.coins.map(c => c ? '●' : '○').join(' '); $('hudSolo').textContent = G.S.n === 1 ? 'Solo' : ''; $('hudPing').textContent = G.ping ? Math.round(G.ping) + ' ms' : ''; }
  } else { if (G.phase !== 'result' || !G.D) attract(); if (G.phase === 'lobby' && G.room) { shelfDraw(); dressDraw(); } if (G.phase === 'select') animateCards(); }
}
requestAnimationFrame(frame);
