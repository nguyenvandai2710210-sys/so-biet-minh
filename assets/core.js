/* Sổ Biết Mình 2.0 — phần lõi: tiện ích, dữ liệu, Firebase, điều hướng, hiệu ứng. */
(() => {
"use strict";
const B = window.SBM = {};
const ND = window.ND;

/* ---------- tiện ích ---------- */
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");
const keyOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const isKey = k => typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k);
const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const todayKey = () => keyOf(new Date());
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const dm = k => isKey(k) ? k.slice(8, 10) + "/" + k.slice(5, 7) : "";
const dmy = k => isKey(k) ? k.slice(8, 10) + "/" + k.slice(5, 7) + "/" + k.slice(0, 4) : "";
const THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const longDay = k => isKey(k) ? THU[parseKey(k).getDay()] + ", " + dmy(k) : "";
const num = (n, d = 2) => n == null || !isFinite(n) ? "–" : (Math.round(n * 100) / 100).toLocaleString("vi-VN", { maximumFractionDigits: d });
const signed = n => n == null || !isFinite(n) ? "–" : (n > 0.004 ? "+" : n < -0.004 ? "−" : "") + num(Math.abs(n));
const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const mmss = s => { s = Math.max(0, Math.ceil(s)); const hh = Math.floor(s / 3600); return (hh ? hh + ":" + pad(Math.floor(s % 3600 / 60)) : pad(Math.floor(s / 60))) + ":" + pad(s % 60); };
const kb = n => n >= 1048576 ? num(n / 1048576, 1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
const hhmm = d => pad(d.getHours()) + ":" + pad(d.getMinutes());
function ago(t) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return "vừa xong"; if (s < 3600) return Math.floor(s / 60) + " phút";
  if (s < 86400) return Math.floor(s / 3600) + " giờ"; if (s < 604800) return Math.floor(s / 86400) + " ngày";
  const d = new Date(t); return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
}
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids) if (k != null && k !== false) e.append(k);
  return e;
}
const NS = "http://www.w3.org/2000/svg";
function s(tag, a, txt) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; }
function frag(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content; }
const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let toastT;
function toast(text, ms) { const t = $("toast"); t.textContent = text; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms || 5000); }
function msg(el, text, kind) { if (typeof el === "string") el = $(el); if (!el) return false; el.textContent = text; el.className = "msg " + (kind || ""); return false; }
function armed(label, aria, action, cls) {
  let t;
  const b = h("button", { type: "button", class: cls || "btn-link", "aria-label": aria, text: label });
  b.addEventListener("click", ev => {
    ev.stopPropagation();
    if (!b.classList.contains("armed")) { b.classList.add("armed"); b.textContent = "Bấm lần nữa để xác nhận"; t = setTimeout(() => { b.classList.remove("armed"); b.textContent = label; }, 3000); return; }
    clearTimeout(t); b.classList.remove("armed"); b.textContent = label; action();
  });
  return b;
}
const parseScore = v => { const x = parseFloat(String(v).replace(",", ".")); return isFinite(x) && x >= 0 && x <= 10 ? Math.round(x * 100) / 100 : null; };
const gapClass = g => g == null ? "wait" : g > 0.5 ? "over" : g < -0.5 ? "under" : "ok";
const gapWord = g => g > 0.5 ? "Quá tự tin" : g < -0.5 ? "Thiếu tự tin" : "Chính xác";
const ttntLabel = v => v === 0 ? "Hoàn toàn tự làm" : v <= 20 ? "Dùng rất ít" : v <= 40 ? "Dùng ít" : v <= 60 ? "Dùng vừa phải" : v <= 80 ? "Dùng nhiều" : "Gần như để máy làm";
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
const int = (v, a, b, d) => typeof v === "number" && isFinite(v) ? clamp(Math.round(v), a, b) : d;
const arr = (d, k) => d && typeof d === "object" && Array.isArray(d[k]) ? d[k] : [];
const fid = v => typeof v === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(v) ? v : null;
/* số chạy từ giá trị cũ tới giá trị mới; chỉ chạy khi con số thật sự đổi */
B.count = (el, text) => {
  if (!el) return; text = String(text); const p = x => { const m = /^([+−-]?)(\d+(?:,\d+)?)$/.exec(String(x).trim()); return m ? (m[1] && m[1] !== "+" ? -1 : 1) * parseFloat(m[2].replace(",", ".")) : null; };
  const to = p(text), was = el.dataset.n, from = was != null ? p(was) : 0; el.dataset.n = text;
  if (was === text || to == null || from == null || from === to || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (was !== text) el.textContent = text; return; }
  const dec = (text.split(",")[1] || "").length, plus = text[0] === "+", t0 = performance.now(), id = el._cnt = (el._cnt || 0) + 1;
  const step = now => { if (el._cnt !== id) return; const k = Math.min(1, (now - t0) / 700), v = from + (to - from) * (1 - Math.pow(1 - k, 3)); if (k >= 1) { el.textContent = text; return; } el.textContent = (v < 0 ? "−" : plus ? "+" : "") + Math.abs(v).toFixed(dec).replace(".", ","); requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
/* bề rộng vẽ biểu đồ: trên điện thoại vẽ đúng tỉ lệ 1:1 để chữ không bị thu nhỏ */
B.chartW = (wide, min) => innerWidth <= 760 ? Math.max(innerWidth - 92, min || 0) : wide;
Object.assign(B, { $, pad, keyOf, isKey, parseKey, todayKey, addDays, dm, dmy, longDay, num, signed, avg, clamp, newId, mmss, kb, hhmm, ago, h, s, frag, esc, toast, msg, armed, parseScore, gapClass, gapWord, ttntLabel, shuffle, str, int, arr, fid });

/* ---------- biểu tượng ---------- */
const IC = {
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3.2 2", chart: "M4 20V11M10 20V5M16 20v-6M21 20H3", coin: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7.4l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z",
  cards: "M4 8h12v12H4zM8 4h12v12", calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 10.2a3.4 3.4 0 1 0 0 6.8a3.4 3.4 0 1 0 0-6.8z",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM8.5 14c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2M9 9.6v.1M15 9.6v.1", news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 16h3",
  pen: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3", sparkle: "M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  flask: "M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3M7.5 15h9",
  flame: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 5.5v16M8 7h8",
  note: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h5",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.6 3.5 5.2",
  star: "M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6",
  gear: "M20.04 10.41L22.23 10.77L22.23 13.23L20.04 13.59L19.44 15.44L20.99 17.02L19.55 19L17.58 18.01L16 19.16L16.33 21.35L13.99 22.11L12.98 20.14L11.02 20.14L10.01 22.11L7.67 21.35L8 19.16L6.42 18.01L4.45 19L3.01 17.02L4.56 15.44L3.96 13.59L1.77 13.23L1.77 10.77L3.96 10.41L4.56 8.56L3.01 6.98L4.45 5L6.42 5.99L8 4.84L7.67 2.65L10.01 1.89L11.02 3.86L12.98 3.86L13.99 1.89L16.33 2.65L16 4.84L17.58 5.99L19.55 5L20.99 6.98L19.44 8.56ZM12 8.6a3.4 3.4 0 1 0 0 6.8a3.4 3.4 0 1 0 0-6.8z",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  x: "M6 6l12 12M18 6L6 18",
  send: "M4 12l16-8-6 16-2.5-6.5z",
  image: "M3 5h18v14H3zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 16l-5-5-9 8",
  plus: "M12 5v14M5 12h14",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  chat: "M4 5h16v11H8l-4 4z",
  back: "M15 5l-7 7 7 7",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  flag: "M5 21V4h12l-2 4 2 4H5",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",
  group: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c.6-3 2.8-5 6-5s5.4 2 6 5M14 15c3 0 5.4 2 6 5",
  edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0",
  target: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zM12 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4z",
  home: "M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  bulb: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 21.5h4",
  paw: "M11 2.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM18 6a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM20 14a2 2 0 1 0 0 4a2 2 0 1 0 0-4zM9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.05Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10z",
  tomato: "M10 2h4M12 14l3-3M12 6a8 8 0 1 0 0 16a8 8 0 1 0 0-16z",
  forum: "M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2zM18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1",
  lock: "M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4",
  check: "M20 6L9 17l-5-5",
  cam1: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM7.5 13.5a4.6 4.6 0 0 0 9 0zM9 9.4h.01M15 9.4h.01",
  cam2: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM8.2 14.2s1.4 1.9 3.8 1.9 3.8-1.9 3.8-1.9M9 9.6h.01M15 9.6h.01",
  cam3: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM8.5 15h7M9 9.6h.01M15 9.6h.01",
  cam4: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM7.8 15.4c.9-1.1 1.9-1.1 2.8 0s1.9 1.1 2.8 0 1.9-1.1 2.8 0M9 9.6h.01M15 9.6h.01",
  cam5: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM15.8 16.2s-1.4-1.9-3.8-1.9-3.8 1.9-3.8 1.9M9 9.6h.01M15 9.6h.01",
  sky: "M12 3l1.5 3 3 .5-2.2 2.1.6 3L12 10l-2.9 1.6.6-3L7.5 6.5l3-.5zM5 16l.8 1.6 1.7.3-1.2 1.2.3 1.7L5 20l-1.6.8.3-1.7-1.2-1.2 1.7-.3zM19 14l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2z"
};
const ficon = (n, cls) => icon(n, cls);
const icon = (n, cls) => { const g = s("svg", { viewBox: "0 0 24 24", class: "ic" + (cls ? " " + cls : ""), "aria-hidden": "true" }); g.append(s("path", { d: IC[n] || IC.star })); return g; };
const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.6 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="var(--btn)"/><path d="M16 11.4c-2.9-2-6-2.6-9.5-2.1v12.2c3.5-.5 6.6.1 9.5 2.1M16 11.4c2.9-2 6-2.6 9.5-2.1v12.2c-3.5-.5-6.6.1-9.5 2.1M16 11.4v12.2" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
Object.assign(B, { icon, ficon, GOOGLE, LOGO });

/* ---------- sự kiện ---------- */
const bus = {};
B.on = (ev, fn) => { (bus[ev] = bus[ev] || []).push(fn); };
B.emit = (ev, d) => { (bus[ev] || []).forEach(f => { try { f(d); } catch (e) { console.error(e); } }); };

/* ---------- ngôn ngữ ---------- */
const LANG = {
  en: {
    "Nghiên cứu": "Research", "Tự lực": "Self-reliance", "Học tập": "Study", "Nhật ký": "Journal", "Cộng đồng": "Community", "Cảm hứng": "Inspiration",
    "Cách dùng": "How it works", "Bảng của bạn": "Your dashboard", "Bài kiểm tra": "Tests", "Tổng quan": "Overview",
    "Chuỗi ngày": "Streak", "Thú cưng tập trung": "Focus pet", "Đồng hồ cà chua": "Tomato timer", "Bầu trời ước mơ": "Wish sky", "Ví xu và quà": "Coins & gifts",
    "Thẻ ghi nhớ": "Flashcards", "Kỳ thi": "Exams", "Văn học": "Literature", "Dùng quá mức thì sao?": "What if we overuse it?",
    "Khoảnh khắc": "Moments", "Cảm xúc": "Feelings", "Bảng tin": "Feed", "Tin nhắn": "Messages", "Diễn đàn": "Forum", "Bạn bè": "Friends", "Tấm gương": "Role models",
    "Nhà văn": "Writers", "Hồ sơ": "Profile", "Cài đặt": "Settings", "Quản trị": "Admin", "Phản hồi": "Feedback", "Đăng nhập bằng Google": "Sign in with Google", "Đăng xuất": "Sign out",
    "Trang chủ": "Home", "Khám phá": "Explore", "Xem tất cả": "See all", "Mở": "Open", "Ví xu": "Wallet"
  }
};
B.lang = (() => { try { return localStorage.getItem("sbm-lang") === "en" ? "en" : "vi"; } catch (e) { return "vi"; } })();
B.t = k => (B.lang !== "vi" && LANG[B.lang] && LANG[B.lang][k]) || k;
B.setLang = l => { B.lang = l === "en" ? "en" : "vi"; try { localStorage.setItem("sbm-lang", B.lang); } catch (e) {} document.documentElement.lang = B.lang; buildNav(); route(true); };

/* ---------- nhóm và trang ---------- */
const GROUPS = [
  { id: "g-nghien-cuu", ten: "Nghiên cứu", mo: "Đo khoảng cách giữa điều bạn nghĩ và điều bạn làm được.", icon: "flask",
    views: [["du-doan", "Dự đoán điểm", "Đoán trước giờ làm bài, nhận xu theo độ khớp"], ["bang-cua-ban", "Bảng của bạn", "Độ lệch, sai số và biểu đồ"], ["cach-dung", "Cách dùng", "Bốn bước, ba lần tự kiểm tra"], ["hoi-nguoc", "Hỏi ngược", "Câu lệnh để công cụ hỏi lại bạn"], ["bai-kiem-tra", "Bài tự ghi", "Tự theo dõi, không sinh xu"], ["tong-quan", "Tổng quan", "Tương quan của cả nhóm tham gia"]] },
  { id: "g-tu-luc", ten: "Tự lực", mo: "Giảm phụ thuộc vào máy, từng ngày một.", icon: "flame",
    views: [["chuoi-ngay", "Chuỗi ngày", "Ngọn lửa những ngày ít dùng TTNT"], ["thu-cung", "Thú cưng tập trung", "Học tập trung, bé phản ánh độ tự biết mình"], ["ca-chua", "Đồng hồ cà chua", "Học tập trung, nghỉ đúng lúc"], ["uoc-mo", "Bầu trời ước mơ", "Đặt mục tiêu có hạn chót"], ["vi-xu", "Ví xu và thưởng", "Xu từ độ khớp, đổi tài nguyên học tập"]] },
  { id: "g-hoc-tap", ten: "Học tập", mo: "Học để nhớ, kiểm tra để biết mình thật sự ở đâu.", icon: "book",
    views: [["the-ghi-nho", "Thẻ ghi nhớ", "Học thuộc và tạo bài kiểm tra"], ["ky-thi", "Kỳ thi", "Đếm ngược ngày thi quan trọng"], ["van-hoc", "Văn học", "Dẫn chứng, trích dẫn, nghiên cứu"], ["tu-lieu", "Dùng quá mức thì sao?", "Video, nghiên cứu, báo chí"]] },
  { id: "g-nhat-ky", ten: "Nhật ký", mo: "Ghi lại hành trình, chỉ mình bạn xem được.", icon: "note",
    views: [["nhat-ky", "Nhật ký", "Ghi lại một ngày học"], ["khoanh-khac", "Khoảnh khắc", "Album ảnh hành trình học tập"], ["cam-xuc", "Cảm xúc", "Tự động viên, giải toả"]] },
  { id: "g-cong-dong", ten: "Cộng đồng", mo: "Nơi các bạn cùng học trao đổi với nhau.", icon: "people",
    views: [["bang-tin", "Bảng tin", "Bài viết của cả trường"], ["tin-nhan", "Tin nhắn", "Trò chuyện riêng và nhóm"], ["dien-dan", "Diễn đàn", "Thảo luận chuyện trường lớp"], ["ban-be", "Bạn bè", "Kết bạn bằng mã học sinh"]] },
  { id: "g-cam-hung", ten: "Cảm hứng", mo: "Những người đã tự đi hết con đường của mình.", icon: "bulb",
    views: [["cam-hung", "Tấm gương", "Danh nhân Việt Nam và thế giới"], ["nha-van", "Nhà văn", "Trung đại, hiện đại và thế giới"]] }
];
const EXTRA = { "trang-chu": "Trang chủ", "ho-so": "Hồ sơ", "cai-dat": "Cài đặt", "quan-tri": "Quản trị", "lich-kiem-tra": "Lịch kiểm tra", "doi-chieu": "Đối chiếu điểm" };
const groupOf = v => GROUPS.find(g => g.views.some(x => x[0] === v));
B.GROUPS = GROUPS;

/* ---------- trạng thái và dữ liệu ---------- */
const S = B.state = { mode: "local", fbReady: false, fbError: null, user: null, uid: null, isAdmin: false, banned: false, profile: null, cms: {}, cfg: {}, view: null, arg: null };
const DEFS = {};
B.data = {};
B.defData = (key, norm, cloudPath) => { DEFS[key] = { norm, cloudPath: cloudPath || (uid => "users/" + uid + "/rieng/" + key) }; B.data[key] = norm(); };
const LKEY = k => "sbm2-" + k;
const lget = k => { try { return JSON.parse(localStorage.getItem(LKEY(k))); } catch (e) { return null; } };
const lset = (k, v) => { try { localStorage.setItem(LKEY(k), JSON.stringify(v)); return true; } catch (e) { return false; } };
function loadLocal() { for (const k in DEFS) B.data[k] = DEFS[k].norm(lget(k)); }
const queues = {};
B.save = key => {
  const d = DEFS[key]; if (!d) return Promise.resolve();
  B.emit("data:" + key); B.emit("data", key);
  if (S.mode === "cloud" && S.uid && B.fb) {
    const path = d.cloudPath(S.uid);
    const p = (queues[path] || Promise.resolve()).catch(() => {}).then(() => B.fb.setDoc(B.fb.doc(B.fb.db, path), JSON.parse(JSON.stringify(Object.assign({}, B.data[key], { capNhat: Date.now() })))));
    queues[path] = p;
    return p.catch(e => { console.error(e); toast(e && e.code === "permission-denied" ? "Tài khoản của bạn chưa được phép lưu dữ liệu này." : "Chưa lưu được vì mất kết nối. Hãy thử lại sau giây lát."); });
  }
  if (!lset(key, B.data[key])) toast("Trình duyệt đang chặn việc lưu. Hãy thoát chế độ ẩn danh rồi thử lại.");
  return Promise.resolve();
};

/* ---------- ví (chỉ lưu tư liệu đã mở và phụ kiện; số xu được tính từ bản ghi dự đoán trong xu.js) ---------- */
B.defData("vi", d => {
  d = d && typeof d === "object" ? d : {};
  return { moKhoa: arr(d, "moKhoa").filter(x => typeof x === "string").slice(0, 200), daMo: arr(d, "daMo").filter(x => typeof x === "string").slice(-500),
    chao: d.chao === true, deo: typeof d.deo === "string" ? d.deo : "" };
});
B.xuHienThi = 0;
B.on("data", () => { B.count($("coinNum"), B.xuHienThi); });

/* ---------- hồ sơ cá nhân (riêng tư) ---------- */
B.defData("hoSo", d => {
  d = d && typeof d === "object" ? d : {};
  return { ten: str(d.ten, 40), lop: str(d.lop, 20), ngaySinh: isKey(d.ngaySinh) ? d.ngaySinh : "", hienNgaySinh: d.hienNgaySinh === true, gioiThieu: str(d.gioiThieu, 300),
    avatar: typeof d.avatar === "string" && d.avatar.startsWith("data:image/") && d.avatar.length < 90000 ? d.avatar : "", bia: fid(d.bia) || "" };
});

/* ---------- nội dung có thể chỉnh sửa ---------- */
B.content = key => { const o = S.cms[key]; if (o && Array.isArray(o.ds)) return o.ds; if (o && o.obj) return o.obj; return ND[key]; };

/* ---------- tệp và ảnh ---------- */
let idbP;
const idb = () => idbP || (idbP = new Promise((res, rej) => { const r = indexedDB.open("so-biet-minh", 1); r.onupgradeneeded = () => r.result.createObjectStore("tep"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
async function idbOp(mode, fn) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction("tep", mode); const q = fn(tx.objectStore("tep")); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }); }
const urlCache = new Map();
const blobToB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
const b64ToBlob = (b64, type) => { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type }); };
B.CLOUD_MAX = 700 * 1024;
B.files = {
  async put(blob, meta) {
    meta = meta || {};
    if (S.mode === "cloud" && S.uid) {
      if (blob.size > B.CLOUD_MAX) throw { code: "too_large" };
      const id = newId() + Math.random().toString(36).slice(2, 6);
      await B.fb.setDoc(B.fb.doc(B.fb.db, "tep", id), { chu: S.uid, congKhai: !!meta.congKhai, loai: meta.loai || blob.type || "application/octet-stream", ten: str(meta.ten || "tep", 120), kb: Math.round(blob.size / 1024), data: await blobToB64(blob), at: Date.now() });
      return id;
    }
    const id = newId(); await idbOp("readwrite", st => st.put(blob, id)); return id;
  },
  async blob(id) {
    if (!fid(id)) return null;
    if (S.mode === "cloud" && B.fb) { const sn = await B.fb.getDoc(B.fb.doc(B.fb.db, "tep", id)); if (!sn.exists()) return null; const d = sn.data(); return b64ToBlob(d.data, d.loai); }
    return idbOp("readonly", st => st.get(id));
  },
  async url(id) {
    if (urlCache.has(id)) return urlCache.get(id);
    const p = B.files.blob(id).then(b => b ? (p.dia = URL.createObjectURL(b)) : null).catch(() => null);
    urlCache.set(id, p); return p;
  },
  async del(id) {
    try { if (S.mode === "cloud" && B.fb) await B.fb.deleteDoc(B.fb.doc(B.fb.db, "tep", id)); else await idbOp("readwrite", st => st.delete(id)); } catch (e) {}
    const u = urlCache.get(id); if (u) { Promise.resolve(u).then(x => x && URL.revokeObjectURL(x)); urlCache.delete(id); }
  }
};
/* Mỗi địa chỉ blob giữ cả tệp trong bộ nhớ. Khi đổi trang mà đang giữ quá nhiều thì thu hồi những địa chỉ cũ nhất không còn phần tử nào dùng. */
const URL_GIU = 40;
function donUrl(giu) {
  if (urlCache.size <= giu) return;
  const dung = new Set([...document.querySelectorAll('[src^="blob:"],[href^="blob:"]')].map(e => e.getAttribute("src") || e.getAttribute("href")));
  for (const [id, p] of [...urlCache]) { if (urlCache.size <= giu) break; if (!p.dia || dung.has(p.dia)) continue; URL.revokeObjectURL(p.dia); urlCache.delete(id); }
}
B.files.don = donUrl; B.files.dangGiu = () => urlCache.size;
B.on("route", () => setTimeout(donUrl, 1500, URL_GIU));
B.on("auth", () => setTimeout(donUrl, 1500, 0));
B.mediaEl = (tag, id, attrs) => { const e = h(tag, attrs); B.files.url(id).then(u => { if (u) e.src = u; else e.replaceWith(h("div", { class: "empty", text: "Không mở được tệp này." })); }); return e; };
async function loadBitmap(file) {
  if (window.createImageBitmap) { try { return await createImageBitmap(file); } catch (e) {} }
  return new Promise((res, rej) => { const i = new Image(); const u = URL.createObjectURL(file); i.onload = () => { res(i); URL.revokeObjectURL(u); }; i.onerror = () => rej(new Error("decode")); i.src = u; });
}
B.toJpeg = async (file, max, square, maxBytes, aspect) => {
  const bmp = await loadBitmap(file);
  const w = bmp.width, hh = bmp.height;
  let sx = 0, sy = 0, sw = w, sh = hh;
  if (square) { const m = Math.min(w, hh); sx = (w - m) / 2; sy = (hh - m) / 2; sw = sh = m; }
  else if (aspect) { if (w / hh > aspect) { sw = hh * aspect; sx = (w - sw) / 2; } else { sh = w / aspect; sy = (hh - sh) / 2; } }
  let size = max, q = .86, out;
  for (let i = 0; i < 6; i++) {
    const k = Math.min(1, size / Math.max(sw, sh));
    const c = document.createElement("canvas"); c.width = Math.round(sw * k); c.height = Math.round(sh * k);
    c.getContext("2d").drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
    out = await new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error("encode")), "image/jpeg", q));
    if (!maxBytes || out.size <= maxBytes) break;
    q = Math.max(.5, q - .1); size = Math.round(size * .82);
  }
  return out;
};
B.dataUrl = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });

