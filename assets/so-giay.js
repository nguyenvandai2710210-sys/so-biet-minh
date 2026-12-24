/* Sổ giấy: chọn bìa (trang "Sổ của bạn") và quét trang ghi (trang "Quét trang sổ").
   Ảnh chụp được đọc ngay trên máy bằng doc-trang.js, không gửi đi, không lưu lại; chỉ các con số bạn đã kiểm tra mới được khoá. */
(() => {
"use strict";
const B = window.SBM, S = B.state, X = B.XU, ME = X.me;
const { $, h, num, pad, msg, toast, armed, icon } = B;
const { ms, TUTIN, KHOA_T2 } = X, { ngayGio, ngayNgan, ngayVN, gioVN, docGioVN } = X.gio;
const F = () => B.fb;
const ANH = "assets/anh/so/";
const BIA = [["toan", "Toán"], ["tin", "Tin học"], ["ly", "Vật lí"], ["hoa", "Hoá học"], ["sinh", "Sinh học"], ["van", "Ngữ văn"], ["anh", "Tiếng Anh"], ["su", "Lịch sử"], ["dia", "Địa lí"]];
const tenBia = k => (BIA.find(x => x[0] === k) || [0, ""])[1];
const head = (k, t, lede) => h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", text: lede }) : null);
const tuChoi = e => e && e.code === "permission-denied";
const lget = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lset = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ================= TRÌNH DUYỆT NHÚNG =================
   Google chặn đăng nhập trong trình duyệt nhúng của Zalo, Messenger…, nên chỉ cách mở bằng trình duyệt thật. */
const nhung = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|\bLine\//i.test(navigator.userAgent);
const dangNhap = B.signIn;
B.signIn = () => {
  if (!nhung) return dangNhap();
  const m = h("p", { class: "msg" });
  B.modal("Mở trang bằng Safari hoặc Chrome", h("div", { class: "stack" }, h("p", { text: "Bạn đang xem trang trong ứng dụng nhắn tin. Google không cho đăng nhập ở đây." }),
    h("p", { class: "hint", text: "Bấm dấu ba chấm ở góc màn hình rồi chọn mở bằng trình duyệt, hoặc sao chép địa chỉ và dán vào Safari hay Chrome." }),
    h("button", { class: "btn", type: "button", text: "Sao chép địa chỉ", onclick: async () => { const u = location.origin + location.pathname; try { await navigator.clipboard.writeText(u); msg(m, "Đã sao chép.", "ok"); } catch (e) { msg(m, u); } } }), m));
};

/* ================= ĐỢT CHỌN SỔ ================= */
const dot = () => { const d = S.cfg && S.cfg.soGiay; return d && typeof d === "object" ? { lop: Array.isArray(d.lop) ? d.lop : [], han: ms(d.han), tt: d.tt && typeof d.tt === "object" ? d.tt : {}, tatQuet: d.tatQuet === true } : { lop: [], han: 0, tt: {}, tatQuet: false }; };
const dangMo = () => { const d = dot(); return ME.luatMoi && !!ME.ma && d.lop.includes(ME.lop) && Date.now() < d.han; };
const TT = { cho: "Chờ in", dangIn: "Đang in", veLop: "Đã về lớp" };
function trangThai() {
  const c = ME.chon, d = dot(); if (!c || c.bia === "khong") return "";
  if (c.nhanAt) return "Đã nhận sổ ngày " + ngayNgan(ms(c.nhanAt));
  if (Date.now() < d.han && d.lop.includes(ME.lop)) return "Đã chọn, đổi được đến " + ngayGio(d.han);
  return { dangIn: "Đang in", veLop: "Sổ đã về lớp" }[d.tt[ME.lop]] || "Đã chốt, chờ in";
}
async function chonBia(bia) {
  const f = F();
  try {
    await f.setDoc(f.doc(f.db, "chonSo", S.uid), { uid: S.uid, ma: ME.ma, khoi: ME.khoi, lop: ME.lop, bia, at: f.serverTimestamp() });
    await X.tai(true); toast(bia === "khong" ? "Đã ghi: bạn chỉ dùng trang web. Bạn vẫn đổi ý được đến hạn chốt." : "Đã chọn bìa " + tenBia(bia) + ".");
    if (S.view === "so-giay") B.rerender(); return true;
  } catch (e) { toast(tuChoi(e) ? "Máy chủ chưa nhận: có thể đã qua hạn chốt. Bạn tải lại trang giúp nhé." : "Chưa lưu được vì mất kết nối. Bạn thử lại nhé."); return false; }
}
async function nhanSo() {
  const f = F();
  try { await f.updateDoc(f.doc(f.db, "chonSo", S.uid), { nhanAt: f.serverTimestamp() }); await X.tai(true); toast("Chúc bạn hiểu mình hơn qua từng trang sổ."); if (S.view === "so-giay") B.rerender(); }
  catch (e) { toast("Chưa lưu được. Bạn thử lại nhé."); }
}
const xemSo = (k, i) => B.viewer([{ src: ANH + k + "-truoc.webp", cap: "Bìa trước, " + tenBia(k) }, { src: ANH + k + "-sau.webp", cap: "Bìa sau" }, { src: ANH + "ruot-mau.webp", cap: "Trang mẫu điền sẵn", sub: "Chín cuốn dùng chung ruột sổ." }, { src: ANH + "ruot-ghi.webp", cap: "Trang ghi của Bài 1", sub: "Mỗi cuốn có 20 trang ghi." }], i || 0);

/* Lật từng cuốn: vuốt ngang trên điện thoại, bấm mũi tên trên máy tính */
let dangXem = "";
function latSo(onDoi) {
  const dau = dangXem || (ME.chon && ME.chon.bia !== "khong" && ME.chon.bia) || "toan"; let k = Math.max(0, BIA.findIndex(x => x[0] === dau));
  const ten = h("b", { class: "sg-ten", "aria-live": "polite" }), cham = h("div", { class: "sg-cham", "aria-hidden": "true" }, ...BIA.map(() => h("i")));
  const cuon = BIA.map(([id, t], i) => h("button", { type: "button", class: "sg-cuon", "aria-label": "Xem kỹ sổ " + t, onclick: () => i === k ? xemSo(id) : toi(i) }, h("img", { src: ANH + id + "-truoc.webp", alt: "Bìa sổ " + t, width: 560, height: 795, loading: Math.abs(i - k) < 3 ? "eager" : "lazy", draggable: "false" })));
  const dai = h("div", { class: "sg-dai", tabindex: "0", role: "group", "aria-label": "Chín bìa sổ, vuốt ngang để lật" }, ...cuon);
  const tr = h("button", { type: "button", class: "icon-btn sg-mui", "aria-label": "Cuốn trước", onclick: () => toi(k - 1) }, icon("back")), ph = h("button", { type: "button", class: "icon-btn sg-mui sau", "aria-label": "Cuốn sau", onclick: () => toi(k + 1) }, icon("back"));
  const ve = () => { dangXem = BIA[k][0]; ten.textContent = BIA[k][1]; cuon.forEach((c, i) => c.classList.toggle("on", i === k)); [...cham.children].forEach((c, i) => c.classList.toggle("on", i === k)); tr.disabled = !k; ph.disabled = k === BIA.length - 1; onDoi(BIA[k][0]); };
  const vi = i => cuon[i].offsetLeft - (dai.clientWidth - cuon[i].offsetWidth) / 2;
  const toi = i => { if (i < 0 || i >= BIA.length) return; dai.scrollTo({ left: vi(i), behavior: B.reduced ? "auto" : "smooth" }); };
  dai.addEventListener("scroll", () => { const m = dai.scrollLeft + dai.clientWidth / 2; let g = 0, d = 1e9; cuon.forEach((c, i) => { const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - m); if (x < d) { d = x; g = i; } }); if (g !== k) { k = g; ve(); } }, { passive: true });
  dai.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); toi(k - 1); } if (e.key === "ArrowRight") { e.preventDefault(); toi(k + 1); } });
  requestAnimationFrame(() => { dai.scrollLeft = vi(k); }); ve();
  return h("div", { class: "sg-lat" }, h("div", { class: "sg-khung" }, tr, dai, ph), ten, cham);
}
function sgShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Sổ của bạn", "Chọn cuốn sổ hợp với bạn.", "Chín cuốn có ruột giống nhau, chỉ khác bìa. Bạn chọn bìa nào cũng được, không cần đúng môn chuyên của mình."));
  const day = h("div", { class: "stack sg-day" });
  const c = ME.chon, d = dot(), mo = dangMo();
  const card = h("div", { class: "card stack sg-chon" });
  const nut = h("button", { class: "btn", type: "button" });
  let dangO = "";
  card.append(latSo(k => { dangO = k; const da = c && c.bia === k; nut.textContent = da ? "Bạn đang chọn cuốn này" : c && c.bia !== "khong" ? "Đổi sang cuốn này" : "Chọn cuốn này"; nut.disabled = !!da; }));
  card.append(h("button", { class: "btn-link", type: "button", text: "Xem bìa sau và trang ruột", onclick: () => xemSo(dangO, 1) }));
  if (mo) {
    nut.onclick = async () => { nut.disabled = true; if (!await chonBia(dangO)) nut.disabled = false; };
    card.append(nut, h("p", { class: "hint", text: "Chốt lúc " + ngayGio(d.han) + ". Trước giờ đó bạn đổi bao nhiêu lần cũng được." }));
    if (!c || c.bia !== "khong") card.append(armed("Mình chỉ dùng trang web", "Không nhận sổ giấy, chỉ dùng trang web", () => chonBia("khong"), "btn-link"));
    else card.append(h("p", { class: "hint", text: "Bạn đang chọn chỉ dùng trang web. Điều này không làm bạn mất xu." }));
  } else if (S.mode !== "cloud" || !S.user) card.append(h("p", { class: "hint", text: "Đăng nhập và nhập mã tham gia để chọn sổ." }), S.fbReady ? B.signInButton() : "");
  else if (!ME.ma) card.append(h("p", { class: "hint", text: "Bạn cần nhập mã tham gia trước khi chọn sổ." }), h("a", { class: "btn-soft", href: "#du-doan", text: "Nhập mã tham gia" }));
  else if (!c) card.append(h("p", { class: "hint", text: d.lop.includes(ME.lop) && d.han && Date.now() >= d.han ? "Đợt chọn sổ của lớp bạn đã chốt lúc " + ngayGio(d.han) + "." : "Lớp bạn chưa đến đợt chọn sổ. Khi nhóm mở đợt, bạn sẽ chọn được ở đây." }));
  if (c && c.bia !== "khong") {
    const ve = !c.nhanAt && dot().tt[ME.lop] === "veLop" && !mo;
    day.append(h("div", { class: "card sg-cua" }, h("img", { src: ANH + c.bia + "-truoc.webp", alt: "" }), h("div", { class: "stack" }, h("h3", { text: "Sổ " + tenBia(c.bia) }), h("p", { text: trangThai() }), ve ? h("button", { class: "btn sm", type: "button", text: "Mình đã nhận sổ", onclick: nhanSo }) : null, h("a", { href: "#quet-so", text: "Quét một trang ›" }))));
  }
  day.append(card); w.append(day);
  if (S.vaiTro && S.vaiTro.vai === "giaoVien" && !S.isAdmin) dsPhat(day, S.vaiTro.lop);
}
B.view("so-giay", { show: sgShow });

