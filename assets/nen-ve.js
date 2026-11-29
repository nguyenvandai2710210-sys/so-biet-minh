/* Bộ vẽ cho nền trang: giấy vẽ, cây hoa đào, hoa phượng, lá phong, cây thông và hộp quà, bầu trời đêm đầy sao xoáy.
   Mọi hình đều vẽ bằng thuật toán (nét cọ, chấm màu), không dùng ảnh có sẵn.
   Mỗi hàm nhận một ngữ cảnh canvas 2D, kích thước và tuỳ chọn, nên dùng được cho cả nền lẫn ô xem trước trong Cài đặt. */
(function () {
"use strict";
const B = window.SBM;
const TAU = Math.PI * 2;
const rng = seed => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const pick = (R, a) => a[Math.floor(R() * a.length)];
const gauss = R => (R() + R() + R() + R() - 2) / 2;

/* ---------- giấy vẽ có vân ---------- */
let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  const c = document.createElement("canvas"); c.width = c.height = 160;
  const g = c.getContext("2d"), id = g.createImageData(160, 160), R = rng(7);
  for (let i = 0; i < id.data.length; i += 4) { const v = R() < .5 ? 0 : 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.floor(R() * 22); }
  g.putImageData(id, 0, 0); return (grainTile = c);
}
function paper(g, W, H, col, amt) {
  g.fillStyle = col; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = amt; g.fillStyle = g.createPattern(grain(), "repeat"); g.fillRect(0, 0, W, H); g.restore();
}
function glow(g, x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
const dab = (g, x, y, rx, ry, rot, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(.3, rx), Math.max(.3, ry), rot, 0, TAU); g.fill(); };
function stroke(g, pts, w, col, a) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }

