/* Tin nhắn: diễn đàn trường (ghim đầu danh sách), trò chuyện riêng, nhóm, kết bạn và ghi chú cảm xúc 24 giờ.
   Dữ liệu: hoiThoai/{id}/tin (riêng, nhóm) · phongChung/dien-dan/tin (diễn đàn) · ghiChuNgan/{uid} (cảm xúc, chỉ bạn bè xem được). */
(() => {
"use strict";
const B = window.SBM, { h, icon, toast, msg, armed, str, int, arr, pad, newId } = B;
const S = B.state, R = B.ban, F = () => B.fb;
const cloud = () => S.mode === "cloud" && S.uid && B.fb;
const DD = "dien-dan", NGAY = 864e5, HAN_GHI_CHU = NGAY, TRANG_TIN = 60;
const hep = matchMedia("(max-width:760px)"), cham = matchMedia("(pointer:coarse)");
B.defData("docTin", d => ({ dienDan: int(d && d.dienDan, 0, 9e15, 0) }));

/* ---------- năm bé cảm xúc ---------- */
const BE = [["vui", "Rất vui"], ["on", "Ổn"], ["thuong", "Bình thường"], ["lo", "Lo lắng"], ["buon", "Buồn, mệt"]], TEN_BE = Object.fromEntries(BE);
const be = (k, cls) => h("img", { class: "be " + (cls || ""), src: "assets/anh/ve/be-" + k + ".webp", alt: TEN_BE[k] || "", draggable: "false" });
/* màu đoạn chat: chữ trắng trên mọi màu này đều đạt tương phản 4,5 trở lên */
const MAU = { xanh: ["Xanh trời", "#1679ab"], cham: ["Chàm", "#3d55e0"], tim: ["Tím", "#7b46c4"], hong: ["Hồng", "#c2347a"], son: ["Đỏ son", "#cf4127"], cam: ["Cam đất", "#b45309"], co: ["Xanh cỏ", "#1f7a48"], dem: ["Xanh đêm", "#2b3a74"] };

/* ---------- trạng thái ---------- */
const T = { ds: [], dd: null, mo: null, root: null, c: null, tin: [], gioiHan: TRANG_TIN, huy: null, ls: {}, ghi: new Map(), ghiHuy: new Map(), ten: {}, tl: null, tt: true, nho: new Map() };
const tenCua = uid => { if (!(uid in T.ten)) { T.ten[uid] = ""; B.users.get(uid).then(p => { T.ten[uid] = (p && p.ten) || "Người dùng"; }); } return T.ten[uid]; };
const nguoiKia = c => c.members.find(x => x !== S.uid) || S.uid;
const tim = id => T.ds.find(x => x.id === id);
const cuaMinh = c => c.loai === "nhom" || !R.blocked(nguoiKia(c));
const chuaDoc = c => !!(c.tinCuoi && c.tinCuoi.tu !== S.uid && c.tinCuoi.at > ((c.daDoc || {})[S.uid] || 0));
const ddChuaDoc = () => !!(T.dd && T.dd.tinCuoi && T.dd.tinCuoi.tu !== S.uid && T.dd.tinCuoi.at > B.data.docTin.dienDan);
const loiMoi = () => R.FR.list.filter(r => r.trangThai === "cho" && r.den === S.uid && !R.blocked(r.tu));
const dem = () => B.datChuaDoc(cloud() ? T.ds.filter(c => cuaMinh(c) && chuaDoc(c)).length + (ddChuaDoc() ? 1 : 0) + loiMoi().length : 0);
const dangXem = id => S.view === "tin-nhan" && T.mo === id && !document.hidden;
const goc = id => id === DD ? ["phongChung", DD] : ["hoiThoai", id];
const refHT = id => F().doc(F().db, ...goc(id)), refTin = (id, m) => F().doc(F().db, ...goc(id), "tin", m), colTin = id => F().collection(F().db, ...goc(id), "tin");
/* "5 phút", "3 giờ", "2 ngày", "4 tuần" */
const lau = t => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? "vừa xong" : s < 3600 ? Math.floor(s / 60) + " phút" : s < 86400 ? Math.floor(s / 3600) + " giờ" : s < 604800 ? Math.floor(s / 86400) + " ngày" : Math.floor(s / 604800) + " tuần"; };
const gio = t => { const d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const mocGio = t => { const d = new Date(t), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / NGAY); return (n === 0 ? "" : n === 1 ? "Hôm qua " : n < 7 ? ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"][d.getDay()] + " " : pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear() + " ") + gio(t); };

/* ---------- theo dõi ---------- */
B.on("auth", () => {
  T.ghiHuy.forEach(u => { try { u(); } catch (e) {} });
  Object.assign(T, { ds: [], dd: null, mo: null, tin: [], huy: null, ls: {}, ghi: new Map(), ghiHuy: new Map(), tl: null, root: null, c: null, nho: new Map() });
  document.body.classList.remove("trong-chat");
  if (!cloud()) return;
  const f = F();
  B.sub(f.onSnapshot(f.query(f.collection(f.db, "hoiThoai"), f.where("members", "array-contains", S.uid)), sn => {
    T.ds = sn.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.capNhat || 0) - (a.capNhat || 0));
    for (const c of T.ds) { const t = c.tinCuoi; if (t && t.tu !== S.uid && T.ls[c.id] && t.at > T.ls[c.id] && !dangXem(c.id) && cuaMinh(c)) B.deviceNotify(c.loai === "nhom" ? c.ten : T.ten[t.tu] || "Tin nhắn mới", t.noiDung || "", "tin-nhan"); T.ls[c.id] = t ? t.at : 1; }
    dem(); if (S.view === "tin-nhan" && T.c) { veDanhSach(); if (T.mo && T.mo !== DD) { if (!tim(T.mo)) dong(); else capNhatChat(); } }
  }, e => console.error(e)));
  B.sub(f.onSnapshot(refHT(DD), sn => { T.dd = sn.exists() ? sn.data() : {}; dem(); if (S.view === "tin-nhan" && T.c) { veDanhSach(); if (T.mo === DD) capNhatChat(); } }, e => console.error(e)));
});
/* ghi chú cảm xúc của bạn bè: chỉ theo dõi khi đang mở trang Tin nhắn */
function theoDoiGhi() {
  if (!cloud() || S.view !== "tin-nhan") return; const f = F(), can = new Set([S.uid, ...R.uids().slice(0, 40)]);
  for (const [u, off] of T.ghiHuy) if (!can.has(u)) { off(); T.ghiHuy.delete(u); T.ghi.delete(u); }
  for (const u of can) if (!T.ghiHuy.has(u)) T.ghiHuy.set(u, B.sub(f.onSnapshot(f.doc(f.db, "ghiChuNgan", u), sn => { if (sn.exists()) T.ghi.set(u, sn.data()); else T.ghi.delete(u); veGhi(); }, () => {})));
}
const ghiCon = u => { const g = T.ghi.get(u); return g && TEN_BE[g.cam] && g.at > Date.now() - HAN_GHI_CHU ? g : null; };

/* ================= KHUNG TRANG ================= */
function hien(root) {
  if (!cloud()) { root.replaceChildren(h("section", { class: "band" }, h("div", { class: "in" }, B.gate("Tin nhắn", "Đăng nhập để vào diễn đàn của trường, trò chuyện với bạn bè và tạo nhóm học.")))); return; }
  if (T.root !== root || !T.c) {
    T.root = root; const c = T.c = {};
    c.q = h("input", { type: "search", placeholder: "Tìm bạn bè, đoạn chat", "aria-label": "Tìm bạn bè, đoạn chat", oninput: veDanhSach });
    c.cong = h("button", { class: "tn-cong", type: "button", "aria-label": "Kết bạn hoặc tạo nhóm", title: "Kết bạn, tạo nhóm", onclick: () => them("ban") }, icon("plus"));
    c.ghi = h("div", { class: "tn-ghi", "aria-label": "Cảm xúc của bạn và bạn bè" }); c.hang = h("div", { class: "tn-hang" }); c.moi = h("button", { type: "button", class: "tn-moi", onclick: () => them("ban") });
    c.ds = h("aside", { class: "tn-ds", "aria-label": "Danh sách đoạn chat" }, h("header", { class: "tn-dau" }, h("h2", { text: "Tin nhắn" }), c.cong), h("label", { class: "tn-tim" }, icon("search"), c.q), h("div", { class: "tn-cuon" }, c.ghi, h("div", { class: "tn-muc" }, h("h3", { text: "Đoạn chat" }), c.moi), c.hang));
    c.chat = h("section", { class: "tn-chat", "aria-label": "Đoạn chat" }); c.tt = h("aside", { class: "tn-tt", "aria-label": "Thông tin đoạn chat" });
    c.khung = h("div", { class: "tn" + (T.tt ? " co-tt" : "") }, c.ds, c.chat, c.tt);
    root.replaceChildren(c.khung);
  }
  datCao(); theoDoiGhi(); veGhi(); veDanhSach();
  /* mới vào thì chỉ thấy danh sách và khung trống, tự chọn đoạn chat; chỉ mở sẵn khi được dẫn tới một đoạn cụ thể */
  const tu = S.tu; S.tu = "";
  if (tu === "dien-dan") moChat(DD, hep.matches); else if (T.mo) moChat(T.mo, hep.matches); else veChuaChon();
  if (tu === "ban-be") them("ban");
}
/* khung ba cột cao vừa phần màn hình còn lại dưới thanh điều hướng */
const datCao = () => { if (T.c && S.view === "tin-nhan" && !hep.matches) T.c.khung.style.setProperty("--tren", Math.round(T.c.khung.getBoundingClientRect().top + scrollY) + "px"); };
addEventListener("resize", datCao);
B.view("tin-nhan", { show: hien, hide() { if (T.huy) { T.huy(); T.huy = null; } T.mo = null; T.tl = null; dongMenu(); document.body.classList.remove("trong-chat"); if (T.c) T.c.khung.classList.remove("mo", "xem-tt"); } });
function veChuaChon() {
  const c = T.c; c.khung.classList.add("chua"); c.khung.classList.remove("mo", "xem-tt"); c.dau = null; c.tins = null; c.sig = "";
  c.chat.replaceChildren(h("div", { class: "tn-chua" }, icon("chat"), h("h3", { text: "Tin nhắn của bạn" }), h("p", { text: "Chọn một đoạn chat bên trái, hoặc nhắn cho một người mới." }), h("button", { class: "btn", type: "button", text: "Kết bạn, tạo nhóm", onclick: () => them("ban") })));
}
/* điện thoại: mở đoạn chat là phủ cả màn hình; nút quay lại của máy cũng đưa về danh sách */
function dong() {
  if (T.huy) { T.huy(); T.huy = null; } T.mo = null; T.tl = null; dongMenu(); document.body.classList.remove("trong-chat");
  if (T.c) { veChuaChon(); veDanhSach(); }
}
const quayLai = () => { if (history.state && history.state.tn) history.back(); else dong(); };
addEventListener("popstate", e => { if (S.view === "tin-nhan" && T.mo && hep.matches && !(e.state && e.state.tn)) dong(); });
if (window.visualViewport) { const vv = window.visualViewport, dat = () => { document.documentElement.style.setProperty("--cao-nhin", vv.height + "px"); document.documentElement.style.setProperty("--lech-nhin", vv.offsetTop + "px"); }; vv.addEventListener("resize", dat); vv.addEventListener("scroll", dat); dat(); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.view === "tin-nhan") danhDau(); });

