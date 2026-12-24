/* Nhóm Nhật ký: nhật ký trực tuyến, khoảnh khắc (album), cảm xúc. */
(() => {
"use strict";
const B = window.SBM, { $, h, frag, dm, dmy, longDay, todayKey, isKey, newId, msg, toast, armed, str, int, arr, fid, pad, hhmm, kb } = B;
const head = (k, cls, t, lede) => h("header", { class: "sec-head" }, h("p", { class: "kicker " + cls, text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", html: lede }) : null);
const cloud = () => B.state.mode === "cloud";
const normFile = f => f && typeof f === "object" && fid(f.id) ? { id: f.id, ten: str(f.ten, 120) || "Tệp", loai: str(f.loai, 60), kb: int(f.kb, 0, 1e9, 0) } : null;
const ytOk = u => typeof u === "string" && /^https:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\//.test(u) ? u.slice(0, 200) : "";

/* ================= NHẬT KÝ ================= */
B.defData("nhatky", d => ({ bai: arr(d, "bai").map(b => b && typeof b === "object" ? { id: str(b.id, 40) || newId(), ngay: isKey(b.ngay) ? b.ngay : todayKey(), gio: str(b.gio, 5), tieuDe: str(b.tieuDe, 120), noiDung: str(b.noiDung, 4000), tep: arr(b, "tep").map(normFile).filter(Boolean).slice(0, 12), yt: ytOk(b.yt) } : null).filter(Boolean).slice(-300) }));
const OK_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "video/mp4", "video/webm", "application/pdf", "text/plain", "text/markdown", "text/csv", "application/json"];
const EXT = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", heic: "image/*", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", pdf: "application/pdf", txt: "text/plain", md: "text/markdown", csv: "text/csv", json: "application/json", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
const typeOf = f => { const t = (f.type || "").split(";")[0].trim(); if (t) return t; return EXT[(f.name || "").split(".").pop().toLowerCase()] || "application/octet-stream"; };
let picked = [], nkRoot;
function nkInit(root) {
  nkRoot = root;
  root.append(frag(`<section class="band alt"><div class="in"></div></section>`));
  const w = root.querySelector(".in");
  w.append(head("Nhật ký trực tuyến", "p", "Hôm nay bạn đã học được gì?", "Ghi lại trải nghiệm học tập trong ngày, kèm ảnh, video hoặc tệp tài liệu. Nhật ký <b>chỉ mình bạn xem được</b>."));
  w.append(frag(`<div class="two"><form class="card" data-n="f" novalidate>
      <label>Tiêu đề (không bắt buộc)<input type="text" data-n="ten" maxlength="120" placeholder="Ví dụ: Lần đầu tự giải bài hình không gian"></label>
      <label>Trải nghiệm của bạn<textarea data-n="nd" maxlength="4000" rows="6" placeholder="Hôm nay mình đã thử tự làm trước, chỉ hỏi máy khi bí quá 15 phút…"></textarea></label>
      <div class="drop" data-n="drop"><input type="file" data-n="files" multiple><b>Thêm ảnh, video hoặc tệp</b><br><span data-n="dropHint"></span></div>
      <ul class="picked" data-n="picked"></ul>
      <label>Đường dẫn video YouTube (không bắt buộc)<input type="url" data-n="yt" placeholder="https://youtu.be/…"></label>
      <button class="btn" type="submit" data-n="sub">Lưu nhật ký</button><p class="msg" data-n="msg"></p>
    </form><div class="entries" data-n="list"></div></div>`));
  const N = {}; w.querySelectorAll("[data-n]").forEach(x => { N[x.dataset.n] = x; }); root.N = N;
  const add = list => {
    const bad = [];
    for (const f of list) {
      const t = typeOf(f), img = t.startsWith("image/");
      if (cloud()) { if (t.startsWith("video/")) { bad.push(f.name + " (video hãy dán đường dẫn YouTube)"); continue; } if (!img && f.size > B.CLOUD_MAX) { bad.push(f.name + " (lớn hơn 700 KB)"); continue; } }
      else if (f.size > 20 * 1048576) { bad.push(f.name + " (lớn hơn 20 MB)"); continue; }
      if (picked.length < 12) picked.push(f);
    }
    renderPicked(); msg(N.msg, bad.length ? "Chưa thêm được: " + bad.join(", ") + "." : "", bad.length ? "err" : "");
  };
  N.files.addEventListener("change", e => { add([...e.target.files]); e.target.value = ""; });
  ["dragenter", "dragover"].forEach(ev => N.drop.addEventListener(ev, e => { e.preventDefault(); N.drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach(ev => N.drop.addEventListener(ev, e => { e.preventDefault(); N.drop.classList.remove("over"); }));
  N.drop.addEventListener("drop", e => { if (e.dataTransfer && e.dataTransfer.files) add([...e.dataTransfer.files]); });
  N.f.addEventListener("submit", async e => {
    e.preventDefault();
    const tieuDe = N.ten.value.trim(), noiDung = N.nd.value.trim(), yt = N.yt.value.trim();
    if (yt && !ytOk(yt)) return msg(N.msg, "Đường dẫn video cần là đường dẫn YouTube bắt đầu bằng https://", "err");
    if (!tieuDe && !noiDung && !picked.length && !yt) return msg(N.msg, "Viết vài dòng hoặc thêm một tệp trước khi lưu nhé.", "err");
    N.sub.disabled = true; const tep = [];
    try {
      for (let i = 0; i < picked.length; i++) {
        const f = picked[i]; msg(N.msg, "Đang lưu tệp " + (i + 1) + "/" + picked.length + "…");
        let type = typeOf(f), blob = f, ten = f.name || "tep";
        if (type.startsWith("image/") && type !== "image/gif") { blob = await B.toJpeg(f, 1600, false, cloud() ? 600 * 1024 : 0); type = "image/jpeg"; ten = ten.replace(/\.[^.]+$/, "") + ".jpg"; }
        const id = await B.files.put(blob, { ten, loai: type }); tep.push({ id, ten: ten.slice(0, 120), loai: type, kb: Math.round(blob.size / 1024) });
      }
    } catch (err) { N.sub.disabled = false; for (const t of tep) B.files.del(t.id); return msg(N.msg, err && err.code === "too_large" ? "Có tệp lớn hơn 700 KB, chưa lưu được khi đồng bộ tài khoản." : "Không lưu được tệp. Hãy thử lại.", "err"); }
    const now = new Date();
    B.data.nhatky.bai.push({ id: newId(), ngay: todayKey(), gio: hhmm(now), tieuDe, noiDung, tep, yt: ytOk(yt) }); B.save("nhatky");
    picked = []; renderPicked(); N.ten.value = ""; N.nd.value = ""; N.yt.value = ""; N.sub.disabled = false;
    msg(N.msg, "Đã lưu trang nhật ký hôm nay.", "ok");
  });
}
function renderPicked() {
  const N = nkRoot.N; N.picked.replaceChildren();
  picked.forEach((f, i) => N.picked.append(h("li", null, h("span", { text: f.name }), h("small", { class: "hint", text: kb(f.size) }), h("button", { type: "button", class: "btn-link", "aria-label": "Bỏ " + f.name, text: "×", onclick: () => { picked.splice(i, 1); renderPicked(); } }))));
}
function fileChip(f) {
  const ext = (f.ten.split(".").pop() || "").slice(0, 4).toUpperCase();
  return h("div", { class: "file" }, h("span", { class: "fi", text: ext || "TỆP" }), h("span", { text: f.ten }), h("span", { class: "hint", text: kb(f.kb * 1024) }),
    h("button", { type: "button", class: "btn-link", text: "Tải về", onclick: async () => { const u = await B.files.url(f.id); if (!u) return toast("Không tìm thấy tệp này."); const a = h("a", { href: u, download: f.ten }); document.body.append(a); a.click(); a.remove(); } }));
}
function nkShow(root) {
  const N = root.N;
  N.dropHint.textContent = cloud() ? "Kéo thả hoặc bấm để chọn. Ảnh được tự nén; tệp khác tối đa 700 KB khi đồng bộ tài khoản. Video hãy dán đường dẫn YouTube." : "Kéo thả hoặc bấm để chọn. Nhận ảnh, video, PDF, tệp văn bản và tài liệu, tối đa 20 MB mỗi tệp.";
  const list = B.data.nhatky.bai.slice().reverse();
  N.list.replaceChildren();
  if (!list.length) { N.list.append(h("div", { class: "card" }, h("p", { class: "empty", text: "Chưa có trang nhật ký nào. Hãy viết vài dòng về hôm nay của bạn." }))); return; }
  for (const b of list.slice(0, 40)) {
    const imgs = b.tep.filter(f => f.loai.startsWith("image/")), vids = b.tep.filter(f => f.loai.startsWith("video/")), others = b.tep.filter(f => !f.loai.startsWith("image/") && !f.loai.startsWith("video/"));
    const card = h("article", { class: "card entry" }, h("div", { class: "card-head", style: "margin:0" }, h("span", { class: "when", text: longDay(b.ngay) + (b.gio ? " · " + b.gio : "") }),
      armed("Xoá", "Xoá trang nhật ký", () => { B.data.nhatky.bai = B.data.nhatky.bai.filter(x => x.id !== b.id); B.save("nhatky"); b.tep.forEach(f => B.files.del(f.id)); })),
      b.tieuDe ? h("h3", { text: b.tieuDe }) : null, b.noiDung ? h("p", { class: "txt", text: b.noiDung }) : null);
    if (imgs.length) { const g = h("div", { class: "thumbs" }); const items = imgs.map(f => ({ tep: f.id, cap: b.tieuDe || "", sub: longDay(b.ngay) })); imgs.forEach((f, i) => g.append(B.photoTile(f.id, null, () => B.viewer(items, i)))); card.append(g); }
    for (const f of vids) card.append(B.mediaEl("video", f.id, { controls: true, playsinline: true, preload: "metadata" }));
    if (b.yt) card.append(h("a", { class: "ytcard", href: b.yt, target: "_blank", rel: "noopener noreferrer" }, h("span", { class: "yt" }), h("span", { text: "Mở video trên YouTube ↗" })));
    if (others.length) card.append(h("div", { class: "files" }, ...others.map(fileChip)));
    N.list.append(card);
  }
}
B.view("nhat-ky", { init: nkInit, show: nkShow });

/* ================= KHOẢNH KHẮC ================= */
B.defData("album", d => ({ anh: arr(d, "anh").map(x => x && fid(x.tep) ? { id: str(x.id, 40) || newId(), tep: x.tep, ngay: isKey(x.ngay) ? x.ngay : todayKey(), gio: str(x.gio, 5), ghiChu: str(x.ghiChu, 80) } : null).filter(Boolean).slice(-600) }));
const CAM = { stream: null, facing: "environment", blob: null, url: null };
const liveOK = () => !window.claude && window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
let K;
function kkInit(root) {
  root.append(frag(`<section class="band"><div class="in">
    <header class="sec-head"><p class="kicker">Khoảnh khắc học tập</p><h2>Một khung hình mỗi ngày. Cả hành trình trong một cuốn album.</h2><p class="lede">Chụp góc học tập, trang vở vừa giải xong hay buổi học nhóm, thêm một dòng ghi chú ngay trên ảnh. Album <b>chỉ mình bạn xem được</b>.</p></header>
    <div class="two even"><div class="cam">
      <div class="viewfinder"><div class="ph" data-k="ph"><b>Sẵn sàng chụp</b><span data-k="hint"></span></div><video data-k="video" playsinline muted hidden></video><img data-k="img" alt="Ảnh vừa chụp" hidden><input class="glass cap-input" data-k="cap" type="text" maxlength="80" placeholder="Thêm ghi chú lên ảnh…" hidden></div>
      <div class="shutter-row">
        <label class="round" title="Chọn ảnh có sẵn" aria-label="Chọn ảnh có sẵn"><svg class="ic" viewBox="0 0 24 24"><path d="M3 5h18v14H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 16l-5-5-9 8"/></svg><input type="file" data-k="pick" accept="image/*"></label>
        <label class="shutter" data-k="shutter" aria-label="Chụp ảnh"><input type="file" data-k="shot" accept="image/*" capture="environment"></label>
        <button class="round" type="button" data-k="flip" aria-label="Đổi máy ảnh trước hoặc sau"><svg class="ic" viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.7-4.3M4 5v4h4M4 13a8 8 0 0 0 14.7 4.3M20 19v-4h-4"/></svg></button>
      </div>
      <div class="pomo-btns" data-k="acts" hidden><button class="btn-soft" type="button" data-k="retake">Chụp lại</button><button class="btn" type="button" data-k="save">Lưu vào album</button></div>
      <p class="msg" data-k="msg" style="text-align:center"></p>
    </div><div class="card"><div class="card-head"><h3>Hành trình của bạn</h3><span class="hint" data-k="sum"></span></div><div data-k="album"></div></div></div></div></section>`));
  K = {}; root.querySelectorAll("[data-k]").forEach(x => { K[x.dataset.k] = x; });
  K.hint.textContent = liveOK() ? "Bấm nút tròn để mở máy ảnh, bấm lần nữa để chụp." : "Bấm nút tròn để chụp bằng máy ảnh của điện thoại. Trên máy tính, bạn có thể chọn ảnh có sẵn.";
  K.shot.addEventListener("change", e => { fromFile(e.target.files[0]); e.target.value = ""; });
  K.pick.addEventListener("change", e => { fromFile(e.target.files[0]); e.target.value = ""; });
  K.shutter.addEventListener("click", async e => {
    if (!liveOK()) return; e.preventDefault();
    if (!CAM.stream) { await startLive(); return; }
    const v = K.video, m = Math.min(v.videoWidth, v.videoHeight); if (!m) return;
    const c = document.createElement("canvas"); c.width = c.height = Math.min(1080, m); const ctx = c.getContext("2d");
    if (CAM.facing === "user") { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(v, (v.videoWidth - m) / 2, (v.videoHeight - m) / 2, m, m, 0, 0, c.width, c.height);
    c.toBlob(b => { if (b) { stopLive(); showShot(b); } }, "image/jpeg", .86);
  });
  K.flip.onclick = () => { CAM.facing = CAM.facing === "user" ? "environment" : "user"; K.shot.setAttribute("capture", CAM.facing); if (CAM.stream) startLive(); else msg(K.msg, CAM.facing === "user" ? "Đã chọn máy ảnh trước." : "Đã chọn máy ảnh sau."); };
  K.retake.onclick = () => { CAM.blob = null; if (liveOK()) startLive(); else state("idle"); };
  K.save.onclick = async () => {
    if (!CAM.blob) return; K.save.disabled = true; msg(K.msg, "Đang lưu ảnh…");
    try {
      let b = CAM.blob; if (cloud() && b.size > 450 * 1024) b = await B.toJpeg(new File([b], "a.jpg", { type: "image/jpeg" }), 1080, true, 450 * 1024);
      const id = await B.files.put(b, { ten: "khoanh-khac.jpg", loai: "image/jpeg" });
      B.data.album.anh.push({ id: newId(), tep: id, ngay: todayKey(), gio: hhmm(new Date()), ghiChu: K.cap.value.trim().slice(0, 80) }); B.save("album");
      CAM.blob = null; state("idle"); msg(K.msg, "Đã thêm vào album. Hẹn gặp lại khoảnh khắc ngày mai!", "ok");
    } catch (e) { msg(K.msg, "Không lưu được ảnh. Hãy thử lại.", "err"); }
    K.save.disabled = false;
  };
  K.cap.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); K.save.click(); } });
}
function state(st) { K.ph.hidden = st !== "idle"; K.video.hidden = st !== "live"; K.img.hidden = st !== "shot"; K.cap.hidden = st !== "shot"; K.acts.hidden = st !== "shot"; K.flip.disabled = st === "shot"; }
async function startLive() {
  try { stopLive(); CAM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: CAM.facing, width: { ideal: 1440 }, height: { ideal: 1440 } }, audio: false }); K.video.srcObject = CAM.stream; K.video.classList.toggle("mirror", CAM.facing === "user"); await K.video.play(); state("live"); }
  catch (e) { stopLive(); msg(K.msg, "Không mở được máy ảnh. Bạn có thể chọn ảnh có sẵn.", "err"); }
}
function stopLive() { if (CAM.stream) { CAM.stream.getTracks().forEach(t => t.stop()); CAM.stream = null; } }
function showShot(blob) { if (CAM.url) URL.revokeObjectURL(CAM.url); CAM.blob = blob; CAM.url = URL.createObjectURL(blob); K.img.src = CAM.url; state("shot"); K.cap.value = ""; K.cap.focus(); msg(K.msg, ""); }
async function fromFile(f) { if (!f) return; try { showShot(await B.toJpeg(f, 1080, true, cloud() ? 450 * 1024 : 0)); stopLive(); } catch (e) { msg(K.msg, "Không đọc được ảnh này. Hãy thử ảnh khác.", "err"); } }
function kkShow() {
  const list = B.data.album.anh.slice().sort((a, b) => (b.ngay + b.gio).localeCompare(a.ngay + a.gio));
  K.sum.textContent = list.length + " khoảnh khắc · " + new Set(list.map(a => a.ngay)).size + " ngày";
  K.album.replaceChildren();
  if (!list.length) { K.album.append(h("p", { class: "empty", text: "Album còn trống. Chụp khoảnh khắc học tập đầu tiên của bạn nhé." })); return; }
  const items = list.map(a => ({ tep: a.tep, cap: a.ghiChu, sub: longDay(a.ngay) + (a.gio ? " · " + a.gio : ""), id: a.id }));
  let month = "", grid;
  list.forEach((a, i) => {
    const m = a.ngay.slice(0, 7);
    if (m !== month) { month = m; K.album.append(h("p", { class: "month", text: "Tháng " + Number(m.slice(5)) + ", " + m.slice(0, 4) })); grid = h("div", { class: "album" }); K.album.append(grid); }
    grid.append(B.photoTile(a.tep, [dm(a.ngay), a.ghiChu], () => B.viewer(items, i, it => { B.data.album.anh = B.data.album.anh.filter(x => x.id !== it.id); B.save("album"); B.files.del(it.tep); toast("Đã xoá ảnh khỏi album."); })));
  });
}
B.view("khoanh-khac", { init: kkInit, show: kkShow, hide: stopLive });