/* ---------- hộp thoại ---------- */
B.modal = (title, body, opts) => {
  opts = opts || {};
  let closed = false;
  const close = () => { if (closed) return; closed = true; document.removeEventListener("keydown", onKey); wrap.classList.add("closing"); setTimeout(() => wrap.remove(), reduce ? 0 : 230); if (opts.onClose) opts.onClose(); if (back && back.focus) back.focus({ preventScroll: true }); };
  const back = document.activeElement;
  const box = h("div", { class: "box" + (opts.wide ? " wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": title });
  if (title) box.append(h("div", { class: "mh" }, h("h3", { text: title }), h("button", { type: "button", class: "icon-btn", "aria-label": "Đóng", onclick: () => close() }, icon("x"))));
  box.append(body);
  const wrap = h("div", { class: "modal" + (opts.cls ? " " + opts.cls : "") }, box);
  wrap.addEventListener("click", e => { if (e.target === wrap) close(); });
  const onKey = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  $("modalRoot").append(wrap);
  const f = box.querySelector("input,textarea,button:not(.icon-btn)"); if (f && !opts.noFocus) setTimeout(() => f.focus(), 50);
  return { close, box };
};
/* xem ảnh lớn */
B.viewer = (items, i, onDelete) => {
  let k = i;
  const ph = h("div", { class: "photo" }), cap = h("figcaption"), prev = h("button", { class: "glass", type: "button", text: "‹ Trước" }), next = h("button", { class: "glass", type: "button", text: "Sau ›" }), del = h("button", { class: "glass", type: "button", text: "Xoá ảnh" });
  const fig = h("figure", { style: "margin:0" }, ph, cap, h("div", { class: "bar" }, prev, onDelete ? del : null, h("button", { class: "glass", type: "button", text: "Đóng", onclick: () => m.close() }), next));
  const m = B.modal("", fig, { cls: "viewer", noFocus: true });
  const show = () => {
    const it = items[k]; if (!it) return m.close();
    ph.replaceChildren(it.src ? h("img", { src: it.src, alt: it.cap || "Ảnh" }) : B.mediaEl("img", it.tep, { alt: it.cap || "Ảnh" }));
    cap.replaceChildren(it.cap || "", h("small", { text: it.sub || "" }));
    prev.disabled = k <= 0; next.disabled = k >= items.length - 1;
  };
  prev.onclick = () => { if (k > 0) { k--; show(); } }; next.onclick = () => { if (k < items.length - 1) { k++; show(); } };
  let armedT; del.onclick = () => { if (!del.dataset.a) { del.dataset.a = 1; del.textContent = "Bấm lần nữa để xoá"; armedT = setTimeout(() => { delete del.dataset.a; del.textContent = "Xoá ảnh"; }, 3000); return; } clearTimeout(armedT); onDelete(items[k]); items.splice(k, 1); if (k >= items.length) k = items.length - 1; delete del.dataset.a; del.textContent = "Xoá ảnh"; show(); };
  m.box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") prev.click(); if (e.key === "ArrowRight") next.click(); });
  show();
};
B.photoTile = (src, pills, onOpen, cls) => {
  const p = h("div", { class: "photo " + (cls || "sq"), tabindex: "0", role: "button", "aria-label": "Mở ảnh" });
  p.append(typeof src === "string" && /^(blob:|data:|https:)/.test(src) ? h("img", { src, alt: (pills && pills[1]) || "Ảnh", loading: "lazy" }) : B.mediaEl("img", src, { alt: (pills && pills[1]) || "Ảnh", loading: "lazy" }));
  if (pills && pills[0]) p.append(h("span", { class: "pill glass top", text: pills[0] }));
  if (pills && pills[1]) p.append(h("span", { class: "pill glass", text: pills[1] }));
  if (onOpen) { p.addEventListener("click", onOpen); p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(); } }); }
  return p;
};
B.avatarEl = (prof, size) => {
  const cls = "avatar" + (size ? " " + size : "");
  if (prof && prof.avatar) return h("img", { class: cls, src: prof.avatar, alt: "" });
  const name = (prof && prof.ten) || "?";
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return h("span", { class: cls, style: `background:hsl(${hue} 20% 44%)`, text: name.trim().charAt(0).toUpperCase() || "?", "aria-hidden": "true" });
};