/* ================= DANH SÁCH ================= */
/* ảnh đại diện nhóm: ảnh riêng, hoặc hai thành viên chồng nhau */
function anhDoan(c, co) {
  if (c === DD) return h("span", { class: "tn-av dd " + co }, h("span", { class: "hinh", style: "background-image:url(assets/anh/ve/cong-dong.webp)" }));
  if (c.loai !== "nhom") return B.avatarOf(nguoiKia(c), "tn-av " + co);
  if (B.fid(c.anh)) return h("span", { class: "tn-av nhom " + co }, B.mediaEl("img", c.anh, { alt: "" }));
  const hai = c.members.filter(u => u !== S.uid).slice(0, 2); if (hai.length < 2) hai.unshift(S.uid);
  return h("span", { class: "tn-av doi " + co }, ...hai.map(u => B.avatarOf(u, "")));
}
function tenDoan(c, e) { if (c === DD) e.textContent = "Diễn đàn trường"; else if (c.loai === "nhom") e.textContent = c.ten || "Nhóm"; else B.users.get(nguoiKia(c)).then(p => { T.ten[nguoiKia(c)] = e.textContent = (p && p.ten) || "Người dùng"; }); return e; }
function dongTomTat(t, nhom, e) {
  if (!t) { e.textContent = nhom === DD ? "Chào cả trường một câu nhé" : "Hãy gửi lời chào đầu tiên"; return; }
  const duoi = " · " + lau(t.at); e.append(h("span", { class: "tt1", text: (t.tu === S.uid ? "Bạn: " : "") + (t.noiDung || "") }), h("span", { class: "tt2", text: duoi }));
  if (nhom && t.tu !== S.uid) B.users.get(t.tu).then(p => { e.firstChild.textContent = ((p && p.ten) || "").split(" ").pop() + ": " + (t.noiDung || ""); });
}
function hang(c, id, moi) {
  const nho = h("small"); dongTomTat(c === DD ? T.dd && T.dd.tinCuoi : c.tinCuoi, c === DD ? DD : c.loai === "nhom", nho);
  return h("button", { type: "button", class: "tn-h" + (T.mo === id ? " on" : "") + (moi ? " moi" : ""), "aria-current": T.mo === id ? "true" : null, onclick: () => moChat(id, hep.matches) }, anhDoan(c, "to"), h("span", { class: "tn-hx" }, h("b", null, tenDoan(c, h("span")), c === DD ? icon("pin") : null), nho), moi ? h("i", { class: "cham", "aria-label": "Chưa đọc" }) : null);
}
const khop = (t, q) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").includes(q);
function veDanhSach() {
  if (!T.c) return; const c = T.c, q = c.q.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"), n = loiMoi().length;
  c.moi.textContent = n ? "Lời mời kết bạn (" + n + ")" : "Kết bạn"; c.moi.classList.toggle("co", !!n);
  if (n) c.cong.dataset.n = n; else delete c.cong.dataset.n;
  const ds = T.ds.filter(cuaMinh), box = []; c.ghi.hidden = !!q;
  if (!q || khop("Diễn đàn trường", q)) box.push(hang(DD, DD, ddChuaDoc() && T.mo !== DD));
  for (const x of ds) { const ten = x.loai === "nhom" ? x.ten || "" : tenCua(nguoiKia(x)); if (!q || khop(ten, q)) box.push(hang(x, x.id, chuaDoc(x) && !dangXem(x.id))); }
  if (q) { const co = new Set(ds.filter(x => x.loai !== "nhom").map(nguoiKia)), kh = R.uids().filter(u => !co.has(u) && khop(tenCua(u), q)); for (const u of kh) box.push(h("button", { type: "button", class: "tn-h", onclick: () => B.openDirect(u) }, B.avatarOf(u, "tn-av to"), h("span", { class: "tn-hx" }, B.nameEl(u), h("small", { text: "Bạn bè · chưa có tin nhắn" })))); }
  c.hang.replaceChildren(...box);
  if (q && !box.length) c.hang.append(h("p", { class: "empty", text: "Không tìm thấy ai tên như vậy." }));
  else if (!q && !ds.length) c.hang.append(h("div", { class: "tn-goi" }, be("on"), h("p", { text: "Kết bạn bằng mã học sinh để nhắn riêng hoặc lập nhóm học nhé." }), h("button", { type: "button", class: "btn-soft", onclick: () => them("ban") }, icon("adduser"), "Kết bạn")));
}

