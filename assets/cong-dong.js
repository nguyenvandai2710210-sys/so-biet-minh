/* Nhóm Cộng đồng (cần Firebase): bảng tin, bạn bè (dữ liệu dùng chung), trang cá nhân. Tin nhắn nằm ở tin-nhan.js. */
(() => {
"use strict";
const B = window.SBM, ND = window.ND, { $, h, frag, dm, dmy, newId, msg, toast, armed, str, arr, ago, hhmm, icon } = B;
const S = B.state;
const F = () => B.fb;
const cloud = () => S.mode === "cloud" && S.uid && B.fb;
const pair = (a, b) => a < b ? a + "_" + b : b + "_" + a;
const head = (k, t, lede) => h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", text: lede }) : null);
B.defData("chan", d => ({ ds: arr(d, "ds").filter(x => typeof x === "string").slice(0, 500) }));
const blocked = uid => B.data.chan.ds.includes(uid);
const banned = () => { if (S.banned) { toast("Tài khoản của bạn đang bị tạm khoá phần Cộng đồng. Hãy liên hệ nhóm nghiên cứu."); return true; } return false; };
function gateIfLocal(root, title, text) {
  if (cloud()) return false;
  root.replaceChildren(h("section", { class: "band" }, h("div", { class: "in" }, B.gate(title, text))));
  return true;
}
B.report = (path, trich) => {
  if (!cloud()) return;
  const sel = h("select", null, ...["Nội dung không phù hợp", "Bắt nạt, xúc phạm", "Thông tin sai sự thật", "Lừa đảo, spam", "Khác"].map(t => h("option", { text: t })));
  const note = h("textarea", { maxlength: 300, rows: 3, placeholder: "Mô tả thêm (không bắt buộc)" });
  const f = h("form", { novalidate: true }, h("label", null, "Lý do", sel), h("label", null, "Ghi chú", note), h("button", { class: "btn red", type: "submit", text: "Gửi báo cáo" }));
  const m = B.modal("Báo cáo nội dung", f);
  f.onsubmit = async e => { e.preventDefault(); try { await F().addDoc(F().collection(F().db, "baoCao"), { tu: S.uid, duongDan: path, trich: str(trich, 300), lyDo: sel.value, ghiChu: note.value.trim().slice(0, 300), at: Date.now() }); toast("Đã gửi báo cáo. Quản trị viên sẽ xem xét."); m.close(); } catch (er) { toast("Chưa gửi được báo cáo."); } };
};

/* ---------- bạn bè (dùng chung) ---------- */
const FR = { list: [], sub: null, ready: false };
function subFriends() {
  if (FR.sub || !cloud()) return;
  const f = F();
  FR.sub = B.sub(f.onSnapshot(f.query(f.collection(f.db, "banBe"), f.where("members", "array-contains", S.uid)), sn => {
    FR.list = sn.docs.map(d => Object.assign({ id: d.id }, d.data())); FR.ready = true;
    B.emit("friends");
  }, () => {}));
}
B.on("auth", () => { FR.sub = null; FR.list = []; FR.ready = false; FD.sub = null; if (cloud()) subFriends(); });
const other = r => r.members.find(x => x !== S.uid);
const friendsUids = () => FR.list.filter(r => r.trangThai === "ban").map(other).filter(u => !blocked(u));
const relWith = uid => FR.list.find(r => r.members.includes(uid));
async function sendRequest(uid) {
  if (banned()) return;
  if (uid === S.uid) return toast("Đây là mã của chính bạn.");
  if (relWith(uid)) return toast(relWith(uid).trangThai === "ban" ? "Hai bạn đã là bạn bè." : relWith(uid).den === S.uid ? "Bạn ấy đã gửi lời mời cho bạn. Hãy bấm Đồng ý." : "Lời mời của bạn đang chờ trả lời.");
  const f = F();
  try { await f.setDoc(f.doc(f.db, "banBe", pair(S.uid, uid)), { members: [S.uid, uid].sort(), tu: S.uid, den: uid, trangThai: "cho", at: Date.now() }); B.notify(uid, { loai: "loiMoi", noiDung: "đã gửi lời mời kết bạn.", lienKet: "ban-be" }); toast("Đã gửi lời mời kết bạn."); }
  catch (e) { toast("Chưa gửi được lời mời."); }
}
async function acceptReq(r) { const f = F(); await f.updateDoc(f.doc(f.db, "banBe", r.id), { trangThai: "ban", at: Date.now() }); B.notify(r.tu, { loai: "chapNhan", noiDung: "đã đồng ý kết bạn.", lienKet: "ho-so-" + S.uid }); toast("Hai bạn đã là bạn bè."); }
async function removeRel(r) { const f = F(); await f.deleteDoc(f.doc(f.db, "banBe", r.id)).catch(() => toast("Chưa thực hiện được.")); }
function blockUser(uid) { if (!blocked(uid)) { B.data.chan.ds.push(uid); B.save("chan"); } const r = relWith(uid); if (r) removeRel(r); toast("Đã chặn. Bạn sẽ không thấy nội dung của người này nữa."); }
/* tin-nhan.js dùng lại phần bạn bè này */
B.ban = { FR, other, blocked, banned, uids: friendsUids, relWith, gui: sendRequest, dongY: acceptReq, xoa: removeRel, chan: blockUser };

/* ---------- ảnh tải lên ---------- */
async function uploadImage(file, max, bytes) { const b = await B.toJpeg(file, max || 1280, false, bytes || 450 * 1024); return B.files.put(b, { ten: "anh.jpg", loai: "image/jpeg", congKhai: true }); }
B.uploadImage = uploadImage;

/* ================= BẢNG TIN ================= */
const FD = { sub: null, els: new Map(), open: new Set(), root: null };
const ytOk = u => typeof u === "string" && /^https:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\//.test(u) ? u.slice(0, 200) : "";
function postEl(id, d) {
  const el = h("article", { class: "card post" }), body = h("div", { class: "stack", style: "gap:10px" });
  const likeB = h("button", { type: "button" }), cmtB = h("button", { type: "button" }), cbox = h("div", { class: "comments", hidden: true });
  const more = h("button", { class: "icon-btn more", type: "button", "aria-label": "Tuỳ chọn" }, icon("more"));
  const who = h("div", null, B.nameEl(d.tacGia), h("small", { text: ago(d.at) + " · Cả trường" }));
  who.firstChild.onclick = () => B.go("ho-so-" + d.tacGia);
  el.append(h("div", { class: "ph" }, h("span", { style: "cursor:pointer", onclick: () => B.go("ho-so-" + d.tacGia) }, B.avatarOf(d.tacGia, "md")), who, more), body, h("div", { class: "pact" }, likeB, cmtB), cbox);
  if (d.noiDung) body.append(h("p", { class: "txt", text: d.noiDung }));
  const imgs = arr(d, "anh").filter(B.fid).slice(0, 4);
  if (imgs.length) { const g = h("div", { class: "pgrid n" + imgs.length }); const items = imgs.map(t => ({ tep: t, cap: "", sub: "" })); imgs.forEach((t, i) => g.append(B.photoTile(t, null, () => B.viewer(items, i), ""))); body.append(g); }
  if (ytOk(d.video)) body.append(h("a", { class: "ytcard", href: d.video, target: "_blank", rel: "noopener noreferrer" }, h("span", { class: "yt" }), h("span", { text: "Xem video trên YouTube ↗" })));
  more.onclick = () => {
    const mine = d.tacGia === S.uid, list = h("div", { class: "stack", style: "gap:4px" });
    if (mine || S.isAdmin) list.append(armed("Xoá bài viết", "Xoá bài viết", async () => { m.close(); await F().deleteDoc(F().doc(F().db, "baiDang", id)).catch(() => toast("Chưa xoá được.")); }, "btn-soft"));
    if (!mine) list.append(h("button", { class: "btn-soft", type: "button", text: "Báo cáo bài viết", onclick: () => { m.close(); B.report("baiDang/" + id, d.noiDung); } }), h("button", { class: "btn-soft", type: "button", text: "Chặn người này", onclick: () => { m.close(); blockUser(d.tacGia); } }));
    const m = B.modal("Bài viết", list);
  };
  let cur = d;
  likeB.onclick = async () => { if (banned()) return; const f = F(), liked = arr(cur, "thich").includes(S.uid); try { await f.updateDoc(f.doc(f.db, "baiDang", id), { thich: liked ? f.arrayRemove(S.uid) : f.arrayUnion(S.uid) }); if (!liked) B.notify(cur.tacGia, { loai: "thich", noiDung: "đã thích bài viết của bạn.", lienKet: "bang-tin" }); } catch (e) { toast("Chưa thực hiện được."); } };
  let csub = null;
  const openC = () => {
    cbox.hidden = !cbox.hidden; if (cbox.hidden) { FD.open.delete(id); if (csub) { csub(); csub = null; } return; }
    FD.open.add(id);
    const list = h("div", { class: "stack", style: "gap:8px" }), inp = h("input", { type: "text", maxlength: 500, placeholder: "Viết bình luận…" });
    const send = h("button", { class: "send", type: "button", "aria-label": "Gửi bình luận" }, icon("send"));
    const doSend = async () => { const t = inp.value.trim(); if (!t || banned()) return; inp.value = ""; const f = F(); try { await f.addDoc(f.collection(f.db, "baiDang", id, "binhLuan"), { tacGia: S.uid, noiDung: t.slice(0, 500), at: Date.now() }); await f.updateDoc(f.doc(f.db, "baiDang", id), { soBL: f.increment(1) }); B.notify(cur.tacGia, { loai: "binhLuan", noiDung: "đã bình luận: " + t.slice(0, 60), lienKet: "bang-tin" }); } catch (e) { toast("Chưa gửi được bình luận."); } };
    send.onclick = doSend; inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); doSend(); } };
    cbox.replaceChildren(list, h("div", { class: "composer", style: "align-items:center" }, B.avatarEl(S.profile, "sm"), inp, send));
    const f = F();
    csub = f.onSnapshot(f.query(f.collection(f.db, "baiDang", id, "binhLuan"), f.orderBy("at", "asc"), f.limit(60)), sn => {
      list.replaceChildren();
      sn.docs.forEach(x => { const c = x.data(); if (blocked(c.tacGia)) return; list.append(h("div", { class: "cmt" }, B.avatarOf(c.tacGia, "sm"), h("div", { class: "bb" }, B.nameEl(c.tacGia), c.noiDung), (c.tacGia === S.uid || S.isAdmin) ? armed("Xoá", "Xoá bình luận", async () => { await f.deleteDoc(f.doc(f.db, "baiDang", id, "binhLuan", x.id)).catch(() => {}); f.updateDoc(f.doc(f.db, "baiDang", id), { soBL: f.increment(-1) }).catch(() => {}); }) : null)); });
      if (!sn.size) list.append(h("p", { class: "hint", text: "Chưa có bình luận. Hãy là người đầu tiên." }));
    }, () => {});
    B.sub(() => csub && csub());
  };
  cmtB.onclick = openC;
  const upd = nd => { cur = nd; const liked = arr(nd, "thich").includes(S.uid); likeB.className = liked ? "on" : ""; likeB.replaceChildren(icon("heart"), String(arr(nd, "thich").length || "") + " Thích"); cmtB.replaceChildren(icon("chat"), String(nd.soBL || "") + " Bình luận"); };
  upd(d);
  if (FD.open.has(id)) openC();
  return { el, upd };
}
B.postEl = postEl;
function composer(onDone) {
  const ta = h("textarea", { maxlength: 2000, rows: 3, placeholder: "Bạn đang nghĩ gì về việc học hôm nay?" });
  const files = h("input", { type: "file", accept: "image/*", multiple: true, style: "display:none" });
  const yt = h("input", { type: "url", placeholder: "Dán đường dẫn video YouTube (không bắt buộc)", hidden: true });
  const prev = h("div", { class: "thumbs" }); let picked = [];
  const draw = () => { prev.replaceChildren(); picked.forEach((f, i) => { const u = URL.createObjectURL(f); prev.append(h("div", { style: "position:relative" }, B.photoTile(u, null, null), h("button", { class: "btn-soft", type: "button", style: "position:absolute;top:6px;right:6px;padding:2px 8px", text: "×", onclick: () => { picked.splice(i, 1); draw(); } }))); }); };
  files.onchange = () => { picked = picked.concat([...files.files]).slice(0, 4); files.value = ""; draw(); };
  const post = h("button", { class: "btn sm", type: "button", text: "Đăng" }), m = h("p", { class: "msg" });
  post.onclick = async () => {
    if (banned()) return;
    const t = ta.value.trim(), v = yt.value.trim();
    if (v && !ytOk(v)) return msg(m, "Đường dẫn video cần là đường dẫn YouTube bắt đầu bằng https://", "err");
    if (!t && !picked.length && !v) return msg(m, "Viết vài dòng hoặc thêm ảnh trước khi đăng.", "err");
    post.disabled = true; msg(m, picked.length ? "Đang tải ảnh…" : "Đang đăng…");
    try {
      const anh = []; for (const f of picked) anh.push(await uploadImage(f));
      const f = F(); await f.addDoc(f.collection(f.db, "baiDang"), { tacGia: S.uid, noiDung: t.slice(0, 2000), anh, video: ytOk(v), at: Date.now(), thich: [], soBL: 0 });
      ta.value = ""; yt.value = ""; yt.hidden = true; picked = []; draw(); msg(m, "Đã đăng.", "ok"); if (onDone) onDone();
    } catch (e) { msg(m, "Chưa đăng được. Hãy thử lại.", "err"); }
    post.disabled = false;
  };
  return h("div", { class: "card stack", style: "gap:12px" }, h("div", { class: "composer" }, B.avatarEl(S.profile, "md"), ta), prev, yt,
    h("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap" }, h("label", { class: "btn-soft", style: "flex-direction:row;color:var(--link);font-size:15px;cursor:pointer" }, icon("image"), "Ảnh", files), h("button", { class: "btn-soft", type: "button", text: "Video YouTube", onclick: () => { yt.hidden = !yt.hidden; if (!yt.hidden) yt.focus(); } }), h("span", { style: "flex:1" }), post), m);
}
function feedShow(root) {
  if (gateIfLocal(root, "Bảng tin của trường", "Đăng nhập để xem bài viết của các bạn, đăng ảnh, thích và bình luận.")) return;
  if (FD.root !== root || !root.querySelector(".feed")) {
    FD.root = root; FD.els.clear();
    const list = h("div", { class: "stack", "data-list": "1" });
    root.replaceChildren(h("section", { class: "band" }, h("div", { class: "in" }, head("Bảng tin", "Chia sẻ hành trình học tập.", "Bài viết hiển thị với mọi học sinh đã đăng nhập. Hãy viết điều bạn muốn cả trường cùng đọc."), h("div", { class: "feed" }, composer(), list))));
  }
  if (!FD.sub) {
    const f = F();
    FD.sub = B.sub(f.onSnapshot(f.query(f.collection(f.db, "baiDang"), f.orderBy("at", "desc"), f.limit(40)), sn => {
      const list = FD.root && FD.root.querySelector("[data-list]"); if (!list) return;
      const keep = new Set();
      sn.docs.forEach(x => { const d = x.data(); if (blocked(d.tacGia)) return; keep.add(x.id); const e = FD.els.get(x.id); if (e) e.upd(d); else FD.els.set(x.id, postEl(x.id, d)); });
      for (const [id] of FD.els) if (!keep.has(id)) FD.els.delete(id);
      list.replaceChildren(...[...keep].map(id => FD.els.get(id).el));
      if (!keep.size) list.append(h("div", { class: "card" }, h("p", { class: "empty", text: "Chưa có bài viết nào. Hãy là người đầu tiên chia sẻ." })));
    }, () => toast("Chưa tải được bảng tin. Kiểm tra quy tắc bảo mật Firestore.")));
  }
}
B.view("bang-tin", { show: feedShow });

