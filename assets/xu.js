/* Cơ chế xu mới: xu chỉ đến từ độ khớp giữa điểm dự đoán và điểm thật.
   Dự đoán khoá theo giờ máy chủ, điểm thật được đối chiếu ngẫu nhiên, ví xu suy ra từ các bản ghi đã khoá
   (trình duyệt không bao giờ gửi số xu lên). Kèm lập lịch, đối chiếu, vai trò, danh mục thưởng và công cụ thống kê. */
(() => {
"use strict";
const B = window.SBM, S = B.state;
const { $, h, s, num, signed, avg, pad, msg, toast, armed, str, icon } = B;
const F = () => B.fb;
const X = B.XU = {};

/* ================= HẰNG SỐ VÀ CẤU HÌNH ================= */
const MD = { chan: 2, t1: 10, t2: 5, tiLe: 0.2, tienBo: 10 };
const NGUONG = 0.5;          // thiên lệch lớn hơn 0,5 điểm là một lần quá tự tin (cùng ngưỡng với thử nghiệm 15 phút trong báo cáo)
const GIAM_TIEN_BO = 0.25;   // độ lệch T1 trung bình phải giảm ít nhất 0,25 điểm so với tháng trước
const CHO = 7 * 864e5;       // bản ghi không bị rút mẫu tự thành chính thức sau 7 ngày
const KHOA_T2 = 48 * 3600e3; // T2 khoá sau 48 giờ hoặc khi lớp đã được trả bài
const LOPS = Array.from({ length: 24 }, (_, i) => "L" + pad(i + 1));
const KHOI = [10, 11, 12];
const HINH_THUC = ["Kiểm tra 15 phút", "Kiểm tra thường xuyên", "Giữa học kỳ", "Cuối học kỳ", "Thực hành", "Thuyết trình"];
const TUTIN = { 1: "Rất không chắc", 2: "Không chắc lắm", 3: "Tạm chắc chắn", 4: "Khá chắc chắn", 5: "Rất chắc chắn" };
/* Danh mục gợi ý theo tài liệu cơ chế; mức xu cuối cùng do nhà trường và giáo viên quyết định trong trang Quản trị. */
const PT_GOI_Y = {
  dc: { ten: "Mở 3 dẫn chứng, trích dẫn Văn học", gia: 30, tuDong: true, moTuLieu: 3, moTa: "Mở ngay 3 mục ngẫu nhiên trong kho dẫn chứng, trích dẫn của phần Văn học." },
  hoi: { ten: "Mười phút hỏi đáp về chính lỗi sai của mình", gia: 50, tuDong: false, moTuLieu: 0, moTa: "Với giáo viên hoặc bạn học giỏi. Nhóm nghiên cứu sẽ liên hệ để hẹn giờ." },
  chuDe: { ten: "Ưu tiên chọn chủ đề thuyết trình nhóm", gia: 80, tuDong: false, moTuLieu: 0, moTa: "Dùng một lần cho một bài thuyết trình nhóm, khi giáo viên bộ môn đồng ý." },
  giay: { ten: "Giấy ghi nhận “Biết mình” cuối học kỳ", gia: 120, tuDong: false, moTuLieu: 0, moTa: "Nếu nhà trường đồng ý cấp." }
};
const numOr = (v, d, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b ? v : d;
X.cfg = () => {
  const c = (S.cfg && S.cfg.xu) || {};
  return { chan: numOr(c.chan, MD.chan, 1, 5), t1: Math.round(numOr(c.t1, MD.t1, 1, 100)), t2: Math.round(numOr(c.t2, MD.t2, 0, 100)), tiLe: numOr(c.tiLe, MD.tiLe, 0.05, 1), tienBo: Math.round(numOr(c.tienBo, MD.tienBo, 0, 100)) };
};
X.catalog = () => {
  const p = S.cfg && S.cfg.phanThuong;
  if (!p || typeof p !== "object") return null;
  const out = {};
  for (const [k, v] of Object.entries(p)) if (v && typeof v.ten === "string" && typeof v.gia === "number") out[k] = { ten: v.ten, gia: v.gia, tuDong: v.tuDong === true, moTuLieu: v.moTuLieu | 0, moTa: typeof v.moTa === "string" ? v.moTa : "" };
  return Object.keys(out).length ? out : null;
};
X.GOI_Y = PT_GOI_Y;

/* ================= THỜI GIAN ================= */
const ms = t => t && typeof t.toMillis === "function" ? t.toMillis() : typeof t === "number" ? t : 0;
const VN = 7 * 3600e3;
const thang = t => { const d = new Date(t + VN); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1); };
const ngayVN = t => { const d = new Date(t + VN); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); };
const congThang = (m, n) => { let [y, mo] = m.split("-").map(Number); mo += n; while (mo > 12) { mo -= 12; y++; } while (mo < 1) { mo += 12; y--; } return y + "-" + pad(mo); };
const tenThang = m => "Tháng " + +m.slice(5) + "/" + m.slice(0, 4);
const THU = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
/* Mọi giờ của lịch kiểm tra đều hiện và nhập theo giờ Việt Nam, không theo múi giờ của máy. */
const gioVN = t => { const d = new Date(t + VN); return pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()); };
const ngayNgan = t => { const d = new Date(t + VN); return pad(d.getUTCDate()) + "/" + pad(d.getUTCMonth() + 1); };
const ngayGio = t => THU[new Date(t + VN).getUTCDay()] + " " + ngayNgan(t) + " · " + gioVN(t);
const docGioVN = (ngay, gio) => new Date(ngay + "T" + gio + ":00+07:00");
X.gio = { ngayGio, ngayNgan, ngayVN, gioVN, docGioVN };
function conLai(t) {
  const s = Math.max(0, t - Date.now()) / 1000;
  if (s < 3600) return "còn " + Math.max(1, Math.round(s / 60)) + " phút";
  if (s < 86400) return "còn " + Math.floor(s / 3600) + " giờ " + Math.floor(s % 3600 / 60) + " phút";
  return "còn " + Math.floor(s / 86400) + " ngày " + Math.floor(s % 86400 / 3600) + " giờ";
}

/* ================= CÔNG THỨC XU ================= */
/* xu = max(0, làm tròn[tối đa × (1 − (d ÷ chặn)²)]): quy tắc chấm điểm bậc hai, đối xứng, không phụ thuộc học lực. */
const xuOf = (d, max, chan) => Math.max(0, Math.round(max * (1 - (d / chan) * (d / chan)) + 1e-9));
X.xuOf = xuOf;

/* Suy ra trạng thái và số xu của từng bản ghi của MỘT học sinh. lich: lịch kiểm tra của lớp (để tính tỷ lệ dự đoán). */
function tinh(recs, doi, lich, now) {
  const c = X.cfg(); now = now || Date.now();
  const list = recs.slice().sort((a, b) => ms(a.batDau) - ms(b.batDau));
  const phat = new Set(list.filter(r => r.doiChieu === "khongKhop").map(r => thang(ms(r.batDau))));
  const sauPhat = new Set(); phat.forEach(m => { sauPhat.add(congThang(m, 1)); sauPhat.add(congThang(m, 2)); });
  let chuoi0 = 0;
  const rows = list.map(r => {
    const T = ms(r.batDau), m = thang(T), th = r.thuc && typeof r.thuc.diem === "number" ? r.thuc.diem : null;
    const d1 = r.t1 && th != null ? Math.abs(r.t1.diem - th) : null, d2 = r.t2 && th != null ? Math.abs(r.t2.diem - th) : null;
    const x1 = d1 == null ? 0 : xuOf(d1, c.t1, c.chan), x2 = d2 == null ? 0 : xuOf(d2, c.t2, c.chan);
    let batBuoc = "";
    if (d1 != null) { chuoi0 = d1 === 0 ? chuoi0 + 1 : 0; if (chuoi0 >= 3) batBuoc = "Đoán trúng tuyệt đối 3 lần liền"; }
    if (th != null && sauPhat.has(m)) batBuoc = "Trong 2 tháng sau một lần không khớp";
    let tt;
    if (th == null) tt = T > now ? "sapThi" : "chuaDiem";
    else if (r.doiChieu === "khongKhop") tt = "khongKhop";
    else if (r.doiChieu === "khop") tt = "chinhThuc";
    else if (r.doiChieu === "cho" || batBuoc) tt = "choDoiChieu";
    else if (now >= ms(r.thuc.at) + CHO) tt = "chinhThuc";
    else tt = "cho";
    return { r, T, m, th, d1, d2, b1: d1 == null ? null : r.t1.diem - th, b2: d2 == null ? null : r.t2.diem - th, x1, x2, xu: x1 + x2, batBuoc, tt, biPhat: phat.has(m), tuDongLuc: th == null ? 0 : ms(r.thuc.at) + CHO };
  });
  let chinhThuc = 0, cho = 0;
  for (const x of rows) { if (x.biPhat || x.tt === "khongKhop") continue; if (x.tt === "chinhThuc") chinhThuc += x.xu; else if (x.tt === "cho" || x.tt === "choDoiChieu") cho += x.xu; }
  /* Thưởng tiến bộ cho các tháng đã kết thúc */
  const thuong = [], curM = thang(now);
  for (const m of [...new Set(rows.map(x => x.m))].sort()) {
    if (m >= curM) continue;
    const p = congThang(m, -1);
    const A = rows.filter(x => x.m === m && x.d1 != null && x.tt !== "khongKhop"), P = rows.filter(x => x.m === p && x.d1 != null && x.tt !== "khongKhop");
    if (A.length < 3 || P.length < 3) continue;
    const mA = avg(A.map(x => x.d1)), mP = avg(P.map(x => x.d1));
    const lichM = (lich || []).filter(l => thang(ms(l.batDau)) === m && ms(l.batDau) <= now);
    const coT1 = lichM.filter(l => rows.some(x => x.r.baiId === l.id && x.r.t1)).length, phu = lichM.length ? coT1 / lichM.length : 0;
    const ok = mP - mA >= GIAM_TIEN_BO - 1e-9 && phu >= 0.8 - 1e-9 && !phat.has(m);
    thuong.push({ m, mA, mP, phu, nA: A.length, ok, xu: ok ? c.tienBo : 0 });
  }
  const tienBo = thuong.reduce((a, x) => a + x.xu, 0);
  const daDoi = (doi || []).filter(d => d.trangThai !== "tuChoi").reduce((a, d) => a + (d.gia | 0), 0);
  return { rows, chinhThuc, cho, tienBo, thuong, daDoi, soDu: chinhThuc + tienBo - daDoi, phat: [...phat].sort() };
}
X.tinh = tinh;

const TT = {
  sapThi: ["Chưa thi", ""], chuaDiem: ["Chờ điểm thật", ""], cho: ["Chờ đối chiếu", "warn"], choDoiChieu: ["Đang được đối chiếu", "warn"],
  chinhThuc: ["Chính thức", "ok"], khongKhop: ["Không khớp sổ điểm", "bad"]
};
const ttChip = x => {
  if (x.biPhat && x.tt !== "khongKhop") return h("span", { class: "chip bad", text: "Tháng bị trừ xu" });
  const [t, c] = TT[x.tt] || ["", ""];
  const extra = x.tt === "cho" ? " · tự ghi " + ngayNgan(x.tuDongLuc) : x.tt === "choDoiChieu" && x.batBuoc ? " · bắt buộc" : "";
  return h("span", { class: "chip " + c, title: x.batBuoc || null, text: t + extra });
};

/* ================= THỐNG KÊ ================= */
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const median = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; };
const sd = a => { if (a.length < 2) return null; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / (a.length - 1)); };
function ranks(a) {
  const idx = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = new Array(a.length);
  for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const rk = (i + j) / 2 + 1; for (let k = i; k <= j; k++) r[idx[k][1]] = rk; i = j + 1; }
  return r;
}
function erf(x) { const sg = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return sg * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
const phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
function pearson(x, y) {
  const n = x.length; if (n < 3) return null;
  const mx = mean(x), my = mean(y); let sxx = 0, syy = 0, sxy = 0;
  for (let i = 0; i < n; i++) { const a = x[i] - mx, b = y[i] - my; sxx += a * a; syy += b * b; sxy += a * b; }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : null;
}
/* Hệ số Spearman: tương quan Pearson trên thứ hạng (xử lý hạng trùng bằng hạng trung bình); p hai phía theo phân phối t với n − 2 bậc tự do. */
function spearman(x, y) {
  const n = x.length; const r = n >= 3 ? pearson(ranks(x), ranks(y)) : null;
  return { n, r, p: r == null || !B.STAT ? null : B.STAT.pValue(r, n) };
}
/* Kiểm định Wilcoxon cho cặp (hạng có dấu). Bỏ cặp chênh 0. Với n ≤ 60: p chính xác bằng quy hoạch động trên tổng hạng
   (kể cả khi có hạng trùng, tính theo phân phối hoán vị có điều kiện); n lớn hơn: xấp xỉ chuẩn có hiệu chỉnh hạng trùng và liên tục. */
function wilcoxon(diffs) {
  const d = diffs.filter(v => isFinite(v) && Math.abs(v) > 1e-12), n = d.length;
  if (!n) return { n: 0, p: null };
  const r = ranks(d.map(Math.abs)); let wp = 0; d.forEach((v, i) => { if (v > 0) wp += r[i]; });
  const tot = n * (n + 1) / 2, wm = tot - wp;
  const grp = new Map(); d.forEach(v => { const k = Math.abs(v).toFixed(9); grp.set(k, (grp.get(k) || 0) + 1); });
  let tie = 0; grp.forEach(t => { tie += t * t * t - t; });
  const sdW = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - tie / 48), dev = wp - tot / 2;
  const z = sdW ? (dev - Math.sign(dev) * 0.5) / sdW : 0;
  let p, exact = false;
  if (n <= 60) {
    const r2 = r.map(x => Math.round(x * 2)), S2 = r2.reduce((a, b) => a + b, 0), dp = new Float64Array(S2 + 1); dp[0] = 1;
    for (const v of r2) for (let k = S2; k >= v; k--) dp[k] += dp[k - v];
    const lim = Math.round(Math.min(wp, wm) * 2); let c = 0; for (let k = 0; k <= lim; k++) c += dp[k];
    p = Math.min(1, 2 * c / Math.pow(2, n)); exact = true;
  } else p = Math.min(1, 2 * (1 - phi(Math.abs(z))));
  return { n, wp, wm, z, p, exact, r: sdW ? Math.abs(dev / sdW) / Math.sqrt(n) : null };
}
function wilson(k, n) { if (!n) return null; const z = 1.96, p = k / n, dd = 1 + z * z / n, c = (p + z * z / (2 * n)) / dd, m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / dd; return [Math.max(0, c - m), Math.min(1, c + m)]; }
/* Dự đoán có lên xuống theo điểm thật không: xét từng cặp bài của CÙNG một học sinh có điểm thật hơn kém nhau từ 0,5 điểm,
   đếm số cặp mà bài được đoán cao hơn cũng là bài có điểm thật cao hơn. Đoán bằng nhau không được tính là đúng, nên ghi một mức
   cho mọi bài thì tỉ lệ bằng 0 dù vẫn có thể nhận nhiều xu; đoán hú hoạ (không trùng mức) thì khoảng một nửa. Không dùng để tính xu. */