/* ================= GHI CHÚ CẢM XÚC ================= */
function veGhi() {
  if (!T.c) return; const box = T.c.ghi, cuon = box.scrollLeft;
  const o = (u, g, ten, bam) => h("button", { type: "button", class: "tn-gc" + (g ? "" : " trong"), onclick: bam }, h("span", { class: "bong", text: g ? g.loi || TEN_BE[g.cam] : u === S.uid ? "Bạn thấy sao?" : "" }), h("span", { class: "av" }, u === S.uid ? B.avatarEl(S.profile, "gc") : B.avatarOf(u, "gc"), g ? be(g.cam) : u === S.uid ? h("i", { class: "cong" }, icon("plus")) : null), ten);
  const ban = R.uids(), co = ban.filter(ghiCon).sort((a, b) => T.ghi.get(b).at - T.ghi.get(a).at), khong = ban.filter(u => !ghiCon(u)).slice(0, 12);
  const ngan = u => { const e = h("small", { text: "…" }); B.users.get(u).then(p => { e.textContent = (p && p.ten) || "Người dùng"; }); return e; };
  box.replaceChildren(o(S.uid, ghiCon(S.uid), h("small", { text: "Của bạn" }), vietGhi), ...co.map(u => o(u, ghiCon(u), ngan(u), () => xemGhi(u))), ...khong.map(u => o(u, null, ngan(u), () => B.openDirect(u))));
  box.scrollLeft = cuon;
}
function vietGhi() {
  if (R.banned()) return; const cu = ghiCon(S.uid); let cam = cu ? cu.cam : "";
  const loi = h("input", { type: "text", maxlength: 60, placeholder: "Thêm vài chữ, không bắt buộc", value: cu ? cu.loi : "", oninput: () => ve() }), xem = h("div", { class: "gc-xem" }), m2 = h("p", { class: "msg" }), nhac = h("p", { class: "hint", hidden: true });
  nhac.innerHTML = "Có chuyện khó nói? Hãy tìm một người bạn tin tưởng, thầy cô chủ nhiệm, hoặc gọi <b>111</b>, tổng đài bảo vệ trẻ em, miễn phí cả ngày lẫn đêm.";
  const nut = h("button", { class: "n3 xanh", type: "button", text: "Chia sẻ", onclick: async () => { const f = F(); nut.disabled = true; try { await f.setDoc(f.doc(f.db, "ghiChuNgan", S.uid), { cam, loi: loi.value.trim().slice(0, 60), at: Date.now() }); m.close(); toast("Bạn bè của bạn sẽ thấy cảm xúc này trong 24 giờ."); } catch (e) { nut.disabled = false; msg(m2, "Chưa chia sẻ được. Hãy thử lại.", "err"); } } });
  const chon = h("div", { class: "gc-be", role: "radiogroup", "aria-label": "Cảm xúc" }, ...BE.map(([k, t]) => h("button", { type: "button", role: "radio", "data-k": k, onclick: () => { cam = k; ve(); } }, be(k), h("span", { text: t }))));
  const ve = () => { chon.querySelectorAll("button").forEach(b => { b.classList.toggle("on", b.dataset.k === cam); b.setAttribute("aria-checked", String(b.dataset.k === cam)); }); nut.disabled = !cam; nhac.hidden = !(cam === "lo" || cam === "buon"); xem.replaceChildren(h("span", { class: "bong", text: loi.value.trim() || (cam ? TEN_BE[cam] : "Bạn thấy sao?") }), h("span", { class: "av" }, B.avatarEl(S.profile, "gc"), cam ? be(cam) : null)); };
  const m = B.modal("Hôm nay bạn thấy thế nào?", h("div", { class: "stack gc" }, xem, chon, loi, nhac, m2, nut, cu ? h("button", { type: "button", class: "btn-soft", text: "Gỡ cảm xúc", onclick: () => { F().deleteDoc(F().doc(F().db, "ghiChuNgan", S.uid)).then(() => { m.close(); }).catch(() => msg(m2, "Chưa gỡ được.", "err")); } }) : null, h("p", { class: "hint", text: "Chỉ bạn bè của bạn xem được. Tự ẩn sau 24 giờ." })), { noFocus: true, cls: "gc-m" }); ve();
}
function xemGhi(u) {
  const g = ghiCon(u); if (!g) return; const trich = "Cảm xúc: " + TEN_BE[g.cam] + (g.loi ? " · " + g.loi : "");
  const o = h("input", { type: "text", maxlength: 500, placeholder: "Nhắn cho bạn ấy…" }), gui = async t => { m.close(); const id = await B.openDirect(u); if (id) guiTin(id, Object.assign(t, { tl: { tu: u, trich } })); };
  const f = h("form", { class: "gc-tl", onsubmit: e => { e.preventDefault(); const v = o.value.trim(); if (v) gui({ noiDung: v }); } }, o, h("button", { class: "send", type: "submit", "aria-label": "Gửi" }, icon("send")));
  const m = B.modal("", h("div", { class: "stack gc" }, h("div", { class: "gc-xem" }, h("span", { class: "bong", text: g.loi || TEN_BE[g.cam] }), h("span", { class: "av" }, B.avatarOf(u, "gc"), be(g.cam))), h("p", { style: "text-align:center" }, B.nameEl(u), h("small", { class: "hint", style: "display:block", text: TEN_BE[g.cam] + " · " + lau(g.at) })), h("div", { class: "gc-be gon", "aria-label": "Gửi nhanh một cảm xúc" }, ...BE.map(([k, t]) => h("button", { type: "button", title: "Gửi " + t, "aria-label": "Gửi " + t, onclick: () => gui({ nhan: k }) }, be(k)))), f), { noFocus: true, cls: "gc-m" });
}

