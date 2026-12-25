/* Bầu trời ước mơ – tranh vẽ chuyển động trên canvas 2D (không cần mô hình 3D).
   Cảnh chính: đứng trên đồi cỏ nhìn lên bầu trời sao, mây trôi, dải ngân hà, sao băng.
   Thắp sao: một đốm sáng bay lên từ thung lũng thành vì sao.
   Hoàn thành: vì sao vụt lên như sao chổi, rời Trái Đất, bay ra khỏi Hệ Mặt Trời và nhỏ dần.
   Quá hạn: máy quay bám theo vì sao rơi qua mưa sao băng, xuyên biển mây, va xuống mặt đất và phát nổ.
   Mọi đoạn phim dùng chung bảng màu, khung chiếu và phụ đề nên đồng bộ với nhau. */
(function () {
"use strict";
const B = window.SBM;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), easeIn = t => Math.pow(clamp(t, 0, 1), 3);
const easeIO = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const bell = (t, a, m, b) => t < a || t > b ? 0 : t < m ? (t - a) / (m - a) : 1 - (t - m) / (b - m);
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- hoạ tiết dùng chung ---------- */
const glowSprite = rgb => { const c = mk(64, 64), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.16, `rgba(${rgb},.85)`); g.addColorStop(.42, `rgba(${rgb},.2)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
let GLOW = null, CLOUD = null;
function initArt() {
  if (GLOW) return;
  GLOW = { white: glowSprite("255,255,255"), cyan: glowSprite("150,215,255"), warm: glowSprite("255,214,150"), pink: glowSprite("255,150,215"), red: glowSprite("255,96,60"), gold: glowSprite("255,206,92"), orange: glowSprite("255,150,60"), smoke: glowSprite("70,58,62"), ash: glowSprite("150,140,140") };
  const PAL = {
    night: { light: "#e6efff", mid: "#a8bfec", shadow: "#5570b4" },
    dusk: { light: "#ffe0b6", mid: "#e4a7bd", shadow: "#5d5c9c" },
    deep: { light: "#cfdcf7", mid: "#8299d0", shadow: "#34487f" }
  };
  CLOUD = {}; for (const k in PAL) CLOUD[k] = Array.from({ length: 7 }, (_, i) => cloudSprite(1000 + i * 37 + k.length * 101, PAL[k], i % 3 === 0));
}
// mây kiểu tranh vẽ: mép mềm, đỉnh sáng, bụng xanh sẫm, có những mảnh mây vụn quanh rìa
const rgbOf = hx => { const n = parseInt(hx.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(","); };
function cloudSprite(seed, pal, wide) {
  const r = rng(seed), W = wide ? 640 : 440, H = wide ? 230 : 250, c = mk(W, H), x = c.getContext("2d");
  const blobs = [], n = 7 + Math.floor(r() * 6);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), rad = H * (.09 + .15 * Math.sin(Math.PI * (.1 + .8 * t))) * (.75 + r() * .5); blobs.push([W * (.2 + .6 * t) + (r() - .5) * W * .04, H * .6 - rad * .45 + (r() - .5) * H * .05, rad]); }
  for (let i = 0; i < 6; i++) { const b = blobs[1 + Math.floor(r() * (n - 2))]; blobs.push([b[0] + (r() - .5) * b[2] * 1.2, b[1] - b[2] * (.35 + r() * .3), b[2] * (.4 + r() * .3)]); }
  const crumbs = Array.from({ length: 7 }, () => [W * (.08 + .84 * r()), H * (.34 + .36 * r()), H * (.012 + .022 * r())]);
  const all = blobs;
  x.beginPath(); for (const [bx, by, rr] of all) { x.moveTo(bx + rr, by); x.arc(bx, by, rr, 0, TAU); } for (const [bx, by, rr] of crumbs) { x.moveTo(bx + rr * 2.6, by); x.ellipse(bx, by, rr * 2.6, rr, 0, 0, TAU); }
  const body = x.createLinearGradient(0, H * .12, 0, H * .72); body.addColorStop(0, pal.light); body.addColorStop(.45, pal.mid); body.addColorStop(1, pal.shadow);
  x.fillStyle = body; x.fill();
  // ánh sáng mềm trên đỉnh từng cụm
  x.save(); x.beginPath(); for (const [bx, by, rr] of all) { x.moveTo(bx + rr, by); x.arc(bx, by, rr, 0, TAU); } x.clip();
  const L = rgbOf(pal.light), S = rgbOf(pal.shadow);
  for (const [bx, by, rr] of all) {
    const hg = x.createRadialGradient(bx - rr * .3, by - rr * .5, 0, bx - rr * .2, by - rr * .35, rr * 1.05); hg.addColorStop(0, `rgba(${L},.9)`); hg.addColorStop(.6, `rgba(${L},.3)`); hg.addColorStop(1, `rgba(${L},0)`);
    x.fillStyle = hg; x.fillRect(bx - rr * 1.4, by - rr * 1.6, rr * 2.8, rr * 2.6);
    const sg = x.createRadialGradient(bx + rr * .3, by + rr * .55, 0, bx + rr * .3, by + rr * .55, rr * .9); sg.addColorStop(0, `rgba(${S},.2)`); sg.addColorStop(1, `rgba(${S},0)`);
    x.fillStyle = sg; x.fillRect(bx - rr, by - rr * .3, rr * 2.4, rr * 1.8);
  }
  x.restore();
  // bụng mây phẳng, mờ dần
  x.globalCompositeOperation = "destination-out"; const cut = x.createLinearGradient(0, H * .6, 0, H * .78); cut.addColorStop(0, "rgba(0,0,0,0)"); cut.addColorStop(1, "rgba(0,0,0,1)"); x.fillStyle = cut; x.fillRect(0, H * .6, W, H * .4);
  x.globalCompositeOperation = "source-over";
  const s = mk(W, H), sx = s.getContext("2d"); sx.filter = "blur(1px)"; sx.drawImage(c, 0, 0); return s;
}
function sparkle(g, cx, cy, r, col, a) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = clamp(a, 0, 1);
  g.drawImage(GLOW[col], cx - r * 4, cy - r * 4, r * 8, r * 8);
  g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath();
  g.moveTo(cx, cy - r * 3); g.quadraticCurveTo(cx + r * .2, cy - r * .2, cx + r * 3, cy); g.quadraticCurveTo(cx + r * .2, cy + r * .2, cx, cy + r * 3); g.quadraticCurveTo(cx - r * .2, cy + r * .2, cx - r * 3, cy); g.quadraticCurveTo(cx - r * .2, cy - r * .2, cx, cy - r * 3); g.fill();
  g.restore();
}
function bloom(g, x, y, r, col, a) { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = clamp(a, 0, 1); g.drawImage(GLOW[col], x - r, y - r, r * 2, r * 2); g.restore(); }
// lóa ống kính: vệt ngang và vòng cầu vồng
function flare(g, x, y, s, a) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = clamp(a, 0, 1);
  g.save(); g.translate(x, y); g.scale(1, .045); g.drawImage(GLOW.cyan, -s * 3.2, -s * 3.2, s * 6.4, s * 6.4); g.restore();
  g.save(); g.translate(x, y); g.scale(1, .1); g.drawImage(GLOW.white, -s * 1.6, -s * 1.6, s * 3.2, s * 3.2); g.restore();
  g.drawImage(GLOW.white, x - s * .55, y - s * .55, s * 1.1, s * 1.1);
  const hues = [0, 35, 60, 130, 200, 270];
  g.lineWidth = Math.max(1, s * .035);
  hues.forEach((hh, i) => { g.strokeStyle = `hsla(${hh},100%,65%,${.16 * a})`; g.beginPath(); g.arc(x - s * .05, y, s * (.78 + i * .028), -.9, 1.25); g.stroke(); });
  g.restore();
}
// vệt sao băng mảnh
function streak(g, x, y, dx, dy, len, w, rgb, a) {
  if (a <= 0) return;
  const tx = x - dx * len, ty = y - dy * len, gr = g.createLinearGradient(x, y, tx, ty);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.25, `rgba(${rgb},${a * .55})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = gr; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
  g.drawImage(GLOW.white, x - w * 4, y - w * 4, w * 8, w * 8); g.restore();
}
// đuôi sao chổi nhiều lớp màu theo một đường đi
function cometTrail(g, pts, width, cols, a) {
  if (pts.length < 2 || a <= 0) return;
  g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
  const n = pts.length;
  for (const [mul, col, al] of cols) {
    for (let i = 1; i < n; i++) {
      const k = 1 - i / n; g.strokeStyle = col.replace("A", (al * a * k * k).toFixed(3)); g.lineWidth = Math.max(.6, width * mul * (.25 + .75 * k));
      g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
    }
  }
  g.restore();
}
const COMET_GOOD = [[3.6, "rgba(255,90,200,A)", .32], [2.4, "rgba(80,180,255,A)", .55], [1.2, "rgba(170,235,255,A)", .85], [.4, "rgba(255,255,255,A)", 1]];
const COMET_BAD = [[3.4, "rgba(255,90,40,A)", .25], [2, "rgba(255,170,80,A)", .5], [.9, "rgba(255,230,180,A)", .85], [.35, "rgba(255,255,255,A)", 1]];

/* ---------- lớp nền của cảnh đồi cỏ (vẽ sẵn theo kích thước) ---------- */
function layers(W, H) {
  const SH = Math.round(H * 2.4), L = { W, H, SH };
  const r = rng(7);
  // trời: trên cùng là vũ trụ, dưới là trời đêm xanh sáng dần về chân trời
  const sky = mk(W, SH), x = sky.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, SH);
  g.addColorStop(0, "#02040c"); g.addColorStop(.3, "#050d2a"); g.addColorStop(.56, "#0b1d58"); g.addColorStop(.74, "#173a8c"); g.addColorStop(.88, "#3466bd"); g.addColorStop(.96, "#6a92da"); g.addColorStop(1, "#8fb2e8");
  x.fillStyle = g; x.fillRect(0, 0, W, SH);
  const stars = mk(W, SH), sxx = x; L.stars = stars;
  { const x = stars.getContext("2d");
  // dải ngân hà chéo
  x.globalCompositeOperation = "lighter";
  const band = t => [W * (-.1 + 1.2 * t), SH * (.48 + .14 * t) + Math.sin(t * 5) * H * .03];
  const M = Math.min(W, H);
  for (let i = 0; i < 160; i++) { const t = r(), [bx, by] = band(t), rr = M * (.05 + r() * .1); const gg = x.createRadialGradient(bx, by + (r() - .5) * M * .1, 0, bx, by, rr); const col = r() < .5 ? "170,190,255" : r() < .5 ? "210,170,255" : "150,220,255"; gg.addColorStop(0, `rgba(${col},${.03 + r() * .04})`); gg.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gg; x.fillRect(bx - rr, by - rr - M * .1, rr * 2, rr * 2 + M * .2); }
  for (let i = 0; i < W * 2.2; i++) { const t = r(), [bx, by] = band(t); x.fillStyle = `rgba(255,255,255,${.25 + r() * .5})`; x.fillRect(bx + (r() - .5) * W * .05, by + (r() - .5) * M * .14 * (r() + .3), r() < .9 ? .8 : 1.4, r() < .9 ? .8 : 1.4); }
  // sao nền: càng lên cao càng dày
  const N = Math.round(W * SH / 520);
  for (let i = 0; i < N; i++) { const yy = Math.pow(r(), 1.25) * SH * .97, s = r() < .93 ? .45 + r() * .7 : 1 + r() * 1.1; const c = r(); x.fillStyle = c < .7 ? `rgba(255,255,255,${.3 + r() * .6})` : c < .85 ? `rgba(180,215,255,${.4 + r() * .5})` : c < .93 ? `rgba(255,220,180,${.4 + r() * .5})` : `rgba(255,180,220,${.4 + r() * .5})`; x.beginPath(); x.arc(r() * W, yy, s, 0, TAU); x.fill(); }
  }
  sxx.drawImage(stars, 0, 0);
  L.sky = sky;
  const tile = mk(W, H); { const x = tile.getContext("2d"); for (let i = 0; i < W * H / 380; i++) { const c = r(); x.fillStyle = c < .75 ? `rgba(255,255,255,${.3 + r() * .65})` : c < .9 ? `rgba(180,215,255,${.4 + r() * .5})` : `rgba(255,220,190,${.4 + r() * .5})`; x.beginPath(); x.arc(r() * W, r() * H, r() < .94 ? .5 + r() * .6 : 1 + r() * .9, 0, TAU); x.fill(); } }
  L.tile = tile;
  // sao lấp lánh
  L.tw = Array.from({ length: Math.round(140 + W / 8) }, () => ({ x: r() * W, y: Math.pow(r(), 1.2) * SH * .96, s: .7 + Math.pow(r(), 3) * 2.2, c: ["white", "white", "cyan", "warm", "pink"][Math.floor(r() * 5)], p: r() * TAU, v: .8 + r() * 2.4 }));
  // mây trong vùng nhìn thấy của cảnh chính
  L.clouds = Array.from({ length: 11 }, (_, i) => { const big = i < 3; return { k: Math.floor(r() * 7), x: big ? (.15 + i * .35 + r() * .1) : r() * 1.3 - .15, y: big ? .7 + r() * .08 : .2 + r() * .5, s: big ? .38 + r() * .14 : .12 + r() * .18, v: (big ? 3 : 5) + r() * 7, a: big ? .95 : .78 + r() * .2 }; });
  // núi xa và núi gần
  const hz = H * .82; L.hz = hz;
  const mtn = mk(W, H), m = mtn.getContext("2d");
  const ridge = (base, amp, seed, c1, c2, env, mist) => {
    m.beginPath(); m.moveTo(0, H);
    for (let i = 0; i <= 80; i++) { const t = i / 80, v = .5 + .3 * Math.sin(t * 6.1 + seed) + .14 * Math.sin(t * 15.3 + seed * 2) + .06 * Math.sin(t * 39 + seed * 3); m.lineTo(t * W, base - amp * v * env(t)); }
    m.lineTo(W, H); m.closePath(); const gg = m.createLinearGradient(0, base - amp, 0, H); gg.addColorStop(0, c1); gg.addColorStop(1, c2); m.fillStyle = gg; m.fill();
    if (mist) { const mm = m.createLinearGradient(0, base - amp * .2, 0, base + amp * .5); mm.addColorStop(0, "rgba(150,180,240,0)"); mm.addColorStop(.5, mist); mm.addColorStop(1, "rgba(150,180,240,0)"); m.fillStyle = mm; m.fillRect(0, base - amp * .2, W, amp * .7); }
  };
  ridge(hz, H * .1, 1.3, "#3b5aa0", "#243a78", t => 1.1 - t * .55, "rgba(160,190,245,.3)");
  ridge(hz + H * .035, H * .08, 4.1, "#1d2d62", "#121c44", t => 1 - t * .3, "rgba(120,150,225,.24)");
  ridge(hz + H * .075, H * .05, 2.2, "#121b40", "#0b1330", t => .9 + t * .2, null);
  L.mtn = mtn;
  // đồi cỏ phía trước bên phải
  L.hill = xx => { const t = clamp((xx / W - .36) / .64, 0, 1); return H * (1.02 - .13 * Math.sin(t * Math.PI * .55)); };
  L.blades = Array.from({ length: Math.round(110 + W / 6) }, () => { const bx = (Math.pow(r(), .5) * 1.08 - .04) * W; return { x: bx, h: (.04 + r() * .13) * H * (bx / W > .4 ? 1 : .45), w: 2 + r() * 3.5, lean: (r() - .5) * .45, p: r() * TAU, v: .7 + r() * .9 }; });
  L.flies = Array.from({ length: 16 }, () => ({ x: W * (.45 + r() * .55), y: H * (.78 + r() * .16), p: r() * TAU }));
  return L;
}

