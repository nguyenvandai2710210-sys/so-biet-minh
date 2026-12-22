/* Nhóm Học tập (thẻ ghi nhớ, kiểm tra, kỳ thi, văn học, tư liệu) và trang Cảm hứng. */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, frag, num, signed, clamp, dmy, todayKey, addDays, parseKey, isKey, newId, msg, toast, armed, mmss, str, int, arr, pad, shuffle, gapClass, ttntLabel, parseScore } = B;

/* ================= THẺ GHI NHỚ ================= */
const normCard = c => c && typeof c === "object" && (c.t || c.d) ? { id: str(c.id, 40) || newId(), t: str(c.t, 300), d: str(c.d, 600), hop: int(c.hop, 1, 5, 1), cn: !!c.cn, sai: int(c.sai, 0, 99, 0) } : null;
B.defData("the", d => ({ daMau: !!(d && d.daMau), bo: arr(d, "bo").map(b => b && typeof b === "object" ? { id: str(b.id, 40) || newId(), ten: str(b.ten, 80) || "Bộ thẻ", mon: str(b.mon, 60), moTa: str(b.moTa, 200), the: arr(b, "the").map(normCard).filter(Boolean).slice(0, 500), tao: typeof b.tao === "number" ? b.tao : Date.now() } : null).filter(Boolean).slice(0, 100) }));
const FS = { screen: "list", deck: null, quiz: null };
let fRoot;
const deckOf = id => B.data.the.bo.find(b => b.id === id);
function ensureSample() {
  const d = B.data.the; if (d.daMau || d.bo.length) return;
  const m = ND.boTheMau; d.bo.push({ id: newId(), ten: m.ten, mon: m.mon, moTa: m.moTa, the: m.the.map(([t, dd]) => ({ id: newId(), t, d: dd, hop: 1 })), tao: Date.now() }); d.daMau = true; B.save("the");
}
function fShow(root) { fRoot = root; ensureSample(); renderF(); }
function head(k, t, lede) { return h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", text: lede }) : null); }
function renderF() {
  const wrap = h("div", { class: "in" }); const band = h("section", { class: "band" }, wrap);
  fRoot.replaceChildren(band);
  ({ list: fList, deck: fDeck, study: fStudy, setup: fSetup, quiz: fQuiz, result: fResult })[FS.screen](wrap);
}
const go = (screen, deck) => { FS.screen = screen; if (deck !== undefined) FS.deck = deck; renderF(); window.scrollTo({ top: 0 }); };
function fList(w) {
  w.append(head("Thẻ ghi nhớ", "Học để nhớ. Kiểm tra để biết.", "Tạo bộ thẻ cho mỗi môn, học bằng cách lật thẻ, rồi để trang tự tạo bài kiểm tra. Bạn dự đoán điểm trước khi làm, và kết quả được ghi vào nhật ký nghiên cứu."));
  const grid = h("div", { class: "decks" });
  const add = h("button", { class: "card lift up deck", type: "button", style: "align-items:center;justify-content:center;text-align:center;min-height:150px;color:var(--link);border:2px dashed var(--hair)" }, B.icon("plus"), h("b", { text: "Tạo bộ thẻ mới" }));
  add.onclick = () => editDeck(null);
  grid.append(add);
  for (const b of B.data.the.bo) {
    const m = b.the.length ? Math.round(100 * b.the.filter(c => c.hop >= 4).length / b.the.length) : 0;
    const c = h("article", { class: "card lift up spot deck", tabindex: "0", role: "button" }, h("span", { class: "chip", text: b.mon || "Chưa có môn" }), h("h3", { text: b.ten }), h("span", { class: "cnt", text: b.the.length + " thẻ · đã thuộc " + m + "%" }), b.moTa ? h("p", { class: "hint", text: b.moTa }) : null, h("div", { class: "bar" }, h("i", { style: "width:" + m + "%" })));
    c.onclick = () => go("deck", b.id); c.onkeydown = e => { if (e.key === "Enter") go("deck", b.id); };
    grid.append(c);
  }
  w.append(grid);
}
function editDeck(b) {
  const ten = h("input", { type: "text", maxlength: 80, value: b ? b.ten : "", placeholder: "Ví dụ: Từ vựng Unit 5" });
  const mon = h("select"); for (const m of B.MON) mon.append(h("option", { value: m, text: m, selected: b && b.mon === m ? true : null }));
  const mo = h("input", { type: "text", maxlength: 200, value: b ? b.moTa : "", placeholder: "Mô tả ngắn (không bắt buộc)" });
  const f = h("form", { novalidate: true }, h("label", null, "Tên bộ thẻ", ten), h("label", null, "Môn học", mon), h("label", null, "Mô tả", mo), h("button", { class: "btn", type: "submit", text: b ? "Lưu" : "Tạo bộ thẻ" }));
  const m = B.modal(b ? "Sửa bộ thẻ" : "Bộ thẻ mới", f);
  f.onsubmit = e => { e.preventDefault(); if (!ten.value.trim()) { ten.focus(); return; } if (b) { b.ten = ten.value.trim(); b.mon = mon.value; b.moTa = mo.value.trim(); } else { const nb = { id: newId(), ten: ten.value.trim(), mon: mon.value, moTa: mo.value.trim(), the: [], tao: Date.now() }; B.data.the.bo.unshift(nb); FS.deck = nb.id; FS.screen = "deck"; } B.save("the"); m.close(); renderF(); };
}
function fDeck(w) {
  const b = deckOf(FS.deck); if (!b) return go("list");
  w.append(h("button", { class: "btn-link", type: "button", onclick: () => go("list"), text: "‹ Tất cả bộ thẻ" }));
  w.append(head(b.mon || "Bộ thẻ", b.ten, b.moTa || null));
  const enough = b.the.length >= 2;
  w.append(h("div", { class: "chips onband", style: "gap:10px;margin-bottom:16px" },
    h("button", { class: "btn", type: "button", disabled: b.the.length ? null : true, onclick: () => startStudy(b, studyOrder(b), "Cả bộ thẻ"), text: "Học thẻ" }),
    weakOf(b).length ? h("button", { class: "btn tone-orange", type: "button", onclick: () => startStudy(b, shuffle(weakOf(b)).map(c => c.id), "Thẻ chưa nhớ"), text: "Học lại thẻ chưa nhớ · " + weakOf(b).length }) : null,
    wrongOf(b).length ? h("button", { class: "btn tone-pink", type: "button", onclick: () => startStudy(b, wrongOf(b).sort((x, y) => y.sai - x.sai).map(c => c.id), "Câu từng làm sai"), text: "Ôn câu làm sai · " + wrongOf(b).length }) : null,
    h("button", { class: "btn", type: "button", disabled: enough ? null : true, style: "background:#30b158", onclick: () => go("setup"), text: "Tạo bài kiểm tra" }),
    h("button", { class: "btn-soft", type: "button", onclick: () => editDeck(b), text: "Sửa thông tin" }),
    armed("Xoá bộ thẻ", "Xoá bộ thẻ", () => { B.data.the.bo = B.data.the.bo.filter(x => x.id !== b.id); B.save("the"); go("list"); }, "btn-soft")));
  const t = h("textarea", { maxlength: 300, placeholder: "Mặt trước: thuật ngữ, câu hỏi…", rows: 2 }), d = h("textarea", { maxlength: 600, placeholder: "Mặt sau: định nghĩa, đáp án…", rows: 2 });
  const fm = h("form", { class: "card", novalidate: true }, h("h3", { text: "Thêm thẻ" }), h("label", null, "Mặt trước", t), h("label", null, "Mặt sau", d), h("button", { class: "btn sm", type: "submit", text: "Thêm thẻ", style: "align-self:flex-start" }));
  fm.onsubmit = e => { e.preventDefault(); if (!t.value.trim() || !d.value.trim()) return toast("Điền cả hai mặt của thẻ."); b.the.push({ id: newId(), t: t.value.trim(), d: d.value.trim(), hop: 1 }); B.save("the"); renderF(); setTimeout(() => { const x = fRoot.querySelector("textarea"); if (x) x.focus(); }, 0); };
  const bulk = h("textarea", { rows: 6, placeholder: "Mỗi dòng một thẻ, ngăn cách bằng dấu |\nVí dụ:\nPhotosynthesis | Quang hợp\nOxi hoá | Quá trình nhường electron" });
  const bf = h("details", { class: "set" }, h("summary", { text: "Nhập nhiều thẻ cùng lúc" }), h("div", { class: "stack", style: "padding-bottom:14px" }, bulk, h("p", { class: "hint", text: "Chấp nhận dấu |, dấu tab hoặc “ - ” để ngăn cách mặt trước và mặt sau, giống cách dán từ Quizlet." }), h("button", { class: "btn sm", type: "button", style: "align-self:flex-start", text: "Nhập thẻ", onclick: () => {
    let n = 0; for (const line of bulk.value.split(/\r?\n/)) { const m = line.split(/\s*\|\s*|\t|\s+-\s+/); if (m.length >= 2 && m[0].trim() && m.slice(1).join(" - ").trim()) { b.the.push({ id: newId(), t: m[0].trim().slice(0, 300), d: m.slice(1).join(" - ").trim().slice(0, 600), hop: 1 }); n++; } }
    if (!n) return toast("Chưa tìm thấy dòng hợp lệ. Hãy dùng dạng: mặt trước | mặt sau"); B.save("the"); toast("Đã nhập " + n + " thẻ."); renderF(); } })));
  const list = h("div", { class: "card" }, h("div", { class: "card-head" }, h("h3", { text: "Các thẻ (" + b.the.length + ")" })), h("div", { class: "cardlist" }));
  const cl = list.lastChild;
  if (!b.the.length) cl.append(h("p", { class: "empty", text: "Bộ thẻ còn trống. Thêm thẻ đầu tiên ở khung bên cạnh." }));
  for (const c of b.the) cl.append(h("div", { class: "ci" }, h("b", { text: c.t }), h("span", { text: c.d }), h("div", { style: "display:flex;gap:4px;align-items:center" }, h("span", { class: "chip" + (c.cn ? " warn" : c.hop >= 4 ? " ok" : ""), text: c.cn ? "Chưa nhớ" : c.hop >= 4 ? "Đã thuộc" : "Hộp " + c.hop }), c.sai ? h("span", { class: "chip bad", title: "Số lần làm sai trong bài kiểm tra", text: "Sai " + c.sai }) : null, armed("Xoá", "Xoá thẻ", () => { b.the = b.the.filter(x => x.id !== c.id); B.save("the"); renderF(); }))));
  w.append(h("div", { class: "two" }, h("div", { class: "stack" }, fm, bf), list));
}
const studyOrder = b => shuffle(b.the).sort((x, y) => (y.cn - x.cn) || (x.hop - y.hop)).map(c => c.id);
const weakOf = b => b.the.filter(c => c.cn);
const wrongOf = b => b.the.filter(c => c.sai > 0);
function startStudy(b, order, ten) { FS.study = { order, i: 0, flip: false, ten, nho: [], quen: [] }; go("study"); }
function fStudy(w) {
  const b = deckOf(FS.deck), st = FS.study; if (!b || !st) return go("list");
  const ids = st.order.filter(id => b.the.some(c => c.id === id));
  st.nho = st.nho || []; st.quen = st.quen || [];
  w.append(h("button", { class: "btn-link", type: "button", onclick: () => go("deck"), text: "‹ " + b.ten }));
  if (st.i >= ids.length) {
    const n = st.nho.length, q = st.quen.length, pc = ids.length ? Math.round(100 * n / ids.length) : 0;
    const ring = h("div", { class: "fc-ring", style: "--p:" + pc }, h("b", { text: pc + "%" }), h("span", { text: "đã nhớ" }));
    const acts = h("div", { class: "chips", style: "gap:10px;justify-content:center" });
    if (q) acts.append(h("button", { class: "btn tone-orange", type: "button", text: "Học lại " + q + " thẻ chưa nhớ", onclick: () => startStudy(b, shuffle(st.quen.slice()), "Thẻ chưa nhớ") }));
    acts.append(h("button", { class: q ? "btn-soft" : "btn", type: "button", text: "Tạo bài kiểm tra", onclick: () => go("setup") }), h("button", { class: "btn-soft", type: "button", text: "Học lại cả bộ", onclick: () => startStudy(b, studyOrder(b), "Cả bộ thẻ") }));
    w.append(h("div", { class: "card gate fc-done" }, ring, h("h3", { text: q ? "Còn " + q + " thẻ cần ôn thêm" : "Tuyệt vời, bạn nhớ hết rồi!" }),
      h("p", { class: "hint", text: "Lượt này: nhớ " + n + " thẻ, chưa nhớ " + q + " thẻ. " + (q ? "Học lại ngay những thẻ chưa nhớ khi trí nhớ còn “nóng” sẽ giúp bạn nhớ lâu hơn." : "Hãy tự kiểm tra để biết mình nhớ thật đến đâu.") }), acts));
    return;
  }
  const c = b.the.find(x => x.id === ids[st.i]);
  const prog = h("div", { class: "fc-prog" }, h("i", { style: "width:" + (100 * st.i / ids.length) + "%" }));
  w.append(h("div", { class: "fc-top" }, h("span", { class: "chip", text: st.ten || "Học thẻ" }), h("span", { class: "hint", text: "Thẻ " + (st.i + 1) + " / " + ids.length }), h("span", { class: "fc-tally" }, h("b", { class: "ok", text: "✓ " + st.nho.length }), h("b", { class: "no", text: "↺ " + st.quen.length }))), prog);
  const card = h("div", { class: "flip" + (st.flip ? " on" : ""), tabindex: "0", role: "button", "aria-label": "Lật thẻ" }, h("div", { class: "inner" }, h("div", { class: "face" }, h("small", { text: "MẶT TRƯỚC" }), h("span", { text: c.t }), c.sai ? h("em", { class: "fc-flag", text: "Từng làm sai " + c.sai + " lần" }) : null), h("div", { class: "face back" }, h("small", { text: "MẶT SAU" }), h("span", { text: c.d }))));
  const flip = () => { st.flip = !st.flip; card.classList.toggle("on", st.flip); };
  card.onclick = () => { if (!card._drag) flip(); };
  const mark = ok => {
    if (card._gone) return; card._gone = true;
    c.hop = ok ? Math.min(5, c.hop + 1) : 1; c.cn = !ok; if (ok && c.sai) c.sai = Math.max(0, c.sai - 1);
    (ok ? st.nho : st.quen).push(c.id); B.save("the");
    card.classList.add(ok ? "out-r" : "out-l");
    setTimeout(() => { st.i++; st.flip = false; renderF(); }, B.reduced ? 0 : 260);
  };
  // vuốt thẻ: sang phải là đã nhớ, sang trái là chưa nhớ
  let sx = null;
  card.addEventListener("pointerdown", e => { sx = e.clientX; card._drag = false; });
  card.addEventListener("pointermove", e => { if (sx == null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 8) { card._drag = true; card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 30 + "deg)"; card.dataset.hint = dx > 0 ? "ok" : "no"; } });
  const up = e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; card.style.transform = ""; delete card.dataset.hint; if (Math.abs(dx) > 90) mark(dx > 0); setTimeout(() => { card._drag = false; }, 0); };
  card.addEventListener("pointerup", up); card.addEventListener("pointercancel", up);
  w.append(card, h("div", { class: "study-ctrl onband" }, h("button", { class: "btn-soft", type: "button", text: "↺ Chưa nhớ", onclick: () => mark(false) }), h("button", { class: "btn", type: "button", text: "Đã nhớ ✓", onclick: () => mark(true) })),
    h("p", { class: "hint", style: "text-align:center;margin-top:12px", text: "Bấm vào thẻ hoặc phím cách để lật · vuốt phải là đã nhớ, vuốt trái là chưa nhớ" }));
  card.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } if (e.key === "ArrowRight") mark(true); if (e.key === "ArrowLeft") mark(false); });
  setTimeout(() => card.focus({ preventScroll: true }), 30);
}
function fSetup(w) {
  const b = deckOf(FS.deck); if (!b) return go("list");
  w.append(h("button", { class: "btn-link", type: "button", onclick: () => go("deck"), text: "‹ " + b.ten }));
  w.append(head("Tạo bài kiểm tra", "Dự đoán trước. Làm bài. So sánh.", "Bài kiểm tra được tạo ngẫu nhiên từ bộ thẻ. Kết quả sẽ tự ghi vào Bài kiểm tra của nhóm Nghiên cứu."));
  const n = h("input", { type: "number", min: 1, max: Math.min(50, b.the.length), value: Math.min(10, b.the.length) });
  const time = h("input", { type: "number", min: 0, max: 120, value: 5 });
  const cb = (v, t, on) => h("label", { class: "toggle", style: "justify-content:flex-start;gap:10px" }, h("input", { type: "checkbox", value: v, checked: on ? true : null, style: "width:20px;height:20px" }), t);
  const types = h("div", { class: "stack", style: "gap:8px" }, cb("tn", "Trắc nghiệm 4 đáp án", b.the.length >= 4), cb("ds", "Đúng / Sai", true), cb("tl", "Tự luận (tự chấm theo đáp án)", false));
  const dir = h("select", null, h("option", { value: "td", text: "Hỏi mặt trước, trả lời mặt sau" }), h("option", { value: "dt", text: "Hỏi mặt sau, trả lời mặt trước" }), h("option", { value: "tron", text: "Trộn cả hai chiều" }));
  const ttnt = h("input", { type: "range", min: 0, max: 100, step: 10, value: 0 }), tv = h("b", { text: "0%" }), tl = h("span", { text: ttntLabel(0) });
  ttnt.oninput = () => { tv.textContent = ttnt.value + "%"; tl.textContent = ttntLabel(+ttnt.value); };
  const pred = h("input", { type: "number", min: 0, max: 10, step: .25, inputmode: "decimal", placeholder: "Ví dụ: 8" });
  const conf = h("div", { class: "seg", role: "radiogroup", "aria-label": "Mức tự tin" }); for (let i = 1; i <= 5; i++) conf.append(h("label", null, h("input", { type: "radio", name: "qconf", value: i, checked: i === 3 ? true : null }), h("span", { text: String(i) })));
  const m = h("p", { class: "msg" });
  const f = h("form", { class: "two", novalidate: true },
    h("div", { class: "card stack" }, h("h3", { text: "Cài đặt đề" }), h("div", { class: "row" }, h("label", null, "Số câu hỏi", n), h("label", null, "Thời gian (phút, 0 = không giới hạn)", time)), h("div", { class: "lab" }, "Hình thức câu hỏi", types), h("label", null, "Chiều hỏi", dir)),
    h("div", { class: "card stack" }, h("h3", { text: "Trước khi làm bài" }), h("div", { class: "lab" }, "Mức dùng TTNT khi ôn bộ thẻ này", h("div", { class: "rangeval" }, tv, tl), ttnt), h("label", null, "Bạn dự đoán được bao nhiêu điểm (0–10)?", pred), h("div", { class: "lab" }, "Bạn chắc chắn đến đâu?", conf), h("button", { class: "btn", type: "submit", text: "Bắt đầu làm bài" }), m));
  f.onsubmit = e => {
    e.preventDefault();
    const sel = [...types.querySelectorAll("input:checked")].map(x => x.value).filter(x => x !== "tn" || b.the.length >= 4);
    const p = parseScore(pred.value);
    if (!sel.length) return msg(m, "Chọn ít nhất một hình thức câu hỏi.", "err");
    if (pred.value.trim() === "" || p == null) return msg(m, "Hãy dự đoán điểm trước khi làm bài, từ 0 đến 10.", "err");
    FS.quiz = makeQuiz(b, int(+n.value, 1, Math.min(50, b.the.length), 5), sel, dir.value);
    Object.assign(FS.quiz, { pred: p, conf: +(conf.querySelector("input:checked") || { value: 3 }).value, ttnt: +ttnt.value, limit: int(+time.value, 0, 120, 0) * 60, start: Date.now(), i: 0, deckId: b.id });
    go("quiz");
  };
  w.append(f);
}
function makeQuiz(b, n, types, dir, only) {
  const cards = (only ? shuffle(b.the.filter(c => only.includes(c.id))) : shuffle(b.the)).slice(0, n), qs = [];
  for (const c of cards) {
    const fwd = dir === "td" || (dir === "tron" && Math.random() < .5);
    const q = fwd ? c.t : c.d, a = fwd ? c.d : c.t, pool = b.the.filter(x => x.id !== c.id).map(x => fwd ? x.d : x.t).filter(x => x !== a);
    let type = types[Math.floor(Math.random() * types.length)];
    if (type === "tn" && pool.length < 3) type = types.includes("ds") ? "ds" : "tl";
    if (type === "ds" && !pool.length) type = "tl";
    if (type === "tn") qs.push({ cid: c.id, type, q, a, opts: shuffle([a, ...shuffle(pool).slice(0, 3)]), ans: null });
    else if (type === "ds") { const right = Math.random() < .5; qs.push({ cid: c.id, type, q, a, shown: right ? a : shuffle(pool)[0], truth: right, ans: null }); }
    else qs.push({ cid: c.id, type, q, a, ans: "" });
  }
  return { qs };
}
function fQuiz(w) {
  const Z = FS.quiz; if (!Z) return go("list");
  const q = Z.qs[Z.i];
  const timer = h("span", { class: "qtimer", "data-qt": "1" });
  const dots = h("div", { class: "qdots" }); Z.qs.forEach((x, k) => dots.append(h("i", { class: (x.ans != null && x.ans !== "") ? "a" : "", title: "Câu " + (k + 1) })));
  w.append(h("div", { class: "qbar", style: "margin-bottom:16px" }, h("h3", { text: "Câu " + (Z.i + 1) + " / " + Z.qs.length }), dots, timer));
  const box = h("div", { class: "card quiz-q" });
  box.append(h("span", { class: "qn", text: q.type === "tn" ? "TRẮC NGHIỆM" : q.type === "ds" ? "ĐÚNG HAY SAI?" : "TỰ LUẬN" }));
  if (q.type === "ds") box.append(h("p", { class: "qt", style: "margin:0", text: q.q }), h("p", { style: "margin:0;font-size:18px;color:var(--muted)", text: "→ " + q.shown }));
  else box.append(h("p", { class: "qt", style: "margin:0", text: q.q }));
  if (q.type === "tn" || q.type === "ds") {
    const opts = h("div", { class: "opts" });
    (q.type === "tn" ? q.opts : ["Đúng", "Sai"]).forEach((o, k) => { const bt = h("button", { type: "button", class: q.ans === k ? "pick" : "", text: (q.type === "tn" ? "ABCD"[k] + ". " : "") + o }); bt.onclick = () => { q.ans = k; if (Z.i < Z.qs.length - 1) { Z.i++; } renderF(); }; opts.append(bt); });
    box.append(opts);
  } else { const ta = h("textarea", { rows: 4, placeholder: "Viết câu trả lời của bạn…" }); ta.value = q.ans || ""; ta.oninput = () => { q.ans = ta.value; }; box.append(ta); setTimeout(() => ta.focus(), 30); }
  w.append(box, h("div", { class: "study-ctrl onband" }, h("button", { class: "btn-soft", type: "button", disabled: Z.i ? null : true, text: "‹ Câu trước", onclick: () => { Z.i--; renderF(); } }), Z.i < Z.qs.length - 1 ? h("button", { class: "btn-soft", type: "button", text: "Câu sau ›", onclick: () => { Z.i++; renderF(); } }) : null, armed("Nộp bài", "Nộp bài", () => submitQuiz(), "btn")));
  tickQuiz();
}
function tickQuiz() {
  const Z = FS.quiz; if (!Z || FS.screen !== "quiz") return;
  const el = fRoot && fRoot.querySelector("[data-qt]"); if (!el) return;
  if (!Z.limit) { el.textContent = mmss((Date.now() - Z.start) / 1000); return; }
  const left = Z.limit - (Date.now() - Z.start) / 1000; el.textContent = "⏱ " + mmss(left); el.style.color = left < 30 ? "var(--bad)" : "";
  if (left <= 0) { toast("Hết giờ! Bài làm đã được nộp tự động."); submitQuiz(); }
}
B.ticks.push(() => { if (FS.screen === "quiz" && B.state.view === "the-ghi-nho") tickQuiz(); });
const normTxt = x => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function submitQuiz() {
  const Z = FS.quiz; if (!Z || Z.done) return; Z.done = true; Z.dur = Math.round((Date.now() - Z.start) / 1000);
  for (const q of Z.qs) {
    if (q.type === "tn") q.pt = q.ans != null && q.opts[q.ans] === q.a ? 1 : 0;
    else if (q.type === "ds") q.pt = q.ans != null && ((q.ans === 0) === q.truth) ? 1 : 0;
    else { const u = normTxt(q.ans), a = normTxt(q.a); q.pt = u && (u === a || (a.length > 3 && u.includes(a))) ? 1 : null; }
  }
  Z.saved = false; go("result");
}
function quizScore(Z) { const tot = Z.qs.length, got = Z.qs.reduce((s, q) => s + (q.pt || 0), 0); return Math.round(got / tot * 1000) / 100; }
function fResult(w) {
  const Z = FS.quiz, b = deckOf(Z && Z.deckId); if (!Z || !b) return go("list");
  const pending = Z.qs.filter(q => q.pt == null).length, sc = quizScore(Z), g = Z.pred - sc;
  w.append(h("button", { class: "btn-link", type: "button", onclick: () => go("deck"), text: "‹ " + b.ten }));
  w.append(head("Kết quả", pending ? "Còn " + pending + " câu tự luận cần bạn tự chấm" : "Điểm của bạn: " + num(sc), null));
  w.append(h("div", { class: "card", style: "margin-bottom:16px" }, h("div", { class: "result-big" },
    h("div", null, h("b", { text: num(Z.pred) }), h("span", { text: "Điểm dự đoán" })), h("div", null, h("b", { text: num(sc) }), h("span", { text: pending ? "Điểm tạm tính" : "Điểm thật" })),
    h("div", null, h("b", { class: "", style: "color:var(--" + gapClass(g) + ")", text: signed(g) }), h("span", { text: "Độ lệch tự tin" })), h("div", null, h("b", { style: "font-size:32px", text: mmss(Z.dur) }), h("span", { text: "Thời gian làm" }))),
    h("p", { class: "insight", text: pending ? "Chấm xong các câu tự luận bên dưới để có điểm chính thức." : B.reflect({ duDoan: Z.pred, thucTe: sc }) })));
  const list = h("div", { class: "stack" });
  Z.qs.forEach((q, k) => {
    const ok = q.pt === 1, part = q.pt === .5;
    const c = h("div", { class: "card stack", style: "gap:8px" }, h("span", { class: "qn", text: "Câu " + (k + 1) + (q.pt == null ? " · chờ chấm" : ok ? " · đúng" : part ? " · gần đúng" : " · sai"), style: "color:" + (q.pt == null ? "var(--muted)" : ok ? "var(--good)" : part ? "var(--over)" : "var(--bad)") }), h("b", { text: q.q }));
    if (q.type === "tn") c.append(h("p", { class: "hint", text: "Bạn chọn: " + (q.ans != null ? q.opts[q.ans] : "(bỏ trống)") }));
    if (q.type === "ds") c.append(h("p", { class: "hint", text: "Mệnh đề: " + q.shown + " · Bạn chọn: " + (q.ans == null ? "(bỏ trống)" : q.ans === 0 ? "Đúng" : "Sai") }));
    if (q.type === "tl") c.append(h("p", { class: "hint", text: "Bạn viết: " + (q.ans || "(bỏ trống)") }));
    c.append(h("p", { style: "margin:0", text: "Đáp án: " + q.a }));
    if (q.type === "tl" && !Z.saved) c.append(h("div", { class: "chips" }, ...[[1, "Đúng"], [.5, "Gần đúng"], [0, "Sai"]].map(([v, t]) => h("button", { type: "button", class: q.pt === v ? "on" : "", text: t, onclick: () => { q.pt = v; renderF(); } }))));
    list.append(c);
  });
  const save = h("button", { class: "btn", type: "button", disabled: pending || Z.saved ? true : null, text: Z.saved ? "Đã ghi vào nhật ký nghiên cứu" : "Ghi kết quả vào nhật ký nghiên cứu" });
  const markWrong = () => { if (Z.counted) return; Z.counted = true; for (const q of Z.qs) { const c = b.the.find(x => x.id === q.cid); if (!c) continue; if (q.pt === 1) c.sai = Math.max(0, c.sai - 1); else if (q.pt != null) { c.sai = Math.min(99, c.sai + 1); c.cn = true; c.hop = 1; } } B.save("the"); };
  save.onclick = () => { if (Z.saved) return; markWrong(); B.addTest({ mon: b.mon || b.ten, ngay: todayKey(), ttnt: Z.ttnt, duDoan: Z.pred, tuTin: Z.conf, thucTe: sc, nguon: "the" }); Z.saved = true; toast(B.reflect({ duDoan: Z.pred, thucTe: sc })); renderF(); };
  if (!pending && !Z.saved && !Z.autoSaved) { Z.autoSaved = true; if (Z.retry) { markWrong(); Z.saved = true; } else setTimeout(() => save.click(), 0); }
  const wrongIds = [...new Set(Z.qs.filter(q => q.pt != null && q.pt < 1 && q.cid).map(q => q.cid))];
  const redo = wrongIds.length && !pending ? [
    h("button", { class: "btn tone-orange", type: "button", text: "Ôn lại " + wrongIds.length + " thẻ làm sai", onclick: () => { markWrong(); startStudy(b, shuffle(wrongIds.slice()), "Câu vừa làm sai"); } }),
    h("button", { class: "btn tone-pink", type: "button", text: "Làm lại các câu sai", onclick: () => { markWrong(); const old = FS.quiz; FS.quiz = makeQuiz(b, wrongIds.length, [...new Set(old.qs.map(q => q.type))], "td", wrongIds); Object.assign(FS.quiz, { pred: old.pred, conf: old.conf, ttnt: old.ttnt, limit: 0, start: Date.now(), i: 0, deckId: b.id, retry: true }); go("quiz"); } })] : [];
  w.append(h("div", { class: "chips onband", style: "gap:10px;margin-bottom:16px" }, ...(Z.retry ? [] : [save]), ...redo, h("button", { class: "btn-soft", type: "button", text: "Làm bài mới", onclick: () => go("setup") }), h("a", { class: "btn-soft", href: "#bai-kiem-tra", text: "Xem trong Bài kiểm tra" })), list);
}
B.view("the-ghi-nho", { show: fShow });