/* ================= ĐOẠN CHAT ================= */
function moChat(id, day) {
  if (!T.c) return; const c = T.c, doi = T.mo !== id;
  if (doi || !T.huy) { if (T.huy) T.huy(); T.huy = null; T.tin = []; T.nho.clear(); T.gioiHan = TRANG_TIN; T.tl = null; T.cu = 0; T.mo = id; veKhungChat(id); nghe(id); }
  c.khung.classList.add("mo"); c.khung.classList.remove("xem-tt", "chua");
  if (hep.matches) { document.body.classList.add("trong-chat"); if (day && !(history.state && history.state.tn)) history.pushState({ tn: 1 }, ""); }
  capNhatChat(); veDanhSach(); danhDau();
}
function nghe(id) {
  const f = F(); if (T.huy) T.huy();
  const off = f.onSnapshot(f.query(colTin(id), f.orderBy("at", "desc"), f.limit(T.gioiHan)), { includeMetadataChanges: true }, sn => {
    if (T.mo !== id) return; const truoc = T.tin.length ? T.tin[T.tin.length - 1].id : null;
    T.tin = sn.docs.map(d => Object.assign({ id: d.id, dangGui: d.metadata.hasPendingWrites }, d.data())).reverse(); T.het = sn.docs.length < T.gioiHan; veTin(truoc); danhDau();
  }, e => { console.error(e); if (T.mo === id && T.c.tins) T.c.tins.replaceChildren(h("p", { class: "empty", text: "Chưa tải được tin nhắn. Quản trị viên cần cập nhật quy tắc bảo mật Firestore." })); });
  T.huy = off; B.sub(off);
}
/* chỉ ghi "đã đọc" khi thật sự có tin mới của người khác */
function danhDau() {
  const id = T.mo; if (!id || !dangXem(id) || !cloud()) return;
  if (id === DD) { if (ddChuaDoc()) { B.data.docTin.dienDan = Date.now(); B.save("docTin"); dem(); veDanhSach(); } return; }
  const c = tim(id); if (c && chuaDoc(c)) F().updateDoc(refHT(id), { ["daDoc." + S.uid]: Date.now() }).catch(() => {});
}
function veKhungChat(id) {
  const c = T.c;
  c.dau = h("div", { class: "tn-cd", role: "button", tabindex: "0", onclick: () => batTT(true), onkeydown: e => { if (e.key === "Enter") batTT(true); } });
  c.ghim = h("button", { type: "button", class: "tn-ghim", hidden: true }); c.tins = h("div", { class: "tn-tins" }); c.xuong = h("button", { type: "button", class: "tn-xuong", hidden: true, "aria-label": "Xuống tin mới nhất", onclick: () => xuongCuoi(true) }, icon("down"));
  c.tins.addEventListener("scroll", () => { const xa = c.tins.scrollHeight - c.tins.scrollTop - c.tins.clientHeight; c.xuong.hidden = xa < 240; if (xa < 80) c.xuong.classList.remove("moi"); if (c.tins.scrollTop < 60 && !T.het && T.tin.length >= T.gioiHan) { T.gioiHan += TRANG_TIN; T.cu = c.tins.scrollHeight; nghe(id); } }, { passive: true });
  const ta = c.ta = h("textarea", { rows: 1, maxlength: 2000, placeholder: "Nhắn tin…", "aria-label": "Nội dung tin nhắn" });
  const tep = h("input", { type: "file", accept: "image/*", hidden: true }), nut = c.nut = h("button", { type: "button", class: "tn-gui" });
  const guiAnh = async fl => { if (!fl || R.banned()) return; toast("Đang gửi ảnh…", 1500); try { const a = await B.uploadImage(fl, 1280, 350 * 1024); guiTin(id, { anh: a }); } catch (e) { toast("Chưa gửi được ảnh. Hãy thử lại."); } };
  tep.onchange = () => { const fl = tep.files[0]; tep.value = ""; guiAnh(fl); };
  const chinh = () => { ta.style.height = ""; if (ta.scrollHeight > 50) ta.style.height = Math.min(132, ta.scrollHeight) + "px"; const co = !!ta.value.trim(); if (nut.dataset.co !== String(co)) { nut.dataset.co = co; nut.setAttribute("aria-label", co ? "Gửi" : "Gửi bé vui"); nut.replaceChildren(co ? icon("send") : be("vui")); } };
  const gui = () => { const v = ta.value.trim(); if (!v) return guiTin(id, { nhan: "vui" }); ta.value = ""; chinh(); guiTin(id, { noiDung: v }); if (!cham.matches) ta.focus(); };
  nut.onclick = gui; ta.oninput = chinh; ta.onpaste = e => { const a = [...((e.clipboardData && e.clipboardData.files) || [])].find(x => x.type.startsWith("image/")); if (a) { e.preventDefault(); guiAnh(a); } };
  ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && !cham.matches) { e.preventDefault(); if (ta.value.trim()) gui(); } if (e.key === "Escape" && T.tl) { T.tl = null; veTL(); } };
  c.khay = h("div", { class: "tn-khay", hidden: true, role: "group", "aria-label": "Bé cảm xúc" }, ...BE.map(([k, t]) => h("button", { type: "button", "aria-label": "Gửi bé " + t, onclick: () => { c.khay.hidden = true; guiTin(id, { nhan: k }); } }, be(k), h("span", { text: t }))));
  c.tl = h("div", { class: "tn-tl", hidden: true });
  c.chat.replaceChildren(h("header", { class: "tn-cdau" }, h("button", { class: "icon-btn tn-lui", type: "button", "aria-label": "Về danh sách", onclick: quayLai }, icon("back")), c.dau, h("button", { class: "icon-btn", type: "button", "aria-label": "Thông tin đoạn chat", onclick: () => batTT() }, icon("info"))), c.ghim, h("div", { class: "tn-than" }, c.tins, c.xuong), c.khay, c.tl,
    h("div", { class: "tn-soan" }, h("label", { class: "icon-btn", title: "Gửi ảnh" }, icon("image"), h("span", { class: "sr", text: "Gửi ảnh" }), tep), h("div", { class: "tn-o" }, ta, h("button", { type: "button", class: "icon-btn", "aria-label": "Gửi bé cảm xúc", title: "Bé cảm xúc", onclick: () => { c.khay.hidden = !c.khay.hidden; } }, icon("smile"))), nut));
  chinh(); c.sig = ""; if (!hep.matches && !cham.matches) setTimeout(() => ta.focus({ preventScroll: true }), 60);
}
/* phần quanh tin nhắn: tên, màu, tin ghim, ai đã xem, bảng thông tin */
function capNhatChat() {
  const c = T.c, id = T.mo; if (!c || !id || !c.dau) return; const x = id === DD ? DD : tim(id); if (!x) { c.dau.replaceChildren(h("b", { text: "Đang mở…" })); return; }
  c.chat.style.setProperty("--mau-chat", (MAU[x.mau] || MAU.xanh)[1]);
  const sig = id === DD ? "dd" + JSON.stringify((T.dd && T.dd.ghim) || "") : [x.ten, x.anh, x.mau, x.members].join("|");
  if (c.sig !== id + sig) {
    c.sig = id + sig; const sub = h("small", { text: id === DD ? "Cả trường cùng trò chuyện" : x.loai === "nhom" ? x.members.length + " thành viên" : "" });
    if (id !== DD && x.loai !== "nhom") B.users.get(nguoiKia(x)).then(p => { sub.textContent = [p && p.lop, p && p.ma].filter(Boolean).join(" · ") || "Bạn bè"; });
    c.dau.replaceChildren(anhDoan(x, "vua"), h("span", null, tenDoan(x, h("b")), sub));
    const g = id === DD && T.dd && T.dd.ghim; c.ghim.hidden = !g; if (g) { c.ghim.replaceChildren(icon("pin"), h("span", { text: g.trich })); c.ghim.onclick = () => toiTin(g.id); }
    veTT();
  }
  veDaXem();
}
async function guiTin(id, t) {
  if (R.banned() || !cloud()) return; const f = F(), at = Date.now(), d = { tu: S.uid, noiDung: str(t.noiDung, 2000), at };
  if (t.anh) d.anh = t.anh; if (t.nhan) d.nhan = t.nhan; const tl = t.tl || (T.mo === id && T.tl); if (tl) d.tl = { tu: tl.tu, trich: str(tl.trich, 140) };
  if (T.mo === id && T.tl) { T.tl = null; veTL(); }
  const cuoi = { tu: S.uid, noiDung: t.anh ? "Đã gửi một ảnh" : t.nhan ? "Đã gửi bé " + TEN_BE[t.nhan].toLowerCase() : d.noiDung.slice(0, 120), at }, b = f.writeBatch(f.db);
  b.set(f.doc(colTin(id)), d);
  if (id === DD) b.set(refHT(DD), { tinCuoi: cuoi }, { merge: true }); else b.update(refHT(id), { tinCuoi: cuoi, capNhat: at, ["daDoc." + S.uid]: at });
  T.keoXuong = true;
  try { await b.commit(); } catch (e) { console.error(e); toast(e && e.code === "permission-denied" ? "Chưa gửi được: bạn không còn quyền nhắn ở đây, hoặc quy tắc bảo mật chưa được cập nhật." : "Chưa gửi được tin nhắn. Kiểm tra mạng rồi thử lại."); }
}
const xuongCuoi = muot => { const e = T.c.tins; e.scrollTo({ top: e.scrollHeight, behavior: muot && !B.reduced ? "smooth" : "instant" }); };
function toiTin(id) { const e = T.c.tins.querySelector(`[data-id="${CSS.escape(id)}"]`); if (!e) return toast("Tin này cũ hơn phần đang tải. Hãy cuộn lên để xem thêm."); if (hep.matches) T.c.khung.classList.remove("xem-tt"); e.scrollIntoView({ block: "center", behavior: B.reduced ? "instant" : "smooth" }); e.classList.remove("nhay"); void e.offsetWidth; e.classList.add("nhay"); }
const trichTin = m => m.anh ? "Ảnh" : m.nhan ? "Bé " + (TEN_BE[m.nhan] || "").toLowerCase() : str(m.noiDung, 140);

