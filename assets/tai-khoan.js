/* Cài đặt tài khoản, hồ sơ, giao diện, thông báo, dữ liệu; trang Quản trị. */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, frag, dmy, isKey, newId, msg, toast, armed, str, int } = B;
const S = B.state;
const F = () => B.fb;
const cloud = () => S.mode === "cloud" && S.uid && B.fb;
const head = (k, t, lede) => h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", text: lede }) : null);

/* ================= CÀI ĐẶT ================= */
function setShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Cài đặt", "Tài khoản và tuỳ chọn của bạn.", null));
  const nav = h("nav", { "aria-label": "Mục cài đặt" }), main = h("div", { class: "stack" });
  const secs = [["s-tk", "Tài khoản"], ["s-hs", "Hồ sơ"], ["s-nn", "Giao diện"], ["s-tb", "Thông báo"], ["s-dl", "Dữ liệu"], ["s-ph", "Trợ giúp"]];
  secs.forEach(([id, t]) => nav.append(h("a", { href: "javascript:void 0", text: t, onclick: () => { const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); } })));
  w.append(h("div", { class: "settings" }, nav, main));
  const card = (id, title, ...kids) => h("section", { class: "card stack set-sec", id }, h("h3", { text: title }), ...kids);

  /* tài khoản */
  const acc = card("s-tk", "Tài khoản");
  if (S.user) {
    const ma = B.maTuThu(S.user.email), gg = B.coCach("google.com"), mk = B.coCach("password"), vai = S.isAdmin || S.vaiTro, ds = h("div", { class: "stack", style: "gap:10px" });
    acc.append(h("div", { class: "person", style: "border:0" }, B.avatarEl(S.profile, "md"), h("div", null, h("b", { text: (S.profile && S.profile.ten) || "" }), h("small", { text: B.tenDangNhap() + (S.isAdmin ? " · Quản trị viên" : "") })), h("div", { class: "acts" }, h("button", { class: "btn-soft", type: "button", text: "Đăng xuất", onclick: () => B.signOut() }))));
    const dong = (t, d, nut) => ds.append(h("div", { class: "tk-dong" }, h("div", null, h("b", { text: t }), h("small", { text: d })), nut));
    if (mk) dong("Mật khẩu", "Dùng cùng mã " + (ma || S.profile.ma || "") + " để đăng nhập", h("button", { class: "btn-soft", type: "button", text: "Đổi mật khẩu", onclick: () => matKhau(true) }));
    else if (S.profile && S.profile.ma && !vai) dong("Đăng nhập bằng mã", "Đặt mật khẩu để lần sau vào bằng mã " + S.profile.ma + ", không cần Google", h("button", { class: "btn-soft", type: "button", text: "Đặt mật khẩu", onclick: () => matKhau(false) }));
    if (gg) dong("Google", "Đã liên kết", h("span", { class: "chip", text: "Đang dùng" }));
    else dong("Google", "Liên kết để không lo quên mật khẩu", h("button", { class: "btn-soft", type: "button", onclick: async () => { const loi = await B.lienKetGoogle(); toast(loi || "Đã liên kết Google."); if (!loi) B.rerender(); } }, h("span", { class: "gg", html: B.GOOGLE }), "Liên kết"));
    acc.append(ds, h("p", { class: "hint", text: "Dữ liệu của bạn được đồng bộ trên mọi thiết bị đăng nhập cùng tài khoản." }));
  } else acc.append(h("p", { class: "hint", text: "Bạn đang xem thử. Dữ liệu chỉ lưu trong trình duyệt này." }));
  main.append(acc);

  /* hồ sơ */
  const hs = B.data.hoSo, pub = S.profile || {};
  const v = { ten: hs.ten || pub.ten || "", lop: hs.lop || pub.lop || "", ngaySinh: hs.ngaySinh, hien: hs.hienNgaySinh, gt: hs.gioiThieu || pub.gioiThieu || "", avatar: hs.avatar || pub.avatar || "", bia: hs.bia || pub.bia || "" };
  const coverBox = h("div", { class: "cover-edit" }), avBox = h("div", { class: "av-edit" });
  const drawCover = () => { coverBox.replaceChildren(); if (v.bia) B.files.url(v.bia).then(u => { if (u) coverBox.prepend(h("img", { src: u, alt: "Ảnh bìa" })); }); const inp = h("input", { type: "file", accept: "image/*" }); inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const b = await B.toJpeg(f, 1500, false, 380 * 1024, 3); v.bia = await B.files.put(b, { ten: "bia.jpg", loai: "image/jpeg", congKhai: true }); drawCover(); toast("Đã chọn ảnh bìa. Bấm Lưu hồ sơ để áp dụng."); } catch (e) { toast("Không đọc được ảnh này."); } }; coverBox.append(h("label", { class: "glass" }, "Đổi ảnh bìa", inp)); };
  const drawAv = () => { avBox.replaceChildren(B.avatarEl({ ten: v.ten || "?", avatar: v.avatar }, "lg")); const inp = h("input", { type: "file", accept: "image/*" }); inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const b = await B.toJpeg(f, 256, true, 45 * 1024); v.avatar = await B.dataUrl(b); drawAv(); toast("Đã chọn ảnh đại diện. Bấm Lưu hồ sơ để áp dụng."); } catch (e) { toast("Không đọc được ảnh này."); } }; avBox.append(h("label", { class: "glass", "aria-label": "Đổi ảnh đại diện" }, B.icon("image"), inp)); };
  drawCover(); drawAv();
  const ten = h("input", { type: "text", maxlength: 40, value: v.ten, placeholder: "Biệt danh hiển thị" }), lop = h("input", { type: "text", maxlength: 20, value: v.lop, placeholder: "Ví dụ: 11 Toán" });
  const ns = h("input", { type: "date", value: v.ngaySinh, max: B.todayKey() }), hien = h("input", { type: "checkbox", class: "switch", role: "switch", checked: v.hien ? true : null });
  const gt = h("textarea", { maxlength: 300, rows: 3, placeholder: "Vài dòng giới thiệu về bạn, môn học yêu thích, mục tiêu…" }); gt.value = v.gt;
  const m1 = h("p", { class: "msg" });
  const saveB = h("button", { class: "btn", type: "button", text: "Lưu hồ sơ" });
  saveB.onclick = async () => {
    if (!ten.value.trim()) { ten.focus(); return msg(m1, "Hãy nhập biệt danh.", "err"); }
    Object.assign(B.data.hoSo, { ten: ten.value.trim().slice(0, 40), lop: lop.value.trim().slice(0, 20), ngaySinh: isKey(ns.value) ? ns.value : "", hienNgaySinh: hien.checked, gioiThieu: gt.value.trim().slice(0, 300), avatar: v.avatar, bia: v.bia });
    await B.save("hoSo");
    if (cloud()) {
      const d = B.data.hoSo, patch = { ten: d.ten, lop: d.lop, gioiThieu: d.gioiThieu, avatar: d.avatar, bia: d.bia, ngaySinh: d.hienNgaySinh ? d.ngaySinh : "" };
      try { await F().updateDoc(F().doc(F().db, "users", S.uid), patch); Object.assign(S.profile, patch); B.users.put(S.uid, S.profile); } catch (e) { return msg(m1, "Chưa lưu được lên tài khoản.", "err"); }
    }
    B.renderMe(); msg(m1, "Đã lưu hồ sơ.", "ok");
  };
  main.append(card("s-hs", "Hồ sơ cá nhân", coverBox, avBox, h("div", { class: "row r2" }, h("label", null, "Biệt danh", ten), h("label", null, "Lớp", lop)),
    h("div", { class: "row r2", style: "align-items:end" }, h("label", null, "Ngày sinh", ns), h("label", { class: "toggle", style: "padding-bottom:10px" }, "Hiện ngày sinh trên trang cá nhân", hien)),
    h("label", null, "Giới thiệu bản thân", gt), h("div", { class: "chips", style: "gap:10px" }, saveB, S.user ? h("a", { class: "btn-soft", href: "#ho-so", text: "Xem trang cá nhân" }) : null), m1,
    h("p", { class: "hint", text: cloud() ? "Biệt danh, lớp, giới thiệu, ảnh đại diện và ảnh bìa hiển thị với các bạn đã đăng nhập. Ngày sinh chỉ hiện khi bạn bật lựa chọn trên." : "Khi chưa đăng nhập, hồ sơ chỉ lưu trong trình duyệt này." })));

  /* ngôn ngữ và giao diện */
  const lang = h("div", { class: "seg", style: "max-width:360px" });
  [["vi", "Tiếng Việt"], ["en", "English"]].forEach(([k, t]) => lang.append(h("label", null, h("input", { type: "radio", name: "lang", checked: B.lang === k ? true : null, onchange: () => { B.setLang(k); } }), h("span", { text: t }))));
  const theme = h("div", { class: "seg", style: "max-width:420px" }); let th = ""; try { th = localStorage.getItem("sbm-theme") || ""; } catch (e) {}
  [["", "Theo máy"], ["light", "Sáng"], ["dark", "Tối"]].forEach(([k, t]) => theme.append(h("label", null, h("input", { type: "radio", name: "theme", checked: th === k ? true : null, onchange: () => { try { localStorage.setItem("sbm-theme", k); } catch (e) {} window.sbmTheme(); } }), h("span", { text: t }))));
  const nen = h("div", { class: "nen-grid", role: "radiogroup", "aria-label": "Nền trang" });
  if (B.nen) B.nen.list.forEach(([k, t, d]) => { const c = h("canvas", { "aria-hidden": "true" }); B.nen.preview(c, k); const o = h("button", { type: "button", role: "radio", "aria-checked": String(B.nen.get() === k), class: "nen-opt" + (B.nen.get() === k ? " on" : "") }, h("span", { class: "pv" }, c), h("b", { text: t }), h("small", { text: d })); o.onclick = () => { B.nen.set(k); nen.querySelectorAll(".nen-opt").forEach(x => { x.classList.toggle("on", x === o); x.setAttribute("aria-checked", String(x === o)); }); toast("Đã đổi nền: " + t + "."); }; nen.append(o); });
  main.append(card("s-nn", "Giao diện và ngôn ngữ", h("div", { class: "lab" }, "Sáng hay tối", theme), h("div", { class: "lab" }, "Ngôn ngữ", lang),
    h("details", { class: "set", open: B.nen && B.nen.get() !== "mac-dinh" ? true : null }, h("summary", { text: "Chủ đề nền (không bắt buộc)" }),
      h("p", { class: "hint", style: "margin-bottom:16px", text: "Trang mặc định để nền trơn cho dễ đọc. Nếu thích, bạn có thể thêm một lớp không khí rất nhạt phía sau." }), nen,
      h("p", { class: "hint", style: "margin:14px 0 12px", text: "Ảnh Hồ Gươm trong chủ đề Mùa thu: Người Hà Nội." }))));

  /* thông báo */
  let on = false; try { on = localStorage.getItem("sbm-noti") === "on"; } catch (e) {}
  const perm = "Notification" in window ? Notification.permission : "unsupported";
  const sw = h("input", { type: "checkbox", class: "switch", role: "switch", checked: on && perm === "granted" ? true : null });
  sw.onchange = async () => { if (sw.checked) { const ok = await B.enableDeviceNoti(); if (!ok) sw.checked = false; } else { try { localStorage.setItem("sbm-noti", "off"); } catch (e) {} toast("Đã tắt thông báo trên thiết bị này."); } };
  main.append(card("s-tb", "Thông báo trên thiết bị", h("label", { class: "toggle" }, "Hiện thông báo khi có tin nhắn, lời mời kết bạn và bình luận", sw),
    h("p", { class: "hint", text: "Thông báo hiện khi trang đang mở, kể cả khi bạn đang dùng ứng dụng khác. Trên iPhone, hãy mở trang bằng Safari, bấm Chia sẻ → Thêm vào Màn hình chính, rồi mở từ biểu tượng đó để bật thông báo. " + (S.user ? "" : "Đăng nhập để nhận thông báo từ bạn bè.") })));

  /* dữ liệu */
  const dataMsg = h("p", { class: "msg" });
  main.append(card("s-dl", "Dữ liệu của bạn",
    h("p", { class: "hint", text: cloud() ? "Dữ liệu đang được đồng bộ với tài khoản của bạn." : S.khach ? "Bạn đang dùng tài khoản khách nên chưa có gì được lưu. Đăng nhập bằng Google để giữ lại." : "Dữ liệu đang được lưu trong trình duyệt này. Xoá dữ liệu trình duyệt sẽ làm mất dữ liệu, hãy xuất tệp sao lưu thường xuyên." }),
    h("div", { class: "chips", style: "gap:10px" },
      h("button", { class: "btn-soft", type: "button", text: "Xuất toàn bộ dữ liệu", onclick: () => B.saveFile("so-biet-minh-sao-luu-" + B.todayKey() + ".json", JSON.stringify({ loai: "so-biet-minh-sao-luu", phienBan: 2, luc: Date.now(), data: B.data }, null, 1), "application/json") }),
      h("label", { class: "btn-soft", style: "position:relative;overflow:hidden;flex-direction:row;color:var(--link);font-size:15px" }, "Khôi phục từ tệp sao lưu", h("input", { type: "file", accept: ".json,application/json", style: "position:absolute;inset:0;opacity:0;cursor:pointer", onchange: async e => {
        const f = e.target.files[0]; e.target.value = ""; if (!f) return;
        try { const d = JSON.parse(await f.text()); if (!d || d.loai !== "so-biet-minh-sao-luu" || !d.data) throw 0; for (const k in d.data) if (k in B.data) { B.data[k] = d.data[k]; await B.save(k); } toast("Đã khôi phục dữ liệu. Trang sẽ tải lại."); setTimeout(() => location.reload(), 1200); }
        catch (er) { msg(dataMsg, "Tệp không đúng định dạng sao lưu của Sổ Biết Mình.", "err"); }
      } })),
      !cloud() && !S.khach ? armed("Xoá dữ liệu trên máy này", "Xoá dữ liệu", () => { try { Object.keys(localStorage).filter(k => k.startsWith("sbm")).forEach(k => localStorage.removeItem(k)); indexedDB.deleteDatabase("so-biet-minh"); } catch (e) {} toast("Đã xoá. Trang sẽ tải lại."); setTimeout(() => location.reload(), 1000); }, "btn-soft") : null), dataMsg,
    h("p", { class: "hint", text: "Nhật ký, ghi chú cảm xúc và chuỗi ngày của bản trước không còn trong sổ, nhưng dữ liệu bạn đã ghi vẫn được giữ. Bạn có thể tải về thành một tệp để đọc lại." }),
    h("div", null, h("button", { class: "btn-soft", type: "button", text: "Tải nhật ký, ảnh và cảm xúc cũ", onclick: ev => { const b = ev.currentTarget; b.disabled = true; msg(dataMsg, "Đang gom dữ liệu…"); taiDuLieuCu().then(n => msg(dataMsg, n ? "Đã tải về " + n + " mục." : "Bạn chưa có nhật ký, cảm xúc hay chuỗi ngày cũ nào.", n ? "ok" : ""), () => msg(dataMsg, "Chưa tải được. Kiểm tra mạng rồi thử lại.", "err")).then(() => { b.disabled = false; }); } }))));

  main.append(card("s-ph", "Trợ giúp", h("div", null, h("button", { class: "btn-soft", type: "button", onclick: () => B.huongDan() }, B.icon("sparkle"), "Xem lại hướng dẫn"), " ", h("button", { class: "btn-soft", type: "button", onclick: () => B.xemPhim() }, B.icon("cards"), "Xem lại phim")), h("p", { class: "hint", text: "Sổ Biết Mình phiên bản " + ND.phienBan + " · Sản phẩm của đề tài nghiên cứu khoa học do học sinh trung học phổ thông thực hiện." }), h("div", null, h("button", { class: "btn-soft", type: "button", onclick: B.feedback }, B.icon("mail"), "Gửi phản hồi qua Gmail"))));
}
B.view("cai-dat", { show: setShow });
B.on("auth", () => { if (S.view === "cai-dat") B.rerender(); });

