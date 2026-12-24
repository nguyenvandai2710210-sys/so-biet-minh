/* Nền trang: Tối giản (mặc định, không vẽ gì) và các chủ đề tuỳ chọn: Cực quang, Hoa (mỗi mục lớn một loài hoa), Tranh Van Gogh (đêm đầy sao),
   Xuân (cây hoa đào, gió thổi cánh hoa bay), Hạ (hoa phượng trôi lượn), Thu (lá phong), Đông (tuyết).
   Cảnh tĩnh được vẽ MỘT lần lên một canvas riêng (bộ vẽ ở nen-ve.js); mỗi khung hình chỉ vẽ lại những gì chuyển động.
   Tán hoa đào là một lớp riêng chỉ xoay bằng transform. Tự dừng khi thẻ bị ẩn, vẽ tĩnh khi máy bật "giảm chuyển động". */
(function () {
"use strict";
const B = window.SBM;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEY = "sbm-nen";
const LIST = [
  ["mac-dinh", "Tối giản", "Nền trơn, chỉ có nội dung"],
  ["cuc-quang", "Cực quang", "Một dải sáng nhạt ở đầu trang"],
  ["hoa", "Hoa", "Mỗi mục lớn một loài hoa"],
  ["van-gogh", "Tranh Van Gogh", "Nét cọ đêm sao, rất mờ"],
  ["xuan", "Mùa xuân", "Bóng hoa đào trong gió"],
  ["ha", "Mùa hạ", "Hoa phượng trôi chậm"],
  ["thu", "Mùa thu", "Lá phong và Hồ Gươm"],
  ["dong", "Mùa đông", "Tuyết rơi nhẹ"]
];
let mode = "mac-dinh";
// bản 3.0: mọi người bắt đầu lại từ nền Tối giản một lần; sau đó chủ đề nào được chọn trong Cài đặt thì giữ nguyên
try {
  if (localStorage.getItem("sbm-nen-3") !== "1") { localStorage.setItem("sbm-nen-3", "1"); localStorage.removeItem(KEY); }
  const v = localStorage.getItem(KEY); if (LIST.some(x => x[0] === v)) mode = v;
} catch (e) {}
const root = document.documentElement;
root.dataset.nen = mode;

/* ---------- dựng sẵn hình ---------- */
const DPR = Math.min(1.5, window.devicePixelRatio || 1);
const spriteCache = new Map();
function sprite(key, size, draw) {
  const k = key + "@" + size; if (spriteCache.has(k)) return spriteCache.get(k);
  const c = document.createElement("canvas"); c.width = c.height = Math.ceil(size * DPR);
  const g = c.getContext("2d"); g.scale(DPR, DPR); g.translate(size / 2, size / 2); draw(g, size / 2);
  spriteCache.set(k, c); return c;
}
const petal = (g, r, len, wid, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(wid, -len * .35, wid * .8, -len * .9, 0, -len); g.bezierCurveTo(-wid * .8, -len * .9, -wid, -len * .35, 0, 0); g.fill(); };
const radial = (g, r, c0, c1) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr; };
const FLOWERS = {
  // hoa mai: năm cánh vàng, nhụy cam
  mai: (g, r) => { for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); petal(g, r, r * .95, r * .55, "#ffd23f"); g.restore(); } g.fillStyle = "#ff9f0a"; g.beginPath(); g.arc(0, 0, r * .2, 0, 7); g.fill(); g.fillStyle = "#c2410c"; for (let i = 0; i < 8; i++) { const a = i * .785; g.beginPath(); g.arc(Math.cos(a) * r * .32, Math.sin(a) * r * .32, r * .05, 0, 7); g.fill(); } },
  // cẩm tú cầu: chùm hoa nhỏ bốn cánh xanh tím
  camtucau: (g, r) => { const cols = ["#7aa7ff", "#9b8cff", "#a5c8ff", "#c7b8ff"]; for (let k = 0; k < 9; k++) { const a = k * 2.4, d = k ? r * .55 * Math.sqrt(k / 9) + r * .12 : 0; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); petal(g, r, r * .28, r * .2, cols[k % 4]); g.restore(); } g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, r * .04, 0, 7); g.fill(); g.restore(); } },
  // hướng dương
  huongduong: (g, r) => { for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); petal(g, r, r, r * .26, i % 2 ? "#ffc300" : "#ffd84d"); g.restore(); } g.fillStyle = radial(g, r * .42, "#7a4a1c", "#4a2c10"); g.beginPath(); g.arc(0, 0, r * .42, 0, 7); g.fill(); g.fillStyle = "rgba(255,210,120,.35)"; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = r * .38 * Math.sqrt(i / 26); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * .03, 0, 7); g.fill(); } },
  // hoa sen
  sen: (g, r) => { const L = [[-.9, .75, "#ff9ac1"], [.9, .75, "#ff9ac1"], [-.45, .9, "#ff7eb0"], [.45, .9, "#ff7eb0"], [0, 1, "#ff6aa4"]]; g.translate(0, r * .35); for (const [a, s, c] of L) { g.save(); g.rotate(a); petal(g, r, r * 1.05 * s, r * .38, c); g.restore(); } g.fillStyle = "#ffd60a"; g.beginPath(); g.ellipse(0, -r * .1, r * .2, r * .1, 0, 0, 7); g.fill(); },
  // oải hương: cành hoa tím
  oaihuong: (g, r) => { g.strokeStyle = "#6a9a5b"; g.lineWidth = r * .07; g.lineCap = "round"; g.beginPath(); g.moveTo(0, r); g.quadraticCurveTo(r * .1, 0, 0, -r); g.stroke(); for (let i = 0; i < 9; i++) { const y = -r + i * r * .2, s = 1 - i * .05; for (const sd of [-1, 1]) { g.fillStyle = i % 2 ? "#a77bff" : "#8b5cf6"; g.beginPath(); g.ellipse(sd * r * .12 * s, y, r * .12 * s, r * .07 * s, sd * .6, 0, 7); g.fill(); } } },
  // bồ công anh: chùm hạt bay
  bocongan: (g, r) => { g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = Math.max(.6, r * .03); g.lineCap = "round"; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .8, Math.sin(a) * r * .8); g.stroke(); g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.arc(Math.cos(a) * r * .82, Math.sin(a) * r * .82, r * .06, 0, 7); g.fill(); } g.fillStyle = "#c8a36a"; g.beginPath(); g.arc(0, 0, r * .1, 0, 7); g.fill(); },
  // hoa anh đào: năm cánh có khía
  anhdao: (g, r) => { for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); g.fillStyle = i % 2 ? "#ffc1dc" : "#ffb0d0"; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .55, -r * .25, r * .5, -r * .95, r * .12, -r); g.lineTo(0, -r * .86); g.lineTo(-r * .12, -r); g.bezierCurveTo(-r * .5, -r * .95, -r * .55, -r * .25, 0, 0); g.fill(); g.restore(); } g.strokeStyle = "#ff5f9e"; g.lineWidth = r * .04; for (let i = 0; i < 10; i++) { const a = i * .628; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .32, Math.sin(a) * r * .32); g.stroke(); } g.fillStyle = "#ffd60a"; g.beginPath(); g.arc(0, 0, r * .1, 0, 7); g.fill(); },
  // cánh hoa rời
  canhdao: (g, r) => petal(g, r, r * 1.6, r * .8, "#ffb3d1"),
  canhphuong: (g, r) => { petal(g, r, r * 1.6, r * .9, "#ff4d2e"); g.fillStyle = "rgba(255,214,10,.55)"; g.beginPath(); g.ellipse(0, -r * .5, r * .12, r * .4, 0, 0, 7); g.fill(); },
  phuong: (g, r) => { for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); petal(g, r, r, r * .62, i === 0 ? "#fff1e6" : "#ff3b1f"); g.restore(); } g.strokeStyle = "#ffd60a"; g.lineWidth = r * .05; for (let i = 0; i < 6; i++) { const a = -1.2 + i * .3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7 - r * .1); g.stroke(); } },
  la: (g, r, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .75, -r * .5, r * .65, r * .45, 0, r); g.bezierCurveTo(-r * .65, r * .45, -r * .75, -r * .5, 0, -r); g.fill(); g.strokeStyle = "rgba(90,40,0,.35)"; g.lineWidth = r * .06; g.beginPath(); g.moveTo(0, -r * .9); g.lineTo(0, r); for (let i = -2; i <= 2; i++) { if (!i) continue; g.moveTo(0, i * r * .25); g.lineTo(Math.sign(i) * r * .4, i * r * .25 - r * .25); g.moveTo(0, i * r * .25); g.lineTo(-Math.sign(i) * r * .4, i * r * .25 - r * .25); } g.stroke(); },
  phong: (g, r, col) => { g.fillStyle = col; g.beginPath(); const pts = [[0, -1], [.22, -.55], [.62, -.72], [.5, -.3], [.95, -.12], [.55, .08], [.68, .45], [.22, .32], [.06, .7], [0, 1], [-.06, .7], [-.22, .32], [-.68, .45], [-.55, .08], [-.95, -.12], [-.5, -.3], [-.62, -.72], [-.22, -.55]]; pts.forEach(([x, y], i) => i ? g.lineTo(x * r, y * r) : g.moveTo(x * r, y * r)); g.closePath(); g.fill(); g.strokeStyle = "rgba(90,30,0,.3)"; g.lineWidth = r * .05; g.beginPath(); g.moveTo(0, r); g.lineTo(0, -r * .8); g.moveTo(0, 0); g.lineTo(r * .7, -r * .5); g.moveTo(0, 0); g.lineTo(-r * .7, -r * .5); g.stroke(); },
  tuyet: (g, r, col) => { g.strokeStyle = col; g.lineCap = "round"; g.lineWidth = Math.max(1, r * .12); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(0, -r * .55); g.lineTo(r * .28, -r * .78); g.moveTo(0, -r * .55); g.lineTo(-r * .28, -r * .78); g.stroke(); g.restore(); } },
  bong: (g, r, col) => { g.fillStyle = radial(g, r, col, "rgba(255,255,255,0)"); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }
};
const GROUP_FLOWER = { "": "mai", "g-nghien-cuu": "camtucau", "g-tu-luc": "huongduong", "g-hoc-tap": "sen", "g-nhat-ky": "oaihuong", "g-cong-dong": "bocongan", "g-cam-hung": "anhdao" };
const dark = () => root.dataset.theme === "dark" || (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);

