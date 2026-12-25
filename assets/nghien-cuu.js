/* Nhóm Nghiên cứu: hồ sơ, bài kiểm tra, biểu đồ, tổng quan. */
(() => {
"use strict";
const B = window.SBM, { $, h, s, num, signed, avg, clamp, dm, todayKey, isKey, parseKey, keyOf, newId, msg, toast, armed, parseScore, gapClass, gapWord, ttntLabel, str } = B;
const MON = ["Toán", "Ngữ văn", "Tiếng Anh", "Vật lí", "Hoá học", "Sinh học", "Tin học", "Lịch sử", "Địa lí", "Giáo dục kinh tế và pháp luật", "Môn khác"];
B.MON = MON;
const TUTIN = { 1: "Rất không chắc", 2: "Không chắc lắm", 3: "Tạm chắc chắn", 4: "Khá chắc chắn", 5: "Rất chắc chắn" };
const sc = v => typeof v === "number" && isFinite(v) && v >= 0 && v <= 10 ? v : null;
const pct = v => typeof v === "number" && isFinite(v) && v >= 0 && v <= 100 ? Math.round(v) : null;
function normTest(t) {
  if (!t || typeof t !== "object") return null;
  const duDoan = sc(t.duDoan), ttnt = pct(t.ttnt);
  if (duDoan == null || ttnt == null) return null;
  return { id: str(t.id, 40) || newId(), mon: str(t.mon, 60), ngay: isKey(t.ngay) ? t.ngay : "", ttnt, duDoan, tuTin: [1, 2, 3, 4, 5].includes(t.tuTin) ? t.tuTin : 3, thucTe: sc(t.thucTe), nguon: str(t.nguon, 20) };
}
function normNc(d) {
  d = d && typeof d === "object" ? d : {};
  const ngay = {};
  if (d.ngay && typeof d.ngay === "object") for (const [k, v] of Object.entries(d.ngay)) if (isKey(k) && pct(v) != null) ngay[k] = pct(v);
  return { ma: str(d.ma, 20), lop: str(d.lop, 20), mucTieu: [0, 20, 30, 50].includes(d.mucTieu) ? d.mucTieu : 20, baiKiemTra: B.arr(d, "baiKiemTra").map(normTest).filter(Boolean).slice(-500), ngay };
}
B.normNc = normNc;
B.defData("nc", normNc, uid => "nghienCuu/" + uid);
B.defData("ncNhap", d => ({ ds: B.arr(d, "ds").map(normNc).slice(0, 200) }));
const me = () => B.data.nc;
B.addTest = t => { const x = normTest(Object.assign({ id: newId() }, t)); if (!x) return; me().baiKiemTra.push(x); B.save("nc"); return x; };
B.reflect = t => {
  const g = t.duDoan - t.thucTe;
  if (g >= 1) return "Bạn dự đoán cao hơn điểm thật " + num(g) + " điểm. Thử nghĩ xem phần nào bạn tưởng mình đã hiểu nhưng thật ra chưa?";
  if (g > 0.5) return "Bạn hơi quá tự tin (" + signed(g) + " điểm). Lần sau thử tự giải lại một bài trước khi dự đoán nhé.";
  if (g <= -1) return "Bạn làm tốt hơn mình nghĩ " + num(-g) + " điểm. Hãy tin vào bản thân hơn nhé!";
  return "Bạn tự đánh giá rất sát với điểm thật. Tuyệt vời!";
};

/* ---------- biểu đồ dùng chung ---------- */
function tipFor(box) {
  box.style.position = "relative";
  let tip = box.querySelector(".tip"); if (!tip) { tip = h("div", { class: "tip", hidden: true }); box.append(tip); }
  return { show(x, y, title, lines) { tip.hidden = false; tip.replaceChildren(h("b", { text: title }), ...lines.map(l => h("div", { text: l }))); tip.style.left = x + "px"; tip.style.top = y + "px"; }, hide() { tip.hidden = true; } };
}
const GROUPS3 = [["Dùng ít", "0–20%", x => x <= 20], ["Dùng vừa", "30–50%", x => x > 20 && x <= 50], ["Dùng nhiều", "60–100%", x => x > 50]];
B.barsChart = (box, tests) => {
  const done = tests.filter(t => t.thucTe != null);
  if (!done.length) { box.replaceChildren(h("p", { class: "empty", text: "Biểu đồ hiện khi có ít nhất một bài có điểm thật." })); return; }
  const W = B.chartW(560), H = 280, L = 34, R = 10, T = 22, Bt = 48;
  const y = v => T + (10 - v) * (H - T - Bt) / 10;
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "display:block;min-width:" + Math.min(W, 340) + "px", role: "img", "aria-label": "Biểu đồ cột điểm dự đoán và điểm thật theo mức dùng TTNT" });
  for (let v = 0; v <= 10; v += 2) { svg.append(s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "gl" }), s("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, String(v))); }
  const gw = (W - L - R) / 3, bw = Math.min(46, gw * .28);
  let tip;
  GROUPS3.forEach(([ten, khoang, f], i) => {
    const g = done.filter(t => f(t.ttnt)), cx = L + gw * i + gw / 2;
    svg.append(s("text", { x: cx, y: H - 26, "text-anchor": "middle", class: "lbl" }, ten), s("text", { x: cx, y: H - 10, "text-anchor": "middle" }, khoang + (W < 420 ? " (" + g.length + ")" : " · " + g.length + " bài")));
    if (!g.length) { svg.append(s("text", { x: cx, y: y(5), "text-anchor": "middle" }, "chưa có")); return; }
    const pd = avg(g.map(t => t.duDoan)), th = avg(g.map(t => t.thucTe));
    const bar = (v, x, solid) => {
      const top = y(v), hh = y(0) - top, r = Math.min(4, hh / 2);
      const p = s("path", { d: `M${x} ${y(0)}V${top + r}q0 -${r} ${r} -${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y(0)}Z`, fill: solid ? "var(--c-main)" : "color-mix(in srgb,var(--c-main) 14%,transparent)", stroke: "var(--c-main)", "stroke-width": solid ? 0 : 2 });
      svg.append(p, s("text", { x: x + bw / 2, y: top - 6, "text-anchor": "middle", class: "lbl" }, num(v, 1)));
      return p;
    };
    bar(pd, cx - bw - 1, false); bar(th, cx + 1, true);
    const hit = s("rect", { x: cx - gw / 2, y: T, width: gw, height: H - T - Bt, fill: "transparent" });
    hit.addEventListener("pointermove", e => { const r = box.getBoundingClientRect(); tip.show(e.clientX - r.left + box.scrollLeft, e.clientY - r.top, ten + " (" + khoang + ")", ["Dự đoán trung bình: " + num(pd), "Điểm thật trung bình: " + num(th), "Độ lệch: " + signed(pd - th) + " · " + gapWord(pd - th).toLowerCase(), g.length + " bài kiểm tra"]); });
    hit.addEventListener("pointerleave", () => tip.hide());
    svg.append(hit);
  });
  box.replaceChildren(svg); tip = tipFor(box);
};
B.donutChart = (box, tests) => {
  const done = tests.filter(t => t.thucTe != null);
  if (!done.length) { box.replaceChildren(h("p", { class: "empty", text: "Chưa có dữ liệu." })); return; }
  const cats = [["over", "Quá tự tin", "var(--c-over)"], ["ok", "Chính xác", "var(--c-ok)"], ["under", "Thiếu tự tin", "var(--c-under)"]];
  const cnt = { over: 0, ok: 0, under: 0 }; done.forEach(t => cnt[gapClass(t.duDoan - t.thucTe)]++);
  const N = done.length, R = 80, r = 54, C = 100;
  const svg = s("svg", { viewBox: "0 0 200 200", role: "img", "aria-label": "Biểu đồ tròn tỷ lệ quá tự tin, chính xác, thiếu tự tin" });
  let a0 = -Math.PI / 2;
  let tip;
  for (const [k, t, c] of cats) {
    const n = cnt[k]; if (!n) continue;
    const a1 = a0 + 2 * Math.PI * n / N, gap = N > n ? .025 : 0;
    const p = (a, rr) => [C + rr * Math.cos(a), C + rr * Math.sin(a)];
    const s0 = a0 + gap, s1 = a1 - gap, large = s1 - s0 > Math.PI ? 1 : 0;
    let d;
    if (n === N) d = `M${C} ${C - R}A${R} ${R} 0 1 1 ${C - .01} ${C - R}ZM${C} ${C - r}A${r} ${r} 0 1 0 ${C + .01} ${C - r}Z`;
    else { const [x0, y0] = p(s0, R), [x1, y1] = p(s1, R), [x2, y2] = p(s1, r), [x3, y3] = p(s0, r); d = `M${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${large} 0 ${x3} ${y3}Z`; }
    const path = s("path", { d, fill: c, "fill-rule": "evenodd" });
    path.addEventListener("pointermove", e => { const rr = box.getBoundingClientRect(); tip.show(e.clientX - rr.left, e.clientY - rr.top, t, [n + " / " + N + " bài · " + Math.round(100 * n / N) + "%"]); });
    path.addEventListener("pointerleave", () => tip.hide());
    svg.append(path); a0 = a1;
  }
  svg.append(s("text", { x: C, y: C - 2, "text-anchor": "middle", style: "font-size:30px;font-weight:700;fill:var(--ink)" }, String(N)), s("text", { x: C, y: C + 18, "text-anchor": "middle", style: "font-size:12px;fill:var(--muted)" }, "bài có điểm"));
  const leg = h("div", { class: "donut-leg" });
  for (const [k, t, c] of cats) leg.append(h("div", null, h("i", { style: `width:12px;height:12px;border-radius:4px;background:${c};display:inline-block` }), h("span", { text: t }), h("b", { text: cnt[k] + " · " + Math.round(100 * cnt[k] / N) + "%" })));
  box.replaceChildren(h("div", { class: "donut-wrap" }, svg, leg)); tip = tipFor(box);
};

/* ---------- Bảng của bạn ---------- */
function renderDash() {
  const d = me();
  if (document.activeElement !== $("pMa") && document.activeElement !== $("pLop")) { $("pMa").value = d.ma; $("pLop").value = d.lop; }
  const sc2 = d.baiKiemTra.filter(t => t.thucTe != null), gaps = sc2.map(t => t.duDoan - t.thucTe), g = avg(gaps), a = avg(gaps.map(Math.abs));
  const tg = $("tGap"); B.count(tg, signed(g)); tg.className = "v " + (g == null ? "" : gapClass(g));
  $("tGapSub").textContent = g == null ? "Chưa có bài nào có điểm thật" : g > 0.5 ? "Bạn thường đoán cao hơn điểm thật" : g < -0.5 ? "Bạn thường làm tốt hơn mình nghĩ" : "Bạn tự đánh giá khá chính xác";
  B.count($("tAbs"), a == null ? "–" : num(a));
  const sat = gaps.filter(x => Math.abs(x) <= 0.5).length;
  B.count($("tSat"), sc2.length ? sat : "–"); $("tSatSub").textContent = sc2.length ? "trên " + sc2.length + " bài, lệch không quá 0,5" : "Bài lệch không quá 0,5 điểm";
  B.count($("tCount"), d.baiKiemTra.length); $("tCountSub").textContent = (d.baiKiemTra.length - sc2.length) + " bài đang chờ điểm thật";
  const hi = sc2.filter(t => t.ttnt >= 50).map(t => t.duDoan - t.thucTe), lo = sc2.filter(t => t.ttnt < 50).map(t => t.duDoan - t.thucTe);
  const ins = $("insight"); ins.replaceChildren();
  if (hi.length && lo.length) {
    const ah = avg(hi), al = avg(lo);
    ins.append("Khi dùng TTNT nhiều (từ 50%), độ lệch trung bình của bạn là ", h("b", { text: signed(ah) + " điểm", style: "color:var(--" + gapClass(ah) + ")" }), ". Khi dùng ít, độ lệch là ", h("b", { text: signed(al) + " điểm", style: "color:var(--" + gapClass(al) + ")" }), ". ",
      ah - al > 0.5 ? "Có vẻ bạn dễ tưởng mình đã hiểu bài hơn khi được máy hỗ trợ nhiều. Lần tới, hãy thử tự giải lại một bài mà không nhìn lời giải trước khi dự đoán điểm."
        : ah - al < -0.5 ? "Bạn lại tự đánh giá thận trọng hơn khi dùng TTNT nhiều. Đây là một kết quả thú vị để ghi chú cho đề tài." : "Hai trường hợp khá giống nhau: việc dùng TTNT chưa làm lệch cách bạn tự đánh giá.");
  } else ins.textContent = "Khi bạn có điểm thật của ít nhất một bài dùng TTNT nhiều (từ 50%) và một bài dùng ít, trang sẽ so sánh độ lệch giữa hai trường hợp cho bạn.";
  B.barsChart($("myBars"), d.baiKiemTra); B.donutChart($("myDonut"), d.baiKiemTra);
}
$("fProfile").addEventListener("submit", e => {
  e.preventDefault();
  const d = me(); d.ma = $("pMa").value.trim().slice(0, 20); d.lop = $("pLop").value.trim().slice(0, 20); B.save("nc");
  msg("pMsg", d.ma ? "Đã lưu hồ sơ " + d.ma + "." : "Đã lưu. Hãy thêm mã tham gia để nhóm nghiên cứu nhận ra dữ liệu của bạn.", "ok");
});
B.view("bang-cua-ban", { show: renderDash });

/* ---------- Hỏi ngược: bộ câu lệnh trong Bảng 9 của báo cáo ---------- */
const HOI_NGUOC = [
  ["Cam kết trước", "Chưa mở công cụ. Tự viết hướng giải của mình và ghi điểm dự đoán T1.", "", "Có bài của mình trước thì mới biết lời giải của công cụ hơn mình ở đâu."],
  ["Chất vấn bài của mình", "Gửi bài bạn vừa làm, kèm câu lệnh:", "Đừng đưa lời giải. Hãy chỉ ra tối đa ba chỗ có thể sai trong bài của mình và hỏi mình vì sao ở từng chỗ.", "Phần suy nghĩ vẫn là của bạn."],
  ["Phản biện công cụ", "Đọc nhận xét của công cụ rồi hỏi lại:", "Nhận xét vừa rồi của bạn có thể sai ở đâu, và mình nên kiểm tra lại bằng nguồn nào?", "Công cụ trả lời trôi chảy vẫn có thể sai."],
  ["Thử chuyển giao", "Khi thấy mình đã hiểu, xin một bài tương tự:", "Cho mình một bài tương tự đã đổi dữ kiện, chưa kèm đáp án.", "Ghi điểm dự đoán trước khi nộp, tự làm, rồi mới xem đáp án."]
];
B.view("hoi-nguoc", { show(root) {
  const chep = t => h("button", { class: "btn-soft sm", type: "button", style: "align-self:flex-start", text: "Sao chép câu lệnh", onclick: async () => { try { await navigator.clipboard.writeText(t); toast("Đã sao chép."); } catch (e) { toast("Trình duyệt chưa cho sao chép, hãy bôi đen để chép."); } } });
  root.replaceChildren(h("section", { class: "band" }, h("div", { class: "in" },
    h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: "Hỏi ngược" }), h("h2", { text: "Để công cụ hỏi lại bạn, thay vì giải hộ." }), h("p", { class: "lede", text: "Bốn bước dưới đây dùng được với mọi công cụ trí tuệ nhân tạo trò chuyện. Chép câu lệnh, dán vào công cụ, rồi tự trả lời." })),
    h("ol", { class: "steps" }, ...HOI_NGUOC.map(([ten, viec, lenh, vi], i) => h("li", { class: "card" }, h("span", { class: "n", text: String(i + 1) }), h("h3", { text: ten }), h("p", { text: viec }), lenh ? h("blockquote", { class: "hn-lenh", text: "“" + lenh + "”" }) : h("a", { href: "#du-doan", text: "Mở Dự đoán điểm ›" }), lenh ? chep(lenh) : null, h("p", { class: "hint", text: vi })))),
    h("p", { class: "hint", style: "margin-top:16px", text: "Không gửi họ tên, ảnh hay thông tin riêng của mình và của bạn bè cho công cụ." }))));
} });