const CAP_LECH = 0.5, CAP_BAI = 4, CAP_IT = 3;
function capBai(list) {
  const o = { n: list.length, cap: 0, dung: 0, bang: 0, nguoc: 0, tl: null };
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const dt = list[i].th - list[j].th, dp = list[i].p - list[j].p;
    if (Math.abs(dt) < CAP_LECH - 1e-9) continue;
    o.cap++; if (Math.abs(dp) < 1e-9) o.bang++; else if (dp * dt > 0) o.dung++; else o.nguoc++;
  }
  if (o.n >= CAP_BAI && o.cap >= CAP_IT) o.tl = o.dung / o.cap;
  return o;
}
X.stat = { capBai, mean, median, sd, ranks, spearman, wilcoxon, wilson, pearson, phi };
const pct = (k, n) => n ? num(100 * k / n, 1) + "%" : "–";
const pStr = p => p == null ? "–" : p < 0.001 ? "< 0,001" : num(p, 3);
const yNghia = p => p == null ? "" : p < 0.05 ? "Khác biệt có ý nghĩa thống kê ở mức 5%" : "Chưa đủ bằng chứng ở mức 5%";

/* ================= DỮ LIỆU CỦA HỌC SINH ĐANG ĐĂNG NHẬP ================= */
const ME = X.me = { ma: "", lop: "", khoi: 0, lich: [], recs: [], doi: [], p: null, kq: null, chon: null, luatMoi: false };
const docs = sn => sn.docs.map(d => Object.assign({ id: d.id }, d.data()));
const q1 = (col, k, v) => { const f = F(); return f.getDocs(f.query(f.collection(f.db, col), f.where(k, "==", v))).then(docs); };
async function taiCuaToi(force) {
  if (S.mode !== "cloud" || !S.uid || !B.fb) return ME;
  if (ME.p && !force) return ME.p;
  ME.p = (async () => {
    const f = F(), uid = S.uid;
    ME.ma = (S.profile && S.profile.ma) || ""; ME.lop = ""; ME.khoi = 0;
    if (ME.ma) { try { const d = await f.getDoc(f.doc(f.db, "maHopLe", ME.ma)); if (d.exists()) { ME.lop = str(d.data().lop, 10); ME.khoi = d.data().khoi | 0; } } catch (e) {} }
    const soft = p => p.catch(e => { console.warn(e); return []; });
    /* Bìa sổ giấy đã chọn. Máy chủ từ chối nghĩa là quy tắc bảo mật bản 4.2 chưa được dán, khi đó phần khoá bằng sổ giấy tạm ẩn. */
    const soGiay = f.getDoc(f.doc(f.db, "chonSo", uid)).then(d => [true, d.exists() ? d.data() : null], () => [false, null]);
    const [lich, recs, doi, [luatMoi, chon]] = await Promise.all([/^L\d\d$/.test(ME.lop) ? soft(q1("lich", "lop", ME.lop)) : [], soft(q1("duDoan", "uid", uid)), soft(q1("doiThuong", "uid", uid)), soGiay]);
    if (S.uid !== uid) return ME;
    ME.luatMoi = luatMoi; ME.chon = chon;
    ME.lich = lich; ME.recs = recs; ME.doi = doi; ME.kq = tinh(recs, doi, lich);
    dongBoNc(); capNhatPill(); B.emit("xu");
    return ME;
  })();
  return ME.p;
}
X.tai = taiCuaToi;
function capNhatPill() {
  B.xuHienThi = ME.kq ? ME.kq.soDu : 0;
  const n = $("coinNum"); if (n) B.count(n, B.xuHienThi);
}
X.capNhatPill = capNhatPill;
/* Chép các bài đã có điểm vào "Bảng của bạn" để biểu đồ cá nhân và trang Tổng quan dùng chung số liệu. */
function dongBoNc() {
  if (!B.data.nc || !B.addTest) return;
  const have = new Set(B.data.nc.baiKiemTra.map(t => t.id)); let n = 0;
  for (const r of ME.recs) {
    if (!r.t1 || !r.thuc || have.has(r.baiId)) continue;
    B.data.nc.baiKiemTra.push({ id: r.baiId, mon: str(r.mon, 60), ngay: ngayVN(ms(r.batDau)), ttnt: r.t1.ttnt, duDoan: r.t1.diem, tuTin: r.t1.chacChan, thucTe: r.thuc.diem, nguon: "lich" }); n++;
  }
  if (n) B.save("nc");
}
/* Số lượt mở tư liệu Văn học còn lại (mỗi phần thưởng tự động có moTuLieu > 0 đã đổi thành công là một lượt). */
X.luotMo = () => {
  const cat = X.catalog() || {}, used = (B.data.vi && B.data.vi.daMo) || [];
  return ME.doi.filter(d => d.trangThai === "daTrao" && cat[d.pt] && cat[d.pt].moTuLieu > 0 && !used.includes(d.id)).map(d => ({ id: d.id, n: cat[d.pt].moTuLieu }));
};

/* Vai trò giáo viên / cán sự */
B.on("auth", async () => {
  ME.p = null; ME.recs = []; ME.doi = []; ME.lich = []; ME.kq = null; ME.chon = null; ME.luatMoi = false; ME.ma = ME.lop = ""; S.vaiTro = null; capNhatPill();
  if (S.mode !== "cloud" || !S.user) return;
  const em = S.user.email;
  if (em && S.user.emailVerified) {
    try { const f = F(), d = await f.getDoc(f.doc(f.db, "vaiTro", em)); if (d.exists() && S.user && S.user.email === em) { const v = d.data(); S.vaiTro = { vai: v.vai === "giaoVien" ? "giaoVien" : "canSu", lop: Array.isArray(v.lop) ? v.lop.filter(x => LOPS.includes(x)) : [] }; } } catch (e) {}
    B.renderMe();
  }
  taiCuaToi().then(() => { if (["du-doan", "vi-xu", "van-hoc", "so-giay", "quet-so"].includes(S.view)) B.rerender(); });
});
B.on("cms", () => { if (ME.recs.length || ME.doi.length) { ME.kq = tinh(ME.recs, ME.doi, ME.lich); capNhatPill(); } });

/* ================= GIAO DIỆN DÙNG CHUNG ================= */
const head = (k, t, lede) => h("header", { class: "sec-head" }, h("p", { class: "kicker b", text: k }), h("h2", { text: t }), lede ? h("p", { class: "lede", text: lede }) : null);
const tile = (t, v, sub, cls) => h("div", { class: "tile lift" }, h("span", { class: "t", text: t }), h("span", { class: "v " + (cls || ""), text: v }), sub ? h("span", { class: "s hint", text: sub }) : null);
const loi = e => e && e.code === "permission-denied" ? "Máy chủ từ chối" : "Mất kết nối";
function gateCloud(w, title, text) {
  if (S.mode === "cloud" && S.user) return true;
  w.append(B.gate(title, text)); return false;
}
function scoreInput(label) {
  return h("input", { type: "number", min: "0", max: "10", step: "0.25", inputmode: "decimal", placeholder: "0 – 10", "aria-label": label, class: "xu-score" });
}
/* Điểm hợp lệ: 0–10, làm tròn đến bước 0,25 */
const docDiem = v => { const x = parseFloat(String(v).replace(",", ".")); if (!isFinite(x) || x < 0 || x > 10) return null; const r = Math.round(x * 4) / 4; return Math.abs(r - x) < 1e-9 ? r : null; };

/* ================= ĐIỂM TỪNG CÂU =================
   Bài trong lịch có thể kèm điểm tối đa từng câu (l.cau). Khi đó T2 và điểm thật được ghi theo từng câu,
   tổng các câu là T2 và là điểm thật; tiêu chí chấm (l.tieuChi) chỉ ghi được sau khi lớp đã được trả bài. */
const CAU_MAX = 10;
const cauCua = l => l && Array.isArray(l.cau) && l.cau.length && l.cau.every(v => typeof v === "number" && v > 0) ? l.cau : null;
const tong = a => a.reduce((x, y) => x + y, 0);
/* "1; 1; 2; 3; 3" → [1, 1, 2, 3, 3]. Trả về null nếu để trống, chuỗi báo lỗi nếu không hợp lệ. */
function docCau(v) {
  const t = String(v || "").trim(); if (!t) return null;
  const a = t.split(/\s*[;|+]\s*|\s+/).filter(Boolean).map(docDiem);
  if (a.some(x => x == null || x <= 0)) return "Điểm tối đa từng câu phải lớn hơn 0, theo bước 0,25, cách nhau bằng dấu chấm phẩy (ví dụ 1; 1; 2; 3; 3).";
  if (a.length < 2 || a.length > CAU_MAX) return "Nhập từ 2 đến " + CAU_MAX + " câu. Bài có nhiều câu nhỏ thì gộp theo phần.";
  if (tong(a) !== 10) return "Tổng điểm các câu phải bằng 10, hiện là " + num(tong(a)) + ".";
  return a;
}
/* Ô nhập điểm từng câu; doc() trả về { cau, diem } hoặc null khi còn ô trống hay vượt điểm tối đa */
function oTungCau(cau, nhan) {
  const tg = h("b", { text: "–" }), ins = cau.map((mx, i) => h("input", { type: "number", min: "0", max: String(mx), step: "0.25", inputmode: "decimal", placeholder: "0 – " + num(mx), "aria-label": nhan + ", câu " + (i + 1) + ", tối đa " + num(mx) + " điểm" }));
  const doc = () => { const a = ins.map((el, i) => { const v = docDiem(el.value); return v == null || v > cau[i] ? null : v; }); return a.includes(null) ? null : { cau: a, diem: tong(a) }; };
  const el = h("div", { class: "xu-cau" }, ...cau.map((mx, i) => h("label", null, "Câu " + (i + 1) + " (" + num(mx) + ")", ins[i])), h("div", { class: "tg" }, h("span", { text: "Tổng" }), tg));
  el.addEventListener("input", () => { const d = doc(); tg.textContent = d ? num(d.diem) : "–"; });
  return { el, doc };
}
const LOI_CAU = "Điền đủ các câu, mỗi câu từ 0 đến điểm tối đa, theo bước 0,25.";
/* Bảng đặt ước lượng từng câu cạnh điểm thật từng câu và tiêu chí chấm */
function bangTungCau(l, r) {
  const cau = cauCua(l), that = r.thuc && Array.isArray(r.thuc.cau) ? r.thuc.cau : null;
  if (!cau || !that || that.length !== cau.length) return null;
  const uoc = r.t2 && Array.isArray(r.t2.cau) && r.t2.cau.length === cau.length ? r.t2.cau : null, tc = Array.isArray(l.tieuChi) ? l.tieuChi : [], coTc = tc.some(Boolean);
  const cot = ["Câu", "Tối đa", "Ước lượng", "Điểm thật", "Chênh"];
  const tb = h("table", null, h("thead", null, h("tr", null, ...cot.map((t, i) => h("th", { class: i ? "num" : "", text: t })))),
    h("tbody", null, ...cau.flatMap((mx, i) => { const g = uoc ? uoc[i] - that[i] : null; return [h("tr", { class: coTc && tc[i] ? "co-tc" : "" }, h("td", null, h("b", { text: "Câu " + (i + 1) })), h("td", { class: "num", text: num(mx) }), h("td", { class: "num", text: uoc ? num(uoc[i]) : "–" }), h("td", { class: "num", text: num(that[i]) }), h("td", { class: "num", text: g == null ? "–" : signed(g) })), coTc && tc[i] ? h("tr", { class: "tc" }, h("td", { colspan: "5" }, h("b", { text: "Tiêu chí: " }), tc[i])) : null].filter(Boolean); })));
  const w = h("div", { class: "xu-tc" }, h("h4", { text: "Từng câu: bạn nghĩ và điểm thật" }), h("div", { class: "tbl" }, tb));
  if (uoc) {
    const g = uoc.map((v, i) => v - that[i]), mx = Math.max(...g), mn = Math.min(...g), ten = v => g.map((x, i) => x === v ? i + 1 : 0).filter(Boolean).join(", ");
    w.append(h("p", { class: "hint", text: mx > 0 ? "Bạn đoán cao nhất ở câu " + ten(mx) + " (" + signed(mx) + " điểm). " + (coTc ? "Đọc tiêu chí của câu đó rồi tìm xem bài của mình thiếu ý nào." : "Hỏi thầy cô xem câu đó bài của mình thiếu ý nào.") : mn < 0 ? "Bạn không đoán cao ở câu nào. Câu " + ten(mn) + " bạn làm tốt hơn mình nghĩ " + num(-mn) + " điểm." : "Bạn ước lượng đúng ở mọi câu." }));
  } else w.append(h("p", { class: "hint", text: "Bài này bạn chưa ước lượng từng câu ở T2, nên chỉ có điểm thật." }));
  return w;
}

