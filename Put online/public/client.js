const $ = id => document.getElementById(id);
const { B, T } = Sim;
const INK = Art.INK;
const EMOTES = ['Over here!', 'Jump now!', 'Hold on!', 'Hahaha'];
const coarse = matchMedia('(pointer: coarse)').matches;
const store = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.getItem('baqala') || '{}') || {}; } catch (e) {}
  d = { name: '', k: 0, skin: 0, hat: 0, rope: 0, coins: {}, cleared: 0, ...d };
  return { d, save() { try { localStorage.setItem('baqala', JSON.stringify(d)); } catch (e) {} } };
})();
const ME = () => G.S && G.S.so ? G.S.so.a : G.me;
const who = i => G.room && (G.S && G.S.so ? G.room.players[0] : G.room.players[i]);
const label = i => G.S.so ? Art.SNACKS[G.S.P[i].k].name : G.room.players[i].name;
const coinTotal = () => Object.values(store.d.coins).reduce((a, m) => a + [1, 2, 4].filter(b => m & b).length, 0);

const G = { ws: null, id: 0, code: '', token: '', room: null, S: null, D: null, me: -1, ep: -1, pend: [], seq: 0, out: [], ping: 0, lv: 0, off: [], phase: 'home', retry: 0, emotes: {}, pings: [], clock: 0, bot: null };

function show(p) {
  G.phase = p;
  $('home').classList.toggle('hidden', p !== 'home'); $('lobby').classList.toggle('hidden', p !== 'lobby');
  $('hud').classList.toggle('hidden', p !== 'play'); $('touch').classList.toggle('hidden', !(coarse && p === 'play')); $('sw').classList.toggle('hidden', !(G.room && G.room.players.length === 1));
  $('result').classList.toggle('hidden', p !== 'result'); $('select').classList.toggle('hidden', p !== 'select'); if (p !== 'play') $('arms').classList.add('hidden'); if (p !== 'play') { $('pause').classList.add('hidden'); $('card').classList.add('hidden'); $('hold').classList.add('hidden'); }
  document.body.classList.toggle('playing', p === 'play');
  if (p !== 'play') Sound.music(-1);
}
let noteT = 0;
function note(t) { const n = $('note'); n.textContent = t; n.classList.add('show'); clearTimeout(noteT); noteT = setTimeout(() => n.classList.remove('show'), 2600); }
const tx = o => { if (G.ws && G.ws.readyState === 1) G.ws.send(JSON.stringify(o)); };
const look = k => ({ skin: k !== undefined && store.d.skin && coinTotal() >= Art.SKIN_NEED[k] ? 1 : 0, hat: store.d.hat, rope: store.d.rope });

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
    if (m.phase === 'lobby') { G.S = null; G.lv = Math.min(G.lv, store.d.cleared); if (was !== 'lobby') show('lobby'); drawLobby(); }
    else if (m.phase === 'select') { G.S = null; if (was !== 'select') show('select'); drawSelect(); }
    else if (m.phase === 'play') { if (was !== 'play') show('play'); }
    else if (m.phase === 'result' && was !== 'result') { finish(m.res); }
    else if (m.phase === 'result') resultButtons();
  } else if (m.t === 's') state(m);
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
    G.ep = s.ep; G.D = Levels.def(s.lv); G.lvOn = s.lv; G.pend = [];
    G.off = s.P.map(() => [0, 0]); FX.reset(s, G.D);
    if (newLv) intro(s.lv);
    Sound.music(G.D.world); G.bst = s.bo ? s.bo.st : -1;
  }
  const old = fresh ? null : G.S.P.map(p => [p.x, p.y]);
  G.pend = G.pend.filter(q => q.n > m.ack);
  if (G.pend.length > 45) G.pend.splice(0, G.pend.length - 45);
  for (const q of G.pend) { const inp = s.inp.slice(); inp[G.me] = q.v; Sim.step(s, G.D, inp); }
  if (old) s.P.forEach((p, i) => {
    const o = G.off[i], dx = old[i][0] + o[0] - p.x, dy = old[i][1] + o[1] - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 60) o[0] = o[1] = 0; else { o[0] = dx; o[1] = dy; }
  });
  G.S = s;
}