/* ================= CẢM XÚC ================= */
/* năm bé cảm xúc vẽ sáp màu */
const be = k => h("img", { class: "be", src: "assets/anh/ve/be-" + k + ".webp", alt: "", width: 300, height: 300, decoding: "async" });
const MOODS = [
  { k: "vui", e: "cam1", t: "Rất vui", m: "Tuyệt quá! Hãy nhớ điều gì đã làm bạn vui hôm nay, vì đó là “bí quyết” để lặp lại." },
  { k: "on", e: "cam2", t: "Ổn", m: "Một ngày ổn định cũng là một ngày tiến bộ. Giữ nhịp này nhé, bạn đang đi đúng hướng." },
  { k: "thuong", e: "cam3", t: "Bình thường", m: "Thử đặt một mục tiêu nhỏ cho ngày mai: tự giải một bài trọn vẹn trước khi hỏi bất kỳ ai, kể cả máy." },
  { k: "lo", e: "cam4", t: "Lo lắng", m: "Hít vào 4 giây, giữ 4 giây, thở ra 4 giây, lặp lại 3 lần. Lo lắng cho thấy bạn quan tâm đến việc học, và bạn không phải đối mặt một mình." },
  { k: "buon", e: "cam5", t: "Buồn, mệt", m: "Nghỉ ngơi cũng là một phần của học tập. Hãy ngủ đủ, uống nước, và chia sẻ với bạn bè, thầy cô hoặc gia đình khi bạn cần." }
];
const moodOf = k => MOODS.find(x => x.k === k) || MOODS[2];
const normNote = n => n && typeof n === "object" && MOODS.some(m => m.k === n.camXuc) ? { id: str(n.id, 40) || newId(), ngay: isKey(n.ngay) ? n.ngay : todayKey(), gio: str(n.gio, 5), camXuc: n.camXuc, noiDung: str(n.noiDung, 280), chiaSe: n.chiaSe === true } : null;
B.defData("camxuc", d => ({ ghiChu: arr(d, "ghiChu").map(normNote).filter(Boolean).slice(-400) }));
let M, mood = null, wall = [], wallSub = null;
function cxInit(root) {
  root.append(frag(`<section class="band alt"><div class="in">
    <header class="sec-head"><p class="kicker p">Góc cảm xúc</p><h2>Hôm nay bạn thấy thế nào?</h2><p class="lede">Ghi lại cảm xúc mỗi ngày để tự động viên hoặc giải toả. Ghi chú <b>chỉ mình bạn xem được</b>, trừ khi bạn chọn đăng lên Bảng động viên.</p></header>
    <div class="two"><div class="stack">
      <form class="card" data-m="f" novalidate><div class="moods" data-m="pick" role="group" aria-label="Chọn cảm xúc"></div>
        <label>Điều bạn muốn ghi lại<textarea data-m="note" maxlength="280" placeholder="Hôm nay mình đã tự giải được bài hình mà không cần hỏi máy…"></textarea></label>
        <label class="toggle">Đăng lên Bảng động viên (không hiện tên)<input type="checkbox" class="switch" data-m="share" role="switch"></label>
        <button class="btn" type="submit">Lưu cảm xúc</button><p class="msg" data-m="msg"></p></form>
      <div class="cheer" data-m="cheer" hidden></div>
      <div class="card"><div class="card-head"><h3>Hai tuần của bạn</h3><p class="hint">Mỗi ô là một ngày</p></div><div class="strip" data-m="strip"></div><ul class="notes" data-m="notes" style="margin-top:14px"></ul></div>
    </div><div class="card"><div class="card-head"><h3>Bảng động viên</h3><p class="hint" data-m="wallHint"></p></div><ul class="wall" data-m="wall"></ul>
      <p class="hint" style="margin-top:16px">Nếu bạn buồn hoặc lo lắng kéo dài, hãy nói chuyện với <b>giáo viên chủ nhiệm</b>, <b>phòng tư vấn tâm lý học đường</b> hoặc người thân. Bạn cũng có thể gọi <b>Tổng đài quốc gia bảo vệ trẻ em 111</b> (miễn phí).</p></div></div></div></section>`));
  M = {}; root.querySelectorAll("[data-m]").forEach(x => { M[x.dataset.m] = x; });
  for (const m of MOODS) { const b = h("button", { type: "button", "aria-pressed": "false", "data-k": m.k }, h("span", { class: "e", "aria-hidden": "true" }, be(m.k)), h("span", { text: m.t })); b.onclick = () => { mood = m.k; M.pick.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.k === m.k))); }; M.pick.append(b); }
  M.f.addEventListener("submit", async e => {
    e.preventDefault();
    if (!mood) return msg(M.msg, "Chọn một biểu cảm trước nhé.", "err");
    const now = new Date(), share = M.share.checked, n = { id: newId(), ngay: todayKey(), gio: hhmm(now), camXuc: mood, noiDung: M.note.value.trim().slice(0, 280), chiaSe: share };
    B.data.camxuc.ghiChu.push(n); B.save("camxuc");
    if (share && cloud() && B.fb) { const F = B.fb; F.setDoc(F.doc(F.db, "dongVien", n.id), { chu: B.state.uid, camXuc: n.camXuc, noiDung: n.noiDung, ngay: n.ngay, gio: n.gio, at: Date.now() }).catch(() => toast(B.state.banned ? "Tài khoản của bạn đang bị tạm khoá đăng bài." : "Chưa đăng được lên Bảng động viên.")); }
    M.cheer.hidden = false; M.cheer.replaceChildren(moodOf(mood).m);
    M.note.value = ""; M.share.checked = false; mood = null; M.pick.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", "false"));
    msg(M.msg, share ? "Đã lưu và đăng lên Bảng động viên." : "Đã lưu. Chỉ mình bạn xem được ghi chú này.", "ok");
  });
}
function cxShow() {
  const notes = B.data.camxuc.ghiChu, byDay = {}; notes.forEach(n => { byDay[n.ngay] = n; });
  M.strip.replaceChildren();
  for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = B.keyOf(d), n = byDay[k]; M.strip.append(h("span", { title: dm(k) + (n ? " · " + moodOf(n.camXuc).t : " · chưa ghi"), class: n ? "co" : "" }, n ? be(moodOf(n.camXuc).k) : null)); }
  M.notes.replaceChildren();
  const list = notes.slice().reverse().slice(0, 8);
  if (!list.length) M.notes.append(h("li", { style: "display:block" }, h("p", { class: "hint", text: "Chưa có ghi chú nào. Chọn một biểu cảm ở trên để bắt đầu." })));
  for (const n of list) { const m = moodOf(n.camXuc); M.notes.append(h("li", null, h("span", { class: "e" }, be(m.k)), h("div", null, h("p", { text: n.noiDung || m.t }), h("small", { text: dm(n.ngay) + (n.gio ? " · " + n.gio : "") + (n.chiaSe ? " · Đã đăng lên Bảng động viên" : "") })), armed("Xoá", "Xoá ghi chú", () => { B.data.camxuc.ghiChu = B.data.camxuc.ghiChu.filter(x => x.id !== n.id); B.save("camxuc"); if (n.chiaSe && cloud()) B.fb.deleteDoc(B.fb.doc(B.fb.db, "dongVien", n.id)).catch(() => {}); }))); }
  if (cloud() && B.fb && !wallSub) { const F = B.fb; wallSub = B.sub(F.onSnapshot(F.query(F.collection(F.db, "dongVien"), F.orderBy("at", "desc"), F.limit(40)), sn => { wall = sn.docs.map(d => Object.assign({ id: d.id }, d.data())); renderWall(); }, () => {})); }
  renderWall();
}
function renderWall() {
  if (!M) return;
  M.wallHint.textContent = cloud() ? "Lời nhắn của các bạn trong trường, không kèm tên" : "Đăng nhập để xem lời động viên của cả trường";
  M.wall.replaceChildren();
  const posts = cloud() ? wall : B.data.camxuc.ghiChu.filter(n => n.chiaSe).slice().reverse().map(n => Object.assign({ chu: "ban" }, n));
  if (!posts.length) { M.wall.append(h("li", { style: "display:block" }, h("p", { class: "hint", text: "Chưa có lời nhắn nào. Hãy là người đầu tiên gửi một lời động viên." }))); return; }
  for (const p of posts) {
    const mine = p.chu === B.state.uid || p.chu === "ban", m = moodOf(p.camXuc);
    M.wall.append(h("li", null, h("span", { class: "e" }, be(m.k)), h("div", null, h("p", { text: p.noiDung || m.t }), h("small", { text: dm(p.ngay) + (mine ? " · Của bạn" : "") })),
      cloud() && (mine || B.state.isAdmin) ? armed("Gỡ", "Gỡ lời nhắn", () => B.fb.deleteDoc(B.fb.doc(B.fb.db, "dongVien", p.id)).catch(() => toast("Chưa gỡ được."))) : cloud() ? h("button", { class: "btn-link", type: "button", text: "Báo cáo", onclick: () => B.report && B.report("dongVien/" + p.id, p.noiDung) }) : h("span")));
  }
}
B.view("cam-xuc", { init: cxInit, show: cxShow });
B.on("auth", () => { wallSub = null; wall = []; });
B.on("data", k => { const v = B.state.view; if ((v === "nhat-ky" && (k === "nhatky" || !k)) || (v === "khoanh-khac" && (k === "album" || !k)) || (v === "cam-xuc" && (k === "camxuc" || !k))) B.rerender(); });
})();