/* Thẻ "Dự đoán có lên xuống theo điểm thật không?": 8 bài gần nhất, kèm các bài trước đó để thấy có khá lên không */
const CAP_GAN = 8;
function theLenXuong(rows) {
  const all = rows.filter(x => x.b1 != null && x.tt !== "khongKhop").map(x => ({ p: x.r.t1.diem, th: x.th, T: x.T, mon: x.r.mon })), gan = all.slice(-CAP_GAN), k = capBai(gan);
  const box = h("div", { class: "card stack xu-lx", id: "lenXuong" }, h("h3", { text: "Dự đoán có lên xuống theo điểm thật không?" }));
  if (k.n < CAP_BAI) { box.append(h("p", { class: "hint", text: "Phần này hiện khi bạn có đủ " + CAP_BAI + " bài vừa có T1 vừa có điểm thật. Bạn đang có " + k.n + " bài." })); return box; }
  const motMuc = gan.every(x => x.p === gan[0].p);
  let ket, viec;
  if (motMuc) { ket = "Bạn ghi " + num(gan[0].p) + " điểm cho cả " + k.n + " bài."; viec = "Ghi một mức cho mọi bài vẫn có thể được nhiều xu, nhưng không cho bạn biết bài nào mình sẽ làm tốt hơn. Lần tới, hãy nghĩ xem mình chuẩn bị bài này kỹ hơn hay kém hơn bài trước."; }
  else if (k.tl == null) { ket = "Chưa so được."; viec = "Điểm thật các bài của bạn gần bằng nhau, nên chưa đủ cặp bài để so."; }
  else if (k.tl >= 2 / 3 - 1e-9) { ket = "Phần lớn là có."; viec = "Bài bạn đoán cao hơn thường cũng là bài có điểm cao hơn. Bạn đang nhận ra được bài nào mình làm tốt hơn."; }
  else if (k.tl > 0.5 + 1e-9) { ket = "Có, nhưng chưa rõ."; viec = "Trước khi ghi T1, hãy so với bài gần nhất: lần này mình tự làm được nhiều hơn hay ít hơn?"; }
  else { ket = "Chưa."; viec = "Đoán hú hoạ cũng đúng chiều khoảng một nửa số cặp. Trước khi ghi T1, hãy tự làm một câu mà không xem lời giải, rồi dựa vào đó mà đoán."; }
  box.append(h("p", { class: "ket", text: ket }), h("p", { text: viec }), bieuDoLenXuong(gan));
  if (k.cap) {
    const doan = [["dung", "Đúng chiều", k.dung], ["bang", "Đoán bằng nhau", k.bang], ["nguoc", "Ngược chiều", k.nguoc]];
    box.append(h("div", { class: "xu-cap", role: "img", "aria-label": doan.map(d => d[1] + " " + d[2]).join(", ") + " trên " + k.cap + " cặp bài" }, ...doan.filter(d => d[2]).map(d => h("i", { class: d[0], style: "flex:" + d[2] }))),
      h("div", { class: "xu-legend" }, ...doan.map(d => h("span", null, h("i", { class: "cap " + d[0] }), d[1] + ": " + d[2] + "/" + k.cap + " cặp"))));
  }
  const truoc = capBai(all.slice(0, -CAP_GAN));
  if (truoc.tl != null && k.tl != null) box.append(h("p", { class: "hint", text: "Đúng chiều " + num(k.tl * 100, 0) + "% số cặp ở " + k.n + " bài gần nhất, so với " + num(truoc.tl * 100, 0) + "% ở " + truoc.n + " bài trước đó." }));
  box.append(h("p", { class: "hint", text: "Cách đếm: lấy từng cặp bài có điểm thật hơn kém nhau từ 0,5 điểm trở lên, xem bài bạn đoán cao hơn có phải là bài điểm cao hơn không. Phần này không tính thành xu. Còn ít bài thì chỉ nên xem như gợi ý." }));
  return box;
}
function bieuDoLenXuong(list) {
  const W = B.chartW(640), H = 210, L = 34, R = 14, T = 14, Bt = 42;
  const v = list.flatMap(x => [x.p, x.th]), lo = Math.max(0, Math.floor(Math.min(...v)) - (Math.min(...v) % 1 ? 0 : 1)), hi = Math.min(10, Math.ceil(Math.max(...v)) + (Math.max(...v) % 1 ? 0 : 1)), buoc = hi - lo > 6 ? 2 : 1;
  const xx = i => L + 18 + i * (W - L - R - 36) / (list.length - 1), yy = d => T + (hi - d) * (H - T - Bt) / (hi - lo);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "display:block", role: "img", "aria-label": "T1 và điểm thật qua " + list.length + " bài: " + list.map(x => monNgan(x.mon) + " đoán " + num(x.p) + ", thật " + num(x.th)).join("; ") });
  for (let d = lo; d <= hi; d += buoc) svg.append(s("line", { x1: L, x2: W - R, y1: yy(d), y2: yy(d), class: "gl" }), s("text", { x: L - 8, y: yy(d) + 4, "text-anchor": "end" }, String(d)));
  const ve = (k, col, dash) => { svg.append(s("path", { d: list.map((x, i) => (i ? "L" : "M") + xx(i).toFixed(1) + " " + yy(x[k]).toFixed(1)).join(""), fill: "none", stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash ? "5 5" : null, "stroke-linejoin": "round" })); list.forEach((x, i) => svg.append(s("circle", { cx: xx(i), cy: yy(x[k]), r: 4.5, fill: dash ? "var(--surface)" : col, stroke: col, "stroke-width": 2 }))); };
  ve("th", "var(--muted)", true); ve("p", "var(--c-main)");
  const thua = (W - L - R - 36) / (list.length - 1) < 46; /* màn hình hẹp: chỉ ghi ngày cách một bài, kẻo chữ chồng nhau */
  list.forEach((x, i) => svg.append(s("text", { x: xx(i), y: H - 22, "text-anchor": "middle" }, thua && (list.length - 1 - i) % 2 ? "" : ngayNgan(x.T)), s("text", { x: xx(i), y: H - 6, "text-anchor": "middle", class: "xu-ch-s" }, monNgan(x.mon))));
  return h("div", { class: "chart xu-ch" }, svg, h("div", { class: "xu-legend" }, h("span", null, h("i", { style: "background:var(--c-main)" }), "Bạn đoán (T1)"), h("span", null, h("i", { class: "dash" }), "Điểm thật")));
}
/* Biểu đồ đường độ lệch theo thời gian: dương là đoán cao hơn điểm thật */
const MON_NGAN = { "Ngữ văn": "Văn", "Vật lí": "Lí", "Hoá học": "Hoá", "Hóa học": "Hoá", "Sinh học": "Sinh", "Lịch sử": "Sử", "Địa lí": "Địa", "Tiếng Anh": "Anh", "Tin học": "Tin", "Công nghệ": "CN" };
const monNgan = m => MON_NGAN[m] || (m || "").split(" ")[0];
function bieuDoLech(rows) {
  const list = rows.filter(x => x.b1 != null || x.b2 != null).slice(-20);
  if (!list.length) return h("p", { class: "empty", text: "Biểu đồ hiện khi bạn có điểm thật của ít nhất một bài." });
  const W = B.chartW(640, list.length * 44), H = 260, L = 40, R = 14, T = 16, Bt = 44;
  const mx = Math.max(2, ...list.map(x => Math.max(Math.abs(x.b1 || 0), Math.abs(x.b2 || 0)))), lim = Math.ceil(mx);
  const xx = i => list.length === 1 ? (L + W - R) / 2 : L + 18 + i * (W - L - R - 36) / (list.length - 1);
  const yy = v => T + (lim - v) * (H - T - Bt) / (2 * lim);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: `display:block;min-width:${Math.min(W, Math.max(360, list.length * 44))}px`, role: "img", "aria-label": "Độ lệch giữa điểm dự đoán và điểm thật qua từng bài" });
  svg.append(s("rect", { x: L, y: yy(NGUONG), width: W - L - R, height: yy(-NGUONG) - yy(NGUONG), fill: "color-mix(in srgb,var(--c-ok) 12%,transparent)" }));
  for (let v = -lim; v <= lim; v++) svg.append(s("line", { x1: L, x2: W - R, y1: yy(v), y2: yy(v), class: "gl", style: v === 0 ? "stroke:var(--muted);opacity:.55" : null }), s("text", { x: L - 8, y: yy(v) + 4, "text-anchor": "end" }, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v)));
  const path = (key, dash, col) => {
    const pts = list.map((x, i) => x[key] == null ? null : [xx(i), yy(x[key])]);
    let d = "", pen = false; pts.forEach(p => { if (!p) { pen = false; return; } d += (pen ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); pen = true; });
    if (d) svg.append(s("path", { d, fill: "none", stroke: col, "stroke-width": dash ? 2 : 2.5, "stroke-dasharray": dash ? "5 5" : null, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  };
  path("b2", true, "var(--muted)"); path("b1", false, "var(--c-main)");
  list.forEach((x, i) => {
    if (x.b2 != null) svg.append(s("circle", { cx: xx(i), cy: yy(x.b2), r: 4, fill: "var(--surface)", stroke: "var(--muted)", "stroke-width": 2 }));
    if (x.b1 != null) { const c = s("circle", { cx: xx(i), cy: yy(x.b1), r: 6, fill: `var(--c-${B.gapClass(x.b1)})`, stroke: "var(--surface)", "stroke-width": 2 }); c.append(s("title", null, (x.r.mon || "") + " " + ngayNgan(x.T) + ": T1 " + num(x.r.t1.diem) + ", thật " + num(x.th) + ", lệch " + signed(x.b1))); svg.append(c); }
    svg.append(s("text", { x: xx(i), y: H - 24, "text-anchor": "middle" }, ngayNgan(x.T)), s("text", { x: xx(i), y: H - 8, "text-anchor": "middle", class: "xu-ch-s" }, monNgan(x.r.mon)));
  });
  const legend = h("div", { class: "xu-legend" }, h("span", null, h("i", { style: "background:var(--c-main)" }), "T1 (trước giờ làm bài)"), h("span", null, h("i", { class: "dash" }), "T2 (sau khi làm xong)"), h("span", null, h("i", { class: "vung" }), "Vùng ±0,5: đoán sát"));
  return h("div", { class: "chart xu-ch" }, h("div", { class: "tbl" }, svg), legend);
}

/* ================= TRANG “DỰ ĐOÁN ĐIỂM” ================= */
const DD = { mo: {} };
function ddShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Dự đoán điểm", "Bạn nghĩ mình được mấy điểm?", "Đoán một lần trước giờ làm bài, một lần sau khi nộp. Đoán càng sát điểm thật càng nhiều xu, dù điểm cao hay thấp."));
  if (!gateCloud(w, "Đăng nhập để dự đoán điểm", "Dự đoán chỉ được tính khi giờ ghi nhận lấy từ máy chủ. Hãy đăng nhập bằng mã học sinh thầy cô đã phát.")) { w.append(h("p", { class: "hint", style: "margin-top:20px" }, "Bạn mới đến lần đầu? ", h("a", { href: "#cach-dung", text: "Xem cách dùng trong bốn bước ›" }))); return; }
  const body = h("div", { class: "stack" }, h("p", { class: "hint", text: "Đang tải lịch kiểm tra của lớp…" })); w.append(body);
  taiCuaToi().then(() => { if (S.view === "du-doan" && body.isConnected) ddDraw(body); }).catch(e => { console.error(e); body.replaceChildren(h("p", { class: "empty", text: "Chưa tải được dữ liệu. Hãy thử tải lại trang." })); });
}
function nhanMa(box) {
  const inp = h("input", { type: "text", maxlength: 20, placeholder: "Ví dụ K7M2QX", autocomplete: "off", value: DD.maNhap || "", oninput: () => { DD.maNhap = inp.value; } }), m = h("p", { class: "msg" });
  const f = h("form", { class: "card stack", novalidate: true }, h("h3", { text: "Nhập mã tham gia" }), h("p", { class: "hint", text: "Mã gồm 6 ký tự do thầy cô chủ nhiệm phát. Trang chỉ lưu mã, khối và mã lớp của bạn, không lưu họ tên. Mỗi mã chỉ gắn với một tài khoản." }), inp, h("button", { class: "btn sm", type: "submit", text: "Nhận mã", style: "align-self:flex-start" }), m);
  f.onsubmit = async e => {
    e.preventDefault(); const loi = await B.nhanMa(inp.value); if (loi) return msg(m, loi, "err");
    toast("Bạn đã nhận mã " + S.profile.ma + "."); await taiCuaToi(true); B.rerender();
  };
  box.append(f);
}
function ddDraw(body) {
  body.replaceChildren();
  if (!ME.ma) { nhanMa(body); return; }
  if (!/^L\d\d$/.test(ME.lop)) {
    body.append(h("div", { class: "card stack" }, h("h3", { text: "Mã " + ME.ma + " chưa gắn với lớp" }), h("p", { class: "hint", text: "Để dự đoán được, mã tham gia phải có khối và mã lớp (từ L01 đến L24). Hãy nhờ nhóm nghiên cứu cập nhật mã của bạn trong trang Quản trị, hoặc xin thầy cô chủ nhiệm một mã mới." })));
    return;
  }
  const kq = ME.kq || tinh(ME.recs, ME.doi, ME.lich), now = Date.now(), R = new Map(ME.recs.map(r => [r.baiId, r]));
  const done = kq.rows.filter(x => x.b1 != null), last4 = done.slice(-4);
  const tiles = h("div", { class: "tiles4" },
    tile("Xu dùng được", String(kq.soDu), "đổi tài nguyên học tập"),
    tile("Xu chờ đối chiếu", String(kq.cho), "tự ghi sau 7 ngày nếu không bị rút mẫu"),
    tile("Độ lệch 4 bài gần nhất", last4.length ? num(mean(last4.map(x => x.d1))) : "–", "điểm, tính trung bình"),
    tile("Số lần đoán cao", done.length ? done.filter(x => x.b1 > NGUONG).length + "/" + done.length : "–", "T1 cao hơn điểm thật quá 0,5"));
  const viec = h("div", { class: "stack" }), ben = h("div", { class: "stack ben" }); body.append(h("div", { class: "ban-lam" }, viec, ben));
  ben.append(tiles, h("p", { class: "hint", text: "Lớp " + ME.lop + (ME.khoi ? " · khối " + ME.khoi : "") + " · mã " + ME.ma }));
  const last3 = done.slice(-3);
  if (last3.length === 3 && last3.every(x => x.b1 > NGUONG)) ben.prepend(h("div", { class: "card xu-nudge" }, h("h3", { text: "Ba bài gần nhất bạn đều đoán cao hơn điểm thật" }),
    h("p", { text: "Trung bình bạn đoán cao hơn " + num(mean(last3.map(x => x.b1))) + " điểm. Lần tới, trước khi chốt T1, hãy tự làm lại một câu khó trong đề cũ mà không xem lời giải, rồi trừ bớt 0,5 đến 1 điểm so với cảm giác đầu tiên. Đó không phải là nghĩ xấu về mình, mà là bù cho xu hướng mà số liệu của chính bạn đang cho thấy." })));
  /* Sắp kiểm tra */
  const sap = ME.lich.filter(l => ms(l.batDau) > now).sort((a, b) => ms(a.batDau) - ms(b.batDau));
  const c1 = h("div", { class: "card stack" }, h("div", { class: "card-head", style: "margin:0" }, h("h3", { text: "Sắp kiểm tra · dự đoán T1" }), h("span", { class: "hint", text: sap.length + " bài" })));
  if (!sap.length) c1.append(h("p", { class: "hint", text: "Lớp bạn chưa có bài kiểm tra nào sắp tới trong lịch. Khi thầy cô hoặc cán sự lập lịch, bài sẽ hiện ở đây." }));
  for (const l of sap.slice(0, 12)) c1.append(baiSap(l, R.get(l.id)));
  viec.append(c1);

  /* Đã làm, chờ điểm */
  const choDiem = ME.lich.filter(l => ms(l.batDau) <= now && !(R.get(l.id) && R.get(l.id).thuc) && now - ms(l.batDau) < 45 * 864e5).sort((a, b) => ms(b.batDau) - ms(a.batDau));
  if (choDiem.length) {
    const c2 = h("div", { class: "card stack" }, h("div", { class: "card-head", style: "margin:0" }, h("h3", { text: "Đã làm xong · ước lượng T2 và nhập điểm thật" }), h("span", { class: "hint", text: choDiem.length + " bài" })));
    for (const l of choDiem) c2.append(baiDaLam(l, R.get(l.id)));
    viec.append(c2);
  }

  /* Biểu đồ và kết quả */
  body.append(h("div", { class: "card stack" }, h("h3", { text: "Độ lệch qua từng bài" }), h("p", { class: "hint", text: "Điểm trên đường 0 là đoán cao hơn điểm thật, dưới đường 0 là đoán thấp hơn. Dải màu nhạt là vùng ±0,5 điểm, được coi như đoán đúng." }), bieuDoLech(kq.rows)));
  body.append(theLenXuong(kq.rows));
  const coDiem = kq.rows.filter(x => x.th != null).reverse();
  const c3 = h("div", { class: "card stack" }, h("div", { class: "card-head", style: "margin:0" }, h("h3", { text: "Soi sau · kết quả từng bài" }), h("a", { href: "#vi-xu", text: "Xem ví xu ›" })));
  if (!coDiem.length) c3.append(h("p", { class: "hint", text: "Chưa có bài nào có điểm thật." }));
  for (const x of coDiem.slice(0, 30)) c3.append(baiKetQua(x));
  body.append(c3);
}
function baiSap(l, r) {
  const T = ms(l.batDau), row = h("div", { class: "xu-bai" });
  row.append(h("div", { class: "who" }, h("b", { text: l.mon }), h("span", { class: "meta", text: [l.hinhThuc, ngayGio(T), conLai(T)].filter(Boolean).join(" · ") })));
  if (r && r.t1) { row.append(h("div", { class: "xu-khoa" }, icon("shield"), h("span", { text: "Đã khoá T1: " + num(r.t1.diem) + " điểm · " + TUTIN[r.t1.chacChan].toLowerCase() + " · lúc " + ngayGio(ms(r.t1.at)) }))); return row; }
  const open = !!DD.mo[l.id];
  const btn = h("button", { class: open ? "btn-soft sm" : "btn sm", type: "button", text: open ? "Đóng" : "Dự đoán T1", onclick: () => { DD.mo[l.id] = !open; B.rerender(); } });
  row.append(h("div", { class: "act" }, open ? null : nutQuet(l), btn));
  if (open) row.append(formT1(l));
  return row;
}
/* Nút mở máy quét cho đúng bài này; chỉ hiện khi máy chủ đã có quy tắc cho sổ giấy */
const nutQuet = l => X.quetMo && X.quetMo() ? h("button", { class: "btn-soft sm", type: "button", text: "Quét từ sổ", onclick: () => X.moQuet(l.id) }) : null;
function formT1(l) {
  const diem = scoreInput("Điểm dự đoán bài " + l.mon), m = h("p", { class: "msg" });
  const cc = h("div", { class: "seg filters xu-cc", role: "radiogroup", "aria-label": "Mức chắc chắn" });
  for (let i = 1; i <= 5; i++) cc.append(h("label", { title: TUTIN[i] }, h("input", { type: "radio", name: "cc-" + l.id, value: i, checked: i === 3 ? true : null }), h("span", { text: String(i) })));
  const ccLab = h("span", { class: "hint", text: "3 · " + TUTIN[3] });
  cc.addEventListener("change", e => { ccLab.textContent = e.target.value + " · " + TUTIN[e.target.value]; });
  const ly = h("input", { type: "text", maxlength: 300, placeholder: "Ví dụ: mình làm chắc phần hình, còn sợ câu xác suất" });
  const tt = h("input", { type: "range", min: 0, max: 100, step: 10, value: 30 }), ttLab = h("span", { class: "hint", text: "30% · " + B.ttntLabel(30) });
  tt.addEventListener("input", () => { ttLab.textContent = tt.value + "% · " + B.ttntLabel(+tt.value); });
  const go = h("button", { class: "btn sm", type: "submit", text: "Khoá dự đoán T1" });
  const f = h("form", { class: "xu-form", novalidate: true },
    h("label", null, "Điểm bạn dự đoán (thang 10, bước 0,25)", diem),
    h("div", { class: "lbl" }, h("span", { text: "Bạn chắc chắn đến đâu?" }), cc, ccLab),
    h("label", null, "Một câu lý do", ly),
    h("div", { class: "lbl" }, h("span", { text: "Khi ôn bài này, bạn đã dựa vào trí tuệ nhân tạo bao nhiêu?" }), tt, ttLab, h("span", { class: "hint", text: "Tính phần bài có công cụ trợ giúp. Rồi tự hỏi thêm: mình nhờ nó chép lời giải, hay chỉ để nó hỏi ngược lại mình?" })),
    h("p", { class: "hint", text: "Sau khi khoá, bạn không sửa được nữa. Máy chủ từ chối mọi dự đoán T1 gửi đến sau giờ bắt đầu." }), go, m);
  f.onsubmit = async e => {
    e.preventDefault();
    const d = docDiem(diem.value); if (d == null) return msg(m, "Nhập điểm từ 0 đến 10, theo bước 0,25 (ví dụ 7,25 hoặc 8,5).", "err");
    if (!ly.value.trim()) return msg(m, "Viết một câu lý do ngắn cho dự đoán của bạn.", "err");
    if (ms(l.batDau) <= Date.now()) return msg(m, "Đã đến giờ làm bài nên không dự đoán T1 được nữa.", "err");
    go.disabled = true;
    const fb = F(), chac = +((f.querySelector('input[type=radio]:checked') || { value: 3 }).value);
    try {
      await fb.setDoc(fb.doc(fb.db, "duDoan", l.id + "_" + S.uid), { baiId: l.id, uid: S.uid, ma: ME.ma, lop: l.lop, khoi: l.khoi, mon: l.mon, batDau: l.batDau, t1: { diem: d, chacChan: chac, lyDo: ly.value.trim().slice(0, 300), ttnt: +tt.value, at: fb.serverTimestamp() } });
      DD.mo[l.id] = false; toast("Đã khoá dự đoán T1: " + num(d) + " điểm."); await taiCuaToi(true); B.rerender();
    } catch (er) { go.disabled = false; msg(m, loi(er) === "Máy chủ từ chối" ? "Máy chủ từ chối: có thể đã quá giờ bắt đầu theo đồng hồ máy chủ, hoặc bạn đã dự đoán bài này rồi." : "Chưa gửi được vì mất kết nối. Hãy thử lại.", "err"); }
  };
  return f;
}
function baiDaLam(l, r) {
  const T = ms(l.batDau), now = Date.now(), row = h("div", { class: "xu-bai" });
  const t2Mo = now < T + KHOA_T2 && l.traBai !== true;
  row.append(h("div", { class: "who" }, h("b", { text: l.mon }), h("span", { class: "meta", text: [l.hinhThuc, ngayGio(T), l.traBai ? "lớp đã được trả bài" : t2Mo ? "T2 khoá " + conLai(T + KHOA_T2).replace("còn ", "sau ") : "T2 đã khoá"].filter(Boolean).join(" · ") })));
  const info = h("div", { class: "xu-khoa" });
  if (r && r.t1) info.append(h("span", { text: "T1: " + num(r.t1.diem) }));
  if (r && r.t2) info.append(h("span", { text: "T2: " + num(r.t2.diem) }));
  if (!r && !t2Mo) { row.append(h("p", { class: "hint", text: "Bạn đã bỏ lỡ cả T1 và T2 của bài này, nên bài không tính xu. Bài vẫn được tính vào số bài đã lập lịch khi xét thưởng tiến bộ." })); return row; }
  if (info.childNodes.length) row.append(info);
  if (r || t2Mo) { const n = nutQuet(l); if (n) row.append(h("div", { class: "act" }, n)); }
  const fb = F(), ref = fb.doc(fb.db, "duDoan", l.id + "_" + S.uid);
  if (t2Mo && !(r && r.t2)) {
    const cau = cauCua(l), tc = cau ? oTungCau(cau, "Ước lượng T2 bài " + l.mon) : null;
    const inp = scoreInput("Ước lượng T2 bài " + l.mon), m = h("p", { class: "msg" }), go = h("button", { class: "btn sm", type: "submit", text: "Khoá T2" });
    const f = h("form", { class: "xu-inline", novalidate: true }, tc ? h("div", { class: "lbl full" }, h("span", { text: "Làm xong rồi, bạn nghĩ mỗi câu mình được bao nhiêu?" }), tc.el) : h("label", null, "Làm xong rồi, bạn nghĩ mình được bao nhiêu?", inp), go, m);
    f.onsubmit = async e => {
      e.preventDefault(); const c2 = tc ? tc.doc() : null, d = tc ? c2 && c2.diem : docDiem(inp.value); if (d == null) return msg(m, tc ? LOI_CAU : "Điểm từ 0 đến 10, bước 0,25.", "err");
      go.disabled = true;
      const t2 = c2 ? { diem: d, cau: c2.cau, at: fb.serverTimestamp() } : { diem: d, at: fb.serverTimestamp() };
      try {
        if (r) await fb.updateDoc(ref, { t2 });
        else await fb.setDoc(ref, { baiId: l.id, uid: S.uid, ma: ME.ma, lop: l.lop, khoi: l.khoi, mon: l.mon, batDau: l.batDau, t2 });
        toast("Đã khoá ước lượng T2."); await taiCuaToi(true); B.rerender();
      } catch (er) { go.disabled = false; msg(m, loi(er) === "Máy chủ từ chối" ? "Máy chủ từ chối: T2 đã khoá (lớp đã được trả bài hoặc đã quá 48 giờ)." : "Chưa gửi được vì mất kết nối.", "err"); }
    };
    row.append(f);
  }
  if (r) {
    const cau = cauCua(l), tc = cau ? oTungCau(cau, "Điểm thật bài " + l.mon) : null;
    const inp = scoreInput("Điểm thật bài " + l.mon), m = h("p", { class: "msg" });
    const save = async () => {
      const c2 = tc ? tc.doc() : null, d = tc ? c2 && c2.diem : docDiem(inp.value); if (d == null) return msg(m, tc ? LOI_CAU : "Điểm thật từ 0 đến 10, bước 0,25.", "err");
      try {
        await fb.updateDoc(ref, { thuc: c2 ? { diem: d, cau: c2.cau, at: fb.serverTimestamp() } : { diem: d, at: fb.serverTimestamp() } });
        await taiCuaToi(true);
        const x = ME.kq.rows.find(y => y.r.baiId === l.id);
        toast(x ? "Đã lưu điểm thật. Bài này cho " + x.xu + " xu, đang chờ đối chiếu." + (x.b1 != null ? " " + B.reflect({ duDoan: r.t1.diem, thucTe: d }) : "") : "Đã lưu điểm thật.", 8000);
        B.rerender();
      } catch (er) { msg(m, loi(er) === "Máy chủ từ chối" ? "Máy chủ từ chối: điểm thật chỉ nhập được một lần, sau giờ làm bài." : "Chưa lưu được vì mất kết nối.", "err"); }
    };
    row.append(h("div", { class: "xu-inline" }, tc ? h("div", { class: "lbl full" }, h("span", { text: "Điểm thật từng câu (khi đã nhận lại bài)" }), tc.el) : h("label", null, "Điểm thật (khi đã nhận lại bài)", inp), armed("Lưu điểm thật", "Lưu điểm thật bài " + l.mon, save, "btn-soft sm"), m),
      h("p", { class: "hint", text: "Điểm thật chỉ nhập được một lần. Khoảng 1/5 số bản ghi được thầy cô chủ nhiệm đối chiếu với sổ điểm; khai sai thì cả tháng đó không có xu, kể cả những bài đã đoán đúng." }));
  }
  return row;
}
function baiKetQua(x) {
  const r = x.r, row = h("div", { class: "xu-bai" });
  row.append(h("div", { class: "who" }, h("b", { text: r.mon }), h("span", { class: "meta", text: ngayGio(x.T) })),
    h("div", { class: "nums" }, x.b1 != null ? h("span", { class: "p", text: "T1 " + num(r.t1.diem) + " → " + num(x.th) }) : null, x.b1 != null ? h("span", { class: "gap " + B.gapClass(x.b1), title: B.gapWord(x.b1), text: signed(x.b1) }) : h("span", { class: "p", text: "Không có T1 · thật " + num(x.th) })));
  const ln = [];
  if (x.d1 != null) ln.push("T1 lệch " + num(x.d1) + " → " + x.x1 + " xu");
  if (x.d2 != null) ln.push("T2 " + num(r.t2.diem) + ", lệch " + num(x.d2) + " → " + x.x2 + " xu");
  if (x.d1 != null && x.d2 != null) ln.push(x.d2 < x.d1 ? "làm bài xong bạn đã tự điều chỉnh sát hơn " + num(x.d1 - x.d2) + " điểm" : x.d2 > x.d1 ? "sau khi làm bài bạn lại đoán xa hơn" : "T1 và T2 lệch như nhau");
  row.append(h("div", { class: "xu-sub" }, h("span", { text: ln.join(" · ") || "Không có dự đoán nào" }), h("b", { text: (x.biPhat || x.tt === "khongKhop" ? 0 : x.xu) + " xu" }), ttChip(x)));
  if (r.t1 && r.t1.lyDo) row.append(h("p", { class: "hint", text: "Lý do lúc dự đoán: “" + r.t1.lyDo + "”" }));
  const tcau = bangTungCau(ME.lich.find(l => l.id === r.baiId), r); if (tcau) row.append(tcau);
  const inp = h("input", { type: "text", maxlength: 300, placeholder: "Lần sau mình sẽ…", value: r.soiSau || "" }), m = h("p", { class: "msg" });
  const f = h("form", { class: "xu-inline", novalidate: true }, inp, h("button", { class: "btn-soft sm", type: "submit", text: r.soiSau ? "Sửa" : "Lưu" }), m);
  f.onsubmit = async e => {
    e.preventDefault(); const v = inp.value.trim(); if (!v) return msg(m, "Viết một dòng ngắn nhé.", "err");
    const fb = F();
    try { await fb.updateDoc(fb.doc(fb.db, "duDoan", r.id), { soiSau: v.slice(0, 300) }); r.soiSau = v; msg(m, "Đã lưu.", "ok"); } catch (er) { msg(m, "Chưa lưu được.", "err"); }
  };
  row.append(f);
  return row;
}
B.view("du-doan", { show: ddShow });

/* ================= TRANG “VÍ XU” ================= */
function bangXu() {
  const c = X.cfg(), ds = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
  if (c.chan > 2) ds.push(2.5, 3);
  const tb = h("table", null, h("thead", null, h("tr", null, h("th", { text: "Độ lệch d" }), ...ds.map((d, i) => h("th", { class: "num", text: (i === ds.length - 1 ? "từ " : "") + num(d) })))),
    h("tbody", null, h("tr", null, h("td", { text: "Xu T1" }), ...ds.map(d => h("td", { class: "num", text: String(xuOf(d, c.t1, c.chan)) }))), h("tr", null, h("td", { text: "Xu T2" }), ...ds.map(d => h("td", { class: "num", text: String(xuOf(d, c.t2, c.chan)) })))));
  return h("div", { class: "tbl" }, tb);
}
function cachTinh() {
  const nhac = [
    ["Đoán đúng sức mình", "Hãy ghi mức điểm bạn thật sự tin, không đoán cao cho vui, cũng không đoán thấp cho chắc."],
    ["Trung thực với điểm thật", "Thầy cô sẽ đối chiếu ngẫu nhiên với sổ điểm. Khai sai thì cả tháng đó không có xu, kể cả những bài đã đoán đúng."],
    ["Xu để học tốt hơn", "Xu đổi được thành tài liệu và buổi hỏi đáp, không phải để khoe."],
    ["Điểm thấp vẫn có xu", "Biết rõ mình đang ở đâu mới là điều quan trọng."]
  ];
  return h("div", { class: "card stack" }, h("h3", { text: "Lời nhắc nhỏ" }),
    h("ul", { class: "xu-nhac" }, ...nhac.map(([t, d]) => h("li", null, h("b", { text: t }), h("span", { text: d })))));
}
function viShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Ví xu", "Biết mình, rồi học tiếp.", "Bạn đoán điểm càng sát với điểm thật thì càng có nhiều xu. Dùng xu để đổi lấy những thứ giúp bạn học tốt hơn."));
  if (S.mode !== "cloud" || !S.user) { w.append(h("div", { class: "two" }, h("div", { class: "stack" }, B.gate("Đăng nhập để có ví xu", "Ví xu gắn với tài khoản và mã tham gia của bạn.")), h("div", { class: "stack" }, cachTinh()))); return; }
  const body = h("div", null, h("p", { class: "hint", text: "Đang tính ví xu…" })); w.append(body);
  taiCuaToi().then(() => { if (S.view === "vi-xu" && body.isConnected) viDraw(body); });
}
function viDraw(body) {
  const kq = ME.kq || tinh(ME.recs, ME.doi, ME.lich);
  body.replaceChildren();
  body.append(h("div", { class: "card vi-the" }, h("div", { class: "wallet-hero" }, h("span", { class: "coin" }, B.icon("coin")), h("div", null, h("div", { class: "v", text: String(kq.soDu) }), h("span", { class: "hint", text: "xu dùng được" }))),
    kq.cho ? h("p", { class: "hint", style: "margin-top:10px", text: "Còn " + kq.cho + " xu đang chờ thầy cô xác nhận." }) : null));
  body.append(doiThuongCard(kq));
  const left = h("div", { class: "stack" }), right = h("div", { class: "stack" });
  body.append(h("div", { class: "two" }, left, right));
  left.append(cachTinh());
  /* Sổ xu */
  const so = h("div", { class: "card stack" }, h("h3", { text: "Sổ xu" }));
  const items = [];
  for (const x of kq.rows) if (x.th != null) items.push([x.T, x.r.mon + " · " + ngayNgan(x.T), (x.biPhat || x.tt === "khongKhop" ? 0 : x.xu), ttChip(x)]);
  for (const t of kq.thuong) items.push([Date.parse(congThang(t.m, 1) + "-01T00:00:00+07:00"), "Thưởng tiến bộ " + tenThang(t.m), t.xu, h("span", { class: "chip " + (t.ok ? "ok" : ""), text: t.ok ? "Đã cộng" : "Chưa đạt" })]);
  for (const d of ME.doi) items.push([ms(d.at), "Đổi: " + d.ten, -(d.trangThai === "tuChoi" ? 0 : d.gia), h("span", { class: "chip " + (d.trangThai === "daTrao" ? "ok" : d.trangThai === "tuChoi" ? "bad" : "warn"), text: d.trangThai === "daTrao" ? "Đã trao" : d.trangThai === "tuChoi" ? "Bị từ chối, đã hoàn xu" : "Chờ trao" })]);
  items.sort((a, b) => b[0] - a[0]);
  const ul = h("ul", { class: "hist" });
  if (!items.length) ul.append(h("li", null, h("span", { class: "hint", text: "Chưa có giao dịch nào. Hãy dự đoán bài kiểm tra đầu tiên ở mục Dự đoán điểm." })));
  for (const [, t, n, chip] of items.slice(0, 60)) ul.append(h("li", null, h("span", { text: t }), h("span", { class: "xu-ln" }, chip, h("b", { class: n > 0 ? "plus" : n < 0 ? "minus" : "", text: (n > 0 ? "+" : "") + n + " xu" }))));
  so.append(ul);
  right.append(so);
}
function doiThuongCard(kq) {
  const cat = X.catalog(), box = h("div", { class: "card stack" }, h("div", { class: "card-head", style: "margin:0" }, h("h3", { text: "Đổi thưởng" }), h("a", { href: "#van-hoc", text: "Tư liệu Văn học ›" })));
  box.append(h("p", { class: "hint", text: "Phần thưởng đều là tài nguyên cho việc học." }));
  const list = cat || PT_GOI_Y;
  if (!cat) box.append(h("p", { class: "demo-note", text: "Phần thưởng và mức xu sẽ được cập nhật sau." }));
  const grid = h("div", { class: "xu-shop" });
  for (const [k, p] of Object.entries(list).sort((a, b) => a[1].gia - b[1].gia)) {
    const du = kq.soDu >= p.gia, m = h("p", { class: "msg" });
    const act = !cat ? h("span", { class: "chip", text: "Chưa mở đổi" }) : du ? armed("Đổi " + p.gia + " xu", "Đổi " + p.ten, () => doi(k, p, m), "btn sm") : h("span", { class: "chip", text: "Cần thêm " + (p.gia - kq.soDu) + " xu" });
    grid.append(h("div", { class: "item lift" }, h("span", { class: "gia", text: p.gia + " xu" }), h("b", { text: p.ten }), p.moTa ? h("p", { class: "hint", text: p.moTa }) : null, h("span", { class: "hint", text: p.tuDong ? "Nhận ngay sau khi đổi" : "Nhóm nghiên cứu duyệt và liên hệ trao" }), act, m));
  }
  box.append(grid);
  const cho = ME.doi.filter(d => d.trangThai === "cho");
  if (cho.length) box.append(h("h3", { style: "font-size:17px", text: "Đang chờ trao" }), h("ul", { class: "hist" }, ...cho.map(d => h("li", null, h("span", { text: d.ten + " · " + d.gia + " xu" }), armed("Huỷ", "Huỷ đổi " + d.ten, async () => { const f = F(); try { await f.deleteDoc(f.doc(f.db, "doiThuong", d.id)); toast("Đã huỷ và hoàn xu."); await taiCuaToi(true); B.rerender(); } catch (e) { toast("Chưa huỷ được."); } })))));
  return box;
}
/* Chống tiêu trùng khi mở nhiều cửa sổ: mỗi lần đổi mang số thứ tự liền sau lần trước (uid_1, uid_2…).
   Hai cửa sổ cùng đổi sẽ cùng ghi vào một số; máy chủ chỉ nhận lần đầu, lần sau bị từ chối và phải tính lại số dư. */
