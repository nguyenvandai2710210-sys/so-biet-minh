/* Vào sổ lần đầu: phim mở đầu (phim.js) rồi năm chặng làm thử. Đo cái bóng, soi gương, tập một vòng dự đoán, dạo quanh sổ, dọn vào sổ.
   Mỗi màn hình một việc; bé Nơ (tế bào não trong phim) dẫn đường. Cảnh nền vẽ bằng chính bút vẽ của phim.
   Đang dở mà thoát thì lần sau vào tiếp đúng chỗ (ghi trên máy). Mở lại được trong Cài đặt. */
(() => {
"use strict";
const B = window.SBM, { h, s, icon, msg, toast, int, str } = B;
const S = B.state;
B.defData("batDau", d => ({ xong: int(d && d.xong, 0, 9e15, 0), phim: int(d && d.phim, 0, 9e15, 0), thu: str(d && d.thu, 12), mucDich: str(d && d.mucDich, 20) }));

/* đáp án là kiến thức phổ thông đã được kiểm chứng rộng rãi */
/* năm tình huống đời thường, đi từ thông hiểu (hai câu đầu) tới vận dụng (ba câu sau) */
const CAU = [
  ["Ngâm rau sống trong nước muối đặc, rau bị mềm đi vì nước trong tế bào thoát ra ngoài.", true, "Nước muối đặc hơn dịch trong tế bào, nên nước thẩm thấu từ trong rau ra ngoài."],
  ["Trong cùng một phòng, sờ vào sắt thấy lạnh hơn gỗ vì sắt có nhiệt độ thấp hơn.", false, "Để lâu trong phòng thì sắt và gỗ cùng nhiệt độ. Sắt dẫn nhiệt tốt hơn, lấy nhiệt từ tay nhanh hơn nên ta thấy lạnh."],
  ["Áo giảm giá 20%, tới quầy được giảm thêm 30% trên giá đã giảm. Vậy là áo giảm một nửa.", false, "Còn 80% rồi lấy 70% của số đó là 56% giá gốc. Áo chỉ giảm 44%."],
  ["Cùng một chiếc xe, lực phanh như nhau, chạy nhanh gấp đôi thì quãng đường phanh dài gấp bốn.", true, "Động năng tăng theo bình phương vận tốc: nhanh gấp 2 thì cần quãng đường phanh gấp 4."],
  ["Một bệnh hiếm, 1.000 người có 1 người mắc. Xét nghiệm đúng 99%. Ai dương tính thì gần như chắc chắn mắc bệnh.", false, "Trong 1.000 người có 1 người mắc thật, nhưng khoảng 10 người khoẻ cũng dương tính nhầm. Dương tính thì khả năng mắc chỉ khoảng 9%, nên cần xét nghiệm lại."]
];
/* Nơ chỉ báo đã ghi, không để lộ đúng sai: biết ngay thì các câu sau sẽ bị chỉnh theo */
const DA_GHI = ["Mình ghi rồi. Đúng hay sai thì lát nữa mới nói nhé.", "Ghi rồi. Cái bóng nhúc nhích kìa.", "Quá nửa rồi đấy.", "Ghi rồi. Còn đúng một câu.", "Đủ năm câu. Ra trước gương thôi."];
const CHANG = ["Đo cái bóng", "Soi gương", "Tập một vòng", "Dạo quanh sổ", "Dọn vào sổ"];
const THAT = 7.25; // điểm của bài mẫu ở chặng 3
const NHAN_VAT = [
  { ten: "Bạn đeo kính, ba lô vàng", ve: { kinh: 1, ba: 1 } },
  { ten: "Bạn tóc nơ vàng, áo cam", ve: { gai: 1, ao: "#ff7a4d", aot: "#e2562f", quan: "#2f3f8f", giay: "#ffd23f", giayt: "#f0b41f" } },
  { ten: "Bạn áo xanh ngọc", ve: { ao: "#22c3b6", aot: "#119b98", quan: "#38306e", giay: "#ffd23f", giayt: "#f0b41f" } },
  { ten: "Bạn đeo kính, áo tím", ve: { gai: 1, kinh: 1, ao: "#9a7df5", aot: "#7857dc", quan: "#22387f" } }
];
const chacChu = c => c >= 100 ? "chắc hoàn toàn" : c >= 85 ? "rất chắc" : c >= 70 ? "khá chắc" : c > 50 ? "hơi nghiêng về phía này" : "đoán mò";
const diem = v => String(Math.round(v * 100) / 100).replace(".", ",");
const QV = (((document.currentScript || {}).src || "").match(/\?.*$/) || [""])[0];
const cho = ms => new Promise(r => setTimeout(r, B.reduced ? 0 : ms));

/* ---------- nạp phim khi cần ---------- */
let napP = null;
const napPhim = () => napP || (napP = new Promise((ok, loi) => { if (window.SBM_PHIM) return ok(window.SBM_PHIM); const e = document.createElement("script"); e.src = "assets/phim.js" + QV; e.onload = () => window.SBM_PHIM ? ok(window.SBM_PHIM) : loi(); e.onerror = () => { napP = null; e.remove(); loi(); }; document.head.append(e); }));

/* ---------- tiếng nhỏ khi chọn, ghi, nhận xu ---------- */
let ac = null, coTieng = true;
const keu = (nots, k = 1) => { if (!coTieng) return; try {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const t0 = ac.currentTime + .01;
  nots.forEach(([f, d, l]) => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + d; o.type = "triangle"; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075 * k, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + l); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + l + .02); });
} catch (e) {} };
const TIENG = { chon: [[620, 0, .09]], ghi: [[523, 0, .13], [784, .08, .2]], xu: [[1320, 0, .1], [1760, .06, .22]], chang: [[523, 0, .2], [659, .1, .2], [784, .2, .22], [1046, .3, .5]] };

/* ================= CẢNH: bức tường, bạn học sinh, cái bóng, cây thước =================
   b: chiều cao bóng, n: chiều cao người, cùng thang 0–1 (đỉnh thước là 1). */
