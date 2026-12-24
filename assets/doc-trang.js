/* Máy đọc trang ghi của sổ giấy, chạy ngay trên điện thoại của bạn học sinh. Ảnh không rời khỏi máy.
   Đầu vào là điểm ảnh { data: RGBA, width, height }; đầu ra là giá trị từng mục, hoặc "hoi" khi máy chưa chắc.
   Tọa độ (mm) lấy đúng theo bản in trang ghi khổ B5; đổi bố cục trang in thì phải đổi các số ở đây. */
(() => {
"use strict";
const GOC = [[15, 50], [161, 50], [161, 145], [15, 145]];   // tâm bốn ô vuông đen, ô có lỗ trắng nằm dưới bên phải
const R = 2.75, X0 = 44.5, P = 7.6;
const day = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const DIEM = day(11, i => [i, X0 + i * P]), LE = day(4, i => [i / 4, X0 + (11 + i) * P + 4]);
const HANG = {
  t1_nguyen: [68, DIEM], t1_le: [68, LE], chac: [77, day(5, i => [i + 1, X0 + i * P])], dua: [86, day(11, i => [i * 10, X0 + i * P])],
  on: [95, [["tuLam", X0], ["hoiNguoc", X0 + 33], ["lamLai", X0 + 66]]],
  t2_nguyen: [116, DIEM], t2_le: [116, LE], that_nguyen: [137, DIEM], that_le: [137, LE]
};
const NGUONG_VONG = 0.9;      // tỷ lệ vòng tròn in sẵn phải khớp thì mới nhận ảnh
/* Mã vuông SBM1-00 (trang mẫu) đến SBM1-20, 21 x 21 ô, viết theo hệ 16. Máy so ảnh với 21 mã này nên không cần thư viện đọc mã. */
const MA = ["1fc17f829a0dd7576ea4bb7555d82fa0ff55fc014004fbbedd6858dab05256ae0e9c000c867f48c20a21f747bfba0665d4cde09493fccbf","1fde7f822a0dd6d76e82bb7525d82420ff55fc030000c355983af35e769315a7bf6c000de47f3eae0b0b574924ba3445d0bde09bdbfcee4","1fda7f828a0dd7576e84bb74b5d82aa0ff55fc0340075ae730dd7e1556b52c674d21b008f47f2dae09cd7755e4bac345d5cb2089fbfc2a4","1fd97f822a0dd0576eaebb7465d82020ff55fc014005d88918390f3b3ae52a7a8d16a008d37f316a0a3cb751d5ba6535d6a76083a7fca55","1fc77f82320dd4976eb6bb7475d82520ff55fc00e0036a0c697cf51af4e97097945c000845ff7ce609f35753edbab885d21de0949dfc896","1fd27f82f20dd2176ea4bb75c5d829a0ff55fc0160024e3b797b0f592e774e688f06a00e5a7f3b4e098cb74107bafd7dd0c7608623fc6bc","1fdc7f82aa0dd4176e9cbb74d5d82ba0ff55fc02c00759e72c63799c36ad0466d7e1b00cd47f10ae08b5775524bac545d71b208a7bfc4c4","1fc57f82da0dd5976ea2bb75a5d82c20ff55fc018004f1be51d25a18f068572fbd7c0009a67f66c20a11f74bbfba3665d6dde09573fc69f","1fd27f824a0dd1d76eacbb74c5d823a0ff55fc014005d8890c770dbcaaea0e7a3ffea00f937f366a0b94b75fd5ba5535d7276095c7fc585","1fc97f82aa0dd3176e88bb7495d82d20ff55fc03a001e262555460f30199065f1c47800bc5ff76de0a86f75307ba345dd18c2091a3fc597","1fd27f82fa0dd6176e96bb74a5d82ca0ff55fc02a00752e7f4fb7c3db69e23669fa1b00f947f34ae082d7753e4bafd45d4cb2094c3fcde4","1fd17f825a0dd1176ebcbb7475d82620ff55fc00a005d089dc1f0d13dace257b5f96a00fb37f286a0bdcb757d5ba5b35d7a7609e9ffc515","1fc97f82ea0dd6176eb6bb7545d829a0ff55fc00a004f3be194e5af2507959afdc1c000be67f51c20bc1f741bfba3865d5cde089abfc3ff","1fc87f82da0dd2576e86bb74b5d82a20ff55fc030001e36215386517519f04de550f800ae5ff7bde0b86f757c7ba0c5dd1cc20989bfc947","1fd27f821a0dd5576e96bb75c5d821a0ff55fc022000c155d0a6f3b4d6821b27de0c000fa47f09ae0adb574324ba3a45d3ade08703fcb84","1fcd7f82220dd4576ebabb74f5d821a0ff55fc0040036b0c3d5ef27934e056166ffc000e25ff76e6095b57592dbab085d3dde08bc5fcb96","1fcf7f82420dd5d76ea4bb7465d82320ff55fc010003620cad5af73214c27f9646dc000f25ff65e608135755edba8685d31de089a5fc7d6","1fc07f827a0dd5d76ea8bb7475d82020ff55fc0160036c0c40a2f7db64e33e97f72c000ec5ff48e60993575dadbabc85d36de084e5fc356","1fcd7f823a0dd7176eb2bb74b5d822a0ff55fc00e0036f0c4852f2d594f43296df04000da5ff72e6094357536dba8a85d03de09105fcae6","1fd87f825a0dd1176ea0bb7445d82720ff55fc01e005d98958550adf6ae328fbc45ea009f37f3c6a0b3cb75515ba5d35d6e7608a9ffc685","1fcd7f820a0dd7976eaebb7495d82120ff55fc0120036c0ced6af675c4e60c964c60000f65ff64e6087357526dbac885d02de08695fccb6"];
const MA_O = MA.map(x => { const b = []; for (const c of x) { const v = parseInt(c, 16); b.push(v >> 3 & 1, v >> 2 & 1, v >> 1 & 1, v & 1); } return b.slice(b.length - 441); });

/* Phép chiếu phối cảnh đưa bốn điểm a về bốn điểm b */
function chieu(a, b) {
  const M = [];
  for (let i = 0; i < 4; i++) { const [x, y] = a[i], [u, v] = b[i]; M.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const k = M[r][c] / M[c][c]; if (k) for (let j = c; j < 9; j++) M[r][j] -= k * M[c][j]; }
  }
  return M.map((r, i) => r[8] / r[i]).concat(1);
}
const xam = im => { const d = im.data, n = im.width * im.height, g = new Uint8Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = (d[j] * 299 + d[j + 1] * 587 + d[j + 2] * 114 + 500) / 1000; return g; };
/* Lấy mẫu mức xám tại điểm có tọa độ trên tờ giấy (mm), nội suy hai chiều */
function mau(g, w, h, H, x, y) {
  const k = H[6] * x + H[7] * y + 1, u = (H[0] * x + H[1] * y + H[2]) / k, v = (H[3] * x + H[4] * y + H[5]) / k;
  const i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0;
  const a = u - i, b = v - j, o = j * w + i;
  return (g[o] * (1 - a) + g[o + 1] * a) * (1 - b) + (g[o + w] * (1 - a) + g[o + w + 1] * a) * b;
}
const phanVi = (a, q) => { a.sort((x, y) => x - y); const p = (a.length - 1) * q, i = Math.floor(p); return i + 1 < a.length ? a[i] + (a[i + 1] - a[i]) * (p - i) : a[i]; };

/* Ngưỡng theo vùng: điểm tối hơn trung bình quanh nó thì coi là mực */
function nguongVung(g, w, h) {
  const L = new Uint8Array(w * h), I = new Uint32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  const r = Math.max(15, Math.floor(Math.min(w, h) / 24));
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1), a = y0 * (w + 1), b = y1 * (w + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), tb = (I[b + x1] - I[b + x0] - I[a + x1] + I[a + x0]) / ((y1 - y0) * (x1 - x0));
      if (g[y * w + x] < tb - 18) L[y * w + x] = 1;
    }
  }
  return L;
}
function baoLoi(p) {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const nua = ds => { const o = []; for (const q of ds) { while (o.length > 1) { const a = o[o.length - 2], b = o[o.length - 1]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break; o.pop(); } o.push(q); } o.pop(); return o; };
  return nua(p).concat(nua(p.slice().reverse()));
}
const dienTich = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; };
/* Một mảng mực có phải hình vuông đặc không? Trả về bốn đỉnh hoặc null */
function vuong(bien, n) {
  const hull = baoLoi(bien); if (hull.length < 4) return null;
  const A = dienTich(hull); if (n / A < 0.7) return null;
  let tot = null;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i], b = hull[(i + 1) % hull.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue;
    const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const q of hull) { const s = q[0] * ux + q[1] * uy, t = -q[0] * uy + q[1] * ux; if (s < a0) a0 = s; if (s > a1) a1 = s; if (t < b0) b0 = t; if (t > b1) b1 = t; }
    const S = (a1 - a0) * (b1 - b0); if (!tot || S < tot.S) tot = { S, ux, uy, w: a1 - a0, h: b1 - b0 };
  }
  if (!tot || Math.min(tot.w, tot.h) / Math.max(tot.w, tot.h) < 0.6 || A / tot.S < 0.8) return null;
  const { ux, uy } = tot, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => {
    let m = null, v = -1e9; for (const z of hull) { const k = s * (z[0] * ux + z[1] * uy) / tot.w + t * (-z[0] * uy + z[1] * ux) / tot.h; if (k > v) { v = k; m = z; } } return m; });
  return dienTich(q) / A < 0.82 ? null : q;
}
function timVuong(im, g, w, h) {
  const L = nguongVung(g, w, h), S = w * h, amin = S * 2e-4, amax = S * 0.01, hang = new Int32Array(S), ra = [], d = im.data;
  for (let s = 0; s < S; s++) {
    if (L[s] !== 1) continue;
    let c = 0, n = 1, x0 = w, x1 = 0, y0 = h, y1 = 0; hang[0] = s; L[s] = 2;
    while (c < n) {
      const p = hang[c++], y = (p / w) | 0, x = p - y * w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let j = y ? -1 : 0; j <= (y < h - 1 ? 1 : 0); j++) for (let i = x ? -1 : 0; i <= (x < w - 1 ? 1 : 0); i++) { const q = p + j * w + i; if (L[q] === 1) { L[q] = 2; hang[n++] = q; } }
    }
    if (n < amin * 0.75 || n > amax || (x1 - x0 + 1) * (y1 - y0 + 1) > 3 * n) continue;
    const tr = new Int32Array(y1 - y0 + 1).fill(1e9), ph = new Int32Array(y1 - y0 + 1).fill(-1);
    for (let k = 0; k < n; k++) { const y = (hang[k] / w) | 0, x = hang[k] - y * w; if (x < tr[y - y0]) tr[y - y0] = x; if (x > ph[y - y0]) ph[y - y0] = x; }
    const bien = []; for (let k = 0; k < tr.length; k++) { bien.push([tr[k] - .5, k + y0 - .5], [tr[k] - .5, k + y0 + .5], [ph[k] + .5, k + y0 - .5], [ph[k] + .5, k + y0 + .5]); }
    const q = vuong(bien, n); if (!q) continue;
    const H = chieu([[0, 0], [40, 0], [40, 40], [0, 40]], q); if (!H) continue;
    const vien = [], giua = [];
    for (let x = 6; x < 34; x += 2) for (const y of [5, 7, 32, 34]) vien.push(mau(g, w, h, H, x, y));
    for (let y = 17; y < 23; y++) for (let x = 17; x < 23; x++) giua.push(mau(g, w, h, H, x + .5, y + .5));
    const tam = [(H[0] * 20 + H[1] * 20 + H[2]) / (H[6] * 20 + H[7] * 20 + 1), (H[3] * 20 + H[4] * 20 + H[5]) / (H[6] * 20 + H[7] * 20 + 1)];
    /* bỏ qua dấu son đỏ */
    let r = 0, gb = 0; for (let k = 0; k < n; k += 7) { const o = hang[k] * 4; r += d[o]; gb += d[o + 1] + d[o + 2]; }
    const m = Math.ceil(n / 7); if (r / m > 1.6 * (gb / m + 16) / 2) continue;
    ra.push({ m: tam, a: dienTich(q), lo: phanVi(giua, .5) - phanVi(vien, .5) > 45 });
  }
  return ra;
}
/* Độ khớp với bốn ô góc: lòng ô phải đen, vành quanh ô phải trắng. Lấy góc kém nhất. */
function khopGoc(g, w, h, H) {
  let kem = 1e9;
  for (const [cx, cy] of GOC) {
    const ngoai = [], trong = [];
    for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) { const m = Math.max(Math.abs(i), Math.abs(j)); if (m >= 11) ngoai.push(mau(g, w, h, H, cx + i / 3, cy + j / 3)); else if (m >= 5 && m <= 7) trong.push(mau(g, w, h, H, cx + i / 3, cy + j / 3)); }
    kem = Math.min(kem, phanVi(ngoai, .25) - phanVi(trong, .75)); if (kem <= 25) return kem;
  }
  return kem;
}
/* Tỷ lệ vòng tròn in sẵn có nét tối hơn nền giấy ngay ngoài nó. Nhận nhầm một ô góc thì các vòng lệch hết. */
function khopVong(g, w, h, H) {
  const t = [1, 2, 1], lay = (x, y) => { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += t[i] * t[j] * mau(g, w, h, H, x + (i - 1) / 4, y + (j - 1) / 4); return s / 16; };
  let dat = 0, tong = 0;
  for (const [y, ds] of Object.values(HANG)) for (const [, x] of ds) {
    const hieu = [], ngoai = [];
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, c = Math.cos(a), s = Math.sin(a), n = lay(x + (R + .85) * c, y + (R + .85) * s); hieu.push(n - lay(x + R * c, y + R * s)); ngoai.push(n); }
    tong++; if (phanVi(hieu, .5) / Math.max(20, phanVi(ngoai, .5)) > .03) dat++;
  }
  return dat / tong;
}
/* Tìm bốn ô góc. Trả về { H, goc, vong } hoặc null. */
function tim(im, g) {
  const w = im.width, h = im.height; g = g || xam(im);
  const u = timVuong(im, g, w, h), lo = u.filter(x => x.lo), dac = u.filter(x => !x.lo); let tot = null;
  for (const l of lo.slice(0, 12)) {
    const D = dac.filter(d => d.a / l.a > .4 && d.a / l.a < 2.5).sort((a, b) => Math.abs(Math.log(a.a / l.a)) - Math.abs(Math.log(b.a / l.a))).slice(0, 24);
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) for (let k = j + 1; k < D.length; k++) {
      let p = [l.m, D[i].m, D[j].m, D[k].m]; const cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4, cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
      p.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
      const z = p.indexOf(l.m); p = [0, 1, 2, 3].map(t => p[(t + z + 2) % 4]);                         // ô có lỗ đứng thứ ba
      if (p.some((a, t) => { const b = p[(t + 1) % 4], c = p[(t + 2) % 4]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) <= 0; })) continue;
      const dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), ngang = (dd(p[0], p[1]) + dd(p[2], p[3])) / (dd(p[3], p[0]) + dd(p[1], p[2]));
      if (ngang < 1 || ngang > 2.3) continue;
      const canh = Math.sqrt(l.a) / dd(p[2], p[3]); if (canh < .02 || canh > .08) continue;              // ô góc 6 mm trên cạnh dài 146 mm
      const H = chieu(GOC, p); if (!H) continue;
      const d = khopGoc(g, w, h, H); if (d <= 25) continue;
      const v = khopVong(g, w, h, H); if (!tot || v > tot.vong || (v === tot.vong && d > tot.d)) tot = { H, goc: p, vong: v, d };
    }
  }
  return tot && tot.vong >= NGUONG_VONG ? tot : null;
}
/* Số bài trong sổ: so vùng mã vuông với 21 mã đã biết, xê dịch nhẹ để bù giấy cong */
function docMa(g, w, h, H) {
  let tot = { so: -1, r: -1 }, nhi = -1;
  const diem = new Float32Array(21).fill(-1);
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const v = new Float32Array(441), m = 14 / 21; let tb = 0;
    for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) { const x = 143.65 + (i + .5) * m + dx * .15, y = 73 + (j + .5) * m + dy * .15; tb += v[j * 21 + i] = (2 * mau(g, w, h, H, x, y) + mau(g, w, h, H, x - .15, y) + mau(g, w, h, H, x + .15, y) + mau(g, w, h, H, x, y - .15) + mau(g, w, h, H, x, y + .15)) / 6; }
    tb /= 441; let vv = 0; for (let k = 0; k < 441; k++) { v[k] = tb - v[k]; vv += v[k] * v[k]; }
    if (vv < 1) continue;
    for (let n = 0; n < 21; n++) { const b = MA_O[n]; let s1 = 0, c = 0; for (let k = 0; k < 441; k++) if (b[k]) { s1++; c += v[k]; } const r = c / Math.sqrt(vv * s1 * (1 - s1 / 441)); if (r > diem[n]) diem[n] = r; }
  }
  diem.forEach((r, n) => { if (r > tot.r) { nhi = tot.r; tot = { so: n, r }; } else if (r > nhi) nhi = r; });
  return { so: tot.r > .6 && tot.r - nhi > .12 ? tot.so : null, r: tot.r, nhi };
}
function docHang(g, w, h, H, y, ds) {
  return ds.map(([gia, x]) => {
    const trong = [], ngoai = [];
    for (let j = -30; j <= 30; j++) for (let i = -30; i <= 30; i++) { const q = Math.hypot(i, j) / 8 / R; if (q < .72) { if (!((i + j) & 1)) trong.push(mau(g, w, h, H, x + i / 8, y + j / 8)); } else if (q > 1.18 && q < 1.36) ngoai.push(mau(g, w, h, H, x + i / 8, y + j / 8)); }
    const nen = phanVi(ngoai, .77); return [gia, trong.filter(v => v < nen * .72).length / trong.length];
  });
}
/* Một dòng chỉ được tô một ô. Đúng một ô đậm và không ô nào lưng chừng thì lấy; còn lại thì hỏi. */
function mot(ds) {
  const dam = ds.filter(x => x[1] > .5), mo = ds.filter(x => x[1] > .22 && x[1] <= .5);
  if (dam.length === 1 && !mo.length) return { v: dam[0][0] };
  return !dam.length && !mo.length ? { v: "trong" } : { v: "hoi", nghi: dam.concat(mo).map(x => x[0]) };
}
/* Đọc cả trang. Kết quả: t1, t2, that (điểm), chac, dua: số, "trong" (chưa tô) hoặc "hoi"; on: danh sách; nghi: các ô máy phân vân. */
function doc(im) {
  const w = im.width, h = im.height, g = xam(im), t = tim(im, g);
  if (!t) { let s = 0, n = 0; for (let i = 0; i < g.length; i += 97) { s += g[i]; n++; } return { loi: s / n < 55 ? "toi" : "goc" }; }
  const kq = {}, ra = { nghi: {} };
  for (const [k, [y, ds]] of Object.entries(HANG)) kq[k] = docHang(g, w, h, t.H, y, ds);
  for (const k of ["t1", "t2", "that"]) {
    const a = mot(kq[k + "_nguyen"]), b = mot(kq[k + "_le"]);
    ra[k] = a.v === "trong" && b.v === "trong" ? "trong" : typeof a.v === "number" && typeof b.v === "number" && a.v + b.v <= 10 ? a.v + b.v : "hoi";
    if (ra[k] === "hoi") ra.nghi[k] = { nguyen: typeof a.v === "number" ? [a.v] : a.nghi || [], le: typeof b.v === "number" ? [b.v] : b.nghi || [] };
  }
  for (const k of ["chac", "dua"]) { const a = mot(kq[k]); ra[k] = a.v; if (a.v === "hoi") ra.nghi[k] = a.nghi; }
  ra.on = kq.on.filter(x => x[1] > .5).map(x => x[0]); const mo = kq.on.filter(x => x[1] > .22 && x[1] <= .5).map(x => x[0]); if (mo.length) ra.nghi.on = mo;
  const m = docMa(g, w, h, t.H); ra.trang = m.so; ra.maKhop = m.r; ra.goc = t.goc; ra.vong = t.vong;
  return ra;
}
const API = { doc, tim, GOC, HANG };
if (typeof module !== "undefined" && module.exports) module.exports = API; else window.SBM_DOC = API;
})();