const soThu = (id, uid) => { const x = id.startsWith(uid + "_") ? +id.slice(uid.length + 1) : 0; return Number.isInteger(x) ? x : 0; };
async function doi(k, p, m) {
  if (!ME.ma) return msg(m, "Bạn cần mã tham gia để đổi thưởng.", "err");
  const f = F(), uid = S.uid;
  msg(m, "Đang kiểm tra số dư…");
  let ds; try { ds = await Promise.all([q1("duDoan", "uid", uid), q1("doiThuong", "uid", uid)]); } catch (e) { return msg(m, "Chưa đổi được vì mất kết nối.", "err"); }
  const kq = tinh(ds[0], ds[1], ME.lich);
  if (kq.soDu < p.gia) { await taiCuaToi(true); toast("Số xu vừa thay đổi nên bạn chưa đủ để đổi. Bạn đang có " + kq.soDu + " xu.", 7000); B.rerender(); return; }
  const n = Math.max(0, ...ds[1].map(d => soThu(d.id, uid))) + 1;
  try {
    await f.setDoc(f.doc(f.db, "doiThuong", uid + "_" + n), { uid: S.uid, ma: ME.ma, pt: k, ten: p.ten, gia: p.gia, trangThai: p.tuDong ? "daTrao" : "cho", at: f.serverTimestamp() });
    await taiCuaToi(true);
    toast(p.tuDong ? (p.moTuLieu ? "Đổi thành công. Mở phần Văn học để nhận " + p.moTuLieu + " tư liệu." : "Đổi thành công.") : "Đã gửi yêu cầu. Nhóm nghiên cứu sẽ liên hệ để trao phần thưởng.", 7000);
    B.rerender();
  } catch (e) {
    if (loi(e) !== "Máy chủ từ chối") return msg(m, "Chưa đổi được vì mất kết nối.", "err");
    await taiCuaToi(true); toast("Chưa đổi được: bạn vừa đổi ở một cửa sổ khác, hoặc danh mục vừa thay đổi. Số xu đã được cập nhật lại.", 8000); B.rerender();
  }
}
B.view("vi-xu", { show: viShow });

