/* Trang đầu: bạn học sinh, cái bóng của mình và ô đăng nhập. Chưa đăng nhập thì chỉ thấy trang này.
   Cảnh gồm các lớp ảnh sáp màu xếp chồng; bóng, thước và chữ chạy bằng hoạt hình CSS trên một nhịp chung 18 giây,
   chỉ đổi transform và opacity nên trình duyệt để GPU lo, không vẽ lại từng khung hình bằng JavaScript. */
(() => {
"use strict";
const B = window.SBM, { $, h, clamp, icon, msg, toast } = B;
const S = B.state;

/* ================= CẢNH ================= */
/* ảnh người và bóng: khung 420×860, chân ở 846, đỉnh đầu ở 72, trục người ở 212; phông: gốc tia nắng ở 62% bề ngang, mép đồi ở tỉ lệ k */
const NG = { w: 420, h: 860, chan: 846, dinh: 72, x: 212 }, CAO = NG.chan - NG.dinh, TO = 2.3;
const PHONG = { ngang: { w: 2000, h: 1130, k: .8 }, doc: { w: 900, h: 1500, k: .72 } };
const anh = (cls, ten, attrs) => h("img", Object.assign({ class: cls, src: "assets/anh/ve/" + ten + ".webp?v=5", alt: "", draggable: "false", decoding: "async" }, attrs));
/* mỗi hình có bản ngày và bản đêm; CSS chỉ hiện một bản nên trình duyệt chỉ tải bản cần (loading=lazy + display:none) */
const ngayDem = (cls, ten) => [anh(cls + " ngay", ten + "-ngay", { loading: "lazy" }), anh(cls + " dem", ten + "-dem", { loading: "lazy" })];
/* đặt một ảnh nhân vật sao cho chân chạm (x, sàn) và người cao "cao" điểm ảnh */
function datNguoi(el, x, san, cao) {
  const u = cao / CAO; el.style.cssText = `left:${(x - NG.x * u).toFixed(2)}px;top:${(san - NG.chan * u).toFixed(2)}px;width:${(NG.w * u).toFixed(2)}px;height:${(NG.h * u).toFixed(2)}px`;
}
let C = null;
function dungCanh() {
  const host = $("canh"); if (!host || C) return;
  C = { host, phong: h("div", { class: "c-phong" }), troi: anh("c-troi", "mat-troi"), may: anh("c-may", "may-cuoi"), bong: h("div", { class: "c-bong" }, h("div", { class: "c-tho" }, ...ngayDem("", "bong"))), dat: h("i", { class: "c-dat" }), nguoi: anh("c-nguoi", "nguoi"),
    thuoc: h("div", { class: "c-thuoc" }, h("i"), h("span", { text: "chiều cao thật" })) };
  host.prepend(C.phong, C.troi, C.may); host.append(C.bong, C.dat, C.nguoi, C.thuoc);
  xepCanh();
  new ResizeObserver(xepCanh).observe(host);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(xepCanh);
  const cho = [...host.querySelectorAll("img")].filter(i => getComputedStyle(i).display !== "none").map(i => i.decode ? i.decode().catch(() => {}) : 0);
  Promise.race([Promise.all(cho), new Promise(r => setTimeout(r, 2500))]).then(() => requestAnimationFrame(() => host.classList.add("san")));
  // nhìn nghiêng theo con trỏ: mỗi lớp trôi một chút khác nhau
  if (!B.reduced && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const buoc = () => { x += (tx - x) * .07; y += (ty - y) * .07; host.style.setProperty("--px", x.toFixed(3)); host.style.setProperty("--py", y.toFixed(3)); raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(buoc) : 0; };
    $("cong").addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!raf) raf = requestAnimationFrame(buoc); }, { passive: true });
  }
}
/* tính một lần khi mở và khi đổi cỡ khung: đầu cái bóng nằm đúng khe giữa "Sổ Biết" và "Mình" */
function xepCanh() {
  if (!C) return; const W = C.host.clientWidth, H = C.host.clientHeight; if (!W || !H) return;
  const the = $("congThe").getBoundingClientRect(), ngang = innerWidth >= 900, Wt = ngang ? Math.min(W, the.left - C.host.getBoundingClientRect().left - 20) : W;
  const ten = C.host.querySelector(".c-ten"), [a, b] = ten.children, san = H * (ngang ? .87 : .83), le = ngang ? Math.max(28, W * .03) : 14;
  const cao = Math.min((san - H * (ngang ? .075 : .06)) / (TO * 1.035), Wt / (ngang ? 2.5 : 2.6)), dau = 84 / CAO * cao * TO, khe = dau * 1.16;
  ten.style.fontSize = "100px"; const wa = a.offsetWidth / 100, wb = b.offsetWidth / 100, em = Math.min((Wt - 2 * le - 2 * khe) / (wa + wb), H * .3, 190);
  const bx = clamp(le + wa * em + khe + (Wt - 2 * le - 2 * khe - (wa + wb) * em) / 2, 0, W), lech = cao * .42, fx = bx - lech, yDau = san - cao * TO * .86;
  ten.style.fontSize = em.toFixed(2) + "px"; ten.style.top = (yDau - em * .62).toFixed(1) + "px";
  a.style.right = (W - bx + khe + em * .035).toFixed(1) + "px"; b.style.left = (bx + khe).toFixed(1) + "px";
  datNguoi(C.nguoi, fx, san, cao); datNguoi(C.bong, bx, san, cao * TO);
  C.bong.style.setProperty("--ve", (cao * .2 - lech).toFixed(1) + "px"); C.bong.style.setProperty("--nho", (1 / TO).toFixed(4));
  C.dat.style.cssText = `left:${fx - cao * .2}px;top:${san - cao * .022}px;width:${cao * .4}px;height:${cao * .046}px`;
  C.thuoc.style.cssText = `left:${fx - cao * .42}px;top:${san - cao}px;height:${cao}px`;
  // phông phủ kín khung mà gốc tia nắng luôn nằm đúng sau lưng bạn học sinh
  const kieu = W / H > 1.02 ? "ngang" : "doc", F = PHONG[kieu], ax = .62 * F.w, ay = F.k * F.h, dat = san - cao * .05, z = Math.max(fx / ax, (W - fx) / (F.w - ax), dat / ay, (H - dat) / (F.h - ay)) * 1.03;
  C.phong.dataset.k = kieu; C.phong.style.cssText = `left:${fx - ax * z}px;top:${dat - ay * z}px;width:${F.w * z}px;height:${F.h * z}px`;
  // mặt trời ló ra sau thẻ đăng nhập (máy tính) hoặc đứng bên phải cái bóng (điện thoại); mây ở khoảng trống bên trái
  const tr = the.top - C.host.getBoundingClientRect().top, d = ngang ? clamp(tr * 1.12, 90, 210) : Math.min(78, W * .19);
  C.troi.style.cssText = ngang ? `width:${d}px;left:${the.left + the.width * .5}px;top:${Math.max(8, tr - d * .8)}px` : `width:${d}px;right:12px;top:${H * .34}px`;
  C.may.style.cssText = `width:${ngang ? Math.min(200, W * .14) : 84}px;left:${ngang ? W * .035 : 12}px;top:${H * (ngang ? .37 : .33)}px`;
}
/* bản nhỏ ở trang chủ: bóng cao thấp theo độ lệch tự tin của chính bạn */
B.canhNho = g => {
  const k = g == null ? 1.9 : clamp(1 + g * .42, .55, 2.1), cao = 104, san = 224, fx = 118, e = h("div", { class: "nho", "aria-hidden": "true" }), bong = h("div", { class: "n-bong" }, ...ngayDem("", "bong")), nguoi = anh("", "nguoi");
  datNguoi(bong, fx + 46, san, cao * 2.1); bong.style.setProperty("--cao", (k / 2.1).toFixed(3)); datNguoi(nguoi, fx, san, cao); e.append(bong, nguoi); const thu = B.data.batDau && B.data.batDau.thu; if (thu && B.SPECIES && B.SPECIES[thu]) e.append(h("div", { class: "n-thu" }, B.petSVG(thu, "happy"))); return e;
};

