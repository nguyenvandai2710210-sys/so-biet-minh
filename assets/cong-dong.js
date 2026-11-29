/* Nhóm Cộng đồng (cần Firebase): bảng tin, tin nhắn, diễn đàn, bạn bè, trang cá nhân. */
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
B.on("auth", () => { FR.sub = null; FR.list = []; FR.ready = false; CV.sub = null; CV.list = []; FD.sub = null; FM.sub = null; if (cloud()) subFriends(); });
const other = r => r.members.find(x => x !== S.uid);
const friendsUids = () => FR.list.filter(r => r.trangThai === "ban").map(other).filter(u => !blocked(u));
const relWith = uid => FR.list.find(r => r.members.includes(uid));
async function sendRequest(uid) {
  if (banned()) return;
  if (uid === S.uid) return toast("Đây là mã của chính bạn.");
  if (relWith(uid)) return toast("Hai bạn đã kết nối hoặc đang chờ trả lời.");
  const f = F();
  try { await f.setDoc(f.doc(f.db, "banBe", pair(S.uid, uid)), { members: [S.uid, uid].sort(), tu: S.uid, den: uid, trangThai: "cho", at: Date.now() }); B.notify(uid, { loai: "loiMoi", noiDung: "đã gửi lời mời kết bạn.", lienKet: "ban-be" }); toast("Đã gửi lời mời kết bạn."); }
  catch (e) { toast("Chưa gửi được lời mời."); }
}
async function acceptReq(r) { const f = F(); await f.updateDoc(f.doc(f.db, "banBe", r.id), { trangThai: "ban", at: Date.now() }); B.notify(r.tu, { loai: "chapNhan", noiDung: "đã đồng ý kết bạn.", lienKet: "ho-so-" + S.uid }); toast("Hai bạn đã là bạn bè."); }
async function removeRel(r) { const f = F(); await f.deleteDoc(f.doc(f.db, "banBe", r.id)).catch(() => toast("Chưa thực hiện được.")); }
function blockUser(uid) { if (!blocked(uid)) { B.data.chan.ds.push(uid); B.save("chan"); } const r = relWith(uid); if (r) removeRel(r); toast("Đã chặn. Bạn sẽ không thấy nội dung của người này nữa."); }
B.sendRequest = sendRequest;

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
  if (gateIfLocal(root, "Bảng tin của trường", "Đăng nhập bằng tài khoản Google để xem bài viết của các bạn, đăng ảnh, thích và bình luận.")) return;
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