/* Trang chủ: bìa của bạn và trạng thái */
function theNha() {
  const box = $("homeBento"); if (!box) return;
  let t = $("sgNha"); const c = ME.chon;
  if (S.mode !== "cloud" || !c || c.bia === "khong") { if (t) t.remove(); return; }
  const n = h("a", { class: "card sg-cua sg-nha", id: "sgNha", href: "#so-giay" }, h("img", { src: ANH + c.bia + "-truoc.webp", alt: "" }), h("div", null, h("h3", { text: "Sổ " + tenBia(c.bia) + " của bạn" }), h("p", { class: "hint", text: trangThai() })));
  if (t) t.replaceWith(n); else box.before(n);
}
/* Lời mời hiện một lần cho mỗi đợt, ngay sau khi đăng nhập */
function moiChon() {
  if (!dangMo() || ME.chon) return;
  const khoa = "sbm-moi-so-" + S.uid + "-" + dot().han; if (lget(khoa)) return;
  setTimeout(() => {
    if (!dangMo() || ME.chon || lget(khoa) || document.querySelector(".modal") || S.view === "so-giay") return;
    lset(khoa, 1);
    const m = B.modal("Đến lượt lớp bạn chọn sổ", h("div", { class: "stack sg-moi" }, h("div", { class: "sg-quat", "aria-hidden": "true" }, ...["van", "toan", "sinh"].map(k => h("img", { src: ANH + k + "-truoc.webp", alt: "" }))),
      h("p", { text: "Nhóm sẽ in cho bạn một cuốn Sổ biết mình. Bạn chọn bìa trước " + ngayGio(dot().han) + " nhé." }),
      h("button", { class: "btn", type: "button", text: "Xem chín cuốn sổ", onclick: () => { m.close(); B.go("so-giay"); } }),
      h("button", { class: "btn-soft", type: "button", text: "Để sau", onclick: () => m.close() }),
      armed("Mình chỉ dùng trang web", "Không nhận sổ giấy, chỉ dùng trang web", () => { m.close(); chonBia("khong"); }, "btn-link")), { noFocus: true });
  }, 1200);
}
B.on("xu", () => { theNha(); moiChon(); });
B.on("cms", () => { theNha(); moiChon(); });
B.on("auth", () => { if (S.mode !== "cloud") theNha(); });