/* ================= Ô ĐĂNG NHẬP ================= */
let che = "vao", ban = false;
const MA = /^[A-Z0-9_-]{2,20}$/;
const LOI = {
  "auth/invalid-credential": "Mã hoặc mật khẩu chưa đúng. Nếu đây là lần đầu dùng mã, hãy bấm Kích hoạt mã.", "auth/email-already-in-use": "Mã này đã kích hoạt rồi. Hãy bấm Đăng nhập và gõ mật khẩu của bạn.",
  "auth/too-many-requests": "Bạn đã thử nhiều lần quá. Đợi vài phút rồi thử lại nhé.", "auth/network-request-failed": "Mạng đang yếu. Kiểm tra kết nối rồi thử lại.",
  "auth/operation-not-allowed": "Đăng nhập bằng mã chưa được bật cho trang này. Trong lúc chờ, bạn có thể đăng nhập bằng Google.", "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự.", "auth/user-disabled": "Tài khoản này đang bị khoá. Hãy hỏi thầy cô hoặc nhóm nghiên cứu."
};
LOI["auth/wrong-password"] = LOI["auth/user-not-found"] = LOI["auth/invalid-login-credentials"] = LOI["auth/invalid-credential"];
const loiTu = e => LOI[e && e.code] || "Chưa thực hiện được. Hãy thử lại." + (e && e.code ? " Mã lỗi: " + String(e.code).replace("auth/", "") : "");
/* ô mật khẩu có nút hiện chữ */
B.oMatKhau = (attrs, nut) => {
  const i = h("input", Object.assign({ type: "password", maxlength: 64, autocapitalize: "off", spellcheck: "false" }, attrs)), m = h("button", { type: "button", class: "o-mat", "aria-label": "Hiện mật khẩu", text: "Hiện" });
  m.onclick = () => { const on = i.type === "password"; i.type = on ? "text" : "password"; m.textContent = on ? "Ẩn" : "Hiện"; m.setAttribute("aria-label", on ? "Ẩn mật khẩu" : "Hiện mật khẩu"); i.focus(); };
  const o = h("div", { class: "o-nhap" }, i, nut || null, m); o.i = i; return o;
};
function veDangNhap() {
  const t = $("congThe"), moi = che === "moi", loi = h("p", { class: "msg cong-loi", role: "alert" });
  const ma = h("input", { type: "text", name: "username", maxlength: 20, placeholder: "Mã học sinh", "aria-label": "Mã học sinh", autocomplete: "username", autocapitalize: "characters", spellcheck: "false", value: S.maVuaGo || "", oninput: () => { S.maVuaGo = ma.value; } });
  const mk = B.oMatKhau({ name: "password", placeholder: moi ? "Đặt mật khẩu, từ 6 ký tự" : "Mật khẩu", "aria-label": "Mật khẩu", autocomplete: moi ? "new-password" : "current-password" }, moi ? null : h("button", { type: "button", class: "o-quen", text: "Quên?", onclick: quen }));
  const mk2 = moi ? B.oMatKhau({ placeholder: "Gõ lại mật khẩu", "aria-label": "Gõ lại mật khẩu", autocomplete: "new-password" }) : null;
  const nut = h("button", { class: "n3 xanh", type: "submit", text: moi ? "Kích hoạt và vào sổ" : "Đăng nhập" });
  const f = h("form", { class: "cong-form", novalidate: true }, h("div", { class: "o-nhap" }, ma), mk, mk2, loi, nut);
  f.onsubmit = async e => {
    e.preventDefault(); if (ban) return;
    const v = B.chuanMa(ma.value), p = mk.i.value; ma.value = v; S.maVuaGo = v;
    if (!MA.test(v)) { ma.focus(); return msg(loi, "Nhập mã học sinh thầy cô đã phát cho bạn, ví dụ K7M2QX.", "err"); }
    if (moi && p.length < 6) { mk.i.focus(); return msg(loi, LOI["auth/weak-password"], "err"); }
    if (moi && p !== mk2.i.value) { mk2.i.focus(); return msg(loi, "Hai lần gõ mật khẩu chưa giống nhau.", "err"); }
    if (!p) { mk.i.focus(); return msg(loi, "Bạn quên gõ mật khẩu.", "err"); }
    ban = true; nut.disabled = true; msg(loi, ""); const A = B.fb.A, thu = B.thuTuMa(v);
    try { if (moi) await A.createUserWithEmailAndPassword(B.fb.auth, thu, p); else await A.signInWithEmailAndPassword(B.fb.auth, thu, p); }
    catch (er) { ban = false; nut.disabled = false; msg(loi, loiTu(er), "err"); if (er && er.code === "auth/email-already-in-use") che = "moi"; }
  };
  t.replaceChildren(h("h2", { text: moi ? "Kích hoạt mã" : "Đăng nhập" }), h("p", { class: "cong-phu", text: moi ? "Lần đầu dùng sổ: gõ mã thầy cô phát rồi tự đặt mật khẩu." : "Dùng mã học sinh thầy cô đã phát cho bạn." }), f,
    h("div", { class: "cong-hoac", text: "hoặc" }), h("button", { type: "button", class: "n3 trang", onclick: () => B.signIn() }, h("span", { class: "gg", html: B.GOOGLE }), "Đăng nhập bằng Google"), nutKhach(), h("p", { class: "cong-khach", text: "Khách xem và thử được, nhưng không lưu lại gì." }),
    h("p", { class: "cong-doi" }, moi ? "Đã có mật khẩu? " : "Lần đầu dùng mã? ", h("button", { type: "button", class: "btn-link", text: moi ? "Đăng nhập" : "Kích hoạt mã", onclick: () => { che = moi ? "vao" : "moi"; veDangNhap(); $("congThe").querySelector("input").focus(); } })),
    h("p", { class: "cong-chan" }, h("button", { type: "button", class: "btn-link", text: "Về đề tài", onclick: veDeTai })));
  if (S.loiCong) { msg(loi, S.loiCong, "err"); S.loiCong = ""; }
  xepCanh();
}
function quen() {
  B.modal("Quên mật khẩu", h("div", { class: "stack" },
    h("p", null, h("b", { text: "Đã liên kết Google? " }), "Bấm Đăng nhập bằng Google, rồi vào Cài đặt để đặt mật khẩu mới."),
    h("p", null, h("b", { text: "Chưa liên kết? " }), "Gặp thầy cô chủ nhiệm hoặc nhóm nghiên cứu để nhận mã mới. Sổ không giữ thư điện tử hay số điện thoại của bạn nên không gửi lại mật khẩu được."),
    h("p", { class: "hint", text: "Mẹo: vào sổ rồi, bạn nên liên kết Google trong Cài đặt để không lo quên mật khẩu." })));
}
function veDeTai() {
  const tc = B.content("trangChu") || {};
  B.modal("Về đề tài", h("div", { class: "stack" }, h("p", { text: tc.moTa || $("heroDesc").textContent }),
    h("p", { class: "hint", text: "Sản phẩm của đề tài nghiên cứu khoa học do học sinh trung học phổ thông thực hiện. Số liệu nghiên cứu chỉ gắn với mã, khối và mã lớp, không ghi họ tên." }), h("div", null, h("button", { class: "btn-soft", type: "button", onclick: B.feedback }, icon("mail"), "Gửi phản hồi"))));
}
/* đang mở sổ, mạng chậm, hoặc bản xem thử không có máy chủ */
function veCho(tieu, phu, nut, quay) {
  $("congThe").replaceChildren(h("div", { class: "cong-cho" }, quay ? h("i", { class: "quay", "aria-hidden": "true" }) : null, h("h2", { text: tieu }), phu ? h("p", { class: "cong-phu", text: phu }) : null, ...(nut || []))); xepCanh();
}
const taiLai = () => h("button", { type: "button", class: "n3 xanh", text: "Thử lại", onclick: () => location.reload() });
const nutKhach = () => h("button", { type: "button", class: "n3 khach", text: "Vào bằng tài khoản khách", onclick: () => B.vaoKhach() });
let hen = 0;
B.on("cong", tt => {
  dungCanh(); clearTimeout(hen); ban = false;
  if (S.trong) return;
  if (tt === "moi") veDangNhap();
  else if (tt === "cho" || tt === "mo") { veCho("Đang mở sổ…", "", null, true); hen = setTimeout(() => { if (!S.trong) veCho("Mạng đang chậm", "Trang vẫn đang thử kết nối. Bạn có thể đợi thêm hoặc tải lại.", [taiLai()], true); }, 12000); }
  else if (tt === "mang") veCho("Chưa mở được sổ", "Kiểm tra mạng rồi thử lại nhé.", [taiLai()]);
  else {
    const coCH = window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey && !/DIEN_/.test(window.FIREBASE_CONFIG.apiKey) && !window.claude;
    veCho(coCH ? "Chưa kết nối được" : "Bản xem thử", coCH ? "Trang chưa liên lạc được với máy chủ đăng nhập. Kiểm tra mạng rồi thử lại." : "Bản này không nối máy chủ nên không có đăng nhập và tin nhắn. Những gì bạn ghi chỉ nằm trong trình duyệt này.", coCH ? [taiLai(), nutKhach()] : [nutKhach()]);
  }
});
B.on("vao", () => { clearTimeout(hen); che = "vao"; });
B.on("cms", () => { if (!S.trong) xepCanh(); });
})();