/* ---------- cảnh, lớp chuyển động và vòng lặp ---------- */
const V = () => B.nenVe;
const SCENE = { "van-gogh": 1, xuan: 1, ha: 1, thu: 1, dong: 1 };
const DB = Math.min(1.25, window.devicePixelRatio || 1);
let sc = null, W = 0, H = 0, parts = [], raf = 0, last = 0, t0 = performance.now(), group = "", running = false, st = {}, frameN = 0;
// hình nhỏ dựng sẵn cho các mùa
const SPR = {
  phuong0: (g, r) => V().phuong(g, r * .92, 0), phuong1: (g, r) => V().phuong(g, r * .92, 1), phuong2: (g, r) => V().phuong(g, r * .92, 2),
  pleaf: (g, r) => V().phuongLeaf(g, r * .95), pbud: (g, r) => V().phuongBud(g, r * .9),
  maple0: (g, r) => V().maple(g, r * .8, 0), maple1: (g, r) => V().maple(g, r * .8, 1), maple2: (g, r) => V().maple(g, r * .8, 2),
  vang0: (g, r) => V().leafVang(g, r * .9, 0), vang1: (g, r) => V().leafVang(g, r * .9, 1), vang2: (g, r) => V().leafVang(g, r * .9, 2), canhphuong: (g, r) => FLOWERS.canhphuong(g, r * .55),
  canh0: (g, r) => springPetal(g, r, "#ffd6e4", "#f584ad"), canh1: (g, r) => springPetal(g, r, "#ffe6ef", "#ff9fc2"), canh2: (g, r) => springPetal(g, r, "#ffc2d8", "#e2457f"), canh3: (g, r) => springPetal(g, r, "#fff4f8", "#ffb3cc"),
  snow: (g, r) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.55, "rgba(255,255,255,.95)"); gr.addColorStop(.75, "rgba(150,172,205,.55)"); gr.addColorStop(1, "rgba(150,172,205,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); },
  flake: (g, r) => { g.strokeStyle = "rgba(150,175,210,.9)"; g.lineCap = "round"; g.lineWidth = r * .1; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .9); g.moveTo(0, -r * .5); g.lineTo(r * .25, -r * .72); g.moveTo(0, -r * .5); g.lineTo(-r * .25, -r * .72); g.stroke(); g.restore(); } g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = r * .05; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .85); g.stroke(); g.restore(); } }
};
function springPetal(g, r, c0, c1) { const gr = g.createLinearGradient(0, r, 0, -r); gr.addColorStop(0, c1); gr.addColorStop(1, c0); g.fillStyle = gr; g.beginPath(); g.moveTo(0, r * .9); g.bezierCurveTo(r * .8, r * .4, r * .7, -r * .7, r * .15, -r * .85); g.lineTo(0, -r * .62); g.lineTo(-r * .15, -r * .85); g.bezierCurveTo(-r * .7, -r * .7, -r * .8, r * .4, 0, r * .9); g.fill(); g.strokeStyle = "rgba(200,40,90,.25)"; g.lineWidth = r * .06; g.stroke(); }
const sprImg = k => sprite(k, 128, (g, r) => (SPR[k] || FLOWERS[k])(g, r));
function ensure() {
  if (sc) return;
  const el = document.createElement("div"); el.id = "nenScene"; el.setAttribute("aria-hidden", "true");
  const base = document.createElement("canvas"); base.id = "nenBase";
  const sway = document.createElement("canvas"); sway.id = "nenSway";
  const dyn = document.createElement("canvas"); dyn.id = "nenCanvas";
  el.append(base, sway, dyn);
  const tint = document.createElement("div"); tint.id = "nenTint"; tint.setAttribute("aria-hidden", "true");
  tint.append(document.createElement("i"), document.createElement("i"), document.createElement("i"), document.createElement("i"));
  document.body.prepend(el); document.body.prepend(tint);
  sc = { el, base, sway, dyn, bg: base.getContext("2d"), dg: dyn.getContext("2d") };
  let rt = 0;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(innerWidth - W) > 2 || Math.abs(innerHeight - H) > 150) build(); else if (STAGE[mode]) stageLayout(); }, 220); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (STAGE[mode]) stageSoon(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
}
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Hoa: mỗi mục một loài ---------- */
function spawn(kind, opts) {
  const o = Object.assign({ x: rnd(0, W), y: rnd(-40, H), s: rnd(14, 26), r: rnd(0, 6.28), vr: rnd(-.4, .4), vx: rnd(-8, 8), vy: rnd(10, 26), sw: rnd(.6, 1.4), ph: rnd(0, 6.28), a: 0, ta: rnd(.45, .75), kind }, opts || {});
  parts.push(o); return o;
}
function seedFlowers(first) {
  const kind = GROUP_FLOWER[group] || "mai", n = Math.max(6, Math.min(14, Math.round(W * H / 90000)));
  parts.forEach(p => { p.dying = performance.now(); });
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? rnd(0, .22) : rnd(.78, 1), x = W > 900 ? side * W : rnd(0, W);
    spawn(kind, { x, y: rnd(60, H - 40), s: kind === "oaihuong" ? rnd(26, 40) : rnd(18, 34), vy: rnd(3, 8), vx: rnd(-3, 3), vr: rnd(-.15, .15), bloom: performance.now() + (first ? 0 : i * 70), ta: rnd(.5, .78) });
  }
}
function drawSprite(g, img, x, y, s, rot, sx, a) {
  const d = st.dd || 1, c = Math.cos(rot), sn = Math.sin(rot);
  g.globalAlpha = Math.max(0, Math.min(1, a));
  g.setTransform(d * c * sx, d * sn * sx, -d * sn, d * c, x * d, y * d);
  g.drawImage(img, -s, -s, s * 2, s * 2);
}
function hoaStep(dt, now) {
  const g = sc.dg, wind = Math.sin(now / 4000) * 10;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sc.dyn.width, sc.dyn.height);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.ph += dt * p.sw; p.x += (p.vx + wind * .5 + Math.sin(p.ph) * 12) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    p.a += ((p.dying ? 0 : p.ta) - p.a) * Math.min(1, dt * (p.dying ? 3 : 1.5));
    if (p.dying && now - p.dying > 1200) { parts.splice(i, 1); continue; }
    if (p.y > H + 40) { p.y = -40; p.x = rnd(0, W); }
    if (p.x > W + 50) p.x = -50; else if (p.x < -50) p.x = W + 50;
    let s = p.s;
    if (p.bloom) { const t = Math.max(0, (now - p.bloom) / 900); s *= t >= 1 ? 1 : Math.max(0, 1 - Math.pow(1 - t, 3) * Math.cos(t * 4.2)); }
    if (p.dying) s *= Math.max(0, 1 - (now - p.dying) / 700 * .6);
    drawSprite(g, sprite(p.kind, 96, (gg, rr) => FLOWERS[p.kind](gg, rr * .92, "")), p.x, p.y, s, p.r, 1, p.a);
  }
  g.globalAlpha = 1;
}

