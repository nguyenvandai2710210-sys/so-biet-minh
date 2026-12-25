/* Nhóm Tự lực: ngọn lửa, thú cưng tập trung, đồng hồ cà chua, bầu trời ước mơ (không phần nào sinh xu). */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, s, frag, num, clamp, dm, dmy, todayKey, keyOf, parseKey, isKey, newId, msg, toast, armed, mmss, str, int, arr, pad, ttntLabel, hhmm } = B;

/* ================= NGỌN LỬA ================= */
const TIERS = [
  { n: 0, ten: "Chưa nhóm lửa", c: ["#8e8e93", "#c7c7cc", "#e5e5ea"] },
  { n: 3, ten: "Lửa vàng", c: ["#a8854a", "#cdaa6a", "#efe0ba"] },
  { n: 10, ten: "Lửa cam", c: ["#a4613c", "#cc8c5c", "#eccaa0"] },
  { n: 30, ten: "Lửa đỏ", c: ["#8f3f2e", "#b8644c", "#e4ae92"] },
  { n: 100, ten: "Lửa tím", c: ["#5a5470", "#87809f", "#cfc9dc"] },
  { n: 365, ten: "Lửa xanh", c: ["#1679ab", "#4fb3dc", "#cdeaf5"] }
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
// Thú cưng vẽ bằng nét chì sáp mềm: thân, đuôi, phụ kiện là ảnh vẽ sẵn trong assets/anh/thu; mắt và miệng vẽ riêng để chớp mắt, đổi nét mặt.
const INK = "#4b333b", THU = "assets/anh/thu/", QVT = (((document.currentScript || {}).src || "").match(/\?.*$/) || [""])[0];
const anhThu = (n, x = -60, y = -160, w = 120, hh = 165) => s("image", { href: THU + n + ".webp" + QVT, x, y, width: w, height: hh, preserveAspectRatio: "none" });
const acc = (g, id) => g.append(anhThu("pk-" + id));
function petG(loai, face, accId) {
  if (!SPECIES[loai]) loai = "meo";
  const g = s("g", { class: "pg pg-" + loai }), an = face === "eat", tail = s("g", { class: "tail" }), eyes = fn => { fn(-20); fn(20); };
  const L = (d, w, col) => g.append(s("path", { d, fill: "none", stroke: col || INK, "stroke-width": w || 2.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  const E = (cx, cy, rx, ry, fill) => s("ellipse", { cx, cy, rx, ry, fill });
  tail.append(anhThu(loai + "-duoi", 20, -62, 42, 66)); g.append(tail, anhThu(loai + (an ? "-an" : "")));
  // mắt: hai hạt tròn nhỏ, đặt thấp và xa nhau
  if (face === "happy") eyes(x => L(`M${x - 5} -68.5q5 -6.5 10 0`, 2.9));
  else if (face === "sleep") eyes(x => L(`M${x - 5} -70.5q5 4.6 10 0`, 2.6));
  else if (face === "dead") eyes(x => { L(`M${x - 3.8} -73.8l7.6 7.6`, 2.6); L(`M${x + 3.8} -73.8l-7.6 7.6`, 2.6); });
  else if (face === "angry") for (const k of [-1, 1]) L(`M${k * 25.5} -72.5L${k * 15.5} -69`, 3.4);
  else eyes(x => { const e = s("g", { class: "eye" }); e.append(E(x, -70, 4.3, face === "hungry" ? 3.6 : 4.8, INK), E(x + 1.3, -72, 1.1, 1.2, "rgba(255,255,255,.75)")); g.append(e); });
  if (face === "hungry") { L("M-26 -78q4 -3 9 -2.4M26 -78q-4 -3 -9 -2.4", 1.8); g.append(s("path", { d: "M-29 -66q-3.6 5.4 0 7.4q3.6 -2 0 -7.4z", fill: "#a9d8f2", stroke: "#6aa9cf", "stroke-width": 1 })); }
  if (face === "angry") L("M33 -101l5 -5m-1 7l7 -2", 2.6, "#e2604f");
  if (!an) { // mũi và miệng nhỏ xíu
    g.append(E(0, -67.6, 2.9, 2.1, loai === "gautruc" || loai === "cho" ? INK : "#ee7d8c"));
    if (face === "happy") g.append(s("path", { d: "M-4.4 -63.4q4.4 1.6 8.8 0q-.6 6.6 -4.4 6.6q-3.8 0 -4.4 -6.6z", fill: "#f28b97", stroke: INK, "stroke-width": 1.7, "stroke-linejoin": "round" }));
    else if (face === "angry" || face === "hungry" || face === "dead") L("M-4 -60q4 -3.4 8 0", 1.9);
    else L("M-4.8 -62.8q2.4 2.8 4.8 0q2.4 2.8 4.8 0", 1.8);
  }
  if (accId) acc(g, accId);
  return g;
}
const eggG = loai => { const g = s("g"); g.append(anhThu("trung-" + (SPECIES[loai] ? loai : "meo"))); return g; };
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
  const vat = (n, x, sc, y = 212) => { const g = s("g", { transform: `translate(${x} ${y}) scale(${sc})` }); g.append(anhThu(n)); svg.append(g); return g; };
  const bowl = x => vat(mood === "hungry" ? "bat-rong" : "bat", x, .92);
  const zz = () => { const t = s("text", { x: 190, y: 70, class: "zz", style: "font-size:22px;font-weight:700;fill:#8e8e93" }, "z z"); svg.append(t); };
  if (mood === "dead") { place(svg, petG(L, "dead", A), 150, .95, false, ""); svg.append(s("ellipse", { cx: 150, cy: 52, rx: 24, ry: 6, fill: "none", stroke: "#ffd60a", "stroke-width": 4 })); svg.style.filter = "grayscale(.85)"; return svg; }
  if (stage === 0) { place(svg, eggG(L), 150, 1.25, false, "wiggle"); return svg; }
  if (stage === 1) { place(svg, petG(L, face || "happy", A), 150, .62, false, "hop"); vat("vo-" + L, 150, 1.25); return svg; }
  if (stage === 2) { bowl(210); place(svg, petG(L, face || "eat", A), 140, .62, false, "bob"); return svg; }
  if (stage === 3) { zz(); place(svg, petG(L, face || "sleep", A), 150, .66, false, "bob"); return svg; }
  if (stage === 4) { place(svg, petG(L, face, A), 150, .8, false, act === "play" ? "hop" : "bob"); return svg; }
  if (stage === 5) { const ball = s("g", { class: "hop", style: "transform-box:fill-box;transform-origin:50% 100%;animation-delay:.3s" }); ball.append(anhThu("bong", 160, 52)); svg.append(ball); place(svg, petG(L, face || "happy", A), 140, .84, false, "hop"); return svg; }
  if (stage === 6) { bowl(220); place(svg, petG(L, face || "eat", A), 140, .92, false, "bob"); return svg; }
  if (stage === 7) { place(svg, petG(L, face || "happy", A), 150, 1.02, false, act === "play" ? "hop" : "bob"); vat("lap-lanh", 232, .9, 96); vat("lap-lanh", 66, .62, 112); return svg; }
  const heart = (x, y, sc) => { const g = s("g", { transform: `translate(${x} ${y}) scale(${sc})` }); const hh = anhThu("tim", -60, -142); hh.setAttribute("class", "heart-pop"); hh.setAttribute("style", "transform-box:fill-box;transform-origin:50% 86%"); g.append(hh); svg.append(g); };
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
    <p class="lede">Chọn một bạn nhỏ và thời gian học. Bạn càng tập trung, bé càng lớn. Nếu bạn rời trang quá <b>5 phút</b>, bé sẽ không qua khỏi.</p></header>
    <div class="card pet-mirror" data-r="mirror"></div>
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
        <div><h3 style="font-size:17px;margin-bottom:8px">Phụ kiện</h3><div class="acc-row" data-r="accs"></div><p class="hint" style="margin-top:8px">Phụ kiện chỉ để trang trí nên bạn chọn tự do, không tốn xu.</p></div>
      </div>
    </div></div></section>`));
  ui = {}; root.querySelectorAll("[data-r]").forEach(e => { ui[e.dataset.r] = e; });
  for (const k in SPECIES) {
    const b = h("button", { type: "button", "aria-pressed": String(k === pick.loai), "data-k": k }, B.petSVG(k, "happy"), h("span", { text: SPECIES[k].ten }));
    b.onclick = () => { pick.loai = k; ui.species.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k === k))); };
    ui.species.append(b);
  }
  const upd = () => { const m = +ui.min.value; ui.minV.textContent = m + " phút"; ui.coinHint.textContent = "Không sinh xu"; };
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
function endPet(ket) {
  if (!P.on || P.ket) return;
  P.ket = ket; P.mode = "xong";
  B.data.thuCung.gd.push({ id: newId(), loai: P.loai, ten: P.ten, phut: ket === "thanh" ? P.phut : Math.floor(focusSec() / 60), ngay: todayKey(), ket, xu: 0 });
  B.save("thuCung"); releaseWake(); saveP();
  if (ket === "thanh") B.chime();
  petShow();
  if (ket === "thanh") toast(P.ten + " đã lớn và có gia đình. Cảm ơn bạn đã tập trung " + P.phut + " phút!");
  else if (ket === "chet") toast(P.ten + " đã không qua khỏi vì bạn rời đi quá 5 phút. Lần sau hãy ở lại cùng bé nhé.");
  else toast(P.ten + " buồn và bỏ đi rồi. Lần sau thử đặt thời gian ngắn hơn nhé.");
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
    ui.family.append(h("div", { class: "pc lift up", title: dmy(x.ngay) + " · " + x.phut + " phút" }, sv, h("b", { text: x.ten }), x.ket === "thanh" ? x.phut + " phút" : x.ket === "chet" ? "Đã mất" : "Đã bỏ đi"));
  }
  ui.accs.replaceChildren();
  const v = B.data.vi;
  for (const q of ND.quaTang) { const id = q.id; const b = h("button", { type: "button", "aria-pressed": String(v.deo === id), text: q.ten }); b.onclick = () => { v.deo = v.deo === id ? "" : id; B.save("vi"); lastSceneKey = ""; petTick(true); renderFamily(); }; ui.accs.append(b); }
}
/* Thú cưng làm hình ảnh phản hồi: khoẻ khi độ lệch trung bình của 4 bài gần nhất nhỏ, mệt khi liên tục đoán cao hơn điểm thật */
function renderMirror() {
  if (!ui || !ui.mirror) return;
  const done = B.data.nc.baiKiemTra.filter(t => t.thucTe != null).sort((a, b) => (a.ngay || "").localeCompare(b.ngay || "")).slice(-4);
  const gd = B.data.thuCung.gd, loai = gd.length ? gd[gd.length - 1].loai : pick.loai;
  let face = "normal", ten = "Đang chờ", txt = "Khi bạn có điểm thật của bài kiểm tra đầu tiên (ở mục Dự đoán điểm), bé sẽ phản ánh bạn tự đánh giá sát đến đâu.";
  if (done.length) {
    const g = done.map(t => t.duDoan - t.thucTe), m = B.avg(g.map(Math.abs)), cao = g.filter(x => x > 0.5).length;
    if (cao >= 3) { face = "sleep"; ten = "Mệt"; txt = "Trong " + done.length + " bài gần nhất, bạn đoán cao hơn điểm thật " + cao + " lần. Bé mệt vì cứ phải chạy theo kỳ vọng. Lần tới thử tự làm lại một câu khó trước khi dự đoán nhé."; }
    else if (m <= 0.5) { face = "happy"; ten = "Khoẻ"; txt = "Độ lệch trung bình " + done.length + " bài gần nhất là " + B.num(m) + " điểm. Bạn biết khá rõ mình đang ở đâu, bé rất khoẻ."; }
    else { ten = "Bình thường"; txt = "Độ lệch trung bình " + done.length + " bài gần nhất là " + B.num(m) + " điểm. Đoán sát hơn (dưới 0,5 điểm) để bé khoẻ lên."; }
  }
  ui.mirror.replaceChildren(h("div", { class: "pm-art" }, B.petSVG(loai, face, B.data.vi.deo)), h("div", null, h("p", { class: "kicker g", text: "Tấm gương độ tự biết mình" }), h("h3", { text: "Bé đang: " + ten }), h("p", { class: "hint", text: txt })));
}
function petShow() {
  if (!ui) return;
  ui.setup.hidden = P.on; ui.run.hidden = !P.on;
  if (P.on) { ui.title.textContent = P.ten + " · " + SPECIES[P.loai].ten; lastSceneKey = ""; petTick(true); }
  renderFamily(); renderMirror();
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
  ui.stageName.textContent = ok ? "11/11 · Có gia đình" : P.ket === "chet" ? "Đã mất" : "Đã bỏ đi";
  ui.lbl.textContent = ok ? "Hoàn thành" : "Kết thúc"; ui.mood.hidden = true;
  ui.track.replaceChildren(); for (let i = 0; i < 10; i++) ui.track.append(h("i", { class: ok ? "done" : "" }));
  ui.clock.textContent = ok ? P.phut + " phút" : "–";
  ui.note.textContent = ok ? P.ten + " đã trưởng thành, có bạn đời và có con. Cảm ơn bạn đã tập trung " + P.phut + " phút!" : P.ket === "chet" ? "Rời trang quá 5 phút khiến " + P.ten + " không qua khỏi. Hãy thử lại với thời gian ngắn hơn." : P.ten + " đã buồn và bỏ đi. Lần sau hãy chọn thời gian vừa sức hơn.";
  ui.breakBtns.hidden = true; ui.runBtns.hidden = true; ui.doneBtns.hidden = false;
}
function handleReturn() {
  if (!P.on || !P.hiddenAt || P.mode === "xong") return;
  const away = Date.now() - P.hiddenAt; P.hiddenAt = null;
  if (P.mode === "nghi") { saveP(); return; }
  if (P.mode === "hoc") P.start += away; // thời gian rời trang không được tính là thời gian tập trung
  if (away >= 300000) { saveP(); return endPet("chet"); }
  if (away >= 180000) { P.mood = "hungry"; P.moodUntil = 0; toast(P.ten + " đói lả vì bạn rời đi " + Math.round(away / 60000) + " phút. Đến giờ nghỉ hãy cho bé ăn nhé."); }
  else if (away >= 60000) { P.mood = "angry"; P.moodUntil = Date.now() + 120000; toast(P.ten + " đang giận dỗi vì bạn rời đi hơn 1 phút."); }
  else if (away > 5000) toast("Bạn vừa rời trang " + Math.round(away / 1000) + " giây. " + P.ten + " đang chờ bạn đấy!");
  saveP(); lastSceneKey = ""; petTick(true);
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { if (P.on && P.mode !== "xong") { P.hiddenAt = Date.now(); saveP(); } caAn(); }
  else { handleReturn(); if (P.on && P.mode !== "xong") keepAwake(); }
});
B.view("thu-cung", { init: petInit, show() { petShow(); } });
B.on("data", k => { if ((k === "thuCung" || k === "vi" || k === "nc" || !k) && B.state.view === "thu-cung") { renderFamily(); renderMirror(); } });

/* ================= ĐỒNG HỒ CÀ CHUA ================= */
B.defData("caChua", d => { d = d && typeof d === "object" ? d : {}; const ca = {}; if (d.ngay && typeof d.ngay === "object") for (const [k, v] of Object.entries(d.ngay)) if (isKey(k)) ca[k] = int(v, 0, 99, 0); const c = d.caiDat || {}; return { ngay: ca, caiDat: { tap: int(c.tap, 5, 90, 25), nghi: int(c.nghi, 1, 30, 5), nghiDai: int(c.nghiDai, 5, 60, 15), vong: int(c.vong, 2, 8, 4) } }; });
const QKEY = "sbm-ca-chua", MODE = { tap: { ten: "Tập trung", mau: "var(--over)" }, nghi: { ten: "Nghỉ ngắn", mau: "var(--ok)" }, nghiDai: { ten: "Nghỉ dài", mau: "var(--under)" } };
let Q = (() => { try { const o = JSON.parse(localStorage.getItem(QKEY)); if (o && MODE[o.mode]) return o; } catch (e) {} return { mode: "tap", running: false, endAt: 0, left: null, done: 0 }; })();
const saveQ = () => { try { localStorage.setItem(QKEY, JSON.stringify(Q)); } catch (e) {} };
const qLen = m => B.data.caChua.caiDat[m] * 60;
const qLeft = () => Q.running ? Math.max(0, (Q.endAt - Date.now()) / 1000) : (Q.left == null ? qLen(Q.mode) : Q.left);
let qui = null;
function miniTomato() { const g = s("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }); g.append(s("ellipse", { cx: 12, cy: 14, rx: 9, ry: 8, fill: "#b8644c" }), s("path", { d: "M12 5l1.6 3 3.2-.6-2 2.6 1.6 2.2-3-.6-1.4 2.4-1.4-2.4-3 .6 1.6-2.2-2-2.6 3.2.6z", fill: "#71854f" })); return g; }
B.miniTomato = miniTomato;
function caInit(root) {
  const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 30, a = -Math.PI / 2 + i * Math.PI / 5; pts.push((110 + r * Math.cos(a)).toFixed(1) + " " + (62 + r * Math.sin(a) * .62).toFixed(1)); }
  root.append(frag(`<section class="band alt"><div class="in">
    <header class="sec-head reveal"><p class="kicker">Đồng hồ cà chua</p><h2>Một quả cà chua là một quãng tập trung.</h2><p class="lede">Học một quãng, nghỉ ngắn, rồi lặp lại. Đồng hồ <b>tự dừng khi bạn rời trang</b> và chờ bạn quay về.</p></header>
    <div class="two even"><div class="card stack pomo-card" data-q="card">
      <div class="card-head" style="margin:0"><h3>Quả cà chua hôm nay</h3><span class="hint" data-q="round"></span></div>
      <div class="seg pomo-seg" role="radiogroup" aria-label="Chế độ"><label><input type="radio" name="qmode" value="tap"><span>Tập trung</span></label><label><input type="radio" name="qmode" value="nghi"><span>Nghỉ ngắn</span></label><label><input type="radio" name="qmode" value="nghiDai"><span>Nghỉ dài</span></label></div>
      <div class="tomato" data-q="tom"><i class="tglow" aria-hidden="true"></i><svg viewBox="0 0 220 220" aria-hidden="true"><defs><radialGradient id="tomBody" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#d99a82"/><stop offset=".5" stop-color="#b8644c"/><stop offset="1" stop-color="#8f3f2e"/></radialGradient><linearGradient id="tomLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3b77f"/><stop offset="1" stop-color="#5d7142"/></linearGradient>
        <linearGradient id="qArcTap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b0604a"/><stop offset="1" stop-color="#b0604a"/></linearGradient><linearGradient id="qArcNghi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#71854f"/><stop offset="1" stop-color="#71854f"/></linearGradient><linearGradient id="qArcDai" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7890a6"/><stop offset="1" stop-color="#7890a6"/></linearGradient></defs>
        <circle class="ring t-track" cx="110" cy="110" r="102"/><circle class="ring t-arc" data-q="arc" cx="110" cy="110" r="102" transform="rotate(-90 110 110)" stroke="url(#qArcTap)" stroke-dasharray="640.88" stroke-dashoffset="0"/><circle class="t-knob" data-q="knob" cx="110" cy="8" r="7"/>
        <g class="tbody"><ellipse cx="110" cy="124" rx="70" ry="63" fill="url(#tomBody)"/><path d="M62 132q48 40 96 0" fill="none" stroke="#6d2c20" stroke-width="3" opacity=".18" stroke-linecap="round"/><ellipse cx="82" cy="100" rx="17" ry="9.5" fill="#fff" opacity=".38" transform="rotate(-32 82 100)"/><ellipse cx="68" cy="122" rx="5" ry="3.5" fill="#fff" opacity=".25" transform="rotate(-50 68 122)"/></g>
        <g class="tleaf"><path fill="url(#tomLeaf)" stroke="#5d7142" stroke-width="3" stroke-linejoin="round" d="M${pts.join(" L")}Z"/><rect x="106" y="42" width="8" height="20" rx="4" fill="#5d7142"/></g></svg>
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
/* Bộ đếm tự dừng khi trang bị ẩn (chuyển thẻ, thu nhỏ, khoá máy); học sinh phải tự bấm Tiếp tục khi quay lại */
function caAn() {
  if (!Q.running || Q.mode !== "tap") return;
  if (qLeft() <= 0) return qDone();
  Q.left = qLeft(); Q.running = false; Q.tuDung = true; saveQ(); qTick();
}
B.on("ready", () => { if (Q.tuDung) { Q.tuDung = false; saveQ(); } else if (Q.running && Q.mode === "tap" && document.visibilityState !== "visible") caAn(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Q.tuDung) { Q.tuDung = false; saveQ(); toast("Đồng hồ cà chua đã tạm dừng khi bạn rời trang. Bấm Tiếp tục khi bạn sẵn sàng học tiếp.", 7000); } });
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
    <p class="lede">Viết điều ước, đặt <b>hạn chót</b> rồi phóng nó lên trời. Làm được, sao hoá vàng và bay một vòng ra tận Sao Thổ. Quá hạn, sao rơi, và bạn có thể phóng lại.</p></header>
    <div class="sky" data-u="sky"><span class="meta" data-u="meta"></span><div class="cap" data-u="cap"></div><button type="button" class="tua" data-u="tua">Tua nhanh đêm</button></div>
    <p class="sky-nguon">Kéo ngang để nhìn quanh. Bầu trời này có thật: 19.000 ngôi sao lấy từ danh mục thiên văn, đúng vị trí và màu sắc khi nhìn từ Việt Nam. Ảnh Ngân Hà: <a href="https://www.eso.org/public/images/eso0932a/" target="_blank" rel="noopener">ESO/S. Brunier</a>. Ảnh Trái Đất, Mặt Trăng, Sao Thổ: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.vi" target="_blank" rel="noopener">CC BY 4.0</a>).</p>
    <div class="two" style="margin-top:16px">
      <form class="card" data-u="form" novalidate><h3>Phóng một vì sao</h3>
        <label>Điều bạn muốn hiện thực hoá<textarea data-u="txt" maxlength="200" placeholder="Ví dụ: Tự giải hết đề cương Hoá chương 3 mà không nhờ máy"></textarea></label>
        <label>Hạn chót<input type="datetime-local" data-u="han"></label>
        <div class="chips"><button type="button" data-d="1">Ngày mai</button><button type="button" data-d="7">1 tuần</button><button type="button" data-d="30">1 tháng</button></div>
        <button class="btn" type="submit">Phóng sao lên trời</button><p class="msg" data-u="msg"></p></form>
      <div class="card"><div class="card-head"><h3>Các vì sao của bạn</h3><span class="hint" data-u="sum"></span></div><div data-u="list"></div></div>
    </div></div></section>`));
  const u = {}; root.querySelectorAll("[data-u]").forEach(e => { u[e.dataset.u] = e; });
  sky = { u, anims: [] };
  // bầu trời vẽ tay chuyển động và các đoạn phim khi sao thành công hoặc rơi
  sky.eng = B.skyScene(u.sky, { wishes: () => B.data.uocMo.ds, pos: starPos, caption: showCap, roi: ND.uocMo.roi, thanh: ND.uocMo.thanh,
    done: w => { const x = B.data.uocMo.ds.find(y => y.id === w.id); if (x && !x.xem) { x.xem = true; B.save("uocMo"); } } });
  u.tua.onclick = () => { sky.eng.lapse && sky.eng.lapse(); };
  const toLocal = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
  const def = new Date(Date.now() + 7 * 864e5); def.setHours(21, 0, 0, 0); u.han.value = toLocal(def); u.han.min = toLocal(new Date());
  root.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const d = new Date(Date.now() + (+b.dataset.d) * 864e5); d.setHours(21, 0, 0, 0); u.han.value = toLocal(d); });
  u.form.addEventListener("submit", e => {
    e.preventDefault();
    const t = u.txt.value.trim(), han = new Date(u.han.value).getTime();
    if (!t) return msg(u.msg, "Hãy viết điều bạn muốn hiện thực hoá.", "err");
    if (!isFinite(han) || han <= Date.now() + 60000) return msg(u.msg, "Hạn chót phải ở trong tương lai.", "err");
    const w = { id: newId(), noiDung: t, han, tao: Date.now(), tt: "cho", luc: 0 }; B.data.uocMo.ds.push(w); B.save("uocMo");
    u.txt.value = ""; msg(u.msg, "Vì sao của bạn đang bay lên.", "ok"); skyAnim({ type: "rise", id: w.id, t: 0 }); skyList(); kick();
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
  if (!ds.length) u.list.append(h("p", { class: "empty", text: "Chưa có vì sao nào. Phóng vì sao đầu tiên ở khung bên cạnh." }));
  for (const w of ds.slice(0, 40)) {
    const left = w.han - Date.now(), d = new Date(w.han);
    const when = w.tt === "cho" ? (left > 864e5 ? "Còn " + Math.ceil(left / 864e5) + " ngày" : "Còn " + mmss(left / 1000)) + " · hạn " + hhmm(d) + " " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1) : w.tt === "thanh" ? "Đã thành hiện thực" : "Đã rơi khi quá hạn";
    const acts = h("div", { class: "acts" });
    if (w.tt === "cho") acts.append(h("button", { class: "btn sm", type: "button", text: "Đã làm được", onclick: () => { w.tt = "thanh"; w.luc = Date.now(); B.save("uocMo"); skyAnim({ type: "burst", id: w.id, t: 0 }); skyList(); kick(); } }));
    acts.append(armed("Xoá", "Xoá điều ước", () => { B.data.uocMo.ds = B.data.uocMo.ds.filter(x => x.id !== w.id); B.save("uocMo"); skyList(); kick(); }));
    u.list.append(h("div", { class: "wish" }, h("span", { class: "st" }, B.icon(w.tt === "thanh" ? "check" : w.tt === "roi" ? "x" : "sparkle")), h("div", null, h("p", { text: w.noiDung }), h("small", { text: when })), acts));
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

B.on("data", k => { const v = B.state.view; if (v === "chuoi-ngay" && (k === "nc" || !k)) renderStreak(); if (v === "ca-chua" && (k === "caChua" || !k) && qui) caShow(); if (v === "uoc-mo" && (k === "uocMo" || !k) && sky) skyList(); });

/* đồng hồ chung */
let lastSec = 0;
B.ticks.push(() => {
  if (P.on) petTick();
  if (Q.running) qTick();
  const sec = Math.floor(Date.now() / 30000); if (sec !== lastSec) { lastSec = sec; skyCheck(); if (sky && B.state.view === "uoc-mo") skyList(); }
});
B.on("ready", () => { if (P.on && P.mode !== "xong") { handleReturn(); keepAwake(); } });
})();
