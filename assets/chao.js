/* Hướng dẫn người mới: bé Mầm dẫn từng bước, mỗi màn hình một việc. Hiện một lần sau lần đăng nhập đầu tiên, mở lại được trong Cài đặt. */
(() => {
"use strict";
const B = window.SBM, { h, icon, msg, toast, int, str } = B;
const S = B.state;
B.defData("batDau", d => ({ xong: int(d && d.xong, 0, 9e15, 0), mucDich: str(d && d.mucDich, 20) }));

const MUC = [["du-doan", "Biết mình đang ở đâu"], ["the-ghi-nho", "Nhớ bài lâu hơn"], ["thu-cung", "Tập trung khi học"], ["tu-lieu", "Dùng TTNT đúng cách"], ["tin-nhan", "Kết nối với bạn bè"], ["uoc-mo", "Nuôi một ước mơ"]];
/* năm câu khởi động: đoán số câu đúng trước, trả lời, rồi so. Đáp án là kiến thức phổ thông đã được kiểm chứng rộng rãi. */
const CAU = [
  ["Sao Kim nóng hơn Sao Thuỷ, dù ở xa Mặt Trời hơn.", true, "Khí quyển dày đặc khí cacbonic của Sao Kim giữ nhiệt như một chiếc chăn."],
  ["Đứng trên Mặt Trăng, ta nhìn rõ Vạn Lý Trường Thành bằng mắt thường.", false, "Bức tường quá hẹp để mắt người thấy được từ khoảng cách ấy."],
  ["Con người chỉ dùng khoảng 10% bộ não.", false, "Ảnh chụp não cho thấy gần như mọi vùng đều hoạt động, kể cả khi ngủ."],
  ["Trên đỉnh núi cao, nước sôi ở dưới 100 °C.", true, "Áp suất không khí thấp hơn nên nước sôi sớm hơn."],
  ["Kim cương và than chì trong ruột bút chì đều là cacbon.", true, "Cùng một nguyên tố, chỉ khác cách các nguyên tử xếp với nhau."]
];
let el = null;
function mo(lai) {
  if (el) return; const T = { ten: ((S.profile && S.profile.ten) || B.data.hoSo.ten || "").replace(/^Bạn mới$/, ""), muc: B.data.batDau.mucDich || "", doan: null, tl: [] };
  const may = S.mode === "cloud", laMa = may && !!B.maTuThu(S.user && S.user.email), lk = laMa && !B.coCach("google.com");
  const nv = h("img", { class: "cm-mam", alt: "", draggable: "false" }), bong = h("div", { class: "cm-bong", role: "status" }), than = h("div", { class: "cm-than" }), thanh = h("i"), nut = h("button", { class: "n3 xanh", type: "button" }), phu = h("button", { class: "n3 trang", type: "button", hidden: true });
  const lui = h("button", { class: "icon-btn", type: "button", "aria-label": "Quay lại" }, icon("back")), bo = h("button", { class: "btn-link", type: "button", text: "Bỏ qua" });
  const dau = h("div", { class: "cm-dau" }, nv, bong);
  el = h("div", { class: "cm", role: "dialog", "aria-modal": "true", "aria-label": "Hướng dẫn bắt đầu" }, h("div", { class: "cm-thanh" }, lui, h("div", { class: "cm-tt", role: "progressbar", "aria-label": "Tiến trình", "aria-valuemin": "0", "aria-valuemax": "100" }, thanh), bo), h("div", { class: "cm-giua" }, dau, than), h("div", { class: "cm-chan" }, h("div", null, phu, nut)));
  let i = 0, dang = false;
  const noi = (hinh, chu) => { nv.src = "assets/anh/ve/mam-" + hinh + ".webp"; bong.textContent = chu; };
  const the = (ds, chon, bam, cls) => h("div", { class: "cm-luoi " + (cls || ""), role: "radiogroup" }, ...ds.map(([k, t, hinh]) => h("button", { type: "button", role: "radio", class: "cm-o" + (chon === k ? " on" : ""), "aria-checked": String(chon === k), onclick: ev => { ev.currentTarget.parentNode.querySelectorAll(".cm-o").forEach(x => { const on = x === ev.currentTarget; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(on)); }); bam(k); } }, hinh ? B.hinh(hinh) : null, h("span", { text: t }), h("i", { class: "tich" }, icon("check")))));
  /* mỗi bước: ve() dựng màn hình, trả về {nut, san, tiep, phu} */
  const BUOC = [
    { lon: true, ve() { noi("chao", "Chào bạn! Mình là Mầm."); than.append(h("h2", { text: "Mình sẽ dẫn bạn đi một vòng quanh sổ." }), h("p", { class: "cm-phu", text: "Chỉ vài bước ngắn, có một trò đoán vui ở giữa." })); return { nut: "Bắt đầu" }; } },
    { ve() { noi("on", "Mình gọi bạn là gì nhỉ?"); const o = h("input", { type: "text", maxlength: 40, value: T.ten, placeholder: "Biệt danh của bạn", "aria-label": "Biệt danh", oninput: () => { T.ten = o.value.trim(); nut.disabled = !T.ten; } }); than.append(h("div", { class: "o-nhap cm-nhap" }, o), h("p", { class: "cm-phu", text: "Tên này hiện với bạn bè và trên diễn đàn. Dùng biệt danh cũng được." })); setTimeout(() => o.focus({ preventScroll: true }), 350); return { san: !!T.ten, tiep: luuTen }; } },
    { khi: () => may && !S.profile.ma && !S.isAdmin && !S.vaiTro, ve() { noi("nghi", "Thầy cô đã phát mã cho bạn chưa?"); const o = h("input", { type: "text", maxlength: 20, placeholder: "Ví dụ K7M2QX", "aria-label": "Mã học sinh", autocapitalize: "characters", autocomplete: "off", oninput: () => { nut.disabled = !o.value.trim(); } }), m = h("p", { class: "msg", role: "alert" }); than.append(h("div", { class: "o-nhap cm-nhap" }, o), m, h("p", { class: "cm-phu", text: "Có mã thì bạn mới dự đoán điểm và nhận xu được, bạn bè cũng tìm thấy bạn bằng mã này." })); return { san: false, phu: "Chưa có mã", tiep: async () => { const loi = await B.nhanMa(o.value); if (loi) { msg(m, loi, "err"); return false; } toast("Bạn đã nhận mã " + S.profile.ma + "."); return true; } }; } },
    { ve() { noi("on", "Bạn muốn cuốn sổ giúp mình điều gì nhất?"); than.append(the(MUC.map(([k, t]) => [k, t, k]), T.muc, k => { T.muc = k; nut.disabled = false; })); return { san: !!T.muc }; } },
    { ve() { noi("nghi", "Mình sắp hỏi 5 câu đúng hay sai. Bạn đoán mình trả lời đúng mấy câu?"); than.append(the([0, 1, 2, 3, 4, 5].map(k => [k, k + " câu"]), T.doan, k => { T.doan = k; nut.disabled = false; }, "so")); T.tl = []; return { san: T.doan != null, nut: "Chốt số này" }; } },
    ...CAU.map((c, k) => ({ cau: k, ve() { noi("on", "Câu " + (k + 1) + " trên 5"); T.tl.length = k; than.append(h("h2", { text: c[0] }), h("div", { class: "cm-luoi hai" }, ...[["Đúng", true], ["Sai", false]].map(([t, v]) => h("button", { type: "button", class: "cm-o giua", onclick: ev => { if (dang) return; ev.currentTarget.classList.add("on"); T.tl[k] = v; setTimeout(() => di(1), 220); } }, h("span", { text: t }))))); return { an: true }; } })),
    { ve() {
      const dung = CAU.filter((c, k) => T.tl[k] === c[1]).length, g = T.doan - dung, sai = CAU.filter((c, k) => T.tl[k] !== c[1]);
      noi(g === 0 ? "mung" : "on", g === 0 ? "Trúng phóc! Bạn hiểu mình ghê." : g > 0 ? "Bóng cao hơn bạn " + g + " bậc." : "Bạn cao hơn cái bóng " + -g + " bậc.");
      than.append(...[h("div", { class: "cm-kq" }, B.canhNho(g * .9), h("div", null, h("p", { class: "cm-so" }, h("span", null, "Bạn đoán ", h("b", { text: String(T.doan) })), h("span", null, "Thực tế ", h("b", { text: String(dung) }))), h("p", { text: g === 0 ? "Đoán đúng sức mình là một kỹ năng, và nó luyện được." : g > 0 ? "Ai cũng có lúc tưởng mình biết nhiều hơn thật. Nhận ra khoảng cách này là đã tiến một bước." : "Bạn làm được nhiều hơn mình nghĩ. Lần tới tin mình thêm chút nhé." }))),
        sai.length ? h("details", { class: "cm-ds" }, h("summary", { text: "Xem lại câu chưa đúng" }), ...sai.map(c => h("p", null, h("b", { text: c[0] + " " + (c[1] ? "Đúng." : "Sai.") }), " " + c[2]))) : null,
        h("p", { class: "cm-phu", text: "Sổ làm y như vậy với bài kiểm tra ở lớp: đoán điểm trước, làm bài, rồi so với điểm thật." })].filter(Boolean)); return {}; } },
    { ve() { noi("chao", "Đây là những nơi bạn sẽ ghé nhiều nhất."); than.append(h("ul", { class: "cm-noi" }, ...[["du-doan", "Dự đoán điểm", "Đoán trước giờ kiểm tra, đoán sát thì có xu."], ["tin-nhan", "Tin nhắn", "Diễn đàn của trường, bạn bè, nhóm học và cảm xúc trong ngày."], ["thu-cung", "Thú cưng tập trung", "Để máy xuống và học cùng một bé lông xù."], ["uoc-mo", "Bầu trời ước mơ", "Viết ước mơ lên một vì sao rồi thả lên trời."]].map(([k, t, d]) => h("li", null, B.hinh(k), h("div", null, h("b", { text: t }), h("span", { text: d })))))); return {}; } },
    { khi: () => lk, ve() { noi("nghi", "Lỡ quên mật khẩu thì sao?"); const m = h("p", { class: "msg", role: "alert" }); than.append(h("h2", { text: "Liên kết Google để có đường quay lại." }), h("p", { class: "cm-phu", text: "Sổ không giữ số điện thoại hay thư điện tử của bạn. Khi đã liên kết, bạn đăng nhập được bằng cả mã lẫn Google." }), m); return { nut: "Liên kết Google", phu: "Để sau", tiep: async () => { const loi = await B.lienKetGoogle(); if (loi) { msg(m, loi, "err"); return false; } toast("Đã liên kết Google."); return true; } }; } },
    { lon: true, cuoi: true, ve() { noi("mung", "Xong rồi" + (T.ten ? ", " + T.ten : "") + "!"); giay(); const d = MUC.find(x => x[0] === T.muc); than.append(h("h2", { text: "Cuốn sổ này là của bạn." }), h("p", { class: "cm-phu", text: "Cần xem lại phần này, vào Cài đặt rồi chọn Xem lại hướng dẫn." })); return { nut: d ? "Tới “" + d[1] + "”" : "Vào sổ", phu: d ? "Về trang chủ" : null, tiep: async () => { xong(T.muc || "trang-chu"); return false; }, phuLam: () => xong("trang-chu") }; } }
  ].filter(b => !b.khi || b.khi());
  let cur = {};
  async function luuTen() {
    const d = B.data.hoSo; if (d.ten === T.ten) return true; d.ten = T.ten; B.save("hoSo");
    if (S.mode === "cloud" && S.uid) { try { await B.fb.updateDoc(B.fb.doc(B.fb.db, "users", S.uid), { ten: T.ten }); S.profile.ten = T.ten; B.users.put(S.uid, S.profile); } catch (e) { toast("Chưa lưu được tên. Bạn đổi lại trong Cài đặt nhé."); } }
    B.renderMe(); return true;
  }
  function ve(chieu) {
    const b = BUOC[i]; than.replaceChildren(); el.classList.toggle("lon", !!b.lon); cur = b.ve() || {};
    nut.textContent = cur.nut || "Tiếp tục"; nut.hidden = !!cur.an; nut.disabled = cur.san === false; phu.hidden = !cur.phu; phu.textContent = cur.phu || "";
    const pt = Math.round(100 * i / (BUOC.length - 1)); thanh.style.transform = "scaleX(" + Math.max(.03, pt / 100) + ")"; thanh.parentNode.setAttribute("aria-valuenow", pt);
    lui.style.visibility = i ? "" : "hidden"; bo.hidden = !!b.cuoi; el.querySelector(".cm-giua").scrollTop = 0;
    if (chieu && !B.reduced && than.animate) for (const x of [than, bong]) x.animate([{ opacity: 0, transform: "translateX(" + chieu * 28 + "px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  const di = d => { i = Math.min(BUOC.length - 1, Math.max(0, i + d)); if (d < 0 && BUOC[i].cau > 0) { while (BUOC[i].cau != null) i--; } ve(d); };
  nut.onclick = async () => { if (dang) return; dang = true; nut.disabled = true; let ok = true; try { if (cur.tiep) ok = await cur.tiep(); } catch (e) { console.error(e); } dang = false; if (!el) return; nut.disabled = false; if (ok !== false) di(1); };
  phu.onclick = () => { if (cur.phuLam) cur.phuLam(); else di(1); }; lui.onclick = () => di(-1); bo.onclick = () => xong(null);
  const phim = e => { if (!el) return; if (e.key === "Enter" && !nut.hidden && !nut.disabled && !/^(BUTTON|SUMMARY)$/.test(e.target.tagName)) { e.preventDefault(); nut.click(); } };
  document.addEventListener("keydown", phim);
  function xong(toi) {
    B.data.batDau.xong = Date.now(); B.data.batDau.mucDich = T.muc; B.save("batDau"); document.removeEventListener("keydown", phim); const e = el; el = null; e.classList.add("dong"); setTimeout(() => e.remove(), B.reduced ? 0 : 260); document.documentElement.classList.remove("dang-cm");
    if (toi) B.go(toi); else if (S.view === "trang-chu") B.rerender(); if (!lai && B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 700);
  }
  function giay() { if (B.reduced) return; const mau = ["#f2a922", "#e04f33", "#28965a", "#1679ab", "#ff8fb0", "#7b46c4"], g = h("div", { class: "cm-giay", "aria-hidden": "true" }); for (let k = 0; k < 46; k++) g.append(h("i", { style: `left:${Math.random() * 100}%;background:${mau[k % 6]};--x:${(Math.random() * 160 - 80) | 0}px;--r:${(Math.random() * 900 - 450) | 0}deg;animation-delay:${(Math.random() * .7).toFixed(2)}s;animation-duration:${(2.2 + Math.random() * 1.6).toFixed(2)}s` })); el.append(g); setTimeout(() => g.remove(), 5000); }
  document.documentElement.classList.add("dang-cm"); document.body.append(el); for (const x of ["chao", "nghi", "on", "mung"]) { const a = new Image(); a.src = "assets/anh/ve/mam-" + x + ".webp"; } ve(0);
}
B.huongDan = () => mo(true);
B.on("vao", () => { if (!B.data.batDau.xong) setTimeout(() => { if (S.trong && !B.data.batDau.xong) mo(false); }, 350); else if (B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 900); });
B.on("cong", tt => { if (tt === "moi" && el) { el.remove(); el = null; document.documentElement.classList.remove("dang-cm"); } });
})();