/* ================= LỊCH KIỂM TRA (giáo viên, cán sự, quản trị) ================= */
const LK = { lop: "" };
const lopCuaToi = () => S.isAdmin ? LOPS : (S.vaiTro ? S.vaiTro.lop : []);
function khongQuyen(w, text) { w.append(h("div", { class: "card stack" }, h("h3", { text: "Bạn chưa có quyền dùng trang này" }), h("p", { class: "hint", text }))); if (!S.user) w.append(B.gate("Đăng nhập", "Đăng nhập bằng tài khoản Google đã được nhóm nghiên cứu cấp vai trò.")); }
function lkShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Lịch kiểm tra", "Lập lịch trước, khoá dự đoán đúng giờ.", "Học sinh chỉ dự đoán được bài có trong lịch. T1 khoá đúng giờ bắt đầu, T2 khoá khi trả bài hoặc sau 48 giờ."));
  const lops = lopCuaToi();
  if (S.mode !== "cloud" || !lops.length) return khongQuyen(w, "Trang này dành cho giáo viên bộ môn, giáo viên chủ nhiệm và cán sự học tập đã được nhóm nghiên cứu cấp vai trò.");
  if (!lops.includes(LK.lop)) LK.lop = lops[0];
  const f = F(), m = h("p", { class: "msg" });
  const selLop = h("select", { "aria-label": "Lớp" }, ...lops.map(l => h("option", { value: l, text: l, selected: l === LK.lop ? true : null })));
  const selKhoi = h("select", null, ...KHOI.map(k => h("option", { value: k, text: "Khối " + k })));
  const selMon = h("select", null, ...(B.MON || ["Toán"]).map(x => h("option", { value: x, text: x })));
  const dl = h("datalist", { id: "dlHinhThuc" }, ...HINH_THUC.map(x => h("option", { value: x })));
  const ht = h("input", { type: "text", maxlength: 60, list: "dlHinhThuc", value: HINH_THUC[0] });
  const ng = h("input", { type: "date", value: ngayVN(Date.now()) }), gio = h("input", { type: "time", value: "07:00" });
  const oCau = h("input", { type: "text", maxlength: 80, placeholder: "Ví dụ 1; 1; 2; 3; 3", autocomplete: "off" });
  const go = h("button", { class: "btn sm", type: "submit", text: "Thêm vào lịch" });
  const form = h("form", { class: "card stack", novalidate: true }, h("h3", { text: "Lập lịch một bài kiểm tra" }),
    h("div", { class: "row3" }, h("label", null, "Lớp", selLop), h("label", null, "Khối", selKhoi), h("label", null, "Môn", selMon)),
    h("label", null, "Hình thức", ht, dl), h("div", { class: "row3" }, h("label", null, "Ngày", ng), h("label", null, "Giờ bắt đầu (giờ Việt Nam)", gio)),
    h("label", null, "Điểm tối đa từng câu (không bắt buộc)", oCau), h("p", { class: "hint", text: "Điền phần này nếu bạn sẽ trả điểm từng câu. Học sinh khi đó ước lượng T2 theo từng câu, rồi thấy ước lượng của mình đặt cạnh điểm thật và tiêu chí chấm." }), go, m);
  selLop.onchange = () => { LK.lop = selLop.value; draw(); };
  form.onsubmit = async e => {
    e.preventDefault();
    const t = docGioVN(ng.value, gio.value || "07:00");
    if (!ng.value || isNaN(t)) return msg(m, "Chọn ngày và giờ bắt đầu.", "err");
    if (t.getTime() < Date.now() + 5 * 60e3) return msg(m, "Giờ bắt đầu phải sau thời điểm hiện tại ít nhất 5 phút, để học sinh kịp dự đoán.", "err");
    const cau = docCau(oCau.value); if (typeof cau === "string") return msg(m, cau, "err");
    go.disabled = true;
    try {
      await f.addDoc(f.collection(f.db, "lich"), Object.assign(cau ? { cau } : {}, { lop: selLop.value, khoi: +selKhoi.value, mon: selMon.value, hinhThuc: ht.value.trim().slice(0, 60), batDau: f.Timestamp.fromDate(t), taoBoi: S.uid, at: f.serverTimestamp(), traBai: false }));
      msg(m, "Đã thêm " + selMon.value + " lớp " + selLop.value + " vào lịch.", "ok"); LK.lop = selLop.value; draw();
    } catch (er) { msg(m, loi(er) === "Máy chủ từ chối" ? "Máy chủ từ chối: bạn chỉ lập lịch được cho lớp mình phụ trách, và giờ bắt đầu phải ở tương lai." + (cau ? " Nếu hai điều này đều đúng, quản trị viên cần dán lại quy tắc bảo mật bản 2.5 để dùng điểm từng câu." : "") : "Chưa lưu được vì mất kết nối.", "err"); }
    go.disabled = false;
  };
  const list = h("div", { class: "card stack" });
  w.append(h("div", { class: "two" }, h("div", { class: "stack" }, form), h("div", { class: "stack" }, list)));
  async function draw() {
    list.replaceChildren(h("h3", { text: "Lịch của lớp " + LK.lop }), h("p", { class: "hint", text: "Đang tải…" }));
    let ds = [];
    try { ds = await q1("lich", "lop", LK.lop); } catch (e) { list.lastChild.textContent = "Chưa tải được lịch."; return; }
    ds.sort((a, b) => ms(b.batDau) - ms(a.batDau));
    list.lastChild.remove();
    if (!ds.length) list.append(h("p", { class: "hint", text: "Lớp này chưa có bài nào trong lịch." }));
    const now = Date.now();
    for (const l of ds.slice(0, 60)) {
      const T = ms(l.batDau), sap = T > now, row = h("div", { class: "xu-bai" });
      row.append(h("div", { class: "who" }, h("b", { text: l.mon + (l.hinhThuc ? " · " + l.hinhThuc : "") }), h("span", { class: "meta", text: "Khối " + l.khoi + " · " + ngayGio(T) + (sap ? " · " + conLai(T) : "") + (cauCua(l) ? " · " + l.cau.length + " câu (" + l.cau.map(v => num(v)).join("; ") + ")" : "") })));
      const act = h("div", { class: "act" });
      if (sap) {
        act.append(h("button", { class: "btn-link", type: "button", text: "Sửa", onclick: () => suaLich(l, draw) }),
          armed("Xoá", "Xoá bài " + l.mon, async () => { try { await f.deleteDoc(f.doc(f.db, "lich", l.id)); toast("Đã xoá khỏi lịch."); draw(); } catch (e) { toast("Chưa xoá được."); } }));
      } else if (l.traBai) act.append(cauCua(l) ? h("button", { class: "btn-soft sm", type: "button", text: l.tieuChi ? "Sửa tiêu chí" : "Thêm tiêu chí", onclick: () => suaTieuChi(l, draw) }) : "", h("span", { class: "chip ok", text: "Đã trả bài " + (l.traBaiAt ? ngayGio(ms(l.traBaiAt)) : "") }));
      else act.append(h("span", { class: "chip warn", text: now < T + KHOA_T2 ? "T2 đang mở" : "T2 đã khoá" }), armed("Đánh dấu đã trả bài", "Đánh dấu đã trả bài " + l.mon, async () => { try { await f.updateDoc(f.doc(f.db, "lich", l.id), { traBai: true, traBaiAt: f.serverTimestamp() }); toast("Đã khoá T2 của bài này."); draw(); } catch (e) { toast("Chưa lưu được."); } }, "btn-soft sm"));
      row.append(act); list.append(row);
    }
  }
  draw();
}
function suaTieuChi(l, after) {
  const f = F(), cau = cauCua(l), cu = Array.isArray(l.tieuChi) ? l.tieuChi : [], m = h("p", { class: "msg" });
  const ins = cau.map((mx, i) => h("textarea", { rows: 2, maxlength: 300, placeholder: "Ví dụ: đủ hai ý, mỗi ý " + num(mx / 2) + " điểm", text: cu[i] || "" }));
  const form = h("form", { class: "stack", novalidate: true }, h("p", { class: "hint", text: "Tiêu chí hiện cho học sinh của lớp ngay cạnh điểm từng câu. Không ghi tên học sinh vào đây. Nếu lớp khác sắp làm cùng đề, hãy đợi lớp đó làm xong rồi mới thêm." }), ...cau.map((mx, i) => h("label", null, "Câu " + (i + 1) + " (tối đa " + num(mx) + ")", ins[i])), h("button", { class: "btn sm", type: "submit", text: "Lưu tiêu chí" }), m);
  form.onsubmit = async e => {
    e.preventDefault();
    try { await f.updateDoc(f.doc(f.db, "lich", l.id), { tieuChi: ins.map(x => x.value.trim().slice(0, 300)) }); md.close(); toast("Đã lưu tiêu chí chấm."); after(); }
    catch (er) { msg(m, "Chưa lưu được: " + loi(er) + ".", "err"); }
  };
  const md = B.modal("Tiêu chí chấm · " + l.mon, form);
}
function suaLich(l, after) {
  const f = F(), T0 = ms(l.batDau), m = h("p", { class: "msg" });
  const ng = h("input", { type: "date", value: ngayVN(T0) }), gio = h("input", { type: "time", value: gioVN(T0) });
  const mon = h("select", null, ...(B.MON || []).map(x => h("option", { value: x, text: x, selected: x === l.mon ? true : null })));
  const ht = h("input", { type: "text", maxlength: 60, value: l.hinhThuc || "", list: "dlHinhThuc" });
  const form = h("form", { class: "stack", novalidate: true }, h("label", null, "Môn", mon), h("label", null, "Hình thức", ht), h("div", { class: "row3" }, h("label", null, "Ngày", ng), h("label", null, "Giờ (giờ Việt Nam)", gio)), h("button", { class: "btn sm", type: "submit", text: "Lưu" }), m);
  form.onsubmit = async e => {
    e.preventDefault(); const t = docGioVN(ng.value, gio.value);
    if (isNaN(t) || t.getTime() < Date.now() + 5 * 60e3) return msg(m, "Giờ mới phải ở tương lai (ít nhất 5 phút nữa).", "err");
    try { await f.updateDoc(f.doc(f.db, "lich", l.id), { batDau: f.Timestamp.fromDate(t), mon: mon.value, hinhThuc: ht.value.trim().slice(0, 60) }); md.close(); toast("Đã cập nhật lịch."); after(); }
    catch (er) { msg(m, "Chưa lưu được. Bài đã bắt đầu thì không sửa được nữa.", "err"); }
  };
  const md = B.modal("Sửa lịch " + l.mon, form);
}
B.view("lich-kiem-tra", { show: lkShow });