/* ================= TRANG CÁ NHÂN ================= */
async function profileShow(root, arg) {
  const uid = arg || S.uid;
  if (!cloud()) {
    const p = B.data.hoSo, w = h("div", { class: "in" });
    root.replaceChildren(h("div", { class: "in" }, h("div", { class: "prof-cover" })), h("section", { class: "band tight" }, w));
    w.append(h("div", { class: "prof-head" }, B.avatarEl({ ten: p.ten || "Bạn", avatar: p.avatar }, "lg"), h("div", { class: "info" }, h("h2", { text: p.ten || "Hồ sơ của bạn" }), h("p", { class: "hint", text: [p.lop, p.gioiThieu].filter(Boolean).join(" · ") || "Thêm biệt danh, lớp và giới thiệu trong Cài đặt." })), h("div", { class: "acts" }, h("a", { class: "btn sm", href: "#cai-dat", text: "Chỉnh sửa hồ sơ" }))));
    if (p.bia) B.files.url(p.bia).then(u => { if (u) root.querySelector(".prof-cover").append(h("img", { src: u, alt: "" })); });
    w.append(h("div", { style: "margin-top:24px" }, B.gate("Trang cá nhân đầy đủ", "Đăng nhập để đăng bài, đăng ảnh lên trang cá nhân và kết bạn.")));
    return;
  }
  const f = F();
  root.replaceChildren(h("p", { class: "empty", text: "Đang tải…" }));
  let p; try { const sn = await f.getDoc(f.doc(f.db, "users", uid)); p = sn.exists() ? Object.assign({ uid }, sn.data()) : null; } catch (e) { p = null; }
  if (!p) { root.replaceChildren(h("section", { class: "band" }, h("div", { class: "in" }, h("p", { class: "empty", text: "Không tìm thấy trang cá nhân này." })))); return; }
  B.users.put(uid, p);
  const me = uid === S.uid, cover = h("div", { class: "prof-cover" }), w = h("div", { class: "in" });
  if (B.fid(p.bia)) B.files.url(p.bia).then(u => { if (u) cover.append(h("img", { src: u, alt: "" })); });
  root.replaceChildren(h("div", { class: "in" }, cover), h("section", { class: "band tight" }, w));
  const acts = h("div", { class: "acts" });
  if (me) acts.append(h("a", { class: "btn sm", href: "#cai-dat", text: "Chỉnh sửa hồ sơ" }));
  else {
    const r = relWith(uid);
    if (!r) acts.append(h("button", { class: "btn sm", type: "button", text: "Kết bạn", onclick: () => sendRequest(uid).then(() => profileShow(root, arg)) }));
    else if (r.trangThai === "ban") acts.append(h("button", { class: "btn sm", type: "button", text: "Nhắn tin", onclick: () => B.openDirect(uid) }), h("span", { class: "chip", text: "Bạn bè" }));
    else if (r.den === S.uid) acts.append(h("button", { class: "btn sm", type: "button", text: "Chấp nhận lời mời", onclick: () => acceptReq(r).then(() => profileShow(root, arg)) }));
    else acts.append(h("span", { class: "chip", text: "Đã gửi lời mời" }));
    acts.append(h("button", { class: "btn-soft", type: "button", text: "Báo cáo", onclick: () => B.report("users/" + uid, p.ten) }));
  }
  const stats = h("div", { class: "prof-stats" });
  w.append(h("div", { class: "prof-head" }, B.avatarEl(p, "lg"), h("div", { class: "info" }, h("h2", { text: p.ten || "Người dùng" }), h("p", { class: "hint", text: [p.lop && "Lớp " + p.lop, p.ma && "Mã " + p.ma, p.ngaySinh && "Sinh ngày " + dmy(p.ngaySinh)].filter(Boolean).join(" · ") }), stats), acts));
  if (p.gioiThieu) w.append(h("p", { class: "lede", style: "margin:18px 10px 0", text: p.gioiThieu }));
  const tabs = h("div", { class: "seg filters", style: "max-width:360px;margin:26px 0 18px" }), content = h("div");
  let tab = "bai";
  for (const [k, t] of [["bai", "Bài viết"], ["anh", "Ảnh"]]) tabs.append(h("label", null, h("input", { type: "radio", name: "ptab", checked: k === "bai" ? true : null, onchange: () => { tab = k; draw(); } }), h("span", { text: t })));
  w.append(tabs);
  if (me) w.append(h("div", { class: "feed", style: "margin-bottom:16px" }, composer(() => load())));
  w.append(content);
  let posts = [];
  const draw = () => {
    content.replaceChildren();
    if (tab === "bai") { const fd = h("div", { class: "feed" }); if (!posts.length) fd.append(h("div", { class: "card" }, h("p", { class: "empty", text: "Chưa có bài viết nào." }))); posts.forEach(x => fd.append(postEl(x.id, x).el)); content.append(fd); }
    else { const imgs = posts.flatMap(x => arr(x, "anh").filter(B.fid)); const g = h("div", { class: "igrid" }); const items = imgs.map(t => ({ tep: t })); imgs.forEach((t, i) => g.append(B.photoTile(t, null, () => B.viewer(items, i), "sq"))); if (!imgs.length) content.append(h("p", { class: "empty", text: "Chưa có ảnh nào." })); content.append(g); }
  };
  const load = async () => { try { const sn = await f.getDocs(f.query(f.collection(f.db, "baiDang"), f.where("tacGia", "==", uid), f.limit(60))); posts = sn.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => b.at - a.at); } catch (e) { posts = []; } stats.replaceChildren(h("span", null, h("b", { text: String(posts.length) }), " bài viết"), me ? h("span", null, h("b", { text: String(FR.list.filter(r => r.trangThai === "ban").length) }), " bạn bè") : null); draw(); };
  load();
}
B.view("ho-so", { show: profileShow });
})();