/* ---------- MÙA XUÂN: cây hoa đào uốn lượn ---------- */
const PINKS = ["#ffc2d8", "#ffb0cc", "#ff92b8", "#f56f9e", "#e2457f", "#c9255f", "#ffe1ec", "#fff3f7"];
function springTree(W, H, opt) {
  const small = W < 700 && !opt.preview;
  // tán xoè về phía mép màn hình để không che chữ; gió thổi cánh hoa băng qua trang
  const S = opt.preview ? H * .98 : small ? Math.min(H * .38, W * .8) : Math.min(H * .56, W * .42, 540);
  const dir = -1, wind = 1;
  const gx = opt.preview ? W * .62 : small ? S * .48 : Math.max(S * .5, W * .1), gy = H - S * .05;
  return { S, dir, gx, gy, wind };
}
function paintSpring(g, W, H, opt) {
  const R = rng(1337 + Math.round(W) * 3 + Math.round(H)), dk = opt.dark;
  paper(g, W, H, dk ? "#1e1a22" : "#fcf6ee", dk ? .55 : .9);
  glow(g, W * .7, H * .1, Math.max(W, H) * .55, dk ? "rgba(255,120,170,.22)" : "rgba(255,170,200,.35)", 1);
  const T = springTree(W, H, opt), { S, dir, gx, gy } = T;
  // bóng đổ mềm dưới gốc và thảm cánh hoa phía sau
  g.lineCap = "round";
  g.save(); g.translate(gx, gy + S * .012); g.scale(1, .16); const shd = g.createRadialGradient(0, 0, 0, 0, 0, S * .42); shd.addColorStop(0, dk ? "rgba(0,0,0,.45)" : "rgba(110,70,60,.22)"); shd.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = shd; g.beginPath(); g.arc(0, 0, S * .42, 0, TAU); g.fill(); g.restore();
  const petalBed = (n, back) => { for (let i = 0; i < n; i++) { const a = R() * TAU, rr = Math.sqrt(R()), x = gx + dir * S * .04 + Math.cos(a) * rr * S * .58, y = gy + S * .015 + Math.sin(a) * rr * S * .045; if (!back && (Math.abs(x - gx) > S * .2 || y < gy)) continue; dab(g, x, y, S * (.006 + R() * .012), S * (.002 + R() * .004), (R() - .5) * .4, pick(R, PINKS), (back ? .5 : .75) + R() * .25); } };
  petalBed(Math.round(S * 2), true);
  // thân cây chữ S: mọc thẳng lên từ đất rồi mới uốn
  const P = [[gx, gy + S * .01], [gx + dir * S * .06, gy - S * .24], [gx - dir * S * .24, gy - S * .33], [gx + dir * S * .04, gy - S * .56]];
  const bez = t => { const u = 1 - t; return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]; };
  // gốc loe ra như rễ bám đất
  const wAt = t => S * (.072 * (1 - t) + .046 * t) * (1 + .95 * Math.pow(Math.max(0, 1 - t / .13), 2)) * (1 + .07 * Math.sin(t * 15));
  const N = 70, Lp = [], Rp = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = bez(t), q = bez(Math.min(1, t + .01)), p0 = bez(Math.max(0, t - .01)); let nx = -(q[1] - p0[1]), ny = q[0] - p0[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (t < .06) { const k = 1 - t / .06; nx = nx * (1 - k) + Math.sign(nx || 1) * k; ny = ny * (1 - k); const l2 = Math.hypot(nx, ny) || 1; nx /= l2; ny /= l2; } const w = wAt(t) / 2; Lp.push([p[0] + nx * w, p[1] + ny * w]); Rp.push([p[0] - nx * w, p[1] - ny * w]); }
  g.globalAlpha = 1; g.beginPath(); g.moveTo(Rp[0][0], Rp[0][1]); g.quadraticCurveTo(gx, gy + S * .03, Lp[0][0], Lp[0][1]); Lp.forEach(p => g.lineTo(p[0], p[1])); for (let i = Rp.length - 1; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]); g.closePath();
  const tg = g.createLinearGradient(gx - S * .12, 0, gx + S * .12, 0); tg.addColorStop(0, dk ? "#4a3530" : "#6a4b3c"); tg.addColorStop(.5, dk ? "#7a5a4a" : "#9b7b64"); tg.addColorStop(1, dk ? "#3b2a26" : "#5a3e32"); g.fillStyle = tg; g.fill();
  // rễ nổi trên mặt đất toả hai bên
  for (const [sd, len, lift] of [[-1, .17, .012], [1, .15, .01], [-1, .09, .004], [1, .1, .006]]) {
    const x0 = gx + sd * S * .03, y0 = gy - S * .005, x1 = gx + sd * S * len, y1 = gy + S * (.012 + lift);
    for (let k = 0; k < 8; k++) { const t0 = k / 8, t1 = (k + 1) / 8, q = t => { const u = 1 - t; return [u * u * x0 + 2 * u * t * (x0 + sd * S * len * .45) + t * t * x1, u * u * y0 + 2 * u * t * (gy - S * lift) + t * t * y1]; }; stroke(g, [q(t0), q(t1)], S * (.026 * (1 - t0) + .004), dk ? "#5a4038" : "#7a5846", .95); }
  }
  // vân vỏ cây: những nét cọ chạy dọc thân
  for (let k = 0; k < 80; k++) {
    const u = (R() * 2 - 1) * .85, t0 = .02 + R() * .85, t1 = Math.min(1, t0 + .08 + R() * .2), pts = [];
    for (let t = t0; t <= t1; t += .02) { const p = bez(t), q = bez(Math.min(1, t + .01)); let nx = -(q[1] - p[1]), ny = q[0] - p[0]; const l = Math.hypot(nx, ny) || 1; pts.push([p[0] + nx / l * u * wAt(t) / 2.2, p[1] + ny / l * u * wAt(t) / 2.2]); }
    if (pts.length > 1) stroke(g, pts, S * (.003 + R() * .005), u > .2 ? (dk ? "#a88a72" : "#c8aa8c") : u < -.3 ? (dk ? "#24181a" : "#3f2a22") : (dk ? "#5a4038" : "#7d5d4a"), .35 + R() * .3);
  }
  // lớp cánh hoa rụng phủ lên chân cây
  petalBed(Math.round(S * 1.1), false);
  g.globalAlpha = 1;
  // tán hoa: vẽ ra lớp riêng để đung đưa theo gió
  const top = P[3];
  // tán hoa liền một khối rộng, lệch về một phía như cây trong tranh
  const C = [];
  for (let i = 0; i < 15; i++) { const u = i / 14, ang = Math.PI * (1.05 - u * 1.1), ex = Math.cos(ang) * .62, ey = -Math.sin(ang) * .2 - .04; C.push([top[0] + dir * (ex - .08 + (R() - .5) * .08) * S, top[1] + (ey + (R() - .5) * .06) * S, .7 + R() * .45]); }
  for (let i = 0; i < 5; i++) C.push([top[0] + dir * (R() - .6) * .8 * S, top[1] + (-.14 + R() * .1) * S, .6 + R() * .3]);
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const [x, y] of C) { bx0 = Math.min(bx0, x - S * .22); bx1 = Math.max(bx1, x + S * .22); by0 = Math.min(by0, y - S * .16); by1 = Math.max(by1, y + S * .16); }
  by1 = Math.max(by1, top[1] + S * .12);
  let cg = g, layer = null;
  if (!opt.flat) { layer = document.createElement("canvas"); const d = opt.dpr || 1; layer.width = Math.ceil((bx1 - bx0) * d); layer.height = Math.ceil((by1 - by0) * d); cg = layer.getContext("2d"); cg.setTransform(d, 0, 0, d, -bx0 * d, -by0 * d); }
  cg.lineCap = "round";
  // cành: cùng màu, cùng vân với thân, thon dần và mọc liền ra từ ngọn cây
  const barkMid = dk ? "#6a4c40" : "#86654f", barkLight = dk ? "#9a7a64" : "#b5937a", barkDark = dk ? "#2e201c" : "#4a3328";
  const topW = wAt(1);
  const limb = (p0, p1, p2, p3, w0, w1) => {
    const bz = t => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
    const L = [], Rr = [], n = 24;
    for (let i = 0; i <= n; i++) { const t = i / n, p = bz(t), q = bz(Math.min(1, t + .02)), p0b = bz(Math.max(0, t - .02)); let nx = -(q[1] - p0b[1]), ny = q[0] - p0b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = (w0 * (1 - t) + w1 * t) / 2 * (1 + .08 * Math.sin(t * 9)); L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]); }
    cg.globalAlpha = 1; cg.fillStyle = barkMid; cg.beginPath(); L.forEach((p, i) => i ? cg.lineTo(p[0], p[1]) : cg.moveTo(p[0], p[1])); for (let i = Rr.length - 1; i >= 0; i--) cg.lineTo(Rr[i][0], Rr[i][1]); cg.closePath(); cg.fill();
    // vân sáng ở giữa và viền tối hai bên, giống thân
    const mid = []; for (let i = 0; i <= n; i++) { const t = i / n, p = bz(t); mid.push(p); }
    for (let i = 0; i < n; i++) { const t = i / n, w = w0 * (1 - t) + w1 * t; stroke(cg, [mid[i], mid[i + 1]], Math.max(.6, w * .32), barkLight, .55); stroke(cg, [Rr[i], Rr[i + 1]], Math.max(.5, w * .16), barkDark, .55); }
    return bz;
  };
  // ba cành chính to tách ra từ ngọn, mỗi cành chính chia tiếp cành nhỏ vào từng chùm hoa
  const mains = [[-.44, -.09], [-.04, -.19], [.34, -.07]].map(([ex, ey]) => [top[0] + dir * (ex - .08) * S, top[1] + ey * S]);
  const MW = [topW * .8, topW * .72, topW * .62];
  const mainBz = mains.map((e, mi) => limb([top[0], top[1] + S * .015], [top[0] + (e[0] - top[0]) * .18, top[1] - S * (.07 + mi * .01)], [top[0] + (e[0] - top[0]) * .62, e[1] + S * .03], e, MW[mi], S * .01));
  C.forEach(([x, y], ci) => {
    if (ci % 2) return;
    let mi = 0, bd = 1e9; mains.forEach((e, k) => { const d = Math.abs(e[0] - x) + Math.abs(e[1] - y) * .5; if (d < bd) { bd = d; mi = k; } });
    const t = .4 + R() * .45, p = mainBz[mi](t), w0 = (MW[mi] * (1 - t) + S * .01 * t) * .7, dx = x - p[0], dy = y - p[1];
    const bz = limb(p, [p[0] + dx * .3, p[1] + dy * .3 - S * .03], [p[0] + dx * .7, p[1] + dy * .75 - S * .015], [x, y], Math.max(S * .006, w0), S * .003);
    for (let k = 0; k < 2; k++) { const t2 = .45 + R() * .35, q = bz(t2), ang = Math.atan2(dy, dx) + (R() < .5 ? -1 : 1) * (.5 + R() * .5), len = S * (.05 + R() * .06); limb(q, [q[0] + Math.cos(ang) * len * .4, q[1] + Math.sin(ang) * len * .4 - S * .01], [q[0] + Math.cos(ang) * len * .75, q[1] + Math.sin(ang) * len * .75 - S * .015], [q[0] + Math.cos(ang) * len, q[1] + Math.sin(ang) * len - S * .02], S * .005, S * .002); }
  });
  // lớp hồng mềm làm khối tán, để các chấm cọ phủ lên không bị lấm tấm
  for (const [x, y, s] of C) for (let k = 0; k < 3; k++) {
    const rx = S * .22 * s * (1 - k * .22), ry = S * .12 * s * (1 - k * .22), cy = y + S * (.02 - k * .015);
    cg.save(); cg.translate(x, cy); cg.scale(1, ry / rx); const gr = cg.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, k === 2 ? "rgba(255,214,228,.55)" : k === 1 ? "rgba(255,160,196,.42)" : "rgba(226,69,127,.28)"); gr.addColorStop(1, "rgba(255,180,210,0)");
    cg.globalAlpha = 1; cg.fillStyle = gr; cg.beginPath(); cg.arc(0, 0, rx, 0, TAU); cg.fill(); cg.restore();
  }
  // hàng nghìn chấm màu hồng như nét cọ: lớp tối ở dưới, lớp sáng phủ lên trên
  const emit = [];
  for (const pass of [0, 1, 2]) for (const [x, y, s] of C) {
    const n = Math.round(S * S / 900 * s * (pass === 1 ? 1.4 : 1) * (opt.preview ? 2.5 : 1));
    for (let i = 0; i < n; i++) {
      const gx2 = gauss(R), gy2 = gauss(R), px = x + gx2 * S * .2 * s, py = y + gy2 * S * .1 * s + (pass === 0 ? S * .025 : pass === 2 ? -S * .02 : 0);
      const col = pass === 0 ? pick(R, ["#d93a72", "#c2255c", "#a81d4f", "#e2457f"]) : pass === 1 ? pick(R, ["#ffb0cc", "#ff92b8", "#f56f9e", "#ffc2d8", "#e2457f"]) : pick(R, ["#ffe1ec", "#fff3f7", "#ffc2d8", "#ffd2e2"]);
      const r = S * (.005 + R() * .009) * (opt.preview ? 1.5 : 1);
      dab(cg, px, py, r * (1.1 + R() * .6), r * (.6 + R() * .4), R() * 3, col, pass === 2 ? .45 + R() * .35 : .55 + R() * .3);
      if (pass === 1 && i % 7 === 0) emit.push([px, py]);
    }
  }
  // vài cánh lả tả quanh mép tán
  for (let i = 0; i < S * .25; i++) { const [x, y] = pick(R, C), a = R() * TAU, d = S * (.22 + R() * .16); dab(cg, x + Math.cos(a) * d, y + Math.sin(a) * d * .6, S * .006, S * .004, R() * 3, pick(R, PINKS), .7); }
  cg.globalAlpha = 1;
  return { layer, box: { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 }, pivot: { x: top[0], y: top[1] + S * .01 }, emit, S };
}