/* ---------- Mặc định: những dải cực quang mảnh, gợn sóng chậm, mỗi mục một bảng màu ---------- */
const AUR = {
  "": [[52, 211, 153], [94, 231, 223], [167, 139, 250]],
  "g-nghien-cuu": [[64, 156, 255], [94, 231, 223], [129, 140, 248]],
  "g-tu-luc": [[255, 159, 10], [255, 99, 132], [255, 210, 80]],
  "g-hoc-tap": [[48, 209, 88], [0, 199, 190], [163, 230, 53]],
  "g-nhat-ky": [[191, 90, 242], [255, 128, 200], [110, 130, 255]],
  "g-cong-dong": [[100, 210, 255], [10, 132, 255], [52, 211, 153]],
  "g-cam-hung": [[255, 95, 158], [200, 107, 255], [255, 180, 107]]
};
// ba màn sáng (bố cục như mẫu bạn chọn). Độ gợn tính theo điểm ảnh thật (dải mẫu rộng 1200 px),
// nên trên điện thoại chỉ cắt phần giữa của dải, không bị nén lại thành cục.
const CURTAINS = [
  { y0: .5, a1: .07, k1: 3.1, s1: .11, a2: .035, k2: 7.3, s2: .07, h: .5, k3: 2.3, s3: .09, k4: 2.2, s4: .05, p: .4, p2: 1.1 },
  { y0: .36, a1: .06, k1: 2.4, s1: .08, a2: .03, k2: 6.1, s2: .1, h: .42, k3: 3.1, s3: .07, k4: 1.7, s4: .04, p: 2.2, p2: 3.4 },
  { y0: .62, a1: .05, k1: 3.7, s1: .09, a2: .025, k2: 8.9, s2: .06, h: .34, k3: 2.7, s3: .11, k4: 2.9, s4: .06, p: 4.1, p2: .3 }
];
const AREF = 1200;
// Wc, Hc: kích thước thật (px CSS) của vùng cực quang; q: tỉ lệ vẽ; trả về canvas cao Hc * 1.32 (gồm phần màu loang bên dưới)
function aurStatic(Wc, Hc, q, cols, dk, t) {
  t = t == null ? 3 : t;
  const Hx = Hc * 1.32, Wa = Math.max(2, Math.round(Wc * q)), Ha = Math.max(2, Math.round(Hx * q));
  const sharp = document.createElement("canvas"); sharp.width = Wa; sharp.height = Ha;
  const g = sharp.getContext("2d"); g.scale(q, q);
  g.globalCompositeOperation = dk ? "lighter" : "source-over";
  const off = Wc < AREF ? (AREF - Wc) / 2 : 0, step = Math.max(1, 1 / q);
  CURTAINS.forEach((c, i) => {
    const A = cols[i].map(Math.round), Bc = cols[(i + 1) % 3].map(Math.round), k = dk ? 1 : .8;
    const br = dk ? A.map(v => Math.round(v + (255 - v) * .45)) : A, mid = A.map((v, j) => Math.round(v * .6 + Bc[j] * .4));
    // màn sáng: chân sáng rõ, ngọn ngả dần sang sắc thứ hai rồi tan vào trời
    const gr = g.createLinearGradient(0, 0, 0, 1);
    gr.addColorStop(0, `rgba(${Bc},0)`); gr.addColorStop(.42, `rgba(${Bc},${.1 * k})`); gr.addColorStop(.7, `rgba(${mid},${.3 * k})`);
    gr.addColorStop(.9, `rgba(${A},${.55 * k})`); gr.addColorStop(.965, `rgba(${br},${.85 * k})`); gr.addColorStop(1, `rgba(${A},0)`);
    // ánh màu rất nhẹ loang xuống dưới chân màn sáng
    const tint = g.createLinearGradient(0, 0, 0, 1); tint.addColorStop(0, `rgba(${A},${(dk ? .16 : .1) * k})`); tint.addColorStop(1, `rgba(${A},0)`);
    for (let x = 0; x < Wc; x += step) {
      const xc = x + off, u = xc / AREF;
      const base = Hc * (c.y0 + c.a1 * Math.sin(u * c.k1 * 3.14 + t * c.s1 * 6 + c.p) + c.a2 * Math.sin(u * c.k2 * 3.14 - t * c.s2 * 6));
      const hh = Hc * c.h * (.7 + .3 * Math.sin(u * c.k3 * 3.14 + t * c.s3 * 6 + c.p2));
      let e = .5 + .5 * Math.sin(u * c.k4 * 3.14 + t * c.s4 * 6 + c.p2); e = e * e * (3 - 2 * e);
      const rays = .74 + .16 * Math.sin(xc * .05 + Math.sin(xc * .004 + i) * 2.2) + .1 * Math.sin(xc * .16 + i * 1.7);
      const I = e * rays; if (I < .03) continue;
      g.globalAlpha = Math.min(1, I);
      g.save(); g.setTransform(q * (step + .8), 0, 0, q * hh, q * x, q * (base - hh)); g.fillStyle = gr; g.fillRect(0, 0, 1, 1); g.restore();
      g.save(); g.globalAlpha = e * .9; g.setTransform(q * (step + .8), 0, 0, q * Hc * .3, q * x, q * (base - 2)); g.fillStyle = tint; g.fillRect(0, 0, 1, 1); g.restore();
    }
  });
  // hào quang mềm: thu nhỏ rồi phóng to để có lớp sáng nhoè phía sau nét chính
  const out = document.createElement("canvas"); out.width = Wa; out.height = Ha; const o = out.getContext("2d");
  const sm = document.createElement("canvas"); sm.width = Math.max(2, Math.round(Wa / 7)); sm.height = Math.max(2, Math.round(Ha / 7));
  const sg = sm.getContext("2d"); sg.imageSmoothingQuality = "high"; sg.drawImage(sharp, 0, 0, sm.width, sm.height);
  o.imageSmoothingEnabled = true; o.imageSmoothingQuality = "high";
  o.globalCompositeOperation = dk ? "lighter" : "source-over";
  o.globalAlpha = dk ? .9 : .75; o.drawImage(sm, 0, 0, Wa, Ha);
  o.globalAlpha = dk ? .85 : .8; o.drawImage(sharp, 0, 0);
  o.globalCompositeOperation = "source-over"; o.globalAlpha = 1;
  if (dk) for (let i = 0; i < 50; i++) { o.fillStyle = `rgba(255,255,255,${(.2 + (i * 37 % 10) / 22).toFixed(2)})`; o.fillRect((i * 97.13 % 1) * Wa, (i * 57.71 % 1) * Ha * .55, Math.max(1, q * 1.4), Math.max(1, q * 1.4)); }
  // mờ dần xuống dưới, vẽ sẵn vào ảnh
  o.globalCompositeOperation = "destination-in";
  const fd = o.createLinearGradient(0, 0, 0, Ha); fd.addColorStop(0, "#000"); fd.addColorStop(.38, "#000"); fd.addColorStop(.72, "rgba(0,0,0,.45)"); fd.addColorStop(1, "rgba(0,0,0,0)"); o.fillStyle = fd; o.fillRect(0, 0, Wa, Ha);
  o.globalCompositeOperation = "source-over";
  return out;
}
B.aurStatic = aurStatic; B.AUR = AUR;
// đặt ảnh cực quang ở đầu trang: cuộn xuống là khuất, đổi mục thì hoà sang màu mới
function aurTop() {
  let box = sc.top; if (!box) { box = sc.top = document.createElement("div"); box.id = "nenTop"; box.setAttribute("aria-hidden", "true"); document.body.prepend(box); }
  const dk = dark(), Hc = Math.round(Math.max(380, Math.min(560, H * .62))), key = (group || "") + "|" + dk + "|" + W + "|" + Hc;
  if (box.dataset.key === key && box.childElementCount) return;
  box.dataset.key = key;
  const q = W < 700 ? .6 : .5, cv = aurStatic(W, Hc, q, AUR[group] || AUR[""], dk, 3);
  box.style.height = Math.round(Hc * 1.32) + "px";
  cv.style.opacity = box.childElementCount ? "0" : "1"; box.append(cv);
  // chỉ ảnh mới nhất được hiện; ảnh cũ mờ đi rồi gỡ, kể cả khi đổi màu liên tiếp
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (box.lastElementChild !== cv) return;
    cv.style.opacity = "1";
    [...box.children].forEach(x => { if (x !== cv) { x.style.opacity = "0"; setTimeout(() => { if (box.lastElementChild !== x) x.remove(); }, 900); } });
  }));
}

