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
Object.assign(B, { $, pad, keyOf, isKey, parseKey, todayKey, addDays, dm, dmy, longDay, num, signed, avg, clamp, newId, mmss, kb, hhmm, ago, h, s, frag, esc, toast, msg, armed, parseScore, gapClass, gapWord, ttntLabel, shuffle, str, int, arr, fid });

/* ---------- biểu tượng ---------- */
const IC = {
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM12 7v5l3.2 2", chart: "M4 20V11M10 20V5M16 20v-6M21 20H3", coin: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM14.8 9.2c-.5-.9-1.5-1.4-2.8-1.4-1.6 0-2.7.8-2.7 2s1.1 1.7 2.7 2.1 2.9.9 2.9 2.2-1.2 2.1-2.9 2.1c-1.4 0-2.4-.6-2.9-1.5M12 6.2v1.6M12 16.2v1.6",
  cards: "M4 8h12v12H4zM8 4h12v12", calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 10.2a3.4 3.4 0 1 0 0 6.8a3.4 3.4 0 1 0 0-6.8z",
  smile: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM8.5 14c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2M9 9.6v.1M15 9.6v.1", news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 16h3",
  pen: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3", sparkle: "M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  flask: "M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3M7.5 15h9",
  flame: "M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.2-4 2.2-5.2.4 1.6 1 2.4 1.8 2.7-.5-2.6 0-5.3 1-7.5z",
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
  sky: "M12 3l1.5 3 3 .5-2.2 2.1.6 3L12 10l-2.9 1.6.6-3L7.5 6.5l3-.5zM5 16l.8 1.6 1.7.3-1.2 1.2.3 1.7L5 20l-1.6.8.3-1.7-1.2-1.2 1.7-.3zM19 14l.6 1.2 1.3.2-1 .9.3 1.3-1.2-.6-1.2.6.3-1.3-1-.9 1.3-.2z"
};
/* biểu tượng đặc, bo tròn mềm (thanh mục, ô trang chủ) */
const ICF = {
  flask: "M9 2.5h6a1 1 0 1 1 0 2h-.5v4.3l5 9.1A2.2 2.2 0 0 1 17.6 21H6.4a2.2 2.2 0 0 1-1.9-3.1l5-9.1V4.5H9a1 1 0 0 1 0-2zM10.4 15.4a1.3 1.3 0 1 0 0 .1zM14 17.6a1 1 0 1 0 0 .1z",
  flame: "M12.2 2.4c.6 2.9 3.3 4.5 4.7 6.7 1 1.5 1.5 3 1.5 4.7A6.3 6.3 0 0 1 12 20.2a6.3 6.3 0 0 1-6.3-6.3c0-2.3 1-4.1 2.4-5.4.3 1.6 1 2.7 2.2 3.1-.6-2.9.3-6.2 1.9-9.2z",
  book: "M3 5.2c2.9-.9 5.9-.6 8.2 1v13.1c-2.4-1.4-5.3-1.7-8.2-.9zM21 5.2c-2.9-.9-5.9-.6-8.2 1v13.1c2.4-1.4 5.3-1.7 8.2-.9z",
  note: "M6.5 2.5h7.8l5.2 5.2V19a2.5 2.5 0 0 1-2.5 2.5h-10.5A2.5 2.5 0 0 1 4 19V5a2.5 2.5 0 0 1 2.5-2.5zM13.6 3.6V7a1 1 0 0 0 1 1h3.8zM8 12h8v1.7H8zM8 15.6h5.5v1.7H8z",
  people: "M8.5 11.2a3.3 3.3 0 1 0 0-6.6 3.3 3.3 0 0 0 0 6.6zM16.2 10.6a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM2.6 19c.4-3.4 2.9-5.8 5.9-5.8s5.5 2.4 5.9 5.8c.1.6-.4 1-1 1h-9.8c-.6 0-1.1-.4-1-1zM15.7 20h4.8c.6 0 1.1-.5 1-1.1-.4-2.8-2.5-4.8-5.1-4.8-.9 0-1.7.2-2.4.6 1 1.2 1.6 2.7 1.8 4.4 0 .3 0 .6-.1.9z",
  group: "M8.5 11.2a3.3 3.3 0 1 0 0-6.6 3.3 3.3 0 0 0 0 6.6zM16.2 10.6a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM2.6 19c.4-3.4 2.9-5.8 5.9-5.8s5.5 2.4 5.9 5.8c.1.6-.4 1-1 1h-9.8c-.6 0-1.1-.4-1-1zM15.7 20h4.8c.6 0 1.1-.5 1-1.1-.4-2.8-2.5-4.8-5.1-4.8-.9 0-1.7.2-2.4.6 1 1.2 1.6 2.7 1.8 4.4 0 .3 0 .6-.1.9z",
  bulb: "M12 2.4a6.6 6.6 0 0 1 4 11.8c-.7.5-1.1 1.3-1.1 2.2v.7H9.1v-.7c0-.9-.4-1.7-1.1-2.2A6.6 6.6 0 0 1 12 2.4zM9.4 18.6h5.2v.8a2.1 2.1 0 0 1-2.1 2.1h-1a2.1 2.1 0 0 1-2.1-2.1z",
  flag: "M5 3.2a1 1 0 0 1 1 1V21a1 1 0 1 1-2 0V4.2a1 1 0 0 1 1-1zM7 4.4h10.7c.8 0 1.2.9.7 1.5l-2 2.7 2 2.7c.5.6.1 1.5-.7 1.5H7z",
  chart: "M4 13.5a1.6 1.6 0 0 1 3.2 0V19a1.6 1.6 0 0 1-3.2 0zM10.4 6.5a1.6 1.6 0 0 1 3.2 0V19a1.6 1.6 0 0 1-3.2 0zM16.8 10a1.6 1.6 0 0 1 3.2 0v9a1.6 1.6 0 0 1-3.2 0z",
  edit: "M16.8 3.6a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L9.2 18.4l-4.6 1.2a.8.8 0 0 1-1-1l1.2-4.6z",
  paw: "M4.6 10.4a1.7 2.1 0 1 0 3.4 0a1.7 2.1 0 1 0-3.4 0zM7.8 7.2a1.8 2.3 0 1 0 3.6 0a1.8 2.3 0 1 0-3.6 0zM12.6 7.2a1.8 2.3 0 1 0 3.6 0a1.8 2.3 0 1 0-3.6 0zM16 10.4a1.7 2.1 0 1 0 3.4 0a1.7 2.1 0 1 0-3.4 0zM12 12.2c2.9 0 5.3 2.6 5.3 4.9 0 1.6-1.3 2.6-2.8 2.6-1 0-1.6-.5-2.5-.5s-1.5.5-2.5.5c-1.5 0-2.8-1-2.8-2.6 0-2.3 2.4-4.9 5.3-4.9z",
  tomato: "M12 7.6c4.4 0 7.6 2.7 7.6 6.4S16.4 20.6 12 20.6 4.4 17.7 4.4 14 7.6 7.6 12 7.6zM11.2 3.4a.8.8 0 0 1 1.6 0v2.3c.9-.6 2-.9 3.2-.9-.5 1.5-1.8 2.5-3.3 2.7H11.3C9.8 7.3 8.5 6.3 8 4.8c1.2 0 2.3.3 3.2.9z",
  sparkle: "M10 3l1.6 4.9 4.9 1.6-4.9 1.6L10 16l-1.6-4.9-4.9-1.6 4.9-1.6zM18 13l.8 2.2 2.2.8-2.2.8L18 19l-.8-2.2-2.2-.8 2.2-.8z",
  coin: "M12 2.6a9.4 9.4 0 1 1 0 18.8 9.4 9.4 0 0 1 0-18.8zM12 7.4l1.4 2.9 3.2.4-2.3 2.2.6 3.1L12 14.5l-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z",
  cards: "M8 3.4h10a2.2 2.2 0 0 1 2.2 2.2V15a2.2 2.2 0 0 1-1.7 2.1V7.6a2.2 2.2 0 0 0-2.2-2.2H5.9A2.2 2.2 0 0 1 8 3.4zM5 7h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z",
  calendar: "M7 2.5a1 1 0 0 1 1 1V5h8V3.5a1 1 0 1 1 2 0V5h.5A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5H6V3.5a1 1 0 0 1 1-1zM5 10v8.5c0 .3.2.5.5.5h13c.3 0 .5-.2.5-.5V10zM7 12h2.2v2.2H7zM10.9 12h2.2v2.2h-2.2zM14.8 12H17v2.2h-2.2zM7 15.6h2.2v2.2H7zM10.9 15.6h2.2v2.2h-2.2z",
  search: "M10.5 3a7.5 7.5 0 0 1 6 12l4.2 4.2a1.2 1.2 0 0 1-1.7 1.7L14.8 16.7A7.5 7.5 0 1 1 10.5 3zM10.5 5.4a5.1 5.1 0 1 0 0 10.2 5.1 5.1 0 0 0 0-10.2z",
  camera: "M9.2 4h5.6l1.6 2.2H19a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 19 20.2H5a2.5 2.5 0 0 1-2.5-2.5v-9A2.5 2.5 0 0 1 5 6.2h2.6zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  smile: "M12 2.5a9.5 9.5 0 1 1 0 19 9.5 9.5 0 0 1 0-19zM9 8.6a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM15 8.6a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zM7.8 13.6c.9 2 2.4 3.1 4.2 3.1s3.3-1.1 4.2-3.1z",
  news: "M4.5 4h11A1.5 1.5 0 0 1 17 5.5V8h2.5A1.5 1.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-12A1.5 1.5 0 0 1 4.5 4zM6.5 7.5v3h7v-3zM6.5 13h7v1.5h-7zM6.5 16h5v1.5h-5z",
  chat: "M12 3.5c5 0 9 3.2 9 7.3s-4 7.3-9 7.3c-.9 0-1.8-.1-2.7-.3L5 20l1.1-3.7C4.2 15 3 13 3 10.8 3 6.7 7 3.5 12 3.5z",
  forum: "M10 3c4.4 0 8 2.8 8 6.3s-3.6 6.3-8 6.3c-.7 0-1.4-.1-2.1-.2L4 17l.9-3.1C3.1 12.8 2 11.2 2 9.3 2 5.8 5.6 3 10 3zM19.5 9.8c1.6 1 2.5 2.5 2.5 4.1 0 1.5-.8 2.9-2.1 3.8l.6 2.3-2.8-1.2c-.6.1-1.1.2-1.7.2-2 0-3.8-.7-5-1.8 4.2-.1 7.9-2.8 8.5-7.4z",
  user: "M12 12a4.3 4.3 0 1 0 0-8.6 4.3 4.3 0 0 0 0 8.6zM4 20c.6-3.8 3.9-6 8-6s7.4 2.2 8 6c.1.6-.4 1-1 1H5c-.6 0-1.1-.4-1-1z",
  star: "M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  pen: "M14.6 3.4l6 6-9.9 9.9-6.9 1.3 1.3-6.9zM10.8 11.6a1.6 1.6 0 1 0 2.3 2.3 1.6 1.6 0 0 0-2.3-2.3z",
  heart: "M12 20.5s-8-4.7-8-10.6A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8 2.5c0 5.9-8 10.6-8 10.6z",
  gift: "M4 9h16v3H4zM5 12h14v8.5H5zM11 9h2v11.5h-2zM12 9c-1-2.8-4.6-4.5-5.8-2.6C5.3 8 8.4 9 12 9zM12 9c1-2.8 4.6-4.5 5.8-2.6.9 1.6-2.2 2.6-5.8 2.6z"
};
const ficon = (n, cls) => { const g = s("svg", { viewBox: "0 0 24 24", class: "ic f" + (cls ? " " + cls : ""), "aria-hidden": "true" }); g.append(s("path", { d: ICF[n] || ICF.star, "fill-rule": "evenodd" })); return g; };
const icon = (n, cls) => { const g = s("svg", { viewBox: "0 0 24 24", class: "ic" + (cls ? " " + cls : ""), "aria-hidden": "true" }); g.append(s("path", { d: IC[n] || IC.star })); return g; };
const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.6 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lgBk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a3d"/><stop offset=".38" stop-color="#ff3d7f"/><stop offset=".7" stop-color="#a95cff"/><stop offset="1" stop-color="#3d8bff"/></linearGradient></defs><rect width="32" height="32" rx="8.5" fill="url(#lgBk)"/><path d="M5.5 9.4c3.9-.7 7.4.1 10.5 2.4v13c-3.1-2.2-6.6-3-10.5-2.3z" fill="#fff"/><path d="M26.5 9.4c-3.9-.7-7.4.1-10.5 2.4v13c3.1-2.2 6.6-3 10.5-2.3z" fill="#fff" fill-opacity=".82"/><path d="M8.3 13.4c2-.1 3.8.4 5.4 1.3M8.3 16.6c2-.1 3.8.4 5.4 1.3M18.3 14.7c1.6-.9 3.4-1.4 5.4-1.3M18.3 17.9c1.6-.9 3.4-1.4 5.4-1.3" stroke="#c2b5ff" stroke-width="1.2" stroke-linecap="round" fill="none"/></svg>';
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
  { id: "g-nghien-cuu", ten: "Nghiên cứu", mo: "Đo khoảng cách giữa điều bạn nghĩ và điều bạn làm được.", mau: "linear-gradient(135deg,#0a84ff,#5e5ce6)", icon: "flask",
    views: [["cach-dung", "Cách dùng", "Bốn bước và chỉ số chính"], ["bang-cua-ban", "Bảng của bạn", "Độ lệch, sai số và biểu đồ"], ["bai-kiem-tra", "Bài kiểm tra", "Dự đoán trước, so sánh sau"], ["tong-quan", "Tổng quan", "Tương quan của cả nhóm tham gia"]] },
  { id: "g-tu-luc", ten: "Tự lực", mo: "Giảm phụ thuộc vào máy, từng ngày một.", mau: "linear-gradient(135deg,#ff9f0a,#ff375f)", icon: "flame",
    views: [["chuoi-ngay", "Chuỗi ngày", "Ngọn lửa những ngày ít dùng TTNT"], ["thu-cung", "Thú cưng tập trung", "Ấp trứng, nuôi lớn bằng thời gian học"], ["ca-chua", "Đồng hồ cà chua", "Học tập trung, nghỉ đúng lúc"], ["uoc-mo", "Bầu trời ước mơ", "Đặt mục tiêu có hạn chót"], ["vi-xu", "Ví xu và quà", "Đổi xu lấy quà và tư liệu"]] },
  { id: "g-hoc-tap", ten: "Học tập", mo: "Học để nhớ, kiểm tra để biết mình thật sự ở đâu.", mau: "linear-gradient(135deg,#30b158,#00a6a0)", icon: "book",
    views: [["the-ghi-nho", "Thẻ ghi nhớ", "Học thuộc và tạo bài kiểm tra"], ["ky-thi", "Kỳ thi", "Đếm ngược ngày thi quan trọng"], ["van-hoc", "Văn học", "Dẫn chứng, trích dẫn, nghiên cứu"], ["tu-lieu", "Dùng quá mức thì sao?", "Video, nghiên cứu, báo chí"]] },
  { id: "g-nhat-ky", ten: "Nhật ký", mo: "Ghi lại hành trình, chỉ mình bạn xem được.", mau: "linear-gradient(135deg,#bf5af2,#5e5ce6)", icon: "note",
    views: [["nhat-ky", "Nhật ký", "Ghi lại một ngày học"], ["khoanh-khac", "Khoảnh khắc", "Album ảnh hành trình học tập"], ["cam-xuc", "Cảm xúc", "Tự động viên, giải toả"]] },
  { id: "g-cong-dong", ten: "Cộng đồng", mo: "Kết nối học sinh Chuyên Lê Quý Đôn – Nam Nha Trang.", mau: "linear-gradient(135deg,#64d2ff,#0a84ff)", icon: "people",
    views: [["bang-tin", "Bảng tin", "Bài viết của cả trường"], ["tin-nhan", "Tin nhắn", "Trò chuyện riêng và nhóm"], ["dien-dan", "Diễn đàn", "Thảo luận chuyện trường lớp"], ["ban-be", "Bạn bè", "Kết bạn bằng mã học sinh"]] },
  { id: "g-cam-hung", ten: "Cảm hứng", mo: "Những người đã tự đi hết con đường của mình.", mau: "linear-gradient(135deg,#ff5f9e,#c86bff)", icon: "bulb",
    views: [["cam-hung", "Tấm gương", "Danh nhân Việt Nam và thế giới"], ["nha-van", "Nhà văn", "Trung đại, hiện đại và thế giới"]] }
];
const EXTRA = { "trang-chu": "Trang chủ", "ho-so": "Hồ sơ", "cai-dat": "Cài đặt", "quan-tri": "Quản trị" };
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

