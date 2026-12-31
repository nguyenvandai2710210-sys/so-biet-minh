/* Nhóm Tự lực: thú cưng tập trung, bầu trời ước mơ (không phần nào sinh xu). */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, s, frag, num, clamp, dm, dmy, todayKey, keyOf, parseKey, isKey, newId, msg, toast, armed, mmss, str, int, arr, pad, ttntLabel, hhmm } = B;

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
const saveP = () => { if (B.state.khach) return; try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) {} };
let wake = null;
const keepAwake = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible") wake = await navigator.wakeLock.request("screen"); } catch (e) { wake = null; } };
const releaseWake = () => { try { wake && wake.release(); } catch (e) {} wake = null; };
const focusSec = () => P.focusDone + (P.mode === "hoc" ? (Date.now() - P.start) / 1000 : 0);
const stageAt = f => { let i = 0; STAGES.forEach(([, a], k) => { if (f >= a) i = k; }); return Math.min(i, 9); };
let ui = null, pick = { loai: "meo" }, lastSceneKey = "";
function petInit(root) {
  if (SPECIES[B.data.batDau.thu]) pick.loai = B.data.batDau.thu;
  root.append(frag(`<section class="band"><div class="in">
    <header class="sec-head reveal"><p class="kicker g">Thú cưng tập trung</p><h2>Ấp một quả trứng. Nuôi nó bằng thời gian tự học.</h2>
    <p class="lede">Chọn một bạn nhỏ và thời gian học. Bạn càng tập trung, bé càng lớn. Nếu bạn rời trang quá <b>5 phút</b>, bé sẽ không qua khỏi.</p></header>
    <div class="two even">
      <div class="card stack" data-r="setup">
        <div class="pet-xem" data-r="xem" aria-hidden="true"></div>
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
      <div class="stack pet-ben"><div class="card pet-mirror" data-r="mirror"></div>
      <div class="card stack">
        <div class="card-head" style="margin:0"><h3>Gia đình thú cưng</h3><span class="hint" data-r="famSum"></span></div>
        <div class="family" data-r="family"></div>
        <div><h3 style="font-size:17px;margin-bottom:8px">Phụ kiện</h3><div class="acc-row" data-r="accs"></div><p class="hint" style="margin-top:8px">Phụ kiện chỉ để trang trí nên bạn chọn tự do, không tốn xu.</p></div>
      </div></div>
    </div></div></section>`));
  ui = {}; root.querySelectorAll("[data-r]").forEach(e => { ui[e.dataset.r] = e; });
  const xemBe = () => ui.xem.replaceChildren(B.petSVG(pick.loai, "happy", B.data.vi.deo));
  xemBe();
  for (const k in SPECIES) {
    const b = h("button", { type: "button", "aria-pressed": String(k === pick.loai), "data-k": k }, B.petSVG(k, "happy"), h("span", { text: SPECIES[k].ten }));
    b.onclick = () => { pick.loai = k; ui.species.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k === k))); xemBe(); };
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
  if (document.visibilityState === "hidden") { if (P.on && P.mode !== "xong") { P.hiddenAt = Date.now(); saveP(); } }
  else { handleReturn(); if (P.on && P.mode !== "xong") keepAwake(); }
});
B.view("thu-cung", { init: petInit, show() { petShow(); } });
B.on("data", k => { if ((k === "thuCung" || k === "vi" || k === "nc" || !k) && B.state.view === "thu-cung") { renderFamily(); renderMirror(); } });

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
  root.append(frag(`<div class="troi-mo"><div class="sky" data-u="sky"><span class="meta" data-u="meta"></span><div class="cap" data-u="cap"></div><button type="button" class="tua" data-u="tua">Tua nhanh đêm</button></div>
    <div class="in"><header class="sec-head"><p class="kicker p">Bầu trời ước mơ</p><h2>Thắp một vì sao cho mỗi điều bạn muốn làm được.</h2>
    <p class="lede">Viết điều ước, đặt <b>hạn chót</b> rồi phóng nó lên trời. Làm được, sao hoá vàng và bay một vòng ra tận Sao Thổ. Quá hạn, sao rơi, và bạn có thể phóng lại.</p></header></div></div>
  <section class="band"><div class="in">
    <div class="two">
      <form class="card" data-u="form" novalidate><h3>Phóng một vì sao</h3>
        <label>Điều bạn muốn hiện thực hoá<textarea data-u="txt" maxlength="200" placeholder="Ví dụ: Tự giải hết đề cương Hoá chương 3 mà không nhờ máy"></textarea></label>
        <label>Hạn chót<input type="datetime-local" data-u="han"></label>
        <div class="chips"><button type="button" data-d="1">Ngày mai</button><button type="button" data-d="7">1 tuần</button><button type="button" data-d="30">1 tháng</button></div>
        <button class="btn" type="submit">Phóng sao lên trời</button><p class="msg" data-u="msg"></p></form>
      <div class="card"><div class="card-head"><h3>Các vì sao của bạn</h3><span class="hint" data-u="sum"></span></div><div data-u="list"></div></div>
    </div>
    <p class="sky-nguon">Kéo ngang để nhìn quanh. Bầu trời này có thật: 19.000 ngôi sao lấy từ danh mục thiên văn, đúng vị trí và màu sắc khi nhìn từ Việt Nam. Dáng núi là núi Shuksan (Mỹ), dựng lại từ số liệu đo độ cao của <a href="https://www.usgs.gov/3d-elevation-program" target="_blank" rel="noopener">USGS</a> và màu mặt đất từ ảnh vệ tinh (chứa dữ liệu Copernicus Sentinel 2022 đã chỉnh sửa). Ảnh Ngân Hà: <a href="https://www.eso.org/public/images/eso0932a/" target="_blank" rel="noopener">ESO/S. Brunier</a>. Ảnh Trái Đất, Mặt Trăng, Sao Thổ: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.vi" target="_blank" rel="noopener">CC BY 4.0</a>).</p>
    </div></section>`));
  const u = {}; root.querySelectorAll("[data-u]").forEach(e => { u[e.dataset.u] = e; });
  sky = { u, anims: [] };
  // bầu trời vẽ tay chuyển động và các đoạn phim khi sao thành công hoặc rơi
  sky.eng = B.skyScene(u.sky, { wishes: () => B.data.uocMo.ds, pos: starPos, caption: showCap, roi: ND.uocMo.roi, thanh: ND.uocMo.thanh, tan: ND.uocMo.tan,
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
    acts.append(armed("Xoá", "Xoá điều ước", () => { B.data.uocMo.ds = B.data.uocMo.ds.filter(x => x.id !== w.id); B.save("uocMo"); if (w.tt === "cho" && sky.eng) sky.eng.shatter(w); skyList(); kick(); }));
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

B.on("data", k => { const v = B.state.view; if (v === "uoc-mo" && (k === "uocMo" || !k) && sky) skyList(); });

/* đồng hồ chung */
let lastSec = 0;
B.ticks.push(() => {
  if (P.on) petTick();
  const sec = Math.floor(Date.now() / 30000); if (sec !== lastSec) { lastSec = sec; skyCheck(); if (sky && B.state.view === "uoc-mo") skyList(); }
});
B.on("ready", () => { if (P.on && P.mode !== "xong") { handleReturn(); keepAwake(); } });
})();