/* ---------- MÙA HẠ: hoa phượng vĩ màu nước ---------- */
function petalPath(g, len, wid, seed) {
  // cánh phượng: móng hẹp ở gốc, phiến tròn có mép gợn sóng
  const cy = -len * .62, a = wid * .52, b = len * .4;
  g.beginPath(); g.moveTo(-wid * .06, 0);
  g.quadraticCurveTo(-wid * .1, -len * .2, -wid * .22, cy + b * .55);
  for (let i = 0; i <= 48; i++) { const th = Math.PI * .62 + i / 48 * Math.PI * 1.76, rip = 1 + .07 * Math.sin(th * 7 + seed) + .04 * Math.sin(th * 13 + seed * 2); g.lineTo(Math.cos(th) * a * rip, cy + Math.sin(th) * b * rip); }
  g.quadraticCurveTo(wid * .1, -len * .2, wid * .06, 0); g.closePath();
}
function phuong(g, r, v) {
  const C = [["#ff7b54", "#ffb08f", "#e8433a"], ["#f2483c", "#ff8a6e", "#c92a2a"], ["#ff6a4d", "#ffa082", "#d9363a"]][v % 3];
  // nhị hoa: những sợi dài cong xuống
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const a = -2.3 + i * .2, L = r * (.72 + (i % 3) * .12), ex = Math.cos(a) * L, ey = Math.sin(a) * L; g.strokeStyle = "#c62a3a"; g.lineWidth = r * .022; g.globalAlpha = .9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * .4 + r * .12, ey * .3, ex, ey); g.stroke(); g.fillStyle = "#7a1d22"; g.beginPath(); g.ellipse(ex, ey, r * .035, r * .055, a, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  // bốn cánh đỏ cam và một cánh cờ trắng có vân đỏ
  const P = [[-12, 1, .66, 0], [55, .95, .64, 0], [126, .92, .62, 0], [198, .94, .64, 0], [-92, .9, .56, 1]];
  for (const [deg, l, w, std] of P) {
    g.save(); g.rotate(deg * Math.PI / 180 + Math.PI / 2);
    const sd = deg * .13 + v;
    petalPath(g, r * l, r * w, sd);
    const gr = g.createRadialGradient(0, -r * l * .45, r * .05, 0, -r * l * .6, r * l * .55);
    if (std) { gr.addColorStop(0, "#fff8ef"); gr.addColorStop(.7, "#ffe9dc"); gr.addColorStop(1, "#ffc9b6"); } else { gr.addColorStop(0, C[1]); gr.addColorStop(.6, C[0]); gr.addColorStop(1, C[2]); }
    g.fillStyle = gr; g.fill();
    g.save(); petalPath(g, r * l, r * w, sd); g.clip();
    // vệt màu nước loang
    for (let k = 0; k < 4; k++) { g.globalAlpha = .22; g.fillStyle = k % 2 ? "#fff1e8" : (std ? "#ffb59e" : C[2]); g.beginPath(); g.ellipse(Math.sin(sd + k * 2.1) * r * w * .3, -r * l * (.5 + .1 * k), r * w * (.14 + k * .03), r * l * .1, sd + k, 0, TAU); g.fill(); }
    // móng cánh đậm màu
    g.globalAlpha = .9; g.fillStyle = std ? "#f0a090" : C[2]; g.fillRect(-r * w * .14, -r * l * .3, r * w * .28, r * l * .3);
    if (std) { g.globalAlpha = .8; g.strokeStyle = "#e0393e"; g.lineWidth = r * .016; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * r * .015, -r * .22); g.quadraticCurveTo(k * r * .06, -r * .45, k * r * .09, -r * (.58 + Math.abs(k) * .02)); g.stroke(); } }
    g.restore();
    g.globalAlpha = .55; g.lineWidth = r * .018; g.strokeStyle = std ? "#e8857a" : "#b3202e"; petalPath(g, r * l, r * w, sd); g.stroke();
    g.restore(); g.globalAlpha = 1;
  }
  g.fillStyle = "#ffcf5a"; g.beginPath(); g.arc(0, 0, r * .07, 0, TAU); g.fill();
}
function phuongLeaf(g, r) {
  g.lineCap = "round"; g.strokeStyle = "#6f8a62"; g.lineWidth = r * .03;
  const q = t => [(-.9 + 1.8 * t) * r, Math.sin(t * Math.PI) * -r * .18 + (t - .5) * r * .2];
  g.beginPath(); for (let t = 0; t <= 1.001; t += .05) { const p = q(t); t ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
  for (let t = .06; t < .98; t += .045) { const p = q(t), s = 1 - Math.abs(t - .45) * .8; for (const sd of [-1, 1]) { g.fillStyle = sd > 0 ? "#8fae84" : "#7a9c72"; g.globalAlpha = .9; g.beginPath(); g.ellipse(p[0] + r * .012, p[1] + sd * r * .07 * s, r * .055 * s, r * .024 * s, sd * 1.2, 0, TAU); g.fill(); } }
  g.globalAlpha = 1;
}
function phuongBud(g, r) {
  g.lineCap = "round"; g.strokeStyle = "#7d8f4a"; g.lineWidth = r * .03;
  const tips = [[-.45, -.7], [-.1, -.85], [.25, -.75], [.5, -.45]];
  for (const [x, y] of tips) { g.beginPath(); g.moveTo(0, r * .7); g.quadraticCurveTo(x * r * .3, 0, x * r, y * r); g.stroke(); }
  for (const [x, y] of tips) { g.fillStyle = "#b7c460"; g.strokeStyle = "#5e6a2c"; g.lineWidth = r * .022; g.beginPath(); g.ellipse(x * r, y * r, r * .1, r * .12, 0, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = "#7d8f4a"; }
}

/* ---------- MÙA THU: lá phong màu nước ---------- */
function mapleR(th) {
  // lá phong năm thuỳ rộng, mép có răng cưa
  const lobes = [[0, 1, .42], [1.15, .92, .4], [-1.15, .92, .4], [2.2, .62, .32], [-2.2, .62, .32]];
  let r = .46;
  for (const [a, L, wd] of lobes) { let d = Math.abs(th - a); d = Math.min(d, TAU - d); r = Math.max(r, .46 + L * .54 * Math.exp(-Math.pow(d / wd, 1.8))); }
  const tooth = Math.pow(Math.abs(Math.sin(th * 20)), 3) * .06;
  return r * (1 + (r > .5 ? tooth : 0));
}
function maple(g, r, v) {
  const C = [["#f6c35a", "#e9782e", "#b8432a"], ["#f39a4a", "#d9472c", "#992a1e"], ["#f8d873", "#eaa53c", "#c46a2a"]][v % 3];
  const path = () => { g.beginPath(); for (let i = 0; i <= 200; i++) { const th = -Math.PI + i / 200 * TAU, rr = mapleR(th) * r; const x = Math.sin(th) * rr, y = -Math.cos(th) * rr + r * .12; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  // cuống lá
  g.lineCap = "round"; g.strokeStyle = "#6e2a18"; g.lineWidth = r * .045; g.beginPath(); g.moveTo(0, r * .3); g.quadraticCurveTo(r * .04, r * .62, r * .12, r * .86); g.stroke();
  path(); const gr = g.createRadialGradient(0, -r * .05, r * .05, 0, 0, r); gr.addColorStop(0, C[0]); gr.addColorStop(.55, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fill();
  g.save(); path(); g.clip();
  for (const [x, y, s] of [[-.32, -.1, .3], [.28, -.38, .26], [.05, .1, .22]]) { const gg = g.createRadialGradient(x * r, y * r, 0, x * r, y * r, s * r); gg.addColorStop(0, "rgba(255,236,160,.75)"); gg.addColorStop(1, "rgba(255,236,160,0)"); g.fillStyle = gg; g.fillRect(-r, -r, 2 * r, 2 * r); }
  // gân lá
  g.strokeStyle = "rgba(110,36,22,.6)"; g.lineWidth = r * .02;
  for (const [a, L] of [[0, .95], [1.15, .88], [-1.15, .88], [2.2, .58], [-2.2, .58]]) {
    const ex = Math.sin(a) * L * r, ey = -Math.cos(a) * L * r + r * .12; g.beginPath(); g.moveTo(0, r * .28); g.lineTo(ex, ey); g.stroke();
    for (let k = 1; k <= 3; k++) { const t = k / 4, px = ex * t, py = r * .28 + (ey - r * .28) * t; for (const sd of [-1, 1]) { const b = a + sd * .7; g.lineWidth = r * .01; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.sin(b) * r * .16 * (1 - t * .5), py - Math.cos(b) * r * .16 * (1 - t * .5)); g.stroke(); } }
    g.lineWidth = r * .02;
  }
  g.fillStyle = "rgba(255,240,190,.8)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.sin(i * 2.3) * r * .45, -Math.cos(i * 1.7) * r * .45, r * .018, 0, TAU); g.fill(); }
  g.restore();
  path(); g.strokeStyle = "rgba(100,30,18,.85)"; g.lineWidth = r * .022; g.stroke();
}

/* ---------- MÙA ĐÔNG: cây thông phủ tuyết và hộp quà ---------- */
function star5(g, x, y, R1, R2) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R2 : R1; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function winterTree(W, H, opt) {
  const small = W < 700 && !opt.preview;
  const S = opt.preview ? H * .92 : small ? Math.min(H * .4, W * .62) : Math.min(H * .66, W * .4, 560);
  const cx = opt.preview ? W * .5 : small ? W - S * .42 : W - Math.max(S * .48, W * .14), by = H - S * .07;
  return { S, cx, by };
}
function gift(g, x, y, w, h, col, side, top, rib, R) {
  const d = w * .22;
  g.globalAlpha = 1; g.lineJoin = "round";
  g.fillStyle = top; g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x - w / 2 + d, y - h - d * .6); g.lineTo(x + w / 2 + d, y - h - d * .6); g.lineTo(x + w / 2, y - h); g.closePath(); g.fill();
  g.fillStyle = side; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2 + d, y - d * .6); g.lineTo(x + w / 2 + d, y - h - d * .6); g.lineTo(x + w / 2, y - h); g.closePath(); g.fill();
  g.fillStyle = col; g.fillRect(x - w / 2, y - h, w, h);
  // vân cọ trên mặt hộp
  for (let i = 0; i < 10; i++) { const yy = y - h * R(); stroke(g, [[x - w / 2 + w * R() * .3, yy], [x - w / 2 + w * (.5 + R() * .5), yy + (R() - .5) * 2]], 1.5, "rgba(255,255,255,.18)", 1); }
  g.globalAlpha = 1; g.fillStyle = rib;
  g.fillRect(x - w * .07, y - h, w * .14, h); g.fillRect(x - w / 2, y - h * .58, w, h * .13);
  g.beginPath(); g.moveTo(x - w * .07 + d * .5, y - h - d * .3); g.lineTo(x + w * .07 + d * .5, y - h - d * .3); g.lineTo(x + w * .07, y - h); g.lineTo(x - w * .07, y - h); g.closePath(); g.fill();
  // nơ
  const bx = x + d * .4, byy = y - h - d * .35, s = w * .2;
  g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(bx + sd * s * .75, byy - s * .35, s * .8, s * .45, sd * -.5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(bx, byy); g.lineTo(bx + sd * s * .9, byy + s * .9); g.lineTo(bx + sd * s * .5, byy + s * .95); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(bx, byy - s * .1, s * .3, 0, TAU); g.fill();
  g.strokeStyle = "rgba(0,0,0,.22)"; g.lineWidth = 1.2; g.strokeRect(x - w / 2, y - h, w, h);
}
function paintWinter(g, W, H, opt) {
  const R = rng(4242 + Math.round(W) * 5 + Math.round(H)), dk = opt.dark;
  paper(g, W, H, dk ? "#151a26" : "#f3eee4", dk ? .55 : 1);
  glow(g, W * .25, H * .12, Math.max(W, H) * .5, dk ? "rgba(120,160,255,.16)" : "rgba(255,255,255,.6)", 1);
  const { S, cx, by } = winterTree(W, H, opt);
  // bóng và nền tuyết
  g.globalAlpha = 1; const sh = g.createRadialGradient(cx, by, 0, cx, by, S * .5); sh.addColorStop(0, dk ? "rgba(0,0,0,.45)" : "rgba(120,100,80,.25)"); sh.addColorStop(1, "rgba(0,0,0,0)");
  g.save(); g.translate(cx, by); g.scale(1, .14); g.translate(-cx, -by); g.fillStyle = sh; g.fillRect(cx - S * .5, by - S * .5, S, S); g.restore();
  for (let i = 0; i < S * 1.2; i++) { const a = R() * TAU, rr = Math.sqrt(R()); dab(g, cx + Math.cos(a) * rr * S * .5, by + S * .01 + Math.sin(a) * rr * S * .035, S * (.01 + R() * .02), S * (.003 + R() * .004), 0, dk ? "#dfe7f5" : "#ffffff", .5 + R() * .4); }
  // thân
  g.globalAlpha = 1; g.fillStyle = dk ? "#4a3428" : "#5c3d2b"; g.fillRect(cx - S * .03, by - S * .1, S * .06, S * .1);
  // tán nhiều tầng bằng nét cọ
  g.lineCap = "round";
  const tiers = 8, topY = by - S * .95, greens = ["#1f4a2c", "#24572f", "#2d6a38", "#1a3d25"], mids = ["#3f7d3f", "#4f8c45", "#5a9a4a"], lights = ["#7fae5b", "#8fbd66", "#a5c97a"];
  const orn = [];
  for (let k = 0; k < tiers; k++) {
    const f = k / tiers, yb = by - S * .08 - f * S * .78, h = S * .2 * (1 - f * .3), wb = S * .44 * (1 - f * .86);
    const n = Math.round(S * (1.4 - f) * .8);
    for (const [pal, a0, frac] of [[greens, .95, 1], [mids, .85, .75], [lights, .7, .3]]) {
      for (let i = 0; i < n * frac; i++) {
        const v = Math.pow(R(), .7), py = yb - h + v * h, half = wb * Math.pow(v, .9) * (.92 + R() * .12), sd = R() < .5 ? -1 : 1, px = cx + sd * (.15 + .85 * R()) * half;
        if (pal === lights && v > .7) continue;
        const len = S * (.025 + R() * .05), droop = .25 + R() * .35;
        stroke(g, [[px - sd * len * .8, py - len * droop * 1.2], [px - sd * len * .35, py - len * droop * .4], [px, py]], S * (.007 + R() * .009), pick(R, pal), a0);
      }
    }
    // tuyết đọng thành từng mảng nhỏ trên mép cành
    for (let i = 0; i < n * .16; i++) { const v = .2 + R() * .6, py = yb - h + v * h, half = wb * Math.pow(v, .9), sd = R() < .5 ? -1 : 1, px = cx + sd * R() * half * .9, len = S * (.012 + R() * .02); stroke(g, [[px - sd * len, py - len * .3], [px, py]], S * (.007 + R() * .006), dk ? "#e8eef8" : "#ffffff", .9); }
    for (let i = 0; i < 2 + (tiers - k) * .3; i++) { const v = .35 + R() * .55, py = yb - h + v * h, half = wb * Math.pow(v, .85) * .85; orn.push([cx + (R() * 2 - 1) * half, py, R() < .55 ? "#e23b3b" : "#f2c14e"]); }
  }
  for (const [x, y, c] of orn) { dab(g, x, y, S * .012, S * .012, 0, c, 1); dab(g, x - S * .0035, y - S * .004, S * .0035, S * .0035, 0, "#fff", .75); }
  g.globalAlpha = 1; star5(g, cx, topY, S * .055, S * .024); g.fillStyle = "#f5b83a"; g.fill(); g.strokeStyle = "#c98a12"; g.lineWidth = Math.max(1, S * .005); g.stroke();
  // hộp quà
  const gifts = [[-.34, .17, .13, "#d93a3a", "#a82424", "#ec6a5e", "#f5c34a"], [-.16, .12, .16, "#2e8b57", "#1e6a40", "#4fae78", "#e23b3b"], [.18, .15, .11, "#3b6fd8", "#2a52a8", "#6a92e8", "#ffffff"], [.34, .1, .09, "#ff8fb5", "#d9668e", "#ffb3cc", "#f5c34a"], [.02, .09, .07, "#f5c34a", "#d39a1e", "#ffd978", "#d93a3a"]];
  if (opt.preview) gifts.length = 3;
  for (const [ox, w, h, c, sd, tp, rb] of gifts) gift(g, cx + ox * S, by + S * .01, w * S, h * S, c, sd, tp, rb, R);
  g.globalAlpha = 1;
  return { star: [cx, topY], orn: orn.filter((_, i) => i % 3 === 0).slice(0, 14).map(([x, y]) => [x, y]), S };
}

/* ---------- ĐÊM ĐẦY SAO: bầu trời xoáy theo nét cọ ---------- */
function vgScene(W, H, dk) {
  const m = Math.min(W, H), small = W < 700;
  const hz = H * (small ? .72 : .66);
  const sx = small ? [[.12, .07], [.42, .05], [.78, .06], [.25, .2], [.62, .3], [.1, .4], [.86, .44], [.4, .52]] : [[.08, .07], [.21, .04], [.33, .08], [.42, .03], [.2, .19], [.3, .34], [.05, .45], [.11, .47], [.69, .23], [.27, .55], [.58, .1]];
  const stars = sx.map(([x, y], i) => ({ x: x * W, y: y * H, r: m * (.018 + (i % 3) * .007) }));
  const moon = { x: W * (small ? .8 : .86), y: H * (small ? .14 : .16), r: m * (small ? .07 : .062), moon: true };
  const vort = small ? [{ x: W * .48, y: H * .3, r: m * .3, s: 1 }, { x: W * .7, y: H * .5, r: m * .17, s: -1 }] : [{ x: W * .47, y: H * .36, r: m * .26, s: 1 }, { x: W * .64, y: H * .5, r: m * .14, s: -1 }];
  return { W, H, m, hz, stars, moon, vort, small, dk };
}
function vgField(S, x, y) {
  let vx = 1, vy = .3 * Math.sin(x * .006 + y * .012) + .15 * Math.cos(x * .013);
  for (const v of S.vort) { const dx = x - v.x, dy = y - v.y, d = Math.hypot(dx, dy) + 1, w = Math.exp(-(d / v.r) * (d / v.r)) * 2.2; vx += (-dy * v.s / d - dx / d * .22) * w; vy += (dx * v.s / d - dy / d * .22) * w; }
  for (const s of S.stars.concat([S.moon])) { const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy) + 1, R0 = s.r * (s.moon ? 2.7 : 2.3), w = Math.exp(-(d / R0) * (d / R0)) * 3; vx += -dy / d * w; vy += dx / d * w; }
  return Math.atan2(vy, vx);
}
function vgColor(S, x, y, R) {
  for (const s of S.stars.concat([S.moon])) {
    const d = Math.hypot(x - s.x, y - s.y), hr = s.r * (s.moon ? 2.7 : 2.3);
    if (d < hr) { if (d < s.r * .85) return pick(R, ["#f7e27b", "#fbe98f", "#f4d34c", "#fff6c4"]); const ring = Math.floor(d / (s.r * .42)) % 3; return pick(R, ring === 0 ? ["#e9eeb0", "#d6e5a8", "#f3efc0", "#ffffff"] : ring === 1 ? ["#f2d867", "#e8cf57", "#fbe98f"] : ["#7fa6d9", "#a9c6e8", "#5d86c8", "#cfe0ee"]); }
  }
  for (const v of S.vort) { const d = Math.hypot(x - v.x, y - v.y) / v.r; if (d < 1.05) { const band = ((d * 3.1 + Math.atan2(y - v.y, x - v.x) * .32 * v.s) % 1 + 1) % 1; return band < .42 ? pick(R, ["#a9c7ea", "#c8dcee", "#e2ecd6", "#8db3e2", "#f1f4dc"]) : pick(R, ["#2f5bb0", "#3d6cc0", "#24479a", "#5b86d1", "#1d3a86"]); } }
  const wave = Math.abs(y - (S.H * .44 + (x / S.W) * S.H * .1 + Math.sin(x * .007) * S.H * .05));
  if (wave < S.H * .045) return pick(R, ["#9dbde6", "#c4d9ee", "#e4edd8", "#7ea4dc", "#b8cfe9"]);
  if (R() < .05) return "#10205a";
  return pick(R, y < S.H * .25 ? ["#1d3a86", "#24479a", "#2f56a8", "#163170", "#3a64b8", "#2a4ea0"] : ["#2f56a8", "#3d6cc0", "#5079c6", "#24479a", "#6a93d6", "#3a64b8"]);
}
function* vgPaint(g, S, budget) {
  const R = rng(97 + Math.round(S.W) + Math.round(S.H) * 3), { W, H, m, hz } = S;
  const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, "#162c6e"); sky.addColorStop(1, "#3a63b5"); g.globalAlpha = 1; g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.lineCap = "round"; g.lineJoin = "round";
  const lw = Math.max(1.6, m * .0065), N = Math.round(W * hz / (budget ? 30 : 38));
  // bầu trời: nét cọ ngắn chạy theo dòng xoáy
  for (let i = 0; i < N; i++) {
    let x = R() * W, y = R() * (hz + H * .04); const pts = [[x, y]], L = m * (.012 + R() * .018), steps = 4;
    for (let k = 0; k < steps; k++) { const a = vgField(S, x, y); x += Math.cos(a) * L / steps; y += Math.sin(a) * L / steps; pts.push([x, y]); }
    stroke(g, pts, lw * (.8 + R() * .7), vgColor(S, pts[0][0], pts[0][1], R), .85 + R() * .15);
    if (i % 900 === 899) yield;
  }
  // nhân sao và trăng lưỡi liềm
  for (const s of S.stars) { glow(g, s.x, s.y, s.r * 1.6, "rgba(255,246,190,.9)", .55); for (let k = 0; k < 26; k++) { const a = R() * TAU, rr = s.r * (.2 + R() * .55); stroke(g, [[s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr], [s.x + Math.cos(a + .5) * rr, s.y + Math.sin(a + .5) * rr]], lw, pick(R, ["#fff6c4", "#f7e27b", "#ffffff"]), .9); } }
  const M = S.moon; glow(g, M.x, M.y, M.r * 2.2, "rgba(255,240,160,.8)", .5);
  g.globalAlpha = 1; g.fillStyle = "#f3c94a"; g.beginPath(); g.arc(M.x, M.y, M.r, 0, TAU); g.arc(M.x - M.r * .42, M.y - M.r * .28, M.r * .86, 0, TAU, true); g.fill("evenodd");
  for (let k = 0; k < 40; k++) { const a = -2.4 + R() * 3.4, rr = M.r * (.75 + R() * .22); stroke(g, [[M.x + Math.cos(a) * rr, M.y + Math.sin(a) * rr], [M.x + Math.cos(a + .25) * rr, M.y + Math.sin(a + .25) * rr]], lw, pick(R, ["#f6d660", "#e8b93a", "#fbe58a"]), .9); }
  yield;
  // đồi xa, đồi gần, cánh đồng
  const hill1 = x => hz - H * .035 + Math.sin(x * .0042 + 1) * H * .03 + Math.sin(x * .011) * H * .01;
  const hill2 = x => hz + H * .045 + Math.sin(x * .006 + 2.2) * H * .022;
  const band = (fn, fn2, pal, n) => { for (let i = 0; i < n; i++) { const x = R() * W, y0 = fn(x), y1 = fn2(x), y = y0 + R() * (y1 - y0), sl = Math.atan2(fn(x + 6) - fn(x - 6), 12), L = m * (.015 + R() * .02); stroke(g, [[x - Math.cos(sl) * L / 2, y - Math.sin(sl) * L / 2], [x + Math.cos(sl) * L / 2, y + Math.sin(sl) * L / 2]], lw * (.9 + R() * .6), pick(R, pal), .9); } };
  g.globalAlpha = 1; g.fillStyle = "#3f62b5"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, hill1(x)); g.lineTo(W, H); g.fill();
  band(hill1, hill2, ["#5574c4", "#3653a6", "#6d8dd6", "#2a438f", "#7d9be0"], Math.round(W * H * .07 / 60));
  g.globalAlpha = 1; g.fillStyle = "#1f347a"; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, hill2(x)); g.lineTo(W, H); g.fill();
  band(hill2, () => H, ["#2b4590", "#1d356f", "#2e5a6e", "#3f6a7a", "#4a6f5a", "#5b7fb0"], Math.round(W * (H - hz) / 55));
  yield;
  // làng nhỏ có cửa sổ sáng đèn và tháp nhà thờ
  const nH = S.small ? 7 : 13, hs = m * .045;
  for (let i = 0; i < nH; i++) {
    const x = W * (S.small ? .45 : .4) + R() * W * (S.small ? .5 : .55), y = hill2(x) + H * (.05 + R() * .12), w = hs * (.7 + R() * .6), h = w * (.55 + R() * .3);
    g.globalAlpha = 1; g.fillStyle = pick(R, ["#4b5fa8", "#5b6fb8", "#3e4f94", "#6a7cc2"]); g.fillRect(x, y - h, w, h);
    g.fillStyle = pick(R, ["#2a3270", "#6b5a7a", "#3b3f86", "#7a6a5a"]); g.beginPath(); g.moveTo(x - w * .08, y - h); g.lineTo(x + w * .5, y - h - w * .38); g.lineTo(x + w * 1.08, y - h); g.closePath(); g.fill();
    if (R() < .75) { g.fillStyle = "#f2d35b"; g.fillRect(x + w * .25, y - h * .65, w * .18, h * .28); if (R() < .5) g.fillRect(x + w * .6, y - h * .65, w * .16, h * .28); }
    g.strokeStyle = "#1a2350"; g.lineWidth = 1; g.strokeRect(x, y - h, w, h);
  }
  const cxh = W * (S.small ? .6 : .57), cyh = hill2(cxh) + H * .1;
  g.fillStyle = "#5d6fb3"; g.fillRect(cxh - hs * .4, cyh - hs * .9, hs * .8, hs * .9); g.fillStyle = "#3a4a96"; g.beginPath(); g.moveTo(cxh - hs * .22, cyh - hs * .9); g.lineTo(cxh, cyh - hs * 4); g.lineTo(cxh + hs * .22, cyh - hs * .9); g.closePath(); g.fill();
  for (let i = 0; i < W / 2.5; i++) { const x = W * .35 + R() * W * .65, y = hill2(x) + H * (.02 + R() * .16), a = R() * TAU, rr = hs * (.12 + R() * .2); stroke(g, [[x + Math.cos(a) * rr, y + Math.sin(a) * rr * .6], [x + Math.cos(a + 1) * rr, y + Math.sin(a + 1) * rr * .6], [x + Math.cos(a + 2) * rr, y + Math.sin(a + 2) * rr * .6]], lw, pick(R, ["#203a7a", "#2c4f6e", "#1a2c5a", "#36557e", "#3e6a6a"]), .85); }
  yield;
  // cây bách đen vươn như ngọn lửa: một ngọn chính và hai ngọn phụ
  const cx = W * (S.small ? .12 : .13), cw = Math.min(m * .3, W * (S.small ? .26 : .16));
  const flames = [[cx, H * (S.small ? .16 : .06), cw, 1], [cx + cw * .42, H * .46, cw * .55, .5], [cx - cw * .36, H * .58, cw * .42, .35]];
  for (const [fx, top, fw, share] of flames) {
    const half = v => fw * .5 * Math.pow(1 - v, .62) * (.72 + .28 * Math.sin(v * 9 + fx));
    const n = Math.round((S.small ? 1300 : 2600) * share);
    for (let i = 0; i < n; i++) {
      const v = Math.pow(R(), .8), y = H + H * .02 - v * (H + H * .02 - top), hw = half(v), off = Math.sin(v * 7 + 1) * fw * .12;
      let x = fx + off + (R() * 2 - 1) * hw;
      const pts = [[x, y]]; let yy = y; const curl = (x - fx - off) / (hw + 1);
      for (let k = 0; k < 5; k++) { yy -= m * (.01 + R() * .012); x += (Math.sin(yy * .025 + v * 5) * .6 - curl * .35) * m * .006; pts.push([x, yy]); }
      stroke(g, pts, lw * (1.1 + R() * .9), pick(R, ["#1d2b1e", "#2e3d24", "#0f1712", "#3a4a2a", "#4a3d26", "#24331f", "#556b3a"]), .92);
      if (i % 600 === 599) yield;
    }
  }
  g.globalAlpha = 1;
}