/* ================= TIN NHẮN ================= */
const CV = { sub: null, list: [], open: null, msub: null, root: null, lastAt: {} };
const unread = c => c.tinCuoi && c.tinCuoi.tu !== S.uid && c.tinCuoi.at > ((c.daDoc || {})[S.uid] || 0);
function subConvs() {
  if (CV.sub) return;
  const f = F();
  CV.sub = B.sub(f.onSnapshot(f.query(f.collection(f.db, "hoiThoai"), f.where("members", "array-contains", S.uid)), sn => {
    CV.list = sn.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.capNhat || 0) - (a.capNhat || 0));
    for (const c of CV.list) { const t = c.tinCuoi; if (t && t.tu !== S.uid && CV.lastAt[c.id] && t.at > CV.lastAt[c.id] && !(CV.open === c.id && !document.hidden)) B.deviceNotify(c.loai === "nhom" ? c.ten : "Tin nhắn mới", t.noiDung || "", "tin-nhan"); CV.lastAt[c.id] = t ? t.at : 1; }
    if (S.view === "tin-nhan") renderConvList();
  }, () => {}));
}
function convTitle(c, nameEl, avEl) {
  if (c.loai === "nhom") { nameEl.textContent = c.ten || "Nhóm"; avEl.replaceChildren(h("span", { class: "avatar md", style: "background:linear-gradient(135deg,#5e5ce6,#0a84ff)" }, icon("group"))); return; }
  const o = c.members.find(x => x !== S.uid) || S.uid;
  B.users.get(o).then(p => { nameEl.textContent = (p && p.ten) || "Người dùng"; avEl.replaceChildren(B.avatarEl(p, "md")); });
}
function msgShow(root) {
  if (gateIfLocal(root, "Tin nhắn", "Đăng nhập bằng tài khoản Google để trò chuyện với bạn bè và tạo nhóm học tập.")) return;
  subConvs(); subFriends();
  if (CV.root !== root || !root.querySelector(".mess")) {
    CV.root = root;
    root.replaceChildren(frag(`<section class="band tight"><div class="in"><div class="mess" data-c="mess">
      <div class="list"><div class="lh"><div class="t"><h3>Đoạn chat</h3><div><button class="icon-btn" type="button" data-c="newGroup" aria-label="Tạo nhóm"></button><button class="icon-btn" type="button" data-c="newChat" aria-label="Tin nhắn mới"></button></div></div><input type="search" data-c="q" placeholder="Tìm trong đoạn chat"></div><div class="convs" data-c="convs"></div></div>
      <div class="chat" data-c="chat"><div class="none"><div><h3>Chọn một đoạn chat</h3><p class="hint">Hoặc bắt đầu cuộc trò chuyện mới với bạn bè.</p></div></div></div>
    </div></div></section>`));
    const c = {}; root.querySelectorAll("[data-c]").forEach(x => { c[x.dataset.c] = x; }); CV.c = c;
    c.newChat.append(icon("edit")); c.newGroup.append(icon("group"));
    c.newChat.onclick = () => pickFriends(false); c.newGroup.onclick = () => pickFriends(true);
    c.q.oninput = renderConvList;
  }
  renderConvList();
  if (CV.open) openConv(CV.open, true);
}
function renderConvList() {
  if (!CV.c) return;
  const q = CV.c.q.value.trim().toLowerCase(), box = CV.c.convs; box.replaceChildren();
  const list = CV.list.filter(c => c.loai === "nhom" || !blocked(c.members.find(x => x !== S.uid)));
  if (!list.length) box.append(h("p", { class: "empty", text: FR.ready && !friendsUids().length ? "Hãy kết bạn bằng mã học sinh để bắt đầu trò chuyện." : "Chưa có đoạn chat nào." }));
  for (const c of list) {
    const nm = h("b", { text: "…" }), av = h("span"), last = c.tinCuoi ? (c.tinCuoi.tu === S.uid ? "Bạn: " : "") + (c.tinCuoi.noiDung || "") : "Chưa có tin nhắn";
    const b = h("button", { type: "button", class: "conv" + (CV.open === c.id ? " on" : "") + (unread(c) ? " unread" : "") }, av, h("span", { class: "cx" }, nm, h("small", { text: last + (c.tinCuoi ? " · " + ago(c.tinCuoi.at) : "") })), unread(c) ? h("span", { class: "dot" }) : null);
    convTitle(c, nm, av);
    b.onclick = () => openConv(c.id);
    if (q) nm.dataset.q = "1";
    box.append(b);
    if (q) B.users.get(c.members.find(x => x !== S.uid)).then(p => { const t = (c.loai === "nhom" ? c.ten : p && p.ten) || ""; if (!t.toLowerCase().includes(q)) b.remove(); });
  }
}
function openConv(id, keep) {
  const c = CV.list.find(x => x.id === id); CV.open = id;
  if (!CV.c) return;
  CV.c.mess.classList.add("open");
  if (CV.msub && !keep) { CV.msub(); CV.msub = null; }
  const chat = CV.c.chat; chat.replaceChildren();
  if (!c) { chat.append(h("div", { class: "none", text: "Đang mở…" })); setTimeout(() => { if (CV.list.find(x => x.id === id)) openConv(id); }, 600); return; }
  const nm = h("b", { text: "…" }), av = h("span"), sub = h("small", { text: c.loai === "nhom" ? c.members.length + " thành viên" : "Bạn bè" });
  convTitle(c, nm, av);
  const back = h("button", { class: "icon-btn back", type: "button", "aria-label": "Quay lại", onclick: () => { CV.c.mess.classList.remove("open"); CV.open = null; renderConvList(); } }, icon("back"));
  const info = h("button", { class: "icon-btn", type: "button", "aria-label": "Thông tin", onclick: () => convInfo(c) }, icon("more"));
  const msgs = h("div", { class: "msgs" });
  const ta = h("textarea", { rows: 1, maxlength: 2000, placeholder: "Aa" });
  const img = h("input", { type: "file", accept: "image/*", style: "display:none" });
  const send = h("button", { class: "send", type: "button", "aria-label": "Gửi" }, icon("send"));
  const doSend = async (anh) => {
    if (banned()) return;
    const t = ta.value.trim(); if (!t && !anh) return; ta.value = ""; ta.style.height = "";
    const f = F(), at = Date.now();
    try { await f.addDoc(f.collection(f.db, "hoiThoai", id, "tin"), Object.assign({ tu: S.uid, noiDung: t.slice(0, 2000), at }, anh ? { anh } : {})); await f.updateDoc(f.doc(f.db, "hoiThoai", id), { tinCuoi: { tu: S.uid, noiDung: anh ? "Đã gửi một ảnh" : t.slice(0, 120), at }, capNhat: at, ["daDoc." + S.uid]: at }); }
    catch (e) { toast("Chưa gửi được tin nhắn."); }
  };
  send.onclick = () => doSend();
  ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); doSend(); } };
  ta.oninput = () => { ta.style.height = "auto"; ta.style.height = Math.min(140, ta.scrollHeight) + "px"; };
  img.onchange = async () => { const fl = img.files[0]; img.value = ""; if (!fl) return; try { toast("Đang gửi ảnh…", 1500); const idf = await uploadImage(fl, 1280, 350 * 1024); doSend(idf); } catch (e) { toast("Chưa gửi được ảnh."); } };
  chat.append(h("div", { class: "ch" }, back, av, h("div", null, nm, sub), h("div", { class: "acts" }, info)), msgs, h("div", { class: "cbox" }, h("label", { class: "icon-btn", style: "cursor:pointer", "aria-label": "Gửi ảnh" }, icon("image"), img), ta, send));
  const f = F();
  const markRead = () => { if (!document.hidden && CV.open === id) f.updateDoc(f.doc(f.db, "hoiThoai", id), { ["daDoc." + S.uid]: Date.now() }).catch(() => {}); };
  CV.msub = f.onSnapshot(f.query(f.collection(f.db, "hoiThoai", id, "tin"), f.orderBy("at", "desc"), f.limit(80)), sn => {
    const docs = sn.docs.map(d => Object.assign({ id: d.id }, d.data())).reverse();
    msgs.replaceChildren(); let lastDay = "", lastTu = "";
    for (const m of docs) {
      if (blocked(m.tu)) continue;
      const d = new Date(m.at), day = B.keyOf(d);
      if (day !== lastDay) { msgs.append(h("div", { class: "sep", text: B.longDay(day) })); lastDay = day; lastTu = ""; }
      const me = m.tu === S.uid, bub = h("div", { class: "bub " + (me ? "me" : "other"), title: hhmm(d) });
      if (m.anh && B.fid(m.anh)) bub.append(B.mediaEl("img", m.anh, { alt: "Ảnh", style: "cursor:zoom-in", onclick: function () { B.viewer([{ src: this.src }], 0); } }));
      if (m.noiDung) bub.append(m.noiDung);
      if (!me && c.loai === "nhom" && lastTu !== m.tu) msgs.append(h("div", { class: "who-name" }, B.nameEl(m.tu)));
      if (!me) msgs.append(h("div", { class: "who-line" }, lastTu === m.tu ? h("span", { style: "width:28px" }) : B.avatarOf(m.tu, "sm"), bub)); else msgs.append(bub);
      lastTu = m.tu;
    }
    if (!docs.length) msgs.append(h("div", { class: "none", text: "Hãy gửi lời chào đầu tiên 👋" }));
    msgs.scrollTop = msgs.scrollHeight; markRead();
  }, () => {});
  B.sub(() => CV.msub && CV.msub());
  renderConvList(); setTimeout(() => ta.focus(), 50);
}
function convInfo(c) {
  const box = h("div", { class: "stack" });
  const ppl = h("div", { class: "people" });
  c.members.forEach(u => ppl.append(h("div", { class: "person" }, B.avatarOf(u, "md"), h("div", null, B.nameEl(u), h("small", { text: u === c.taoBoi ? "Người tạo nhóm" : "" })), h("a", { class: "btn-soft", href: "#ho-so-" + u, text: "Xem trang", onclick: () => m.close() }))));
  box.append(ppl);
  if (c.loai === "nhom") {
    const can = friendsUids().filter(u => !c.members.includes(u));
    if (can.length) { const sel = h("select", null, ...can.map(u => { const o = h("option", { value: u, text: "…" }); B.users.get(u).then(p => { o.textContent = p.ten; }); return o; })); box.append(h("div", { class: "row", style: "align-items:end" }, h("label", null, "Thêm bạn vào nhóm", sel), h("button", { class: "btn sm", type: "button", text: "Thêm", onclick: async () => { await F().updateDoc(F().doc(F().db, "hoiThoai", c.id), { members: F().arrayUnion(sel.value) }).catch(() => toast("Chưa thêm được.")); m.close(); } }))); }
    box.append(armed("Rời nhóm", "Rời nhóm", async () => { await F().updateDoc(F().doc(F().db, "hoiThoai", c.id), { members: F().arrayRemove(S.uid) }).catch(() => {}); m.close(); CV.open = null; msgShow(CV.root); }, "btn-soft"));
  } else { const o = c.members.find(x => x !== S.uid); box.append(h("button", { class: "btn-soft", type: "button", text: "Báo cáo cuộc trò chuyện", onclick: () => { m.close(); B.report("hoiThoai/" + c.id, "Báo cáo cuộc trò chuyện"); } }), h("button", { class: "btn-soft", type: "button", text: "Chặn người này", onclick: () => { m.close(); blockUser(o); } })); }
  const m = B.modal(c.loai === "nhom" ? (c.ten || "Nhóm") : "Thông tin", box);
}
async function openDirect(uid) {
  const f = F(), id = "d_" + pair(S.uid, uid), ref = f.doc(f.db, "hoiThoai", id);
  try { const sn = await f.getDoc(ref); if (!sn.exists()) await f.setDoc(ref, { members: [S.uid, uid].sort(), loai: "rieng", taoBoi: S.uid, capNhat: Date.now(), daDoc: {} }); }
  catch (e) { try { await f.setDoc(ref, { members: [S.uid, uid].sort(), loai: "rieng", taoBoi: S.uid, capNhat: Date.now(), daDoc: {} }); } catch (e2) { return toast("Chưa mở được cuộc trò chuyện."); } }
  CV.open = id; B.go("tin-nhan"); setTimeout(() => openConv(id), 200);
}
B.openDirect = openDirect;
function pickFriends(group) {
  const fr = friendsUids();
  if (!fr.length) { toast("Bạn chưa có bạn bè nào. Hãy kết bạn bằng mã học sinh trước."); B.go("ban-be"); return; }
  const list = h("div", { class: "picklist" });
  fr.forEach(u => { const nm = h("span", { text: "…" }); B.users.get(u).then(p => { nm.textContent = p.ten; }); list.append(group ? h("label", null, h("input", { type: group ? "checkbox" : "radio", name: "pf", value: u }), B.avatarOf(u, "sm"), nm) : h("button", { type: "button", class: "conv", onclick: () => { m.close(); openDirect(u); } }, B.avatarOf(u, "md"), h("span", { class: "cx" }, nm))); });
  const box = h("div", { class: "stack" });
  if (group) {
    const ten = h("input", { type: "text", maxlength: 60, placeholder: "Ví dụ: Nhóm ôn Hoá 11" });
    box.append(h("label", null, "Tên nhóm", ten), h("div", { class: "lab" }, "Chọn thành viên", list), h("button", { class: "btn", type: "button", text: "Tạo nhóm", onclick: async () => {
      const mem = [...list.querySelectorAll("input:checked")].map(x => x.value); if (!ten.value.trim()) return ten.focus(); if (!mem.length) return toast("Chọn ít nhất một bạn.");
      if (banned()) return;
      try { const ref = await F().addDoc(F().collection(F().db, "hoiThoai"), { members: [S.uid, ...mem], loai: "nhom", ten: ten.value.trim().slice(0, 60), taoBoi: S.uid, capNhat: Date.now(), daDoc: {} }); m.close(); CV.open = ref.id; setTimeout(() => openConv(ref.id), 300); } catch (e) { toast("Chưa tạo được nhóm."); }
    } }));
  } else box.append(list);
  const m = B.modal(group ? "Tạo nhóm trò chuyện" : "Tin nhắn mới", box);
}
B.view("tin-nhan", { show: msgShow, hide() { if (CV.msub) { CV.msub(); CV.msub = null; } } });