/* ================= NHÓM VÀ GIÁO VIÊN ================= */
const taiChon = async lops => lops ? (await Promise.all(lops.map(l => X.q1("chonSo", "lop", l)))).flat() : X.docs(await F().getDocs(F().collection(F().db, "chonSo")));
const xepMa = (a, b) => String(a.lop).localeCompare(b.lop) || String(a.ma).localeCompare(b.ma);
const csvPhat = (ds, ten) => X.csv("phat-so-" + ten + "-" + B.todayKey() + ".csv", [["ma", "khoi", "lop", "bia", "da_nhan"], ...ds.filter(x => x.bia !== "khong").sort(xepMa).map(x => [x.ma, x.khoi, x.lop, tenBia(x.bia), x.nhanAt ? ngayVN(ms(x.nhanAt)) : ""])]);
async function dsPhat(box, lops) {
  const c = h("div", { class: "card stack" }, h("h3", { text: "Danh sách phát sổ" }), h("p", { class: "hint", text: "Đang tải…" })); box.append(c);
  try {
    const ds = (await taiChon(lops)).filter(x => x.bia !== "khong").sort(xepMa); c.lastChild.remove();
    c.append(h("p", { class: "hint", text: "Danh sách chỉ có mã, không có họ tên. Thầy cô đối chiếu với bảng tên mình giữ ngoài trang." }));
    if (!ds.length) return c.append(h("p", { text: "Chưa có bạn nào chọn sổ." }));
    c.append(h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, ...["Mã", "Lớp", "Bìa", "Đã nhận"].map(t => h("th", { text: t })))), h("tbody", null, ...ds.map(x => h("tr", null, h("td", null, h("b", { text: x.ma })), h("td", { text: x.lop }), h("td", { text: tenBia(x.bia) }), h("td", { text: x.nhanAt ? ngayNgan(ms(x.nhanAt)) : "" })))))),
      h("button", { class: "btn-soft sm", type: "button", text: "Tải danh sách (CSV)", style: "align-self:flex-start", onclick: () => csvPhat(ds, lops.join("-")) }));
  } catch (e) { c.lastChild.textContent = "Chưa tải được danh sách."; }
}
X.admSoGiay = async box => {
  const f = F(), d = dot(), chon = new Set(d.lop), tt = Object.assign({}, d.tt), m = h("p", { class: "msg" });
  if (!ME.luatMoi) box.append(h("div", { class: "notice" }, h("span", { text: "Máy chủ chưa có quy tắc bảo mật bản 4.2 nên học sinh chưa chọn sổ và chưa khoá bằng máy quét được. Hãy dán lại tệp firebase/firestore.rules vào Firebase rồi tải lại trang." })));
  const luu = async them => { const v = Object.assign({ lop: [...chon].sort(), han: S.cfg.soGiay && S.cfg.soGiay.han || null, tt, tatQuet: d.tatQuet }, them); if (!v.han) delete v.han; await f.setDoc(f.doc(f.db, "cauHinh", "chung"), { soGiay: v }, { mergeFields: ["soGiay"] }); await B.loadCms(); };
  const lopBox = h("div", { class: "codegrid xu-lops" });
  const ve = () => lopBox.replaceChildren(...X.LOPS.map(l => h("button", { type: "button", class: chon.has(l) ? "used" : "", "aria-pressed": String(chon.has(l)), text: l, onclick: () => { chon.has(l) ? chon.delete(l) : chon.add(l); ve(); } }))); ve();
  const t0 = d.han || Date.now() + 7 * 864e5, ng = h("input", { type: "date", value: ngayVN(t0) }), gio = h("input", { type: "time", value: d.han ? gioVN(t0) : "21:00" });
  const form = h("form", { class: "card stack", novalidate: true }, h("h3", { text: "Đợt chọn sổ" }), h("p", { class: "hint", text: "Chỉ các lớp được đánh dấu mới chọn bìa được, và chỉ đến hạn chốt." }), lopBox,
    h("div", { class: "chips", style: "gap:10px" }, h("button", { class: "btn-soft sm", type: "button", text: "Chọn cả 24 lớp", onclick: () => { X.LOPS.forEach(l => chon.add(l)); ve(); } }), h("button", { class: "btn-soft sm", type: "button", text: "Bỏ chọn hết", onclick: () => { chon.clear(); ve(); } })),
    h("div", { class: "row3" }, h("label", null, "Ngày chốt", ng), h("label", null, "Giờ chốt (giờ Việt Nam)", gio)), h("button", { class: "btn sm", type: "submit", text: "Lưu đợt chọn sổ", style: "align-self:flex-start" }), m);
  form.onsubmit = async e => { e.preventDefault(); const t = docGioVN(ng.value, gio.value || "21:00"); if (isNaN(t)) return msg(m, "Chọn ngày và giờ chốt.", "err"); try { await luu({ han: f.Timestamp.fromDate(t) }); toast("Đã lưu đợt chọn sổ: " + chon.size + " lớp, chốt lúc " + ngayGio(t.getTime()) + "."); } catch (er) { msg(m, "Chưa lưu được.", "err"); } };
  const sw = h("input", { type: "checkbox", class: "switch", role: "switch", checked: d.tatQuet ? null : true });
  sw.onchange = async () => { try { await luu({ tatQuet: !sw.checked }); toast(sw.checked ? "Học sinh khoá được bằng máy quét." : "Đã tạm tắt việc khoá bằng máy quét."); } catch (e) { sw.checked = !sw.checked; toast("Chưa lưu được."); } };
  box.append(form, h("div", { class: "card stack" }, h("label", { class: "toggle" }, h("span", { text: "Cho khoá dự đoán bằng máy quét" }), sw), h("p", { class: "hint", text: "Máy đọc mới thử trên ảnh mô phỏng, chưa thử trên ảnh chụp thật. Trước khi khoá, học sinh luôn phải xem lại từng con số." })));
  const kq = h("div", { class: "card stack" }, h("h3", { text: "Số lượng theo lớp và bìa" }), h("p", { class: "hint", text: "Đang tải…" })); box.append(kq);
  let ds; try { ds = await taiChon(); } catch (e) { kq.lastChild.textContent = ME.luatMoi ? "Chưa tải được." : "Bảng này hiện sau khi dán quy tắc mới."; return; }
  kq.lastChild.remove();
  const lops = [...new Set([...d.lop, ...ds.map(x => x.lop)])].sort(), dem = (l, b) => ds.filter(x => (!l || x.lop === l) && (b ? x.bia === b : x.bia !== "khong")).length;
  if (!lops.length) return kq.append(h("p", { class: "hint", text: "Chưa mở đợt nào." }));
  const o = (t, c) => h("td", { class: c || "num", text: String(t) }), dong = (ten, l) => h("tr", null, h("td", null, h("b", { text: ten })), ...BIA.map(([b]) => o(dem(l, b))), o(dem(l)), o(dem(l, "khong")),
    h("td", null, l ? (() => { const s = h("select", { "aria-label": "Trạng thái sổ lớp " + l }, ...Object.entries(TT).map(([k, t]) => h("option", { value: k, text: t, selected: (tt[l] || "cho") === k ? true : null }))); s.onchange = async () => { const cu = tt[l]; tt[l] = s.value; try { await luu({ lop: dot().lop }); toast("Lớp " + l + ": " + TT[s.value].toLowerCase() + "."); } catch (e) { tt[l] = cu; toast("Chưa lưu được."); } }; return s; })() : null));
  kq.append(h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, h("th", { text: "Lớp" }), ...BIA.map(x => h("th", { class: "num", text: X.monNgan(x[1]) })), h("th", { class: "num", text: "Tổng cuốn" }), h("th", { class: "num", text: "Chỉ dùng web" }), h("th", { text: "Trạng thái" }))), h("tbody", null, ...lops.map(l => dong(l, l)), dong("Cộng", "")))),
    h("div", { class: "chips", style: "gap:10px" }, h("button", { class: "btn-soft sm", type: "button", text: "Tải số lượng để gửi nhà in (CSV)", onclick: () => X.csv("so-luong-bia-" + B.todayKey() + ".csv", [["lop", ...BIA.map(x => x[1]), "tong"], ...lops.map(l => [l, ...BIA.map(([b]) => dem(l, b)), dem(l)]), ["cong", ...BIA.map(([b]) => dem("", b)), dem("")]]) }), h("button", { class: "btn-soft sm", type: "button", text: "Tải danh sách phát sổ (CSV)", onclick: () => csvPhat(ds, "tat-ca") })));
};

