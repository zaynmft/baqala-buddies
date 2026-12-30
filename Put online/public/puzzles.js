(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./rooms.js'));
  else root.Puz = make(root.Rooms);
})(typeof self !== 'undefined' ? self : this, function (Rooms) {
  const T = 16, F = 20, ROWS = 30, ACT = 128;
  let A = null; const api = {};
  const bind = a => { A = a; Object.assign(api, a); };
  const FOOD = ['Bread', 'Chicken', 'Garlic', 'Pickle', 'Tomato', 'Chips'];

  const water = (b, x, w, y = F + 2) => { b.add('waters', { x, w, y }); b.fill(x, ROWS - 1, w, 1); };
  const gate = (b, x, src, all) => { b.fill(x, 0, 1, 16); b.add('doors', { x, y: 16, w: 1, h: 4, src, all: all || undefined }); };
  const put = (b, q) => 'Z' + b.add('puz', { cp: b.d.cps.length - 1, sx: b.sx, ...q });
  const pit = (b, x, w) => water(b, x, w, F + 3);

  const SEC = {
    order(b, x, o, one) {
      const at = [[15, 12], [18, 15], [21, 12], [24, 15], [12, 13]].slice(0, o.k || 4);
      b.ground(x, 34);
      gate(b, x + 28, [put(b, { t: 'order', items: at.map((q, i) => ({ x: x + q[0], y: q[1], id: i })), seqs: one ? o.seqs.slice(0, 2) : o.seqs, look: { x: x + 8, y: F }, tm: o.tm || 0, rv: o.rv || 0 })]);
      return 34;
    },
    memo(b, x, o, one) {
      const at = [[12, 13], [15, 16], [18, 12], [21, 16], [24, 13]].slice(0, o.k || 4);
      b.ground(x, 34);
      gate(b, x + 28, [put(b, { t: 'order', own: 1, items: at.map((q, i) => ({ x: x + q[0], y: q[1], id: i })), seqs: one ? o.seqs.slice(0, 2) : o.seqs, look: { x: x + 8, y: F }, tm: 0 })]);
      return 34;
    },
    invis(b, x, o, one) {
      const L = 9, n = o.ys.length, W = n * 4 + 1; b.ground(x, L); b.ground(x + L + W, 8); pit(b, x + L, W);
      put(b, { t: 'invis', cells: o.ys.map((y, i) => ({ x: x + L + 2 + i * 4 - (o.off && o.off[i] || 0), y, w: 2 })), look: { x: x + 6, y: F }, end: { x: x + L + W + 1, y: F }, solo: one ? 1 : 0, bl: o.bl || 0 });
      return L + W + 8;
    },
    dark(b, x, o, one) {
      const L = 10; let q = x + L; b.ground(x, L); const lamps = [];
      for (const g of o.course) {
        if (g === 'p') { pit(b, q, 3); b.ground(q + 3, 5); q += 8; }
        if (g === 's') { b.ground(q, 9); b.fill(q + 3, F - 1, 2, 1, 3); q += 9; }
        if (g === 'u') { b.ground(q, 2); b.ground(q + 2, 5, 1, F - 2); b.ground(q + 7, 3); q += 10; }
        if (g === 'h') { pit(b, q, 8); b.hook(q + 3, 14); b.ground(q + 8, 5); q += 13; }
        if (g === 'l') { b.ground(q, 5); lamps.push({ x: q + 2, y: F }); q += 5; }
        if (g === 'd') { b.ground(q, 15); const P = [q + 3, q + 11].map(v => b.add('plates', { x: v, y: F, w: 2, tm: one ? 100 : undefined })); gate(b, q + 7, P.map(v => 'P' + v)); lamps.push({ x: q + 2, y: F }); q += 15; }
      }
      b.ground(q, 8); put(b, { t: 'dark', x0: x + L - 1, x1: q + 1, at: { x: x + 7, y: F }, lamps, fu: o.fu || 720 });
      return q + 8 - x;
    },
    tied(b, x, o) {
      const L = 11; let q = x + L; b.ground(x, L);
      for (const [g, w, y] of o.pil) { pit(b, q, g); if (o.jets) b.add('jets', { x: q + 1, y: F + 3, h: 5, per: 150, on: 45, ph: (q * 37) % 150 }); q += g; b.ground(q, w, 1, y); q += w; }
      pit(b, q, 3); q += 3; b.ground(q, 9); put(b, { t: 'tied', x0: x + 7, x1: q + 2 });
      return q + 9 - x;
    },
    red(b, x, o, one) {
      const L = 9, g = o.ice ? 2 : 1; let q = x + L; b.ground(x, L);
      for (const k of o.course) {
        if (k === 'f') { b.ground(q, 7, g); q += 7; }
        if (k === 'p') { pit(b, q, 3); b.ground(q + 3, 6, g); q += 9; }
        if (k === 'u') { b.ground(q, 3, g); b.ground(q + 3, 4, g, F - 2); b.ground(q + 7, 3, g); q += 10; }
        if (k === 'd') { b.ground(q, 15, g); const P = [q + 2, q + 10].map(v => b.add('plates', { x: v, y: F, w: 2, tm: one ? 110 : undefined })); gate(b, q + 6, P.map(v => 'P' + v)); q += 15; }
      }
      b.ground(q, 9); put(b, { t: 'red', x0: x + L, x1: q + 1, g: (o.g || 170) + (o.ice ? 35 : 5), r: o.r || 85, wn: o.ice ? 80 : 50, gx: q + 3 });
      return q + 9 - x;
    },
    body(b, x, o) {
      const L = 11; let q = x + L; b.ground(x, L);
      for (const k of o.course) {
        if (k === 'p') { pit(b, q, 3); b.ground(q + 3, 6); q += 9; }
        if (k === 'u') { b.ground(q, 4); b.ground(q + 4, 5, 1, F - 2); b.ground(q + 9, 3); q += 12; }
        if (k === 'h') { pit(b, q, 8); b.hook(q + 3, 13); b.ground(q + 8, 7); q += 15; }
        if (k === 's') { b.ground(q, 9); b.fill(q + 4, F - 1, 1, 1, 3); q += 9; }
      }
      b.ground(q, 10); put(b, { t: 'body', x0: x + 7, x1: q + 2 });
      return q + 10 - x;
    },
    boat(b, x, o) {
      const L = 9, G = o.gap || 34; b.ground(x, L); b.ground(x + L + G, 8); water(b, x + L, G);
      put(b, { t: 'boat', x0: x + L, x1: x + L + G, w: 12, cargo: o.cargo, every: o.every || 150, sp: o.sp || 0.6 });
      return L + G + 8;
    },
    wire(b, x, o, one) {
      const S = one ? 7 : 13, L = 8; b.ground(x, L + S + 9); b.hook(x + L, 15);
      if (o.pit) { for (let i = x + L + 6; i < x + L + 9; i++) for (let j = F; j < ROWS; j++) b.d.tiles.delete(i + ',' + j); pit(b, x + L + 6, 3); }
      gate(b, x + L + S + 3, [put(b, { t: 'wire', a: { x: x + L, y: 15 }, z: { x: x + L + S, y: F }, hold: o.hold || 60 })]);
      return L + S + 9;
    },
    mirror(b, x, o, one) {
      const w = 34; b.ground(x, w); const V = ROOM[o.v];
      gate(b, x + 28, [put(b, { t: 'mirror', em: V.em.map(q => ({ x: x + q[0], y: q[1], dx: q[2], dy: q[3] })), mi: V.mi.map((q, i) => ({ x: x + q[0], y: q[1], s: q[2], pl: !one && V.pl && V.pl[0] === i ? { x: x + V.pl[1], y: F } : null })), tg: V.tg.map(q => ({ x: x + q[0], y: q[1] })) })]);
      return w;
    },
    tetra(b, x, o) {
      const L = 12, W = 8, H = o.h || 7; b.ground(x, L + W); b.ground(x + L + W, 5, 1, F - H); b.ground(x + L + W + 5, 8);
      put(b, { t: 'tetra', x: x + L, w: W, h: H, pcs: o.pcs, cl: x + 5, cr: x + 10, fall: o.fall || 22 });
      return L + W + 13;
    },
    echo(b, x, o, one) {
      const w = 38; b.ground(x, w); if (o.spike) b.fill(x + 14, F - 1, 1, 1, 3); if (o.spike) b.fill(x + 21, F - 1, 2, 1, 3);
      b.fill(x + 16, 16, 4, 1, 9); b.fill(x + 24, 16, 4, 1, 9); b.fill(x + 17, 18, 1, 1, 9); b.fill(x + 26, 18, 1, 1, 9);
      gate(b, x + 32, [put(b, { t: 'echo', booth: { x: x + 8, y: F }, pads: [[29, F], [17, 16], [12, F], [25, 16], [23, F]].map(q => ({ x: x + q[0], y: q[1] })), len: 480 })]);
      return w;
    },
    worlds(b, x, o, one) {
      const L = 10, n = o.n, W = n * 4 + 2; b.ground(x, L); b.ground(x + L + W, 9); pit(b, x + L, W);
      put(b, { t: 'worlds', bl: Array.from({ length: n }, (_, i) => ({ x: x + L + 2 + i * 4, y: (o.ys || [19, 18])[i % (o.ys || [19, 18]).length], w: 2, h: 1, c: (i + 1) % 2 })), sw: [{ x: x + 6, y: F }, { x: x + L + W + 2, y: F }], solo: one ? 1 : 0, x0: x + 2, x1: x + L + W + 3 });
      return L + W + 9;
    },
    mag(b, x, o) {
      const L = 9, bars = []; let q = x + L; b.ground(x, L);
      o.bars.forEach((p, i) => { b.fill(q, 12, 6, 1); bars.push({ x: q, y: 12, w: 6, p }); q += 6; if (i < o.bars.length - 1) q += 2; });
      pit(b, x + L + 1, q - x - L - 1); b.ground(x + L, 1); b.ground(q, 9); put(b, { t: 'mag', x0: x + 5, x1: q + 2, bars });
      return q + 9 - x;
    },
    ball(b, x, o) {
      const L = 12; let q = x + L; b.ground(x, L);
      for (const k of o.course) { if (k === 'p') { pit(b, q, 3); b.ground(q + 3, 6); q += 9; } if (k === 'u') { b.ground(q, 4); b.ground(q + 4, 5, 1, F - 2); b.ground(q + 9, 2); q += 11; } if (k === 'f') { b.ground(q, 7); q += 7; } }
      b.ground(q, 14); gate(b, q + 8, [put(b, { t: 'ball', at: { x: x + 9, y: 15.4 }, x0: x, x1: q + 8, goal: { x: q + 3, y: 14 }, al: o.al || 0 })]);
      return q + 14 - x;
    },
    chase(b, x, o) {
      const L = 11; let q = x + L; b.ground(x, L);
      for (const k of o.course) {
        if (k === 'f') { b.ground(q, 6); q += 6; }
        if (k === 'p') { pit(b, q, 3); b.ground(q + 3, 4); q += 7; }
        if (k === 'u') { b.ground(q, 2); b.ground(q + 2, 4, 1, F - 2); q += 6; b.ground(q, 1); q += 1; }
        if (k === 's') { b.ground(q, 7); b.fill(q + 3, F - 1, 1, 1, 3); q += 7; }
        if (k === 'd') { b.ground(q, 14); b.fill(q + 3, 18, 2, 1, 9); b.fill(q + 5, 16, 4, 1, 9); const P = b.add('plates', { x: q + 6, y: 16, w: 2, latch: 1 }); gate(b, q + 10, ['P' + P]); q += 14; }
      }
      b.ground(q, 9); put(b, { t: 'chase', x0: x + 8, x1: q + 1, sp: o.sp || 0.95 });
      return q + 9 - x;
    },
    heist(b, x, o) {
      const w = 46; b.ground(x, w);
      for (const [a, y, n] of [[10, 18, 2], [12, 16, 2], [14, 14, 18], [33, 16, 2], [35, 18, 2], [28, 12, 2], [26, 10, 2], [14, 8, 12], [12, 10, 2], [10, 12, 2]]) b.fill(x + a, y, n, 1, 9);
      gate(b, x + 40, [put(b, { t: 'heist', keys: [[30, F - 1], [29, 13], [15, 7]].map(q => ({ x: x + q[0], y: q[1] })), gd: [{ x0: x + 15, x1: x + 31, y: F }, { x0: x + 14, x1: x + 31, y: 14 }].concat(o.top ? [{ x0: x + 14, x1: x + 24, y: 8 }] : []), v: o.v || 0.9, cam: (o.cam || []).map(q => ({ x: x + q[0], y: q[1], per: q[2] || 360 })), vault: { x: x + 37, y: F } })]);
      return w;
    },
    kitchen(b, x, o) {
      const w = 42; b.ground(x, w); b.fill(x + 18, 0, 1, 11); b.fill(x + 18, 14, 1, 2);
      gate(b, x + 36, [put(b, { t: 'kitchen', disp: [[7, 0], [10, 1], [13, 2]].map(q => ({ x: x + q[0], y: F, id: q[1] })), wall: x + 18, belt: { x0: x + 19, x1: x + 31 }, pan: { x: x + 33, y: F }, order: o.order, tm: o.tm || 2400, hd: o.hd || 0 })]);
      return w;
    }
  };
  const ROOM = [
    { em: [[9, 17, 1, 0]], mi: [[14, 17, 1], [14, 11, 0], [20, 11, 0], [20, 15, 0]], tg: [[26, 15]] },
    { em: [[9, 16, 1, 0]], mi: [[13, 16, 0], [13, 10, 1], [17, 10, 0], [17, 14, 0], [22, 14, 1], [22, 9, 1]], tg: [[26, 9]], pl: [3, 10] },
    { em: [[9, 17, 1, 0], [9, 9, 1, 0]], mi: [[13, 17, 1], [13, 12, 1], [19, 12, 1], [19, 15, 0], [16, 9, 0], [16, 14, 0]], tg: [[26, 15], [26, 14]], pl: [4, 11] },
    { em: [[9, 15, 1, 0], [9, 8, 1, 0]], mi: [[12, 15, 1], [12, 11, 1], [18, 11, 0], [18, 17, 1], [23, 8, 1], [23, 13, 0], [15, 13, 1]], tg: [[26, 17], [26, 13]], pl: [2, 10] },
    { em: [[2, 6, 1, 0]], mi: [[8, 6, 1], [8, 16, 0], [21, 16, 1], [21, 6, 1]], tg: [[27, 6]] }
  ];

  const LV = s => s.P.map((p, i) => i).filter(i => !s.P[i].out && !s.P[i].wait);
  const UPL = s => LV(s).filter(i => !s.P[i].dead);
  const near = (p, q, r = 20, v = 30) => Math.abs(A.cx(p) - q.x * T - 8) < r && Math.abs(p.y + p.h - q.y * T) < v;
  const RM = Rooms({ api, put, gate, pit, LV, UPL, near });
  Object.assign(SEC, RM.SEC);
  const role = (s, q, k = 0) => { const l = LV(s); return l.length ? l[(q.cp + k) % l.length] : -1; };
  const act = (s, D, q) => q.boss ? !!(s.bo && s.bo.sd) : s.cp === q.cp;
  const reader = (s, q, z) => q.hid ? -1 : role(s, q, z.r);
  function reading(s, q, z, i) {
    if (q.own || q.hid || z.ok) return false; if (q.boss) return s.n === 1 ? s.t % 420 < 150 : reader(s, q, z) === i;
    return reader(s, q, z) === i && !s.P[i].dead && s.P[i].g && near(s.P[i], q.look, 20, 6);
  }
  const SHOW = 34;

  const INIT = {
    order: q => ({ r: 0, k: 0, ok: 0, w: 0, tm: 0, lit: q.items.map(() => 0), sh: q.own ? 0 : -1, on: 0, idle: 0 }),
    invis: q => ({ ok: 0, g: q.cells.map(() => 0) }),
    dark: q => ({ ok: 0, by: -1, x: q.at.x * T + 8, y: q.at.y * T - 8, f: q.fu || 720, lit: q.lamps.map(() => 0), dk: [0, 0, 0, 0], last: -1, cd: 0 }),
    tied: () => ({ ok: 0, on: 0, tl: 0 }),
    red: () => ({ ok: 0, c: [0, 0, 0, 0] }),
    body: () => ({ ok: 0, on: 0, ld: -1, t: 0 }),
    boat: q => ({ ok: 0, on: 0, x: q.x0 * T, tl: 0, tv: 0, cg: [], k: 0, t: 0, over: 0, sk: 0 }),
    wire: () => ({ ok: 0, c: 0, on: 0 }),
    mirror: q => ({ ok: 0, c: 0, m: q.mi.map(v => v.s), h: q.tg.map(() => 0), cd: q.mi.map(() => 0), pl: 0 }),
    tetra: q => ({ ok: 0, g: Array(14).fill(0), p: 0, x: 3, y: 13, t: 0, mv: 0, wt: 0, on: 0, fl: 0 }),
    echo: () => ({ ok: 0, who: -1, t: 0, path: [], gt: 0, n: 0, need: 9 }),
    worlds: () => ({ ok: 0, w: 0, f: 0, cd: 0 }),
    mag: () => ({ ok: 0, po: [1, -1, 1, -1], f: 0 }),
    ball: q => ({ ok: 0, x: q.at.x * T + 8, y: q.at.y * T, vx: 0, vy: 0, on: 0, tch: 0, pop: 0, cd: 0 }),
    chase: q => ({ ok: 0, on: 0, x: (q.x0 - 22) * T }),
    heist: q => ({ ok: 0, k: q.keys.map(() => -1), g: q.gd.map((v, i) => ({ x: (i % 2 ? v.x1 - 2 : v.x0 + 6) * T, d: i % 2 ? -1 : 1, st: 0 })), al: 0, se: [0, 0, 0, 0] }),
    kitchen: () => ({ ok: 0, k: 0, tm: 0, w: 0, h: [-1, -1, -1, -1], f: [] })
  };
  Object.assign(INIT, RM.INIT);
  const fresh = (s, D) => { s.mid = null; s.pz = D.puz.map(q => INIT[q.t](q)); s.P.forEach(p => { p.md = -1; p.ld = 0; }); };

  const SH = { I: [[0, 0], [1, 0], [2, 0], [3, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], L: [[0, 0], [1, 0], [2, 0], [2, 1]], S: [[0, 0], [1, 0], [1, 1], [2, 1]], B: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], V: [[0, 0], [0, 1], [0, 2], [0, 3]] };
  const cells = (q, z) => z.p >= q.pcs.length ? [] : SH[q.pcs[z.p]].map(c => [z.x + c[0], z.y + c[1]]);
  const free = (q, z, dx, dy) => cells(q, z).every(([a, b]) => { a += dx; b += dy; return a >= 0 && a < q.w && b >= 0 && (b > 13 || !(z.g[b] >> a & 1)); });

  function solids(s, D, out) {
    D.puz.forEach((q, i) => {
      if (Math.abs(s.cp - q.cp) > 1) return; const z = s.pz[i];
      if (q.t === 'invis') q.cells.forEach((c, j) => out.push({ x: c.x * T, y: c.y * T, w: c.w * T, h: 10, k: 'invis', i: j }));
      if (q.t === 'boat' && !z.sk) out.push({ x: Math.round(z.x), y: F * T, w: q.w * T, h: 10, k: 'boat', i });
      if (q.t === 'worlds') q.bl.forEach(c => { if (c.c === z.w) out.push({ x: c.x * T, y: c.y * T, w: c.w * T, h: 10, k: 'world', i }); });
      if (q.t === 'tetra') for (let r = 0; r < 14; r++) for (let a = 0; a < q.w; a++) if (z.g[r] >> a & 1) { let e = a; while (e + 1 < q.w && z.g[r] >> (e + 1) & 1) e++; out.push({ x: (q.x + a) * T, y: (F - 1 - r) * T, w: (e - a + 1) * T, h: T, k: 'tet', i }); a = e; }
      if (q.t === 'kitchen') out.push({ x: q.wall * T + 5, y: 11 * T, w: 6, h: 3 * T, k: 'net', i });
      RM.solid(s, D, q, z, i, out);
    });
  }

  function press(s, q, z, j, i) {
    if (z.ok || z.lit[j] > 0 || z.sh >= 0 || q.own && !z.on) return; const want = q.seqs[z.r][z.k];
    let good = want === j; if (good && q.own && i >= 0) { const l = LV(s); good = l[j % l.length] === i; }
    z.lit[j] = 34; z.idle = 0; if (!good) { z.k = 0; z.w = 44; if (q.own) z.sh = -30; z.bad = i; return; }
    z.k++; z.tm = q.tm; if (z.k >= q.seqs[z.r].length) { z.k = 0; z.r++; if (z.r >= q.seqs.length) { z.ok = 1; z.r--; } else if (q.own) z.sh = -40; }
  }
  const flip = (s, q, z, j) => { if (z.cd[j] || z.ok) return; z.m[j] ^= 1; z.cd[j] = 16; };
  function spots(s, D, q, i) {
    if (!act(s, D, q)) return []; const z = s.pz[i];
    if (q.t === 'order') return z.ok && !q.hid ? [] : q.items.map((c, j) => ({ x: c.x * T + 8, y: c.y * T + 8, j, q, z }));
    if (q.t === 'mirror') return z.ok ? [] : q.mi.map((c, j) => ({ x: c.x * T + 8, y: c.y * T + 8, j, q, z })).filter(v => !q.mi[v.j].pl);
    return RM.spots(s, D, q, z);
  }
  const all = (s, D) => { const o = []; D.puz.forEach((q, i) => { for (const v of spots(s, D, q, i)) o.push(v); }); return o; };
  const poke = (s, D, v, i) => v.q.t === 'order' ? press(s, v.q, v.z, v.j, i) : v.q.t === 'mirror' ? flip(s, v.q, v.z, v.j) : RM.poke(s, D, v, i);
  const targets = (s, D, out) => { for (const v of all(s, D)) out.push({ x: v.x, y: v.y, z: v.mv ? 0 : 1 }); };
  function tip(s, D, p, i, R) { for (const v of all(s, D)) if ((R.zx === undefined || R.zx === v.x && R.zy === v.y) && Math.abs(R.x - v.x) < 12 && Math.abs(R.y - v.y) < 12) { poke(s, D, v, i); return true; } return false; }
  function struck(s, D, test, pow, i) {
    for (const v of all(s, D)) if (test(v.x, v.y, 8)) poke(s, D, v, i);
    D.puz.forEach((q, k) => {
      if (!act(s, D, q)) return; const z = s.pz[k], p = s.P[i]; if (q.t === 'hid' && q.k === 'king' && z.on && !z.ok && !z.b && test(z.x, q.f * T - 12, 12)) { z.a--; z.b = 34; z.vx = p.f * 1.5; z.g = s.t; }
      if (q.t === 'ball' && !z.ok && !z.pop && z.cd <= 0 && test(z.x, z.y, 13)) { z.on = 1; z.vx = Math.max(-2.8, Math.min(2.8, z.vx + p.f * 1.8)); z.vy = -3; z.cd = 14; z.tch |= 1 << i; }
      if (q.t === 'heist') z.g.forEach((g, j) => { if (test(g.x, q.gd[j].y * T - 13, 10)) g.st = 260; });
      if (q.t === 'boat') z.cg = z.cg.filter(c => !(c.y >= 0 && test(z.x + c.x, F * T - 10, 9)));
    });
  }
  function use(s, D, i, ax, ay) {
    const p = s.P[i]; let did = false;
    for (const v of all(s, D)) if (Math.abs(A.cx(p) - v.x) < 22 && Math.abs(A.cy(p) - v.y) < 28) { poke(s, D, v, i); return true; }
    D.puz.forEach((q, k) => {
      if (did || !act(s, D, q)) return; const z = s.pz[k]; if (RM.use(s, D, q, z, i, ax, ay)) { did = true; return; }
      if (q.t === 'order' && q.own && !z.ok && near(p, q.look)) { z.sh = -10; z.k = 0; did = true; }
      if (q.t === 'dark' && z.by === i) { const o = UPL(s).find(j => j !== i && Math.abs(A.cx(s.P[j]) - A.cx(p)) < 44 && Math.abs(s.P[j].y - p.y) < 40); if (o !== undefined) z.by = o; else { z.by = -1; z.x = A.cx(p); z.y = p.y + p.h - 8; } z.cd = 30; did = true; }
      if (q.t === 'echo' && z.who < 0 && !z.ok && near(p, q.booth)) { z.who = i; z.t = q.len; z.path = []; did = true; }
      if (q.t === 'worlds' && !q.solo && !z.cd && q.sw.some(c => near(p, c, 24))) { z.w ^= 1; z.f = 20; z.cd = 8; did = true; }
      if (q.t === 'mag' && A.cx(p) > q.x0 * T && A.cx(p) < (q.x1 + 6) * T) { const l = UPL(s), o = l.length > 1 ? l[(l.indexOf(i) + 1) % l.length] : i; z.po[o] *= -1; z.f = 12; z.fo = o; did = true; }
      if (q.t === 'tetra' && (near(p, { x: q.cl, y: F }) || near(p, { x: q.cr, y: F }))) { Object.assign(z, INIT.tetra(q), { on: 1, fl: 30 }); did = true; }
      if (q.t === 'kitchen') {
        if (z.h[i] < 0) { const c = q.disp.find(c => near(p, c, 18)); if (c) { z.h[i] = c.id; did = true; } }
        else { const L = Math.hypot(ax, ay) || 1; z.f.push({ id: z.h[i], x: A.cx(p), y: p.y + 4, vx: ax / L * 6.2 + p.vx * 0.3, vy: ay / L * 6.2 - 0.6, o: i, t: 0, b: 0 }); z.h[i] = -1; did = true; }
      }
    });
    return did;
  }

  function blend(s, D, inp) {
    const k = D.puz.findIndex((q, i) => q.t === 'body' && s.pz[i].on && act(s, D, q)); if (k < 0) return RM.blend(s, D, inp);
    const z = s.pz[k], r = roles(s, z), o = inp.map(() => [0, 1, -1]), L = z.ld; let m = 0, a = [1, -1];
    inp.forEach((v, i) => { const R = r[i]; if (!R) return; m |= v[0] & R.m; if (R.m & 8) a = [v[1], v[2]]; });
    o[L] = [m, a[0], a[1]]; return o;
  }
  const RL = { 1: [[1023, 'EVERYTHING']], 2: [[3, 'WALK'], [4 | 8 | 16 | 32 | 64, 'JUMP AND ROPE']], 3: [[3, 'WALK'], [4, 'JUMP'], [8 | 16 | 32 | 64, 'ROPE']], 4: [[1 | 64, 'LEFT'], [2, 'RIGHT'], [4, 'JUMP'], [8 | 16 | 32, 'ROPE']] };
  function roles(s, z) { const l = LV(s), t = RL[l.length] || RL[1], o = []; l.forEach((i, k) => { const v = t[(k + Math.floor(z.t / 720)) % l.length]; o[i] = { m: v[0], n: v[1] }; }); return o; }
  const links = (s, D) => {
    const k = D.puz.findIndex((q, i) => q.t === 'tied' && s.pz[i].on && act(s, D, q)); if (k < 0) return null;
    const l = UPL(s).filter(i => s.P[i].by < 0), o = []; for (let i = 1; i < l.length; i++) o.push([l[i - 1], l[i]]); return { z: s.pz[k], l: o, len: 82 + Math.max(0, s.n - 2) * 9 };
  };

  function trace(D, dy, q, z, e) {
    let x = e.x, y = e.y, dx = e.dx, dy2 = e.dy; const pts = [[x, y]], hit = [];
    for (let n = 0; n < 160; n++) {
      x += dx; y += dy2; if (x < 0 || x >= D.W || y < 0 || y >= ROWS) break;
      const t = q.tg.findIndex(c => c.x === x && c.y === y); if (t >= 0) { pts.push([x, y]); hit.push(t); break; }
      const m = q.mi.findIndex(c => c.x === x && c.y === y);
      if (m >= 0) { pts.push([x, y]); const v = z.m[m] ^ (q.mi[m].pl && z.pl ? 1 : 0); [dx, dy2] = v ? [dy2, dx] : [-dy2, -dx]; continue; }
      if (A.SOLID[A.tile(D, x, y)]) { pts.push([x - dx * 0.5, y - dy2 * 0.5]); break; }
    }
    if (pts.length < 2 || hit.length === 0 && pts[pts.length - 1][0] !== x) pts.push([x, y]); return { pts, hit };
  }
  const sees = (s, D, x, y, p, dy) => A.clear(D, dy, x, y, A.cx(p), A.cy(p), 0);

  const TICK = {
    order(s, D, q, z) {
      z.lit = z.lit.map(v => Math.max(0, v - 1)); if (z.w) z.w--;
      if (q.own && !z.ok) { if (!z.on && UPL(s).some(i => s.P[i].x > (q.items[0].x - 4) * T || q.boss)) { z.on = 1; z.sh = -20; } if (z.on && z.sh !== -1) { z.sh++; if (z.sh === -1) z.sh = 0; if (z.sh >= q.seqs[z.r].length * SHOW) z.sh = -1; } }
      if (q.boss && q.own && z.on && z.sh === -1 && ++z.idle > 540) { z.idle = 0; if (!z.k) z.sh = -10; }
      if (q.tm && z.k > 0 && --z.tm <= 0) { z.k = 0; z.w = 40; }
      if (q.hid && z.ok && !s.sec) for (const i of UPL(s)) if (near(s.P[i], q.chest, 24, 20)) { s.sec = 1; s.secAt = s.t; }
    },
    invis(s, D, q, z) { z.g = q.cells.map((c, j) => UPL(s).some(i => { const p = s.P[i]; return p.y + p.h === c.y * T && p.x + p.w > c.x * T && p.x < (c.x + c.w) * T; }) ? 50 : Math.max(0, z.g[j] - 1)); if (UPL(s).some(i => s.P[i].g && near(s.P[i], q.end, 26, 4))) z.ok = 1; },
    dark(s, D, q, z) {
      if (z.cd) z.cd--; const h = z.by >= 0 ? s.P[z.by] : null;
      if (h && (h.dead || h.out || h.wait)) { z.by = -1; const c = z.last >= 0 ? q.lamps[z.last] : q.at; z.x = c.x * T + 8 + (z.last >= 0 ? 24 : 0); z.y = c.y * T - 8; z.f = q.fu || 720; }
      if (z.by >= 0) { z.x = A.cx(h); z.y = h.y + 8; z.f = Math.max(0, z.f - 1); } else { if (!z.cd) for (const i of UPL(s)) if (Math.abs(A.cx(s.P[i]) - z.x) < 18 && Math.abs(s.P[i].y + 18 - z.y) < 22) { z.by = i; break; } }
      q.lamps.forEach((c, j) => { if (Math.abs(z.x - c.x * T - 8) < 26 && Math.abs(z.y - c.y * T) < 60 && z.by >= 0) { if (!z.lit[j]) { z.lit[j] = 1; z.last = j; } z.f = q.fu || 720; } });
      const R = lamp(z); s.P.forEach((p, i) => { const x = A.cx(p), y = A.cy(p), safe = p.dead || p.out || p.wait || x < q.x0 * T || x > q.x1 * T || Math.hypot(x - z.x, y - z.y) < R || q.lamps.some((c, j) => z.lit[j] && Math.abs(x - c.x * T - 8) < 92); z.dk[i] = safe ? Math.max(0, z.dk[i] - 4) : z.dk[i] + 1; if (z.dk[i] > (q.dk || 130)) { z.dk[i] = 0; p.inv = 0; A.kill(s, D, i, 'dark'); } });
    },
    tied(s, D, q, z) {
      const l = LV(s), u = UPL(s); if (s.n === 1) return;
      if (!z.on) { if (u.length === l.length && l.length > 1 && u.every(i => s.P[i].x > (q.x0 - 1) * T && s.P[i].g)) { z.on = 1; z.tl = 0; } }
      else if (u.length < l.length) { z.on = 0; for (const i of u) if (A.cx(s.P[i]) < q.x1 * T) A.spawn(s, D, i); }
      else if (u.every(i => A.cx(s.P[i]) > q.x1 * T)) { z.on = 0; z.ok = 1; }
      if (z.ok) z.on = 0;
    },
    red(s, D, q, z) {
      const f = phase(s, q), dy = 0; z.c = z.c.map(v => Math.max(0, v - 1)); if (f.k !== 2 || f.t < 10) return dy;
      for (const i of UPL(s)) { const p = s.P[i], x = A.cx(p); if (x > q.x0 * T && x < q.x1 * T && (Math.abs(p.vx) > 0.4 || Math.abs(p.vy) > 0.7 || p.ds > 0)) { RM.back(s, D, i, z); } }
    },
    body(s, D, q, z) {
      const l = LV(s), u = UPL(s); if (l.length < 2) return;
      if (!z.on) { if (!z.ok && u.length === l.length && u.every(i => s.P[i].x > (q.x0 - 1) * T && s.P[i].g && s.P[i].ca < 0 && s.P[i].by < 0)) { z.on = 1; z.t = 0; z.ld = u.slice().sort((a, b) => s.P[b].lv - s.P[a].lv || a - b)[0]; for (const i of u) { A.release(s, s.P[i]); s.P[i].R.m = 0; if (i !== z.ld) s.P[i].md = z.ld; } s.P[z.ld].ld = 1; } return; }
      z.t++; const L = s.P[z.ld], end = L.dead || L.out || L.wait, fin = !end && A.cx(L) > q.x1 * T && L.g;
      if (end || fin) { z.on = 0; L.ld = 0; for (const i of l) if (i !== z.ld) { const p = s.P[i]; p.md = -1; if (end) A.spawn(s, D, i); else { p.x = L.x; p.y = L.y + L.h - p.h; p.vx = 0; p.vy = -2; p.g = 0; p.inv = 20; } } if (fin) z.ok = 1; }
    },
    boat(s, D, q, z) {
      const W = q.w * T, h = W / 2, ON = p => p.g && p.y + p.h <= F * T && p.x + p.w > z.x && p.x < z.x + W;
      if (z.sk) { if (++z.sk > 130) Object.assign(z, INIT.boat(q)); return; }
      const l = LV(s), u = UPL(s), on = u.filter(i => ON(s.P[i])), end = q.x1 * T - W;
      if (!z.on && !z.ok) { if (l.length && u.length === l.length && on.length === l.length) { z.on = 1; z.t = 0; } else { z.tl *= 0.9; return; } }
      if (z.ok) { z.tl *= 0.9; return; }
      z.t++; if (z.t % q.every === 60 && z.k < q.cargo.length * 3) { const c = q.cargo[z.k++ % q.cargo.length]; z.cg.push({ x: h + c * h * 0.8, y: -170, w: 1.5, l: 330 }); }
      z.cg = z.cg.filter(c => { if (c.y < 0) c.y = Math.min(0, c.y + 3); else { c.l--; c.x += z.tl * 0.5; } return c.l > 0 && c.x > -4 && c.x < W + 4; });
      let m = 0, w = 0; for (const i of on) { m += (A.cx(s.P[i]) - z.x - h) / h; w++; } for (const c of z.cg) if (c.y >= 0) { m += (c.x - h) / h * c.w; w += c.w; }
      const goal = w ? m / Math.max(s.n, 2) * 1.15 : 0; z.tv = (z.tv + (goal - z.tl) * 0.004) * 0.94; z.tl += z.tv;
      if (Math.abs(z.tl) > 0.86) z.over++; else z.over = Math.max(0, z.over - 2);
      if (z.over > 55) { z.sk = 1; return; }
      const x0 = Math.round(z.x); z.x = Math.min(end, z.x + q.sp * Math.max(0, 1 - Math.abs(z.tl) * 1.1)); const d = Math.round(z.x) - x0;
      for (const p of s.P) if (!p.dead && !p.out && ON(p)) { p.x += d; if (p.g) p.vx += z.tl * 0.07; }
      if (z.x >= end) { z.ok = 1; z.on = 0; }
    },
    wire(s, D, q, z) {
      const u = UPL(s), a = { x: q.a.x * T + 8, y: q.a.y * T + 8 }, zx = q.z.x * T + 8; let on = 0;
      for (const i of u) { const R = s.P[i].R; if (R.m === 2 && R.k === 1 && Math.abs(R.x - a.x) < 4 && Math.abs(R.y - a.y) < 4) on |= 1 << i; }
      for (let k = 0; k < 4; k++) for (const i of u) if (!(on >> i & 1)) for (const j of u) if (on >> j & 1) { const p = s.P[i], o = s.P[j]; if (p.R.m === 2 && p.R.k === 3 && p.R.i === j || o.R.m === 2 && o.R.k === 3 && o.R.i === i || Math.abs(A.cx(p) - A.cx(o)) < 22 && Math.abs(p.y - o.y) < 28) on |= 1 << i; }
      const lit = u.some(i => on >> i & 1 && Math.abs(A.cx(s.P[i]) - zx) < 18 && s.P[i].y + s.P[i].h > 14 * T); z.on = on; z.li = lit ? 1 : 0; if (z.ok) return;
      z.c = lit ? z.c + 1 : Math.max(0, z.c - 1); if (z.c >= q.hold) z.ok = 1;
    },
    mirror(s, D, q, z) {
      z.cd = z.cd.map(v => Math.max(0, v - 1)); const pl = q.mi.find(m => m.pl); z.pl = pl && UPL(s).some(i => s.P[i].g && near(s.P[i], pl.pl, 22, 5)) ? 1 : 0; if (z.ok) return;
      z.h = q.tg.map(() => 0); for (const e of q.em) for (const t of trace(D, null, q, z, e).hit) z.h[t] = 1;
      z.c = z.h.every(Boolean) ? z.c + 1 : 0; if (z.c > 24) z.ok = 1;
    },
    tetra(s, D, q, z) {
      if (z.fl) z.fl--; if (!z.on) { if (UPL(s).some(i => s.P[i].x > (q.cl - 1) * T)) z.on = 1; return; } if (z.ok) return;
      const dn = c => UPL(s).some(i => s.P[i].g && near(s.P[i], { x: c, y: F }, 20, 4)), l = dn(q.cl), r = dn(q.cr), again = () => Object.assign(z, INIT.tetra(q), { on: 1, fl: 60 }); z.l = l ? 1 : 0; z.rr = r ? 1 : 0;
      if (z.p < q.pcs.length) {
        if (z.mv) z.mv--; if (l !== r && !z.mv) { const d = l ? -1 : 1; if (free(q, z, d, 0)) z.x += d; z.mv = z.hd === d ? 9 : 24; z.hd = d; } if (l === r) { z.hd = 0; z.mv = 0; }
        if (++z.t >= (l && r ? 4 : q.fall)) {
          z.t = 0; if (free(q, z, 0, -1)) z.y--; else {
            const c = cells(q, z); let top = 0; for (const [a, b] of c) { if (b < 14) z.g[b] |= 1 << a; top = Math.max(top, b); }
            for (const i of UPL(s)) { const p = s.P[i]; if (c.some(([a, b]) => A.over({ x: p.x + 2, y: p.y + 3, w: p.w - 4, h: p.h - 4 }, { x: (q.x + a) * T, y: (F - 1 - b) * T, w: T, h: T }))) { p.inv = 0; A.kill(s, D, i, 'crush'); } }
            z.p++; z.x = 3; z.y = 13; z.lk = s.t; if (top >= 11 || !free(q, z, 0, 0)) { again(); return; }
          }
        }
      } else if (++z.wt > 1500) { again(); return; }
      const l2 = LV(s); if (l2.length && UPL(s).length === l2.length && l2.every(i => A.cx(s.P[i]) > (q.x + q.w) * T)) z.ok = 1;
    },
    echo(s, D, q, z) {
      const u = UPL(s);
      if (z.who >= 0) { const p = s.P[z.who]; if (p.dead || p.out || p.wait) { z.who = -1; z.path = []; } else { if (z.t % 8 === 0) z.path.push(Math.round(p.x), Math.round(p.y)); if (--z.t <= 0) { p.x = q.booth.x * T; p.y = q.booth.y * T - p.h; p.vx = p.vy = 0; p.R.m = 0; z.who = -1; z.gt = 0; z.wr = s.t; } } }
      else if (z.path.length) z.gt = (z.gt + 1) % q.len;
      const g = ghost(q, z), dn = q.pads.map(c => u.some(i => s.P[i].g && near(s.P[i], c, 20, 4)) || g && Math.abs(g.x + 8 - c.x * T - 8) < 20 && Math.abs(g.y + 26 - c.y * T) < 6); z.dn = dn.map(v => v ? 1 : 0);
      z.need = Math.min(q.pads.length, LV(s).length + 1); z.n = z.dn.reduce((a, b) => a + b, 0); if (z.n >= z.need && z.who < 0) z.ok = 1;
    },
    worlds(s, D, q, z) { if (z.f) z.f--; if (z.cd) z.cd--; if (q.solo) { const p = s.P[0]; if (!p.dead && A.cx(p) > q.x0 * T && A.cx(p) < q.x1 * T && z.g && !p.g && p.vy < -2) { z.w ^= 1; z.f = 20; } z.g = p.g; } },
    mag(s, D, q, z) {
      if (z.f) z.f--; const u = UPL(s);
      for (const i of u) {
        const p = s.P[i], x = A.cx(p), P = z.po[i]; if (x < q.x0 * T || x > q.x1 * T || p.by >= 0 || p.am) continue;
        for (const b of q.bars) { const d = p.y - (b.y + 1) * T; if (x < b.x * T - 6 || x > (b.x + b.w) * T + 6 || d < -2 || d > 100) continue; if (b.p !== P) { p.vy = Math.max(-4.4, p.vy - 0.47); if (p.vy < 0) { p.g = 0; p.bn = 1; } p.co = 0; } else p.vy += 0.1; }
        if (s.n > 1) for (const j of u) if (j !== i) { const o = s.P[j], dx = x - A.cx(o); if (Math.abs(dx) < 34 && Math.abs(p.y - o.y) < 30 && dx) p.vx += (z.po[j] === P ? 0.16 : -0.05) * Math.sign(dx); }
      }
    },
    ball(s, D, q, z) {
      if (z.cd > 0) z.cd--; if (z.pop) { if (++z.pop > 50) Object.assign(z, INIT.ball(q)); return; } if (z.ok) return;
      if (z.on) { z.vy = Math.min(3.2, z.vy + 0.075); z.vx *= 0.995; }
      const nx = z.x + z.vx, ny = z.y + z.vy, S = (a, b) => A.SOLID[A.tile(D, Math.floor(a / T), Math.floor(b / T))];
      if (S(nx + Math.sign(z.vx) * 12, z.y) || nx < (q.x0 + 1) * T || nx > q.x1 * T - 14) z.vx *= -0.7; else z.x = nx;
      if (z.vy < 0 && S(z.x, ny - 12)) z.vy = 0; else z.y = ny;
      if (z.on && z.vy > 0 && (S(z.x, z.y + 11) || z.y > (F + 3) * T)) { z.pop = 1; return; }
      if (z.cd <= 0) for (const i of UPL(s)) { const p = s.P[i], dx = z.x - A.cx(p); if (Math.abs(dx) < 21 && z.y > p.y - 13 && z.y < p.y + 16) { z.on = 1; z.vy = -3.7 + Math.min(0, p.vy) * 0.12; z.vx = Math.max(-2.3, Math.min(2.3, dx * 0.045 + p.vx * 0.62)); z.cd = 12; if (q.al && s.n > 1 && z.lt === i && z.tch) { z.pop = 1; z.tw = s.t; break; } z.lt = i; z.tch |= 1 << i; z.hb = s.t; break; } }
      if (Math.hypot(z.x - q.goal.x * T - 8, z.y - q.goal.y * T) < 27) { if (LV(s).every(i => z.tch >> i & 1)) z.ok = 1; else { z.vx = -1.6; z.vy = -2.6; z.no = s.t; } }
    },
    chase(s, D, q, z) {
      const l = LV(s), u = UPL(s); if (z.ok) return;
      if (!z.on) { if (l.length && u.length === l.length && u.every(i => A.cx(s.P[i]) > q.x0 * T)) z.on = 1; return; }
      if (!u.length) { Object.assign(z, INIT.chase(q)); s.S = s.S.map(() => 0); return; }
      z.x += q.sp * (1 + Math.min(0.5, Math.max(0, (Math.min(...u.map(i => s.P[i].x)) - z.x - 260) / 300)));
      for (const i of u) if (A.cx(s.P[i]) < z.x) { s.P[i].inv = 0; A.kill(s, D, i, 'storm'); }
      if (u.length === l.length && u.every(i => A.cx(s.P[i]) > q.x1 * T)) { z.ok = 1; z.on = 0; }
    },
    heist(s, D, q, z) {
      const u = UPL(s), dy = A.solids(s, D); if (z.al) z.al--; if (z.ok) return;
      z.k = z.k.map((v, j) => { if (v === -2) return v; if (v >= 0) { const p = s.P[v]; if (p.dead || p.out || p.wait) return -1; return near(p, q.vault, 26, 10) ? -2 : v; } const c = q.keys[j], i = u.find(i => Math.abs(A.cx(s.P[i]) - c.x * T - 8) < 16 && Math.abs(A.cy(s.P[i]) - c.y * T - 8) < 20); return i === undefined ? -1 : i; });
      if (z.k.every(v => v === -2)) { z.ok = 1; return; }
      const seen = [0, 0, 0, 0], caught = i => { z.al = 60; z.who = i; z.k = z.k.map(v => v === i ? -1 : v); A.spawn(s, D, i); };
      z.g.forEach((g, j) => {
        const c = q.gd[j], y = c.y * T; if (g.st) { g.st--; return; } g.x += g.d * q.v; if (g.x > c.x1 * T - 8) g.d = -1; if (g.x < c.x0 * T + 8) g.d = 1;
        for (const i of UPL(s)) { const p = s.P[i], dx = A.cx(p) - g.x, f = p.y + p.h; if (Math.abs(dx) < 15 && f > y - 28 && f < y - 8 && p.vy > 0.5) { g.st = 260; p.vy = -4.6; p.bn = 1; return; } if (p.inv <= 0 && !(p.ds > 0) && dx * g.d > -6 && dx * g.d < 88 && Math.abs(f - y) < 30 && sees(s, D, g.x, y - 18, p, dy)) seen[i] = 1; }
      });
      q.cam.forEach(c => { const a = look(s, c), x = c.x * T + 8, y = c.y * T + 8; for (const i of UPL(s)) { const p = s.P[i], dx = A.cx(p) - x, d2 = A.cy(p) - y, L = Math.hypot(dx, d2); if (p.inv <= 0 && L < 122 && Math.abs(Math.atan2(dx, d2) - a) < 0.2 && sees(s, D, x, y + 4, p, dy)) seen[i] = 1; } }); z.se = z.se.map((v, i) => seen[i] ? v + 1 : Math.max(0, v - 2)); z.se.forEach((v, i) => { if (v > 15) { z.se[i] = 0; caught(i); } });
    },
    kitchen(s, D, q, z) {
      if (z.w) z.w--; if (z.ok) return; if (z.k && --z.tm <= 0) { z.k = 0; z.w = 50; }
      const u = UPL(s), give = id => { if (id === q.order[z.k]) { if (!z.k) z.tm = q.tm; z.k++; z.gd = s.t; if (z.k >= q.order.length) z.ok = 1; } else { z.k = Math.max(0, z.k - 1); z.w = 50; } };
      s.P.forEach((p, i) => { if (z.h[i] < 0) return; if (p.dead || p.out || p.wait) { z.h[i] = -1; return; } if (Math.abs(A.cx(p) - q.wall * T - 8) < 12) { z.f.push({ id: z.h[i], x: A.cx(p), y: p.y, vx: 0, vy: 0, o: i, t: 0, b: 0, sp: 1 }); z.h[i] = -1; return; } if (near(p, q.pan, 22)) { give(z.h[i]); z.h[i] = -1; } });
      z.f = z.f.filter(f => {
        if (f.sp) return ++f.sp < 30; f.t++;
        if (f.b) { if (++f.b > 420) { f.sp = 1; return true; } f.x += 0.35; if (f.x > q.belt.x1 * T - 6) f.x = q.belt.x1 * T - 6; }
        else for (let k = 0; k < 3; k++) { f.vy = Math.min(7, f.vy + 0.055); f.x += f.vx / 3; f.y += f.vy / 3; const S = A.SOLID[A.tile(D, Math.floor(f.x / T), Math.floor(f.y / T))]; if (S) { if (f.vy > 0 && f.x > q.belt.x0 * T && f.x < q.belt.x1 * T && f.y > (F - 1) * T) { f.b = 1; f.y = F * T - 5; f.vx = 0; break; } f.sp = 1; return true; } }
        if (Math.abs(f.x - q.pan.x * T - 8) < 16 && f.y > (F - 2) * T && !f.b) { give(f.id); return false; }
        for (const i of u) { const p = s.P[i]; if (z.h[i] < 0 && !(f.o === i && f.t < 16) && Math.abs(f.x - A.cx(p)) < 14 && f.y > p.y - 8 && f.y < p.y + p.h + 2) { z.h[i] = f.id; p.st.catch += f.b ? 0 : 1; return false; } }
        return f.y < ROWS * T;
      });
    }
  };
  Object.assign(TICK, RM.TICK);
  const lamp = z => 74 + 70 * z.f / 720;
  const look = (s, c) => Math.sin((s.t % c.per) / c.per * Math.PI * 2) * 0.9;
  const phase = (s, q) => { const P = q.g + q.r, t = s.t % P, w = q.wn || 45; return t < q.g - w ? { k: 0, t } : t < q.g ? { k: 1, t: t - q.g + w } : { k: 2, t: t - q.g }; };
  const ghost = (q, z) => { if (!z.path.length || z.who >= 0) return null; const k = Math.min(z.path.length / 2 - 1, Math.floor(z.gt / 8)), n = Math.min(z.path.length / 2 - 1, k + 1), u = z.gt % 8 / 8; return { x: z.path[k * 2] + (z.path[n * 2] - z.path[k * 2]) * u, y: z.path[k * 2 + 1] + (z.path[n * 2 + 1] - z.path[k * 2 + 1]) * u }; };

  const rd = v => Math.round(v * 256) / 256;
  function half(s, D) { const c = D.secs[s.cp]; if (!c || !c.parts || s.mid && s.mid.cp === s.cp) return; const x = c.parts[1].x, l = LV(s); if (l.length && l.every(i => !s.P[i].dead && s.P[i].g && A.cx(s.P[i]) > (x + 1) * T)) s.mid = { cp: s.cp, x, t: s.t }; }
  function tick(s, D) { half(s, D); D.puz.forEach((q, i) => { if (!act(s, D, q)) return; const z = s.pz[i]; RM.pre(s, D, q, z); TICK[q.t](s, D, q, z); RM.round(q, z); if (q.t === 'boat') { z.x = rd(z.x); z.tl = Math.round(z.tl * 4096) / 4096; z.tv = Math.round(z.tv * 65536) / 65536; for (const c of z.cg) c.x = rd(c.x); } if (q.t === 'ball') for (const k of ['x', 'y', 'vx', 'vy']) z[k] = rd(z[k]); if (q.t === 'chase') z.x = rd(z.x); if (q.t === 'heist') for (const g of z.g) g.x = rd(g.x); if (q.t === 'kitchen') for (const f of z.f) for (const k of ['x', 'y', 'vx', 'vy']) f[k] = rd(f[k]); }); }
  function follow(s) { s.P.forEach(p => { if (p.md < 0) return; const L = s.P[p.md]; p.x = L.x; p.y = L.y + L.h - p.h; p.vx = L.vx; p.vy = L.vy; p.g = L.g; p.f = L.f; p.R.m = 0; }); }
  function place(s, D, i) {
    let o = s.mid && s.mid.cp === s.cp && !(s.bo && s.bo.st === 3) ? { x: (s.mid.x + 1) * T + i * 18, y: F * T - A.PH, m: 1 } : null; D.puz.forEach((q, k) => {
      if (o && !o.m || s.cp !== q.cp) return; const z = s.pz && s.pz[k]; if (!z) return; if (z.sp && !z.ok) o = { x: z.sp[0] + Math.max(0, i) * 16, y: z.sp[1] - A.PH };
      if (q.t === 'boat' && (z.on || z.ok && !o) && !z.sk) o = { x: z.x + q.w * T / 2 - 8 + (i - 1.5) * 10, y: F * T - A.PH };
      if (q.t === 'dark' && !z.ok && z.by >= 0 && z.by !== i && s.P[z.by].g && !s.P[z.by].dead && A.cx(s.P[z.by]) > (q.x0 + 4) * T) { const h = s.P[z.by]; o = { x: h.x, y: h.y + h.h - A.PH }; }
      if (q.t === 'dark' && z.last >= 0 && !o) { const c = q.lamps[z.last]; o = { x: (c.x - 1) * T + i * 12, y: c.y * T - A.PH }; }
      if (q.t === 'chase' && z.on && !z.ok) { const u = UPL(s).filter(j => j !== i).sort((a, b) => s.P[b].x - s.P[a].x)[0]; if (u !== undefined) o = { x: s.P[u].x, y: s.P[u].y + s.P[u].h - A.PH }; }
      if (q.t === 'tetra' && z.ok && !o) o = { x: (q.x + q.w + 1) * T + i * 8, y: (F - q.h) * T - A.PH };
    });
    return o;
  }
  return { bind, RM, SEC, ROOM, FOOD, SHOW, fresh, solids, tick, targets, tip, struck, use, blend, links, follow, place, roles, reading, reader, near, act, trace, lamp, look, phase, ghost, cells, LV, UPL, role, water, gate };
});