/* ---------- vẽ tin nhắn: mỗi tin giữ lại phần tử cũ nếu không đổi, nên không nháy ảnh khi có tin mới ---------- */
function veTin(truoc) {
  const c = T.c, id = T.mo, box = c.tins, day = box.scrollHeight - box.scrollTop - box.clientHeight < 120, nhom = id === DD || (tim(id) || {}).loai === "nhom";
  const ds = T.tin.filter(m => !R.blocked(m.tu)), ra = []; let bat = null;
  if (T.het) ra.push(loiChao(id));
  ds.forEach((m, i) => {
    const p = ds[i - 1], n = ds[i + 1], cach = !p || m.at - p.at > 18e5, noiTren = !cach && p.tu === m.tu && m.at - p.at < 3e5, noiDuoi = !!n && n.tu === m.tu && n.at - m.at < 3e5;
    if (cach) ra.push(giu("g" + m.id, mocGio(m.at), () => h("p", { class: "tn-moc", text: mocGio(m.at) })));
    ra.push(giu(m.id, JSON.stringify([m.noiDung, m.anh, m.nhan, m.tl, m.cx, m.dangGui, noiTren, noiDuoi]), () => dongTin(m, id, nhom, noiTren, noiDuoi)));
  });
  if (!ds.length) ra.push(h("div", { class: "tn-trong" }, be("vui"), h("p", { text: id === DD ? "Diễn đàn đang chờ câu chuyện đầu tiên. Bạn mở lời nhé?" : "Gửi một lời chào để bắt đầu." })));
  if (ds.length) bat = ds[ds.length - 1];
  const cu = T.cu, top = box.scrollTop; box.replaceChildren(...ra); for (const k of [...T.nho.keys()]) if (!T.nho.get(k).dung) T.nho.delete(k); else T.nho.get(k).dung = false;
  if (cu) { box.scrollTop = top + box.scrollHeight - cu; T.cu = 0; }
  else if (!truoc || day || T.keoXuong) { xuongCuoi(false); requestAnimationFrame(() => T.c && T.c.tins === box && xuongCuoi(false)); T.keoXuong = false; }
  else { box.scrollTop = top; if (bat && bat.id !== truoc && bat.tu !== S.uid) { c.xuong.hidden = false; c.xuong.classList.add("moi"); } }
  veDaXem(); if (c.khung.classList.contains("co-tt") || c.khung.classList.contains("xem-tt")) veAnhGui();
}
function giu(k, sig, tao) { const c = T.nho.get(k); if (c && c.sig === sig) { c.dung = true; return c.e; } const e = tao(); T.nho.set(k, { sig, e, dung: true }); return e; }
function loiChao(id) {
  const x = id === DD ? DD : tim(id); if (!x) return h("div"); const p = h("p");
  if (id === DD) p.textContent = "Nơi cả trường cùng nói chuyện. Tôn trọng nhau và đừng chia sẻ thông tin riêng nhé."; else if (x.loai === "nhom") p.textContent = "Nhóm có " + x.members.length + " thành viên"; else p.textContent = "Tin nhắn riêng giữa hai bạn";
  return h("div", { class: "tn-chao" }, anhDoan(x, "lon"), tenDoan(x, h("b")), p);
}
function dongTin(m, id, nhom, noiTren, noiDuoi) {
  const toi = m.tu === S.uid, chiHinh = (m.nhan || m.anh) && !m.noiDung, bong = h("div", { class: "tn-b" + (m.nhan ? " nhan" : m.anh ? " anh" : ""), title: mocGio(m.at) });
  if (m.nhan && TEN_BE[m.nhan]) bong.append(be(m.nhan)); if (m.anh && B.fid(m.anh)) { const a = B.mediaEl("img", m.anh, { alt: "Ảnh trong tin nhắn", onload: () => { if (T.c && T.c.tins.scrollHeight - T.c.tins.scrollTop - T.c.tins.clientHeight < 460) xuongCuoi(false); }, onclick: () => { if (!T.vuaGiu) B.viewer([{ tep: m.anh }], 0); } }); bong.append(a); }
  if (m.noiDung) bong.append(...linkHoa(m.noiDung));
  const cx = Object.entries(m.cx || {}).filter(([, k]) => TEN_BE[k]), loai = [...new Set(cx.map(x => x[1]))];
  const than = h("div", { class: "tn-bx" }, nhom && !toi && !noiTren ? h("button", { type: "button", class: "tn-ai", onclick: () => theNguoi(m.tu) }, B.nameEl(m.tu)) : null,
    m.tl && typeof m.tl === "object" ? h("div", { class: "tn-trich" }, h("small", null, icon("reply"), (m.tl.tu === m.tu ? "Trả lời chính mình" : m.tl.tu === S.uid ? "Trả lời bạn" : "Trả lời")), h("span", { text: str(m.tl.trich, 140) })) : null,
    h("div", { class: "tn-hb" }, bong, h("div", { class: "tn-nut" }, h("button", { type: "button", class: "icon-btn", "aria-label": "Thả cảm xúc và tuỳ chọn", onclick: () => menuTin(m, bong) }, icon("smile")), h("button", { type: "button", class: "icon-btn", "aria-label": "Trả lời", onclick: () => traLoi(m) }, icon("reply")))),
    cx.length ? h("button", { type: "button", class: "tn-cx", "aria-label": cx.length + " cảm xúc", onclick: () => ai(cx) }, ...loai.slice(0, 3).map(k => be(k)), cx.length > 1 ? h("span", { text: String(cx.length) }) : null) : null);
  const e = h("div", { class: "tn-d " + (toi ? "toi" : "ho") + (noiTren ? " nt" : "") + (noiDuoi ? " nd" : "") + (chiHinh ? " hinh-khong" : "") + (cx.length ? " co-cx" : "") + (m.dangGui ? " gui" : ""), "data-id": m.id }, !toi ? noiDuoi ? h("i", { class: "tn-cho" }) : h("button", { type: "button", class: "tn-avn", "aria-label": "Xem bạn này", onclick: () => theNguoi(m.tu) }, B.avatarOf(m.tu, "sm")) : null, than);
  cuChi(e, bong, m); return e;
}
/* đường dẫn trong tin nhắn bấm được; không dựng HTML từ nội dung */
const linkHoa = t => t.split(/(https?:\/\/[^\s<>"']+)/g).filter(Boolean).map(x => /^https?:\/\//.test(x) ? h("a", { href: x, target: "_blank", rel: "noopener noreferrer nofollow", text: x }) : x);
/* điện thoại: giữ để mở bảng cảm xúc, chạm hai lần để thả bé vui, vuốt sang phải để trả lời */
function cuChi(e, bong, m) {
  let x0 = 0, y0 = 0, dx = 0, hen = 0, lan = 0, keo = false;
  e.addEventListener("touchstart", ev => { const t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; keo = false; T.vuaGiu = false; if (bong.contains(ev.target)) hen = setTimeout(() => { hen = 0; T.vuaGiu = true; if (navigator.vibrate) navigator.vibrate(12); menuTin(m, bong); }, 420); }, { passive: true });
  e.addEventListener("touchmove", ev => { const t = ev.touches[0], ax = t.clientX - x0, ay = t.clientY - y0; if (Math.abs(ax) + Math.abs(ay) > 9) { clearTimeout(hen); hen = 0; } if (!T.vuaGiu && ax > 12 && ax > Math.abs(ay) * 1.6) keo = true; if (keo) { dx = Math.min(72, Math.max(0, ax - 12)); e.style.transform = `translateX(${dx}px)`; e.classList.toggle("sap-tl", dx > 46); } }, { passive: true });
  const het = () => { clearTimeout(hen); hen = 0; if (keo) { e.style.transition = "transform .25s"; e.style.transform = ""; setTimeout(() => { e.style.transition = ""; }, 260); e.classList.remove("sap-tl"); if (dx > 46) traLoi(m); } keo = false; };
  e.addEventListener("touchend", ev => { const nhanh = !keo && !T.vuaGiu && bong.contains(ev.target) && !(m.anh && !m.noiDung); if (nhanh) { const n = Date.now(); if (n - lan < 300) { thaCX(m, "vui"); lan = 0; } else lan = n; } het(); if (T.vuaGiu) ev.preventDefault(); });
  e.addEventListener("touchcancel", het); bong.addEventListener("contextmenu", ev => { ev.preventDefault(); if (!T.vuaGiu) menuTin(m, bong); }); bong.addEventListener("dblclick", () => { if (!cham.matches) thaCX(m, "vui"); });
}
function thaCX(m, k) { if (R.banned()) return; const f = F(), cu = (m.cx || {})[S.uid]; f.updateDoc(refTin(T.mo, m.id), { ["cx." + S.uid]: cu === k ? f.deleteField() : k }).catch(() => toast("Chưa thả được cảm xúc.")); }
function ai(cx) { B.modal("Cảm xúc", h("div", { class: "tn-ds2" }, ...cx.map(([u, k]) => h("div", { class: "tn-ng" }, B.avatarOf(u, "md"), B.nameEl(u), be(k)))), { noFocus: true }); }
function traLoi(m) { T.tl = { tu: m.tu, trich: trichTin(m) }; veTL(); T.c.ta.focus(); }
function veTL() { const e = T.c && T.c.tl; if (!e) return; e.hidden = !T.tl; if (T.tl) e.replaceChildren(icon("reply"), h("span", null, h("b", null, "Trả lời ", T.tl.tu === S.uid ? "chính bạn" : B.nameEl(T.tl.tu)), h("small", { text: T.tl.trich })), h("button", { type: "button", class: "icon-btn", "aria-label": "Bỏ trả lời", onclick: () => { T.tl = null; veTL(); } }, icon("x"))); }
let menu = null;
function dongMenu() { if (menu) { menu.off(); menu.e.remove(); menu = null; } }
function menuTin(m, bong) {
  dongMenu(); const id = T.mo, toi = m.tu === S.uid, xong = f => () => { dongMenu(); f(); }, f = F();
  const muc = (ic, t, fn, cls) => h("button", { type: "button", class: cls || "", onclick: xong(fn) }, icon(ic), t);
  const e = h("div", { class: "tn-menu", role: "dialog", "aria-label": "Tuỳ chọn tin nhắn" }, h("div", { class: "cx" }, ...BE.map(([k, t]) => h("button", { type: "button", title: t, "aria-label": t, class: (m.cx || {})[S.uid] === k ? "on" : "", onclick: xong(() => thaCX(m, k)) }, be(k)))),
    muc("reply", "Trả lời", () => traLoi(m)), m.noiDung ? muc("copy", "Sao chép", () => navigator.clipboard.writeText(m.noiDung).then(() => toast("Đã sao chép."), () => {})) : null,
    id === DD && S.isAdmin ? muc("pin", "Ghim lên đầu diễn đàn", () => f.setDoc(refHT(DD), { ghim: { id: m.id, tu: m.tu, trich: trichTin(m), at: Date.now() } }, { merge: true }).catch(() => toast("Chưa ghim được."))) : null,
    toi || (id === DD && S.isAdmin) ? muc("trash", toi ? "Thu hồi" : "Xoá tin này", () => thuHoi(m, id), "do") : null, !toi ? muc("flag", "Báo cáo", () => B.report([...goc(id), "tin", m.id].join("/"), trichTin(m)), "do") : null);
  document.body.append(e); const r = bong.getBoundingClientRect(), w = e.offsetWidth, hh = e.offsetHeight, y = r.bottom + 8 + hh < innerHeight - 8 ? r.bottom + 8 : Math.max(8, r.top - hh - 8);
  e.style.left = Math.min(innerWidth - w - 10, Math.max(10, toi ? r.right - w : r.left)) + "px"; e.style.top = y + "px"; bong.classList.add("chon");
  const ngoai = ev => { if (!e.contains(ev.target)) dongMenu(); }, phim = ev => { if (ev.key === "Escape") dongMenu(); }, t = setTimeout(() => { document.addEventListener("pointerdown", ngoai, true); document.addEventListener("keydown", phim); }, 0);
  menu = { e, off() { clearTimeout(t); bong.classList.remove("chon"); document.removeEventListener("pointerdown", ngoai, true); document.removeEventListener("keydown", phim); } };
}
async function thuHoi(m, id) {
  const f = F(), x = id === DD ? T.dd : tim(id), cuoi = x && x.tinCuoi && x.tinCuoi.at === m.at && x.tinCuoi.tu === m.tu;
  try { await f.deleteDoc(refTin(id, m.id)); if (cuoi && m.tu === S.uid) await f.updateDoc(refHT(id), { tinCuoi: { tu: S.uid, noiDung: "Đã thu hồi một tin nhắn", at: m.at } }); if (id === DD && S.isAdmin && T.dd.ghim && T.dd.ghim.id === m.id) f.updateDoc(refHT(DD), { ghim: f.deleteField() }); } catch (e) { toast("Chưa thu hồi được."); }
}
/* ảnh nhỏ của người đã xem nằm dưới tin cuối cùng họ đọc; tin của mình chưa ai xem thì ghi "Đã gửi" */
function veDaXem() {
  const c = T.c, id = T.mo; if (!c || !c.tins) return; c.tins.querySelectorAll(".tn-xem").forEach(e => e.remove());
  const x = id !== DD && tim(id), ds = T.tin.filter(m => !R.blocked(m.tu)); if (!x || !ds.length) return; const cuoi = ds[ds.length - 1], theo = new Map();
  for (const u of x.members) { if (u === S.uid) continue; const t = (x.daDoc || {})[u] || 0; let k = null; for (const m of ds) if (m.at <= t || m.tu === u) k = m; if (k && (k.tu === S.uid || k === cuoi) && cuoi.tu === S.uid) theo.set(k.id, (theo.get(k.id) || []).concat(u)); }
  const gan = (m, ...k) => { const e = c.tins.querySelector(`[data-id="${CSS.escape(m)}"]`); if (e) e.after(h("p", { class: "tn-xem" }, ...k)); };
  theo.forEach((us, m) => gan(m, h("span", { class: "sr", text: "Đã xem" }), ...us.slice(0, 6).map(u => B.avatarOf(u, "ti"))));
  if (cuoi.tu === S.uid && !theo.has(cuoi.id)) gan(cuoi.id, cuoi.dangGui ? "Đang gửi…" : "Đã gửi");
}

/* ================= BẢNG THÔNG TIN ================= */
function batTT(mo) { const k = T.c.khung; if (hep.matches || innerWidth < 1100) { k.classList.toggle("xem-tt", mo || undefined); if (mo) k.classList.add("xem-tt"); } else { T.tt = mo ? true : !T.tt; k.classList.toggle("co-tt", T.tt); } veTT(); }
function veAnhGui() { const e = T.c.anhGui; if (!e) return; const ds = T.tin.filter(m => B.fid(m.anh) && !R.blocked(m.tu)).reverse(), sig = ds.map(m => m.anh).join(); if (e.dataset.s === sig && e.firstChild) return; e.dataset.s = sig; const xem = ds.map(m => ({ tep: m.anh })); e.replaceChildren(...(ds.length ? ds.slice(0, 12).map((m, i) => h("button", { type: "button", "aria-label": "Xem ảnh", onclick: () => B.viewer(xem, i) }, B.mediaEl("img", m.anh, { alt: "" }))) : [h("p", { class: "hint", text: "Chưa có ảnh nào." })])); }
function veTT() {
  const c = T.c, id = T.mo, x = id === DD ? DD : tim(id); if (!c || !x) return; const nhom = x !== DD && x.loai === "nhom", rieng = x !== DD && !nhom;
  const sub = h("p", { class: "hint", text: x === DD ? "Mọi học sinh đã đăng nhập đều ở đây" : nhom ? x.members.length + " thành viên" : "" }), o = rieng ? nguoiKia(x) : null;
  if (rieng) B.users.get(o).then(p => { sub.textContent = [p && p.lop && "Lớp " + p.lop, p && p.ma && "Mã " + p.ma].filter(Boolean).join(" · "); });
  const muc = (t, ...k) => h("section", { class: "tn-m" }, h("h4", { text: t }), ...k), kq = h("div", { class: "tn-kq" }), nutTron = (ic, t, fn) => h("button", { type: "button", class: "tn-nt", onclick: fn }, h("i", null, icon(ic)), h("span", { text: t }));
  const q = h("input", { type: "search", placeholder: "Tìm trong đoạn chat", "aria-label": "Tìm trong đoạn chat", oninput: () => { const v = q.value.trim().toLowerCase(); kq.replaceChildren(); if (v.length < 2) return; const ds = T.tin.filter(m => (m.noiDung || "").toLowerCase().includes(v)).reverse().slice(0, 20); kq.append(...ds.map(m => h("button", { type: "button", onclick: () => toiTin(m.id) }, h("b", null, m.tu === S.uid ? "Bạn" : B.nameEl(m.tu), " · " + mocGio(m.at)), h("span", { text: m.noiDung.slice(0, 120) }))), h("p", { class: "hint", text: ds.length ? "" : "Không thấy trong " + T.tin.length + " tin gần nhất. Cuộn lên để tải thêm tin cũ." })); } });
  const sua = f => F().updateDoc(refHT(id), f).catch(() => toast("Chưa lưu được."));
  c.anhGui = h("div", { class: "tn-anh" });
  c.tt.replaceChildren(...[h("header", { class: "tn-ttd" }, h("button", { class: "icon-btn", type: "button", "aria-label": "Đóng thông tin", onclick: () => { if (c.khung.classList.contains("xem-tt")) c.khung.classList.remove("xem-tt"); else batTT(); } }, icon("back"))),
    h("div", { class: "tn-the" }, anhDoan(x, "lon"), tenDoan(x, h("b")), sub, h("div", { class: "tn-nts" }, rieng ? nutTron("user", "Trang cá nhân", () => B.go("ho-so-" + o)) : null, nhom ? nutTron("adduser", "Thêm bạn", () => themVaoNhom(x)) : null, nhom ? nutTron("edit", "Đổi tên", () => doiNhom(x)) : null, nutTron("search", "Tìm tin", () => q.focus()))),
    muc("Tìm trong đoạn chat", h("label", { class: "tn-tim" }, icon("search"), q), kq),
    x === DD ? muc("Nội quy", h("ul", { class: "tn-nq" }, h("li", { text: "Nói với nhau như ở trong lớp: thẳng thắn nhưng tử tế." }), h("li", { text: "Không đăng số điện thoại, địa chỉ, điểm số của người khác." }), h("li", { text: "Thấy điều không ổn, giữ vào tin đó rồi chọn Báo cáo." })), T.dd && T.dd.ghim && S.isAdmin ? h("button", { type: "button", class: "btn-soft", text: "Bỏ ghim tin", onclick: () => sua({ ghim: F().deleteField() }) }) : null, h("button", { type: "button", class: "btn-link", text: "Xem chủ đề của diễn đàn cũ", onclick: chuDeCu }))
      : muc("Màu đoạn chat", h("div", { class: "tn-mau", role: "radiogroup", "aria-label": "Màu đoạn chat" }, ...Object.entries(MAU).map(([k, [t, m]]) => h("button", { type: "button", role: "radio", "aria-checked": String((x.mau || "xanh") === k), "aria-label": t, title: t, style: "--m:" + m, onclick: () => sua({ mau: k }) })))),
    nhom ? muc("Thành viên", h("div", { class: "tn-ds2" }, ...x.members.map(u => h("div", { class: "tn-ng" }, h("button", { type: "button", class: "tn-avn", "aria-label": "Xem bạn này", onclick: () => theNguoi(u) }, B.avatarOf(u, "md")), h("span", null, B.nameEl(u), h("small", { text: u === x.taoBoi ? "Tạo nhóm" : u === S.uid ? "Bạn" : "" })), x.taoBoi === S.uid && u !== S.uid ? armed("Bỏ khỏi nhóm", "Bỏ khỏi nhóm", () => sua({ members: F().arrayRemove(u) })) : null)))) : null,
    muc("Ảnh đã gửi", c.anhGui),
    x === DD ? null : muc("Riêng tư", nhom ? armed("Rời nhóm", "Rời nhóm", async () => { await sua({ members: F().arrayRemove(S.uid) }); }, "btn-soft") : h("div", { class: "stack", style: "gap:8px" }, h("button", { type: "button", class: "btn-soft", text: "Báo cáo đoạn chat", onclick: () => B.report("hoiThoai/" + id, "Báo cáo cuộc trò chuyện") }), armed("Chặn bạn này", "Chặn bạn này", () => { R.chan(o); dong(); veDanhSach(); }, "btn-soft")))].filter(Boolean));
  veAnhGui();
}
/* thẻ nhỏ khi chạm vào một người trong diễn đàn hoặc nhóm */
async function theNguoi(u) {
  if (u === S.uid) return B.go("ho-so-" + u); const p = await B.users.get(u), box = h("div", { class: "stack", style: "align-items:center;text-align:center" }), nut = h("div", { class: "tn-hn" });
  const ve = () => { const r = R.relWith(u); nut.replaceChildren(!r ? h("button", { type: "button", class: "n3 xanh", onclick: async () => { await R.gui(u); setTimeout(ve, 500); } }, icon("adduser"), "Kết bạn") : r.trangThai === "ban" ? h("button", { type: "button", class: "n3 xanh", onclick: () => { m.close(); B.openDirect(u); } }, icon("chat"), "Nhắn tin") : r.den === S.uid ? h("button", { type: "button", class: "n3 xanh", text: "Đồng ý kết bạn", onclick: () => R.dongY(r).then(() => setTimeout(ve, 400)) }) : h("button", { type: "button", class: "n3", disabled: true, text: "Đã gửi lời mời" }), h("button", { type: "button", class: "n3 trang", text: "Trang cá nhân", onclick: () => { m.close(); B.go("ho-so-" + u); } })); };
  box.append(B.avatarEl(p, "lg"), h("h3", { text: (p && p.ten) || "Người dùng" }), h("p", { class: "hint", text: (p && p.lop && "Lớp " + p.lop) || "" }), nut, h("div", { class: "chips", style: "justify-content:center" }, h("button", { type: "button", class: "btn-link", text: "Báo cáo", onclick: () => { m.close(); B.report("users/" + u, (p && p.ten) || ""); } }), armed("Chặn", "Chặn người này", () => { m.close(); R.chan(u); T.nho.clear(); veTin(); veDanhSach(); }))); ve();
  const m = B.modal("", box, { noFocus: true });
}
async function chuDeCu() {
  const f = F(), box = h("div", { class: "stack" }, h("p", { class: "hint", text: "Đang tải…" })); B.modal("Diễn đàn cũ", box, { wide: true, noFocus: true });
  try {
    const sn = await f.getDocs(f.query(f.collection(f.db, "dienDan"), f.orderBy("at", "desc"), f.limit(60))), ds = sn.docs.filter(d => !R.blocked(d.data().tacGia)); box.replaceChildren(ds.length ? h("p", { class: "hint", text: "Chỉ để đọc lại. Chuyện mới thì nói ở diễn đàn trường nhé." }) : h("p", { class: "empty", text: "Diễn đàn cũ chưa có chủ đề nào." }));
    for (const d of ds) { const t = d.data(), tl = h("div", { class: "stack" }), dt = h("details", { class: "tn-cu" }, h("summary", { text: t.tieuDe }), h("p", { style: "white-space:pre-wrap", text: t.noiDung }), h("small", { class: "hint" }, B.nameEl(t.tacGia), " · " + lau(t.at)), tl); let da = false;
      dt.addEventListener("toggle", async () => { if (da || !dt.open || !t.soTraLoi) return; da = true; try { const r = await f.getDocs(f.query(f.collection(f.db, "dienDan", d.id, "traLoi"), f.orderBy("at", "asc"), f.limit(100))); tl.append(...r.docs.map(y => h("p", { class: "tn-cutl" }, B.nameEl(y.data().tacGia), ": " + y.data().noiDung))); } catch (e) {} }); box.append(dt); }
  } catch (e) { box.replaceChildren(h("p", { class: "empty", text: "Chưa tải được." })); }
}

/* ================= DẤU CỘNG: KẾT BẠN, TẠO NHÓM ================= */
let veThem = null;
function them(tab) {
  if (!cloud()) return; const box = h("div", { class: "stack tn-them" }), than = h("div", { class: "stack" });
  const chon = h("div", { class: "seg" }, ...[["ban", "Kết bạn"], ["nhom", "Tạo nhóm"]].map(([k, t]) => h("label", null, h("input", { type: "radio", name: "tnthem", checked: k === tab ? true : null, onchange: () => { tab = k; ve(); } }), h("span", { text: t }))));
  const ve = () => { veThem = null; than.replaceChildren(); (tab === "ban" ? tabBan : tabNhom)(than, () => m.close()); };
  box.append(chon, than); const m = B.modal("Thêm vào Tin nhắn", box, { noFocus: true, onClose: () => { veThem = null; } }); ve();
}
function tabBan(w, dongLai) {
  const p = S.profile || {}, cua = h("div", { class: "tn-ma" });
  const veMa = () => { if (S.profile.ma) { cua.replaceChildren(h("div", null, h("small", { text: "Mã của bạn, gửi cho bạn bè để họ tìm thấy bạn" }), h("b", { text: S.profile.ma })), h("button", { class: "btn-soft", type: "button", onclick: () => navigator.clipboard.writeText(S.profile.ma).then(() => toast("Đã sao chép mã."), () => {}) }, icon("copy"), "Chép mã")); return; }
    const i = h("input", { type: "text", maxlength: 20, placeholder: "Mã thầy cô phát cho bạn", autocapitalize: "characters", autocomplete: "off" }), m2 = h("p", { class: "msg" }); cua.replaceChildren(h("form", { class: "tn-hang1", novalidate: true, onsubmit: async e => { e.preventDefault(); const loi = await B.nhanMa(i.value); if (loi) return msg(m2, loi, "err"); toast("Bạn đã nhận mã " + S.profile.ma + "."); veMa(); } }, h("small", { text: "Bạn chưa có mã học sinh. Nhập mã để bạn bè tìm thấy bạn." }), h("div", null, i, h("button", { class: "btn-soft", type: "submit", text: "Nhận mã" })), m2)); };
  veMa();
  const inp = h("input", { type: "text", maxlength: 20, placeholder: "Mã học sinh của bạn ấy", "aria-label": "Mã học sinh của bạn ấy", autocapitalize: "characters", autocomplete: "off" }), kq = h("div", { class: "tn-ds2" }), nut = h("button", { class: "btn", type: "submit", text: "Tìm" });
  const f = h("form", { class: "tn-hang1", novalidate: true, onsubmit: async e => {
    e.preventDefault(); const ma = B.chuanMa(inp.value); if (!ma) return inp.focus(); nut.disabled = true; const fb = F(); kq.replaceChildren(h("p", { class: "hint", text: "Đang tìm…" }));
    try {
      const sn = /^[A-Z0-9_-]{2,20}$/.test(ma) ? await fb.getDoc(fb.doc(fb.db, "maHocSinh", ma)) : null;
      if (!sn || !sn.exists()) kq.replaceChildren(h("p", { class: "msg err", text: "Chưa có bạn nào dùng mã " + ma + ". Kiểm tra lại mã giúp mình nhé." }));
      else { const u = sn.data().uid, r = R.relWith(u); kq.replaceChildren(nguoi(u, u === S.uid ? h("span", { class: "hint", text: "Là bạn mà" }) : r && r.trangThai === "ban" ? h("button", { class: "btn-soft", type: "button", text: "Nhắn tin", onclick: () => { dongLai(); B.openDirect(u); } }) : r ? h("span", { class: "hint", text: r.den === S.uid ? "Đang chờ bạn đồng ý" : "Đã gửi lời mời" }) : h("button", { class: "btn", type: "button", onclick: ev => { ev.currentTarget.replaceWith(h("span", { class: "hint", text: "Đã gửi lời mời" })); R.gui(u); } }, icon("adduser"), "Kết bạn"))); }
    } catch (er) { kq.replaceChildren(h("p", { class: "msg err", text: "Chưa tìm được. Kiểm tra mạng rồi thử lại." })); } nut.disabled = false;
  } }, h("div", null, inp, nut));
  const ds = h("div", { class: "stack" }); w.append(f, kq, cua, ds); setTimeout(() => { if (!cham.matches) inp.focus(); }, 60);
  veThem = () => {
    const vao = loiMoi(), ra = R.FR.list.filter(r => r.trangThai === "cho" && r.tu === S.uid), ban = R.uids(), nhomMuc = (t, k) => h("section", { class: "tn-m" }, h("h4", { text: t }), h("div", { class: "tn-ds2" }, ...k));
    ds.replaceChildren(...[vao.length ? nhomMuc("Lời mời kết bạn (" + vao.length + ")", vao.map(r => nguoi(r.tu, h("button", { class: "btn", type: "button", text: "Đồng ý", onclick: () => R.dongY(r) }), h("button", { class: "btn-soft", type: "button", text: "Xoá", onclick: () => R.xoa(r) })))) : null,
      ban.length ? nhomMuc("Bạn bè (" + ban.length + ")", ban.map(u => nguoi(u, h("button", { class: "btn-soft", type: "button", text: "Nhắn tin", onclick: () => { dongLai(); B.openDirect(u); } }), armed("Huỷ kết bạn", "Huỷ kết bạn", () => R.xoa(R.relWith(u)))))) : null,
      ra.length ? nhomMuc("Đang chờ trả lời (" + ra.length + ")", ra.map(r => nguoi(r.den, armed("Thu hồi", "Thu hồi lời mời", () => R.xoa(r))))) : null].filter(Boolean));
  }; veThem();
}
const nguoi = (u, ...nut) => { const s2 = h("small"); B.users.get(u).then(p => { s2.textContent = [p && p.lop, p && p.ma].filter(Boolean).join(" · "); }); return h("div", { class: "tn-ng" }, B.avatarOf(u, "md"), h("span", null, B.nameEl(u), s2), ...nut); };
const chonBan = (ds, dem2) => h("div", { class: "tn-ds2 chon" }, ...ds.map(u => h("label", { class: "tn-ng" }, B.avatarOf(u, "md"), h("span", null, B.nameEl(u)), h("input", { type: "checkbox", value: u, onchange: dem2 }))));
const daChon = e => [...e.querySelectorAll("input:checked")].map(x => x.value);
function tabNhom(w, dongLai) {
  const ban = R.uids(); if (!ban.length) { w.append(h("div", { class: "tn-goi" }, be("on"), h("p", { text: "Kết bạn với ít nhất một người rồi mình lập nhóm nhé." }))); return; }
  const ten = h("input", { type: "text", maxlength: 60, placeholder: "Tên nhóm, ví dụ Ôn Hoá 11", "aria-label": "Tên nhóm" }), m2 = h("p", { class: "msg" }), nut = h("button", { class: "n3 xanh", type: "button", text: "Tạo nhóm", disabled: true }), ds = chonBan(ban, () => { const n = daChon(ds).length; nut.disabled = !n; nut.textContent = n ? "Tạo nhóm " + (n + 1) + " người" : "Tạo nhóm"; });
  nut.onclick = async () => { if (R.banned()) return; const t = ten.value.trim(), mem = daChon(ds).slice(0, 49); if (!t) { ten.focus(); return msg(m2, "Đặt tên cho nhóm nhé.", "err"); } nut.disabled = true; try { const f = F(), at = Date.now(), r = await f.addDoc(f.collection(f.db, "hoiThoai"), { members: [S.uid, ...mem], loai: "nhom", ten: t.slice(0, 60), taoBoi: S.uid, capNhat: at, daDoc: { [S.uid]: at }, tinCuoi: { tu: S.uid, noiDung: "Đã tạo nhóm", at } }); dongLai(); choMo(r.id); } catch (e) { nut.disabled = false; msg(m2, "Chưa tạo được nhóm. Hãy thử lại.", "err"); } };
  w.append(ten, h("h4", { text: "Chọn thành viên" }), ds, m2, nut); setTimeout(() => { if (!cham.matches) ten.focus(); }, 60);
}
function themVaoNhom(x) {
  const ban = R.uids().filter(u => !x.members.includes(u)); if (!ban.length) return toast("Bạn bè của bạn đều ở trong nhóm này rồi."); if (x.members.length >= 50) return toast("Nhóm đã đủ 50 người.");
  const nut = h("button", { class: "n3 xanh", type: "button", text: "Thêm vào nhóm", disabled: true, onclick: async () => { try { await F().updateDoc(refHT(x.id), { members: F().arrayUnion(...daChon(ds)) }); m.close(); } catch (e) { toast("Chưa thêm được. Nhóm có tối đa 50 người."); } } }), ds = chonBan(ban, () => { nut.disabled = !daChon(ds).length; }); const m = B.modal("Thêm bạn vào nhóm", h("div", { class: "stack" }, ds, nut), { noFocus: true });
}
function doiNhom(x) {
  const ten = h("input", { type: "text", maxlength: 60, value: x.ten || "" }), tep = h("input", { type: "file", accept: "image/*", hidden: true }), m2 = h("p", { class: "msg" });
  tep.onchange = async () => { const fl = tep.files[0]; if (!fl) return; msg(m2, "Đang tải ảnh…"); try { const a = await B.uploadImage(fl, 400, 90 * 1024); await F().updateDoc(refHT(x.id), { anh: a }); m.close(); } catch (e) { msg(m2, "Chưa đổi được ảnh.", "err"); } };
  const m = B.modal("Tên và ảnh nhóm", h("form", { class: "stack", novalidate: true, onsubmit: async e => { e.preventDefault(); const t = ten.value.trim(); if (!t) return ten.focus(); try { await F().updateDoc(refHT(x.id), { ten: t.slice(0, 60) }); m.close(); } catch (er) { msg(m2, "Chưa đổi được tên.", "err"); } } }, h("label", null, "Tên nhóm", ten), h("label", { class: "btn-soft", style: "flex-direction:row;cursor:pointer;align-self:flex-start" }, icon("image"), "Chọn ảnh nhóm", tep), m2, h("button", { class: "n3 xanh", type: "submit", text: "Lưu" })));
}

/* mở đoạn chat riêng với một người bạn (tạo nếu chưa có) */
const choMo = async id => { for (let i = 0; i < 40 && !tim(id); i++) await new Promise(r => setTimeout(r, 100)); if (S.view !== "tin-nhan") { T.mo = id; B.go("tin-nhan"); } else moChat(id, hep.matches); return id; };
B.openDirect = async uid => {
  if (!cloud()) return ""; const f = F(), id = "d_" + (S.uid < uid ? S.uid + "_" + uid : uid + "_" + S.uid);
  if (!tim(id)) { try { await f.setDoc(refHT(id), { members: [S.uid, uid].sort(), loai: "rieng", taoBoi: S.uid, capNhat: Date.now(), daDoc: {} }); } catch (e) { console.error(e); toast("Chưa mở được đoạn chat."); return ""; } }
  return choMo(id);
};
B.on("friends", () => { dem(); if (S.view === "tin-nhan" && T.c) { theoDoiGhi(); veGhi(); veDanhSach(); } if (veThem) veThem(); });
B.on("data", k => { if (!k || k === "docTin" || k === "chan") { dem(); if (S.view === "tin-nhan" && T.c) veDanhSach(); } });
/* thời gian "5 phút" trong danh sách tự cập nhật */
let phut = 0; if (B.ticks) B.ticks.push(() => { if (S.view === "tin-nhan" && T.c && !document.hidden && ++phut % 240 === 0) { veDanhSach(); veGhi(); } });
})();