/* ---------- Bài kiểm tra ---------- */
function setRange(p, v) { $(p + "Ttnt").value = v; $(p + "TtntVal").textContent = v + "%"; $(p + "TtntLab").textContent = ttntLabel(+v); }
B.setRange = setRange;
$("tTtnt").addEventListener("input", e => setRange("t", +e.target.value));
document.querySelectorAll('input[name="tutin"]').forEach(r => r.addEventListener("change", () => { $("tTuTinLab").textContent = r.value + " · " + TUTIN[r.value]; }));
for (const m of MON) $("tMon").append(h("option", { value: m, text: m }));
$("tNgay").value = todayKey();
function keepInputs(box, fn) {
  const vals = {}; let focus = null;
  box.querySelectorAll("input[data-k]").forEach(i => { vals[i.dataset.k] = i.value; if (document.activeElement === i) focus = i.dataset.k; });
  fn();
  box.querySelectorAll("input[data-k]").forEach(i => { if (vals[i.dataset.k] != null) i.value = vals[i.dataset.k]; if (focus === i.dataset.k) i.focus(); });
}
function renderTests() {
  const box = $("testList");
  keepInputs(box, () => {
    box.replaceChildren();
    const list = me().baiKiemTra.slice().sort((a, b) => (b.ngay || "").localeCompare(a.ngay || ""));
    if (!list.length) { box.append(h("p", { class: "empty", text: "Chưa có bài nào. Ghi bài kiểm tra đầu tiên ở khung bên cạnh." })); return; }
    for (const t of list) {
      const g = t.thucTe == null ? null : t.duDoan - t.thucTe, nums = h("div", { class: "nums" });
      if (t.thucTe == null) {
        const inp = h("input", { type: "number", min: "0", max: "10", step: "0.25", inputmode: "decimal", placeholder: "Điểm thật", "data-k": "p-" + t.id, "aria-label": "Điểm thật bài " + t.mon });
        const save = () => { const v = parseScore(inp.value); if (v == null) return toast("Điểm thật phải từ 0 đến 10."); const x = me().baiKiemTra.find(y => y.id === t.id); if (!x) return; x.thucTe = v; inp.value = ""; B.save("nc"); toast(B.reflect(x)); };
        inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); save(); } });
        nums.append(h("span", { class: "p", text: "Dự đoán " + num(t.duDoan) }), h("div", { class: "pend" }, inp, h("button", { type: "button", class: "btn sm", text: "Lưu", onclick: save })));
      } else nums.append(h("span", { class: "p", text: num(t.duDoan) + " → " + num(t.thucTe) }), h("span", { class: "gap " + gapClass(g), title: gapWord(g), text: signed(g) }));
      box.append(h("div", { class: "test" },
        h("div", { class: "who" }, h("b", { text: t.mon || "Bài kiểm tra" }), h("span", { class: "meta", text: [t.ngay ? dm(t.ngay) : "", "TTNT " + t.ttnt + "%", "Tự tin " + t.tuTin + "/5", t.nguon === "the" ? "từ thẻ ghi nhớ" : t.nguon === "soGiay" ? "từ sổ giấy" : ""].filter(Boolean).join(" · ") })),
        nums, h("div", { class: "act" }, armed("Xoá", "Xoá bài " + t.mon, () => { me().baiKiemTra = me().baiKiemTra.filter(y => y.id !== t.id); B.save("nc"); }))));
    }
  });
}
function renderGapChart() {
  const box = $("gapChart");
  const list = me().baiKiemTra.filter(t => t.thucTe != null).sort((a, b) => (a.ngay || "").localeCompare(b.ngay || "")).slice(-16);
  if (!list.length) { box.replaceChildren(h("p", { class: "empty", text: "Biểu đồ hiện khi bạn có điểm thật của ít nhất một bài." })); return; }
  const W = B.chartW(640, list.length * 44), H = 270, L = 34, R = 14, T = 16, Bt = 44;
  const x = i => list.length === 1 ? (L + W - R) / 2 : L + 16 + i * (W - L - R - 32) / (list.length - 1);
  const y = v => T + (10 - v) * (H - T - Bt) / 10;
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: `display:block;min-width:${Math.min(W, Math.max(360, list.length * 44))}px`, role: "img", "aria-label": "Điểm dự đoán so với điểm thật của từng bài" });
  for (let v = 0; v <= 10; v += 2) svg.append(s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "gl" }), s("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, String(v)));
  let tip;
  list.forEach((t, i) => {
    const g = t.duDoan - t.thucTe, col = `var(--c-${gapClass(g)})`;
    if (Math.abs(g) > 0.01) svg.append(s("line", { x1: x(i), x2: x(i), y1: y(t.thucTe), y2: y(t.duDoan), stroke: col, "stroke-width": 4, "stroke-linecap": "round" }));
    svg.append(s("circle", { cx: x(i), cy: y(t.duDoan), r: 6, fill: "var(--surface)", stroke: col, "stroke-width": 2.5 }), s("circle", { cx: x(i), cy: y(t.thucTe), r: 6, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2 }));
    svg.append(s("text", { x: x(i), y: H - 24, "text-anchor": "middle" }, t.ngay ? dm(t.ngay) : "Bài " + (i + 1)), s("text", { x: x(i), y: H - 8, "text-anchor": "middle", style: "font-size:11px" }, (t.mon || "").split(" ")[0]));
    const hit = s("rect", { x: x(i) - 16, y: T, width: 32, height: H - T - Bt, fill: "transparent" });
    hit.addEventListener("pointermove", e => { const r = box.getBoundingClientRect(); tip.show(e.clientX - r.left + box.scrollLeft, e.clientY - r.top, (t.mon || "Bài kiểm tra") + (t.ngay ? " · " + dm(t.ngay) : ""), ["Dự đoán " + num(t.duDoan) + " · Thật " + num(t.thucTe), "Độ lệch " + signed(g) + " · TTNT " + t.ttnt + "%"]); });
    hit.addEventListener("pointerleave", () => tip.hide()); svg.append(hit);
  });
  box.replaceChildren(svg); tip = tipFor(box);
}
$("fTest").addEventListener("submit", e => {
  e.preventDefault();
  const duDoan = parseScore($("tDuDoan").value), raw = $("tThucTe").value.trim(), thucTe = raw === "" ? null : parseScore(raw);
  if ($("tDuDoan").value.trim() === "" || duDoan == null) return msg("tMsg", "Nhập điểm bạn dự đoán, từ 0 đến 10.", "err");
  if (raw !== "" && thucTe == null) return msg("tMsg", "Điểm thật phải từ 0 đến 10, hoặc để trống nếu chưa có.", "err");
  const t = B.addTest({ mon: $("tMon").value, ngay: $("tNgay").value || todayKey(), ttnt: +$("tTtnt").value, duDoan, tuTin: +((document.querySelector('input[name="tutin"]:checked') || { value: 3 }).value), thucTe });
  $("tDuDoan").value = ""; $("tThucTe").value = "";
  if (thucTe == null) msg("tMsg", "Đã lưu dự đoán. Khi có điểm, nhập điểm thật trong danh sách bên cạnh.", "ok"); else { msg("tMsg", "Đã lưu bài kiểm tra.", "ok"); toast(B.reflect(t)); }
});
B.view("bai-kiem-tra", { show() { renderTests(); renderGapChart(); } });

