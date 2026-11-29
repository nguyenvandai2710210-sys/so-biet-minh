/* Kính lỏng 3 – học theo cách Apple dựng vật liệu Liquid Glass trên iOS 26 / macOS 26.
   Mỗi thanh chọn (thanh mục, nút chọn, tab Cảm hứng, thanh mục dưới đáy trên điện thoại) có một "giọt kính".
   Để mượt ở 60–120 khung hình/giây, giọt kính KHÔNG đổi bố cục trang khi chạy:
   - lớp kính phủ cả thanh và chỉ được "cắt" thành viên thuốc bằng clip-path (chỉ vẽ lại, không tính lại bố cục);
   - viền sáng, ánh gương và viền cầu vồng là một hình SVG nhỏ, chỉ đổi toạ độ;
   - bóng đổ là một khối dịch chuyển bằng transform;
   - chữ bên dưới được "phóng đại" bằng một bản sao chỉ đổi transform;
   - không dùng backdrop-filter hay filter trên phần chuyển động.
   Chuyển động theo lò xo vật lý (độ tắt dần ~0,75 như UISpringTimingParameters). */
(function () {
"use strict";
const B = window.SBM;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const HOSTS = "#lnavTabs, .tabbar .tb-in, .seg, .chtabs";
const NS = "http://www.w3.org/2000/svg";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let uid = 0;

const itemsOf = box => Array.from(box.children).filter(n => !n.classList.contains("lg-lens") && /^(A|BUTTON|LABEL)$/.test(n.tagName));
function activeOf(box) {
  for (const n of itemsOf(box)) {
    if (n.classList.contains("on") || n.getAttribute("aria-selected") === "true") return n;
    const inp = n.tagName === "LABEL" && n.querySelector("input");
    if (inp && inp.checked) return n;
  }
  return null;
}
const MEMO = new Map();
const keyOf = box => { const v = box.closest(".view"); return (box.id || box.className.replace(/\blg-host\b/, "").trim()) + "@" + (v ? v.id : "") + "#" + itemsOf(box).length; };
const rectIn = (box, el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

function build(st) {
  const id = "lg" + (++uid);
  const lens = document.createElement("div"); lens.className = "lg-lens"; lens.setAttribute("aria-hidden", "true");
  const shd = document.createElement("div"); shd.className = "lg-shd";
  const clip = document.createElement("div"); clip.className = "lg-clip";
  const fill = document.createElement("div"); fill.className = "lg-fill";
  const glass = document.createElement("div"); glass.className = "lg-glass";
  const mag = document.createElement("div"); mag.className = "lg-mag";
  clip.append(fill, glass, mag);
  // viền kính bằng SVG: ánh gương phía trên, viền tối mảnh phía dưới, viền cầu vồng hai bên
  const svg = svgEl("svg", { class: "lg-svg", width: "100%", height: "100%" });
  const defs = svgEl("defs", {});
  const spec = svgEl("radialGradient", { id: id + "s", cx: ".3", cy: "0", r: ".9", fx: ".3", fy: "0" });
  spec.append(svgEl("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": ".55" }), svgEl("stop", { offset: ".55", "stop-color": "#fff", "stop-opacity": "0" }));
  const edge = svgEl("linearGradient", { id: id + "e", x1: "0", y1: "0", x2: "0", y2: "1" });
  edge.append(svgEl("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": ".95" }), svgEl("stop", { offset: ".45", "stop-color": "#fff", "stop-opacity": ".15" }), svgEl("stop", { offset: "1", "stop-color": "#000", "stop-opacity": ".22" }));
  const chroma = svgEl("linearGradient", { id: id + "c", x1: "0", y1: "0", x2: "1", y2: "0" });
  chroma.append(svgEl("stop", { offset: "0", "stop-color": "#ff4f9a", "stop-opacity": ".75" }), svgEl("stop", { offset: ".22", "stop-color": "#ffd60a", "stop-opacity": "0" }), svgEl("stop", { offset: ".78", "stop-color": "#30d158", "stop-opacity": "0" }), svgEl("stop", { offset: "1", "stop-color": "#2ec8ff", "stop-opacity": ".75" }));
  defs.append(spec, edge, chroma);
  const rHi = svgEl("rect", { class: "lg-hi", fill: "url(#" + id + "s)" });
  const rEdge = svgEl("rect", { class: "lg-edge", fill: "none", stroke: "url(#" + id + "e)", "stroke-width": "1.25" });
  const rChroma = svgEl("rect", { class: "lg-chroma", fill: "none", stroke: "url(#" + id + "c)", "stroke-width": "2" });
  svg.append(defs, rHi, rEdge, rChroma);
  lens.append(shd, clip, svg);
  Object.assign(st, { lens, shd, clip, fill, glass, mag, svg, spec, rects: [rHi, rEdge, rChroma] });
}

function rebuild(st) {
  const box = st.box, c = box.cloneNode(true);
  c.querySelectorAll(".lg-lens,input,select,textarea").forEach(n => n.remove());
  c.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
  c.removeAttribute("id"); c.classList.remove("lg-host"); c.classList.add("lg-replica");
  c.setAttribute("aria-hidden", "true"); c.inert = true;
  const cs = getComputedStyle(box);
  st.W = Math.max(box.scrollWidth, box.clientWidth); st.H = box.clientHeight;
  c.style.cssText = "position:absolute;left:0;top:0;margin:0;box-sizing:border-box;width:" + st.W + "px;height:" + st.H + "px;min-width:0;max-width:none;min-height:0;max-height:none;overflow:visible;pointer-events:none;padding:" + cs.padding + ";flex-wrap:" + cs.flexWrap + ";border:0;transform-origin:0 0";
  st.mag.replaceChildren(c); st.rep = c; st.sig = sigOf(box);
  st.lens.style.width = st.W + "px"; st.lens.style.height = st.H + "px";
  st.R = parseFloat(getComputedStyle(st.lens).getPropertyValue("--lg-r")) || 999;
}
const sigOf = box => itemsOf(box).map(n => n.textContent + "|" + n.offsetLeft + "|" + n.offsetWidth).join("§") + "#" + box.clientWidth + "x" + box.clientHeight;

function attach(box) {
  let st = box._lg;
  if (!st) {
    st = box._lg = { box, x: 0, y: 0, w: 0, h: 0, vx: 0, vy: 0, vw: 0, vh: 0, tx: 0, ty: 0, tw: 0, th: 0, L: 0, press: null, raf: 0, last: 0, fresh: true, key: keyOf(box) };
    const m = MEMO.get(st.key); // thanh được vẽ lại: giọt kính trượt tiếp từ vị trí cũ
    if (m && m.cw === box.clientWidth) { Object.assign(st, { x: m.x, y: m.y, w: m.w, h: m.h, fresh: false }); st.kickLift = performance.now(); }
    bind(st);
  }
  build(st); box.append(st.lens); box.classList.add("lg-host");
  rebuild(st);
  const a = activeOf(box);
  if (a) { const r = rectIn(box, a); Object.assign(st, { tx: r.x, ty: r.y, tw: r.w, th: r.h }); if (st.fresh || !st.w) { Object.assign(st, { x: r.x, y: r.y, w: r.w, h: r.h }); st.fresh = false; } reveal(box, a); }
  paint(st, 0); kick(st);
}

function bind(st) {
  const box = st.box;
  box.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    const act = activeOf(box); if (!act) return;
    const scroll = box.scrollWidth > box.clientWidth + 2;
    if (scroll && !act.contains(e.target)) return; // thanh cuộn ngang: chỉ kéo khi bắt đầu từ mục đang chọn
    const br = box.getBoundingClientRect();
    st.press = { id: e.pointerId, x0: e.clientX, off: e.clientX - br.left + box.scrollLeft - st.x, drag: false, left: br.left };
    st.hold = true; st.holdAt = performance.now(); kick(st);
  });
  box.addEventListener("pointermove", e => {
    const p = st.press; if (!p || p.id !== e.pointerId) return;
    if (!p.drag && Math.abs(e.clientX - p.x0) > 5) { p.drag = true; try { box.setPointerCapture(e.pointerId); } catch (er) {} }
    if (p.drag) {
      const its = itemsOf(box), first = its[0], last = its[its.length - 1];
      const nx = e.clientX - p.left + box.scrollLeft - p.off;
      // kéo quá mép: cao su như iOS
      const lo = first.offsetLeft, hi = last.offsetLeft + last.offsetWidth - st.tw;
      st.tx = nx < lo ? lo - Math.sqrt(lo - nx) * 2.2 : nx > hi ? hi + Math.sqrt(nx - hi) * 2.2 : nx;
      const near = nearest(st); if (near) { st.tw = near.offsetWidth; st.th = near.offsetHeight; st.ty = near.offsetTop; }
      hover(st, near); kick(st);
    }
  }, { passive: true });
  const end = e => {
    const p = st.press; if (!p || (e && p.id !== e.pointerId)) return;
    st.press = null; st.hold = false;
    if (p.drag) {
      const near = nearest(st); hover(st, null);
      const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); };
      box.addEventListener("click", swallow, { capture: true, once: true }); setTimeout(() => box.removeEventListener("click", swallow, { capture: true }), 60);
      if (near) { const r = rectIn(box, near); Object.assign(st, { tx: r.x, ty: r.y, tw: r.w, th: r.h }); if (near !== activeOf(box)) setTimeout(() => near.click(), 0); }
    } else st.kickLift = performance.now();
    kick(st);
  };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  box.addEventListener("dragstart", e => e.preventDefault());
  box.addEventListener("click", e => { const it = e.target.closest && itemsOf(box).find(n => n.contains(e.target)); if (it) { const r = rectIn(box, it); Object.assign(st, { tx: r.x, ty: r.y, tw: r.w, th: r.h }); st.kickLift = performance.now(); kick(st); } });
}
// thanh cuộn ngang: đưa mục đang chọn vào giữa
function reveal(box, a) {
  if (box.scrollWidth <= box.clientWidth + 2) return;
  const want = clamp(a.offsetLeft + a.offsetWidth / 2 - box.clientWidth / 2, 0, box.scrollWidth - box.clientWidth);
  if (Math.abs(box.scrollLeft - want) > 2) box.scrollTo({ left: want, behavior: reduce ? "auto" : "smooth" });
}
function nearest(st) {
  const c = st.x + st.w / 2; let best = null, bd = 1e9;
  for (const n of itemsOf(st.box)) { const d = Math.abs(n.offsetLeft + n.offsetWidth / 2 - c); if (d < bd) { bd = d; best = n; } }
  return best;
}
function hover(st, n) { if (st.hov === n) return; st.hov = n; itemsOf(st.box).forEach(x => x.classList.toggle("lg-hover", x === n)); }