/* ---------- phản hồi qua thư ---------- */
B.feedback = () => {
  const to = ND.email, su = encodeURIComponent("Góp ý cho Sổ Biết Mình"), gm = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) + "&su=" + su;
  const copy = h("button", { class: "btn-soft", type: "button", text: "Sao chép địa chỉ" });
  copy.onclick = async () => { try { await navigator.clipboard.writeText(to); toast("Đã sao chép địa chỉ thư."); } catch (e) { const r = document.createRange(); r.selectNodeContents(addr); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast("Hãy nhấn giữ để sao chép."); } };
  const addr = h("b", { text: to, style: "user-select:all;font-size:17px" });
  B.modal("Gửi phản hồi", h("div", { class: "stack" },
    h("p", { class: "hint", text: "Mọi góp ý giúp Sổ Biết Mình tốt hơn đều được trân trọng. Bấm nút dưới để mở trang soạn thư Gmail với địa chỉ nhận đã điền sẵn." }),
    h("a", { class: "btn", href: gm, target: "_blank", rel: "noopener" }, icon("mail"), "Viết thư bằng Gmail"),
    h("a", { class: "btn-soft", href: "mailto:" + to + "?subject=" + su }, "Mở ứng dụng thư khác"),
    h("div", { class: "notice", style: "margin:0" }, h("span", null, "Hoặc gửi đến: ", addr), copy)));
};

/* ---------- điều hướng ---------- */
const VIEWS = {};
B.view = (id, def) => { VIEWS[id] = Object.assign({ inited: false }, def); };
function buildNav() {
  const gbox = $("groups"); gbox.replaceChildren();
  for (const g of GROUPS) {
    const b = h("button", { type: "button", "aria-expanded": "false", "data-g": g.id, text: B.t(g.ten) });
    b.addEventListener("click", () => toggleFly(g, b));
    let ht;
    b.addEventListener("mouseenter", () => { if (!fine) return; clearTimeout(ht); ht = setTimeout(() => { if (!openFly || openFly.g !== g) toggleFly(g, b, true); }, openFly ? 40 : 160); });
    b.addEventListener("mouseleave", () => clearTimeout(ht));
    gbox.append(b);
  }
  $("menuBtn").replaceChildren(icon("menu")); $("menuBtn").onclick = openSheet;
  $("bellBtn").replaceChildren(icon("bell")); renderMe();
  const sb = $("searchBtn"); if (sb) { sb.replaceChildren(icon("search")); sb.onclick = openSearch; }
}
/* ---------- bảng thả xuống kiểu apple.com: một khung duy nhất, chiều cao co giãn, nội dung mờ dần ---------- */
let openFly = null, flyEl = null, flyStage = null, flyScrim = null, flyCloseT = 0, flyHideT = 0;
function flyBuild() {
  if (flyEl) return;
  flyStage = h("div", { class: "fly-stage" });
  flyEl = h("div", { class: "flyout", "aria-hidden": "true" }, h("div", { class: "fly-tint" }), flyStage);
  flyScrim = h("div", { class: "scrim", onclick: () => closeFly() });
  $("flyoutRoot").append(flyScrim, flyEl);
  if (fine) {
    const keep = () => clearTimeout(flyCloseT), leave = () => { clearTimeout(flyCloseT); flyCloseT = setTimeout(() => closeFly(), 260); };
    flyEl.addEventListener("mouseenter", keep); flyEl.addEventListener("mouseleave", leave);
    $("groups").addEventListener("mouseenter", keep); $("groups").addEventListener("mouseleave", () => { if (openFly) leave(); });
  }
}
function flyContent(g) {
  const ul = h("ul");
  g.views.forEach(([v, t, d], i) => ul.append(h("li", { style: "--i:" + (i + 1) }, h("a", { href: "#" + v, onclick: () => closeFly(true) }, h("span", { class: "fi" }, ficon(VICON[v] || "star")), h("span", { class: "ft" }, h("b", { text: B.t(t) }), h("span", { text: d }))))));
  return h("div", { class: "fly-c in" }, h("div", { class: "fhead", style: "--i:0" }, h("h4", { text: B.t(g.ten) }), h("p", { class: "gdesc", style: "margin:0", text: g.mo })), ul);
}
function closeFly(now) {
  clearTimeout(flyCloseT);
  if (!openFly) return;
  openFly.btn.setAttribute("aria-expanded", "false"); openFly = null;
  document.documentElement.classList.remove("fly-open");
  flyEl.classList.remove("open"); flyEl.setAttribute("aria-hidden", "true");
  const c = flyStage.lastElementChild; if (c) c.classList.add("out");
  flyEl.style.setProperty("--fh", "0px");
  clearTimeout(flyHideT); flyHideT = setTimeout(() => { if (!openFly) flyStage.replaceChildren(); }, now ? 0 : 420);
}
function toggleFly(g, btn, hover) {
  flyBuild(); clearTimeout(flyCloseT); clearTimeout(flyHideT);
  if (openFly && openFly.g === g) { if (!hover) closeFly(); return; }
  const was = !!openFly;
  if (openFly) openFly.btn.setAttribute("aria-expanded", "false");
  // nội dung cũ mờ đi thật nhanh, nội dung mới xổ xuống lần lượt
  [...flyStage.children].forEach(x => { x.classList.add("out"); setTimeout(() => x.remove(), 240); });
  const c = flyContent(g); c.classList.toggle("swap", was);
  flyStage.append(c);
  const hgt = c.offsetHeight;
  flyEl.classList.add("open"); flyEl.setAttribute("aria-hidden", "false");
  document.documentElement.classList.add("fly-open");
  requestAnimationFrame(() => flyEl.style.setProperty("--fh", hgt + "px"));
  btn.setAttribute("aria-expanded", "true"); openFly = { g, btn };
}
addEventListener("resize", () => { if (openFly) { const c = flyStage.lastElementChild; if (c) flyEl.style.setProperty("--fh", c.offsetHeight + "px"); } });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeFly(); closeSheet(); } });