/* ================= QUÉT TRANG SỔ ================= */
const MUC = { 1: { ten: "Mục 1", viec: "Trước giờ làm bài", nut: "Khoá dự đoán", o: ["t1", "chac", "dua", "on"], khoa: "t1" }, 2: { ten: "Mục 2", viec: "Vừa làm xong", nut: "Khoá điểm ước lượng", o: ["t2"], khoa: "t2" }, 3: { ten: "Mục 3", viec: "Khi nhận bài", nut: "Khoá điểm thật", o: ["that"], khoa: "thuc" },
  muon: { ten: "Nhập muộn", viec: "Lưu vào Bài tự ghi", nut: "Lưu vào Bài tự ghi", o: ["t1", "chac", "dua", "that"] }, thu: { ten: "Thử máy đọc", viec: "Không lưu gì", nut: "", o: ["t1", "chac", "dua", "on", "t2", "that"] } };
const ON = [["tuLam", "Tự làm trước"], ["hoiNguoc", "Nhờ AI hỏi ngược"], ["lamLai", "Tự làm lại (không dùng AI)"]];
const NHAN = { t1: "Mình đoán", chac: "Mức chắc chắn", dua: "Mức độ dùng AI khi ôn tập (%)", on: "Cách ôn bài (chọn được nhiều ô)", t2: "Mình ước lượng", that: "Điểm thật" };
const Q = { bai: "", muc: 0, buoc: "chon", v: null, xong: null };
const NHAP = "sbm-quet-nhap";
X.quetMo = () => S.mode === "cloud" && !!ME.ma && ME.luatMoi && !dot().tatQuet;
X.moQuet = id => { Object.assign(Q, { bai: id, muc: 0, buoc: "chon", v: null }); B.go("quet-so"); };
const banGhi = id => ME.recs.find(r => r.baiId === id);
const daMuon = id => ((B.data.nc && B.data.nc.baiKiemTra) || []).some(t => t.id === "so-" + id);
/* Những mục còn gửi được của một bài, theo đúng quy tắc máy chủ */
function mucMo(l) {
  const r = banGhi(l.id), T = ms(l.batDau), now = Date.now(), o = [];
  if (now < T) return r && r.t1 ? o : ["1"];
  if (now < T + KHOA_T2 && l.traBai !== true && !(r && (r.t2 || r.thuc))) o.push("2");
  if (r && !r.thuc) o.push("3");
  if (!(r && r.t1) && !daMuon(l.id)) o.push("muon");
  return o;
}
const tenBai = l => l.mon + " " + ngayNgan(ms(l.batDau));
/* Trang số mấy đã gắn với bài nào: suy ra từ các bản ghi đã khoá, không cần lưu riêng */
function trangCua() { const m = new Map(); for (const r of ME.recs) for (const k of ["t1", "t2", "thuc"]) if (r[k] && r[k].trang) m.set(r[k].trang, r.baiId); return m; }