/* ---------- vẽ cảnh đồi cỏ ---------- */
// P: pan (nhìn lên), zoom & tâm, mx/my (thị sai chuột), các hiệu ứng phá huỷ
function drawGround(g, L, t, P, wishes) {
  const { W, H, SH } = L;
  g.save();
  if (P.shake) g.translate((Math.random() - .5) * P.shake, (Math.random() - .5) * P.shake);
  if (P.zoom && P.zoom !== 1) { g.translate(P.zx, P.zy); g.scale(P.zoom, P.zoom); g.translate(-P.zx, -P.zy); }
  const pan = P.pan || 0, mx = (P.mx || 0) * 18, my = (P.my || 0) * 10;
  const skyY = H - SH + pan * .5 + my * .3;
  g.drawImage(L.sky, -8 + mx * .25, skyY - 4, W + 16, SH + 8);
  // sao lấp lánh
  const starA = P.starA == null ? 1 : P.starA;
  if (starA > 0) for (const s of L.tw) { const yy = s.y + skyY; if (yy < -10 || yy > H) continue; const a = (.45 + .55 * Math.sin(t * s.v + s.p)) * starA; if (s.s > 1.8) sparkle(g, s.x + mx * .25, yy, s.s * .55, s.c, a * .9); else bloom(g, s.x + mx * .25, yy, s.s * 3, s.c, a); }
  // sao băng ngang trời
  if (P.meteors) for (const m of P.meteors) streak(g, m.x + mx * .3, m.y + skyY, m.dx, m.dy, m.len, m.w, m.rgb, m.a);
  // mây trôi
  const ca = P.cloudA == null ? 1 : P.cloudA;
  if (ca > 0) for (const c of L.clouds) {
    const spr = CLOUD[P.cloudKind || "night"][c.k], w = W * c.s * 1.3, hh = w * spr.height / spr.width;
    let xx = ((c.x * W + t * c.v) % (W * 1.4)); if (xx > W * 1.15) xx -= W * 1.4;
    g.globalAlpha = c.a * ca; g.drawImage(spr, xx - w / 2 + mx * .5, c.y * H - hh * .6 + pan * .6 + my * .5, w, hh);
  }
  g.globalAlpha = 1;
  // vì sao ước mơ
  if (wishes) for (const w of wishes) { const yy = w.y + pan * .5 + my * .3; sparkle(g, w.x + mx * .25, yy, w.r, w.c, w.a); }
  if (P.under) P.under(g, pan); // quả cầu lửa, cột khói phía sau núi
  // núi
  g.drawImage(L.mtn, mx * .8 - 10, pan + my, W + 20, H);
  if (P.glow > 0) { const gr = g.createLinearGradient(0, L.hz - H * .25 + pan, 0, H + pan); gr.addColorStop(0, `rgba(255,120,50,0)`); gr.addColorStop(.5, `rgba(255,110,40,${.28 * P.glow})`); gr.addColorStop(1, `rgba(120,30,10,${.4 * P.glow})`); g.fillStyle = gr; g.fillRect(0, L.hz - H * .25 + pan, W, H); }
  if (P.over) P.over(g, pan);
  // đồi cỏ và cỏ lay
  const off = pan * 1.2 + my * 1.4, hx = mx * 1.4, burn = P.burn || 0, wind = P.wind || 0;
  g.save(); g.translate(hx, off);
  g.beginPath(); g.moveTo(W * .3, H + 40); for (let i = 0; i <= 30; i++) { const xx = W * (.3 + .72 * i / 30); g.lineTo(xx, L.hill(xx)); } g.lineTo(W + 20, H + 40); g.closePath();
  const hg = g.createLinearGradient(0, H * .86, 0, H); hg.addColorStop(0, burn ? `rgb(${lerp(10, 40, burn) | 0},${lerp(18, 10, burn) | 0},${lerp(44, 8, burn) | 0})` : "#0a1230"); hg.addColorStop(1, "#050a1c"); g.fillStyle = hg; g.fill();
  const col = burn ? `rgb(${lerp(8, 24, burn) | 0},${lerp(16, 6, burn) | 0},${lerp(40, 4, burn) | 0})` : "#081028";
  g.beginPath();
  for (const b of L.blades) {
    const by = b.x / W > .36 ? L.hill(b.x) + 2 : H + 2, hh = b.h * (1 - burn * .55);
    const sw = Math.sin(t * b.v + b.p + b.x * .004) * .1 + Math.sin(t * .6 + b.x * .002) * .06 + b.lean + wind;
    const tx = b.x + sw * hh, ty = by - hh * Math.cos(clamp(sw, -1.2, 1.2) * .6);
    g.moveTo(b.x - b.w / 2, by); g.quadraticCurveTo(b.x + sw * hh * .35, by - hh * .55, tx, ty); g.quadraticCurveTo(b.x + sw * hh * .35 + b.w * .3, by - hh * .5, b.x + b.w / 2, by);
  }
  g.fillStyle = col; g.fill();
  if (burn > .05) { g.globalCompositeOperation = "lighter"; for (const b of L.blades) { if (Math.sin(b.p * 7 + t * 3) < .2) continue; const by = b.x / W > .36 ? L.hill(b.x) : H, hh = b.h * (1 - burn * .55); bloom(g, b.x + (b.lean + wind) * hh, by - hh, 5, "orange", burn * (.4 + .3 * Math.sin(t * 9 + b.p))); } g.globalCompositeOperation = "source-over"; }
  // đom đóm: sự sống nhỏ bé trên đồi
  const life = P.life == null ? 1 : P.life;
  if (life > 0) for (const f of L.flies) bloom(g, f.x + Math.sin(t * .5 + f.p) * 14, f.y + Math.cos(t * .7 + f.p) * 8, 7, "warm", life * Math.pow(.5 + .5 * Math.sin(t * 2.3 + f.p * 3), 3));
  g.restore();
  // phủ màu toàn cảnh
  if (P.tint) { g.fillStyle = P.tint; g.fillRect(-20, -20, W + 40, H + 40); }
  g.restore();
}