/* ---------- MÙA HẠ: tấm bảng xanh, khay phấn, giẻ lau ---------- */
// vẽ bảng (không có chữ) vào g, khung w×h; trả về vùng mặt bảng để viết chữ
function paintBoard(g, w, h, dk) {
  const R = rng(321), fr = Math.max(8, w * .035), sh = Math.max(6, w * .02);
  // bóng đổ mềm phía sau bảng
  g.save(); g.shadowColor = dk ? "rgba(0,0,0,.5)" : "rgba(60,40,20,.28)"; g.shadowBlur = sh * 2.2; g.shadowOffsetY = sh * .8;
  g.fillStyle = "#6e4728"; g.beginPath(); g.roundRect(sh, sh * .6, w - sh * 2, h - sh * 2.4, fr * .5); g.fill(); g.restore();
  // khung gỗ
  const x0 = sh, y0 = sh * .6, ww = w - sh * 2, hh = h - sh * 2.4;
  const wood = g.createLinearGradient(0, y0, 0, y0 + hh); wood.addColorStop(0, "#a8754a"); wood.addColorStop(.5, "#8a5d38"); wood.addColorStop(1, "#6e4728");
  g.fillStyle = wood; g.beginPath(); g.roundRect(x0, y0, ww, hh, fr * .5); g.fill();
  g.save(); g.beginPath(); g.roundRect(x0, y0, ww, hh, fr * .5); g.clip(); g.lineCap = "round";
  for (let i = 0; i < 46; i++) { const y = y0 + R() * hh, xx = x0 + R() * ww; stroke(g, [[xx, y], [xx + ww * (.1 + R() * .2), y + (R() - .5) * 2]], 1, R() < .5 ? "rgba(255,220,170,.16)" : "rgba(60,30,10,.2)", 1); }
  g.restore();
  // mặt bảng xanh
  const sx = x0 + fr, sy = y0 + fr, sw = ww - fr * 2, shh = hh - fr * 2;
  const slate = g.createLinearGradient(sx, sy, sx + sw, sy + shh); slate.addColorStop(0, "#335546"); slate.addColorStop(.55, "#29473a"); slate.addColorStop(1, "#203a30");
  g.globalAlpha = 1; g.fillStyle = slate; g.beginPath(); g.roundRect(sx, sy, sw, shh, 4); g.fill();
  // vệt phấn mờ của những lần lau trước
  g.save(); g.beginPath(); g.roundRect(sx, sy, sw, shh, 4); g.clip();
  for (let i = 0; i < 14; i++) { const cx = sx + R() * sw, cy = sy + R() * shh, rw = sw * (.12 + R() * .2); g.globalAlpha = .018 + R() * .02; g.fillStyle = "#e8efe9"; g.beginPath(); g.ellipse(cx, cy, rw, rw * .18, (R() - .5) * .3, 0, TAU); g.fill(); }
  for (let i = 0; i < 160; i++) { g.globalAlpha = .05 + R() * .06; g.fillStyle = "#dfe8e1"; g.fillRect(sx + R() * sw, sy + R() * shh, 1, 1); }
  const vg = g.createRadialGradient(sx + sw / 2, sy + shh / 2, sw * .2, sx + sw / 2, sy + shh / 2, sw * .7); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.22)"); g.globalAlpha = 1; g.fillStyle = vg; g.fillRect(sx, sy, sw, shh);
  g.restore();
  // khay phấn, viên phấn và giẻ lau
  const ty = y0 + hh - fr * .35; g.fillStyle = "#7a5030"; g.fillRect(x0 + fr * .6, ty, ww - fr * 1.2, fr * .55); g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(x0 + fr * .6, ty, ww - fr * 1.2, 1.5);
  const ex = x0 + ww * .72, ew = ww * .13, eh = fr * .9; g.fillStyle = "#5a6d8a"; g.beginPath(); g.roundRect(ex, ty - eh * .75, ew, eh * .55, 3); g.fill(); g.fillStyle = "#d9d4c8"; g.fillRect(ex, ty - eh * .25, ew, eh * .25);
  g.fillStyle = "#f4f1ea"; g.beginPath(); g.roundRect(x0 + ww * .18, ty - fr * .32, ww * .07, fr * .3, 2); g.fill();
  g.fillStyle = "#f7c6d4"; g.beginPath(); g.roundRect(x0 + ww * .27, ty - fr * .3, ww * .05, fr * .28, 2); g.fill();
  return { x: sx, y: sy, w: sw, h: shh, tray: ty };
}
// chữ phấn: chia dòng vừa mặt bảng, tô có hạt như phấn thật; trả về canvas chữ và vị trí từng dòng
function chalkText(text, w, font, size, dpr) {
  const m = document.createElement("canvas").getContext("2d"); m.font = size + "px " + font;
  const words = text.split(" "), lines = []; let cur = "";
  for (const wd of words) { const t = cur ? cur + " " + wd : wd; if (m.measureText(t).width > w && cur) { lines.push(cur); cur = wd; } else cur = t; }
  if (cur) lines.push(cur);
  const lh = size * 1.32, H = Math.ceil(lines.length * lh + size * .5), c = document.createElement("canvas");
  c.width = Math.ceil(w * dpr); c.height = Math.ceil(H * dpr); const g = c.getContext("2d"); g.scale(dpr, dpr);
  g.font = size + "px " + font; g.textBaseline = "alphabetic"; g.fillStyle = "rgba(250,250,245,.95)"; g.shadowColor = "rgba(255,255,255,.35)"; g.shadowBlur = 1.5;
  const L = lines.map((t, i) => { const lw = g.measureText(t).width, x = (w - lw) / 2, y = (i + 1) * lh - size * .18; g.fillText(t, x, y); return { t, x, y, w: lw, n: t.length }; });
  // hạt phấn: đục lỗ li ti để nét chữ lốm đốm như viết phấn
  g.shadowBlur = 0; g.globalCompositeOperation = "destination-out"; const R = rng(7 + text.length);
  for (let i = 0; i < w * H / 9; i++) { g.globalAlpha = .25 + R() * .5; g.fillRect(R() * w, R() * H, .8 + R() * .9, .8 + R() * .6); }
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  return { c, lines: L, h: H, lh, size };
}