function qShow(root) {
  const w = h("div", { class: "in sg-quet" }); root.replaceChildren(h("section", { class: "band" }, w));
  if (Q.buoc === "xem") return veXem(w);
  if (Q.buoc === "xong") return veXong(w);
  w.append(head("Quét trang sổ", "Chụp trang ghi, máy đọc các ô.", "Bạn luôn xem lại và sửa được trước khi khoá. Ảnh chỉ xử lý trên máy của bạn, không gửi đi và không lưu lại."));
  const box = h("div", { class: "stack sg-day" }); w.append(box);
  const thu = h("div", { class: "card stack" }, h("h3", { text: "Thử máy đọc" }), h("p", { class: "hint", text: "Chụp thử một trang ghi bất kỳ để xem máy đọc có đúng không. Phần thử không lưu gì cả." }), nutChup("thu", true));
  if (S.mode !== "cloud" || !S.user) { box.append(B.gate("Đăng nhập để khoá dự đoán từ sổ", "Dự đoán chỉ được tính khi máy chủ ghi nhận giờ gửi."), thu); return; }
  if (!ME.p) { box.append(h("p", { class: "hint", text: "Đang tải lịch kiểm tra của lớp…" })); X.tai().then(() => { if (S.view === "quet-so" && box.isConnected) B.rerender(); }); return; }
  if (!ME.ma || !/^L\d\d$/.test(ME.lop)) { box.append(h("div", { class: "card stack" }, h("h3", { text: "Bạn cần mã tham gia đã gắn lớp" }), h("a", { class: "btn", href: "#du-doan", text: "Nhập mã tham gia" })), thu); return; }
  if (!X.quetMo()) { box.append(h("div", { class: "notice" }, h("span", { text: dot().tatQuet ? "Nhóm đang tạm tắt việc khoá bằng máy quét." : "Máy chủ chưa mở phần khoá bằng sổ giấy." }), h("a", { href: "#du-doan", text: "Ghi dự đoán trên trang ›" })), thu); return; }
  const nhap = lget(NHAP), ln = nhap && nhap.uid === S.uid && ME.lich.find(l => l.id === nhap.bai);
  if (ln && mucMo(ln).length) box.append(h("div", { class: "notice" }, h("span", { text: "Lần quét bài " + tenBai(ln) + " chưa khoá được." }), h("div", { class: "chips" }, h("button", { type: "button", text: "Mở lại", onclick: () => { Q.bai = nhap.bai; Q.muc = mucMo(ln).includes(nhap.muc) ? nhap.muc : mucMo(ln)[0]; Q.v = nhap.v; Q.buoc = "xem"; B.rerender(); } }), h("button", { type: "button", text: "Bỏ", onclick: () => { lset(NHAP, null); B.rerender(); } }))));
  const ds = ME.lich.filter(l => Date.now() - ms(l.batDau) < 45 * 864e5 && mucMo(l).length).sort((a, b) => Math.abs(ms(a.batDau) - Date.now()) - Math.abs(ms(b.batDau) - Date.now()));
  const card = h("div", { class: "card stack" }, h("h3", { text: "Trang này của bài nào?" }));
  box.append(card, thu);
  if (!ds.length) { card.append(h("p", { class: "hint", text: "Chưa có bài nào đang mở. Nếu bài của bạn chưa có trong lịch của lớp, bạn nhắn cán sự thêm giúp nhé." })); return; }
  if (!ds.some(l => l.id === Q.bai)) { Q.bai = ds.length === 1 ? ds[0].id : ""; Q.muc = 0; }
  const list = h("div", { class: "sg-bai", role: "radiogroup", "aria-label": "Bài kiểm tra" }), duoi = h("div", { class: "stack" }); card.append(list, duoi);
  const ve = () => {
    list.replaceChildren(...ds.map(l => h("button", { type: "button", role: "radio", "aria-checked": String(l.id === Q.bai), class: l.id === Q.bai ? "on" : "", onclick: () => { Q.bai = l.id; Q.muc = 0; ve(); } }, h("b", { text: l.mon }), h("span", { class: "hint", text: [l.hinhThuc, ngayGio(ms(l.batDau))].filter(Boolean).join(" · ") }))));
    const l = ds.find(x => x.id === Q.bai); if (!l) { duoi.replaceChildren(h("p", { class: "hint", text: "Chọn một bài rồi mới chụp, vì trang sổ không cho máy biết môn và ngày." })); return; }
    const mo = mucMo(l); if (!mo.includes(Q.muc)) Q.muc = mo[0];
    const chips = h("div", { class: "chips xu-tabs", role: "group", "aria-label": "Mục cần gửi" }, ...mo.map(k => h("button", { type: "button", class: k === Q.muc ? "on" : "", "aria-pressed": String(k === Q.muc), text: MUC[k].ten + " · " + MUC[k].viec, onclick: () => { Q.muc = k; ve(); } })));
    const han = { 1: "Mục 1 đóng lúc " + ngayGio(ms(l.batDau)) + ".", 2: "Mục 2 đóng khi lớp được trả bài, muộn nhất " + ngayGio(ms(l.batDau) + KHOA_T2) + ".", 3: "Điểm thật chỉ ghi được một lần.", muon: "Bài đã bắt đầu nên không khoá dự đoán được nữa. Bạn lưu vào Bài tự ghi được, phần này không sinh xu." }[Q.muc];
    duoi.replaceChildren(chips, h("p", { class: "hint", text: han }), nutChup(Q.muc));
  };
  ve();
}
function nutChup(muc, phu) {
  const m = h("p", { class: "msg", role: "status" });
  const tep = h("input", { type: "file", accept: "image/*", class: "sg-tep", "aria-label": "Chọn ảnh có sẵn" });
  tep.onchange = async () => { const t = tep.files[0]; tep.value = ""; if (!t) return; msg(m, "Đang đọc ảnh…"); await nghi(); try { xuLy(docAnh(await anhTuTep(t)), muc, x => msg(m, x, "err")); } catch (e) { msg(m, "Không mở được ảnh này. Bạn thử ảnh khác nhé.", "err"); } };
  return h("div", { class: "stack" }, h("div", { class: "sg-nut" }, h("button", { class: phu ? "btn-soft" : "btn", type: "button", onclick: () => moMayAnh(muc) }, icon("camera"), "Mở máy ảnh"), h("label", { class: "btn-soft" }, "Chọn ảnh có sẵn", tep), muc === "thu" ? null : h("button", { class: "btn-soft", type: "button", text: "Nhập tay", onclick: () => nhapTay(muc) })), m);
}
const nghi = () => new Promise(r => setTimeout(r, 30));
const LOI_ANH = { goc: "Chưa thấy đủ bốn ô vuông đen. Bạn lùi máy ra một chút nhé.", toi: "Ảnh hơi tối. Bạn thử chỗ sáng hơn hoặc nghiêng sổ để tránh loá." };
/* Vẽ nguồn (khung hình hay ảnh) ra điểm ảnh, cạnh dài không quá max */
const khungVe = document.createElement("canvas");
function diemAnh(src, sw, sh, max) {
  const k = Math.min(1, max / Math.max(sw, sh)), c = khungVe; c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(src, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height);
}
const xoaAnh = () => { khungVe.width = khungVe.height = 1; };
const docAnh = im => { try { return window.SBM_DOC.doc(im); } finally { xoaAnh(); } };
async function anhTuTep(t) {
  const u = URL.createObjectURL(t);
  try { const i = new Image(); i.src = u; await i.decode(); return diemAnh(i, i.naturalWidth, i.naturalHeight, 2200); } finally { URL.revokeObjectURL(u); }
}
/* Đưa kết quả đọc sang màn hình kiểm tra */
function xuLy(kq, muc, bao) {
  if (kq.loi) { bao(LOI_ANH[kq.loi]); return false; }
  const o = MUC[muc].o, v = { nguon: "quet", trang: kq.trang, gia: {}, may: {}, hoi: [], sua: [], nghi: kq.nghi };
  for (const k of ["t1", "chac", "dua", "t2", "that"]) { v.may[k] = typeof kq[k] === "number" ? kq[k] : kq[k] === "hoi" ? "hoi" : null; v.gia[k] = typeof kq[k] === "number" ? kq[k] : null; if (kq[k] === "hoi" && o.includes(k)) v.hoi.push(k); }
  v.may.on = v.gia.on = kq.on.slice(); if (kq.nghi.on && o.includes("on")) v.hoi.push("on");
  Object.assign(Q, { muc, v, buoc: "xem" }); B.rerender(); scrollTo(0, 0); return true;
}
function nhapTay(muc) { Object.assign(Q, { muc, buoc: "xem", v: { nguon: "tay", trang: null, gia: { on: [] }, may: {}, hoi: [], sua: [], nghi: {} } }); B.rerender(); scrollTo(0, 0); }