/* ---------- âm thanh tổng hợp nhẹ ---------- */
let AC = null;
function sfx(kind) {
  const m = window.sbmAm, k = { boom: "va", shine: "toi", whoosh: "phong", fall: "roi" }[kind] || kind; if (m) { m.tai(); if (m.co(k)) return m.phat(k); }
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const t = AC.currentTime, out = AC.createGain(); out.gain.value = .35; out.connect(AC.destination);
    const noise = (dur, f0, f1, q, vol) => { const len = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(); s.buffer = buf; const f = AC.createBiquadFilter(); f.type = "lowpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const gg = AC.createGain(); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(vol, t + .05); gg.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(gg).connect(out); s.start(t); s.stop(t + dur); };
    if (kind === "whoosh") noise(1.6, 600, 3200, 2, .5);
    if (kind === "fall") noise(2.4, 2600, 300, 3, .45);
    if (kind === "boom") { noise(3.2, 900, 60, 1, 1); const o = AC.createOscillator(), gg = AC.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(28, t + 2.5); gg.gain.setValueAtTime(.9, t); gg.gain.exponentialRampToValueAtTime(.001, t + 2.6); o.connect(gg).connect(out); o.start(t); o.stop(t + 2.7); }
    if (kind === "shine") [660, 990, 1320, 1760].forEach((f, i) => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = "sine"; o.frequency.value = f; gg.gain.setValueAtTime(0, t + i * .12); gg.gain.linearRampToValueAtTime(.16, t + i * .12 + .03); gg.gain.exponentialRampToValueAtTime(.001, t + i * .12 + 1.4); o.connect(gg).connect(out); o.start(t + i * .12); o.stop(t + i * .12 + 1.5); });
  } catch (e) {}
}