/* ================= DIỄN ĐÀN ================= */
const FM = { sub: null, list: [], cat: "Tất cả", root: null };
function forumShow(root) {
  if (gateIfLocal(root, "Diễn đàn học sinh", "Đăng nhập bằng tài khoản Google để thảo luận cùng các bạn về học tập, hoạt động và câu lạc bộ của trường.")) return;
  FM.root = root;
  if (!root.querySelector("[data-fl]")) {
    const cats = h("div", { class: "chips", "data-fc": "1" });
    root.replaceChildren(h("section", { class: "band" }, h("div", { class: "in" }, head("Diễn đàn THPT Chuyên Lê Quý Đôn – Nam Nha Trang", "Cùng nhau bàn chuyện trường lớp.", "Hãy lịch sự, tôn trọng bạn bè và không chia sẻ thông tin cá nhân. Bài viết vi phạm sẽ bị gỡ."),
      h("div", { class: "card-head" }, cats, h("button", { class: "btn sm", type: "button", text: "Tạo chủ đề", onclick: newTopic })), h("div", { class: "card" }, h("div", { class: "topics", "data-fl": "1" })))));
  }
  if (!FM.sub) { const f = F(); FM.sub = B.sub(f.onSnapshot(f.query(f.collection(f.db, "dienDan"), f.orderBy("at", "desc"), f.limit(80)), sn => { FM.list = sn.docs.map(d => Object.assign({ id: d.id }, d.data())); renderTopics(); }, () => {})); }
  renderTopics();
}
function renderTopics() {
  const root = FM.root; if (!root) return;
  const cats = root.querySelector("[data-fc]"), box = root.querySelector("[data-fl]"); if (!box) return;
  cats.replaceChildren(); ["Tất cả", ...ND.danhMucDienDan].forEach(c => cats.append(h("button", { type: "button", class: FM.cat === c ? "on" : "", text: c, onclick: () => { FM.cat = c; renderTopics(); } })));
  box.replaceChildren();
  const list = FM.list.filter(t => !blocked(t.tacGia) && (FM.cat === "Tất cả" || t.danhMuc === FM.cat)).sort((a, b) => (b.ghim ? 1 : 0) - (a.ghim ? 1 : 0) || (b.capNhat || b.at) - (a.capNhat || a.at));
  if (!list.length) box.append(h("p", { class: "empty", text: "Chưa có chủ đề nào. Hãy mở đầu cuộc thảo luận." }));
  for (const t of list) {
    const row = h("div", { class: "topic", tabindex: "0", role: "button" }, B.avatarOf(t.tacGia, "md"), h("div", { style: "min-width:0" }, h("b", null, t.ghim ? h("span", { class: "pin", text: "Ghim · " }) : null, t.tieuDe), h("small", null, B.nameEl(t.tacGia), " · " + t.danhMuc + " · " + ago(t.at))), h("div", { class: "stat" }, (t.soTraLoi || 0) + " trả lời", h("br"), arr(t, "thich").length + " thích"));
    row.onclick = () => openTopic(t.id); row.onkeydown = e => { if (e.key === "Enter") openTopic(t.id); };
    box.append(row);
  }
}
function newTopic() {
  if (banned()) return;
  const tieu = h("input", { type: "text", maxlength: 140, placeholder: "Tiêu đề ngắn gọn, rõ ý" }), dm2 = h("select", null, ...ND.danhMucDienDan.map(c => h("option", { text: c }))), nd = h("textarea", { rows: 6, maxlength: 5000, placeholder: "Nội dung bạn muốn thảo luận…" }), m2 = h("p", { class: "msg" });
  const f = h("form", { novalidate: true }, h("label", null, "Tiêu đề", tieu), h("label", null, "Danh mục", dm2), h("label", null, "Nội dung", nd), h("button", { class: "btn", type: "submit", text: "Đăng chủ đề" }), m2);
  const m = B.modal("Chủ đề mới", f, { wide: true });
  f.onsubmit = async e => { e.preventDefault(); if (!tieu.value.trim() || !nd.value.trim()) return msg(m2, "Điền tiêu đề và nội dung.", "err"); try { const now = Date.now(); await F().addDoc(F().collection(F().db, "dienDan"), { tacGia: S.uid, tieuDe: tieu.value.trim().slice(0, 140), noiDung: nd.value.trim().slice(0, 5000), danhMuc: dm2.value, at: now, capNhat: now, soTraLoi: 0, thich: [], ghim: false }); m.close(); toast("Đã đăng chủ đề."); } catch (er) { msg(m2, "Chưa đăng được.", "err"); } };
}
function openTopic(id) {
  const f = F(), t0 = FM.list.find(x => x.id === id); if (!t0) return;
  const body = h("div", { class: "stack" }), replies = h("div", { class: "stack", style: "gap:10px" });
  const likeB = h("button", { class: "btn-soft", type: "button" });
  const upd = t => { const liked = arr(t, "thich").includes(S.uid); likeB.replaceChildren(icon("heart"), (liked ? "Đã thích · " : "Thích · ") + arr(t, "thich").length); likeB.style.color = liked ? "#ff2d55" : ""; };
  upd(t0);
  likeB.onclick = async () => { const t = FM.list.find(x => x.id === id) || t0, liked = arr(t, "thich").includes(S.uid); await f.updateDoc(f.doc(f.db, "dienDan", id), { thich: liked ? f.arrayRemove(S.uid) : f.arrayUnion(S.uid) }).catch(() => {}); upd(Object.assign({}, t, { thich: liked ? arr(t, "thich").filter(x => x !== S.uid) : arr(t, "thich").concat(S.uid) })); };
  const acts = h("div", { class: "chips", style: "gap:8px" }, likeB);
  if (S.isAdmin) acts.append(h("button", { class: "btn-soft", type: "button", text: t0.ghim ? "Bỏ ghim" : "Ghim chủ đề", onclick: async () => { await f.updateDoc(f.doc(f.db, "dienDan", id), { ghim: !t0.ghim }).catch(() => {}); m.close(); } }));
  if (t0.tacGia === S.uid || S.isAdmin) acts.append(armed("Xoá chủ đề", "Xoá chủ đề", async () => { await f.deleteDoc(f.doc(f.db, "dienDan", id)).catch(() => toast("Chưa xoá được.")); m.close(); }, "btn-soft"));
  if (t0.tacGia !== S.uid) acts.append(h("button", { class: "btn-soft", type: "button", text: "Báo cáo", onclick: () => B.report("dienDan/" + id, t0.tieuDe) }));
  const ta = h("textarea", { rows: 3, maxlength: 3000, placeholder: "Viết câu trả lời…" }), sendB = h("button", { class: "btn sm", type: "button", text: "Trả lời" });
  sendB.onclick = async () => { const v = ta.value.trim(); if (!v || banned()) return; ta.value = ""; try { const now = Date.now(); await f.addDoc(f.collection(f.db, "dienDan", id, "traLoi"), { tacGia: S.uid, noiDung: v.slice(0, 3000), at: now }); await f.updateDoc(f.doc(f.db, "dienDan", id), { soTraLoi: f.increment(1), capNhat: now }); B.notify(t0.tacGia, { loai: "traLoi", noiDung: "đã trả lời chủ đề “" + t0.tieuDe.slice(0, 40) + "”", lienKet: "dien-dan" }); } catch (e) { toast("Chưa gửi được câu trả lời."); } };
  body.append(h("div", { class: "post" }, h("div", { class: "ph" }, B.avatarOf(t0.tacGia, "md"), h("div", null, B.nameEl(t0.tacGia), h("small", { text: t0.danhMuc + " · " + ago(t0.at) })))), h("p", { class: "txt", text: t0.noiDung }), acts, h("h3", { style: "font-size:17px;margin-top:8px", text: "Câu trả lời" }), replies, h("div", { class: "stack", style: "gap:8px" }, ta, h("div", null, sendB)));
  const unsub = f.onSnapshot(f.query(f.collection(f.db, "dienDan", id, "traLoi"), f.orderBy("at", "asc"), f.limit(200)), sn => {
    replies.replaceChildren();
    sn.docs.forEach(x => { const r = x.data(); if (blocked(r.tacGia)) return; replies.append(h("div", { class: "cmt" }, B.avatarOf(r.tacGia, "sm"), h("div", { class: "bb" }, B.nameEl(r.tacGia), h("span", { style: "white-space:pre-wrap", text: r.noiDung }), h("small", { class: "hint", style: "display:block", text: ago(r.at) })), (r.tacGia === S.uid || S.isAdmin) ? armed("Xoá", "Xoá trả lời", async () => { await f.deleteDoc(f.doc(f.db, "dienDan", id, "traLoi", x.id)).catch(() => {}); f.updateDoc(f.doc(f.db, "dienDan", id), { soTraLoi: f.increment(-1) }).catch(() => {}); }) : h("button", { class: "btn-link", type: "button", text: "Báo cáo", onclick: () => B.report("dienDan/" + id + "/traLoi/" + x.id, r.noiDung) }))); });
    if (!sn.size) replies.append(h("p", { class: "hint", text: "Chưa có câu trả lời nào." }));
  }, () => {});
  const m = B.modal(t0.tieuDe, body, { wide: true, onClose: unsub, noFocus: true });
}
B.view("dien-dan", { show: forumShow });