/* ----- máy ảnh ----- */
let dongMay = null;
async function moMayAnh(muc) {
  if (dongMay) return;
  const vid = h("video", { playsinline: true, muted: true, autoplay: true }); vid.muted = true;
  const ve = h("canvas", { "aria-hidden": "true" }), bao = h("p", { class: "sg-bao", role: "status", "aria-live": "polite", text: "Đang mở máy ảnh…" });
  const l = ME.lich.find(x => x.id === Q.bai), chup = h("button", { type: "button", class: "sg-chup", "aria-label": "Chụp" });
  const tep = h("input", { type: "file", accept: "image/*", class: "sg-tep", "aria-label": "Chọn ảnh có sẵn" });
  const el = h("div", { class: "sg-may", role: "dialog", "aria-modal": "true", "aria-label": "Máy ảnh quét trang sổ" },
    h("div", { class: "tren" }, h("div", null, h("b", { text: muc === "thu" ? "Thử máy đọc" : l ? l.mon + " · " + ngayGio(ms(l.batDau)) : "" }), h("span", { text: muc === "thu" ? "Không lưu gì cả" : MUC[muc].ten + " · " + MUC[muc].viec })), h("button", { type: "button", class: "sg-dong", "aria-label": "Đóng máy ảnh", onclick: () => dong() }, icon("x"))),
    h("div", { class: "ngam" }, vid, ve, bao),
    h("div", { class: "duoi" }, h("label", null, "Chọn ảnh có sẵn", tep), chup, muc === "thu" ? h("span") : h("button", { type: "button", text: "Nhập tay", onclick: () => { dong(); nhapTay(muc); } })),
    h("p", { class: "nho", text: "Chỉ cần chụp phần trong khung bốn góc. Ảnh chỉ xử lý trên máy bạn rồi xoá." }));
  let luong = null, het = false, ban = false;
  const phim = e => { if (e.key === "Escape") dong(); }, an = () => { if (document.hidden) dong(); };
  const dong = () => { if (het) return; het = true; dongMay = null; if (luong) luong.getTracks().forEach(t => t.stop()); vid.srcObject = null; xoaAnh(); el.remove(); document.documentElement.classList.remove("sg-mo"); document.removeEventListener("keydown", phim); document.removeEventListener("visibilitychange", an); };
  dongMay = dong; document.body.append(el); document.documentElement.classList.add("sg-mo"); document.addEventListener("keydown", phim); chup.focus({ preventScroll: true });
  const noi = (t, tot) => { bao.textContent = t; bao.classList.toggle("tot", !!tot); };
  tep.onchange = async () => { const t = tep.files[0]; tep.value = ""; if (!t) return; ban = true; noi("Đang đọc ảnh…"); await nghi(); try { const k = docAnh(await anhTuTep(t)); if (!k.loi) { dong(); xuLy(k, muc); return; } noi(LOI_ANH[k.loi]); } catch (e) { noi("Không mở được ảnh này. Bạn thử ảnh khác nhé."); } setTimeout(() => { ban = false; }, 2500); };
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw 0;
    luong = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } } });
    if (het) { luong.getTracks().forEach(t => t.stop()); return; }
    vid.srcObject = luong; await vid.play();
    document.addEventListener("visibilitychange", an);
  } catch (e) { if (!het) { noi("Trang chưa được phép dùng máy ảnh. Bạn chọn ảnh có sẵn hoặc nhập tay."); chup.disabled = true; } return; }
  noi("Đưa bốn ô vuông đen vào khung");
  const doDem = x => MUC[muc].o.filter(k => k === "on" ? x.nghi.on : x[k] === "hoi").length + (x.trang == null ? 1 : 0);
  let nhat = null, lan = 0;
  /* Chụp một khung hình đầy đủ rồi đọc. Tự chụp thì đọc tối đa ba khung, lấy khung ít ô phải hỏi nhất. */
  const doc = tay => {
    const k = docAnh(diemAnh(vid, vid.videoWidth, vid.videoHeight, 2200));
    if (k.loi) { if (tay) noi(LOI_ANH[k.loi]); return false; }
    if (!nhat || doDem(k) < doDem(nhat)) nhat = k; lan++;
    if (tay || !doDem(nhat) || lan >= 3) { dong(); if (navigator.vibrate) navigator.vibrate(40); xuLy(nhat, muc); return true; }
    return false;
  };
  chup.onclick = async () => { if (ban) return; ban = true; noi("Đang đọc ảnh…"); await nghi(); if (!het && !doc(true)) setTimeout(() => { ban = false; }, 1500); };
  let truoc = null, yen = 0, hut = 0;
  const xem = () => {
    if (het) return;
    if (!ban && vid.videoWidth) {
      const im = diemAnh(vid, vid.videoWidth, vid.videoHeight, 900), t = window.SBM_DOC.tim(im), g = ve.getContext("2d");
      ve.width = im.width; ve.height = im.height;
      if (t) {
        hut = 0; g.strokeStyle = "#3fe08a"; g.lineWidth = Math.max(4, im.width / 110); g.lineJoin = g.lineCap = "round";
        t.goc.forEach((p, i) => { const a = t.goc[(i + 3) % 4], b = t.goc[(i + 1) % 4], q = z => [p[0] + (z[0] - p[0]) * .12, p[1] + (z[1] - p[1]) * .12]; g.beginPath(); g.moveTo(...q(a)); g.lineTo(...p); g.lineTo(...q(b)); g.stroke(); });
        const xe = truoc ? Math.max(...t.goc.map((p, i) => Math.hypot(p[0] - truoc[i][0], p[1] - truoc[i][1]))) / im.width : 1;
        yen = xe < .015 ? yen + 1 : 0; truoc = t.goc; noi("Đã thấy đủ bốn góc, giữ yên", true);
        if (yen >= 1 && doc(false)) return;
      } else { truoc = null; yen = 0; if (++hut > 8) { let s = 0; for (let i = 0; i < im.data.length; i += 404) s += im.data[i + 1]; noi(LOI_ANH[s / (im.data.length / 404) < 55 ? "toi" : "goc"]); } }
    }
    setTimeout(xem, 220);
  };
  xem();
}
B.on("route", d => { if (d.v !== "quet-so") { if (dongMay) dongMay(); if (Q.buoc !== "chon") Object.assign(Q, { buoc: "chon", v: null }); } });

