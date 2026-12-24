/* Cài đặt tài khoản, hồ sơ, giao diện, thông báo, dữ liệu; trang Quản trị. */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, frag, dmy, isKey, newId, msg, toast, armed, str } = B;
const S = B.state;
const F = () => B.fb;
const cloud = () => S.mode === "cloud" && S.uid && B.fb;
const head = (k, t, lede) => h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", text: lede }) : null);

/* ================= CÀI ĐẶT ================= */
function setShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Cài đặt", "Tài khoản và tuỳ chọn của bạn.", null));
  const nav = h("nav", { "aria-label": "Mục cài đặt" }), main = h("div", { class: "stack" });
  const secs = [["s-tk", "Tài khoản"], ["s-hs", "Hồ sơ"], ["s-nn", "Giao diện"], ["s-tb", "Thông báo"], ["s-dl", "Dữ liệu"], ["s-ph", "Phản hồi"]];
  secs.forEach(([id, t]) => nav.append(h("a", { href: "javascript:void 0", text: t, onclick: () => { const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); } })));
  w.append(h("div", { class: "settings" }, nav, main));
  const card = (id, title, ...kids) => h("section", { class: "card stack set-sec", id }, h("h3", { text: title }), ...kids);

  /* tài khoản */
  const acc = card("s-tk", "Tài khoản Google");
  if (S.user) acc.append(h("div", { class: "person", style: "border:0" }, B.avatarEl(S.profile, "md"), h("div", null, h("b", { text: (S.profile && S.profile.ten) || "" }), h("small", { text: (S.user.email || "") + " · Đã liên kết Google" })), h("div", { class: "acts" }, h("button", { class: "btn-soft", type: "button", text: "Đăng xuất", onclick: () => B.signOut() }))),
    h("p", { class: "hint", text: "Dữ liệu của bạn được đồng bộ trên mọi thiết bị đăng nhập cùng tài khoản. " + (S.isAdmin ? "Bạn là quản trị viên của trang." : "") }));
  else if (S.fbReady) acc.append(h("p", { class: "hint", text: "Liên kết tài khoản Google để đồng bộ dữ liệu giữa các thiết bị, kết bạn, nhắn tin và nhận thông báo." }), h("div", null, B.signInButton()));
  else acc.append(h("p", { class: "hint", text: "Trang chưa kết nối máy chủ Firebase nên chưa đăng nhập được. Dữ liệu hiện được lưu trong trình duyệt này. Quản trị viên cần điền cấu hình Firebase theo hướng dẫn cài đặt." }));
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
  [["", "Theo máy"], ["light", "Sáng"], ["dark", "Tối"]].forEach(([k, t]) => theme.append(h("label", null, h("input", { type: "radio", name: "theme", checked: th === k ? true : null, onchange: () => { try { localStorage.setItem("sbm-theme", k); } catch (e) {} if (k) document.documentElement.dataset.theme = k; else delete document.documentElement.dataset.theme; } }), h("span", { text: t }))));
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
  main.append(card("s-tb", "Thông báo trên thiết bị", h("label", { class: "toggle" }, "Hiện thông báo khi có tin nhắn, lời mời kết bạn, bình luận và khi hết giờ học", sw),
    h("p", { class: "hint", text: "Thông báo hiện khi trang đang mở, kể cả khi bạn đang dùng ứng dụng khác. Trên iPhone, hãy mở trang bằng Safari, bấm Chia sẻ → Thêm vào Màn hình chính, rồi mở từ biểu tượng đó để bật thông báo. " + (S.user ? "" : "Đăng nhập bằng Google để nhận thông báo từ bạn bè.") })));

  /* dữ liệu */
  const dataMsg = h("p", { class: "msg" });
  main.append(card("s-dl", "Dữ liệu của bạn",
    h("p", { class: "hint", text: cloud() ? "Dữ liệu đang được đồng bộ với tài khoản Google của bạn." : "Dữ liệu đang được lưu trong trình duyệt này. Xoá dữ liệu trình duyệt sẽ làm mất dữ liệu, hãy xuất tệp sao lưu thường xuyên." }),
    h("div", { class: "chips", style: "gap:10px" },
      h("button", { class: "btn-soft", type: "button", text: "Xuất toàn bộ dữ liệu", onclick: () => B.saveFile("so-biet-minh-sao-luu-" + B.todayKey() + ".json", JSON.stringify({ loai: "so-biet-minh-sao-luu", phienBan: 2, luc: Date.now(), data: B.data }, null, 1), "application/json") }),
      h("label", { class: "btn-soft", style: "position:relative;overflow:hidden;flex-direction:row;color:var(--link);font-size:15px" }, "Khôi phục từ tệp sao lưu", h("input", { type: "file", accept: ".json,application/json", style: "position:absolute;inset:0;opacity:0;cursor:pointer", onchange: async e => {
        const f = e.target.files[0]; e.target.value = ""; if (!f) return;
        try { const d = JSON.parse(await f.text()); if (!d || d.loai !== "so-biet-minh-sao-luu" || !d.data) throw 0; for (const k in d.data) if (k in B.data) { B.data[k] = d.data[k]; await B.save(k); } toast("Đã khôi phục dữ liệu. Trang sẽ tải lại."); setTimeout(() => location.reload(), 1200); }
        catch (er) { msg(dataMsg, "Tệp không đúng định dạng sao lưu của Sổ Biết Mình.", "err"); }
      } })),
      !cloud() ? armed("Xoá dữ liệu trên máy này", "Xoá dữ liệu", () => { try { Object.keys(localStorage).filter(k => k.startsWith("sbm")).forEach(k => localStorage.removeItem(k)); indexedDB.deleteDatabase("so-biet-minh"); } catch (e) {} toast("Đã xoá. Trang sẽ tải lại."); setTimeout(() => location.reload(), 1000); }, "btn-soft") : null), dataMsg));

  main.append(card("s-ph", "Phản hồi và giới thiệu", h("p", { class: "hint", text: "Sổ Biết Mình phiên bản " + ND.phienBan + " · Công cụ hỗ trợ đề tài nghiên cứu khoa học của học sinh THPT Chuyên Lê Quý Đôn – Nam Nha Trang." }), h("div", null, h("button", { class: "btn-soft", type: "button", onclick: B.feedback }, B.icon("mail"), "Gửi phản hồi qua Gmail"))));
}
B.view("cai-dat", { show: setShow });
B.on("auth", () => { if (S.view === "cai-dat") B.rerender(); });