/* ---------- Xuân, Hạ, Thu, Đông: vật trôi trong gió ---------- */
// rơi như thật: lá chao qua lại như con lắc, nghiêng theo hướng chao, rơi nhanh ở giữa nhịp và chậm ở hai đầu; một số chiếc lật vòng
function faller(k, o) {
  return Object.assign({ k, x: rnd(-40, W + 40), y: rnd(-H * .3, H), s: rnd(14, 28), z: rnd(.45, 1), ph: rnd(0, 6.28), om: rnd(.9, 1.7), amp: rnd(16, 44), vy0: rnd(18, 32), r0: rnd(0, 6.28), tilt: rnd(.35, .7), tumble: Math.random() < .35, fp: rnd(0, 6.28), fs: rnd(1.4, 3), spin: 0, wx: 0 }, o);
}
// gió theo từng cơn: nền nhẹ, thỉnh thoảng một cơn mạnh rồi lặng
const windAt = t => 10 * Math.sin(t * .13) + 46 * Math.pow(Math.max(0, Math.sin(t * .21 + 1)), 6) + 6 * Math.sin(t * .7);
function seedSeason(m) {
  parts = []; const area = W * H / (1440 * 900);
  if (m === "ha") {
    const n = Math.round(9 + 11 * area);
    for (let i = 0; i < n; i++) { const r = Math.random(); parts.push(r < .55 ? faller("phuong" + (i % 3), { s: rnd(16, 30), om: rnd(.55, .95), amp: rnd(10, 26), vy0: rnd(22, 34), spin: rnd(-.9, .9), tumble: false, tilt: rnd(.15, .3) }) : r < .85 ? faller("canhphuong", { s: rnd(7, 11), om: rnd(1.2, 2), amp: rnd(14, 30), vy0: rnd(16, 26) }) : faller(Math.random() < .5 ? "pleaf" : "pbud", { s: rnd(14, 22), vy0: rnd(18, 26) })); }
  } else if (m === "thu") {
    const n = Math.round(12 + 14 * area);
    for (let i = 0; i < n; i++) parts.push(Math.random() < .55 ? faller("maple" + (i % 3), { s: rnd(16, 32) }) : faller("vang" + (i % 3), { s: rnd(10, 18), om: rnd(1.1, 1.9), amp: rnd(18, 40), vy0: rnd(20, 34) }));
  } else if (m === "dong") {
    // tuyết nhiều lớp: bông gần to, rơi nhanh, chịu gió nhiều; bông xa nhỏ, chậm, mờ
    const n = Math.round(70 + 100 * area);
    for (let i = 0; i < n; i++) { const z = Math.pow(Math.random(), 1.6) * .85 + .15, big = z > .82 && Math.random() < .35; parts.push({ k: big ? "flake" : "snow", x: rnd(0, W), y: rnd(-20, H), z, s: big ? 5 + 6 * z : 1.2 + 4.4 * Math.pow(z, 1.3), vy: 12 + 44 * z, ph: rnd(0, 6.28), om: rnd(.5, 1.3), amp: 5 + 18 * z, r: rnd(0, 6.28), vr: big ? rnd(-.5, .5) : 0, a: .35 + .6 * z, wx: 0 }); }
  } else if (m === "xuan") {
    for (let i = 0; i < Math.round(14 * Math.max(.6, area)); i++) parts.push(petalP(rnd(0, W), rnd(0, H)));
  }
  parts.sort((a, b) => (a.z || a.s / 40) - (b.z || b.s / 40));
}
function petalP(x, y) { const k = Math.random(); return { k: "canh" + Math.floor(Math.random() * 4), x, y, s: rnd(4, 9), vx0: rnd(.5, 1.2), vy: rnd(10, 26), r: rnd(0, 6.28), vr: rnd(-2.4, 2.4), fl: rnd(1.5, 4), ph: rnd(0, 6.28), a: rnd(.8, 1), k2: k }; }
function seasonStep(dt, now) {
  const g = sc.dg, t = (now - t0) / 1000;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sc.dyn.width, sc.dyn.height);
  if (st.mode === "xuan") {
    const ph = (((now - (st.swayT0 || t0)) / 16000) % 1 + 1) % 1, bump = (c, w) => { const d = Math.min(Math.abs(ph - c), 1 - Math.abs(ph - c)); return Math.exp(-(d / w) * (d / w)); };
    const gust = bump(.42, .08) + .6 * bump(.8, .06), dir = st.dir, wind = dir * (24 + 110 * gust + 8 * Math.sin(t * 1.1));
    // gió mạnh thì cánh hoa bứt khỏi tán nhiều hơn
    st.acc = (st.acc || 0) + dt * (2 + 18 * gust) * Math.min(1.4, W / 1100 + .4);
    while (st.acc > 1 && parts.length < 90) { st.acc--; const e = st.emit[Math.floor(Math.random() * st.emit.length)]; if (e) parts.push(petalP(e[0], e[1])); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.ph += dt * p.fl;
      p.x += (wind * p.vx0 + Math.sin(p.ph) * 14) * dt; p.y += (p.vy + Math.cos(p.ph * .7) * 10) * dt; p.r += p.vr * dt;
      if (p.x > W + 40 || p.x < -40 || p.y > H + 30) { parts.splice(i, 1); continue; }
      const fl = Math.cos(p.ph); drawSprite(g, sprImg(p.k), p.x, p.y, p.s, p.r, Math.sign(fl || 1) * (.3 + .7 * Math.abs(fl)), p.a);
    }
  } else if (st.mode === "dong") {
    const wind = windAt(t) * .7;
    for (const p of parts) {
      p.ph += p.om * dt; p.wx += (wind * p.z - p.wx) * Math.min(1, dt * .9);
      p.x += (p.amp * p.om * Math.cos(p.ph) + p.wx) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.y > H + 14) { p.y = -14 - Math.random() * 40; p.x = rnd(-20, W + 20); }
      if (p.x > W + 20) p.x = -20; else if (p.x < -20) p.x = W + 20;
      drawSprite(g, sprImg(p.k), p.x, p.y, p.s, p.r, 1, p.a);
    }
    // ngôi sao và quả châu lấp lánh
    g.setTransform(st.dd, 0, 0, st.dd, 0, 0); g.globalCompositeOperation = "lighter";
    const W0 = st.win; if (W0) {
      const pulse = .5 + .5 * Math.sin(t * 2.2); V().glow(g, W0.star[0], W0.star[1], W0.S * (.1 + .03 * pulse), "rgba(255,214,110,.9)", .35 + .3 * pulse);
      W0.orn.forEach(([x, y], i) => { const q = .5 + .5 * Math.sin(t * 1.7 + i * 1.3); if (q > .55) V().glow(g, x, y, W0.S * .035, i % 2 ? "rgba(255,120,110,.9)" : "rgba(255,220,120,.9)", (q - .55) * 1.6); });
    }
    g.globalCompositeOperation = "source-over";
  } else {
    // hạ và thu: hoa phượng, lá phong, lá vàng rơi chao như thật
    const wind = windAt(t);
    for (const p of parts) {
      p.ph += p.om * dt; p.wx += (wind * p.z - p.wx) * Math.min(1, dt * .8);
      const vx = p.amp * p.om * Math.cos(p.ph) * p.z + p.wx, vy = p.vy0 * p.z * (.55 + .65 * Math.abs(Math.sin(p.ph)));
      p.x += vx * dt; p.y += vy * dt; p.r0 += p.spin * dt;
      if (p.y > H + 50) { p.y = -40 - Math.random() * 120; p.x = rnd(-40, W + 40); }
      if (p.x < -90) p.x = W + 70; else if (p.x > W + 90) p.x = -70;
      const rot = p.r0 + p.tilt * Math.sin(p.ph);
      let sx = 1 - .22 * Math.abs(Math.cos(p.ph)); if (p.tumble) { p.fp += p.fs * dt; const c = Math.cos(p.fp); sx = Math.sign(c || 1) * Math.max(.14, Math.abs(c)); }
      drawSprite(g, sprImg(p.k), p.x, p.y, p.s * (.62 + .38 * p.z), rot, sx, .55 + .45 * p.z);
    }
  }
  g.globalAlpha = 1;
}

