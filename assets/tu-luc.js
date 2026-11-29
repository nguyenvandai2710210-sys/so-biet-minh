/* Nhóm Tự lực: ngọn lửa, thú cưng tập trung, đồng hồ cà chua, bầu trời ước mơ, ví xu. */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, s, frag, num, clamp, dm, dmy, todayKey, keyOf, parseKey, isKey, newId, msg, toast, armed, mmss, str, int, arr, pad, ttntLabel, hhmm } = B;

/* ================= NGỌN LỬA ================= */
const TIERS = [
  { n: 0, ten: "Chưa nhóm lửa", c: ["#8e8e93", "#c7c7cc", "#e5e5ea"] },
  { n: 3, ten: "Lửa vàng", c: ["#ff9f0a", "#ffd60a", "#fff4b8"] },
  { n: 10, ten: "Lửa cam", c: ["#ff5e00", "#ff9f0a", "#ffd60a"] },
  { n: 30, ten: "Lửa đỏ", c: ["#c3001a", "#ff3b30", "#ffa260"] },
  { n: 100, ten: "Lửa tím", c: ["#6e2bd9", "#bf5af2", "#f3c6ff"] },
  { n: 365, ten: "Lửa xanh", c: ["#0040dd", "#0a84ff", "#a6e6ff"] }
];
B.TIERS = TIERS;
B.tierOf = n => TIERS.filter(t => n >= t.n).pop();
B.streakInfo = (ngay, goal) => {
  const ok = k => typeof ngay[k] === "number" && ngay[k] <= goal, t = todayKey();
  let cur = 0;
  if (!(t in ngay) || ok(t)) { const d = new Date(); if (!ok(t)) d.setDate(d.getDate() - 1); while (ok(keyOf(d))) { cur++; d.setDate(d.getDate() - 1); } }
  let best = 0, run = 0, prev = null;
  for (const k of Object.keys(ngay).filter(ok).sort()) { run = prev && Math.round((parseKey(k) - parseKey(prev)) / 864e5) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  return { cur, best: Math.max(best, cur), days: Object.keys(ngay).length };
};
const flameMini = c => { const g = s("svg", { viewBox: "0 0 200 240", "aria-hidden": "true" }); g.append(s("path", { d: "M100 14c8 34 34 56 50 80 14 21 22 40 22 62 0 42-32 74-72 74s-72-32-72-74c0-28 13-50 29-66 3 17 11 28 22 32-3-40 7-76 21-108z", fill: c[1] }), s("path", { d: "M100 106c5 20 19 32 28 46 7 11 11 21 11 31 0 24-17 41-39 41s-39-17-39-41c0-15 7-27 17-36 2 10 6 16 12 18-2-24 2-43 10-59z", fill: c[2] })); return g; };
B.flameMini = flameMini;
function renderStreak() {
  const nc = B.data.nc, st = B.streakInfo(nc.ngay, nc.mucTieu), tier = B.tierOf(st.cur), next = TIERS.find(t => t.n > st.cur);
  const box = $("flameBox");
  box.style.setProperty("--f1", tier.c[0]); box.style.setProperty("--f2", tier.c[1]); box.style.setProperty("--f3", tier.c[2]);
  // trạng thái ngọn lửa: đang cháy (đã thắp hôm nay), yếu dần (chưa thắp hôm nay), đã tắt, chưa nhóm
  const tk0 = todayKey(), todayOk = typeof nc.ngay[tk0] === "number" && nc.ngay[tk0] <= nc.mucTieu;
  const state = st.cur > 0 ? (todayOk ? "burn" : "risk") : (st.days ? "out" : "none");
  let prev = ""; try { prev = localStorage.getItem("sbm-lua") || ""; localStorage.setItem("sbm-lua", state); } catch (e) {}
  const stage = $("fStage");
  stage.classList.remove("burn", "risk", "out", "none", "ignite", "dying");
  stage.classList.add(state);
  if (!B.reduced && (state === "burn" || state === "risk") && (prev === "out" || prev === "none" || renderStreak.lastState === "out" || renderStreak.lastState === "none")) { void stage.offsetWidth; stage.classList.add("ignite"); }
  if (!B.reduced && state === "out" && (prev === "burn" || prev === "risk" || renderStreak.lastState === "burn" || renderStreak.lastState === "risk")) { void stage.offsetWidth; stage.classList.add("dying"); }
  renderStreak.lastState = state;
  // lửa lớn dần theo số ngày; nếu chưa thắp hôm nay thì nhỏ dần theo giờ trong ngày
  const hr = new Date().getHours() + new Date().getMinutes() / 60;
  const size = state === "burn" ? .78 + .22 * Math.min(1, st.cur / 14) : state === "risk" ? Math.max(.42, (.72 + .2 * Math.min(1, st.cur / 14)) * (1 - .45 * hr / 24)) : state === "out" ? .16 : .7;
  stage.style.setProperty("--fs", size.toFixed(3));
  if (st.cur > 0 && st.cur < 3) { box.style.setProperty("--f1", "#ff8a00"); box.style.setProperty("--f2", "#ffc233"); box.style.setProperty("--f3", "#fff1b8"); }
  box.classList.toggle("lit", st.cur > 0);
  const hintEl = $("fRisk") || (() => { const e = h("p", { id: "fRisk", class: "frisk" }); $("fName").after(e); return e; })();
  hintEl.textContent = state === "risk" ? "Ngọn lửa đang nhỏ dần. Ghi lại hôm nay để giữ lửa cháy!" : state === "out" ? "Ngọn lửa đã tắt. Thắp lại từ hôm nay nhé." : state === "burn" ? "Lửa đang cháy rực. Hẹn bạn ngày mai!" : "Ghi ngày đầu tiên để nhóm lửa.";
  hintEl.dataset.s = state;
  $("fNum").textContent = st.cur; $("fName").textContent = tier.ten + (st.cur ? " · " + st.cur + " ngày liên tiếp" : "");
  const bar = $("fBar");
  if (next) { bar.style.width = (100 * (st.cur - tier.n) / (next.n - tier.n)) + "%"; bar.style.setProperty("--n1", next.c[0]); bar.style.setProperty("--n2", next.c[1]); $("fNext").textContent = "Còn " + (next.n - st.cur) + " ngày nữa để có " + next.ten.toLowerCase(); }
  else { bar.style.width = "100%"; $("fNext").textContent = "Bạn đã đạt ngọn lửa cao nhất. Tuyệt vời!"; }
  $("sBest").textContent = st.best; $("sDays").textContent = st.days;
  const g = $("g" + nc.mucTieu); if (g && !g.checked) g.checked = true;
  const ul = $("tiers"); ul.replaceChildren();
  for (const t of TIERS.slice(1)) ul.append(h("li", { class: st.best >= t.n ? "got" : "", title: t.n + " ngày liên tiếp" }, flameMini(t.c), t.ten + " · " + t.n));
  const cal = $("cal"); cal.replaceChildren();
  for (const w of ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]) cal.append(h("span", { class: "wd", text: w }));
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const start = new Date(today); start.setDate(start.getDate() - ((today.getDay() + 6) % 7) - 28);
  const tk = todayKey();
  for (let i = 0; i < 35; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = keyOf(d), v = nc.ngay[k], future = k > tk;
    const b = h("button", { type: "button", text: String(d.getDate()), disabled: future || null, class: k === tk ? "today" : "" });
    if (typeof v === "number") {
      if (v <= nc.mucTieu) { b.classList.add("met"); b.style.background = `color-mix(in srgb, var(--good) ${Math.round(55 + (1 - v / 100) * 45)}%, var(--field))`; }
      else { b.classList.add("miss"); b.style.background = "color-mix(in srgb, var(--over) 22%, var(--field))"; }
      b.setAttribute("aria-label", dm(k) + ": dùng TTNT " + v + "%"); b.title = dm(k) + " · dùng " + v + "%";
    } else b.setAttribute("aria-label", dm(k) + ": chưa ghi");
    if (!future) b.addEventListener("click", () => { $("dNgay").value = k; B.setRange("d", typeof v === "number" ? v : 0); $("dTtnt").focus(); });
    cal.append(b);
  }
}
$("dTtnt").addEventListener("input", e => B.setRange("d", +e.target.value));
$("dNgay").value = todayKey(); $("dNgay").max = todayKey();
document.querySelectorAll('input[name="muctieu"]').forEach(r => r.addEventListener("change", () => { B.data.nc.mucTieu = +r.value; B.save("nc"); }));
$("fDay").addEventListener("submit", e => {
  e.preventDefault();
  const nc = B.data.nc, k = $("dNgay").value || todayKey();
  if (!isKey(k) || k > todayKey()) return msg("dMsg", "Chỉ ghi được cho hôm nay hoặc những ngày đã qua.", "err");
  const before = B.streakInfo(nc.ngay, nc.mucTieu).cur, v = +$("dTtnt").value; nc.ngay[k] = v;
  const keys = Object.keys(nc.ngay).sort(); while (keys.length > 400) delete nc.ngay[keys.shift()];
  B.save("nc");
  const st = B.streakInfo(nc.ngay, nc.mucTieu);
  msg("dMsg", v <= nc.mucTieu ? "Đã lưu ngày " + dm(k) + ". Chuỗi hiện tại: " + st.cur + " ngày." : "Đã lưu ngày " + dm(k) + ". Ngày này vượt mục tiêu " + nc.mucTieu + "%, ngày mai mình thử lại nhé.", v <= nc.mucTieu ? "ok" : "");
  const up = TIERS.find(t => t.n > before && t.n <= st.cur); if (up && up.n) toast("Chúc mừng! Ngọn lửa của bạn đã chuyển sang " + up.ten.toLowerCase() + ": " + st.cur + " ngày tự lực liên tiếp.");
});
B.view("chuoi-ngay", { show: renderStreak });

