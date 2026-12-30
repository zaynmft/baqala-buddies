(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./puzzles.js'));
  else root.Levels = make(root.Puz);
})(typeof self !== 'undefined' ? self : this, function (Puz) {
  const F = 20, ROWS = 30;

  function builder() {
    const d = {
      tiles: new Map(), hooks: [], doors: [], plates: [], freezes: [], crumbles: [], ices: [], rails: [], cords: [], crates: [],
      vends: [], cps: [], coins: [], waters: [], jets: [], lavas: [], signs: [], secs: [], pads: [], winds: [], portals: [], lasers: [], grp: 0, levers: [], blocks: [], frags: [], scales: [], foes: [], puz: [],
      boss: null, exit: null, W: 0
    };
    const set = (x, y, c) => d.tiles.set(x + ',' + y, c);
    return {
      d,
      fill(x, y, w, h, c = 1) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c); },
      ground(x, w, c = 1, y = F) { for (let i = x; i < x + w; i++) for (let j = y; j < ROWS; j++) set(i, j, j === y ? c : 1); },
      hook(x, y, c = 4) { set(x, y, c); d.hooks.push({ x, y, c }); },
      add(k, o) { d[k].push(o); return d[k].length - 1; }
    };
  }

  const water = (b, x, w, y = F + 2) => { b.add('waters', { x, w, y }); b.fill(x, ROWS - 1, w, 1); };

  const SEC = {
    flat(b, x, o) { b.ground(x, o.w, o.ice ? 2 : 1); return o.w; },

    swing(b, x, o) {
      const L = 8, g = o.ice ? 2 : 1;
      b.ground(x, L, g); b.ground(x + L + o.gap, 3, g); water(b, x + L, o.gap);
      for (const h of o.hooks) o.crumble ? b.add('crumbles', { x: x + L + h[0], y: h[1] }) : b.hook(x + L + h[0], h[1]);
      for (const p of o.pillars || []) { b.fill(x + L + p[0], p[1], 1, ROWS - p[1]); b.fill(x + L + p[0], p[1] - 1, 1, 1, 3); }
      for (const p of o.hang || []) { b.fill(x + L + p[0], 0, 1, p[1]); b.fill(x + L + p[0], p[1], 1, 1, 10); }
      return L + o.gap + 3;
    },

    leap(b, x, o) {
      const L = 9, n = o.hooks.length, end = o.hooks[n - 1][0] + (o.tail || 6), g = o.ice ? 2 : 1;
      b.ground(x, L, g); b.ground(x + L + end, 4, g); water(b, x + L, end, F + 3);
      b.add('vends', { x: x + 4, y: F });
      o.hooks.forEach(h => b.hook(x + L + h[0], h[1], 5 + h[2]));
      return L + end + 4;
    },

    wall(b, x, o) {
      const L = 11, g = o.ice ? 2 : 1;
      b.ground(x, L, g);
      b.ground(x + L, 5, g, F - o.h);
      b.ground(x + L + 5, 5, g);
      b.add('vends', { x: x + 4, y: F });
      if (o.grip) b.hook(x + L - 3, F - o.grip, 5 + 2);
      return L + 10;
    },

    split(b, x, o) {
      const n = o.n, up = 13, L = 9, st = 11, w = L + n * st + 4;
      b.ground(x, w);
      b.fill(x + L, up, n * st, 1);
      b.fill(x + L, 0, n * st, up - 5);
      b.hook(x + L - 4, 10);
      for (let k = 0; k < n; k++) {
        const s = x + L + k * st;
        const lp = b.add('plates', { x: s + 1, y: F, w: 2 });
        const upd = s + 4, ul = b.add('plates', { x: s + 6, y: up, w: 2 });
        b.fill(upd, up - 5, 1, 1); b.add('doors', { x: upd, y: up - 4, w: 1, h: 4, src: ['P' + lp] });
        b.fill(s + 8, up + 1, 1, 2); b.add('doors', { x: s + 8, y: up + 3, w: 1, h: 4, src: ['P' + ul] });
        if (o.jets) {
          b.add('jets', { x: s + 5, y: F, h: 5, per: 130, on: 55, ph: k * 40 });
          if (o.jets > 1) b.add('jets', { x: s + 9, y: up, h: 4, per: 120, on: 50, ph: 30 + k * 30 });
        }
      }
      return w;
    },

    freeze(b, x, o) {
      const L = 8, A = o.a, I = 6, B2 = o.b, w = L + A + I + B2 + 7;
      b.ground(x, L); b.ground(x + L + A, I); b.ground(x + L + A + I + B2, 7);
      water(b, x + L, A, F + 1); water(b, x + L + A + I, B2, F + 1);
      const p0 = b.add('plates', { x: x + 5, y: F, w: 2 });
      const p1 = b.add('plates', { x: x + L + A + 2, y: F, w: 2 });
      const p2 = b.add('plates', { x: x + L + A + I + B2 + 2, y: F, w: 2 });
      b.add('freezes', { x: x + L, y: F, w: A, src: ['P' + p0, 'P' + p1], hold: o.hold });
      b.add('freezes', { x: x + L + A + I, y: F, w: B2, src: ['P' + p1, 'P' + p2], hold: o.hold });
      for (const j of o.jets || []) b.add('jets', { x: x + L + j[0], y: F, h: 5, per: 120, on: 50, ph: j[1] });
      return w;
    },

    crate(b, x, o) {
      const L = 8, G = o.gap;
      b.ground(x, L); b.ground(x + L, 3); water(b, x + L + 3, G, F + 3);
      b.ground(x + L + 3 + G, 20);
      b.add('vends', { x: x + 4, y: F });
      const c = x + L + 3 + G;
      b.fill(c + 2, 14, 4, 1); b.add('crates', { x: c + 3, y: 14 });
      b.hook(x + L + 3 + Math.floor(G / 2), 12);
      const p = b.add('plates', { x: c + 9, y: F, w: 2 });
      b.fill(c + 15, 0, 1, 16); b.add('doors', { x: c + 15, y: 16, w: 1, h: 4, src: ['P' + p] });
      b.fill(c + 1, 10, 1, 4);
      return L + 3 + G + 20;
    },

    melt(b, x, o) {
      const w = 34;
      b.ground(x, w);
      b.add('vends', { x: x + 4, y: F });
      b.fill(x + 10, 0, 1, 15); b.fill(x + 11, 0, 5, 12); b.fill(x + 16, 0, 1, 16);
      b.add('ices', { x: x + 10, y: 15, w: 1, h: 5, net: o.net });
      const p = b.add('plates', { x: x + 14, y: F, w: 1 });
      b.add('ices', { x: x + 14, y: F - 1, w: 1, h: 1, net: o.net });
      b.add('crates', { x: x + 14, y: F - 1 });
      b.add('doors', { x: x + 16, y: 16, w: 1, h: 4, src: ['P' + p] });
      b.fill(x + 24, 0, 1, 15); b.add('ices', { x: x + 24, y: 15, w: 1, h: 5, net: o.net });
      b.add('jets', { x: x + 20, y: F, h: 5, per: 110, on: 50, ph: 0 });
      b.add('jets', { x: x + 28, y: F, h: 5, per: 110, on: 50, ph: 55 });
      return w;
    },

    rail(b, x, o) {
      const L = 8;
      b.ground(x, L); b.ground(x + L + o.gap, 4); water(b, x + L, o.gap);
      b.add('rails', { x0: x + L + 1, y0: o.y, x1: x + L + o.gap - 3, y1: o.y1 === undefined ? o.y : o.y1, sp: o.sp });
      for (const p of o.pillars || []) { b.fill(x + L + p[0], p[1], 1, ROWS - p[1]); b.fill(x + L + p[0], p[1] - 1, 1, 1, 3); }
      return L + o.gap + 4;
    },

    glide(b, x, o) {
      const L = 12;
      b.ground(x, L); b.add('vends', { x: x + 4, y: F });
      b.fill(x + 9, o.top, 7, 1); b.fill(x + 8, 14, 3, 1, 9);
      b.hook(x + 6, 12); b.hook(x + 7, o.top - 3);
      b.ground(x + 16 + o.gap, 5); water(b, x + L, o.gap + 4);
      for (const j of o.jets || []) { b.fill(x + 16 + j[0], F + 1, 1, 9); b.add('jets', { x: x + 16 + j[0], y: F + 1, h: j[1], per: 100, on: 45, ph: j[2] }); }
      return 16 + o.gap + 5;
    },

    cord(b, x, o) {
      const w = 30;
      b.ground(x, 8); water(b, x + 8, 7); b.ground(x + 15, 15);
      const c0 = b.add('cords', { x: x + 9, y: 13 }), c1 = b.add('cords', { x: x + 23, y: 12 });
      b.hook(x + 13, 12);
      b.fill(x + 18, 0, 1, 16); b.add('doors', { x: x + 18, y: 16, w: 1, h: 4, src: ['K' + c0, 'K' + c1] });
      if (o.jets) b.add('jets', { x: x + 20, y: F, h: 5, per: 120, on: 55, ph: 0 });
      return w;
    },

    shaft(b, x, o) {
      const W = 14, w = 8 + W + 12;
      b.ground(x, 8); b.ground(x + 8, W); b.ground(x + 8 + W, 12);
      b.fill(x + 8, 0, 1, 15); b.fill(x + 8 + W, 4, 1, 16); b.fill(x + 9 + W, 4, 3, 1);
      const bx = x + 9;
      b.fill(bx, 16, 4, 1, 9); b.fill(bx + 9, 13, 4, 1, 9);
      b.hook(bx + 6, 11);
      b.fill(bx, 9, 5, 1); b.fill(bx + 8, 9, 5, 1);
      const c0 = b.add('cords', { x: bx + 10, y: 10 + 0 }), c1 = b.add('cords', { x: bx + 12, y: 6 });
      b.add('doors', { x: bx + 5, y: 9, w: 3, h: 1, src: ['K' + c0, 'K' + c1] });
      b.hook(bx + 6, 5); b.hook(bx + 10, 1);
      b.add('lavas', { x0: x + 9, x1: x + 8 + W, trig: x + 12, y0: 26, y1: 5, sp: o.sp, cp: b.d.cps.length - 1 });
      return w;
    },

    den(b, x, o) {
      const w = o.w || 32, g = b.d.grp++;
      b.ground(x, w); b.fill(x + w - 5, 0, 1, 16);
      b.add('doors', { x: x + w - 5, y: 16, w: 1, h: 4, src: ['E' + g], foe: 1 });
      for (const p of o.planks || []) b.fill(x + p[0], p[1], p[2], 1, 9);
      for (const f of o.foes) b.add('foes', { k: f[0], x: x + f[1], y: f[2] || F, x0: x + 8, x1: x + w - 6, g });
      return w;
    },

    weigh(b, x, o) {
      const w = 32;
      b.ground(x, 19); b.ground(x + 19, 3, 1, F + 2); b.ground(x + 22, w - 22);
      b.fill(x + 13, 13, 2, 7); b.hook(x + 9, 10);
      b.add('foes', { k: o.k || 0, x: x + 9, y: F, x0: x + 7, x1: x + 12, re: 150 });
      const p = b.add('plates', { x: x + 19, y: F + 2, w: 3 });
      b.fill(x + 26, 0, 1, 16); b.add('doors', { x: x + 26, y: 16, w: 1, h: 4, src: ['P' + p] });
      if (o.jet) b.add('jets', { x: x + 24, y: F, h: 5, per: 120, on: 50, ph: 0 });
      return w;
    },

    hop(b, x, o) {
      const L = 8, gap = 2 + (o.n - 1) * 5 + 5;
      b.ground(x, L); b.ground(x + L + gap, 4); water(b, x + L, gap, F + 3);
      for (let k = 0; k < o.n; k++) { const q = x + L + 2 + k * 5; b.add('foes', { k: 2, x: q, y: o.ys ? o.ys[k % o.ys.length] : 19, x0: q, x1: q, re: 150 }); }
      for (const p of o.hang || []) { b.fill(x + L + p[0], 0, 1, p[1]); b.fill(x + L + p[0], p[1], 1, 1, 10); }
      return L + gap + 4;
    },

    laser(b, x, o) {
      const len = o.n * 9 + 2, w = 8 + len + (o.pit ? 13 : 5);
      b.ground(x, w); b.fill(x + 8, 0, len, 14);
      b.add('foes', { k: o.k || 0, x: x + 9, y: F, x0: x + 7, x1: x + 12, re: 150 });
      for (let k = 0; k < o.n; k++) {
        b.add('lasers', { x: x + 13 + k * 9, y: 14, dx: 0, dy: 1 });
        if (o.gates) { b.add('levers', { x: x + 16 + k * 9, y: F - 1 }); b.add('blocks', { x: x + 18 + k * 9, y: 14, w: 1, h: 6, c: k % 2 }); }
      }
      if (o.pit) {
        const q = x + 8 + len;
        b.fill(q + 2, F, 3, 2, 0);
        const p = b.add('plates', { x: q + 2, y: F + 2, w: 3 });
        b.fill(q + 8, 0, 1, 16); b.add('doors', { x: q + 8, y: 16, w: 1, h: 4, src: ['P' + p] });
      }
      return w;
    },

    flip(b, x, o) {
      const L = 9, g = o.n * 4;
      b.ground(x, L); b.ground(x + L + g, 6); water(b, x + L, g, F + 3);
      b.add('levers', { x: x + 6, y: F - 1 }); b.add('levers', { x: x + L + g + 2, y: F - 1 });
      for (let k = 0; k < o.n; k++) {
        b.add('blocks', { x: x + L + k * 4, y: F, w: 3, h: 1, c: k % 2 });
        b.add('levers', { x: x + L + k * 4 + 2, y: 14, solo: 1 });
      }
      for (const j of o.jets || []) { b.fill(x + L + j[0], F + 1, 1, 9); b.add('jets', { x: x + L + j[0], y: F + 1, h: 5, per: 110, on: 40, ph: j[1] }); }
      return L + g + 6;
    },

    portal(b, x, o) {
      const g = o.gap, t = o.top || 7;
      b.ground(x, 20); b.ground(x + 21 + g, 6); water(b, x + 21, g);
      b.fill(x + 9, t, 7, 1); b.fill(x + 8, 14, 3, 1, 9); b.hook(x + 6, 12); b.hook(x + 7, t - 3);
      b.fill(x + 20, 0, 1, 30);
      b.add('portals', { a: { x: x + 18, y: F, nx: 0, ny: -1 }, b: { x: x + 20, y: 9, nx: 1, ny: 0 } });
      if (o.beam) {
        const p = b.add('plates', { x: x + 3, y: F, w: 2 }), q = b.add('plates', { x: x + 22 + g, y: F, w: 2 });
        for (const z of o.beam) b.add('lasers', { x: x + 21 + z, y: 0, dx: 0, dy: 1, src: ['P' + p, 'P' + q] });
      }
      return 21 + g + 6;
    },

    fan(b, x, o) {
      const n = o.n || 1, e = x + 20, g = n * 6 + 3;
      b.ground(x, 12); b.fill(x + 12, 8, 8, 1); b.fill(x + 12, 9, 2, 21); b.fill(x + 14, 9, 6, 21);
      const p = b.add('plates', { x: x + 3, y: F, w: 2 }), q = b.add('plates', { x: x + 15, y: 8, w: 2, latch: 1 });
      b.add('winds', { x: x + 8, y: 5, w: 4, h: 15, ay: -0.55, src: ['P' + p, 'P' + q] });
      water(b, e, g); b.ground(e + g, 5);
      for (let k = 0; k < n; k++) b.add('winds', { x: e + 3 + k * 6, y: 7, w: 3, h: 15, ay: -0.66 });
      if (o.spike) b.fill(x + 8, 0, 4, 2, 1), b.fill(x + 8, 2, 4, 1, 10);
      return 20 + g + 5;
    },

    scale(b, x, o) {
      const w = 30;
      b.ground(x, 8); b.ground(x + 11, 3); b.ground(x + 17, w - 17);
      water(b, x + 8, 3, F + 4); water(b, x + 14, 3, F + 4);
      b.add('crates', { x: x + 4, y: F });
      b.add('scales', { xa: x + 8, xb: x + 14, w: 3, y: F, up: 96, down: 30 });
      b.fill(x + 17, 14, 7, 2); b.fill(x + 17, 16, 1, 0);
      const p = b.add('plates', { x: x + 20, y: 14, w: 2 });
      b.add('doors', { x: x + 18, y: 16, w: 1, h: 4, src: ['P' + p] });
      if (o.jet) b.add('jets', { x: x + 22, y: F, h: 4, per: 110, on: 45, ph: 0 });
      return w;
    },

    run(b, x, o) {
      const L = 8, g = o.n * 5 + 2;
      b.ground(x, L); b.ground(x + L + g, 4); water(b, x + L, g, F + 3);
      for (let k = 0; k < o.n; k++) b.add('frags', { x: x + L + 2 + k * 5, y: F - (o.up ? (k % 2) : 0), w: 3 });
      for (const j of o.jets || []) { b.fill(x + L + j[0], F + 1, 1, 9); b.add('jets', { x: x + L + j[0], y: F + 1, h: 6, per: 120, on: 40, ph: j[1] }); }
      return L + g + 4;
    },

    lure(b, x, o) {
      const w = 34;
      b.ground(x, w);
      b.fill(x + 26, 0, 1, 15); const c = b.add('ices', { x: x + 26, y: 15, w: 1, h: 5, crack: 1 });
      b.add('foes', { k: 4, x: x + 14, y: F, x0: x + 12, x1: x + 18, re: 200, till: c });
      b.fill(x + 19, 16, 4, 1, 9);
      if (o.spiky) b.add('foes', { k: 3, x: x + 30, y: F, x0: x + 28, x1: x + 33, re: 400 });
      return w;
    },

    vault(b, x, o) {
      const n = o.n, up = 13, L = 9, st = 11, w = L + n * st + 4;
      b.ground(x, w); b.fill(x + L, up, n * st, 1); b.fill(x + L, 0, n * st, up - 5); b.hook(x + L - 4, 10);
      for (let k = 0; k < n; k++) {
        const s = x + L + k * st, p = b.add('plates', { x: s + 1, y: F, w: 2 });
        b.add('lasers', { x: s + 4, y: up - 5, dx: 0, dy: 1, src: ['P' + p] });
        b.add('levers', { x: s + 7, y: up - 1 });
        b.add('blocks', { x: s + 8, y: up + 1, w: 1, h: 6, c: k % 2 });
        if (o.jets) b.add('jets', { x: s + 5, y: F, h: 5, per: 130, on: 50, ph: k * 40 });
      }
      return w;
    },

    post(b, x, o) {
      const w = 32;
      b.ground(x, w);
      b.add('foes', { k: o.k || 3, x: x + 9, y: F, x0: x + 7, x1: x + 11, re: 150 });
      b.fill(x + 17, 5, 8, 7); b.fill(x + 18, 6, 6, 5, 0);
      b.add('portals', { a: { x: x + 13, y: F, nx: 0, ny: -1 }, b: { x: x + 17, y: 7, nx: 1, ny: 0 } });
      const p = b.add('plates', { x: x + 18, y: 11, w: 6 });
      b.fill(x + 26, 0, 1, 16); b.add('doors', { x: x + 26, y: 16, w: 1, h: 4, src: ['P' + p] });
      if (o.jet) b.add('jets', { x: x + 22, y: F, h: 5, per: 110, on: 50, ph: 0 });
      return w;
    },

    ride(b, x, o) {
      let q = x + 18; const wl = [];
      b.ground(x, 18);
      for (const g of o.course) {
        water(b, q, g[0], F + 3); q += g[0]; b.ground(q, g[1]);
        if (g[2] === 'c') { const X = q + g[1] - 4; b.fill(X, 0, 1, 15); b.add('ices', { x: X, y: 15, w: 1, h: 5, crack: 1 }); }
        if (g[2] === 'm') wl.push([q + 4, q + g[1] - 1]);
        if (g[2] === 'h') b.fill(q + 7, F - 2, 1, 2);
        if (g[2] === 'j') b.add('jets', { x: q + 8, y: F, h: 3, per: 110, on: 44, ph: g[3] || 0 });
        q += g[1];
      }
      b.ground(q, 6);
      for (const [k, gx] of [8, 12].entries()) b.add('foes', { k: 5, x: x + gx, y: F, x0: x + 6, x1: x + 16, lim0: x + 4, lim1: q + 2, re: 40, sd: k });
      for (const [a, z] of wl) b.add('foes', { k: o.k || 0, x: a, y: F, x0: a - 2, x1: z, re: 420 });
      return q + 6 - x;
    },

    boss(b, x, o) {
      const w = 46, A = x + 10;
      b.ground(x, 10); b.ground(A, 30);
      b.fill(A - 1, 0, 1, 16); b.add('doors', { x: A - 1, y: 16, w: 1, h: 4, src: [], entry: true });
      b.fill(A + 2, 14, 5, 1, 9); b.fill(A + 23, 14, 5, 1, 9); b.fill(A + 11, 11, 8, 1, 9);
      b.hook(A + 9, 13); b.hook(A + 20, 13); b.add('vends', { x: A + 5, y: F });
      const c = [[4, 10], [25, 10], [2, 9], [27, 9], [7, 8], [22, 8]].map(q => b.add('cords', { x: A + q[0], y: q[1] }));
      b.d.boss = { type: o.kind || (o.surge ? 'gold' : 'ice'), x0: A, x1: A + 30, cp: b.d.cps.length - 1, flood: 17, rack: A + 1, hp: o.hp, phases: [[c[0], c[1]], [c[2], c[3]], [c[4], c[5]]] };
      if (o.puz) { const it = [[3, 12], [11, 16], [18, 16], [26, 12]].map((q, i) => ({ x: A + q[0], y: q[1], id: i })), R = Puz.ROOM[4], cp = b.d.cps.length - 1; b.add('puz', o.puz === 'mirror' ? { t: 'mirror', cp, boss: 1, em: R.em.map(q => ({ x: A + q[0], y: q[1], dx: q[2], dy: q[3] })), mi: R.mi.map(q => ({ x: A + q[0], y: q[1], s: q[2], pl: null })), tg: R.tg.map(q => ({ x: A + q[0], y: q[1] })) } : { t: 'order', cp, boss: 1, own: o.puz === 'memo' ? 1 : 0, items: it, seqs: o.seqs, look: { x: A + 15, y: F }, tm: 0 }); }
      b.ground(A + 30, 6); b.fill(A + 30, 0, 1, 16);
      b.add('doors', { x: A + 30, y: 16, w: 1, h: 4, src: [], boss: true });
      return w;
    }
  };

  Object.assign(SEC, Puz.SEC);
  SEC.mix = (b, x, o, one) => {
    let q = x; b.parts = [];
    for (const [type, v] of o.parts) { b.sx = q; const w = SEC[type](b, q, v, one); b.parts.push({ type, o: v, x: q, w }); q += w; }
    return q - x;
  };

  const goats = (t, f) => (b, x, o) => { const w = SEC.ride(b, x, o); b.add('puz', { t, cp: b.d.cps.length - 1, sx: x, ...f(x, w, o) }); return w; };
  SEC.race = goats('race', (x, w, o) => ({ x0: x + 18, x1: x + w - 6, sp: o.sp || 2.8, course: o.course }));
  SEC.tandem = goats('tandem', (x, w) => ({ x0: x + 2, x1: x + w - 6 }));
  SEC.wild = goats('wild', (x, w, o) => ({ x0: x + 17, x1: x + w - 6, per: o.per || 190 }));
  SEC.joust = (b, x, o) => {
    b.ground(x, 44); for (const [k, gx] of [6, 9, 12].entries()) b.add('foes', { k: 5, x: x + gx, y: F, x0: x + 4, x1: x + 15, re: 60, sd: k });
    Puz.gate(b, x + 38, ['Z' + b.add('puz', { t: 'joust', cp: b.d.cps.length - 1, sx: x, x0: x + 16, x1: x + 37, need: o.need || 2 })]); return 44;
  };
  const ONE = {
    leap(b, x, o) {
      const L = 9, n = o.hooks.length, end = o.hooks[n - 1][0] + (o.tail || 6), g = o.ice ? 2 : 1;
      b.ground(x, L, g); b.ground(x + L + end, 4, g); water(b, x + L, end, F + 3);
      o.hooks.forEach((h, i) => i % 2 ? b.add('crumbles', { x: x + L + h[0], y: h[1] }) : b.hook(x + L + h[0], h[1]));
      return L + end + 4;
    },
    wall(b, x, o) {
      const L = 11, g = o.ice ? 2 : 1;
      b.ground(x, L, g); b.ground(x + L, 5, g, F - o.h); b.ground(x + L + 5, 5, g); b.hook(x + L - 4, F - o.h - 3);
      return L + 10;
    },
    split(b, x, o) {
      const L = 9, st = 11, w = L + o.n * st + 4;
      b.ground(x, w); b.fill(x + L, 0, o.n * st, 16);
      for (let k = 0; k < o.n; k++) {
        const s = x + L + k * st, p = b.add('plates', { x: s + 1, y: F, w: 2, tm: o.jets ? 84 : 72 });
        b.add('doors', { x: s + 8, y: 16, w: 1, h: 4, src: ['P' + p] });
        if (o.jets) b.add('jets', { x: s + 5, y: F, h: 4, per: 130, on: 55, ph: k * 40 });
      }
      return w;
    },
    freeze(b, x, o) {
      const L = 8, A = o.a, I = 6, B2 = o.b, w = L + A + I + B2 + 7, z = o.jets && o.jets.length ? 1.6 : 1.4, tm = n => Math.round((n + 5) * 8.4 * z - o.hold);
      b.ground(x, L); b.ground(x + L + A, I); b.ground(x + L + A + I + B2, 7); water(b, x + L, A, F + 1); water(b, x + L + A + I, B2, F + 1);
      const p0 = b.add('plates', { x: x + 5, y: F, w: 2, tm: tm(A) }), p1 = b.add('plates', { x: x + L + A + 2, y: F, w: 2, tm: tm(B2) });
      b.add('freezes', { x: x + L, y: F, w: A, src: ['P' + p0], hold: o.hold }); b.add('freezes', { x: x + L + A + I, y: F, w: B2, src: ['P' + p1], hold: o.hold });
      for (const j of o.jets || []) b.add('jets', { x: x + L + j[0], y: F, h: 5, per: 120, on: 50, ph: j[1] });
      return w;
    },
    crate(b, x, o) {
      const L = 8, G = o.gap, c = x + L + 3 + G;
      b.ground(x, L + 3); water(b, x + L + 3, G, F + 3); b.ground(c, 20); b.hook(x + L + 3 + Math.floor(G / 2), 12);
      b.add('crates', { x: c + 4, y: F });
      const p = b.add('plates', { x: c + 9, y: F, w: 2 });
      b.fill(c + 15, 0, 1, 16); b.add('doors', { x: c + 15, y: 16, w: 1, h: 4, src: ['P' + p] });
      return L + 3 + G + 20;
    },
    melt(b, x, o) {
      const w = 34;
      b.ground(x, w);
      for (const q of [10, 24]) { b.fill(x + q, 0, 1, 15); b.add('ices', { x: x + q, y: 15, w: 1, h: 5, net: o.net }); }
      for (const [q, ph] of [[15, 25], [20, 0], [28, 55]]) b.add('jets', { x: x + q, y: F, h: 5, per: 110, on: 50, ph });
      return w;
    },
    glide(b, x, o) {
      const L = 12, span = o.gap + 4, at = span < 22 ? [4, span - 7] : [4, (span - 1) >> 1, span - 5];
      b.ground(x, L); b.ground(x + 16 + o.gap, 5); water(b, x + L, span);
      for (const q of at) b.add('crumbles', { x: x + L + q, y: 12 });
      for (const j of o.jets || []) { b.fill(x + 16 + j[0], F + 1, 1, 9); b.add('jets', { x: x + 16 + j[0], y: F + 1, h: 3, per: 100, on: 45, ph: j[2] }); }
      return 16 + o.gap + 5;
    },
    cord(b, x, o) {
      b.ground(x, 8); water(b, x + 8, 7); b.ground(x + 15, 15);
      const c0 = b.add('cords', { x: x + 9, y: 13, tm: 330 }); b.hook(x + 13, 12);
      b.fill(x + 18, 0, 1, 16); b.add('doors', { x: x + 18, y: 16, w: 1, h: 4, src: ['K' + c0] });
      if (o.jets) b.add('jets', { x: x + 20, y: F, h: 5, per: 120, on: 55, ph: 0 });
      return 30;
    },
    shaft(b, x, o) {
      const W = 14, bx = x + 9;
      b.ground(x, 8 + W + 12); b.fill(x + 8, 0, 1, 15); b.fill(x + 8 + W, 4, 1, 16); b.fill(x + 9 + W, 4, 3, 1);
      b.fill(bx, 16, 4, 1, 9); b.fill(bx + 9, 13, 4, 1, 9); b.hook(bx + 6, 11); b.fill(bx, 9, 5, 1); b.fill(bx + 8, 9, 5, 1);
      const c0 = b.add('cords', { x: bx + 10, y: 10, tm: 540 });
      b.add('doors', { x: bx + 5, y: 9, w: 3, h: 1, src: ['K' + c0] }); b.hook(bx + 6, 5); b.hook(bx + 10, 1);
      b.add('lavas', { x0: bx, x1: x + 8 + W, trig: x + 12, y0: 26, y1: 5, sp: o.sp, cp: b.d.cps.length - 1 });
      return 8 + W + 12;
    },
    weigh(b, x, o) {
      const w = 32;
      b.ground(x, 19); b.ground(x + 19, 3, 1, F + 2); b.ground(x + 22, w - 22); b.fill(x + 13, 13, 2, 7); b.hook(x + 9, 10);
      const p = b.add('plates', { x: x + 19, y: F + 2, w: 3, tm: o.jet ? 170 : 110 });
      b.fill(x + 26, 0, 1, 16); b.add('doors', { x: x + 26, y: 16, w: 1, h: 4, src: ['P' + p] });
      if (o.jet) b.add('jets', { x: x + 24, y: F, h: 5, per: 120, on: 50, ph: 0 });
      return w;
    },
    laser(b, x, o) {
      const len = o.n * 9 + 2, w = 8 + len + (o.pit ? 13 : 5);
      b.ground(x, w); b.fill(x + 8, 0, len, 14);
      for (let k = 0; k < o.n; k++) {
        b.add('lasers', { x: x + 13 + k * 9, y: 14, dx: 0, dy: 1, per: 120 - k * 8, on: 66, ph: k * 37 });
        if (o.gates) { b.add('levers', { x: x + 15 + k * 9, y: F - 1 }); b.add('blocks', { x: x + 18 + k * 9, y: 14, w: 1, h: 6, c: k % 2 }); }
      }
      if (o.pit) {
        const q = x + 8 + len, p = (b.fill(q + 2, F, 3, 2, 0), b.add('plates', { x: q + 2, y: F + 2, w: 3, tm: 110 }));
        b.fill(q + 8, 0, 1, 16); b.add('doors', { x: q + 8, y: 16, w: 1, h: 4, src: ['P' + p] });
      }
      return w;
    },
    portal(b, x, o) {
      const g = o.gap, w = SEC.portal(b, x, { ...o, beam: null });
      for (const z of o.beam || []) b.add('lasers', { x: x + 21 + z, y: 0, dx: 0, dy: 1, per: 150, on: 70, ph: 0 });
      return w;
    },
    fan(b, x, o) {
      const i = b.d.plates.length, w = SEC.fan(b, x, o); b.d.plates[i].tm = 260; return w;
    },
    scale(b, x, o) {
      b.ground(x, 8); b.ground(x + 11, 3); b.ground(x + 17, 13); water(b, x + 8, 3, F + 4); water(b, x + 14, 3, F + 4);
      b.fill(x + 17, 14, 7, 6); b.hook(x + 13, 11);
      if (o.jet) b.add('jets', { x: x + 26, y: F, h: 4, per: 110, on: 45, ph: 0 });
      return 30;
    },
    vault(b, x, o) {
      const L = 9, st = 11, w = L + o.n * st + 4;
      b.ground(x, w); b.fill(x + L, 0, o.n * st, 16);
      for (let k = 0; k < o.n; k++) {
        const s = x + L + k * st;
        b.add('lasers', { x: s + 2, y: 15, dx: 0, dy: 1, per: 130, on: 72, ph: k * 45 });
        b.add('levers', { x: s + 5, y: F - 1 }); b.add('blocks', { x: s + 8, y: 16, w: 1, h: 4, c: k % 2 });
        if (o.jets) b.add('jets', { x: s + 10, y: F, h: 4, per: 130, on: 50, ph: k * 40 });
      }
      return w;
    },
    post(b, x, o) {
      const w = 32;
      b.ground(x, w); b.add('foes', { k: 0, x: x + 9, y: F, x0: x + 7, x1: x + 11, re: 400 });
      b.fill(x + 17, 5, 8, 7); b.fill(x + 18, 6, 6, 5, 0);
      b.add('portals', { a: { x: x + 13, y: F, nx: 0, ny: -1 }, b: { x: x + 17, y: 8, nx: 1, ny: 0 } });
      const p = b.add('plates', { x: x + 18, y: 11, w: 6, tm: o.jet ? 330 : 260 });
      b.fill(x + 26, 0, 1, 16); b.add('doors', { x: x + 26, y: 16, w: 1, h: 4, src: ['P' + p] });
      if (o.jet) b.add('jets', { x: x + 22, y: F, h: 5, per: 110, on: 50, ph: 0 });
      return w;
    },
    boss(b, x, o) { const i = b.d.cords.length, w = SEC.boss(b, x, o); b.d.cords.slice(i).forEach(q => { q.tm = 420; }); return w; }
  };
  const ONESIGN = {
    split: 'The plate opens the door for a moment. Run!', wall: 'Too high to jump? Grab the block and swing up.', leap: 'Burnt blocks crumble once you grab them. Keep moving.', freeze: 'The plate freezes the water for a moment. Run!',
    den: 'Jump on monsters or use your ability. Spikes need a full gauge.', cord: 'Hook the bell or hit it. The door shuts again soon.', crate: 'Rope the crate and drag it onto the plate.', melt: 'Hold right click until the gauge is full, then let go. Ice does not like that.',
    glide: 'Burnt blocks again. Do not hang around.', shaft: 'The chilli oil rises once you climb in. Ring the bell, then climb.', weigh: 'Touch the plate in the pit, then run for the door.', vault: 'Wait for the laser to blink off. Levers swap the striped walls.',
    flip: 'Grapple the boxes above you in mid-air to swap the floor.', laser: 'The lasers blink. Go when they are off.', portal: 'The faster you go in, the faster you come out. Watch the lasers.', fan: 'The plate turns on the fan for a few seconds.', scale: 'Too high to jump? Grab the block and swing up.', post: 'Go through the portal, touch the plate, then get out before the door shuts.'
  };
  const ONECOIN = { split: c => [c[0] - 3, 17], vault: c => [c[0] === 12 ? 15 : c[0] + 3, 17], melt: () => [17, 17], glide: c => [c[0], 15], post: () => [21, 9], cord: c => c };

  const LEVELS = [
    {
      name: 'The Freezer Door', place: 'Corner baqala, Satwa', ar: 'بقالة السطوة', era: 'then and now', world: 0, scene: 'baqala', par: [150, 4, 34],
      secs: [
        ['swing', { gap: 9, hooks: [[4, 14]], coin: [[12, 17]], sign: 'Hold Shift or J near a ring block to grapple. Jump to let go.' }],
        ['split', { n: 1, sign: 'One holds the plate, one goes through.' }],
        ['wall', { h: 7, coin: [[13, 8]], sign: 'Too high? Become KARAK at the machine. Hold right click, aim down, let go.' }],
        ['leap', { hooks: [[4, 12, 0], [11, 12, 1]], coin: [[16, 8]], sign: 'Coloured blocks only fit one snack. Grapple your friend instead.' }]
      ]
    },
    {
      name: 'Skate Night', place: 'Al Nasr Leisureland ice rink, Oud Metha', ar: 'عود ميثاء', era: 'since 1979', twist: 'chaos', world: 0, scene: 'rink', par: [190, 6, 44],
      secs: [
        ['swing', { gap: 18, ice: 1, hooks: [[4, 13], [13, 13]], coin: [[17, 18]], sign: 'Ice is slippery. Standing on it will not hold a rope for you.' }],
        ['freeze', { a: 10, b: 12, hold: 50, coin: [[21, 14]], sign: 'The plate keeps the water frozen. Who goes first?' }],
        ['wall', { h: 7, ice: 1 }],
        ['den', { foes: [[0, 14], [0, 20]], sign: 'Jump on monsters. Or rope one, hold it still and let a friend do it.' }],
        ['cord', { coin: [[13, 15]], sign: 'Hook the bell or hit it with your ability to open the door.' }]
      ]
    },
    {
      name: 'Bridge to Nowhere', place: 'Lamcy Plaza, Oud Metha', ar: 'لامسي بلازا', era: 'early 2000s', twist: 'chaos', world: 0, scene: 'plaza', par: [230, 7, 50],
      secs: [
        ['crate', { gap: 8, coin: [[14, 9]], sign: 'The strong one can carry. Ropes can drag a crate too.' }],
        ['rail', { gap: 22, y: 11, sp: 1, coin: [[19, 15]], sign: 'Catch the trolley.' }],
        ['split', { n: 2, jets: 1, coin: [[17, 10]] }],
        ['hop', { n: 2, sign: 'Bounce on the flies to get across.' }],
        ['leap', { hooks: [[4, 12, 2], [11, 11, 3], [18, 12, 2]] }]
      ]
    },
    {
      name: 'Thin Ice', place: 'The big mall ice rink, Downtown', ar: 'وسط المدينة', era: 'now', twist: 'chaos', world: 0, scene: 'mall', par: [260, 8, 60],
      secs: [
        ['melt', { coin: [[20, 12]], sign: 'KAKAW punches through ice. It grows back in ten seconds.' }],
        ['glide', { top: 8, gap: 15, coin: [[24, 12]], sign: 'A puffed up bag glides, and it can carry a passenger.' }],
        ['freeze', { a: 13, b: 14, hold: 26, jets: [[6, 0]] }],
        ['den', { foes: [[1, 14], [0, 18], [1, 22]] }],
        ['leap', { hooks: [[4, 12, 1], [12, 12, 0], [20, 12, 1]], ice: 1, coin: [[25, 9]] }]
      ]
    },
    {
      name: 'The Brain Freeze', place: 'Indoor ski slope, Al Barsha', ar: 'البرشاء', era: 'since 2005', world: 0, scene: 'ski', par: [270, 9, 60],
      secs: [
        ['swing', { gap: 27, hooks: [[4, 12], [13, 12], [22, 12]], pillars: [[9, 18]], coin: [[17, 17]] }],
        ['wall', { h: 7, ice: 1, coin: [[13, 7]] }],
        ['cord', { jets: 1 }],
        ['boss', { hp: 1600, coin: [[25, 5]] }]
      ]
    },
    {
      name: 'Extra Garlic', place: 'Shawarma street, Al Dhiyafah', ar: 'شارع الضيافة', era: 'then and now', twist: 'chaos', world: 1, scene: 'shawarma', par: [250, 8, 56],
      secs: [
        ['swing', { gap: 18, crumble: 1, hooks: [[4, 13], [13, 13]], coin: [[17, 18]], sign: 'Burnt blocks crumble once you grab them.' }],
        ['split', { n: 2, jets: 2, coin: [[17, 10]], sign: 'Watch the rhythm of the flames.' }],
        ['rail', { gap: 24, y: 10, sp: 1.2, pillars: [[10, 17], [17, 16]], coin: [[21, 13]], sign: 'Reel in to clear the skewers.' }],
        ['den', { foes: [[0, 14], [3, 20]], sign: 'Spikes hurt, unless somebody is holding it.' }],
        ['wall', { h: 7 }]
      ]
    },
    {
      name: 'Hot Pepper Rising', place: 'Spice Souk, Deira', ar: 'سوق التوابل', era: 'then and now', twist: 'chaos', world: 1, scene: 'spice', par: [260, 9, 60],
      secs: [
        ['melt', { net: 1, coin: [[20, 12]] }],
        ['shaft', { sp: 0.09, coin: [[10, 14]], sign: 'The chilli oil rises once you climb in. Nobody gets left behind.' }],
        ['leap', { hooks: [[4, 12, 0], [12, 11, 1], [20, 12, 0]], coin: [[25, 8]] }],
        ['crate', { gap: 10 }]
      ]
    },
    {
      name: 'Best Price My Friend', place: 'Karama Market', ar: 'سوق الكرامة', era: 'early 2000s', twist: 'karak', world: 1, scene: 'karama', par: [300, 10, 70],
      secs: [
        ['glide', { top: 7, gap: 17, jets: [[6, 6, 0], [11, 5, 50]], coin: [[24, 9]] }],
        ['weigh', { sign: 'Nobody can stand in the pit and leave. A monster could.' }],
        ['cord', { jets: 1, coin: [[13, 15]] }],
        ['split', { n: 3, jets: 2, coin: [[28, 10]] }],
        ['swing', { gap: 27, crumble: 1, hooks: [[4, 12], [13, 12], [22, 12]] }]
      ]
    },
    {
      name: 'Last Ride', place: 'Global Village', ar: 'القرية العالمية', era: 'since 1997', twist: 'goat', world: 1, scene: 'village', par: [320, 11, 76],
      secs: [
        ['ride', { course: [[7, 12], [8, 12, 'm'], [8, 12]], sign: 'Jump on a goat. It will not stop. Press E to get off.' }],
        ['rail', { gap: 28, y: 12, y1: 8, sp: 1.3, pillars: [[10, 17], [17, 15]], coin: [[25, 10]] }],
        ['shaft', { sp: 0.12, coin: [[18, 14]] }],
        ['leap', { hooks: [[4, 12, 3], [12, 11, 1], [20, 12, 3], [28, 11, 1]], coin: [[33, 8]] }],
        ['melt', { net: 1 }]
      ]
    },
    {
      name: 'The Golden Dallah', place: 'Gold Souk, Deira', ar: 'سوق الذهب', era: 'then and now', world: 1, scene: 'gold', par: [340, 12, 80],
      secs: [
        ['swing', { gap: 36, crumble: 1, hooks: [[4, 12], [13, 12], [22, 12], [31, 12]], coin: [[17, 17]] }],
        ['split', { n: 2, jets: 2, coin: [[17, 10]] }],
        ['leap', { hooks: [[4, 12, 2], [12, 11, 0], [20, 12, 2]] }],
        ['boss', { surge: 1, hp: 1900, coin: [[25, 4]] }]
      ]
    },
    {
      name: 'Pollen Panic', place: 'Miracle Garden, Dubailand', ar: 'ميراكل جاردن', era: 'now', twist: 'chaos', world: 2, scene: 'garden', par: [230, 8, 50],
      secs: [
        ['den', { foes: [[0, 14], [0, 20], [1, 17]], coin: [[15, 15]], sign: 'Grab a monster with your rope and hold it still. Your friend does the stomping.' }],
        ['vault', { n: 1, coin: [[12, 10]], sign: 'Plates switch off lasers. Levers swap the striped walls.' }],
        ['hop', { n: 3, sign: 'Bounce from fly to fly. Hold jump for a bigger bounce.' }],
        ['flip', { n: 4, coin: [[17, 15]], sign: 'Pull the lever while your friend is in the air.' }]
      ]
    },
    {
      name: 'Safa Park Shuffle', place: 'Safa Park, Al Wasl Road', ar: 'حديقة الصفا', era: 'since 1975', twist: 'goat', world: 2, scene: 'park', par: [250, 9, 56],
      secs: [
        ['ride', { course: [[7, 12, 'm'], [8, 13, 'c'], [8, 11]], sign: 'Jump on a goat. It will not stop. Press E to get off.' }],
        ['fan', { n: 1, coin: [[10, 6]], sign: 'Standing on the plate turns on the fan.' }],
        ['lure', { coin: [[21, 13]], sign: 'Cracked walls are too tough for snacks. Not for an angry goat.' }],
        ['weigh', {sign: 'Nobody can stand in the pit and leave. A monster could.' }],
        ['split', { n: 2, jets: 2, coin: [[17, 10]] }]
      ]
    },
    {
      name: 'Creekside Cable Car', place: 'Creek Park, Umm Hurair', ar: 'حديقة الخور', era: 'since 2000', twist: 'chaos', world: 2, scene: 'cable', par: [270, 10, 60],
      secs: [
        ['rail', { gap: 30, y: 12, y1: 8, sp: 1.4, pillars: [[10, 17], [18, 15]], coin: [[22, 10]] }],
        ['laser', { n: 2, coin: [[18, 17]], sign: 'Anything solid blocks a laser. Even something that bites.' }],
        ['portal', { gap: 13, sign: 'The faster you go in, the faster you come out.' }],
        ['den', { foes: [[3, 14], [0, 18], [3, 23]], coin: [[20, 15]], sign: 'Spikes keep you off, unless somebody is holding it.' }]
      ]
    },
    {
      name: 'Flamingo Crossing', place: 'Ras Al Khor wetlands', ar: 'رأس الخور', era: 'then and now', twist: 'karak', world: 2, scene: 'wetland', par: [280, 10, 60],
      secs: [
        ['hop', { n: 5, ys: [19, 18.4], coin: [[25, 13]] }],
        ['scale', { coin: [[15, 12]], sign: 'Two snacks balance. Find something to tip the scale.' }],
        ['leap', { hooks: [[4, 12, 1], [12, 11, 3], [20, 12, 1], [28, 11, 3]] }],
        ['flip', { n: 6, coin: [[21, 14]] }]
      ]
    },
    {
      name: 'The Rotten Melon', place: 'Mushrif Park, Al Khawaneej', ar: 'حديقة مشرف', era: 'since 1980', world: 2, scene: 'melon', par: [340, 12, 70],
      secs: [
        ['lure', { spiky: 1, coin: [[21, 13]] }],
        ['vault', { n: 2, jets: 1, coin: [[23, 10]] }],
        ['weigh', { k: 3, jet: 1 }],
        ['boss', { kind: 'melon', hp: 1900, coin: [[25, 5]], sign: 'It rolls. Grab a block and swing over it.' }]
      ]
    },
    {
      name: 'Abra Cadabra', place: 'Abra station, Dubai Creek', ar: 'خور دبي', era: 'then and now', twist: 'chaos', world: 3, scene: 'creek', par: [330, 12, 60],
      secs: [
        ['boat', { cargo: [-1, 0.8, -0.5, 1], every: 150, gap: 34, coin: [[26, 15]] }],
        ['photo', { pl: [[13, 18, 3], [24, 18, 3]], shots: [[[12, 0], [20, 0], [17, 0], [28, 0]], [[14, 32], [21, 0], [21, 26], [10, 0]], [[19, 36], [25, 32], [11, 0], [28, 0]], [[17.5, 0], [17.5, 26], [25, 66], [11, 36]], [[14, 68], [25, 68], [20, 36], [18, 0]]], coin: [[14, 14]] }],
        ['invis', { ys: [19, 18, 17, 19, 18, 17, 18], bl: 1, coin: [[21, 13]] }],
        ['run', { n: 9, up: 1, coin: [[33, 14]] }],
        ['secret', { kind: 'shapes', seq: [2, 0, 3, 1] }],
        ['disco', { per: 210, floor: ['R2', 'B2', 'R2', 'B2', 'R2', 'W1', 'B2', 'R2', 'B2', 'R2', 'X1', 'B2', 'R2', 'B2'], coin: [[20, 16]] }],
        ['tied', { pil: [[3, 3, 19], [3, 3, 18], [3, 4, 19], [3, 3, 20], [3, 3, 19]], over: [{ t: 'chase', a: 10, z: 8, sp: 0.62 }] }]
      ]
    },
    {
      name: 'Barbecue Beach', place: 'Al Mamzar Beach Park', ar: 'شاطئ الممزر', era: 'since 1994', twist: 'goat', world: 3, scene: 'beach', par: [330, 13, 60],
      secs: [
        ['red', { course: ['f', 'p', 'd', 'u', 'p', 'f'], g: 165, coin: [[17, 15]] }],
        ['ball', { course: ['f', 'p', 'f'], coin: [[20, 15]] }],
        ['race', { course: [[8, 14], [8, 18, 'h'], [8, 13], [8, 12], [8, 18, 'h'], [8, 12]], sp: 2.75, coin: [[27, 15]] }],
        ['shade', { course: ['f', 'p', 's', 'f', 'p', 'f'], w: 4.4, way: [[15, 0.9, 40], [11, 1, 20], [26, 1.25, 30], [22, 1, 10], [38, 1.35, 60], [33, 1.2, 0], [50, 1.4, 20], [-1, 1.3, 0]], coin: [[19, 15]] }],
        ['secret', { kind: 'goat', hide: 'down' }],
        ['beat', { bt: 66, ch: [[2, 1, 4], [1, 3, 4], [0, 3, 4], [1, 4, 3], [2, 4, 3], [2, 3, 1], [1, 3, 0], [0, 2, 3], [0, 3, 2], [1, 4, 3], [2, 3, 4], [3, 1, 4], [3, 2, 4], [2, 4, 3], [1, 3, 4], [0, 4, 3]], coin: [[17, 16]] }],
        ['disco', { per: 230, floor: ['R2', 'B2', 'W1', 'R2', 'B2', 'R2', 'B2', 'W1', 'R2', 'B2', 'R2', 'B2'], over: [{ t: 'tied', n2: 1, a: 6, z: 8 }] }]
      ]
    },
    {
      name: 'Wave Goodbye', place: 'Wild Wadi, Jumeirah', ar: 'جميرا', era: 'since 1999', twist: 'chaos', world: 3, scene: 'slides', par: [360, 13, 70],
      secs: [
        ['defuse', { n: 3, tm: 760, coin: [[24, 11]] }],
        ['tied', { pil: [[3, 3, 20], [3, 3, 19], [3, 3, 18], [3, 4, 20], [3, 3, 19]], coin: [[24, 13]] }],
        ['portal', { gap: 15, beam: [6], coin: [[28, 11]] }],
        ['crane', { gap: 26, pil: [[6, 18], [13, 17], [20, 18]], coin: [[27, 15]] }],
        ['doors', { n: 4, tm: 620, coin: [[19, 17]] }],
        ['secret', { kind: 'balloon', hide: 'right' }],
        ['order', { k: 5, seqs: [[4, 0, 2], [1, 3, 0, 2], [2, 4, 1, 3]], over: [{ t: 'dark', n2: 1, at: 5, lp: [8], a: 4, z: 7 }] }]
      ]
    },
    {
      name: 'Catch of the Day', place: 'Fishing harbour, Umm Suqeim', ar: 'أم سقيم', era: 'early 2000s', twist: 'karak', world: 3, scene: 'harbour', par: [360, 13, 70],
      secs: [
        ['wire', { hold: 110, coin: [[14, 16]] }],
        ['bomb', { course: ['f', 'p', 'u', 'f', 'p', 'f'], f: 215, coin: [[22, 15]] }],
        ['glide', { top: 7, gap: 18, jets: [[6, 6, 0], [12, 6, 50]], coin: [[24, 9]] }],
        ['maze', { coin: [[18, 16]] }],
        ['twins', { course: ['p_', '_p', 's_', '_s', 'ps', '_p'], coin: [[24, 11]] }],
        ['secret', { kind: 'slots' }],
        ['mag', { bars: [-1, -1, 1], over: [{ t: 'dark', n2: 1, at: 4, lp: [3, -5], a: 6, z: 7, dk: 230 }] }]
      ]
    },
    {
      name: 'Hammour Time', place: 'The big mall aquarium, Downtown', ar: 'وسط المدينة', era: 'now', world: 3, scene: 'aquarium', par: [470, 15, 80],
      secs: [
        ['dark', { course: ['s', 'p', 'l', 'd', 'h', 'l', 'u'], fu: 560, coin: [[22, 15]] }],
        ['guide', { legs: [{ w: 28, b: [['v', 4, 0, 130, 65], ['l', 8, 1], ['v', 13, 0, 110, 55, 30], ['h', 16, 4], ['l', 23, 2]] }, { w: 28, b: [['l', 3, 1], ['l', 7, 1], ['v', 12, 0, 100, 50], ['m', 16, 5, 170], ['v', 25, 0, 120, 65, 20]] }], coin: [[42, 16]] }],
        ['hop', { n: 7, ys: [19, 18.2], hang: [[14, 11], [24, 11]], coin: [[28, 13]] }],
        ['siege', { goal: 1000, coin: [[29, 15]] }],
        ['secret', { kind: 'blind', hide: 'down' }],
        ['order', { k: 5, rv: 1, tm: 480, seqs: [[3, 1, 4, 0], [2, 4, 0, 3, 1]], over: [{ t: 'red', g: 210, r: 80, wn: 50, a: 9, z: 8 }] }],
        ['boss', { kind: 'fish', hp: 1900, puz: 'order', seqs: [[0, 3, 1], [2, 0, 3]], coin: [[25, 5]] }]
      ]
    },
    {
      name: 'Wind Tower Trouble', place: 'Al Fahidi old quarter, Bur Dubai', ar: 'الفهيدي', era: 'then and now', twist: 'chaos', world: 4, scene: 'towers', par: [370, 13, 64],
      secs: [
        ['mirror', { v: 1, coin: [[27, 16]] }],
        ['photo', { dr: 26, per: 230, pl: [[17, 18, 5]], shots: [[[12, 0], [25, 0], [16, 0], [28, 0]], [[19, 32], [13, 36], [26, 0], [10, 0]], [[14, 0], [14, 26], [25, 36], [28, 0]], [[25, 36], [12, 36], [19, 32], [15, 0]], [[25, 0], [25, 26], [12, 36], [28, 36]], [[19, 66], [13, 0], [26, 36], [11, 0]]], coin: [[19, 14]] }],
        ['fan', { n: 3, spike: 1, coin: [[10, 6]] }],
        ['disco', { per: 170, floor: ['R2', 'B2', 'X1', 'R2', 'B2', 'R2', 'X1', 'B2', 'R2', 'W1', 'X1', 'B2', 'R2', 'B2', 'X1', 'R2', 'B2'], coin: [[21, 16]] }],
        ['wire', { pit: 1, hold: 130, coin: [[14, 16]] }],
        ['secret', { kind: 'jump', hide: 'right' }],
        ['worlds', { n: 5, ys: [18, 19, 17], over: [{ t: 'red', g: 200, r: 80, wn: 50, a: 10, z: 8 }] }]
      ]
    },
    {
      name: 'Goat Mountain', place: 'Hatta, Hajar Mountains', ar: 'حتا', era: 'then and now', twist: 'goat', world: 4, scene: 'hatta', par: [380, 14, 76],
      secs: [
        ['tandem', { course: [[7, 13], [8, 14], [8, 18, 'h'], [8, 13], [8, 13, 'c']], coin: [[27, 15]] }],
        ['laser', { n: 3, gates: 1, pit: 1, coin: [[27, 17]] }],
        ['joust', { need: 2, coin: [[24, 13]] }],
        ['shade', { course: ['f', 's', 'p', 'u', 'f', 'p', 's', 'f'], w: 5, w2: 3.3, way: [[14, 1, 20], [23, 1.3, 30], [19, 1.1, 10], [36, 1.3, 40], [47, 1.5, 10], [42, 1.3, 20], [58, 1.4, 10], [-1, 1.4, 0]], coin: [[21, 15]] }],
        ['invis', { ys: [19, 18, 17, 16, 18, 17, 19, 18], coin: [[25, 12]] }],
        ['secret', { kind: 'king', hide: 'down' }],
        ['body', { course: ['p', 's', 'u', 'p'], over: [{ t: 'red', g: 190, r: 85, wn: 50, a: 12, z: 10 }] }]
      ]
    },
    {
      name: 'Dune Bashing', place: 'Desert camp, Al Marmoom', ar: 'المرموم', era: 'then and now', twist: 'karak', world: 4, scene: 'camp', par: [380, 14, 76],
      secs: [
        ['mag', { bars: [1, -1, 1, -1, 1], coin: [[28, 17]] }],
        ['flip', { n: 8, coin: [[25, 14]] }],
        ['memo', { k: 5, seqs: [[4, 1, 2], [0, 3, 1, 4], [2, 4, 0, 3, 1]], coin: [[26, 16]] }],
        ['siege', { goal: 900, pl: [18, 27], ev: 86, coin: [[29, 15]] }],
        ['twins', { lim: 74, course: ['pj', 'jp', 'sp', 'p_', 'jp', 'ps'], coin: [[31, 11]] }],
        ['secret', { kind: 'path' }],
        ['tetra', { h: 7, pcs: ['B', 'O', 'B', 'O', 'B', 'O'], plan: [5, 3, 5, 3, 5, 1], fall: 20, over: [{ t: 'chase', a: 3, z: 10, sp: 0.21 }] }]
      ]
    },
    {
      name: 'Everything Two Dirhams', place: 'Dragon Mart, International City', ar: 'سوق التنين', era: 'since 2004', twist: 'chaos', world: 4, scene: 'dragon', par: [440, 14, 80],
      secs: [
        ['kitchen', { order: [0, 1, 2, 1], tm: 2100, coin: [[24, 16]] }],
        ['heist', { v: 0.9, cam: [[22, 1, 420]], coin: [[20, 12]] }],
        ['den', { foes: [[0, 13], [3, 16], [1, 19], [3, 22], [0, 24], [1, 26]] }],
        ['doors', { n: 4, sw: 3, tm: 620, coin: [[19, 17]] }],
        ['chase', { course: ['f', 'p', 's', 'd', 'u', 'p', 'd', 'f'], sp: 0.94, coin: [[18, 15]] }],
        ['secret', { kind: 'moles', hide: 'right' }],
        ['maze', { over: [{ t: 'haz', ev: 100, a: 2, z: 7 }] }]
      ]
    },
    {
      name: 'Sting Operation', place: 'The old airport terminal, Al Garhoud', ar: 'القرهود', era: 'early 2000s', world: 4, scene: 'airport', par: [520, 16, 80],
      secs: [
        ['echo', { spike: 1, coin: [[25, 13]] }],
        ['guide', { legs: [{ w: 30, b: [['l', 3, 1], ['m', 6, 6, 170], ['v', 15, 0, 100, 55], ['l', 19, 2], ['v', 24, 0, 90, 50, 40]] }, { w: 32, b: [['v', 3, 0, 80, 42], ['l', 7, 1], ['l', 10, 1], ['h', 13, 5], ['m', 20, 6, 150, 0, 40], ['v', 29, 0, 100, 55]] }], coin: [[46, 16]] }],
        ['weigh', { k: 3, jet: 1 }],
        ['bomb', { course: ['p', 'f', 'p', 'u', 'p', 's', 'p'], f: 200, sh: 1, coin: [[25, 15]] }],
        ['worlds', { n: 7, ys: [19, 18, 17, 18], coin: [[29, 14]] }],
        ['secret', { kind: 'lasers' }],
        ['boss', { kind: 'scorp', hp: 1900, puz: 'memo', seqs: [[1, 0, 2], [3, 1, 0]], coin: [[25, 5]] }]
      ]
    },
    {
      name: 'Insert Coin', place: 'City Centre arcade, Deira', ar: 'سيتي سنتر ديرة', era: 'early 2000s', twist: 'chaos', world: 5, scene: 'arcade', par: [420, 14, 76],
      secs: [
        ['tetra', { h: 7, pcs: ['O', 'B', 'O', 'B', 'O', 'B'], plan: [3, 5, 3, 5, 1, 5], fall: 19, coin: [[22, 10]] }],
        ['beat', { bt: 54, ch: [[2, 1, 4], [1, 3, 4], [2, -2, -4], [1, 4, 3], [2, 4, 3], [2, 3, 1], [1, 3, 0], [0, 2, 3], [1, -1, -3], [0, 3, 2], [1, 4, 3], [2, 3, 4], [3, 1, 4], [2, -2, -4], [2, 4, 3], [1, 3, 4], [0, 4, 3], [1, 3, 2], [2, 4, 3], [3, -3, -5]], coin: [[17, 16]] }],
        ['vault', { n: 3, jets: 1, coin: [[34, 10]] }],
        ['crane', { gap: 30, rv: 420, pil: [[5, 18], [11, 17], [17, 18], [23, 17]], coin: [[27, 15]] }],
        ['ball', { course: ['f', 'p', 'u', 'f'], al: 1, coin: [[20, 15]] }],
        ['secret', { kind: 'targets', hide: 'down' }],
        ['defuse', { n: 4, tm: 700, over: [{ t: 'haz', ev: 120, a: 10, z: 7 }] }]
      ]
    },
    {
      name: 'Six Courts', place: 'Ibn Battuta Mall, Jebel Ali', ar: 'ابن بطوطة مول', era: 'since 2005', twist: 'karak', world: 5, scene: 'courts', par: [460, 15, 80],
      secs: [
        ['split', { n: 3, jets: 2, coin: [[28, 10]] }],
        ['mirror', { v: 2, coin: [[27, 16]] }],
        ['kitchen', { order: [0, 1, 2, 0, 1], tm: 2500, hd: 1, coin: [[24, 16]] }],
        ['rail', { gap: 32, y: 12, y1: 8, sp: 1.6, pillars: [[10, 17], [18, 15], [25, 15]], coin: [[22, 10]] }],
        ['guide', { legs: [{ w: 30, b: [['v', 4, 0, 90, 50], ['v', 8, 0, 90, 50, 45], ['l', 12, 2], ['m', 16, 6, 150], ['l', 26, 1]] }, { w: 30, b: [['m', 3, 5, 140], ['l', 11, 1], ['v', 15, 0, 80, 44], ['h', 18, 4], ['v', 24, 0, 80, 44, 40]] }], coin: [[45, 16]] }],
        ['secret', { kind: 'flip' }],
        ['memo', { k: 4, seqs: [[2, 0, 3, 1], [1, 3, 0, 2, 3]], over: [{ t: 'red', g: 220, r: 75, wn: 50, a: 9, z: 8 }] }]
      ]
    },
    {
      name: 'Mind the Gap', place: 'Red Line metro, Sheikh Zayed Road', ar: 'مترو دبي', era: 'since 2009', twist: 'goat', world: 5, scene: 'metro', par: [480, 16, 84],
      secs: [
        ['tied', { jets: 1, pil: [[3, 2, 19], [3, 2, 18], [3, 3, 17], [3, 2, 18], [3, 2, 19]], coin: [[25, 13]] }],
        ['wild', { k: 3, per: 190, course: [[7, 14], [8, 14, 'm'], [8, 18, 'h'], [8, 14], [8, 13, 'c']], coin: [[27, 15]] }],
        ['chase', { course: ['p', 's', 'd', 'u', 'p', 'd', 's', 'p'], sp: 0.98, coin: [[12, 15]] }],
        ['photo', { per: 200, pl: [[14, 18, 2], [22, 18, 2], [16, 16, 6]], shots: [[[14.5, 32], [22.5, 32], [18.5, 64], [11, 0]], [[18.5, 64], [11, 36], [26, 36], [28, 0]], [[26, 0], [26, 26], [14.5, 68], [11, 0]], [[18.5, 100], [22.5, 32], [11, 36], [27, 0]], [[14.5, 68], [22.5, 68], [18.5, 64], [27, 0]]], coin: [[19, 11]] }],
        ['dark', { course: ['p', 'd', 's', 'h', 'l', 'u', 'p'], fu: 480, coin: [[14, 15]] }],
        ['secret', { kind: 'simon', hide: 'right' }],
        ['twins', { lim: 88, course: ['p_', '_p', 's_', '_s', 'p_'], over: [{ t: 'red', n2: 1, g: 190, r: 80, wn: 50, a: 15, z: 10 }] }]
      ]
    },
    {
      name: 'Top of the Towers', place: 'Rooftops, Sheikh Zayed Road', ar: 'شارع الشيخ زايد', era: 'now', twist: 'chaos', world: 5, scene: 'roof', par: [480, 16, 90],
      secs: [
        ['glide', { top: 6, gap: 20, jets: [[6, 6, 0], [12, 6, 50]], coin: [[24, 8]] }],
        ['echo', { coin: [[18, 13]] }],
        ['boat', { cargo: [-1, 1, -0.7, 1], every: 120, gap: 40, sp: 0.62, coin: [[30, 15]] }],
        ['leap', { hooks: [[4, 12, 2], [12, 11, 1], [20, 12, 2], [28, 11, 1]], coin: [[33, 8]] }],
        ['doors', { n: 5, sw: 5, tm: 560, coin: [[19, 17]] }],
        ['secret', { kind: 'rush', hide: 'down' }],
        ['bomb', { course: ['f', 'p', 'f', 'u', 'f'], f: 330, over: [{ t: 'red', g: 200, r: 70, wn: 50, a: 13, z: 12 }] }]
      ]
    },
    {
      name: 'The Claw', place: 'The last arcade in Dubai', ar: 'آخر صالة ألعاب', era: 'after closing time', world: 5, scene: 'claw', par: [560, 18, 90],
      secs: [
        ['mirror', { v: 3, coin: [[27, 16]] }],
        ['guide', { legs: [{ w: 26, b: [['l', 3, 1], ['v', 7, 0, 90, 50], ['m', 11, 6, 150], ['v', 21, 0, 90, 50, 45]] }, { w: 26, b: [['v', 3, 0, 80, 44], ['l', 7, 2], ['h', 11, 4], ['l', 18, 1], ['v', 22, 0, 90, 50]] }, { w: 28, b: [['m', 3, 6, 140], ['l', 12, 1], ['l', 15, 1], ['v', 19, 0, 80, 44], ['v', 23, 0, 80, 44, 40]] }], coin: [[44, 16]] }],
        ['body', { course: ['p', 's', 'h', 'u'], coin: [[12, 15]] }],
        ['heist', { v: 0.95, top: 1, cam: [[22, 1, 400]], coin: [[20, 12]] }],
        ['maze', { hunt: 62, coin: [[18, 16]] }],
        ['secret', { kind: 'odd' }],
        ['boss', { kind: 'claw', hp: 2200, puz: 'mirror', coin: [[25, 5]] }]
      ]
    }
  ];

  const cache = {};
  const CALM = ['race', 'tandem', 'wild', 'joust', 'boss', 'lure', 'ride', 'portal', 'glide', 'run', 'laser', 'weigh', 'vault', 'shaft', 'cord', 'crate', 'mix', ...Object.keys(Puz.SEC)];
  function minis(d, lv, one) {
    const at = (x, y) => d.g[y * d.W + x], busy = new Set(), block = (x, w = 1, p = 1) => { for (let i = x - p; i < x + w + p; i++) busy.add(i); };
    for (const k of ['vends', 'jets', 'levers']) for (const q of d[k]) block(q.x, 2, 1);
    for (const k of ['doors', 'plates', 'crates', 'blocks', 'ices', 'pads', 'winds', 'lasers', 'scales', 'frags', 'freezes']) for (const q of d[k]) block(q.x, q.w || 1, 0);
    for (const q of d.foes) if (q.k > 2) block(Math.min(q.x, q.x0), Math.abs(q.x1 - q.x0) + 2, 0);
    for (const q of d.cps) block(q.x - 1, 6, 0);
    const stop = new Set(); for (const k of ['plates', 'scales', 'frags', 'freezes', 'crates', 'pads', 'jets', 'lasers']) for (const q of d[k]) for (let i = -1; i <= (q.w || 1); i++) stop.add(q.x + i); for (const q of d.cps) for (let i = -1; i < 6; i++) stop.add(q.x + i);
    const calm = c => CALM.includes(c.type) || c.type === 'post' || one && c.type === 'split'; for (const c of d.secs) if (c.type !== 'boss' && calm(c)) for (let x = c.x; x < c.x + c.w; x++) stop.add(x);
    const open = x => x >= 0 && x < d.W && !stop.has(x) && (at(x, F) === 1 || at(x, F) === 2) && !at(x, F - 1);
    const solid = x => at(x, F) === 1 || at(x, F) === 2, reach = (a, b) => {
      let p = a, q = b; for (let i = 0; i < 14 && open(p - 1); i++) p--; for (let i = 0; i < 14 && open(q); i++) q++;
      for (let i = 1; i <= 3; i++) if (!solid(p - i)) { p = Math.max(p, p - i + 4); break; } for (let i = 0; i < 3; i++) if (!solid(q + i)) { q = Math.min(q, q + i - 3); break; }
      return [p, q];
    };
    for (const c of d.secs) {
      if (calm(c)) continue;
      const runs = []; let a = -1;
      for (let x = c.x; x <= c.x + c.w; x++) {
        const ok = x < c.x + c.w && !busy.has(x) && open(x) && !at(x, F - 2) && !at(x, F - 3);
        if (ok && a < 0) a = x;
        if (!ok && a >= 0) { const [p, q] = reach(a, x), l = Math.max(a, p), r = Math.min(x, q); if (r - l >= 3 && q - p >= 5) runs.push([l, r - l, p, q]); a = -1; }
      }
      for (const z of runs.sort((p, q) => q[1] - p[1] || p[0] - q[0]).slice(0, 3)) {
        const m = c.type === 'split' ? 2 : z[1] > 10 ? 4 : z[1] > 6 ? 3 : z[1] > 3 ? 2 : 1;
        for (let k = 0; k < m; k++) d.foes.push({ k: 6, x: z[0] + 0.5 + k * (z[1] - 1) / m, y: F, x0: z[0], x1: z[0] + z[1], a0: z[2], a1: z[3], re: 1200 });
      }
    }
    const e = d.exit.x; if (LEVELS[lv].twist !== 'karak') for (let k = 0; k < 3; k++) d.foes.push({ k: 6, x: e - 1 + k * 1.5, y: F, x0: e - 2, x1: e + 4, re: 1200 });
    for (const q of d.foes) if (q.k === 6 && q.a0 === undefined) { q.a0 = q.x0; q.a1 = q.x1; }
    d.mini = d.foes.filter(q => q.k === 6).length;
  }
  function def(lv, one) {
    const key = one ? lv + 100 : lv; if (cache[key]) return cache[key];
    const L = LEVELS[lv], b = builder(), d = b.d;
    let x = 0;
    for (const [type, o] of L.secs) {
      d.cps.push({ x: x + 1, y: F });
      b.sx = x; b.parts = null; const w = (one && ONE[type] || SEC[type])(b, x, o, one);
      for (const v of o.over || []) {
        if (one && v.n2) continue; const q = { cp: d.cps.length - 1, sx: x, ov: 1, ...v, x0: x + (v.a === undefined ? 9 : v.a), x1: x + w - (v.z === undefined ? 5 : v.z) };
        if (v.t === 'red') q.gx = q.x1 + 2; if (v.t === 'dark') { q.at = { x: x + v.at, y: F }; q.lamps = v.lp.map(a => ({ x: x + (a < 0 ? w + a : a), y: F })); } d.puz.push(q);
      }
      d.secs.push({ type, o, x, w, parts: b.parts });
      if (type === 'secret') { d.secret = { x, w, seq: o.seq, i: d.secs.length - 1, ...d.hidden }; delete d.hidden; }
      for (const q of o.coin || []) { const c = one && ONECOIN[type] ? ONECOIN[type](q) : q; d.coins.push({ x: x + c[0], y: c[1] }); }
      if (o.sign) d.signs.push({ x: x + 1, y: type === 'portal' || type === 'glide' ? F - 9 : F - 5, text: one && ONESIGN[type] || o.sign });
      x += w;
    }
    if (d.coins.length > 3) { const n = d.coins.length; d.coins = [d.coins[0], d.coins[n >> 1], d.coins[n - 1]]; }
    if (d.secret && d.secret.seq) { const c = d.secs[1] || d.secs[0]; d.signs.push({ x: c.x + 4, y: F - 8, seq: d.secret.seq, text: 'Somebody scratched four shapes into the wall.' }); }
    d.cps.push({ x: x + 1, y: F });
    b.ground(x, 12); d.exit = { x: x + 8, y: F };
    x += 12;
    d.W = x;
    d.g = new Uint8Array(x * ROWS);
    for (const [k, c] of d.tiles) { const [a, r] = k.split(',').map(Number); if (a >= 0 && a < x && r >= 0 && r < ROWS) d.g[r * x + a] = c; }
    minis(d, lv, one);
    delete d.tiles;
    d.world = L.world; d.scene = L.scene; d.name = L.name; d.karak = L.twist === 'karak'; d.twist = L.twist || '';
    return (cache[key] = d);
  }

  const add = L => { LEVELS.push(L); return LEVELS.length - 1; };
  return { F, def, add, LEVELS: LEVELS.map(({ secs, ...r }) => r) };
});