/* ---------- Sân khấu ở đầu trang: tấm bảng phấn (mùa hạ), Hồ Gươm (mùa thu) ----------
   Máy tính: đặt vào khoảng trống bên phải tiêu đề trang. Màn hình hẹp: thành một dải ở đầu trang, nội dung lùi xuống nhường chỗ. */
const STAGE = { thu: "lake" };
const PHRASES = ["Mùa hạ, mùa thi, mùa chia ly", "Viết cho chúng ta những người quen thành lạ, vẫn còn mùa hạ nhưng không còn chúng ta"];
const CHALK_FONT = '"Patrick Hand","Segoe Print","Bradley Hand","Comic Sans MS",cursive';
let bd = null;
function stageEl() {
  if (!sc.stage) { const el = document.createElement("div"); el.id = "nenStage"; el.setAttribute("aria-hidden", "true"); const base = document.createElement("canvas"), over = document.createElement("canvas"); el.append(base, over); document.body.prepend(el); sc.stage = { el, base, over }; }
  return sc.stage;
}
function textRect() {
  const sh = document.querySelector(".view.on .sec-head"); if (!sh || !sh.offsetParent) return null;
  let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
  for (const e of sh.children) { const rg = document.createRange(); rg.selectNodeContents(e); for (const q of rg.getClientRects()) { if (!q.width) continue; l = Math.min(l, q.left); r = Math.max(r, q.right); t = Math.min(t, q.top); b = Math.max(b, q.bottom); } }
  if (r < 0) return null;
  const band = sh.closest(".band"), next = sh.nextElementSibling, sy = window.scrollY;
  return { l, r, t: t + sy, b: b + sy, next: next ? next.getBoundingClientRect().top + sy : b + sy + 40, bandTop: band ? band.getBoundingClientRect().top + sy : 52 };
}
let layT = 0;
const stageSoon = () => { clearTimeout(layT); layT = setTimeout(stageLayout, 30); };
function stageLayout() {
  if (!sc) return;
  const kind = STAGE[mode];
  if (!kind || B.state.view === "trang-chu") { if (sc.stage) sc.stage.el.style.display = "none"; root.classList.remove("nen-banner"); stopBoard(); return; }
  const S1 = stageEl();
  root.classList.remove("nen-banner");
  const tr = textRect(), ratio = kind === "board" ? .5 : .58, free = tr ? W - 18 - (tr.r + 30) : 0;
  let x, y, w, h, banner = false;
  if (tr && free >= 330) {
    w = Math.min(470, free); h = w * ratio;
    const maxH = Math.max(150, tr.next - tr.t - 10); if (h > maxH) { h = maxH; w = h / ratio; }
    x = tr.r + 30 + (free - w) / 2; y = tr.t - 8;
  } else {
    banner = true; w = Math.min(W - 28, 640); h = Math.min(kind === "board" ? 240 : 210, w * ratio);
    x = (W - w) / 2; y = (tr ? tr.bandTop : 52) + 14;
    root.style.setProperty("--stage-h", Math.round(h + 16) + "px"); root.classList.add("nen-banner");
  }
  Object.assign(S1.el.style, { display: "block", left: Math.round(x) + "px", top: Math.round(y) + "px", width: Math.round(w) + "px", height: Math.round(h) + "px" });
  const key = kind + "|" + Math.round(w) + "x" + Math.round(h) + "|" + dark();
  if (S1.key !== key) { S1.key = key; paintStage(kind, Math.round(w), Math.round(h)); }
}
function paintStage(kind, w, h) {
  const S1 = sc.stage, d = Math.min(2, window.devicePixelRatio || 1);
  for (const c of [S1.base, S1.over]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const g = S1.base.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  S1.over.getContext("2d").clearRect(0, 0, S1.over.width, S1.over.height);
  if (kind === "lake") {
    stopBoard(); const key = S1.key, dk = dark();
    hoGuomImg(img => {
      if (!sc.stage || sc.stage.key !== key) return;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      if (img) drawHoGuom(g, w, h, img, dk); else V().paintHoGuom(g, w, h, dk);
      V().feather(g, w, h, false);
    });
  }
  else { S1.slate = V().paintBoard(g, w, h, dark()); startBoard(d); }
}
// ảnh Hồ Gươm thật (Tháp Rùa ở giữa khung), tải một lần rồi dùng lại
const HG = { img: null, ok: false, cbs: [] };
function hoGuomImg(cb) {
  if (HG.ok) return cb(HG.img);
  HG.cbs.push(cb);
  if (!HG.img) { HG.img = new Image(); HG.img.decoding = "async"; HG.img.onload = () => { HG.ok = true; HG.cbs.splice(0).forEach(f => f(HG.img)); }; HG.img.onerror = () => { HG.cbs.splice(0).forEach(f => f(null)); }; HG.img.src = "assets/anh/ho-guom.jpg"; }
}
function drawHoGuom(g, w, h, img, dk) {
  // cắt kiểu "phủ kín khung", giữ Tháp Rùa ở giữa (toạ độ tháp trong ảnh: 51% ngang, 50% dọc)
  const iw = img.naturalWidth, ih = img.naturalHeight, sc2 = Math.max(w / iw, h / ih) * 1.32, cw = w / sc2, ch = h / sc2;
  const sx = Math.max(0, Math.min(iw - cw, iw * .512 - cw / 2)), sy = Math.max(0, Math.min(ih - ch, ih * .52 - ch / 2));
  g.imageSmoothingQuality = "high"; g.drawImage(img, sx, sy, cw, ch, 0, 0, w, h);
  // chút màu thu và sương sớm, nhẹ thôi để ảnh vẫn thật
  g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = dk ? "rgba(60,70,90,.5)" : "rgba(255,214,160,.38)"; g.fillRect(0, 0, w, h); g.restore();
  const mist = g.createLinearGradient(0, 0, 0, h); mist.addColorStop(0, dk ? "rgba(20,22,28,.35)" : "rgba(250,246,238,.28)"); mist.addColorStop(.5, "rgba(250,246,238,0)"); g.fillStyle = mist; g.fillRect(0, 0, w, h);
  if (dk) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 0, w, h); }
  // ghi nguồn ảnh
  g.font = "600 " + Math.max(9, Math.round(w * .02)) + "px -apple-system,system-ui,sans-serif"; g.textAlign = "right"; g.textBaseline = "bottom";
  g.fillStyle = "rgba(255,255,255,.85)"; g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = 3; g.fillText("Ảnh: Người Hà Nội", w * .83, h * .78); g.shadowBlur = 0; g.textAlign = "start";
}
function stopBoard() { if (bd) { cancelAnimationFrame(bd.raf); clearTimeout(bd.to); } bd = null; }
function startBoard(d) {
  if (!document.getElementById("fontPhan")) { const l = document.createElement("link"); l.id = "fontPhan"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap"; document.head.append(l); }
  const idx = bd ? bd.idx : 0; stopBoard();
  const sl = sc.stage.slate, me = bd = { d, sl, idx, dust: [], haze: document.createElement("canvas") };
  me.haze.width = Math.round(sl.w * d); me.haze.height = Math.round(sl.h * d);
  const go = () => { if (bd === me) nextPhrase(); };
  const fl = document.fonts && document.fonts.load ? document.fonts.load('24px "Patrick Hand"') : Promise.resolve();
  Promise.race([fl, new Promise(r => setTimeout(r, 1600))]).then(go, go);
}
function nextPhrase() {
  const sl = bd.sl, short = bd.idx % 2 === 0, text = PHRASES[bd.idx % 2];
  const pad = sl.w * .07, mz = document.createElement("canvas").getContext("2d"); mz.font = "100px " + CHALK_FONT;
  // câu ngắn luôn nằm gọn một dòng; câu dài chia ba dòng vừa mặt bảng
  const fit = (sl.w - pad * 2) / mz.measureText(text).width * 100, size = short ? Math.max(13, Math.min(38, fit * .96, sl.h * .3)) : Math.max(12, Math.min(25, sl.w * .058, sl.h * .17));
  const ct = V().chalkText(text, sl.w - pad * 2, CHALK_FONT, size, bd.d);
  const m = document.createElement("canvas").getContext("2d"); m.font = size + "px " + CHALK_FONT;
  // mốc thời gian từng chữ: viết đều tay, ngừng lâu hơn ở dấu phẩy, ngắt nhẹ giữa các từ, chuyển dòng chậm một nhịp
  const marks = []; let tt = .35;
  ct.lines.forEach((L, li) => { let prev = L.x; for (let i = 1; i <= L.t.length; i++) { const ch = L.t[i - 1]; tt += ch === " " ? .1 : ",.".includes(ch) ? .36 : .068 + Math.random() * .03; const x = L.x + m.measureText(L.t.slice(0, i)).width; marks.push({ li, x0: prev, x, t: tt }); prev = x; } tt += .32; });
  // vệt phấn cũ nhạt dần sau mỗi lần lau
  const hg = bd.haze.getContext("2d"); hg.globalCompositeOperation = "destination-out"; hg.fillStyle = "rgba(0,0,0,.5)"; hg.fillRect(0, 0, bd.haze.width, bd.haze.height); hg.globalCompositeOperation = "source-over";
  Object.assign(bd, { ct, ox: pad, oy: (sl.h - ct.h) / 2, marks, start: performance.now(), done: 0, phase: "write", dur: tt, size, hold: short ? 3600 : 5200 });
  boardLoop();
}
function boardLoop() { if (bd && !bd.raf) bd.raf = requestAnimationFrame(boardFrame); }
function boardFrame(now) {
  const b = bd; if (!b || !sc.stage) return; b.raf = 0;
  const { sl, d, ct, size } = b, t = (now - b.start) / 1000, og = sc.stage.over.getContext("2d");
  let tip = null, eraser = null, revealLine = -1, revealX = 0, eraseLine = -1, eraseX = 0;
  if (b.phase === "write") {
    let nd = b.done; while (nd < b.marks.length && b.marks[nd].t <= t) nd++;
    for (let k = b.done; k < nd; k++) if (Math.random() < .5) b.dust.push({ x: b.marks[k].x, y: ct.lines[b.marks[k].li].y, vx: (Math.random() - .5) * 12, vy: -4, life: 0 });
    b.done = nd;
    const cur = b.marks[Math.min(nd, b.marks.length - 1)], prevT = nd ? b.marks[nd - 1].t : 0, f = Math.max(0, Math.min(1, (t - prevT) / Math.max(.01, cur.t - prevT)));
    revealLine = cur.li; revealX = nd >= b.marks.length ? 1e9 : cur.x0 + (cur.x - cur.x0) * f;
    if (nd < b.marks.length) tip = [revealX, ct.lines[cur.li].y - size * .32 + Math.sin(t * 26) * size * .06];
    if (nd >= b.marks.length && t > b.dur) { b.phase = "hold"; b.holdEnd = now + b.hold; }
  }
  if (b.phase === "hold") { revealLine = 1e9; if (now >= b.holdEnd) { b.phase = "erase"; b.eStart = now; } }
  if (b.phase === "erase") {
    const per = .46, e = (now - b.eStart) / 1000, li = Math.floor(e / per), f = (e % per) / per;
    eraseLine = li; eraseX = -size + f * (ct.c.width / d + size * 2); revealLine = 1e9;
    if (li < ct.lines.length) {
      const L = ct.lines[li]; eraser = [eraseX, L.y - size * .4 + Math.sin(f * Math.PI * 6) * size * .25];
      const hg = b.haze.getContext("2d"); hg.setTransform(d, 0, 0, d, 0, 0); hg.globalAlpha = .045; hg.fillStyle = "#eef3ee"; hg.beginPath(); hg.ellipse(b.ox + eraser[0], b.oy + eraser[1], size * 1.1, size * .5, 0, 0, Math.PI * 2); hg.fill();
    } else if (e > ct.lines.length * per + .5) { b.phase = "pause"; b.idx++; b.to = setTimeout(() => { if (bd === b) nextPhrase(); }, 700); }
  }
  // ghép khung hình: vệt phấn cũ, chữ đã viết, bụi phấn, viên phấn hoặc giẻ lau
  og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, sc.stage.over.width, sc.stage.over.height);
  og.drawImage(b.haze, sl.x * d, sl.y * d);
  og.setTransform(d, 0, 0, d, 0, 0);
  ct.lines.forEach((L, i) => {
    const y0 = Math.max(0, L.y - size * 1.12), hh = Math.min(ct.h - y0, size * 1.5);
    let x0 = 0, x1 = ct.c.width / d;
    if (b.phase === "write") { if (i > revealLine) return; if (i === revealLine) x1 = Math.min(x1, revealX); }
    if (b.phase === "erase" || b.phase === "pause") { if (i < eraseLine || b.phase === "pause") return; if (i === eraseLine) x0 = Math.max(0, eraseX + size * .6); }
    if (x1 - x0 < .5) return;
    og.drawImage(ct.c, x0 * d, y0 * d, (x1 - x0) * d, hh * d, sl.x + b.ox + x0, sl.y + b.oy + y0, x1 - x0, hh);
  });
  const dt = Math.min(.05, (now - (b.last || now)) / 1000); b.last = now;
  b.dust = b.dust.filter(p => (p.life += dt) < .9);
  og.fillStyle = "#f4f4ee"; for (const p of b.dust) { p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; og.globalAlpha = .7 * (1 - p.life / .9); og.fillRect(sl.x + b.ox + p.x, sl.y + b.oy + p.y, 1.3, 1.3); }
  og.globalAlpha = 1;
  if (tip) { og.save(); og.translate(sl.x + b.ox + tip[0], sl.y + b.oy + tip[1]); og.rotate(-.62); og.shadowColor = "rgba(0,0,0,.35)"; og.shadowBlur = 3; og.shadowOffsetY = 2; og.fillStyle = "#f6f3ec"; og.beginPath(); og.roundRect(0, -size * .11, size * 1.05, size * .22, size * .06); og.fill(); og.shadowColor = "transparent"; og.fillStyle = "#dedad0"; og.fillRect(size * .8, -size * .11, size * .25, size * .22); og.restore(); }
  if (eraser) { og.save(); og.translate(sl.x + b.ox + eraser[0], sl.y + b.oy + eraser[1]); og.rotate(-.08); og.shadowColor = "rgba(0,0,0,.35)"; og.shadowBlur = 4; og.shadowOffsetY = 2; og.fillStyle = "#5a6d8a"; og.beginPath(); og.roundRect(-size * 1.1, -size * .55, size * 2.2, size * .7, 4); og.fill(); og.shadowColor = "transparent"; og.fillStyle = "#d9d4c8"; og.fillRect(-size * 1.1, size * .05, size * 2.2, size * .22); og.restore(); }
  if (b.phase === "write" || b.phase === "erase" || b.dust.length) boardLoop();
  else if (b.phase === "hold") b.to = setTimeout(boardLoop, Math.max(16, b.holdEnd - now));
}