/* ---------- bảng danh mục trên điện thoại: trượt mượt, mở từng nhóm như iOS ---------- */
let sheetEl = null;
function closeSheet() {
  const sh = sheetEl; if (!sh) return; sheetEl = null;
  sh.classList.add("closing"); document.documentElement.classList.remove("sheet-open");
  setTimeout(() => sh.remove(), B.reduced ? 0 : 340);
}
function openSheet() {
  if (sheetEl) return closeSheet();
  const close = () => closeSheet();
  const sh = h("div", { class: "sheet", role: "dialog", "aria-modal": "true", "aria-label": "Danh mục" });
  sh.append(h("div", { class: "top" }, h("a", { class: "brand", href: "#trang-chu", onclick: close }, h("i", { class: "logo", html: LOGO }), "Sổ Biết Mình"),
    h("div", { style: "display:flex;gap:6px" }, h("button", { class: "icon-btn", type: "button", "aria-label": "Tìm kiếm", onclick: () => { close(); setTimeout(openSearch, 120); } }, icon("search")), h("button", { class: "icon-btn", type: "button", "aria-label": "Đóng", onclick: close }, icon("x")))));
  let gi = 0;
  const cur = groupOf(S.view);
  const grp = (ten, ic, links, gid) => {
    const i = gi++, open = cur && cur.id === gid;
    const body = h("div", { class: "acc-in" }), acc = h("div", { class: "acc" + (open ? " open" : "") }, body);
    links.forEach(([href, t], k) => body.append(h("a", { href, onclick: close, style: "--i:" + k, class: "#" + S.view === href ? "on" : "" }, h("span", { text: t }))));
    const btn = h("button", { type: "button", class: "acc-h", "aria-expanded": String(!!open) }, icon(ic), h("span", { class: "st", text: ten }), h("i", { class: "chev", "aria-hidden": "true" }));
    btn.onclick = () => {
      const on = !acc.classList.contains("open");
      sh.querySelectorAll(".acc.open").forEach(x => { if (x !== acc) { x.classList.remove("open"); x.previousElementSibling.setAttribute("aria-expanded", "false"); } });
      acc.classList.toggle("open", on); btn.setAttribute("aria-expanded", String(on));
    };
    sh.append(h("section", { class: "sgrp", style: "--i:" + i }, btn, acc));
  };
  for (const g of GROUPS) grp(B.t(g.ten), g.icon, g.views.map(([v, t]) => ["#" + v, B.t(t)]), g.id);
  const me = h("button", { type: "button", class: "acc-h", onclick: () => { close(); setTimeout(() => $("meBtn").click(), 160); } }, icon("gear"), h("span", { class: "st", text: B.t("Cài đặt và tài khoản") }), h("i", { class: "chev", "aria-hidden": "true" }));
  sh.append(h("section", { class: "sgrp", style: "--i:" + gi }, me));
  document.body.append(sh); sheetEl = sh; document.documentElement.classList.add("sheet-open");
}

/* ---------- tìm kiếm nhanh (kính lúp, phím / hoặc Ctrl+K) ---------- */
const fold = x => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
function searchIndex() {
  const out = [], add = (nhom, ten, mo, run, icn) => out.push({ nhom, ten, mo: mo || "", run, icn, k: fold(ten + " " + (mo || "")) });
  for (const g of GROUPS) g.views.forEach(([v, t, d]) => add("Trang", B.t(t), B.t(g.ten) + " · " + d, () => B.go(v), VICON[v]));
  [["ho-so", "Hồ sơ", "user"], ["cai-dat", "Cài đặt", "gear"], ["phan-hoi", "Phản hồi", "chat"]].concat(S.isAdmin ? [["quan-tri", "Quản trị", "flag"]] : []).forEach(([v, t, ic]) => add("Trang", t, "Tài khoản và cài đặt", () => B.go(v), ic));
  if (ND.nhaVan) for (const [k, t] of ND.nhaVanKy || []) (ND.nhaVan[k] || []).forEach(x => add("Nhà văn", x.ten, t + " · " + (x.nam || "") + " · " + (x.tacPham || []).slice(0, 3).join(", "), () => B.openWriter && B.openWriter(k, x.id), "pen"));
  (B.content("camHung") || []).forEach(x => add("Tấm gương", x.ten, x.baiHoc || "", () => B.go("cam-hung"), "star"));
  const v = B.data.vi || { moKhoa: [] };
  (B.content("danChung") || []).filter(x => (v.moKhoa || []).includes(x.id)).forEach(x => add("Dẫn chứng", x.tieuDe, x.chuDe + " · " + (x.noiDung || "").slice(0, 90), () => B.vhOpen && B.vhOpen("danChung"), "book"));
  (B.content("trichDan") || []).filter(x => (v.moKhoa || []).includes(x.id)).forEach(x => add("Trích dẫn", "“" + x.cau.slice(0, 90) + (x.cau.length > 90 ? "…" : "") + "”", x.tacGia, () => B.vhOpen && B.vhOpen("trichDan"), "chat"));
  (B.content("nghienCuu") || []).forEach(x => add("Nghiên cứu", x.tieuDe, x.truong + " · " + x.tacGia, () => window.open(x.url, "_blank", "noopener"), "flask"));
  (B.content("baiBao") || []).forEach(x => add("Bài báo", x.tieuDe, x.nguon, () => window.open(x.url, "_blank", "noopener"), "news"));
  (B.content("tuLieu") || []).forEach(x => add("Tư liệu", x.tieuDe, x.nguon, () => window.open(x.url, "_blank", "noopener"), "search"));
  ((B.data.the && B.data.the.bo) || []).forEach(b => add("Thẻ ghi nhớ", b.ten, (b.mon || "") + " · " + b.the.length + " thẻ", () => B.openDeck && B.openDeck(b.id), "cards"));
  return out;
}
let searchEl = null;
function openSearch() {
  if (searchEl) return;
  closeFly(true);
  const idx = searchIndex();
  const inp = h("input", { type: "search", placeholder: "Tìm trang, nhà văn, dẫn chứng, nghiên cứu…", "aria-label": "Tìm kiếm", autocomplete: "off", spellcheck: "false" });
  const list = h("div", { class: "sr-list", role: "listbox" });
  const box = h("div", { class: "srch", role: "dialog", "aria-modal": "true", "aria-label": "Tìm kiếm" },
    h("div", { class: "sr-panel" }, h("div", { class: "sr-bar" }, icon("search"), inp, h("button", { class: "sr-x", type: "button", text: "Huỷ", onclick: () => closeSearch() })), list));
  box.addEventListener("click", e => { if (e.target === box) closeSearch(); });
  let sel = 0, rows = [];
  const quick = ["Văn học", "Nhà văn", "Thẻ ghi nhớ", "Chuỗi ngày", "Ước mơ", "Nhật ký"];
  const draw = () => {
    const q = fold(inp.value.trim()), words = q.split(/\s+/).filter(Boolean);
    list.replaceChildren(); rows = [];
    if (!words.length) {
      list.append(h("p", { class: "sr-cap", text: "Lối tắt" }));
      const qk = h("div", { class: "sr-quick" });
      quick.forEach(t => { const it = idx.find(x => x.nhom === "Trang" && x.ten === t); if (it) qk.append(h("button", { type: "button", onclick: () => { closeSearch(); it.run(); } }, h("span", { class: "fi" }, ficon(it.icn || "star")), h("span", { text: t }))); });
      list.append(qk, h("p", { class: "sr-tip", text: "Mẹo: nhấn phím / hoặc Ctrl + K ở bất kỳ đâu để mở tìm kiếm." }));
      return;
    }
    const hits = idx.map(x => { let sc = 0; for (const w of words) { const i = x.k.indexOf(w); if (i < 0) return null; sc += i === 0 ? 3 : fold(x.ten).includes(w) ? 2 : 1; } return [sc, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]);
    if (!hits.length) { list.append(h("p", { class: "sr-empty", text: "Không tìm thấy kết quả cho “" + inp.value.trim() + "”." })); return; }
    const groups = {}; hits.forEach(x => (groups[x.nhom] = groups[x.nhom] || []).push(x));
    let n = 0;
    for (const [nm, xs] of Object.entries(groups)) {
      list.append(h("p", { class: "sr-cap", text: nm }));
      xs.slice(0, 8).forEach(x => { const k = n++; const r = h("button", { type: "button", class: "sr-row", role: "option", style: "--i:" + Math.min(k, 10) }, h("span", { class: "fi" }, ficon(x.icn || "star")), h("span", { class: "sr-t" }, h("b", { text: x.ten }), x.mo ? h("small", { text: x.mo }) : null), h("i", { class: "sr-go", text: "↵" })); r.onclick = () => { closeSearch(); x.run(); }; r.onmouseenter = () => { sel = k; mark(); }; rows.push([r, x]); list.append(r); });
    }
    sel = 0; mark();
  };
  const mark = () => rows.forEach(([r], i) => r.classList.toggle("sel", i === sel));
  inp.addEventListener("input", draw);
  inp.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!rows.length) return; sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length; mark(); rows[sel][0].scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter" && rows[sel]) { e.preventDefault(); const x = rows[sel][1]; closeSearch(); x.run(); }
    if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
  });
  document.body.append(box); searchEl = box; document.documentElement.classList.add("search-open");
  draw(); requestAnimationFrame(() => { box.classList.add("on"); inp.focus({ preventScroll: true }); });
}
function closeSearch() {
  const b = searchEl; if (!b) return; searchEl = null;
  b.classList.remove("on"); b.classList.add("closing"); document.documentElement.classList.remove("search-open");
  setTimeout(() => b.remove(), B.reduced ? 0 : 300);
}
B.openSearch = openSearch;
document.addEventListener("keydown", e => {
  const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); searchEl ? closeSearch() : openSearch(); }
  else if (e.key === "/" && !typing && !searchEl) { e.preventDefault(); openSearch(); }
});
function renderMe() {
  const b = $("meBtn"); b.replaceChildren(icon("gear")); b.classList.add("gear-btn");
  b.setAttribute("aria-label", S.user ? "Cài đặt và tài khoản: " + ((S.profile && S.profile.ten) || "") : "Cài đặt và tài khoản");
  if (S.user) b.append(h("span", { class: "me-dot", "aria-hidden": "true" }));
  b.onclick = () => {
    const items = [];
    if (S.user) items.push(["#ho-so", "Hồ sơ", "user"]);
    items.push(["#cai-dat", "Cài đặt", "gear"]);
    if (S.isAdmin || S.vaiTro) items.push(["#lich-kiem-tra", "Lịch kiểm tra", "calendar"]);
    if (S.isAdmin || (S.vaiTro && S.vaiTro.vai === "giaoVien")) items.push(["#doi-chieu", "Đối chiếu điểm", "flag"]);
    if (S.isAdmin) items.push(["#quan-tri", "Quản trị", "shield"]);
    items.push(["#phan-hoi", "Phản hồi", "mail"]);
    const list = h("div", { class: "stack", style: "gap:4px" });
    if (!S.user) list.append(B.signInButton(), h("p", { class: "hint", style: "margin:6px 0 10px", text: S.fbReady ? "Đăng nhập để đồng bộ dữ liệu, kết bạn, nhắn tin và nhận thông báo." : "Trang chưa kết nối máy chủ nên đang lưu dữ liệu trong trình duyệt này." }));
    else list.append(h("div", { class: "person", style: "border:0" }, B.avatarEl(S.profile, "md"), h("div", null, h("b", { text: (S.profile && S.profile.ten) || "" }), h("small", { text: S.user.email || "" }))));
    for (const [href, t, ic] of items) list.append(h("a", { class: "noti", href, onclick: () => m.close() }, icon(ic), h("p", { text: B.t(t) })));
    if (S.user) list.append(h("button", { class: "noti", type: "button", onclick: () => { m.close(); B.signOut(); } }, icon("logout"), h("p", { text: B.t("Đăng xuất") })));
    const m = B.modal(B.t("Cài đặt và tài khoản"), list);
  };
}
B.renderMe = () => renderMe();
B.signInButton = () => {
  const b = h("button", { type: "button", class: "g-btn", html: GOOGLE + "<span>" + esc(B.t("Đăng nhập bằng Google")) + "</span>" });
  b.onclick = () => B.signIn();
  if (!S.fbReady) { b.disabled = true; b.title = "Trang chưa kết nối Firebase"; }
  return b;
};
B.gate = (title, text) => h("div", { class: "card gate" }, h("span", { class: "gi" }, icon("people")), h("h3", { text: title }), h("p", { class: "hint", style: "max-width:46ch", text: text }),
  S.fbReady ? B.signInButton() : h("p", { class: "hint", html: "Trang chưa kết nối máy chủ Firebase. Quản trị viên cần làm theo hướng dẫn cài đặt để bật phần này." }));