/* ================= BẠN BÈ ================= */
let BF = null;
function friendsShow(root) {
  if (gateIfLocal(root, "Bạn bè", "Đăng nhập bằng tài khoản Google, nhận mã học sinh và kết bạn với các bạn trong trường bằng mã.")) return;
  subFriends(); BF = root;
  const p = S.profile || {};
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Bạn bè", "Kết bạn bằng mã học sinh.", "Mã học sinh do nhóm nghiên cứu phát hành. Hãy chia sẻ mã của bạn với bạn bè để họ tìm thấy bạn."));
  const mine = h("div", { class: "card stack" }, h("h3", { text: "Mã của bạn" }));
  if (p.ma) mine.append(h("div", { class: "wallet-hero" }, h("span", { class: "v", style: "font-size:40px", text: p.ma }), h("button", { class: "btn-soft", type: "button", text: "Sao chép", onclick: async () => { try { await navigator.clipboard.writeText(p.ma); toast("Đã sao chép mã."); } catch (e) {} } })));
  else {
    const inp = h("input", { type: "text", maxlength: 20, placeholder: "Nhập mã được cấp, ví dụ HS07" }), m2 = h("p", { class: "msg" });
    const f = h("form", { novalidate: true }, h("p", { class: "hint", text: "Bạn chưa có mã. Nhập mã học sinh mà nhóm nghiên cứu đã phát cho bạn." }), inp, h("button", { class: "btn sm", type: "submit", text: "Nhận mã", style: "align-self:flex-start" }), m2);
    f.onsubmit = async e => {
      e.preventDefault(); const ma = inp.value.trim().toUpperCase().replace(/\s+/g, ""); if (!/^[A-Z0-9_-]{2,20}$/.test(ma)) return msg(m2, "Mã gồm chữ không dấu, số, dấu gạch; từ 2 đến 20 kí tự.", "err");
      const fb = F();
      try { const ex = await fb.getDoc(fb.doc(fb.db, "maHocSinh", ma)); if (ex.exists()) return msg(m2, "Mã này đã có người nhận. Hãy kiểm tra lại.", "err");
        const b = fb.writeBatch(fb.db); b.set(fb.doc(fb.db, "maHocSinh", ma), { uid: S.uid, at: Date.now() }); b.update(fb.doc(fb.db, "users", S.uid), { ma }); await b.commit();
        S.profile.ma = ma; B.users.put(S.uid, S.profile); if (!B.data.nc.ma) { B.data.nc.ma = ma; B.save("nc"); } toast("Bạn đã nhận mã " + ma + "."); friendsShow(root);
      } catch (er) { msg(m2, "Mã này không có trong danh sách nhóm nghiên cứu đã phát, hoặc đã được dùng.", "err"); }
    };
    mine.append(f);
  }
  const fi = h("input", { type: "text", maxlength: 20, placeholder: "Mã học sinh của bạn ấy" }), fm = h("p", { class: "msg" });
  const af = h("form", { class: "card", novalidate: true }, h("h3", { text: "Thêm bạn" }), fi, h("button", { class: "btn sm", type: "submit", text: "Tìm và gửi lời mời", style: "align-self:flex-start" }), fm);
  af.onsubmit = async e => {
    e.preventDefault(); const ma = fi.value.trim().toUpperCase().replace(/\s+/g, ""); if (!ma) return;
    const fb = F(); try { const sn = await fb.getDoc(fb.doc(fb.db, "maHocSinh", ma)); if (!sn.exists()) return msg(fm, "Không tìm thấy học sinh có mã " + ma + ".", "err");
      const uid = sn.data().uid; const pp = await B.users.get(uid);
      const card = h("div", { class: "person" }, B.avatarEl(pp, "md"), h("div", null, h("b", { text: pp.ten }), h("small", { text: (pp.lop || "") + " · " + ma })), h("div", { class: "acts" }, h("button", { class: "btn sm", type: "button", text: "Kết bạn", onclick: () => { sendRequest(uid); card.remove(); } })));
      fm.replaceChildren(card); fm.className = "msg";
    } catch (er) { msg(fm, "Chưa tìm được. Hãy thử lại.", "err"); }
  };
  w.append(h("div", { class: "two even", style: "margin-bottom:16px" }, mine, af));
  const sec = (title, rows, empty) => { const c = h("div", { class: "card" }, h("h3", { text: title, style: "margin-bottom:8px" })); const pl = h("div", { class: "people" }); if (!rows.length) pl.append(h("p", { class: "hint", text: empty })); rows.forEach(r => pl.append(r)); c.append(pl); return c; };
  const row = (uid, acts) => { const pr = h("div", { class: "person" }, B.avatarOf(uid, "md"), h("div", null, B.nameEl(uid), h("small", { text: "" })), h("div", { class: "acts" }, ...acts)); pr.querySelector("b").onclick = () => B.go("ho-so-" + uid); B.users.get(uid).then(p2 => { pr.querySelector("small").textContent = [p2.lop, p2.ma].filter(Boolean).join(" · "); }); return pr; };
  const draw = () => {
    if (B.state.view !== "ban-be" || !BF) return;
    const lists = BF.querySelector("[data-bl]") || h("div", { class: "grid3", "data-bl": "1" }); lists.replaceChildren(); if (!lists.parentNode) w.append(lists);
    const inc = FR.list.filter(r => r.trangThai === "cho" && r.den === S.uid && !blocked(r.tu)), out = FR.list.filter(r => r.trangThai === "cho" && r.tu === S.uid), fr = FR.list.filter(r => r.trangThai === "ban" && !blocked(other(r)));
    lists.append(sec("Lời mời kết bạn (" + inc.length + ")", inc.map(r => row(r.tu, [h("button", { class: "btn sm", type: "button", text: "Đồng ý", onclick: () => acceptReq(r) }), h("button", { class: "btn-soft", type: "button", text: "Xoá", onclick: () => removeRel(r) })])), "Không có lời mời mới."),
      sec("Bạn bè (" + fr.length + ")", fr.map(r => row(other(r), [h("button", { class: "btn sm", type: "button", text: "Nhắn tin", onclick: () => openDirect(other(r)) }), armed("Huỷ kết bạn", "Huỷ kết bạn", () => removeRel(r))])), "Chưa có bạn bè. Hãy thêm bạn bằng mã học sinh."),
      sec("Đã gửi (" + out.length + ")", out.map(r => row(r.den, [armed("Thu hồi", "Thu hồi lời mời", () => removeRel(r))])), "Bạn chưa gửi lời mời nào."));
  };
  draw(); BF.draw = draw;
}
B.on("friends", () => { if (B.state.view === "ban-be" && BF && BF.draw) BF.draw(); if (B.state.view === "tin-nhan") renderConvList(); });
B.view("ban-be", { show: friendsShow });