const SAN = 748, DUNG = 800, CAO = 426, XN = 690, XB = 862, XT = 1000, XL = 1096, GIUA = 832, DAU_CAO = 386; // DAU_CAO: từ gót tới đỉnh đầu của nhân vật
function taoCanh(host, H) {
  const { nguoi, thuocDung, tuongHoa, thamCo, datXem, nhanB, phao, tf, G, Cc, El, Rr, Pf, Ps, Tx, F, cl, kk, ob, chop, dai } = H;
  const svg = s("svg", { class: "hd-hinh", "aria-hidden": "true", preserveAspectRatio: "none" }), g = [0, 1, 2, 3].map(() => s("g")); svg.append(...g); host.append(svg);
  const st = { nv: null, b: .62, n: .62, nb: "", nn: "", vach: [], thang: ["50%", "100%"], vui: 0, xu: null, xuDen: 0, mat: "cuoi" }; let b = .3, n = .62, k = 1, nenT = -1, anh = 0, cu = 0, song = true, gon = false, khung = [-400, 2100];
  const qua = x => ((x % 2240) + 2240) % 2240 - 300;
  const xep = () => { /* vùng trống là phần không bị thẻ hướng dẫn che */
    const W = host.clientWidth, HH = host.clientHeight, v = host.vung ? host.vung() : [0, 0, W, HH]; if (!W || !HH) return; gon = v[2] < 560;
    k = Math.min(v[3] / (gon ? 672 : 610), v[2] / (gon ? 610 : 700)); svg.setAttribute("viewBox", [GIUA - (v[0] + v[2] / 2) / k, 838 - (v[1] + v[3]) / k, W / k, HH / k].map(x => x.toFixed(2)).join(" ")); const x0 = GIUA - (v[0] + v[2] / 2) / k; khung = [x0, x0 + W / k]; nenT = -1; };
  const c = px => px / k, BE = "#dd9a4e";
  const nhan = (x, y, chu, nen, mau) => { if (!chu) return ""; const f = c(gon ? 13.5 : 17), w = chu.length * f * .56 + f * 1.5, hh = f * 1.9; return G(tf(x, y), Rr(-w / 2, -hh, w, hh, hh / 2, nen) + `<text y="${F(-hh * .31)}" font-size="${F(f)}" font-weight="700" fill="${mau}" text-anchor="middle">${chu}</text>`); };
  const ve = (t, dt) => {
    const m = B.reduced ? 1 : 1 - Math.exp(-dt * 7); b += (st.b - b) * m; n += (st.n - n) * m;
    if (nenT < 0 || t - nenT > .075) { nenT = t; datXem(...khung); /* cây cỏ, mây chỉ cần khoảng 13 hình mỗi giây */
      g[0].innerHTML = Rr(-300, -1600, 2200, 1900, 0, "#ff9e7a") + dai(4, i => Cc(620, 210, (760 - i * 165) * (1 + .014 * Math.sin(t * 2 - i * .8)), ["#ffae7d", "#ffc083", "#ffd38c", "#ffe7a3"][i])) +
        [[1250, 60, .6, 9], [560, -60, .5, 13], [60, 30, .5, 7]].map(([x, y, q, v], i) => G(tf((x + t * v + 400) % 2300 - 400, y + 4 * Math.sin(t + i), 0, q), Pf("M-260,60 C-300,10 -230,-40 -180,-20 C-160,-90 -50,-100 -20,-40 C20,-80 110,-70 120,-10 C180,-40 260,0 230,60 Z", "#ffe9d2"))).join("") +
        Rr(-300, 112, 2200, 663, 0, "#ffdf9f") + Rr(-300, 112, 2200, 28, 0, "#ffc168") + dai(16, i => Ps(`M${F(qua(i * 140 + (i % 3) * 30))},${300 + (i % 4) * 110} h46`, "#f8cb80", 9)) + Pf(`M${XN - 140},${DUNG - 40} L560,112 H1240 L1190,${SAN} Z`, "#fff", 'opacity=".2"');
      g[2].innerHTML = Rr(-300, SAN - 2, 2200, 3200, 0, "#f0845c") + dai(12, i => Ps(`M${F(qua(i * 187))},${842 + (i % 3) * 34} h${60 + (i % 4) * 26}`, "#e5744c", 8)) + tuongHoa(t, qua) + thamCo(t, qua, false) + thamCo(t, qua, true); }
    /* bóng và các vạch trên tường */
    const nv = st.nv == null ? null : NHAN_VAT[st.nv].ve, sb = Math.max(.02, b) * CAO / DAU_CAO, sn = (Math.max(.02, n) * CAO + DUNG - SAN) / DAU_CAO, /* người đứng gần hơn nên vẽ lớn hơn chút, để đỉnh đầu so đúng với vạch trên tường */ yb = SAN - CAO * b, yn = SAN - CAO * n;
    const nhay = st.vui && t - st.vui < 1.5 ? -26 * Math.abs(Math.sin((t - st.vui) * 8)) * (1 - (t - st.vui) / 1.5) : 0, tay = nhay ? [[-78, -238 + 12 * Math.sin(t * 13)], [78, -238 - 12 * Math.sin(t * 13)]] : st.mat === "o" ? [[-58, -96], [52, -210 + 4 * Math.sin(t * 5)]] : [[-58, -96 + 4 * Math.sin(t * 2.2)], [58, -96 - 4 * Math.sin(t * 2.2)]], ct = 9 * Math.sin(t * 2.4), dr = 3 * Math.sin(t * 1.7);
    let a = "";
    st.thang.forEach((x, i) => { const y = SAN - CAO * (i ? 1 : .5); a += Ps(`M${XN - 130},${y} H${XT + 40}`, "#c9823a", c(1.6), 'stroke-dasharray="' + F(c(2)) + " " + F(c(7)) + '" opacity=".75"') + `<text x="${XN - 136}" y="${F(y + c(5))}" font-size="${F(c(gon ? 12.5 : 15))}" font-weight="700" fill="#8a4a16" text-anchor="end">${x}</text>`; });
    if (nv) a += nguoi({ ...nv, mono: BE, x: XB, y: SAN + 2, s: sb * (1 + .004 * Math.sin(t * 2.1)), t, tay, ct, nhun: nhay, dr });
    else a += G(tf(XB, SAN + 2, 1.2 * Math.sin(t * 1.3), Math.max(.02, sb)), `<path d="M-52,0 V-126 H-60 C-98,-134 -94,-232 -46,-242 H46 C94,-232 98,-134 60,-126 H52 V0Z M-70,-326 a70,70 0 1 0 140,0 a70,70 0 1 0 -140,0Z" fill="${BE}" fill-opacity=".62" stroke="#c98a3c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="20 17" stroke-dashoffset="${F(-t * 26)}"/>`);
    st.vach.forEach((v, i) => { const p = ob(kk(t, v.t, v.t + .3)), y = SAN - CAO * v.v; a += Ps(`M${XT - 62},${F(y)} h${F(44 * p)}`, v.m || "#1d6fb8", c(gon ? 3 : 4)); });
    g[1].innerHTML = a;
    /* phía trước tường */
    let f = Pf(`M${XN - 34},${DUNG + 2} L${XN + 40},${DUNG + 2} L${XB + 46 * sb},${SAN + 14} H${F(XB - 46 * sb)}Z`, "#6e2f22", 'opacity=".24"') + thuocDung(XT, CAO, t, .7 * Math.sin(t * 1.9), 0);
    if (nv) f += El(XN + 6, DUNG + 3, 64 * sn, 9, "#c9573a", .7) + nguoi({ ...nv, x: XN, y: DUNG, s: sn, t, tay, ct, dr, nhun: nhay, cp: chop(t, .5), nhin: st.nhin || [.75, -.4], mieng: nhay ? "to" : st.mat, may: st.mat === "o" ? -7 : 0 });
    else f += [-1, 1].map(d => G(tf(XN + d * 20, DUNG + 8, d * 8, 1 + .05 * Math.sin(t * 4 + d)), El(0, -6, 13, 17, "#fff8ec") + El(0, 17, 9, 9, "#fff8ec"))).join("");
    if (st.xu) { /* lọ đựng xu tập */
      const u = st.xu; let trong = "", bay = "", den = 0;
      for (let i = 0; i < u.n; i++) { const e = (t - u.t - .35 - i * .11) / .55, X = XL - 34 + (i % 4) * 22 + (Math.floor(i / 4) % 2) * 6, Y = DUNG - 14 - Math.floor(i / 4) * 17; if (e >= 1) { den++; const r = Math.max(0, 1 - (e - 1) * 4); trong += G(tf(X, Y - 10 * r * Math.sin(e * 9), 0, 1, .55), dongXu(20)); } else if (e > 0) bay += G(tf(X, 120 + (Y - 120) * e * e, e * 260, Math.cos(e * 11) * .9 + .1 || .1, 1), dongXu(20)); }
      if (den > st.xuDen) { st.xuDen = den; if (den % 2) keu(TIENG.xu, .55); st.goiXu && st.goiXu(den); }
      const vo = ob(kk(t, u.t, u.t + .3)); f += G(tf(XL, DUNG + 6, 0, vo), El(0, 2, 66, 9, "#c9573a", .7) + Rr(-56, -112, 112, 114, 24, "#eafaff", 'opacity=".5"')) + trong + bay + G(tf(XL, DUNG + 6, 0, vo), Rr(-56, -112, 112, 114, 24, "none", 'stroke="#fff" stroke-width="7"') + Rr(-46, -128, 92, 22, 9, "#f2545b") + Ps("M-38,-84 V-30", "#fff", 8));
    }
    if (st.vui) f += phao(t, st.vui, (XN + XB) / 2, SAN - CAO * Math.max(b, n) - 10, 26, .9);
    const kY = st.nb && st.nn && Math.abs(yb - yn) < c(30) ? c(32) : 0;
    const cN = nv && !nv.gai ? 20 * sn : 4, cB = nv && !nv.gai ? 20 * sb : 4; f += nhan(nv && n > b + .12 ? Math.max(XB, XN + 74 * sn + st.nb.length * c(gon ? 13.5 : 17) * .28) : XB - (gon ? 6 : 0), yb - cB - c(7) - (yb <= yn ? kY : 0), st.nb, "#0a1c44", "#fff") + nhan(XN - (gon ? 22 : 0), yn - cN - c(7) - (yb > yn ? kY : 0), st.nn, "#fff8ec", "#a42a12");
    g[3].innerHTML = f;
  };
  const dongXu = r => Cc(0, 0, r, "#f0a412") + Cc(0, 0, r * .8, "#ffd23f") + Pf("M0,-9 L2.8,-3 9,-2.6 4.2,1.6 5.8,8 0,4.6 -5.8,8 -4.2,1.6 -9,-2.6 -2.8,-3Z", "#fff3c4");
  const vong = x => { if (!song) return; anh = requestAnimationFrame(vong); if (host.hidden || document.hidden) { cu = x; return; } const dt = Math.min(.1, (x - cu) / 1000); if (dt < .015) return; cu = x; ve(x / 1000, dt); };
  const ro = new ResizeObserver(xep); ro.observe(host); xep(); cu = performance.now(); ve(cu / 1000, 0); anh = requestAnimationFrame(vong);
  return { st, xep, gio: () => performance.now() / 1000, dong() { song = false; cancelAnimationFrame(anh); ro.disconnect(); } };
}