const VICON = { "cach-dung": "flag", "du-doan": "target", "hoi-nguoc": "chat", "bang-cua-ban": "chart", "bai-kiem-tra": "edit", "tong-quan": "group", "chuoi-ngay": "flame", "thu-cung": "paw", "ca-chua": "tomato", "uoc-mo": "sparkle", "vi-xu": "coin", "the-ghi-nho": "cards", "ky-thi": "calendar", "van-hoc": "book", "tu-lieu": "search", "nhat-ky": "note", "khoanh-khac": "camera", "cam-xuc": "smile", "bang-tin": "news", "tin-nhan": "chat", "dien-dan": "forum", "ban-be": "user", "cam-hung": "star", "nha-van": "pen" };
/* thanh dưới trên điện thoại: năm mục cố định cho cả trang. Các trang trong nhóm nằm ở một hàng chữ phía trên nội dung. */
const TABS = [["trang-chu", "Trang chủ", "home"], ["g-nghien-cuu", "Nghiên cứu", "target"], ["g-tu-luc", "Tự lực", "flame"], ["g-hoc-tap", "Học tập", "book"], ["", "Thêm", "grid"]];
const lastIn = {}; // trang xem gần nhất trong mỗi nhóm
function buildTabbar() {
  let tb = $("tabbar");
  if (!tb || tb.dataset.lang !== B.lang) {
    if (tb) tb.remove();
    const inn = h("div", { class: "tb-in" });
    tb = h("nav", { class: "tabbar", id: "tabbar", "aria-label": "Điều hướng chính", "data-lang": B.lang }, inn); document.body.append(tb); document.body.classList.add("has-tabbar");
    for (const [id, t, ic] of TABS) {
      const b = h("button", { type: "button", "data-t": id }, icon(ic), h("span", { text: B.t(t) }));
      b.onclick = () => { if (!id) return openSheet(); const g = GROUPS.find(x => x.id === id); B.go(g ? lastIn[id] || g.views[0][0] : id); };
      inn.append(b);
    }
  }
  const g = groupOf(S.view), cur = S.view === "trang-chu" ? "trang-chu" : g && TABS.some(x => x[0] === g.id) ? g.id : "";
  tb.classList.remove("away");
  tb.querySelectorAll("button").forEach(b => { const on = b.dataset.t === cur; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
}
// cuộn xuống thì thanh dưới lùi đi nhường chỗ cho nội dung, cuộn lên thì hiện lại
{
  let y0 = 0;
  addEventListener("scroll", () => {
    const tb = $("tabbar"); if (!tb) return; const y = Math.max(0, scrollY), d = y - y0; if (Math.abs(d) < 12) return; y0 = y;
    tb.classList.toggle("away", d > 0 && y > 160 && S.view !== "trang-chu" && y + innerHeight < document.documentElement.scrollHeight - 80);
  }, { passive: true });
}
function buildLnav(v) {
  const g = groupOf(v); const ln = $("lnav");
  if (g) lastIn[g.id] = S.arg && /^nha-van/.test(S.arg) ? S.arg : v;
  buildTabbar();
  if (!g || g.views.length < 2) { ln.hidden = true; return; }
  ln.hidden = false; $("lnavTitle").textContent = B.t(g.ten);
  const cur = S.arg && /^nha-van/.test(S.arg) ? "nha-van" : v;
  const tabs = $("lnavTabs"); tabs.replaceChildren();
  for (const [id, t] of g.views) tabs.append(h("a", { href: "#" + id, class: id === cur ? "on" : "", text: B.t(t) }));
  const on = tabs.querySelector(".on"); if (on) tabs.scrollLeft = on.offsetLeft - 40;
}
function route(force) {
  let hsh = decodeURIComponent(location.hash.slice(1)) || "trang-chu";
  if (hsh === "phan-hoi") { B.feedback(); history.replaceState(null, "", "#" + (S.view || "trang-chu") + (S.arg ? "-" + S.arg : "")); hsh = S.view || "trang-chu"; if (!force) return; }
  let v = hsh, arg = null;
  if (hsh.startsWith("ho-so-")) { v = "ho-so"; arg = hsh.slice(6); }
  if (/^nha-van/.test(hsh)) { v = "cam-hung"; arg = hsh; }
  if (!$("v-" + v)) v = "trang-chu";
  if (v === S.view && arg === S.arg && !force) return;
  closeFly();
  const prev = S.view && VIEWS[S.view]; if (prev && prev.hide && S.view !== v) prev.hide();
  document.querySelectorAll(".view.on").forEach(x => x.classList.remove("on"));
  const el = $("v-" + v); el.classList.add("on");
  S.view = v; S.arg = arg;
  const gr = groupOf(v); document.body.dataset.g = gr ? gr.id : "";
  B.emit("route", { v, g: gr ? gr.id : "" });
  document.querySelectorAll("#groups button").forEach(b => b.classList.toggle("on", !!groupOf(v) && b.dataset.g === groupOf(v).id));
  buildLnav(v);
  const def = VIEWS[v];
  if (def) { const mount = el.querySelector(".mount") || el; if (!def.inited) { def.inited = true; def.init && def.init(mount); } def.show && def.show(mount, arg); }
  if (!force) window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  observeReveal(el);
  heroActive = v === "trang-chu"; heroK = -1; heroCue = -1; heroBox = null;
  if (heroActive) kickHero();
}
B.refreshLnav = () => buildLnav(S.view);
B.go = v => { if (location.hash === "#" + v) route(true); else location.hash = v; };
B.rerender = () => { const d = VIEWS[S.view]; if (d && d.show) d.show($("v-" + S.view).querySelector(".mount") || $("v-" + S.view), S.arg); };

/* ---------- trang chủ ---------- */
function renderHome() {
  const box = $("homeBento"); if (!box) return;
  const me = B.data.nc || { baiKiemTra: [], ngay: {} };
  const sc = (me.baiKiemTra || []).filter(t => t.thucTe != null), g = avg(sc.map(t => t.duDoan - t.thucTe));
  const st = B.streakInfo ? B.streakInfo(me.ngay || {}, me.mucTieu || 20) : { cur: 0 };
  const exams = ((B.data.kythi && B.data.kythi.ds) || []).filter(x => x.den >= todayKey()).sort((a, b) => a.tu.localeCompare(b.tu));
  const nx = exams[0];
  const daysTo = nx ? Math.max(0, Math.round((parseKey(nx.tu) - parseKey(todayKey())) / 864e5)) : null;
  const stats = {
    "g-nghien-cuu": [g == null ? "" : signed(g), g == null ? "Đoán điểm trước giờ kiểm tra để biết mình đang ở đâu." : "Độ lệch tự tin · " + gapWord(g).toLowerCase(), g == null ? "" : gapClass(g)],
    "g-tu-luc": [st.cur ? String(st.cur) : "", st.cur ? "ngày tự lực liên tiếp" : "Bắt đầu một chuỗi ngày tự học.", ""],
    "g-hoc-tap": [nx ? String(daysTo) : "", nx ? "ngày nữa đến " + nx.ten : "Thẻ ghi nhớ, kỳ thi và tư liệu.", ""],
    "g-nhat-ky": ["", "Ghi lại một ngày học, chỉ mình bạn đọc.", ""],
    "g-cong-dong": ["", S.user ? "Bảng tin, tin nhắn và diễn đàn học sinh." : "Đăng nhập để kết bạn và trò chuyện.", ""],
    "g-cam-hung": ["", "Những người đã tự đi hết con đường của mình.", ""]
  };
  box.replaceChildren();
  for (const gr of GROUPS) {
    const [v, sub, cls] = stats[gr.id];
    box.append(h("a", { class: "tile", href: "#" + gr.views[0][0] }, h("span", { class: "gi" }, icon(gr.icon)), h("h3", { text: B.t(gr.ten) }),
      v ? h("span", { class: "v " + (cls || ""), text: v }) : null, h("span", { class: "s", text: sub })));
  }
}
B.on("data", () => { if (S.view === "trang-chu") renderHome(); });
B.view("trang-chu", { show: renderHome });

/* ---------- Firebase ---------- */
const FBV = "10.12.2", FBBASE = "https://www.gstatic.com/firebasejs/" + FBV + "/";
const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has("gialap");
async function initFirebase() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey || /DIEN_/.test(cfg.apiKey)) return;
  try {
    const [app, auth, fs] = await Promise.all([import(FBBASE + "firebase-app.js"), import(FBBASE + "firebase-auth.js"), import(FBBASE + "firebase-firestore.js")]);
    const a = app.initializeApp(cfg);
    const au = auth.getAuth(a);
    const db = fs.getFirestore(a);
    if (EMU) { auth.connectAuthEmulator(au, "http://127.0.0.1:9099", { disableWarnings: true }); fs.connectFirestoreEmulator(db, "127.0.0.1", 8080); }
    B.fb = Object.assign({}, fs, { db, auth: au, A: auth });
    S.fbReady = true;
    if (EMU) window.__sbmLogin = (email, name) => auth.signInWithCredential(au, auth.GoogleAuthProvider.credential(JSON.stringify({ sub: email.replace(/\W/g, ""), email, email_verified: true, name })));
    loadCms();
    try { await auth.getRedirectResult(au); } catch (e) {}
    auth.onAuthStateChanged(au, u => onAuth(u));
  } catch (e) { console.error(e); S.fbError = e; }
}
async function loadCms() {
  const F = B.fb;
  try {
    const [nd, ch] = await Promise.all([F.getDocs(F.collection(F.db, "noiDung")), F.getDoc(F.doc(F.db, "cauHinh", "chung"))]);
    S.cms = {}; nd.forEach(d => { S.cms[d.id] = d.data(); });
    S.cfg = ch.exists() ? ch.data() : {};
    applyCfg(); B.emit("cms"); B.rerender();
  } catch (e) { console.warn("cms", e); }
}
B.loadCms = loadCms;
function applyCfg() {
  const bn = $("banner"), t = S.cfg && typeof S.cfg.thongBao === "string" ? S.cfg.thongBao.trim() : "";
  bn.hidden = !t; bn.textContent = t;
  const tc = B.content("trangChu");
  if (tc && tc.dong1) { $("heroL1").textContent = tc.dong1; $("heroL2").textContent = tc.dong2 || ""; if (tc.moTa) { $("heroDesc").textContent = tc.moTa; } }
  heroBox = null; if (heroActive) kickHero();
}
B.signIn = async () => {
  if (!S.fbReady) { toast("Trang chưa kết nối máy chủ Firebase."); return; }
  const A = B.fb.A, p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
  try { await A.signInWithPopup(B.fb.auth, p); }
  catch (e) {
    if (e && /popup-blocked|operation-not-supported|popup-closed-by-user/.test(e.code || "")) { if (e.code !== "auth/popup-closed-by-user") await A.signInWithRedirect(B.fb.auth, p); }
    else if (e && e.code === "auth/unauthorized-domain") toast("Tên miền này chưa được thêm vào danh sách cho phép trong Firebase Authentication.");
    else toast("Chưa đăng nhập được. Hãy thử lại.");
  }
};
B.signOut = async () => { try { await B.fb.A.signOut(B.fb.auth); toast("Đã đăng xuất. Dữ liệu sẽ được lưu trong trình duyệt này."); } catch (e) {} };
async function onAuth(u) {
  const F = B.fb;
  stopSubs();
  if (!u) {
    S.user = null; S.uid = null; S.isAdmin = false; S.profile = null; S.mode = "local"; S.banned = false;
    loadLocal(); renderMe(); $("bellBtn").hidden = true; B.emit("auth"); B.emit("data"); B.rerender(); return;
  }
  S.user = u; S.uid = u.uid; S.isAdmin = !!u.email && u.email.toLowerCase() === ND.email && u.emailVerified; S.mode = "cloud";
  try {
    const uref = F.doc(F.db, "users", u.uid);
    let sn = await F.getDoc(uref);
    if (!sn.exists()) { await F.setDoc(uref, { ten: (u.displayName || "Bạn mới").slice(0, 40), lop: "", gioiThieu: "", avatar: "", bia: "", ma: "", ngaySinh: "", taoLuc: Date.now() }); sn = await F.getDoc(uref); }
    S.profile = Object.assign({ uid: u.uid }, sn.data()); B.users.put(u.uid, S.profile);
    const ban = await F.getDoc(F.doc(F.db, "biCam", u.uid)).catch(() => null); S.banned = !!(ban && ban.exists());
    const local = {}; for (const k in DEFS) local[k] = DEFS[k].norm(lget(k));
    const missing = [];
    await Promise.all(Object.keys(DEFS).map(async k => {
      const d = await F.getDoc(F.doc(F.db, DEFS[k].cloudPath(u.uid))).catch(() => null);
      if (d && d.exists()) B.data[k] = DEFS[k].norm(d.data()); else { B.data[k] = DEFS[k].norm(); if (JSON.stringify(local[k]) !== JSON.stringify(DEFS[k].norm())) missing.push(k); }
    }));
    if (!B.data.hoSo.ten && S.profile.ten) B.data.hoSo.ten = S.profile.ten;
    renderMe(); $("bellBtn").hidden = false; subNoti();
    B.emit("auth"); B.emit("data"); B.rerender();
    if (missing.length) offerMigrate(missing, local);
    toast("Xin chào " + (S.profile.ten || "bạn") + "! Dữ liệu của bạn đã được đồng bộ.");
  } catch (e) { console.error(e); toast("Đăng nhập được nhưng chưa tải được dữ liệu. Kiểm tra quy tắc bảo mật Firestore."); }
}
function offerMigrate(keys, local) {
  /* Bài nhật ký và ảnh album gắn với tệp nằm trong IndexedDB của máy này nên không chuyển được; nói rõ trước khi người dùng chọn. */
  const oLai = [local.nhatky && local.nhatky.bai.length ? local.nhatky.bai.length + " bài nhật ký" : "", local.album && local.album.anh.length ? local.album.anh.length + " ảnh trong album" : ""].filter(Boolean).join(" và ");
  keys = keys.filter(k => k !== "nhatky" && k !== "album");
  const giuLai = oLai ? h("div", { class: "notice" }, h("p", { style: "margin:0" }, h("b", { text: "Không chuyển: " + oLai + ". " }), "Phần này vẫn nằm nguyên trong trình duyệt này. Đăng xuất là bạn thấy lại.")) : null;
  if (!keys.length) { if (oLai) toast("Đã đăng nhập. " + oLai[0].toUpperCase() + oLai.slice(1) + " ghi trước đó vẫn nằm trong trình duyệt này; đăng xuất là bạn thấy lại.", 9000); return; }
  const box = h("div", { class: "stack" }, h("p", { class: "hint", text: "Trình duyệt này đang có dữ liệu bạn ghi trước khi đăng nhập: bài tự ghi, chuỗi ngày, thẻ ghi nhớ và các mục khác. Bạn có muốn đưa lên tài khoản không?" }), giuLai);
  const go = h("button", { class: "btn", type: "button", text: "Đưa dữ liệu lên tài khoản" });
  go.onclick = async () => {
    go.disabled = true;
    for (const k of keys) {
      B.data[k] = DEFS[k].norm(JSON.parse(JSON.stringify(local[k]))); await B.save(k);
    }
    m.close(); toast("Đã đưa dữ liệu lên tài khoản." + (oLai ? " Nhật ký và ảnh cũ vẫn nằm trong trình duyệt này." : "")); B.rerender();
  };
  box.append(go, h("button", { class: "btn-soft", type: "button", text: "Để sau", onclick: () => m.close() }));
  const m = B.modal("Dữ liệu trên máy này", box);
}

