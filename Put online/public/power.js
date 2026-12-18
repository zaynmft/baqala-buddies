const Power = (() => {
  const TAU = Math.PI * 2, NAMES = { 2: 0, 4: 1, 6: 2, 9: 3 }, rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const st = { cut: null, hit: null, last: -999, dim: 0, snap: document.createElement('canvas'), prev: [] };
  let mode = 'full';
  try { mode = localStorage.getItem('bbFlash') || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'soft' : 'full'); } catch (e) {}
  const impact = (x, y, big) => { if (G.clock - st.last < 45 || Math.abs(x - view.x - view.w / 2) > view.w * 0.8) return; st.last = G.clock; st.hit = { t: 0, c: G.clock, x, y, big, shot: 0 }; };
  function reset(s) { st.cut = st.hit = null; st.dim = 0; st.prev = s.P.map(p => ({ aq: p.aq, an: p.an, mu: p.mu, ga: p.ga, am: p.am })); }
  function watch(s) {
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
        if (p.an === 11) { snd('crush'); impact(x, by, 1); FX.shake = 20; FX.ring(x, by - 6, '#fff', 120); FX.ring(x, by - 6, '#ffb02e', 90); FX.puff(x, by, 34, '#e6dcc4', 4); chips(x, by, 46); if (near) FX.say(x, by - 60, 'CRUNCH!'); }
        if (p.an === 12) { snd('leap'); FX.puff(x, by, 22, '#fff', 2.6); FX.ring(x, by, '#ffd23f', 46); FX.shake = Math.max(FX.shake, 6); }
        if (p.an === 13) { snd('shrink'); FX.puff(x, y, 18, '#ffd97a', 1.6); }
        if (p.an === 14) { snd('crush'); impact(x + p.f * 50, y, 1); FX.shake = 14; FX.burst(x + p.f * 60, y, 40, ['#8f5029', '#c07a45', '#5d2f17', '#7be6d4'], 4.4, 1); FX.ring(x + p.f * 60, y, '#fff', 70); }
        if (p.an === 15) { snd('crush'); impact(x + p.f * 60, y, 1); FX.shake = 26; FX.ring(x + p.f * 70, y, '#fff', 110); FX.ring(x + p.f * 90, y, '#ffd23f', 150); for (let q = 0; q < 46; q++) FX.parts.push({ x: x + p.f * 20, y: y + (Math.random() - 0.5) * 30, vx: p.f * (4 + Math.random() * 9), vy: (Math.random() - 0.5) * 5, g: 0.02, l: 20 + Math.random() * 20, c: ['#fff', '#ffe27a', '#f2a416'][q % 3], z: 3, w: 10 }); }
        if (p.an === 6) snd('hush');
      }
      o.aq = p.aq; o.an = p.an;
      if (p.an === 2 && p.am > 0 && p.am <= Sim.GA.beam - Sim.GA.wind && !(o.am <= Sim.GA.beam - Sim.GA.wind && o.am > 0)) { snd('cannon'); impact(x + p.ux * 40, y + p.uy * 40, 1); FX.shake = 16; }
      if (p.am > 0 && p.k === 0 && p.am < Sim.GA.beam - Sim.GA.wind && near) FX.shake = Math.max(FX.shake, 5);
      if (p.am > 0 && p.k === 1 && p.am < Sim.GA.storm - 10 && G.clock % 4 === 0) { snd('jab'); if (near) FX.shake = Math.max(FX.shake, 4); FX.parts.push(...[0, 1, 2].map(() => ({ x: x + p.f * (20 + Math.random() * 70), y: y + (Math.random() - 0.5) * 44, vx: p.f * 3, vy: (Math.random() - 0.5) * 3, g: 0.15, l: 20, c: Math.random() < 0.5 ? '#8f5029' : '#c07a45', z: 4 }))); }
      if (p.mu > 0 && !(o.mu > 0)) { snd('grow'); FX.ring(x, y, '#ffd23f', 60); FX.ring(x, y, '#fff', 90); FX.burst(x, y, 40, ['#ffd23f', '#fff', '#f2a416'], 4, 1, -0.02); FX.shake = Math.max(FX.shake, 10); if (near) FX.say(x, p.y - 26, 'POWERED UP!'); }
      if (p.ga >= 100 && o.ga < 100 && mine && p.mt < 0) { Sound.play('ready'); FX.ring(x, y, '#ffd23f', 34); }
      o.mu = p.mu; o.ga = p.ga; o.am = p.am;
      if (p.cg > 8 && p.mt < 0) {
        const v = p.ga / 100; if (G.clock % 8 === 0 && mine) Sound.play('charge', v); if (v >= 1 && near) FX.shake = Math.max(FX.shake, 1.6);
        if (G.clock % (v >= 1 ? 1 : 3) === 0) { const a = Math.random() * TAU, d = 34 + Math.random() * 14; FX.parts.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * 2.4, vy: -Math.sin(a) * 2.4, g: 0, l: 13, c: Math.random() < 0.4 ? '#fff' : S.light, z: 2 }); }
        if (p.g && v > 0.5 && G.clock % 5 === 0) FX.parts.push({ x: x + (Math.random() - 0.5) * 44, y: by, vx: 0, vy: -1.2 - Math.random(), g: 0.01, l: 24, c: '#cdbfa6', z: 3 });
      }
    });
    if (st.cut && ++st.cut.t > 46) st.cut = null;
    const calm = s.P.some(p => p.am > 0 && (p.k === 0 && p.am > Sim.GA.beam - Sim.GA.wind || p.k === 2 && p.am > 8)); st.dim += ((calm ? 0.62 : 0) - st.dim) * 0.2;
  }
  const chips = (x, y, n) => { for (let q = 0; q < n; q++) FX.parts.push({ x: x + (Math.random() - 0.5) * 30, y: y - 6, vx: (Math.random() - 0.5) * 7, vy: -1 - Math.random() * 5, g: 0.2, l: 34 + Math.random() * 20, c: ['#ffd25a', '#c9821e', '#ff8a3c', '#c93a86'][q % 4], z: 4 }); };
  function aura(x, y, h, c, c2, v, t, n = 9) {
    for (let k = 0; k < n; k++) { const u = k / (n - 1) * 2 - 1, f = 0.6 + 0.4 * Math.sin(t * 0.5 + k * 2.1), H = (h * 0.8 + 16 * v) * (1 - u * u * 0.62) * f + 8, X = x + u * (13 + 8 * v), W = 4.5 + 3 * v; g.beginPath(); g.moveTo(X - W, y + 2); g.quadraticCurveTo(X - W * 0.9, y - H * 0.5, X + Math.sin(t * 0.3 + k) * 4, y - H - 6); g.quadraticCurveTo(X + W * 0.9, y - H * 0.5, X + W, y + 2); g.closePath(); g.fillStyle = k % 2 ? c : c2; g.globalAlpha = 0.28 + 0.3 * v; g.fill(); } g.globalAlpha = 1;
  }
  function behind(s, t, pos) {
    if (st.dim > 0.02) { g.globalAlpha = st.dim; R(view.x - 30, view.y - 30, view.w + 60, view.h + 60, '#0a0716'); g.globalAlpha = 1; }
    s.P.forEach((p, i) => {
      if (p.dead || p.out) return; const [x, y] = pos[i], S = Art.SNACKS[p.k];
      if (p.mu > 0 && (p.mu > 90 || (t >> 2) % 2)) aura(x, y, 46, '#ffd23f', '#fff3b0', 1, t, 11);
      else if (p.cg > 8 && p.mt < 0) aura(x, y, p.h, p.ga >= 100 ? '#ffd23f' : S.col, p.ga >= 100 ? '#fff' : S.light, p.ga / 100, t);
      else if (p.am > 0) aura(x, y, p.h + 6, S.col, '#fff', 1, t);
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
    for (let k = 0; k < 7; k++) { const q = (rnd(k + 90) * L + t * 11) % Math.max(20, L), v = (rnd(k + 60) - 0.5) * w * 1.3; g.save(); g.translate(q, v); g.rotate(t * 0.2 + k); k % 2 ? Hero.oval(g, 0, 0, 2.6, 1.4, '#6f9a3c') : (g.fillStyle = '#6b2f12', g.fillRect(-3.4, -0.9, 6.8, 1.8)); g.restore(); }
    g.restore(); steam(x, y, ux, uy, L, w, t);
  }
  function steam(x, y, ux, uy, L, w, t) {
    if (w < 8) return; for (let k = 0; k < 12; k++) { const u = (t * 0.022 + rnd(k)) % 1, q = rnd(k + 30) * L, X = x + ux * q + Math.sin(t * 0.08 + k) * 5, Y = y + uy * q - w - u * 34; g.globalAlpha = (1 - u) * 0.4; Hero.oval(g, X, Y, 4 + u * 8, 3 + u * 6, '#fff'); } g.globalAlpha = 1;
  }
  function body(s, p, i, x, y, a, t, mood) {
    if (p.mu > 0 && p.k === 2) {
      const z = p.w > 16 ? 1 : 0.62, big = Math.min(1, (Sim.GA.form - p.mu) / 10); g.save(); g.translate(x, y); const q = z * (0.62 + 0.38 * big) * (big < 1 ? 1 + Math.sin(big * 9) * 0.14 : 1); g.scale(q, q);
      Hero.muscle(g, { x: 0, y: 0, f: p.f, t, run: a.run, air: !p.g, punch: p.an === 7 && s.t - p.aq < 8, mood: 'rage' }); g.restore(); return true;
    }
    if (p.k === 1 && p.am > 0 && p.am < Sim.GA.storm - 8) {
      const X = x, Y = y - 14; for (let k = 0; k < 9; k++) { const q = t * 0.35 + k * 0.7; Hero.sq(g, X + Math.cos(q) * (12 + k % 3 * 4), Y + Math.sin(q * 1.3) * 14, 7, q); }
      for (let k = 0; k < 9; k++) { const z = (t * 0.17 + k / 9) % 1, yy = Y + (rnd(k + Math.floor(t * 0.17 + k / 9) * 9) - 0.5) * 50, L = 18 + z * 74; g.globalAlpha = z > 0.8 ? (1 - z) * 5 : 1; for (let q = 1; q < 4; q++) R(X + p.f * (L - q * 14) - 6, yy - 2 + q, 12, 2, q % 2 ? '#c07a45' : '#fff4dc'); g.save(); g.translate(X + p.f * L, yy); if (p.f < 0) g.scale(-1, 1); Hero.fist(g, 0, 0, 8, '#a8602f', '#5d2f17'); g.restore(); } g.globalAlpha = 1; return true;
    }
    return false;
  }
  function front(s, D, t, pos) {
    s.P.forEach((p, i) => {
      if (p.dead || p.out) return; const x = pos[i][0], y = pos[i][1] - p.h / 2, u = s.t - p.aq;
      if (p.an === 1 && u < 9) { g.globalAlpha = 1 - u / 10; beam(x, y, p.ux, p.uy, Math.max(12, (p.len || 60) * Math.min(1, u / 4)), 5.5 - u * 0.4, t); g.globalAlpha = 1; }
      if (p.k === 0 && p.am > 0) {
        const w = Sim.GA.wind, q = Sim.GA.beam - p.am;
        if (q <= w) { const z = q / w, r = 3 + z * 15 + Math.sin(t * 1.3) * 1.5, X = x + p.ux * (14 + z * 6), Y = y + p.uy * (14 + z * 6); for (let k = 0; k < 12; k++) { const a = k * 0.52 + t * 0.05, d = (1 - (t * 0.06 + rnd(k)) % 1) * 60; g.save(); g.translate(X + Math.cos(a) * d, Y + Math.sin(a) * d); g.rotate(a); g.globalAlpha = 0.8 * (1 - d / 64); R(0, -1, 14, 2, k % 2 ? '#fff' : '#f0c48a'); g.restore(); } g.globalAlpha = 1; for (const [f, c] of [[1.5, '#a85a2666'], [1, '#a85a26'], [0.72, '#f0c48a'], [0.42, '#fff']]) Hero.oval(g, X, Y, r * f, r * f, c); for (let k = 0; k < 6; k++) { const a = k + t * 0.2; Hero.oval(g, X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, 2, '#fff'); } }
        else { const k = Math.min(1, (q - w) / 5, p.am / 8); beam(x + p.ux * 10, y + p.uy * 10, p.ux, p.uy, (p.len || 200) * Math.min(1, (q - w) / 6), 17 * k, t); }
      }
      if (p.an === 5 && u < 10 && p.k === 2) { const L = 14 + Math.sin(u / 10 * Math.PI) * 18; g.save(); g.translate(x, y); if (p.f < 0) g.scale(-1, 1); Hero.arm(g, [[8, 0], [L * 0.7, 2], [L, 0]], '#f5a83a', '#a8560f', 0.5); Hero.fist(g, L + 4, 0, 6); g.restore(); }
      if (p.an === 3 && p.ds > 0 && p.k === 1) { g.save(); g.translate(x + p.f * 18, y); if (p.f < 0) g.scale(-1, 1); Hero.fist(g, 0, 0, 8, '#a8602f', '#5d2f17'); g.restore(); for (let k = 0; k < 4; k++) Hero.sq(g, x - p.f * (12 + k * 10), y + Math.sin(t + k * 2) * 7, 5 - k * 0.6, t * 0.3 + k); }
      if (p.an === 14 && u < 18) { const z = 1 - u / 18; g.globalAlpha = Math.min(1, z * 2); g.save(); g.translate(x + p.f * (26 + u * 4), y); if (p.f < 0) g.scale(-1, 1); Hero.fist(g, 0, 0, 24, '#a8602f', '#5d2f17'); g.restore(); g.globalAlpha = 1; }
      if (p.an === 15 && u < 22) { const z = 1 - u / 22, L = 40 + u * 9; g.globalAlpha = Math.min(1, z * 1.6); for (let k = 0; k < 5; k++) { const d = L - k * 16; if (d < 10) continue; g.lineWidth = (6 - k) * z + 1; g.strokeStyle = k % 2 ? '#ffd23f' : '#fff'; g.beginPath(); g.ellipse(x + p.f * d, y, 8 + d * 0.1, 22 + d * 0.33, 0, 0, TAU); g.stroke(); } g.save(); g.translate(x + p.f * Math.min(60, 18 + u * 8), y); if (p.f < 0) g.scale(-1, 1); Hero.fist(g, 0, 0, 16); g.restore(); g.globalAlpha = 1; }
      if (p.k === 2 && p.an === 6 && p.am > 8) { const X = x + p.f * 12, Y = y - 6, z = Math.sin(t * 0.4) * 0.3 + 1; for (let k = 0; k < 4; k++) { g.save(); g.translate(X, Y); g.rotate(k * 0.785 + t * 0.03); R(-12 * z, -0.7, 24 * z, 1.4, '#fff'); g.restore(); } }
      if (p.mu > 0) { const w = 30; R(x - w / 2 - 1, pos[i][1] - 62, w + 2, 5, INK); R(x - w / 2, pos[i][1] - 61, w * p.mu / Sim.GA.form, 3, '#ffd23f'); if (s.bo && s.bo.st === 3) { const hn = s.n === 1 ? 5 : 3; for (let k = 0; k < hn; k++) { const hx = x + (k - hn / 2) * 8; R(hx + 1, pos[i][1] - 70, 6, 5, INK); R(hx + 2, pos[i][1] - 69, 4, 3, k < p.hp ? '#ff4d5e' : '#4a4458'); } } }
      else if (i !== ME() && p.ga > 2 && !G.rp) { R(x - 10, pos[i][1] + 3, 20, 4, INK); R(x - 9, pos[i][1] + 4, 18 * p.ga / 100, 2, p.ga >= 100 && (t >> 3) % 2 ? '#fff' : Art.SNACKS[p.k].light); }
    });
  }
  function hud(s, t) {
    const me = s.P[ME()], W = view.w, H = view.h;
    if (me && !G.rp && !me.out && !s.win && !(s.bo && (s.bo.st === 2 || s.bo.st === 4))) {
      const S = Art.SNACKS[me.k], mu = me.mu > 0, v = mu ? me.mu / Sim.GA.form : me.ga / 100, full = v >= 1 && !mu, w = Math.min(190, W * 0.42), x = Math.round(W / 2 - w / 2), y = H - (s.bo && s.bo.st === 3 ? 60 : 19);
      R(x - 3, y - 3, w + 6, 15, INK); R(x - 1, y - 1, w + 2, 11, '#fff4dc'); R(x, y, w, 9, '#3a3048'); R(x, y, w * v, 9, mu ? '#ffd23f' : full && (t >> 3) % 2 ? '#fff' : full ? '#ffd23f' : S.col); R(x, y, w * v, 2, '#ffffff66'); for (const q of [1, 2]) R(x + w * q / 3, y, 1, 9, INK);
      if (!st.cut) { g.font = '400 11px "Jersey 10",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const b = coarse ? 'POWER' : 'right click', txt = mu ? (coarse ? 'Hold POWER to punch. Hold JUMP to leap' : 'Hold right click to punch. Hold Space to super jump') : me.cg >= Sim.GA.ready && full ? 'LET GO!' : full ? 'READY! Hold ' + b + ', then let go' : me.cg > 8 ? 'Charging...' : ''; if (txt) { g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(txt, W / 2, y - 10); g.fillStyle = full || mu ? '#ffd23f' : '#fff'; g.fillText(txt, W / 2, y - 10); } }
    }
    const c = st.cut; if (c) {
      const u = Math.min(1, c.t / 7), o = c.t > 38 ? (46 - c.t) / 8 : 1, S = Art.SNACKS[c.k], h = H * (c.mine ? 0.27 : 0.17) * u * o, y = H * (c.mine ? 0.27 : 0.2); if (h < 2) return;
      g.save(); g.beginPath(); g.moveTo(0, y - h / 2 + 10); g.lineTo(W, y - h / 2 - 10); g.lineTo(W, y + h / 2 - 10); g.lineTo(0, y + h / 2 + 10); g.closePath(); g.fillStyle = INK; g.fill(); g.clip();
      g.fillStyle = S.dark; g.fillRect(0, y - h / 2 - 6, W, h + 12); for (let k = 0; k < 26; k++) { const Y = y - h / 2 - 8 + rnd(k) * (h + 16), L = 40 + rnd(k + 5) * 160, X = W - ((t * (16 + rnd(k + 2) * 18) + rnd(k + 8) * W * 2) % (W + L * 2)) + L * 0.2; g.globalAlpha = 0.65; R(X, Y, L, 1 + (k % 3), k % 3 ? S.light : '#fff'); } g.globalAlpha = 1;
      const z = h / 10, X = W * 0.27 + (1 - u) * W * 0.5 - c.t * 0.35, E = Hero.EYE[c.k]; g.save(); g.translate(X, y); g.rotate(-0.06); g.scale(z, z); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(Hero.body(c.k), -E[0] - Hero.PADX, -E[1] - Hero.PADY, 24 + Hero.PADX * 2, 26 + Hero.PADY * 2); Hero.face(g, c.k, 'rage', 0, 0, 0); g.restore(); g.imageSmoothingEnabled = false;
      g.fillStyle = '#ffffffcc'; g.globalAlpha = Math.max(0, 1 - c.t / 6); g.fillRect(0, y - h, W, h * 2); g.globalAlpha = 1; g.restore();
      g.lineWidth = 2; g.strokeStyle = '#fff'; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(0, y + q * h / 2 + 10); g.lineTo(W, y + q * h / 2 - 10); g.stroke(); }
      const n = Math.min(1, Math.max(0, c.t - 5) / 6); if (n > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.globalAlpha = n * o; const sz = Math.min(h * 0.36, W / 19); loud(S.move, W * 0.68 + (1 - n) * 60, y - 3, sz * (1 + (1 - n)), '#fff', -0.045); if (!c.mine) loud(label(c.i), W * 0.68, y + sz * 0.85, sz * 0.42, S.light, -0.045); g.restore(); }
    }
  }
  function frames() {
    const h = st.hit; if (!h) return false;
    if (mode === 'off') { st.hit = null; return false; }
    const n = mode === 'soft' ? 5 : 9, cw = cv.width, ch = cv.height, q = st.snap;
    if (!h.shot) { if (q.width !== cw || q.height !== ch) { q.width = cw; q.height = ch; } q.getContext('2d').drawImage(cv, 0, 0); h.shot = 1; h.sx = (h.x - view.x) * view.s; h.sy = (h.y - view.y) * view.s; }
    h.t = Math.max(0, G.clock - h.c - 1); if (h.t >= n) { st.hit = null; return false; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const bw = mode === 'full' && h.t < 7, inv = h.t >= 3, z = 1.05 + h.t * 0.012;
    g.save(); if (bw && 'filter' in g) g.filter = 'grayscale(1) brightness(1.9) contrast(4)'; g.translate(h.sx, h.sy); g.scale(z, z); g.drawImage(q, -h.sx, -h.sy); g.restore();
    if (bw) { if (!('filter' in g)) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch); } if (inv) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); } g.globalCompositeOperation = 'source-over'; }
    const far = Math.hypot(cw, ch); g.fillStyle = bw ? (inv ? '#fff' : '#000') : '#ffffffaa'; for (let k = 0; k < 46; k++) { const a = k / 46 * TAU + rnd(k + h.t * 7) * 0.12, r = far * (0.16 + rnd(k + h.t * 13) * 0.22), w = 0.006 + rnd(k + 3) * 0.02; g.beginPath(); g.moveTo(h.sx + Math.cos(a) * r, h.sy + Math.sin(a) * r); g.lineTo(h.sx + Math.cos(a - w) * far, h.sy + Math.sin(a - w) * far); g.lineTo(h.sx + Math.cos(a + w) * far, h.sy + Math.sin(a + w) * far); g.fill(); }
    if (bw) { g.lineWidth = far * 0.006 * (8 - h.t); g.strokeStyle = inv ? '#fff' : '#000'; g.beginPath(); g.arc(h.sx, h.sy, far * 0.03 * (h.t + 1), 0, TAU); g.stroke(); }
    return true;
  }
  return { reset, watch, behind, body, front, hud, frames, impact, st, get mode() { return mode; }, next() { mode = { full: 'soft', soft: 'off', off: 'full' }[mode]; try { localStorage.setItem('bbFlash', mode); } catch (e) {} return mode; } };
})();