/* ================= HƯỚNG DẪN ================= */
const KDO = "sbm-hd-do2", ai = () => S.khach ? "khach" : S.uid || "may", khoDo = () => S.khach ? sessionStorage : localStorage;
const docDo = () => { try { const d = JSON.parse(khoDo().getItem(KDO)); return d && d.ai === ai() && Array.isArray(d.tl) ? d : null; } catch (e) { return null; } };
const xoaDo = () => { try { khoDo().removeItem(KDO); } catch (e) {} };
let el = null, daLam = null, daPhim = false, goPhim = null;

async function mo(lai, sauKhiHien) {
  if (el) return; const khach = S.mode !== "cloud", P = S.profile || {}, cu = lai ? null : docDo() || daLam;
  const T = { ten: (P.ten || B.data.hoSo.ten || "").replace(/^Bạn mới$/, ""), nv: cu && NHAN_VAT[cu.nv] ? cu.nv : null, tl: CAU.map((c, i) => { const x = cu && cu.tl[i]; return x && x.c >= 50 && x.c <= 100 ? { d: x.d === true, c: x.c } : null; }), doan: cu && Array.isArray(cu.doan) ? cu.doan : [null, null], thu: B.data.batDau.thu };
  const canMa = !khach && !P.ma && !S.isAdmin && !S.vaiTro, lk = !khach && !!B.maTuThu(S.user && S.user.email) && !B.coCach("google.com");
  /* khung: cảnh phủ kín, thẻ bên phải (máy tính) hoặc nửa dưới (điện thoại) */
  const nen = h("div", { class: "hd-nen" }), doan = CHANG.map((t, i) => h("i", { title: t }, h("b"))), tenC = h("span", { class: "hd-tenc" }), lui = h("button", { class: "icon-btn", type: "button", "aria-label": "Quay lại" }, icon("back")), bo = h("button", { class: "btn-link", type: "button", text: "Bỏ qua" });
  const tren = h("div", { class: "hd-tren" }, lui, h("div", { class: "hd-tt", role: "progressbar", "aria-label": "Tiến trình", "aria-valuemin": "0", "aria-valuemax": "100" }, ...doan), bo);
  const no = s("svg", { class: "hd-no", viewBox: "-92 -108 184 214", "aria-hidden": "true" }), loi = h("div", { class: "hd-loi", role: "status" }), than = h("div", { class: "hd-than" }), nut = h("button", { class: "n3 hd-nut", type: "button" }), phu = h("button", { class: "btn-link hd-phu", type: "button", hidden: true });
  const cuon = h("div", { class: "hd-cuon" }, h("div", { class: "hd-noi" }, no, loi), than), ghi = h("div", { class: "hd-ghi", "aria-hidden": "true" }), the = h("div", { class: "hd-the" }, tren, cuon, h("div", { class: "hd-chan" }, nut, phu), ghi);
  const vong = h("button", { class: "hd-vong", type: "button", hidden: true });
  el = h("div", { class: "hd", role: "dialog", "aria-modal": "true", "aria-label": "Hướng dẫn cho người mới", tabindex: "-1" }, nen, vong, the);
  document.documentElement.classList.add("dang-cm"); document.body.append(el); const minh = el;
  const ngu = [...document.body.children].filter(e => e !== el && !e.inert && !/^(SCRIPT)$/.test(e.tagName) && !e.matches(".phim,.toast,#toast,#modalRoot")); ngu.forEach(e => { e.inert = true; });
  let H = null, C = null; try { H = (await napPhim()).but; } catch (e) { console.error(e); } if (el !== minh) return;
  nen.vung = () => { const W = nen.clientWidth, HH = nen.clientHeight, r = the.getBoundingClientRect(), ngang = getComputedStyle(the).getPropertyValue("--ngang").trim() === "1"; return ngang ? [0, 0, W - r.width - 12, HH] : [0, 58, W, Math.max(120, r.top - 58 + 8)]; };
  if (H) C = taoCanh(nen, H); const st = C ? C.st : {}; if (C) { st.nv = T.nv; }
  if (sauKhiHien) sauKhiHien();

  /* Nơ trong bong bóng thoại: nói xong mới sáng nút */
  const N = { mieng: "cuoi", nhay: 0, noi: false, tay: null, chay: true }; let nCu = 0;
  const veNo = x => { if (!N.chay || !H) return; requestAnimationFrame(veNo); if (x - nCu < 30 || document.hidden) return; nCu = x; const t = x / 1000, u = t - N.nhay, j = u < .9 ? -34 * Math.abs(Math.sin(u * 7)) * (1 - u / .9) : 0;
    no.innerHTML = H.nron({ x: 0, y: j, s: .98, t, ph: 1, nhin: [.75, N.noi ? -.05 : .15 + .1 * Math.sin(t)], mieng: u < .9 ? "to" : N.noi && Math.sin(t * 17) > 0 ? "o" : N.mieng, tay: u < .9 ? [[-58, -58 + 8 * Math.sin(t * 15)], [60, -58 - 8 * Math.sin(t * 15)]] : N.tay || undefined }); };
  requestAnimationFrame(veNo); const nhay = () => { N.nhay = performance.now() / 1000; };
  let phien = 0, dang = false; const con = p => el === minh && p === phien;
  async function noi(cau) { /* **đậm** */
    const p = phien, ds = []; loi.replaceChildren(...String(cau).split(/(\*\*[^*]+\*\*)/).filter(Boolean).flatMap(x => { const d = x.startsWith("**"), box = d ? h("b") : document.createDocumentFragment(); (d ? x.slice(2, -2) : x).split(/(\s+)/).forEach(w => { if (!w.trim()) return box.append(w); const e = h("span", { text: w }); ds.push(e); box.append(e); }); return [box]; }));
    if (B.reduced) return; const nh = Math.min(42, 900 / ds.length); ds.forEach(e => { e.style.opacity = 0; }); N.noi = true; await cho(140); for (const e of ds) { if (!con(p)) return; e.style.opacity = 1; await cho(nh); } if (con(p)) N.noi = false;
  }
  const vaoTung = (es, x = 34) => { if (B.reduced) return; es.forEach((e, i) => e.animate && e.animate([{ opacity: 0, transform: `translate3d(${x}px,0,0)` }, { opacity: 1, transform: "none" }], { duration: 380, delay: 90 + i * 60, easing: "cubic-bezier(.2,.9,.25,1.1)", fill: "backwards" })); };
  const luu = () => { if (lai) return; try { khoDo().setItem(KDO, JSON.stringify({ ai: ai(), i, nv: T.nv, tl: T.tl, doan: T.doan })); } catch (e) {} };

  /* thanh kéo dùng chung: chưa chạm vào thì chưa tính là đã trả lời */
  function keoThanh({ min, max, step, dau, cham, nhan, trai, phai, doi }) {
    const r = h("input", { type: "range", min, max, step, value: dau, class: "hd-keo" + (cham ? "" : " cho"), "aria-label": nhan }); let da = !!cham;
    const f = () => { r.style.setProperty("--p", (r.value - min) / (max - min)); doi(+r.value, da, r); }, ch = () => { if (!da) { da = true; r.classList.remove("cho"); } f(); };
    r.addEventListener("input", ch); r.addEventListener("pointerup", ch); r.addEventListener("keydown", e => { if (/^Arrow|Home|End|Page/.test(e.key)) setTimeout(ch, 0); }); f();
    return h("div", { class: "hd-ray" }, r, h("div", { class: "hd-dau2", "aria-hidden": "true" }, h("span", { text: trai }), h("span", { text: phai })));
  }
  const chac = () => Math.round(T.tl.reduce((a, x) => a + (x ? x.c : 50), 0) / CAU.length), dung = k => T.tl[k] && T.tl[k].d === CAU[k][1];
  const X = () => B.XU && B.XU.cfg ? B.XU.cfg() : { chan: 2, t1: 10, t2: 5 }, xuTap = v => B.XU && B.XU.xuOf ? B.XU.xuOf(Math.abs(T.doan[0] - THAT), X().t1, X().chan) + B.XU.xuOf(Math.abs(T.doan[1] - THAT), X().t2, X().chan) : 0;
  const lech = d => { const g = d - THAT; return Math.abs(g) < .01 ? "trúng y" : (g > 0 ? "cao hơn " : "thấp hơn ") + diem(Math.abs(g)); };
  const giay = (d, lat) => h("div", { class: "hd-giay" + (lat ? " lat" : "") }, h("div", null, h("b", { text: "Vật lí" }), h("span", { text: "Kiểm tra 45 phút" }), h("i"), h("i"), h("i")), h("strong", { text: d }));

  /* ---------- các màn hình ---------- */
  const MAN = [
    { c: 0, ve() {
      if (C) Object.assign(st, { nv: T.nv, b: .62, n: .62, nb: "", nn: "", vach: [], thang: ["50%", "100%"], mat: "cuoi", xu: null });
      const nuts = NHAN_VAT.map((x, k) => { const v = s("svg", { viewBox: "-104 -404 208 416", "aria-hidden": "true" }), b = h("button", { type: "button", class: "hd-nv", role: "radio", "aria-checked": String(T.nv === k), "aria-label": x.ten }, v); b._v = v; b.onclick = () => { T.nv = k; keu(TIENG.chon); nuts.forEach((o, j) => o.setAttribute("aria-checked", String(j === k))); if (C) { st.nv = k; st.vui = C.gio(); } nut.disabled = false; }; return b; });
      if (H) { const p = phien, vg = x => { if (!con(p)) return; if (!vg.t || x - vg.t > 60) { vg.t = x; const t = x / 1000; nuts.forEach((b, k) => { const on = T.nv === k; b._v.innerHTML = H.nguoi({ ...NHAN_VAT[k].ve, x: 0, y: 0, s: 1, t: t + k, cp: H.chop(t, k * .8), nhin: [.1, 0], mieng: on ? "to" : "cuoi", ct: 8 * Math.sin(t * 2.4 + k), dr: 2 * Math.sin(t * 1.7 + k), tay: on ? [[-58, -96], [72, -232 + 12 * Math.sin(t * 9)]] : undefined }); }); } requestAnimationFrame(vg); }; vg(0); }
      than.append(h("div", { class: "hd-nvs", role: "radiogroup", "aria-label": "Chọn người đứng thay bạn" }, ...nuts)); vaoTung(nuts);
      return { noi: "Chào bạn! Mình là **Nơ**, một nơ-ron sống trong đầu bạn. Ai sẽ đứng thay bạn trước bức tường này?", nut: "Tiếp tục", san: T.nv != null };
    } },
    ...CAU.map((c, k) => ({ c: 0, cau: k, ve() {
      if (C) Object.assign(st, { nv: T.nv, n: .62, nn: "", nb: "", mat: "cuoi", xu: null, thang: ["50%", "100%"], vach: T.tl.slice(0, k).filter(Boolean).map(x => ({ v: x.c / 100, t: 0 })) });
      const x = T.tl[k] || { d: null, c: 75 }, hop = h("div", { class: "hd-chac", hidden: true }), so = h("p", { class: "hd-so", "aria-live": "polite" });
      const chon = [true, false].map(v => { const b = h("button", { type: "button", class: "hd-chon", role: "radio", "aria-checked": String(x.d === v), text: v ? "Đúng" : "Sai" }); b.onclick = () => { x.d = v; keu(TIENG.chon); chon.forEach(o => o.setAttribute("aria-checked", String(o === b))); moThanh(); }; return b; });
      let mt = false; const moThanh = () => { if (mt) return; mt = true; hop.hidden = false; hop.append(so, keoThanh({ min: 50, max: 100, step: 5, dau: x.c, cham: !!T.tl[k], nhan: "Bạn chắc đến đâu, từ 50 đến 100 phần trăm", trai: "Đoán mò", phai: "Chắc hoàn toàn", doi(v, da, r) { x.c = v; so.replaceChildren(...(da ? [h("b", { text: v + "%" }), h("span", { text: chacChu(v) })] : [h("span", { text: "Bạn chắc đến đâu? Kéo thử nhé." })])); r.setAttribute("aria-valuetext", v + "%, " + chacChu(v)); if (C && da) { st.b = v / 100; st.nb = "chắc " + v + "%"; st.mat = v >= 90 ? "o" : "cuoi"; } nut.disabled = !da; } })); if (!B.reduced) hop.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.9,.25,1.1)" }); cuon.scrollTop = 9999; };
      if (C) st.b = T.tl[k] ? x.c / 100 : .5; than.append(h("p", { class: "hd-dem", text: "Câu " + (k + 1) + " trên " + CAU.length }), h("div", { class: "hd-chons", role: "radiogroup", "aria-label": "Câu này đúng hay sai" }, ...chon), hop); vaoTung(chon); if (T.tl[k]) moThanh();
      return { noi: c[0], nut: "Chốt", san: !!T.tl[k], tiep: async () => {
        T.tl[k] = { d: x.d, c: x.c }; luu(); keu(TIENG.ghi); nhay(); if (C) st.vach.push({ v: x.c / 100, t: C.gio() });
        ghi.replaceChildren(h("p", null, h("b", { text: (x.d ? "Đúng" : "Sai") + ", chắc " + x.c + "%" }), h("span", { text: DA_GHI[k] }))); ghi.classList.add("len"); const p = phien; await cho(1500); if (con(p)) ghi.classList.remove("len"); await cho(120);
      } };
    } })),
    { c: 1, ve() {
      const n = CAU.length, d = CAU.filter((c, k) => dung(k)).length, a = Math.round(100 * d / n), c0 = chac(), g = c0 - a; daLam = { nv: T.nv, tl: T.tl, doan: T.doan };
      if (C) { const p = phien; Object.assign(st, { nv: T.nv, b: .5, n: .5, nb: "", nn: "", thang: ["50%", "100%"], xu: null, mat: "cuoi" }); (async () => { await cho(350); if (!con(p)) return; st.b = c0 / 100; st.nb = "bạn chắc " + c0 + "%"; await cho(1000); if (!con(p)) return; st.vach = []; st.n = Math.max(.08, a / 100); st.nn = "bạn đúng " + a + "%"; if (Math.abs(g) <= 10) { await cho(600); if (con(p)) { st.vui = C.gio(); nhay(); keu(TIENG.ghi); } } else st.mat = "o"; })(); }
      const thu = CAU.map((c, k) => k).sort((x, y) => dung(x) - dung(y) || T.tl[y].c - T.tl[x].c), o = (t, v, u) => h("div", null, h("span", { text: t }), h("b", { text: v }), h("small", { text: u }));
      const ds = [h("div", { class: "hd-hai" }, o("Bạn thấy mình chắc", c0 + "%", "trung bình 5 câu"), o("Bạn trả lời đúng", d + " / " + n, "tức " + a + "%")),
        h("details", { class: "hd-ds" }, h("summary", { text: "Xem lại năm câu" }), ...thu.map(k => h("div", { class: dung(k) ? "ok" : "ko" }, h("i", null, icon(dung(k) ? "check" : "x")), h("p", null, h("b", { text: CAU[k][0] }), h("small", { text: "Bạn chọn " + (T.tl[k].d ? "Đúng" : "Sai") + ", chắc " + T.tl[k].c + "%." }), h("span", { text: (CAU[k][1] ? "Đúng. " : "Sai. ") + CAU[k][2] }))))),
        h("p", { class: "hd-nho", text: "Năm câu thì chưa nói được gì nhiều về bạn. Phải qua nhiều bài thật, cái bóng mới rõ." })];
      than.append(...ds); vaoTung(ds, 0);
      return { noi: Math.abs(g) <= 10 ? "Bóng và bạn gần **bằng nhau**. Ở năm câu này, bạn biết khá rõ mình biết gì." : g > 0 ? "Cái bóng đang **cao hơn** bạn. Ở năm câu này, bạn tin mình nhiều hơn số câu làm đúng." : "Bạn **cao hơn** cái bóng. Bạn làm đúng nhiều hơn mình nghĩ đấy.", nut: "Tiếp tục" };
    } },
    ...[0, 1].map(k => ({ c: 2, ve() {
      const dau = T.doan[k] != null ? T.doan[k] : k ? T.doan[0] : 6.5, so = h("p", { class: "hd-so to", "aria-live": "polite" }); let v0 = dau;
      if (C) Object.assign(st, { nv: T.nv, n: .62, nn: "", nb: "", mat: k ? "o" : "cuoi", thang: ["5", "10"], xu: null, vach: k ? [{ v: T.doan[0] / 10, t: 0 }] : [], b: dau / 10 });
      const g = giay("?"), th = keoThanh({ min: 0, max: 10, step: .25, dau, cham: T.doan[k] != null || !!k, nhan: "Điểm bạn đoán, từ 0 đến 10", trai: "0", phai: "10", doi(v, da, r) { v0 = v; so.replaceChildren(...(da ? [h("b", { text: diem(v) }), h("span", { text: k ? "đoán lần hai" : "đoán lần một" })] : [h("span", { text: "Kéo để đoán" })])); r.setAttribute("aria-valuetext", diem(v) + " điểm"); if (C && da) { st.b = v / 10; st.nb = "đoán " + diem(v); } nut.disabled = !da; } });
      than.append(g, so, th); vaoTung([g, so, th]);
      return { noi: k ? "Nộp bài rồi! Câu cuối bạn làm **chưa xong**. Giờ đã thấy đề, bạn đoán lại nhé." : "Giờ tập với điểm số. Mai kiểm tra Vật lí. Hai chương bạn ôn kĩ, chương cuối **mới đọc lướt**. Bạn đoán được mấy điểm?", nut: k ? "Chốt lần hai" : "Chốt lần một", san: T.doan[k] != null || !!k, tiep: async () => { T.doan[k] = v0; if (!k) T.doan[1] = null; luu(); keu(TIENG.ghi); nhay(); if (C) st.vach.push({ v: v0 / 10, t: C.gio() }); await cho(450); } };
    } })),
    { c: 2, ve() {
      const x = xuTap(), p = phien, g = giay(diem(THAT), true), soXu = h("b", { text: "0" }), o = [h("div", { class: "hd-o xanh" }, h("span", { text: "Lần một" }), h("b", { text: diem(T.doan[0]) }), h("small", { text: lech(T.doan[0]) })), h("div", { class: "hd-o xanh" }, h("span", { text: "Lần hai" }), h("b", { text: diem(T.doan[1]) }), h("small", { text: lech(T.doan[1]) })), h("div", { class: "hd-o vang" }, h("span", { text: "Xu tập" }), soXu, h("small", { text: "không vào ví" }))];
      if (C) { Object.assign(st, { nv: T.nv, b: T.doan[1] / 10, nb: "đoán " + diem(T.doan[1]), n: .62, nn: "", thang: ["5", "10"], vach: T.doan.map(v => ({ v: v / 10, t: 0 })), xu: null, xuDen: 0, mat: "cuoi", goiXu: v => { if (con(p)) soXu.textContent = v; } }); (async () => { await cho(700); if (!con(p)) return; st.n = THAT / 10; st.nn = "thật " + diem(THAT); await cho(900); if (!con(p)) return; st.xuDen = 0; st.xu = { n: x, t: C.gio() }; if (x) { st.vui = C.gio(); nhay(); } if (B.reduced) soXu.textContent = x; })(); } else soXu.textContent = x;
      than.append(g, h("div", { class: "hd-os" }, ...o), h("p", { class: "hd-nho", text: "Ở lớp cũng vậy: đoán trước giờ làm bài, đoán lại khi nộp, có điểm thì nhập vào. Điểm thật cao hay thấp không làm xu nhiều hay ít đi." })); vaoTung([g, ...o], 0);
      return { noi: x ? "Trả bài: **7,25**. Đoán càng sát, xu càng nhiều. Đây là xu tập, để bạn quen tay thôi." : "Trả bài: **7,25**. Lần này lệch hơi xa nên chưa có xu. Không sao, bài tập thử mà.", nut: "Tiếp tục" };
    } },
    ...[
      { den: "du-doan", tim: () => timNut("g-nghien-cuu"), ten: "Nghiên cứu", noi: "Đây là chỗ bạn vừa tập. Trước mỗi bài kiểm tra, ghé **Dự đoán điểm** để đoán, xong bài thì quay lại." },
      { den: "vi-xu", tim: () => hienRo(document.getElementById("coinPill")) || timNut("g-tu-luc"), ten: "xu của bạn", noi: "**Ví xu** giữ xu thật từ những lần đoán sát. Xu đổi được tài nguyên học tập." },
      { den: "tin-nhan", tim: () => timNut("g-cong-dong"), ten: "Tin nhắn", noi: "Diễn đàn trường, nhóm và bạn bè ở chung một chỗ. Bấm **dấu cộng** để kết bạn." },
      { den: "uoc-mo", tim: () => timNut("g-tu-luc"), ten: "Tự lực", noi: "**Bầu trời ước mơ**: viết một điều bạn muốn làm được, nó thành một vì sao." }
    ].map((d, k) => ({ c: 3, di: d, ve() { return { di: true, noi: (k ? "" : "Đi dạo một vòng nhé. ") + "Bạn bấm vào **" + d.ten + "** đi." }; } })),
    { c: 4, ve() {
      if (C) Object.assign(st, { nv: T.nv, b: .72, n: .72, nb: "", nn: "", vach: [], thang: [], xu: null, mat: "cuoi" });
      const SP = B.SPECIES || {}, nuts = Object.keys(SP).map(k => { const b = h("button", { type: "button", class: "hd-thu", role: "radio", "aria-checked": String(T.thu === k) }, B.petSVG(k, "happy"), h("span", { text: SP[k].ten })); b.onclick = () => { T.thu = k; keu(TIENG.chon); nuts.forEach(o => o.setAttribute("aria-checked", String(o === b))); nut.disabled = false; nhay(); }; return b; });
      than.append(h("div", { class: "hd-thus", role: "radiogroup", "aria-label": "Chọn thú cưng" }, ...nuts)); vaoTung(nuts);
      return { noi: "Chọn một bé **học cùng bạn**. Bạn tập trung càng lâu, bé càng lớn.", nut: "Tiếp tục", san: !!T.thu, tiep: () => { if (B.data.batDau.thu !== T.thu) { B.data.batDau.thu = T.thu; B.save("batDau"); } } };
    } },
    khach ? { c: 4, cuoi: true, ve() {
      if (C) Object.assign(st, { nv: T.nv, b: .72, n: .72, nb: "", nn: "", vach: [], thang: [], xu: null, mat: "cuoi", vui: C.gio() });
      than.append(h("p", { class: "hd-nho lon", text: "Mở và thử được mọi trang. Những gì bạn ghi sẽ mất khi đóng trang. Muốn giữ lại, dự đoán điểm nhận xu và nhắn tin thì đăng nhập bằng Google." }));
      return { noi: "Bạn đang vào bằng **tài khoản khách**. Cứ thử thoải mái nhé!", nut: "Vào thử", tiep: () => ket(), phu: S.fbReady ? "Đăng nhập bằng Google" : null, phuLam: () => { xong(); B.signIn(); } };
    } } : { c: 4, cuoi: true, ve() {
      if (C) Object.assign(st, { nv: T.nv, b: .72, n: .72, nb: "", nn: "", vach: [], thang: [], xu: null, mat: "cuoi" });
      const o = h("input", { type: "text", maxlength: 40, value: T.ten, placeholder: "Tên hoặc biệt danh", id: "cmTen", oninput: () => { T.ten = o.value.trim(); nut.disabled = !T.ten; } }), m = h("p", { class: "msg", role: "alert" });
      const ma = canMa && !P.ma ? h("input", { type: "text", maxlength: 20, placeholder: "Ví dụ K7M2QX", id: "cmMa", autocapitalize: "characters", autocomplete: "off" }) : null;
      than.append(h("label", { class: "hd-nhan", for: "cmTen", text: "Tên hiện với bạn bè và trên diễn đàn" }), h("div", { class: "o-nhap" }, o));
      if (ma) than.append(h("label", { class: "hd-nhan", for: "cmMa", text: "Mã học sinh, nếu thầy cô đã phát" }), h("div", { class: "o-nhap" }, ma), h("p", { class: "hd-nho", text: "Cần mã để dự đoán điểm và nhận xu. Chưa có thì để trống, nhập sau cũng được." }));
      if (lk && !B.coCach("google.com")) { const b = h("button", { class: "n3 trang", type: "button" }, h("span", { class: "gg", html: B.GOOGLE }), "Liên kết Google"); b.onclick = async () => { b.disabled = true; const l = await B.lienKetGoogle(); b.disabled = false; if (l) return msg(m, l, "err"); b.replaceWith(h("p", { class: "msg ok", text: "Đã liên kết Google." })); }; than.append(h("p", { class: "hd-nhan", text: "Phòng khi quên mật khẩu" }), b, h("p", { class: "hd-nho", text: "Sổ không giữ số điện thoại của bạn, nên Google là cách duy nhất để lấy lại sổ cũ." })); }
      than.append(m); vaoTung([...than.children], 0);
      return { noi: "Bước cuối: bạn muốn mọi người **gọi bạn là gì**?", nut: "Vào sổ", san: !!T.ten, tiep: async () => { if (ma && ma.value.trim()) { const l = await B.nhanMa(ma.value); if (l) { msg(m, l, "err"); return false; } toast("Bạn đã nhận mã " + S.profile.ma + "."); } await luuTen(); return ket(); } };
    } }
  ];
  const DAU = c => MAN.findIndex(m => m.c === c);

  /* ---------- chặng 4: chỉ vào nút thật trên trang ---------- */
  const hienRo = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && getComputedStyle(e).visibility !== "hidden" ? e : null; };
  const timNut = g => hienRo(document.querySelector(`#groups button[data-g="${g}"]`)) || hienRo(document.querySelector(`#tabbar button[data-t="${g}"]`)) || hienRo(document.getElementById("menuBtn"));
  function chiVao(d) {
    const p = phien, tb = document.getElementById("tabbar"); if (tb) tb.classList.remove("away"); vong.hidden = false; vong.setAttribute("aria-label", "Mở " + d.ten); vong.classList.add("toi"); nut.hidden = true;
    const dat = () => { if (!con(p) || vong.hidden) return; const e = d.tim(); if (e) { const r = e.getBoundingClientRect(), v = 6; vong.style.cssText = `left:${r.left - v}px;top:${r.top - v}px;width:${r.width + 2 * v}px;height:${r.height + 2 * v}px`; } requestAnimationFrame(dat); }; dat();
    if (!d.tim()) { vong.hidden = true; nut.hidden = false; nut.disabled = false; nut.textContent = "Mở " + d.ten; }
    const vao = async () => { vong.hidden = true; vong.classList.remove("toi"); keu(TIENG.chon); nhay(); B.go(d.den); phien++; const q = phien; nut.hidden = false; nut.disabled = true; nut.textContent = "Tiếp tục"; cur = {}; await noi(d.noi); if (con(q)) { nut.disabled = false; nut.focus({ preventScroll: true }); } };
    vong.onclick = vao; cur = { tiep: async () => { await vao(); return false; } }; if (!vong.hidden) vong.focus({ preventScroll: true });
  }

  /* ---------- điều khiển ---------- */
  let i = 0, cur = {};
  async function luuTen() {
    const d = B.data.hoSo; if (d.ten === T.ten && P.ten === T.ten) return; d.ten = T.ten; B.save("hoSo");
    if (S.mode === "cloud" && S.uid) { try { await B.fb.updateDoc(B.fb.doc(B.fb.db, "users", S.uid), { ten: T.ten }); S.profile.ten = T.ten; B.users.put(S.uid, S.profile); } catch (e) { toast("Chưa lưu được tên. Bạn đổi lại trong Cài đặt nhé."); } }
    B.renderMe();
  }
  async function ve(focus) {
    const b = MAN[i], p = ++phien, di = !!b.di; if (!di && el.classList.contains("di")) { el.classList.remove("di"); nen.hidden = false; } if (di && !el.classList.contains("di")) { el.classList.add("di"); nen.hidden = true; if (S.view !== "trang-chu") B.go("trang-chu"); }
    vong.hidden = true; vong.classList.remove("toi"); ghi.classList.remove("len"); than.replaceChildren(); nut.hidden = false; nut.disabled = true; cuon.scrollTop = 0; N.mieng = "cuoi"; cur = b.ve() || {}; if (C) { C.xep(); requestAnimationFrame(() => C.xep()); }
    nut.textContent = cur.nut || "Tiếp tục"; phu.hidden = !cur.phu; phu.textContent = cur.phu || ""; lui.style.visibility = i ? "" : "hidden"; bo.style.visibility = b.cuoi ? "hidden" : "";
    const d0 = DAU(b.c), dn = MAN.filter(m => m.c === b.c).length; doan.forEach((e, c) => { e.firstChild.style.transform = `scaleX(${c < b.c ? 1 : c > b.c ? 0 : (i - d0 + .5) / dn})`; e.classList.toggle("on", c === b.c); });
    const tt = tren.querySelector(".hd-tt"); tt.setAttribute("aria-valuenow", Math.round(100 * i / (MAN.length - 1))); tt.setAttribute("aria-valuetext", "Chặng " + (b.c + 1) + " trên 5: " + CHANG[b.c]); luu();
    const san = cur.san !== false, cau = cur.noi; if (di) chiVao(b.di); if (focus && !di) el.focus({ preventScroll: true });
    await noi(cau); if (con(p) && !di && san) nut.disabled = false;
  }
  /* hết một chặng: dải màu quét ngang màn hình, Nơ chạy qua */
  async function quet(to, nho, giua) {
    if (B.reduced) return giua(); const x = h("div", { class: "hd-quet", "aria-hidden": "true" }, h("div", null, h("span", { html: '<svg viewBox="-110 -118 220 236"></svg>' }), h("p", null, nho ? h("small", { text: nho }) : null, h("b", { text: to })))), v = x.querySelector("svg"); document.body.append(x); keu(TIENG.chang, .8); let chay = true;
    const f = t => { if (!chay) return; if (H) v.innerHTML = H.nron({ x: 0, y: 0, s: 1, t: t / 1000, ph: 1, mieng: "to", nhin: [.8, -.3], chan: t / 1000 * 2.6, tay: [[-60, -50 + 8 * Math.sin(t / 60)], [62, -56 - 8 * Math.sin(t / 60)]] }); requestAnimationFrame(f); }; requestAnimationFrame(f);
    await cho(430); giua(); await cho(1050); x.classList.add("ra"); await cho(420); chay = false; x.remove();
  }
  async function toi(j) { const c0 = MAN[i].c, c1 = MAN[j].c; i = j; if (c1 > c0) await quet(CHANG[c1], "Chặng " + (c1 + 1), () => { if (el === minh) ve(true); }); else await ve(true); }
  nut.onclick = async () => { if (dang) return; dang = true; nut.disabled = true; let ok = true; const c = cur; try { if (c.tiep) ok = await c.tiep(); } catch (e) { console.error(e); ok = false; toast("Chưa thực hiện được. Hãy thử lại."); } if (el !== minh) return; if (ok === false) { dang = false; if (!vong.hidden || cur === c) nut.disabled = false; return; } if (i < MAN.length - 1) await toi(i + 1); dang = false; };
  phu.onclick = () => cur.phuLam && cur.phuLam();
  lui.onclick = () => { if (dang || !i) return; toi(i - 1); };
  bo.onclick = () => { if (dang) return; /* bỏ qua là tới thẳng màn cuối: chỉ còn tên (và mã nếu có), không bắt đi thêm bước nào */ if (MAN[i].c < 4 && (khach || canMa || lk || !T.ten) && !lai) toi(MAN.length - 1); else if (MAN[i].c === 4 && i < MAN.length - 1 && !lai) toi(MAN.length - 1); else xong(); };
  const phim = e => { if (!el) return; if (e.key === "Enter" && !nut.hidden && !nut.disabled && !/^(BUTTON|SUMMARY)$/.test(e.target.tagName)) { e.preventDefault(); nut.click(); } };
  document.addEventListener("keydown", phim);
  function don() { document.removeEventListener("keydown", phim); N.chay = false; if (C) C.dong(); ngu.forEach(e => { e.inert = false; }); document.documentElement.classList.remove("dang-cm"); }
  function xong(nhanh) {
    if (el !== minh) return; phien++; B.data.batDau.xong = Date.now(); B.save("batDau"); xoaDo(); if (S.khach) try { sessionStorage.setItem("sbm-khach-hd", "1"); } catch (e) {} else daLam = null;
    if (S.view !== "trang-chu" && !lai) B.go("trang-chu"); else if (S.view === "trang-chu") B.rerender(); don(); el = null; minh.classList.add("dong"); setTimeout(() => minh.remove(), B.reduced || nhanh === true ? 0 : 260);
    if (!lai && B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 1400);
  }
  const ket = async () => { await quet(T.ten && !khach ? "Sổ của bạn đây, " + T.ten.split(/\s+/).pop() + "!" : "Sổ của bạn đây!", "", () => xong(true)); return false; };
  B._dongCm = () => { if (el !== minh) return; phien++; don(); el = null; minh.remove(); document.querySelectorAll(".hd-quet").forEach(e => e.remove()); };
  /* làm tiếp chỗ dở; khách đã đo rồi mới đăng nhập thì chỉ còn chặng dọn vào sổ */
  if (!lai && cu) { if (cu.i != null) { i = Math.min(MAN.length - 1, Math.max(0, cu.i | 0)); if (MAN[i].c === 3) i = DAU(3); const thieu = T.nv == null ? 0 : T.tl.findIndex(x => !x) + 1; if (thieu > 0 || T.nv == null) i = Math.min(i, thieu); if (i > DAU(2) && i <= DAU(2) + 2 && T.doan[0] == null) i = DAU(2); if (i === DAU(2) + 2 && T.doan[1] == null) i = DAU(2) + 1; } else i = DAU(4); }
  ve(true);
}