/* bộ nhớ đệm hồ sơ người dùng */
const ucache = new Map();
B.users = {
  put(uid, p) { ucache.set(uid, Promise.resolve(p)); },
  get(uid) {
    if (!B.fb || !uid) return Promise.resolve(null);
    if (!ucache.has(uid)) ucache.set(uid, B.fb.getDoc(B.fb.doc(B.fb.db, "users", uid)).then(d => d.exists() ? Object.assign({ uid }, d.data()) : { uid, ten: "Người dùng" }).catch(() => ({ uid, ten: "Người dùng" })));
    return ucache.get(uid);
  },
  forget(uid) { ucache.delete(uid); }
};
B.nameEl = (uid, cls) => { const e = h("b", { class: cls || "", text: "…" }); B.users.get(uid).then(p => { e.textContent = (p && p.ten) || "Người dùng"; }); return e; };
B.avatarOf = (uid, size) => { const w = h("span", { style: "display:inline-flex" }, B.avatarEl(null, size)); B.users.get(uid).then(p => w.replaceChildren(B.avatarEl(p, size))); return w; };

/* đăng ký theo dõi; dừng khi đăng xuất */
const SUBS = [];
B.sub = unsub => { SUBS.push(unsub); return unsub; };
function stopSubs() { while (SUBS.length) { try { SUBS.pop()(); } catch (e) {} } }