/* ---------- Tổng quan ---------- */
const OV = { demo: false, demoData: null, cloud: null, at: 0 };
function lgamma(z) {
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
  z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i);
  const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
function betacf(a, b, x) {
  const TINY = 1e-300; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < TINY) d = TINY; d = 1 / d; let f = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((a - 1 + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY; c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d; f *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + 1 + m2));
    d = 1 + aa * d; if (Math.abs(d) < TINY) d = TINY; c = 1 + aa / c; if (Math.abs(c) < TINY) c = TINY; d = 1 / d;
    const del = d * c; f *= del; if (Math.abs(del - 1) < 3e-12) break;
  }
  return f;
}
function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x)); return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
function pValue(r, n) { const df = n - 2; if (df < 1 || r == null) return null; if (Math.abs(r) >= 1) return 0; const t2 = r * r * df / (1 - r * r); return ibeta(df / (df + t2), df / 2, 0.5); }
B.STAT = { ibeta: (x, a, b) => ibeta(x, a, b), pValue: (r, n) => pValue(r, n) };
function corr(pts) {
  const n = pts.length; if (n < 2) return { n, r: null };
  const mx = avg(pts.map(p => p.x)), my = avg(pts.map(p => p.y)); let sxx = 0, syy = 0, sxy = 0;
  for (const p of pts) { const dx = p.x - mx, dy = p.y - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
  if (!sxx || !syy) return { n, r: null };
  return { n, r: sxy / Math.sqrt(sxx * syy), slope: sxy / sxx, icpt: my - (sxy / sxx) * mx };
}
function makeDemo() {
  let seed = 20261128; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const list = [];
  for (let i = 1; i <= 14; i++) {
    const base = Math.round(rnd() * 10) * 10, tests = [];
    for (let j = 0; j < 4; j++) {
      const ttnt = clamp(base + Math.round((rnd() - .5) * 4) * 10, 0, 100), thucTe = Math.round((4.5 + rnd() * 5) * 4) / 4, g = 0.018 * ttnt - 0.4 + (rnd() - .5) * 3.4;
      tests.push({ id: "m" + i + j, mon: "Toán", ngay: "", ttnt, duDoan: clamp(Math.round((thucTe + g) * 4) / 4, 0, 10), tuTin: 3, thucTe });
    }
    list.push({ id: "mh" + i, ma: "Minh hoạ " + B.pad(i), lop: "", baiKiemTra: tests });
  }
  return list;
}
function participants() {
  if (OV.demo) return OV.demoData || (OV.demoData = makeDemo());
  if (B.state.mode === "cloud" && OV.cloud) return OV.cloud.map(p => p.id === B.state.uid ? Object.assign({ id: p.id }, me()) : p);
  const list = B.data.ncNhap.ds.map((p, i) => Object.assign({ id: "nhap" + i }, p));
  if (me().baiKiemTra.length) list.unshift(Object.assign({ id: "ban" }, me()));
  return list;
}
async function loadCloud(force) {
  if (B.state.mode !== "cloud" || !B.fb) return;
  if (!force && OV.cloud && Date.now() - OV.at < 60000) return;
  try { const F = B.fb; const sn = await F.getDocs(F.collection(F.db, "nghienCuu")); OV.cloud = sn.docs.map(d => Object.assign({ id: d.id }, normNc(d.data()))); OV.at = Date.now(); renderOverview(); }
  catch (e) { msg("oMsg", "Chưa tải được dữ liệu của các bạn khác.", "err"); }
}
function renderOverview() {
  const parts = participants().filter(p => p.baiKiemTra.some(t => t.thucTe != null));
  const all = []; parts.forEach(p => p.baiKiemTra.forEach(t => { if (t.thucTe != null) all.push(t); }));
  const pts = all.map(t => ({ x: t.ttnt, y: t.duDoan - t.thucTe }));
  $("demoNote").hidden = !OV.demo; $("demoBtn").textContent = OV.demo ? "Quay lại dữ liệu thật" : "Xem dữ liệu minh hoạ";
  $("oN").textContent = parts.length; $("oT").textContent = pts.length;
  const c = corr(pts), p = c.r != null && pts.length >= 5 ? pValue(c.r, pts.length) : null;
  const oR = $("oR"); oR.textContent = p != null ? (c.r < 0 ? "−" : "") + Math.abs(c.r).toFixed(2).replace(".", ",") : "–";
  oR.className = "v " + (p == null ? "" : c.r > 0.1 ? "over" : c.r < -0.1 ? "under" : "");
  $("oP").textContent = p == null ? "cần ít nhất 5 lượt có điểm thật" : (p < 0.001 ? "p < 0,001" : "p = " + p.toFixed(3).replace(".", ",")) + (p < 0.05 ? " · có ý nghĩa thống kê" : " · chưa đủ bằng chứng");
  const it = $("oInterp"); it.replaceChildren();
  if (p != null) {
    const ar = Math.abs(c.r), muc = ar < 0.1 ? "gần như không có" : ar < 0.3 ? "yếu" : ar < 0.5 ? "vừa phải" : "mạnh";
    it.append("Mối liên hệ ", h("b", { text: muc }), ". ", ar < 0.1 ? "Mức dùng TTNT gần như không liên quan đến độ lệch tự tin trong dữ liệu này." : c.r > 0 ? "Bài nào ôn với TTNT nhiều hơn thì học sinh thường dự đoán cao hơn điểm thật nhiều hơn, tức là quá tự tin hơn." : "Bài nào ôn với TTNT nhiều hơn thì độ lệch lại nhỏ hơn hoặc thiên về thiếu tự tin.",
      " ", p < 0.05 ? "Với p < 0,05, khó có khả năng kết quả này chỉ do ngẫu nhiên." : "Vì p ≥ 0,05, cần thêm dữ liệu trước khi kết luận.", pts.length < 30 ? " Hiện có dưới 30 lượt nên kết quả chỉ để tham khảo." : "");
  }
  B.barsChart($("allBars"), all); B.donutChart($("allDonut"), all); renderScatter(pts, c);
  const tb = $("oTable"); tb.replaceChildren();
  if (!parts.length) tb.append(h("tr", null, h("td", { colspan: "5", class: "empty", text: "Chưa có bạn nào có bài kiểm tra kèm điểm thật." })));
  for (const pp of parts.slice().sort((a, b) => (a.ma || "~").localeCompare(b.ma || "~", "vi"))) {
    const sct = pp.baiKiemTra.filter(t => t.thucTe != null), g = avg(sct.map(t => t.duDoan - t.thucTe)), mine = pp.id === B.state.uid || pp.id === "ban";
    tb.append(h("tr", null, h("td", null, pp.ma || "Chưa đặt mã", mine ? h("span", { class: "chip", text: "Bạn", style: "margin-left:8px" }) : null), h("td", { text: pp.lop }),
      h("td", { class: "num", text: sct.length }), h("td", { class: "num", text: num(avg(sct.map(t => t.ttnt)), 0) + "%" }), h("td", { class: "num" }, h("span", { class: "gap " + gapClass(g), text: signed(g) }))));
  }
  $("localTools").hidden = B.state.mode === "cloud";
  const il = $("importedList"); il.replaceChildren();
  B.data.ncNhap.ds.forEach((p2, i) => il.append(h("span", { class: "chip" }, (p2.ma || "Chưa đặt mã") + (p2.lop ? " · " + p2.lop : ""), armed("×", "Bỏ tệp " + p2.ma, () => { B.data.ncNhap.ds.splice(i, 1); B.save("ncNhap"); renderOverview(); }))));
}
function renderScatter(pts, c) {
  const box = $("scatter");
  if (!pts.length) { box.replaceChildren(h("p", { class: "empty", text: "Biểu đồ hiện khi có ít nhất một lượt kiểm tra có điểm thật. Bấm “Xem dữ liệu minh hoạ” để xem trước." })); return; }
  const W = B.chartW(640), H = 330, L = 44, R = 14, T = 14, Bt = 46;
  const lim = Math.max(3, Math.ceil(Math.max(...pts.map(p => Math.abs(p.y)))));
  const x = v => L + v * (W - L - R) / 100, y = v => T + (lim - v) * (H - T - Bt) / (2 * lim);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "display:block;min-width:" + Math.min(W, 360) + "px", role: "img", "aria-label": "Biểu đồ phân tán mức dùng TTNT và độ lệch tự tin" });
  const step = lim > 6 ? 2 : 1;
  for (let v = -lim; v <= lim; v += step) svg.append(s("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v === 0 ? "zero" : "gl", "stroke-width": v === 0 ? 1.5 : 1 }), s("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v)));
  for (let v = 0; v <= 100; v += 20) svg.append(s("text", { x: x(v), y: H - 24, "text-anchor": "middle" }, v + "%"));
  svg.append(s("text", { x: (L + W - R) / 2, y: H - 6, "text-anchor": "middle", class: "lbl" }, "Mức dùng TTNT khi ôn bài"));
  svg.append(s("text", { x: L + 6, y: y(lim) + 14, class: "lbl" }, "Quá tự tin ↑"), s("text", { x: L + 6, y: y(-lim) - 6, class: "lbl" }, "Thiếu tự tin ↓"));
  const seen = {};
  for (const p of pts) { const k = p.x + "|" + p.y; const n = seen[k] = (seen[k] || 0) + 1; svg.append(s("circle", { cx: x(p.x) + (n - 1) * 4, cy: y(p.y), r: 6, fill: `var(--c-${gapClass(p.y)})`, "fill-opacity": .7, stroke: "var(--surface)", "stroke-width": 2 })); }
  if (c.r != null && pts.length >= 5) { const y0 = clamp(c.icpt, -lim, lim), y1 = clamp(c.icpt + c.slope * 100, -lim, lim); svg.append(s("line", { x1: x(0), x2: x(100), y1: y(y0), y2: y(y1), stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "7 6", "stroke-linecap": "round", opacity: .7 })); }
  box.replaceChildren(svg);
}
$("demoBtn").addEventListener("click", () => { OV.demo = !OV.demo; renderOverview(); });
async function saveFile(name, text, type) {
  const a = h("a", { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
B.saveFile = saveFile;
$("csvBtn").addEventListener("click", () => {
  const q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  const rows = [["Mã tham gia", "Lớp", "Ngày", "Môn", "Mức dùng TTNT (%)", "Điểm dự đoán", "Mức tự tin (1-5)", "Điểm thật", "Độ lệch", "Nguồn"].map(q).join(",")];
  for (const p of participants()) for (const t of p.baiKiemTra) rows.push([p.ma, p.lop, t.ngay, t.mon, t.ttnt, t.duDoan, t.tuTin, t.thucTe, t.thucTe == null ? "" : Math.round((t.duDoan - t.thucTe) * 100) / 100, t.nguon === "the" ? "Thẻ ghi nhớ" : t.nguon === "soGiay" ? "Sổ giấy, nhập muộn" : "Tự ghi"].map(q).join(","));
  if (rows.length === 1) return msg("oMsg", "Chưa có dữ liệu để tải.", "err");
  saveFile(OV.demo ? "du-lieu-minh-hoa.csv" : "so-biet-minh-du-lieu.csv", "﻿" + rows.join("\n"), "text/csv");
});
$("exportMe").addEventListener("click", () => { const d = me(); saveFile("so-biet-minh-" + (d.ma || "cua-ban").replace(/[^\w-]+/g, "") + ".json", JSON.stringify(Object.assign({ loai: "so-biet-minh", phienBan: 2 }, d), null, 1), "application/json"); });
$("importFile").addEventListener("change", async e => {
  let ok = 0, bad = 0;
  for (const f of e.target.files) {
    try { const d = JSON.parse(await f.text()); if (!d || d.loai !== "so-biet-minh") { bad++; continue; } const p = normNc(d), ds = B.data.ncNhap.ds, i = ds.findIndex(x => x.ma && x.ma === p.ma && x.lop === p.lop); if (i >= 0) ds[i] = p; else ds.push(p); ok++; } catch (err) { bad++; }
  }
  e.target.value = ""; B.save("ncNhap"); renderOverview();
  msg("oMsg", "Đã thêm " + ok + " tệp." + (bad ? " " + bad + " tệp không đúng định dạng." : ""), bad ? "err" : "ok");
});
B.view("tong-quan", { show() { renderOverview(); loadCloud(); } });
B.on("auth", () => { OV.cloud = null; });
B.on("data", k => { const v = B.state.view; if (v === "bang-cua-ban") renderDash(); else if (v === "bai-kiem-tra") { renderTests(); renderGapChart(); } else if (v === "tong-quan" && (k === "nc" || k === "ncNhap" || !k)) renderOverview(); });

/* ---------- Cách dùng: bốn bước, vuốt ngang hoặc bấm Tiếp ---------- */
function flowArt(n) {
  // cùng một thước điểm, mỗi bước thêm một dấu, để T1, T2 và điểm thật tự giải thích nhau
  const X = v => 40 + (v - 5) * 64, g = B.s("svg", { viewBox: "0 0 400 182", role: "img", "aria-label": ["T1 là 8,5 điểm", "T2 là 7,5 điểm", "Điểm thật là 7,25", "Đoán sát điểm thật thì có xu"][n - 1] });
  g.append(B.s("line", { x1: 40, x2: 360, y1: 110, y2: 110, class: "fa-l" }));
  for (let v = 5; v <= 10; v++) g.append(B.s("line", { x1: X(v), x2: X(v), y1: 110, y2: 117, class: "fa-l" }), B.s("text", { x: X(v), y: 138, class: "fa-n", "text-anchor": "middle" }, String(v)));
  const mark = (v, name, y, cls, now) => { const c = B.s("g", { class: "fa-m " + cls + (now ? " now" : "") }); c.append(B.s("line", { x1: X(v), x2: X(v), y1: y + 8, y2: 104 }), B.s("circle", { cx: X(v), cy: 110, r: 6 }), B.s("text", { x: X(v) - 5, y: y - 2 }, name)); g.append(c); };
  mark(8.5, "T1 · 8,5", 78, "t1", n === 1);
  if (n >= 2) mark(7.5, "T2 · 7,5", 48, "t2", n === 2);
  if (n >= 3) mark(7.25, "Điểm thật · 7,25", 18, "th", n === 3);
  if (n === 4) g.append(B.s("line", { x1: X(7.25), x2: X(8.5), y1: 152, y2: 152, class: "fa-gap" }), B.s("text", { x: (X(7.25) + X(8.5)) / 2, y: 176, class: "fa-s", "text-anchor": "middle" }, "càng ngắn, càng nhiều xu"));
  return g;
}
B.view("cach-dung", { init() {
  const tr = $("flowTrack"), cards = [...tr.children], bars = [...document.querySelectorAll(".flow-bar i")], next = $("flowNext"), back = $("flowBack"), bar = document.querySelector(".flow-bar");
  document.querySelectorAll(".flow-art").forEach(e => e.append(flowArt(+e.dataset.b)));
  let at = 0;
  const show = () => {
    bars.forEach((b, i) => b.classList.toggle("on", i <= at)); bar.setAttribute("aria-valuenow", at + 1);
    cards.forEach((c, i) => { c.classList.toggle("cur", i === at); c.inert = i !== at; });
    back.style.visibility = at ? "visible" : "hidden"; next.textContent = at === cards.length - 1 ? "Đoán bài đầu tiên" : "Tiếp";
  };
  const go = i => { at = clamp(i, 0, cards.length - 1); tr.scrollTo({ left: at * tr.clientWidth, behavior: B.reduced ? "auto" : "smooth" }); show(); };
  next.onclick = () => { if (at === cards.length - 1) B.go("du-doan"); else go(at + 1); };
  back.onclick = () => go(at - 1);
  let t = 0; tr.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { const i = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); if (i !== at) { at = clamp(i, 0, cards.length - 1); show(); } }, 90); }, { passive: true });
  tr.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); } });
  addEventListener("resize", () => { if (B.state.view === "cach-dung") tr.scrollLeft = at * tr.clientWidth; });
  show();
} });
})();
