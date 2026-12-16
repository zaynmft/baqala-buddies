(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.Levels = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const F = 20, ROWS = 30;

  function builder() {
    const d = {
      tiles: new Map(), hooks: [], doors: [], plates: [], freezes: [], crumbles: [], ices: [], rails: [], cords: [], crates: [],
      vends: [], cps: [], coins: [], waters: [], jets: [], lavas: [], signs: [], secs: [], boss: null, exit: null, W: 0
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

    boss(b, x, o) {
      const w = 46, A = x + 10;
      b.ground(x, 10); b.ground(A, 30);
      b.fill(A - 1, 0, 1, 16); b.add('doors', { x: A - 1, y: 16, w: 1, h: 4, src: [], entry: true });
      b.fill(A + 2, 14, 5, 1, 9); b.fill(A + 23, 14, 5, 1, 9); b.fill(A + 11, 11, 8, 1, 9);
      b.hook(A + 8, 9); b.hook(A + 21, 9);
      const c = [[4, 9], [25, 9], [2, 7], [27, 7], [6, 4], [23, 4]].map(q => b.add('cords', { x: A + q[0], y: q[1] }));
      b.d.boss = { type: o.surge ? 'gold' : 'ice', x0: A, x1: A + 30, cp: b.d.cps.length - 1, flood: 17, rack: A + 1, hp: o.hp, phases: [[c[0], c[1]], [c[2], c[3]], [c[4], c[5]]] };
      b.ground(A + 30, 6); b.fill(A + 30, 0, 1, 16);
      b.add('doors', { x: A + 30, y: 16, w: 1, h: 4, src: [], boss: true });
      return w;
    }
  };

  const LEVELS = [
    {
      name: 'The Freezer Door', place: 'Corner baqala, Satwa', ar: 'بقالة السطوة', era: 'then and now', world: 0, scene: 'baqala', par: [150, 4, 34],
      secs: [
        ['swing', { gap: 9, hooks: [[4, 14]], coin: [[12, 17]], sign: 'Click or press J near a ring block to grapple. Jump to let go.' }],
        ['split', { n: 1, sign: 'One holds the plate, one goes through.' }],
        ['wall', { h: 7, coin: [[13, 8]], sign: 'Too high? Swap snacks at the machine, then haul the others up.' }],
        ['leap', { hooks: [[4, 12, 0], [11, 12, 1]], coin: [[16, 8]], sign: 'Coloured blocks only fit one snack. Grapple your friend instead.' }]
      ]
    },
    {
      name: 'Skate Night', place: 'Al Nasr Leisureland ice rink, Oud Metha', ar: 'عود ميثاء', era: 'since 1979', world: 0, scene: 'rink', par: [190, 6, 44],
      secs: [
        ['swing', { gap: 18, ice: 1, hooks: [[4, 13], [13, 13]], coin: [[17, 18]], sign: 'Ice is slippery. Standing on it will not hold a rope for you.' }],
        ['freeze', { a: 10, b: 12, hold: 50, coin: [[21, 14]], sign: 'The plate keeps the water frozen. Who goes first?' }],
        ['wall', { h: 7, ice: 1 }],
        ['cord', { coin: [[13, 15]], sign: 'Grapple the bell and reel in to hold the door open.' }]
      ]
    },
    {
      name: 'Bridge to Nowhere', place: 'Lamcy Plaza, Oud Metha', ar: 'لامسي بلازا', era: 'early 2000s', world: 0, scene: 'plaza', par: [230, 7, 50],
      secs: [
        ['crate', { gap: 8, coin: [[14, 9]], sign: 'The strong one can carry. Ropes can drag a crate too.' }],
        ['rail', { gap: 22, y: 11, sp: 1, coin: [[19, 15]], sign: 'Catch the trolley.' }],
        ['split', { n: 2, jets: 1, coin: [[17, 10]] }],
        ['leap', { hooks: [[4, 12, 2], [11, 11, 3], [18, 12, 2]] }]
      ]
    },
    {
      name: 'Thin Ice', place: 'The big mall ice rink, Downtown', ar: 'وسط المدينة', era: 'now', world: 0, scene: 'mall', par: [260, 8, 60],
      secs: [
        ['melt', { coin: [[20, 12]], sign: 'Chilli melts ice. It grows back in ten seconds.' }],
        ['glide', { top: 8, gap: 15, coin: [[24, 12]], sign: 'A puffed up bag glides, and it can carry a passenger.' }],
        ['freeze', { a: 13, b: 14, hold: 26, jets: [[6, 0]] }],
        ['leap', { hooks: [[4, 12, 1], [12, 12, 0], [20, 12, 1]], ice: 1, coin: [[25, 9]] }]
      ]
    },
    {
      name: 'The Brain Freeze', place: 'Indoor ski slope, Al Barsha', ar: 'البرشاء', era: 'since 2005', world: 0, scene: 'ski', par: [270, 9, 60],
      secs: [
        ['swing', { gap: 27, hooks: [[4, 12], [13, 12], [22, 12]], pillars: [[9, 18]], coin: [[17, 17]] }],
        ['wall', { h: 7, ice: 1, coin: [[13, 7]] }],
        ['cord', { jets: 1 }],
        ['boss', { hp: 2400, coin: [[25, 5]] }]
      ]
    },
    {
      name: 'Extra Garlic', place: 'Shawarma street, Al Dhiyafah', ar: 'شارع الضيافة', era: 'then and now', world: 1, scene: 'shawarma', par: [250, 8, 56],
      secs: [
        ['swing', { gap: 18, crumble: 1, hooks: [[4, 13], [13, 13]], coin: [[17, 18]], sign: 'Burnt blocks crumble once you grab them.' }],
        ['split', { n: 2, jets: 2, coin: [[17, 10]], sign: 'Watch the rhythm of the flames.' }],
        ['rail', { gap: 24, y: 10, sp: 1.2, pillars: [[10, 17], [17, 16]], coin: [[21, 13]], sign: 'Reel in to clear the skewers.' }],
        ['wall', { h: 7 }]
      ]
    },
    {
      name: 'Hot Pepper Rising', place: 'Spice Souk, Deira', ar: 'سوق التوابل', era: 'then and now', world: 1, scene: 'spice', par: [260, 9, 60],
      secs: [
        ['melt', { net: 1, coin: [[20, 12]] }],
        ['shaft', { sp: 0.09, coin: [[10, 14]], sign: 'The chilli oil rises once you climb in. Nobody gets left behind.' }],
        ['leap', { hooks: [[4, 12, 0], [12, 11, 1], [20, 12, 0]], coin: [[25, 8]] }],
        ['crate', { gap: 10 }]
      ]
    },
    {
      name: 'Best Price My Friend', place: 'Karama Market', ar: 'سوق الكرامة', era: 'early 2000s', world: 1, scene: 'karama', par: [300, 10, 70],
      secs: [
        ['glide', { top: 7, gap: 17, jets: [[6, 6, 0], [11, 5, 50]], coin: [[24, 9]] }],
        ['cord', { jets: 1, coin: [[13, 15]] }],
        ['split', { n: 3, jets: 2, coin: [[28, 10]] }],
        ['swing', { gap: 27, crumble: 1, hooks: [[4, 12], [13, 12], [22, 12]] }]
      ]
    },
    {
      name: 'Last Ride', place: 'Global Village', ar: 'القرية العالمية', era: 'since 1997', world: 1, scene: 'village', par: [320, 11, 76],
      secs: [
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
        ['boss', { surge: 1, hp: 3000, coin: [[25, 4]] }]
      ]
    }
  ];

  const cache = {};
  function def(lv) {
    if (cache[lv]) return cache[lv];
    const L = LEVELS[lv], b = builder(), d = b.d;
    let x = 0;
    for (const [type, o] of L.secs) {
      d.cps.push({ x: x + 1, y: F });
      const w = SEC[type](b, x, o);
      d.secs.push({ type, o, x, w });
      for (const c of o.coin || []) d.coins.push({ x: x + c[0], y: c[1] });
      if (o.sign) d.signs.push({ x: x + 1, y: F - 5, text: o.sign });
      x += w;
    }
    d.cps.push({ x: x + 1, y: F });
    b.ground(x, 12); d.exit = { x: x + 8, y: F };
    x += 12;
    d.W = x;
    d.g = new Uint8Array(x * ROWS);
    for (const [k, c] of d.tiles) { const [a, r] = k.split(',').map(Number); if (a >= 0 && a < x && r >= 0 && r < ROWS) d.g[r * x + a] = c; }
    delete d.tiles;
    d.world = L.world; d.scene = L.scene; d.name = L.name;
    return (cache[lv] = d);
  }

  return { F, def, LEVELS: LEVELS.map(({ secs, ...r }) => r) };
});