/* ---------- ví xu ---------- */
B.defData("vi", d => {
  d = d && typeof d === "object" ? d : {};
  return { xu: int(d.xu, 0, 1e6, 0), lichSu: arr(d, "lichSu").filter(x => x && typeof x.so === "number").slice(-100), moKhoa: arr(d, "moKhoa").filter(x => typeof x === "string").slice(0, 200),
    chao: d.chao === true, thuongTuLieu: d.thuongTuLieu === true, phuKien: arr(d, "phuKien").filter(x => typeof x === "string"), deo: typeof d.deo === "string" ? d.deo : "" };
});
B.coins = {
  get: () => B.data.vi.xu,
  add(n, why) { const v = B.data.vi; v.xu += n; v.lichSu.push({ so: n, ly: why, at: Date.now() }); v.lichSu = v.lichSu.slice(-100); B.save("vi"); bumpCoins(); },
  spend(n, why) { const v = B.data.vi; if (v.xu < n) { toast("Bạn cần " + n + " xu, hiện có " + v.xu + " xu. Hãy học cùng thú cưng để nhận thêm."); return false; } v.xu -= n; v.lichSu.push({ so: -n, ly: why, at: Date.now() }); v.lichSu = v.lichSu.slice(-100); B.save("vi"); bumpCoins(); return true; }
};
function bumpCoins() { $("coinNum").textContent = B.data.vi.xu; const p = $("coinPill"); p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump"); }
B.on("data", () => { $("coinNum").textContent = B.data.vi.xu; });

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
    const p = B.files.blob(id).then(b => b ? URL.createObjectURL(b) : null).catch(() => null);
    urlCache.set(id, p); return p;
  },
  async del(id) {
    try { if (S.mode === "cloud" && B.fb) await B.fb.deleteDoc(B.fb.doc(B.fb.db, "tep", id)); else await idbOp("readwrite", st => st.delete(id)); } catch (e) {}
    const u = urlCache.get(id); if (u) { Promise.resolve(u).then(x => x && URL.revokeObjectURL(x)); urlCache.delete(id); }
  }
};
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
  return h("span", { class: cls, style: `background:linear-gradient(135deg,hsl(${hue} 70% 62%),hsl(${(hue + 40) % 360} 70% 52%))`, text: name.trim().charAt(0).toUpperCase() || "?", "aria-hidden": "true" });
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
  g.views.forEach(([v, t, d], i) => ul.append(h("li", { style: "--i:" + (i + 1) }, h("a", { href: "#" + v, onclick: () => closeFly(true) }, h("span", { class: "fi", style: "background:" + g.mau }, ficon(VICON[v] || "star")), h("span", { class: "ft" }, h("b", { text: B.t(t) }), h("span", { text: d }))))));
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
  flyEl.style.setProperty("--gm", g.mau);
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
  const grp = (ten, mau, links, gid) => {
    const i = gi++, open = cur && cur.id === gid;
    const body = h("div", { class: "acc-in" }), acc = h("div", { class: "acc" + (open ? " open" : "") }, body);
    links.forEach(([href, t, ic], k) => body.append(h("a", { href, onclick: close, style: "--i:" + k, class: "#" + S.view === href ? "on" : "" }, h("span", { class: "fi", style: "background:" + mau }, ficon(ic || "star")), h("span", { text: t }))));
    const btn = h("button", { type: "button", class: "acc-h", "aria-expanded": String(!!open) }, h("span", { class: "dot", style: "background:" + mau }), h("span", { class: "st", text: ten }), h("i", { class: "chev", "aria-hidden": "true" }));
    btn.onclick = () => {
      const on = !acc.classList.contains("open");
      sh.querySelectorAll(".acc.open").forEach(x => { if (x !== acc) { x.classList.remove("open"); x.previousElementSibling.setAttribute("aria-expanded", "false"); } });
      acc.classList.toggle("open", on); btn.setAttribute("aria-expanded", String(on));
    };
    sh.append(h("section", { class: "sgrp", style: "--i:" + i + ";--gm:" + mau }, btn, acc));
  };
  for (const g of GROUPS) grp(B.t(g.ten), g.mau, g.views.map(([v, t]) => ["#" + v, B.t(t), VICON[v]]), g.id);
  grp(B.t("Cài đặt"), "linear-gradient(135deg,#8e8e93,#636366)", [["#ho-so", B.t("Hồ sơ"), "user"], ["#cai-dat", B.t("Cài đặt"), "gear"]].concat(S.isAdmin ? [["#quan-tri", B.t("Quản trị"), "flag"]] : [], [["#phan-hoi", B.t("Phản hồi"), "chat"]]), "cai-dat");
  document.body.append(sh); sheetEl = sh; document.documentElement.classList.add("sheet-open");
}

