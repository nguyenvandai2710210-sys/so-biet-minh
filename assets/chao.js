/* Hướng dẫn người mới: một phép đo thật nhỏ. Bảy câu đúng sai, mỗi câu kéo một thanh để vừa trả lời vừa nói mình chắc đến đâu;
   cái bóng bên cạnh cao theo mức chắc chắn, cuối cùng so với tỉ lệ đúng trên cùng một thang. Hiện một lần, mở lại được trong Cài đặt. */
(() => {
"use strict";
const B = window.SBM, { h, icon, msg, toast, int, str } = B;
const S = B.state;
B.defData("batDau", d => ({ xong: int(d && d.xong, 0, 9e15, 0), mucDich: str(d && d.mucDich, 20) }));

/* đáp án là kiến thức phổ thông đã được kiểm chứng rộng rãi */
const CAU = [
  ["Trong 23 người bất kỳ, khả năng có ít nhất hai người trùng ngày sinh là hơn 50%.", true, "Khoảng 50,7%. Có 23 người nhưng tới 253 cặp, mỗi cặp là một cơ hội trùng."],
  ["Mùa hè nóng hơn vì khi đó Trái Đất ở gần Mặt Trời hơn.", false, "Mùa sinh ra do trục Trái Đất nghiêng. Trái Đất gần Mặt Trời nhất vào đầu tháng 1."],
  ["Nguyên bản Truyện Kiều được viết bằng chữ Nôm.", true, "Nguyễn Du viết Truyện Kiều bằng chữ Nôm, theo thể lục bát, 3.254 câu."],
  ["Thuỷ tinh ở nhiệt độ phòng là chất lỏng chảy rất chậm, nên kính nhà thờ cổ dày hơn ở phía dưới.", false, "Thuỷ tinh là chất rắn vô định hình. Tấm kính cổ dày mỏng không đều là do cách làm kính thời đó."],
  ["Cleopatra sống gần thời điểm con người lên Mặt Trăng hơn là thời điểm xây Đại kim tự tháp Giza.", true, "Đại kim tự tháp xây khoảng 2.500 năm trước thời Cleopatra, còn chuyến Apollo 11 cách bà khoảng 2.000 năm."],
  ["Số 0,999… (vô hạn chữ số 9) nhỏ hơn 1 một chút xíu.", false, "Hai cách viết của cùng một số: 1/3 = 0,333… nhân cả hai vế với 3 thì được 1 = 0,999…"],
  ["Trên đỉnh Fansipan, nước sôi ở nhiệt độ thấp hơn 100 °C.", true, "Ở độ cao 3.143 m áp suất không khí thấp hơn, nước sôi ở khoảng 90 °C."]
];
let el = null, daLam = false;
function mo(lai) {
  if (el) return;
  const khach = S.mode !== "cloud", T = { ten: ((S.profile && S.profile.ten) || B.data.hoSo.ten || "").replace(/^Bạn mới$/, ""), v: CAU.map(() => 0) };
  const canMa = !khach && !S.profile.ma && !S.isAdmin && !S.vaiTro, lk = !khach && !!B.maTuThu(S.user && S.user.email) && !B.coCach("google.com");
  const canh = h("div", { class: "cm-canh" }), so = h("span", { class: "cm-so" }), than = h("div", { class: "cm-than" }), thanh = h("i"), nut = h("button", { class: "n3 xanh", type: "button" }), phu = h("button", { class: "btn-link cm-phunut", type: "button", hidden: true });
  const lui = h("button", { class: "icon-btn", type: "button", "aria-label": "Quay lại" }, icon("back")), bo = h("button", { class: "btn-link", type: "button", text: "Bỏ qua" });
  el = h("div", { class: "cm", role: "dialog", "aria-modal": "true", "aria-label": "Hướng dẫn bắt đầu" }, canh, h("div", { class: "cm-ben" },
    h("div", { class: "cm-tren" }, lui, so, bo, h("div", { class: "cm-tt", role: "progressbar", "aria-label": "Tiến trình", "aria-valuemin": "0", "aria-valuemax": "100" }, thanh)), h("div", { class: "cm-giua" }, than), h("div", { class: "cm-chan" }, nut, phu)));
  document.documentElement.classList.add("dang-cm"); document.body.append(el);
  const do_ = B.canhDo(canh); let i = 0, dang = false, hen = [];
  const sau = (ms, f) => hen.push(setTimeout(() => el && f(), B.reduced ? 0 : ms));
  const chac = v => 50 + Math.abs(v), dung = k => (T.v[k] > 0) === CAU[k][1];
  const BUOC = [
    { ve() {
      do_.dat(.5, .5, "", ""); sau(500, () => do_.dat(.95, .5, "bạn tưởng", "bạn thật"));
      than.append(h("h2", { text: "Bạn có biết rõ mình biết gì không?" }), h("p", { text: "Bảy câu đúng hay sai, chừng một phút. Mỗi câu, kéo thanh về phía bạn tin. Càng chắc thì kéo càng xa." }), h("p", { text: "Cái bóng cao lên theo mức chắc chắn của bạn. Xong bảy câu, ta xem nó có đúng chiều cao thật không." }));
      return { nut: "Bắt đầu" };
    } },
    ...CAU.map((c, k) => ({ cau: k, ve() {
      const r = h("input", { type: "range", min: -50, max: 50, step: 5, value: T.v[k], class: "cm-keo", "aria-label": "Bạn tin câu này sai hay đúng, và chắc đến đâu" }), to = h("b"), nho = h("span"), doc = h("p", { class: "cm-doc", "aria-live": "polite" }, to, nho);
      const doi = () => { const v = T.v[k] = +r.value, c0 = chac(v); to.textContent = v ? (v > 0 ? "Đúng" : "Sai") : "Chưa chọn"; nho.textContent = v ? (c0 === 100 ? "chắc hoàn toàn" : "chắc " + c0 + "%") : "kéo về một phía";
        r.style.setProperty("--v", v / 50); r.classList.toggle("sai", v < 0); r.setAttribute("aria-valuetext", v ? to.textContent + ", chắc " + c0 + "%" : "Chưa chọn"); nut.disabled = !v; do_.dat(c0 / 100, .5, v ? c0 + "%" : "", "", true); };
      r.oninput = doi; than.append(h("h2", { text: c[0] }), doc, h("div", { class: "cm-ray" }, r, h("div", { class: "cm-dau2", "aria-hidden": "true" }, h("span", { text: "Chắc chắn sai" }), h("span", { text: "Chắc chắn đúng" })))); doi();
      return { nut: k === CAU.length - 1 ? "Xem kết quả" : "Câu tiếp", san: !!T.v[k] };
    } })),
    { ve() {
      daLam = true; const n = CAU.length, d = CAU.filter((c, k) => dung(k)).length, a = Math.round(100 * d / n), c0 = Math.round(T.v.reduce((s, v) => s + chac(v), 0) / n), g = c0 - a;
      do_.dat(.5, .5, "", ""); sau(250, () => do_.dat(c0 / 100, .5, "chắc " + c0 + "%", "")); sau(1100, () => do_.dat(c0 / 100, Math.max(.06, a / 100), "chắc " + c0 + "%", "đúng " + a + "%"));
      const thu = CAU.map((c, k) => k).sort((x, y) => dung(x) - dung(y) || chac(T.v[y]) - chac(T.v[x]));
      than.append(h("h2", { text: Math.abs(g) < 10 ? "Cái bóng gần khớp với bạn." : g > 0 ? "Cái bóng cao hơn bạn." : "Bạn cao hơn cái bóng." }),
        h("p", { text: "Trung bình bạn chắc " + c0 + "%, và trả lời đúng " + d + " trên " + n + " câu, tức " + a + "%." }),
        h("div", { class: "cm-ds" }, ...thu.map((k, j) => h("details", { class: dung(k) ? "ok" : "ko", open: j === 0 && !dung(k) ? "" : null }, h("summary", null, h("i", null, icon(dung(k) ? "check" : "x")), h("span", { text: CAU[k][0] }), h("small", { text: (T.v[k] > 0 ? "Đúng " : "Sai ") + chac(T.v[k]) + "%" })), h("p", { text: (CAU[k][1] ? "Đúng. " : "Sai. ") + CAU[k][2] })))),
        h("p", { class: "cm-ghi", text: "Bảy câu là quá ít để kết luận về bạn. Cần nhiều bài thật hơn, và đó là việc của cuốn sổ." }));
      return {};
    } },
    { ve() {
      const ol = h("ol", { class: "cm-buoc" }, ...[["Trước giờ làm bài", "Ghi điểm bạn nghĩ mình sẽ được."], ["Vừa làm xong", "Ghi lại lần nữa, khi đã thấy đề."], ["Khi có điểm thật", "Nhập điểm và xem cái bóng lệch bao nhiêu. Đoán sát thì có xu."]].map(([t, d]) => h("li", null, h("b", { text: t }), h("span", { text: d }))));
      than.append(h("h2", { text: "Với bài kiểm tra ở lớp cũng làm như vậy." }), ol); const sang = k => [...ol.children].forEach((x, j) => x.classList.toggle("on", j <= k));
      do_.dat(.5, .5, "", ""); [[300, .92, "đoán lần 1", ""], [1500, .78, "đoán lần 2", ""], [2700, .78, "đoán lần 2", "điểm thật"]].forEach(([ms, b, x, y], k) => sau(ms, () => { do_.dat(b, k === 2 ? .66 : .5, x, y); sang(k); }));
      return {};
    } },
    { cai: true, ve() {
      do_.dat(.72, .72, "", "");
      if (khach) { than.append(h("h2", { text: "Bạn đang vào bằng tài khoản khách." }), h("p", { text: "Mở và thử được mọi trang. Những gì bạn ghi sẽ mất khi đóng trang." }), h("p", { text: "Để lưu lại, dự đoán điểm nhận xu và nhắn tin, hãy đăng nhập bằng Google." })); return { nut: "Vào thử", phu: S.fbReady ? "Đăng nhập bằng Google" : null, phuLam: () => { xong(); B.signIn(); }, tiep: async () => { xong(); return false; } }; }
      const o = h("input", { type: "text", maxlength: 40, value: T.ten, placeholder: "Tên hoặc biệt danh", id: "cmTen", oninput: () => { T.ten = o.value.trim(); nut.disabled = !T.ten; } }), m = h("p", { class: "msg", role: "alert" });
      const ma = canMa && !S.profile.ma ? h("input", { type: "text", maxlength: 20, placeholder: "Ví dụ K7M2QX", id: "cmMa", autocapitalize: "characters", autocomplete: "off" }) : null;
      than.append(h("h2", { text: "Hai việc nhỏ rồi vào sổ." }), h("label", { class: "cm-nhan", for: "cmTen", text: "Tên hiện với bạn bè và trên diễn đàn" }), h("div", { class: "o-nhap" }, o));
      if (ma) than.append(h("label", { class: "cm-nhan", for: "cmMa", text: "Mã học sinh, nếu thầy cô đã phát" }), h("div", { class: "o-nhap" }, ma), h("p", { class: "cm-ghi", text: "Cần mã để dự đoán điểm và nhận xu. Chưa có thì để trống, nhập sau cũng được." }));
      if (lk && !B.coCach("google.com")) { const b = h("button", { class: "n3 trang", type: "button" }, h("span", { class: "gg", html: B.GOOGLE }), "Liên kết Google"); b.onclick = async () => { b.disabled = true; const loi = await B.lienKetGoogle(); b.disabled = false; if (loi) return msg(m, loi, "err"); b.replaceWith(h("p", { class: "msg ok", text: "Đã liên kết Google." })); }; than.append(h("p", { class: "cm-nhan", text: "Phòng khi quên mật khẩu" }), b, h("p", { class: "cm-ghi", text: "Sổ không giữ số điện thoại của bạn, nên Google là cách duy nhất để lấy lại sổ cũ." })); }
      than.append(m);
      return { nut: "Vào sổ", san: !!T.ten, tiep: async () => { if (ma && ma.value.trim()) { const loi = await B.nhanMa(ma.value); if (loi) { msg(m, loi, "err"); return false; } toast("Bạn đã nhận mã " + S.profile.ma + "."); } await luuTen(); xong(); return false; } };
    } }
  ];
  let cur = {};
  async function luuTen() {
    const d = B.data.hoSo; if (d.ten === T.ten) return; d.ten = T.ten; B.save("hoSo");
    if (S.mode === "cloud" && S.uid) { try { await B.fb.updateDoc(B.fb.doc(B.fb.db, "users", S.uid), { ten: T.ten }); S.profile.ten = T.ten; B.users.put(S.uid, S.profile); } catch (e) { toast("Chưa lưu được tên. Bạn đổi lại trong Cài đặt nhé."); } }
    B.renderMe();
  }
  function ve(chieu) {
    const b = BUOC[i]; hen.forEach(clearTimeout); hen = []; than.replaceChildren(); cur = b.ve() || {};
    so.textContent = b.cau != null ? "Câu " + (b.cau + 1) + " / " + CAU.length : ""; nut.textContent = cur.nut || "Tiếp tục"; nut.disabled = cur.san === false; phu.hidden = !cur.phu; phu.textContent = cur.phu || "";
    const pt = i / (BUOC.length - 1); thanh.style.transform = "scaleX(" + pt + ")"; thanh.parentNode.setAttribute("aria-valuenow", Math.round(pt * 100));
    lui.style.visibility = i ? "" : "hidden"; bo.style.visibility = b.cai ? "hidden" : ""; el.querySelector(".cm-giua").scrollTop = 0;
    if (chieu && !B.reduced && than.animate) [...than.children].forEach((x, j) => x.animate([{ opacity: 0, transform: "translate3d(" + chieu * 18 + "px,0,0)" }, { opacity: 1, transform: "none" }], { duration: 340, delay: Math.min(j, 4) * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }));
  }
  const di = d => { i = Math.min(BUOC.length - 1, Math.max(0, i + d)); ve(d); };
  nut.onclick = async () => { if (dang) return; dang = true; nut.disabled = true; let ok = true; try { if (cur.tiep) ok = await cur.tiep(); } catch (e) { console.error(e); ok = false; toast("Chưa thực hiện được. Hãy thử lại."); } dang = false; if (!el) return; nut.disabled = false; if (ok !== false) di(1); };
  phu.onclick = () => cur.phuLam && cur.phuLam(); lui.onclick = () => di(-1); bo.onclick = () => { if (canMa || khach || lk || !T.ten) { i = BUOC.length - 1; ve(1); } else xong(); };
  const phim = e => { if (el && e.key === "Enter" && !nut.disabled && !/^(BUTTON|SUMMARY)$/.test(e.target.tagName)) { e.preventDefault(); nut.click(); } };
  document.addEventListener("keydown", phim);
  function xong() {
    hen.forEach(clearTimeout); B.data.batDau.xong = Date.now(); B.save("batDau"); if (S.khach) try { sessionStorage.setItem("sbm-khach-hd", "1"); } catch (e) {} document.removeEventListener("keydown", phim); const e = el; el = null; e.classList.add("dong"); setTimeout(() => e.remove(), B.reduced ? 0 : 260); document.documentElement.classList.remove("dang-cm");
    if (S.view === "trang-chu") B.rerender(); if (!lai && B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 700);
  }
  B._dongCm = () => { hen.forEach(clearTimeout); document.removeEventListener("keydown", phim); if (el) { el.remove(); el = null; } document.documentElement.classList.remove("dang-cm"); };
  // khách đã đo bảy câu rồi mới đăng nhập thì không bắt làm lại
  if (daLam && !lai) { daLam = false; i = BUOC.length - 1; } ve(0);
}
B.huongDan = () => mo(true);
const daXem = () => { try { return S.khach && sessionStorage.getItem("sbm-khach-hd") === "1"; } catch (e) { return false; } };
B.on("vao", () => { if (daXem()) return; if (!B.data.batDau.xong) setTimeout(() => { if (S.trong && !B.data.batDau.xong) mo(false); }, 350); else if (B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 900); });
B.on("cong", () => { if (!S.trong && el && B._dongCm) B._dongCm(); });
})();