/* ================= PHIM RỒI TỚI HƯỚNG DẪN ================= */
async function chieu({ cu, lai, veDau }) {
  if (goPhim || el) return; const man = h("div", { class: "phim cho" }, h("p", { text: "Đang mở phim…" })); document.body.append(man); document.documentElement.classList.add("dang-phim"); let huy = false; goPhim = () => { huy = true; man.remove(); document.documentElement.classList.remove("dang-phim"); goPhim = null; };
  let PH; try { PH = await napPhim(); } catch (e) { if (huy) return; goPhim(); if (lai) toast("Chưa tải được phim. Kiểm tra mạng rồi thử lại."); else veDau(); return; }
  if (huy) return; const x = PH.mo({ cu, xong(k, go) {
    daPhim = true; coTieng = PH.tieng !== false; goPhim = null; document.documentElement.classList.remove("dang-phim"); if (!B.data.batDau.phim) { B.data.batDau.phim = Date.now(); B.save("batDau"); }
    if (k === "do") mo(!!cu, go); else { go(); if (!lai && B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 700); }
  } });
  man.remove(); goPhim = () => { x.dong(); document.documentElement.classList.remove("dang-phim"); goPhim = null; };
}
B.huongDan = () => mo(true);
B.xemPhim = () => chieu({ cu: true, lai: true });
const khachXong = () => { try { return S.khach && sessionStorage.getItem("sbm-khach-hd") === "1"; } catch (e) { return false; } };
B.on("vao", () => {
  if (khachXong()) return; const d = B.data.batDau, tiep = () => { if (!S.trong) return; if (!d.xong) mo(false); else if (B.hoiChuyen) setTimeout(() => B.hoiChuyen && B.hoiChuyen(), 900); };
  if (!d.phim && !daPhim && !docDo()) chieu({ cu: !!d.xong, veDau: tiep }); else { if (!d.phim && daPhim) { d.phim = Date.now(); B.save("batDau"); } tiep(); }
});
B.on("cong", () => { if (S.trong) return; if (goPhim) goPhim(); if (el && B._dongCm) B._dongCm(); });
})();