function intro(lv) {
  const L = Levels.LEVELS[lv], c = $('card');
  $('cardNo').textContent = 'LEVEL ' + (lv + 1) + ' · ' + (L.world ? 'THE BIG GRILL' : 'THE BIG FREEZE');
  $('cardName').textContent = L.name; $('cardPlace').textContent = L.place + ', ' + L.era; $('cardAr').textContent = L.ar;
  c.classList.remove('hidden'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
  Sound.play('stamp'); FX.iris = 0; setTimeout(() => c.classList.add('hidden'), 2600);
  $('hudLv').textContent = (lv + 1) + '. ' + L.name;
}

const keys = new Set(), touch = { x: 0, y: 0, j: 0, g: 0, ab: 0, act: 0, sw: 0 }, mouse = { x: 0, y: 0, l: false, r: false, used: false };
const typing = () => document.activeElement && document.activeElement.tagName === 'INPUT' && !document.activeElement.readOnly;
addEventListener('keydown', e => {
  Sound.unlock();
  if (typing() || G.phase !== 'play') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') { $('pause').classList.toggle('hidden'); return; }
  keys.add(e.code);
  if (/^Digit[1-4]$/.test(e.code)) tx({ t: 'e', e: +e.code[5] - 1 });
  if (e.code === 'KeyF') { const w = mouse.used ? toWorld(mouse.x, mouse.y) : pingSpot(); if (w) tx({ t: 'p', x: w[0], y: w[1] }); }
});
addEventListener('keyup', e => keys.delete(e.code));
const letGo = () => { keys.clear(); mouse.l = mouse.r = false; touch.x = touch.y = touch.j = touch.g = touch.ab = touch.act = 0; };
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (G.phase === 'play') tx({ t: 'i', q: [[++G.seq, 0, 1, -1]] }); } });
const cv = $('game');
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = true; } });
cv.addEventListener('pointerdown', e => { Sound.unlock(); if (e.pointerType !== 'mouse') return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.used = true; if (e.button === 0) mouse.l = true; if (e.button === 2) mouse.r = true; });
addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return; if (e.button === 0) mouse.l = false; if (e.button === 2) mouse.r = false; });
addEventListener('contextmenu', e => { if (G.phase === 'play') e.preventDefault(); });
document.addEventListener('pointerdown', () => Sound.unlock());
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
const toWorld = (px, py) => [px * view.dpr / view.s + view.x, py * view.dpr / view.s + view.y];
function pingSpot() { const p = G.S && G.S.P[ME()]; if (!p) return null; const q = autoAim(p, 0); return q ? [q.x, q.y] : [Sim.cx(p), p.y - 24]; }
function autoAim(p, m) {
  const dir = (m & B.R ? 1 : 0) - (m & B.L ? 1 : 0), dn = m & B.DN;
  const x = dir ? dir : p.f * 0.35;
  return Sim.aim(G.S, G.D, ME(), x, dn ? 1 : -1, 0.15) || Sim.aim(G.S, G.D, ME(), p.f, 0.5, -0.2) || Sim.aim(G.S, G.D, ME(), 0, 1, -1);
}
const hold = { q: 0, r: 0, fire: 0 };
function readInput() {
  const p = G.S.P[ME()], k = c => keys.has(c); let m = 0;
  if (!$('pause').classList.contains('hidden')) return [0, 1, -1];
  if (k('KeyA') || k('ArrowLeft') || touch.x < -0.35) m |= B.L;
  if (k('KeyD') || k('ArrowRight') || touch.x > 0.35) m |= B.R;
  if (k('Space') || touch.j) m |= B.J;
  if (k('KeyW') || k('ArrowUp') || touch.y < -0.5) m |= B.UP;
  if (k('KeyS') || k('ArrowDown') || touch.y > 0.55) m |= B.DN;
  const auto = k('KeyJ') || touch.g;
  if (mouse.l || auto) m |= B.G;
  const bo = G.S.bo, fight = bo && bo.st === 3 && p.wp > 0, shoot = mouse.r || k('KeyK') || touch.ab;
  if (fight) { if (shoot) m |= B.FIRE; if (k('ShiftLeft') || k('ShiftRight') || touch.act) m |= B.AB; }
  else if (shoot || k('ShiftLeft') || k('ShiftRight')) m |= B.AB;
  if (k('KeyE') || touch.act) m |= B.ACT;
  if (G.S.so && (k('Tab') || touch.sw)) m |= B.SW;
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
  const grab = (m & B.G) && !hold.g; hold.g = m & B.G;
  if (fight && shoot && !grab && !(mouse.used && !coarse && mouse.r)) { const side = Sim.cx(p) < bo.x ? 0 : 1, w = bo.wk > 400 ? Sim.WEAK[side] : [0, 0]; ax = bo.x + w[0] - Sim.cx(p); ay = bo.y + w[1] - Sim.cy(p); }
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
  parts: [], rings: [], A: [], shake: 0, red: 0, iris: 0, pulse: [], flakes: [],
  reset(s, D) {
    this.parts = []; this.rings = []; this.pulse = [];
    this.A = s.P.map(() => ({ q: 1, qv: 0, rot: 0, run: 0, puff: 0, g: 1, R: 0, dead: 0, ds: 0, k: -1, vy: 0, out: 0, pop: 1, ca: -1, ch: 0 }));
    this.tiles = Art.tiles(D); this.scene = this.scene && this.sn === D.scene ? this.scene : Art.scene(D); this.sn = D.scene;
    this.sky = Art.skyline(D.world); this.prev = null; this.trail = [];
    const p = s.P[ME()] || s.P[0]; view.x = p.x - view.w / 2; view.y = p.y - view.h * 0.6;
  },
  burst(x, y, n, cols, sp, up = 0, g = 0.16) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.8); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g, l: 26 + Math.random() * 22, c: cols[i % cols.length], z: Math.random() < 0.4 ? 3 : 2 }); } if (this.parts.length > 500) this.parts.splice(0, this.parts.length - 500); },
  puff(x, y, n, c, v = 0.5) { for (let i = 0; i < n; i++) this.parts.push({ x: x + (Math.random() - 0.5) * 12, y: y - Math.random() * 3, vx: (Math.random() - 0.5) * v * 3, vy: -Math.random() * v, g: -0.005, l: 14 + Math.random() * 14, c, z: 3 }); },
  ring(x, y, c, r = 18) { this.rings.push({ x, y, c, t: 0, r }); },

  watch(s, D) {
    const pv = this.prev, W = Art.WORLDS[D.world];
    if (s.so && this.act !== s.so.a) { const p = s.P[s.so.a]; if (this.act !== undefined && !p.out) { this.ring(Sim.cx(p), Sim.cy(p), '#fff', 30); Sound.play('swap'); } this.act = s.so.a; }
    s.P.forEach((p, i) => {
      const a = this.A[i], S = Art.SNACKS[p.k], x = Sim.cx(p), y = p.y + p.h, mine = i === ME();
      if (a.k >= 0 && a.k !== p.k) { this.burst(x, y - 13, 16, [S.col, S.light, '#fff4dc'], 2); this.ring(x, y - 13, S.light, 30); a.qv = 0.25; Sound.play('swap'); }
      a.k = p.k;
      if (p.dead && !a.dead) { this.burst(x, y - 13, 34, [S.col, S.dark, S.light, '#fff4dc'], 2.6, 1.2); this.ring(x, y - 13, '#fff', 34); if (mine) this.shake = 8; Sound.play('die'); }
      if (!p.dead && a.dead) { a.pop = 0; this.puff(x, y, 8, '#fff4dc'); }
      a.dead = p.dead;
      if (p.out && !a.out) { this.burst(x, y - 12, 18, ['#ffd23f', '#fff4dc', S.col], 2.2, 1.5); Sound.play('check'); a.out = p.out; }
      if (p.dead || p.out) { a.R = 0; return; }
      if (p.g && !a.g && a.vy > 2) { a.qv -= Math.min(0.34, a.vy * 0.05); this.puff(x, y, Math.min(8, a.vy | 0), W.top); if (a.vy > 3) Sound.play('land'); }
      if (!p.g && a.g && p.vy < -3) { a.qv += 0.2; this.puff(x, y, 4, W.top); if (p.vy > -5.2) Sound.play('jump'); }
      if (p.vy < a.vy - 5 && !p.g) { a.qv += 0.3; if (p.k === 0 && a.ch) { Sound.play('fizz'); this.burst(x, y, 24, ['#fff4dc', S.light, S.col], 2.4, -1); this.ring(x, y, S.light, 24); } else if (a.vy > 1) { Sound.play('bounce'); this.ring(x, y, '#fff', 16); } }
      if (p.k === 0 && a.ch && !p.ch && p.vy < -3.6 && a.vy >= p.vy + 2 && a.vy <= p.vy + 5) { Sound.play('fizz'); this.burst(x, y, 18, ['#fff4dc', S.light, S.col], 2.2, -1); }
      a.ch = p.ch;
      if (p.ds && !a.ds) { Sound.play('dash'); this.burst(x - p.f * 6, y - 8, 12, ['#ff7a1f', '#ffe27a', S.col], 1.8); }
      if (p.ds) this.parts.push({ x: x - p.f * 11, y: y - 4 - Math.random() * 20, vx: -p.f * 0.6, vy: -Math.random() * 0.5, g: -0.02, l: 16, c: Math.random() < 0.5 ? '#ff7a1f' : '#ffe27a', z: 3 });
      if (p.ch > 4 && G.clock % 4 === 0) this.parts.push({ x: x + (Math.random() - 0.5) * 8, y: p.y, vx: (Math.random() - 0.5) * 0.8, vy: -1 - p.ch / 40, g: 0.04, l: 14, c: '#fff4dc', z: 2 });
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
      s.coins.forEach((c, i) => { if (c && !pv.coins[i]) { const q = D.coins[i]; this.burst(q.x * T + 8, q.y * T + 8, 20, ['#ffd23f', '#fff0a8', '#fff'], 2.2, 0.6, 0.06); this.ring(q.x * T + 8, q.y * T + 8, '#ffd23f', 28); Sound.play('coin'); } });
      if (s.cp > pv.cp) { const c = D.cps[s.cp]; this.burst(c.x * T + 8, c.y * T - 30, 26, ['#ffd23f', '#e23d3d', '#29a99b', '#fff4dc'], 2.4, 1.5); Sound.play('check'); }
      s.D.forEach((v, i) => { if (v && !pv.D[i]) Sound.play('door'); });
      s.I.forEach((v, i) => { if (v && !pv.I[i]) { const q = D.ices[i]; for (let j = 0; j < q.h; j++) this.burst(q.x * T + 8, (q.y + j) * T + 8, 7, q.net ? ['#ff7a1f', '#8a5230', '#ffe27a'] : ['#d9f6ff', '#9be2ff', '#fff'], 1.8); Sound.play('melt'); } });
      s.X.forEach((v, i) => { if (v >= Sim.CRUMBLE && pv.X[i] < Sim.CRUMBLE) { const q = D.crumbles[i]; this.burst(q.x * T + 8, q.y * T + 8, 16, ['#5c3a28', '#8a5230', '#ff7a1f'], 1.6); Sound.play('clink'); } });
      if (s.bo && pv.bo) this.boss(s, D, pv.bo);
      if (s.win && !pv.win) Sound.play('win');
    }
    this.prev = { coins: s.coins.slice(), cp: s.cp, D: s.D.slice(), I: s.I.slice(), X: s.X.slice(), bo: s.bo ? { ...s.bo, pr: s.bo.pr.length, sh: s.bo.sh.map(q => ({ ...q })), K: s.K.slice(), ph: s.bo.ph, php: s.P.map(p => p.hp), pwc: s.P.map(p => p.wc), pwp: s.P.map(p => p.wp) } : null, win: s.win };
  },
  boss(s, D, v) {
    const b = s.bo, ice = D.boss.type === 'ice', C = ice ? ['#ff9fc4', '#9be2c9', '#fff0c9', '#fff'] : ['#ffd23f', '#fff0a8', '#ff7a1f', '#6b3a1c'], fy = 20 * T;
    this.lag = this.lag === undefined || b.hp > this.lag ? b.hp : this.lag + (b.hp - this.lag) * 0.03;
    if (b.st !== v.st) {
      if (b.st === 1) { Sound.music(-1); Sound.play('drum'); armory(true); } else armory(false);
      if (b.st === 3) { Sound.music(2); this.lag = b.hp; }
      if (b.st === 4) { Sound.music(-1); Sound.play('topple'); this.shake = 14; }
      if (b.st === 5) { Sound.music(D.world); Sound.play('win'); }
    }
    if (b.st === 1) armory(true);
    const was = v.t, now = b.t, hit = n => was < n && now >= n;
    if (b.st === 2) {
      if (hit(4)) Sound.play('riser'); for (const n of [30, 60, 90]) if (hit(n)) { Sound.play('drum'); this.shake = 3; }
      if (hit(128)) { Sound.play('boom'); this.shake = 26; this.puff(b.x, fy, 26, '#fff', 3); this.burst(b.x, fy - 8, 50, C, 4, 1); this.ring(b.x, fy - 20, '#fff', 90); }
      if (hit(165)) { Sound.play('roar'); this.shake = 16; } if (b.t > 165 && b.t < 225) { this.shake = Math.max(this.shake, 7); if (b.t % 6 === 0) this.ring(b.x, b.y + 12, C[0], 110); }
      if (hit(196)) Sound.play('sting');
    }
    if (b.st === 4) {
      if (b.t < 190 && b.t % 13 === 0) { const x = b.x + (Math.random() - 0.5) * 60, y = b.y + (Math.random() - 0.5) * 80; this.burst(x, y, 16, C, 3, 0.5); this.ring(x, y, '#fff', 26); Sound.play('smallboom'); this.shake = 8; }
      if (hit(60)) Sound.play('growl'); if (hit(150)) Sound.play('riser');
      if (hit(200)) { Sound.play('boom'); Sound.play('team'); this.shake = 34; for (let i = 0; i < 4; i++) this.burst(b.x, b.y, 70, C, 3 + i * 1.6, 1.5, 0.1); this.ring(b.x, b.y, '#fff', 150); this.ring(b.x, b.y, C[0], 100); }
      if (hit(228)) Sound.play('win');
      if (b.t > 200 && b.t % 4 === 0) this.parts.push({ x: view.x + Math.random() * view.w, y: view.y - 4, vx: (Math.random() - 0.5), vy: 1 + Math.random(), g: 0.01, l: 110, c: ['#ffd23f', '#e23d3d', '#29a99b', '#ff5db0', '#fff4dc'][Math.random() * 5 | 0], z: 3 });
    }
    if (b.st !== 3 || v.st !== 3) return;
    if (b.hp < v.hp) { const big = b.big !== v.big; if (big) { this.shake = 22; Sound.play('team'); this.burst(b.x, b.y - 10, 60, C, 5, 1); this.ring(b.x, b.y, '#fff', 80); G.say = { t: 80, s: b.bc > 1200 && v.bc <= 0 ? 'BELL SMASH!' : 'TEAM HIT!' }; } else if (v.hp - b.hp >= 10 || G.clock % 4 === 0) Sound.play('dink'); }
    if (b.ph > v.ph) { Sound.play('roar'); this.shake = 20; this.ring(b.x, b.y, C[0], 120); G.say = { t: 90, s: b.ph === 2 ? 'IT IS FURIOUS!' : 'IT IS GETTING ANGRY!' }; }
    if (b.down && !v.down) { Sound.play('topple'); this.shake = 24; this.puff(b.x, fy, 24, '#fff4dc', 3); G.say = { t: 100, s: 'IT IS DOWN! DOUBLE DAMAGE!' }; }
    if (!b.down && v.down) Sound.play('growl');
    if (b.bal > 1 && b.bal > v.bal && G.clock % 9 === 0) { Sound.play('strain'); this.shake = Math.max(this.shake, 2 + b.bal / 30); }
    if (b.wk > 400 && v.wk <= 400) Sound.play('open');
    for (const k of [0, 1]) if (b.wh[k] !== v.wh[k] && b.wh[k] > 0) { Sound.play('weak'); this.ring(b.x + Sim.WEAK[k][0], b.y + Sim.WEAK[k][1], '#fff', 22); this.burst(b.x + Sim.WEAK[k][0], b.y + Sim.WEAK[k][1], 10, ['#8ee36b', '#fff'], 2.4); }
    if (b.a === 'slam' && b.at >= 84 && v.at < 84) { Sound.play('slam'); this.shake = 16; this.puff(b.x, fy, 18, '#fff', 3); }
    if (b.a === 'slam' && b.at >= 35 && v.at < 35) Sound.play('growl');
    if (b.pr.length > v.pr) Sound.play(b.a === 'ring' ? 'fizz' : 'lob');
    if (b.rain.length && !v.rain.length) Sound.play('warn'); if (!b.rain.length && v.rain.length) Sound.play('drop');
    if (b.sg !== v.sg) { if (b.sg === 1) Sound.play('warn'); if (b.sg === 2) Sound.play('flood'); }
    if (b.bc <= 0 && v.bc > 0) { Sound.play('bell'); } s.K.forEach((k, i) => { if (k >= 15 && v.K[i] < 15) Sound.play('bell'); });
    s.P.forEach((p, i) => {
      if (p.hp < v.php[i] && p.hp >= 0) { Sound.play('hurt'); if (i === ME()) { this.shake = 10; this.red = 14; } this.burst(Sim.cx(p), Sim.cy(p), 12, [Art.SNACKS[p.k].col, '#fff'], 2); }
      if (p.wc > v.pwc[i] && p.wp === v.pwp[i]) { const W = Sim.WEAPONS[p.wp]; if (W) { Sound.play(W.id); this.A[i].qv -= 0.05; this.A[i].kick = 6; } }
      if (p.wp !== v.pwp[i]) Sound.play('equip');
    });
    if (v.sh.length) for (const q of v.sh) if (!b.sh.some(r => r.o === q.o && r.w === q.w && Math.abs(r.x - q.x) + Math.abs(r.y - q.y) < 26)) { const W = Sim.WEAPONS[q.w]; if (W.blast && q.l < W.life - 3) { this.burst(q.x, q.y, 18, ['#ffe27a', '#ff7a1f', '#fff'], 3); this.ring(q.x, q.y, '#ffe27a', W.blast); Sound.play('smallboom'); } else if (!W.melee) this.burst(q.x, q.y, 3, SHOT[W.id] || ['#fff'], 1.2); }
  },
  tick(s, D) {
    for (const q of this.parts) { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.l--; }
    this.parts = this.parts.filter(q => q.l > 0);
    if (this.red) this.red--; if (G.say && --G.say.t <= 0) G.say = null; this.A.forEach(a => { if (a.kick) a.kick--; });
    for (const r of this.rings) r.t++; this.rings = this.rings.filter(r => r.t < 18);
    for (const r of this.pulse) r.t++; this.pulse = this.pulse.filter(r => r.t < 16);
    if (this.shake) this.shake *= 0.86; if (this.shake < 0.3) this.shake = 0;
    s.P.forEach((p, i) => {
      const a = this.A[i], o = G.off[i]; o[0] *= 0.86; o[1] *= 0.86;
      const want = p.g ? 1 : 1 + Math.max(-0.1, Math.min(0.2, Math.abs(p.vy) * 0.03 - 0.03));
      a.qv += ((p.ch ? 0.86 - p.ch / 400 + Math.sin(G.clock * 1.4) * p.ch / 500 : want) - a.q) * 0.2; a.qv *= 0.74; a.q = Math.max(0.55, Math.min(1.5, a.q + a.qv));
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

const SHOT = { soda: ['#e8409a', '#ffc9de'], chilli: ['#e23d3d', '#ff9a3c'], peas: ['#4caf50', '#8ee36b'], khubz: ['#f2cf8a', '#b5763c'], straw: ['#e23d3d', '#fff'], gum: ['#ff7ab8', '#ffc9de'], garlic: ['#fff4dc', '#e6dcb8'], popcorn: ['#fff4dc', '#ffd23f'], skewer: ['#fff'], loomi: ['#6b4a2a', '#b5763c'], rocket: ['#e23d3d', '#ffe27a'], dates: ['#8a5230', '#c98a3a'] };
const g = cv.getContext('2d');
function resize() {
  view.dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(innerWidth * view.dpr); cv.height = Math.round(innerHeight * view.dpr);
  view.norm = view.s = Math.max(1, Math.round(Math.min(cv.height / 285, cv.width / 440))); view.w = cv.width / view.s; view.h = cv.height / view.s;
}
addEventListener('resize', resize); resize();
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const q1 = v => Math.round(v * view.s) / view.s;
const HUES = ['#ffd23f', '#4cc3f5', '#ff5db0', '#8ee36b', '#ff9a3c', '#c9a0ff'];

function par(c, f, y) { const w = c.width, o = -((view.x * f) % w + w) % w; for (let x = o; x < view.w; x += w) g.drawImage(c, q1(x), q1(y)); }
function backdrop(D) {
  const W = Art.WORLDS[D.world], n = W.sky.length; g.setTransform(view.s, 0, 0, view.s, 0, 0); g.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) R(0, Math.floor(i * view.h / n / 1.35), view.w, Math.ceil(view.h), W.sky[i]);
  const t = G.clock;
  R(view.w * 0.78 - view.x * 0.02, 26 - view.y * 0.06 + 12, 1, 1, '#fff'); Art.disc(g, Math.round(view.w * 0.78 - view.x * 0.02), Math.round(40 - view.y * 0.06), 13, D.world ? '#ffe27a' : '#eaf6ff');
  par(FX.sky, 0.12, 205 - 170 - view.y * 0.72 + 60);
  par(FX.scene, 0.42, 332 - 260 - view.y); R(0, 331 - view.y, view.w, 400, D.world ? '#2a1218' : '#142440');
  g.globalAlpha = 0.34; R(0, 0, view.w, view.h, D.world ? '#31101c' : '#12234a'); g.globalAlpha = 1;
  for (let i = 0; i < 60; i++) {
    const r = i * 137.5, sp = 0.3 + (i % 5) * 0.14;
    if (!D.world) { const x = ((r * 3 + Math.sin(t * 0.02 + i) * 14 - t * sp * 0.5 - view.x * (0.4 + (i % 3) * 0.2)) % view.w + view.w) % view.w, y = ((r * 7 + t * sp - view.y) % view.h + view.h) % view.h; R(q1(x), q1(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#eafaff'); }
    else { const x = ((r * 3 + Math.sin(t * 0.03 + i) * 10 - view.x * 0.6) % view.w + view.w) % view.w, y = view.h - ((r * 7 + t * sp * 1.3 + view.y) % view.h + view.h) % view.h; g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.06 + i)); R(q1(x), q1(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2, i % 2 ? '#ff9a3c' : '#ffe27a'); g.globalAlpha = 1; }
  }
}

function drawBoss(s, D, t) {
  const b = s.bo, d = D.boss; if (b.st === 5 || b.st === 4 && b.t > 200) return;
  const floor = 20 * T - Sim.FOOT[d.type]; let x = b.x, y = b.y, rot = 0, sx = 1, sy = 1, look = 0;
  const n = s.P.filter(p => !p.dead).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0]; if (n) look = Math.sign(Sim.cx(n) - b.x);
  if (b.st < 2) { if (b.st === 0 || b.t < 9999) return; }
  if (b.st === 2) { const u = Math.min(1, Math.max(0, (b.t - 100) / 28)); if (b.t < 100) return; y = floor - 330 * (1 - u * u); const q = b.t - 128; if (q > 0) { sy = 1 - 0.3 * Math.exp(-q * 0.12) * Math.cos(q * 0.4); sx = 2 - sy; } if (b.t > 165 && b.t < 225) { sx = sy = 1.1 + Math.sin(t * 1.3) * 0.03; } look = 0; }
  if (b.st === 3) {
    if (b.a === 'slam') { if (b.at < 35) { sy = 1 - b.at / 35 * 0.22; sx = 1 + b.at / 35 * 0.15; } else if (b.at < 84) { sy = 1.1; sx = 0.94; } else { const q = b.at - 84; sy = 1 - 0.3 * Math.exp(-q * 0.15) * Math.cos(q * 0.4); sx = 2 - sy; } }
    else if (b.a === 'ring' && b.at < 40) { sx = sy = 1 - b.at / 40 * 0.12; }
    if (b.bal) rot = Math.sin(t * 0.5) * b.bal / 100 * 0.16;
    if (b.down) { const u = Math.min(1, (330 - b.down) / 16), w = b.down < 24 ? b.down / 24 : 1; rot = 1.35 * u * u * w; y -= 22 * u * w; }
  }
  if (b.st === 4) { x += Math.sin(t * 1.9) * (2 + b.t / 40); sy = 1 - b.t / 200 * 0.35; sx = 1 + b.t / 200 * 0.2; }
  const ft = Sim.FOOT[d.type], sh = Math.max(8, 34 - (floor - y) * 0.15); g.globalAlpha = 0.35; R(x - sh, 20 * T - 2, sh * 2, 3, INK); g.globalAlpha = 1;
  g.save(); g.translate(x, y + ft); g.rotate(rot); g.scale(sx, sy); g.translate(0, -ft);
  const bc = drawBoss.c || (drawBoss.c = Object.assign(document.createElement('canvas'), { width: 170, height: 170 })), bx = bc.getContext('2d'); bx.clearRect(0, 0, 170, 170);
  Art.boss(bx, d.type, 85, 95, t, { hurt: b.st === 3 ? (b.down || b.stun ? 9 : b.hurt > 3 ? 4 : 0) : b.st === 4 ? 9 : 0, hp: 3 - (b.st === 3 ? b.ph : b.st === 4 ? 2 : 0), look });
  g.drawImage(bc, -85, -95);
  if (b.st === 3 && !b.down) {
    if (Sim.ringOk(s)) for (const r of Sim.RING) { const w = Math.sin(t * 0.14) * 1.5; R(r[0] - 7, r[1] - 7, 14, 14, INK); R(r[0] - 6, r[1] - 6, 12, 12, '#4cc3f5'); R(r[0] - 3, r[1] - 3, 6, 6, INK); for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R(r[0] + a * (10 + w) - 1, r[1] + c * (10 + w) - 1, 3, 3, '#4cc3f5'); }
    if (b.wk > 400) Sim.WEAK.forEach((w, k) => { const on = s.t - b.wh[k] < 40, z = 9 + Math.sin(t * 0.3) * 2; Art.disc(g, w[0], w[1], Math.round(z) + 2, INK); Art.disc(g, w[0], w[1], Math.round(z), on ? '#fff' : '#8ee36b'); Art.disc(g, w[0], w[1], 4, '#e23d3d'); });
  }
  g.restore();
  if (b.st === 3 && b.down) for (let k = 0; k < 4; k++) { const q = t * 0.1 + k * 1.57; R(b.x + 40 + Math.cos(q) * 22, 20 * T - 70 + Math.sin(q) * 6, 4, 4, INK); R(b.x + 41 + Math.cos(q) * 22, 20 * T - 69 + Math.sin(q) * 6, 2, 2, '#ffd23f'); }
}
function fightFx(s, D, t, pos) {
  const b = s.bo, d = D.boss, ice = d.type === 'ice', x0 = d.x0 * T, w = 30 * T, fy = 20 * T;
  const X = d.rack * T; R(X, fy - 34, 32, 34, INK); R(X + 1, fy - 33, 30, 32, '#8a5230'); for (let k = 0; k < 3; k++) { R(X + 3, fy - 24 + k * 10, 26, 2, '#5c3a28'); Art.weapon(g, Sim.WEAPONS[1 + ((t >> 6) + k * 4) % 12].id, X + 16, fy - 28 + k * 10); }
  const me = s.P[ME()]; if (me && Math.abs(Sim.cx(me) - X - 16) < 26 && me.g) bubble(X + 16, fy - 42, 'E: ' + Sim.WEAPONS[me.wp].name, '#ffd23f');
  for (const x of b.rain) { if ((t >> 2) % 2) { R(x - 1, view.y, 2, fy - view.y, '#ff4d5e88'); } R(x - 7, fy - 3, 14, 3, '#ff4d5e'); }
  for (const q of b.pr) {
    const x = q1(q.x), y = q1(q.y);
    if (q.k === 1) { const h = 13 + Math.sin(t * 0.6) * 2; for (let i = 0; i < 4; i++) { R(x - 8 + i * 4, fy - h + i % 2 * 4, 4, h - i % 2 * 4, INK); R(x - 7 + i * 4, fy - h + 1 + i % 2 * 4, 2, h, ice ? '#c9f4ff' : '#ff9a3c'); } }
    else if (q.k === 2) { R(x - 5, y - 12, 10, 18, INK); R(x - 4, y - 11, 8, 12, ice ? '#c9f4ff' : '#ffd23f'); R(x - 2, y + 1, 4, 4, ice ? '#fff' : '#fff0a8'); R(x - 3, y - 11, 2, 10, '#fff'); }
    else { const r = q.k === 3 ? 4 : 7; Art.disc(g, x, y, r + 1, INK); Art.disc(g, x, y, r, ice ? (q.k === 3 ? '#9be2ff' : '#ff9fc4') : q.k === 3 ? '#ff7a1f' : '#6b3a1c'); Art.disc(g, x - 1, y - 1, r >> 1, ice ? '#fff' : '#ffb45e'); }
  }
  if (b.sg) { const y = d.flood * T; if (b.sg === 1) { g.globalAlpha = 0.22 + 0.18 * Math.sin(t * 0.4); R(x0, y, w, 48, ice ? '#c9f4ff' : '#ff7a1f'); g.globalAlpha = 1; if (t % 2) FX.parts.push({ x: x0 + Math.random() * w, y: fy, vx: 0, vy: -1.4, g: 0, l: 22, c: ice ? '#fff' : '#ffe27a', z: 2 }); } else { g.save(); g.beginPath(); g.rect(x0, y - 10, w, 60); g.clip(); liquid(x0, w, y, Art.WORLDS[ice ? 0 : 1], t, !ice); g.restore(); } }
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
  const b = s.bo, ice = D.boss.type === 'ice', name = ice ? 'THE BRAIN FREEZE' : 'THE GOLDEN DALLAH', big = (txt, x, y, sz, c) => { g.font = `400 ${sz}px Bungee,monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = sz / 5; g.strokeStyle = INK; g.strokeText(txt, x, y + sz / 14); g.fillStyle = c; g.fillText(txt, x, y); };
  if (cine) {
    const h = 30 * Math.min(1, cine.t / 20) * (cine.t > (cine.st === 2 ? 280 : 310) ? 0.5 : 1); R(0, 0, view.w, h, INK); R(0, view.h - h, view.w, h + 1, INK);
    if (cine.st === 2) { if (cine.t > 196) { const u = Math.min(1, (cine.t - 196) / 10), z = 1 + (1 - u) * 2; g.globalAlpha = u; big(name, view.w / 2, view.h * 0.24, 26 * z, '#ffd23f'); g.globalAlpha = 1; bubble(view.w / 2, view.h * 0.24 + 24, ice ? 'Two scoops of trouble. Well, three.' : 'Serving coffee since forever. Very, very hot.', '#fff4dc'); } if (cine.t >= 128 && cine.t < 134) { g.globalAlpha = 1 - (cine.t - 128) / 6; R(0, 0, view.w, view.h, '#fff'); g.globalAlpha = 1; } }
    else { if (cine.t >= 200 && cine.t < 222) { g.globalAlpha = 1 - (cine.t - 200) / 22; R(0, 0, view.w, view.h, '#fff'); g.globalAlpha = 1; } if (cine.t > 226) { const u = Math.min(1, (cine.t - 226) / 8); big(ice ? 'MELTED!' : 'POURED OUT!', view.w / 2, view.h * 0.42, 34 * (1 + (1 - u) * 2), ice ? '#ff9fc4' : '#ffd23f'); } }
    return;
  }
  if (b.st !== 3) return;
  const w = Math.min(300, view.w - 120), x = Math.round(view.w / 2 - w / 2), y = view.h - 22, f = b.hp / b.max, lg = Math.max(f, (FX.lag || 0) / b.max);
  R(x - 2, y - 2, w + 4, 13, INK); R(x, y, w, 9, '#4a2a2e'); R(x, y, w * lg, 9, '#fff4dc'); R(x, y, w * f, 9, b.ph === 2 ? '#ff3b2a' : b.ph === 1 ? '#f2802a' : '#e23d5d'); R(x, y, w * f, 2, '#ffffff66'); for (const k of [0.33, 0.66]) R(x + w * k - 1, y, 2, 9, INK);
  g.font = '400 13px "Jersey 10",monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; for (const [a, c] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { g.fillStyle = INK; g.fillText(name, x + a, y - 9 + c); } g.fillStyle = '#fff'; g.fillText(name, x, y - 9);
  if (b.bal > 1) { R(x + w - 102, y - 14, 104, 8, INK); R(x + w - 100, y - 12, b.bal, 4, '#4cc3f5'); }
  const me = s.P[ME()]; if (me && me.dead) big(b.wipe ? 'WIPED OUT' : 'BACK IN ' + Math.ceil(me.dead / 60), view.w / 2, view.h * 0.4, 22, '#ff8a6b');
  if (G.say) { const u = Math.min(1, (100 - G.say.t) / 6); big(G.say.s, view.w / 2, view.h * 0.27, 18, G.say.t % 8 < 4 ? '#ffd23f' : '#fff'); }
  if (FX.red) { g.globalAlpha = FX.red / 40; R(0, 0, view.w, view.h, '#ff2a3a'); g.globalAlpha = 1; }
}

const boards = {};
function board(D, i, q) {
  const id = D.name + i, k = view.s;
  let c = boards[id];
  if (!c || c.k !== k || (!c.ok && document.fonts.status === 'loaded')) {
    const words = (coarse ? q.text.replace('Click or press J', 'Hold HOOK') : q.text).split(' '), lines = ['']; for (const w of words) { const l = lines[lines.length - 1]; if ((l + ' ' + w).trim().length > 23) lines.push(w); else lines[lines.length - 1] = (l + ' ' + w).trim(); }
    c = document.createElement('canvas'); c.w = 118; c.h = lines.length * 10 + 10; c.width = c.w * k; c.height = c.h * k; c.k = k; c.ok = document.fonts.status === 'loaded';
    const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = INK; x.fillRect(0, 0, c.w, c.h); x.fillStyle = '#fff4dc'; x.fillRect(1, 1, c.w - 2, c.h - 2); x.fillStyle = D.world ? '#e2662b' : '#2a9fd8'; x.fillRect(1, 1, c.w - 2, 2);
    x.fillStyle = INK; x.font = '400 12px "Jersey 10",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, j) => x.fillText(l, c.w / 2, 10 + j * 10)); boards[id] = c;
  }
  const X = q.x * T, Y = (q.y - 0.5) * T - c.h; for (let y = -40; y < Y; y += 6) { R(X + 16, y, 2, 4, INK); R(X + 100, y, 2, 4, INK); R(X + 17, y + 3, 1, 3, '#b9c9d6'); R(X + 101, y + 3, 1, 3, '#b9c9d6'); } g.drawImage(c, X, Y, c.w, c.h);
}

function liquid(x, w, y, W, t, hot) {
  const x0 = Math.max(x, Math.floor(view.x) - 2), x1 = Math.min(x + w, view.x + view.w + 2);
  for (let i = x0 - (x0 - x) % 2; i < x1; i += 2) { const a = Math.round(Math.sin(i * 0.13 + t * 0.06) * 1.5 + Math.sin(i * 0.05 - t * 0.03)); R(i, y + a, 2, 480 - y, W.liquid[0]); R(i, y + a, 2, 2, W.liquid[2]); R(i, y + a + 10, 2, 480 - y, W.liquid[1]); }
  for (let i = 0; i < w / 40; i++) { const b = (t * 0.4 + i * 37) % 60, X = x + (i * 53 + 20) % w; if (b < 40) R(X, y + 40 - b, 2, 2, W.liquid[2]); }
  if (hot) { g.globalAlpha = 0.14; for (let i = 1; i < 5; i++) R(x0, y - i * 5, x1 - x0, i * 5, '#ffb347'); g.globalAlpha = 1; }
}

function rope(s, D, i, pos) {
  const p = s.P[i], r = p.R, a = FX.A[i]; if (!r.m || p.dead) return;
  const S = Art.SNACKS[p.k], st = who(i) ? who(i).look.rope : 0, t = G.clock;
  const x0 = pos[i][0], y0 = pos[i][1] - 15;
  let x1 = r.x, y1 = r.y;
  if (r.m === 2) { if (r.k === 3 && pos[r.i]) { x1 = pos[r.i][0]; y1 = pos[r.i][1] - 15; } else { const q = Sim.anchor(s, D, r); x1 = q.x; y1 = q.y; } }
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(2, Math.ceil(L / 2)), age = a.rt || 0;
  const sag = r.m === 2 ? Math.min(34, Math.sqrt(Math.max(0, r.len * r.len - L * L)) * 0.42) : 0;
  const amp = r.m === 1 ? Math.min(9, L * 0.11) : r.m === 3 ? 7 * Math.min(1, L / 40) : 9 * Math.exp(-age * 0.11);
  const twang = G.S.t - r.w < 26 && r.m === 2 && age > 26 ? 6 * Math.exp(-(G.S.t - r.w) * 0.12) : 0;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n, env = Math.sin(Math.PI * u), d = u * L;
    const w = (r.m === 1 ? Math.sin(d * 0.16 - t * 0.95) * env * amp * (0.35 + u) : r.m === 3 ? Math.sin(d * 0.2 + t * 0.7) * env * amp : Math.sin(u * Math.PI * 3 - age * 0.15) * Math.cos(age * 0.75) * env * amp) + Math.cos((G.S.t - r.w) * 0.9) * env * twang;
    pts.push([x0 + dx * u + nx * w, y0 + dy * u + ny * w + sag * 4 * u * (1 - u)]);
  }
  for (const q of pts) R(q1(q[0]) - 2, q1(q[1]) - 2, 4, 4, INK);
  pts.forEach((q, k) => {
    let c = k % 4 < 2 ? S.rope : S.light, z = 2;
    if (st === 1) c = k % 6 < 3 ? S.rope : '#fff4dc';
    if (st === 4) c = k % 4 < 2 ? '#ffd23f' : '#b8791a';
    R(q1(q[0]) - 1, q1(q[1]) - 1, z, z, c);
  });
  if (st === 2) for (let k = 3; k < pts.length; k += 6) { const q = pts[k]; R(q1(q[0]) - 3, q1(q[1]) - 3, 6, 6, INK); R(q1(q[0]) - 2, q1(q[1]) - 2, 4, 4, S.col); R(q1(q[0]) - 2, q1(q[1]) - 2, 1, 1, '#fff'); }
  if (st === 3) for (let k = 4; k < pts.length; k += 7) { const q = pts[k], on = (k + (t >> 3)) % 3; R(q1(q[0]) - 2, q1(q[1]), 4, 5, INK); R(q1(q[0]) - 1, q1(q[1]) + 1, 2, 3, on ? ['#ffd23f', S.light, '#8ee36b'][k % 3] : '#6b5a4a'); }
  const X = q1(x1), Y = q1(y1), sp = r.m === 2 ? 0 : (t >> 1) % 2;
  if (r.m === 2 && age < 10) { g.globalAlpha = 1 - age / 10; R(X - 8, Y - 8, 16, 16, '#fff'); g.globalAlpha = 1; }
  R(X - 4, Y - 4, 8, 8, INK);
  if (p.k === 0) { R(X - 3, Y - 3, 6, 6, '#ffd23f'); R(X - 1 + sp, Y - 1, 2, 2, '#b8791a'); R(X - 4, Y - 2, 1, 1, '#ffd23f'); R(X + 3, Y + 1, 1, 1, '#ffd23f'); }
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
  const srcHue = id => { const i = D.doors.findIndex(d => d.src.includes(id)); if (i >= 0) return HUES[i % 6]; const f = D.freezes.findIndex(q => q.src.includes(id)); return f >= 0 ? HUES[(f + 1) % 6] : '#ffd23f'; };
  D.plates.forEach((p, i) => { const X = p.x * T, Y = p.y * T, w = p.w * T, on = s.S[i], c = srcHue('P' + i); if (!see(X, w)) return; R(X, Y - (on ? 2 : 5), w, 5, INK); R(X + 1, Y - (on ? 1 : 4), w - 2, 3, c); R(X + 1, Y - (on ? 1 : 4), w - 2, 1, '#fff8'); if (on) { g.globalAlpha = 0.2; R(X + 2, Y - 26, w - 4, 24, c); g.globalAlpha = 1; } if (p.all) { const n = s.P.filter(q => q.x + q.w > X && q.x < X + w && Math.abs(q.y + q.h - Y) < 3).length; bubble(X + w / 2, Y - 34, n + '/' + s.n, c); } });
  D.doors.forEach((d, i) => {
    const h = d.h * T - s.D[i], X = d.x * T, Y = d.y * T, w = d.w * T, c = d.boss || d.entry ? '#e23d3d' : HUES[i % 6]; if (!see(X, w)) return;
    if (d.w > 1) { if (h > 0) { const o = s.D[i] * 3; for (const sd of [0, 1]) { const ww = Math.max(0, w / 2 - o / 2 * 1), x = sd ? X + w - ww : X; R(x, Y, ww, T, INK); R(x + 1, Y + 1, ww - 2, T - 2, '#8fa3b5'); for (let k = 3; k < ww - 2; k += 5) R(x + k, Y + 1, 2, T - 2, '#b9c9d6'); } R(X + w / 2 - 4, Y + 5, 8, 6, c); } return; }
    R(X - 2, Y - 4, w + 4, 6, INK); R(X - 1, Y - 3, w + 2, 4, c);
    if (h > 0) { R(X + 1, Y, w - 2, h, INK); for (let k = 0; k < h; k += 4) { R(X + 2, Y + h - k - 4, w - 4, 3, '#b9c9d6'); R(X + 2, Y + h - k - 2, w - 4, 1, '#7d92a5'); } R(X + 2, Y + h - 4, w - 4, 3, c); }
  });
  D.freezes.forEach((f, i) => { const X = f.x * T, Y = f.y * T, w = f.w * T, z = s.Z[i]; if (!see(X, w)) return; if (z > 0) { const k = z < 30 ? (z >> 2) % 2 : 0; R(X, Y - 1, w, 10, INK); R(X, Y, w, 8, k ? '#8fd4ea' : '#c9f4ff'); R(X, Y, w, 2, '#fff'); for (let a = 6; a < w; a += 22) { R(X + a, Y + 3, 8, 1, '#fff'); if (z < f.hold - 4) { R(X + a + 9, Y + 2, 1, 4, '#4fa3c0'); R(X + a + 10, Y + 5, 3, 1, '#4fa3c0'); } } } else for (let a = 4; a < w; a += 16) R(X + a, Y + 3, 5, 1, '#ffffff66'); });
  D.crumbles.forEach((c, i) => { const v = s.X[i], X = c.x * T, Y = c.y * T; if (!see(X, 16)) return; if (v >= Sim.CRUMBLE) { if (v > Sim.CRUMBLE + Sim.REGROW - 40) { g.globalAlpha = 0.35; Art.hook(g, X, Y, '#a0522d', '#5c2f1a'); g.globalAlpha = 1; } return; } const j = v ? Math.round(Math.sin(t * 1.7) * (v / 70)) : 0; Art.hook(g, X + j, Y, v > 90 ? '#ff7a1f' : '#b5623a', '#5c2f1a'); R(X + j + 2, Y + 1, 1, 5, INK); R(X + j + 3, Y + 5, 3, 1, INK); if (v > 40) { R(X + j + 12, Y + 9, 1, 6, INK); R(X + j + 9, Y + 13, 4, 1, INK); } if (v && t % 5 === 0) FX.puff(X + 8, Y + 16, 1, '#8a5230', 0.1); });
  D.ices.forEach((c, i) => { const X = c.x * T, Y = c.y * T, w = c.w * T, h = c.h * T; if (!see(X, w)) return; if (s.I[i]) { if (s.I[i] < 120 && (s.I[i] >> 3) % 2) { g.globalAlpha = 0.3; R(X, Y, w, h, '#fff'); g.globalAlpha = 1; } return; } R(X, Y, w, h, INK); if (c.net) { for (let y = 0; y < h; y += 4) R(X + 1, Y + y + 1, w - 2, 3, (y >> 2) % 2 ? '#c9853f' : '#8a5230'); for (let y = 6; y < h; y += 16) { R(X + 5, Y + y, 6, 6, '#ff7a1f'); R(X + 7, Y + y - 2, 2, 4, '#ffe27a'); } } else { R(X + 1, Y + 1, w - 2, h - 2, '#9fe0f5'); R(X + 2, Y + 1, 3, h - 2, '#dff8ff'); for (let y = 6; y < h - 4; y += 13) { R(X + 8, Y + y, 4, 1, '#fff'); R(X + 10, Y + y + 3, 2, 1, '#6fc4e0'); } } });
  D.rails.forEach((r, i) => { const n = 60; for (let k = 0; k <= n; k++) { const X = (r.x0 + (r.x1 - r.x0) * k / n) * T + 8, Y = (r.y0 + (r.y1 - r.y0) * k / n) * T - 6; R(X - 4, Y, 9, 3, INK); R(X - 4, Y + 1, 9, 1, '#d9c9a0'); } const q = Sim.railPos(D, s, i); R(q.x - 10, q.y - 16, 20, 8, INK); R(q.x - 9, q.y - 15, 18, 5, '#e23d3d'); for (const k of [-6, 3]) R(q.x + k, q.y - 18, 4, 4, INK); R(q.x - 1, q.y - 8, 2, 4, INK); Art.hook(g, q1(q.x - 8), q1(q.y - 8), '#4cc3f5', '#17608f'); });
  D.cords.forEach((c, i) => { const X = c.x * T + 8, Y = c.y * T + 8, on = s.K[i] / 20, h = srcHue('K' + i), act = Sim.bellOk(s, D, i); if (!see(X - 8, 20)) return; const col = D.boss && D.boss.phases.flat().includes(i) ? '#ffd23f' : h, sw = Math.round(Math.sin(t * (on ? 0.9 : 0.06) + i) * (on ? 2 : 1)); g.globalAlpha = act ? 1 : 0.3; R(X - 1, Y - 24, 2, 18, INK); R(X - 7 + sw, Y - 7, 14, 12, INK); R(X - 6 + sw, Y - 6, 12, 10, col); R(X - 5 + sw, Y - 5, 3, 8, '#fff8'); R(X - 8 + sw, Y + 4, 16, 3, INK); R(X - 2 - sw, Y + 7, 4, 4, INK); if (act && D.boss && s.bo.st === 3) { const z = 13 + Math.sin(t * 0.15) * 2; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(X + a * z - 2, Y + b * z - 1, 5, 2, '#fff'); R(X + a * z - 1 + a, Y + b * z - 2, 2, 5, '#fff'); } } if (on) { R(X - 9, Y - 30, 18, 4, INK); R(X - 8, Y - 29, 16 * on, 2, '#8ee36b'); } g.globalAlpha = 1; });
  for (const j of D.jets) { const X = j.x * T, Y = j.y * T, h = j.h * T, ph = (s.t + j.ph) % j.per, on = ph < j.on, warn = ph > j.per - 26; if (!see(X, 16)) continue; R(X + 1, Y - 4, 14, 5, INK); R(X + 2, Y - 3, 12, 3, D.world ? '#8a5230' : '#7d92a5'); if (on) { const e = Math.min(1, ph / 6, (j.on - ph) / 6 + 0.2), C = D.world ? ['#e23d1f', '#ff9a3c', '#ffe27a'] : ['#7fc9e6', '#c9f4ff', '#fff']; for (let y = 0; y < h * e; y += 3) { const w = 12 - Math.abs(Math.sin(y * 0.22 - t * 0.55)) * 4 - y / h * 3; R(X + 8 - w / 2, Y - 4 - y, w, 3, C[0]); R(X + 8 - w / 2 + 2, Y - 4 - y, w - 4, 3, C[1]); if (y < h * 0.6) R(X + 7, Y - 4 - y, 2, 3, C[2]); } if (t % 3 === 0) FX.puff(X + 8, Y - h, 1, C[1], 0.7); } else if (warn && t % 4 === 0) FX.puff(X + 8, Y - 6, 1, D.world ? '#ff9a3c' : '#c9f4ff', 0.9); }
  D.coins.forEach((c, i) => { if (s.coins[i]) return; const X = c.x * T + 8, Y = c.y * T + 8 + Math.round(Math.sin(t * 0.07 + i) * 2); if (!see(X - 8, 16)) return; const w = Math.max(2, Math.round(Math.abs(Math.cos(t * 0.05 + i)) * 12)); R(X - w / 2 - 1, Y - 7, w + 2, 14, INK); R(X - w / 2, Y - 6, w, 12, '#ffd23f'); R(X - w / 2, Y - 6, Math.ceil(w / 4), 12, '#fff0a8'); if (w > 6) { R(X - 1, Y - 3, 2, 6, '#b8791a'); R(X - 2, Y + 2, 4, 1, '#b8791a'); } if ((t + i * 31) % 80 < 10) { R(X + 5, Y - 9, 1, 5, '#fff'); R(X + 3, Y - 7, 5, 1, '#fff'); } });
  for (const c of s.C) { const X = q1(c.x), Y = q1(c.y); R(X, Y, 16, 16, INK); R(X + 1, Y + 1, 14, 14, '#c98a3a'); R(X + 1, Y + 1, 14, 3, '#e8b05c'); R(X + 1, Y + 12, 14, 3, '#9c6422'); for (let k = 0; k < 8; k++) R(X + 4 + k, Y + 4 + k, 2, 1, '#9c6422'); R(X + 5, Y + 6, 6, 4, '#fff4dc'); }
  const e = D.exit, X = e.x * T, Y = e.y * T; if (see(X, 40)) { const ready = s.cp === D.cps.length - 1, sw = ready ? Math.sin(t * 0.12) : 0; s.P.filter(p => p.out).forEach((p, k) => Art.character(g, { k: p.k, skin: skinOf(s.P.indexOf(p)), hat: hatOf(s.P.indexOf(p)), x: X + 2 + k * 10, y: Y - 10 + Math.abs(Math.sin(t * 0.14 + k)) * -4, mood: 'happy', t })); R(X - 3, Y - 28 - sw, 38, 28 + sw, INK); R(X - 2, Y - 27 - sw, 36, 27 + sw, '#d9a860'); for (let k = 0; k < 36; k += 4) R(X - 2 + k, Y - 29 - sw, 2, 3, '#d9a860'); R(X - 2, Y - 27 - sw, 5, 27 + sw, '#e8c07c'); Art.text(g, 'BAQALA', X + 4, Y - 16, '#a8242a'); if (ready && !s.win) bubble(X + 16, Y - 48 + sw * 2, 'Hop in! ' + s.P.filter(p => p.out).length + '/' + s.n, '#8ee36b'); }
}
const skinOf = i => !who(i) ? 0 : G.S && G.S.so ? look(G.S.P[i].k).skin : who(i).look.skin, hatOf = i => who(i) ? who(i).look.hat : 0;

function bubble(x, y, t, c) { g.font = '400 11px "Jersey 10",monospace'; const w = Math.ceil(g.measureText(t).width) + 9; x = q1(x); y = q1(y); R(x - w / 2 - 1, y - 8, w + 2, 15, INK); R(x - w / 2, y - 7, w, 13, c); R(x - 2, y + 7, 4, 2, INK); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }

function zoom(v) { if (view.s === v) return; const cx = view.x + view.w / 2, b = view.y + view.h; view.s = v; view.w = cv.width / v; view.h = cv.height / v; view.x = cx - view.w / 2; view.y = b - view.h; }
function draw() {
  const s = G.S, D = G.D, W = Art.WORLDS[D.world], t = G.clock;
  zoom(s.bo && s.bo.st === 3 ? Math.max(1, Math.floor(Math.min(cv.height / 335, cv.width / 480))) : view.norm);
  let f = s.P[ME()]; if (!f || f.out) f = s.P.find(p => !p.out && !p.dead) || f || s.P[0];
  const fi = s.P.indexOf(f), fo = G.off[fi] || [0, 0];
  if (!f.dead) {
    let tx2 = f.x + fo[0] + 8 + f.f * 22 + f.vx * 8 - view.w / 2, ty = f.y + fo[1] - view.h * 0.64;
    const ar = D.boss && s.bo.st === 3 && f.x > D.boss.x0 * T - 10; if (ar) { const mid = (D.boss.x0 + 15) * T - view.w / 2; tx2 = view.w >= 480 ? mid : mid * 0.5 + (f.x - view.w / 2) * 0.5; ty = 392 - view.h; }
    view.x += (tx2 - view.x) * 0.09; view.y += (ty - view.y) * 0.1;
  }
  view.x = Math.max(0, Math.min(D.W * T - view.w, view.x)); view.y = Math.max(-30, Math.min(392 - view.h, view.y));
  const cine = s.bo && (s.bo.st === 2 || s.bo.st === 4) ? s.bo : null, base = view.s;
  if (cine) { const u = Math.min(1, cine.t / 50); view.x += (cine.x - view.w / 2 - view.x) * 0.12 * (0.3 + u); view.y += (Math.min(392 - view.h, 13 * T - view.h / 2) - view.y) * 0.12; }
  const cx = view.x, cy = view.y; view.x = q1(view.x); view.y = q1(view.y);
  backdrop(D);
  const sx = FX.shake ? (Math.random() - 0.5) * FX.shake : 0, sy = FX.shake ? (Math.random() - 0.5) * FX.shake : 0;
  g.setTransform(view.s, 0, 0, view.s, Math.round((-view.x + sx) * view.s), Math.round((-view.y + sy) * view.s)); g.imageSmoothingEnabled = false;
  if (D.boss) drawBoss(s, D, t);
  for (const w of D.waters) if ((w.x + w.w) * T > view.x && w.x * T < view.x + view.w) liquid(w.x * T, w.w * T, w.y * T, W, t, D.world);
  D.lavas.forEach((l, i) => { if (s.V[i].y < 20 * T + 40) liquid(l.x0 * T, (l.x1 - l.x0) * T, s.V[i].y, Art.WORLDS[1], t, 1); });
  const tx0 = Math.max(0, Math.floor(view.x)), tw = Math.min(Math.ceil(view.w) + 2, FX.tiles.width - tx0); g.drawImage(FX.tiles, tx0, 0, tw, 480, tx0, 0, tw, 480);
  things(s, D);
  for (const r of FX.pulse) { const k = Math.sin(r.t / 16 * Math.PI) * 4; g.globalAlpha = 1 - r.t / 16; R(r.x - 8 - k, r.y - 8 - k, 16 + k * 2, 2, r.c); R(r.x - 8 - k, r.y + 6 + k, 16 + k * 2, 2, r.c); R(r.x - 8 - k, r.y - 8 - k, 2, 16 + k * 2, r.c); R(r.x + 6 + k, r.y - 8 - k, 2, 16 + k * 2, r.c); g.globalAlpha = 1; }
  const me = s.P[ME()];
  if (me && !me.dead && !me.out && me.R.m !== 2 && G.aimAt) { const c = Art.SNACKS[me.k].rope, z = (G.aimAt.p ? 18 : 10) + Math.sin(t * 0.18) * 1.5, q = G.aimAt; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(q1(q.x + a * z) - (a > 0 ? 4 : 0), q1(q.y + b * z) - 1, 4, 2, c); R(q1(q.x + a * z) - 1, q1(q.y + b * z) - (b > 0 ? 4 : 0), 2, 4, c); } }
  if (s.so && me && !me.dead && !me.out) { const X = q1(Sim.cx(me)), Y = q1(me.y - (s.bo && s.bo.st === 3 ? 22 : 14) + Math.sin(t * 0.12) * 2); R(X - 5, Y, 11, 3, INK); R(X - 4, Y, 9, 2, '#ffd23f'); R(X - 3, Y + 2, 7, 3, INK); R(X - 2, Y + 2, 5, 2, '#ffd23f'); R(X - 1, Y + 4, 3, 2, INK); R(X, Y + 4, 1, 1, '#ffd23f'); }
  const pos = s.P.map((p, i) => [p.x + G.off[i][0] + p.w / 2, p.y + G.off[i][1] + p.h]);
  s.P.forEach((p, i) => rope(s, D, i, pos));
  s.P.forEach((p, i) => {
    if (p.dead || p.out) return; const a = FX.A[i], S = Art.SNACKS[p.k], x = q1(pos[i][0]), y = q1(pos[i][1]);
    if (p.ds) for (let k = 1; k < 4; k++) { g.globalAlpha = 0.28 - k * 0.07; Art.character(g, { k: p.k, skin: skinOf(i), x: x - p.f * k * 12, y, f: p.f, rot: a.rot }); } g.globalAlpha = p.inv > 0 && (t >> 2) % 2 ? 0.55 : 1;
    const held = s.P.some(q => q.R.m === 2 && q.R.k === 3 && q.R.i === i && !q.g);
    const mood = s.win ? 'happy' : p.by >= 0 ? 'scared' : p.ca >= 0 || (held && p.g) || (p.R.m === 2 && s.inp[i] && s.inp[i][0] & B.UP) ? 'effort' : !p.g && p.vy > 5 && p.R.m !== 2 ? 'scared' : p.R.m === 2 && !p.g || p.pf || p.ds ? 'happy' : G.emotes[who(i)?.id] ? 'happy' : 'normal';
    const pf = a.puff, e = a.pop < 1 ? 1 - Math.pow(1 - a.pop, 3) * (1 - 2.2 * a.pop) : 1, br = p.g && !a.run ? Math.sin(t * 0.08 + i) * 0.015 : 0;
    Art.character(g, { k: p.k, skin: skinOf(i), hat: hatOf(i), x, y, f: p.f, sx: (2 - a.q) * (1 + pf * 0.55) * e, sy: (a.q + br) * (1 + pf * 0.2) * e, rot: a.rot, mood, t, run: a.run, air: !p.g });
    g.globalAlpha = 1; if (s.bo && s.bo.st === 3 && p.wp) { const kk = a.kick || 0, W = Sim.WEAPONS[p.wp], st = W.melee && kk ? 10 : -kk * 0.7; Art.weapon(g, W.id, x + p.f * (14 + st), y - 11 + (a.run ? Math.sin(a.run) : 0), p.f); for (let k = 0; k < 3; k++) { R(x - 11 + k * 8, y - 37, 6, 5, INK); R(x - 10 + k * 8, y - 36, 4, 3, k < p.hp ? '#ff4d5e' : '#5c3a3a'); } }
    if (p.ch) { R(x - 9, y - 36, 18, 4, INK); R(x - 8, y - 35, 16 * p.ch / 40, 2, p.ch >= 40 ? '#fff' : S.light); }
  });
  if (s.bo && s.bo.st === 3) fightFx(s, D, t, pos);
  for (const q of FX.parts) { g.globalAlpha = Math.min(1, q.l / 10); R(q1(q.x), q1(q.y), q.z, q.z, q.c); } g.globalAlpha = 1;
  for (const r of FX.rings) { const k = 1 - Math.pow(1 - r.t / 18, 3), rad = r.r * k; g.globalAlpha = 1 - r.t / 18; for (let a = 0; a < 20; a++) R(q1(r.x + Math.cos(a * 0.314) * rad) - 1, q1(r.y + Math.sin(a * 0.314) * rad) - 1, 2, 2, r.c); } g.globalAlpha = 1;
  g.font = '400 10px "Jersey 10",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  s.P.forEach((p, i) => { const r = who(i); if (!r || p.dead) return; const x = q1(pos[i][0]), y = q1(pos[i][1]) - (s.bo && s.bo.st === 3 ? 8 : 0) - (s.P.some((q, j) => j < i && !q.out && !q.dead && Math.abs(pos[j][0] - pos[i][0]) < 30 && Math.abs(pos[j][1] - pos[i][1]) < 8) ? 9 : 0); if (!p.out && i !== ME()) { g.fillStyle = INK; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(label(i), x + a, y - 36 + b); g.fillStyle = '#fff'; g.fillText(label(i), x, y - 36); } const em = (!s.so || i === ME()) && G.emotes[r.id]; if (em) bubble(x, y - 50 - Math.sin(Math.min(1, (130 - em.t) / 10) * 1.57) * 4, EMOTES[em.e], Art.SNACKS[p.k].light); });
  for (const q of G.pings) { const r = G.room.players.findIndex(p => p.id === q.id), c = r >= 0 && s.P[r] ? Art.SNACKS[s.P[r].k].rope : '#fff', z = (200 - q.t) % 40; g.globalAlpha = Math.min(1, q.t / 20); R(q.x - 1, q.y - 14, 3, 10, INK); R(q.x - 5, q.y - 22 + Math.sin(t * 0.2) * 2, 11, 11, INK); R(q.x - 4, q.y - 21 + Math.sin(t * 0.2) * 2, 9, 9, c); R(q.x - 2, q.y, 5, 3, c); g.globalAlpha *= 1 - z / 40; for (let a = 0; a < 16; a++) R(q.x + Math.cos(a * 0.393) * z * 0.6, q.y + Math.sin(a * 0.393) * z * 0.6, 2, 2, c); g.globalAlpha = 1; }
  g.setTransform(view.s, 0, 0, view.s, 0, 0);
  const edge = (x, y, c, k, i) => { if (cine) return; const X = x - view.x, Y = y - view.y; if (X > -6 && X < view.w + 6 && Y > -6 && Y < view.h + 6) return; const ex = Math.max(18, Math.min(view.w - 18, X)), ey = Math.max(38, Math.min(view.h - 19, Y)); R(ex - 15, ey - 16, 30, 32, INK); R(ex - 14, ey - 15, 28, 30, c); if (k >= 0) Art.character(g, { k, skin: skinOf(i), x: ex, y: ey + 14, t }); };
  s.P.forEach((p, i) => { if (i !== ME() && !p.dead && !p.out) edge(pos[i][0], pos[i][1] - 14, Art.SNACKS[p.k].light, p.k, i); });
  if (s.bo) bossHud(s, D, t, cine);
  const ir = s.win ? Math.max(0, 1 - (s.win - 60) / 45) : FX.iris;
  if (ir < 1) { const c = f ? [Sim.cx(f) - view.x, f.y - view.y + 13] : [view.w / 2, view.h / 2], rad = Math.hypot(view.w, view.h) * ir * ir, st = 8; g.fillStyle = INK; for (let y = 0; y < view.h; y += st) { const d = y + 4 - c[1], w = Math.abs(d) < rad ? Math.floor(Math.sqrt(rad * rad - d * d) / st) * st : -1; if (w < 0) g.fillRect(0, y, view.w, st); else { if (c[0] - w > 0) g.fillRect(0, y, c[0] - w, st); if (c[0] + w < view.w) g.fillRect(c[0] + w, y, view.w, st); } } }
  view.x = cx; view.y = cy;
}

const mini = $('homeShelf').getContext('2d'), shelf = $('shelf').getContext('2d'), homeD = { world: 0, scene: 'baqala', name: 'home' };
function attract() {
  const D = homeD; if (!FX.sky) { FX.sky = Art.skyline(0); FX.scene = Art.scene(D); FX.sn = 'baqala'; }
  view.x += 0.25; view.y = 70; backdrop(D);
  mini.clearRect(0, 0, 220, 52);
  for (let k = 0; k < 4; k++) { const q = (G.clock * 0.05 + k * 0.8) % 6.283, h = Math.max(0, Math.sin(q)) * 10, sq = h < 1.5 ? 0.9 : 1.06; Art.character(mini, { k, x: 38 + k * 48, y: 51 - h, sx: 2 - sq, sy: sq, mood: h > 5 ? 'happy' : 'normal', t: G.clock, air: h > 2, f: k < 2 ? 1 : -1 }); }
}
function shelfDraw() {
  shelf.fillStyle = '#4fb8dd'; shelf.fillRect(0, 0, 260, 60); shelf.fillStyle = '#7fd0ec'; for (let i = 0; i < 260; i += 26) shelf.fillRect(i, 0, 13, 60); shelf.fillStyle = INK; shelf.fillRect(0, 54, 260, 6); shelf.fillStyle = '#d99a52'; shelf.fillRect(0, 55, 260, 5);
  G.room.players.forEach((p, i) => { const h = Math.max(0, Math.sin(G.clock * 0.06 + i * 1.3)) * 7; shelf.globalAlpha = p.on ? 1 : 0.4; shelf.save(); shelf.translate(32 + i * 65, 54 - h); shelf.scale(1.2, 1.2); Art.character(shelf, { k: p.k, skin: p.look.skin, hat: p.look.hat, x: 0, y: 0, mood: h > 4 ? 'happy' : 'normal', t: G.clock, air: h > 2 }); shelf.restore(); shelf.globalAlpha = 1; });
  for (let i = G.room.players.length; i < 4; i++) { shelf.fillStyle = '#1d1b1a33'; shelf.fillRect(20 + i * 65, 26, 24, 28); }
}

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
function pick(ch) { Object.assign(store.d, ch); store.save(); tx({ t: 'pick', look: look(), name: store.d.name }); Sound.play('click'); }
function drawLobby() {
  const r = G.room, me = r.players[G.me], host = r.host === G.id, n = coinTotal(); if (!me) return;
  $('coinTotal').textContent = n + ' of 30'; const local = /^(localhost|127\.)/.test(location.hostname); $('link').value = (local && r.pub ? r.pub + '/' : location.origin + location.pathname) + '?room=' + r.code; $('lobbyMsg').textContent = local && !r.pub ? 'This link only works on this computer. To play online, use Play with friends.bat.' : '';
  $('names').replaceChildren(...[0, 1, 2, 3].map(i => { const p = r.players[i], d = el('div', '', p ? p.name : 'Empty'); d.append(el('small', '', p ? (!p.on ? 'reconnecting' : p.id === r.host ? 'host' : 'ready') : 'spot')); return d; }));
  const opt = (id, list, key) => $(id).replaceChildren(...list.map((o, i) => { const ok = n >= o.need, b = el('button', 'opt' + (me.look[key] === i ? ' on' : ''), ok ? o.name : o.name + ' (' + o.need + ' coins)'); b.disabled = !ok; b.onclick = () => pick({ [key]: i }); return b; }));
  const sk = (name, v) => { const b = el('button', 'opt' + (store.d.skin === v ? ' on' : ''), name); b.onclick = () => { pick({ skin: v }); drawLobby(); }; return b; };
  $('skins').replaceChildren(sk('Classic', 0), sk('Special, if unlocked', 1), ...Art.SKIN2.map((q, i) => Object.assign(el('button', 'opt', n >= Art.SKIN_NEED[i] ? q + ' ready' : q + ' (' + Art.SKIN_NEED[i] + ' coins)'), { disabled: true })));
  opt('hats', Art.HATS, 'hat'); opt('ropes', Art.ROPES, 'rope');
  for (const w of [0, 1]) $('w' + w).replaceChildren(...Levels.LEVELS.map((L, i) => [L, i]).filter(q => q[0].world === w).map(([L, i]) => { const li = el('li'), b = el('button', 'lv' + (G.lv === i ? ' on' : '')), m = store.d.coins[i] || 0, d = el('span', '', L.name); d.append(el('small', '', L.place)); b.append(el('i', '', i + 1), d, el('i', '', [1, 2, 4].map(q => m & q ? '●' : '○').join(''))); b.disabled = i > store.d.cleared; b.onclick = () => { G.lv = i; Sound.play('click'); drawLobby(); }; li.append(b); return li; }));
  const b = $('start'); b.disabled = !host; b.textContent = !host ? 'Waiting for the host' : (r.players.length < 2 ? 'Play solo: level ' : 'Start level ') + (G.lv + 1);
}

let selT = 0;
function drawSelect() {
  const r = G.room, me = r.players[G.me]; if (!me) return;
  const left = r.players.filter(p => !p.sel), alone = r.players.length === 1;
  $('selTitle').textContent = alone ? 'PICK TWO SNACKS' : 'PICK YOUR SNACK';
  $('selBack').classList.toggle('hidden', r.host !== G.id);
  clearInterval(selT);
  if (r.go) { let n = 3; const f = () => { $('selSub').textContent = n > 0 ? 'Starting in ' + n : 'Go!'; Sound.play('drum'); n--; }; f(); selT = setInterval(() => { if (n < 0 || G.phase !== 'select') clearInterval(selT); else f(); }, 1000); }
  else $('selSub').textContent = alone ? 'Playing solo, you control both. Press Tab to switch between them.' : !me.sel ? 'First come, first served. Grab one before your friends do!' : 'Waiting for ' + left.map(p => p.name).join(' and ');
  $('cards').replaceChildren(...Art.SNACKS.map((S, k) => {
    const own = alone ? (me.ks.includes(k) ? me : null) : r.players.find(p => p.sel && p.k === k), mine = own === me, b = el('button', 'pcard' + (mine ? ' mine' : own ? '' : ' free')), c = el('canvas');
    c.width = 50; c.height = 42; c.dataset.k = k; c.dataset.skin = own && !alone ? own.look.skin : look(k).skin; c.dataset.hat = own ? own.look.hat : 0; c.dataset.on = own ? 1 : 0;
    b.style.setProperty('--c', S.light); b.disabled = !!own && !mine; b.append(c, el('strong', '', S.name), el('b', '', S.power), el('p', '', S.tip), el('span', 'tag', mine ? (alone ? (me.ks[0] === k ? 'FIRST' : 'SECOND') : 'YOU') : own ? own.name : 'FREE'));
    b.onclick = () => { tx({ t: 'claim', k, look: look(k) }); Sound.play('equip'); }; return b;
  }));
}
function animateCards() { document.querySelectorAll('.pcard canvas').forEach(c => { const x = c.getContext('2d'), k = +c.dataset.k, on = +c.dataset.on, h = Math.max(0, Math.sin(G.clock * (on ? 0.14 : 0.06) + k)) * (on ? 8 : 3); x.clearRect(0, 0, 50, 42); x.imageSmoothingEnabled = false; x.fillStyle = '#1d1b1a44'; x.fillRect(17 + Math.round(h / 3), 39, 16 - Math.round(h / 1.5), 2); x.save(); x.translate(25, 40 - Math.round(h)); Art.character(x, { k, skin: +c.dataset.skin, hat: +c.dataset.hat, x: 0, y: 0, mood: on ? 'happy' : 'normal', t: G.clock, air: h > 2, sx: h < 1 ? 1.06 : 0.97, sy: h < 1 ? 0.94 : 1.04 }); x.restore(); }); }
let armKey = '';
function armory(on) {
  const s = G.S, box = $('arms'); if (!on || !s || !s.bo || s.bo.st !== 1) { if (!box.classList.contains('hidden')) { box.classList.add('hidden'); armKey = ''; } return; }
  const key = s.P.map(p => p.wp + ':' + p.rd).join() + '|' + Math.floor(s.bo.t / 60); if (key === armKey) return; const first = !armKey, picks = s.P.map(p => p.wp + ':' + p.rd).join(); armKey = key;
  const wait = s.P.map((p, i) => p.rd ? '' : s.so ? label(i) : i === ME() ? 'you' : G.room.players[i].name).filter(Boolean);
  $('armWait').textContent = (wait.length ? (s.so ? 'Pick one for ' : 'Waiting for ') + wait.join(' and ') : 'Here it comes...') + ' · ' + Math.max(0, 45 - Math.floor(s.bo.t / 60)) + 's';
  box.classList.remove('hidden');
  if (!first && picks === armory.p) return; armory.p = picks;
  $('guns').replaceChildren(...Sim.WEAPONS.slice(1).map((W, j) => {
    const i = j + 1, me = s.so ? s.P.find(p => !p.rd) || s.P[1] : s.P[ME()], b = el('button', 'gun' + (me.wp === i && me.rd ? ' on' : '')), c = el('canvas'); c.width = 20; c.height = 15; Art.weapon(c.getContext('2d'), W.id, 10, 7);
    const bars = el('div', 'bars'); ['Power', 'Speed', 'Range'].forEach((t, q) => { const d = el('span', '', t), v = el('i'); v.style.setProperty('--v', W.bars[q] * 20 + '%'); d.append(v); bars.append(d); });
    const who = el('div', 'who'); s.P.forEach((p, q) => { if (p.wp === i && p.rd) { const d = el('span', '', s.so ? label(q) : q === G.me ? 'You' : G.room.players[q].name); d.style.background = Art.SNACKS[p.k].light; who.append(d); } });
    b.append(c, el('strong', '', W.name), el('span', '', W.desc), bars, who); b.onclick = () => { tx({ t: 'weapon', w: i }); Sound.play('equip'); }; return b;
  }));
}

function finish(r) {
  const before = coinTotal(), bits = r.coins.reduce((a, c, i) => a | (c ? 1 << i : 0), 0);
  store.d.coins[r.lv] = (store.d.coins[r.lv] || 0) | bits; store.d.cleared = Math.max(store.d.cleared, Math.min(9, r.lv + 1)); store.save();
  const after = coinTotal(), L = Levels.LEVELS[r.lv], R0 = $('receipt'), mm = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'), line = (a, b, i) => { const d = el('div', 'line', a); d.append(el('b', '', b)); d.style.animationDelay = 0.7 + i * 0.12 + 's'; return d; };
  const nm = id => { const p = G.room.players.find(q => q.id === id); return p ? p.name : 'Someone'; }, kids = [el('h2', '', L.name), el('p', 'sub', L.place), el('hr'), line('Time', mm(r.secs), 0), line('Falls', r.falls, 1), line('Grapples', r.grap, 2), line('Dirham coins', r.coins.filter(Boolean).length + ' of 3', 3)];
  const st = el('div', 'stamps'); ['SPEEDY', 'TIDY', 'THRIFTY'].forEach((s, i) => { const d = el('div', 'stamp' + (r.medals[i] ? '' : ' no'), s); d.style.animationDelay = 1.3 + i * 0.3 + 's'; st.append(d); if (r.medals[i]) setTimeout(() => Sound.play('stamp'), 1400 + i * 300); }); kids.push(st, el('hr'));
  const aw = [['Most falls', 'falls'], ['Best catch', 'catch'], ['Dropped everyone', 'drop'], ['Rope fiend', 'grap']]; let k = 8; for (const [t, f] of aw) { const b = r.stats.reduce((a, q) => q[f] > a[f] ? q : a, r.stats[0]); if (b && b[f] > 0) kids.push(line(t, nm(b.id) + ' (' + b[f] + ')', k++)); }
  const un = [...Art.HATS.map(h => [h.need, h.name]), ...Art.ROPES.map(h => [h.need, h.name + ' rope']), ...Art.SKIN2.map((h, i) => [Art.SKIN_NEED[i], h + ' wrapper'])].filter(q => q[0] > before && q[0] <= after); for (const q of un) kids.push(el('div', 'new', 'Unlocked: ' + q[1]));
  kids.push(Object.assign(el('div'), { id: 'resBtns' })); R0.replaceChildren(...kids); show('result'); R0.style.animation = 'none'; void R0.offsetWidth; R0.style.animation = ''; for (let i = 0; i < 8; i++) setTimeout(() => Sound.play('print'), i * 80); resultButtons();
}
function resultButtons() {
  const box = $('resBtns'); if (!box || !G.room.res) return; const lv = G.room.res.lv, host = G.room.host === G.id; if (!host) { box.replaceChildren(el('p', 'sub', 'Waiting for the host to pick what\'s next')); return; }
  const go = (t, c, f) => { const b = el('button', 'btn ' + c, t); b.onclick = f; return b; }; box.replaceChildren(...(lv < 9 ? [go('Next level', 'red big', () => { G.lv = lv + 1; tx({ t: 'start', lv: lv + 1 }); })] : [el('p', 'sub', 'That was the last level. You saved Dubai!')]), go('Play it again', '', () => tx({ t: 'start', lv })), go('Back to room', '', () => { G.lv = Math.min(9, lv + 1); tx({ t: 'lobby' }); }));
}

$('name').value = store.d.name; $('name').oninput = () => { store.d.name = $('name').value.trim(); store.save(); };
$('code').oninput = () => { $('code').value = $('code').value.toUpperCase().replace(/[^A-Z]/g, ''); };
$('join').onclick = () => { const c = $('code').value; if (c.length === 4) connect(c); else $('homeMsg').textContent = 'Room codes are 4 letters.'; };
$('code').onkeydown = e => { if (e.key === 'Enter') $('join').click(); }; $('name').onkeydown = e => { if (e.key === 'Enter') $('create').click(); };
$('copy').onclick = async () => { const l = $('link'); try { await navigator.clipboard.writeText(l.value); } catch (e) { l.select(); document.execCommand('copy'); } $('copy').textContent = 'Copied, send it to friends'; setTimeout(() => { $('copy').textContent = 'Copy invite link'; }, 2200); };
$('start').onclick = () => tx({ t: 'start', lv: G.lv }); const leave = () => { G.code = ''; tx({ t: 'leave' }); const w = G.ws; G.ws = null; if (w) setTimeout(() => w.close(), 100); try { sessionStorage.removeItem('bbRoom'); } catch (e) {} home(''); };
$('selBack').onclick = () => tx({ t: 'lobby' }); $('leave').onclick = leave; $('quit').onclick = leave; $('menu').onclick = () => $('pause').classList.remove('hidden'); $('resume').onclick = () => $('pause').classList.add('hidden');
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
  while (acc >= 1000 / 60) { acc -= 1000 / 60; G.clock++; if (G.phase === 'play' && G.S) { simTick(); FX.watch(G.S, G.D); FX.tick(G.S, G.D); } }
  if (G.phase === 'play' && G.S && G.room) {
    draw(); if (++hudT % 15 === 0) { const v = Math.floor(G.S.t / 60); $('hudTime').textContent = Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); $('hudCoins').textContent = G.S.coins.map(c => c ? '●' : '○').join(' '); $('hudSolo').textContent = G.S.so ? (coarse ? 'SWITCH: ' : 'Tab: ') + label(1 - G.S.so.a) : ''; $('hudPing').textContent = G.ping ? Math.round(G.ping) + ' ms' : ''; }
  } else { if (G.phase !== 'result' || !G.D) attract(); if (G.phase === 'lobby' && G.room) shelfDraw(); if (G.phase === 'select') animateCards(); }
}
requestAnimationFrame(frame);