/* ================= KỲ THI ================= */
B.defData("kythi", d => ({ ds: arr(d, "ds").map(x => x && isKey(x.tu) && isKey(x.den) ? { id: str(x.id, 40) || newId(), ten: str(x.ten, 80), tu: x.tu, den: x.den } : null).filter(Boolean).slice(-30) }));
const EXAM_HINTS = ["Kỳ thi tốt nghiệp THPT", "Học sinh giỏi quốc gia", "Học sinh giỏi cấp tỉnh", "IELTS", "Đánh giá năng lực (HSA)", "Đánh giá tư duy (TSA)", "Đánh giá năng lực ĐHQG TP.HCM", "Kiểm tra cuối học kỳ"];
const EXAM_BG = ["linear-gradient(135deg,#0a84ff,#5e5ce6)", "linear-gradient(135deg,#ff375f,#ff9f0a)", "linear-gradient(135deg,#30b158,#00a6a0)", "linear-gradient(135deg,#bf5af2,#5e5ce6)", "linear-gradient(135deg,#ff6b00,#e0281c)", "linear-gradient(135deg,#0a84ff,#00b8d9)"];
let eRoot;
function kyInit(root) {
  eRoot = root;
  root.append(frag(`<section class="band"><div class="in">
    <header class="sec-head reveal"><p class="kicker b">Đếm ngược kỳ thi</p><h2>Mỗi ngày đều đáng giá.</h2><p class="lede">Thêm những kỳ thi quan trọng và chọn ngày bắt đầu, ngày kết thúc trên lịch. Trang đếm ngược tối đa <b>1000 ngày</b>.</p></header>
    <div class="two"><form class="card" data-e="f" novalidate><h3>Thêm kỳ thi</h3>
      <label>Tên kỳ thi<input type="text" data-e="ten" maxlength="80" placeholder="Nhập tên hoặc chọn gợi ý" autocomplete="off"></label>
      <div class="chips" data-e="hints"></div>
      <div class="row"><label>Từ ngày<input type="date" data-e="tu"></label><label>Đến ngày<input type="date" data-e="den"></label></div>
      <button class="btn" type="submit">Thêm kỳ thi</button><p class="msg" data-e="msg"></p></form>
      <div class="exams" data-e="list"></div></div></div></section>`));
  const E = {}; root.querySelectorAll("[data-e]").forEach(x => { E[x.dataset.e] = x; }); eRoot.E = E;
  for (const n of EXAM_HINTS) E.hints.append(h("button", { type: "button", text: n, onclick: () => { E.ten.value = n; E.ten.focus(); } }));
  const max = addDays(todayKey(), 1000);
  E.tu.min = E.den.min = todayKey(); E.tu.max = E.den.max = max;
  E.tu.addEventListener("change", () => { E.den.min = E.tu.value || todayKey(); if (!E.den.value || E.den.value < E.tu.value) E.den.value = E.tu.value; });
  E.f.addEventListener("submit", e => {
    e.preventDefault();
    const ten = E.ten.value.trim(), tu = E.tu.value, den = E.den.value || tu, mx = addDays(todayKey(), 1000);
    if (!ten) return msg(E.msg, "Nhập tên kỳ thi hoặc chọn một gợi ý.", "err");
    if (!isKey(tu)) return msg(E.msg, "Chọn ngày bắt đầu trên lịch.", "err");
    if (tu < todayKey()) return msg(E.msg, "Ngày bắt đầu không thể ở trong quá khứ.", "err");
    if (tu > mx || den > mx) return msg(E.msg, "Chỉ đếm ngược được trong vòng 1000 ngày tới (đến " + dmy(mx) + ").", "err");
    if (den < tu) return msg(E.msg, "Ngày kết thúc phải sau hoặc trùng ngày bắt đầu.", "err");
    if (B.data.kythi.ds.length >= 30) return msg(E.msg, "Bạn đã có 30 kỳ thi. Hãy xoá bớt kỳ thi đã xong.", "err");
    B.data.kythi.ds.push({ id: newId(), ten, tu, den }); B.save("kythi");
    E.ten.value = ""; E.tu.value = ""; E.den.value = "";
    msg(E.msg, "Đã thêm. Còn " + Math.max(0, Math.round((parseKey(tu) - parseKey(todayKey())) / 864e5)) + " ngày đến " + ten + ".", "ok");
  });
}
function kyShow() {
  const E = eRoot.E, list = B.data.kythi.ds.slice().sort((a, b) => a.tu.localeCompare(b.tu));
  E.list.replaceChildren();
  if (!list.length) { E.list.append(h("div", { class: "card", style: "grid-column:1/-1" }, h("p", { class: "empty", text: "Chưa có kỳ thi nào. Thêm kỳ thi đầu tiên để bắt đầu đếm ngược." }))); return; }
  list.forEach((x, i) => {
    const card = h("div", { class: "exam lift up", style: "background:" + EXAM_BG[i % EXAM_BG.length], "data-tu": x.tu, "data-den": x.den });
    card.append(h("h3", { text: x.ten || "Kỳ thi" }), h("span", { class: "meta", text: dmy(x.tu) + (x.den !== x.tu ? " – " + dmy(x.den) : "") }), h("span", { class: "st glass" }), h("div", { class: "d" }), h("span", { class: "clock" }));
    card.append(armed("Xoá", "Xoá kỳ thi " + x.ten, () => { B.data.kythi.ds = B.data.kythi.ds.filter(y => y.id !== x.id); B.save("kythi"); }, "del"));
    E.list.append(card);
  });
  tickExams();
}
function tickExams() {
  if (!eRoot || B.state.view !== "ky-thi") return;
  const now = new Date();
  eRoot.querySelectorAll(".exam").forEach(card => {
    const tu = parseKey(card.dataset.tu), den = parseKey(card.dataset.den); tu.setHours(0, 0, 0, 0); den.setHours(23, 59, 59, 999);
    const st = card.querySelector(".st"), d = card.querySelector(".d"), ck = card.querySelector(".clock");
    if (now < tu) { const ms = tu - now, days = Math.floor(ms / 864e5), rest = ms - days * 864e5; st.textContent = "Sắp diễn ra"; d.replaceChildren(String(days), h("small", { text: "ngày" })); ck.textContent = "và " + pad(Math.floor(rest / 36e5)) + ":" + pad(Math.floor(rest % 36e5 / 6e4)) + ":" + pad(Math.floor(rest % 6e4 / 1e3)); }
    else if (now <= den) { const n = Math.round((den - tu) / 864e5), i = Math.floor((now - tu) / 864e5) + 1; st.textContent = "Đang diễn ra"; d.replaceChildren("Ngày " + i, h("small", { text: "/ " + n })); ck.textContent = "Chúc bạn làm bài thật tốt!"; }
    else { st.textContent = "Đã kết thúc"; d.replaceChildren("✓"); ck.textContent = "Bạn đã hoàn thành kỳ thi này."; }
  });
}
let es = 0; B.ticks.push(() => { const t = Math.floor(Date.now() / 1000); if (t !== es) { es = t; tickExams(); } });
B.view("ky-thi", { init: kyInit, show: kyShow });