/* ---------- Tranh Van Gogh: vẽ dần từng nét, rồi những nét cọ trôi theo dòng xoáy ---------- */
function vgStep(dt, now) {
  if (st.painter) { const t1 = performance.now() + 9; while (performance.now() < t1) { if (st.painter.next().done) { st.painter = null; break; } } if (st.painter) return; }
  if (++frameN % 2 && !reduce) return; // 30 khung hình/giây là đủ cho nền
  const S = st.vg, tg = st.trail.getContext("2d"), t = (now - t0) / 1000;
  tg.globalCompositeOperation = "destination-out"; tg.globalAlpha = 1; tg.fillStyle = "rgba(0,0,0,.05)"; tg.fillRect(0, 0, W, H);
  tg.globalCompositeOperation = "source-over"; tg.lineCap = "round";
  const lw = Math.max(2, S.m * .006);
  for (const p of st.agents) {
    const a = V().vgField(S, p.x, p.y), sp = 36 * dt * 2, nx = p.x + Math.cos(a) * sp, ny = p.y + Math.sin(a) * sp;
    tg.globalAlpha = .7; tg.strokeStyle = p.c; tg.lineWidth = lw; tg.beginPath(); tg.moveTo(p.x, p.y); tg.lineTo(nx, ny); tg.stroke();
    p.x = nx; p.y = ny; if (--p.life < 0 || nx < -10 || nx > W + 10 || ny < -10 || ny > S.hz) newAgent(p);
  }
  const g = sc.dg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sc.dyn.width, sc.dyn.height); g.globalAlpha = 1; g.drawImage(st.trail, 0, 0);
  g.globalCompositeOperation = "lighter";
  S.stars.forEach((s, i) => { const q = .5 + .5 * Math.sin(t * 1.3 + i * 1.7); V().glow(g, s.x, s.y, s.r * (2 + .4 * q), "rgba(255,240,170,.9)", .12 + .22 * q); });
  V().glow(g, S.moon.x, S.moon.y, S.moon.r * (3 + .3 * Math.sin(t * .8)), "rgba(255,236,150,.9)", .18);
  g.globalCompositeOperation = "source-over";
}
function newAgent(p) { const S = st.vg; p.x = Math.random() * W; p.y = Math.random() * S.hz; p.life = 40 + Math.random() * 90; p.c = V().vgColor(S, p.x, p.y, Math.random); return p; }