/* ================= QUẢN TRỊ ================= */
const SCHEMA = {
  tuLieu: { ten: "Tư liệu “Dùng quá mức thì sao?”", tit: x => x.tieuDe, f: [["loai", "Loại", "select", [["video", "Video"], ["nghiencuu", "Nghiên cứu"], ["bao", "Báo chí"]]], ["tieuDe", "Tiêu đề"], ["nguon", "Nguồn"], ["y", "Tóm tắt", "area"], ["tie", "Liên hệ với đề tài (không bắt buộc)"], ["url", "Đường dẫn (https://…)"]] },
  camHung: { ten: "Cảm hứng học tập", tit: x => x.ten, f: [["ten", "Tên"], ["the", "Nhóm", "select", [["hien-dai", "Việt Nam hiện đại"], ["lich-su", "Lịch sử"], ["the-gioi", "Thế giới"]]], ["nhan0", "Nhãn trên ảnh"], ["nhan1", "Nhãn dưới ảnh"], ["noiDung", "Câu chuyện", "area"], ["baiHoc", "Bài học"], ["hinh", "Hình minh hoạ có sẵn", "select", [["", "Không dùng (dùng biểu tượng)"], ...Object.keys(ND.hinh).map(k => [k, k])]], ["bieuTuong", "Biểu tượng (khi không có hình)"]] },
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
  for (const [k, t] of [["tong", "Tổng quan"], ["noidung", "Nội dung"], ["gopy", "Ý tưởng"], ["ma", "Mã học sinh"], ["vaitro", "Vai trò"], ["xu", "Xu và thưởng"], ["solieu", "Số liệu"], ["kiemduyet", "Kiểm duyệt"]]) seg.append(h("button", { type: "button", role: "tab", class: AD.tab === k ? "on" : "", "aria-selected": String(AD.tab === k), text: t, onclick: () => { AD.tab = k; admShow(root); } }));
  w.append(seg);
  const box = h("div", { class: "stack" }); w.append(box);
  ({ tong: admTong, noidung: admNoiDung, gopy: admGopY, ma: admMa, vaitro: B.XU.admVaiTro, xu: B.XU.admXu, solieu: B.XU.admSoLieu, kiemduyet: admKD })[AD.tab](box, root);
}
async function count(col) { const f = F(); try { if (f.getCountFromServer) return (await f.getCountFromServer(f.collection(f.db, col))).data().count; return (await f.getDocs(f.collection(f.db, col))).size; } catch (e) { return "–"; } }
async function admTong(box) {
  const tiles = h("div", { class: "tiles4" }); box.append(tiles);
  const items = [["users", "Tài khoản"], ["nghienCuu", "Bạn có dữ liệu nghiên cứu"], ["baiDang", "Bài viết"], ["baoCao", "Báo cáo chờ xử lý"], ["gopY", "Ý tưởng văn học đã gửi"]];
  for (const [c, t] of items) { const v = h("span", { class: "v", text: "…" }); tiles.append(h("div", { class: "tile lift" }, h("span", { class: "t", text: t }), v)); count(c).then(n => { v.textContent = String(n); }); }
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Việc nên làm" }), h("ul", { class: "hist" }, h("li", null, h("span", { text: "Phát mã học sinh cho các bạn tham gia" }), h("a", { href: "javascript:void 0", text: "Mở", onclick: () => { AD.tab = "ma"; B.rerender(); } })), h("li", null, h("span", { text: "Xem báo cáo vi phạm" }), h("a", { href: "javascript:void 0", text: "Mở", onclick: () => { AD.tab = "kiemduyet"; B.rerender(); } })), h("li", null, h("span", { text: "Cập nhật thông báo chung, tư liệu, câu chuyện" }), h("a", { href: "javascript:void 0", text: "Mở", onclick: () => { AD.tab = "noidung"; B.rerender(); } })))));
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
    if (!rows.length) return msg(out, "Chưa có mã hợp lệ. Mã gồm chữ không dấu, số, dấu gạch; từ 2 đến 20 kí tự.", "err");
    const moi = rows.filter(([ma]) => !L.hl.has(ma)), bo = rows.length - moi.length;
    if (!moi.length) return msg(out, rows.length === 1 ? "Mã " + rows[0][0] + " đã có trong danh sách." : "Các mã này đều đã có trong danh sách.", "err");
    try {
      for (let i = 0; i < moi.length; i += 400) { const b = f.writeBatch(f.db); moi.slice(i, i + 400).forEach(([ma, l]) => b.set(f.doc(f.db, "maHopLe", ma), { lop: l || "", at: Date.now() })); await b.commit(); }
      msg(out, (moi.length === 1 ? "Đã thêm mã " + moi[0][0] + "." : "Đã thêm " + moi.length + " mã.") + (bo ? " Bỏ qua " + bo + " mã đã có." : ""), "ok"); await load();
      return true;
    } catch (e) { msg(out, "Chưa lưu được mã.", "err"); }
  };
  /* ---- Mã tham gia ngẫu nhiên 6 kí tự: chỉ lưu mã, khối và mã lớp ---- */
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
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Tạo mã tham gia ngẫu nhiên" }), h("p", { class: "hint", text: "Mỗi mã gồm 6 kí tự ngẫu nhiên (bỏ các kí tự dễ nhầm như O, 0, I, 1). Trang chỉ lưu mã, khối và mã lớp. Bảng nối mã với họ tên do giáo viên chủ nhiệm lớp đó giữ ngoài trang; nhóm nghiên cứu không giữ bảng này. Chỉ mã có khối và mã lớp L01–L24 mới dự đoán điểm được." }),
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
    if (hs) acts.append(armed("Thu hồi mã", "Thu hồi mã " + ma, async () => {
      try { await ops([ma], false); msg(dm, "", ""); md.close(); toast("Đã thu hồi mã " + ma + ". Bạn ấy cần nhận mã mới."); await load(); } catch (e) { msg(dm, "Chưa thu hồi được. Hãy thử lại.", "err"); }
    }, "btn-soft sm"));
    acts.append(armed("Xoá mã", "Xoá mã " + ma, () => remove([ma], dm, md), "btn-soft sm danger"));
    body.append(h("p", { class: "hint", text: hs ? "Thu hồi: bạn ấy mất mã này và phải nhận mã khác; mã trở về trạng thái chưa nhận để phát lại. Xoá: thu hồi và bỏ hẳn mã khỏi danh sách. Bạn bè và bài viết của bạn ấy vẫn giữ nguyên." : "Xoá: bỏ mã khỏi danh sách, học sinh sẽ không nhận được mã này nữa." }), acts, dm);
    const md = B.modal("Mã học sinh", body, { noFocus: true });
  }
  grid.replaceChildren(h("span", { text: "Đang tải…" }));
  load();
}
async function admGopY(box) {
  const f = F(), list = h("div", { class: "adm-list" });
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Ý tưởng văn học chờ duyệt" }), h("p", { class: "hint", text: "Đọc kĩ và kiểm tra nguồn trước khi duyệt. Ý tưởng được duyệt sẽ hiện ở mục Văn học → Góp ý tưởng cho mọi người." }), list));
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
  const authorOf = d => d && (d.tacGia || d.chu || null);
  try {
    const sn = await f.getDocs(f.query(f.collection(f.db, "baoCao"), f.orderBy("at", "desc"), f.limit(100)));
    if (!sn.size) list.append(h("p", { class: "empty", text: "Không có báo cáo nào. Cộng đồng đang rất văn minh!" }));
    for (const d of sn.docs) {
      const r = d.data(), item = h("div", { class: "adm-item" }), acts = h("div", { class: "chips" });
      item.append(h("div", null, h("b", { text: r.lyDo + (r.ghiChu ? " · " + r.ghiChu : "") }), h("small", { text: "“" + (r.trich || "") + "”" }), h("small", null, "Người báo cáo: ", B.nameEl(r.tu), " · " + B.ago(r.at) + " · " + r.duongDan)), acts);
      const done = () => f.deleteDoc(d.ref).then(() => item.remove()).catch(() => {});
      const path = String(r.duongDan || "");
      if (/^(baiDang|dienDan|dongVien)\//.test(path)) {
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
