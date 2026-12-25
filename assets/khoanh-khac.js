/* Khoảnh khắc: album ảnh hành trình học tập, chỉ mình bạn xem được. */
(() => {
"use strict";
const B = window.SBM, { $, h, frag, dm, dmy, longDay, todayKey, isKey, newId, msg, toast, armed, str, int, arr, fid, pad, hhmm, kb } = B;
const cloud = () => B.state.mode === "cloud";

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
B.on("data", k => { if (B.state.view === "khoanh-khac" && (k === "album" || !k)) B.rerender(); });
})();