/* ---------- dựng cảnh theo chế độ ---------- */
function build() {
  ensure(); stop();
  W = innerWidth; H = innerHeight; const dk = dark(), m = mode;
  const { base, sway, dyn, bg } = sc;
  // lớp hoa lá rơi: màn hình lớn vẽ ở 1x (hoa lá vốn mềm), màn hình nhỏ nét hơn; còn dư sức cho 120 khung hình/giây
  parts = []; frameN = 0; st = { mode: m, dd: m === "van-gogh" ? 1 : .6 };
  dyn.width = Math.round(W * st.dd); dyn.height = Math.round(H * st.dd);
  sway.style.display = "none"; if (!STAGE[m]) { stopBoard(); if (sc.stage) sc.stage.el.style.display = "none"; root.classList.remove("nen-banner"); }
  if (m === "hoa") { seedFlowers(true); start(); return; }
  if (m === "mac-dinh") return;
  if (m === "cuc-quang") { aurTop(); return; }
  if (!SCENE[m] || !V()) return;
  const bd = m === "van-gogh" ? 1 : DB;
  base.width = Math.round(W * bd); base.height = Math.round(H * bd); bg.setTransform(bd, 0, 0, bd, 0, 0); bg.globalAlpha = 1; bg.globalCompositeOperation = "source-over";
  const ve = V();
  if (m === "xuan") {
    const r = ve.paintSpring(bg, W, H, { dark: dk, dpr: DB });
    sway.width = r.layer.width; sway.height = r.layer.height; sway.getContext("2d").drawImage(r.layer, 0, 0);
    Object.assign(sway.style, { display: "block", left: r.box.x + "px", top: r.box.y + "px", width: r.box.w + "px", height: r.box.h + "px", transformOrigin: (r.pivot.x - r.box.x) + "px " + (r.pivot.y - r.box.y) + "px", transform: "", animation: "none" });
    // tán cây đung đưa bằng CSS (card đồ hoạ tự lo, không tốn công mỗi khung hình); cơn gió của cánh hoa khớp cùng nhịp 16 giây
    void sway.offsetWidth; sway.style.animation = ""; st.swayT0 = performance.now();
    st.emit = r.emit; st.dir = ve.springTree(W, H, {}).wind;
    seedSeason("xuan");
  } else if (m === "ha") {
    ve.paper(bg, W, H, dk ? "#1f1918" : "#fdf4ee", dk ? .55 : .9);
    ve.glow(bg, W * .9, H * .05, Math.max(W, H) * .6, dk ? "rgba(255,150,90,.22)" : "rgba(255,196,120,.5)", 1);
    ve.glow(bg, W * .05, H * .95, Math.max(W, H) * .45, dk ? "rgba(255,90,80,.12)" : "rgba(255,140,120,.22)", 1);
    seedSeason("ha"); stageSoon();
  } else if (m === "thu") {
    ve.paper(bg, W, H, dk ? "#1c1814" : "#fbf5ec", dk ? .55 : .9);
    ve.glow(bg, W * .12, H * .08, Math.max(W, H) * .55, dk ? "rgba(255,160,80,.18)" : "rgba(255,190,110,.4)", 1);
    ve.glow(bg, W * .9, H * .9, Math.max(W, H) * .45, dk ? "rgba(200,80,40,.14)" : "rgba(230,120,60,.18)", 1);
    seedSeason("thu"); stageSoon();
  } else if (m === "dong") {
    st.win = ve.paintWinter(bg, W, H, { dark: dk });
    seedSeason("dong");
  } else if (m === "van-gogh") {
    st.vg = ve.vgScene(W, H, dk);
    st.trail = document.createElement("canvas"); st.trail.width = W; st.trail.height = H;
    st.agents = Array.from({ length: Math.round(Math.min(320, W * H / 4200)) }, () => newAgent({}));
    st.painter = ve.vgPaint(bg, st.vg);
    if (reduce) { for (const _ of st.painter); st.painter = null; }
  }
  start();
  if (reduce) drawStatic();
}
function drawStatic() {
  const now = performance.now() + 4000;
  if (mode === "hoa") { parts.forEach(p => { p.a = p.ta; p.bloom = 0; }); hoaStep(0, now); }
  else if (mode === "van-gogh") { const g = sc.dg; g.clearRect(0, 0, sc.dyn.width, sc.dyn.height); }
  else if (SCENE[mode]) seasonStep(0, now);
}
function tick(now) {
  raf = 0; if (!running) return;
  if (now - last < 40) { raf = requestAnimationFrame(tick); return; } // lớp nền đã làm nhoè: 24 khung hình/giây là đủ, đỡ tốn pin
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  if (mode === "hoa") hoaStep(dt, now);
  else if (mode === "van-gogh") vgStep(dt, now);
  else if (SCENE[mode]) seasonStep(dt, now);
  raf = requestAnimationFrame(tick);
}
function start() {
  if (mode === "cuc-quang" || mode === "mac-dinh" || document.hidden || !sc) return;
  if (reduce) { if (mode === "van-gogh" && st.painter) { for (const _ of st.painter); st.painter = null; } if (mode !== "mac-dinh") drawStatic(); return; }
  if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick);
}
function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
function apply(m) { mode = m; root.dataset.nen = m; ensure(); build(); }