const RUN = new Set(); let loopId = 0, lastT = 0;
// một vòng lặp chung cho mọi giọt kính: ít lần gọi requestAnimationFrame, không chồng khung hình
function kick(st) { RUN.add(st); if (!loopId) { lastT = performance.now(); loopId = requestAnimationFrame(loop); } }
function loop(now) {
  loopId = 0;
  const dt = Math.min(1 / 30, Math.max(1 / 240, (now - lastT) / 1000)); lastT = now;
  for (const st of RUN) if (!step(st, now, dt)) RUN.delete(st);
  if (RUN.size) loopId = requestAnimationFrame(loop);
}
function step(st, now, dt) {
  if (!st.lens || !st.lens.isConnected) return false;
  const drag = st.press && st.press.drag;
  const K = drag ? 1100 : 380, D = drag ? 60 : 30; // lò xo: hơi nảy khi thả, bám tay khi kéo
  // tích phân bán ẩn chia nhỏ bước để ổn định ở mọi tốc độ khung hình
  const n = dt > 1 / 90 ? 2 : 1, h = dt / n;
  for (let i = 0; i < n; i++) for (const k of ["x", "y", "w", "h"]) { const v = "v" + k, a = K * (st["t" + k] - st[k]) - D * st[v]; st[v] += a * h; st[k] += st[v] * h; }
  if (reduce) { st.x = st.tx; st.y = st.ty; st.w = st.tw; st.h = st.th; st.vx = st.vw = 0; }
  const speed = Math.abs(st.vx) + Math.abs(st.vw) * .5;
  const recent = st.kickLift && now - st.kickLift < 220;
  const want = (st.hold && now - st.holdAt > 60) || drag || speed > 160 || recent ? 1 : 0;
  st.L += (want - st.L) * Math.min(1, dt * (want ? 14 : 6.5));
  if (!want && st.L < .004) st.L = 0;
  paint(st, now);
  const moving = Math.abs(st.tx - st.x) > .15 || Math.abs(st.tw - st.w) > .15 || Math.abs(st.ty - st.y) > .15 || speed > 1.5 || st.L > 0 || st.press || recent || st.hold;
  if (!moving) { st.x = st.tx; st.w = st.tw; st.y = st.ty; st.h = st.th; st.vx = st.vw = st.vy = st.vh = 0; paint(st, now); }
  return moving;
}
function paint(st, now) {
  const { lens, rep } = st; if (!lens) return;
  const L = st.L, v = st.vx, tb = st.box.classList.contains("tb-in");
  // phồng lên khi chạm, kéo giãn theo vận tốc như giọt nước
  const sx = 1 + Math.min(.18, Math.abs(v) / 2800), sy = 1 - Math.min(.09, Math.abs(v) / 5600);
  const grow = 1 + (tb ? .1 : .14) * L, m = 1 + (tb ? .14 : .2) * L;
  const w = st.w * grow * sx, h = st.h * grow * sy;
  const cx = st.x + st.w / 2, cy = st.y + st.h / 2, x = cx - w / 2, y = cy - h / 2;
  const r = Math.min(st.R || 999, h / 2);
  const W = st.W, H = st.H;
  st.clip.style.clipPath = `inset(${y.toFixed(2)}px ${(W - x - w).toFixed(2)}px ${(H - y - h).toFixed(2)}px ${x.toFixed(2)}px round ${r.toFixed(2)}px)`;
  st.shd.style.transform = `translate3d(${x.toFixed(2)}px,${(y + 1.5 + 5 * L).toFixed(2)}px,0) scale(${(w / 160).toFixed(4)},${(h / 36).toFixed(4)})`;
  for (const re of st.rects) { re.setAttribute("x", (x + .6).toFixed(2)); re.setAttribute("y", (y + .6).toFixed(2)); re.setAttribute("width", Math.max(0, w - 1.2).toFixed(2)); re.setAttribute("height", Math.max(0, h - 1.2).toFixed(2)); re.setAttribute("rx", Math.max(0, r - .6).toFixed(2)); }
  // ánh gương trượt theo hướng chuyển động
  const hx = clamp(.3 - v / 3000, .05, .7); st.spec.setAttribute("cx", hx.toFixed(3)); st.spec.setAttribute("fx", hx.toFixed(3));
  if (rep) rep.style.transform = `translate3d(${(cx * (1 - m)).toFixed(2)}px,${(cy * (1 - m)).toFixed(2)}px,0) scale(${m.toFixed(4)})`;
  lens.style.setProperty("--L", L.toFixed(3));
  const up = L > .35; if (up !== st.up) { st.up = up; lens.classList.toggle("lg-up", up); }
  MEMO.set(st.key, { x: st.x, y: st.y, w: st.w, h: st.h, cw: st.box.clientWidth });
}