/* ---------- thông báo ---------- */
let notiList = [];
function subNoti() {
  const F = B.fb;
  B.sub(F.onSnapshot(F.query(F.collection(F.db, "users", S.uid, "thongBao"), F.orderBy("at", "desc"), F.limit(30)), snap => {
    const fresh = snap.docChanges().filter(c => c.type === "added" && !c.doc.data().daDoc && c.doc.data().at > Date.now() - 60000);
    notiList = snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
    const n = notiList.filter(x => !x.daDoc).length;
    const bb = $("bellBtn"); bb.replaceChildren(icon("bell")); if (n) bb.append(h("span", { class: "badge", text: n > 9 ? "9+" : String(n) }));
    for (const c of fresh) { const d = c.doc.data(); B.deviceNotify((d.tenTu || "Sổ Biết Mình"), d.noiDung || "", d.lienKet); }
  }, () => {}));
}
$("bellBtn").addEventListener("click", () => {
  const ex = document.querySelector(".npanel"); if (ex) { ex.remove(); return; }
  const F = B.fb, list = h("div");
  const panel = h("div", { class: "npanel", role: "dialog", "aria-label": "Thông báo" }, h("div", { class: "nh" }, h("h3", { text: "Thông báo" }),
    h("button", { class: "btn-link", type: "button", text: "Đánh dấu đã đọc", onclick: () => { const b = F.writeBatch(F.db); notiList.filter(x => !x.daDoc).forEach(x => b.update(F.doc(F.db, "users", S.uid, "thongBao", x.id), { daDoc: true })); b.commit(); panel.remove(); } })), list);
  if (!notiList.length) list.append(h("p", { class: "empty", text: "Chưa có thông báo nào." }));
  for (const x of notiList) list.append(h("button", { type: "button", class: "noti" + (x.daDoc ? "" : " new"), onclick: () => { F.updateDoc(F.doc(F.db, "users", S.uid, "thongBao", x.id), { daDoc: true }).catch(() => {}); panel.remove(); if (x.lienKet) B.go(x.lienKet); } },
    B.avatarOf(x.tu, "md"), h("div", null, h("p", null, h("b", { text: (x.tenTu || "") + " " }), x.noiDung || ""), h("small", { text: ago(x.at || Date.now()) }))));
  document.body.append(panel);
  setTimeout(() => document.addEventListener("click", function off(e) { if (!panel.contains(e.target) && e.target !== $("bellBtn")) { panel.remove(); document.removeEventListener("click", off); } }), 0);
});
B.notify = (toUid, data) => {
  if (!S.uid || !toUid || toUid === S.uid || !B.fb) return;
  const F = B.fb;
  F.addDoc(F.collection(F.db, "users", toUid, "thongBao"), Object.assign({ tu: S.uid, tenTu: (S.profile && S.profile.ten) || "", at: Date.now(), daDoc: false }, data)).catch(() => {});
};
let swReg = null;
B.deviceNotify = (title, body, link) => {
  let on = false; try { on = localStorage.getItem("sbm-noti") === "on"; } catch (e) {}
  if (!on || !("Notification" in window) || Notification.permission !== "granted" || !document.hidden) return;
  const opt = { body, icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { link: link || "" }, tag: "sbm-" + Date.now() };
  if (swReg) swReg.showNotification(title, opt).catch(() => {}); else try { new Notification(title, opt); } catch (e) {}
};
B.enableDeviceNoti = async () => {
  if (!("Notification" in window)) { toast("Trình duyệt này không hỗ trợ thông báo. Trên iPhone, hãy thêm trang vào Màn hình chính trước."); return false; }
  const p = await Notification.requestPermission();
  if (p !== "granted") { toast("Bạn chưa cho phép thông báo. Có thể bật lại trong cài đặt trình duyệt."); return false; }
  try { localStorage.setItem("sbm-noti", "on"); } catch (e) {}
  toast("Đã bật thông báo trên thiết bị này."); return true;
};

/* ---------- hiệu ứng ---------- */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; B.reduced = reduce;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
document.addEventListener("keydown", e => { if (e.key === "Tab") document.documentElement.classList.add("kbd"); });
document.addEventListener("pointerdown", () => document.documentElement.classList.remove("kbd"));
let io;
function observeReveal(root) {
  if (!io) { document.querySelectorAll(".reveal").forEach(e => e.classList.add("shown")); return; }
  root.querySelectorAll(".reveal:not(.shown)").forEach(e => io.observe(e));
}
function initEffects() {
  if (!reduce) document.documentElement.classList.add("motion");
  if ("IntersectionObserver" in window && !reduce) io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("shown"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -6% 0px" });
  if (reduce || !fine) return;
  document.documentElement.classList.add("fx");
  let pmE = null, pmRaf = 0;
  document.addEventListener("pointermove", e => { pmE = e; if (!pmRaf) pmRaf = requestAnimationFrame(() => { pmRaf = 0; spotMove(pmE); }); }, { passive: true });
  const spotMove = e => {
    const t = e.target.closest && e.target.closest(".spot, .lift"); if (!t) return;
    const r = t.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    t.style.setProperty("--mx", mx + "px"); t.style.setProperty("--my", my + "px");
    if (t.classList.contains("lift")) {
      const px = mx / r.width - .5, py = my / r.height - .5, k = Math.min(1, 260 / Math.max(r.width, r.height));
      t.style.setProperty("--ry", (px * 8 * k).toFixed(2) + "deg"); t.style.setProperty("--rx", (-py * 8 * k).toFixed(2) + "deg");
      t.style.setProperty("--lx2", (px * 6).toFixed(1) + "px"); t.style.setProperty("--ly2", (-6 + py * 4).toFixed(1) + "px");
    }
  };
  document.addEventListener("pointerout", e => {
    const t = e.target.closest && e.target.closest(".lift");
    if (t && !t.contains(e.relatedTarget)) ["--rx", "--ry", "--lx2", "--ly2"].forEach(p => t.style.removeProperty(p));
  });
  /* kính lỏng trên ảnh */
  const lens = h("div", { class: "lens", "aria-hidden": "true" });
  const chromium = !!(navigator.userAgentData && navigator.userAgentData.brands && navigator.userAgentData.brands.some(b => /Chromium/.test(b.brand)));
  if (chromium) {
    try {
      const N = 160, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), im = x.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const nx = (i + .5) / N * 2 - 1, ny = (j + .5) / N * 2 - 1, d = Math.hypot(nx, ny); let dx = 0, dy = 0;
        if (d < 1) { const e2 = Math.pow(Math.max(0, (d - .4) / .6), 2.2); dx = -nx / (d || 1) * e2; dy = -ny / (d || 1) * e2; }
        const k = (j * N + i) * 4; im.data[k] = 128 + dx * 127; im.data[k + 1] = 128 + dy * 127; im.data[k + 2] = 128; im.data[k + 3] = 255;
      }
      x.putImageData(im, 0, 0); $("lgMap").setAttribute("href", c.toDataURL()); lens.classList.add("refract");
    } catch (e) {}
  }
  let host = null, lx = 0, ly = 0, clx = 0, cly = 0, lraf = 0;
  const ltick = () => { clx += (lx - clx) * .22; cly += (ly - cly) * .22; lens.style.setProperty("--lx", clx.toFixed(1) + "px"); lens.style.setProperty("--ly", cly.toFixed(1) + "px"); lraf = Math.abs(lx - clx) + Math.abs(ly - cly) > .3 ? requestAnimationFrame(ltick) : 0; };
  document.addEventListener("pointerover", e => {
    const p = e.target.closest && e.target.closest(".photo"); if (!p || p === host) return;
    host = p; const r = p.getBoundingClientRect(); lx = clx = e.clientX - r.left; ly = cly = e.clientY - r.top;
    lens.style.setProperty("--lx", lx + "px"); lens.style.setProperty("--ly", ly + "px"); lens.classList.remove("on"); p.append(lens);
    requestAnimationFrame(() => lens.classList.add("on"));
  });
  document.addEventListener("pointermove", e => { if (!host) return; const r = host.getBoundingClientRect(); lx = e.clientX - r.left; ly = e.clientY - r.top; if (!lraf) lraf = requestAnimationFrame(ltick); }, { passive: true });
  document.addEventListener("pointerout", e => { if (host && !host.contains(e.relatedTarget)) { lens.classList.remove("on"); host = null; } });
}

if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
/* ---------- phần mở đầu: một học sinh đứng trước cái bóng của chính mình ----------
   Cảnh được dựng 3D và tính ánh sáng theo vật lý, rồi lưu thành 24 khung hình tường (đèn lùi xa dần, bóng thu lại)
   và hình người tách riêng cho nét. Cuộn trang thì chuyển khung; khi bóng đã bằng người, một nét thước chạy từ sàn lên đỉnh đầu.
   Chỉ vẽ lại khi có gì thay đổi; đứng yên thì không tốn pin. */
