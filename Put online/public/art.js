const Art = (() => {
  const T = 16, INK = '#1d1b1a';
  const SNACKS = [
    { name: 'FIZZO', kind: 'Berry soda', col: '#e8409a', dark: '#a3206a', light: '#ff9fd0', rope: '#ff5db0', power: 'Fizz blast', tip: 'Hold the power button to shake, let go to blast upward.' },
    { name: 'SHATTA', kind: 'Chilli crisps', col: '#e6332a', dark: '#9c1a1a', light: '#ff8a6b', rope: '#ff5a3c', power: 'Chilli dash', tip: 'A quick fiery dash, even in mid-air. Melts ice and burns cloth.' },
    { name: 'ZINGO', kind: 'Vitamin fizz', col: '#f2a416', dark: '#a8610a', light: '#ffd97a', rope: '#ffc02e', power: 'Super strong', tip: 'Pick up crates and friends, then throw them. Never slips on ice when holding a rope.' },
    { name: 'BATATA', kind: 'Potato crisps', col: '#2a9fd8', dark: '#17608f', light: '#9be2ff', rope: '#4cc3f5', power: 'Puff up', tip: 'Hold to float like a balloon. Friends can bounce on you.' }
  ];
  const SKIN = ['Classic', 'Classic'];
  const SKIN2 = ['Falooda cup', 'Samosa', 'Karak cup', 'Candyfloss'];
  const HATS = [
    { name: 'No hat', need: 0 },
    { name: 'Sun cap', need: 2, rows: ['...rrrrr...', '..rrrwwrr..', '..rrrwwrr..', '..dddddddrr'] },
    { name: 'Chef hat', need: 4, rows: ['..wwwwwww..', '.wwwwwwwww.', '.wwsswwsww.', '..wwwwwww..', '..sssssss..'] },
    { name: 'Party cone', need: 8, rows: ['.....y.....', '....bbb....', '....bpb....', '...bbbbb...', '...pbbbp...', '..bbbpbbb..'] },
    { name: 'Wool beanie', need: 12, rows: ['.....w.....', '...ggggg...', '..gggwggg..', '..wwwwwww..', '..sssssss..'] },
    { name: 'Shades', need: 16, low: 1, rows: ['kkkkkkkkkkk', '.kkkk.kkkk.', '..kk...kk..'] },
    { name: 'Gold crown', need: 24, rows: ['.y...y...y.', '.yy.yyy.yy.', '.yyyyryyyy.', '.ooooooooo.'] }
  ];
  const HPAL = { r: '#e23d3d', w: '#fff6e2', d: '#8f2020', s: '#d8c9a5', y: '#ffd23f', b: '#5b6ee1', p: '#ff9ad5', g: '#3c9d3a', k: INK, o: '#d08a1a' };
  const ROPES = [{ name: 'Plain', need: 0 }, { name: 'Candy twist', need: 3 }, { name: 'Beads', need: 6 }, { name: 'Party lights', need: 10 }, { name: 'Gold chain', need: 20 }];
  const SKIN_NEED = [14, 5, 9, 18];

  const SW = 24, SH = 26, cacheS = {};
  const DRAW = [
    [
      r => {
        r(9, 0, 6, 1, '#fff0a8'); r(8, 1, 8, 2, '#ffd23f'); for (let i = 8; i < 16; i += 2) r(i, 3, 1, 1, '#b8791a'); r(9, 3, 6, 1, '#e0a52a');
        r(10, 4, 4, 4, '#ffb3dc'); r(10, 5, 4, 3, '#e8409a'); r(10, 4, 1, 4, '#ffe1f2');
        for (let i = 0; i < 4; i++) r(9 - i, 8 + i, 6 + i * 2, 1, '#e8409a');
        r(5, 12, 14, 13, '#e8409a'); r(17, 11, 2, 14, '#a3206a'); r(5, 12, 2, 13, '#ff9fd0'); r(8, 9, 1, 3, '#ffe1f2');
        r(14, 9, 1, 1, '#ffd0e8'); r(12, 10, 1, 1, '#ffd0e8'); r(15, 23, 1, 1, '#ffd0e8'); r(8, 24, 1, 1, '#ffd0e8');
        r(5, 12, 14, 1, '#6a2fb0'); r(5, 13, 14, 8, '#fff4dc'); r(5, 21, 14, 1, '#6a2fb0');
        for (const [x, y] of [[9, 22], [12, 22], [10, 23], [13, 23]]) { r(x, y, 2, 2, '#6a2fb0'); r(x, y, 1, 1, '#b58cf0'); }
      },
      r => {
        r(15, 0, 2, 7, '#fff4dc'); r(15, 1, 2, 1, '#e23d3d'); r(15, 4, 2, 1, '#e23d3d'); r(7, 2, 8, 6, '#fff0f6'); r(6, 4, 11, 4, '#ffc9e2'); r(8, 1, 3, 2, '#e23d3d'); r(8, 3, 2, 2, '#fff');
        for (const [x, c] of [[12, '#8ee36b'], [10, '#ffd23f'], [14, '#8ee36b']]) r(x, 5, 1, 1, c); r(4, 8, 16, 2, '#dff4ff');
        for (let y = 10; y < 25; y++) { const i = Math.floor((y - 10) / 6); r(5 + i, y, 14 - i * 2, 1, y < 12 ? '#ff9fd0' : y < 20 ? '#fff4dc' : y < 23 ? '#e8409a' : '#a3206a'); } for (let x = 8; x < 16; x += 2) r(x, 22, 1, 2, '#ffe9c0'); r(5, 10, 1, 8, '#fff'); r(17, 11, 1, 8, '#d6b9a4');
      }
    ],
    [
      r => {
        r(2, 0, 20, 3, '#ffd23f'); for (let i = 2; i < 22; i += 2) { r(i, 0, 1, 1, '#b8791a'); r(i, 2, 1, 1, '#b8791a'); } r(3, 3, 18, 19, '#e6332a'); r(2, 5, 1, 4, '#e6332a'); r(21, 14, 1, 5, '#e6332a'); r(19, 3, 2, 19, '#9c1a1a'); r(3, 3, 2, 19, '#ff6a52');
        r(7, 5, 3, 2, '#ff9a3c'); r(6, 7, 6, 3, '#ff9a3c'); r(8, 4, 1, 1, '#ff9a3c'); r(12, 4, 2, 2, '#ff9a3c'); r(11, 5, 2, 4, '#ff9a3c'); r(7, 8, 4, 2, '#ffe27a');
        r(13, 5, 3, 2, '#3fae49'); r(16, 4, 1, 1, '#3fae49'); r(12, 7, 5, 2, '#ff2415'); r(11, 8, 4, 2, '#ff2415'); r(9, 9, 4, 1, '#ff2415'); r(13, 7, 2, 1, '#ffb3a3');
        r(4, 11, 16, 8, '#fff4dc'); r(4, 10, 16, 1, '#ffd23f'); r(4, 19, 16, 1, '#ffd23f');
        r(6, 20, 4, 2, '#ffb52e'); r(11, 20, 4, 2, '#ffb52e'); r(15, 21, 3, 1, '#ffb52e'); r(7, 20, 1, 1, '#c9501a'); r(13, 21, 1, 1, '#c9501a');
        r(2, 22, 20, 3, '#ffd23f'); for (let i = 3; i < 22; i += 2) { r(i, 22, 1, 1, '#b8791a'); r(i, 24, 1, 1, '#b8791a'); }
      },
      r => {
        for (let y = 1; y < 23; y++) { const w = Math.round(2 + y * 0.92); r(12 - w / 2, y, w, 1, '#e8a94f'); r(12 - w / 2, y, 2, 1, '#ffd58a'); r(12 + w / 2 - 2, y, 2, 1, '#b5702a'); } r(1, 22, 22, 3, '#d08a3a'); for (let x = 2; x < 22; x += 3) r(x, 23, 1, 2, '#9c6422');
        r(11, 5, 2, 2, '#c9803a'); r(9, 9, 1, 1, '#b5702a'); r(14, 8, 1, 1, '#b5702a'); r(6, 20, 1, 1, '#b5702a'); r(17, 20, 1, 1, '#b5702a'); r(6, 12, 12, 8, '#fff4dc'); r(2, 24, 6, 1, '#e6332a'); r(9, 24, 5, 1, '#3fae49'); r(15, 24, 6, 1, '#e6332a');
      }
    ],
    [
      r => {
        r(7, 0, 10, 4, '#f7f7f7'); r(7, 0, 10, 1, '#fff'); for (let i = 8; i < 17; i += 2) r(i, 1, 1, 3, '#b9c9d6'); r(7, 4, 10, 1, '#2f6fc0'); r(9, 5, 6, 2, '#c9690f');
        for (let i = 0; i < 3; i++) r(7 - i, 7 + i, 10 + i * 2, 1, '#d9780f'); r(4, 10, 16, 15, '#d9780f'); r(4, 10, 2, 15, '#ffc05c'); r(18, 9, 2, 16, '#8f4a08'); r(7, 8, 1, 2, '#ffdf9c');
        r(4, 11, 16, 2, '#2f6fc0'); r(4, 13, 16, 8, '#fff8c9'); r(4, 21, 16, 2, '#ffd21f');
        r(13, 19, 6, 6, '#fff8c9'); r(14, 18, 4, 8, '#ffe14d'); r(12, 20, 8, 4, '#ffe14d'); r(13, 19, 6, 6, '#ffe14d'); r(14, 20, 4, 4, '#fffbe0'); r(15, 20, 1, 4, '#ffe14d'); r(14, 21, 4, 1, '#ffe14d');
      },
      r => {
        for (const x of [7, 11, 15]) { r(x, 0, 1, 2, '#ffffffcc'); r(x + 1, 2, 1, 2, '#ffffffcc'); } r(4, 5, 15, 2, '#e9f7ff'); r(4, 7, 15, 3, '#c9853f'); r(4, 7, 15, 1, '#e8b983'); r(4, 10, 15, 8, '#fff4dc'); r(5, 18, 13, 4, '#c9853f'); r(6, 22, 11, 1, '#a8652a');
        r(4, 7, 1, 11, '#ffe3b8'); r(17, 8, 1, 13, '#8f5520'); r(19, 9, 3, 2, '#dff4ff'); r(21, 10, 2, 6, '#dff4ff'); r(19, 15, 3, 2, '#dff4ff'); r(2, 23, 19, 2, '#f7f7f7'); r(2, 24, 19, 1, '#f2a416');
      }
    ],
    [
      r => {
        r(3, 0, 18, 2, '#fff4dc'); for (let i = 3; i < 21; i += 2) r(i, 0, 1, 2, '#17608f'); r(2, 2, 20, 2, '#2a9fd8'); r(1, 4, 22, 17, '#2a9fd8'); r(2, 21, 20, 2, '#2a9fd8'); r(1, 5, 2, 14, '#9be2ff'); r(20, 4, 3, 17, '#17608f');
        r(5, 4, 8, 5, '#ffd23f'); r(4, 5, 10, 3, '#ffd23f'); r(5, 5, 7, 1, '#fff0a8'); r(6, 7, 1, 1, '#d99a1f'); r(10, 6, 1, 1, '#d99a1f'); r(12, 5, 8, 5, '#f2b83a'); r(11, 6, 10, 3, '#f2b83a'); r(13, 6, 6, 1, '#ffe27a'); r(14, 8, 1, 1, '#b8791a'); r(17, 7, 1, 1, '#b8791a');
        r(3, 11, 18, 8, '#fff4dc'); r(3, 10, 18, 1, '#e23d3d'); r(3, 19, 18, 1, '#e23d3d'); r(6, 20, 5, 3, '#c98a4a'); r(7, 20, 2, 1, '#e8b983'); r(13, 20, 5, 3, '#c98a4a'); r(14, 20, 2, 1, '#e8b983'); r(9, 22, 1, 1, '#8a5230');
        r(3, 23, 18, 2, '#fff4dc'); for (let i = 4; i < 21; i += 2) r(i, 23, 1, 2, '#17608f');
      },
      r => {
        r(6, 0, 12, 2, '#9be2ff'); r(3, 2, 18, 3, '#9be2ff'); r(1, 5, 22, 10, '#9be2ff'); r(2, 15, 20, 3, '#9be2ff'); r(5, 18, 14, 2, '#6cc4ee'); r(7, 1, 5, 2, '#dff6ff'); r(3, 4, 4, 3, '#dff6ff'); r(15, 3, 4, 2, '#6cc4ee'); r(19, 8, 3, 5, '#4aa9dc'); r(2, 11, 2, 3, '#6cc4ee'); r(9, 4, 5, 1, '#6cc4ee');
        r(4, 8, 16, 8, '#e9f9ff'); r(11, 20, 3, 5, '#fff4dc'); r(11, 21, 3, 1, '#e23d3d'); r(11, 23, 3, 1, '#e23d3d');
      }
    ]
  ];
  function sprite(k, skin) {
    const id = k + '/' + skin;
    if (cacheS[id]) return cacheS[id];
    const c = document.createElement('canvas'); c.width = SW + 2; c.height = SH + 2;
    const g = c.getContext('2d', { willReadFrequently: true });
    DRAW[k][skin]((x, y, w, h, q) => { g.fillStyle = q; g.fillRect(Math.round(x) + 1, y + 1, Math.round(w), h); });
    const d = g.getImageData(0, 0, SW + 2, SH + 2).data, on = (x, y) => x >= 0 && y >= 0 && x < SW + 2 && y < SH + 2 && d[(y * (SW + 2) + x) * 4 + 3] > 220;
    g.fillStyle = INK;
    for (let y = 0; y < SH + 2; y++) for (let x = 0; x < SW + 2; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
    return (cacheS[id] = c);
  }
  const FACE_Y = [[14, 13], [12, 13], [14, 11], [12, 9]], FACE_X = [[12, 12], [12, 12], [12, 11], [12, 12]], HEAD = [[0, 1], [0, 1], [0, 5], [0, 0]];

  function face(g, k, skin, mood, blink, look) {
    const y = FACE_Y[k][skin], c = FACE_X[k][skin] + look, r = (x, yy, w, h, q) => { g.fillStyle = q; g.fillRect(x, yy, w, h); }, eyes = f => { f(c - 5); f(c + 2); };
    if (mood === 'happy') { eyes(x => { r(x, y + 1, 1, 2, INK); r(x + 1, y, 1, 1, INK); r(x + 2, y + 1, 1, 2, INK); }); r(c - 2, y + 3, 4, 1, INK); r(c - 2, y + 4, 4, 2, '#c8323a'); r(c - 1, y + 5, 2, 1, '#ff8fa3'); }
    else if (mood === 'scared') { eyes(x => { r(x - 1, y - 1, 4, 4, INK); r(x, y, 2, 2, '#fff'); r(x + 1, y, 1, 1, INK); }); r(c - 1, y + 4, 2, 2, INK); }
    else if (mood === 'effort') { eyes(x => { r(x, y + 1, 3, 2, INK); }); r(c - 5, y - 1, 2, 1, INK); r(c - 3, y, 1, 1, INK); r(c + 3, y - 1, 2, 1, INK); r(c + 2, y, 1, 1, INK); r(c - 2, y + 4, 5, 2, INK); r(c - 1, y + 4, 1, 1, '#fff'); r(c + 1, y + 4, 1, 1, '#fff'); }
    else { if (blink) eyes(x => r(x, y + 2, 3, 1, INK)); else eyes(x => { r(x, y, 2, 3, INK); r(x, y, 1, 1, '#fff'); }); r(c - 2, y + 4, 1, 1, INK); r(c - 1, y + 5, 2, 1, INK); r(c + 1, y + 4, 1, 1, INK); }
    r(c - 7, y + 3, 2, 2, '#ff9fb0'); r(c + 5, y + 3, 2, 2, '#ff9fb0');
  }

  function character(g, o) {
    const { k, skin = 0, hat = 0, x, y, f = 1, sx = 1, sy = 1, rot = 0, mood = 'normal', t = 0, run = 0, air = false } = o;
    g.save();
    g.translate(x, y); if (rot) { g.translate(0, -13); g.rotate(rot); g.translate(0, 13); }
    g.scale(sx, sy);
    const a = Math.sin(run), l1 = air ? -1 : Math.round(Math.max(0, a) * 3), l2 = air ? 0 : Math.round(Math.max(0, -a) * 3);
    const o1 = air ? -1 : Math.round(Math.cos(run) * 2), o2 = air ? 1 : -o1, bob = run ? Math.round(Math.abs(Math.cos(run))) : 0;
    const foot = (fx, up) => { g.fillStyle = INK; g.fillRect(fx, -5 - up, 6, 5); g.fillStyle = SNACKS[k].dark; g.fillRect(fx + 1, -5 - up, 4, 4); g.fillStyle = '#fff4dc'; g.fillRect(fx + 1, -2 - up, 4, 1); };
    foot(-7 + (run ? o1 : 0), l1); foot(1 + (run ? o2 : 0), l2);
    g.translate(0, -bob);
    g.save(); if (f < 0) g.scale(-1, 1);
    g.translate(-12, -28);
    g.drawImage(sprite(k, skin), -1, -1);
    face(g, k, skin, mood, (t + k * 70) % 190 < 6, 1);
    const H = HATS[hat];
    if (H && H.rows) {
      const z = 1.4, top = H.low ? FACE_Y[k][skin] - 1 : HEAD[k][skin] + 2 - Math.round(H.rows.length * z), left = FACE_X[k][skin] + (H.low ? 1 : 0) - Math.round(5.5 * z);
      H.rows.forEach((row, yy) => [...row].forEach((c, xx) => { if (c !== '.') { g.fillStyle = HPAL[c]; const X = Math.round(xx * z), Y = Math.round(yy * z); g.fillRect(left + X, top + Y, Math.round((xx + 1) * z) - X, Math.round((yy + 1) * z) - Y); } }));
    }
    g.restore(); g.restore();
  }

  const FONT = { A: '757555', B: 0 };
  const GL = 'A:25755,B:65656,C:34443,D:65556,E:74647,F:74644,G:34553,H:55755,I:72227,J:11152,K:55655,L:44447,M:57755,N:65555,O:25552,P:65644,Q:25563,R:65655,S:34216,T:72222,U:55557,V:55552,W:55775,X:55255,Y:55222,Z:71247,0:75557,1:26227,2:61247,3:61216,4:55711,5:74616,6:34652,7:71222,8:25252,9:25316,%:51245,!:22202,&:25356'.split(',').reduce((m, q) => { const i = q.lastIndexOf(':'); m[q.slice(0, i)] = q.slice(i + 1); return m; }, {});
  function text(g, s, x, y, c, k = 1) {
    g.fillStyle = c;
    [...s].forEach((ch, i) => { const q = GL[ch]; if (q) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+q[r] & (4 >> b)) g.fillRect(x + (i * 4 + b) * k, y + r * k, k, k); });
  }
  function disc(g, x, y, r, c) { g.fillStyle = c; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.7)); g.fillRect(Math.round(x - w), Math.round(y + j), w * 2 + 1, 1); } }
  function rng(s) { return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  const WORLDS = [
    { sky: ['#101b3d', '#1a2d5c', '#27457d', '#3c669f', '#6493bf'], far: '#2c4a7d', far2: '#213a66', top: '#f4fbff', top2: '#bfe3f2', rock: '#4a6f96', rock2: '#3c5c80', line: '#2c4663', haz: '#d9f3ff', liquid: ['#4fb8dd', '#2b7fb0', '#d9f6ff'] },
    { sky: ['#2a0f24', '#4d1830', '#8a2c34', '#c9502f', '#f08a3a'], far: '#6e2433', far2: '#521a2b', top: '#ffb347', top2: '#e2662b', rock: '#7a4a35', rock2: '#63392b', line: '#42251f', haz: '#ffe0a3', liquid: ['#ff7a1f', '#c9330f', '#ffe27a'] }
  ];

  function tiles(D) {
    const W = WORLDS[D.world], c = document.createElement('canvas'); c.width = D.W * T; c.height = 30 * T;
    const g = c.getContext('2d'), r = rng(D.W * 7), at = (x, y) => x < 0 || x >= D.W ? 1 : y < 0 || y >= 30 ? 0 : D.g[y * D.W + x];
    const sol = v => v === 1 || v === 2;
    const px = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); };
    for (let y = 0; y < 30; y++) for (let x = 0; x < D.W; x++) {
      const v = at(x, y), X = x * T, Y = y * T;
      if (sol(v)) {
        px(X, Y, T, T, W.rock);
        const o = (y % 2) * 8;
        px(X, Y + 15, T, 1, W.rock2); px(X + (o + 7) % 16, Y, 1, T, W.rock2); px(X, Y + 7, T, 1, W.rock2); px(X + (o + 15) % 16, Y + 8, 1, 7, W.rock2);
        if (r() < 0.18) px(X + 2 + r() * 8, Y + 2 + r() * 8, 3, 2, W.rock2);
        if (r() < 0.1) px(X + 2 + r() * 9, Y + 9, 2, 2, W.top2 + '55');
        if (!sol(at(x, y - 1))) {
          if (v === 2) { px(X, Y, T, 5, '#c9f4ff'); px(X, Y, T, 1, '#fff'); px(X, Y + 5, T, 1, '#6fc4e0'); px(X + 3 + r() * 6, Y + 2, 4, 1, '#fff'); }
          else {
            px(X, Y, T, 4, W.top); px(X, Y + 4, T, 1, W.top2);
            for (let i = 0; i < T; i += 4) { const h = Math.floor(r() * 4); px(X + i, Y + 4, 4, h, W.top); px(X + i, Y + 4 + h, 4, 1, W.top2); }
          }
          px(X, Y - 1, T, 1, INK);
        }
        if (!sol(at(x, y + 1))) { px(X, Y + 15, T, 1, INK); if (D.world === 0 && y < 18 && r() < 0.45) { const h = 4 + r() * 7 | 0, q = X + 3 + r() * 8; px(q, Y + 16, 3, h * 0.6 | 0, '#d9f6ff'); px(q + 1, Y + 16, 1, h, '#fff'); } }
        if (!sol(at(x - 1, y))) px(X, Y, 1, T, INK);
        if (!sol(at(x + 1, y))) px(X + 15, Y, 1, T, INK);
      } else if (v === 3 || v === 10) {
        for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) {
          const w = v === 3 ? j + 1 : 8 - j, yy = v === 3 ? Y + 8 + j : Y + j;
          px(X + i * 8 + 4 - (w >> 1) - 1, yy, w + 2 > 8 ? 8 : w + 1, 1, INK); if (w > 2) px(X + i * 8 + 4 - (w >> 1), yy, w - 1, 1, W.haz);
        }
      } else if (v === 4) hook(g, X, Y, '#ffd23f', '#b8791a');
      else if (v >= 5 && v <= 8) { hook(g, X, Y, SNACKS[v - 5].col, SNACKS[v - 5].dark); px(X + 2, Y + 2, 3, 3, '#fff4dc'); }
      else if (v === 9) { px(X, Y - 1, T, 6, INK); px(X, Y, T, 4, D.world ? '#b5763c' : '#a9c9dd'); px(X, Y, T, 1, '#fff6'); px(X + 7, Y, 1, 4, INK + '66'); }
    }
    return c;
  }
  function hook(g, X, Y, c, d) {
    const px = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(X + x, Y + y, w, h); };
    px(0, 0, 16, 16, INK); px(1, 1, 14, 14, c); px(1, 12, 14, 3, d); px(13, 1, 2, 14, d); px(1, 1, 12, 1, '#fff8');
    px(4, 4, 8, 8, INK); px(5, 5, 6, 6, '#fff4dc'); px(6, 6, 4, 4, INK); px(7, 7, 2, 2, c);
  }

  function layer(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn((x, y, ww, hh, q) => { g.fillStyle = q; g.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); }, g, w, h); return c; }

  function skyline(world) {
    const W = WORLDS[world];
    return layer(640, 170, (px, g, w, h) => {
      const r = rng(31 + world);
      for (let x = 0; x < w; x += 18 + r() * 16) {
        const bw = 12 + r() * 18, bh = 24 + r() * 62;
        px(x, h - bh, bw, bh, W.far2);
        if (r() < 0.4) px(x + bw / 2 - 1, h - bh - 8, 2, 8, W.far2);
        for (let i = 0; i < bh / 9; i++) for (let j = 2; j < bw - 3; j += 5) if (r() < 0.35) px(x + j, h - bh + 4 + i * 9, 2, 3, world ? '#ffb45e' : '#9ad0f0');
      }
      const tower = (x, H) => { for (let i = 0; i < 9; i++) { const ww = 26 - i * 3, yy = h - H * (i / 9); px(x - ww / 2 + (i % 2 ? 1 : -1), h - H * ((i + 1) / 9), ww, yy - h + H * ((i + 1) / 9) + 1, W.far); } px(x - 1, h - H - 22, 2, 24, W.far); for (let i = 0; i < 14; i++) px(x - 3 + (i % 3) * 3, h - H * 0.85 + i * 8, 1, 2, world ? '#ffd98a' : '#cfeeff'); };
      tower(410, 128);
      for (let i = 0; i < 2; i++) { const x = 190 + i * 34, H = 84 - i * 16; for (let j = 0; j < H; j += 2) { const ww = Math.min(20, 2 + j * 0.45); px(x - ww / 2, h - H + j, ww, 2, W.far); } }
      for (let j = 0; j < 70; j++) { const q = Math.sin(j / 70 * Math.PI * 0.5) * 26; px(540 - q * 0.2, h - 70 + j, q + 4, 1, W.far); }
      const m = 60; px(m - 18, h - 30, 36, 30, W.far); disc(g, m, h - 32, 12, W.far); px(m - 1, h - 50, 2, 8, W.far); px(m - 30, h - 66, 5, 66, W.far); px(m + 25, h - 66, 5, 66, W.far); px(m - 31, h - 48, 7, 2, W.far); px(m + 24, h - 48, 7, 2, W.far);
    });
  }

  const sign = (px, g, x, y, w, s, bg, fg, k = 2) => { px(x, y, w, k * 5 + 8, INK); px(x + 1, y + 1, w - 2, k * 5 + 6, bg); px(x + 1, y + 1, w - 2, 1, '#fff6'); text(g, s, x + Math.floor((w - s.length * 4 * k + k) / 2), y + 4, fg, k); };
  const palm = (px, x, y, c, d) => { for (let i = 0; i < 44; i++) px(x + Math.sin(i * 0.05) * 4, y - i, 3, 1, i % 5 ? d : INK); for (const s of [-1, 1]) for (let q = 0; q < 3; q++) for (let i = 0; i < 18; i++) px(x + 4 + s * i, y - 46 - q * 4 + (i * i) * (0.035 + q * 0.012) - i * 0.25, 3, 2, c); };
  const awn = (px, x, y, w, a, b) => { for (let i = 0; i < w; i += 8) { px(x + i, y, 8, 10, (i / 8) % 2 ? a : b); px(x + i + 1, y + 10, 6, 2, (i / 8) % 2 ? a : b); } px(x - 1, y - 1, w + 2, 1, INK); };

  const SCENES = {
    baqala: (px, g, w, h) => {
      px(0, 60, w, h, '#24406a');
      for (let s = 0; s < 4; s++) {
        const x = 10 + s * 160;
        px(x, 70, 120, h - 70, INK); px(x + 2, 72, 116, h - 74, '#33588a');
        const r = rng(5 + s);
        for (let k = 0; k < 4; k++) { const y = 112 + k * 34; px(x + 2, y, 116, 4, '#7fb4d6'); px(x + 2, y + 4, 116, 1, INK);
          for (let i = 0; i < 9; i++) { const c = ['#e8409a', '#ffd23f', '#e6332a', '#2a9fd8', '#3c9d3a', '#f2a416', '#9b4fd6'][r() * 7 | 0], t = r() * 3 | 0, X = x + 6 + i * 12.5;
            if (t === 0) { px(X, y - 18, 9, 18, INK); px(X + 1, y - 17, 7, 16, c); px(X + 2, y - 12, 5, 5, '#fff4dc'); }
            else if (t === 1) { px(X + 2, y - 22, 4, 6, INK); px(X, y - 16, 8, 16, INK); px(X + 1, y - 15, 6, 14, c); px(X + 1, y - 10, 6, 4, '#fff4dc'); }
            else { px(X, y - 11, 10, 11, INK); px(X + 1, y - 10, 8, 9, c); px(X + 1, y - 10, 8, 2, '#fff8'); } } }
        awn(px, x - 4, 66, 128, '#fff4dc', s % 2 ? '#e23d3d' : '#29a99b');
      }
      sign(px, g, 180, 36, 104, 'BAQALA', '#e23d3d', '#ffd23f', 3); sign(px, g, 350, 42, 74, 'ICE 1 DH', '#fff4dc', '#2a6fb0', 2);
    },
    rink: (px, g, w, h) => {
      px(0, 90, w, h, '#2a3f78');
      for (let i = 0; i < 6; i++) { px(0, 100 + i * 14, w, 8, i % 2 ? '#33508c' : '#3b5c9c'); const r = rng(i + 3); for (let x = 0; x < w; x += 13) if (r() < 0.7) { const c = ['#ff8fa3', '#ffd23f', '#9be2ff', '#c9b0ff'][r() * 4 | 0]; px(x + 3, 92 + i * 14, 6, 8, c); px(x + 4, 88 + i * 14, 4, 4, '#e8b48a'); } }
      px(0, 188, w, 22, '#fff4dc'); px(0, 188, w, 2, INK); px(0, 206, w, 4, '#e23d3d'); px(0, 194, w, 5, '#29a99b');
      for (let x = 0; x < w; x += 160) { px(x + 20, 20, 60, 3, INK); for (let i = 0; i < 4; i++) { px(x + 24 + i * 15, 23, 8, 6, INK); px(x + 25 + i * 15, 29, 6, 3, ['#ff5db0', '#ffd23f', '#4cc3f5', '#8ee36b'][i]); } disc(g, x + 125, 48, 11, INK); disc(g, x + 125, 48, 10, '#bcd2ea'); px(x + 118, 44, 3, 3, '#fff'); px(x + 126, 50, 3, 3, '#ff9fd0'); px(x + 124, 41, 3, 3, '#9be2ff'); px(x + 125, 0, 1, 38, INK); }
      sign(px, g, 190, 60, 112, 'SKATE NIGHT', '#1d1b1a', '#ff5db0', 2); sign(px, g, 470, 60, 84, 'SKATES 5', '#ffd23f', INK, 2);
      px(0, 210, w, h, '#a9d8ea'); for (let x = 0; x < w; x += 22) px(x, 216 + (x % 3) * 8, 12, 1, '#fff');
    },
    plaza: (px, g, w, h) => {
      px(0, 60, w, h, '#50709c');
      for (let f = 0; f < 3; f++) { const y = 84 + f * 52; px(0, y, w, 44, '#3b557c'); for (let x = 0; x < w; x += 64) { px(x + 8, y + 6, 48, 38, INK); px(x + 9, y + 7, 46, 36, ['#ffe9b0', '#ffc9d8', '#c9f0e4'][(x / 64 + f) % 3]); awn(px, x + 9, y + 8, 46, ['#e23d3d', '#2a9fd8', '#9b4fd6'][(x / 64 + f * 2) % 3], '#fff4dc'); px(x + 16, y + 26, 8, 17, '#8a6a9c'); px(x + 34, y + 24, 12, 19, '#b5763c'); } px(0, y + 44, w, 4, '#dfe9f5'); for (let x = 0; x < w; x += 6) px(x, y + 38, 1, 7, '#dfe9f5'); }
      for (const X of [140, 460]) { px(X, 40, 30, 200, INK); px(X + 1, 41, 28, 200, '#c9a36a'); px(X - 4, 30, 38, 12, INK); px(X - 3, 31, 36, 10, '#e0bd85'); for (let i = 0; i < 14; i++) px(X + 15 - i, 16 + i, i * 2 + 1, 1, '#5f7fa8'); px(X + 10, 58, 10, 22, INK); px(X + 11, 59, 8, 20, '#7fb4d6'); px(X + 10, 100, 10, 22, INK); px(X + 11, 101, 8, 20, '#7fb4d6'); }
      px(170, 112, 290, 8, INK); px(170, 113, 290, 6, '#e0bd85'); for (let i = 0; i < 290; i += 2) px(170 + i, 60 + Math.pow((i - 145) / 145, 2) * -40 + 50, 2, 2, '#d9e6f2');
      sign(px, g, 258, 74, 108, 'BIG SALE', '#e23d3d', '#fff4dc', 3); sign(px, g, 30, 64, 70, 'ARCADE', '#9b4fd6', '#ffd23f', 2);
    },
    mall: (px, g, w, h) => {
      px(0, 40, w, h, '#2f4f86');
      px(40, 60, 250, 150, INK); px(43, 63, 244, 144, '#1c86b8'); const r = rng(9);
      for (let i = 0; i < 12; i++) px(43 + i * 20, 63, 6, 144, '#2f9fd0'); for (let i = 0; i < 16; i++) { const x = 52 + r() * 216, y = 72 + r() * 116, c = ['#ffd23f', '#ff7a59', '#ff9fd0', '#fff4dc'][r() * 4 | 0]; px(x, y, 9, 5, c); px(x - 3, y - 1, 3, 7, c); px(x + 6, y + 1, 1, 1, INK); } for (let i = 0; i < 20; i++) px(80 + i, 120 - Math.abs(10 - i) * 0.6, 2, 8 + (10 - Math.abs(10 - i)), '#8fb4c8'); px(96, 106, 4, 8, '#8fb4c8');
      for (let x = 310; x < 640; x += 82) { px(x, 66, 70, 144, INK); px(x + 2, 68, 66, 140, '#fff0c9'); px(x + 2, 68, 66, 20, ['#1d1b1a', '#9b1f4a', '#0f5f57', '#5b3a8c'][(x - 310) / 82 % 4]); text(g, ['WATCHES', 'PERFUME', 'ABAYAS', 'DATES'][(x - 310) / 82 % 4], x + 6, 72, '#ffd98a', 2); px(x + 10, 130, 16, 60, '#c9a36a'); px(x + 12, 120, 12, 10, '#8a6a4a'); px(x + 40, 150, 20, 40, '#b9d8e8'); px(x + 44, 142, 12, 8, '#ffd23f'); }
      for (let x = 0; x < w; x += 106) { px(x, 0, 12, h, INK); px(x + 1, 0, 10, h, '#dfeaf5'); px(x + 3, 0, 2, h, '#fff'); px(x + 8, 0, 2, h, '#a9c0d8'); }
      px(0, 40, w, 8, '#e9f2fa'); px(0, 48, w, 1, INK); for (let x = 20; x < w; x += 53) { px(x, 49, 10, 4, '#fff6c9'); }
    },
    ski: (px, g, w, h) => {
      px(0, 0, w, h, '#8fb7d8'); for (let x = 0; x < w; x += 40) { px(x, 0, 3, 50, '#6d94b8'); for (let i = 0; i < 40; i++) px(x + i, 20 + Math.abs(20 - i) * 0.8, 2, 2, '#6d94b8'); } px(0, 46, w, 4, '#5c81a6');
      for (let x = 0; x < w; x += 2) { const y = 120 + Math.sin(x / 640 * 6.283) * 34; px(x, y, 2, h - y, '#e9f5fc'); px(x, y, 2, 3, '#fff'); const y2 = 170 + Math.cos(x / 640 * 6.283) * 20; px(x, y2, 2, h - y2, '#cfe6f4'); }
      const tree = (x, y, s) => { px(x - 1, y, 3, 5, '#6b4630'); for (let k = 0; k < 3; k++) for (let i = 0; i < 7 * s; i++) px(x - i * 0.8, y - 7 * s * (k + 1) * 0.75 + i, i * 1.6 + 1, 1, i < 2 ? '#fff' : k % 2 ? '#2f7a5c' : '#276a50'); };
      for (let x = 24; x < w; x += 74) tree(x, 165 + Math.sin(x) * 14, 2.4);
      for (let x = 0; x < w; x++) px(x, 74 + Math.sin(x / 640 * 6.283) * 12, 1, 1, INK);
      for (let x = 40; x < w; x += 128) { const y = 74 + Math.sin(x / 640 * 6.283) * 12; px(x, y, 2, 14, INK); px(x - 9, y + 14, 20, 12, INK); px(x - 8, y + 15, 18, 5, '#e23d3d'); px(x - 8, y + 20, 18, 4, '#a8242a'); px(x - 5, y + 8, 5, 7, '#ffd23f'); px(x + 3, y + 8, 5, 7, '#29a99b'); }
      for (let x = 100; x < w; x += 210) { px(x, 186, 10, 14, INK); px(x + 2, 190, 6, 9, '#fff'); px(x + 3, 188, 1, 1, '#fff'); px(x + 6, 188, 1, 1, '#fff'); px(x + 4, 190, 3, 2, '#ff9a3c'); }
      sign(px, g, 280, 56, 92, 'SKI DUNE', '#1d3f78', '#fff', 2);
    },
    shawarma: (px, g, w, h) => {
      px(0, 80, w, h, '#4a2233');
      for (let i = 0; i < 4; i++) { const x = i * 160; px(x + 6, 50 + (i % 2) * 14, 148, h, INK); px(x + 7, 51 + (i % 2) * 14, 146, h, ['#7a3b3f', '#8c5238', '#6a3450', '#7d4a30'][i]);
        for (let a = 0; a < 5; a++) { px(x + 16 + a * 28, 66 + (i % 2) * 14, 16, 18, INK); px(x + 17 + a * 28, 67 + (i % 2) * 14, 14, 16, (a + i) % 3 ? '#ffcf7a' : '#3a2030'); px(x + 18 + a * 28, 88 + (i % 2) * 14, 12, 7, '#b9a59a'); }
        px(x + 14, 134, 132, 90, INK); px(x + 15, 135, 130, 88, '#ffdc94'); awn(px, x + 10, 128, 136, i % 2 ? '#3c9d3a' : '#e23d3d', '#fff4dc');
        px(x + 36, 148, 3, 60, '#9a9a9a'); for (let q = 0; q < 34; q++) px(x + 38 - (16 - q * 0.28), 154 + q, 2 * (16 - q * 0.28), 1, q % 4 < 2 ? '#a8562a' : '#c9773a'); px(x + 62, 152, 8, 42, INK); px(x + 63, 154, 6, 38, '#ff7a1f'); px(x + 64, 158, 3, 30, '#ffe27a');
        px(x + 86, 180, 50, 28, '#b5763c'); px(x + 86, 180, 50, 3, '#e0a860'); for (let q = 0; q < 4; q++) { px(x + 90 + q * 11, 172, 8, 8, ['#e8409a', '#f2a416', '#3c9d3a', '#e6332a'][q]); }
      }
      sign(px, g, 24, 104, 112, 'SHAWARMA', '#1d1b1a', '#ff8a3c', 3); sign(px, g, 190, 108, 92, 'JUICE 3 DH', '#3c9d3a', '#ffd23f', 2); sign(px, g, 350, 106, 96, 'OPEN LATE', '#1d1b1a', '#ff5db0', 2); sign(px, g, 516, 108, 80, 'GARLIC!', '#ffd23f', '#a8242a', 2);
      palm(px, 160, 206, '#2f5f3a', '#5c3a28'); palm(px, 476, 206, '#2f5f3a', '#5c3a28');
      px(250, 204, 54, 12, INK); px(251, 205, 52, 10, '#f5e6c4'); px(262, 194, 30, 11, INK); px(263, 195, 28, 9, '#9ecbe0'); px(251, 205, 52, 2, '#e23d3d'); disc(g, 262, 217, 4, INK); disc(g, 293, 217, 4, INK);
    },
    spice: (px, g, w, h) => {
      px(0, 60, w, h, '#5b2f28'); for (let x = 0; x < w; x += 128) { px(x, 64, 128, 8, '#3a1d18'); px(x + 4, 72, 10, h, '#8a5230'); px(x + 4, 72, 2, h, '#b5763c'); for (let i = 0; i < 100; i += 2) { const y = 110 - Math.sqrt(Math.max(0, 2500 - (i - 50) * (i - 50))) * 0.6; px(x + 18 + i, 72, 2, y - 72, '#8a5230'); px(x + 18 + i, y - 2, 2, 2, '#d99a52'); }
        const cs = ['#e6332a', '#ffc02e', '#b5561f', '#6b8f3a', '#f08a3a', '#8c2f5b'];
        for (let i = 0; i < 3; i++) { const X = x + 22 + i * 34, c = cs[(i + x / 128 * 2) % 6]; for (let q = 0; q < 18; q++) px(X + 14 - q * 0.75, 160 + q, q * 1.5 + 1, 1, c); px(X, 178, 28, 30, INK); px(X + 1, 179, 26, 28, '#c9a36a'); px(X + 1, 179, 26, 3, '#e6c48c'); px(X + 8, 190, 12, 8, '#fff4dc'); }
        const L = x + 68; px(L, 72, 1, 22, INK); px(L - 6, 94, 13, 16, INK); px(L - 5, 95, 11, 14, '#ffb347'); px(L - 2, 97, 5, 10, '#fff0a8'); }
      for (let i = 0; i < 12; i++) px(20 + i * 54, 72, 2, 10 + (i % 3) * 4, '#c8323a');
      sign(px, g, 160, 44, 100, 'SAFFRON', '#8c2f1a', '#ffd23f', 3); sign(px, g, 430, 48, 84, 'LOOMI 2 DH', '#3a1d18', '#ffcf7a', 2);
    },
    karama: (px, g, w, h) => {
      px(0, 70, w, h, '#5a2a3a'); for (let i = 0; i < 5; i++) { const x = i * 128, H = 46 + (i % 3) * 12; px(x, H, 124, h, INK); px(x + 1, H + 1, 122, h, ['#a86a4a', '#94584a', '#b5825a', '#8a5560', '#a3703f'][i]); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { px(x + 12 + a * 28, H + 12 + b * 28, 16, 16, INK); px(x + 13 + a * 28, H + 13 + b * 28, 14, 14, (a * 3 + b + i) % 4 ? '#4a2838' : '#ffcf7a'); px(x + 10 + a * 28, H + 29 + b * 28, 20, 2, '#d9b08a'); } disc(g, x + 100, H - 5, 6, '#d9d2c5'); px(x + 99, H - 3, 2, 6, INK);
        px(x + 6, 146, 112, 80, '#ffe2a3'); awn(px, x + 4, 138, 120, ['#2a9fd8', '#e23d3d', '#9b4fd6', '#3c9d3a', '#f2a416'][i], '#fff4dc'); for (let q = 0; q < 6; q++) { const X = x + 12 + q * 18, c = ['#e8409a', '#1d1b1a', '#b5763c', '#2a9fd8', '#e6332a', '#ffd23f'][(q + i) % 6]; px(X + 3, 158, 6, 6, INK); px(X + 4, 160, 4, 4, '#ffe2a3'); px(X, 163, 13, 12, INK); px(X + 1, 164, 11, 10, c); } for (let q = 0; q < 5; q++) { const X = x + 14 + q * 21; px(X, 186, 14, 18, ['#fff4dc', '#ff9fd0', '#9be2ff', '#ffd98a', '#8ee36b'][(q + i) % 5]); px(X - 3, 186, 20, 6, ['#fff4dc', '#ff9fd0', '#9be2ff', '#ffd98a', '#8ee36b'][(q + i) % 5]); } }
      sign(px, g, 20, 120, 88, 'GOOD PRICE', '#e23d3d', '#fff4dc', 2); sign(px, g, 276, 120, 84, '3 FOR 10', '#ffd23f', '#a8242a', 2); sign(px, g, 530, 120, 92, 'COPY WATCH', '#1d1b1a', '#8ee36b', 2);
    },
    village: (px, g, w, h) => {
      const X = 320, Y = 104; for (let a = 0; a < 360; a += 2) { const q = a * Math.PI / 180; px(X + Math.cos(q) * 78, Y + Math.sin(q) * 78, 3, 3, '#ff9fd0'); px(X + Math.cos(q) * 70, Y + Math.sin(q) * 70, 2, 2, '#7a3f6a'); } for (let a = 0; a < 12; a++) { const q = a * Math.PI / 6; for (let r = 0; r < 78; r += 2) px(X + Math.cos(q) * r, Y + Math.sin(q) * r, 1, 1, '#c97aa5'); const gx = X + Math.cos(q) * 78, gy = Y + Math.sin(q) * 78; px(gx - 6, gy, 13, 11, INK); px(gx - 5, gy + 1, 11, 9, ['#ffd23f', '#4cc3f5', '#8ee36b', '#ff7a59'][a % 4]); px(gx - 4, gy + 2, 9, 3, '#fff8'); } for (let i = 0; i < 120; i++) { px(X - i * 0.45, Y + i, 4, 1, '#c9a36a'); px(X + i * 0.45, Y + i, 4, 1, '#c9a36a'); } disc(g, X, Y, 8, '#ffd23f');
      const dome = (x, ww, c, d) => { px(x, 150, ww, 80, INK); px(x + 1, 151, ww - 2, 80, c); disc(g, x + ww / 2, 148, ww / 4 | 0, INK); disc(g, x + ww / 2, 148, (ww / 4 | 0) - 1, d); px(x + ww / 2, 148 - ww / 4 - 10, 1, 10, INK); for (let i = 8; i < ww - 14; i += 20) { px(x + i, 176, 12, 34, INK); px(x + i + 1, 178, 10, 32, '#ffcf7a'); px(x + i + 3, 174, 6, 3, INK); } };
      dome(10, 90, '#b5554a', '#29a99b'); dome(120, 84, '#c98a3a', '#e8409a'); dome(440, 88, '#7a4a8c', '#ffd23f'); dome(545, 84, '#3f7a6a', '#ff7a59');
      for (let x = 0; x < w; x += 8) { px(x, 136 + Math.sin(x / 80 * 3.14) * 6, 2, 2, ['#ffd23f', '#ff5db0', '#4cc3f5', '#8ee36b'][x / 8 % 4]); }
      sign(px, g, 20, 122, 68, 'PEARLS', '#1d1b1a', '#9be2ff', 2); sign(px, g, 450, 122, 68, 'HONEY', '#1d1b1a', '#ffd23f', 2);
    },
    gold: (px, g, w, h) => {
      px(0, 50, w, h, '#4a2420'); for (let x = 0; x < w; x += 16) { px(x, 50, 3, 16, '#8a5230'); } px(0, 50, w, 4, '#b5763c'); px(0, 64, w, 3, '#b5763c');
      for (let i = 0; i < 5; i++) { const x = i * 128 + 6; px(x, 84, 114, 130, INK); px(x + 2, 86, 110, 126, '#2c1216'); px(x + 2, 86, 110, 4, '#fff0a8'); for (let r = 0; r < 3; r++) { const y = 98 + r * 36; px(x + 6, y + 26, 102, 3, '#b5763c'); for (let q = 0; q < 4; q++) { const X = x + 18 + q * 25; px(X - 8, y, 17, 24, '#7a1f2c'); for (let a = 0; a < 14; a++) { const t = a / 13 * Math.PI; px(X - Math.cos(t) * 6, y + 4 + Math.sin(t) * (8 + (q + r) % 3 * 2), 2, 2, '#ffd23f'); } px(X - 1, y + 13 + (q + r) % 3 * 2, 3, 4, (q + i) % 3 ? '#fff0a8' : '#8ee3d0'); } } }
      for (let x = 64; x < w; x += 128) { px(x, 67, 1, 10, INK); px(x - 5, 76, 11, 13, INK); px(x - 4, 77, 9, 11, '#ffd23f'); px(x - 1, 79, 3, 7, '#fff'); }
      sign(px, g, 132, 24, 116, 'GOLD 22K', '#1d1b1a', '#ffd23f', 3); sign(px, g, 400, 28, 92, 'NO BARGAIN', '#8c1f2c', '#fff0a8', 2);
    }
  };
  function scene(D) { return layer(640, 260, (px, g, w, h) => SCENES[D.scene](px, g, w, h)); }

  function boss(g, type, x, y, t, o) {
    const px = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
    const hurt = o.hurt > 0, flash = hurt && (t >> 2) % 2, bob = Math.round(Math.sin(t * 0.05) * 2), sh = hurt ? Math.round(Math.sin(t * 1.3) * 3) : 0;
    g.save(); g.translate(sh, 0);
    const D = (a, b, r, c) => disc(g, x + a, y + b, r, c);
    const eyes = (yy, w) => {
      if (hurt) { for (const s of [-1, 1]) { px(s * w - 3, yy - 2, 2, 2, INK); px(s * w + 2, yy - 2, 2, 2, INK); px(s * w - 1, yy, 3, 2, INK); px(s * w - 3, yy + 2, 2, 2, INK); px(s * w + 2, yy + 2, 2, 2, INK); } px(-4, yy + 9, 9, 6, INK); px(-2, yy + 11, 5, 3, '#e23d3d'); }
      else { for (const s of [-1, 1]) { px(s * w - 4, yy - 4, 9, 9, INK); px(s * w - 3, yy - 3, 7, 7, '#fff'); px(s * w - 1 + o.look * 2, yy - 1, 3, 4, INK); for (let i = 0; i < 8; i++) px(s * w - 4 + i, yy - 7 + (s < 0 ? i * 0.5 : 3.5 - i * 0.5), 2, 2, INK); } px(-7, yy + 9, 15, 5, INK); for (let i = 0; i < 4; i++) px(-6 + i * 4, yy + 9, 2, 2, '#fff'); }
    };
    if (type === 'ice') {
      for (let i = 0; i < 30; i++) { const w = 44 - i * 0.5; px(-w / 2, 30 + i, w, 1, INK); px(-w / 2 + 1, 30 + i, w - 2, 1, (i >> 2) % 2 ? '#e0a860' : '#c9853f'); }
      const S = [['#ff9fc4', '#ffc9de'], ['#9be2c9', '#cff7e6'], ['#fff0c9', '#fffbe9']];
      if (o.hp > 2) { D(0, -42 + bob, 18, INK); D(0, -42 + bob, 17, flash ? '#fff' : S[2][0]); D(-5, -48 + bob, 5, S[2][1]); D(0, -62 + bob, 5, INK); D(0, -62 + bob, 4, '#e23d3d'); px(1, -74 + bob, 2, 9, '#3c9d3a'); }
      if (o.hp > 1) { D(0, -16 + bob, 23, INK); D(0, -16 + bob, 22, flash ? '#fff' : S[1][0]); D(-8, -24 + bob, 6, S[1][1]); }
      D(0, 14, 29, INK); D(0, 14, 28, flash ? '#fff' : S[0][0]); D(-11, 3, 7, S[0][1]); for (let i = 0; i < 6; i++) { const X = -24 + i * 9; px(X, 34, 7, 5 + (i % 3) * 4, S[0][0]); }
      eyes(10, 11);
    } else {
      const c = flash ? '#fff' : '#f2b21d', d = '#b5740d', l = '#fff0a8';
      D(0, 22, 31, INK); D(0, 22, 30, d); D(-2, 20, 27, c); D(-12, 10, 7, l);
      px(-12, -30 + bob, 25, 26, INK); px(-11, -30 + bob, 23, 26, c); px(-11, -30 + bob, 4, 26, l); px(8, -30 + bob, 4, 26, d);
      px(-16, -36 + bob, 33, 7, INK); px(-15, -35 + bob, 31, 5, d); for (let i = 0; i < 16; i++) { px(-i * 0.8 - 1, -52 + bob + i, i * 1.6 + 3, 1, INK); if (i > 1) px(-i * 0.8, -52 + bob + i, i * 1.6 + 1, 1, c); } D(0, -55 + bob, 3, INK); D(0, -55 + bob, 2, '#e23d3d');
      for (const q of [0, 1]) for (let i = 0; i < 30; i++) { const X = -26 - i * 0.8, Y = 10 - i * 1.1 + bob * (i / 30), w = 11 - i * 0.16; px(X + q, Y + q, w - q * 2, 7 - q * 2, q ? (i > 25 ? l : c) : INK); }
      for (const q of [0, 1]) for (let i = 0; i < 26; i++) { const z = i / 25 * Math.PI; px(26 + Math.sin(z) * 16 + q, -14 + i * 1.6 + q, 7 - q * 2, 5 - q * 2, q ? c : INK); }
      px(-30, 40, 61, 4, INK); for (let i = 0; i < 9; i++) px(-26 + i * 6, 36, 3, 3, i % 2 ? '#e23d3d' : l);
      eyes(14, 11);
    }
    g.restore();
  }

  const GUN = {
    soda: ['................', '....kkkkkk......', '...krrrrrrkkkk..', '..krwwwwwwrsssk.', '..krwrrrrwrsssk.', '..krwwwwwwrkkkk.', '...krrrrrrk.....', '....kkddkk......', '.....kddk.......', '.....kkkk.......'],
    chilli: ['.............kk.', '...........kkggk', '..kkkkkkkkkrrgk.', '.kddddddddrrrrk.', 'kdoooooooodrrk..', 'kdddddddddddk...', '.kkkkddkkkkk....', '....kddk........', '....kddk........', '.....kk.........'],
    peas: ['................', '.kkkkkkkkkkkkkk.', 'kggggggggggssssk', 'kgwggwgggggkkkkk', 'kggggggggggssssk', '.kkkkkgkkkkkkkk.', '....kbbk........', '...kbbk.........', '...kkk..........', '................'],
    khubz: ['.....kkkkkk.....', '...kkyyyyyykk...', '..kyysyyyysyyk..', '.kyyyyysyyyyyyk.', '.kysyyyyyyysyyk.', '.kyyyysyyyyyyyk.', '..kyyyyyysyyyk..', '...kkyyyyyykk...', '.....kkkkkk.....', '................'],
    straw: ['................', '................', '.kk..........kk.', 'krrkkkkkkkkkkwwk', 'krwrwwrrwwrrwwrk', 'krrkkkkkkkkkkwwk', '.kkbbk.......kk.', '..kbbk..........', '..kkk...........', '................'],
    gum: ['......kkkk......', '....kkppppkk....', '...kppwwppppk...', '..kppwwpppyppk..', '..kpppppppyyyk..', '..kppyypppppyk..', '..kppppyppppdk..', '...kppppppddk...', '....kkddddkk....', '......kkkk......'],
    garlic: ['...kk...........', '..kwwk..........', '..kwwkkkkkkk....', '.kwwwwkssssskk..', 'kwwswwwkkkkssk..', 'kwwswwwk..kkkk..', 'kwwswwwk........', '.kwwwwk.........', '.kkkkkk.........', '................'],
    popcorn: ['..kk.kkk.kk.....', '.kwykwywkywk....', '.kywwykwwywk....', '.krwrwrwrwrkkkk.', '.krwrwrwrwrsssk.', '.krwrwrwrwrsssk.', '..kwrwrwrwkkkkk.', '..krwrwrwrk.....', '..kkkkkkkkk.....', '................'],
    skewer: ['................', '................', '...kk.kkk.kk....', '..krrkgggkook...', 'kkkrrkgggkookkkk', 'sssrrkgggkoossss', 'kkkrrkgggkookkkk', '..krrkgggkook...', '...kk.kkk.kk....', '................'],
    loomi: ['..kkk......kkk..', '.kssskkkkkksssk.', '..kkkbbbbbbkkk..', '...kbbobbobbk...', '...kboobbbbbk...', '...kbbbbbobbk...', '...kbbobbbbdk...', '....kbbbbddk....', '.....kkkkkk.....', '................'],
    rocket: ['................', '.oo.kkkkkkkkk...', 'oyokrrwwrrwwrkk.', 'yyykrrwwrrwwrrrk', 'yyykrrwwrrwwrrrk', 'oyokrrwwrrwwrkk.', '.oo.kkkkkkkkk...', '...kbbk.........', '...kkkk.........', '................'],
    dates: ['................', '..kkkkk.........', '.kbbbbbkkkkkkk..', 'kbbobbbbksssssk.', 'kbbbbbobksssssk.', 'kbobbbbbkkkkkk..', '.kbbbbbkddk.....', '..kkkkkkddk.....', '.......kkkk.....', '................']
  };
  const GPAL = { k: INK, r: '#e23d3d', w: '#fff4dc', d: '#8f2020', s: '#b9c9d6', g: '#4caf50', o: '#ff9a3c', b: '#8a5230', y: '#f2cf8a', p: '#ff7ab8' };
  function weapon(g, id, x, y, f = 1) { g.save(); g.translate(x, y); if (f < 0) g.scale(-1, 1); GUN[id].forEach((r, yy) => [...r].forEach((c, xx) => { if (c !== '.') { g.fillStyle = GPAL[c]; g.fillRect(xx - 8, yy - 5, 1, 1); } })); g.restore(); }

  return { weapon, T, INK, SNACKS, HATS, ROPES, SKIN2, SKIN_NEED, WORLDS, sprite, character, tiles, hook, skyline, scene, boss, text, disc, rng };
})();