/* ----- kiểm tra lại: các ô hiện đúng như trang giấy ----- */
const oDiem = k => k === "t1" || k === "t2" || k === "that";
function hangTron(k, v, doi) {
  const nghi = v.hoi.includes(k) && v.gia[k] == null ? v.nghi[k] || [] : [];
  const nut = (ten, on, vang, chon, nhan) => h("button", { type: "button", class: "sg-o" + (on ? " on" : "") + (vang ? " vang" : ""), role: k === "on" ? "checkbox" : "radio", "aria-checked": String(!!on), "aria-label": nhan, text: ten, onclick: chon });
  const box = h("div", { class: "sg-hang" }), hoi = v.hoi.includes(k) && (k === "on" ? !v.sua.includes("on") : v.gia[k] == null);
  if (k === "on") {
    box.append(...ON.map(([id, t]) => { const on = v.gia.on.includes(id), vang = hoi && (v.nghi.on || []).includes(id); return h("button", { type: "button", role: "checkbox", "aria-checked": String(on), class: "sg-cach" + (on ? " on" : "") + (vang ? " vang" : ""), onclick: () => { v.gia.on = on ? v.gia.on.filter(x => x !== id) : [...v.gia.on, id]; doi(k); } }, h("i"), t); }));
    if (hoi) box.append(h("button", { type: "button", class: "btn-link", text: "Để như đang hiện", onclick: () => doi(k) }));
    return { box, hoi };
  }
  const g = v.gia[k], ng = v.tam && v.tam[k];
  if (oDiem(k)) {
    const a = g != null ? Math.floor(g) : ng && ng.a != null ? ng.a : null, b = g != null ? g - Math.floor(g) : ng && ng.b != null ? ng.b : null;
    const dat = (x, y) => { if (x === 10) y = 0; v.tam = Object.assign({}, v.tam, { [k]: { a: x, b: y } }); v.gia[k] = x != null && y != null ? x + y : null; doi(k); };
    const na = nghi.nguyen || [], nb = nghi.le || [];
    box.append(h("div", { class: "sg-day-o", role: "radiogroup", "aria-label": NHAN[k] + ", phần nguyên" }, ...Array.from({ length: 11 }, (_, i) => nut(String(i), a === i, a == null && na.includes(i), () => dat(i, b), i + " điểm"))),
      h("div", { class: "sg-day-o le" }, h("span", { text: "phần lẻ" }), h("div", { role: "radiogroup", "aria-label": NHAN[k] + ", phần lẻ" }, ...[0, .25, .5, .75].map(x => { const o = nut(x ? String(x * 100) : "0", b === x, b == null && nb.includes(x), () => dat(a, x), "phần lẻ " + num(x)); if (a === 10 && x) o.disabled = true; return o; }))));
  } else {
    const ds = k === "chac" ? [1, 2, 3, 4, 5] : Array.from({ length: 11 }, (_, i) => i * 10);
    box.append(h("div", { class: "sg-day-o" + (k === "chac" ? " chac" : ""), role: "radiogroup", "aria-label": NHAN[k] }, ...ds.map(x => nut(String(x), g === x, Array.isArray(nghi) && nghi.includes(x), () => { v.gia[k] = x; doi(k); }, k === "chac" ? x + ", " + TUTIN[x].toLowerCase() : x + " phần trăm"))));
  }
  return { box, hoi };
}
/* Điểm máy phân vân: phần nào chắc thì điền sẵn, phần còn lại để bạn chọn */
function tamBanDau(v) {
  if (v.tam) return; v.tam = {};
  for (const k of ["t1", "t2", "that"]) { const n = v.nghi[k]; if (n && v.gia[k] == null) v.tam[k] = { a: n.nguyen.length === 1 ? n.nguyen[0] : null, b: n.le.length === 1 ? n.le[0] : null }; }
}
function veXem(w) {
  const v = Q.v, thu = Q.muc === "thu", M = MUC[Q.muc], l = ME.lich.find(x => x.id === Q.bai), r = l && banGhi(l.id), quet = v.nguon === "quet";
  if (!thu && !l) { Object.assign(Q, { buoc: "chon", v: null }); B.rerender(); return; }
  tamBanDau(v);
  const lui = () => { Object.assign(Q, { buoc: "chon", v: null }); B.rerender(); };
  w.append(h("div", { class: "sg-dau" }, h("span", { text: thu ? "Thử máy đọc" : tenBai(l) + " · " + M.ten }), h("button", { type: "button", class: "btn-link", text: "Thoát", onclick: () => { lset(NHAP, null); lui(); } })),
    h("h2", { text: quet ? "Máy đọc thế này, đúng chưa?" : M.viec }), h("p", { class: "hint", text: quet ? "Dò với trang giấy, chạm vào ô khác để sửa." : "Chọn các ô giống như trên trang giấy." }));
  const canh = h("div", { class: "stack" }), card = h("div", { class: "card sg-xem" }), chan = h("div", { class: "stack" }); w.append(canh, card, chan);
  const tcau = !thu && (Q.muc === "2" || Q.muc === "3") && X.cauCua(l) ? X.oTungCau(X.cauCua(l), Q.muc === "2" ? "Ước lượng" : "Điểm thật") : null;
  const m = h("p", { class: "msg", role: "status" }), go = h("button", { class: "btn", type: "button", text: M.nut });
  let dongY = false;
  /* số trang */
  const map = trangCua(), gan = r && [r.t1, r.t2, r.thuc].map(x => x && x.trang).find(Boolean);
  if (!v.trang && gan && !quet) v.trang = gan;
  const veCanh = () => {
    canh.replaceChildren(); const nt = (t, ...them) => canh.append(h("div", { class: "notice" }, h("span", { text: t }), ...them));
    if (v.trang === 0) nt("Đây là trang mẫu điền sẵn, không phải trang ghi của bạn.");
    if (thu) return;
    const khac = v.trang && map.get(v.trang) !== l.id && map.has(v.trang) ? map.get(v.trang) : null, lk = khac && ME.lich.find(x => x.id === khac), ok = () => h("button", { class: "btn-soft sm", type: "button", text: "Vẫn đúng bài này", onclick: () => { dongY = true; veCanh(); veNut(); } });
    if (!dongY && khac) nt("Trang " + v.trang + " đang gắn với bài " + (lk ? tenBai(lk) : "khác") + ". Bạn có chụp nhầm trang không?", ok());
    else if (!dongY && v.trang && gan && gan !== v.trang) nt("Bài này đang gắn với trang " + gan + ", còn ảnh là trang " + v.trang + ". Bạn có chụp nhầm trang không?", ok());
    if (quet && r && r.t1 && typeof v.may.t1 === "number" && v.may.t1 !== r.t1.diem) nt("Trên giấy bạn tô mục 1 là " + num(v.may.t1) + ", còn số đã khoá là " + num(r.t1.diem) + ". Trang giữ số đã khoá.");
    if (quet && Q.muc === "2" && v.may.that != null) nt("Mục 3 đã được tô. Ước lượng ghi sau khi biết điểm thật không còn giá trị như trước, nên lần gửi này sẽ có dấu “đã thấy điểm thật”.");
    canGiu = !dongY && !!(khac || (v.trang && gan && gan !== v.trang)) || v.trang === 0;
  };
  let canGiu = false;
  const thieu = () => M.o.filter(k => k === "on" ? v.hoi.includes("on") && !v.sua.includes("on") : k === "that" && Q.muc === "muon" ? v.hoi.includes(k) && v.gia[k] == null : v.gia[k] == null);
  const veNut = () => { if (thu) return; go.disabled = canGiu || !v.trang || !!thieu().length; };
  const chonTrang = h("select", { "aria-label": "Số bài trong sổ" }, h("option", { value: "", text: "Chọn số bài" }), ...Array.from({ length: 20 }, (_, i) => h("option", { value: i + 1, text: "Bài " + (i + 1) })));
  const ve = () => {
    card.replaceChildren();
    if (!thu) {
      if (v.maDoc == null) v.maDoc = quet && !!v.trang;
      if (v.maDoc) card.append(h("p", { class: "hint", text: "Trang Bài " + v.trang + " trong sổ" }));
      else { chonTrang.value = v.trang || ""; card.append(h("label", null, quet ? "Máy chưa đọc được số trang. Bạn đang ghi ở bài số mấy?" : "Bạn đang ghi ở bài số mấy trong sổ?", chonTrang)); }
    } else card.append(h("p", { class: "hint", text: v.trang == null ? "Chưa đọc được số trang." : v.trang ? "Trang Bài " + v.trang + " trong sổ" : "Trang mẫu điền sẵn" }));
    for (const k of M.o) {
      const { box, hoi } = hangTron(k, v, kk => { const may = v.may[kk], cu = kk === "on" ? JSON.stringify((may || []).slice().sort()) === JSON.stringify(v.gia.on.slice().sort()) : may === v.gia[kk]; if (quet) { v.sua = v.sua.filter(x => x !== kk); if (!cu || v.hoi.includes(kk)) v.sua.push(kk); } if (!thu) lset(NHAP, { uid: S.uid, bai: Q.bai, muc: Q.muc, v }); ve(); });
      const g = v.gia[k], trong = quet && k !== "on" && g == null && !v.hoi.includes(k);
      card.append(h("div", { class: "sg-dong-o" + (hoi ? " hoi" : "") }, h("b", { text: NHAN[k] + (k === "on" || g == null ? "" : ": " + num(g)) }), hoi ? h("span", { class: "nhac", text: "Máy chưa chắc ở dòng này, bạn chọn lại giúp." }) : trong ? h("span", { class: "nhac nhe", text: Q.muc === "muon" && k === "that" ? "Chưa tô, để trống cũng được." : "Dòng này chưa được tô." }) : null, box));
    }
    if (tcau) card.append(h("details", { class: "set" }, h("summary", { text: "Ghi thêm điểm từng câu (không bắt buộc)" }), tcau.el));
    veNut();
  };
  chonTrang.onchange = () => { v.trang = +chonTrang.value || null; dongY = false; veCanh(); veNut(); };
  const lai = quet ? h("button", { class: "btn-soft", type: "button", text: "Chụp lại", onclick: () => { const k = Q.muc; lset(NHAP, null); lui(); moMayAnh(k); } }) : null;
  if (thu) chan.append(h("p", { class: "hint", text: "Đây là phần thử, không có gì được lưu. Nếu máy đọc sai, bạn báo nhóm kèm tên điện thoại nhé." }), lai);
  else {
    chan.append(h("p", { class: "hint", text: { 1: "Khoá rồi thì không sửa được nữa.", 2: "Khoá rồi thì không sửa được nữa.", 3: "Điểm thật chỉ ghi được một lần. Khoảng 1/5 số bản ghi được thầy cô đối chiếu với sổ điểm.", muon: "Phần này không sinh xu và được tách riêng khi phân tích." }[Q.muc] }), go, lai, m);
    go.onclick = async () => {
      let cau = null;
      if (tcau) { const c = tcau.doc(), co = [...tcau.el.querySelectorAll("input")].some(i => i.value.trim()); if (co && !c) return msg(m, X.LOI_CAU, "err"); if (c && Math.abs(c.diem - v.gia[M.o[0]]) > 1e-9) return msg(m, "Tổng các câu là " + num(c.diem) + ", chưa bằng điểm cả bài " + num(v.gia[M.o[0]]) + ".", "err"); cau = c && c.cau; }
      go.disabled = true; msg(m, "Đang khoá…"); lset(NHAP, { uid: S.uid, bai: Q.bai, muc: Q.muc, v });
      const loi = await khoa(l, r, v, cau);
      if (loi) { msg(m, loi, "err"); go.disabled = false; return; }
      lset(NHAP, null); Q.xong = { muc: Q.muc, bai: l.id }; Object.assign(Q, { buoc: "xong", v: null }); if (S.view === "quet-so") { B.rerender(); scrollTo(0, 0); }
    };
  }
  veCanh(); ve();
}
const HET_HAN = { 1: "Bài đã bắt đầu nên không khoá dự đoán được nữa. Bạn quay lại chọn Nhập muộn để lưu vào Bài tự ghi.", 2: "Mục 2 đã đóng vì lớp được trả bài hoặc đã quá 48 giờ.", 3: "Máy chủ chưa nhận. Điểm thật chỉ ghi được một lần, sau giờ làm bài." };
/* Gửi đúng một mục. Trả về câu báo lỗi, hoặc "" khi máy chủ đã xác nhận. */
async function khoa(l, r, v, cau) {
  const f = F(), muc = Q.muc, g = v.gia;
  if (muc === "muon") {
    const t = B.addTest({ id: "so-" + l.id, mon: l.mon, ngay: ngayVN(ms(l.batDau)), ttnt: g.dua, duDoan: g.t1, tuTin: g.chac, thucTe: g.that == null ? null : g.that, nguon: "soGiay" });
    return t ? "" : "Chưa lưu được. Bạn xem lại các ô nhé.";
  }
  if (!navigator.onLine) return "Máy đang mất mạng nên chưa khoá. Các con số vẫn được giữ trên máy này, có mạng thì bạn bấm lại nhé.";
  const k = MUC[muc].khoa, chung = { diem: g[MUC[muc].o[0]], nguon: v.nguon, trang: v.trang, at: f.serverTimestamp() };
  if (v.nguon === "quet") { chung.hoi = v.hoi; chung.sua = v.sua.filter(x => MUC[muc].o.includes(x)); }
  if (muc === "1") Object.assign(chung, { chacChan: g.chac, ttnt: g.dua, lyDo: "", cachOn: g.on });
  if (cau) chung.cau = cau;
  if (muc === "2" && v.may.that != null) chung.thay = true;
  const ref = f.doc(f.db, "duDoan", l.id + "_" + S.uid);
  const gui = r ? f.updateDoc(ref, { [k]: chung }) : f.setDoc(ref, { baiId: l.id, uid: S.uid, ma: ME.ma, lop: l.lop, khoi: l.khoi, mon: l.mon, batDau: l.batDau, [k]: chung });
  try { await Promise.race([gui, new Promise((_, x) => setTimeout(() => x({ code: "cham" }), 15000))]); }
  catch (e) {
    gui.catch(() => {});
    if (e && e.code === "cham") return "Chưa nhận được xác nhận của máy chủ, nên chưa chắc đã khoá. Bạn giữ trang này mở rồi bấm lại.";
    if (!tuChoi(e)) return "Chưa khoá được vì mất kết nối. Các con số vẫn được giữ trên máy này.";
    /* Có thể lần gửi trước đã tới nơi: đọc lại bản ghi trước khi báo từ chối */
    try { const d = await f.getDoc(ref), c = d.exists() && d.data()[k]; if (!c) return HET_HAN[muc]; if (c.diem !== chung.diem) return "Mục này đã được khoá trước đó với số " + num(c.diem) + "."; } catch (er) { return HET_HAN[muc]; }
  }
  await X.tai(true); return "";
}
function veXong(w) {
  const { muc, bai } = Q.xong, l = ME.lich.find(x => x.id === bai), r = banGhi(bai), tiep = () => { Object.assign(Q, { buoc: "chon", bai: "", muc: 0 }); };
  const box = h("div", { class: "sg-xong" }, h("img", { src: "assets/anh/ve/be-vui.webp", alt: "", width: 170 })); w.append(box);
  if (muc === "muon" || !r) box.append(h("h2", { text: "Đã lưu vào Bài tự ghi" }), h("a", { class: "btn", href: "#bai-kiem-tra", text: "Xem Bài tự ghi", onclick: tiep }));
  else {
    const x = r[MUC[muc].khoa] || {}, T = ms(r.batDau), at = ms(x.at) || Date.now(), kq = muc === "3" && ME.kq && ME.kq.rows.find(y => y.r.baiId === bai);
    const truoc = T - at, tr = truoc >= 864e5 ? Math.floor(truoc / 864e5) + " ngày" : truoc >= 36e5 ? Math.floor(truoc / 36e5) + " giờ " + Math.floor(truoc % 36e5 / 6e4) + " phút" : Math.max(1, Math.floor(truoc / 6e4)) + " phút";
    box.append(h("h2", { text: "Đã khoá lúc " + gioVN(at) }), h("p", { text: muc === "1" ? "Bạn đoán " + num(x.diem) + " điểm, trước giờ làm bài " + tr + "." : muc === "2" ? "Bạn ước lượng " + num(x.diem) + " điểm sau khi làm xong." : "Điểm thật là " + num(x.diem) + "." + (kq && kq.b1 != null ? " " + B.reflect({ duDoan: r.t1.diem, thucTe: x.diem }) : "") }));
    const dong = (t, k, phu) => h("li", null, h("span", null, t, !r[k] && phu ? h("small", { text: phu }) : null), h("b", { class: r[k] ? "ok" : "", text: r[k] ? "Đã khoá" : "Chưa có" }));
    box.append(h("ul", { class: "card hist" }, dong("1. Trước giờ làm bài", "t1"), dong("2. Vừa làm xong", "t2", r.thuc || (l && l.traBai) ? "" : "Quét trong 48 giờ, trước khi trả bài"), dong("3. Khi nhận bài", "thuc")), h("a", { class: "btn", href: "#du-doan", text: "Xong", onclick: tiep }));
  }
  box.append(h("button", { class: "btn-soft", type: "button", text: "Quét trang khác", onclick: () => { tiep(); B.rerender(); } }));
}
B.view("quet-so", { show: qShow });
})();