/* ---------- MÙA THU: Hồ Gươm và Tháp Rùa trong sương sớm ---------- */
function towerShape(g, x, by, tw, col, side, dark, roof, light) {
  // tháp ba tầng nhỏ dần, tầng một ba cửa vòm nhọn, tầng hai hai cửa, tầng ba một cửa tròn, trên cùng là chòi mái cong
  const tiers = [[tw, tw * .66, 3], [tw * .72, tw * .54, 2], [tw * .5, tw * .44, 1]];
  let y = by;
  tiers.forEach(([w, h, n], i) => {
    const x0 = x - w / 2, sd = w * .14;
    g.fillStyle = side; g.fillRect(x0 + w, y - h, sd, h);
    g.fillStyle = col; g.fillRect(x0, y - h, w, h);
    g.fillStyle = light; g.fillRect(x0 - w * .04, y - h - h * .08, w * 1.08 + sd, h * .08); // gờ mái giữa các tầng
    g.fillStyle = dark;
    if (i < 2) for (let k = 0; k < n; k++) { const cw = w / (n * 2 + 1) * 1.05, cx = x0 + w * (k * 2 + 1.5) / (n * 2 + 1), ch = h * .62, cy = y - h * .12; g.beginPath(); g.moveTo(cx - cw / 2, cy); g.lineTo(cx - cw / 2, cy - ch * .62); g.quadraticCurveTo(cx - cw / 2, cy - ch, cx, cy - ch * 1.02); g.quadraticCurveTo(cx + cw / 2, cy - ch, cx + cw / 2, cy - ch * .62); g.lineTo(cx + cw / 2, cy); g.closePath(); g.fill(); }
    else { g.beginPath(); g.arc(x, y - h * .5, h * .26, 0, TAU); g.fill(); }
    y -= h * 1.08;
  });
  // chòi nhỏ mái cong trên đỉnh
  const pw = tw * .3, ph = tw * .16; g.fillStyle = col; g.fillRect(x - pw / 2, y - ph, pw, ph); g.fillStyle = dark; g.fillRect(x - pw * .12, y - ph * .8, pw * .24, ph * .6);
  const ry = y - ph, rw = pw * 1.7; g.fillStyle = roof; g.beginPath(); g.moveTo(x - rw / 2 - rw * .08, ry - ph * .25); g.quadraticCurveTo(x - rw * .3, ry, x - rw * .25, ry); g.lineTo(x + rw * .25, ry); g.quadraticCurveTo(x + rw * .3, ry, x + rw / 2 + rw * .08, ry - ph * .25); g.quadraticCurveTo(x + rw * .2, ry - ph * .4, x, ry - ph * 1.05); g.quadraticCurveTo(x - rw * .2, ry - ph * .4, x - rw / 2 - rw * .08, ry - ph * .25); g.fill();
  g.strokeStyle = roof; g.lineWidth = Math.max(1, tw * .012); g.beginPath(); g.moveTo(x, ry - ph * 1.05); g.lineTo(x, ry - ph * 1.6); g.stroke();
  return ry - ph * 1.6;
}
function paintHoGuom(g, w, h, dk) {
  const R = rng(1886), hz = h * .55;
  // trời thu nhiều mây, ánh nắng nhạt
  const sky = g.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, dk ? "#262b35" : "#d8d3c8"); sky.addColorStop(1, dk ? "#3b3a3d" : "#f0e6d2"); g.fillStyle = sky; g.fillRect(0, 0, w, hz);
  glow(g, w * .72, hz * .55, h * .5, dk ? "rgba(255,190,120,.16)" : "rgba(255,226,170,.55)", 1);
  for (let i = 0; i < 9; i++) { const y = hz * (.15 + R() * .6); dab(g, R() * w, y, w * (.15 + R() * .2), h * .02, 0, dk ? "#4a4a52" : "#ffffff", .25); }
  // bờ xa mờ trong sương
  g.globalAlpha = 1; g.fillStyle = dk ? "#3a3f44" : "#aeb0a2"; g.beginPath(); g.moveTo(0, hz);
  for (let x = 0; x <= w; x += 4) g.lineTo(x, hz - h * (.035 + .025 * Math.sin(x * .05) + .02 * Math.sin(x * .13 + 1) + .015 * Math.sin(x * .31)));
  g.lineTo(w, hz); g.closePath(); g.fill();
  // mặt hồ
  const lake = g.createLinearGradient(0, hz, 0, h); lake.addColorStop(0, dk ? "#3c4046" : "#d6d3c6"); lake.addColorStop(1, dk ? "#23272d" : "#aab0a6"); g.fillStyle = lake; g.fillRect(0, hz, w, h - hz);
  // gò Rùa, cây cổ thụ và tháp
  const tx = w * .44, tw = Math.min(w, h * 1.6) * .1, iy = hz + h * .03;
  const col = dk ? "#8e826c" : "#d9c7a0", side = dk ? "#6e6454" : "#b9a682", dark = dk ? "#2a2622" : "#5d5040", roof = dk ? "#3c3632" : "#6a5a4a", light = dk ? "#a49a86" : "#efe2c4";
  const scene = gg => {
    gg.fillStyle = dk ? "#2f3a2c" : "#7d8463"; gg.beginPath(); gg.ellipse(tx + tw * .5, iy, tw * 2.6, h * .03, 0, Math.PI, TAU); gg.fill();
    for (const [dx, r, c] of [[1.55, .95, dk ? "#3c4a34" : "#8f9a6c"], [2.3, .7, dk ? "#4a4630" : "#b0a062"], [-1.1, .6, dk ? "#3c4a34" : "#9aa276"], [1.05, .55, dk ? "#5a4a2c" : "#c6a35a"]]) {
      const cx = tx + tw * dx, cy = iy - tw * r * .9;
      gg.fillStyle = dk ? "#2a241e" : "#6a5a48"; gg.fillRect(cx - tw * .04, cy, tw * .08, iy - cy);
      const tones = dk ? ["#2e3a28", "#3c4a34", "#4a4630", "#56503a"] : [c, "#7d8a5c", "#a89a5c", "#c4ae6a", "#6f7a52"];
      for (let k = 0; k < 60; k++) { const a = R() * TAU, rr = Math.sqrt(R()) * tw * r * .75; dab(gg, cx + Math.cos(a) * rr * 1.1, cy + Math.sin(a) * rr * .8 - tw * r * .1, tw * r * (.08 + R() * .1), tw * r * (.05 + R() * .07), R() * 3, pick(R, tones), .75); }
    }
    gg.globalAlpha = 1; towerShape(gg, tx, iy - h * .006, tw, col, side, dark, roof, light);
  };
  scene(g);
  // bóng tháp và cây in xuống mặt nước, gợn sóng ngang
  const rc = document.createElement("canvas"); rc.width = Math.ceil(w); rc.height = Math.ceil(h); const rg2 = rc.getContext("2d"); scene(rg2);
  for (let y = 0; y < h * .32; y += 2) { const sy = iy - y, dy = iy + y + 1, off = Math.sin(y * .45) * (1 + y * .03); g.globalAlpha = .42 * (1 - y / (h * .32)); g.drawImage(rc, 0, sy, w, 2, off, dy, w, 2); }
  g.globalAlpha = 1;
  // gợn sóng và vệt sáng trên mặt hồ
  g.lineCap = "round"; for (let i = 0; i < w * .5; i++) { const y = hz + 2 + Math.pow(R(), 1.6) * (h - hz), x = R() * w, l = w * (.01 + R() * .04) * (1 + (y - hz) / h); stroke(g, [[x, y], [x + l, y]], 1 + (y - hz) / h * 1.5, R() < .5 ? (dk ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.35)") : (dk ? "rgba(0,0,0,.2)" : "rgba(90,100,95,.18)"), 1); }
  // sương lãng đãng
  for (let i = 0; i < 6; i++) { const y = hz + (R() - .6) * h * .12; g.globalAlpha = 1; const mg = g.createLinearGradient(0, y - h * .05, 0, y + h * .05); mg.addColorStop(0, "rgba(255,255,255,0)"); mg.addColorStop(.5, dk ? "rgba(200,200,210,.08)" : "rgba(255,255,250,.42)"); mg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = mg; g.fillRect(0, y - h * .05, w, h * .1); }
  // cành liễu rủ ở góc trái: sợi mảnh, lá thon dài đã ngả vàng
  for (let k = 0; k < 14; k++) {
    const x0 = w * (.01 + R() * .22), len = h * (.3 + R() * .5), sway = (R() - .25) * w * .05; let px = x0, py = -2;
    for (let j = 1; j <= 26; j++) {
      const t = j / 26, nx = x0 + sway * t * t, ny = -2 + len * t;
      stroke(g, [[px, py], [nx, ny]], .9, dk ? "rgba(140,130,90,.55)" : "rgba(120,110,70,.55)", 1);
      if (j > 3 && j % 2 === 0) for (const sd of [-1, 1]) { const l = w * (.008 + R() * .008); stroke(g, [[nx, ny], [nx + sd * l * .45, ny + l * 1.4]], Math.max(1, w * .0028), pick(R, dk ? ["#7a7444", "#8a7a3a", "#6a6a3a"] : ["#c9b45a", "#b8a848", "#d8c070", "#a8a050", "#9aa05a"]), .85); }
      px = nx; py = ny;
    }
  }
  g.globalAlpha = 1;
}
// mờ các mép tranh để hoà vào giấy nền
function feather(g, w, h, top) {
  g.save(); g.globalCompositeOperation = "destination-in";
  const fx = g.createLinearGradient(0, 0, w, 0); fx.addColorStop(0, "rgba(0,0,0,0)"); fx.addColorStop(.12, "#000"); fx.addColorStop(.88, "#000"); fx.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = fx; g.fillRect(0, 0, w, h);
  const fy = g.createLinearGradient(0, 0, 0, h); fy.addColorStop(0, top ? "#000" : "rgba(0,0,0,0)"); fy.addColorStop(.14, "#000"); fy.addColorStop(.82, "#000"); fy.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = fy; g.fillRect(0, 0, w, h);
  g.restore();
}
// lá vàng nhỏ (lá sấu, lá bàng non) cho mùa thu Hà Nội
function leafVang(g, r, v) {
  const C = [["#f2c94c", "#d99a2b"], ["#e8b04a", "#c27a2a"], ["#f5d77a", "#e0a83a"]][v % 3];
  const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]);
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, -r * .95); g.bezierCurveTo(r * .5, -r * .55, r * .48, r * .4, 0, r * .8); g.bezierCurveTo(-r * .48, r * .4, -r * .5, -r * .55, 0, -r * .95); g.fill();
  g.strokeStyle = "rgba(120,70,20,.55)"; g.lineWidth = r * .05; g.beginPath(); g.moveTo(0, -r * .85); g.lineTo(0, r * .95); for (let i = -2; i <= 2; i++) { if (!i) continue; const y = i * r * .22; g.moveTo(0, y); g.lineTo(Math.sign(i) * r * .3, y - r * .2); g.moveTo(0, y); g.lineTo(-Math.sign(i) * r * .3, y - r * .2); } g.stroke();
}

B.nenVe = { paintBoard, chalkText, paintHoGuom, feather, leafVang, towerShape, rng, pick, gauss, paper, glow, dab, stroke, PINKS, paintSpring, springTree, phuong, phuongLeaf, phuongBud, maple, paintWinter, winterTree, vgScene, vgField, vgColor, vgPaint };
})();