/* ---------- bộ máy chính ---------- */
B.skyScene = (host, api) => {
  initArt(); if (window.sbmAm) window.sbmAm.tai();
  const cv = document.createElement("canvas"); cv.className = "sky2d"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Bầu trời ước mơ");
  host.prepend(cv);
  const tip = document.createElement("div"); tip.className = "tip"; host.append(tip);
  let L = null, W = 0, H = 0, dpr = 1, running = false, raf = 0, t0 = performance.now(), mx = 0, my = 0, tmx = 0, tmy = 0, hover = null;
  const meteors = [], rises = [], hold = new Set(), queue = [];
  let playing = null, meteorT = 2;
  function resize() {
    dpr = Math.min(1.75, window.devicePixelRatio || 1); W = host.clientWidth; H = host.clientHeight; if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); L = layers(W, H);
  }
  new ResizeObserver(() => { resize(); }).observe(host); resize();
  const posOf = (w, LL) => { const p = api.pos(w); return { x: p.x * LL.W, y: LL.SH - LL.H + LL.H * (.04 + p.y * .95) }; };
  function wishList(LL, t, skip) {
    const out = [];
    for (const w of api.wishes()) {
      if ((w.tt === "roi" && !hold.has(w.id)) || (skip && skip === w.id)) continue;
      const p = posOf(w, LL), ph = (w.id.charCodeAt(0) * 7 + w.id.length) % 10, urgent = w.tt === "cho" && w.han - Date.now() < 864e5;
      const rz = rises.find(r => r.id === w.id); if (rz) continue;
      const pulse = 1 + .16 * Math.sin(t * 2.1 + ph);
      out.push({ id: w.id, w, x: p.x, y: p.y - (LL.SH - LL.H), r: (w.tt === "thanh" ? 1.5 : 2.4) * pulse * (hover && hover.id === w.id ? 1.35 : 1), c: w.tt === "thanh" ? "gold" : urgent ? "red" : "cyan", a: 1 });
    }
    return out;
  }
  function tickMeteors(arr, dt, rate, LL, dir) {
    meteorT -= dt * rate;
    if (meteorT <= 0) { meteorT = 2.5 + Math.random() * 4; const a = dir != null ? dir : .5 + Math.random() * .5; arr.push({ x: Math.random() * LL.W * 1.1, y: LL.SH - LL.H + Math.random() * LL.H * .45, dx: Math.cos(a), dy: Math.sin(a), sp: 700 + Math.random() * 700, len: 80 + Math.random() * 180, w: 1.2 + Math.random(), rgb: Math.random() < .7 ? "220,235,255" : "255,220,190", life: .9 + Math.random() * .5, t: 0, a: 1 }); }
    for (const m of arr) { m.t += dt; m.x += m.dx * m.sp * dt; m.y += m.dy * m.sp * dt; m.a = bell(m.t, 0, .15, m.life); }
    for (let i = arr.length - 1; i >= 0; i--) if (arr[i].t > arr[i].life) arr.splice(i, 1);
  }
  // khuất khỏi màn hình và không chiếu phim: tạm nghỉ để đỡ tốn pin
  let onScreen = true, napping = false;
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; if (onScreen && napping && running) { napping = false; frame.last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(host);
  function frame(now) {
    raf = 0; if (!running) return;
    if (!onScreen && !playing && !queue.length) { napping = true; return; }
    const t = (now - t0) / 1000, dt = Math.min(.05, (now - (frame.last || now)) / 1000); frame.last = now;
    mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);
    if (!L) resize();
    if (L && !playing) {
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      tickMeteors(meteors, dt, reduce ? 0 : 1, L);
      const live = api.wishes().filter(w => w.tt !== "roi").length;
      const ws = wishList(L, t);
      drawGround(g, L, t, { mx, my, meteors, starA: .75 + Math.min(.25, live * .05) }, ws);
      // thắp sao: đốm sáng bay lên từ thung lũng
      for (const r of rises) {
        r.t += dt; const w = api.wishes().find(x => x.id === r.id); if (!w) { r.done = true; continue; }
        const p = posOf(w, L), ex = p.x, ey = p.y - (L.SH - L.H), sx = ex * .8 + W * .1, sy = L.hz + 6, k = ease(r.t / 1.8);
        const x = lerp(sx, ex, k), y = lerp(sy, ey, k) - Math.sin(k * Math.PI) * 30;
        r.pts = r.pts || []; r.pts.unshift([x, y]); if (r.pts.length > 18) r.pts.pop();
        cometTrail(g, r.pts, 3, COMET_GOOD, .8); sparkle(g, x, y, 2.6 + 2 * Math.sin(k * Math.PI), "cyan", 1);
        if (r.t > 1.8) { bloom(g, ex, ey, 60 * (1 - (r.t - 1.8) / .6), "cyan", 1 - (r.t - 1.8) / .6); }
        if (r.t > 2.4) r.done = true;
      }
      for (let i = rises.length - 1; i >= 0; i--) if (rises[i].done) rises.splice(i, 1);
      // gợi ý điều ước khi rê chuột
      if (hover) { const it = ws.find(x => x.id === hover.id); if (it) { tip.textContent = hover.noiDung.length > 60 ? hover.noiDung.slice(0, 58) + "…" : hover.noiDung; tip.style.left = clamp(it.x, 90, W - 90) + "px"; tip.style.top = (it.y - 16) + "px"; tip.classList.add("show"); } else tip.classList.remove("show"); } else tip.classList.remove("show");
      hostWs = ws;
    }
    if (!playing && queue.length) playNext();
    raf = requestAnimationFrame(frame);
  }
  let hostWs = [];
  cv.addEventListener("pointermove", e => {
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    tmx = px / r.width - .5; tmy = py / r.height - .5;
    let best = null, bd = 24; for (const w of hostWs) { const d = Math.hypot(w.x - px, w.y - py); if (d < bd) { bd = d; best = w.w; } }
    hover = best; cv.style.cursor = best ? "pointer" : "default";
  });
  cv.addEventListener("pointerleave", () => { tmx = tmy = 0; hover = null; });

  /* ---------- đoạn phim ---------- */
  function playNext() {
    if (playing || !queue.length || !running || document.hidden) return;
    const job = queue.shift();
    if (reduce) { hold.delete(job.w.id); api.caption && api.caption(pick(job.kind === "fail" ? api.roi : job.kind === "tan" ? api.tan : api.thanh)); api.done && api.done(job.w, job.kind); return; }
    playing = job; hold.add(job.w.id);
    film(job).then(() => { hold.delete(job.w.id); playing = null; api.done && api.done(job.w, job.kind); });
  }
  const danhThuc = () => { if (napping && running) { napping = false; frame.last = performance.now(); raf = requestAnimationFrame(frame); } };
  const has = id => (playing && playing.w.id === id) || queue.some(j => j.w.id === id);
  const pick = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : "";
  function film(job) {
    return new Promise(done => {
      const box = host.getBoundingClientRect();
      const ov = document.createElement("div"); ov.className = "sky-cine";
      ov.style.cssText = `top:${box.top}px;left:${box.left}px;width:${box.width}px;height:${box.height}px`;
      const c = document.createElement("canvas"), top = document.createElement("i"), bot = document.createElement("i");
      top.className = "bar top"; bot.className = "bar bot";
      const cap = document.createElement("div"); cap.className = "cine-cap";
      const skip = document.createElement("button"); skip.type = "button"; skip.className = "cine-skip"; skip.textContent = "Bỏ qua";
      ov.append(c, top, bot, cap, skip); document.body.append(ov); document.documentElement.classList.add("cine-open");
      const VW = innerWidth, VH = innerHeight, pr = Math.min(2, devicePixelRatio || 1);
      c.width = Math.round(VW * pr); c.height = Math.round(VH * pr); c.style.width = VW + "px"; c.style.height = VH + "px";
      const g = c.getContext("2d"), FL = layers(VW, VH);
      // canvas đặt giữa khung đang mở rộng
      const placeCanvas = () => { const r = ov.getBoundingClientRect(); c.style.transform = `translate(${-r.left}px,${-r.top}px)`; };
      requestAnimationFrame(() => { ov.classList.add("full"); });
      const S = job.kind === "tan" ? tanShot(job, FL, VW, VH) : job.kind === "fail" ? failShot(job, FL, VW, VH) : goodShot(job, FL, VW, VH);
      let st = performance.now(), last = st, fin = false, capShown = "";
      const end = () => {
        if (fin) return; fin = true;
        ov.classList.remove("full"); const r = host.getBoundingClientRect(); ov.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px`; ov.classList.add("out");
        setTimeout(() => { ov.remove(); document.documentElement.classList.remove("cine-open"); if (r.bottom < 0 || r.top > innerHeight) host.scrollIntoView({ block: "center", behavior: "smooth" }); done(); }, 650);
      };
      skip.onclick = () => { st -= Math.max(0, (S.total - 1.1) * 1000 - (performance.now() - st)); };
      const onKey = e => { if (e.key === "Escape") skip.onclick(); };
      document.addEventListener("keydown", onKey);
      const loop = now => {
        const T = (now - st) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
        placeCanvas(); g.setTransform(pr, 0, 0, pr, 0, 0);
        S.draw(g, T, dt);
        // khung chiếu
        const lb = bell(T, 0, .9, S.total + .4) > 0 ? Math.min(1, T / .9) * (1 - seg(T, S.total - .8, S.total)) : 0;
        top.style.transform = `scaleY(${lb})`; bot.style.transform = `scaleY(${lb})`;
        // phụ đề
        const cp = S.caption(T);
        if (cp !== capShown) { capShown = cp; cap.classList.remove("show"); if (cp) { setTimeout(() => { cap.innerHTML = cp; cap.classList.add("show"); }, 180); } }
        if (T >= S.total) { document.removeEventListener("keydown", onKey); end(); return; }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
  }

  /* ----- điều ước vỡ tan: trời tắt sao, vì sao cuối cùng nổ như pháo hoa ----- */
  function tanShot(job, FL, W, H) {
    const w = job.w, p = posOf(w, FL), sx = p.x, sy = p.y - (FL.SH - FL.H), cx = lerp(sx, W / 2, .6), cy = H * .34, tv = 6.5, total = 16.5, R = Math.min(W * .46, H * .34), K = 1.45, tat = [];
    const canh = Array.from({ length: 150 }, (_, i) => { const z = 1 - 2 * (i + .5) / 150, f = i * 2.399963, r = Math.sqrt(1 - z * z), v = i % 3 ? .9 + Math.random() * .14 : .55; return { x: r * Math.cos(f) * v, y: -z * v, life: (i % 3 ? 5.2 : 3) * (.7 + .3 * Math.random()), s: i % 3 ? 0 : 1, p: Math.random() * 9 }; });
    const vt = (m, g) => { const e = 1 - Math.exp(-K * g); return [cx + m.x * R * e, cy + m.y * R * e + R * .085 * (g - e / K)]; };
    const quote = `“${escapeHtml(w.noiDung)}” đã vỡ tan giữa trời.<small>${escapeHtml(pick(api.tan))}</small>`;
    return {
      total, caption: T => T > tv + 3.3 && T < total - .7 ? quote : "",
      draw(g, T) {
        const x = T - tv, toi = seg(T, .9, 4.6) * (1 - seg(T, 13.2, 15.8)); if (!tat[0] && T > .75) { tat[0] = 1; sfx("tat"); } if (!tat[1] && x > .1) { tat[1] = 1; sfx("vo"); }
        g.clearRect(0, 0, W, H); drawGround(g, FL, T, { starA: 1 - toi, cloudA: 1 - toi, life: 1 - toi, shake: x > .1 ? 10 * Math.exp(-(x - .1) * 2.4) : 0 }, wishList(FL, T, w.id).map(o => ({ ...o, a: 1 - toi })));
        g.fillStyle = `rgba(1,2,6,${.96 * toi})`; g.fillRect(0, 0, W, H);
        if (x < 0) { const m = ease((T - 2.6) / 3.3), nhip = Math.exp(-Math.pow((T - 4.95) * 6, 2)) + .75 * Math.exp(-Math.pow((T - 5.75) * 7, 2)), kiet = 1 - .6 * seg(T, 4.2, 6.1), co = seg(T, tv - .34, tv - .03); sparkle(g, lerp(sx, cx, m), lerp(sy, cy, m), (2.8 + 2.4 * nhip) * (1 - .8 * co), "cyan", kiet + co); bloom(g, lerp(sx, cx, m), lerp(sy, cy, m), 34 + 60 * nhip, "cyan", .5 * kiet); }
        else {
          bloom(g, cx, cy, R * 2.2, "orange", .75 * Math.exp(-x * 1.1)); bloom(g, cx, cy, R * 1.2, "white", Math.exp(-x * 5));
          g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
          for (const m of canh) { const dai = Math.min(m.s ? .8 : 1.6, x); for (let j = 0; j < 9; j++) { const g1 = x - dai * j / 9, g2 = x - dai * (j + 1) / 9; if (g1 > m.life) continue; const a = (1 - j / 9) * (1 - seg(g1, m.life * .7, m.life)); if (a <= .02) continue; const A = vt(m, g1), B_ = vt(m, g2), n = clamp(g1 / m.life + j * .05, 0, 1); g.strokeStyle = m.s ? `rgba(${lerp(225, 60, n) | 0},${lerp(242, 110, n) | 0},255,${a})` : `rgba(255,${lerp(238, 70, n) | 0},${lerp(215, 20, n) | 0},${a})`; g.lineWidth = lerp(2.1, .6, j / 9); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B_[0], B_[1]); g.stroke(); }
            if (x < m.life * 1.1 && x > .4) { const A = vt(m, x * .86), l = Math.max(0, Math.sin(T * 23 + m.p * 40)); g.globalAlpha = l * (1 - x / (m.life * 1.1)); g.drawImage(GLOW.gold, A[0] - 4, A[1] + x * 7 - 4, 8, 8); g.globalAlpha = 1; } }
          g.restore(); const fl = 1 - seg(x, 0, .4); if (fl > 0) { g.fillStyle = `rgba(240,245,255,${fl * .85})`; g.fillRect(0, 0, W, H); }
        }
        vignette(g, W, H, .4);
      }
    };
  }

  /* ----- thất bại: rơi, xuyên mây, va chạm, phát nổ ----- */
  function failShot(job, FL, W, H) {
    const w = job.w, p = posOf(w, FL), sx = p.x, sy = p.y - (FL.SH - FL.H);
    const fx = { sparks: [], shower: [], embers: [], ash: [], puffs: [] };
    const hitX = W * .3, hitY = FL.hz + H * .01;
    const land = landLayer(W, H);
    let boomed = false, fellSnd = false;
    const tl = { focus: 1.3, descent: 4.3, dive: 5.7, fall: 6.3, hit: 6.3, total: 12.2 };
    const quote = `“${escapeHtml(w.noiDung)}” chưa kịp thành hiện thực.<small>${escapeHtml(pick(api.roi))}</small>`;
    return {
      total: tl.total,
      caption: T => T > 9.6 ? quote : "",
      draw(g, T, dt) {
        g.clearRect(0, 0, W, H);
        if (T < tl.focus) {
          // 1. tập trung vào vì sao: phóng to, các vì sao khác mờ đi, sao chuyển đỏ
          const k = easeIO(T / tl.focus);
          drawGround(g, FL, T, { zoom: 1 + 1.3 * k, zx: sx, zy: sy, starA: 1 - .5 * k, cloudA: 1 - .3 * k }, [{ x: sx + Math.sin(T * 40) * k * 1.5, y: sy, r: 2.6 + 1.6 * k, c: k > .4 ? "red" : "cyan", a: 1 }]);
          vignette(g, W, H, .35 + .4 * k);
          if (!fellSnd && T > .9) { fellSnd = true; sfx("fall"); }
          if (T > tl.focus - .25) { g.fillStyle = `rgba(225,235,255,${(T - tl.focus + .25) / .25})`; g.fillRect(0, 0, W, H); }
        } else if (T < tl.dive) {
          // 2. máy quay bám theo vì sao rơi qua mưa sao băng, chân trời hoàng hôn và biển mây hiện dần
          const k = (T - tl.focus) / (tl.dive - tl.focus), k1 = clamp(k / .72, 0, 1);
          const hY = lerp(H * 1.4, H * .58, ease(k1)) + (k > .72 ? -H * .9 * easeIn((k - .72) / .28) : 0);
          duskSky(g, W, H, hY, T, FL);
          // mưa sao băng chéo
          const dir = 1.2;
          if (Math.random() < dt * 22) fx.shower.push({ x: Math.random() * W * 1.2 - W * .1, y: -40 - Math.random() * H * .3, sp: 1100 + Math.random() * 900, len: 120 + Math.random() * 340, w: .8 + Math.random() * 1.3, t: 0 });
          for (const m of fx.shower) { m.t += dt; m.x += Math.cos(dir) * m.sp * dt; m.y += Math.sin(dir) * m.sp * dt; streak(g, m.x, m.y, Math.cos(dir), Math.sin(dir), m.len, m.w, "215,232,255", .85); }
          fx.shower = fx.shower.filter(m => m.y < H + 400);
          seaOfClouds(g, W, H, hY, T, k);
          // vì sao rơi: đuôi dài, toé tia lửa, vỡ thêm mảnh nhỏ
          const P = { x: W * lerp(.36, .54, ease(k)), y: H * lerp(.16, .5, ease(k)) };
          const tail = H * 1.15, d = { x: -Math.cos(dir), y: -Math.sin(dir) };
          const pts = Array.from({ length: 24 }, (_, i) => [P.x + d.x * tail * i / 23, P.y + d.y * tail * i / 23 + Math.sin(i * .7 + T * 6) * i * .15]);
          cometTrail(g, pts, 7, COMET_BAD, 1);
          for (let j = 0; j < 2; j++) { const off = (j ? 1 : -1) * (12 + 30 * k); const q = pts.map(([x, y], i) => [x + off * (1 - i / 24) + j * 6, y + 8 * j]).slice(0, 14); if (k > .25) cometTrail(g, q, 2.2, COMET_BAD, .7); }
          if (Math.random() < dt * 60) fx.sparks.push({ x: P.x, y: P.y, vx: (Math.random() - .3) * 160 - Math.cos(dir) * 120, vy: (Math.random() - .7) * 160 - Math.sin(dir) * 160, t: 0, life: .5 + Math.random() * .6 });
          particles(g, fx.sparks, dt, "orange", 3.2, 0);
          sparkle(g, P.x, P.y, 4.5, "warm", 1); bloom(g, P.x, P.y, 90, "orange", .55);
          flare(g, P.x, P.y, W * .22, bell(k, .55, .74, .95) * 1.1);
          vignette(g, W, H, .45);
          if (k < .08) { g.fillStyle = `rgba(225,235,255,${1 - k / .08})`; g.fillRect(0, 0, W, H); }
          if (k > .86) { g.fillStyle = `rgba(235,240,255,${easeIn((k - .86) / .14) * .9})`; g.fillRect(0, 0, W, H); }
        } else if (T < tl.fall) {
          // 3. xuyên qua mây: mây lao vụt lên, mở ra mặt đất về đêm
          const k = (T - tl.dive) / (tl.fall - tl.dive);
          g.drawImage(land, 0, 0, W, H);
          const P = { x: W * lerp(.42, .55, ease(k)), y: H * lerp(.12, .62, easeIn(k * .9)) };
          const pts = Array.from({ length: 18 }, (_, i) => [P.x - i * W * .02, P.y - i * H * .045]);
          cometTrail(g, pts, 6 * (1 - k * .4), COMET_BAD, 1); sparkle(g, P.x, P.y, 4 * (1 - k * .3), "warm", 1); bloom(g, P.x, P.y, 120, "orange", .5 + k * .3);
          for (let i = 0; i < 7; i++) { const spr = CLOUD.deep[i % 7], s = (1.6 + i * .45) * (1 + k * 2.2), ww = W * s * .7, hh = ww * spr.height / spr.width; g.globalAlpha = clamp(1.2 - k * 1.4 - i * .05, 0, 1); g.drawImage(spr, W * ((i * .37) % 1.2 - .25) - ww * .3, H * (1.1 - i * .12) - k * H * (1.6 + i * .2) - hh / 2, ww, hh); }
          g.globalAlpha = 1;
          g.fillStyle = `rgba(235,240,255,${clamp(.9 - k * 1.6, 0, 1)})`; g.fillRect(0, 0, W, H);
          vignette(g, W, H, .5);
          if (k > .8) { g.fillStyle = `rgba(255,240,220,${(k - .8) / .2})`; g.fillRect(0, 0, W, H); }
        } else {
          // 4. về lại đồi cỏ: va chạm sau dãy núi, cầu lửa, sóng xung kích, cỏ cháy, đom đóm tắt
          const k = T - tl.hit;
          if (!boomed) { boomed = true; sfx("boom"); }
          const blast = clamp(k / 1.4, 0, 1), wave = k * W * .6, hitHill = clamp((wave - W * .45) / (W * .25), 0, 1);
          const smoke = seg(k, .3, 4), red = clamp(k / 1.2, 0, 1) * (1 - seg(k, 4.5, 6) * .5);
          if (Math.random() < dt * 40 * (1 - seg(k, 3, 5))) fx.embers.push({ x: W * (.35 + Math.random() * .65), y: H * (.85 + Math.random() * .15), vx: (Math.random() - .2) * 60, vy: -40 - Math.random() * 120, t: 0, life: 1.5 + Math.random() * 2 });
          if (k > 2.5 && Math.random() < dt * 30) fx.ash.push({ x: Math.random() * W, y: -10, vx: 10 + Math.random() * 20, vy: 20 + Math.random() * 40, t: 0, life: 6 });
          if (k > .2 && fx.puffs.length < 70 && Math.random() < dt * 40) { const up = Math.random(); fx.puffs.push({ x: hitX + (Math.random() - .5) * W * .06 * (1 + up), y: hitY - up * H * .05, vy: -(30 + Math.random() * 70), vx: (Math.random() - .5) * 26, r: H * (.05 + Math.random() * .07), t: 0 }); }
          const S0 = Math.min(H, W * 1.1), capY = hitY - S0 * .42 * ease(k / 2.6), stemH = hitY - capY, capR = Math.min(W * .14, S0 * .2) * ease((k - .4) / 2.6);
          if (k < .1 && !fx.chunks) fx.chunks = Array.from({ length: 26 }, () => { const a = Math.PI * (1.05 + Math.random() * .9); return { x: hitX, y: hitY, vx: Math.cos(a) * (150 + Math.random() * 380), vy: Math.sin(a) * (220 + Math.random() * 380), t: 0, life: 1.6 + Math.random() * 1.2, pts: [] }; });
          drawGround(g, FL, T, {
            shake: Math.max(0, 18 * (1 - k / 2.2)), starA: Math.max(.08, 1 - red), cloudA: 1 - clamp(k / .9, 0, 1) * .85, cloudKind: "night", life: 1 - hitHill,
            burn: hitHill, wind: hitHill * (1.1 - .6 * seg(k, 1.6, 3.5)) + Math.sin(k * 9) * .08 * hitHill, glow: red,
            tint: `rgba(${lerp(180, 60, smoke) | 0},${lerp(60, 40, smoke) | 0},${lerp(30, 40, smoke) | 0},${.38 * red})`,
            under: gg => {
              // cầu lửa: lõi trắng vàng, viền cam, toả sáng ra bầu trời
              const R = W * .3 * ease(blast), fade = 1 - seg(k, 1.4, 3.6);
              if (R > 1) {
                gg.save(); gg.globalCompositeOperation = "lighter"; bloom(gg, hitX, hitY - R * .2, R * 3.2, "orange", .7 * fade); gg.restore();
                const fb = gg.createRadialGradient(hitX, hitY, 0, hitX, hitY, R);
                fb.addColorStop(0, `rgba(255,252,235,${fade})`); fb.addColorStop(.35, `rgba(255,226,140,${fade})`); fb.addColorStop(.7, `rgba(255,120,40,${.95 * fade})`); fb.addColorStop(1, `rgba(200,50,20,0)`);
                gg.fillStyle = fb; gg.beginPath(); gg.ellipse(hitX, hitY, R, R * .92, 0, Math.PI, TAU); gg.fill();
              }
              // cột khói hình nấm: thân và mũ, mặt dưới hắt lửa cam
              if (k > .25) {
                const puff = (x, y, r, lit) => { gg.globalAlpha = .92; gg.drawImage(GLOW.smoke, x - r, y - r, r * 2, r * 2); if (lit > 0) { gg.globalCompositeOperation = "lighter"; gg.globalAlpha = lit; gg.drawImage(GLOW.orange, x - r * .8, y - r * .5, r * 1.6, r * 1.6); gg.globalCompositeOperation = "source-over"; } };
                const n = 26;
                for (let i = 0; i < n; i++) { const u = i / (n - 1), y = hitY - stemH * u, r = S0 * (.07 + .02 * Math.sin(i * 2.3)) * (1 + u * .5); puff(hitX + Math.sin(i * 1.7 + k * 1.3) * W * .014, y, r, (1 - u) * .6 * (1 - seg(k, 3, 6))); }
                for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + ring * .12, wob = 1 + .14 * Math.sin(i * 3.1 + k + ring); puff(hitX + Math.cos(a) * capR * wob * (1 - ring * .35), capY + Math.sin(a) * capR * .3 - S0 * .02 - ring * S0 * .05, S0 * .09 * (1 + k * .06), Math.max(0, Math.sin(a)) * .55 * (1 - seg(k, 2.5, 6))); }
                puff(hitX, capY - S0 * .07, S0 * .12, .3 * (1 - seg(k, 2.5, 6)));
                gg.globalAlpha = 1;
              }
              // vòng xung kích trên bầu trời
              if (k < 2.4) { gg.save(); gg.globalCompositeOperation = "lighter"; gg.strokeStyle = `rgba(255,235,200,${.7 * (1 - k / 2.4)})`; gg.lineWidth = 3; gg.beginPath(); gg.ellipse(hitX, hitY, wave * .95, wave * .6, 0, Math.PI, TAU); gg.stroke(); gg.restore(); }
            },
            over: gg => {
              // bức tường bụi và sóng xung kích quét trên mặt đất
              if (wave < W * 1.7) {
                gg.save(); const dust = gg.createRadialGradient(hitX, hitY + H * .03, wave * .7, hitX, hitY + H * .03, wave); dust.addColorStop(0, "rgba(120,60,40,0)"); dust.addColorStop(.85, `rgba(160,80,50,${.5 * (1 - wave / (W * 1.7))})`); dust.addColorStop(1, "rgba(160,80,50,0)");
                gg.fillStyle = dust; gg.beginPath(); gg.ellipse(hitX, hitY + H * .03, wave, wave * .12, 0, 0, TAU); gg.fill();
                gg.globalCompositeOperation = "lighter"; gg.strokeStyle = `rgba(255,200,130,${.85 * (1 - wave / (W * 1.7))})`; gg.lineWidth = 4; gg.beginPath(); gg.ellipse(hitX, hitY + H * .03, wave, wave * .1, 0, 0, TAU); gg.stroke(); gg.restore();
              }
              // mảnh lửa văng ra
              if (fx.chunks) for (const c of fx.chunks) { c.t += dt; c.vy += 260 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.pts.unshift([c.x, c.y]); if (c.pts.length > 10) c.pts.pop(); const a = 1 - c.t / c.life; if (a > 0) { cometTrail(gg, c.pts, 2.4, COMET_BAD, a); bloom(gg, c.x, c.y, 10, "orange", a); } }
            }
          }, null);
          // vì sao lửa lao xuống trước khi chạm đất
          if (T < tl.hit + .02) {}
          particles(g, fx.embers, dt, "orange", 3, -10);
          particles(g, fx.ash, dt, "ash", 2.2, 0);
          // chớp trắng khi va chạm
          const fl = 1 - seg(k, 0, .45); if (fl > 0) { g.fillStyle = `rgba(255,248,235,${fl})`; g.fillRect(0, 0, W, H); }
          vignette(g, W, H, .4 + smoke * .3);
          if (T > tl.total - 1) { g.fillStyle = `rgba(0,0,0,${seg(T, tl.total - 1, tl.total)})`; g.fillRect(0, 0, W, H); }
        }
      }
    };
  }

  /* ----- thành công: vụt lên, rời Trái Đất, ra khỏi Hệ Mặt Trời ----- */
  function goodShot(job, FL, W, H) {
    const w = job.w, p = posOf(w, FL), sx = p.x, sy = p.y - (FL.SH - FL.H);
    const fx = { sparks: [], trail: [] };
    const space = spaceLayer(W, H);
    let launched = false;
    const tl = { focus: 1.3, launch: 3.8, earth: 6.4, system: 9.6, total: 12.4 };
    const quote = `Giấc mơ này sẽ đưa bạn đi thật xa, không chỉ ở nơi đây.<small>“${escapeHtml(w.noiDung)}” đã thành hiện thực. ${escapeHtml(pick(api.thanh))}</small>`;
    const planets = [[.1, 2, "#b9b2a8"], [.15, 3, "#e9c37c"], [.21, 3.3, "#4fa3ff"], [.29, 2.6, "#e2643c"], [.43, 7, "#d9a36c"], [.58, 6, "#ead8a0", 1], [.72, 4.2, "#8fe3f0"], [.86, 4, "#4f7dff"]];
    return {
      total: tl.total,
      caption: T => T > 9.2 ? quote : "",
      draw(g, T, dt) {
        g.clearRect(0, 0, W, H);
        if (T < tl.launch) {
          // 1. vì sao hoá vàng, vòng cầu vồng nở ra; 2. vụt lên như sao chổi, máy quay ngước theo
          const k0 = easeIO(T / tl.focus), kL = seg(T, tl.focus, tl.launch);
          const pan = H * 1.45 * easeIO(kL);
          const zoom = 1 + .9 * k0 * (1 - easeIO(kL));
          const head = { x: lerp(sx, W * .58, easeIO(kL)), y: lerp(sy, H * .3, easeIO(kL)) - H * .35 * Math.sin(kL * Math.PI) * .4 };
          if (kL > 0 && !launched) { launched = true; sfx("whoosh"); sfx("shine"); }
          drawGround(g, FL, T, { pan, zoom, zx: sx, zy: sy, starA: 1, cloudA: 1 - kL * .4 }, kL > 0 ? null : [{ x: sx, y: sy, r: 2.4 + 2.2 * k0, c: k0 > .3 ? "gold" : "cyan", a: 1 }]);
          if (T < tl.focus) { flare(g, sx, sy, W * .12 * k0, k0); for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) fx.sparks.push({ x: sx + (Math.random() - .5) * 30, y: sy + (Math.random() - .5) * 30, vx: (Math.random() - .5) * 90, vy: (Math.random() - .5) * 90, t: 0, life: .8 }); }
          else {
            // đuôi sao chổi giữ trong toạ độ trời nên trôi xuống khi máy quay ngước lên
            const dPan = pan - (fx.lastPan || pan); fx.lastPan = pan;
            fx.trail.forEach(pt => { pt[1] += dPan * .5; }); fx.trail.unshift([head.x, head.y]); if (fx.trail.length > 46) fx.trail.pop();
            cometTrail(g, fx.trail, 9, COMET_GOOD, 1);
            sparkle(g, head.x, head.y, 5, "white", 1); bloom(g, head.x, head.y, 110, "cyan", .6);
            if (Math.random() < dt * 50) fx.sparks.push({ x: head.x, y: head.y, vx: (Math.random() - .5) * 120, vy: 60 + Math.random() * 120, t: 0, life: 1 });
          }
          particles(g, fx.sparks, dt, "gold", 3, 0);
          vignette(g, W, H, .3);
          if (kL > .85) { g.fillStyle = `rgba(230,240,255,${easeIn((kL - .85) / .15) * .85})`; g.fillRect(0, 0, W, H); }
        } else if (T < tl.earth) {
          // 3. rời Trái Đất, lướt qua Mặt Trăng
          const k = seg(T, tl.launch, tl.earth);
          g.drawImage(space, 0, 0, W, H);
          sunGlow(g, -W * .05, H * .08, W * .6, 1);
          const R = Math.max(W, H) * lerp(1.25, .9, ease(k)), ey = H + R * lerp(.62, .82, ease(k));
          earth(g, W * .5, ey, R, T);
          const mk2 = ease(k), MM = Math.min(W, H); moon(g, lerp(W * 1.05, W * .62, mk2) + Math.sin(k * 3) * 6, lerp(H * .28, H * .44, mk2), lerp(MM * .08, MM * .17, mk2));
          const head = { x: lerp(W * .5, W * .82, ease(k)), y: lerp(H * .7, H * .12, ease(k)) };
          fx.trail.unshift([head.x, head.y]); if (fx.trail.length > 40) fx.trail.pop();
          for (const pt of fx.trail) { pt[1] += 80 * dt; }
          cometTrail(g, fx.trail, lerp(8, 5, k), COMET_GOOD, 1);
          sparkle(g, head.x, head.y, lerp(4.5, 3, k), "white", 1); bloom(g, head.x, head.y, 90, "cyan", .55);
          vignette(g, W, H, .3);
          if (k < .2) { g.fillStyle = `rgba(230,240,255,${.85 * (1 - k / .2)})`; g.fillRect(0, 0, W, H); }
          if (k > .85) { g.fillStyle = `rgba(0,0,0,${(k - .85) / .15})`; g.fillRect(0, 0, W, H); }
        } else {
          // 4. toàn cảnh Hệ Mặt Trời thu nhỏ dần; vì sao bay xa vượt quỹ đạo ngoài cùng, nhỏ dần rồi lấp lánh tắt
          const k = seg(T, tl.earth, tl.system), kf = seg(T, tl.system, tl.total);
          g.drawImage(space, 0, 0, W, H);
          const Z = lerp(1.5, .62, easeIO(k)) * Math.min(W, H * 1.6), cx = W * lerp(.42, .5, k), cy = H * .56, tilt = -.16;
          sunGlow(g, cx, cy, Z * .18, 1); bloom(g, cx, cy, Z * .05, "white", 1);
          g.save(); g.translate(cx, cy); g.rotate(tilt);
          for (const [rr, sz, col, ring] of planets) {
            const rx = rr * Z * .62, ry = rx * .34, ang = T * (.5 / Math.sqrt(rr * 10)) + rr * 20;
            g.strokeStyle = "rgba(170,190,255,.16)"; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.stroke();
            const px = Math.cos(ang) * rx, py = Math.sin(ang) * ry, s = sz * Math.max(.45, Z / 900);
            g.fillStyle = col; g.beginPath(); g.arc(px, py, s, 0, TAU); g.fill();
            if (ring) { g.strokeStyle = "rgba(240,225,180,.7)"; g.lineWidth = Math.max(1, s * .3); g.beginPath(); g.ellipse(px, py, s * 2.2, s * .7, -.3, 0, TAU); g.stroke(); }
          }
          // đường bay của vì sao: từ quỹ đạo Trái Đất xoắn ra ngoài
          const path = u => { const rr = lerp(.21, 1.35, easeIn(u) * .7 + u * .3), a = -1.1 + u * 1.9; return [Math.cos(a) * rr * Z * .62, Math.sin(a) * rr * Z * .62 * .34 - u * u * Z * .25]; };
          const u = clamp(k * 1.05 + kf * .3, 0, 1.3);
          const pts = Array.from({ length: 40 }, (_, i) => path(Math.max(0, u - i * .012)));
          const fade = 1 - seg(kf, .55, 1), size = lerp(4.5, .9, clamp(u, 0, 1));
          cometTrail(g, pts, size * 1.8, COMET_GOOD, fade);
          const [hx, hy] = pts[0];
          sparkle(g, hx, hy, size, "white", fade * (.75 + .25 * Math.sin(T * 12)));
          const outR = .86 * Z * .62; if (Math.hypot(hx, hy / .34) > outR) { fx.cross = fx.cross || T; const q = T - fx.cross; g.strokeStyle = `rgba(150,220,255,${clamp(.6 - q * .3, 0, .6)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, outR * (1 + q * .25), outR * .34 * (1 + q * .25), 0, 0, TAU); g.stroke(); }
          g.restore();
          if (kf > .5) { const tw = Math.sin((kf - .5) * Math.PI * 2); const gx = cx + Math.cos(tilt) * hx - Math.sin(tilt) * hy, gy = cy + Math.sin(tilt) * hx + Math.cos(tilt) * hy; sparkle(g, gx, gy, 2.6 * Math.max(0, tw), "cyan", Math.max(0, tw)); }
          vignette(g, W, H, .35);
          if (k < .12) { g.fillStyle = `rgba(0,0,0,${1 - k / .12})`; g.fillRect(0, 0, W, H); }
          if (T > tl.total - 1) { g.fillStyle = `rgba(0,0,0,${seg(T, tl.total - 1, tl.total)})`; g.fillRect(0, 0, W, H); }
        }
      }
    };
  }

  /* ----- các cảnh phụ dùng trong đoạn phim ----- */
  function duskSky(g, W, H, hY, T, LL) {
    const gr = g.createLinearGradient(0, hY - H * 1.2, 0, hY);
    gr.addColorStop(0, "#071233"); gr.addColorStop(.55, "#1b3b8c"); gr.addColorStop(.86, "#5b6fbe"); gr.addColorStop(.95, "#d995a6"); gr.addColorStop(1, "#ffc98a");
    g.fillStyle = "#071233"; g.fillRect(0, 0, W, H); g.fillStyle = gr; g.fillRect(0, hY - H * 1.2, W, H * 1.2 + 2);
    const oy = (T * 60) % H; g.drawImage(LL.tile, 0, -oy); g.drawImage(LL.tile, 0, H - oy);
    const band = g.createLinearGradient(0, hY - H * .1, 0, hY + H * .04); band.addColorStop(0, "rgba(255,170,120,0)"); band.addColorStop(.7, "rgba(255,190,130,.75)"); band.addColorStop(1, "rgba(255,240,200,.95)");
    g.fillStyle = band; g.fillRect(0, hY - H * .1, W, H * .14);
  }
  function seaOfClouds(g, W, H, hY, T, k) {
    if (hY > H + 10) return;
    const gr = g.createLinearGradient(0, hY, 0, H * 1.3); gr.addColorStop(0, "#f1c2a6"); gr.addColorStop(.18, "#9a8cc0"); gr.addColorStop(1, "#30396f");
    g.fillStyle = gr; g.fillRect(0, hY, W, H * 1.5);
    for (let row = 0; row < 11; row++) {
      const d = row / 10, y = hY + (H * 1.1) * Math.pow(d, 1.7) + 4, s = .1 + 1.6 * Math.pow(d, 1.5);
      const spr0 = CLOUD.dusk, ww = W * .5 * s, step = ww * .5, rr = rng(row * 131 + 7);
      const drift = (T * (5 + row * 5)) % step;
      for (let i = -2; i < W / step + 2; i++) {
        const j = rr(), sc = .75 + rr() * .6, spr = spr0[Math.floor(rr() * 7)], w2 = ww * sc, hh = w2 * spr.height / spr.width;
        const xx = i * step + drift + (j - .5) * step * .8, yy = y + (rr() - .5) * hh * .25;
        g.globalAlpha = .9 + rr() * .1; g.drawImage(spr, xx - w2 * .3, yy - hh * .55, w2, hh);
      }
    }
    g.globalAlpha = 1;
    const hz = g.createLinearGradient(0, hY - 4, 0, hY + H * .12); hz.addColorStop(0, "rgba(255,220,180,.85)"); hz.addColorStop(1, "rgba(255,190,170,0)"); g.fillStyle = hz; g.fillRect(0, hY - 4, W, H * .12);
  }
  function landLayer(W, H) {
    const c = mk(W, H), x = c.getContext("2d"), r = rng(31);
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#1c2d63"); gr.addColorStop(1, "#0b1436"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(150,190,255,.45)"; x.lineWidth = 2; x.beginPath(); x.moveTo(-10, H * .3); x.bezierCurveTo(W * .3, H * .2, W * .2, H * .7, W * .6, H * .65); x.bezierCurveTo(W * .9, H * .6, W * .8, H * .95, W + 10, H); x.stroke();
    x.globalCompositeOperation = "lighter";
    for (let cl = 0; cl < 12; cl++) { const cx = r() * W, cy = H * (.25 + r() * .7), n = 30 + r() * 90; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.pow(r(), 2) * W * .06; x.fillStyle = `rgba(255,${200 + r() * 40 | 0},${130 + r() * 60 | 0},${.4 + r() * .5})`; x.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .5, 1.4, 1.4); } }
    x.globalCompositeOperation = "source-over";
    for (let i = 0; i < 9; i++) { const spr = CLOUD.deep[i % 7], ww = W * (.3 + r() * .4), hh = ww * spr.height / spr.width; x.globalAlpha = .5; x.drawImage(spr, r() * W - ww / 2, r() * H - hh / 2, ww, hh); }
    return c;
  }
  function spaceLayer(W, H) {
    const c = mk(W, H), x = c.getContext("2d"), r = rng(77);
    const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#03050f"); gr.addColorStop(.5, "#070c24"); gr.addColorStop(1, "#0b0920"); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = "lighter";
    const M = Math.min(W, H);
    for (let i = 0; i < 90; i++) { const t = r(), bx = W * t, by = H * (.2 + .5 * t) + (r() - .5) * M * .2, rr = M * (.06 + r() * .14), g2 = x.createRadialGradient(bx, by, 0, bx, by, rr), col = r() < .5 ? "150,120,255" : "110,170,255"; g2.addColorStop(0, `rgba(${col},.045)`); g2.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g2; x.fillRect(bx - rr, by - rr, rr * 2, rr * 2); }
    for (let i = 0; i < W * H / 260; i++) { x.fillStyle = `rgba(255,255,255,${.2 + r() * .7})`; const s = r() < .95 ? .7 : 1.6; x.fillRect(r() * W, r() * H, s, s); }
    x.globalCompositeOperation = "source-over"; return c;
  }
  function sunGlow(g, x, y, r, a) { bloom(g, x, y, r, "warm", a); bloom(g, x, y, r * .35, "white", a); }
  function earth(g, cx, cy, R, T) {
    g.save();
    const at = g.createRadialGradient(cx, cy, R * .98, cx, cy, R * 1.08); at.addColorStop(0, "rgba(90,170,255,.9)"); at.addColorStop(.4, "rgba(70,140,255,.35)"); at.addColorStop(1, "rgba(40,80,255,0)");
    g.fillStyle = at; g.beginPath(); g.arc(cx, cy, R * 1.08, 0, TAU); g.fill();
    const sea = g.createRadialGradient(cx - R * .35, cy - R * .55, R * .1, cx, cy, R); sea.addColorStop(0, "#2f7fd6"); sea.addColorStop(.6, "#0f3c86"); sea.addColorStop(1, "#061a45");
    g.fillStyle = sea; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    g.clip();
    // lục địa và mây mềm, xoay chậm
    const blob = (x, y, rx, ry, rgb, al) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gg = g.createRadialGradient(0, 0, 0, 0, 0, rx); gg.addColorStop(0, `rgba(${rgb},${al})`); gg.addColorStop(.7, `rgba(${rgb},${al * .7})`); gg.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
    for (let i = 0; i < 7; i++) { const a = i * 1.9 + T * .015; blob(cx + Math.cos(a) * R * .62, cy - R * (.8 + .1 * Math.sin(i * 2.7)), R * (.1 + .05 * (i % 3)), R * .045, i % 2 ? "70,140,80" : "120,130,70", .75); }
    for (let i = 0; i < 12; i++) { const a = i * 1.37 + T * .025; blob(cx + Math.cos(a) * R * .7, cy - R * (.86 + .08 * Math.sin(i * 1.9)), R * (.09 + .04 * (i % 4)), R * .014, "255,255,255", .55); }
    const sh = g.createLinearGradient(cx - R, cy - R, cx + R, cy); sh.addColorStop(.45, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,10,.75)"); g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    g.restore();
  }
  function moon(g, x, y, r) {
    g.save();
    const gr = g.createRadialGradient(x - r * .4, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, "#f2efe6"); gr.addColorStop(.7, "#b8b4ad"); gr.addColorStop(1, "#6d6a68");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.clip();
    g.fillStyle = "rgba(90,88,92,.35)"; [[-.3, -.2, .22], [.25, .1, .16], [-.05, .35, .12], [.35, -.35, .1], [-.45, .3, .08]].forEach(([a, b, c]) => { g.beginPath(); g.arc(x + a * r, y + b * r, c * r, 0, TAU); g.fill(); });
    const sh = g.createLinearGradient(x - r, y, x + r, y); sh.addColorStop(.5, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.65)"); g.fillStyle = sh; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore(); bloom(g, x, y, r * 2.2, "white", .18);
  }
  function vignette(g, W, H, a) { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,8,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  function particles(g, arr, dt, col, size, grav) {
    for (const p of arr) { p.t += dt; p.vy += grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.t / p.life; if (a > 0) bloom(g, p.x, p.y, size * (1 + a), col, a); }
    for (let i = arr.length - 1; i >= 0; i--) if (arr[i].t > arr[i].life) arr.splice(i, 1);
  }
  const escapeHtml = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const ctrl = {
    start() { if (!running) { running = true; frame.last = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; tip.classList.remove("show"); },
    sync() {},
    rise(id) { rises.push({ id, t: 0 }); sfx("shine"); },
    succeed(w) { if (!has(w.id)) queue.push({ kind: "good", w }); danhThuc(); },
    shatter(w) { if (has(w.id)) return; hold.add(w.id); queue.push({ kind: "tan", w }); danhThuc(); },
    fail(w) { if (has(w.id)) return; hold.add(w.id); queue.push({ kind: "fail", w }); danhThuc(); },
    get busy() { return !!playing; }
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden && running) { ctrl.stop(); ctrl._p = true; } else if (!document.hidden && ctrl._p) { ctrl._p = false; ctrl.start(); } });
  return ctrl;
};
})();