/* ================= ĐỐI CHIẾU ĐIỂM (giáo viên chủ nhiệm, quản trị) ================= */
const DC = { lop: "", tab: "dc" };
/* Bản ghi thuộc diện đối chiếu bắt buộc, tính theo từng học sinh */
function batBuocCuaLop(recs) {
  const by = new Map(); for (const r of recs) { if (!by.has(r.uid)) by.set(r.uid, []); by.get(r.uid).push(r); }
  const out = new Map();
  for (const list of by.values()) for (const x of tinh(list, [], []).rows) if (x.batBuoc) out.set(x.r.id, x.batBuoc);
  return out;
}
function dcShow(root) {
  const w = h("div", { class: "in" }); root.replaceChildren(h("section", { class: "band" }, w));
  w.append(head("Đối chiếu điểm", "Rút mẫu ngẫu nhiên, đối chiếu với sổ điểm.", "Thầy cô tra mã trong bảng nối của lớp, mở sổ điểm rồi đánh dấu khớp hoặc không khớp. Bài không bị rút trúng tự được ghi xu sau 7 ngày."));
  const lops = S.isAdmin ? LOPS : (S.vaiTro && S.vaiTro.vai === "giaoVien" ? S.vaiTro.lop : []);
  if (S.mode !== "cloud" || !lops.length) return khongQuyen(w, "Trang này dành cho giáo viên chủ nhiệm đã được nhóm nghiên cứu cấp vai trò giáo viên cho lớp của mình.");
  if (!lops.includes(DC.lop)) DC.lop = lops[0];
  const selLop = h("select", { "aria-label": "Lớp" }, ...lops.map(l => h("option", { value: l, text: "Lớp " + l, selected: l === DC.lop ? true : null })));
  selLop.onchange = () => { DC.lop = selLop.value; load(); };
  const tabs = h("div", { class: "chips xu-tabs" });
  const drawTabs = () => tabs.replaceChildren(...[["dc", "Đối chiếu"], ["sl", "Số liệu lớp"]].map(([k, t]) => h("button", { type: "button", class: DC.tab === k ? "on" : "", "aria-pressed": String(DC.tab === k), text: t, onclick: () => { DC.tab = k; drawTabs(); draw(); } })));
  drawTabs();
  w.append(h("div", { class: "codetools", style: "margin-bottom:16px" }, selLop, tabs));
  const box = h("div", { class: "stack" }); w.append(box);
  let recs = [], lich = [];
  async function load() {
    box.replaceChildren(h("p", { class: "hint", text: "Đang tải bản ghi của lớp " + DC.lop + "…" }));
    try { [recs, lich] = await Promise.all([q1("duDoan", "lop", DC.lop), q1("lich", "lop", DC.lop)]); }
    catch (e) { box.replaceChildren(h("p", { class: "empty", text: "Chưa tải được: " + (e.code === "permission-denied" ? "bạn chưa có quyền giáo viên cho lớp này." : "mất kết nối.") })); return; }
    draw();
  }
  function draw() {
    box.replaceChildren();
    if (DC.tab === "sl") { soLieu(box, recs, lich, { motLop: true }); return; }
    dcDraw(box, recs, load);
  }
  load();
}
function dcDraw(box, recs, reload) {
  const f = F(), now = Date.now(), c = X.cfg(), bb = batBuocCuaLop(recs);
  const coDiem = recs.filter(r => r.thuc);
  const chuaRut = coDiem.filter(r => r.rut !== true && !["khop", "khongKhop", "cho"].includes(r.doiChieu || "") && now < ms(r.thuc.at) + CHO);
  const can = coDiem.filter(r => r.doiChieu === "cho" || (bb.has(r.id) && !["khop", "khongKhop"].includes(r.doiChieu || ""))).sort((a, b) => (a.ma || "").localeCompare(b.ma || "") || ms(a.batDau) - ms(b.batDau));
  const xong = coDiem.filter(r => ["khop", "khongKhop"].includes(r.doiChieu || "")).sort((a, b) => ms(b.dcAt) - ms(a.dcAt));
  box.append(h("div", { class: "tiles4" }, tile("Bản ghi có điểm thật", String(coDiem.length)), tile("Chưa rút mẫu (trong 7 ngày)", String(chuaRut.length)), tile("Cần đối chiếu", String(can.length), "", can.length ? "warn" : ""), tile("Không khớp", String(xong.filter(r => r.doiChieu === "khongKhop").length))));
  const m = h("p", { class: "msg" });
  const rut = async () => {
    if (!chuaRut.length) return msg(m, "Không có bản ghi mới nào để rút mẫu.", "");
    const u = new Uint32Array(chuaRut.length); crypto.getRandomValues(u);
    let chon = 0, buoc = 0;
    try {
      for (let i = 0; i < chuaRut.length; i += 400) {
        const b = f.writeBatch(f.db);
        chuaRut.slice(i, i + 400).forEach((r, j) => {
          const k = i + j, trung = bb.has(r.id) || u[k] / 4294967296 < c.tiLe;
          if (bb.has(r.id)) buoc++;
          if (trung) { chon++; b.update(f.doc(f.db, "duDoan", r.id), { rut: true, doiChieu: "cho", dcAt: f.serverTimestamp(), dcBoi: S.uid }); }
          else b.update(f.doc(f.db, "duDoan", r.id), { rut: true });
        });
        await b.commit();
      }
      toast("Đã rút " + chon + "/" + chuaRut.length + " bản ghi" + (buoc ? ", trong đó " + buoc + " bản ghi bắt buộc" : "") + ".", 7000); reload();
    } catch (e) { msg(m, "Chưa rút mẫu được: " + loi(e) + ".", "err"); }
  };
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Rút mẫu tuần này" }),
    h("p", { class: "hint", text: "Trang dùng bộ sinh số ngẫu nhiên của trình duyệt để chọn khoảng " + Math.round(c.tiLe * 100) + "% bản ghi chưa rút, cộng mọi bản ghi thuộc diện bắt buộc. Bản ghi không trúng được đánh dấu đã rút và sẽ tự ghi xu khi đủ 7 ngày. Học sinh không biết trước bản ghi nào sẽ trúng." }),
    h("button", { class: "btn sm", type: "button", style: "align-self:flex-start", disabled: chuaRut.length ? null : true, text: "Rút mẫu " + chuaRut.length + " bản ghi", onclick: rut }), m));
  const tb = h("tbody");
  for (const r of can) {
    const dm = h("p", { class: "msg" });
    const set = v => async () => { try { await f.updateDoc(f.doc(f.db, "duDoan", r.id), { rut: true, doiChieu: v, dcAt: f.serverTimestamp(), dcBoi: S.uid }); toast(v === "khop" ? "Đã ghi: khớp sổ điểm." : "Đã ghi: không khớp. Học sinh mất xu của tháng này."); reload(); } catch (e) { msg(dm, loi(e), "err"); } };
    tb.append(h("tr", null, h("td", null, h("b", { text: r.ma })), h("td", { text: r.mon }), h("td", { text: ngayGio(ms(r.batDau)) }), h("td", { class: "num", text: num(r.thuc.diem) }), h("td", { text: bb.get(r.id) || "Rút ngẫu nhiên" }),
      h("td", null, h("div", { class: "xu-dc" }, h("button", { class: "btn-soft sm", type: "button", text: "Khớp", onclick: set("khop") }), armed("Không khớp", "Đánh dấu không khớp", set("khongKhop"), "btn-soft sm danger"), dm))));
  }
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Cần đối chiếu với sổ điểm" }), can.length ? h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, ...["Mã", "Môn", "Ngày kiểm tra", "Điểm học sinh khai", "Lý do", ""].map(t => h("th", { text: t })))), tb)) : h("p", { class: "hint", text: "Không có bản ghi nào cần đối chiếu." })));
  if (xong.length) {
    const tb2 = h("tbody");
    for (const r of xong.slice(0, 40)) tb2.append(h("tr", null, h("td", { text: r.ma }), h("td", { text: r.mon }), h("td", { text: ngayNgan(ms(r.batDau)) }), h("td", { class: "num", text: num(r.thuc.diem) }), h("td", null, h("span", { class: "chip " + (r.doiChieu === "khop" ? "ok" : "bad"), text: r.doiChieu === "khop" ? "Khớp" : "Không khớp" })),
      h("td", null, S.isAdmin ? armed("Đổi kết quả", "Đổi kết quả đối chiếu", async () => { try { await f.updateDoc(f.doc(f.db, "duDoan", r.id), { doiChieu: r.doiChieu === "khop" ? "khongKhop" : "khop", dcAt: f.serverTimestamp(), dcBoi: S.uid }); reload(); } catch (e) { toast(loi(e)); } }) : null)));
    box.append(h("div", { class: "card stack" }, h("h3", { text: "Đã đối chiếu" }), h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, ...["Mã", "Môn", "Ngày", "Điểm khai", "Kết quả", ""].map(t => h("th", { text: t })))), tb2))));
  }
}
B.view("doi-chieu", { show: dcShow });