/* ================= THÚ CƯNG ================= */
const SPECIES = {
  cho: { ten: "Chó tam thể", base: "#fffaf3", belly: "#ffffff", a: "#2b2b2e", b: "#c8773a", inner: "#ffd9cf", nose: "#2b2b2e", egg: "#fff3e6", spot: "#c8773a" },
  meo: { ten: "Mèo xám vằn", base: "#9ea3ab", belly: "#c6c9cf", a: "#5c616a", b: "#9ea3ab", inner: "#7a7f88", nose: "#4d5158", egg: "#e3e5e8", spot: "#8a8f98", blush: "none", tongue: "#6b7079" },
  tho: { ten: "Thỏ hồng phấn", base: "#f8c6d6", belly: "#fde5ee", a: "#f39ab6", b: "#ffffff", inner: "#f39ab6", nose: "#e86a92", egg: "#ffe4ee", spot: "#f39ab6" },
  cao: { ten: "Cáo cam nâu", base: "#e2793a", belly: "#fff7ee", a: "#6b3a1f", b: "#b7562a", inner: "#fff7ee", nose: "#2b2b2e", egg: "#ffe3cf", spot: "#e2793a" },
  gautruc: { ten: "Gấu trúc", base: "#fafafa", belly: "#ffffff", a: "#2a2a2e", b: "#2a2a2e", inner: "#4a4a4e", nose: "#2a2a2e", egg: "#f4f4f4", spot: "#2a2a2e" }
};
B.SPECIES = SPECIES;
const STAGES = [["Trong trứng", 0], ["Nở ra", .07], ["Ăn bữa đầu", .15], ["Đi ngủ", .24], ["Lớn lên", .34], ["Vui đùa", .45], ["Ăn bữa hai", .55], ["Trưởng thành", .65], ["Có bạn đời", .76], ["Có con", .88], ["Rơi xu", 1]];
const DARK = "#1d1d1f";
function acc(g, id) {
  if (id === "no") g.append(s("path", { d: "M14 -112l14 -8v16zM42 -112l-14 -8v16z", fill: "#ff5fa2", transform: "translate(-6 4)" }), s("circle", { cx: 22, cy: -108, r: 4, fill: "#ff2d78" }));
  if (id === "mu") g.append(s("path", { d: "M-14 -110L2 -150L18 -110Z", fill: "#5e5ce6" }), s("path", { d: "M-8 -122l18 -6M-4 -134l14 -5", stroke: "#ffd60a", "stroke-width": 3 }), s("circle", { cx: 2, cy: -151, r: 5, fill: "#ff375f" }));
  if (id === "kinh") g.append(s("circle", { cx: -13, cy: -80, r: 9, fill: "rgba(255,255,255,.25)", stroke: DARK, "stroke-width": 2.5 }), s("circle", { cx: 13, cy: -80, r: 9, fill: "rgba(255,255,255,.25)", stroke: DARK, "stroke-width": 2.5 }), s("path", { d: "M-4 -80h8", stroke: DARK, "stroke-width": 2.5 }));
  if (id === "khan") g.append(s("path", { d: "M-26 -50q26 12 52 0v9q-26 12 -52 0z", fill: "#e0281c" }), s("path", { d: "M12 -44l8 22l-12 -4z", fill: "#c4161c" }));
  if (id === "hoa") { const f = s("g", { transform: "translate(-25 -108)" }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; f.append(s("circle", { cx: (Math.cos(a) * 6).toFixed(2), cy: (Math.sin(a) * 6).toFixed(2), r: 5, fill: "#ff9ec4" })); } f.append(s("circle", { r: 3.6, fill: "#ffd60a" })); g.append(f); }
  if (id === "mulen") g.append(s("path", { d: "M-35 -92q0 -42 35 -42q35 0 35 42z", fill: "#0a84ff" }), s("path", { d: "M-20 -128q4 16 2 32M0 -134v38M20 -128q-4 16 -2 32", stroke: "#3a9bff", "stroke-width": 3, fill: "none" }), s("rect", { x: -38, y: -99, width: 76, height: 12, rx: 6, fill: "#64d2ff" }), s("circle", { cx: 0, cy: -136, r: 8, fill: "#ffffff", stroke: "#64d2ff", "stroke-width": 2 }));
  if (id === "tainghe") g.append(s("path", { d: "M-37 -84q0 -50 37 -50q37 0 37 50", stroke: "#2c2c2e", "stroke-width": 5, fill: "none", "stroke-linecap": "round" }), s("rect", { x: -46, y: -95, width: 15, height: 26, rx: 7, fill: "#ff375f" }), s("rect", { x: 31, y: -95, width: 15, height: 26, rx: 7, fill: "#ff375f" }));
  if (id === "noco") g.append(s("path", { d: "M0 -46l-17 -10v20zM0 -46l17 -10v20z", fill: "#5e5ce6", "stroke-linejoin": "round" }), s("circle", { cx: 0, cy: -46, r: 4.5, fill: "#3634a3" }));
  if (id === "kinhram") g.append(s("rect", { x: -25, y: -88, width: 21, height: 14, rx: 6, fill: "#1d1d1f" }), s("rect", { x: 4, y: -88, width: 21, height: 14, rx: 6, fill: "#1d1d1f" }), s("path", { d: "M-4 -83h8", stroke: "#1d1d1f", "stroke-width": 3 }), s("path", { d: "M-21 -85l5 0M8 -85l5 0", stroke: "#8e8e93", "stroke-width": 2, "stroke-linecap": "round" }));
  if (id === "mutotnghiep") g.append(s("path", { d: "M-21 -112v12q21 10 42 0v-12z", fill: "#2c2c2e" }), s("path", { d: "M-36 -114l36 -15l36 15l-36 15z", fill: "#1d1d1f" }), s("path", { d: "M0 -114L27 -108v18", stroke: "#ffd60a", "stroke-width": 2.5, fill: "none" }), s("circle", { cx: 27, cy: -88, r: 3.5, fill: "#ffd60a" }));
  if (id === "huyhieu") g.append(s("path", { d: "M15 -40l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z", fill: "#ffd60a", stroke: "#d99a00", "stroke-width": 1.5, "stroke-linejoin": "round" }));
  if (id === "vongco") g.append(s("path", { d: "M-26 -50q26 11 52 0", stroke: "#ff375f", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }), s("circle", { cx: 0, cy: -41, r: 5.5, fill: "#ffcc00", stroke: "#d99a00", "stroke-width": 1.5 }), s("path", { d: "M-2.5 -40h5", stroke: "#a87400", "stroke-width": 1.5 }));
  if (id === "sach") g.append(s("path", { d: "M0 -14q-11 -7 -23 -4v-20q12 -3 23 4z", fill: "#ffffff", stroke: "#5e5ce6", "stroke-width": 2.5, "stroke-linejoin": "round" }), s("path", { d: "M0 -14q11 -7 23 -4v-20q-12 -3 -23 4z", fill: "#f2f2ff", stroke: "#5e5ce6", "stroke-width": 2.5, "stroke-linejoin": "round" }), s("path", { d: "M-18 -30q7 -1 13 2M-18 -24q7 -1 13 2M5 -28q6 -3 13 -2M5 -22q6 -3 13 -2", stroke: "#a9a8ff", "stroke-width": 1.5, fill: "none" }));
  if (id === "butchi") { const pc = s("g", { transform: "translate(30 -110) rotate(38)" }); pc.append(s("rect", { x: -3.5, y: -24, width: 7, height: 30, rx: 1.5, fill: "#ffcc00" }), s("path", { d: "M-3.5 6l3.5 8l3.5 -8z", fill: "#f4c28a" }), s("path", { d: "M-1.2 11.2l1.2 2.8l1.2 -2.8z", fill: "#2c2c2e" }), s("rect", { x: -3.5, y: -29, width: 7, height: 5, rx: 2, fill: "#ff8fa3" })); g.append(pc); }
  if (id === "vuongmien") g.append(s("path", { d: "M-20 -108l4 -22l10 12l6 -18l6 18l10 -12l4 22z", fill: "#ffcc00", stroke: "#d99a00", "stroke-width": 2, "stroke-linejoin": "round" }), s("circle", { cx: 0, cy: -118, r: 3, fill: "#ff375f" }));
}
// Nét vẽ chung cho mọi thú cưng, học từ các bản phác thảo: viền mực ấm, mảnh, có vài chỗ ngắt nhẹ như vẽ tay;
// đầu tròn bầu bĩnh, mắt hạt đậu có đốm sáng, má hồng có ba vạch nhỏ, tay ôm trước bụng, bàn chân tròn.
const INK = "#3b3434", LW = 2.4;
const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = v => Math.round(v * (1 - k)).toString(16).padStart(2, "0"); return "#" + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
function petG(loai, face, accId) {
  const c = SPECIES[loai] || SPECIES.meo, g = s("g", { class: "pg pg-" + loai });
  const ink = (el, dash) => { el.setAttribute("stroke", INK); el.setAttribute("stroke-width", LW); el.setAttribute("stroke-linejoin", "round"); el.setAttribute("stroke-linecap", "round"); if (dash) { el.setAttribute("pathLength", "100"); el.setAttribute("stroke-dasharray", dash); } return el; };
  const P = (d, fill, dash) => ink(s("path", { d, fill: fill || "none" }), dash);
  const L = (d, w, col) => s("path", { d, fill: "none", stroke: col || INK, "stroke-width": w || LW, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const E = (cx, cy, rx, ry, fill, rot, extra) => s("ellipse", Object.assign({ cx, cy, rx, ry, fill }, rot ? { transform: `rotate(${rot} ${cx} ${cy})` } : {}, extra || {}));
  const BRK = "41 2.4 33 2 24"; // vài chỗ ngắt nhẹ trên đường viền lớn
  const dark = loai === "gautruc" ? c.a : null;
  // đuôi (vẫy nhẹ)
  const tail = s("g", { class: "tail" });
  if (loai === "meo") tail.append(P("M24 -14c18 2 30 -6 28 -24c-1 -10 -6 -18 -12 -22c-4 -2 -7 2 -4 5c5 5 7 12 6 18c-1 10 -9 15 -20 14z", c.base), L("M41 -37l7 -2M43 -27l7 0M40 -18l6 2", 2.6, c.a));
  if (loai === "cho") tail.append(P("M24 -24c8 -4 12 -12 10 -22c-1 -4 -6 -4 -6 0c0 7 -3 11 -8 14z", c.b));
  if (loai === "tho") tail.append(P("M24 -14c0 -8 12 -10 15 -3c3 7 -5 12 -11 9c-3 -1 -4 -3 -4 -6z", "#fff"));
  if (loai === "cao") tail.append(P("M20 -12c22 4 40 -8 38 -32c-1 -12 -8 -22 -16 -26c-4 -2 -6 2 -3 5c7 8 8 18 4 25c-5 9 -14 12 -24 12z", c.base), P("M39 -65c3 4 5 8 5 12c5 -1 10 -2 14 -1c-1 -6 -6 -14 -16 -18c-3 -1 -5 3 -3 7z", c.belly));
  if (loai === "gautruc") tail.append(P("M23 -16c2 -5 9 -5 10 0c1 5 -6 8 -10 4z", c.a));
  g.append(tail);
  // thân hình quả lê đang ngồi
  g.append(P("M-24 -50c-9 9 -11 26 -8 38c2 8 8 12 32 12s30 -4 32 -12c3 -12 1 -29 -8 -38z", c.base, BRK));
  g.append(E(0, -22, 15, 13, c.belly));
  if (loai === "cho") g.append(E(-14, -34, 9, 7, c.b, -10), E(15, -24, 7, 5, c.a, 10));
  if (loai === "meo") g.append(L("M-29 -32q6 2 10 -1M-30 -23q6 2 10 -1M29 -32q-6 2 -10 -1M30 -23q-6 2 -10 -1", 2.6, c.a));
  if (loai === "cao") g.append(P("M-11 -48c-3 12 -1 26 11 30c12 -4 14 -18 11 -30z", c.belly));
  if (loai === "gautruc") g.append(P("M-27 -46c8 6 46 6 54 0c-4 8 -8 12 -10 14c-11 4 -23 4 -34 0c-3 -3 -7 -7 -10 -14z", c.a));
  // tay nhỏ ôm trước bụng
  const armC = dark || (loai === "cao" ? c.base : c.base);
  g.append(P("M-21 -42c-6 6 -7 15 -3 19c3 3 8 2 9 -2c1 -5 -1 -11 -1 -16z", armC), P("M21 -42c6 6 7 15 3 19c-3 3 -8 2 -9 -2c-1 -5 1 -11 1 -16z", armC));
  if (loai === "cao") g.append(P("M-23 -28c-1 3 1 6 4 6c3 0 4 -2 4 -4c-2 -2 -5 -3 -8 -2z", c.a), P("M23 -28c1 3 -1 6 -4 6c-3 0 -4 -2 -4 -4c2 -2 5 -3 8 -2z", c.a));
  // bàn chân tròn, có vạch ngón
  const footC = dark || (loai === "cao" ? c.a : loai === "meo" ? c.belly : c.base);
  g.append(P("M-25 -2c0 -6 5 -9 11 -9s10 3 10 8c0 3 -2 4 -10 4s-11 -1 -11 -3z", footC), P("M25 -2c0 -6 -5 -9 -11 -9s-10 3 -10 8c0 3 2 4 10 4s11 -1 11 -3z", footC));
  g.append(L("M-17 -8v3M-12 -8v3M17 -8v3M12 -8v3", 1.6, loai === "gautruc" || loai === "cao" ? "#8e8e93" : INK));
  // tai
  if (loai === "cho") g.append(P("M-30 -104c-12 2 -16 16 -14 30c1 9 6 16 11 14c5 -2 6 -12 6 -20c0 -9 1 -18 -3 -24z", c.b), P("M30 -104c12 2 16 16 14 30c-1 9 -6 16 -11 14c-5 -2 -6 -12 -6 -20c0 -9 -1 -18 3 -24z", c.a));
  if (loai === "meo") g.append(P("M-33 -96c-4 -12 -3 -24 1 -30c8 2 16 8 20 14z", c.base), P("M33 -96c4 -12 3 -24 -1 -30c-8 2 -16 8 -20 14z", c.base), s("path", { d: "M-29 -100c-2 -8 -1 -15 1 -19c5 2 9 5 12 9z", fill: c.inner }), s("path", { d: "M29 -100c2 -8 1 -15 -1 -19c-5 2 -9 5 -12 9z", fill: c.inner }));
  if (loai === "tho") g.append(P("M-21 -108c-6 -16 -6 -36 -1 -44c5 -6 11 -2 12 6c2 12 0 26 -2 38z", c.base, "60 3 37"), P("M19 -110c4 -14 10 -30 18 -34c6 -2 9 4 6 10c-4 8 -10 18 -15 26z", c.base, "55 3 42"), s("path", { d: "M-18 -112c-3 -11 -3 -25 0 -31c3 -2 5 1 5 4c1 9 0 19 -1 27z", fill: c.inner }), s("path", { d: "M21 -114c3 -9 7 -19 12 -23c3 -1 4 2 3 4c-3 6 -8 13 -11 19z", fill: c.inner }));
  if (loai === "cao") g.append(P("M-35 -92c-4 -14 -4 -30 0 -38c10 4 20 12 25 20z", c.base), P("M35 -92c4 -14 4 -30 0 -38c-10 4 -20 12 -25 20z", c.base), s("path", { d: "M-35 -122c0 -3 0 -6 0 -8c3 1 6 3 8 5z", fill: c.a }), s("path", { d: "M35 -122c0 -3 0 -6 0 -8c-3 1 -6 3 -8 5z", fill: c.a }), s("path", { d: "M-31 -98c-2 -9 -2 -18 0 -23c6 3 11 7 14 11z", fill: c.inner }), s("path", { d: "M31 -98c2 -9 2 -18 0 -23c-6 3 -11 7 -14 11z", fill: c.inner }));
  if (loai === "gautruc") g.append(P("M-36 -98c-8 -4 -10 -14 -4 -19c5 -4 12 -2 15 3z", c.a), P("M36 -98c8 -4 10 -14 4 -19c-5 -4 -12 -2 -15 3z", c.a));
  // đầu tròn bầu bĩnh, má phúng phính
  g.append(P("M-37 -80c0 -22 16 -34 37 -34s37 12 37 34c0 20 -15 33 -37 33s-37 -13 -37 -33z", c.base, BRK));
  g.append(L("M-4 -111l1 -5M3 -111l-1 -5", 2, INK));
  g.append(E(-15, -100, 10, 4.5, "#fff", -18, { opacity: .32 }));
  if (loai === "cho") g.append(E(19, -93, 11, 8, c.a, 20));
  if (loai === "meo") g.append(L("M-7 -110v7M0 -111v8M7 -110v7", 2.8, c.a), L("M-37 -74h7M-36 -67h7M37 -74h-7M36 -67h-7", 2.2, c.a));
  if (loai === "cao") g.append(s("path", { d: "M-35 -72c12 -1 20 12 24 16c4 4 7 5 11 5s7 -1 11 -5c4 -4 12 -17 24 -16c-4 16 -18 25 -35 25s-31 -9 -35 -25z", fill: c.belly }));
  if (loai === "cho" || loai === "meo") g.append(E(0, -63, 12, 8, c.belly));
  if (loai === "tho") g.append(E(0, -64, 11, 7.5, c.belly));
  if (loai === "gautruc") g.append(E(-15, -77, 9, 11.5, c.a, 32), E(15, -77, 9, 11.5, c.a, -32));
  // mắt hạt đậu
  const eyeC = loai === "gautruc" ? "#fff" : INK;
  const eyes = fn => { fn(-13); fn(13); };
  if (face === "happy" || face === "eat") eyes(x => g.append(L(`M${x - 5} -75q5 -7 10 0`, 2.8, eyeC)));
  else if (face === "sleep") eyes(x => g.append(L(`M${x - 5} -77q5 5 10 0`, 2.6, eyeC)));
  else if (face === "dead") eyes(x => g.append(L(`M${x - 4} -81l8 8M${x + 4} -81l-8 8`, 2.6, eyeC)));
  else if (face === "hungry") eyes(x => g.append(E(x, -76, 4.4, 2.4, eyeC)));
  else if (loai === "gautruc") eyes(x => { const e = s("g", { class: "eye" }); e.append(E(x, -77, 4, 4.8, "#fff"), E(x + .4, -76.6, 2.7, 3.4, INK), s("circle", { cx: x + 1.2, cy: -78.4, r: 1.1, fill: "#fff" })); g.append(e); });
  else eyes(x => { const e = s("g", { class: "eye" }); e.append(E(x, -77, 4.2, 5.2, INK), s("circle", { cx: x + 1.4, cy: -79, r: 1.6, fill: "#fff" }), s("circle", { cx: x - 1.3, cy: -75, r: .8, fill: "#fff", opacity: .8 })); g.append(e); });
  if (face === "angry") g.append(L("M-20 -88l9 3M20 -88l-9 3", 2.6), L("M28 -102l5 -5m-1 7l7 -2", 2.6, "#ff3b30"));
  if (face === "hungry") g.append(s("path", { d: "M-19 -71q-3 6 0 8q3 -2 0 -8z", fill: "#64d2ff" }));
  // mũi và miệng
  if (loai === "cho") g.append(E(0, -67, 5.5, 4, INK), s("circle", { cx: -1.6, cy: -68.2, r: 1.2, fill: "#fff", opacity: .85 }));
  else g.append(s("path", { d: "M-3.6 -68.5q3.6 -1.8 7.2 0q-.8 3.2 -3.6 4.4q-2.8 -1.2 -3.6 -4.4z", fill: c.nose, stroke: INK, "stroke-width": 1.2, "stroke-linejoin": "round" }));
  if (face === "eat" || face === "happy") g.append(s("path", { d: "M-5 -61.5q5 8 10 0z", fill: INK }), E(0, -58.4, 3, 2.1, c.tongue || "#ff6b81"));
  else if (face === "angry" || face === "hungry" || face === "dead") g.append(L("M-4.5 -57q4.5 -3.5 9 0", 2));
  else g.append(L("M-6 -61.5q3 3.6 6 0q3 3.6 6 0", 2));
  if (face !== "dead" && c.blush !== "none") for (const x of [-24, 24]) g.append(E(x, -66, 6, 3.6, "#ffaabd", 0, { opacity: .7 }), L(`M${x - 3} -67.5l-1.4 3M${x} -67.5l-1.4 3M${x + 3} -67.5l-1.4 3`, 1.1, "#e0708a"));
  if (accId) acc(g, accId);
  return g;
}
function eggG(loai, crack) {
  const c = SPECIES[loai] || SPECIES.meo, g = s("g");
  g.append(s("path", { d: "M0 -88c-20 0 -34 26 -34 48c0 22 15 40 34 40s34 -18 34 -40c0 -22 -14 -48 -34 -48z", fill: c.egg, stroke: INK, "stroke-width": LW, "stroke-linejoin": "round", pathLength: 100, "stroke-dasharray": "44 2.4 30 2 24" }),
    s("ellipse", { cx: -10, cy: -60, rx: 7, ry: 5, fill: c.spot, opacity: .8 }), s("ellipse", { cx: 14, cy: -38, rx: 9, ry: 6, fill: c.spot, opacity: .8 }), s("ellipse", { cx: -8, cy: -22, rx: 5, ry: 4, fill: c.spot, opacity: .8 }), s("ellipse", { cx: -14, cy: -68, rx: 5, ry: 9, fill: "#fff", opacity: .55, transform: "rotate(-20 -14 -68)" }));
  if (crack) g.append(s("path", { d: "M-30 -52l10 6l8 -8l9 7l9 -8l9 6l11 -4", stroke: INK, "stroke-width": 2.2, fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" }));
  return g;
}
B.petSVG = (loai, face, accId, size) => { const v = s("svg", { viewBox: "-60 -160 120 165", class: size || "", "aria-hidden": "true" }); v.append(petG(loai, face || "normal", accId)); return v; };
B.eggSVG = loai => { const v = s("svg", { viewBox: "-60 -100 120 105", "aria-hidden": "true" }); v.append(eggG(loai)); return v; };
function place(svg, g, x, sc, flip, cls) {
  const outer = s("g", { transform: `translate(${x} 212) scale(${flip ? -sc : sc} ${sc})` });
  const inner = s("g", { class: cls || "", style: "transform-box:fill-box;transform-origin:50% 100%" }); inner.append(g); outer.append(inner); svg.append(outer); return outer;
}
function scene(st) {
  const svg = s("svg", { viewBox: "0 0 300 230", class: "pet", role: "img", "aria-label": "Thú cưng " + (st.ten || "") });
  svg.append(s("ellipse", { cx: 150, cy: 214, rx: 118, ry: 12, fill: "rgba(0,0,0,.08)" }));
  const L = st.loai, A = B.data.vi.deo, stage = st.stage, mood = st.mood, act = st.act;
  const face = mood === "dead" ? "dead" : mood === "angry" ? "angry" : mood === "hungry" ? "hungry" : act === "eat" ? "eat" : act === "play" ? "happy" : null;
  const bowl = x => { const g = s("g", { transform: `translate(${x} 212)` }); g.append(s("path", { d: "M-22 -14h44q-4 14 -22 14q-18 0 -22 -14z", fill: "#0a84ff" }), s("ellipse", { cx: 0, cy: -14, rx: 22, ry: 5, fill: "#64d2ff" })); if (mood !== "hungry") g.append(s("circle", { cx: -8, cy: -17, r: 4, fill: "#c8773a" }), s("circle", { cx: 2, cy: -18, r: 4, fill: "#d98a4a" }), s("circle", { cx: 10, cy: -16, r: 3.5, fill: "#c8773a" })); svg.append(g); };
  const zz = () => { const t = s("text", { x: 190, y: 70, class: "zz", style: "font-size:22px;font-weight:700;fill:#8e8e93" }, "z z"); svg.append(t); };
  if (mood === "dead") { place(svg, petG(L, "dead", A), 150, .95, false, ""); svg.append(s("ellipse", { cx: 150, cy: 52, rx: 24, ry: 6, fill: "none", stroke: "#ffd60a", "stroke-width": 4 })); svg.style.filter = "grayscale(.85)"; return svg; }
  if (stage === 0) { place(svg, eggG(L), 150, 1.25, false, "wiggle"); return svg; }
  if (stage === 1) { place(svg, petG(L, face || "happy", A), 150, .62, false, "hop"); const eg = s("g", { transform: "translate(150 212) scale(1.25)" }); eg.append(s("path", { d: "M-34 -40q0 40 34 40q34 0 34 -40l-11 4l-9 -6l-9 8l-9 -7l-9 6l-11 -5z", fill: SPECIES[L].egg })); svg.append(eg); return svg; }
  if (stage === 2) { bowl(210); place(svg, petG(L, face || "eat", A), 140, .62, false, "bob"); return svg; }
  if (stage === 3) { zz(); place(svg, petG(L, face || "sleep", A), 150, .66, false, "bob"); return svg; }
  if (stage === 4) { place(svg, petG(L, face, A), 150, .8, false, act === "play" ? "hop" : "bob"); return svg; }
  if (stage === 5) { const ball = s("g", { class: "hop", style: "transform-box:fill-box;transform-origin:50% 100%;animation-delay:.3s" }); ball.append(s("circle", { cx: 220, cy: 196, r: 14, fill: "#ff375f" }), s("path", { d: "M206 196h28", stroke: "#fff", "stroke-width": 4 })); svg.append(ball); place(svg, petG(L, face || "happy", A), 140, .84, false, "hop"); return svg; }
  if (stage === 6) { bowl(220); place(svg, petG(L, face || "eat", A), 140, .92, false, "bob"); return svg; }
  if (stage === 7) { place(svg, petG(L, face || "happy", A), 150, 1.02, false, act === "play" ? "hop" : "bob"); svg.append(s("path", { d: "M220 70l4 10 10 4-10 4-4 10-4-10-10-4 10-4z", fill: "#ffd60a" }), s("path", { d: "M80 90l3 7 7 3-7 3-3 7-3-7-7-3 7-3z", fill: "#ffd60a" })); return svg; }
  const heart = (x, y, sc) => { const g = s("g", { transform: `translate(${x} ${y}) scale(${sc})` }); const hh = s("path", { d: "M0 8C-10 0 -14 -6 -10 -11c3 -4 8 -3 10 1c2 -4 7 -5 10 -1c4 5 0 11 -10 19z", fill: "#ff2d55", class: "heart-pop", style: "transform-box:fill-box;transform-origin:center" }); g.append(hh); svg.append(g); };
  if (stage === 8) { heart(152, 70, 1.6); place(svg, petG(L, face || "happy", A), 105, .92, false, "bob"); const m = place(svg, petG(L, "happy", A === "no" ? "" : "no"), 198, .86, true, "bob"); m.style.filter = "brightness(1.06) saturate(1.15)"; return svg; }
  heart(150, 56, 1.2);
  place(svg, petG(L, face || "happy", A), 95, .9, false, "bob");
  const m = place(svg, petG(L, "happy", A === "no" ? "" : "no"), 208, .84, true, "bob"); m.style.filter = "brightness(1.06) saturate(1.15)";
  place(svg, petG(L, "happy", ""), 152, .46, false, "hop");
  return svg;
}
B.defData("thuCung", d => ({ gd: arr(d, "gd").map(x => x && SPECIES[x.loai] ? { id: str(x.id, 40) || newId(), loai: x.loai, ten: str(x.ten, 24), phut: int(x.phut, 0, 180, 0), ngay: isKey(x.ngay) ? x.ngay : todayKey(), ket: ["thanh", "chet", "bo"].includes(x.ket) ? x.ket : "thanh", xu: int(x.xu, 0, 99, 0) } : null).filter(Boolean).slice(-300) }));
const PKEY = "sbm-thu-cung";
let P = (() => { try { const o = JSON.parse(localStorage.getItem(PKEY)); return o && o.on ? o : { on: false }; } catch (e) { return { on: false }; } })();
const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) {} };
let wake = null;
const keepAwake = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible") wake = await navigator.wakeLock.request("screen"); } catch (e) { wake = null; } };
const releaseWake = () => { try { wake && wake.release(); } catch (e) {} wake = null; };
const focusSec = () => P.focusDone + (P.mode === "hoc" ? (Date.now() - P.start) / 1000 : 0);
const stageAt = f => { let i = 0; STAGES.forEach(([, a], k) => { if (f >= a) i = k; }); return Math.min(i, 9); };
let ui = null, pick = { loai: "meo" }, lastSceneKey = "";
function petInit(root) {
  root.append(frag(`<section class="band"><div class="in">
    <header class="sec-head reveal"><p class="kicker g">Thú cưng tập trung</p><h2>Ấp một quả trứng. Nuôi nó bằng thời gian tự học.</h2>
    <p class="lede">Chọn một bạn nhỏ, đặt tên và thời gian học. Thú cưng lớn dần theo phần trăm thời gian bạn tập trung, qua 11 giai đoạn từ <b>quả trứng</b> đến khi <b>có con và rơi xu</b>. Đến giờ nghỉ, bạn được cho bé ăn và chơi cùng. Nếu bạn rời trang, bé sẽ <b>giận dỗi</b>, rồi <b>đói lả</b>; rời quá <b>5 phút</b> bé sẽ không qua khỏi.</p></header>
    <div class="two even">
      <div class="card stack" data-r="setup">
        <h3>Chọn bạn đồng hành</h3>
        <div class="species" data-r="species"></div>
        <label>Đặt tên<input type="text" data-r="name" maxlength="24" placeholder="Ví dụ: Bông"></label>
        <div class="lab">Thời gian học<div class="rangeval"><b data-r="minV">30 phút</b><span data-r="coinHint"></span></div><input type="range" data-r="min" min="5" max="180" step="5" value="30" aria-label="Số phút học"></div>
        <div class="row">
          <label>Học mỗi lượt (phút)<input type="number" data-r="hoc" min="0" max="90" value="25"></label>
          <label>Nghỉ mỗi lần (phút)<input type="number" data-r="nghi" min="1" max="30" value="5"></label>
        </div>
        <p class="hint">Đặt “Học mỗi lượt” bằng 0 nếu không muốn nghỉ giữa chừng.</p>
        <button class="btn" type="button" data-r="go">Ấp trứng và bắt đầu</button>
        <p class="msg" data-r="sMsg"></p>
      </div>
      <div class="card stack" data-r="run" hidden>
        <div class="card-head" style="margin:0"><h3 data-r="title"></h3><span class="chip" data-r="stageName"></span></div>
        <div class="pet-stage" data-r="stage"><span class="lbl" data-r="lbl"></span><span class="mood" data-r="mood" hidden></span><div data-r="art" style="width:100%;display:grid;place-items:center"></div></div>
        <div class="track-stages" data-r="track"></div>
        <div class="timer" data-r="clock">00:00</div>
        <p class="hint" data-r="note" style="text-align:center"></p>
        <div class="pomo-btns" data-r="breakBtns" hidden><button class="btn sm" type="button" data-r="feed">Cho ăn</button><button class="btn sm" type="button" data-r="play">Chơi cùng</button><button class="btn-soft" type="button" data-r="resume">Học tiếp ngay</button></div>
        <div class="pomo-btns" data-r="runBtns"><button class="btn-soft" type="button" data-r="quit">Bỏ cuộc</button></div>
        <div class="pomo-btns" data-r="doneBtns" hidden><button class="btn" type="button" data-r="again">Ấp quả trứng mới</button></div>
      </div>
      <div class="card stack">
        <div class="card-head" style="margin:0"><h3>Gia đình thú cưng</h3><span class="hint" data-r="famSum"></span></div>
        <div class="family" data-r="family"></div>
        <div><h3 style="font-size:17px;margin-bottom:8px">Phụ kiện đang đeo</h3><div class="acc-row" data-r="accs"></div><p class="hint" style="margin-top:8px">Đổi thêm phụ kiện trong <a href="#vi-xu">Ví xu và quà</a>.</p></div>
      </div>
    </div></div></section>`));
  ui = {}; root.querySelectorAll("[data-r]").forEach(e => { ui[e.dataset.r] = e; });
  for (const k in SPECIES) {
    const b = h("button", { type: "button", "aria-pressed": String(k === pick.loai), "data-k": k }, B.petSVG(k, "happy"), h("span", { text: SPECIES[k].ten }));
    b.onclick = () => { pick.loai = k; ui.species.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k === k))); };
    ui.species.append(b);
  }
  const upd = () => { const m = +ui.min.value; ui.minV.textContent = m + " phút"; ui.coinHint.textContent = m > 60 ? "Nhận chắc chắn " + coinsFor(m, true) + " xu" : "Nhận ngẫu nhiên 1–" + Math.min(5, Math.max(1, Math.ceil(m / 12))) + " xu"; };
  ui.min.addEventListener("input", upd); upd();
  ui.go.onclick = () => {
    const ten = ui.name.value.trim() || ({ cho: "Mực", meo: "Mây", tho: "Bông", cao: "Lửa", gautruc: "Tròn" })[pick.loai];
    B.unlockAudio();
    P = { on: true, loai: pick.loai, ten, phut: +ui.min.value, hoc: int(+ui.hoc.value, 0, 90, 25), nghi: int(+ui.nghi.value, 1, 30, 5), start: Date.now(), focusDone: 0, mode: "hoc", nghiStart: 0, hiddenAt: null, mood: "", moodUntil: 0, act: "", actUntil: 0, nextBreak: 0, ket: "" };
    P.nextBreak = P.hoc ? P.hoc * 60 : Infinity;
    saveP(); keepAwake(); petShow(); toast("Quả trứng của " + ten + " đã được ấp. Hãy tập trung học nhé!");
  };
  ui.feed.onclick = () => { P.act = "eat"; P.actUntil = Date.now() + 4000; if (P.mood === "hungry") { P.mood = ""; } saveP(); petTick(true); };
  ui.play.onclick = () => { P.act = "play"; P.actUntil = Date.now() + 4000; if (P.mood === "angry") P.mood = ""; saveP(); petTick(true); };
  ui.resume.onclick = () => { P.mode = "hoc"; P.start = Date.now(); P.nextBreak = P.hoc ? P.focusDone + P.hoc * 60 : Infinity; saveP(); petTick(true); };
  let qt; ui.quit.onclick = () => { if (!ui.quit.dataset.a) { ui.quit.dataset.a = 1; ui.quit.textContent = "Bấm lần nữa, " + P.ten + " sẽ buồn và bỏ đi"; qt = setTimeout(() => { delete ui.quit.dataset.a; ui.quit.textContent = "Bỏ cuộc"; }, 3000); return; } clearTimeout(qt); delete ui.quit.dataset.a; ui.quit.textContent = "Bỏ cuộc"; endPet("bo"); };
  ui.again.onclick = () => { P = { on: false }; saveP(); petShow(); };
}
function coinsFor(m, sure) { return m > 60 ? 5 + Math.floor((m - 60) / 20) : (sure ? 0 : 1 + Math.floor(Math.random() * Math.min(5, Math.max(1, Math.ceil(m / 12))))); }
function endPet(ket) {
  if (!P.on || P.ket) return;
  P.ket = ket; P.mode = "xong";
  const xu = ket === "thanh" ? coinsFor(P.phut) : 0; P.xu = xu;
  B.data.thuCung.gd.push({ id: newId(), loai: P.loai, ten: P.ten, phut: ket === "thanh" ? P.phut : Math.floor(focusSec() / 60), ngay: todayKey(), ket, xu });
  B.save("thuCung"); releaseWake(); saveP();
  if (xu) { B.coins.add(xu, "Nuôi " + P.ten + " " + P.phut + " phút"); B.chime(); }
  petShow();
  if (ket === "thanh") { rainCoins(xu); toast(P.ten + " đã lớn, có gia đình và tặng bạn " + xu + " xu!"); }
  else if (ket === "chet") toast(P.ten + " đã không qua khỏi vì bạn rời đi quá 5 phút. Lần sau hãy ở lại cùng bé nhé.");
  else toast(P.ten + " buồn và bỏ đi rồi. Lần sau thử đặt thời gian ngắn hơn nhé.");
}
function rainCoins(n) {
  const st = ui.stage, rain = h("div", { class: "coin-rain" });
  for (let i = 0; i < Math.min(14, n * 2); i++) { const c = h("span", { class: "coin", text: "★", style: `left:${10 + Math.random() * 80}%;animation-delay:${(i * .12).toFixed(2)}s;--to:${st.clientHeight - 40}px` }); rain.append(c); }
  st.append(rain); setTimeout(() => rain.remove(), 4500);
}
function renderFamily() {
  if (!ui) return;
  const gd = B.data.thuCung.gd, ok = gd.filter(x => x.ket === "thanh");
  ui.famSum.textContent = ok.length + " bé đã trưởng thành · " + ok.reduce((a, x) => a + x.phut, 0) + " phút";
  ui.family.replaceChildren();
  if (!gd.length) ui.family.append(h("p", { class: "hint", style: "grid-column:1/-1", text: "Hoàn thành một lượt học để có thành viên đầu tiên trong gia đình." }));
  for (const x of gd.slice().reverse().slice(0, 40)) {
    const sv = x.ket === "thanh" ? B.petSVG(x.loai, "happy", "") : B.petSVG(x.loai, x.ket === "chet" ? "dead" : "sleep", "");
    if (x.ket !== "thanh") sv.style.filter = "grayscale(.9) opacity(.6)";
    ui.family.append(h("div", { class: "pc lift up", title: dmy(x.ngay) + " · " + x.phut + " phút" }, sv, h("b", { text: x.ten }), x.ket === "thanh" ? x.phut + " phút · +" + x.xu + " xu" : x.ket === "chet" ? "Đã mất" : "Đã bỏ đi"));
  }
  ui.accs.replaceChildren();
  const v = B.data.vi;
  if (!v.phuKien.length) ui.accs.append(h("span", { class: "hint", text: "Chưa có phụ kiện." }));
  for (const id of v.phuKien) { const q = ND.quaTang.find(x => x.id === id); if (!q) continue; const b = h("button", { type: "button", "aria-pressed": String(v.deo === id), text: q.ten }); b.onclick = () => { v.deo = v.deo === id ? "" : id; B.save("vi"); lastSceneKey = ""; petTick(true); renderFamily(); }; ui.accs.append(b); }
}
function petShow() {
  if (!ui) return;
  ui.setup.hidden = P.on; ui.run.hidden = !P.on;
  if (P.on) { ui.title.textContent = P.ten + " · " + SPECIES[P.loai].ten; lastSceneKey = ""; petTick(true); }
  renderFamily();
}
function petTick(force) {
  if (!P.on || P.mode === "xong") { if (force && ui && P.on) drawDone(); return; }
  const now = Date.now();
  if (P.mode === "nghi" && now - P.nghiStart >= P.nghi * 60000) { P.mode = "hoc"; P.start = now; P.nextBreak = P.hoc ? P.focusDone + P.hoc * 60 : Infinity; saveP(); B.chime(); toast("Hết giờ nghỉ. Cùng " + P.ten + " học tiếp nào!"); }
  let f = focusSec(); const total = P.phut * 60;
  if (P.mode === "hoc" && f >= P.nextBreak && f < total) { P.focusDone = f; P.mode = "nghi"; P.nghiStart = now; saveP(); B.chime(); toast("Giờ nghỉ " + P.nghi + " phút! Cho " + P.ten + " ăn hoặc chơi cùng bé nhé."); }
  if (f >= total) return endPet("thanh");
  if (!ui || B.state.view !== "thu-cung") return;
  if (P.act && now > P.actUntil) { P.act = ""; saveP(); }
  if (P.mood && P.moodUntil && now > P.moodUntil && P.mood === "angry") { P.mood = ""; saveP(); }
  const stage = stageAt(f / total);
  const key = [stage, P.mood, P.act, P.mode, B.data.vi.deo].join("|");
  if (force || key !== lastSceneKey) {
    lastSceneKey = key;
    ui.art.replaceChildren(scene({ loai: P.loai, ten: P.ten, stage, mood: P.mood, act: P.act }));
    ui.stage.classList.toggle("night", stage === 3);
    ui.stageName.textContent = (stage + 1) + "/11 · " + STAGES[stage][0];
    const md = ui.mood; md.hidden = !P.mood;
    if (P.mood === "angry") { md.textContent = "Đang giận dỗi"; md.style.cssText = "background:#ffe1dc;color:#b3261e"; }
    if (P.mood === "hungry") { md.textContent = "Đói lả, cần cho ăn"; md.style.cssText = "background:#dcefff;color:#0a5ea8"; }
    ui.track.replaceChildren(); for (let i = 0; i < 10; i++) ui.track.append(h("i", { class: i < stage ? "done" : i === stage ? "cur" : "" }));
  }
  const cur = ui.track.querySelector(".cur"); if (cur) { const a = STAGES[stage][1], b2 = STAGES[stage + 1][1]; cur.style.setProperty("--p", clamp(100 * (f / total - a) / (b2 - a), 0, 100) + "%"); }
  const brk = P.mode === "nghi";
  ui.lbl.textContent = brk ? "Giờ nghỉ" : "Đang tập trung";
  ui.breakBtns.hidden = !brk; ui.runBtns.hidden = false; ui.doneBtns.hidden = true;
  if (brk) { ui.clock.textContent = mmss(P.nghi * 60 - (now - P.nghiStart) / 1000); ui.note.textContent = "Còn " + mmss(total - f) + " thời gian học. Nghỉ ngơi, uống nước, rồi quay lại nhé."; }
  else { ui.clock.textContent = mmss(total - f); const nx = STAGES[stage + 1]; ui.note.textContent = "Còn " + mmss(nx[1] * total - f) + " nữa đến giai đoạn “" + nx[0] + "”." + (P.hoc && P.nextBreak < total ? " Nghỉ sau " + mmss(P.nextBreak - f) + "." : ""); }
}
function drawDone() {
  ui.setup.hidden = true; ui.run.hidden = false;
  ui.title.textContent = P.ten + " · " + SPECIES[P.loai].ten;
  const ok = P.ket === "thanh";
  ui.art.replaceChildren(scene({ loai: P.loai, ten: P.ten, stage: ok ? 9 : 4, mood: P.ket === "chet" ? "dead" : P.ket === "bo" ? "hungry" : "", act: "" }));
  ui.stage.classList.remove("night");
  ui.stageName.textContent = ok ? "11/11 · Rơi xu" : P.ket === "chet" ? "Đã mất" : "Đã bỏ đi";
  ui.lbl.textContent = ok ? "Hoàn thành" : "Kết thúc"; ui.mood.hidden = true;
  ui.track.replaceChildren(); for (let i = 0; i < 10; i++) ui.track.append(h("i", { class: ok ? "done" : "" }));
  ui.clock.textContent = ok ? "+" + P.xu + " xu" : "–";
  ui.note.textContent = ok ? P.ten + " đã trưởng thành, có bạn đời và có con. Cảm ơn bạn đã tập trung " + P.phut + " phút!" : P.ket === "chet" ? "Rời trang quá 5 phút khiến " + P.ten + " không qua khỏi. Hãy thử lại với thời gian ngắn hơn." : P.ten + " đã buồn và bỏ đi. Lần sau hãy chọn thời gian vừa sức hơn.";
  ui.breakBtns.hidden = true; ui.runBtns.hidden = true; ui.doneBtns.hidden = false;
}
function handleReturn() {
  if (!P.on || !P.hiddenAt || P.mode === "xong") return;
  const away = Date.now() - P.hiddenAt; P.hiddenAt = null;
  if (P.mode === "nghi") { saveP(); return; }
  if (away >= 300000) { saveP(); return endPet("chet"); }
  if (away >= 180000) { P.mood = "hungry"; P.moodUntil = 0; toast(P.ten + " đói lả vì bạn rời đi " + Math.round(away / 60000) + " phút. Đến giờ nghỉ hãy cho bé ăn nhé."); }
  else if (away >= 60000) { P.mood = "angry"; P.moodUntil = Date.now() + 120000; toast(P.ten + " đang giận dỗi vì bạn rời đi hơn 1 phút."); }
  else if (away > 5000) toast("Bạn vừa rời trang " + Math.round(away / 1000) + " giây. " + P.ten + " đang chờ bạn đấy!");
  saveP(); lastSceneKey = ""; petTick(true);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { if (P.on && P.mode !== "xong") { P.hiddenAt = Date.now(); saveP(); } }
  else { handleReturn(); if (P.on && P.mode !== "xong") keepAwake(); }
});
B.view("thu-cung", { init: petInit, show() { petShow(); } });
B.on("data", k => { if ((k === "thuCung" || k === "vi" || !k) && B.state.view === "thu-cung") renderFamily(); });