/* quét và gắn giọt kính */
function scan() {
  document.querySelectorAll(HOSTS).forEach(box => {
    if (!box.isConnected || box.offsetParent === null || box.classList.contains("lg-replica") || box.closest(".lg-lens")) return;
    const lens = box.querySelector(":scope > .lg-lens");
    if (!lens) { if (itemsOf(box).length > 1) { attach(box); ro && ro.observe(box); } return; }
    const st = box._lg; if (!st) return;
    if (sigOf(box) !== st.sig) rebuild(st);
    const a = activeOf(box);
    if (a && !st.press) { const r = rectIn(box, a); if (r.x !== st.tx || r.w !== st.tw || r.y !== st.ty || r.h !== st.th) { Object.assign(st, { tx: r.x, ty: r.y, tw: r.w, th: r.h }); reveal(box, a); } }
    kick(st);
  });
}
let pend = 0, ro = null;
const later = () => { if (!pend) pend = requestAnimationFrame(() => { pend = 0; scan(); }); };
B.glassScan = later;
function init() {
  const relevant = m => {
    const t = m.target; if (!t || t.nodeType !== 1 || t.closest(".lg-lens")) return false;
    if (t.closest(HOSTS)) return true;
    if (m.type === "childList") for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches(HOSTS) || n.querySelector(HOSTS))) return true;
    return false;
  };
  const mo = new MutationObserver(ms => { if (ms.some(relevant)) later(); });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "aria-selected"] });
  document.addEventListener("change", e => { if (e.target && e.target.closest && e.target.closest(".lg-host")) later(); }, true);
  if ("ResizeObserver" in window) ro = new ResizeObserver(later); else addEventListener("resize", later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  // thanh trượt: tô phần đã chọn
  const fill = r => { const min = +r.min || 0, max = +r.max || 100, p = (r.value - min) / (max - min) * 100; r.style.setProperty("--p", p + "%"); };
  document.addEventListener("input", e => { if (e.target.type === "range") fill(e.target); }, true);
  let rp = 0; new MutationObserver(() => { if (!rp) rp = requestAnimationFrame(() => { rp = 0; document.querySelectorAll("input[type=range]").forEach(fill); }); }).observe(document.getElementById("main"), { childList: true, subtree: true });
  document.querySelectorAll("input[type=range]").forEach(fill);
  later();
}
B.on("ready", init);
})();