/* ---------- ô xem trước trong Cài đặt ---------- */
function preview(c, m) {
  const w = c.width = 240, h = c.height = 116, g = c.getContext("2d"), ve = V();
  const put = (k, x, y, s, r) => { const img = SPR[k] ? sprImg(k) : sprite(k, 96, (gg, rr) => FLOWERS[k](gg, rr * .92, "")); g.save(); g.translate(x, y); g.rotate(r || 0); g.drawImage(img, -s, -s, s * 2, s * 2); g.restore(); };
  if (m === "mac-dinh") { g.fillStyle = "#f6f5f1"; g.fillRect(0, 0, w, h); g.fillStyle = "#0a0a0c"; g.beginPath(); g.moveTo(w * .62, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * .38, h); g.fill(); return; }
  if (m === "cuc-quang") { g.fillStyle = "#f6f5f1"; g.fillRect(0, 0, w, h); g.drawImage(aurStatic(w * 3, h * 2.2, 1 / 3, AUR[""], false, 3), 0, 0, w, h * 1.32 * 2.2 / 3); return; }
  if (m === "hoa") { g.fillStyle = "#f6f5f1"; g.fillRect(0, 0, w, h); put("mai", 40, 40, 26, .3); put("anhdao", 200, 34, 24, 1); put("huongduong", 120, 84, 28, 0); put("sen", 210, 92, 22, 0); put("camtucau", 36, 96, 20, 0); return; }
  if (!ve) return;
  if (m === "van-gogh") { for (const _ of ve.vgPaint(g, ve.vgScene(w, h, false), true)); return; }
  if (m === "xuan") { ve.paintSpring(g, w, h, { flat: true, preview: true }); for (let i = 0; i < 7; i++) put("canh" + (i % 4), 150 + i * 13, 20 + (i * 29) % 70, 5, i); return; }
  if (m === "dong") { ve.paintWinter(g, w, h, { preview: true }); for (let i = 0; i < 24; i++) put("snow", (i * 53) % w, (i * 31) % h, 2.5, 0); return; }
  if (m === "ha") { ve.paper(g, w, h, "#fdf4ee", .9); ve.glow(g, w * .9, 0, 160, "rgba(255,196,120,.5)", 1); put("pleaf", 60, 82, 30, -.3); put("phuong0", 50, 40, 26, .2); put("phuong1", 130, 70, 30, -.4); put("pbud", 190, 70, 22, .3); put("phuong2", 205, 34, 22, .8); return; }
  if (m === "thu" && HG.ok) { ve.paper(g, w, h, "#fbf5ec", .9); const t = document.createElement("canvas"); t.width = w; t.height = h; const tg = t.getContext("2d"); drawHoGuom(tg, w, h, HG.img, false); ve.feather(tg, w, h, false); g.drawImage(t, 0, 0); put("maple1", 205, 30, 16, .4); put("vang0", 30, 85, 10, -.5); return; }
  if (m === "thu") { hoGuomImg(() => {}); ve.paper(g, w, h, "#fbf5ec", .9); ve.glow(g, 20, 10, 140, "rgba(255,190,110,.45)", 1); put("maple0", 45, 50, 28, -.4); put("maple1", 115, 70, 32, .3); put("maple2", 185, 40, 26, .9); put("maple1", 215, 92, 18, -.8); }
}
B.nen = { list: LIST, get: () => mode, preview, set: m => { if (!LIST.some(x => x[0] === m)) return; try { localStorage.setItem(KEY, m); } catch (e) {} apply(m); } };
B.on("route", ({ g }) => {
  if (STAGE[mode]) stageSoon();
  if (g === group) return; group = g;
  if (mode === "hoa" && sc) { seedFlowers(false); if (reduce) drawStatic(); }
  if (mode === "cuc-quang" && sc) aurTop();
});
B.on("ready", () => { group = document.body.dataset.g || ""; apply(mode); });
const reTheme = () => { if (SCENE[mode] && sc) build(); else if (mode === "cuc-quang" && sc) aurTop(); };
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", reTheme);
new MutationObserver(reTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
