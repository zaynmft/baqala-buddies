const Power = (() => {
  const TAU = Math.PI * 2, NAMES = { 2: 0, 4: 1, 6: 2, 9: 3 }, rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const cnv = () => document.createElement('canvas'), st = { cut: null, hit: null, last: -999, dim: 0, snap: cnv(), sil: cnv(), rim: cnv(), prev: [], foes: [], sparks: [], booms: [], words: [], stop: 0, stopAt: -99, combo: 0, comboAt: -999, comboT: 0, bh: -1 };
  let mode = 'full';
  try { mode = localStorage.getItem('bbFlash') || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'soft' : 'full'); } catch (e) {}
  const onView = x => Math.abs(x - view.x - view.w / 2) < view.w * 0.8;
  const impact = (x, y, big, o = {}) => { if (G.clock - st.last < 66 || !onView(x)) return false; st.last = G.clock; st.hit = { t: 0, c: G.clock, x, y, big: big > 1 ? 2 : 1, shot: 0, k: o.k || 0, ux: o.ux || 0, uy: o.uy || 0, ray: o.ray || 0, seed: G.clock % 97 }; return true; };
  const WORD = [['طاخ!', 'دوم!', 'بوم!'], ['طراااخ!', 'دووووم!', 'بووووم!']];
  function land(x, y, d, k, lv, mine, by, kill) {
    if (!onView(x)) return;
    st.sparks.push({ x, y, d, k, lv, t: 0, n: (G.clock * 7 + x | 0) % 997 }); if (st.sparks.length > 14) st.sparks.shift();
    if (lv > 1 && !st.words.some(q => q.t < 16)) { st.words.push({ x: x + d * 16, y: y - 26, s: WORD[lv - 2][(G.clock + (x | 0)) % 3], t: 0, lv, k }); if (st.words.length > 3) st.words.shift(); }
    FX.shake = Math.max(FX.shake, [0, 5, 11, 18][lv]); Sound.play(lv === 1 ? 'hit' : lv === 2 ? 'impact' : 'mega');
    if (mine) { st.combo = G.clock - st.comboAt < 100 ? st.combo + 1 : 1; st.comboAt = G.clock; st.comboT = 0; }
    const ray = by && k === 0 && by.am > 0; if (mine && kill && lv > 2 && impact(ray ? Sim.cx(by) + by.ux * 30 : x, ray ? Sim.cy(by) + by.uy * 30 : y, 2, { k, ux: ray ? by.ux : d, uy: ray ? by.uy : 0, ray })) return;
    if (mine && lv < 3 && G.clock - st.stopAt > 12 && mode !== 'off') { st.stopAt = G.clock; st.stop = G.clock + 3; }
  }
  const FULL = { 2: 1, 4: 1, 9: 1, 11: 1, 14: 1, 15: 1, 16: 1 };
  function contacts(s) {
    s.E.forEach((e, i) => {
      const o = st.foes[i]; st.foes[i] = { hp: e.hp, dead: e.dead }; if (!o || e.hu < 0 || !s.P[e.hu]) return;
      const kill = e.dead && !o.dead, p = s.P[e.hu]; if (!kill && !(e.hp < o.hp && !e.dead) || kill && !['power', 'stomp', 'dash', 'ram', 'bump'].includes(e.how)) return;
      land(Sim.cx(e), Sim.cy(e), e.hx || p.f, p.k, !kill ? 1 : p.am > 0 || p.mu > 0 || FULL[p.an] && s.t - p.aq < 30 ? 3 : 2, e.hu === ME(), p, kill);
    });
    const b = s.bo; if (b && b.hw !== undefined && b.hw !== st.bh) { const p = s.P[b.hu]; if (p && (b.st === 3 || b.hp <= 0) && s.t - b.hw < 12 && (b.hp <= 0 || G.clock - (st.bt || -99) > 7)) { st.bt = G.clock; const full = p.am > 0 || FULL[p.an] && s.t - p.aq < 14; land(b.x + (Sim.cx(p) < b.x ? -18 : 18), b.y + Math.max(-20, Math.min(20, Sim.cy(p) - b.y)), Sim.cx(p) < b.x ? 1 : -1, p.k, b.hp <= 0 && (full || p.mu > 0) ? 3 : full || p.mu > 0 ? 1 : 2, b.hu === ME(), p, b.hp <= 0); } st.bh = b.hw; }
    for (const L of [st.sparks, st.booms, st.words]) for (const q of L) q.t++;
    st.sparks = st.sparks.filter(q => q.t < 16 + q.lv * 4); st.booms = st.booms.filter(q => q.t < 34); st.words = st.words.filter(q => q.t < 30); st.comboT++;
  }
  function reset(s) { st.cut = st.hit = null; st.dim = st.stop = st.combo = 0; st.sparks = []; st.booms = []; st.words = []; st.foes = []; st.bh = s.bo ? s.bo.hw : -1; st.prev = s.P.map(p => ({ aq: p.aq, an: p.an, mu: p.mu, ga: p.ga, am: p.am })); }
  function watch(s) {
    contacts(s);
    s.P.forEach((p, i) => {
      const o = st.prev[i] || (st.prev[i] = { aq: -99 }), S = Art.SNACKS[p.k], x = Sim.cx(p), y = Sim.cy(p), mine = i === ME(), by = p.y + p.h, near = Math.abs(x - view.x - view.w / 2) < view.w * 0.75, snd = (n, v) => { if (near) Sound.play(n, v); };
      if (p.dead || p.out) { o.aq = p.aq; o.mu = 0; return; }
      const fresh = p.aq !== o.aq && !(p.an === o.an && p.an !== 7 && Math.abs(p.aq - o.aq) < 7) && s.t - p.aq < 12;
      if (fresh) {
        if (p.an in NAMES) { st.cut = { t: 0, k: p.k, i, mine }; Sound.play('slash'); if (mine) FX.shake = Math.max(FX.shake, 4); }
        if (p.an === 1) { snd('spray'); for (let q = 0; q < 12; q++) FX.parts.push({ x: x + p.ux * 12, y: y + p.uy * 12, vx: p.ux * (3 + Math.random() * 4) + (Math.random() - 0.5) * 1.4, vy: p.uy * (3 + Math.random() * 4) + (Math.random() - 0.5) * 1.4, g: 0.1, l: 18 + Math.random() * 12, c: ['#f0c48a', '#a85a26', '#fff3dc'][q % 3], z: 3 }); }
        if (p.an === 5) { snd('jab'); } if (p.an === 7) { snd(p.aq % 8 < 4 ? 'jab' : 'whiff'); if (near) FX.shake = Math.max(FX.shake, 2.4); }
        if (p.an === 8) snd('drop'); if (p.an === 9) snd('drop');
        if (p.an === 10) { snd('slam'); FX.puff(x, by, 14, '#fff5d6', 1.8); FX.ring(x, by - 4, S.light, 40); FX.shake = Math.max(FX.shake, 5); chips(x, by, 10); }
        if (p.an === 11) { snd('crush'); FX.shake = 20; FX.ring(x, by - 6, '#fff', 120); FX.ring(x, by - 6, '#ffb02e', 90); FX.puff(x, by, 34, '#e6dcc4', 4); chips(x, by, 46); if (near) FX.say(x, by - 60, 'CRUNCH!'); }
        if (p.an === 12) { snd('leap'); FX.puff(x, by, 22, '#fff', 2.6); FX.ring(x, by, '#ffd23f', 46); FX.shake = Math.max(FX.shake, 6); }
        if (p.an === 13) { snd('shrink'); FX.puff(x, y, 18, '#ffd97a', 1.6); }
        if (p.an === 14) { snd('snapin'); FX.shake = Math.max(FX.shake, 14); st.booms.push({ x, y, t: 0, k: 1, r: 70 }); FX.ring(x, y, '#fff', 60); FX.ring(x, y, '#7be6d4', 92); for (let q = 0; q < 26; q++) { const a = q / 26 * TAU; FX.parts.push({ x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 16, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, g: 0, l: 15, c: ['#fff', '#e6ebf0', '#7be6d4', '#c07a45'][q % 4], z: 3 }); } if (near) FX.say(x, y - 34, 'SNAP!'); }
        if (p.an === 16) { snd('shatter'); FX.shake = 22; st.booms.push({ x, y, t: 0, k: 1, r: 90 }); FX.ring(x, y, '#fff', 120); FX.ring(x, y, '#c07a45', 170); for (let q = 0; q < 50; q++) { const a = Math.random() * TAU, v = 3 + Math.random() * 8; FX.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.05, l: 18 + Math.random() * 16, c: ['#5d2f17', '#8f5029', '#c07a45', '#dfe6ec', '#19a598'][q % 5], z: 3 }); } }
        if (p.an === 15) { snd('crush'); FX.shake = 26; FX.ring(x + p.f * 70, y, '#fff', 110); FX.ring(x + p.f * 90, y, '#ffd23f', 150); for (let q = 0; q < 46; q++) FX.parts.push({ x: x + p.f * 20, y: y + (Math.random() - 0.5) * 30, vx: p.f * (4 + Math.random() * 9), vy: (Math.random() - 0.5) * 5, g: 0.02, l: 20 + Math.random() * 20, c: ['#fff', '#ffe27a', '#f2a416'][q % 3], z: 3, w: 10 }); }
        if (p.an === 6) snd('hush');
      }
      o.aq = p.aq; o.an = p.an;
      if (p.an === 2 && p.am > 0 && p.am <= Sim.GA.beam - Sim.GA.wind && !(o.am <= Sim.GA.beam - Sim.GA.wind && o.am > 0)) { snd('cannon'); FX.shake = 24; st.booms.push({ x: x + p.ux * 14, y: y + p.uy * 14, t: 0, k: 0, r: 44 }); }
      if (p.k === 0 && o.am > 0 && !(p.am > 0) && o.len) { const X = x + p.ux * o.len, Y = y + p.uy * o.len; snd('mega'); st.booms.push({ x: X, y: Y, t: 0, k: 0, r: 96 }); FX.shake = Math.max(FX.shake, 20); FX.ring(X, Y, '#fff', 110); FX.ring(X, Y, '#f0c48a', 80); FX.burst(X, Y, 46, ['#a85a26', '#f0c48a', '#fff3dc', '#6b2f12'], 5, 1.4, 0.12); FX.puff(X, Y, 26, '#fff', 3.4); }
      if (p.am > 0 && p.k === 0 && p.am < Sim.GA.beam - Sim.GA.wind && near) FX.shake = Math.max(FX.shake, 5);
      if (p.am > 0 && p.k === 1) { const A = Sim.GA.storm - p.am; if (A === 2) snd('crackle'); if (A === 9) snd('crackle'); if (A > 16 && A < 78 && A % 9 === 0) snd('swirl'); if (A === 80) snd('suck'); if (A > 84 && A < 110 && A % 3 === 0) snd('click'); if (A > 15 && near) FX.shake = Math.max(FX.shake, A < 78 ? 2.5 : 1.4); }
      if (p.mu > 0 && !(o.mu > 0)) { snd('grow'); FX.ring(x, y, '#ffd23f', 60); FX.ring(x, y, '#fff', 90); FX.burst(x, y, 40, ['#ffd23f', '#fff', '#f2a416'], 4, 1, -0.02); FX.shake = Math.max(FX.shake, 10); if (near) FX.say(x, p.y - 26, 'POWERED UP!'); }
      if (p.ga >= 100 && o.ga < 100 && mine && p.mt < 0) { Sound.play('ready'); FX.ring(x, y, '#ffd23f', 34); }
      o.mu = p.mu; o.ga = p.ga; o.am = p.am; o.len = p.len;
      if (p.cg > 8 && p.mt < 0) {
        const v = p.ga / 100; if (G.clock % 8 === 0 && mine) Sound.play('charge', v); if (v >= 1 && near) FX.shake = Math.max(FX.shake, 1.6);
        if (G.clock % (v >= 1 ? 1 : 3) === 0) { const a = Math.random() * TAU, d = 34 + Math.random() * 14; FX.parts.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * 2.4, vy: -Math.sin(a) * 2.4, g: 0, l: 13, c: Math.random() < 0.4 ? '#fff' : S.light, z: 2 }); }
        if (p.g && v > 0.5 && G.clock % 5 === 0) FX.parts.push({ x: x + (Math.random() - 0.5) * 44, y: by, vx: 0, vy: -1.2 - Math.random(), g: 0.01, l: 24, c: '#cdbfa6', z: 3 });
      }
    });
    if (st.cut && ++st.cut.t > 46) st.cut = null;
    const calm = s.P.some(p => p.am > 0 && (p.k === 0 && p.am > Sim.GA.beam - Sim.GA.wind || p.k === 2 && p.am > 8 || p.k === 1)); st.dim += ((calm ? s.P.some(p => p.am > 0 && p.k !== 1) ? 0.66 : 0.42 : 0) - st.dim) * 0.2;
  }
  const chips = (x, y, n) => { for (let q = 0; q < n; q++) FX.parts.push({ x: x + (Math.random() - 0.5) * 30, y: y - 6, vx: (Math.random() - 0.5) * 7, vy: -1 - Math.random() * 5, g: 0.2, l: 34 + Math.random() * 20, c: ['#ffd25a', '#c9821e', '#ff8a3c', '#c93a86'][q % 4], z: 4 }); };
  function aura(x, y, h, c, c2, v, t, n = 9) {
    for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, f = 0.6 + 0.4 * Math.sin(t * 0.5 + k * 2.1), H = (h * 0.8 + 16 * v) * (1 - u * u * 0.62) * f + 8, X = x + u * (13 + 8 * v), W = 4.5 + 3 * v; g.beginPath(); g.moveTo(X - W, y + 2); g.quadraticCurveTo(X - W * 0.9, y - H * 0.5, X + Math.sin(t * 0.3 + k) * 4, y - H - 6); g.quadraticCurveTo(X + W * 0.9, y - H * 0.5, X + W, y + 2); g.closePath(); g.fillStyle = k % 2 ? c : c2; g.globalAlpha = 0.28 + 0.3 * v; g.fill(); } g.globalAlpha = 1;
  }
  function bolt(c, x, y, a, L, w, seed, edge, core, n = 6) {
    const P = [[x, y]]; for (let k = 1; k <= n; k++) { const d = L * k / n, v = (rnd(seed + k * 3.7) - 0.5) * L * 0.34 * (k < n ? 1 : 0.3); P.push([x + Math.cos(a) * d - Math.sin(a) * v, y + Math.sin(a) * d + Math.cos(a) * v]); }
    c.lineJoin = 'miter'; c.lineCap = 'round'; for (const [z, q] of [[w * 2.3, edge], [w, core]]) { c.strokeStyle = q; for (let k = 1; k <= n; k++) { c.lineWidth = z * (1 - (k - 1) / n * 0.8); c.beginPath(); c.moveTo(...P[k - 1]); c.lineTo(...P[k]); c.stroke(); } }
  }
  function star(c, x, y, R, n, seed, fill, sq = 1) { c.beginPath(); for (let k = 0; k < n * 2; k++) { const a = k * Math.PI / n + seed, q = k % 2 ? R * 0.36 : R * (0.7 + rnd(seed * 9 + k) * 0.5); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * sq); } c.closePath(); c.fillStyle = fill; c.fill(); }
  function surge(x, y, p, v, t, S) {
    const n = 2 + v * 6 | 0; for (let k = 0; k < n; k++) { const u = (t * (0.012 + rnd(k) * 0.01) + rnd(k + 4)) % 1, X = x + (rnd(k + 8) - 0.5) * (44 + 40 * v), Y = y - u * (30 + 50 * v), z = 2 + rnd(k + 2) * 4 * v; g.globalAlpha = Math.min(1, (1 - u) * 2.5); g.save(); g.translate(X, Y); g.rotate(t * 0.05 + k); R(-z / 2 - 1, -z / 2 - 1, z + 2, z + 2, INK); R(-z / 2, -z / 2, z, z, '#8a7660'); R(-z / 2, -z / 2, z * 0.6, z * 0.4, '#c9b69a'); g.restore(); } g.globalAlpha = 1;
    if (v > 0.45) for (let k = 0; k < 1 + v * 3; k++) if (rnd((t >> 2) * 3.1 + k) < 0.75) { const a = rnd((t >> 2) + k * 5.3) * TAU; bolt(g, x + Math.cos(a) * 12, y - 14 + Math.sin(a) * 14, a + (rnd(k + (t >> 2)) - 0.5), 16 + v * 22, 1.1 + v, (t >> 2) * 7 + k * 31, S.light, INK, 5); }
    if (p.g && v > 0.3) { g.strokeStyle = INK; for (let k = 0; k < 6; k++) { const d = k % 2 ? 1 : -1, L = (10 + rnd(k) * 34) * v; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + d * 6, y + 1); g.lineTo(x + d * (6 + L * 0.5), y + 2 + rnd(k + 6) * 3); g.lineTo(x + d * (6 + L), y + 1 + rnd(k + 9) * 2); g.stroke(); } }
    if (p.k === 0) for (let q = 0; q < 2; q++) { g.beginPath(); for (let k = 0; k <= 16; k++) { const a = t * 0.16 * (q ? -1 : 1) + k * 0.17 + q * 3, X = x + Math.cos(a) * (19 + v * 9), Y = y - 13 - q * 7 + Math.sin(a) * 6 + Math.sin(t * 0.1 + q) * 3; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.lineCap = 'round'; g.globalAlpha = 0.4 + v * 0.6; for (const [w, c] of [[5.4, INK], [3.8, '#b8693a'], [1.4, '#f6d9a8']]) { g.lineWidth = w * (0.5 + v * 0.5); g.strokeStyle = c; g.stroke(); } g.globalAlpha = 1; }
  }
  function behind(s, t, pos) {
    if (st.dim > 0.02) { g.globalAlpha = st.dim; R(view.x - 30, view.y - 30, view.w + 60, view.h + 60, '#0a0716'); g.globalAlpha = 1; }
    s.P.forEach((p, i) => {
      if (p.dead || p.out) return; const [x, y] = pos[i], S = Art.SNACKS[p.k];
      if (p.mu > 0 && (p.mu > 90 || (t >> 2) % 2)) aura(x, y, 46, '#ffd23f', '#fff3b0', 1, t, 11);
      else if (p.cg > 8 && p.mt < 0) aura(x, y, p.h, p.ga >= 100 ? '#ffd23f' : S.col, p.ga >= 100 ? '#fff' : S.light, p.ga / 100, t);
      if (p.cg > 8 && p.mt < 0 && !(p.mu > 0)) surge(x, y, p, p.ga / 100, t, S);
      else if (p.am > 0 && p.k !== 1) aura(x, y, p.h + 6, S.col, '#fff', 1, t);
      if (p.sm) { const z = p.sm === 2 ? 2 : 1, w = 12 * z; for (let k = 0; k < 5 * z; k++) { const X = x + (rnd(k + 3) - 0.5) * w * 2.6, L = 26 * z + rnd(k + t) * 22; g.globalAlpha = 0.5; R(X, y - 20 - L, 2, L, k % 2 ? '#ffb02e' : '#fff'); } g.globalAlpha = 1; if (p.sm === 2) { for (let k = 0; k < 3; k++) { const r = 24 - k * 6 + Math.sin(t * 0.9 + k) * 2; g.beginPath(); g.moveTo(x - r, y - 14); g.quadraticCurveTo(x - r * 0.8, y - 50, x + Math.sin(t + k) * 5, y - 84 + k * 16); g.quadraticCurveTo(x + r * 0.8, y - 50, x + r, y - 14); g.arc(x, y - 14, r, 0, Math.PI); g.closePath(); g.fillStyle = ['#e2472b', '#ff9a3c', '#ffe27a'][k]; g.globalAlpha = 0.85; g.fill(); } g.globalAlpha = 1; } }
    });
  }
  function beam(x, y, ux, uy, L, w, t) {
    g.save(); g.translate(x, y); g.rotate(Math.atan2(uy, ux));
    const edge = (W, c, f, a) => { g.beginPath(); g.moveTo(6, -W * 0.5); for (let q = 0; q <= L; q += 8) g.lineTo(q + 8, -W * (q < 14 ? 0.5 + q / 28 : 1) - Math.sin(q * f + t * 1.1) * a); g.arc(L + 6, 0, W, -1.57, 1.57); for (let q = L; q >= 0; q -= 8) g.lineTo(q + 8, W * (q < 14 ? 0.5 + q / 28 : 1) + Math.sin(q * f - t * 1.2) * a); g.closePath(); g.fillStyle = c; g.fill(); };
    edge(w + 4, '#3d1a0a', 0.09, 2.4); edge(w + 2, '#a85a26', 0.09, 2.4); edge(w * 0.8, '#d99a5e', 0.13, 1.8); edge(w * 0.5, '#f6d9a8', 0.17, 1.4); edge(w * 0.22, '#fffaf0', 0.2, 0.8);
    g.lineCap = 'round'; for (let k = 0; k < 5; k++) { g.beginPath(); for (let q = 6; q < L; q += 10) { const v = Math.sin(q * 0.05 + k * 1.3 - t * 0.5) * w * 0.62; q === 6 ? g.moveTo(q, v) : g.lineTo(q, v); } g.lineWidth = 1.3; g.strokeStyle = k % 2 ? '#fff1d255' : '#8a451a66'; g.stroke(); }
    for (let k = 0; k < 18; k++) { const q = ((rnd(k) * L + t * (9 + rnd(k + 9) * 5)) % Math.max(20, L)), v = (rnd(k + 40) - 0.5) * w * 1.7, r = 1.4 + rnd(k + 70) * 2.6; Hero.oval(g, q + 8, v, r, r, '#fff'); Hero.oval(g, q + 8, v, r * 0.62, r * 0.62, '#f0c48a'); }
    for (let k = 0; k < 11; k++) { const a = k * 0.6 + t * 0.4, r = w * (0.7 + rnd(k + t) * 0.6); Hero.oval(g, L + 6 + Math.cos(a) * r * 0.6, Math.sin(a) * r * 1.2, 5 + rnd(k) * 4, 5 + rnd(k) * 4, k % 2 ? '#fff' : '#f0c48a'); }
    if (w > 8) {
      for (let k = 0; k < 6; k++) { const q = ((k / 6 + t * 0.045) % 1) * L, z = 1 + 0.5 * Math.sin(q / L * Math.PI); g.lineWidth = 3; g.globalAlpha = 0.9; g.strokeStyle = INK; g.beginPath(); g.ellipse(q + 10, 0, w * 0.34 * z, w * 1.42 * z, 0, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.strokeStyle = k % 2 ? '#fff' : '#ffd98a'; g.stroke(); } g.globalAlpha = 1;
      for (let k = 0; k < 6; k++) { const q0 = rnd((t >> 1) + k * 7) * L * 0.8; bolt(g, q0, (k % 2 ? 1 : -1) * w * 0.9, (k % 2 ? 0.35 : -0.35) + (rnd(k + (t >> 1)) - 0.5) * 0.5, 34 + rnd(k) * 30, 2, (t >> 1) * 5 + k * 17, '#ffd98a', INK, 6); }
      const pu = 1 + Math.sin(t * 1.7) * 0.12; star(g, L + 8, 0, w * 3.3 * pu, 11, (t >> 1) * 0.7, INK); star(g, L + 8, 0, w * 2.8 * pu, 11, (t >> 1) * 0.7, '#f0c48a'); star(g, L + 8, 0, w * 1.9 * pu, 9, (t >> 1) * 1.3, '#fff'); star(g, 6, 0, w * 1.9 * pu, 8, (t >> 1) * 0.9, INK); star(g, 6, 0, w * 1.5 * pu, 8, (t >> 1) * 0.9, '#fff');
    }
    for (let k = 0; k < 7; k++) { const q = (rnd(k + 90) * L + t * 11) % Math.max(20, L), v = (rnd(k + 60) - 0.5) * w * 1.3; g.save(); g.translate(q, v); g.rotate(t * 0.2 + k); k % 2 ? Hero.oval(g, 0, 0, 2.6, 1.4, '#6f9a3c') : (g.fillStyle = '#6b2f12', g.fillRect(-3.4, -0.9, 6.8, 1.8)); g.restore(); }
    g.restore(); steam(x, y, ux, uy, L, w, t);
  }
  function steam(x, y, ux, uy, L, w, t) {
    if (w < 8) return; for (let k = 0; k < 12; k++) { const u = (t * 0.022 + rnd(k)) % 1, q = rnd(k + 30) * L, X = x + ux * q + Math.sin(t * 0.08 + k) * 5, Y = y + uy * q - w - u * 34; g.globalAlpha = (1 - u) * 0.4; Hero.oval(g, X, Y, 4 + u * 8, 3 + u * 6, '#fff'); } g.globalAlpha = 1;
  }
  const path = (m, a, N) => {
    const q = Math.max(0, a - (a > 78 ? (m % 13) * 0.35 : 0)), far = Sim.scatter(q) / Sim.GA.far, f = 0.3 + 0.75 * Math.sqrt((m + 0.5) / N), w = m % 3 ? 1 : -0.8, th = m * 2.39996 + w * Math.max(0, a - 15) * (0.035 + 0.035 * (1 - f)) + (a > 78 ? w * (a - 78) * 0.05 : 0);
    return [Math.cos(th) * far * f * Sim.GA.far, Math.sin(th) * far * f * Sim.GA.far * 0.86, far, f];
  };
  function shatter(p, x, y, a, t) {
    const Y = y - 13, R0 = Sim.scatter(a), N = 44, GX = 5, GY = 6, M = GX * GY, B = Wear.body(1, (wearOf(p.i === undefined ? G.S.P.indexOf(p) : p.i) || {}).skin), Z = B.width / (24 + Hero.PADX * 2), pw = 24 / GX, ph = 26 / GY;
    if (R0 > 6) { g.globalAlpha = 0.16; Hero.oval(g, x, Y, R0, R0 * 0.88, '#c07a45'); g.globalAlpha = 0.85; g.lineWidth = 2.5; for (let k = 0; k < 7; k++) { const q = t * 0.11 + k * 0.9; g.strokeStyle = k % 2 ? '#fff4dc' : '#c07a45'; g.beginPath(); g.ellipse(x, Y, R0 * (0.5 + k * 0.083), R0 * (0.44 + k * 0.073), 0, q, q + 0.75); g.stroke(); } g.globalAlpha = 1; }
    for (let m = 0; m < N; m++) {
      const [X, V, u, f] = path(m, a, N); if (u < 0.03) continue; const b = path(m, a - 3, N), z = (5 + rnd(m) * 8) * (0.55 + 0.6 * u);
      g.globalAlpha = 0.5; g.lineCap = 'round'; g.lineWidth = z * 0.6; g.strokeStyle = m % 4 ? '#8f5029' : '#7be6d4'; g.beginPath(); g.moveTo(x + b[0], Y + b[1]); g.lineTo(x + X, Y + V); g.stroke(); g.globalAlpha = 1;
      Hero.sq(g, x + X, Y + V, z, t * 0.22 * (m % 2 ? 1 : -1) + m);
    }
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (let m = 0; m < M; m++) {
      const c = m % GX, r = m / GX | 0, hx = (c + 0.5) * pw - 12, hy = (r + 0.5) * ph - 13, n = (m * 17) % M, [X, V, u] = path(n, a, M), z = 1 + u * 1.5;
      g.save(); g.translate(x + hx * p.f * (1 - u) + X * 0.8, Y - 2 + hy * (1 - u) + V * 0.8); g.rotate(u * (t * 0.17 * (m % 2 ? 1 : -1) + m)); g.scale(z * p.f, z);
      if (u > 0.05) { g.fillStyle = INK; g.fillRect(-pw / 2 - 0.7, -ph / 2 - 0.7, pw + 1.4, ph + 1.4); g.fillStyle = '#8f5029'; g.fillRect(-pw / 2, -ph / 2, pw, ph); } g.drawImage(B, (Hero.PADX + c * pw) * Z, (Hero.PADY + r * ph) * Z, pw * Z, ph * Z, -pw / 2, -ph / 2, pw + 0.2, ph + 0.2);
      if (u < 0.12 && a > 80) { g.globalAlpha = 0.75; g.fillStyle = '#fff'; g.fillRect(-pw / 2, -ph / 2, pw, ph); g.globalAlpha = 1; } g.restore();
    }
    g.restore(); g.imageSmoothingEnabled = false; const e = Math.min(1, Math.max(0, R0 / 60)); if (e > 0.2) { g.globalAlpha = e; Hero.face(g, 1, 'rage', 0, x, Y - 2, 1.25); g.globalAlpha = 1; }
  }
  function body(s, p, i, x, y, a, t, mood) {
    if (p.mu > 0 && p.k === 2) {
      const z = p.w > 16 ? 1 : 0.62, big = Math.min(1, (Sim.GA.form - p.mu) / 10); g.save(); g.translate(x, y); const q = z * (0.62 + 0.38 * big) * (big < 1 ? 1 + Math.sin(big * 9) * 0.14 : 1); g.scale(q, q);
      Hero.muscle(g, { wear: wearOf(i), x: 0, y: 0, f: p.f, t, run: a.run, air: !p.g, punch: p.an === 7 && s.t - p.aq < 8, mood: 'rage' }); g.restore(); return true;
    }
    if (p.k === 1 && p.am > 0 && Sim.GA.storm - p.am > 14) { shatter(p, x, y, Sim.GA.storm - p.am, t); return true; }
    return false;
  }
  function sparks(t) {
    for (const b of st.booms) {
      const u = b.t / 34, k = 1 - Math.pow(1 - u, 4), r = b.r * k, [c0, c1, c2] = b.k ? ['#5d2f17', '#c07a45', '#fff4dc'] : ['#a85a26', '#f0c48a', '#fffaf0'], a = Math.max(0, 1 - u * 1.15);
      g.globalAlpha = a; if (b.t < 8) { star(g, b.x, b.y, b.r * (1.15 - b.t * 0.06), 13, b.t * 0.4, INK); star(g, b.x, b.y, b.r * (1 - b.t * 0.06), 13, b.t * 0.4, b.t % 4 < 2 ? '#fff' : c1); } Hero.oval(g, b.x, b.y, r + 2, (r + 2) * 0.94, INK); Hero.oval(g, b.x, b.y, r, r * 0.94, c0); Hero.oval(g, b.x, b.y, r * 0.84, r * 0.78, c1); Hero.oval(g, b.x, b.y, r * (0.7 - u * 0.5), r * (0.65 - u * 0.5), c2);
      for (let q = 0; q < 8; q++) if (b.t < 22) bolt(g, b.x + Math.cos(q * 0.785) * r * 0.8, b.y + Math.sin(q * 0.785) * r * 0.75, q * 0.785, b.r * 0.6, 2.4, (b.t >> 1) * 9 + q * 13, c1, INK); g.lineWidth = 5 * (1 - u); g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(b.x, b.y, r * 1.5, r * 0.5, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
    }
    for (const q of st.sparks) {
      const S = Art.SNACKS[q.k], m = 16 + q.lv * 4, u = q.t / m, z = 9 + q.lv * 10, a = 1 - u;
      g.globalAlpha = Math.min(1, a * 1.6); for (let k = 0; k < 5 + q.lv * 3; k++) { const an = (q.d > 0 ? 0 : Math.PI) + (rnd(q.n + k) - 0.5) * 2.1, r0 = z * (0.5 + u * 3.2), L = z * (0.8 + rnd(k + q.n * 2) * 1.6) * a; for (const [w, c] of [[4, INK], [1.8, k % 3 ? '#fff' : S.light]]) { g.lineWidth = w * a; g.strokeStyle = c; g.beginPath(); g.moveTo(q.x + Math.cos(an) * r0, q.y + Math.sin(an) * r0); g.lineTo(q.x + Math.cos(an) * (r0 + L), q.y + Math.sin(an) * (r0 + L)); g.stroke(); } }
      if (q.t < 12) for (let k = 0; k < 2 + q.lv * 2; k++) bolt(g, q.x, q.y, k * TAU / (2 + q.lv * 2) + rnd(q.n + (q.t >> 1)) * 2, z * (1.6 + rnd(k + q.n) * 1.2), 1 + q.lv * 0.8, q.n + (q.t >> 1) * 11 + k * 5, S.col, INK);
      for (const f of [1, 0.6]) { const e = 1 - Math.pow(1 - u, 3); g.lineWidth = (3 + q.lv) * a; g.strokeStyle = f === 1 ? INK : '#fff'; g.beginPath(); g.ellipse(q.x, q.y, z * 0.9 * e * 2 * f + 4, z * 2.6 * e * f + 4, q.d * 0.35, 0, TAU); g.stroke(); }
      if (q.t < 7) { const p = 1 + q.t * 0.09; star(g, q.x, q.y, z * 1.75 * p, 9, q.n, INK); star(g, q.x, q.y, z * 1.4 * p, 9, q.n, q.t < 3 ? '#fff' : S.light); if (q.t >= 2) star(g, q.x, q.y, z * 0.85 * p, 7, q.n + 2, q.t < 5 ? S.col : '#fff'); }
      g.globalAlpha = 1;
    }
    for (const q of st.words) { const u = Math.min(1, q.t / 5), z = (q.lv > 2 ? 34 : 23) * (2.1 - u * 1.1), o = Math.min(1, (30 - q.t) / 9); shout(q.s, q.x + Math.sin(q.t * 2.1) * Math.max(0, 8 - q.t) * 0.4, q.y - q.t * 0.35, z, Art.SNACKS[q.k], o); }
  }
  const shout = (txt, x, y, z, S, o) => { g.save(); g.globalAlpha = o; g.translate(x, y); g.rotate(-0.14); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${z}px "Segoe UI Black","Segoe UI",Tahoma,"Geeza Pro","Noto Sans Arabic",Arial,sans-serif`; g.lineJoin = 'round'; g.lineWidth = z * 0.36; g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.lineWidth = z * 0.16; g.strokeStyle = '#fff'; g.strokeText(txt, 0, 0); g.fillStyle = S.col; g.fillText(txt, 0, 0); g.restore(); };
  function front(s, D, t, pos) {
    s.P.forEach((p, i) => {
      if (p.dead || p.out) return; const x = pos[i][0], y = pos[i][1] - p.h / 2, u = s.t - p.aq;
      if (p.an === 1 && u < 13) {
        const L = Math.max(12, (p.len || 60) * Math.min(1, (u + 1) / 4)), a = Math.atan2(p.uy, p.ux); g.globalAlpha = Math.min(1, (13 - u) / 6); if (u < 9) beam(x, y, p.ux, p.uy, L, 7.6 - u * 0.6, t);
        g.save(); g.translate(x, y); g.rotate(a); for (let k = 0; k < 3; k++) { const q = L * (0.25 + k * 0.32), e = (4 + u * 1.5) * (1 - k * 0.12); for (const [w, c] of [[3.4, INK], [1.6, k % 2 ? '#f0c48a' : '#fff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(q + u * 1.5, 0, e * 0.4, e * 1.35, 0, 0, TAU); g.stroke(); } }
        if (u < 6) { star(g, 13, 0, 17 - u * 1.4, 8, u * 0.5 + 1, INK); star(g, 13, 0, 13 - u * 1.4, 8, u * 0.5 + 1, '#fff'); star(g, L + 4, 0, 19 - u * 1.4, 9, u, INK); star(g, L + 4, 0, 15 - u * 1.4, 9, u, '#f0c48a'); } g.restore(); g.globalAlpha = 1;
      }
      if (p.k === 1 && p.am > 0 && Sim.GA.storm - p.am <= 14) { const a = Sim.GA.storm - p.am, v = a / 14; g.lineJoin = 'miter'; for (let k = 0; k < 7; k++) { const q = k * 0.9 + 0.3, L = 6 + 13 * v * (0.6 + rnd(k) * 0.6); for (const [w, c] of [[2.6, INK], [1.1, '#fff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q + 0.3) * L * 0.5, y + Math.sin(q + 0.3) * L * 0.5); g.lineTo(x + Math.cos(q) * L, y + Math.sin(q) * L); g.stroke(); } } g.globalAlpha = v * 0.8; for (let k = 0; k < 14; k++) { const q = k * 0.449 + a * 0.02, d = 20 + (1 - (a * 0.09 + rnd(k)) % 1) * 50; g.save(); g.translate(x + Math.cos(q) * d, y + Math.sin(q) * d); g.rotate(q); R(0, -1, 15, 2, k % 2 ? '#fff' : '#7be6d4'); g.restore(); } g.globalAlpha = 1; }
      if (p.k === 0 && p.am > 0) {
        const w = Sim.GA.wind, q = Sim.GA.beam - p.am;
        if (q <= w) { const z = q / w, r = 3 + z * 15 + Math.sin(t * 1.3) * 1.5, X = x + p.ux * (14 + z * 6), Y = y + p.uy * (14 + z * 6); for (let k = 0; k < 12; k++) { const a = k * 0.52 + t * 0.05, d = (1 - (t * 0.06 + rnd(k)) % 1) * 60; g.save(); g.translate(X + Math.cos(a) * d, Y + Math.sin(a) * d); g.rotate(a); g.globalAlpha = 0.8 * (1 - d / 64); R(0, -1, 14, 2, k % 2 ? '#fff' : '#f0c48a'); g.restore(); } g.globalAlpha = 1; for (const [f, c] of [[1.5, '#a85a2666'], [1, '#a85a26'], [0.72, '#f0c48a'], [0.42, '#fff']]) Hero.oval(g, X, Y, r * f, r * f, c); for (let k = 0; k < 6; k++) { const a = k + t * 0.2; Hero.oval(g, X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, 2, '#fff'); } for (let k = 0; k < 3; k++) { for (const [w0, c] of [[4, INK], [2, k % 2 ? '#fff' : '#f0c48a']]) { g.lineWidth = w0; g.strokeStyle = c; g.beginPath(); g.ellipse(X, Y, r * (1.5 + k * 0.35), r * 0.5, t * 0.09 * (k % 2 ? 1 : -1) + k * 1.05, 0, TAU); g.stroke(); } } for (let k = 0; k < 2 + z * 5; k++) bolt(g, X, Y, k * 1.1 + (t >> 1), r * (1.6 + rnd(k + (t >> 1)) * 1.4), 1.4 + z, (t >> 1) * 3 + k * 19, '#ffd98a', INK); if (z > 0.7) star(g, X, Y, r * 0.9, 8, t * 0.3, '#fff'); }
        else { const k = Math.min(1, (q - w) / 5, p.am / 8); beam(x + p.ux * 10, y + p.uy * 10, p.ux, p.uy, (p.len || 200) * Math.min(1, (q - w) / 6), (17 + Math.max(0, 9 - (q - w)) * 1.6 + Math.sin(t * 1.1) * 1.2) * k, t); }
      }
      if (p.an === 5 && u < 10 && p.k === 2) { const L = 14 + Math.sin(u / 10 * Math.PI) * 18; g.save(); g.translate(x, y); if (p.f < 0) g.scale(-1, 1); Hero.arm(g, [[8, 0], [L * 0.7, 2], [L, 0]], '#f5a83a', '#a8560f', 0.5); Hero.fist(g, L + 4, 0, 6); g.restore(); }
      if (p.an === 3 && p.ds > 0 && p.k === 1) { g.save(); g.translate(x + p.f * 18, y); if (p.f < 0) g.scale(-1, 1); Hero.fist(g, 0, 0, 8, '#a8602f', '#5d2f17'); g.restore(); for (let k = 0; k < 4; k++) Hero.sq(g, x - p.f * (12 + k * 10), y + Math.sin(t + k * 2) * 7, 5 - k * 0.6, t * 0.3 + k); }
      if (p.an === 15 && u < 22) { const z = 1 - u / 22, L = 40 + u * 9; g.globalAlpha = Math.min(1, z * 1.6); for (let k = 0; k < 5; k++) { const d = L - k * 16; if (d < 10) continue; g.lineWidth = (6 - k) * z + 1; g.strokeStyle = k % 2 ? '#ffd23f' : '#fff'; g.beginPath(); g.ellipse(x + p.f * d, y, 8 + d * 0.1, 22 + d * 0.33, 0, 0, TAU); g.stroke(); } g.save(); g.translate(x + p.f * Math.min(60, 18 + u * 8), y); if (p.f < 0) g.scale(-1, 1); Hero.fist(g, 0, 0, 16); g.restore(); g.globalAlpha = 1; }
      if (p.k === 2 && p.an === 6 && p.am > 8) { const X = x + p.f * 12, Y = y - 6, z = Math.sin(t * 0.4) * 0.3 + 1; for (let k = 0; k < 4; k++) { g.save(); g.translate(X, Y); g.rotate(k * 0.785 + t * 0.03); R(-12 * z, -0.7, 24 * z, 1.4, '#fff'); g.restore(); } }
      if (p.mu > 0) { const w = 30; R(x - w / 2 - 1, pos[i][1] - 62, w + 2, 5, INK); R(x - w / 2, pos[i][1] - 61, w * p.mu / Sim.GA.form, 3, '#ffd23f'); if (s.bo && s.bo.st === 3) { const hn = s.n === 1 ? 5 : 3; for (let k = 0; k < hn; k++) { const hx = x + (k - hn / 2) * 8; R(hx + 1, pos[i][1] - 70, 6, 5, INK); R(hx + 2, pos[i][1] - 69, 4, 3, k < p.hp ? '#ff4d5e' : '#4a4458'); } } }
      else if (i !== ME() && p.ga > 2 && !G.rp) { R(x - 10, pos[i][1] + 3, 20, 4, INK); R(x - 9, pos[i][1] + 4, 18 * p.ga / 100, 2, p.ga >= 100 && (t >> 3) % 2 ? '#fff' : Art.SNACKS[p.k].light); }
    });
    sparks(t);
  }
  function hud(s, t) {
    const me = s.P[ME()], W = view.w, H = view.h;
    if (me && !G.rp && !me.out && !s.win && !(s.bo && (s.bo.st === 2 || s.bo.st === 4))) {
      const S = Art.SNACKS[me.k], mu = me.mu > 0, v = mu ? me.mu / Sim.GA.form : me.ga / 100, full = v >= 1 && !mu, w = Math.min(190, W * 0.42), x = Math.round(W / 2 - w / 2), y = H - (s.bo && s.bo.st === 3 ? 60 : 19);
      R(x - 3, y - 3, w + 6, 15, INK); R(x - 1, y - 1, w + 2, 11, '#fff4dc'); R(x, y, w, 9, '#3a3048'); R(x, y, w * v, 9, mu ? '#ffd23f' : full && (t >> 3) % 2 ? '#fff' : full ? '#ffd23f' : S.col); R(x, y, w * v, 2, '#ffffff66'); for (const q of [1, 2]) R(x + w * q / 3, y, 1, 9, INK);
      if (!st.cut) { g.font = '400 11px "Jersey 10",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const b = coarse ? 'POWER' : 'right click', txt = mu ? (coarse ? 'Hold POWER to punch. Hold JUMP to leap' : 'Hold right click to punch. Hold Space to super jump') : me.cg >= Sim.GA.ready && full ? 'LET GO!' : full ? 'READY! Hold ' + b + ', then let go' : me.cg > 8 ? 'Charging...' : ''; if (txt) { g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(txt, W / 2, y - 10); g.fillStyle = full || mu ? '#ffd23f' : '#fff'; g.fillText(txt, W / 2, y - 10); } }
    }
    if (st.combo > 1 && G.clock - st.comboAt < 70) { const u = Math.min(1, st.comboT / 5), o = Math.min(1, (70 - (G.clock - st.comboAt)) / 12), z = 1 + (1 - u) * 0.9; g.globalAlpha = o; loud(st.combo, W - 46, H * 0.4, (26 + Math.min(16, st.combo * 1.5)) * z, st.combo > 7 ? '#ff5a3c' : '#ffd23f', -0.1); loud('HITS!', W - 42, H * 0.4 + 24, 13, '#fff', -0.1); g.globalAlpha = 1; }
    const c = st.cut; if (c) {
      const u = Math.min(1, c.t / 7), o = c.t > 38 ? (46 - c.t) / 8 : 1, S = Art.SNACKS[c.k], h = H * (c.mine ? 0.27 : 0.17) * u * o, y = H * (c.mine ? 0.27 : 0.2); if (h < 2) return;
      g.save(); g.beginPath(); g.moveTo(0, y - h / 2 + 10); g.lineTo(W, y - h / 2 - 10); g.lineTo(W, y + h / 2 - 10); g.lineTo(0, y + h / 2 + 10); g.closePath(); g.fillStyle = INK; g.fill(); g.clip();
      g.fillStyle = S.dark; g.fillRect(0, y - h / 2 - 6, W, h + 12); for (let k = 0; k < 26; k++) { const Y = y - h / 2 - 8 + rnd(k) * (h + 16), L = 40 + rnd(k + 5) * 160, X = W - ((t * (16 + rnd(k + 2) * 18) + rnd(k + 8) * W * 2) % (W + L * 2)) + L * 0.2; g.globalAlpha = 0.65; R(X, Y, L, 1 + (k % 3), k % 3 ? S.light : '#fff'); } g.globalAlpha = 1;
      const z = h / 10, X = W * 0.27 + (1 - u) * W * 0.5 - c.t * 0.35, E = Hero.EYE[c.k]; g.save(); g.translate(X, y); g.rotate(-0.06); g.scale(z, z); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(Wear.body(c.k, (wearOf(c.i) || {}).skin), -E[0] - Hero.PADX, -E[1] - Hero.PADY, 24 + Hero.PADX * 2, 26 + Hero.PADY * 2); Hero.face(g, c.k, 'rage', 0, 0, 0); g.translate(-E[0], -E[1]); Wear.front(g, c.k, wearOf(c.i), t, 0); g.restore(); g.imageSmoothingEnabled = false;
      g.fillStyle = '#ffffffcc'; g.globalAlpha = Math.max(0, 1 - c.t / 6); g.fillRect(0, y - h, W, h * 2); g.globalAlpha = 1; g.restore();
      g.lineWidth = 2; g.strokeStyle = '#fff'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, y + q * h / 2 + 10); g.lineTo(W, y + q * h / 2 - 10); g.stroke(); }
      const n = Math.min(1, Math.max(0, c.t - 5) / 6); if (n > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.globalAlpha = n * o; const sz = Math.min(h * 0.36, W / 19); loud(S.move, W * 0.68 + (1 - n) * 60, y - 3, sz * (1 + (1 - n)), '#fff', -0.045); if (!c.mine) loud(label(c.i), W * 0.68, y + sz * 0.85, sz * 0.42, S.light, -0.045); g.restore(); }
    }
  }
  const SEQ = { 1: [['ink', 3], ['void', 4], ['tone', 4], ['raw', 2]], 2: [['void', 4], ['ink', 4], ['tone', 7], ['raw', 3]] };
  function layers(h, cw, ch) {
    const S = Art.SNACKS[h.k], s = G.S; for (const q of [st.snap, st.sil, st.rim]) if (q.width !== cw || q.height !== ch) { q.width = cw; q.height = ch; }
    const a = st.snap.getContext('2d'), b = st.sil.getContext('2d'), c = st.rim.getContext('2d'); a.drawImage(cv, 0, 0);
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, cw, ch); b.setTransform(view.s, 0, 0, view.s, -view.x * view.s, -view.y * view.s); b.imageSmoothingEnabled = false;
    s.E.forEach((e, i) => { if (!e.dead || e.dead < 9) Art.foe(b, e.k, Sim.cx(e), e.y + e.h, { t: i, d: e.d, w: G.D.world, st: 1 }); });
    s.P.forEach((p, i) => { if (p.dead || p.out) return; if (p.mu > 0 && p.k === 2) Hero.muscle(b, { wear: wearOf(i), x: Sim.cx(p), y: p.y + p.h, f: p.f, t: G.clock, punch: 1 }); else if (!(p.k === 1 && p.am > 0 && p.am < Sim.GA.storm - 14)) Art.character(b, { k: p.k, wear: wearOf(i), x: Sim.cx(p), y: p.y + p.h, f: p.f, rot: p.f * 0.16, sx: p.w / 16, sy: p.w / 16, air: !p.g, mood: 'rage' }); });
    const o = s.bo; if (o && o.st === 3 && !o.hid) { b.save(); b.translate(o.x, o.y); b.scale(0.72, 0.72); try { Art.boss(b, G.D.boss.type, 0, 0, 0, { hurt: 0, hp: 3, look: 0 }); } catch (e) {} b.restore(); }
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#08050d'; b.fillRect(0, 0, cw, ch);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cw, ch); c.drawImage(st.sil, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, cw, ch);
    h.sx = (h.x - view.x) * view.s; h.sy = (h.y - view.y) * view.s; h.S = S;
  }
  function hold() { return st.stop > G.clock && !st.hit; }
  function frames() {
    const h = st.hit; if (!h) return false;
    if (mode === 'off') { st.hit = null; return false; }
    const cw = cv.width, ch = cv.height, seq = mode === 'soft' ? [['raw', h.big > 1 ? 7 : 4]] : SEQ[h.big];
    if (!h.shot) { layers(h, cw, ch); h.shot = 1; }
    h.t = Math.max(0, G.clock - h.c - 1); let q = h.t, i = 0; while (i < seq.length && q >= seq[i][1]) q -= seq[i++][1]; if (i >= seq.length) { st.hit = null; return false; }
    const type = seq[i][0], S = h.S, far = Math.hypot(cw, ch), X = h.sx, Y = h.sy, z = type === 'raw' ? 1.04 : (h.big > 1 ? 1.75 : 1.5) + h.t * 0.02, f = h.t * 5 + h.seed, u = view.s;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const jx = (rnd(f) - 0.5) * 10 * u * 0.5, jy = (rnd(f + 1) - 0.5) * 10 * u * 0.5, put = (c, k = z, ox = 0, oy = 0) => { g.save(); g.translate(X + jx + ox, Y + jy + oy); g.scale(k, k); g.drawImage(c, -X, -Y); g.restore(); };
    const lines = (n, c, r0, w0) => { g.fillStyle = c; for (let k = 0; k < n; k++) { const a = k / n * TAU + rnd(k + f) * 0.14, r = far * (r0 + rnd(k + f * 1.3) * 0.2), w = w0 * (0.3 + rnd(k + f * 2.1)); g.beginPath(); g.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); g.lineTo(X + Math.cos(a - w) * far * 1.2, Y + Math.sin(a - w) * far * 1.2); g.lineTo(X + Math.cos(a + w) * far * 1.2, Y + Math.sin(a + w) * far * 1.2); g.fill(); } };
    const bolts = (n, e, c, L, w) => { for (let k = 0; k < n; k++) bolt(g, X, Y, k * TAU / n + rnd(f + k) * 0.7, far * L * (0.6 + rnd(f + k * 3) * 0.7), w * u, f * 3 + k * 23, e, c, 8); };
    const ray = (c, e) => { if (!h.ray) return; const a = Math.atan2(h.uy, h.ux); g.save(); g.translate(X, Y); g.rotate(a); for (const [w, col] of [[30, e], [21, c]]) { g.beginPath(); g.moveTo(-16 * u, 0); for (let k = 0; k <= 10; k++) g.lineTo(far * k / 10, -(w * (0.5 + k * 0.13) + (rnd(k + f) - 0.5) * 12) * u); for (let k = 10; k >= 0; k--) g.lineTo(far * k / 10, (w * (0.5 + k * 0.13) + (rnd(k + f + 40) - 0.5) * 12) * u); g.closePath(); g.fillStyle = col; g.fill(); } g.restore(); };
    const burst = (a, b, r) => { star(g, X, Y, r * u * 1.25, 12, f, a); star(g, X, Y, r * u, 12, f, b); };
    if (type === 'ink') { g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, cw, ch); lines(64, '#08050d', 0.17, 0.026); ray('#f7f3ea', '#08050d'); put(st.sil, z * 1.04); bolts(5 + h.big * 2, '#08050d', S.col, 0.2, 2.4); burst('#08050d', '#fff', 26 + h.big * 8); }
    else if (type === 'void') { g.fillStyle = '#08050d'; g.fillRect(0, 0, cw, ch); lines(40, '#2a2233', 0.12, 0.03); lines(26, '#f7f3ea', 0.3, 0.008); ray('#f7f3ea', S.col); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(st.rim, z, a * u * 1.3, b * u * 1.3); put(st.sil); bolts(6 + h.big * 3, S.col, '#fff', 0.26, 2); burst(S.col, '#fff', 18 + h.big * 7); }
    else if (type === 'tone') {
      const k = g.createRadialGradient(X, Y, 0, X, Y, far * 0.6); k.addColorStop(0, S.light); k.addColorStop(0.35, S.col); k.addColorStop(1, S.dark); g.fillStyle = k; g.fillRect(0, 0, cw, ch);
      g.fillStyle = '#08050d55'; const d = 7 * u; for (let y = 0, n = 0; y < ch + d; y += d * 0.5, n++) for (let x = n % 2 ? d / 2 : 0; x < cw + d; x += d) { const r = Math.min(d * 0.34, Math.hypot(x - X, y - Y) / far * d * 0.62); if (r > 0.8) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
      lines(44, '#08050d', 0.26, 0.016); ray('#fff', '#08050d'); for (const [a, b] of [[-1, -1], [1, -1]]) put(st.rim, z, a * u * 1.2, b * u * 1.2); put(st.sil); bolts(5, '#08050d', S.light, 0.2, 2.2); burst('#08050d', '#fff', 22 + h.big * 6);
      g.setTransform(u, 0, 0, u, 0, 0); const W = view.w, H = view.h; shout(WORD[h.big - 1][h.seed % 3], Math.max(90, Math.min(W - 90, X / u + (X / u < W / 2 ? 90 : -90))), Math.max(50, Math.min(H - 60, Y / u - 62)), (h.big > 1 ? 66 : 48) * (1.25 - q * 0.04), S, 1); g.setTransform(1, 0, 0, 1, 0, 0);
    } else { put(st.snap); lines(40, '#ffffffaa', 0.24, 0.01); }
    g.restore(); return true;
  }
  return { reset, watch, behind, body, front, hud, frames, hold, impact, st, get mode() { return mode; }, next() { mode = { full: 'soft', soft: 'off', off: 'full' }[mode]; try { localStorage.setItem('bbFlash', mode); } catch (e) {} return mode; } };
})();