/* ================= SỐ LIỆU NGHIÊN CỨU ================= */
function soLieu(box, recsAll, lichAll, opts) {
  opts = opts || {};
  const c = X.cfg(), L = { khoi: "", lop: "", mon: "" };
  const hinh = new Map(lichAll.map(l => [l.id, l.hinhThuc || ""]));
  const uniq = k => [...new Set(recsAll.map(r => r[k]).filter(v => v !== "" && v != null))].sort();
  const sel = (k, label, vals) => { const e = h("select", { "aria-label": label }, h("option", { value: "", text: label + ": tất cả" }), ...vals.map(v => h("option", { value: v, text: String(v) }))); e.onchange = () => { L[k] = e.value; draw(); }; return e; };
  const tools = h("div", { class: "codetools xu-loc" });
  if (!opts.motLop) tools.append(sel("khoi", "Khối", uniq("khoi")), sel("lop", "Lớp", uniq("lop")));
  tools.append(sel("mon", "Môn", uniq("mon")));
  const out = h("div", { class: "stack" });
  box.append(tools, out);
  function draw() {
    out.replaceChildren();
    const R = recsAll.filter(r => (!L.khoi || String(r.khoi) === L.khoi) && (!L.lop || r.lop === L.lop) && (!L.mon || r.mon === L.mon));
    const T1 = R.filter(r => r.t1 && r.thuc && r.doiChieu !== "khongKhop"), hs = new Set(T1.map(r => r.uid));
    if (!T1.length) { out.append(h("p", { class: "empty", text: "Chưa có bản ghi nào có cả dự đoán T1 và điểm thật." + (R.length ? " (" + R.length + " bản ghi đang chờ điểm hoặc thiếu T1.)" : "") })); xuat(); return; }
    const b1 = T1.map(r => r.t1.diem - r.thuc.diem), a1 = b1.map(Math.abs);
    const k = b1.filter(v => v > NGUONG).length, ci = wilson(k, b1.length), kt = b1.filter(v => v < -NGUONG).length, k2 = a1.filter(v => v >= c.chan).length;
    const T12 = T1.filter(r => r.t2), dd = T12.map(r => Math.abs(r.t1.diem - r.thuc.diem) - Math.abs(r.t2.diem - r.thuc.diem));
    /* theo từng học sinh: lấy trung bình trước để không đếm một người nhiều lần */
    const by = new Map(); for (const r of T1) { if (!by.has(r.uid)) by.set(r.uid, []); by.get(r.uid).push(r); }
    const per = [...by.values()].map(list => ({ t1: mean(list.map(r => r.t1.diem)), th: mean(list.map(r => r.thuc.diem)) }));
    const wx = wilcoxon(per.map(p => p.t1 - p.th));
    const by2 = new Map(); for (const r of T12) { if (!by2.has(r.uid)) by2.set(r.uid, []); by2.get(r.uid).push(Math.abs(r.t1.diem - r.thuc.diem) - Math.abs(r.t2.diem - r.thuc.diem)); }
    const wx2 = wilcoxon([...by2.values()].map(mean));
    const sp = spearman(T1.map(r => r.t1.chacChan), a1);
    /* từng học sinh có phân biệt được bài làm tốt với bài làm chưa tốt không */
    const lx = [...by.values()].map(l => capBai(l.map(r => ({ p: r.t1.diem, th: r.thuc.diem })))).filter(x => x.tl != null), lxT = lx.map(x => x.tl);
    const motMuc = [...by.values()].filter(l => l.length >= CAP_BAI && l.every(r => r.t1.diem === l[0].t1.diem)).length;
    const daDC = R.filter(r => ["khop", "khongKhop"].includes(r.doiChieu || "")), kk = daDC.filter(r => r.doiChieu === "khongKhop").length;
    out.append(h("div", { class: "tiles4" }, tile("Bản ghi T1 có điểm thật", String(T1.length), hs.size + " học sinh"), tile("Thiên lệch T1 trung bình", signed(mean(b1)), "dương là đoán cao hơn điểm thật", mean(b1) > NGUONG ? "over" : ""),
      tile("Tỷ lệ quá tự tin", pct(k, b1.length), "thiên lệch > 0,5 · thử nghiệm 15 phút: 62,3% (43/69)"), tile("Độ lệch tuyệt đối", num(mean(a1)), "trung bình |T1 − điểm thật|")));
    const rows = [
      ["Thiên lệch T1 (T1 − điểm thật)", "TB " + signed(mean(b1)) + " · trung vị " + signed(median(b1)) + " · độ lệch chuẩn " + num(sd(b1)), "Dương là ước lượng quá cao (Moore và Healy, 2008)."],
      ["Độ lệch tuyệt đối", "TB " + num(mean(a1)) + " · trung vị " + num(median(a1)), "Đoán chính xác đến đâu, không kể hướng."],
      ["Tỷ lệ quá tự tin (thiên lệch > 0,5)", k + "/" + b1.length + " = " + pct(k, b1.length) + (ci ? " (KTC 95%: " + num(ci[0] * 100, 1) + "–" + num(ci[1] * 100, 1) + "%)" : ""), "So với 62,3% (43/69) ở thử nghiệm 15 phút của đề tài, đo trên một bài đọc hiểu ở hai lớp 10. Bài và lớp khác nhau nên chỉ so hướng và độ lớn."],
      ["Tỷ lệ đoán thấp (thiên lệch < −0,5)", kt + "/" + b1.length + " = " + pct(kt, b1.length), ""],
      ["Dự đoán có lên xuống theo điểm thật không (T1, trong từng học sinh)", lx.length ? "Đúng chiều: trung vị " + num(median(lxT) * 100, 0) + "% số cặp bài · " + lx.length + " học sinh · " + lxT.filter(v => v <= 0.5).length + " học sinh từ 50% trở xuống · " + motMuc + " học sinh ghi một mức cho mọi bài" : "Cần học sinh có ít nhất " + CAP_BAI + " bài đủ T1 và điểm thật", "Cặp bài của cùng một học sinh có điểm thật hơn kém từ 0,5. Đoán hú hoạ đúng khoảng 50%, luôn ghi một mức thì 0%. Đọc cùng thiên lệch: thiên lệch giảm mà tỉ lệ này không tăng thì dự đoán chỉ bị kéo xuống."],
      ["Mức tự điều chỉnh |d1| − |d2|", T12.length ? "TB " + signed(mean(dd)) + " trên " + T12.length + " bản ghi · Wilcoxon theo học sinh: n = " + wx2.n + ", p = " + pStr(wx2.p) : "Chưa có bản ghi có cả T1, T2", T12.length ? "Dương là làm bài xong đoán sát hơn. " + yNghia(wx2.p) : ""],
      ["Spearman (mức chắc chắn, độ lệch tuyệt đối)", sp.r == null ? "Cần ít nhất 3 bản ghi" : "ρ = " + num(sp.r, 3) + " · p = " + pStr(sp.p) + " · n = " + sp.n, sp.r == null ? "" : sp.r > 0 ? "Càng chắc càng lệch nhiều là dấu hiệu quá chắc chắn. " + yNghia(sp.p) : "Không thấy dấu hiệu càng chắc càng lệch. " + yNghia(sp.p)],
      ["Wilcoxon cho cặp: T1 so với điểm thật (trung bình theo học sinh)", wx.n ? "n = " + wx.n + " học sinh · W+ = " + num(wx.wp, 1) + " · W− = " + num(wx.wm, 1) + " · p = " + pStr(wx.p) + (wx.exact ? " (chính xác)" : " (xấp xỉ chuẩn)") + (wx.r != null ? " · r = " + num(wx.r, 2) : "") : "Chưa đủ dữ liệu", wx.n ? "Trung vị chênh lệch theo học sinh: " + signed(median(per.map(p => p.t1 - p.th))) + ". " + yNghia(wx.p) : ""],
      ["Bản ghi có d ≥ " + num(c.chan) + " (nhận 0 xu ở T1)", k2 + "/" + a1.length + " = " + pct(k2, a1.length), k2 / a1.length > 0.2 ? "Tỷ lệ khá lớn: có thể cân nhắc nới số " + num(c.chan) + " trong công thức thành 3." : "Tỷ lệ nhỏ, giữ nguyên công thức."],
      ["Đối chiếu với sổ điểm", daDC.length + " bản ghi đã đối chiếu · " + kk + " không khớp" + (daDC.length ? " (" + pct(kk, daDC.length) + ")" : ""), "Bản ghi không khớp bị loại khỏi mọi chỉ số ở trên."]
    ];
    out.append(h("div", { class: "card stack" }, h("h3", { text: "Chỉ số nghiên cứu" }), h("div", { class: "tbl" }, h("table", { class: "xu-wrap" }, h("thead", null, h("tr", null, h("th", { text: "Chỉ số" }), h("th", { text: "Giá trị" }), h("th", { text: "Ghi chú" }))), h("tbody", null, ...rows.map(r => h("tr", null, h("td", null, h("b", { text: r[0] })), h("td", { text: r[1] }), h("td", { class: "hint", text: r[2] }))))))));
    /* xu hướng theo tháng */
    const months = [...new Set(T1.map(r => thang(ms(r.batDau))))].sort();
    const mrow = months.map(mo => { const A = T1.filter(r => thang(ms(r.batDau)) === mo), b = A.map(r => r.t1.diem - r.thuc.diem), A2 = A.filter(r => r.t2); return { mo, n: A.length, hs: new Set(A.map(r => r.uid)).size, bias: mean(b), abs: mean(b.map(Math.abs)), over: b.filter(v => v > NGUONG).length / b.length, adj: A2.length ? mean(A2.map(r => Math.abs(r.t1.diem - r.thuc.diem) - Math.abs(r.t2.diem - r.thuc.diem))) : null }; });
    out.append(h("div", { class: "card stack" }, h("h3", { text: "Xu hướng theo tháng" }), bieuDoThang(mrow),
      h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, ...["Tháng", "Bản ghi", "Học sinh", "Thiên lệch T1", "Độ lệch tuyệt đối", "% quá tự tin", "Tự điều chỉnh"].map((t, i) => h("th", { class: i ? "num" : "", text: t })))),
        h("tbody", null, ...mrow.map(x => h("tr", null, h("td", { text: tenThang(x.mo) }), h("td", { class: "num", text: String(x.n) }), h("td", { class: "num", text: String(x.hs) }), h("td", { class: "num", text: signed(x.bias) }), h("td", { class: "num", text: num(x.abs) }), h("td", { class: "num", text: num(x.over * 100, 1) + "%" }), h("td", { class: "num", text: x.adj == null ? "–" : signed(x.adj) })))))),
      h("p", { class: "hint", text: "Lưu ý hồi quy về trung bình: tháng trước “xui” thì tháng sau thường tự khá lên, kể cả khi không thay đổi gì. Không nên coi độ lệch giảm dần, hay số lượt nhận thưởng tiến bộ, là bằng chứng công cụ có hiệu quả nếu không có nhóm so sánh." })));
    /* theo môn */
    const mons = [...new Set(T1.map(r => r.mon))].sort();
    out.append(h("div", { class: "card stack" }, h("h3", { text: "Theo môn" }), h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, ...["Môn", "Bản ghi", "Thiên lệch T1", "Độ lệch tuyệt đối", "% quá tự tin"].map((t, i) => h("th", { class: i ? "num" : "", text: t })))),
      h("tbody", null, ...mons.map(mo => { const b = T1.filter(r => r.mon === mo).map(r => r.t1.diem - r.thuc.diem); return h("tr", null, h("td", { text: mo }), h("td", { class: "num", text: String(b.length) }), h("td", { class: "num", text: signed(mean(b)) }), h("td", { class: "num", text: num(mean(b.map(Math.abs))) }), h("td", { class: "num", text: pct(b.filter(v => v > NGUONG).length, b.length) })); }))))));
    xuat();
    function xuat() {
      const btn1 = h("button", { class: "btn-soft sm", type: "button", text: "Tải bảng bản ghi (CSV)", onclick: () => csvBanGhi(R, hinh) });
      const btn2 = h("button", { class: "btn-soft sm", type: "button", text: "Tải bảng theo học sinh (CSV)", onclick: () => csvHocSinh(R) });
      out.append(h("div", { class: "card stack" }, h("h3", { text: "Xuất dữ liệu" }), h("p", { class: "hint", text: "Tệp chỉ có mã tham gia, khối, mã lớp và số liệu; không có họ tên, không có mã tài khoản, không có các câu lý do và dòng soi sau. Dán thẳng vào trang DoiChieu_CaNhan của bảng tính kiểm chứng. Máy cài định dạng Việt Nam nên mở bằng Dữ liệu → Từ văn bản và chọn dấu phẩy làm dấu phân cách." }), h("div", { class: "chips", style: "gap:10px" }, btn1, btn2)));
    }
  }
  draw();
}
function bieuDoThang(mrow) {
  if (mrow.length < 2) return h("p", { class: "hint", text: "Biểu đồ xu hướng hiện khi có số liệu từ hai tháng trở lên." });
  const W = B.chartW(640), H = 220, L = 40, R = 14, T = 16, Bt = 30;
  const vals = mrow.flatMap(x => [x.abs, x.bias]), lo = Math.min(0, Math.floor(Math.min(...vals) * 2) / 2), hi = Math.max(1, Math.ceil(Math.max(...vals) * 2) / 2);
  const xx = i => L + 20 + i * (W - L - R - 40) / (mrow.length - 1), yy = v => T + (hi - v) * (H - T - Bt) / (hi - lo);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%", style: "display:block;min-width:" + Math.min(W, 360) + "px", role: "img", "aria-label": "Độ lệch tuyệt đối và thiên lệch T1 trung bình theo tháng" });
  for (let v = lo; v <= hi + 1e-9; v += 0.5) svg.append(s("line", { x1: L, x2: W - R, y1: yy(v), y2: yy(v), class: "gl", style: Math.abs(v) < 1e-9 ? "stroke:var(--muted);opacity:.55" : null }), s("text", { x: L - 8, y: yy(v) + 4, "text-anchor": "end" }, num(v, 1)));
  const line = (k, col, dash) => { svg.append(s("path", { d: mrow.map((x, i) => (i ? "L" : "M") + xx(i).toFixed(1) + " " + yy(x[k]).toFixed(1)).join(""), fill: "none", stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash ? "5 5" : null })); mrow.forEach((x, i) => svg.append(s("circle", { cx: xx(i), cy: yy(x[k]), r: 4.5, fill: col }))); };
  line("abs", "var(--c-main)"); line("bias", "var(--c-over)", true);
  mrow.forEach((x, i) => svg.append(s("text", { x: xx(i), y: H - 8, "text-anchor": "middle" }, x.mo.slice(5) + "/" + x.mo.slice(2, 4))));
  return h("div", { class: "chart xu-ch" }, h("div", { class: "tbl" }, svg), h("div", { class: "xu-legend" }, h("span", null, h("i", { style: "background:var(--c-main)" }), "Độ lệch tuyệt đối"), h("span", null, h("i", { class: "dash", style: "border-color:var(--c-over)" }), "Thiên lệch (dương: đoán cao)")));
}
const csvCell = v => { v = v == null ? "" : typeof v === "number" ? String(Math.round(v * 1e4) / 1e4) : String(v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = (name, rows) => B.saveFile(name, "﻿" + rows.map(r => r.map(csvCell).join(",")).join("\r\n"), "text/csv;charset=utf-8");
function csvBanGhi(R, hinh) {
  const c = X.cfg(), rows = [["ma", "khoi", "lop", "mon", "hinh_thuc", "ngay_kiem_tra", "t1_diem", "t1_chac_chan", "t1_ttnt", "t2_diem", "diem_that", "thien_lech_t1", "do_lech_t1", "do_lech_t2", "xu_t1", "xu_t2", "doi_chieu", "t2_tung_cau", "diem_that_tung_cau", "nguon_t1", "nguon_t2", "nguon_diem_that", "trang_so", "cach_on", "t2_khi_da_to_diem_that", "o_may_chua_chac", "o_ban_da_sua"]];
  const ng = x => !x ? "" : x.nguon === "quet" ? "quet_so" : x.nguon === "tay" ? "so_giay_go_tay" : "go_tren_web", gop = (r, k) => ["t1", "t2", "thuc"].flatMap(m => r[m] && Array.isArray(r[m][k]) ? r[m][k].map(v => (m === "thuc" ? "that" : m) + (v === m || v === "that" ? "" : ":" + v)) : []).join("; ");
  for (const r of R.slice().sort((a, b) => (a.ma || "").localeCompare(b.ma || "") || ms(a.batDau) - ms(b.batDau))) {
    const th = r.thuc ? r.thuc.diem : null, d1 = r.t1 && th != null ? Math.abs(r.t1.diem - th) : null, d2 = r.t2 && th != null ? Math.abs(r.t2.diem - th) : null;
    rows.push([r.ma, r.khoi, r.lop, r.mon, hinh.get(r.baiId) || "", ngayVN(ms(r.batDau)), r.t1 ? r.t1.diem : "", r.t1 ? r.t1.chacChan : "", r.t1 ? r.t1.ttnt : "", r.t2 ? r.t2.diem : "", th == null ? "" : th,
      d1 == null ? "" : r.t1.diem - th, d1 == null ? "" : d1, d2 == null ? "" : d2, d1 == null ? "" : xuOf(d1, c.t1, c.chan), d2 == null ? "" : xuOf(d2, c.t2, c.chan), r.doiChieu || (r.rut ? "khong_trung_mau" : ""), r.t2 && r.t2.cau ? r.t2.cau.join("; ") : "", r.thuc && r.thuc.cau ? r.thuc.cau.join("; ") : "",
      ng(r.t1), ng(r.t2), ng(r.thuc), [r.t1, r.t2, r.thuc].map(x => x && x.trang).find(Boolean) || "", r.t1 && Array.isArray(r.t1.cachOn) ? r.t1.cachOn.join("; ") : "", r.t2 && r.t2.thay ? "co" : "", gop(r, "hoi"), gop(r, "sua")]);
  }
  csv("so-biet-minh-ban-ghi-" + B.todayKey() + ".csv", rows);
}
function csvHocSinh(R) {
  const by = new Map(); for (const r of R) if (r.t1 && r.thuc && r.doiChieu !== "khongKhop") { const k = r.ma || r.uid; if (!by.has(k)) by.set(k, []); by.get(k).push(r); }
  const rows = [["ma", "khoi", "lop", "so_bai", "t1_trung_binh", "diem_that_trung_binh", "thien_lech_trung_binh", "do_lech_tuyet_doi_trung_binh", "so_lan_qua_tu_tin", "chac_chan_trung_binh", "so_cap_bai", "cap_dung_chieu", "cap_doan_bang_nhau", "cap_nguoc_chieu", "ti_le_dung_chieu"]];
  for (const [ma, list] of [...by.entries()].sort()) {
    const b = list.map(r => r.t1.diem - r.thuc.diem), k = capBai(list.map(r => ({ p: r.t1.diem, th: r.thuc.diem })));
    rows.push([ma, list[0].khoi, list[0].lop, list.length, mean(list.map(r => r.t1.diem)), mean(list.map(r => r.thuc.diem)), mean(b), mean(b.map(Math.abs)), b.filter(v => v > NGUONG).length, mean(list.map(r => r.t1.chacChan)), k.cap, k.dung, k.bang, k.nguoc, k.tl]);
  }
  csv("so-biet-minh-theo-hoc-sinh-" + B.todayKey() + ".csv", rows);
}
X.soLieu = soLieu;

/* ================= CÁC THẺ QUẢN TRỊ ================= */
/* Vai trò */
X.admVaiTro = async box => {
  const f = F(), em = h("input", { type: "email", placeholder: "email@gmail.com", autocomplete: "off" }), vai = h("select", null, h("option", { value: "giaoVien", text: "Giáo viên (lập lịch, đối chiếu điểm, xem số liệu lớp)" }), h("option", { value: "canSu", text: "Cán sự học tập (lập lịch, đánh dấu đã trả bài)" }));
  const chon = new Set(), lopBox = h("div", { class: "codegrid xu-lops" }), m = h("p", { class: "msg" });
  const drawLop = () => lopBox.replaceChildren(...LOPS.map(l => h("button", { type: "button", class: chon.has(l) ? "used" : "", "aria-pressed": String(chon.has(l)), text: l, onclick: () => { chon.has(l) ? chon.delete(l) : chon.add(l); drawLop(); } })));
  drawLop();
  const form = h("form", { class: "card stack", novalidate: true }, h("h3", { text: "Cấp vai trò" }), h("p", { class: "hint", text: "Nhập đúng địa chỉ Gmail mà thầy cô hoặc cán sự dùng để đăng nhập. Giáo viên chỉ thấy mã tham gia, không thấy họ tên học sinh trên trang." }),
    h("label", null, "Email", em), h("label", null, "Vai trò", vai), h("div", { class: "lbl" }, h("span", { text: "Lớp phụ trách" }), lopBox), h("button", { class: "btn sm", type: "submit", text: "Lưu vai trò", style: "align-self:flex-start" }), m);
  const list = h("div", { class: "card stack" }, h("h3", { text: "Đã cấp" }));
  box.append(form, list);
  form.onsubmit = async e => {
    e.preventDefault(); const e1 = em.value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e1)) return msg(m, "Email chưa đúng.", "err");
    if (!chon.size) return msg(m, "Chọn ít nhất một lớp.", "err");
    try { await f.setDoc(f.doc(f.db, "vaiTro", e1), { vai: vai.value, lop: [...chon].sort(), at: Date.now() }); msg(m, "Đã lưu vai trò cho " + e1 + ". Người đó cần tải lại trang để thấy mục mới trong menu bánh răng.", "ok"); load(); }
    catch (er) { msg(m, "Chưa lưu được.", "err"); }
  };
  async function load() {
    list.replaceChildren(h("h3", { text: "Đã cấp" }));
    let ds = []; try { ds = docs(await f.getDocs(f.collection(f.db, "vaiTro"))); } catch (e) { list.append(h("p", { class: "hint", text: "Chưa tải được." })); return; }
    if (!ds.length) { list.append(h("p", { class: "hint", text: "Chưa cấp vai trò nào." })); return; }
    const tb = h("tbody", null, ...ds.sort((a, b) => a.id.localeCompare(b.id)).map(d => h("tr", null, h("td", { text: d.id }), h("td", { text: d.vai === "giaoVien" ? "Giáo viên" : "Cán sự" }), h("td", { text: (d.lop || []).join(", ") }),
      h("td", null, h("button", { class: "btn-link", type: "button", text: "Sửa", onclick: () => { em.value = d.id; vai.value = d.vai; chon.clear(); (d.lop || []).forEach(l => chon.add(l)); drawLop(); em.scrollIntoView({ block: "center" }); } }), " ",
        armed("Xoá", "Xoá vai trò " + d.id, async () => { try { await f.deleteDoc(f.doc(f.db, "vaiTro", d.id)); load(); } catch (e) { toast("Chưa xoá được."); } })))));
    list.append(h("div", { class: "tbl" }, h("table", null, h("thead", null, h("tr", null, ...["Email", "Vai trò", "Lớp", ""].map(t => h("th", { text: t })))), tb)));
  }
  load();
};
/* Xu và thưởng */
X.admXu = async box => {
  const f = F(), c = X.cfg();
  const chan = h("select", null, h("option", { value: 2, text: "2 (mặc định: lệch từ 2 điểm nhận 0 xu)", selected: c.chan === 2 ? true : null }), h("option", { value: 3, text: "3 (nới rộng: lệch từ 3 điểm nhận 0 xu)", selected: c.chan === 3 ? true : null }));
  const tiLe = h("select", null, h("option", { value: 0.2, text: "Khoảng 1/5 (mặc định)", selected: Math.abs(c.tiLe - 0.2) < 1e-6 ? true : null }), h("option", { value: 1 / 3, text: "Khoảng 1/3 (răn đe mạnh hơn)", selected: Math.abs(c.tiLe - 1 / 3) < 1e-6 ? true : null }));
  const t1 = h("input", { type: "number", min: 1, max: 100, value: c.t1 }), t2 = h("input", { type: "number", min: 0, max: 100, value: c.t2 }), tb = h("input", { type: "number", min: 0, max: 100, value: c.tienBo }), m = h("p", { class: "msg" });
  const fc = h("form", { class: "card stack", novalidate: true }, h("h3", { text: "Công thức xu" }), h("label", null, "Số chặn trong công thức (d ÷ …)²", chan), h("div", { class: "row3" }, h("label", null, "Xu tối đa T1", t1), h("label", null, "Xu tối đa T2", t2), h("label", null, "Thưởng tiến bộ", tb)), h("label", null, "Tỷ lệ rút mẫu đối chiếu", tiLe),
    h("p", { class: "hint", text: "Thay đổi áp dụng cho mọi bản ghi, kể cả bản ghi cũ, vì xu luôn được tính lại từ bản ghi. Nên chốt trước đợt thử nghiệm và chỉ đổi khi có lý do từ số liệu (ví dụ tỷ lệ bản ghi lệch từ 2 điểm trở lên quá lớn)." }), h("button", { class: "btn sm", type: "submit", text: "Lưu công thức", style: "align-self:flex-start" }), m);
  fc.onsubmit = async e => {
    e.preventDefault();
    const xu = { chan: +chan.value, tiLe: +tiLe.value, t1: B.int(+t1.value, 1, 100, 10), t2: B.int(+t2.value, 0, 100, 5), tienBo: B.int(+tb.value, 0, 100, 10) };
    try { await f.setDoc(f.doc(f.db, "cauHinh", "chung"), { xu }, { mergeFields: ["xu"] }); await B.loadCms(); msg(m, "Đã lưu công thức.", "ok"); } catch (er) { msg(m, "Chưa lưu được.", "err"); }
  };
  box.append(fc);
  /* Danh mục phần thưởng */
  const cat = Object.assign({}, X.catalog() || {}), cm = h("p", { class: "msg" }), cl = h("div", { class: "stack" });
  const luu = async () => {
    const clean = {}; for (const [k, v] of Object.entries(cat)) clean[k] = { ten: v.ten, gia: v.gia, tuDong: !!v.tuDong, moTuLieu: v.moTuLieu | 0, moTa: v.moTa || "" };
    try { await f.setDoc(f.doc(f.db, "cauHinh", "chung"), { phanThuong: clean }, { mergeFields: ["phanThuong"] }); await B.loadCms(); msg(cm, "Đã công bố danh mục (" + Object.keys(clean).length + " phần thưởng).", "ok"); drawCat(); } catch (er) { msg(cm, "Chưa lưu được.", "err"); }
  };
  function drawCat() {
    cl.replaceChildren();
    const ks = Object.keys(cat).sort((a, b) => cat[a].gia - cat[b].gia);
    if (!ks.length) cl.append(h("p", { class: "hint", text: "Chưa có phần thưởng nào. Học sinh chưa đổi được xu cho đến khi bạn công bố danh mục." }));
    for (const k of ks) {
      const p = cat[k], ten = h("input", { type: "text", maxlength: 80, value: p.ten }), gia = h("input", { type: "number", min: 1, max: 10000, value: p.gia }), moTa = h("input", { type: "text", maxlength: 200, value: p.moTa || "" });
      const td = h("input", { type: "checkbox", class: "switch", role: "switch", checked: p.tuDong ? true : null }), mo = h("input", { type: "number", min: 0, max: 20, value: p.moTuLieu | 0 });
      const upd = () => { p.ten = ten.value.trim() || p.ten; p.gia = B.int(+gia.value, 1, 10000, p.gia); p.moTa = moTa.value.trim(); p.tuDong = td.checked; p.moTuLieu = td.checked ? B.int(+mo.value, 0, 20, 0) : 0; };
      [ten, gia, moTa, td, mo].forEach(e => e.addEventListener("change", upd));
      cl.append(h("div", { class: "xu-pt" }, h("div", { class: "row3" }, h("label", null, "Tên phần thưởng", ten), h("label", null, "Giá (xu)", gia), h("label", null, "Mở bao nhiêu tư liệu Văn học", mo)), h("label", null, "Mô tả ngắn", moTa),
        h("div", { class: "chips", style: "gap:12px;align-items:center" }, h("label", { class: "toggle" }, "Trao tự động, không cần duyệt", td), armed("Bỏ khỏi danh mục", "Bỏ " + p.ten, () => { delete cat[k]; drawCat(); }))));
    }
  }
  drawCat();
  box.append(h("div", { class: "card stack" }, h("h3", { text: "Danh mục phần thưởng" }), h("p", { class: "hint", text: "Phần thưởng nên là tài nguyên học tập. Giá và tên được máy chủ kiểm tra khi học sinh đổi, nên học sinh không tự đặt giá được. Chỉ phần thưởng số (như mở tư liệu) mới nên để “trao tự động”." }), cl,
    h("div", { class: "chips", style: "gap:10px" }, h("button", { class: "btn-soft sm", type: "button", text: "Thêm phần thưởng", onclick: () => { cat["pt" + Date.now().toString(36)] = { ten: "Phần thưởng mới", gia: 50, tuDong: false, moTuLieu: 0, moTa: "" }; drawCat(); } }),
      h("button", { class: "btn-soft sm", type: "button", text: "Dùng danh mục gợi ý", onclick: () => { Object.keys(cat).forEach(k => delete cat[k]); Object.entries(PT_GOI_Y).forEach(([k, v]) => { cat[k] = Object.assign({}, v); }); drawCat(); } }),
      h("button", { class: "btn sm", type: "button", text: "Công bố danh mục", onclick: luu })), cm));
  /* Yêu cầu đổi thưởng */
  const yc = h("div", { class: "card stack" }, h("h3", { text: "Yêu cầu đổi thưởng chờ trao" }));
  box.append(yc);
  async function loadYc() {
    yc.replaceChildren(h("h3", { text: "Yêu cầu đổi thưởng chờ trao" }), h("p", { class: "hint", text: "Đang tải…" }));
    let ds = []; try { ds = await q1("doiThuong", "trangThai", "cho"); } catch (e) { yc.lastChild.textContent = "Chưa tải được."; return; }
    yc.lastChild.remove();
    if (!ds.length) { yc.append(h("p", { class: "hint", text: "Không có yêu cầu nào đang chờ." })); return; }
    ds.sort((a, b) => ms(a.at) - ms(b.at));
    for (const d of ds) {
      const so = h("span", { class: "hint", text: "đang tính số dư…" }), trao = h("button", { class: "btn sm", type: "button", text: "Đã trao", onclick: () => xuLy(d, "daTrao") });
      soDuCua(d.uid).then(k => { so.textContent = k == null ? "không tính được số dư" : "số dư sau khi đổi: " + k.soDu + " xu (chính thức " + k.chinhThuc + ", đang chờ " + k.cho + ")"; if (k && k.soDu < 0) { so.className = "chip bad"; so.textContent = "Không đủ xu: " + so.textContent; trao.disabled = true; } });
      yc.append(h("div", { class: "xu-bai" }, h("div", { class: "who" }, h("b", { text: d.ten + " · " + d.gia + " xu" }), h("span", { class: "meta", text: "Mã " + d.ma + " · " + ngayGio(ms(d.at)) }), so),
        h("div", { class: "act" }, trao, armed("Từ chối", "Từ chối yêu cầu", () => xuLy(d, "tuChoi"), "btn-soft sm danger"))));
    }
  }
  async function xuLy(d, v) {
    if (v === "daTrao") { const k = await soDuCua(d.uid); if (!k) return toast("Chưa tính được số dư nên chưa duyệt. Hãy thử lại."); if (k.soDu < 0) { toast("Học sinh này không còn đủ xu, nên chưa duyệt được."); return loadYc(); } }
    try { await f.updateDoc(f.doc(f.db, "doiThuong", d.id), { trangThai: v, xuLyAt: f.serverTimestamp() }); B.notify(d.uid, { noiDung: v === "daTrao" ? "Yêu cầu đổi “" + d.ten + "” đã được duyệt." : "Yêu cầu đổi “" + d.ten + "” chưa được duyệt, xu đã được hoàn lại.", lienKet: "vi-xu" }); loadYc(); }
    catch (e) { toast("Chưa lưu được."); }
  }
  loadYc();
};
async function soDuCua(uid) {
  try {
    const [recs, doi] = await Promise.all([q1("duDoan", "uid", uid), q1("doiThuong", "uid", uid)]);
    const lop = recs.length ? recs[0].lop : ""; const lich = lop ? await q1("lich", "lop", lop) : [];
    return tinh(recs, doi, lich);
  } catch (e) { return null; }
}
/* Số liệu toàn trường */
X.admSoLieu = async box => {
  const f = F(); box.append(h("p", { class: "hint", text: "Đang tải toàn bộ bản ghi…" }));
  try {
    const [recs, lich] = await Promise.all([f.getDocs(f.collection(f.db, "duDoan")).then(docs), f.getDocs(f.collection(f.db, "lich")).then(docs)]);
    box.replaceChildren(h("p", { class: "hint", text: "Mọi chỉ số dưới đây hiện mới là số liệu của cơ chế đề xuất trong đợt thử nghiệm. " + recs.length + " bản ghi · " + lich.length + " bài trong lịch." }));
    soLieu(box, recs, lich, {});
  } catch (e) { box.replaceChildren(h("p", { class: "empty", text: "Chưa tải được số liệu." })); }
};
X.LOPS = LOPS; X.KHOI = KHOI;
Object.assign(X, { ms, q1, docs, loi, cauCua, oTungCau, LOI_CAU, KHOA_T2, conLai, TUTIN, csv, monNgan });
})();