/* ================= TRANG CÁ NHÂN ================= */
async function profileShow(root, arg) {
  const uid = arg || S.uid;
  if (!cloud()) {
    const p = B.data.hoSo, w = h("div", { class: "in" });
    root.replaceChildren(h("div", { class: "in" }, h("div", { class: "prof-cover" })), h("section", { class: "band tight" }, w));
    w.append(h("div", { class: "prof-head" }, B.avatarEl({ ten: p.ten || "Bạn", avatar: p.avatar }, "lg"), h("div", { class: "info" }, h("h2", { text: p.ten || "Hồ sơ của bạn" }), h("p", { class: "hint", text: [p.lop, p.gioiThieu].filter(Boolean).join(" · ") || "Thêm biệt danh, lớp và giới thiệu trong Cài đặt." })), h("div", { class: "acts" }, h("a", { class: "btn sm", href: "#cai-dat", text: "Chỉnh sửa hồ sơ" }))));
    if (p.bia) B.files.url(p.bia).then(u => { if (u) root.querySelector(".prof-cover").append(h("img", { src: u, alt: "" })); });
    w.append(h("div", { style: "margin-top:24px" }, B.gate("Trang cá nhân đầy đủ", "Đăng nhập bằng Google để đăng bài, đăng ảnh lên trang cá nhân và kết bạn.")));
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
    else if (r.trangThai === "ban") acts.append(h("button", { class: "btn sm", type: "button", text: "Nhắn tin", onclick: () => openDirect(uid) }), h("span", { class: "chip", text: "Bạn bè" }));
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