/* ---------- tìm kiếm nhanh (kính lúp, phím / hoặc Ctrl+K) ---------- */
const fold = x => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
function searchIndex() {
  const out = [], add = (nhom, ten, mo, run, icn, mau) => out.push({ nhom, ten, mo: mo || "", run, icn, mau, k: fold(ten + " " + (mo || "")) });
  for (const g of GROUPS) g.views.forEach(([v, t, d]) => add("Trang", B.t(t), B.t(g.ten) + " · " + d, () => B.go(v), VICON[v], g.mau));
  [["ho-so", "Hồ sơ", "user"], ["cai-dat", "Cài đặt", "gear"], ["phan-hoi", "Phản hồi", "chat"]].concat(S.isAdmin ? [["quan-tri", "Quản trị", "flag"]] : []).forEach(([v, t, ic]) => add("Trang", t, "Tài khoản và cài đặt", () => B.go(v), ic, "linear-gradient(135deg,#8e8e93,#636366)"));
  const cm = "linear-gradient(135deg,#ff5f9e,#c86bff)";
  if (ND.nhaVan) for (const [k, t] of ND.nhaVanKy || []) (ND.nhaVan[k] || []).forEach(x => add("Nhà văn", x.ten, t + " · " + (x.nam || "") + " · " + (x.tacPham || []).slice(0, 3).join(", "), () => B.openWriter && B.openWriter(k, x.id), "pen", cm));
  (B.content("camHung") || []).forEach(x => add("Tấm gương", x.ten, x.baiHoc || "", () => B.go("cam-hung"), "star", cm));
  const v = B.data.vi || { moKhoa: [] }, hg = "linear-gradient(135deg,#30b158,#00a6a0)";
  (B.content("danChung") || []).filter(x => (v.moKhoa || []).includes(x.id)).forEach(x => add("Dẫn chứng", x.tieuDe, x.chuDe + " · " + (x.noiDung || "").slice(0, 90), () => B.vhOpen && B.vhOpen("danChung"), "book", hg));
  (B.content("trichDan") || []).filter(x => (v.moKhoa || []).includes(x.id)).forEach(x => add("Trích dẫn", "“" + x.cau.slice(0, 90) + (x.cau.length > 90 ? "…" : "") + "”", x.tacGia, () => B.vhOpen && B.vhOpen("trichDan"), "chat", hg));
  (B.content("nghienCuu") || []).forEach(x => add("Nghiên cứu", x.tieuDe, x.truong + " · " + x.tacGia, () => window.open(x.url, "_blank", "noopener"), "flask", "linear-gradient(135deg,#0a84ff,#5e5ce6)"));
  (B.content("baiBao") || []).forEach(x => add("Bài báo", x.tieuDe, x.nguon, () => window.open(x.url, "_blank", "noopener"), "news", "linear-gradient(135deg,#0a84ff,#5e5ce6)"));
  (B.content("tuLieu") || []).forEach(x => add("Tư liệu", x.tieuDe, x.nguon, () => window.open(x.url, "_blank", "noopener"), "search", hg));
  ((B.data.the && B.data.the.bo) || []).forEach(b => add("Thẻ ghi nhớ", b.ten, (b.mon || "") + " · " + b.the.length + " thẻ", () => B.openDeck && B.openDeck(b.id), "cards", hg));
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
      quick.forEach(t => { const it = idx.find(x => x.nhom === "Trang" && x.ten === t); if (it) qk.append(h("button", { type: "button", onclick: () => { closeSearch(); it.run(); } }, h("span", { class: "fi", style: "background:" + it.mau }, ficon(it.icn || "star")), h("span", { text: t }))); });
      list.append(qk, h("p", { class: "sr-tip", text: "Mẹo: nhấn phím / hoặc Ctrl + K ở bất kì đâu để mở tìm kiếm." }));
      return;
    }
    const hits = idx.map(x => { let sc = 0; for (const w of words) { const i = x.k.indexOf(w); if (i < 0) return null; sc += i === 0 ? 3 : fold(x.ten).includes(w) ? 2 : 1; } return [sc, x]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 40).map(x => x[1]);
    if (!hits.length) { list.append(h("p", { class: "sr-empty", text: "Không tìm thấy kết quả cho “" + inp.value.trim() + "”." })); return; }
    const groups = {}; hits.forEach(x => (groups[x.nhom] = groups[x.nhom] || []).push(x));
    let n = 0;
    for (const [nm, xs] of Object.entries(groups)) {
      list.append(h("p", { class: "sr-cap", text: nm }));
      xs.slice(0, 8).forEach(x => { const k = n++; const r = h("button", { type: "button", class: "sr-row", role: "option", style: "--i:" + Math.min(k, 10) }, h("span", { class: "fi", style: "background:" + (x.mau || "var(--acc-g)") }, ficon(x.icn || "star")), h("span", { class: "sr-t" }, h("b", { text: x.ten }), x.mo ? h("small", { text: x.mo }) : null), h("i", { class: "sr-go", text: "↵" })); r.onclick = () => { closeSearch(); x.run(); }; r.onmouseenter = () => { sel = k; mark(); }; rows.push([r, x]); list.append(r); });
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
const VICON = { "cach-dung": "flag", "bang-cua-ban": "chart", "bai-kiem-tra": "edit", "tong-quan": "group", "chuoi-ngay": "flame", "thu-cung": "paw", "ca-chua": "tomato", "uoc-mo": "sparkle", "vi-xu": "coin", "the-ghi-nho": "cards", "ky-thi": "calendar", "van-hoc": "book", "tu-lieu": "search", "nhat-ky": "note", "khoanh-khac": "camera", "cam-xuc": "smile", "bang-tin": "news", "tin-nhan": "chat", "dien-dan": "forum", "ban-be": "user", "cam-hung": "star", "nha-van": "pen" };
const VSHORT = { "cach-dung": "Cách dùng", "bang-cua-ban": "Của bạn", "bai-kiem-tra": "Kiểm tra", "tong-quan": "Tổng quan", "chuoi-ngay": "Chuỗi", "thu-cung": "Thú cưng", "ca-chua": "Cà chua", "uoc-mo": "Ước mơ", "vi-xu": "Ví xu", "the-ghi-nho": "Thẻ", "ky-thi": "Kỳ thi", "van-hoc": "Văn học", "tu-lieu": "Tư liệu", "nhat-ky": "Nhật ký", "khoanh-khac": "Khoảnh khắc", "cam-xuc": "Cảm xúc", "bang-tin": "Bảng tin", "tin-nhan": "Tin nhắn", "dien-dan": "Diễn đàn", "ban-be": "Bạn bè", "cam-hung": "Tấm gương", "nha-van": "Nhà văn" };
function buildTabbar(g, cur) {
  let tb = $("tabbar");
  if (!tb) { tb = h("nav", { class: "tabbar", id: "tabbar", "aria-label": "Các mục trong nhóm" }, h("div", { class: "tb-in" })); document.body.append(tb); }
  const inn = tb.firstChild; inn.replaceChildren();
  const show = !!(g && g.views.length > 1);
  tb.hidden = !show; document.body.classList.toggle("has-tabbar", show);
  if (show) for (const [id, t] of g.views) inn.append(h("a", { href: "#" + id, class: id === cur ? "on" : "" }, ficon(VICON[id] || "star"), h("span", { text: B.lang === "vi" ? (VSHORT[id] || t) : B.t(t) })));
}
function buildLnav(v) {
  const g = groupOf(v); const ln = $("lnav");
  buildTabbar(g, S.arg && /^nha-van/.test(S.arg) ? "nha-van" : v);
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
  heroActive = v === "trang-chu"; heroDark = null; heroK = -1; heroCue = -1; if (!heroActive) $("gnav").classList.remove("dark");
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
    "g-nghien-cuu": [g == null ? "–" : signed(g), g == null ? "Ghi bài kiểm tra đầu tiên để xem độ lệch tự tin của bạn" : "Độ lệch tự tin trung bình · " + gapWord(g).toLowerCase(), g == null ? "" : gapClass(g)],
    "g-tu-luc": [String(st.cur), "ngày tự lực liên tiếp · " + ((B.data.thuCung && B.data.thuCung.gd.length) || 0) + " thú cưng", "good"],
    "g-hoc-tap": [nx ? String(daysTo) : String(((B.data.the && B.data.the.bo.length) || 0)), nx ? "ngày nữa đến " + nx.ten : "bộ thẻ ghi nhớ", ""],
    "g-nhat-ky": [String(((B.data.nhatky && B.data.nhatky.bai.length) || 0)), "trang nhật ký · " + ((B.data.album && B.data.album.anh.length) || 0) + " khoảnh khắc", ""],
    "g-cong-dong": [S.user ? "" : "", S.user ? "Bảng tin, tin nhắn và diễn đàn của trường" : "Đăng nhập bằng Google để kết bạn và trò chuyện", ""],
    "g-cam-hung": [String(B.content("camHung").length), "tấm gương học tập", ""]
  };
  const span = { "g-nghien-cuu": "g4", "g-tu-luc": "g2", "g-hoc-tap": "g2", "g-nhat-ky": "g2", "g-cong-dong": "g2", "g-cam-hung": "g3" };
  box.replaceChildren();
  for (const gr of GROUPS) {
    const [v, sub, cls] = stats[gr.id];
    box.append(h("a", { class: "tile tint lift up spot " + span[gr.id], href: "#" + gr.views[0][0], style: "--gm:" + gr.mau },
      h("span", { class: "gi", style: "background:" + gr.mau }, ficon(gr.icon)), h("h3", { text: B.t(gr.ten) }),
      v ? h("span", { class: "v " + (cls || ""), text: v }) : null, h("span", { class: "s", text: sub }), h("span", { class: "go", text: B.t("Mở") + " ›" })));
  }
  box.append(h("a", { class: "tile tint lift up spot g3", href: "#vi-xu", style: "--gm:linear-gradient(135deg,#ffd60a,#ff9f0a)" }, h("span", { class: "gi", style: "background:linear-gradient(135deg,#ffd60a,#ff9f0a)" }, ficon("gift")), h("h3", { text: B.t("Ví xu") }),
    h("span", { class: "v", text: String(B.data.vi.xu) }), h("span", { class: "s", text: "xu · 5 xu đổi một món phụ kiện · 10 xu mở 3 tư liệu Văn học" }), h("span", { class: "go", text: B.t("Mở") + " ›" })));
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
  heroBox = null;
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
  const box = h("div", { class: "stack" }, h("p", { class: "hint", text: "Trình duyệt này đang có dữ liệu bạn ghi trước khi đăng nhập (bài kiểm tra, chuỗi ngày, nhật ký…). Bạn có muốn đưa dữ liệu đó lên tài khoản không?" }));
  const go = h("button", { class: "btn", type: "button", text: "Đưa dữ liệu lên tài khoản" });
  go.onclick = async () => {
    go.disabled = true;
    for (const k of keys) {
      const v = JSON.parse(JSON.stringify(local[k]));
      if (k === "nhatky" || k === "album") { v.bai = []; v.anh = []; }
      B.data[k] = DEFS[k].norm(v); await B.save(k);
    }
    m.close(); toast("Đã đưa dữ liệu lên tài khoản. Ảnh và tệp đính kèm vẫn nằm trong trình duyệt này."); B.rerender();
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

/* ---------- hoạt hình mở đầu: cái bóng và ánh sáng ---------- */
let heroActive = false, heroRaf = 0, heroP = 0, heroT0 = performance.now(), mouseX = .5, heroFrame = 0, heroBox = null;
const parts = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.5 + .3, v: Math.random() * .00012 + .00004, tw: Math.random() * 6.28, hu: [158, 172, 180, 255, 150][Math.floor(Math.random() * 5)] }));
// bảng màu cực quang dùng chung với nền trang: lục, ngọc, tím
const AU = { g: [52, 211, 153], t: [94, 231, 223], v: [167, 139, 250] }, rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
let heroAur = null;
if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
const FIG = document.createElement("canvas"), SHC = document.createElement("canvas"), BGC = document.createElement("canvas");
let heroLast = 0, heroK = -1, heroCue = -1, heroDark = null, heroDx = null, bgKey = "";
function kickHero() { if (!heroRaf) heroRaf = requestAnimationFrame(drawHero); }
function heroProgress() {
  const hero = $("hero"); if (!hero || hero.classList.contains("static")) return .25;
  const r = hero.getBoundingClientRect(), stick = hero.querySelector(".hero-stick").offsetHeight;
  return clamp(-r.top / Math.max(1, r.height - stick), 0, 1);
}
// đo vị trí chữ để hình người và cái bóng không che dòng chữ chính
function heroLayout() {
  const cv = $("heroCanvas"), c = cv.getBoundingClientRect(), q = sel => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
  const h1 = q(".hero h1"), st = q(".hero .stage-text"), cta = q(".hero .cta");
  heroBox = { h1Top: h1 ? h1.top - c.top : 80, h1Bot: h1 ? h1.bottom - c.top : 200, txtBot: st ? st.bottom - c.top : 300, ctaTop: cta ? cta.top - c.top : c.height - 120 };
}
// hình người tròn trịa, vẽ trong hệ toạ độ: gốc ở giữa bàn chân, trục y hướng lên, cao 1 đơn vị
function capsule(c, x1, y1, x2, y2, r) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  c.beginPath(); c.arc(x2, y2, r, a - Math.PI / 2, a + Math.PI / 2); c.arc(x1, y1, r, a + Math.PI / 2, a + Math.PI * 1.5); c.closePath(); c.fill();
}
function figureShape(c, t, look, withBook) {
  const br = Math.sin(t * 1.7) * .005, sw = Math.sin(t * 1.15) * .03;
  // chân và bàn chân
  capsule(c, -.072, .44, -.082, .06, .056); capsule(c, .072, .44, .082, .06, .056);
  c.beginPath(); c.ellipse(-.1, .035, .07, .036, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(.1, .035, .07, .036, 0, 0, Math.PI * 2); c.fill();
  // thân
  c.beginPath();
  c.moveTo(-.07, .785 + br);
  c.bezierCurveTo(-.165, .785 + br, -.205, .745 + br, -.205, .665);
  c.bezierCurveTo(-.205, .58, -.175, .5, -.155, .43);
  c.quadraticCurveTo(-.148, .395, -.11, .395); c.lineTo(.11, .395); c.quadraticCurveTo(.148, .395, .155, .43);
  c.bezierCurveTo(.175, .5, .205, .58, .205, .665);
  c.bezierCurveTo(.205, .745 + br, .165, .785 + br, .07, .785 + br);
  c.closePath(); c.fill();
  // cổ và đầu
  c.beginPath(); c.roundRect(-.036, .73, .072, .09, .03); c.fill();
  c.beginPath(); c.ellipse(look * .014, .878 + br * 1.4, .098, .106, look * .06, 0, Math.PI * 2); c.fill();
  // tay
  capsule(c, -.19, .7 + br, -.225 - sw * .3, .565, .047); capsule(c, -.225 - sw * .3, .565, -.232 - sw, .44, .043);
  capsule(c, .19, .7 + br, .225 + sw * .3, .565, .047); capsule(c, .225 + sw * .3, .565, .236 + sw, .44, .043);
  c.beginPath(); c.arc(-.234 - sw, .425, .045, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(.238 + sw, .425, .045, 0, Math.PI * 2); c.fill();
  // cuốn sổ cầm bên tay phải
  if (withBook) { c.save(); c.translate(.262 + sw, .44); c.rotate(-.12 + sw); c.beginPath(); c.roundRect(-.005, -.075, .085, .11, .018); c.fill(); c.restore(); }
}
function drawHero(now) {
  heroRaf = 0;
  const cv = $("heroCanvas"); if (!cv || !heroActive) return;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight;
  const dt = Math.min(.05, Math.max(.001, (now - (heroLast || now - 16)) / 1000)); heroLast = now;
  // phần mở đầu đã cuộn khỏi màn hình: dừng vẽ, cuộn lại sẽ chạy tiếp
  const hr0 = $("hero").getBoundingClientRect(); if (hr0.bottom < 0 || hr0.top > innerHeight) { heroLast = 0; if (heroDark) { heroDark = false; $("gnav").classList.remove("dark"); } return; }
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); heroBox = null; }
  if (!heroBox || heroFrame++ % 45 === 0) heroLayout();
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const t = (now - heroT0) / 1000;
  const target = heroProgress(); heroP += (target - heroP) * (reduce ? 1 : 1 - Math.pow(.88, dt * 60));
  const p = heroP, lightsOff = clamp((p - .58) / .14, 0, 1), hue = (t * 32) % 360;
  // nền: đêm xanh tím, có hai vầng màu trôi chậm
  // nền vẽ sẵn ở nửa độ phân giải, chỉ vẽ lại khi trôi đủ xa (các vầng màu trôi rất chậm)
  const tq = Math.round(t * 4) / 4, lq = Math.round(lightsOff * 40) / 40, key = W + "x" + H + "|" + tq + "|" + lq;
  if (key !== bgKey) {
    bgKey = key; const bw = Math.max(1, Math.round(W / 2)), bh = Math.max(1, Math.round(H / 2));
    if (BGC.width !== bw || BGC.height !== bh) { BGC.width = bw; BGC.height = bh; }
    const b = BGC.getContext("2d"); b.setTransform(.5, 0, 0, .5, 0, 0);
    const bg = b.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .3, Math.max(W, H) * .85);
    bg.addColorStop(0, `rgb(${Math.round(30 + 26 * lq)},${Math.round(26 + 26 * lq)},${Math.round(58 + 22 * lq)})`); bg.addColorStop(1, "#000");
    b.fillStyle = bg; b.fillRect(0, 0, W, H);
    const neb = (x, y, r, c) => { const g = b.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); };
    const nA = .2 * (1 - lq * .6);
    neb(W * (.18 + .04 * Math.sin(tq * .13)), H * .42, Math.max(W, H) * .42, `rgba(120,96,240,${nA * .85})`);
    neb(W * (.84 + .04 * Math.cos(tq * .11)), H * .55, Math.max(W, H) * .38, `rgba(40,190,200,${nA * .8})`);
    neb(W * .55, H * .95, Math.max(W, H) * .3, `rgba(52,211,153,${nA * .5})`);
    // dải cực quang tĩnh trên bầu trời, cùng kiểu với nền các trang
    if (B.aurStatic) { if (!heroAur || heroAur.w !== W || heroAur.h !== H) heroAur = { w: W, h: H, c: B.aurStatic(W, H * .55, .4, B.AUR[""], true, 3) }; b.globalAlpha = .62 * (1 - lq * .55); b.drawImage(heroAur.c, 0, 0, W, H * .55 * 1.32); b.globalAlpha = 1; }
  }
  ctx.imageSmoothingEnabled = true; ctx.drawImage(BGC, 0, 0, W, H);
  // hạt sáng nhiều màu
  for (const q of parts) {
    if (!reduce) { q.y -= q.v * 1000 * dt; if (q.y < 0) { q.y = 1; q.x = Math.random(); } }
    const a = .22 + .38 * Math.sin(t * 1.4 + q.tw);
    ctx.fillStyle = `hsla(${q.hu},80%,84%,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(q.x * W, q.y * H, q.r, 0, 6.283); ctx.fill();
  }
  const B0 = heroBox;
  const floorY = Math.min(H * .86, B0.ctaTop - 22), fx = W * .5;
  const figH = clamp(Math.min(H * .26, floorY - B0.txtBot - 18), 64, 210);
  // sàn
  const fl = ctx.createLinearGradient(0, floorY, 0, H); fl.addColorStop(0, "rgba(150,140,220,.22)"); fl.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fl; ctx.fillRect(0, floorY, W, H - floorY);
  const ln = ctx.createLinearGradient(0, 0, W, 0); ln.addColorStop(0, "rgba(255,255,255,0)"); ln.addColorStop(.5, "rgba(255,255,255,.32)"); ln.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = ln; ctx.fillRect(0, floorY, W, 1);
  // quả cầu ánh sáng của máy
  const grow = clamp(p / .52, 0, 1), ease = 1 - Math.pow(1 - grow, 3), orbA = 1 - lightsOff;
  const lx = fx - W * (.26 - .14 * ease) + (mouseX - .5) * W * .08 + Math.sin(t * .7) * 10;
  const ly = floorY - figH * (.9 - .55 * ease) + Math.cos(t * .9) * 6;
  // bóng không được vươn quá giữa dòng chữ chính
  const scMax = Math.max(1.6, (floorY - (B0.h1Bot - (B0.h1Bot - B0.h1Top) * .15)) / figH);
  const sc = 1.25 + (scMax - 1.25) * ease * orbA + .04 * Math.sin(t * 2);
  const skew = clamp((fx - lx) / W * 1.2 * orbA, -.5, .5);
  const look = clamp((lx - fx) / (W * .3), -1, 1) * orbA;
  // cái bóng nhiều màu: vẽ ở độ phân giải thấp trong đúng khung chứa bóng rồi phóng lên, nên mềm mà nhẹ (không dùng bộ lọc làm mờ)
  if (orbA > .02) {
    const k = figH * sc, sx = fx + (fx - lx) * .1 * (sc - 1);
    const bx0 = Math.max(0, sx - k * .42 - Math.abs(skew) * k), bx1 = Math.min(W, sx + k * .42 + Math.abs(skew) * k), by0 = Math.max(0, floorY - k * 1.02), by1 = floorY + 4;
    const bw = bx1 - bx0, bh = by1 - by0;
    if (bw > 2 && bh > 2) {
      const q = clamp(.5 - .22 * ease, .28, .5), cw = Math.max(2, Math.ceil(bw * q)), ch = Math.max(2, Math.ceil(bh * q));
      if (SHC.width !== cw || SHC.height !== ch) { SHC.width = cw; SHC.height = ch; }
      const c = SHC.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, cw, ch);
      c.setTransform(q, 0, 0, q, -bx0 * q, -by0 * q);
      c.save(); c.transform(k, 0, -skew * k, -k, sx, floorY); c.fillStyle = "#fff"; figureShape(c, t, -look, true); c.restore();
      c.globalCompositeOperation = "source-in";
      const sg = c.createLinearGradient(0, floorY - k, 0, floorY);
      const sh = .06 * Math.sin(t * .6);
      sg.addColorStop(0, rgba(AU.v, 1)); sg.addColorStop(.38 + sh, rgba([130, 185, 240], 1)); sg.addColorStop(.7 + sh * .5, rgba(AU.t, 1)); sg.addColorStop(1, rgba(AU.g, 1));
      c.fillStyle = sg; c.fillRect(bx0, by0, bw, bh);
      // làm mờ phần bóng nằm sau dòng chữ chính
      c.globalCompositeOperation = "destination-out";
      const mk = c.createLinearGradient(0, B0.h1Top - 20, 0, B0.txtBot + 20);
      mk.addColorStop(0, "rgba(0,0,0,.8)"); mk.addColorStop(.55, "rgba(0,0,0,.62)"); mk.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = mk; c.fillRect(bx0, by0, bw, Math.max(0, B0.txtBot + 20 - by0));
      c.globalCompositeOperation = "source-over";
      ctx.save(); ctx.globalAlpha = .72 * orbA; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(SHC, bx0, by0, bw, bh); ctx.restore();
    }
  }
  // bóng thật khi tắt đèn
  if (lightsOff > 0) {
    ctx.save(); ctx.globalAlpha = .55 * lightsOff; ctx.translate(fx, floorY + 3); ctx.scale(1, .18);
    const cs = ctx.createRadialGradient(0, 0, 0, 0, 0, figH * .3); cs.addColorStop(0, "rgba(0,0,0,.9)"); cs.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cs; ctx.beginPath(); ctx.arc(0, 0, figH * .3, 0, 6.283); ctx.fill(); ctx.restore();
    const cone = ctx.createRadialGradient(fx, floorY - figH * 1.6, 0, fx, floorY - figH * .4, figH * 1.6);
    cone.addColorStop(0, `rgba(255,255,255,${.16 * lightsOff})`); cone.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = cone; ctx.fillRect(0, 0, W, H);
    const mx = fx + figH * .45, top = floorY - figH;
    ctx.globalAlpha = lightsOff; ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(mx, floorY); ctx.lineTo(mx, top); ctx.moveTo(mx - 6, top); ctx.lineTo(mx + 6, top); ctx.moveTo(mx - 6, floorY); ctx.lineTo(mx + 6, floorY);
    for (let i = 1; i < 10; i++) { const yy = floorY - figH * i / 10; ctx.moveTo(mx, yy); ctx.lineTo(mx + (i % 5 ? 3 : 6), yy); }
    ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "600 12px " + getComputedStyle(document.body).fontFamily;
    ctx.fillText("chiều cao thật", mx + 10, top + 4); ctx.globalAlpha = 1;
  }
  // người học: vẽ ra lớp riêng rồi tô màu mềm, có viền sáng phía quả cầu
  {
    const fw = Math.ceil(figH * .78 * dpr), fh = Math.ceil(figH * 1.04 * dpr);
    if (FIG.width !== fw || FIG.height !== fh) { FIG.width = fw; FIG.height = fh; }
    const c = FIG.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, fw, fh);
    const k = figH * dpr; c.save(); c.transform(k, 0, 0, -k, fw / 2, fh - .01 * k); c.fillStyle = "#fff"; figureShape(c, t, look, false); c.restore();
    c.globalCompositeOperation = "source-in";
    const g = c.createLinearGradient(0, 0, 0, fh); g.addColorStop(0, "#ffffff"); g.addColorStop(.45, "#eeeaff"); g.addColorStop(1, "#c7cdf6");
    c.fillStyle = g; c.fillRect(0, 0, fw, fh);
    c.globalCompositeOperation = "source-atop";
    const side = lx < fx ? 0 : fw, rim = c.createLinearGradient(side, 0, fw - side, 0);
    rim.addColorStop(0, rgba([150, 245, 225], .55 * orbA)); rim.addColorStop(.45, "rgba(255,255,255,0)"); rim.addColorStop(1, `rgba(40,60,110,${.18 + .1 * orbA})`);
    c.fillStyle = rim; c.fillRect(0, 0, fw, fh);
    c.globalCompositeOperation = "source-over";
    // cuốn sổ nhiều màu
    c.save(); c.transform(k, 0, 0, -k, fw / 2, fh - .01 * k);
    const sw = Math.sin(t * 1.15) * .03; c.translate(.262 + sw, .44); c.rotate(-.12 + sw);
    const bk = c.createLinearGradient(0, -.075, .085, .035); bk.addColorStop(0, "#ff8a3d"); bk.addColorStop(.5, "#ff3d7f"); bk.addColorStop(1, "#a95cff");
    c.fillStyle = bk; c.beginPath(); c.roundRect(-.005, -.075, .085, .11, .018); c.fill();
    c.fillStyle = "rgba(255,255,255,.85)"; c.fillRect(.012, -.06, .01, .08); c.restore();
    const x0 = fx - fw / dpr / 2, y0 = floorY - fh / dpr + .01 * figH;
    // phản chiếu mờ dưới sàn
    ctx.save(); ctx.globalAlpha = .13; ctx.translate(0, floorY * 2); ctx.scale(1, -1); ctx.drawImage(FIG, x0, y0, fw / dpr, fh / dpr); ctx.restore();
    // quầng sáng sau người: một dải màu tròn, rẻ hơn nhiều so với shadowBlur
    const gx = fx, gy = floorY - figH * .5, gr = figH * (.62 + .04 * Math.sin(t * 1.3));
    const glow = ctx.createRadialGradient(gx, gy, figH * .1, gx, gy, gr); glow.addColorStop(0, rgba(AU.t, .18 + .16 * orbA)); glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow; ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    ctx.drawImage(FIG, x0, y0, fw / dpr, fh / dpr);
  }
  // quả cầu
  if (orbA > .02) {
    const R = 150;
    const halo = ctx.createRadialGradient(lx, ly, 0, lx, ly, R);
    halo.addColorStop(0, rgba(AU.t, .55 * orbA)); halo.addColorStop(.4, rgba(AU.g, .2 * orbA)); halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo; ctx.fillRect(lx - R, ly - R, R * 2, R * 2);
    const core = ctx.createRadialGradient(lx - 6, ly - 6, 2, lx, ly, 22 + 3 * Math.sin(t * 3));
    core.addColorStop(0, `rgba(255,255,255,${orbA})`); core.addColorStop(.5, rgba([170, 250, 228], orbA)); core.addColorStop(1, rgba(AU.g, 0));
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(lx, ly, 26, 0, 6.283); ctx.fill();
  }
  // chữ theo tiến độ
  // chỉ chạm vào trang khi có thay đổi thật, để không phải tính lại kiểu chữ mỗi khung hình
  const k = p < .2 ? 0 : p < .45 ? 1 : p < .7 ? 2 : 3;
  if (k !== heroK) { heroK = k; document.querySelectorAll(".stage-text p").forEach(el => el.classList.toggle("off", +el.dataset.k !== k)); }
  const cueOn = p > .05 ? 0 : 1; if (cueOn !== heroCue) { heroCue = cueOn; const cue = $("scrollCue"); if (cue) cue.style.opacity = cueOn; }
  const dk2 = hr0.top < 60 && hr0.bottom > 60; if (dk2 !== heroDark) { heroDark = dk2; $("gnav").classList.toggle("dark", dk2); }
  const dx = ((mouseX - .5) * 2).toFixed(2); if (dx !== heroDx) { heroDx = dx; document.querySelector(".hero h1").style.setProperty("--dx", dx); }
  if (heroActive && !reduce) heroRaf = requestAnimationFrame(drawHero);
}
function initHero() {
  const hero = $("hero");
  if (reduce) { hero.classList.add("static"); }
  addEventListener("pointermove", e => { mouseX = e.clientX / innerWidth; }, { passive: true });
  addEventListener("scroll", () => { if (heroActive) kickHero(); }, { passive: true });
  addEventListener("resize", () => { heroBox = null; if (heroActive) kickHero(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { heroBox = null; });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && heroActive) kickHero(); });
}

/* ---------- đồng hồ chung ---------- */
B.ticks = [];
setInterval(() => { for (const f of B.ticks) { try { f(); } catch (e) { console.error(e); } } }, 250);

/* ---------- khởi động ---------- */
B.start = () => {
  document.documentElement.lang = B.lang;
  try { const th = localStorage.getItem("sbm-theme"); if (th === "light" || th === "dark") document.documentElement.dataset.theme = th; } catch (e) {}
  loadLocal(); buildNav(); initEffects(); initHero();
  $("coinNum").textContent = B.data.vi.xu;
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