/* ================= ĐỒNG HỒ CÀ CHUA ================= */
B.defData("caChua", d => { d = d && typeof d === "object" ? d : {}; const ca = {}; if (d.ngay && typeof d.ngay === "object") for (const [k, v] of Object.entries(d.ngay)) if (isKey(k)) ca[k] = int(v, 0, 99, 0); const c = d.caiDat || {}; return { ngay: ca, caiDat: { tap: int(c.tap, 5, 90, 25), nghi: int(c.nghi, 1, 30, 5), nghiDai: int(c.nghiDai, 5, 60, 15), vong: int(c.vong, 2, 8, 4) } }; });
const QKEY = "sbm-ca-chua", MODE = { tap: { ten: "Tập trung", mau: "#ff3b30" }, nghi: { ten: "Nghỉ ngắn", mau: "#34c759" }, nghiDai: { ten: "Nghỉ dài", mau: "#0a84ff" } };
let Q = (() => { try { const o = JSON.parse(localStorage.getItem(QKEY)); if (o && MODE[o.mode]) return o; } catch (e) {} return { mode: "tap", running: false, endAt: 0, left: null, done: 0 }; })();
const saveQ = () => { try { localStorage.setItem(QKEY, JSON.stringify(Q)); } catch (e) {} };
const qLen = m => B.data.caChua.caiDat[m] * 60;
const qLeft = () => Q.running ? Math.max(0, (Q.endAt - Date.now()) / 1000) : (Q.left == null ? qLen(Q.mode) : Q.left);
let qui = null;
function miniTomato() { const g = s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }); g.append(s("ellipse", { cx: 12, cy: 14, rx: 9, ry: 8, fill: "#ff3b30" }), s("path", { d: "M12 5l1.6 3 3.2-.6-2 2.6 1.6 2.2-3-.6-1.4 2.4-1.4-2.4-3 .6 1.6-2.2-2-2.6 3.2.6z", fill: "#34c759" })); return g; }
B.miniTomato = miniTomato;
function caInit(root) {
  const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 30, a = -Math.PI / 2 + i * Math.PI / 5; pts.push((110 + r * Math.cos(a)).toFixed(1) + " " + (62 + r * Math.sin(a) * .62).toFixed(1)); }
  root.append(frag(`<section class="band alt"><div class="in">
    <header class="sec-head reveal"><p class="kicker">Đồng hồ cà chua</p><h2>Một quả cà chua là một quãng tập trung.</h2><p class="lede">Học tập trung một quãng, nghỉ ngắn, rồi lặp lại. Sau vài quả cà chua, bạn được nghỉ dài. Tuỳ chỉnh thời gian cho hợp với bạn.</p></header>
    <div class="two even"><div class="card stack pomo-card" data-q="card">
      <div class="card-head" style="margin:0"><h3>Quả cà chua hôm nay</h3><span class="hint" data-q="round"></span></div>
      <div class="seg pomo-seg" role="radiogroup" aria-label="Chế độ"><label><input type="radio" name="qmode" value="tap"><span>Tập trung</span></label><label><input type="radio" name="qmode" value="nghi"><span>Nghỉ ngắn</span></label><label><input type="radio" name="qmode" value="nghiDai"><span>Nghỉ dài</span></label></div>
      <div class="tomato" data-q="tom"><i class="tglow" aria-hidden="true"></i><svg viewBox="0 0 220 220" aria-hidden="true"><defs><radialGradient id="tomBody" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#ff9a80"/><stop offset=".5" stop-color="#ff4b3a"/><stop offset="1" stop-color="#d1202a"/></radialGradient><linearGradient id="tomLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ae889"/><stop offset="1" stop-color="#1f9d44"/></linearGradient>
        <linearGradient id="qArcTap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9f0a"/><stop offset="1" stop-color="#ff2d55"/></linearGradient><linearGradient id="qArcNghi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#30d158"/><stop offset="1" stop-color="#00c7be"/></linearGradient><linearGradient id="qArcDai" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#64d2ff"/><stop offset="1" stop-color="#5e5ce6"/></linearGradient></defs>
        <circle class="ring t-track" cx="110" cy="110" r="102"/><circle class="ring t-arc" data-q="arc" cx="110" cy="110" r="102" transform="rotate(-90 110 110)" stroke="url(#qArcTap)" stroke-dasharray="640.88" stroke-dashoffset="0"/><circle class="t-knob" data-q="knob" cx="110" cy="8" r="7"/>
        <g class="tbody"><ellipse cx="110" cy="124" rx="70" ry="63" fill="url(#tomBody)"/><path d="M62 132q48 40 96 0" fill="none" stroke="#b3121f" stroke-width="3" opacity=".18" stroke-linecap="round"/><ellipse cx="82" cy="100" rx="17" ry="9.5" fill="#fff" opacity=".38" transform="rotate(-32 82 100)"/><ellipse cx="68" cy="122" rx="5" ry="3.5" fill="#fff" opacity=".25" transform="rotate(-50 68 122)"/></g>
        <g class="tleaf"><path fill="url(#tomLeaf)" stroke="#1f9d44" stroke-width="3" stroke-linejoin="round" d="M${pts.join(" L")}Z"/><rect x="106" y="42" width="8" height="20" rx="4" fill="#1f9d44"/></g></svg>
        <div class="digits"><b data-q="digits">25:00</b><small data-q="sub">phút tập trung</small></div></div>
      <div class="pomo-state"><span data-q="mode">Tập trung</span><span class="qdots" data-q="dots"></span></div>
      <p class="pomo-tip" data-q="tip"></p>
      <div class="pomo-btns"><button class="btn" type="button" data-q="go">Bắt đầu</button><button class="btn-soft" type="button" data-q="reset">Đặt lại</button><button class="btn-soft" type="button" data-q="skip">Bỏ qua</button></div>
      <div><p class="hint" style="text-align:center;margin-bottom:6px" data-q="today"></p><div class="today-tom" data-q="toms"></div></div>
    </div><div class="card stack">
      <h3>Tuỳ chỉnh thời gian</h3>
      <form data-q="form" novalidate>
        <div class="row"><label>Tập trung (phút)<input type="number" data-q="tap" min="5" max="90"></label><label>Nghỉ ngắn (phút)<input type="number" data-q="nghi" min="1" max="30"></label></div>
        <div class="row"><label>Nghỉ dài (phút)<input type="number" data-q="nghiDai" min="5" max="60"></label><label>Số quả trước khi nghỉ dài<input type="number" data-q="vong" min="2" max="8"></label></div>
        <button class="btn sm" type="submit" style="align-self:flex-start">Lưu cài đặt</button>
      </form>
      <div class="chips"><button type="button" data-p="25,5,15,4">Cổ điển 25/5</button><button type="button" data-p="50,10,20,3">Sâu 50/10</button><button type="button" data-p="15,3,10,4">Nhẹ 15/3</button></div>
      <p class="hint">Mẹo: trong lúc học, hãy để thiết bị bạn hay dùng TTNT ở xa tầm tay. Có thể mở thêm <a href="#thu-cung">thú cưng tập trung</a> để có bạn đồng hành.</p>
    </div></div></div></section>`));
  qui = {}; root.querySelectorAll("[data-q]").forEach(e => { qui[e.dataset.q] = e; });
  qui.go.onclick = () => { B.unlockAudio(); if (Q.running) { Q.left = qLeft(); Q.running = false; } else { Q.endAt = Date.now() + qLeft() * 1000; Q.running = true; Q.left = null; } saveQ(); qTick(); };
  qui.reset.onclick = () => { Q.running = false; Q.left = null; saveQ(); qTick(); };
  qui.skip.onclick = () => qSwitch(Q.mode === "tap" ? "nghi" : "tap");
  root.querySelectorAll('input[name="qmode"]').forEach(r => r.addEventListener("change", () => { if (r.checked && r.value !== Q.mode) qSwitch(r.value); }));
  qui.form.addEventListener("submit", e => { e.preventDefault(); const c = { tap: int(+qui.tap.value, 5, 90, 25), nghi: int(+qui.nghi.value, 1, 30, 5), nghiDai: int(+qui.nghiDai.value, 5, 60, 15), vong: int(+qui.vong.value, 2, 8, 4) }; B.data.caChua.caiDat = c; if (!Q.running) Q.left = null; B.save("caChua"); toast("Đã lưu: tập trung " + c.tap + " phút, nghỉ " + c.nghi + " phút, nghỉ dài " + c.nghiDai + " phút."); qTick(); });
  root.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const [a, b2, c, d] = b.dataset.p.split(",").map(Number); qui.tap.value = a; qui.nghi.value = b2; qui.nghiDai.value = c; qui.vong.value = d; });
}
function caShow() {
  const c = B.data.caChua.caiDat; qui.tap.value = c.tap; qui.nghi.value = c.nghi; qui.nghiDai.value = c.nghiDai; qui.vong.value = c.vong;
  const n = B.data.caChua.ngay[todayKey()] || 0;
  qui.today.textContent = "Hôm nay: " + n + " quả cà chua" + (n ? " · " + n * c.tap + " phút tập trung" : "");
  qui.toms.replaceChildren(); for (let i = 0; i < Math.min(n, 16); i++) qui.toms.append(miniTomato()); if (n > 16) qui.toms.append(h("span", { class: "hint", text: "+" + (n - 16) }));
  qTick();
}
const root0 = () => qui && qui.card && qui.card.closest("section");
function qSwitch(m) { Q.mode = m; Q.running = false; Q.left = null; saveQ(); qTick(); }
function qDone() {
  Q.running = false; Q.left = null; saveQ(); B.chime();
  if (Q.mode === "tap") {
    Q.done++; const k = todayKey(); B.data.caChua.ngay[k] = (B.data.caChua.ngay[k] || 0) + 1; B.save("caChua");
    const long = Q.done % B.data.caChua.caiDat.vong === 0; qSwitch(long ? "nghiDai" : "nghi");
    toast(long ? "Xong một vòng cà chua! Bạn được nghỉ dài." : "Xong một quả cà chua! Nghỉ một chút rồi học tiếp nhé.");
    B.deviceNotify("Xong một quả cà chua", "Đến giờ nghỉ rồi.");
  } else { qSwitch("tap"); toast("Hết giờ nghỉ. Sẵn sàng cho quả cà chua tiếp theo!"); }
  if (qui && B.state.view === "ca-chua") caShow();
}
function qTick() {
  if (Q.running && qLeft() <= 0) return qDone();
  if (!qui) return;
  const left = qLeft(), total = qLen(Q.mode), md = MODE[Q.mode];
  qui.digits.textContent = mmss(left);
  const fr = Math.max(0, Math.min(1, left / total)), ang = (-90 + 360 * fr) * Math.PI / 180;
  qui.arc.setAttribute("stroke", Q.mode === "tap" ? "url(#qArcTap)" : Q.mode === "nghi" ? "url(#qArcNghi)" : "url(#qArcDai)"); qui.arc.setAttribute("stroke-dashoffset", String(640.88 * (1 - fr)));
  qui.knob.setAttribute("cx", (110 + 102 * Math.cos(ang)).toFixed(2)); qui.knob.setAttribute("cy", (110 + 102 * Math.sin(ang)).toFixed(2));
  qui.card.dataset.mode = Q.mode; qui.tom.classList.toggle("run", !!Q.running);
  qui.sub.textContent = Q.mode === "tap" ? "tập trung" : Q.mode === "nghi" ? "nghỉ ngắn" : "nghỉ dài";
  const r0 = root0(); if (r0) { const rr = r0.querySelector('input[name="qmode"][value="' + Q.mode + '"]'); if (rr && !rr.checked) rr.checked = true; }
  const vong = B.data.caChua.caiDat.vong, inRound = Q.done % vong; qui.dots.replaceChildren(); for (let i = 0; i < vong; i++) qui.dots.append(h("i", { class: i < inRound ? "on" : i === inRound && Q.mode === "tap" ? "cur" : "" }));
  qui.tip.textContent = !Q.running ? (Q.mode === "tap" ? "Cất điện thoại ra xa, chọn một việc duy nhất rồi bấm Bắt đầu." : "Đứng dậy, uống nước, nhìn ra xa 20 giây để mắt được nghỉ.") : Q.mode === "tap" ? "Chỉ một việc thôi. Nếu nảy ra ý khác, ghi ra giấy rồi quay lại." : "Hít vào chậm 4 nhịp… thở ra 6 nhịp. Đừng mở mạng xã hội nhé.";
  qui.mode.textContent = md.ten + (Q.running ? "" : left < total ? " · đang tạm dừng" : ""); qui.mode.style.color = md.mau;
  qui.go.textContent = Q.running ? "Tạm dừng" : left < total ? "Tiếp tục" : "Bắt đầu";
  qui.round.textContent = "Quả " + ((Q.done % B.data.caChua.caiDat.vong) + 1) + "/" + B.data.caChua.caiDat.vong;
}
B.view("ca-chua", { init: caInit, show: caShow });

