const Wear = (() => {
  const INK = Hero.INK, Z = 8, PAD = 21, TAU = Math.PI * 2, oval = Hero.oval, cache = {}, skins = {};
  const at = [
    { hx: 12, hy: 1.6, hw: 1.08, ey: 13, ny: 18.6, nw: 8.2 },
    { hx: 11.2, hy: 1.8, hw: 0.98, ey: 17.6, ny: 21.4, nw: 9 },
    { hx: 12, hy: 2.6, hw: 0.86, ey: 16, ny: 20.6, nw: 8.4 },
    { hx: 12, hy: 1.4, hw: 1.08, ey: 10.4, ny: 16, nw: 10.4 }
  ];
  const lin = (c, x0, y0, x1, y1, ...s) => { const q = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => q.addColorStop(i / (s.length - 1), v)); return q; };
  const shape = (c, f, d, w = 1.7) => { c.beginPath(); d(c); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.fillStyle = f; c.fill(); };
  const line = (c, col, w, ...p) => { c.beginPath(); p.forEach((q, i) => i ? q.length > 2 ? c.quadraticCurveTo(...q) : c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };
  const poly = (...p) => c => { p.forEach((q, i) => i ? q.length === 6 ? c.bezierCurveTo(...q) : q.length === 4 ? c.quadraticCurveTo(...q) : c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
  const ball = (c, x, y, r, f, hi = '#ffffffaa') => { oval(c, x, y, r + 0.85, r + 0.85, INK); oval(c, x, y, r, r, f); oval(c, x - r * 0.3, y - r * 0.35, r * 0.36, r * 0.26, hi); };
  const star = (c, x, y, r, f, n = 5, w = 1.5) => shape(c, f, q => { for (let k = 0; k < n * 2; k++) { const a = k * Math.PI / n - Math.PI / 2, z = k % 2 ? r * 0.48 : r; q[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * z, y + Math.sin(a) * z); } q.closePath(); }, w);
  const coin = (c, x, y, r) => { oval(c, x, y, r + 0.9, r + 0.9, INK); oval(c, x, y, r, r, '#c98a12'); oval(c, x - 0.15, y - 0.2, r * 0.86, r * 0.86, '#ffd23f'); oval(c, x, y, r * 0.62, r * 0.62, '#e8a81e'); shape(c, '#fff3b0', q => { q.moveTo(x - r * 0.12, y - r * 0.42); q.quadraticCurveTo(x + r * 0.5, y - r * 0.1, x + r * 0.1, y + r * 0.42); q.lineTo(x - r * 0.3, y + r * 0.42); q.quadraticCurveTo(x + r * 0.1, y, x - r * 0.12, y - r * 0.42); }, 0.3); };

  const HATS = [
    { name: 'None', need: 0 },
    { name: 'Snapback', need: 2, d: c => {
      shape(c, lin(c, 0, -1, 0, 3, '#c62f3a', '#8f1c28'), poly([2, 0.4], [9, -1.4, 15.4, 1.4], [15.6, 2.8, 14, 2.9], [8, 1.2, 1, 2.4]));
      shape(c, lin(c, -9, 0, 9, 0, '#a8242a', '#ff5a52', '#e23d3d', '#a8242a'), poly([-9, 1.4], [-9.4, -8.6, 0, -8.8], [9.4, -8.6, 9, 1.4], [0, -0.4, -9, 1.4]));
      shape(c, '#fff6e2', poly([-1, -0.2], [-1.6, -6, 3, -7.4], [8, -6, 7.8, 0.4], [3.6, -0.8, -1, -0.2]), 0.8); star(c, 3.4, -3.4, 2.3, '#ffd23f', 5, 0.7); oval(c, 0, -7.9, 1.2, 0.7, '#ff8a7a');
    } },
    { name: 'Chef hat', need: 4, d: c => {
      shape(c, lin(c, -9, 0, 9, 0, '#d9cfbb', '#ffffff', '#f4ecd9', '#cfc3aa'), q => { q.moveTo(-6.6, -3); q.bezierCurveTo(-14, -4, -12, -14, -5.4, -11.6); q.bezierCurveTo(-4, -16.6, 5, -16.6, 5.8, -11.8); q.bezierCurveTo(12.4, -13.6, 13.6, -4, 6.8, -3); q.closePath(); });
      line(c, '#d3c7ae', 0.7, [-3.6, -4], [-4.6, -8.6]); line(c, '#d3c7ae', 0.7, [0.4, -4], [0.4, -9.6]); line(c, '#d3c7ae', 0.7, [4.2, -4], [5, -8.4]);
      shape(c, lin(c, -8, 0, 8, 0, '#cfc3aa', '#ffffff', '#e8dec8'), poly([-7.4, -4.2], [0, -2.8, 7.4, -4.2], [7.6, 1], [0, 2.6, -7.6, 1])); line(c, '#e23d3d', 1.1, [-7, -0.6], [0, 1, 7, -0.6]);
    } },
    { name: 'Party cone', need: 8, d: c => {
      const cone = poly([-7, 1], [0, -15], [7, 1], [0, 3.4, -7, 1]); shape(c, '#5b6ee1', cone); c.save(); c.beginPath(); cone(c); c.clip(); for (let k = 0; k < 6; k++) line(c, k % 2 ? '#ffd23f' : '#ff7ad0', 1.7, [-9, 1 - k * 3.4], [9, -3.4 - k * 3.4]); c.fillStyle = '#ffffff44'; c.beginPath(); c.moveTo(-1, -14); c.lineTo(-5, 2); c.lineTo(-2.8, 2.6); c.fill(); c.fillStyle = '#1d172644'; c.beginPath(); c.moveTo(0, -15); c.lineTo(8, 2); c.lineTo(4, 3); c.fill(); c.restore();
      for (let k = 0; k < 7; k++) ball(c, -6.6 + k * 2.2, 1.4 + Math.sin(k / 6 * Math.PI) * 1.4, 0.9, ['#fff', '#ffd23f'][k % 2]); for (let k = 0; k < 9; k++) line(c, INK, 1.7, [0, -15], [Math.cos(k * 0.7) * 3.2, -15 + Math.sin(k * 0.7) * 3.2]); for (let k = 0; k < 9; k++) line(c, ['#ffd23f', '#fff', '#ff7ad0'][k % 3], 0.9, [0, -15], [Math.cos(k * 0.7) * 3, -15 + Math.sin(k * 0.7) * 3]);
    } },
    { name: 'Beanie', need: 12, d: c => {
      ball(c, 0, -10.4, 2.7, '#fff6e2'); const b = poly([-8.8, -0.6], [-9.4, -10, 0, -9.8], [9.4, -10, 8.8, -0.6]); shape(c, lin(c, -9, 0, 9, 0, '#1f6b3a', '#45c06a', '#2f9c4e', '#1a5a30'), b); c.save(); c.beginPath(); b(c); c.clip(); c.fillStyle = '#fff6e2'; for (let k = -5; k < 6; k++) { c.beginPath(); c.moveTo(k * 2.8 - 1.4, -3.6); c.lineTo(k * 2.8, -6.2); c.lineTo(k * 2.8 + 1.4, -3.6); c.fill(); } c.restore();
      shape(c, '#fff6e2', poly([-9.4, -2.6], [0, -1.2, 9.4, -2.6], [9.6, 1.4], [0, 3, -9.6, 1.4])); for (let k = -4; k < 5; k++) line(c, '#d3c4a2', 0.7, [k * 2.1, -1.4], [k * 2.1, 1.4]);
    } },
    { name: 'Ghutra', need: 16, d: c => {
      const cloth = q => { q.moveTo(-10.6, 13); q.bezierCurveTo(-13.4, 6, -12.6, -7.6, 0, -8); q.bezierCurveTo(12.6, -7.6, 13.4, 6, 10.6, 13); q.lineTo(8, 11.4); q.bezierCurveTo(9.4, 5, 9, 1.8, 7.6, 0.6); q.quadraticCurveTo(0, -1.4, -7.6, 0.6); q.bezierCurveTo(-9, 1.8, -9.4, 5, -8, 11.4); q.closePath(); };
      shape(c, '#fffdf6', cloth); c.save(); c.beginPath(); cloth(c); c.clip(); for (let a = -14; a < 15; a += 2.1) for (let b = -9; b < 15; b += 2.1) { c.fillStyle = '#d8343f'; c.save(); c.translate(a + (Math.round((b + 9) / 2.1) % 2) * 1.05, b); c.rotate(0.785); c.fillRect(-0.55, -0.55, 1.1, 1.1); c.restore(); } line(c, '#c4b8a044', 1.4, [-10.6, 1], [-9.8, 12]); c.restore();
      line(c, INK, 4.6, [-9.6, -2.8], [0, -5.4, 9.6, -2.8]); line(c, '#3a3344', 1.3, [-9.6, -3.7], [0, -6.3, 9.6, -3.7]); line(c, '#3a3344', 1.3, [-9.6, -1.8], [0, -4.4, 9.6, -1.8]);
    } },
    { name: 'Gold crown', need: 24, d: c => {
      shape(c, lin(c, -9, 0, 9, 0, '#b8780f', '#fff0a0', '#ffd23f', '#f0ae22', '#b8780f'), poly([-8.6, 0.6], [-10.2, -9], [-5, -4.8], [0, -11.6], [5, -4.8], [10.2, -9], [8.6, 0.6], [0, 2.8, -8.6, 0.6])); line(c, '#b8780f', 0.9, [-8.6, -1.6], [0, 0.6, 8.6, -1.6]);
      ball(c, -10.2, -9.4, 1.3, '#4cc3f5'); ball(c, 0, -12, 1.6, '#ff4d5e'); ball(c, 10.2, -9.4, 1.3, '#4cc3f5'); ball(c, 0, -2.6, 1.5, '#ff4d5e'); ball(c, -4.6, -2.6, 0.95, '#8ee36b'); ball(c, 4.6, -2.6, 0.95, '#8ee36b');
    } },
    { name: 'Goat horns', need: 34, d: c => {
      for (const d of [-1, 1]) { c.save(); c.scale(d, 1); shape(c, lin(c, 3, 0, 14, -10, '#8f7650', '#f4e6c4', '#c9ae80'), poly([3, 1], [4, -8, 11, -11.6], [15, -12.4, 14.6, -8.8], [10, -8, 8.4, 0.6])); for (let k = 0; k < 4; k++) line(c, '#8f7650', 0.8, [4 + k * 1.7, -2.6 - k * 2.1], [8.4 + k * 1.1, -1.4 - k * 2.1]); shape(c, '#fff6e2', poly([7.6, 1], [12, -1.6, 14, 1.2], [11, 4.4, 7.8, 2.8]), 1.4); oval(c, 10.8, 1.3, 1.7, 0.8, '#ff9ab0'); c.restore(); }
      shape(c, '#fff6e2', poly([-4.4, 1.4], [-4, -3.6, -1.4, -2.2], [0, -5.4, 1.6, -2.4], [4.2, -3.6, 4.4, 1.4], [0, 2.8, -4.4, 1.4]), 1.4);
    } },
    { name: 'Neon mohawk', need: 44, d: c => {
      const P = ['#ff2f8e', '#ff5aa8', '#ff8ac4']; shape(c, lin(c, 0, 0, 0, -14, '#c2126a', '#ff3f98', '#ffd23f'), q => { q.moveTo(-9, 1.6); [[-10.4, -4.4], [-6.8, -3.4], [-7.4, -9.6], [-3.6, -6.8], [-2, -13.6], [1, -8.4], [4.6, -13], [5.2, -7], [9.4, -9], [7.8, -3.4], [10.4, -3.6], [8.6, 1.6]].forEach(v => q.lineTo(...v)); q.quadraticCurveTo(0, 3.4, -9, 1.6); q.closePath(); });
      for (let k = 0; k < 5; k++) line(c, P[2], 0.9, [-6 + k * 3, 0], [-5.6 + k * 3.1, -4.6 - (k % 2) * 2]);
    } },
    { name: 'Sleuth hat', need: 0, sec: 3, d: c => {
      shape(c, '#6e4a2a', poly([-13, 2.6], [-12, -1.4, -5, -1.4], [5, -1.4], [12, -1.4, 13, 2.6], [0, -0.4, -13, 2.6])); const b = poly([-7.6, -0.4], [-8, -9, 0, -9.4], [8, -9, 7.6, -0.4], [0, -1.6, -7.6, -0.4]); shape(c, '#b5814a', b); c.save(); c.beginPath(); b(c); c.clip(); for (let k = -4; k < 5; k++) { line(c, '#7d5530', 0.7, [k * 2.6, -10], [k * 2.6, 0]); line(c, '#e3b87c', 0.5, [-9, k * 2.6 - 4], [9, k * 2.6 - 4]); } c.restore();
      shape(c, '#e23d3d', poly([0, -9.4], [-5, -12.6], [-4.4, -7.6]), 1.2); shape(c, '#e23d3d', poly([0, -9.4], [5, -12.6], [4.4, -7.6]), 1.2); ball(c, 0, -9.6, 1.1, '#ff7a6a');
    } },
    { name: 'Genie turban', need: 0, sec: 10, d: c => {
      line(c, INK, 4.6, [1.4, -8], [0.4, -15, 5.4, -15.6]); line(c, '#4cc3f5', 2.8, [1.4, -8], [0.4, -15, 5.4, -15.6]); line(c, '#d8f4ff', 0.8, [1.4, -9], [0.8, -14, 5, -15.2]);
      shape(c, lin(c, -10, 0, 10, 0, '#4a2a9c', '#9a6cff', '#6b42d0', '#3a1f80'), poly([-10, -0.4], [-11.6, -9.4, 0, -9.8], [11.6, -9.4, 10, -0.4], [0, 3.6, -10, -0.4])); for (const [a, b] of [[-9.6, 8.6], [-10.4, 5], [-7.6, 9.8]]) line(c, '#ffd98a', 1, [a, -4 + (a + 10)], [0, -8 + (b - 5), b, -1.4]); line(c, '#3a1f80', 0.8, [9.6, -3.6], [0, -7.6, -8.6, 0.4]); line(c, '#3a1f80', 0.8, [7.4, -7], [0, -6, -10, -3.6]);
      ball(c, 0.8, -5.2, 2.6, '#ffd23f'); ball(c, 0.8, -5.2, 1.4, '#ff4d5e');
    } },
    { name: 'Pet falcon', need: 0, sec: 15, d: c => {
      for (const q of [-1.6, 2]) line(c, '#e8a81e', 1.3, [q, -1.4], [q, 1.4]); shape(c, '#5c3d22', poly([-3, -4], [-11, -1.4], [-9, -5.4], [-4, -8.6])); shape(c, lin(c, -5, 0, 5, 0, '#6e4a2a', '#b5814a', '#8a5f35'), poly([-4.4, -2], [-6.6, -9, -1, -11.6], [5.4, -11, 4.8, -4], [4, 0.6, 0, 0.4], [-3.4, 0.4, -4.4, -2])); shape(c, '#fff0d6', poly([0.6, -9], [5, -8, 4.2, -3.6], [3, 0, 0.6, -0.4], [-1, -4, 0.6, -9]), 0.5); for (const [x, y] of [[1.8, -6.6], [3.2, -5], [1.6, -3.8], [2.6, -2.4]]) oval(c, x, y, 0.5, 0.4, '#8a5f35');
      shape(c, '#6e4a2a', q => q.ellipse(1.8, -12.6, 4.2, 3.9, 0, 0, TAU)); shape(c, '#fff0d6', poly([2, -13], [5.8, -13, 5.4, -10.4], [3.4, -8.8, 1.4, -10.4]), 0.4); shape(c, '#ffd23f', poly([5.2, -13.4], [9.4, -12.6, 7.6, -9.8], [6.6, -11.2, 5.2, -11.2]), 1.1); oval(c, 3.6, -13.4, 1.4, 1.4, '#fff'); oval(c, 3.9, -13.3, 0.95, 1, INK); oval(c, 3.6, -13.7, 0.3, 0.3, '#fff');
    } }
  ];

  const FACES = [
    { name: 'None', need: 0 },
    { name: 'Round glasses', need: 3, d: c => { line(c, INK, 1.2, [-6, -0.4], [-9.4, -1.2]); line(c, INK, 1.2, [6, -0.4], [9.4, -1.2]); for (const x of [-3.5, 3.5]) { c.beginPath(); c.ellipse(x, 0, 3.1, 3.1, 0, 0, TAU); c.fillStyle = '#c9f4ff44'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.9; c.strokeStyle = '#ffd23f'; c.stroke(); line(c, '#ffffffcc', 0.6, [x - 1.6, -1], [x - 0.6, -2]); } line(c, INK, 1.4, [-0.6, -0.4], [0.6, -0.4]); } },
    { name: 'Shades', need: 6, d: c => { line(c, INK, 2.2, [-9.6, -1.8], [9.6, -1.8]); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); shape(c, lin(c, 0, -2, 0, 3, '#2b2438', '#5b4a8a', '#ff7a5c'), poly([0.5, -2.2], [7.8, -2.4], [8, 2.4, 4.6, 3], [0.8, 3, 0.5, -2.2]), 1.5); c.restore(); } line(c, '#fff', 0.9, [-6, -1.2], [-7, 1]); line(c, '#fff', 0.6, [-4.6, -1.2], [-5.4, 0.8]); line(c, '#fff', 0.9, [2.6, -1.2], [1.7, 1]); } },
    { name: 'Moustache', need: 10, d: c => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); shape(c, '#4a2c18', poly([0, 2.4], [2.6, 1.5, 4.4, 3.4], [6, 4.2, 7, 2.2], [8.2, 5.2, 5, 5.7], [1.8, 6.2, 0, 4.2]), 1.1); line(c, '#8a5a34', 0.5, [1, 3.2], [3, 3.2, 4.8, 4.6]); c.restore(); } } },
    { name: 'Eye patch', need: 20, d: c => { line(c, INK, 1.5, [-9.4, -3.8], [9.4, -1.6]); shape(c, '#2b2438', poly([0.6, -2.6], [6.4, -2.2], [6.6, 2.4, 3.4, 2.8], [0.6, 2, 0.6, -2.6])); shape(c, '#fff', q => q.ellipse(3.4, -0.4, 1.3, 1.1, 0, 0, TAU), 0.3); oval(c, 3, -0.4, 0.32, 0.36, INK); oval(c, 3.9, -0.4, 0.32, 0.36, INK); } },
    { name: 'Snorkel', need: 28, d: c => { line(c, INK, 3.6, [8.8, 4.4], [11.4, 3, 10.8, -9.6]); line(c, '#ff7a1f', 2, [8.8, 4.4], [11.4, 3, 10.8, -9.6]); line(c, '#fff', 2, [10.8, -8], [10.8, -9.8]); line(c, INK, 2.2, [-9.8, -0.6], [9.8, -0.6]); shape(c, '#ffd23f', poly([-7.4, -3.4], [0, -4.4, 7.4, -3.4], [8.4, 2.8, 4, 3], [0, 0.8, -4, 3], [-8.4, 2.8, -7.4, -3.4])); shape(c, '#9be8ff66', poly([-6, -2.4], [0, -3.2, 6, -2.4], [6.6, 1.8, 3.8, 1.8], [0, -0.2, -3.8, 1.8], [-6.6, 1.8, -6, -2.4]), 0.8); line(c, '#fff', 0.9, [-4.8, 0.6], [-3.6, -1.8]); } },
    { name: 'Star glasses', need: 38, d: c => { line(c, INK, 1.5, [-9, -1], [9, -1]); for (const x of [-4, 4]) { star(c, x, 0, 4.6, '#ff4da6'); star(c, x, 0.1, 3, '#5a1a5c', 5, 0.1); line(c, '#fff', 0.7, [x - 1, 0.4], [x - 0.2, -1]); } } },
    { name: 'Pilot goggles', need: 0, sec: 6, d: c => { line(c, INK, 4, [-10, -1], [10, -1]); line(c, '#8a5f35', 2.4, [-10, -1], [10, -1]); for (const x of [-3.8, 3.8]) { oval(c, x, 0, 4.2, 3.9, INK); oval(c, x, 0, 3.4, 3.1, '#e8a81e'); oval(c, x, 0, 2.6, 2.3, INK); oval(c, x, 0, 2.3, 2, '#7be6f5'); oval(c, x + 0.4, 0.2, 0.9, 1.1, INK); line(c, '#fff', 0.7, [x - 1.4, 0.2], [x - 0.5, -1.2]); } } }
  ];

  const hang = (w, d) => k => { const u = (k + 1) / 2; return [w * k, d * Math.sin(u * Math.PI)]; };
  const NECKS = [
    { name: 'None', need: 0 },
    { name: 'Bow tie', need: 1, d: c => { c.translate(0, 2); c.scale(0.86, 0.86); for (const d of [-1, 1]) { c.save(); c.scale(d, 1); shape(c, lin(c, 0, 0, 7, 0, '#a8242a', '#ff5a52', '#e23d3d'), poly([0.6, 0], [6.6, -3.4], [7.8, 0.6, 6.6, 4.6], [0.6, 1.4])); line(c, '#8f1c28', 0.6, [2, 0.6], [5, 0.2]); oval(c, 5.4, -1.2, 0.6, 0.6, '#fff'); oval(c, 5, 2.4, 0.6, 0.6, '#fff'); c.restore(); } shape(c, '#e23d3d', q => q.rect(-1.5, -1.3, 3, 3.6), 1.4); } },
    { name: 'Football scarf', need: 6, live: (c, A, t, sl) => {
      const w = A.nw + 1.2, sw = Math.sin(t * 0.08) * 0.8 - sl * 2.6, tail = poly([-w * 0.62, 1.6], [-w * 0.62 + sw * 0.5 - 1, 6, -w * 0.62 + sw, 9.4], [-w * 0.62 + 4.4 + sw, 9.8], [-w * 0.62 + 4.6 + sw * 0.4, 6, -w * 0.62 + 4.4, 2]), band = poly([-w, -1.6], [0, 2.4, w, -1.6], [w + 0.6, 1.8], [0, 6, -w - 0.6, 1.8]);
      for (const f of [tail, band]) { shape(c, '#1f9c4e', f); c.save(); c.beginPath(); f(c); c.clip(); c.fillStyle = '#fff'; if (f === band) for (let k = -4; k < 5; k += 2) c.fillRect(k * 2.5 - 1.2, -3, 2.5, 10); else for (let k = 0; k < 3; k++) c.fillRect(-w - 4, 3 + k * 3, 14, 1.4); c.restore(); }
    } },
    { name: 'Gold chain', need: 10, k: 1, d: (c, A) => {
      const f = hang(A.nw, 4.6), n = 13; for (let i = 0; i <= n; i++) { const q = f(-1 + i * 2 / n); oval(c, q[0], q[1] - 1.6, 1.75, 1.75, INK); } for (let i = 0; i <= n; i++) { const q = f(-1 + i * 2 / n); oval(c, q[0], q[1] - 1.6, 1.15, 1.15, i % 2 ? '#ffd23f' : '#f0ae22'); oval(c, q[0] - 0.3, q[1] - 2, 0.45, 0.35, '#fff7c9'); } coin(c, 0, 5.2, 3.3);
    } },
    { name: 'Medal', need: 16, k: 1, d: (c, A) => { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); shape(c, d < 0 ? '#e23d3d' : '#f4f0e6', poly([A.nw - 1.6, -2.4], [A.nw + 0.8, -1.8], [1.6, 4.4], [-0.4, 2.4]), 1.4); c.restore(); } star(c, 0, 5, 4.2, '#d99a1f', 9, 1.6); oval(c, 0, 5, 2.7, 2.7, '#ffe27a'); line(c, '#a8640a', 1.1, [-0.7, 4.2], [0.3, 3.4], [0.3, 6.6]); } },
    { name: 'Flower garland', need: 22, k: 1, d: (c, A) => { const f = hang(A.nw + 0.4, 5.4), n = 8; for (let i = 0; i <= n; i++) { const q = f(-1 + i * 2 / n), col = ['#ff7ad0', '#fff', '#ffb02e'][i % 3]; for (const z of [0, 1]) for (let k = 0; k < 5; k++) oval(c, q[0] + Math.cos(k * 1.257) * 1.2, q[1] - 1.8 + Math.sin(k * 1.257) * 1.2, z ? 0.95 : 1.6, z ? 0.95 : 1.6, z ? col : INK); oval(c, q[0], q[1] - 1.8, 0.7, 0.7, i % 3 === 2 ? '#fff' : '#ffd23f'); } } },
    { name: 'Hero cape', need: 28, back: (c, A, t, sl) => { const w = A.nw + 1.4, y = A.ny - 2.4, s = Math.sin(t * 0.09) * 1.2 - Math.abs(sl) * 5 - 2.4, m = Math.sin(t * 0.13 + 1) * 0.9, b = 25.4; shape(c, lin(c, 12 - w - 6, 0, 12 + w, 0, '#8f1c28', '#ff4d4d', '#b8242e', '#e23d3d'), poly([12 - w, y], [12 - w - 3 + s * 0.4, y + 6, 12 - w - 5 + s, b - 1 + m], [12 - w - 1 + s, b + 1.8 - m, 12 - w * 0.4 + s * 0.6, b - 0.4 + m], [12, b + 1.4, 12 + w * 0.6 + s * 0.2, b - 0.2 - m], [12 + w + 1, b], [12 + w, y])); }, d: (c, A) => { const w = A.nw + 0.8; shape(c, '#e23d3d', poly([-w, -3.4], [0, 1.6, w, -3.4], [w + 0.4, -0.8], [0, 4.4, -w - 0.4, -0.8])); star(c, 0, 1.2, 2.5, '#ffd23f', 5, 1.4); } },
    { name: 'Headphones', need: 36, k: 1, d: (c, A) => { const w = A.nw + 1; line(c, INK, 4, [-w, -1], [0, 6.4, w, -1]); line(c, '#3a3350', 2.4, [-w, -1], [0, 6.4, w, -1]); line(c, '#8f86a8', 0.7, [-w + 1, -0.6], [0, 5.4, w - 1, -0.6]); for (const d of [-1, 1]) { shape(c, '#e23d3d', q => q.ellipse(d * (w - 0.4), -1.4, 2.7, 3.7, d * -0.25, 0, TAU)); oval(c, d * (w - 0.4), -1.4, 1.6, 2.4, '#ffd23f', d * -0.25); oval(c, d * (w - 0.4), -1.4, 0.7, 1.1, '#e23d3d', d * -0.25); } } }
  ];

  const rnd = q => { const v = Math.sin(q * 127.1) * 43758.5; return v - Math.floor(v); }, fillAll = (c, f) => { c.fillStyle = f; c.fillRect(-4, -4, 34, 36); };
  const SKINS = [
    { name: 'Classic', need: 0 },
    { name: 'Candy stripe', need: 4, chip: ['#ff7ab8', '#fff'], p: c => { fillAll(c, '#fff6fa'); for (let k = -8; k < 12; k++) line(c, k % 2 ? '#ff5a9e' : '#ff9cc6', 2.2, [k * 4.4, 30], [k * 4.4 + 18, -4]); } },
    { name: 'Football kit', need: 9, chip: ['#1f9c4e', '#fff'], p: (c, k) => { fillAll(c, '#1f9c4e'); c.fillStyle = '#fff'; for (let q = 0; q < 6; q++) c.fillRect(0.4 + q * 5, -2, 2.3, 32); const y = k === 3 ? 17.6 : k === 0 ? 19.3 : 21.6; c.fillStyle = '#123f24'; c.fillRect(0, 24, 24, 4); if (k === 1) return; for (const [col, w] of [['#123f24', 3], ['#ffd23f', 1.7]]) line(c, col, w, [9.8, y], [14, y], [11.4, y + 5.4]); } },
    { name: 'Shemagh', need: 14, chip: ['#d8343f', '#fff'], p: c => { fillAll(c, '#fffdf6'); for (let a = -1; a < 13; a++) for (let b = -1; b < 15; b++) { c.save(); c.translate(a * 2.4 + (b % 2) * 1.2, b * 2); c.rotate(0.785); c.fillStyle = '#d8343f'; c.fillRect(-0.85, -0.85, 1.7, 1.7); c.fillStyle = '#fffdf6'; c.fillRect(-0.28, -0.28, 0.56, 0.56); c.restore(); } c.fillStyle = '#d8343f'; c.fillRect(0, 23.2, 24, 0.9); } },
    { name: 'Frozen', need: 18, chip: ['#4cc3f5', '#e8fbff'], p: c => { fillAll(c, lin(c, 0, 0, 0, 26, '#e8fbff', '#8fe0ff', '#2f8fd8')); for (let k = 0; k < 12; k++) { const x = rnd(k) * 24, y = 6 + rnd(k + 20) * 19, r = 2 + rnd(k + 9) * 3; c.fillStyle = k % 2 ? '#ffffff66' : '#1f6fb844'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x + r * 0.2, y + r); c.lineTo(x - r * 0.8, y + r * 0.2); c.fill(); } for (const [x, y, r] of [[5.4, 20.6, 2.2], [18.8, 7.8, 1.7], [19, 21.4, 1.5]]) for (let a = 0; a < 3; a++) line(c, '#fff', 0.55, [x - Math.cos(a * 1.047) * r, y - Math.sin(a * 1.047) * r], [x + Math.cos(a * 1.047) * r, y + Math.sin(a * 1.047) * r]); }, after: (c, k) => { const top = [6, 13.4, 8, 3.4][k]; for (let q = 0; q < 7; q++) { const x = 4.6 + q * 2.5, h = 1.6 + rnd(q + 4) * 2.2; if (k === 2 && (x < 6 || x > 18)) continue; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 1.2, top); c.lineTo(x + 1.2, top); c.lineTo(x, top + h); c.fill(); } } },
    { name: 'Desert camo', need: 24, chip: ['#d9b878', '#8a6a3a'], p: c => { fillAll(c, '#dcbf85'); for (let k = 0; k < 26; k++) { const x = rnd(k) * 26 - 1, y = rnd(k + 50) * 28 - 1; oval(c, x, y, 1.6 + rnd(k + 9) * 2.4, 1 + rnd(k + 4) * 1.3, ['#8a6a3a', '#b8935a', '#f0dcae'][k % 3], rnd(k + 7) * 3); } } },
    { name: 'Robot', need: 30, chip: ['#aab6c4', '#ff5a3c'], p: (c, k) => { fillAll(c, lin(c, 0, 0, 24, 0, '#6b7888', '#dfe7ee', '#aab6c4', '#5c6878')); for (const y of [7.4, 21.6]) line(c, '#4a5564', 0.6, [0, y], [24, y]); line(c, '#4a5564', 0.6, [12, 21.6], [12, 27]); for (const [x, y] of [[4.8, 9.2], [19.2, 9.2], [5.6, 20], [18.4, 20], [7, 24], [17, 24]]) { oval(c, x, y, 0.8, 0.8, '#4a5564'); oval(c, x - 0.2, y - 0.2, 0.4, 0.4, '#fff'); } const y = k === 1 || k === 2 ? 22.6 : 22.4; oval(c, 9.6, y + 1, 1, 1, '#ff3b2a'); oval(c, 14.4, y + 1, 1, 1, '#8ee36b'); } },
    { name: 'Lava', need: 40, dark: 1, chip: ['#2a1418', '#ff7a1f'], p: c => { fillAll(c, '#33181c'); for (const [w, col] of [[2.6, '#c2300a'], [1.4, '#ff7a1f'], [0.5, '#ffe27a']]) for (let k = 0; k < 9; k++) { const x = rnd(k + 3) * 24, y = k * 3.2 - 1; line(c, col, w, [-1, y + rnd(k) * 3], [x * 0.5, y + 3 * rnd(k + 5)], [x, y + 1.6], [x + 3, y + 4.4]); line(c, col, w, [x, y + 1.6], [x + 6, y - 1], [26, y + rnd(k + 8) * 4]); } } },
    { name: 'Galaxy', need: 50, dark: 1, chip: ['#3a1a7a', '#ff7ad0'], p: c => { fillAll(c, lin(c, 0, 0, 24, 26, '#120a3a', '#5a1f9c', '#c23a9c', '#1a2a8a')); for (let k = 0; k < 7; k++) oval(c, rnd(k) * 24, rnd(k + 30) * 26, 3 + rnd(k + 2) * 3, 1.6, ['#ff7ad033', '#4cc3f544', '#ffffff1c'][k % 3], -0.6); for (let k = 0; k < 44; k++) { const r = k % 9 ? 0.25 + rnd(k + 6) * 0.3 : 0.75; oval(c, rnd(k + 70) * 24, rnd(k + 90) * 27, r, r, k % 4 ? '#fff' : '#ffe27a'); } } },
    { name: 'Solid gold', need: 70, chip: ['#ffd23f', '#fff7c9'], p: c => { fillAll(c, lin(c, 0, 0, 24, 8, '#a8640a', '#ffd23f', '#fffbe0', '#ffc81f', '#e8a010', '#fff0a0', '#b8780f')); for (const [x, w] of [[8, 1.4], [11, 0.6]]) line(c, '#ffffffaa', w, [x, 28], [x + 8, 2]); }, after: c => { for (const [x, y, r] of [[5, 8, 1.8], [19, 21, 1.5]]) { line(c, '#fff', 0.6, [x - r, y], [x + r, y]); line(c, '#fff', 0.6, [x, y - r], [x, y + r]); } } }
  ];
  const ROPES = [{ name: 'Plain rope', need: 0 }, { name: 'Candy twist', need: 3 }, { name: 'Beads', need: 6 }, { name: 'Party lights', need: 10 }, { name: 'Golden rope', need: 20 }, { name: 'Sausages', need: 32 }, { name: 'Rainbow', need: 46 }];
  const SETS = [['skin', 'Wrapper', SKINS], ['hat', 'Hat', HATS], ['face', 'Face', FACES], ['neck', 'Neck', NECKS], ['rope', 'Rope', ROPES]];

  function body(k, skin = 0) {
    const B = Hero.body(k), S = SKINS[skin]; if (!S || !S.p) return B; const id = k + '/' + skin; if (skins[id]) return skins[id];
    const mk = () => { const v = document.createElement('canvas'); v.width = B.width; v.height = B.height; return v; }, m = mk(), a = m.getContext('2d'), v = mk(), c = v.getContext('2d'), un = q => { q.setTransform(Z, 0, 0, Z, Hero.PADX * Z, Hero.PADY * Z); };
    a.drawImage(B, 0, 0); a.globalCompositeOperation = 'destination-in'; for (let q = 0; q < 16; q++) a.drawImage(B, Math.cos(q * TAU / 16) * 7.6, Math.sin(q * TAU / 16) * 7.6);
    const w = mk(), wc = w.getContext('2d'); un(wc); S.p(wc, k); a.globalCompositeOperation = 'source-in'; a.drawImage(w, 0, 0); a.globalCompositeOperation = 'source-atop'; un(a); if (S.after) S.after(a, k);
    a.fillStyle = lin(a, 3, 0, 21, 0, '#1a0a1477', '#1a0a1400', '#1a0a1400', '#1a0a1400', '#1a0a1400', '#1a0a1488'); a.fillRect(-4, -4, 34, 36); a.fillStyle = '#ffffff55'; a.beginPath(); a.moveTo(5.2, 6); a.lineTo(6.6, 6); a.lineTo(7.4, 24); a.lineTo(6.2, 24); a.fill();
    if (S.dark || skin === 3 || skin === 5) { const e = Hero.EYE[k], r = a.createRadialGradient(0, 0, 4, 0, 0, 7.4); a.save(); a.translate(e[0] + 0.8, e[1] + 1.2); a.scale(1.12, 0.78); r.addColorStop(0, '#fff2dc'); r.addColorStop(0.72, '#fff2dc'); r.addColorStop(0.76, '#fff2dc00'); a.fillStyle = r; a.fillRect(-9, -9, 18, 18); a.restore(); }
    c.drawImage(B, 0, 0); un(c); c.save(); c.beginPath(); const top = [5.2, 9, 7.2, 2.6][k]; if (k === 0) { c.moveTo(-2, 3.4); c.quadraticCurveTo(12, 9.6, 26, 3.4); } else { c.moveTo(-2, top); c.lineTo(26, top); } c.lineTo(26, k === 3 ? 23.4 : 30); c.lineTo(-2, k === 3 ? 23.4 : 30); c.closePath(); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(m, 0, 0); c.restore();
    return (skins[id] = v);
  }
  const pick = (L, i) => i > 0 && L[i] && (L[i].d || L[i].live || L[i].back) ? L[i] : null;
  function still(g, key, d, A) {
    let v = cache[key]; if (!v) { v = document.createElement('canvas'); v.width = v.height = PAD * 2 * Z; const c = v.getContext('2d'); c.scale(Z, Z); c.translate(PAD, PAD); d(c, A); cache[key] = v; }
    g.drawImage(v, -PAD, -PAD, PAD * 2, PAD * 2);
  }
  const smooth = (g, f) => { const s = g.imageSmoothingEnabled; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; f(); g.restore(); g.imageSmoothingEnabled = s; };
  function back(g, k, w, t, sl) { const n = w && pick(NECKS, w.neck); if (n && n.back) { g.save(); n.back(g, at[k], t, sl); g.restore(); } }
  function front(g, k, w, t, sl) {
    if (!w) return; const A = at[k], n = pick(NECKS, w.neck), f = pick(FACES, w.face), h = pick(HATS, w.hat);
    smooth(g, () => {
      if (n) { g.save(); g.translate(12, A.ny); if (n.live) n.live(g, A, t, sl); else still(g, 'n' + w.neck + '/' + k, n.d, A); g.restore(); }
      const hat = () => { if (h) { g.save(); g.translate(A.hx, A.hy); g.rotate(sl * 0.05); g.scale(A.hw, A.hw); still(g, 'h' + w.hat, h.d, A); g.restore(); } }, face = () => { if (f) { g.save(); g.translate(12.8, A.ey); still(g, 'f' + w.face, f.d, A); g.restore(); } };
      if (w.hat === 5) { hat(); face(); } else { face(); hat(); }
    });
  }
  return { HATS, FACES, NECKS, SKINS, ROPES, SETS, body, back, front, at };
})();