let heroActive = false, heroRaf = 0, heroP = 0, heroIn = 0, heroBox = null, heroLast = 0, heroK = -1, heroCue = -1, heroRule = 0, heroPal = null, grain = null;
B.isDark = () => document.documentElement.dataset.theme === "dark";
const smooth = t => t * t * (3 - 2 * t);
/* kích thước thật của cảnh, tính bằng mét: khung tường và khung người; chân, đỉnh đầu là tỉ lệ theo chiều cao khung người */
const CANH = { khung: 24, trai: 6.2, phai: 4.2, duoi: 1.4, tren: 6.8, nguoiR: 1.1, nguoiC: 1.82, nguoiD: .12, chan: .0638, dinh: .872 };
CANH.cao = (CANH.dinh - CANH.chan) * CANH.nguoiC; CANH.goc = CANH.chan * CANH.nguoiC - CANH.nguoiD;
const heroSets = {};
function heroSet(dk) {
  const n = dk ? "toi" : "sang"; if (heroSets[n]) return heroSets[n];
  const S0 = heroSets[n] = { tuong: [], nguoi: [], sau: false }, p = "assets/anh/mo-dau/", nap = (f, cao) => { const im = new Image(); im.decoding = "async"; if (cao) im.fetchPriority = "high"; im.onload = () => { im.ok = true; if (heroActive) kickHero(); }; im.src = p + f + ".webp"; return im; };
  S0.tuong[0] = nap(n + "-00", true); S0.nguoi = [nap("nguoi-" + n + "-0", true), nap("nguoi-" + n + "-1")];
  // các khung còn lại chỉ tải sau khi trang đã hiện; máy nhỏ hoặc bật tiết kiệm dữ liệu thì tải ít khung hơn, ở giữa được hoà vào nhau
  S0.them = () => { if (S0.sau) return; S0.sau = true; const c = navigator.connection, b = c && c.saveData ? 6 : innerWidth < 860 ? 2 : 1, last = CANH.khung - 1, ds = [last]; for (let i = b; i < last; i += b) ds.push(i); for (const i of ds) S0.tuong[i] = nap(n + "-" + String(i).padStart(2, "0")); };
  return S0;
}
function palette() { const cs = getComputedStyle(document.documentElement); heroPal = { dk: B.isDark(), ink: cs.getPropertyValue("--hero-ink").trim(), font: getComputedStyle(document.body).fontFamily }; }
function kickHero() { if (!heroRaf) heroRaf = requestAnimationFrame(drawHero); }
function heroProgress() {
  const hero = $("hero"); if (!hero || hero.classList.contains("static")) return 0;
  const r = hero.getBoundingClientRect(), stick = hero.querySelector(".hero-stick").offsetHeight;
  return clamp(-r.top / Math.max(1, r.height - stick), 0, 1);
}
// chia khung thành vùng chữ và vùng tường, để bóng không bao giờ cụt đầu hay nằm dưới chữ
function heroLayout(W, H) {
  const c = $("heroCanvas").getBoundingClientRect(), q = sel => document.querySelector(sel).getBoundingClientRect();
  const st = q(".hero .stage-text"), h1 = q(".hero h1"), cta = q(".hero .cta"), wide = W >= 860;
  const top = wide ? H * .07 : q(".hero .stage-text p").top - c.top + $("heroDesc").scrollHeight + 10, floor = wide ? H * .87 : cta.top - c.top - 26;
  const left = wide ? Math.max(st.right, h1.right) - c.left + 24 : 0, fig = Math.min(Math.max(wide ? 120 : 36, (floor - top) / 2.42), wide ? (W - left) / 2.2 : W * .42);
  heroBox = { wide, floor, fig, chu: wide ? left - 24 : top - 10, fx: wide ? left + (W - left) * .36 : W * .36 };
}
// màn hình rộng hoặc cao hơn khung ảnh: chỉ kéo giãn dải mép (tường trơn), phần giữa có bóng giữ nguyên tỉ lệ
function drawFrame(ctx, im, x, y, w, h, W, H) {
  const iw = im.naturalWidth, ih = im.naturalHeight, chia = (o, d, D, a, b) => [[0, a, o > 0 ? 0 : o, o + d * a], [a, 1 - b, o + d * a, o + d * (1 - b)], [1 - b, 1, o + d * (1 - b), Math.max(o + d, D)]];
  if (x <= 0 && y <= 0 && x + w >= W && y + h >= H) return ctx.drawImage(im, x, y, w, h);
  for (const [u0, u1, x0, x1] of chia(x, w, W, .14, .12)) for (const [v0, v1, y0, y1] of chia(y, h, H, .16, .06)) ctx.drawImage(im, u0 * iw, v0 * ih, (u1 - u0) * iw, (v1 - v0) * ih, x0, y0, x1 - x0, y1 - y0);
}
function drawHero(now) {
  heroRaf = 0;
  const cv = $("heroCanvas"); if (!cv || !heroActive) return;
  const hr = $("hero").getBoundingClientRect(); if (hr.bottom < 0 || hr.top > innerHeight) { heroLast = 0; return; }
  if (!heroPal) palette();
  const dpr = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight, dt = heroLast ? Math.min(.05, (now - heroLast) / 1000) : .016; heroLast = now;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); heroBox = null; }
  if (!heroBox) heroLayout(W, H);
  const P = heroPal, set = heroSet(P.dk), t0 = set.tuong[0], ready = t0.ok && set.nguoi[0].ok;
  if (ready && document.readyState === "complete") set.them(); else if (ready) addEventListener("load", set.them, { once: true });
  const ease = (a, b, k) => Math.abs(b - a) < .0008 ? b : a + (b - a) * (reduce ? 1 : 1 - Math.pow(1 - k, dt * 60));
  const target = heroProgress(); heroP = ease(heroP, target, .14); if (ready) heroIn = reduce ? 1 : Math.min(1, heroIn + dt / 1.1);
  // cuộn từ 4% tới 60%: đèn lùi xa và mờ dần, bóng thu về đúng chiều cao thật
  const down = smooth(clamp((heroP - .04) / .56, 0, 1)), { fx, floor, fig } = heroBox, m = fig / CANH.cao, ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = "high"; ctx.clearRect(0, 0, W, H);
  if (ready) {
    const gy = floor + CANH.goc * m, x = fx - CANH.trai * m, y = gy - CANH.tren * m, w = (CANH.trai + CANH.phai) * m, h = (CANH.duoi + CANH.tren) * m, f = down * (CANH.khung - 1);
    let lo = 0, hi = -1; for (let i = 0; i < CANH.khung; i++) if (set.tuong[i] && set.tuong[i].ok) { if (i <= f) lo = i; else if (hi < 0) hi = i; }
    ctx.globalAlpha = 1; drawFrame(ctx, set.tuong[lo], x, y, w, h, W, H);
    if (hi > 0 && f > lo) { ctx.globalAlpha = (f - lo) / (hi - lo); drawFrame(ctx, set.tuong[hi], x, y, w, h, W, H); }
    // ảnh tường lưu dạng xám cho mịn; ở đây phủ tông ấm: vùng bóng ngả nâu, vùng sáng ngả giấy
    const phu = (op, mau) => { ctx.globalCompositeOperation = op; ctx.fillStyle = mau; ctx.fillRect(0, 0, W, H); };
    ctx.globalAlpha = 1; if (!P.dk) phu("screen", "#2c1b0a"); phu("multiply", P.dk ? "#fff5e6" : "#fffbf4"); ctx.globalCompositeOperation = "source-over";
    // tường chuyển êm về phía chữ (sẫm hơn ở nền tối, sáng hơn ở nền sáng) để chữ luôn rõ
    { const { wide, chu } = heroBox, c = P.dk ? "14,13,12," : "250,247,241,", A = P.dk ? (wide ? .78 : .52) : .5, end = wide ? Math.max(chu + 60, fx - fig * .3) : chu + fig * .9, g = wide ? ctx.createLinearGradient(0, 0, end, 0) : ctx.createLinearGradient(0, 0, 0, end), q = clamp((chu - (wide ? 60 : 24)) / end, .1, .9);
      g.addColorStop(0, `rgba(${c}${A})`); g.addColorStop(q, `rgba(${c}${A * .92})`); for (const t of [.25, .5, .75]) g.addColorStop(q + (1 - q) * t, `rgba(${c}${(A * .92 * (1 - smooth(t))).toFixed(3)})`); g.addColorStop(1, `rgba(${c}0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const nx = fx - CANH.nguoiR * m / 2, ny = gy - (CANH.nguoiC - CANH.nguoiD) * m, nw = CANH.nguoiR * m, nh = CANH.nguoiC * m;
    ctx.globalAlpha = 1; ctx.drawImage(set.nguoi[0], nx, ny, nw, nh);
    if (down > 0 && set.nguoi[1].ok) { ctx.globalAlpha = down; ctx.drawImage(set.nguoi[1], nx, ny, nw, nh); }
    // hạt rất mịn để mảng tường chuyển màu êm, không bị sọc
    if (!grain) { const g = document.createElement("canvas"); g.width = g.height = 192; const q = g.getContext("2d"), im = q.createImageData(192, 192); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() * 6; } q.putImageData(im, 0, 0); grain = ctx.createPattern(g, "repeat"); }
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = grain; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  cv.style.opacity = smooth(heroIn);
  // thước đo chiều cao thật: chạy 1,5 giây từ sàn lên, dừng 0,5 giây rồi mới hiện chữ
  const off = down > .985; heroRule = reduce ? 0 : clamp(heroRule + (off ? dt : -dt * 4), 0, 2.6);
  if (heroRule > 0) {
    const e = smooth(clamp(heroRule / 1.5, 0, 1)), lab = clamp((heroRule - 2) / .5, 0, 1), x = Math.round(fx - fig * .36) + .5, y = floor - fig * e;
    ctx.strokeStyle = ctx.fillStyle = P.ink; ctx.globalAlpha = .8; ctx.lineWidth = 1; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, floor); ctx.lineTo(x, y);
    for (let i = 0; i <= 10; i++) if (i / 10 <= e + .001) { const yy = floor - fig * i / 10; ctx.moveTo(x, yy); ctx.lineTo(x - (i % 5 ? 4 : 8), yy); }
    ctx.stroke();
    if (lab > 0) {
      ctx.globalAlpha = lab * .8; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(x + 4, floor - fig); ctx.lineTo(x + 4 + (fig * .3 - 8) * lab, floor - fig); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = lab * .92; ctx.font = "500 13px " + P.font; ctx.textAlign = "left"; ctx.fillText("chiều cao thật", x - 8, floor - fig - 14);
    }
    ctx.globalAlpha = 1;
  }
  // chữ theo tiến độ; câu cuối chỉ hiện sau khi thước đã đo xong
  const k = heroP < .07 ? 0 : heroP < .34 ? 1 : heroP < .7 || heroRule < 2 ? 2 : 3;
  if (k !== heroK) { heroK = k; document.querySelectorAll(".stage-text p").forEach(el => el.classList.toggle("off", +el.dataset.k !== k)); }
  const cueOn = heroP > .03 ? 0 : 1; if (cueOn !== heroCue) { heroCue = cueOn; const cue = $("scrollCue"); if (cue) cue.style.opacity = cueOn; }
  const moving = heroP !== target || (ready && heroIn < 1) || (off ? heroRule < 2.6 : heroRule > 0);
  if (heroActive && !reduce && moving) heroRaf = requestAnimationFrame(drawHero); else heroLast = 0;
}
function initHero() {
  const hero = $("hero");
  if (reduce) { hero.classList.add("static"); }
  addEventListener("scroll", () => { if (heroActive) kickHero(); }, { passive: true });
  const re = () => { heroBox = null; if (heroActive) kickHero(); }; addEventListener("resize", re);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
  const th = () => { heroPal = null; re(); };
  new MutationObserver(th).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && heroActive) kickHero(); });
}

/* ---------- đồng hồ chung ---------- */
B.ticks = [];
setInterval(() => { for (const f of B.ticks) { try { f(); } catch (e) { console.error(e); } } }, 250);

/* ---------- khởi động ---------- */
B.start = () => {
  document.documentElement.lang = B.lang;
  window.sbmTheme();
  loadLocal(); buildNav(); initEffects(); initHero();
  $("coinNum").textContent = String(B.xuHienThi);
  applyCfg();
  B.emit("ready");
  // chuyển trang mượt bằng View Transitions: nội dung cũ mờ đi, nội dung mới trượt nhẹ lên (trình duyệt không hỗ trợ thì chuyển như cũ)
  const canVT = !!document.startViewTransition && !reduce;
  if (canVT) document.documentElement.classList.add("vt");
  addEventListener("hashchange", () => {
    if (canVT && S.view && !document.hidden) {
      try { const vt = document.startViewTransition(() => route()); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(pr => pr && pr.catch(() => {})); return; } catch (e) {}
    }
    route();
  });
  route(true);
  if ("serviceWorker" in navigator && !window.claude && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").then(r => { swReg = r; }).catch(() => {});
  initFirebase();
};
})();