/* âm báo */
let actx = null;
B.unlockAudio = () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); } catch (e) {} };
B.chime = () => { if (!actx) return; try { const t = actx.currentTime; [784, 1046.5, 1318.5].forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .16); g.gain.linearRampToValueAtTime(.22, t + i * .16 + .02); g.gain.exponentialRampToValueAtTime(.001, t + i * .16 + .8); o.connect(g).connect(actx.destination); o.start(t + i * .16); o.stop(t + i * .16 + .85); }); } catch (e) {} };

/* ================= BẦU TRỜI ƯỚC MƠ ================= */
B.defData("uocMo", d => ({ ds: arr(d, "ds").map(x => x && typeof x === "object" && typeof x.han === "number" ? { id: str(x.id, 40) || newId(), noiDung: str(x.noiDung, 200), han: x.han, tao: typeof x.tao === "number" ? x.tao : Date.now(), tt: ["cho", "thanh", "roi"].includes(x.tt) ? x.tt : "cho", luc: typeof x.luc === "number" ? x.luc : 0, xem: x.xem === true } : null).filter(Boolean).slice(-200) }));
let sky = null;
const hash = sv => { let x = 2166136261; for (const ch of sv) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619); } x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967295; };
const starPos = w => ({ x: .08 + .84 * hash(w.id + "x"), y: .1 + .5 * hash(w.id + "y") });
function skyInit(root) {
  root.append(frag(`<section class="band"><div class="in">
    <header class="sec-head reveal"><p class="kicker p">Bầu trời ước mơ</p><h2>Thắp một vì sao cho mỗi điều bạn muốn làm được.</h2>
    <p class="lede">Mỗi điều ước là một vì sao kèm <b>hạn chót</b>. Càng nhiều ước mơ, bầu trời càng sáng. Di chuột để ngắm cảnh, rê lên một vì sao để đọc điều ước. Làm được trước hạn, vì sao <b>vụt bay ra khỏi Hệ Mặt Trời</b>: giấc mơ ấy sẽ đưa bạn đi thật xa. Quá hạn mà chưa làm được, vì sao sẽ <b>rơi xuống mặt đất</b>, và bạn có thể thắp lại một vì sao mới.</p></header>
    <div class="sky" data-u="sky"><span class="meta" data-u="meta"></span><div class="cap" data-u="cap"></div></div>
    <div class="two" style="margin-top:16px">
      <form class="card" data-u="form" novalidate><h3>Thắp một vì sao</h3>
        <label>Điều bạn muốn hiện thực hoá<textarea data-u="txt" maxlength="200" placeholder="Ví dụ: Tự giải hết đề cương Hoá chương 3 mà không nhờ máy"></textarea></label>
        <label>Hạn chót<input type="datetime-local" data-u="han"></label>
        <div class="chips"><button type="button" data-d="1">Ngày mai</button><button type="button" data-d="7">1 tuần</button><button type="button" data-d="30">1 tháng</button></div>
        <button class="btn" type="submit">Thắp sao</button><p class="msg" data-u="msg"></p></form>
      <div class="card"><div class="card-head"><h3>Các vì sao của bạn</h3><span class="hint" data-u="sum"></span></div><div data-u="list"></div></div>
    </div></div></section>`));
  const u = {}; root.querySelectorAll("[data-u]").forEach(e => { u[e.dataset.u] = e; });
  sky = { u, anims: [] };
  // bầu trời vẽ tay chuyển động và các đoạn phim khi sao thành công hoặc rơi
  sky.eng = B.skyScene(u.sky, { wishes: () => B.data.uocMo.ds, pos: starPos, caption: showCap, roi: ND.uocMo.roi, thanh: ND.uocMo.thanh,
    done: w => { const x = B.data.uocMo.ds.find(y => y.id === w.id); if (x && !x.xem) { x.xem = true; B.save("uocMo"); } } });
  const toLocal = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  const def = new Date(Date.now() + 7 * 864e5); def.setHours(21, 0, 0, 0); u.han.value = toLocal(def); u.han.min = toLocal(new Date());
  root.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const d = new Date(Date.now() + (+b.dataset.d) * 864e5); d.setHours(21, 0, 0, 0); u.han.value = toLocal(d); });
  u.form.addEventListener("submit", e => {
    e.preventDefault();
    const t = u.txt.value.trim(), han = new Date(u.han.value).getTime();
    if (!t) return msg(u.msg, "Hãy viết điều bạn muốn hiện thực hoá.", "err");
    if (!isFinite(han) || han <= Date.now() + 60000) return msg(u.msg, "Hạn chót phải ở trong tương lai.", "err");
    const w = { id: newId(), noiDung: t, han, tao: Date.now(), tt: "cho", luc: 0 }; B.data.uocMo.ds.push(w); B.save("uocMo");
    u.txt.value = ""; msg(u.msg, "Một vì sao mới vừa được thắp lên.", "ok"); skyAnim({ type: "rise", id: w.id, t: 0 }); skyList(); kick();
  });
}
function skyCheck() {
  let changed = false;
  for (const w of B.data.uocMo.ds) if (w.tt === "cho" && w.han < Date.now()) { w.tt = "roi"; w.luc = Date.now(); changed = true; if (sky) skyAnim({ type: "fall", id: w.id, t: 0, x0: starPos(w) }); }
  if (changed) { B.save("uocMo"); if (sky && B.state.view === "uoc-mo") { skyList(); kick(); } }
}
function skyList() {
  const u = sky.u, ds = B.data.uocMo.ds.slice().sort((a, b) => (a.tt === "cho" ? 0 : 1) - (b.tt === "cho" ? 0 : 1) || a.han - b.han);
  const cho = ds.filter(w => w.tt === "cho").length, thanh = ds.filter(w => w.tt === "thanh").length;
  u.sum.textContent = cho + " đang chờ · " + thanh + " đã thành";
  u.meta.textContent = thanh ? thanh + " vì sao đã thành hiện thực" : "Bầu trời đang chờ vì sao đầu tiên";
  u.list.replaceChildren();
  if (!ds.length) u.list.append(h("p", { class: "empty", text: "Chưa có vì sao nào. Thắp vì sao đầu tiên ở khung bên cạnh." }));
  for (const w of ds.slice(0, 40)) {
    const left = w.han - Date.now(), d = new Date(w.han);
    const when = w.tt === "cho" ? (left > 864e5 ? "Còn " + Math.ceil(left / 864e5) + " ngày" : "Còn " + mmss(left / 1000)) + " · hạn " + hhmm(d) + " " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1) : w.tt === "thanh" ? "Đã thành hiện thực" : "Đã rơi khi quá hạn";
    const acts = h("div", { class: "acts" });
    if (w.tt === "cho") acts.append(h("button", { class: "btn sm", type: "button", text: "Đã làm được", onclick: () => { w.tt = "thanh"; w.luc = Date.now(); B.save("uocMo"); skyAnim({ type: "burst", id: w.id, t: 0 }); skyList(); kick(); } }));
    acts.append(armed("Xoá", "Xoá điều ước", () => { B.data.uocMo.ds = B.data.uocMo.ds.filter(x => x.id !== w.id); B.save("uocMo"); skyList(); kick(); }));
    u.list.append(h("div", { class: "wish" }, h("span", { class: "st", text: w.tt === "thanh" ? "✦" : w.tt === "roi" ? "☄" : "★", style: w.tt === "thanh" ? "color:#d99a00" : w.tt === "roi" ? "color:var(--over)" : "color:var(--accent)" }), h("div", null, h("p", { text: w.noiDung }), h("small", { text: when })), acts));
  }
}
function skyAnim(o) {
  const e = sky && sky.eng; if (!e) return;
  const w = B.data.uocMo.ds.find(x => x.id === o.id);
  if (o.type === "rise") e.rise(o.id); else if (o.type === "burst" && w) e.succeed(w); else if (o.type === "fall" && w) e.fail(w);
}
function showCap(t) { const c = sky.u.cap; c.textContent = t; c.classList.add("show"); clearTimeout(sky.capT); sky.capT = setTimeout(() => c.classList.remove("show"), 5200); }
function kick() {}
// vì sao rơi lúc bạn không mở trang: phát đoạn phim khi bạn quay lại (tối đa 2 vì sao gần nhất)
function skyReplay() {
  const fell = B.data.uocMo.ds.filter(w => w.tt === "roi" && !w.xem).sort((a, b) => b.luc - a.luc);
  fell.slice(2).forEach(w => { w.xem = true; }); if (fell.length > 2) B.save("uocMo");
  fell.slice(0, 2).reverse().forEach(w => sky.eng.fail(w));
}
B.view("uoc-mo", { init: skyInit, show() { skyCheck(); skyList(); sky.eng.start(); skyReplay(); }, hide() { if (sky && sky.eng) sky.eng.stop(); } });