/* ================= VĂN HỌC ================= */
const VH = { tab: "danChung", truong: "Tất cả", td: "all", cd: "all" };
const SCHOOLS = ["ĐHSP Hà Nội", "ĐHSP Hà Nội 2", "ĐHSP Huế", "ĐHSP TP.HCM", "ĐHKHXH&NV Hà Nội", "ĐHKHXH&NV TP.HCM"];
// chuẩn hoá nhóm nghiên cứu (dữ liệu cũ dùng “Gần đề tài”, “Văn học hay”)
const ncTopic = x => /gần|liên quan/i.test(x.chuDe || "") ? "de-tai" : /văn/i.test(x.chuDe || "") ? "van-hoc" : "khac";
const NC_TOPIC = { "de-tai": "Liên quan đến đề tài", "van-hoc": "Văn học" };
const artOf = x => ND.hinh[x.hinh || ((ND.danChung.find(d => d.id === x.id) || {}).hinh)] || "";
const pool = () => [...B.content("danChung").map(x => Object.assign({ k: "dc" }, x)), ...B.content("trichDan").map(x => Object.assign({ k: "td" }, x))];
const copyBtn = text => h("button", { class: "btn-link", type: "button", text: "Sao chép", onclick: async () => { try { await navigator.clipboard.writeText(text); toast("Đã sao chép."); } catch (e) { toast("Trình duyệt chưa cho sao chép, hãy bôi đen để chép."); } } });
function itemCard(x) {
  if (x.k === "td" || x.cau) return h("article", { class: "card lift spot" }, h("span", { class: "kind", text: (x.chuDe || "TRÍCH DẪN").toUpperCase() }), h("p", { class: "quote", text: x.cau }), h("p", { class: "src", text: "— " + x.tacGia + (x.xuatXu ? ", " + x.xuatXu : "") }), h("div", { class: "foot" }, copyBtn("“" + x.cau + "” — " + x.tacGia)));
  // dẫn chứng dài: hiện 6 dòng đầu, bấm "Đọc tiếp" để xem hết
  const long = (x.noiDung || "").length > 360, body = h("p", { class: long ? "clamp" : null, text: x.noiDung });
  const more = long ? h("button", { class: "btn-link", type: "button", text: "Đọc tiếp", onclick: e => { const o = body.classList.toggle("open"); e.currentTarget.textContent = o ? "Thu gọn" : "Đọc tiếp"; } }) : null;
  const art = artOf(x);
  return h("article", { class: "card lift spot dc-card" }, art ? h("figure", { class: "dc-ill", html: art }) : null, h("span", { class: "kind", text: (x.chuDe || "DẪN CHỨNG").toUpperCase() }), h("h3", { text: x.tieuDe }), body, x.dung ? h("p", { class: "tie", text: "Cách dùng: " + x.dung }) : null, h("div", { class: "foot" }, more, copyBtn(x.tieuDe + ": " + x.noiDung)));
}
function vhShow(root) {
  const v = B.data.vi, all = pool(), owned = all.filter(x => v.moKhoa.includes(x.id)), locked = all.filter(x => !v.moKhoa.includes(x.id));
  const w = h("div", { class: "in" });
  root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Văn học · Nghị luận xã hội", "Dẫn chứng thật. Trích dẫn đúng.", "Kho dẫn chứng và trích dẫn có nguồn rõ ràng cho bài nghị luận xã hội, cùng các bài báo và nghiên cứu của các trường Đại học Sư phạm và Đại học Khoa học Xã hội và Nhân văn. Đổi xu trong Ví xu để mở thêm dẫn chứng và trích dẫn."));
  const luot = B.XU && B.state.mode === "cloud" ? B.XU.luotMo() : [];
  const reward = h("div", { class: "card reward", style: "margin-bottom:16px" }, h("div", null, h("h3", { text: "Đã mở " + owned.length + " / " + all.length + " dẫn chứng và trích dẫn" }), h("p", { class: "hint", text: luot.length ? "Bạn có " + luot.length + " lượt mở từ phần thưởng đã đổi." : "Xu đến từ độ khớp giữa điểm dự đoán và điểm thật. Đổi phần thưởng “mở dẫn chứng” trong Ví xu để có thêm lượt mở." })));
  const acts = h("div", { class: "chips", style: "gap:10px" });
  if (!v.chao) acts.append(h("button", { class: "btn", type: "button", text: "Nhận 3 tư liệu chào mừng", onclick: () => { v.chao = true; spin(3, true); } }));
  if (luot.length) acts.append(h("button", { class: "btn", type: "button", disabled: locked.length ? null : true, text: locked.length ? "Mở " + luot[0].n + " tư liệu" : "Bạn đã mở hết", onclick: () => { v.daMo.push(luot[0].id); spin(luot[0].n); } }));
  else acts.append(h("a", { class: "btn" + (v.chao ? "" : " ghost"), href: "#vi-xu", text: locked.length ? "Đổi xu lấy lượt mở" : "Bạn đã mở hết" }));
  reward.append(acts); w.append(reward);
  function spin(n, free) {
    const lk = pool().filter(x => !B.data.vi.moKhoa.includes(x.id)), got = shuffle(lk).slice(0, n);
    got.forEach(x => B.data.vi.moKhoa.push(x.id));
    VH.reveal = { got, free, at: Date.now() };
    B.save("vi"); vhShow(root);
    toast(free ? "Bạn nhận được " + got.length + " tư liệu chào mừng!" : "Đã mở " + got.length + " tư liệu mới.");
  }
  if (VH.reveal) {
    const R = VH.reveal, fresh = Date.now() - R.at < 800, row = h("div", { class: "spin-row" });
    R.got.forEach((x, i) => { const c = h("div", { class: "spin-card" + (fresh ? "" : " open") }, h("div", { class: "inner" }, h("div", { class: "face front", text: "?" }), h("div", { class: "face back" }, ...itemCard(x).childNodes))); row.append(c); if (fresh) setTimeout(() => c.classList.add("open"), 400 + i * 450); });
    w.append(h("div", { class: "card", style: "margin-bottom:16px" }, h("div", { class: "card-head" }, h("h3", { text: R.free ? "Quà chào mừng của bạn" : "Bạn vừa mở được" }), h("button", { class: "btn-link", type: "button", text: "Ẩn", onclick: () => { VH.reveal = null; vhShow(root); } })), row));
  }
  const tabs = h("div", { class: "seg filters", role: "radiogroup", style: "max-width:760px;margin-bottom:22px" });
  for (const [k, t] of [["danChung", "Dẫn chứng"], ["trichDan", "Trích dẫn"], ["baiBao", "Bài báo"], ["nghienCuu", "Nghiên cứu"], ["gopY", "Góp ý tưởng"]]) tabs.append(h("label", null, h("input", { type: "radio", name: "vhtab", value: k, checked: VH.tab === k ? true : null, onchange: () => { VH.tab = k; vhShow(root); } }), h("span", { text: t })));
  w.append(tabs);
  const grid = h("div", { class: "res" });
  if (VH.tab === "trichDan") {
    // trích dẫn: một dãy dài, mỗi dòng một câu; rê chuột tới đâu dòng đó nhô lên và phát sáng
    const kind = x => x.loai === "vh" ? "vh" : "xh", ok = x => VH.td === "all" || kind(x) === VH.td;
    const all2 = pool().filter(x => x.k === "td"), cnt = k => all2.filter(x => k === "all" || kind(x) === k).length;
    const ch = h("div", { class: "chips", style: "margin-bottom:16px" });
    [["all", "Tất cả"], ["xh", "Nghị luận xã hội"], ["vh", "Lí luận văn học"]].forEach(([k, t]) => ch.append(h("button", { type: "button", class: VH.td === k ? "on" : "", text: t + " · " + cnt(k), onclick: () => { VH.td = k; vhShow(root); } })));
    w.append(ch);
    const list = h("div", { class: "qlist" }), mine = owned.filter(x => x.k === "td" && ok(x)), lk = locked.filter(x => x.k === "td" && ok(x));
    mine.forEach((x, i) => list.append(h("article", { class: "qrow spot", style: "--i:" + Math.min(i, 16) },
      h("span", { class: "qmark", text: "“" }),
      h("div", { class: "qmain" }, h("p", { class: "quote", text: x.cau }), h("p", { class: "src" }, h("b", { text: "— " + x.tacGia }), x.xuatXu ? ", " + x.xuatXu : "")),
      h("div", { class: "qside" }, h("span", { class: "kind" + (kind(x) === "vh" ? " lit" : ""), text: x.chuDe || "" }), copyBtn("“" + x.cau + "” — " + x.tacGia + (x.xuatXu ? ", " + x.xuatXu : ""))))));
    if (lk.length) list.append(h("div", { class: "qrow locked" }, h("span", { class: "qmark", text: "🔒" }), h("div", { class: "qmain" }, h("p", { class: "quote", text: "Còn " + lk.length + " trích dẫn chưa mở" }), h("p", { class: "src", text: "Chủ đề: " + [...new Set(lk.map(x => x.chuDe).filter(Boolean))].slice(0, 12).join(" · ") + (lk.length > 12 ? "…" : "") })), h("div", { class: "qside" }, h("span", { class: "hint", text: "Quay 3 tư liệu ở phía trên để mở thêm" }))));
    if (!mine.length && !lk.length) list.append(h("p", { class: "empty", text: "Chưa có mục nào." }));
    w.append(list);
  } else if (VH.tab === "danChung") {
    const key = "dc", mine = owned.filter(x => x.k === key), lk = locked.filter(x => x.k === key);
    for (const x of mine) grid.append(itemCard(x));
    for (const x of lk) { const art = artOf(x); grid.append(h("article", { class: "card locked-card lift" + (art ? " has-ill" : "") }, art ? h("figure", { class: "dc-ill", html: art, "aria-hidden": "true" }) : null, h("div", { class: "lk-in" }, h("b", { class: "lk-ic", html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h.5A2.5 2.5 0 0 1 20 12.5v6a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-6A2.5 2.5 0 0 1 6.5 10zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>' }), h("p", { class: "hint", text: (x.chuDe || "") + " · chưa mở" })))); }
    if (!mine.length && !lk.length) grid.append(h("p", { class: "empty", text: "Chưa có mục nào." }));
  } else if (VH.tab === "baiBao") {
    for (const x of B.content("baiBao")) grid.append(h("article", { class: "card lift spot" }, h("span", { class: "kind bao", text: "BÁO CHÍ" }), h("h3", { text: x.tieuDe }), h("p", { class: "src", text: x.nguon }), h("p", { text: x.y }), h("div", { class: "foot" }, h("a", { href: x.url, target: "_blank", rel: "noopener noreferrer", text: "Đọc bài ↗" }))));
  } else if (VH.tab === "nghienCuu") {
    const ds = B.content("nghienCuu"), others = [...new Set(ds.map(x => x.truong))].filter(t => !SCHOOLS.includes(t));
    const okT = x => VH.cd === "all" || ncTopic(x) === VH.cd, okS = x => VH.truong === "Tất cả" || x.truong === VH.truong;
    const tch = h("div", { class: "chips topic-chips", style: "margin-bottom:10px" });
    [["all", "Tất cả chủ đề"], ["de-tai", NC_TOPIC["de-tai"]], ["van-hoc", NC_TOPIC["van-hoc"]]].forEach(([k, t]) => tch.append(h("button", { type: "button", class: "tc-" + k + (VH.cd === k ? " on" : ""), onclick: () => { VH.cd = k; vhShow(root); } }, h("span", { text: t }), h("small", { text: String(ds.filter(x => (k === "all" || ncTopic(x) === k) && okS(x)).length) }))));
    const sch = h("div", { class: "chips", style: "margin-bottom:18px" });
    ["Tất cả", ...SCHOOLS, ...others].forEach(t => { const n = ds.filter(x => (t === "Tất cả" || x.truong === t) && okT(x)).length; if (!n && t !== "Tất cả" && VH.truong !== t) return; sch.append(h("button", { type: "button", class: VH.truong === t ? "on" : "", onclick: () => { VH.truong = t; vhShow(root); } }, h("span", { text: t }), h("small", { text: String(n) }))); });
    w.append(tch, sch);
    const shown = ds.filter(x => okT(x) && okS(x));
    shown.forEach((x, i) => { const tp = ncTopic(x); grid.append(h("article", { class: "card lift spot nc-card", style: "--i:" + Math.min(i, 12) }, h("div", { class: "kinds" }, h("span", { class: "kind school", text: x.truong }), NC_TOPIC[tp] ? h("span", { class: "kind " + (tp === "van-hoc" ? "lit" : "topic"), text: NC_TOPIC[tp] }) : null), h("h3", { text: x.tieuDe }), h("p", { class: "src", text: x.tacGia + " · " + x.xuatBan }), h("p", { text: x.y }), h("div", { class: "foot" }, h("a", { href: x.url, target: "_blank", rel: "noopener noreferrer", text: "Đọc nghiên cứu ↗" })))); });
    if (!shown.length) grid.append(h("p", { class: "empty", text: "Chưa có nghiên cứu nào trong nhóm này." }));
  } else {
    gopShow(w);
    return;
  }
  w.append(grid, h("p", { class: "hint", style: "margin-top:16px", text: "Liên kết mở ở thẻ mới. Khi dẫn trong bài viết, hãy ghi rõ nguồn và kiểm tra lại số liệu ở bài gốc." }));
}
/* ---------- Góp ý tưởng: gửi lên, chờ quản trị duyệt rồi mới đăng ---------- */
const GOP_LOAI = [["dc", "Dẫn chứng"], ["td", "Trích dẫn"], ["y", "Ý tưởng bài viết"], ["khac", "Khác"]];
const gopTen = k => (GOP_LOAI.find(x => x[0] === k) || GOP_LOAI[3])[1];
const GOP = { loai: "dc", list: null, mine: null, at: 0 };
function gopCard(x, mine) {
  const st = x.trangThai === "duyet";
  return h("article", { class: "card lift spot gop-card" + (st ? "" : " pending") },
    h("div", { class: "kinds" }, h("span", { class: "kind gop-" + x.loai, text: gopTen(x.loai) }), mine ? h("span", { class: "kind " + (st ? "ok" : "wait"), text: st ? "Đã đăng" : "Chờ duyệt" }) : null),
    h("h3", { text: x.tieuDe }), h("p", { class: "quote-plain", text: x.noiDung }), x.nguon ? h("p", { class: "src", text: "Nguồn: " + x.nguon }) : null,
    h("div", { class: "foot" }, h("span", { class: "hint" }, mine ? "Bạn · " : "", !mine && x.tacGia ? B.nameEl(x.tacGia) : null, " · " + B.ago(x.duyetAt || x.at)),
      st ? copyBtn(x.tieuDe + ": " + x.noiDung + (x.nguon ? " (Nguồn: " + x.nguon + ")" : "")) : mine ? armed("Rút lại", "Rút ý tưởng", async () => { try { await B.fb.deleteDoc(B.fb.doc(B.fb.db, "gopY", x.id)); GOP.mine = null; B.rerender(); } catch (e) { toast("Chưa rút lại được."); } }) : null));
}
function gopShow(w) {
  const F = B.fb, cloud = S2().mode === "cloud" && S2().uid && F;
  w.append(h("div", { class: "card gop-intro" }, h("div", { class: "gi-ic", html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26A7 7 0 0 0 12 2zm-2 19h4a1 1 0 0 1 0 2h-4a1 1 0 0 1 0-2z"/></svg>' }),
    h("div", null, h("h3", { text: "Cùng làm giàu kho văn học" }), h("p", { class: "hint", text: "Bạn có một dẫn chứng hay, một câu trích dẫn đắt giá hay một ý tưởng cho bài viết? Gửi lên đây. Quản trị viên sẽ đọc, kiểm tra nguồn và duyệt; ý tưởng được duyệt sẽ được đăng để mọi người cùng học." }))));
  const cols = h("div", { class: "two gop-two" }); w.append(cols);
  const left = h("div", { class: "stack" }), right = h("div", { class: "stack" }); cols.append(left, right);
  if (!cloud) left.append(B.gate("Đăng nhập để góp ý tưởng", "Ý tưởng được gắn với tài khoản của bạn để quản trị viên liên hệ khi cần và để bạn theo dõi trạng thái duyệt."));
  else {
    const seg = h("div", { class: "seg", role: "radiogroup", "aria-label": "Loại ý tưởng" });
    GOP_LOAI.forEach(([k, t]) => seg.append(h("label", null, h("input", { type: "radio", name: "goploai", value: k, checked: GOP.loai === k ? true : null, onchange: () => { GOP.loai = k; } }), h("span", { text: t }))));
    const tieu = h("input", { type: "text", maxlength: 120, placeholder: "Ví dụ: Bà Nguyễn Thị Định – vị nữ tướng đầu tiên" });
    const nd = h("textarea", { rows: 6, maxlength: 2000, placeholder: "Viết dẫn chứng, câu trích dẫn hoặc ý tưởng của bạn. Nêu rõ sự việc, con số, thời gian nếu có." });
    const ng = h("input", { type: "text", maxlength: 300, placeholder: "Sách, bài báo hoặc đường dẫn (không bắt buộc nhưng rất nên có)" });
    const cnt = h("small", { class: "hint", text: "0 / 2000" }); nd.oninput = () => { cnt.textContent = nd.value.length + " / 2000"; };
    const m = h("p", { class: "msg" });
    const f = h("form", { class: "card stack", novalidate: true }, h("h3", { text: "Gửi ý tưởng mới" }), h("div", { class: "lab" }, "Loại", seg), h("label", null, "Tiêu đề", tieu), h("label", null, "Nội dung", nd, cnt), h("label", null, "Nguồn", ng),
      h("button", { class: "btn", type: "submit", text: "Gửi để quản trị duyệt" }), m);
    f.onsubmit = async e => {
      e.preventDefault();
      if (S2().banned) return msg(m, "Tài khoản của bạn đang bị khoá.", "err");
      if (tieu.value.trim().length < 4 || nd.value.trim().length < 20) return msg(m, "Hãy viết tiêu đề và nội dung rõ ràng hơn (nội dung từ 20 ký tự).", "err");
      const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
      try { await F.addDoc(F.collection(F.db, "gopY"), { tacGia: S2().uid, loai: GOP.loai, tieuDe: tieu.value.trim().slice(0, 120), noiDung: nd.value.trim().slice(0, 2000), nguon: ng.value.trim().slice(0, 300), trangThai: "cho", at: Date.now() }); toast("Đã gửi! Ý tưởng sẽ được đăng sau khi quản trị viên duyệt."); GOP.mine = null; B.rerender(); }
      catch (er) { btn.disabled = false; msg(m, "Chưa gửi được. Hãy thử lại sau.", "err"); }
    };
    left.append(f);
    const mineBox = h("div", { class: "stack" }, h("h3", { class: "sub-h", text: "Ý tưởng của bạn" }));
    left.append(mineBox);
    const drawMine = () => { mineBox.querySelectorAll(".gop-card,.empty").forEach(x => x.remove()); if (!GOP.mine.length) mineBox.append(h("p", { class: "empty", text: "Bạn chưa gửi ý tưởng nào." })); GOP.mine.forEach(x => mineBox.append(gopCard(x, true))); };
    if (GOP.mine) drawMine(); else F.getDocs(F.query(F.collection(F.db, "gopY"), F.where("tacGia", "==", S2().uid), F.limit(50))).then(sn => { GOP.mine = sn.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => b.at - a.at); drawMine(); }).catch(() => { GOP.mine = []; drawMine(); });
  }
  const pub = h("div", { class: "stack" }, h("h3", { class: "sub-h", text: "Ý tưởng đã được đăng" }));
  right.append(pub);
  const drawPub = () => { pub.querySelectorAll(".gop-card,.empty").forEach(x => x.remove()); if (!GOP.list.length) pub.append(h("p", { class: "empty", text: "Chưa có ý tưởng nào được đăng. Hãy là người đầu tiên!" })); GOP.list.forEach(x => pub.append(gopCard(x, false))); };
  // hiện ngay danh sách đã có, rồi tải lại ngầm để thấy ý tưởng vừa được duyệt
  if (GOP.list) drawPub();
  if (F && (!GOP.list || Date.now() - GOP.at > 8000)) F.getDocs(F.query(F.collection(F.db, "gopY"), F.where("trangThai", "==", "duyet"), F.limit(100))).then(sn => { GOP.list = sn.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.duyetAt || b.at) - (a.duyetAt || a.at)); GOP.at = Date.now(); if (pub.isConnected) drawPub(); }).catch(() => { if (!GOP.list) { GOP.list = []; drawPub(); } });
  else if (!F) { GOP.list = []; drawPub(); }
}
const S2 = () => B.state;
B.on("auth", () => { GOP.mine = null; GOP.list = null; });
B.view("van-hoc", { show: vhShow });
B.vhOpen = tab => { VH.tab = tab; if (B.state.view === "van-hoc") B.rerender(); else B.go("van-hoc"); };
B.openDeck = id => { FS.screen = "deck"; FS.deck = id; if (B.state.view === "the-ghi-nho") renderF(); else B.go("the-ghi-nho"); };
B.openWriter = (k, id) => { const x = (ND.nhaVan[k] || []).find(w => w.id === id); CH.the = "nha-van"; CH.ky = k; B.go("nha-van-" + k); if (x) setTimeout(() => writerOpen(x), 280); };

/* ================= TƯ LIỆU ================= */
B.defData("tuLieuXem", d => ({ ds: arr(d, "ds").filter(x => typeof x === "string").slice(0, 200) }));
const TL = { loc: "tatca" };
const KIND = { video: "VIDEO", nghiencuu: "NGHIÊN CỨU", bao: "BÁO CHÍ" };
function tlShow(root) {
  const items = B.content("tuLieu"), seen = B.data.tuLieuXem.ds;
  const done = items.filter(x => seen.includes(x.id)).length;
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band alt" }, w));
  w.append(head("Tư liệu", "Dùng quá mức thì sao?", "Video, nghiên cứu và bài báo về hệ quả của việc lạm dụng TTNT tạo sinh. Mỗi mục có tóm tắt ngắn để bạn nắm ý chính. Liên kết mở ở thẻ mới, một số nguồn viết bằng tiếng nước ngoài."));
  w.append(h("div", { class: "card reward", style: "margin-bottom:18px" }, h("div", { style: "flex:1;min-width:220px" }, h("h3", { text: done >= items.length ? "Bạn đã xem hết " + items.length + " tư liệu" : "Bạn đã xem " + done + " trên " + items.length + " tư liệu" }), h("div", { class: "fbar", style: "max-width:none;margin-top:10px" }, h("div", { class: "tr" }, h("i", { style: "width:" + Math.round(100 * done / Math.max(1, items.length)) + "%;--n1:#34c759;--n2:#00c7be" })), h("span", { class: "hint", text: "Đã xem " + done + " / " + items.length + ". Đánh dấu “Đã xem” sau khi đọc hoặc xem xong." })))));
  const seg = h("div", { class: "seg filters", style: "max-width:560px;margin-bottom:22px" });
  for (const [k, t] of [["tatca", "Tất cả"], ["video", "Video"], ["nghiencuu", "Nghiên cứu"], ["bao", "Báo chí"]]) seg.append(h("label", null, h("input", { type: "radio", name: "tlloc", value: k, checked: TL.loc === k ? true : null, onchange: () => { TL.loc = k; tlShow(root); } }), h("span", { text: t })));
  w.append(seg);
  const grid = h("div", { class: "res" });
  for (const r of items.filter(r => TL.loc === "tatca" || r.loai === TL.loc)) {
    const cb = h("input", { type: "checkbox" }); cb.checked = seen.includes(r.id);
    cb.onchange = () => {
      const d = B.data.tuLieuXem; if (cb.checked) { if (!d.ds.includes(r.id)) d.ds.push(r.id); } else d.ds = d.ds.filter(x => x !== r.id);
      B.save("tuLieuXem");
      tlShow(root);
    };
    grid.append(h("article", { class: "card lift spot" }, h("span", { class: "kind " + r.loai, text: KIND[r.loai] || "" }), h("h3", { text: r.tieuDe }), h("p", { class: "src", text: r.nguon }), h("p", { text: r.y }), r.tie ? h("p", { class: "tie", text: r.tie }) : null,
      h("div", { class: "foot" }, h("a", { href: r.url, target: "_blank", rel: "noopener noreferrer", text: (r.loai === "video" ? "Xem video" : "Đọc bài") + " ↗" }), h("label", { class: "seen" }, cb, "Đã xem"))));
  }
  w.append(grid);
}
B.view("tu-lieu", { show: tlShow });

/* ================= CẢM HỨNG ================= */
const CH = { the: "tat-ca", ky: "trung-dai", arg: undefined };
const CH_TABS = [["tat-ca", "Tất cả"], ["hien-dai", "Hiện đại"], ["lich-su", "Lịch sử"], ["the-gioi", "Thế giới"]];
function chSetHash() {
  const hs = CH.the === "nha-van" ? "nha-van-" + CH.ky : "cam-hung";
  history.replaceState(null, "", "#" + hs); B.state.arg = CH.the === "nha-van" ? hs : null; CH.arg = B.state.arg; if (B.refreshLnav) B.refreshLnav();
}
function chShow(root, arg) {
  if (arg !== CH.arg) {
    CH.arg = arg;
    if (arg && /^nha-van/.test(arg)) { CH.the = "nha-van"; const k = arg.slice(8); if (ND.nhaVan[k]) CH.ky = k; }
    else if (CH.the === "nha-van") CH.the = "tat-ca";
  }
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Cảm hứng học tập", "Những người đã tự đi hết con đường của mình.", null));
  w.append(h("div", { class: "slogan" }, h("p", { class: "big", text: "Tương lai của bạn rộng mở biết bao." }), h("p", { class: "sm", html: "Đừng để vài phút dựa dẫm vào máy lấy đi cả chặng đường phía trước. Hãy dấn thân để trải nghiệm và học hỏi. <b>Trí tuệ nhân tạo không sống thay bạn, cũng không thể tận hưởng thành quả thay bạn.</b>" })));
  // thanh mục: bốn nhóm tấm gương và mục Nhà văn có danh sách con
  const bar = h("div", { class: "chtabs", role: "tablist" });
  const go = k => { CH.the = k; chSetHash(); chShow(root, B.state.arg); };
  for (const [k, t] of CH_TABS) bar.append(h("button", { type: "button", role: "tab", "aria-selected": String(CH.the === k), class: CH.the === k ? "on" : "", onclick: () => go(k), text: t }));
  const nv = h("button", { type: "button", role: "tab", class: "nv" + (CH.the === "nha-van" ? " on open" : ""), "aria-selected": String(CH.the === "nha-van"), "aria-expanded": String(CH.the === "nha-van") }, h("span", { text: "Nhà văn" }), h("i", { class: "chev", text: "›" }));
  nv.onclick = () => { if (CH.the === "nha-van") return; go("nha-van"); };
  bar.append(nv); w.append(bar);
  if (CH.the === "nha-van") {
    const sub = h("div", { class: "subtabs" });
    ND.nhaVanKy.forEach(([k, t], i) => sub.append(h("button", { type: "button", style: "--i:" + i, class: CH.ky === k ? "on" : "", onclick: () => { CH.ky = k; chSetHash(); chShow(root, B.state.arg); } }, h("span", { text: t }), h("small", { text: String(ND.nhaVan[k].length) }))));
    w.append(sub);
    w.append(writerGrid(CH.ky));
    return;
  }
  const grid = h("div", { class: "stories" });
  B.content("camHung").filter(x => CH.the === "tat-ca" || x.the === CH.the).forEach((x, i) => {
    const ph = h("div", { class: "photo" });
    const art = ND.hinh[x.hinh];
    if (art) ph.innerHTML = art; else ph.append(h("div", { style: `width:100%;height:100%;display:grid;place-items:center;font-size:72px;background:${x.mau || "linear-gradient(135deg,#0a84ff,#bf5af2)"}`, text: x.bieuTuong || "★" }));
    if (x.nhan && x.nhan[0]) ph.append(h("span", { class: "pill glass top", text: x.nhan[0] }));
    if (x.nhan && x.nhan[1]) ph.append(h("span", { class: "pill glass", text: x.nhan[1] }));
    grid.append(h("article", { class: "card story spot lift up cascade", style: "--i:" + Math.min(i, 12) }, ph, h("div", { class: "body" }, h("h3", { text: x.ten }), h("p", { text: x.noiDung }), h("p", { class: "lesson", text: x.baiHoc }))));
  });
  w.append(grid);
}
const initials = t => t.split(/\s+/).filter(Boolean).slice(-2).map(x => x[0]).join("").toUpperCase();
function writerPhoto(x, big) {
  const src = ND.anhNguon[x.id];
  const ph = h("div", { class: "photo wphoto" + (big ? " big" : "") });
  if (src) ph.append(h("img", { src: "assets/anh/" + x.id + ".jpg", alt: "Ảnh " + x.ten + (src.chuThich ? " – " + src.chuThich : ""), loading: "lazy", decoding: "async" }));
  else ph.append(h("div", { class: "mono", text: initials(x.ten) }));
  if (src && src.chuThich && !big) ph.append(h("span", { class: "pill glass", text: src.chuThich }));
  return ph;
}
function writerGrid(ky) {
  const list = ND.nhaVan[ky] || [], grid = h("div", { class: "writers" });
  list.forEach((x, i) => {
    const card = h("article", { class: "card writer spot lift up cascade", style: "--i:" + Math.min(i, 14), tabindex: "0", role: "button", "aria-label": "Xem tiểu sử " + x.ten },
      writerPhoto(x), h("div", { class: "body" }, h("h3", { text: x.ten }), h("p", { class: "yrs", text: x.nam }), h("p", { class: "lead", text: x.sangTac.split(". ")[0] + "." }), h("span", { class: "go", text: "Đọc tiểu sử ›" })));
    const open = () => writerOpen(x);
    card.onclick = open; card.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
    grid.append(card);
  });
  return grid;
}
function writerOpen(x) {
  const src = ND.anhNguon[x.id];
  const body = h("div", { class: "wdetail" },
    h("div", { class: "whead" }, writerPhoto(x, true), h("div", null, h("p", { class: "yrs", text: x.nam }), h("p", { class: "que", text: x.que }))),
    h("h4", { text: "Tiểu sử" }), h("p", { text: x.tieuSu }),
    h("h4", { text: "Hoạt động sáng tác" }), h("p", { text: x.sangTac }),
    h("h4", { text: "Tác phẩm tiêu biểu" }), h("ol", { class: "works" }, ...x.tacPham.map((t, i) => h("li", { style: "--i:" + i, text: t }))),
    x.ghiChu ? h("p", { class: "hint", text: x.ghiChu }) : null,
    src && src.suuTam ? h("p", { class: "credit", text: (src.chuThich ? src.chuThich + ". " : "") + "Ảnh do nhóm nghiên cứu sưu tầm." })
    : src ? h("p", { class: "credit" }, (src.chuThich ? src.chuThich + ". " : "") + "Ảnh: " + (src.tacGia || "không rõ tác giả") + " · " + (src.giayPhep || "") + " · ", h("a", { href: src.url, target: "_blank", rel: "noopener noreferrer", text: "Wikimedia Commons ↗" }))
      : h("p", { class: "credit", text: "Chưa tìm được ảnh chân dung có giấy phép sử dụng tự do, nên trang hiển thị chữ cái đầu tên." }));
  B.modal(x.ten, body, { wide: true, noFocus: true });
}
B.view("cam-hung", { show: chShow });

B.on("data", k => { const v = B.state.view; if ((v === "ky-thi" && (k === "kythi" || !k)) || (v === "van-hoc" && (k === "vi" || !k)) || (v === "tu-lieu" && (k === "tuLieuXem" || !k))) B.rerender(); });
B.on("cms", () => { if (["van-hoc", "tu-lieu", "cam-hung"].includes(B.state.view)) B.rerender(); });
})();