/* ---------- cách đăng nhập ---------- */
const LOI = { "auth/credential-already-in-use": "Tài khoản Google này đã có một cuốn sổ riêng. Hãy chọn tài khoản Google khác.", "auth/email-already-in-use": "Mã này đã có mật khẩu ở một tài khoản khác. Hãy hỏi nhóm nghiên cứu.", "auth/popup-closed-by-user": "Bạn đã đóng cửa sổ Google.", "auth/cancelled-popup-request": "Bạn đã đóng cửa sổ Google.", "auth/popup-blocked": "Trình duyệt đang chặn cửa sổ mới. Hãy cho phép rồi thử lại.",
  "auth/invalid-credential": "Mật khẩu hiện tại chưa đúng.", "auth/wrong-password": "Mật khẩu hiện tại chưa đúng.", "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự.", "auth/requires-recent-login": "Hãy đăng xuất, đăng nhập lại rồi làm bước này.", "auth/operation-not-allowed": "Đăng nhập bằng mã chưa được bật cho trang này.", "auth/too-many-requests": "Bạn đã thử nhiều lần quá. Đợi vài phút nhé.", "auth/network-request-failed": "Mạng đang yếu. Hãy thử lại." };
const loiTu = e => { console.error(e); return LOI[e && e.code] || "Chưa thực hiện được. Hãy thử lại." + (e && e.code ? " Mã lỗi: " + String(e.code).replace("auth/", "") : ""); };
B.lienKetGoogle = async () => { try { const A = F().A; await A.linkWithPopup(F().auth.currentUser, new A.GoogleAuthProvider()); S.user = F().auth.currentUser; return ""; } catch (e) { return loiTu(e); } };
/* đổi mật khẩu, hoặc đặt mật khẩu lần đầu cho tài khoản Google đã nhận mã */
function matKhau(doi) {
  const cu = doi ? B.oMatKhau({ placeholder: "Mật khẩu hiện tại", "aria-label": "Mật khẩu hiện tại", autocomplete: "current-password" }) : null, moi = B.oMatKhau({ placeholder: "Mật khẩu mới, từ 6 ký tự", "aria-label": "Mật khẩu mới", autocomplete: "new-password" }), lai = B.oMatKhau({ placeholder: "Gõ lại mật khẩu mới", "aria-label": "Gõ lại mật khẩu mới", autocomplete: "new-password" });
  const m1 = h("p", { class: "msg", role: "alert" }), nut = h("button", { class: "n3 xanh", type: "submit", text: doi ? "Đổi mật khẩu" : "Đặt mật khẩu" });
  const f = h("form", { class: "stack", novalidate: true, onsubmit: async e => {
    e.preventDefault(); const p = moi.i.value; if (p.length < 6) return msg(m1, LOI["auth/weak-password"], "err"); if (p !== lai.i.value) return msg(m1, "Hai lần gõ mật khẩu chưa giống nhau.", "err");
    nut.disabled = true; const A = F().A, u = F().auth.currentUser;
    try {
      if (doi) { await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, cu.i.value)); await A.updatePassword(u, p); }
      else { await A.linkWithCredential(u, A.EmailAuthProvider.credential(B.thuTuMa(S.profile.ma), p)); await u.getIdToken(true); await F().updateDoc(F().doc(F().db, "users", S.uid), { cach: "ma" }).catch(() => {}); S.user = F().auth.currentUser; }
      md.close(); toast(doi ? "Đã đổi mật khẩu." : "Từ giờ bạn đăng nhập được bằng mã " + S.profile.ma + "."); B.renderMe(); B.rerender();
    } catch (er) { msg(m1, loiTu(er), "err"); nut.disabled = false; }
  } }, cu, moi, lai, m1, nut);
  const md = B.modal(doi ? "Đổi mật khẩu" : "Đặt mật khẩu cho mã " + S.profile.ma, f);
}
/* gom nhật ký, khoảnh khắc, cảm xúc, chuỗi ngày của các bản trước thành một tệp HTML đọc được ngay, ảnh nằm luôn trong tệp */
async function taiDuLieuCu() {
  const doc = async k => { if (cloud()) { const d = await F().getDoc(F().doc(F().db, "users", S.uid, "rieng", k)); return d.exists() ? d.data() : {}; } try { return JSON.parse(localStorage.getItem("sbm2-" + k)) || {}; } catch (e) { return {}; } };
  const [nk, cx, al] = await Promise.all([doc("nhatky"), doc("camxuc"), doc("album")]), anh = Array.isArray(al.anh) ? al.anh.filter(x => x && B.fid(x.tep)) : [], ngay = (B.data.nc && B.data.nc.ngay) || {}, bai = Array.isArray(nk.bai) ? nk.bai : [], gc = Array.isArray(cx.ghiChu) ? cx.ghiChu : [], ks = Object.keys(ngay).filter(isKey).sort();
  if (!bai.length && !gc.length && !ks.length && !anh.length) return 0;
  const CX = { vui: "Rất vui", on: "Ổn", thuong: "Bình thường", lo: "Lo lắng", buon: "Buồn, mệt" }, w = h("main", null, h("h1", { text: "Những trang cũ của " + (B.data.hoSo.ten || "bạn") })), khi = x => (isKey(x.ngay) ? dmy(x.ngay) : "") + (x.gio ? " · " + str(x.gio, 5) : "");
  if (bai.length) w.append(h("h2", { text: "Nhật ký" }));
  for (const b of bai) {
    const a = h("article", null, h("small", { text: khi(b) }), h("h3", { text: str(b.tieuDe, 120) }), h("p", { text: str(b.noiDung, 4000) })); if (b.yt) a.append(h("p", { text: str(b.yt, 200) }));
    for (const t of (Array.isArray(b.tep) ? b.tep : [])) { let u = ""; try { if (/^image\//.test(t.loai || "")) { const bl = await B.files.blob(t.id); if (bl) u = await B.dataUrl(bl); } } catch (e) {} a.append(u ? h("img", { src: u, alt: str(t.ten, 120) }) : h("p", null, h("small", { text: "Tệp đính kèm: " + str(t.ten, 120) }))); }
    w.append(a);
  }
  if (anh.length) { w.append(h("h2", { text: "Khoảnh khắc" }));
    for (const x of anh) { let u = ""; try { const bl = await B.files.blob(x.tep); if (bl) u = await B.dataUrl(bl); } catch (e) {} w.append(h("article", null, h("small", { text: khi(x) }), x.ghiChu ? h("p", { text: str(x.ghiChu, 80) }) : null, u ? h("img", { src: u, alt: str(x.ghiChu, 80) || "Ảnh đã lưu" }) : h("p", null, h("small", { text: "Không đọc được ảnh này." })))); } }
  if (gc.length) { w.append(h("h2", { text: "Cảm xúc" })); for (const g of gc) w.append(h("article", null, h("small", { text: khi(g) }), h("h3", { text: CX[g.camXuc] || "" }), h("p", { text: str(g.noiDung, 280) }))); }
  if (ks.length) w.append(h("h2", { text: "Chuỗi ngày" }), h("p", { text: "Phần trăm việc học có dùng trí tuệ nhân tạo mà bạn đã ghi:" }), h("ul", null, ...ks.map(k => { const v = ngay[k], n = typeof v === "number" ? v : v && (v.ttnt != null ? v.ttnt : v.pt); return h("li", { text: dmy(k) + (n != null ? ": " + n + "%" : "") }); })));
  B.saveFile("so-biet-minh-nhung-trang-cu.html", '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Những trang cũ</title><style>body{font:17px/1.6 system-ui,sans-serif;max-width:720px;margin:40px auto;padding:0 20px;color:#1a2636;background:#fffaf0}article{padding:14px 0;border-bottom:1px solid #ddd}p{white-space:pre-wrap}img{max-width:100%;border-radius:12px}small{color:#5b6472}h3{margin:4px 0}</style>' + w.outerHTML + "</html>", "text/html;charset=utf-8");
  return bai.length + anh.length + gc.length + ks.length;
}

/* ================= QUẢN TRỊ ================= */
const SCHEMA = {
  tuLieu: { ten: "Tư liệu “Dùng quá mức thì sao?”", tit: x => x.tieuDe, f: [["loai", "Loại", "select", [["video", "Video"], ["nghiencuu", "Nghiên cứu"], ["bao", "Báo chí"]]], ["tieuDe", "Tiêu đề"], ["nguon", "Nguồn"], ["y", "Tóm tắt", "area"], ["tie", "Liên hệ với đề tài (không bắt buộc)"], ["url", "Đường dẫn (https://…)"]] },
  danChung: { ten: "Văn học · Dẫn chứng", tit: x => x.tieuDe, f: [["chuDe", "Chủ đề"], ["tieuDe", "Tiêu đề"], ["noiDung", "Nội dung", "area"], ["dung", "Cách dùng"], ["hinh", "Hình minh hoạ", "select", [["", "Không có hình"], ...Object.keys(ND.hinh).map(k => [k, k])]]] },
  trichDan: { ten: "Văn học · Trích dẫn", tit: x => x.cau, f: [["loai", "Nhóm (để trống: nghị luận xã hội; vh: lí luận văn học)"], ["chuDe", "Chủ đề"], ["cau", "Câu trích dẫn", "area"], ["tacGia", "Tác giả"], ["xuatXu", "Xuất xứ"]] },
  baiBao: { ten: "Văn học · Bài báo", tit: x => x.tieuDe, f: [["tieuDe", "Tiêu đề"], ["nguon", "Nguồn"], ["y", "Tóm tắt", "area"], ["url", "Đường dẫn (https://…)"]] },
  nghienCuu: { ten: "Văn học · Nghiên cứu", tit: x => x.tieuDe, f: [["truong", "Trường"], ["chuDe", "Nhóm", "select", [["Liên quan đến đề tài", "Liên quan đến đề tài"], ["Văn học", "Văn học"], ["", "Khác"]]], ["tieuDe", "Tiêu đề"], ["tacGia", "Tác giả"], ["xuatBan", "Nơi xuất bản"], ["y", "Tóm tắt", "area"], ["url", "Đường dẫn (https://…)"]] }
};
const AD = { tab: "tong", key: "tuLieu", draft: null };
function admShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  if (!S.isAdmin) { w.append(head("Quản trị", "Bạn không có quyền truy cập trang này.", "Trang quản trị chỉ mở cho tài khoản Google của nhà phát hành. Hãy đăng nhập đúng tài khoản.")); if (!S.user) w.append(B.gate("Đăng nhập quản trị", "Đăng nhập bằng tài khoản Google của nhà phát hành để chỉnh sửa nội dung trang.")); return; }
  w.append(head("Quản trị", "Chỉnh sửa và kiểm duyệt nội dung.", "Thay đổi được lưu lên máy chủ và áp dụng cho mọi người dùng ngay khi họ tải lại trang."));
  const seg = h("div", { class: "chips xu-tabs", role: "tablist", style: "margin-bottom:22px" });
  for (const [k, t] of [["tong", "Tổng quan"], ["noidung", "Nội dung"], ["gopy", "Ý tưởng"], ["ma", "Mã học sinh"], ["vaitro", "Vai trò"], ["xu", "Xu và thưởng"], ["sogiay", "Sổ giấy"], ["solieu", "Số liệu"], ["kiemduyet", "Kiểm duyệt"]]) seg.append(h("button", { type: "button", role: "tab", class: AD.tab === k ? "on" : "", "aria-selected": String(AD.tab === k), text: t, onclick: () => { AD.tab = k; admShow(root); } }));
  w.append(seg);
  const box = h("div", { class: "stack" }); w.append(box);
  ({ tong: admTong, noidung: admNoiDung, gopy: admGopY, ma: admMa, vaitro: B.XU.admVaiTro, xu: B.XU.admXu, sogiay: B.XU.admSoGiay, solieu: B.XU.admSoLieu, kiemduyet: admKD })[AD.tab](box, root);
}
async function count(col) { const f = F(); try { if (f.getCountFromServer) return (await f.getCountFromServer(f.collection(f.db, col))).data().count; return (await f.getDocs(f.collection(f.db, col))).size; } catch (e) { return "–"; } }
async function admTong(box) {
  const tiles = h("div", { class: "tiles4" }); box.append(tiles);
  const items = [["users", "Tài khoản"], ["nghienCuu", "Bạn có dữ liệu nghiên cứu"], ["baiDang", "Bài viết"], ["baoCao", "Báo cáo chờ xử lý"], ["gopY", "Ý tưởng văn học đã gửi"]];
  for (const [c, t] of items) { const v = h("span", { class: "v", text: "…" }); tiles.append(h("div", { class: "tile lift" }, h("span", { class: "t", text: t }), v)); count(c).then(n => { v.textContent = String(n); }); }
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Việc nên làm" }), h("ul", { class: "hist" }, h("li", null, h("span", { text: "Phát mã học sinh cho các bạn tham gia" }), h("a", { href: "javascript:void 0", text: "Mở", onclick: () => { AD.tab = "ma"; B.rerender(); } })), h("li", null, h("span", { text: "Xem báo cáo vi phạm" }), h("a", { href: "javascript:void 0", text: "Mở", onclick: () => { AD.tab = "kiemduyet"; B.rerender(); } })), h("li", null, h("span", { text: "Cập nhật thông báo chung, tư liệu, văn học" }), h("a", { href: "javascript:void 0", text: "Mở", onclick: () => { AD.tab = "noidung"; B.rerender(); } })))));
  admNguon(box);
}
/* số đếm câu "biết tới sổ qua đâu": chỉ có tổng, không có tên */
async function admNguon(box) {
  const f = F(), ds = B.NGUON || [], o = h("div", { class: "adm-nguon" }, h("p", { class: "hint", text: "Đang tải…" })); box.append(h("div", { class: "card stack" }, h("h3", { text: "Mọi người biết tới sổ qua đâu" }), o));
  let d; try { const sn = await f.getDoc(f.doc(f.db, "thongKe", "nguonBiet")); d = sn.exists() ? sn.data() : {}; } catch (e) { return o.replaceChildren(h("p", { class: "hint", text: "Chưa đọc được. Hãy dán lại quy tắc Firestore bản mới rồi tải lại trang." })); }
  const so = k => int(d[k], 0, 1e9, 0), tong = ds.reduce((a, [k]) => a + so(k), 0);
  if (!tong) return o.replaceChildren(h("p", { class: "hint", text: "Chưa có câu trả lời nào." }));
  const mx = Math.max(...ds.map(([k]) => so(k)));
  o.replaceChildren(h("table", null, h("tbody", null, ...ds.slice().sort((a, b) => so(b[0]) - so(a[0])).map(([k, t]) => h("tr", null, h("th", { scope: "row", text: t }), h("td", { class: "cot", "aria-hidden": "true" }, h("i", { style: "width:" + Math.max(so(k) ? 1.5 : 0, 100 * so(k) / mx) + "%" })), h("td", { text: so(k) + " người" }), h("td", { text: Math.round(100 * so(k) / tong) + "%" }))))),
    h("p", { class: "hint", text: tong + " tài khoản đã trả lời. Mỗi tài khoản đếm một lần, không lưu tên. Tài khoản khách không được đếm." }));
}
function admNoiDung(box, root) {
  const f = F();
  const tb = h("textarea", { rows: 2, maxlength: 300, placeholder: "Ví dụ: Tuần này nhóm nghiên cứu phát phiếu khảo sát lần 2." }); tb.value = (S.cfg && S.cfg.thongBao) || "";
  const m1 = h("p", { class: "msg" });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Thông báo chung (dải chữ dưới thanh điều hướng)" }), tb, h("div", { class: "chips", style: "gap:10px" }, h("button", { class: "btn sm", type: "button", text: "Lưu thông báo", onclick: async () => { try { await f.setDoc(f.doc(f.db, "cauHinh", "chung"), { thongBao: tb.value.trim().slice(0, 300) }, { merge: true }); await B.loadCms(); msg(m1, "Đã lưu.", "ok"); } catch (e) { msg(m1, "Chưa lưu được.", "err"); } } })), m1));
  const tc = B.content("trangChu"), d1 = h("input", { type: "text", maxlength: 60, value: tc.dong1 }), d2 = h("input", { type: "text", maxlength: 80, value: tc.dong2 }), mt = h("textarea", { rows: 3, maxlength: 300 }); mt.value = tc.moTa;
  const m2 = h("p", { class: "msg" });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Tiêu đề trang chủ" }), h("div", { class: "row r2" }, h("label", null, "Dòng 1", d1), h("label", null, "Dòng 2 (chữ màu)", d2)), h("label", null, "Mô tả", mt),
    h("div", { class: "chips", style: "gap:10px" }, h("button", { class: "btn sm", type: "button", text: "Lưu tiêu đề", onclick: async () => { try { await f.setDoc(f.doc(f.db, "noiDung", "trangChu"), { obj: { dong1: d1.value.trim(), dong2: d2.value.trim(), moTa: mt.value.trim() }, capNhat: Date.now() }); await B.loadCms(); msg(m2, "Đã lưu.", "ok"); } catch (e) { msg(m2, "Chưa lưu được.", "err"); } } }), armed("Khôi phục mặc định", "Khôi phục", async () => { await f.deleteDoc(f.doc(f.db, "noiDung", "trangChu")).catch(() => {}); await B.loadCms(); B.rerender(); })), m2));
  const sel = h("select", null, ...Object.entries(SCHEMA).map(([k, v]) => h("option", { value: k, text: v.ten, selected: AD.key === k ? true : null })));
  sel.onchange = () => { AD.key = sel.value; AD.draft = null; admShow(root); };
  const sc = SCHEMA[AD.key];
  if (!AD.draft) AD.draft = JSON.parse(JSON.stringify(B.content(AD.key))).map(x => Object.assign({ id: x.id || newId() }, x));
  const list = h("div", { class: "adm-list" }), m3 = h("p", { class: "msg" });
  const draw = () => {
    list.replaceChildren();
    AD.draft.forEach((x, i) => list.append(h("div", { class: "adm-item" }, h("div", null, h("b", { text: (sc.tit(x) || "(chưa có tiêu đề)").slice(0, 120) }), h("small", { text: x.url || x.tacGia || x.nguon || x.chuDe || "" })),
      h("div", { class: "chips" }, h("button", { type: "button", text: "↑", "aria-label": "Lên", disabled: i ? null : true, onclick: () => { [AD.draft[i - 1], AD.draft[i]] = [AD.draft[i], AD.draft[i - 1]]; draw(); } }), h("button", { type: "button", text: "Sửa", onclick: () => editItem(x, draw) }), h("button", { type: "button", text: "Xoá", onclick: () => { AD.draft.splice(i, 1); draw(); } })))));
  };
  draw();
  box.append(h("div", { class: "card stack" }, h("div", { class: "card-head", style: "margin:0" }, h("h3", { text: "Danh sách nội dung" }), sel), h("p", { class: "hint", text: "Sửa trong bản nháp bên dưới rồi bấm “Lưu lên máy chủ”. Mỗi mục có đường dẫn phải bắt đầu bằng https://." }), list,
    h("div", { class: "chips", style: "gap:10px" }, h("button", { class: "btn-soft", type: "button", text: "Thêm mục", onclick: () => { const x = { id: newId() }; editItem(x, () => { AD.draft.unshift(x); draw(); }); } }),
      h("button", { class: "btn sm", type: "button", text: "Lưu lên máy chủ", onclick: async () => { try { await f.setDoc(f.doc(f.db, "noiDung", AD.key), { ds: AD.draft, capNhat: Date.now() }); await B.loadCms(); msg(m3, "Đã lưu " + AD.draft.length + " mục.", "ok"); } catch (e) { msg(m3, "Chưa lưu được. Có thể dữ liệu quá lớn.", "err"); } } }),
      armed("Khôi phục mặc định", "Khôi phục mặc định", async () => { await f.deleteDoc(f.doc(f.db, "noiDung", AD.key)).catch(() => {}); await B.loadCms(); AD.draft = null; admShow(root); }, "btn-soft")), m3));
}
function editItem(x, done) {
  const sc = SCHEMA[AD.key], inputs = {};
  const form = h("form", { novalidate: true });
  for (const [k, t, type, opts] of sc.f) {
    let el; const val = k === "nhan0" ? (x.nhan || [])[0] : k === "nhan1" ? (x.nhan || [])[1] : x[k];
    if (type === "area") { el = h("textarea", { rows: 4, maxlength: 2000 }); el.value = val || ""; }
    else if (type === "select") { el = h("select", null, ...opts.map(([v, tt]) => h("option", { value: v, text: tt, selected: (val || "") === v ? true : null }))); }
    else el = h("input", { type: "text", maxlength: 400, value: val || "" });
    inputs[k] = el; form.append(h("label", null, t, el));
  }
  const m = h("p", { class: "msg" });
  form.append(h("button", { class: "btn", type: "submit", text: "Xong" }), m);
  const md = B.modal("Sửa mục", form, { wide: true });
  form.onsubmit = e => {
    e.preventDefault();
    if (inputs.url && inputs.url.value.trim() && !/^https:\/\//.test(inputs.url.value.trim())) return msg(m, "Đường dẫn phải bắt đầu bằng https://", "err");
    for (const k in inputs) { if (k === "nhan0" || k === "nhan1") continue; x[k] = inputs[k].value.trim(); }
    if (inputs.nhan0) x.nhan = [inputs.nhan0.value.trim(), inputs.nhan1.value.trim()];
    md.close(); done();
  };
}
async function admMa(box) {
  const f = F(), RX = /^[A-Z0-9_-]{2,20}$/, norm = v => String(v || "").trim().toUpperCase().replace(/\s+/g, "");
  /* Trạng thái danh sách: hl = mã do nhóm phát (maHopLe), hs = mã đã có người nhận (maHocSinh). */
  const L = { hl: new Map(), hs: new Map(), q: "", loc: "all", chon: false, sel: new Set() };
  const req = h("input", { type: "checkbox", class: "switch", role: "switch", checked: S.cfg && S.cfg.batBuocMa ? true : null });
  req.onchange = async () => { try { await f.setDoc(f.doc(f.db, "cauHinh", "chung"), { batBuocMa: req.checked }, { merge: true }); await B.loadCms(); toast(req.checked ? "Từ giờ chỉ nhận được mã có trong danh sách." : "Học sinh có thể tự đặt mã."); } catch (e) { toast("Chưa lưu được."); } };
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Quy định nhận mã" }), h("label", { class: "toggle" }, "Chỉ cho phép nhận mã có trong danh sách do nhóm nghiên cứu phát hành", req)));

  /* ---- Thêm mã ---- */
  const one = h("input", { type: "text", maxlength: 20, placeholder: "Ví dụ HS41", autocomplete: "off" }), oneLop = h("input", { type: "text", maxlength: 20, placeholder: "Không bắt buộc" });
  const pre = h("input", { type: "text", maxlength: 10, value: "HS", placeholder: "Tiền tố" }), from = h("input", { type: "number", min: 1, value: 1 }), to = h("input", { type: "number", min: 1, value: 40 }), lop = h("input", { type: "text", maxlength: 20, placeholder: "Lớp (không bắt buộc)" });
  const bulk = h("textarea", { rows: 5, placeholder: "Hoặc dán danh sách, mỗi dòng: MÃ, LỚP\nHS001, 11 Toán\nHS002, 11 Lí" }), m = h("p", { class: "msg" }), m1 = h("p", { class: "msg" });
  const save = async (rows, out) => {
    const seen = new Set(); rows = rows.filter(([ma]) => RX.test(ma) && !seen.has(ma) && seen.add(ma));
    if (!rows.length) return msg(out, "Chưa có mã hợp lệ. Mã gồm chữ không dấu, số, dấu gạch; từ 2 đến 20 ký tự.", "err");
    const moi = rows.filter(([ma]) => !L.hl.has(ma)), bo = rows.length - moi.length;
    if (!moi.length) return msg(out, rows.length === 1 ? "Mã " + rows[0][0] + " đã có trong danh sách." : "Các mã này đều đã có trong danh sách.", "err");
    try {
      for (let i = 0; i < moi.length; i += 400) { const b = f.writeBatch(f.db); moi.slice(i, i + 400).forEach(([ma, l]) => b.set(f.doc(f.db, "maHopLe", ma), { lop: l || "", at: Date.now() })); await b.commit(); }
      msg(out, (moi.length === 1 ? "Đã thêm mã " + moi[0][0] + "." : "Đã thêm " + moi.length + " mã.") + (bo ? " Bỏ qua " + bo + " mã đã có." : ""), "ok"); await load();
      return true;
    } catch (e) { msg(out, "Chưa lưu được mã.", "err"); }
  };
  /* ---- Mã tham gia ngẫu nhiên 6 ký tự: chỉ lưu mã, khối và mã lớp ---- */
  const LOPS = B.XU.LOPS, gKhoi = h("select", null, ...B.XU.KHOI.map(k => h("option", { value: k, text: "Khối " + k }))), gLop = h("select", null, ...LOPS.map(l => h("option", { value: l, text: l })));
  const gSo = h("input", { type: "number", min: 1, max: 60, value: 40 }), gm = h("p", { class: "msg" }), gOut = h("div", { class: "stack" });
  const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const taoMa = n => { const out = new Set(), u = new Uint32Array(6); let guard = 0; while (out.size < n && guard++ < n * 50) { crypto.getRandomValues(u); const ma = [...u].map(x => ABC[x % ABC.length]).join(""); if (!L.hl.has(ma) && !L.hs.has(ma)) out.add(ma); } return [...out]; };
  const gBtn = h("button", { class: "btn sm", type: "button", text: "Tạo mã", onclick: async () => {
    const n = B.int(+gSo.value, 1, 60, 40), ds = taoMa(n), khoi = +gKhoi.value, lop = gLop.value;
    try {
      const b = f.writeBatch(f.db); ds.forEach(ma => b.set(f.doc(f.db, "maHopLe", ma), { lop, khoi, at: Date.now() })); await b.commit();
      msg(gm, "Đã tạo " + ds.length + " mã cho lớp " + lop + " (khối " + khoi + ").", "ok");
      const tsv = ds.map(ma => ma + "\t" + khoi + "\t" + lop).join("\n");
      gOut.replaceChildren(h("textarea", { rows: 6, readonly: true, text: "Mã\tKhối\tLớp\n" + tsv }),
        h("button", { class: "btn-soft sm", type: "button", style: "align-self:flex-start", text: "Tải danh sách để giáo viên chủ nhiệm ghi họ tên (CSV)", onclick: () => B.saveFile("ma-tham-gia-" + lop + ".csv", "\ufeffma,khoi,lop,ho_ten_giao_vien_tu_dien\r\n" + ds.map(ma => ma + "," + khoi + "," + lop + ",").join("\r\n"), "text/csv;charset=utf-8") }));
      await load();
    } catch (e) { msg(gm, "Chưa tạo được mã.", "err"); }
  } });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Tạo mã tham gia ngẫu nhiên" }), h("p", { class: "hint", text: "Mỗi mã gồm 6 ký tự ngẫu nhiên (bỏ các ký tự dễ nhầm như O, 0, I, 1). Trang chỉ lưu mã, khối và mã lớp. Bảng nối mã với họ tên do giáo viên chủ nhiệm lớp đó giữ ngoài trang; nhóm nghiên cứu không giữ bảng này. Chỉ mã có khối và mã lớp L01–L24 mới dự đoán điểm được." }),
    h("div", { class: "row3" }, h("label", null, "Khối", gKhoi), h("label", null, "Mã lớp", gLop), h("label", null, "Số mã", gSo)), gBtn, gm, gOut));

  const oneForm = h("form", { class: "code-add", novalidate: true }, h("label", null, "Mã mới", one), h("label", null, "Lớp", oneLop), h("button", { class: "btn sm", type: "submit", text: "Thêm mã" }));
  oneForm.onsubmit = async e => { e.preventDefault(); if (await save([[norm(one.value), oneLop.value.trim()]], m1)) { one.value = ""; one.focus(); } };
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Thêm một mã" }), h("p", { class: "hint", text: "Dùng khi cần một mã theo ý bạn. Để học sinh dự đoán điểm được, hãy bấm vào mã trong danh sách bên dưới và gắn khối, mã lớp L01–L24." }), oneForm, m1));
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Phát nhiều mã" }), h("div", { class: "row3" }, h("label", null, "Tiền tố", pre), h("label", null, "Từ số", from), h("label", null, "Đến số", to)), h("label", null, "Lớp", lop),
    h("button", { class: "btn sm", type: "button", style: "align-self:flex-start", text: "Tạo dãy mã", onclick: () => { const a = +from.value, z = +to.value, w = String(z).length; if (!(a >= 1 && z >= a && z - a < 1000)) return msg(m, "Khoảng số không hợp lệ (tối đa 1000 mã mỗi lần).", "err"); const rows = []; for (let i = a; i <= z; i++) rows.push([(pre.value.trim().toUpperCase() + String(i).padStart(Math.max(2, w), "0")).replace(/[^A-Z0-9_-]/g, ""), lop.value.trim()]); save(rows, m); } }),
    bulk, h("button", { class: "btn-soft", type: "button", style: "align-self:flex-start", text: "Thêm từ danh sách", onclick: () => { const rows = bulk.value.split(/\r?\n/).map(l => l.split(/[,;\t]/).map(x => x.trim())).filter(r => r[0]).map(r => [norm(r[0]), r[1] || ""]); save(rows, m).then(ok => { if (ok) bulk.value = ""; }); } }), m));

  /* ---- Danh sách mã ---- */
  const grid = h("div", { class: "codegrid", role: "list" }), sum = h("span", { class: "hint" }), lm = h("p", { class: "msg" });
  const q = h("input", { type: "search", placeholder: "Tìm mã hoặc lớp", "aria-label": "Tìm mã hoặc lớp", oninput: () => { L.q = norm(q.value); draw(); } });
  const locs = h("div", { class: "chips", role: "group", "aria-label": "Lọc mã" });
  const LOC = [["all", "Tất cả"], ["chua", "Chưa nhận"], ["da", "Đã nhận"]];
  const pickBtn = h("button", { class: "btn-soft sm", type: "button", text: "Chọn nhiều", onclick: () => { L.chon = !L.chon; L.sel.clear(); draw(); } });
  const bar = h("div", { class: "codebar", hidden: true });
  box.append(h("div", { class: "card stack" }, h("div", { class: "card-head", style: "margin:0" }, h("h3", { text: "Danh sách mã" }), sum),
    h("div", { class: "codetools" }, q, locs, pickBtn), h("p", { class: "hint", text: "Bấm vào một mã để xem ai đã nhận, sửa lớp, thu hồi hoặc xoá. Mã màu xanh là mã đã có học sinh nhận; mã viền đứt là mã học sinh tự đặt." }), bar, grid, lm));
  const all = () => [...new Set([...L.hl.keys(), ...L.hs.keys()])].sort((x, y) => x.localeCompare(y, "vi", { numeric: true }));
  const shown = () => all().filter(ma => { const u = L.hs.has(ma); if (L.loc === "chua" && u) return false; if (L.loc === "da" && !u) return false; if (!L.q) return true; const lp = norm((L.hl.get(ma) || {}).lop); return ma.includes(L.q) || lp.includes(L.q); });
  function draw() {
    const ds = all(), n = ds.filter(ma => L.hs.has(ma)).length;
    sum.textContent = ds.length + " mã · " + n + " đã nhận";
    locs.replaceChildren(...LOC.map(([k, t]) => h("button", { type: "button", class: L.loc === k ? "on" : "", "aria-pressed": String(L.loc === k), onclick: () => { L.loc = k; draw(); } }, t, h("small", { text: String(k === "all" ? ds.length : k === "da" ? n : ds.length - n) }))));
    pickBtn.textContent = L.chon ? "Xong" : "Chọn nhiều"; pickBtn.classList.toggle("on", L.chon);
    const list = shown();
    grid.replaceChildren(...list.map(ma => {
      const used = L.hs.has(ma), self = !L.hl.has(ma), sel = L.sel.has(ma), lp = (L.hl.get(ma) || {}).lop;
      return h("button", { type: "button", role: "listitem", class: [used ? "used" : "", self ? "self" : "", sel ? "sel" : ""].join(" ").trim(), "aria-pressed": L.chon ? String(sel) : null,
        title: (used ? "Đã có người nhận" : "Chưa nhận") + (self ? " · học sinh tự đặt" : "") + (lp ? " · " + lp : ""),
        onclick: () => { if (L.chon) { sel ? L.sel.delete(ma) : L.sel.add(ma); draw(); } else detail(ma); } }, ma);
    }));
    if (!ds.length) grid.append(h("p", { class: "hint", text: "Chưa có mã nào. Hãy thêm mã ở trên." }));
    else if (!list.length) grid.append(h("p", { class: "hint", text: "Không có mã nào khớp." }));
    bar.hidden = !L.chon;
    if (L.chon) {
      const k = L.sel.size, ku = [...L.sel].filter(ma => L.hs.has(ma)).length;
      bar.replaceChildren(h("span", { class: "hint", text: k ? "Đã chọn " + k + " mã" + (ku ? " (" + ku + " mã đã có người nhận)" : "") : "Bấm vào các mã cần xoá." }),
        h("button", { class: "btn-link", type: "button", text: "Chọn tất cả mã đang hiện", onclick: () => { shown().forEach(ma => L.sel.add(ma)); draw(); } }),
        k ? h("button", { class: "btn-link", type: "button", text: "Bỏ chọn", onclick: () => { L.sel.clear(); draw(); } }) : null,
        k ? armed("Xoá " + k + " mã", "Xoá các mã đã chọn", () => remove([...L.sel], lm), "btn-soft sm danger") : null);
    }
  }
  async function load() {
    try {
      const [a, b] = await Promise.all([f.getDocs(f.collection(f.db, "maHopLe")), f.getDocs(f.collection(f.db, "maHocSinh"))]);
      L.hl = new Map(a.docs.map(d => [d.id, d.data()])); L.hs = new Map(b.docs.map(d => [d.id, d.data()]));
      for (const ma of [...L.sel]) if (!L.hl.has(ma) && !L.hs.has(ma)) L.sel.delete(ma);
      draw();
    } catch (e) { grid.replaceChildren(h("span", { text: "Chưa tải được danh sách." })); }
  }
  /* Thu hồi: gỡ mã khỏi học sinh đang giữ (xoá maHocSinh và làm trống users.ma). Xoá: thu hồi rồi xoá khỏi danh sách phát. */
  async function ops(mas, xoa) {
    const uids = [...new Set(mas.map(ma => L.hs.get(ma)).filter(Boolean).map(x => x.uid).filter(Boolean))];
    const us = new Map(await Promise.all(uids.map(async u => { try { const d = await f.getDoc(f.doc(f.db, "users", u)); return [u, d.exists() ? d.data() : null]; } catch (e) { return [u, null]; } })));
    const out = [];
    for (const ma of mas) {
      const hs = L.hs.get(ma);
      if (hs) { out.push(b => b.delete(f.doc(f.db, "maHocSinh", ma))); const u = us.get(hs.uid); if (u && u.ma === ma) out.push(b => b.update(f.doc(f.db, "users", hs.uid), { ma: "" })); }
      if (xoa && L.hl.has(ma)) out.push(b => b.delete(f.doc(f.db, "maHopLe", ma)));
    }
    for (let i = 0; i < out.length; i += 450) { const b = f.writeBatch(f.db); out.slice(i, i + 450).forEach(fn => fn(b)); await b.commit(); }
  }
  async function remove(mas, out, md) {
    try { await ops(mas, true); L.sel.clear(); L.chon = false; if (md) md.close(); msg(out, mas.length === 1 ? "Đã xoá mã " + mas[0] + "." : "Đã xoá " + mas.length + " mã.", "ok"); toast(mas.length === 1 ? "Đã xoá mã " + mas[0] + "." : "Đã xoá " + mas.length + " mã."); await load(); }
    catch (e) { msg(out, "Chưa xoá được. Hãy thử lại.", "err"); }
  }
  function detail(ma) {
    const hl = L.hl.get(ma), hs = L.hs.get(ma), dm = h("p", { class: "msg" }), body = h("div", { class: "stack code-detail" });
    body.append(h("div", { class: "code-big", text: ma }));
    if (hs && hs.uid) {
      const who = h("div", { class: "person", style: "border:0;padding:0" }, B.avatarOf(hs.uid, "md"), h("div", null, B.nameEl(hs.uid), h("small", { text: "Đã nhận mã" + (hs.at ? " " + B.ago(hs.at) : "") })));
      who.querySelector("b").style.cursor = "pointer"; who.querySelector("b").onclick = () => { md.close(); B.go("ho-so-" + hs.uid); };
      body.append(who);
    } else body.append(h("p", { class: "hint", text: "Chưa có học sinh nào nhận mã này." }));
    if (hl) {
      const lops = B.XU.LOPS.includes(hl.lop) || !hl.lop ? B.XU.LOPS : [hl.lop, ...B.XU.LOPS];
      const li = h("select", { "aria-label": "Mã lớp" }, h("option", { value: "", text: "Chưa gắn lớp" }), ...lops.map(l => h("option", { value: l, text: B.XU.LOPS.includes(l) ? l : l + " (cũ, chưa dự đoán được)", selected: l === hl.lop ? true : null })));
      const kh = h("select", { "aria-label": "Khối" }, h("option", { value: 0, text: "Chưa ghi khối" }), ...B.XU.KHOI.map(k => h("option", { value: k, text: "Khối " + k, selected: k === hl.khoi ? true : null })));
      const lf = h("form", { class: "code-add", novalidate: true }, h("label", null, "Khối", kh), h("label", null, "Mã lớp", li), h("button", { class: "btn-soft sm", type: "submit", text: "Lưu" }));
      lf.onsubmit = async e => { e.preventDefault(); try { await f.updateDoc(f.doc(f.db, "maHopLe", ma), { lop: li.value, khoi: +kh.value }); hl.lop = li.value; hl.khoi = +kh.value; draw(); msg(dm, "Đã lưu khối và lớp. Học sinh cần tải lại trang.", "ok"); } catch (er) { msg(dm, "Chưa lưu được.", "err"); } };
      body.append(lf);
    } else body.append(h("p", { class: "hint", text: "Học sinh tự đặt mã này khi chưa bật quy định chỉ nhận mã trong danh sách, nên mã không có trong danh sách phát." }));
    const acts = h("div", { class: "code-acts" });
    if (hs && hs.uid) B.users.get(hs.uid).then(p => { if (p && p.cach === "ma") { const t = acts.querySelector("[data-th]"); if (t) t.remove(); ghiCh.textContent = "Bạn này đăng nhập bằng chính mã này. Nếu bạn ấy quên mật khẩu và chưa liên kết Google, hãy xoá mã rồi phát một mã mới; sổ cũ của bạn ấy sẽ không mở lại được."; } });
    if (hs) acts.append(armed("Thu hồi mã", "Thu hồi mã " + ma, async () => {
      try { await ops([ma], false); msg(dm, "", ""); md.close(); toast("Đã thu hồi mã " + ma + ". Bạn ấy cần nhận mã mới."); await load(); } catch (e) { msg(dm, "Chưa thu hồi được. Hãy thử lại.", "err"); }
    }, "btn-soft sm")), acts.lastChild.dataset.th = "1";
    acts.append(armed("Xoá mã", "Xoá mã " + ma, () => remove([ma], dm, md), "btn-soft sm danger"));
    const ghiCh = h("p", { class: "hint", text: hs ? "Thu hồi: bạn ấy mất mã này và phải nhận mã khác; mã trở về trạng thái chưa nhận để phát lại. Xoá: thu hồi và bỏ hẳn mã khỏi danh sách. Bạn bè và bài viết của bạn ấy vẫn giữ nguyên." : "Xoá: bỏ mã khỏi danh sách, học sinh sẽ không nhận được mã này nữa." }); body.append(ghiCh, acts, dm);
    const md = B.modal("Mã học sinh", body, { noFocus: true });
  }
  grid.replaceChildren(h("span", { text: "Đang tải…" }));
  load();
}
async function admGopY(box) {
  const f = F(), list = h("div", { class: "adm-list" });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Ý tưởng văn học chờ duyệt" }), h("p", { class: "hint", text: "Đọc kỹ và kiểm tra nguồn trước khi duyệt. Ý tưởng được duyệt sẽ hiện ở mục Văn học → Góp ý tưởng cho mọi người." }), list));
  const LOAI = { dc: "Dẫn chứng", td: "Trích dẫn", y: "Ý tưởng bài viết", khac: "Khác" };
  try {
    const sn = await f.getDocs(f.query(f.collection(f.db, "gopY"), f.where("trangThai", "==", "cho"), f.limit(100)));
    const ds = sn.docs.sort((a, b) => a.data().at - b.data().at);
    if (!ds.length) list.append(h("p", { class: "empty", text: "Không có ý tưởng nào đang chờ." }));
    for (const d of ds) {
      const r = d.data(), item = h("div", { class: "adm-item gop-adm" });
      item.append(h("div", null, h("b", { text: (LOAI[r.loai] || "Khác") + " · " + r.tieuDe }), h("p", { style: "margin:6px 0;white-space:pre-line", text: r.noiDung }), r.nguon ? h("small", { text: "Nguồn: " + r.nguon }) : null, h("small", null, "Người gửi: ", B.nameEl(r.tacGia), " · " + B.ago(r.at))),
        h("div", { class: "chips" }, h("button", { class: "btn sm", type: "button", text: "Duyệt và đăng", onclick: async () => { try { await f.updateDoc(d.ref, { trangThai: "duyet", duyetAt: Date.now() }); B.notify(r.tacGia, { loai: "gopY", noiDung: "đã duyệt ý tưởng “" + String(r.tieuDe).slice(0, 50) + "” của bạn", lienKet: "van-hoc" }); item.remove(); toast("Đã đăng ý tưởng."); } catch (e) { toast("Chưa duyệt được."); } } }),
          armed("Từ chối", "Xoá ý tưởng", async () => { await f.deleteDoc(d.ref).catch(() => {}); item.remove(); })));
      list.append(item);
    }
  } catch (e) { list.append(h("p", { class: "empty", text: "Chưa tải được danh sách ý tưởng." })); }
  const pub = h("div", { class: "adm-list" });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Ý tưởng đang được đăng" }), pub));
  try {
    const sn = await f.getDocs(f.query(f.collection(f.db, "gopY"), f.where("trangThai", "==", "duyet"), f.limit(100)));
    if (!sn.size) pub.append(h("p", { class: "hint", text: "Chưa có ý tưởng nào." }));
    sn.docs.forEach(d => { const r = d.data(); pub.append(h("div", { class: "adm-item" }, h("div", null, h("b", { text: r.tieuDe }), h("small", null, B.nameEl(r.tacGia), " · " + B.ago(r.duyetAt || r.at))), h("div", { class: "chips" }, h("button", { type: "button", text: "Gỡ xuống", onclick: async () => { await f.updateDoc(d.ref, { trangThai: "cho" }).catch(() => {}); admShow(document.querySelector("#v-quan-tri .mount") || document.getElementById("v-quan-tri")); } }), armed("Xoá", "Xoá hẳn", async () => { await f.deleteDoc(d.ref).catch(() => {}); admShow(document.querySelector("#v-quan-tri .mount") || document.getElementById("v-quan-tri")); })))); });
  } catch (e) { pub.append(h("p", { class: "hint", text: "Chưa tải được." })); }
}
async function admKD(box) {
  const f = F(), list = h("div", { class: "adm-list" }), bans = h("div", { class: "adm-list" });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Báo cáo vi phạm" }), h("p", { class: "hint", text: "Tin nhắn riêng được bảo mật nên quản trị viên không đọc được; với báo cáo tin nhắn, hãy liên hệ trực tiếp học sinh và nhà trường." }), list), h("div", { class: "card stack" }, h("h3", { text: "Tài khoản đang bị khoá" }), bans));
  const authorOf = d => d && (d.tacGia || d.tu || d.chu || null);
  try {
    const sn = await f.getDocs(f.query(f.collection(f.db, "baoCao"), f.orderBy("at", "desc"), f.limit(100)));
    if (!sn.size) list.append(h("p", { class: "empty", text: "Không có báo cáo nào. Cộng đồng đang rất văn minh!" }));
    for (const d of sn.docs) {
      const r = d.data(), item = h("div", { class: "adm-item" }), acts = h("div", { class: "chips" });
      item.append(h("div", null, h("b", { text: r.lyDo + (r.ghiChu ? " · " + r.ghiChu : "") }), h("small", { text: "“" + (r.trich || "") + "”" }), h("small", null, "Người báo cáo: ", B.nameEl(r.tu), " · " + B.ago(r.at) + " · " + r.duongDan)), acts);
      const done = () => f.deleteDoc(d.ref).then(() => item.remove()).catch(() => {});
      const path = String(r.duongDan || "");
      if (/^(baiDang|dienDan|dongVien|phongChung)\//.test(path)) {
        acts.append(armed("Xoá nội dung", "Xoá nội dung", async () => { try { await f.deleteDoc(f.doc(f.db, ...path.split("/"))); toast("Đã xoá nội dung."); done(); } catch (e) { toast("Chưa xoá được (có thể đã bị xoá)."); done(); } }));
        acts.append(armed("Khoá người đăng", "Khoá tài khoản", async () => { try { const sn2 = await f.getDoc(f.doc(f.db, ...path.split("/"))); const u = authorOf(sn2.data()); if (!u) return toast("Không tìm thấy người đăng."); await f.setDoc(f.doc(f.db, "biCam", u), { at: Date.now(), lyDo: r.lyDo }); toast("Đã khoá tài khoản."); admKDBans(); } catch (e) { toast("Chưa khoá được."); } }));
      }
      if (/^users\//.test(path)) acts.append(armed("Khoá tài khoản này", "Khoá tài khoản", async () => { await f.setDoc(f.doc(f.db, "biCam", path.split("/")[1]), { at: Date.now(), lyDo: r.lyDo }).catch(() => {}); toast("Đã khoá tài khoản."); admKDBans(); }));
      acts.append(h("button", { type: "button", text: "Bỏ qua", onclick: done }));
      list.append(item);
    }
  } catch (e) { list.append(h("p", { class: "empty", text: "Chưa tải được báo cáo." })); }
  async function admKDBans() {
    bans.replaceChildren();
    try { const sn = await f.getDocs(f.collection(f.db, "biCam")); if (!sn.size) bans.append(h("p", { class: "hint", text: "Không có tài khoản nào bị khoá." })); sn.docs.forEach(d => bans.append(h("div", { class: "adm-item" }, h("div", null, B.nameEl(d.id), h("small", { text: (d.data().lyDo || "") + " · " + B.ago(d.data().at || Date.now()) })), h("button", { class: "btn-soft", type: "button", text: "Mở khoá", onclick: async () => { await f.deleteDoc(d.ref).catch(() => {}); admKDBans(); } })))); }
    catch (e) { bans.append(h("p", { class: "hint", text: "Chưa tải được." })); }
  }
  admKDBans();
}
B.view("quan-tri", { show: admShow });
B.on("auth", () => { if (S.view === "quan-tri") B.rerender(); });
})();