/* ================= VÍ XU ================= */
function accPreview(id) { return B.petSVG("meo", "happy", id); }
function viInit(root) {
  root.append(frag(`<section class="band"><div class="in">
    <header class="sec-head reveal"><p class="kicker">Ví xu và quà</p><h2>Công sức thật, phần thưởng thật.</h2><p class="lede">Xu chỉ đến từ việc bạn tự học. <b>Mỗi món phụ kiện chỉ 5 xu</b>; 10 xu quay ngẫu nhiên <b>3 dẫn chứng, trích dẫn</b> trong mục Văn học.</p></header>
    <div class="two"><div class="stack">
      <div class="card"><div class="wallet-hero"><span class="coin">★</span><div><div class="v" data-w="xu">0</div><span class="hint">xu trong ví</span></div></div></div>
      <div class="card"><h3 style="margin-bottom:10px">Cách nhận xu</h3>
        <ul class="hist"><li><span>Nuôi thú cưng trên 60 phút</span><b>5–11 xu chắc chắn</b></li><li><span>Nuôi thú cưng từ 60 phút trở xuống</span><b>1–5 xu ngẫu nhiên</b></li><li><span>Đọc và đánh dấu đã xem hết mục “Dùng quá mức thì sao?”</span><b>10 xu, một lần</b></li><li><span>Tạo hồ sơ mới</span><b>3 tư liệu miễn phí</b></li></ul></div>
      <div class="card"><h3 style="margin-bottom:10px">Lịch sử</h3><ul class="hist" data-w="hist"></ul></div>
    </div><div class="stack">
      <div class="card"><div class="card-head"><h3>Cửa hàng quà</h3><a href="#van-hoc">Quay tư liệu Văn học ›</a></div><div class="shop" data-w="shop"></div></div>
    </div></div></div></section>`));
}
function viShow(root) {
  const w = {}; root.querySelectorAll("[data-w]").forEach(e => { w[e.dataset.w] = e; });
  const v = B.data.vi; w.xu.textContent = v.xu;
  w.shop.replaceChildren();
  for (const q of ND.quaTang) {
    const own = v.phuKien.includes(q.id);
    const btn = own ? h("button", { class: "btn-soft", type: "button", text: v.deo === q.id ? "Đang đeo · Tháo ra" : "Đeo cho thú cưng" }) : h("button", { class: "btn sm", type: "button", text: "Đổi " + q.gia + " xu" });
    btn.onclick = () => { if (own) { v.deo = v.deo === q.id ? "" : q.id; B.save("vi"); viShow(root); return; } if (B.coins.spend(q.gia, "Đổi quà: " + q.ten)) { v.phuKien.push(q.id); v.deo = q.id; B.save("vi"); toast("Đã đổi " + q.ten + ". Thú cưng của bạn đang đeo món quà mới!"); viShow(root); } };
    w.shop.append(h("div", { class: "item lift up" }, accPreview(q.id), h("b", { text: q.ten }), btn));
  }
  w.hist.replaceChildren();
  if (!v.lichSu.length) w.hist.append(h("li", null, h("span", { class: "hint", text: "Chưa có giao dịch nào." })));
  for (const x of v.lichSu.slice().reverse().slice(0, 30)) w.hist.append(h("li", null, h("span", { text: x.ly || "" }), h("span", { class: x.so > 0 ? "plus" : "minus", text: (x.so > 0 ? "+" : "") + x.so + " xu" })));
}
B.view("vi-xu", { init: viInit, show: viShow });
B.on("data", k => { const v = B.state.view; if (v === "chuoi-ngay" && (k === "nc" || !k)) renderStreak(); if (v === "vi-xu" && (k === "vi" || !k)) B.rerender(); if (v === "ca-chua" && (k === "caChua" || !k) && qui) caShow(); if (v === "uoc-mo" && (k === "uocMo" || !k) && sky) skyList(); });

/* đồng hồ chung */
let lastSec = 0;
B.ticks.push(() => {
  if (P.on) petTick();
  if (Q.running) qTick();
  const sec = Math.floor(Date.now() / 30000); if (sec !== lastSec) { lastSec = sec; skyCheck(); if (sky && B.state.view === "uoc-mo") skyList(); }
});
B.on("ready", () => { if (P.on && P.mode !== "xong") { handleReturn(); keepAwake(); } });
})();
