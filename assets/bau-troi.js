/* Bầu trời ước mơ – cảnh 3D thật bằng WebGL2, viết tay, không dùng thư viện.
   Sao: 19.000 vì sao có thật (vị trí, độ sáng, màu), xoay quanh thiên cực như trời Việt Nam đêm hè.
   Ngân Hà: ảnh chụp thật của ESO/S. Brunier (CC BY 4.0). Trái Đất, Mặt Trăng, Sao Thổ: Solar System Scope (CC BY 4.0).
   Núi: dáng thật của dãy Shuksan nhìn từ hồ Picture Lake, dựng từ số liệu đo độ cao của USGS (phạm vi công cộng) và màu mặt đất
   từ ảnh vệ tinh Sentinel-2 (Contains modified Copernicus Sentinel data 2022), dò tia sẵn dưới ánh trăng thành ảnh toàn cảnh có độ xa.
   Hồ, đá, cỏ, thông gần: khối 3D trong trang, được chính vì sao đang bay chiếu sáng.
   Phim: phóng sao (rise), thành công (good), sao rơi (fail). Mọi hiệu ứng là hàm của thời gian nên tua tới đâu cũng đúng.
   Máy không có WebGL2 thì tự chuyển sang bản vẽ 2D cũ (bau-troi-2d.js). */
(function () {
"use strict";
const B = window.SBM;
const SRC = (document.currentScript && document.currentScript.src) || "assets/bau-troi.js";
const GOC = SRC.replace(/[^/]*$/, ""), QV = (SRC.match(/\?.*$/) || [""])[0];
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const eIO = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
};
const huong = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const gocCua = d => [Math.atan2(d[0], -d[2]), Math.asin(clamp(d[1] / (V.len(d) || 1), -1, 1))];
const bez = (p0, p1, p2, s) => { const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1], a * p0[2] + b * p1[2] + c * p2[2]]; };
const duong = (P, t) => bez(P.p0, P.p1, P.p2, Math.pow(clamp((t - P.t0) / P.dur, 0, 1), P.pow));
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const escapeHtml = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pick = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : "";

/* ---------- bầu trời: vĩ độ 16° Bắc, máy quay nhìn hướng Tây Nam, giờ sao 20h30 ---------- */
const LAT = 16 * RAD, AZ = 231 * RAD, LST = 307 * RAD, NUOC = -1.15;
// ma trận (c, s, z) → thế giới (x phải, y lên, -z phía trước); lưu theo cột cho GLSL
const MH = (() => {
  const E = [0, 1, 0], N = [-Math.sin(LAT), 0, Math.cos(LAT)], U = [Math.cos(LAT), 0, Math.sin(LAT)], ca = Math.cos(AZ), sa = Math.sin(AZ);
  const X = [0, 1, 2].map(i => E[i] * ca - N[i] * sa), F = [0, 1, 2].map(i => E[i] * sa + N[i] * ca);
  const m = []; for (let i = 0; i < 3; i++) m.push(X[i], U[i], -F[i]); return m;
})();

/* ---------- âm thanh ----------
   Tám đoạn trong assets/am/ tự dựng cho trang này (nhiều lớp trầm, nổ, gió, vang và hợp âm). Chưa tải kịp thì dùng bản tổng hợp gọn ở dưới. */
let AC = null;
const AM = { nap: .55, phong: 1, toi: .62, roi: .8, va: 1, bay: .62, sang: .85, tua: .34, tat: .8, vo: 1 }, amBuf = {}, amChay = new Set(); let amTai = null;
const CU = { toi: "shine", roi: "fall", va: "boom", bay: "whoosh", sang: "shine", tua: "whoosh", tat: "fall", vo: "boom" };
const taiAm = () => amTai || (amTai = Promise.all(Object.keys(AM).map(async k => { try {
  const r = await fetch("assets/am/" + k + ".mp3?v=1"); if (!r.ok) return; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = await r.arrayBuffer();
  amBuf[k] = await new Promise((ok, no) => { const p = new O(2, 1, 44100).decodeAudioData(d, ok, no); if (p && p.catch) p.catch(no); });
} catch (e) {} })));
const tatAm = s => { for (const g of amChay) { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + s); } };
function sfx(kind) {
  if (amBuf[kind]) try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = amBuf[kind]; g.gain.value = AM[kind]; s.connect(g);
    if (!AC._ra) { const c = AC._ra = AC.createDynamicsCompressor(); c.threshold.value = -3; c.knee.value = 2; c.ratio.value = 12; c.attack.value = .002; c.release.value = .18; c.connect(AC.destination); }
    g.connect(AC._ra); amChay.add(g); s.onended = () => { amChay.delete(g); g.disconnect(); }; s.start(); return;
  } catch (e) {}
  sfxGon(CU[kind] || kind);
}
window.sbmAm = { tai: taiAm, phat: sfx, co: k => !!amBuf[k] };
function sfxGon(kind) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const t = AC.currentTime, out = AC.createGain(); out.gain.value = .34; out.connect(AC.destination);
    const noise = (at, dur, f0, f1, q, vol, att, type) => { const len = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = buf; f.type = type || "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t + at); f.frequency.exponentialRampToValueAtTime(f1, t + at + dur); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + att); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur); s.connect(f).connect(g).connect(out); s.start(t + at); s.stop(t + at + dur + .05); };
    const tone = (at, dur, f0, f1, vol, att, type) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + dur); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + att); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + dur + .05); };
    if (kind === "nap") { tone(0, 1.6, 46, 190, .5, 1.35, "sawtooth"); noise(0, 1.55, 240, 3800, 3, .35, 1.45); tone(0, 1.55, 220, 1320, .1, 1.4); }
    if (kind === "phong") { tone(0, 1.5, 120, 26, 1, .008); noise(0, 1.1, 5200, 110, .7, 1, .01, "lowpass"); noise(.05, 2.6, 900, 4200, 1.4, .5, .25); noise(.1, 2, 2400, 500, 6, .18, .1); }
    if (kind === "shine") [660, 990, 1320, 1760, 2640].forEach((f, i) => tone(i * .09, 1.5, f, f * .999, .17, .02));
    if (kind === "fall") { noise(0, 3.1, 3600, 260, 2.4, .5, 1.2); tone(0, 3.1, 900, 90, .1, .6, "sawtooth"); }
    if (kind === "boom") { tone(0, 2.8, 78, 24, 1, .01); noise(0, 3.4, 1100, 50, .8, 1, .02, "lowpass"); }
    if (kind === "whoosh") noise(0, 1.8, 500, 3400, 1.6, .5, .5);
  } catch (e) {}
}

/* ================= CHƯƠNG TRÌNH ĐỒ HOẠ (GLSL) ================= */
const HD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define TAU 6.2831853
uniform float uDem;
`;
const G_SKY = `
uniform mat3 uH; uniform mat3 uG; uniform float uTh; uniform sampler2D uMW; uniform float uMwA;
uniform vec4 uGlow[3]; uniform vec3 uGlowC[3]; uniform float uVu; uniform sampler2D uN; uniform float uT; uniform float uLap;
vec3 nganHa(vec3 d){
  vec3 q=transpose(uH)*d; float c=cos(uTh),s=sin(uTh);
  vec3 e=vec3(c*q.x-s*q.y, s*q.x+c*q.y, q.z); vec3 g=uG*e;
  float l=atan(g.y,g.x), b=asin(clamp(g.z,-1.,1.));
  vec2 uv=vec2(.5-l/TAU, .5-b/1.39626);
  if(uv.y<.004||uv.y>.996) uv.y=clamp(uv.y,.004,.996);
  vec3 m=mix(textureLod(uMW,uv,.0).rgb,textureLod(uMW,uv,1.7).rgb,.62); m=pow(m,vec3(2.35));
  float edge=smoothstep(.0,.16,uv.y)*smoothstep(1.,.84,uv.y);
  float band=exp(-b*b*7.);
  m=max(m-vec3(.004),0.)*mix(.35,1.,edge);
  // ngả xanh tím ở rìa, ấm ở lõi như ảnh phơi sáng dài
  vec3 lanh=vec3(.62,.86,1.55), am=vec3(1.20,.97,.84); float loi=exp(-(l*l*1.6+b*b*22.));
  m*=mix(lanh,am,clamp(loi*1.15,0.,1.));
  m+=vec3(.0065,.009,.026)*band*(.55+.45*loi);
  return m*uMwA;
}
vec3 bauTroi(vec3 d){
  vec3 col=vec3(0.);
  float h=max(d.y,0.);
  float tat=mix(1.,smoothstep(-.015,.30,d.y)*.88+.12*smoothstep(-.02,.06,d.y),1.-uVu);
  col+=nganHa(d)*1.18*tat;
  if(uVu<.5){
    // nền trời đêm: chàm trên đỉnh, xanh lơ của khí quyển phát sáng gần chân trời
    col+=mix(vec3(.0062,.0105,.028),vec3(.0022,.0038,.012),smoothstep(0.,.85,h));
    float n=texture(uN,vec2(atan(d.x,-d.z)*.35,h*1.6)+vec2(uT*.0006,0.)).r;
    float ag=exp(-h*7.5);
    col+=vec3(.010,.034,.038)*ag*(.55+.9*n)+vec3(.004,.020,.012)*exp(-pow((h-.20)*7.,2.))*n;
    float az=atan(d.x,-d.z);
    col+=vec3(.060,.030,.016)*exp(-h*15.)*exp(-pow((az-.50)*1.6,2.));
    col+=vec3(.012,.018,.05)*uLap*(.4+.6*ag);
  }
  col*=1.-uDem;
  for(int i=0;i<3;i++){ float a=max(dot(d,uGlow[i].xyz),0.); float w=uGlow[i].w; if(w>0.) col+=uGlowC[i]*(pow(a,w)*.75+pow(a,w*.12+1.)*.10+pow(a,w*9.)*.9); }
  return col;
}`;
// ánh trăng dùng chung với lúc dò tia; đá cuội: ô Voronoi (độ dốc, mép, mã đá)
const G_DAT = `
const vec3 TRH=vec3(-.8318,.4848,.2703);
#define TRM (vec3(.446,.576,.792)*.62*(1.-uDem))
vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
vec4 cuoi(vec2 q,float z){ vec2 i=floor(q),f=fract(q); float a=9.,b=9.; vec2 g=vec2(0.),k=vec2(0.); for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 c=vec2(x,y),r=c+h2(i+c)*.86-f; float d=dot(r,r); if(d<a){ b=a; a=d; g=r; k=i+c; } else if(d<b) b=d; } return vec4(-g,sqrt(b)-sqrt(a),h2(k+3.7).x); }
`;
const SH = {
  man: [`layout(location=0) in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0.,1.); }`, null],
  troi: [`layout(location=0) in vec2 q; out vec2 n; void main(){ n=q; gl_Position=vec4(q,.99999,1.); }`,
    `in vec2 n; out vec4 o; uniform mat3 uCam;` + G_SKY + `void main(){ vec3 d=normalize(uCam*vec3(n,1.)); if(uVu<.5&&d.y<-.03) d=normalize(vec3(d.x,-.03,d.z)); o=vec4(bauTroi(d),1.); }`],
  // sao: mỗi sao là một chấm sáng; khi tua nhanh, dải nhiều đoạn nối vị trí cũ tới vị trí mới
  sao: [`layout(location=0) in vec4 e; layout(location=1) in vec3 c; uniform mat3 uH; uniform float uTh,uT,uPx,uA,uVu,uCull,uTatK,uHoi; uniform vec4 uTat; uniform mat4 uR; out vec3 vc; out float vs;
    float hs(float x){ return fract(sin(x*91.17)*43758.5); }
    void main(){ float a=cos(uTh),b=sin(uTh); vec3 d=uH*vec3(a*e.x+b*e.y,-b*e.x+a*e.y,e.z);
      float f=pow(2.512,-(e.w-1.6)); float al=max(d.y,0.); float tat=mix(smoothstep(-.012,.02,d.y)*exp(-.055/(al+.05)),1.,uVu);
      float id=float(gl_VertexID); float lung=mix(.10+.42*exp(-al*5.),0.,uVu);
      float tw=1.+lung*(sin(uT*(5.+7.*hs(id))+id)*.6+sin(uT*(11.+9.*hs(id+3.))+id*1.7)*.4);
      float I=f*tat*tw; if(uTatK>.5){ float go=acos(clamp(dot(d,uTat.xyz),-1.,1.))+(hs(id+7.)-.5)*.42,k=uTat.w-go; float con=smoothstep(0.,.05,k)*(1.+1.6*exp(-pow((k-.07)*22.,2.))); float hs_=hs(id+11.); I*=max(con,smoothstep(hs_,hs_+.12,uHoi*1.12)); } float s=uPx*(1.05+1.55*pow(I,.34)); s=clamp(s,1.35*uPx,8.5*uPx);
      vec3 mau=mix(c,c*vec3(1.+.35*sin(uT*9.+id),1.,1.+.35*cos(uT*8.+id)),lung);
      vc=mau*min(pow(I,.70)*2.7,6.)*uA; vs=s; gl_PointSize=s*2.4; gl_Position=uR*vec4(d,0.); gl_Position.z=gl_Position.w*.9999;
      if(I*uA<.0006) gl_Position=vec4(2.,2.,2.,1.); }`,
    `in vec3 vc; in float vs; out vec4 o; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; o=vec4(vc*(exp(-r*9.)+.10*exp(-r*2.6)*(1.-r)),0.); }`],
  vet: [`layout(location=0) in vec4 e; layout(location=1) in vec3 c; layout(location=2) in vec2 k; uniform mat3 uH; uniform float uTh,uD,uPx,uA; uniform mat4 uR; uniform vec2 uRes; out vec3 vc; out float vy;
    vec4 P(float th){ float a=cos(th),b=sin(th); vec3 d=uH*vec3(a*e.x+b*e.y,-b*e.x+a*e.y,e.z); vec4 p=uR*vec4(d,0.); vy=d.y; return p; }
    void main(){ float th=uTh-uD*k.x; vec4 p=P(th); float yy=vy; vec4 p2=P(th-max(uD*.06,.001)); vy=k.y;
      float f=pow(2.512,-(e.w-1.6)); float tat=smoothstep(-.012,.03,yy)*exp(-.05/(max(yy,0.)+.05));
      if(p.w<.02||p2.w<.02){ gl_Position=vec4(2.,2.,2.,1.); vc=vec3(0.); return; }
      vec2 s=p.xy/p.w*uRes, s2=p2.xy/p2.w*uRes; vec2 t=normalize(s-s2+vec2(1e-5,0.)); vec2 n=vec2(-t.y,t.x);
      float w=uPx*(.85+1.25*pow(f,.30))*(1.-.55*k.x); w=min(w,4.6*uPx);
      vc=c*min(pow(f,.5)*1.25,3.2)*tat*pow(1.-k.x,1.35)*uA;
      p.xy+=n*k.y*w*2./uRes*p.w; p.z=p.w*.9999; gl_Position=p; }`,
    `in vec3 vc; in float vy; out vec4 o; void main(){ o=vec4(vc*exp(-vy*vy*3.2),0.); }`],
  // núi và rừng bờ xa: ảnh toàn cảnh dò tia sẵn; biết độ xa từng điểm nên dời đúng theo mắt nhìn, soi được xuống hồ và bắt sáng vì sao bay qua
  nui: [`layout(location=0) in vec2 q; uniform mat4 uVP; uniform vec3 uMat; out vec3 w; void main(){ float a=q.x*1.64; w=vec3(sin(a),mix(-.036,.318,q.y),-cos(a))*900.; gl_Position=uVP*vec4(uMat+w,1.); }`,
    `in vec3 w; out vec4 o; uniform sampler2D uTx,uPt,uN; uniform mat4 uVP; uniform vec3 uMat,uSk; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform float uT,uCo;
    const float A=1.65,E0=-.02,E1=.302266;
    float xa(vec2 p){ return 300.*pow(60.,texture(uPt,p).b); }
    void main(){ float r=length(w.xz),a0=atan(w.x,-w.z),t0=w.y/r; vec2 F=w.xz/r; float ben=dot(uMat.xz,vec2(-F.y,F.x)); float d=900.,e=t0,a=a0; vec2 p;
      for(int i=0;i<3;i++){ p=vec2((a+A)/(2.*A),(E1-e)/(E1-E0)); d=xa(clamp(p,.002,.998)); e=t0+(uMat.y-1.72)/d; a=a0+ben/d; }
      p=vec2((a+A)/(2.*A),(E1-e)/(E1-E0)); if(p.y<0.||p.y>1.||p.x<0.||p.x>1.) discard; vec4 t=texture(uTx,p); if(t.a<.02) discard;
      vec3 c=pow(t.rgb,vec3(2.2))*uCo; vec4 g=texture(uPt,p); float nr=g.r*2.-1.,nu=g.g*2.-1.,nv=sqrt(max(0.,1.-nr*nr-nu*nu));
      vec3 N=vec3(-F.y*nr-F.x*nv,nu,F.x*nr-F.y*nv); float cao=d*e+2.87; vec3 P=vec3(F.x*d,uMat.y+d*t0,F.y*d); float mx=max(c.r,max(c.g,c.b)); vec3 al=c/max(mx,.004)*clamp(mx*2.4+.03,0.,.85);
      for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-P; float r2=dot(l,l); l/=sqrt(r2); c+=al*uLc[i]*(max(dot(N,l),0.)*.95+.06)*uL[i].w*.55/(1.+r2*.0000035)*t.a; }
      // sương là là trên hồ và dải mây vắt ngang sườn núi, trôi rất chậm
      float n1=texture(uN,vec2(a*.62+uT*.0011,cao*.0011+uT*.0004)).r,n2=texture(uN,vec2(a*1.9-uT*.0016,cao*.0034)).g; vec3 hz=vec3(.020,.036,.064)*(1.-uDem)+uSk*.05+(uLc[0]*uL[0].w+uLc[1]*uL[1].w)*.00030;
      float s1=exp(-max(cao,0.)*.020)*smoothstep(900.,2600.,d)*smoothstep(.30,.75,n1*.65+n2*.35)*.85;
      float bc=300.+150.*(n2-.5)+a*70.; float s2=exp(-pow((cao-bc)/(70.+60.*n1),2.))*smoothstep(3200.,5600.,d)*smoothstep(.47,.74,n1*.55+n2*.45)*.80;
      c=mix(c,hz*1.15*t.a,clamp(s1,0.,1.)); c=mix(c,(hz*1.9+vec3(.012,.016,.024)*(1.-uDem))*t.a,clamp(s2,0.,1.)); o=vec4(c,t.a);
      float dd=d; if(t0<0.) dd=min(dd,(uMat.y+1.15)/-t0*.96); vec4 k=uVP*vec4(uMat+w/r*dd,1.); gl_FragDepth=clamp(k.z/k.w*.5+.5,0.,.99999); }`],
  // đất gần: rêu, sỏi ven bờ, đáy hồ đá cuội có vân nắng trăng
  dat: [`layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat4 uVP; out vec3 w; out vec3 N; void main(){ w=p; N=n; gl_Position=uVP*vec4(p,1.); }`,
    `in vec3 w; in vec3 N; out vec4 o; uniform sampler2D uN,uSg; uniform vec3 uEye; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform vec4 uRing; uniform vec3 uRingC,uSk; uniform float uT;` + G_DAT + `
    void main(){ vec3 n=normalize(N); float d=length(w-uEye); vec2 q=w.xz; float n1=texture(uN,q*.13).r,n2=texture(uN,q*.61+.3).g,n3=texture(uN,q.yx*2.7).b;
      float bo=w.y+1.15+(n1-.5)*.34; float soi=smoothstep(.60,.28,bo); vec3 a=mix(vec3(.022,.030,.014),vec3(.060,.062,.030),n2*n3*1.7);
      if(soi>.001){ vec4 s1=cuoi(q*3.1+n1*.8,uT*0.),s2=cuoi(q*9.7+7.,0.); float lon=smoothstep(.30,.62,n2); vec4 s=mix(s2,s1,lon); vec3 nd=normalize(n+vec3(s.x,0.,s.y)*mix(.8,1.5,lon));
        float h=s.w; vec3 da=mix(vec3(.095,.092,.088),vec3(.17,.135,.10),step(.62,h)); da=mix(da,vec3(.060,.075,.070),step(h,.28)); da*=(.55+.9*fract(h*7.3))*(.35+.65*smoothstep(.0,.35,s.z))*(.8+.5*n3);
        float am=smoothstep(.16,-.02,bo); da*=mix(1.,.42,am); a=mix(a,da,soi); n=normalize(mix(n,nd,soi)); }
      vec3 c=a*(uSk*(.42+.58*n.y)+TRM*max(dot(n,TRH),0.));
      if(w.y<-1.13){ float s=-1.15-w.y; vec3 v=texture(uSg,q*.33+vec2(uT*.021,uT*.013)).rgb,v2=texture(uSg,q*.47-vec2(uT*.017,-uT*.011)).rgb; float vn=pow(clamp((v.b+v2.b-.78)*1.9,0.,1.),3.); c+=a*TRM*vn*2.6*exp(-s*1.1)*smoothstep(0.,.12,s); }
      for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-w; float r2=dot(l,l); l/=sqrt(r2); c+=(a+.012)*uLc[i]*(max(dot(n,l),0.)*.9+.1)*uL[i].w/(1.+r2*.035); }
      float r=length(q-uRing.xy)-uRing.z; c+=uRingC*uRing.w*(exp(-r*r*3.)+.25*exp(-max(-r,0.)*.55)*step(r,0.))*(.35+n2); o=vec4(c,1.); }`],
  // đá ven hồ
  da: [`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 a; layout(location=3) in vec4 b; uniform mat4 uVP; out vec3 w; out vec3 N; out float m;
    void main(){ float c=cos(b.x),s=sin(b.x); mat2 R=mat2(c,s,-s,c); vec3 k=vec3(1.,b.y,b.z); vec3 q=p*k*a.w; q.xz=R*q.xz; vec3 u=n/k; u.xz=R*u.xz; N=u; m=b.w; w=a.xyz+q; gl_Position=uVP*vec4(w,1.); }`,
    `in vec3 w; in vec3 N; in float m; out vec4 o; uniform sampler2D uN; uniform vec3 uEye; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform vec4 uRing; uniform vec3 uRingC,uSk; uniform float uT;` + G_DAT + `
    void main(){ vec3 n=normalize(N); vec3 an=abs(n); vec2 q=an.y>.6?w.xz:(an.x>an.z?w.zy:w.xy); q+=m*7.; float n1=texture(uN,q*.55).r,n2=texture(uN,q*2.3).g,n3=texture(uN,q*7.1).b; n=normalize(n+vec3(n2-.5,(n3-.5)*.6,n1-.5)*1.1);
      vec3 a=mix(vec3(.060,.062,.066),vec3(.15,.14,.128),n1*.6+n3*.5); a=mix(a,vec3(.070,.085,.034),smoothstep(.52,.70,n2*.6+n1*.4+n.y*.16-.06)*.75*smoothstep(-.95,-.7,w.y)); a=mix(a,vec3(.21,.20,.17),smoothstep(.66,.74,n3*.5+n1*.5)*.6);
      float am=smoothstep(-.96,-1.10,w.y+(n1-.5)*.08); a*=mix(1.,.36,am); vec3 v=normalize(uEye-w); vec3 c=a*(uSk*(.35+.65*n.y)*(.45+.55*smoothstep(-1.2,-.8,w.y))+TRM*max(dot(n,TRH),0.)); c+=am*(1.-uDem)*vec3(.05,.075,.12)*pow(1.-max(dot(n,v),0.),4.)*.5;
      for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-w; float r2=dot(l,l); l/=sqrt(r2); c+=((a+.01)*(max(dot(n,l),0.)*.9+.08)+am*.5*pow(max(dot(n,normalize(l+v)),0.),40.))*uLc[i]*uL[i].w/(1.+r2*.035); }
      float r=length(w.xz-uRing.xy)-uRing.z; c+=(a+.02)*uRingC*uRing.w*2.*exp(-r*r*2.); o=vec4(c,1.); }`],
  // mặt hồ: sóng theo gió có vùng lặng vùng gợn, bóng kéo dài theo chiều đứng, gần bờ nhìn thấu đáy
  nuoc: [`layout(location=0) in vec4 p; uniform mat4 uVP; out vec3 w; out float s; void main(){ w=p.xyz; s=p.w; gl_Position=uVP*vec4(w,1.); }`,
    `in vec3 w; in float s; out vec4 o; uniform sampler2D uN,uRf,uSg; uniform vec3 uEye,uSk; uniform vec2 uRes; uniform float uT,uTan,uMuot; uniform vec4 uRing; uniform vec3 uRingC; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform vec4 uGiot[4];
    vec2 S(vec2 q){ return texture(uSg,q).rg*2.-1.; }
    void main(){ vec3 v=uEye-w; float d=length(v); v/=d; vec2 q=w.xz; const mat2 X=mat2(.80,.60,-.60,.80);
      float vung=texture(uN,q*.0031+vec2(uT*.0007,0.)).r*.6+texture(uN,X*q*.013-vec2(uT*.0016,0.)).g*.4; float lang=smoothstep(.40,.60,vung),bi=mix(.10,1.,lang);
      vec2 g=S(q*.41+vec2(.030,.047)*uT)*.30+S(X*q*.151+vec2(-.017,.026)*uT)*.42*X+S(q.yx*.047+vec2(.009,.012)*uT)*.42; g*=bi*.026;
      for(int i=0;i<4;i++){ vec2 h=q-uGiot[i].xy; float r=length(h)+1e-3,f=uGiot[i].z*.55,k=r-f; g+=h/r*sin(k*15.)*exp(-k*k*5.)*uGiot[i].w*exp(-uGiot[i].z*.55)*.16/(1.+r*.5); }
      float rg=length(q-uRing.xy)-uRing.z; float so=exp(-rg*rg*.45)*uRing.w; g+=normalize(q-uRing.xy+1e-3)*sin(rg*3.2)*so*.10;
      vec2 f=normalize(-v.xz); float gf=dot(g,f),gs=dot(g,vec2(-f.y,f.x)); vec2 uv=gl_FragCoord.xy/uRes; float ky=1./uTan,kx=ky*uRes.y/uRes.x,tr=max(v.y-.0085,.0005)*.5*ky*.92;
      float nh=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),rong=(.0022+bi*.013*smoothstep(3.,70.,d))*ky; vec3 rf=vec3(0.); float W=0.;
      for(int i=0;i<7;i++){ float j=(float(i)-3.+(nh-.5)*.95)/3.; float k=exp(-j*j*1.7); float dy=gf*ky+j*rong; dy=dy>0.?tr*(1.-exp(-dy/tr)):dy; rf+=k*texture(uRf,clamp(uv+vec2(gs*(v.y+.05)*kx+j*rong*.05,dy),vec2(.002),vec2(.998))).rgb; W+=k; } rf/=W;
      float cs=clamp(v.y-gf*.9,.0,1.),F=.05+.95*pow(1.-cs,3.4); F=min(F,.93);
      vec3 than=vec3(.0010,.0044,.0060)*(1.-uDem)+uSk*vec3(.004,.016,.018); float sau=exp(-s*.95/max(sqrt(1.-(1.-v.y*v.y)*.56),.3)); vec3 c=rf*F+than*(1.-F)*(1.-sau);
      vec3 n=normalize(vec3(-g.x*1.6,1.,-g.y*1.6)); for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-w; float r2=dot(l,l); l/=sqrt(r2); float k=pow(max(dot(n,normalize(l+v)),0.),150.); c+=uLc[i]*uL[i].w*(k*.9+.0012)/(1.+r2*.0012); }
      c+=uRingC*uRing.w*exp(-rg*rg*1.5)*.22; float A=1.-(1.-F)*sau;
      float m=(1.-exp(-d*.0016))*smoothstep(.30,.72,texture(uN,q*.0042+vec2(uT*.0014,uT*.0005)).b*.6+texture(uN,q*.011-vec2(uT*.0011,0.)).r*.4)*.55; c=mix(c,vec3(.020,.036,.064)*(1.-uDem)+uSk*.05,m*.6); o=vec4(c,mix(A,1.,m)); }`],
  co: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec3 b; uniform mat4 uVP; uniform float uT; uniform vec4 uGio; uniform vec3 uTam; out vec3 w; out float h; out float m; out vec3 T; out float ben;
    void main(){ float H=a.w; vec3 p=a.xyz; float g=sin(uT*1.25+p.x*.42+p.z*.31)*.5+sin(uT*2.3+p.x*1.1-p.z*.6+b.y*6.)*.28+sin(uT*.43+p.x*.12)*.45;
      vec2 be=vec2(cos(b.x),sin(b.x))*(.18+.34*b.y)+vec2(.16,.05)*g*(.6+uGio.w);
      vec2 r=p.xz-uTam.xz; float rl=length(r)+.05; vec2 rd=r/rl;
      be+=rd*uGio.x*exp(-pow((rl-uGio.y)*.32,2.))*(1.+.5*sin(uT*34.+b.y*40.))-rd*uGio.z/(1.+rl*rl*.05);
      float k=q.y; float L=length(be); vec2 bd=be/max(L,1e-3); L=min(L,1.35);
      vec3 c=p+vec3(bd.x*L*k*k*H*.8,H*k*(1.-.34*L*L*k*.5),bd.y*L*k*k*H*.8);
      vec2 sd=vec2(cos(b.x+1.57),sin(b.x+1.57)); c.xz+=sd*q.x*(.0055+.0040*b.z)*(1.-k*k*.95)*(1.+H*.35); w=c; h=k; m=b.z; ben=q.x; T=normalize(vec3(bd.x*L*k*1.6,1.,bd.y*L*k*1.6)); gl_Position=uVP*vec4(c,1.); }`,
    `in vec3 w; in float h; in float m; in vec3 T; in float ben; out vec4 o; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform vec3 uSk; uniform vec4 uRing; uniform vec3 uRingC;` + G_DAT + `
    void main(){ vec3 a=mix(vec3(.020,.036,.012),mix(vec3(.105,.150,.045),vec3(.25,.20,.085),smoothstep(.45,1.,m)),h*h)*(1.-.28*exp(-ben*ben*18.)); float dt=dot(T,TRH); vec3 c=a*(uSk*(.20+1.4*h)+TRM*(.20+.80*sqrt(max(1.-dt*dt,0.)))*h);
      for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-w; float r2=dot(l,l); l/=sqrt(r2); float d=dot(T,l); c+=(a*1.15+.004)*uLc[i]*uL[i].w*(.35+.65*sqrt(max(1.-d*d,0.)))*(.18+.82*h)/(1.+r2*.04); }
      float r=length(w.xz-uRing.xy)-uRing.z; c+=(a+.01)*uRingC*uRing.w*2.6*exp(-r*r*1.4)*h; o=vec4(c,1.); }`],
  // khóm cỏ có bông: ảnh dò tia từ hàng trăm lá thật, uốn theo gió
  khom: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec3 b; uniform mat4 uVP; uniform vec3 uEye,uTam; uniform float uT; uniform vec4 uGio; out vec2 uv; out vec3 w; out float h; out float m;
    void main(){ vec3 p=a.xyz; float H=a.w; vec2 f=normalize(uEye.xz-p.xz+1e-4); float j=(b.y-.5)*1.1,cj=cos(j),sj=sin(j); f=mat2(cj,sj,-sj,cj)*f; vec2 r=vec2(-f.y,f.x);
      float g=sin(uT*1.25+p.x*.42+p.z*.31)*.5+sin(uT*2.1+p.x*1.1-p.z*.6+b.y*6.)*.22+sin(uT*.43+p.x*.12)*.45; vec2 be=vec2(.13,.04)*g*(.6+uGio.w); vec2 t=p.xz-uTam.xz; float rl=length(t)+.05; vec2 rd=t/rl;
      be+=rd*uGio.x*exp(-pow((rl-uGio.y)*.32,2.))*(1.+.4*sin(uT*30.+b.y*40.))-rd*uGio.z/(1.+rl*rl*.05); float L=length(be); be*=min(L,1.1)/max(L,1e-3); L=min(L,1.1);
      float k=q.y*q.y; w=vec3(p.x+r.x*q.x*H+be.x*k*H*.95,p.y+q.y*H*(1.-.30*L*L*q.y),p.z+r.y*q.x*H+be.y*k*H*.95); float o_=mod(b.x,4.),hg=floor(b.x*.25+.001),lat=b.z>.5?1.:-1.; uv=vec2((o_+.5+q.x*lat*.985)*.25,(hg+1.-(.008+q.y*.985))*.5); h=q.y; m=fract(b.z*7.7+b.y*3.1); gl_Position=uVP*vec4(w,1.); }`,
    `in vec2 uv; in vec3 w; in float h; in float m; out vec4 o; uniform sampler2D uTx; uniform float uMau; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform vec3 uSk; uniform vec4 uRing; uniform vec3 uRingC;
    void main(){ vec4 t=texture(uTx,uv,-.55); float al=clamp((t.a-.40)/max(fwidth(t.a),.0015)*uMau+.5,0.,1.); if(al<.04||t.a<.05) discard; vec3 a=pow(t.rgb,vec3(2.2))/t.a; a=mix(a,vec3(dot(a,vec3(.3,.5,.2))),.28); a*=mix(vec3(.80,.98,.98),vec3(1.10,1.,.84),m)*(.62+.45*m); vec3 c=a*(.34+.56*h)*(1.-uDem);
      for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-w; float r2=dot(l,l); c+=(a*1.5+.003)*uLc[i]*uL[i].w*(.25+.85*h)/(1.+r2*.04); }
      float r=length(w.xz-uRing.xy)-uRing.z; c+=(a*1.4+.006)*uRingC*uRing.w*2.6*exp(-r*r*1.4)*h; o=vec4(c,al); }`],
  // thông gần: ảnh dò tia của cây dựng tới từng lá kim, có pháp tuyến để bắt sáng
  cay: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec3 b; uniform mat4 uVP; uniform vec3 uEye; uniform float uT; uniform vec4 uGio; out vec2 uv; out vec3 w; out vec2 rr;
    void main(){ vec3 p=a.xyz; vec2 f=normalize(uEye.xz-p.xz+1e-4); vec2 r=vec2(-f.y,f.x); float H=a.w; float lac=(sin(uT*.8+p.x)*.004+sin(uT*1.9+p.z)*.0015)*(1.+uGio.w*2.)*q.y*q.y*H;
      p.xz+=r*(q.x*H*.5+lac); p.y+=q.y*H; w=p; rr=r; uv=vec2((q.x*.985+.5+b.x)*.25,1.-.003-q.y*.994); gl_Position=uVP*vec4(p,1.); }`,
    `in vec2 uv; in vec3 w; in vec2 rr; out vec4 o; uniform sampler2D uTx,uPt; uniform float uT,uMau; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform vec3 uSk; uniform float uClip;
    void main(){ if(uClip>.5&&w.y<-1.17) discard; vec2 u=uv; u.x+=sin(uT*1.3+uv.y*31.+w.x)*.00045*(1.-uv.y); vec4 t=texture(uTx,u,-.5); float al=clamp((t.a-.36)/max(fwidth(t.a),.0015)*uMau+.5,0.,1.); if(al<.04||t.a<.05) discard; vec3 a=pow(t.rgb,vec3(2.2))/t.a; vec2 g=texture(uPt,u).rg*2.-1.; float nv=sqrt(max(0.,1.-dot(g,g)));
      vec3 N=vec3(rr.x*g.x+rr.y*nv,g.y,rr.y*g.x-rr.x*nv); vec3 c=a*.62*(1.-uDem); for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-w; float r2=dot(l,l); l/=sqrt(r2); c+=a*1.6*uLc[i]*uL[i].w*(.10+.9*max(dot(N,l),0.))/(1.+r2*.010); } o=vec4(c,al); }`],
  // đom đóm bay trên đồng cỏ và mép nước; đèn nhà bên kia hồ
  dom: [`layout(location=0) in vec4 a; uniform mat4 uVP; uniform float uT,uPx,uA; uniform vec4 uGio; out vec3 vc; out float vk;
    float hs(float x){ return fract(sin(x*91.17)*43758.5); }
    void main(){ float i=abs(a.w); vec3 p=a.xyz; float n; if(a.w>0.){ float k=uT*(.15+.14*hs(i))+i*7.; p+=vec3(1.4*sin(k*1.3)+.5*sin(k*3.1),.40*sin(k*2.2)+.12*sin(k*5.3),1.2*cos(k)+.4*cos(k*2.7)); n=pow(max(0.,sin(uT*(.55+.7*hs(i+3.))+i*2.4)),3.)*uA*(1.-min(uGio.w*.25,.6)); vc=mix(vec3(1.25,1.05,.26),vec3(.72,1.30,.34),hs(i+9.))*n*1.5; vk=0.; }
      else { n=(.86+.14*sin(uT*(1.7+hs(i))+i*3.))*(1.-uDem); vc=vec3(1.9,1.02,.36)*n*hs(i+2.)*1.1; vk=1.; }
      gl_Position=uVP*vec4(p,1.); float d=gl_Position.w; gl_PointSize=vk>.5?uPx*(9.+5.*hs(i+5.)):clamp(uPx*150./max(d,.6),5.*uPx,30.*uPx); if(n<.02||d<.3) gl_Position=vec4(2.,2.,2.,1.); }`,
    `in vec3 vc; in float vk; out vec4 o; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; float e=1.-r; o=vec4(vk>.5?vc*(exp(-r*34.)*2.6+.055/(r*9.+.18)*e*e):vc*(exp(-r*60.)*3.6+exp(-r*14.)*.35+.016/(r*5.+.16)*e*e),0.); }`],
  // sao điều ước, quầng sáng, vòng xung kích, lóa ống kính
  hat: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 c; layout(location=3) in vec4 k; uniform mat4 uVP,uR; uniform float uAsp; out vec2 p; out vec4 vc; out vec3 vk;
    void main(){ vec4 o=a.w>.5?uVP*vec4(a.xyz,1.):uR*vec4(a.xyz,0.); if(o.w<.02){ gl_Position=vec4(2.,2.,2.,1.); return; } if(a.w<.5) o.z=o.w*.9998; p=q; vc=c; vk=k.xyz; vec2 s=vec2(k.x*(k.y>1.5&&k.y<2.5?1.:1.),k.x*(k.y>1.5&&k.y<2.5?.05:1.)); o.xy+=q*s/vec2(uAsp,1.)*o.w; gl_Position=o; }`,
    `in vec2 p; in vec4 vc; in vec3 vk; out vec4 o; uniform float uT; uniform sampler2D uN;
    float gai(vec2 q,float w,float L){ return exp(-abs(q.y)*w)*exp(-abs(q.x)*L)*(1.-smoothstep(.7,1.,abs(q.x))); }
    void main(){ float r=length(p); float v=0.; vec3 c=vc.rgb; float e=max(1.-r,0.);
      if(vk.y<.5){ float a=vk.z*.07; mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a)); vec2 q=R*p; vec2 d=mat2(.7071,-.7071,.7071,.7071)*q;
        float nh=exp(-r*r*900.)*7.+exp(-r*r*160.)*1.5; float qu=.055/(r*r*60.+.25)*e*e; float g=gai(q.xy,150.,5.5)+gai(q.yx,150.,5.5)+(gai(d.xy,190.,11.)+gai(d.yx,190.,11.))*.45;
        c=mix(vc.rgb,vec3(1.),clamp(nh*.35,0.,.85))*(nh+g*1.25+qu)+vec3(.9,.35,.2)*.0; v=1.; }
      else if(vk.y<1.5){ float w=vk.z; float d=(r-.86)/(r<.86?w*3.2:w*1.3); v=exp(-d*d)*.62+.12*smoothstep(.1,.86,r)*step(r,.86); c=vc.rgb*mix(vec3(.75,.9,1.25),vec3(1.25,.95,.7),smoothstep(.8,.92,r)); }
      else if(vk.y<2.5){ v=exp(-abs(p.x)*4.5)*exp(-p.y*p.y*7.)*(1.-smoothstep(.75,1.,abs(p.x))); }
      else if(vk.y<3.5){ v=e*e*(.12/(r*r*9.+.12)); }
      else { float n=texture(uN,p*.17+vk.z+uT*.004).r*.62+texture(uN,p*.43-vk.z-uT*.007).g*.48; v=smoothstep(1.,.15,r+(.5-n)*.55)*smoothstep(.34,.90,n+e*.20)*smoothstep(1.,.62,r); }
      o=vec4(c*v*vc.a,0.); }`],
  // vệt lửa theo đường bay
  duoi: [`layout(location=0) in vec2 q; uniform mat4 uVP; uniform vec2 uRes; uniform vec3 uP0,uP1,uP2; uniform float uT,uT0,uDur,uPow,uLife,uW,uGrow,uTurb,uMin,uTan; out vec2 v; out float tb; out float gia;
    vec3 path(float t){ float s=pow(clamp((t-uT0)/uDur,0.,1.),uPow); float a=1.-s; return a*a*uP0+2.*a*s*uP1+s*s*uP2; }
    vec3 cuon(float t,float a){ return vec3(sin(t*11.+a*1.5)+.4*sin(t*27.),.5*sin(t*15.+a),cos(t*13.+a*1.3)+.4*cos(t*23.))*a*a*uTurb; }
    void main(){ float g=pow(q.x,1.7)*uLife; float t=uT-g; tb=t; gia=q.x; vec3 p=path(t),p2=path(t-.006-g*.02); float ds=1.+length(p)*.0045; p+=cuon(t,g)*ds; p2+=cuon(t-.006-g*.02,g)*ds;
      vec4 a=uVP*vec4(p,1.),b=uVP*vec4(p2,1.); if(a.w<.15||b.w<.15||t<uT0-.001&&q.x>0.&&distance(p,p2)<1e-5){ gl_Position=vec4(2.,2.,2.,1.); v=vec2(0.); return; }
      vec2 A=a.xy/a.w*uRes,Bb=b.xy/b.w*uRes; vec2 d=A-Bb; vec2 n=length(d)<.01?vec2(1.,0.):normalize(vec2(-d.y,d.x));
      float w=max(uW*(.35+uGrow*g)/a.w/uTan*uRes.y,uMin*(1.-.5*q.x)); v=vec2(q.x,q.y); a.xy+=n*q.y*w/uRes*a.w; gl_Position=a; }`,
    `in vec2 v; in float tb; in float gia; out vec4 o; uniform sampler2D uN; uniform vec3 uC0,uC1,uC2; uniform float uA,uT;
    void main(){ float y=v.y,g=gia; float n=texture(uN,vec2(tb*1.7,y*.22+.5)).r,n2=texture(uN,vec2(tb*5.3+.3,y*.6)).g; float x=y+(n-.5)*.8*g;
      float loi=exp(-x*x*60.)*exp(-g*5.2), giua=exp(-x*x*9.)*exp(-g*3.)*(.45+1.1*n), ngoai=exp(-x*x*2.6)*(1.-y*y)*exp(-g*2.6)*(.15+1.35*n*n2*1.6);
      vec3 c=uC0*loi*5.5+uC1*giua*1.7+uC2*ngoai*.62; o=vec4(c*uA*(1.-smoothstep(.75,1.,g)),0.); }`],
  // tia lửa, mảnh vỡ, hạt hút vào, tàn lửa bay lên, sao vụt qua: vị trí tính theo thời gian
  tia: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform mat4 uVP; uniform vec2 uRes; uniform vec3 uP0,uP1,uP2,uEye,uF; uniform float uT,uT0,uDur,uPow,uTan,uMin,uSp,uK; uniform int uM; uniform vec3 uC0,uC1; uniform float uA; out vec3 vc; out vec2 v;
    vec3 path(float t){ float s=pow(clamp((t-uT0)/uDur,0.,1.),uPow); float k=1.-s; return k*k*uP0+2.*k*s*uP1+s*s*uP2; }
    vec3 cau(vec2 r){ float z=r.x*2.-1.,f=r.y*TAU,s=sqrt(1.-z*z); return vec3(s*cos(f),z,s*sin(f)); }
    float al; float W;
    vec3 P(float t){
      if(uM==0){ float tb=uT0+pow(a.x,1.35)*uDur*.92; float g=t-tb,L=.45+a.y*1.5; al=g<0.?0.:pow(max(1.-g/L,0.),1.4); vec3 o=path(tb),d=normalize(path(tb+.012)-path(tb)+1e-5); float sc=(1.+length(o)*.028)*uSp; g=max(g,0.);
        vec3 vv=-d*(2.+16.*a.z)*sc+cau(b.xy)*(2.+10.*b.z*b.z)*sc; W=(.012+.03*b.w)*sc; return o+vv*(1.-exp(-1.9*g))/1.9+vec3(0.,-3.6*g*g*sc*.6,0.); }
      if(uM==1){ float g=max(t-uT0,0.),L=uDur*(.35+.65*a.y); al=t<uT0?0.:pow(max(1.-g/L,0.),1.3)*(.6+.4*sin(t*40.+a.x*90.)); W=uK*(.4+a.z); return uP0+cau(b.xy)*uSp*(.18+.82*pow(b.z,.6))*(1.-exp(-2.3*g))/2.3+vec3(0.,-.09*uSp*g*g,0.); }
      if(uM==2){ float bd=a.x*.72*uDur,L=uDur*(.24+.2*a.y); float g=(t-uT0-bd)/L; al=(g<0.||g>1.)?0.:smoothstep(0.,.25,g); g=clamp(g,0.,1.); float R=(1.4+7.5*a.z)*(1.-g*g*g); float an=b.x*TAU+g*g*(3.+3.*b.y); W=.004+.008*b.w*b.w; return uP0+vec3(cos(an)*R,(pow(b.z,1.4)*6.5-.3)*(1.-g*g),sin(an)*R*.8); }
      if(uM==3){ float tr=a.x*.42; float ts=uT0+uDur*(.22+.34*a.y); vec3 p=path(t-tr*smoothstep(ts,ts+1.1,t)); float g=max(t-ts,0.); al=(t<ts?0.:1.)*(1.-smoothstep(.72+.28*b.w,1.,(t-uT0)/uDur))*(.55+.45*sin(t*(30.+40.*b.x)+a.z*50.)); W=uK*(.25+.9*a.z*a.z);
        vec3 d=normalize(path(t)-path(t-.03)+1e-5); vec3 s=normalize(cross(d,vec3(.13,1.,.21))),u=cross(d,s); return p+(s*(b.y-.5)*2.+u*(b.z-.5)*1.4)*uSp*g*(1.+.35*g); }
      if(uM==4){ float L=2.8+3.4*a.y,g=t-uT0-a.x*2.2; al=g<0.?0.:smoothstep(0.,.3,g)*pow(max(1.-g/L,0.),.8)*(.55+.45*sin(t*(3.+6.*b.w)+a.z*60.)); g=max(g,0.); W=uK*(.35+.9*a.z*a.z); return uP0+vec3((b.x-.5)*uSp*1.7,0.,(b.y-.5)*uSp*.5)+vec3(sin(t*.8+b.w*9.)*.05,.16+.42*b.z,cos(t*.6+a.w*9.)*.04)*uSp*g; }
      if(uM==5){ float R=uK*(.06+.94*sqrt(a.x)),an=a.y*TAU; vec3 s=normalize(cross(uF,vec3(.02,1.,.03))),u=cross(s,uF); float Lz=uSp; float z=fract(a.z-t*(.5+.5*b.x)*uP0.x)*Lz-Lz*.12; al=smoothstep(0.,.15,z/Lz)*(1.-smoothstep(.5,.88,z/Lz)); W=uK*.0018*(.4+b.y); return uEye+(s*cos(an)+u*sin(an))*R+uF*z; }
      if(uM==6){ float ck=1.6+a.x*2.6; float tt=t+a.y*9.; float g=fract(tt/ck)*ck; float so=floor(tt/ck); vec2 h=fract(vec2(a.z,b.z)+so*vec2(.618,.414)); al=(1.-smoothstep(.25,.75,g))*smoothstep(0.,.05,g)*(.3+.7*b.w); W=.0; vec3 o=uP0+vec3((h.x-.5)*7800.,h.y*3400.,(b.x-.5)*900.); return o+uP1*g*(2600.+2600.*a.w); }
      { float an=a.x*TAU; float g=max(t-uT0,0.),L=.5+a.y*1.1; al=t<uT0?0.:pow(max(1.-g/L,0.),1.5); vec3 d=vec3(cos(an),.10+.75*a.z*a.z,sin(an)); W=.012+.03*b.w; vec3 p=uP0+d*(6.+26.*b.z)*(1.-exp(-2.6*g))/2.6+vec3(0.,-4.9*g*g,0.); p.y=max(p.y,-1.1); return p; }
    }
    void main(){ float dl=uM==5?.05:uM==3?(.05+.16*b.w):uM==6?.05:uM==4?.03:.020; vec3 A=P(uT); float i=al,w=W; vec3 C=P(uT-dl); vec4 pa=uVP*vec4(A,1.),pc=uVP*vec4(C,1.);
      if(i<=.003||pa.w<.06||pc.w<.06){ gl_Position=vec4(2.,2.,2.,1.); return; }
      vec2 sa=pa.xy/pa.w*uRes,sc=pc.xy/pc.w*uRes; vec2 d=sa-sc; float L=length(d); vec2 t=L<.01?vec2(1.,0.):d/L; vec2 n=vec2(-t.y,t.x);
      float px=max(min(w/pa.w/uTan*uRes.y,uMin*(uM==3||uM==4?60.:5.)),uMin*(.7+.6*b.w)); if(uM==2||uM==7) i*=smoothstep(.8,3.,pa.w); vec4 o=q.x>.5?pa:pc; vec2 s=(q.x>.5?sa+t*px:sc-t*px)+n*q.y*px; v=vec2(q.x,q.y); float nong=clamp(i*1.3,0.,1.);
      vc=mix(uC1,uC0,nong)*i*uA*min(1.,3.*px/(px+L*.06)); o.xy=s/uRes*o.w; gl_Position=o; }`,
    `in vec3 vc; in vec2 v; out vec4 o; void main(){ float h=v.x; o=vec4(vc*exp(-v.y*v.y*3.)*(1.-v.y*v.y)*(.04+h*h*h)*1.6,0.); }`],
  // vì sao vỡ: mỗi mảnh là một vệt than hồng cong theo lực cản và trọng lực, nguội dần từ trắng sang cam rồi đỏ
  hoa: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform mat4 uVP; uniform vec2 uRes; uniform vec3 uP0,uC0,uC1,uC2; uniform float uT,uV,uKc,uG,uLife,uDuoi,uW,uMin,uTan,uA,uSl,uHat,uGoc; out vec3 vc; out vec2 v; out float tb; out float ma;
    vec3 bay(vec3 d,float g){ float e=1.-exp(-uKc*g); return uP0+d*e/uKc+vec3(.55*g+.05*g*g,-uG*(g-e/uKc)/uKc,0.); }
    void main(){ float id=float(gl_InstanceID); float z=1.-2.*(id+.5)/uSl,f=id*2.399963+uGoc,sn=sqrt(max(1.-z*z,0.)); vec3 d=normalize(vec3(sn*cos(f),z,sn*sin(f))+(a.xyz-.5)*.20)*uV*(uHat>.5?.35+.65*sqrt(b.x):.90+.14*b.x);
      float L=uLife*(.70+.30*a.w),g,tau,i; vec3 p,p2;
      if(uHat>.5){ float ts=.25+pow(b.y,.8)*uLife*.8,x=uT-ts,Lh=.7+2.6*b.z; tau=max(x,0.)-q.x*.05; i=x<0.?0.:pow(max(1.-x/Lh,0.),1.2)*pow(.5+.5*sin(uT*(16.+26.*b.w)+id),3.)*1.7; vec3 g3=vec3(sin(tau*2.+id)*.6,-7.5*max(tau,0.)-1.2*tau*tau,cos(tau*1.7+id)*.5)+(b.xzw-.5)*7.*(1.-exp(-2.*max(tau,0.))); p=bay(d,ts)+g3; p2=p+vec3(.02,.55+.3*tau,0.); g=ts+tau; }
      else { float dai=min(uDuoi,uT); tau=q.x*dai; g=uT-tau; p=bay(d,g)+vec3(0.,-1.9*tau*tau,0.); float g2=max(g-.03,0.); p2=bay(d,g2)+vec3(0.,-1.9*(tau+.03)*(tau+.03),0.); i=(1.-smoothstep(L*.72,L,g))*exp(-tau*2.1/uDuoi)*(1.-smoothstep(.70,1.,q.x)); }
      vec4 A=uVP*vec4(p,1.),B=uVP*vec4(p2,1.); if(A.w<1.||B.w<1.||uT<=0.||i<.002||p.y<-1.12){ i=0.; if(uHat>.5||A.w<1.||B.w<1.){ gl_Position=vec4(2.,2.,2.,1.); return; } }
      vec2 s=A.xy/A.w*uRes,t=B.xy/B.w*uRes,u=s-t; u=length(u)<.001?vec2(0.,1.):normalize(u); vec2 n=vec2(-u.y,u.x); float w=max(uW*(1.-.55*q.x)/A.w/uTan*uRes.y,uMin*(.75+.5*b.w)); if(uHat>.5){ s=(q.x>.5?t:s)+u*(q.x>.5?-w:w); }
      s+=n*q.y*w; float nong=exp(-g*1.5)*(1.-q.x*.6),tan_=smoothstep(.15,.95,g/L+q.x*.40); vc=mix(mix(uC1,uC0,nong),uC2,tan_)*i*uA*(.7+.6*b.y); v=vec2(q.x,q.y); tb=g; ma=id; gl_Position=vec4(s/uRes*A.w,A.z,A.w); }`,
    `in vec3 vc; in vec2 v; in float tb; in float ma; out vec4 o; uniform float uHat; float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
    void main(){ float y=exp(-v.y*v.y*3.4)*(1.-v.y*v.y); float k=1.; if(uHat<.5){ float c=tb*46.; k=mix(1.,.30+1.5*pow(h1(vec2(floor(c),ma)),2.2)*smoothstep(0.,.3,fract(c))*smoothstep(1.,.7,fract(c)),smoothstep(.04,.34,v.x)); k*=1.+2.2*exp(-v.x*42.); } o=vec4(vc*y*k,0.); }`],
  // bụi và khói mềm được vì sao chiếu sáng
  khoi: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform mat4 uVP; uniform vec3 uP0,uP1,uP2; uniform float uT,uT0,uDur,uPow,uAsp,uTan,uA; uniform vec4 uL[2]; uniform vec3 uLc[2]; out vec2 p; out vec4 vc; out vec2 sd;
    vec3 path(float t){ float s=pow(clamp((t-uT0)/uDur,0.,1.),uPow); float k=1.-s; return k*k*uP0+2.*k*s*uP1+s*s*uP2; }
    void main(){ p=q; sd=b.zw; vec3 o; float S,A,g=max(uT-uT0,0.);
      if(a.w<.62){ float an=a.x*TAU; float R=(3.+8.5*a.y)*(1.-exp(-2.7*g)); o=uP0+vec3(cos(an)*R,-.1+a.z*.7*(1.-exp(-1.6*g))+g*.12,sin(an)*R); S=.5+1.5*b.x+1.6*(1.-exp(-1.4*g)); A=smoothstep(0.,.10,g)*exp(-g*.85)*.42; }
      else { float tb=uT0+pow(a.x,.8)*uDur*.34; g=uT-tb; o=path(tb); float sc=1.+length(o-uP0)*.035; o+=(b.xyz-.5)*vec3(1.6,1.,1.6)*sc*(.4+g); S=(.45+1.5*max(g,0.))*sc; A=g<0.?0.:smoothstep(0.,.08,g)*exp(-g*1.25)*.34; }
      vec4 c=uVP*vec4(o,1.); if(c.w<.4||A<.004){ gl_Position=vec4(2.,2.,2.,1.); return; } vec3 l=vec3(.010,.016,.028); for(int i=0;i<2;i++){ vec3 d=uL[i].xyz-o; l+=uLc[i]*uL[i].w*.0048/(1.+dot(d,d)*.05); } vc=vec4(l,A*uA*smoothstep(.4,3.,c.w)); c.xy+=q*S/uTan/vec2(uAsp,1.); gl_Position=c; }`,
    `in vec2 p; in vec4 vc; in vec2 sd; out vec4 o; uniform sampler2D uN; uniform float uT; void main(){ float r=length(p); if(r>1.) discard; float n=texture(uN,p*.16+sd+uT*.006).r*.65+texture(uN,p*.42+sd.yx-uT*.011).g*.45; float a=vc.a*smoothstep(1.,.15,r)*smoothstep(.22,.85,n+(1.-r)*.35); o=vec4(vc.rgb*a,a); }`],
  noi: [`layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c; uniform mat4 uR; uniform vec2 uRes; uniform float uPx; out vec4 vc; out vec2 v; void main(){ vec4 A=uR*vec4(a.xyz,0.),Q=uR*vec4(b.xyz,0.); if(A.w<.02||Q.w<.02){ gl_Position=vec4(2.,2.,2.,1.); return; } vec2 s=A.xy/A.w*uRes,t=Q.xy/Q.w*uRes; vec2 d=normalize(t-s+1e-4),n=vec2(-d.y,d.x); vec4 o=q.x>.5?Q:A; vec2 p=mix(s,t,q.x)+n*q.y*uPx*1.6; v=q; vc=c; o=vec4(p/uRes,.9997,1.); gl_Position=o; }`,
    `in vec4 vc; in vec2 v; out vec4 o; void main(){ float x=v.x; o=vec4(vc.rgb*vc.a*exp(-v.y*v.y*4.)*smoothstep(0.,.10,x)*smoothstep(1.,.90,x),0.); }`],
  // Trái Đất, Mặt Trăng, Sao Thổ: dò tia thẳng vào khối cầu
  htinh: [`layout(location=0) in vec2 q; out vec2 n; void main(){ n=q; gl_Position=vec4(q,0.,1.); }`,
    `in vec2 n; out vec4 o; uniform mat3 uCam; uniform vec3 uEye,uSun; uniform int uK; uniform sampler2D uA1,uA2,uA3,uN; uniform vec4 uL[2]; uniform vec3 uLc[2]; uniform float uT;
    vec2 cau(vec3 e,vec3 d,float r){ float b=dot(e,d),c=dot(e,e)-r*r,h=b*b-c; if(h<0.) return vec2(1e9,-1e9); h=sqrt(h); return vec2(-b-h,-b+h); }
    vec3 den(vec3 p,vec3 n,float k){ vec3 c=vec3(0.); for(int i=0;i<2;i++){ vec3 l=uL[i].xyz-p; float r2=dot(l,l); c+=uLc[i]*uL[i].w*max(dot(n,normalize(l)),0.)/(1.+r2*k); } return c; }
    void main(){ vec3 d=normalize(uCam*vec3(n,1.)),e=uEye; vec3 c=vec3(0.); float a=0.;
      if(uK==0){ float R=6.371,Ra=6.371+.16; vec2 t=cau(e,d,R),ta=cau(e,d,Ra);
        if(t.x>0.&&t.x<1e8){ vec3 p=e+d*t.x,N=p/R; float la=asin(clamp(N.y,-1.,1.))*57.29578,lo=atan(-N.z,N.x)*57.29578; if(lo<0.) lo+=360.; vec2 uv=vec2((lo-60.)/120.,(62.-la)/110.); float trong=smoothstep(0.,.03,uv.x)*smoothstep(1.,.97,uv.x)*smoothstep(0.,.03,uv.y)*smoothstep(1.,.97,uv.y); uv=clamp(uv,.002,.998);
          vec3 dem=texture(uA1,uv).rgb; dem=pow(dem,vec3(1.6)); float hat=.55+.9*texture(uN,uv*46.).r; vec3 ngay=pow(texture(uA2,uv).rgb,vec3(2.2)); float may=texture(uA3,uv+vec2(uT*.0004,0.)).r*trong; may=smoothstep(.12,.95,may);
          float s=dot(N,uSun),sg=smoothstep(-.06,.22,s); float sang=max(dem.r-.05,0.)*2.; vec3 dk=vec3(1.,.70,.36)*pow(max(dem.r*.9+dem.g*.35-.14,0.),1.35)*7.*hat*trong*(1.-may*.72);
          c=ngay*(vec3(.006,.010,.020)+sg*vec3(1.,.86,.72)*.9)+dk*(1.-smoothstep(-.02,.12,s))+vec3(.0009,.0021,.0052);
          c=mix(c,vec3(.020,.026,.038)+sg*vec3(1.,.80,.66)*.9+vec3(.9,.32,.10)*.5*exp(-pow((s-.03)*18.,2.)),may*.62);
          c+=(ngay+.02+may*.3)*den(p,N,.9)*.8; float g=pow(1.-max(dot(N,-d),0.),3.4); c+=vec3(.05,.14,.34)*g*(.16+1.5*smoothstep(-.25,.18,s)); a=1.; }
        if(ta.y>0.&&ta.x<1e8){ float dn=max(ta.x,0.),dx=(t.x>0.&&t.x<1e8)?t.x:ta.y; float L=max(dx-dn,0.); vec3 m=e+d*(dn+L*.5); float hh=(length(m)-R)/.16; vec3 N=normalize(m); float s=dot(N,uSun); float dd=exp(-max(hh,0.)*4.2)*(1.-exp(-L*.55)); if(a>.5) dd*=.22;
          float rl=smoothstep(-.22,.12,s); vec3 kh=mix(vec3(1.,.36,.10),vec3(.22,.50,1.),smoothstep(-.10,.14,s))*rl*1.5+vec3(.010,.055,.034)*(.6+exp(-pow((hh-.55)*6.,2.))*2.2); float me=pow(max(dot(d,uSun),0.),18.); kh+=vec3(1.,.55,.25)*me*rl*3.; c+=kh*dd; a=max(a,clamp(dd*1.1,0.,1.)*.75); }
        float sd=dot(d,uSun); if(t.x>1e8||t.x<0.){ float che=smoothstep(-.004,.004,0.*sd); c+=vec3(1.,.86,.66)*(smoothstep(.99993,.99997,sd)*30.+pow(max(sd,0.),9000.)*2.5+pow(max(sd,0.),700.)*.16+pow(max(sd,0.),40.)*.035); } }
      else if(uK==1){ float R=1.737; vec2 t=cau(e,d,R); if(t.x>0.&&t.x<1e8){ vec3 p=e+d*t.x,N=p/R; vec2 uv=vec2(atan(N.x,N.z)/TAU+.5,.5-asin(clamp(N.y,-1.,1.))/3.14159265); vec2 px=vec2(1./1536.,1./768.);
          float h=textureLod(uA1,uv,0.).r,hx=textureLod(uA1,uv+vec2(px.x*1.5,0.),0.).r-textureLod(uA1,uv-vec2(px.x*1.5,0.),0.).r,hy=textureLod(uA1,uv+vec2(0.,px.y*1.5),0.).r-textureLod(uA1,uv-vec2(0.,px.y*1.5),0.).r; vec3 T=normalize(vec3(N.z,0.,-N.x)+1e-5),Bt=cross(N,T);
          vec3 M=normalize(N-(T*hx-Bt*hy)*1.25); float s=max(dot(M,uSun),0.)*smoothstep(-.03,.08,dot(N,uSun)); vec3 al=vec3(1.,.965,.92)*pow(h,1.75); c=al*(s*1.35+vec3(.010,.013,.02)+den(p,M,1.1)*1.5); a=1.; } }
      else { float R=1.; float ng=.45; mat3 X=mat3(1.,0.,0., 0.,cos(ng),sin(ng), 0.,-sin(ng),cos(ng)); vec3 E=e*X,D=d*X,S=uSun*X; vec2 t=cau(E*vec3(1.,1.1,1.),normalize(D*vec3(1.,1.1,1.)),R); float kd=length(D*vec3(1.,1.1,1.)); float tp=1e9; if(t.x>0.&&t.x<1e8) tp=t.x/kd;
        float tr=-E.y/D.y; vec3 q=E+D*tr; float r=length(q.xz); vec4 vr=vec4(0.); if(tr>0.&&r>1.24&&r<2.27){ float u=(r-1.24)/1.03; vec4 k=texture(uA2,vec2(u,.5)); float bong=smoothstep(.92,1.06,length(q-S*dot(q,S)*step(dot(q,S),0.))); if(dot(q,S)>0.) bong=1.; float xu=pow(max(dot(D,S),0.),3.)*.6; vec3 L=vec3(0.); for(int i=0;i<2;i++){ vec3 l=uL[i].xyz*X-q; L+=uLc[i]*uL[i].w/(1.+dot(l,l)*2.2); } vr=vec4(pow(k.rgb,vec3(1.5))*((.42+xu)*bong+.010+L*.55),k.a*.94); }
        if(tp<1e8){ vec3 p=E+D*tp,N=normalize(p*vec3(1.,1.21,1.)); float v=.5-asin(clamp(p.y*1.1,-1.,1.))/3.14159265; vec3 k=pow(texture(uA1,vec2(atan(p.x,p.z)/TAU+.5,v)).rgb,vec3(3.2))*vec3(1.,.93,.82); float s=max(dot(N,S),0.); float bv=1.; float ts=-p.y/S.y; if(ts>0.){ float rr=length((p+S*ts).xz); if(rr>1.24&&rr<2.27) bv=1.-.72*texture(uA2,vec2((rr-1.24)/1.03,.5)).a; }
          vec3 L=vec3(0.); for(int i=0;i<2;i++){ vec3 l=uL[i].xyz*X-p; float r2=dot(l,l); L+=uLc[i]*uL[i].w*max(dot(N,normalize(l)),0.)/(1.+r2*2.2); } c=k*(s*.92*bv+.006+L); c*=.35+.65*pow(max(dot(N,-D),0.),.45); a=1.; }
        if(vr.a>0.&&tr<tp){ c=mix(c,vr.rgb,vr.a); a=max(a,vr.a); } else if(vr.a>0.&&tp>1e8){ c=vr.rgb*vr.a; a=vr.a; } }
      o=vec4(c,a); }`],
  loc: [null, `in vec2 uv; out vec4 o; uniform sampler2D uS; uniform vec2 uPx; uniform int uK; void main(){ if(uK==0){ vec3 c=vec3(0.); c+=texture(uS,uv+uPx*vec2(-.5,-.5)).rgb+texture(uS,uv+uPx*vec2(.5,-.5)).rgb+texture(uS,uv+uPx*vec2(-.5,.5)).rgb+texture(uS,uv+uPx*vec2(.5,.5)).rgb; c*=.25; c=min(c,vec3(24.)); float l=max(c.r,max(c.g,c.b)); o=vec4(c*max(l-.32,0.)/(l+.25),1.); }
      else if(uK==1){ vec3 c=texture(uS,uv).rgb*4.; c+=texture(uS,uv+uPx*vec2(-1.,-1.)).rgb+texture(uS,uv+uPx*vec2(1.,-1.)).rgb+texture(uS,uv+uPx*vec2(-1.,1.)).rgb+texture(uS,uv+uPx*vec2(1.,1.)).rgb; o=vec4(c/8.,1.); }
      else { vec3 c=vec3(0.); vec2 p=uPx*.5; c+=texture(uS,uv+p*vec2(-2.,0.)).rgb+texture(uS,uv+p*vec2(2.,0.)).rgb+texture(uS,uv+p*vec2(0.,2.)).rgb+texture(uS,uv+p*vec2(0.,-2.)).rgb; c+=2.*(texture(uS,uv+p*vec2(-1.,1.)).rgb+texture(uS,uv+p*vec2(1.,1.)).rgb+texture(uS,uv+p*vec2(-1.,-1.)).rgb+texture(uS,uv+p*vec2(1.,-1.)).rgb); o=vec4(c/12.,1.); } }`],
  cuoi: [null, `in vec2 uv; out vec4 o; uniform sampler2D uS,uB,uN; uniform float uEx,uFl,uCa,uVi,uT,uMay,uBl; uniform vec3 uFc; uniform vec2 uRes;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec2 c=uv-.5; vec3 s; if(uCa>.0003){ vec2 k=c*uCa; s=vec3(texture(uS,uv+k).r,texture(uS,uv).g,texture(uS,uv-k).b); } else s=texture(uS,uv).rgb;
      s+=texture(uB,uv).rgb*uBl; if(uMay>.001){ float n=texture(uN,c*vec2(uRes.x/uRes.y,1.)*(.5+.4*fract(uT*.31))+uT*.23).r*.6+texture(uN,c*1.6-uT*.31).g*.4; s=mix(s,vec3(.20,.26,.38)*(.5+n),clamp(uMay*(.35+n*1.3),0.,1.)); }
      s=s*uEx+uFc*uFl*(.12+1.6*exp(-dot(c,c)*7.)); s=aces(s); s=pow(s,vec3(1./2.2)); float l=dot(s,vec3(.3,.59,.11)); s=mix(vec3(l),s,1.14);
      s*=1.-uVi*smoothstep(.28,.95,length(c*vec2(1.05,1.1))); float g=h(gl_FragCoord.xy+fract(uT)*61.); s+=(g-.5)*(.013+.012*(1.-l)); o=vec4(s,1.); }`]
};

/* ================= DỰNG HÌNH ================= */
const hashI = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function nh(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); return lerp(lerp(hashI(i, j), hashI(i + 1, j), u), lerp(hashI(i, j + 1), hashI(i + 1, j + 1), u), v); }
const fbm = (x, y, o) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * nh(x, y); n += a; a *= .5; const t = x * 1.62 - y * 1.17 + 3.1; y = x * 1.17 + y * 1.62 + 7.7; x = t; } return s / n; };
const boGan = a => 9.6 + 4.2 * fbm(a * 3 + 9, 2, 3) + 30 * ss(.42, .95, Math.abs(a)) + 4 * ss(.05, .5, Math.abs(a + .05));
function caoGan(x, z) { const d = Math.hypot(x, z), a = Math.atan2(x, -z), b = boGan(a); return lerp((fbm(x * .16, z * .16, 3) - .5) * .45 + .05, -2.6, ss(b - 4.2, b + 4, d)); }
async function luoi(na, nr, rj, amax, f, cz = 0) {
  const P = new Float32Array((na + 1) * (nr + 1) * 3), N = new Float32Array(P.length), I = new Uint32Array(na * nr * 6), id = (i, j) => (j * (na + 1) + i) * 3;
  for (let j = 0; j <= nr; j++) { if (j % 24 === 23) await nghiChut(); const r = rj(j / nr); for (let i = 0; i <= na; i++) { const a = lerp(-amax, amax, i / na), k = id(i, j), x = Math.sin(a) * r, z = cz - Math.cos(a) * r; P[k] = x; P[k + 1] = f(x, z); P[k + 2] = z; } }
  for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) {
    const a = id(Math.max(i - 1, 0), j), b = id(Math.min(i + 1, na), j), c = id(i, Math.max(j - 1, 0)), d = id(i, Math.min(j + 1, nr)), k = id(i, j);
    let n = V.norm(V.cross([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[d] - P[c], P[d + 1] - P[c + 1], P[d + 2] - P[c + 2]])); if (n[1] < 0) n = V.mul(n, -1); N[k] = n[0]; N[k + 1] = n[1]; N[k + 2] = n[2];
  }
  let q = 0; for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + 1, c = a + na + 1, d = c + 1; I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d; }
  return { P, N, I };
}
function nhieu() { // ảnh nhiễu mềm 256×256, ghép mép liền
  const S = 256, d = new Uint8Array(S * S * 4), r = rng(77);
  for (let c = 0; c < 4; c++) {
    const o = [4, 8, 16, 32, 64].map(n => ({ n, g: Float32Array.from({ length: n * n }, () => r()) }));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let s = 0, a = .5, t = 0; for (const { n, g } of o) { const u = x / S * n, v = y / S * n, i = u | 0, j = v | 0, fu = ss(0, 1, u - i), fv = ss(0, 1, v - j), i1 = (i + 1) % n, j1 = (j + 1) % n; s += a * lerp(lerp(g[j * n + i], g[j * n + i1], fu), lerp(g[j1 * n + i], g[j1 * n + i1], fu), fv); t += a; a *= .55; }
      d[(y * S + x) * 4 + c] = clamp((s / t - .5) * 1.7 + .5, 0, 1) * 255;
    }
  }
  return d;
}
// mặt sóng ghép mép liền: cộng 40 con sóng chạy theo hướng gió; đỏ + lục = độ dốc, lam = độ lồi (để vẽ vân sáng dưới đáy)
function anhSong() {
  const S = 256, r = rng(23), gx = new Float32Array(S * S), gy = new Float32Array(S * S), lo = new Float32Array(S * S), sin = new Float32Array(S), cos = new Float32Array(S);
  for (let i = 0; i < S; i++) { sin[i] = Math.sin(i / S * TAU); cos[i] = Math.cos(i / S * TAU); }
  for (let n = 0; n < 40; n++) { const k = 1.5 + 20 * Math.pow(r(), 1.5), a = .9 + (r() + r() + r() - 1.5) * 1.15, kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k), kk = Math.hypot(kx, ky); if (kk < 1) continue; const A = Math.pow(kk, -1.35), f = r() * S | 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = kx * x + ky * y + f & 255, j = y * S + x; gx[j] += A * kx * cos[i]; gy[j] += A * ky * cos[i]; lo[j] += A * kk * sin[i]; } }
  let m = 0; for (let j = 0; j < S * S; j++) m += gx[j] * gx[j] + gy[j] * gy[j]; m = 1 / (3 * Math.sqrt(m / (2 * S * S))); const d = new Uint8Array(S * S * 4);
  for (let j = 0; j < S * S; j++) { d[j * 4] = clamp(gx[j] * m * .5 + .5, 0, 1) * 255; d[j * 4 + 1] = clamp(gy[j] * m * .5 + .5, 0, 1) * 255; d[j * 4 + 2] = clamp(lo[j] * m * .5 + .5, 0, 1) * 255; d[j * 4 + 3] = 255; }
  return d;
}
function hinhDa(seed) { // tảng đá: khối cầu chia nhỏ, vạt theo nhiều mặt phẳng rồi làm sần
  const r = rng(seed), n = 20, m = 14, P = [], cat = Array.from({ length: 9 }, () => { const u = V.norm([r() * 2 - 1, r() * 1.4 - .5, r() * 2 - 1]); return [u, .62 + .30 * r()]; });
  const dinh = (u, v) => { const a = u / n * TAU, b = v / m * Math.PI; let p = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)], k = 1; for (const [c, d] of cat) { const x = V.dot(p, c); if (x > .05) k = Math.min(k, d / x); } k *= .94 + .13 * fbm(p[0] * 2.6 + seed + p[1], p[2] * 2.6 + 4 - p[1] * 1.3, 3); return V.mul(p, k); };
  const L = []; for (let v = 0; v <= m; v++) for (let u = 0; u <= n; u++) L.push(dinh(u % n, v)); const N = L.map(() => [0, 0, 0]), I = [];
  for (let v = 0; v < m; v++) for (let u = 0; u < n; u++) { const a = v * (n + 1) + u, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, c, b, d, c); for (const [i, j, k] of [[a, b, c], [b, d, c]]) { const q = V.cross(V.sub(L[j], L[i]), V.sub(L[k], L[i])); for (const t of [i, j, k]) N[t] = V.add(N[t], q); } }
  for (let v = 0; v <= m; v++) { const a = v * (n + 1), b = a + n, s = V.add(N[a], N[b]); N[a] = N[b] = s; }
  L.forEach((p, i) => { let q = V.norm(N[i]); if (V.dot(q, p) < 0) q = V.mul(q, -1); P.push(...p, ...q); }); return { P: new Float32Array(P), I: new Uint32Array(I) };
}
const mauSao = bv => { const T = [[-.35, .56, .72, 1.25], [0, .70, .83, 1.18], [.35, .88, .94, 1.08], [.65, 1.05, .97, .88], [1, 1.16, .88, .64], [1.5, 1.25, .74, .44], [2, 1.3, .60, .32]]; for (let i = 1; i < T.length; i++) if (bv <= T[i][0]) { const a = T[i - 1], b = T[i], k = clamp((bv - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; } return [1.3, .6, .32]; };
const GAL = [-0.0548755604, -0.8734370902, -0.4838350155, 0.4941094279, -0.4448296300, 0.7469822445, -0.8676661490, -0.1980763734, 0.4559837762]; // hàng: xích đạo → Ngân Hà
function dsSao(nMo) {
  const s = atob(window.SBM_SAO || ""), n = s.length / 6 | 0, d = new Float32Array((n + nMo) * 7), by = i => s.charCodeAt(i);
  for (let i = 0; i < n; i++) { const o = i * 6, ra = (by(o) | by(o + 1) << 8) / 65535 * TAU; let de = by(o + 2) | by(o + 3) << 8; if (de > 32767) de -= 65536; de = de / 32767 * Math.PI / 2; const c = mauSao(by(o + 5) / 255 * 2.4 - .4); d.set([Math.cos(de) * Math.cos(ra), Math.cos(de) * Math.sin(ra), Math.sin(de), by(o + 4) / 255 * 9 - 1.5, c[0], c[1], c[2]], i * 7); }
  // sao mờ hơn ngưỡng danh mục: rải theo mật độ thật của dải Ngân Hà
  const r = rng(5); for (let i = 0; i < nMo; i++) { const l = r() * TAU, b = r() < .62 ? (r() + r() + r() - 1.5) * .32 : Math.asin(r() * 2 - 1), x = Math.cos(b) * Math.cos(l), y = Math.cos(b) * Math.sin(l), z = Math.sin(b), c = mauSao(r() * 1.5 - .15); d.set([GAL[0] * x + GAL[3] * y + GAL[6] * z, GAL[1] * x + GAL[4] * y + GAL[7] * z, GAL[2] * x + GAL[5] * y + GAL[8] * z, 7.2 + 1.5 * Math.pow(r(), .6), c[0], c[1], c[2]], (n + i) * 7); }
  return { d, n: n + nMo };
}

/* ================= BỘ DỰNG HÌNH ================= */
const tai = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = GOC + "anh/troi/" + n + ".webp"; });
const taiJs = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = GOC + f + QV; s.onload = ok; s.onerror = no; document.head.append(s); });
const nghiChut = () => new Promise(r => setTimeout(r, 0));
async function MayVe(cv, nhe) {
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const nua = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"); gl.getExtension("OES_texture_float_linear");
  const cp = {}, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, HD + s); gl.compileShader(x); return x; };
  for (const k in SH) { await nghiChut(); const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, SH[k][0] || SH.man[0]), b = SH[k][1] && sh(gl.FRAGMENT_SHADER, SH[k][1]); if (!b) continue; gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); cp[k] = { p, a, b, u: {} }; }
  for (const k in cp) { const c = cp[k]; if (!gl.getProgramParameter(c.p, gl.LINK_STATUS)) { console.error("bau-troi", k, gl.getShaderInfoLog(c.a), gl.getShaderInfoLog(c.b), gl.getProgramInfoLog(c.p)); return null; } const n = gl.getProgramParameter(c.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(c.p, i); const nm = f.name.replace(/\[0\]$/, ""); c.u[nm] = { l: gl.getUniformLocation(c.p, f.name), t: f.type, n: f.size }; } }
  await nghiChut();
  let cur = null;
  let dem = 0; const dung = (k, U) => { cur = cp[k]; gl.useProgram(cur.p); dat("uDem", dem); for (const n in U) dat(n, U[n]); };
  const dat = (n, v) => { const u = cur.u[n]; if (!u || v == null) return; switch (u.t) { case gl.FLOAT: gl.uniform1f(u.l, v); break; case gl.INT: case gl.SAMPLER_2D: gl.uniform1i(u.l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(u.l, false, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, v); break; } };
  // bộ đệm
  const buf = (d, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
  const vao = (ds, idx) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [b, l, n, st, of, div] of ds) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st * 4, of * 4); if (div) gl.vertexAttribDivisor(l, 1); } if (idx) { const i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); } gl.bindVertexArray(null); return v; };
  const tx = (w, h, d, o) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); thamSo(o); return t; };
  const thamSo = o => { const wr = o && o.lap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o && o.lapS ? gl.REPEAT : wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o && o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (o && o.mip) gl.generateMipmap(gl.TEXTURE_2D); };
  const anh = (im, o) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!(o && o.lat)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); thamSo(o); return t; };
  const den = tx(1, 1, new Uint8Array([0, 0, 0, 255]));
  const trong = tx(1, 1, new Uint8Array([0, 0, 0, 0])), T = { N: tx(256, 256, nhieu(), { lap: 1, mip: 1 }), sg: tx(256, 256, anhSong(), { lap: 1, mip: 1 }), nui: trong, nuiH: tx(1, 1, new Uint8Array([128, 128, 128, 255])), thong: trong, thongH: den, khom: trong, mw: den, demm: den, ngay: den, may: den, trang: den, tho: den, vanh: den };
  await nghiChut();
  // hình
  const q2 = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), manV = vao([[q2, 0, 2, 2, 0]]);
  const r = rng(9);
  await nghiChut(); const gan = await luoi(180, 80, k => .4 * Math.pow(210, k), 1.9, caoGan, 7);
  const ganV = vao([[buf(gan.P), 0, 3, 3, 0], [buf(gan.N), 1, 3, 3, 0]], gan.I);
  const nuiV = (() => { const p = []; for (let i = 0; i <= 96; i++) { const x = i / 48 - 1; p.push(x, 0, x, 1); } return vao([[buf(new Float32Array(p)), 0, 2, 2, 0]]); })();
  // mặt nước: lưới quạt, mỗi đỉnh biết nước sâu bao nhiêu
  const nuocV = (() => { const na = 110, R = [3, 5, 7, 8, 9, 9.7, 10.4, 11.1, 11.8, 12.6, 13.5, 14.5, 16, 18, 21, 25, 30, 36, 44, 60, 110, 300, 1400], p = [], I = []; for (const d of R) for (let i = 0; i <= na; i++) { const a = lerp(-2.0, 2.0, i / na), x = Math.sin(a) * d, z = -Math.cos(a) * d; p.push(x, NUOC, z, Math.max(-.2, NUOC - caoGan(x, z))); } for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, c = a + na + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } return { v: vao([[buf(new Float32Array(p)), 0, 4, 4, 0]], new Uint32Array(I)), n: I.length }; })();
  await nghiChut();
  // cỏ: lá cong 5 đốt
  const la = []; for (let i = 0; i <= 5; i++) { la.push(-1, i / 5, 1, i / 5); }
  const nCo = nhe ? 4500 : 9500, co = new Float32Array(nCo * 7); let nc = 0;
  for (let k = 0; k < nCo * 2 && nc < nCo; k++) {
    const sau = r() < .20, a = sau ? (r() * 2 - 1) * 3.1 : (r() * 2 - 1) * 1.62, b = Math.abs(a) > 1.62 ? 40 : boGan(a), d = sau ? 1.0 + 5 * r() : 1.35 * Math.pow((b - .2) / 1.35, Math.pow(r(), .66)), x = Math.sin(a) * d, z = -Math.cos(a) * d, dam = fbm(x * .5 + 3, z * .5, 3), g = 1 - .50 * Math.exp(-Math.pow(a / .34, 2));
    if (dam < .16 + .14 * r()) continue; const H = (.24 + .95 * Math.pow(dam, 1.3) * (.45 + .75 * r())) * g * lerp(.62, 1.05, ss(1.2, 7, d)) * (1 - .55 * ss(b - 3.5, b, d));
    co.set([x, caoGan(x, z) - .03, z, H, r() * TAU, r(), r()], nc++ * 7);
  }
  const lb = buf(new Float32Array(la)), cb = buf(co), coV = vao([[lb, 0, 2, 2, 0], [cb, 1, 4, 7, 0, 1], [cb, 2, 3, 7, 4, 1]]);
  await nghiChut();
  // khóm cỏ: 4 đốt, xếp gần trước xa sau cho đỡ vẽ chồng
  const kq = []; for (let i = 0; i <= 4; i++) kq.push(-.5, i / 4, .5, i / 4);
  const nK = nhe ? 1300 : 2600, ks = [];
  for (let k = 0; k < nK * 3 && ks.length < nK; k++) {
    const a = (r() * 2 - 1) * 1.62, b = boGan(a), d = 2.1 + (Math.min(b, 34) + 1.0 - 2.1) * Math.pow(r(), .62), x = Math.sin(a) * d, z = -Math.cos(a) * d, day = fbm(x * .33 + 3, z * .33, 3), y = caoGan(x, z), ven = ss(b - 2.6, b - .2, d);
    if (y < NUOC + .30 + .3 * r() || day < .12 + .16 * r() + .18 * Math.exp(-Math.pow((a + .04) / .30, 2))) continue; const giua = Math.exp(-Math.pow((a + .04) / .30, 2)), cao = fbm(x * .21 + 11, z * .21 + 5, 2), coBong = r() < ss(.42, .66, cao + (a < 0 ? .07 : 0)) * .52;
    const H = (coBong ? .56 + .34 * r() : .32 + .30 * r()) * lerp(.72, 1.18, ss(.12, .75, Math.abs(a + .04))) * lerp(.85, 1.15, ss(3, 9, d)), o = coBong ? [1, 3, 6, 5, 2, 3, 1, 4][r() * 8 | 0] : [0, 3, 5, 7][r() * 4 | 0]; ks.push([d, x, y - .05, z, H, o, r(), r()]);
  }
  ks.sort((a, b) => a[0] - b[0]); const kd = new Float32Array(ks.length * 7); ks.forEach((c, i) => kd.set(c.slice(1), i * 7));
  const kb = buf(kd), khomV = vao([[buf(new Float32Array(kq)), 0, 2, 2, 0], [kb, 1, 4, 7, 0, 1], [kb, 2, 3, 7, 4, 1]]);
  await nghiChut();
  // đá ven bờ: từng cụm, có tảng ngập nửa dưới nước
  const daB = [11, 29].map((sd, h) => { const D = hinhDa(sd), ds = []; for (let k = 0; k < (nhe ? 34 : 60); k++) { const c = -1.25 + 2.5 * hashI(k >> 2, 40 + h), a = c + (r() - .5) * .16, b = boGan(a), d = b + (r() + r() - 1) * 2.1 + .1, x = Math.sin(a) * d, z = -Math.cos(a) * d, s = .07 + .52 * Math.pow(r(), 3.2); ds.push(x, Math.max(caoGan(x, z), NUOC - .55) + s * .10, z, s, r() * TAU, .55 + .35 * r(), .75 + .5 * r(), r()); }
    const g = buf(D.P), i = buf(new Float32Array(ds)); return { v: vao([[g, 0, 3, 6, 0], [g, 1, 3, 6, 3], [i, 2, 4, 8, 0, 1], [i, 3, 4, 8, 4, 1]], D.I), n: D.I.length, k: ds.length / 8 }; });
  const cq = buf(new Float32Array([-.5, 0, .5, 0, -.5, 1, .5, 1])), ganC = buf(new Float32Array(7 * 24), true), cayGanV = vao([[cq, 0, 2, 2, 0], [ganC, 1, 4, 7, 0, 1], [ganC, 2, 3, 7, 4, 1]]); let nGan = 0, phanCo = 1;
  // đom đóm và mấy ngọn đèn nhà ở hai mũi đất bên kia hồ
  const nD = nhe ? 90 : 170, dd_ = []; for (let i = 1; i <= nD; i++) { const xaB = i % 5 === 0, a = (r() * 2 - 1) * 1.35, b = boGan(a), d = xaB ? b + 1 + 22 * r() * r() : 2.6 + (Math.min(b, 26) - 2.6) * Math.pow(r(), .7), x = Math.sin(a) * d, z = -Math.cos(a) * d; dd_.push(x, (xaB ? NUOC + .25 + 1.1 * r() : Math.max(caoGan(x, z), NUOC) + .30 + 1.25 * r()), z, i); }
  [[-.505, 3.2, 578], [-.497, 3.0, 574], [-.478, 4.6, 580], [-.452, 3.1, 575], [.602, 3.3, 520], [.617, 3.0, 516]].forEach(([a, y, d], i) => dd_.push(Math.sin(a) * d, NUOC + y, -Math.cos(a) * d, -(i + 1)));
  const domV = vao([[buf(new Float32Array(dd_)), 0, 4, 4, 0]]), nDom = dd_.length / 4;
  await nghiChut();
  // sao
  const S = dsSao(nhe ? 12000 : 26000), sb = buf(S.d), saoV = vao([[sb, 0, 4, 7, 0], [sb, 1, 3, 7, 4]]);
  const K = 12, dv = []; for (let i = 0; i <= K; i++) dv.push(i / K, -1, i / K, 1);
  const vetV = vao([[sb, 0, 4, 7, 0, 1], [sb, 1, 3, 7, 4, 1], [buf(new Float32Array(dv)), 2, 2, 2, 0]]), nVet = Math.min(S.n, nhe ? 5200 : 11000);
  // hạt, đuôi, khói
  const rd = new Float32Array(1600 * 8).map(() => r()), rb = buf(rd), tq = buf(new Float32Array([0, -1, 1, -1, 0, 1, 1, 1])), tiaV = vao([[tq, 0, 2, 2, 0], [rb, 1, 4, 8, 0, 1], [rb, 2, 4, 8, 4, 1]]), khoiV = vao([[q2, 0, 2, 2, 0], [rb, 1, 4, 8, 0, 1], [rb, 2, 4, 8, 4, 1]]);
  const ND = 220, dd = []; for (let i = 0; i <= ND; i++) dd.push(i / ND, -1, i / ND, 1); const duoiV = vao([[buf(new Float32Array(dd)), 0, 2, 2, 0]]);
  const NH = 26, dh = []; for (let i = 0; i <= NH; i++) dh.push(i / NH, -1, i / NH, 1); const hoaV = vao([[buf(new Float32Array(dh)), 0, 2, 2, 0], [rb, 1, 4, 8, 0, 1], [rb, 2, 4, 8, 4, 1]]);
  const hb = buf(new Float32Array(12 * 260), true), hatV = vao([[q2, 0, 2, 2, 0], [hb, 1, 4, 12, 0, 1], [hb, 2, 4, 12, 4, 1], [hb, 3, 4, 12, 8, 1]]);
  const nb = buf(new Float32Array(12 * 220), true), noiV = vao([[tq, 0, 2, 2, 0], [nb, 1, 4, 12, 0, 1], [nb, 2, 4, 12, 4, 1], [nb, 3, 4, 12, 8, 1]]);
  const G3 = [GAL[0], GAL[3], GAL[6], GAL[1], GAL[4], GAL[7], GAL[2], GAL[5], GAL[8]]; // theo cột

  // khung đệm
  let W = 0, H = 0, F = null;
  const khung = (w, h, sau) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (nua) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); thamSo(); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let d = null; if (sau) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return { t, f, d, w, h }; };
  const khungMS = (w, h, n) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const c = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, nua ? gl.RGBA16F : gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE || gl.getError()) { gl.deleteFramebuffer(f); gl.deleteRenderbuffer(c); gl.deleteRenderbuffer(d); return null; } return { f, c, d, w, h }; };
  const bo = f => { if (!f) return; f.t && gl.deleteTexture(f.t); f.c && gl.deleteRenderbuffer(f.c); f.d && gl.deleteRenderbuffer(f.d); gl.deleteFramebuffer(f.f); };
  function co_(w, h) {
    if (w === W && h === H) return; W = w; H = h; cv.width = w; cv.height = h; if (F) { bo(F.ms); bo(F.a); bo(F.rf); F.b.forEach(bo); }
    F = { ms: khungMS(w, h, nhe ? 2 : 4), a: null, rf: khung(Math.max(2, w >> 1), Math.max(2, h >> 1), true), b: [] }; F.a = khung(w, h, !F.ms);
    let x = w, y = h; for (let i = 0; i < 6; i++) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); F.b.push(khung(x, y)); }
  }
  // ma trận
  const mul4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  function mayQuay(R, asp) {
    const f = V.norm(R.f); let up = Math.abs(f[1]) > .995 ? [0, 0, f[1] > 0 ? 1 : -1] : R.up || [0, 1, 0]; let x = V.norm(V.cross(f, up)), y = V.cross(x, f); const c = Math.cos(R.roll || 0), s = Math.sin(R.roll || 0); const X = V.add(V.mul(x, c), V.mul(y, s)), Y = V.add(V.mul(y, c), V.mul(x, -s));
    const tan = Math.tan(R.fov / 2), n = R.vu ? .02 : .12, fa = R.vu ? 4000 : 15000, P = new Float32Array([1 / (tan * asp), 0, 0, 0, 0, 1 / tan, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]);
    const rot = new Float32Array([X[0], Y[0], -f[0], 0, X[1], Y[1], -f[1], 0, X[2], Y[2], -f[2], 0, 0, 0, 0, 1]), tr = new Float32Array(rot); tr[12] = -V.dot(X, R.eye); tr[13] = -V.dot(Y, R.eye); tr[14] = V.dot(f, R.eye);
    return { X, Y, f, tan, asp, R: mul4(P, rot), VP: mul4(P, tr), cam: new Float32Array([X[0] * tan * asp, X[1] * tan * asp, X[2] * tan * asp, Y[0] * tan, Y[1] * tan, Y[2] * tan, f[0], f[1], f[2]]) };
  }
  const guong = m => { const k = new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * NUOC, 0, 1]); return mul4(m, k); }, guongR = m => mul4(m, new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  const gan_ = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
  const cong = () => { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
  function veHat(ds, C, asp, t) { if (!ds.length) return; const d = new Float32Array(ds.length * 12); ds.forEach((h, i) => d.set(h.slice(0, 12), i * 12)); gl.bindBuffer(gl.ARRAY_BUFFER, hb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.subarray(0, 12 * 260)); dung("hat", { uN: 1, uVP: C.VP, uR: C.R, uAsp: asp, uT: t }); gl.bindVertexArray(hatV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(ds.length, 260)); }
  function canh(R, C, w, h, soi) {
    dem = R.dem || 0; const asp = w / h, px = h / 720 * (R.vu ? 1 : 1) * lerp(1, 1.15, nhe ? 1 : 0), res = [w / 2, h / 2], t = R.t;
    gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.depthMask(false);
    const cam = soi ? (() => { const c = new Float32Array(C.cam); c[1] *= -1; c[4] *= -1; c[7] *= -1; return c; })() : C.cam, CC = soi ? Object.assign({}, C, { VP: guong(C.VP), R: guongR(C.R) }) : C;
    gan_(0, T.mw); gan_(1, T.N);
    const gw = [], gc = []; for (let i = 0; i < 3; i++) { const g = R.qu[i]; gw.push(...(g ? [...V.norm(g.d), g.k] : [0, 1, 0, 0])); gc.push(...(g ? g.c : [0, 0, 0])); }
    dung("troi", { uCam: cam, uH: MH, uG: G3, uTh: R.th, uMW: 0, uN: 1, uMwA: R.mwA * (R.mwM == null ? 1 : R.mwM), uVu: R.vu ? 1 : 0, uT: t, uGlow: gw, uGlowC: gc, uLap: R.lapS || 0 }); gl.bindVertexArray(manV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cong();
    const lap = R.lap || 0, kSao = R.saoA == null ? 1 : R.saoA, lk = ss(.004, .05, lap);
    if (lk < 1) { dung("sao", { uH: MH, uTh: R.th, uT: t, uPx: px, uA: .98 * kSao * (1 - lk * .85), uVu: R.vu ? 1 : 0, uR: CC.R, uTatK: R.tat ? 1 : 0, uTat: R.tat || [0, 1, 0, 0], uHoi: R.hoi || 0 }); gl.bindVertexArray(saoV); gl.drawArrays(gl.POINTS, 0, soi ? Math.min(S.n, 9000) : S.n); }
    if (lk > 0) { dung("vet", { uH: MH, uTh: R.th, uD: lap, uPx: px, uA: .9 * kSao * lk, uR: CC.R, uRes: res }); gl.bindVertexArray(vetV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (K + 1), soi ? 2500 : nVet); }
    if (R.noi.length && !soi) { const d = new Float32Array(R.noi.length * 12); R.noi.forEach((n, i) => d.set(n, i * 12)); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d.subarray(0, 12 * 220)); dung("noi", { uR: CC.R, uRes: res, uPx: px }); gl.bindVertexArray(noiV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(R.noi.length, 220)); }
    if (R.htinh && !soi) { gan_(2, R.htinh.k === 0 ? T.demm : R.htinh.k === 1 ? T.trang : T.tho); gan_(3, R.htinh.k === 0 ? T.ngay : T.vanh); gan_(4, T.may); dung("htinh", { uCam: C.cam, uEye: R.eye, uSun: V.norm(R.htinh.sun), uK: R.htinh.k, uA1: 2, uA2: 3, uA3: 4, uN: 1, uL: R.L.p, uLc: R.L.c, uT: t }); gl.bindVertexArray(manV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    veHat(R.hat.filter(x => x[12] === 0), CC, asp, t);
    // sao băng xa nằm sau núi
    for (const d of R.duoi) if (d.xa) duoi(d, CC, res, px);
    for (const d of R.tia) if (d.xa) tia(d, CC, res, px, R);
    if (!R.vu) {
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      const Lu = { uL: R.L.p, uLc: R.L.c, uSk: R.sk, uRing: R.vong, uRingC: R.vongC, uEye: R.eye, uN: 1, uVP: CC.VP, uT: t, uClip: soi ? 1 : 0 };
      const LG = Object.assign({ uGio: R.gio, uTam: R.tam, uSg: 5, uMau: F.ms ? 1 : 3 }, Lu), a2c = F.ms && !soi; gan_(5, T.sg);
      if (!soi) {
        dung("dat", LG); gl.bindVertexArray(ganV); gl.drawElements(gl.TRIANGLES, gan.I.length, gl.UNSIGNED_INT, 0);
        dung("co", LG); gl.bindVertexArray(coV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 12, nc * phanCo | 0);
      }
      if (!soi) { dung("da", LG); for (const d of daB) { gl.bindVertexArray(d.v); gl.drawElementsInstanced(gl.TRIANGLES, d.n, gl.UNSIGNED_INT, 0, d.k); } }
      cong();
      if (!soi) { gan_(3, F.rf.t); gl.depthMask(false); dung("nuoc", LG); dat("uRf", 3); dat("uRes", [w, h]); dat("uTan", C.tan); dat("uGiot", R.giot); gl.bindVertexArray(nuocV.v); gl.drawElements(gl.TRIANGLES, nuocV.n, gl.UNSIGNED_INT, 0); gl.depthMask(true); }
      gan_(2, T.nui); gan_(4, T.nuiH); dung("nui", Lu); dat("uTx", 2); dat("uPt", 4); dat("uMat", soi ? [R.eye[0], 2 * NUOC - R.eye[1], R.eye[2]] : R.eye); dat("uCo", (R.nui == null ? 1 : R.nui) * (1 - dem)); gl.bindVertexArray(nuiV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194);
      gl.disable(gl.BLEND); if (a2c) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      if (nGan) { gan_(2, T.thong); gan_(4, T.thongH); dung("cay", LG); dat("uTx", 2); dat("uPt", 4); gl.bindVertexArray(cayGanV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nGan); }
      if (!soi) { gan_(2, T.khom); dung("khom", LG); dat("uTx", 2); gl.bindVertexArray(khomV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 10, ks.length * Math.max(.6, phanCo) | 0); }
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.depthMask(false); cong();
      dung("dom", { uVP: CC.VP, uT: t, uPx: px * (soi ? .5 : 1), uA: (1 - .8 * (R.lapS || 0)) * (1 - dem), uGio: R.gio }); gl.bindVertexArray(domV); gl.drawArrays(gl.POINTS, 0, nDom);
    }
    if (!R.vu) for (const k of R.khoi) { if (soi) break; dung("khoi", { uVP: CC.VP, uP0: k.P.p0, uP1: k.P.p1, uP2: k.P.p2, uT: R.T, uT0: k.P.t0, uDur: k.P.dur, uPow: k.P.pow, uAsp: asp, uTan: C.tan, uA: k.a, uL: R.L.p, uLc: R.L.c, uN: 1 }); gl.bindVertexArray(khoiV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nhe ? 90 : 170); }
    for (const d of R.duoi) if (!d.xa) duoi(d, CC, res, px);
    for (const d of R.tia) if (!d.xa) tia(d, CC, res, px, R);
    if (R.hoa) for (const d of R.hoa) { const n = Math.min(1600, nhe && d.hat ? Math.ceil(d.n * .6) : d.n); dung("hoa", { uVP: CC.VP, uRes: res, uP0: d.p, uC0: d.c[0], uC1: d.c[1], uC2: d.c[2], uT: d.T, uV: d.v, uKc: d.k, uG: d.g, uLife: d.life, uDuoi: d.duoi || 1, uW: d.w, uMin: d.min * px, uTan: C.tan, uA: d.a, uSl: n, uHat: d.hat ? 1 : 0, uGoc: d.goc || 0 }); gl.bindVertexArray(d.hat ? tiaV : hoaV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, d.hat ? 4 : 2 * (NH + 1), n); }
    veHat(R.hat.filter(x => x[12] === 2), CC, asp, t); gl.disable(gl.DEPTH_TEST); veHat(R.hat.filter(x => x[12] === 1), CC, asp, t);
  }
  const duoi = (d, C, res, px) => { const P = d.P; dung("duoi", { uVP: C.VP, uRes: res, uP0: P.p0, uP1: P.p1, uP2: P.p2, uT: d.T, uT0: P.t0, uDur: P.dur, uPow: P.pow, uLife: d.dai, uW: d.w, uGrow: d.no, uTurb: d.xoay, uMin: d.min * px, uTan: C.tan, uN: 1, uC0: d.c[0], uC1: d.c[1], uC2: d.c[2], uA: d.a }); gl.bindVertexArray(duoiV); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * (ND + 1)); };
  const tia = (d, C, res, px, R) => { const P = d.P; dung("tia", { uVP: C.VP, uRes: res, uP0: P.p0, uP1: P.p1 || P.p0, uP2: P.p2 || P.p0, uT: d.T, uT0: P.t0, uDur: P.dur, uPow: P.pow || 1, uTan: C.tan, uMin: d.min * px, uSp: d.sp || 1, uK: d.k || 1, uM: d.m, uC0: d.c[0], uC1: d.c[1], uA: d.a, uEye: R.eye, uF: C.f }); gl.bindVertexArray(tiaV); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(1600, nhe ? Math.ceil(d.n * .6) : d.n)); };
  function ve(R) {
    const asp = W / H, C = mayQuay(R, asp); gl.bindFramebuffer(gl.FRAMEBUFFER, F.rf.f);
    const thapNhat = Math.asin(clamp(C.f[1], -1, 1)) - R.fov / 2; if (!R.vu && thapNhat < -.004) canh(R, C, F.rf.w, F.rf.h, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.ms ? F.ms.f : F.a.f); canh(R, C, W, H, false);
    if (F.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.a.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(manV);
    let s = F.a; F.b.forEach((b, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gan_(0, s.t); dung("loc", { uS: 0, uPx: [1 / s.w, 1 / s.h], uK: i ? 1 : 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); s = b; });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = F.b.length - 1; i > 0; i--) { const a = F.b[i], b = F.b[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gan_(0, a.t); dung("loc", { uS: 0, uPx: [1 / a.w, 1 / a.h], uK: 2 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gan_(0, F.a.t); gan_(1, F.b[0].t); gan_(2, T.N);
    dung("cuoi", { uS: 0, uB: 1, uN: 2, uEx: R.ex, uFl: R.fl, uFc: R.flc, uCa: R.ca, uVi: R.vi, uT: R.t % 100, uMay: R.may || 0, uBl: .26, uRes: [W, H] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return C;
  }
  return {
    gl, ve, co: co_, T, get w() { return W; }, get h() { return H; },
    anh(n, im, o) { T[n] = anh(im, o); },
    cayGan(hfov) { // rừng thông thưa hai bên khung, tính theo bề ngang khung nhìn; giữa để trống cho hồ và Ngân Hà
      const h = clamp(hfov, .35, .95), ds = [[.80, 24, 12.5, 0], [.97, 21, 14.5, 2], [.66, 33, 9.2, 1], [-.95, 27, 11.5, 3], [-1.12, 22, 15.5, 0], [1.2, 25, 17, 1], [-.74, 38, 8.4, 2], [-.84, 34, 10.6, 1], [.89, 40, 12.2, 3], [-1.34, 26, 16, 2], [1.42, 30, 16.5, 0], [-1.03, 41, 13.5, 0], [.57, 45, 7.2, 3], [1.08, 36, 14, 2], [-.62, 50, 6.4, 3], [1.75, 27, 15, 3], [-1.7, 29, 17, 1]].map(([a, d, H, k]) => { a *= h; const x = Math.sin(a) * d, z = -Math.cos(a) * d; return [d, x, Math.max(-1.05, caoGan(x, z)) - .15, z, H, k, 0, 0]; }).sort((a, b) => a[0] - b[0]).map(c => c.slice(1));
      gl.bindBuffer(gl.ARRAY_BUFFER, ganC); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(ds.flat())); nGan = ds.length;
    },
    mayQuay, bot() { phanCo = Math.max(.35, phanCo * .8); }
  };
}

/* ================= ĐẠO DIỄN: CẢNH CHÍNH VÀ CÁC ĐOẠN PHIM ================= */
const LAM = [[1.5, 1.75, 2.1], [.38, .82, 1.7], [.32, .28, 1.05]], VANG = [[2.1, 1.85, 1.35], [1.7, .92, .26], [.85, .28, .22]], DO = [[2.2, 1.9, 1.4], [1.9, .74, .20], [.62, .16, .10]];
const M_CHO = [.72, .98, 1.5], M_GAP = [1.6, .46, .24], M_THANH = [1.65, 1.12, .42];
const rung = (t, k) => (Math.sin(t * 61 + k) + Math.sin(t * 97.3 + k * 2.1) * .7 + Math.sin(t * 143.7 + k * 3.7) * .45) / 2.15;

function dungCanh(host, api, cv, may, nhe) {
  const tip = document.createElement("div"); tip.className = "tip"; host.append(tip);
  let W = 0, H = 0, dpr = 1, running = false, raf = 0, last = 0, t = 40, mx = 0, my = 0, tmx = 0, tmy = 0, yawU = 0, vYaw = 0, keo = null, hover = null, chat = 1, cham = 0, nhanh = 0, mwA = 0, coMw = false;
  let buoc = 0, phim = null, lapse = null, ov = null, nghi = false, trongKhung = true; const cho = [], giu = new Set(); let bang = null, bangT = 3.5, hostWs = [], C0 = null;
  const nen = asp => asp < .75 ? { fov: 64 * RAD, p: 16 * RAD } : asp < 1.25 ? { fov: 60 * RAD, p: 14.6 * RAD } : { fov: 53 * RAD, p: 12.6 * RAD };
  let N0 = nen(2), hf = .7;
  // ảnh cảnh đất: tới tấm nào hiện tấm đó
  let coNui = false; Promise.all(["nui", "nui-hinh", "cay-gan", "cay-gan-hinh", "co-khom"].map(tai)).then(a => { may.anh("nui", a[0]); may.anh("nuiH", a[1]); may.anh("thong", a[2], { mip: 1 }); may.anh("thongH", a[3], { mip: 1 }); may.anh("khom", a[4], { mip: 1 }); coNui = true; veTinh(); }).catch(() => {});
  tai("ngan-ha").then(i => { may.anh("mw", i, { lapS: 1, mip: 1 }); coMw = true; veTinh(); }).catch(() => {});
  let hTinh = null; const taiHTinh = () => hTinh || (hTinh = Promise.all(["dat-dem", "dat-ngay", "dat-may", "trang", "tho", "vanh"].map(tai)).then(a => { ["demm", "ngay", "may", "trang", "tho", "vanh"].forEach((n, i) => may.anh(n, a[i], { lapS: n === "trang" || n === "tho" ? 1 : 0 })); return true; }).catch(() => { hTinh = null; return false; }));

  function doCo() {
    const p = !!ov, w = p ? innerWidth : host.clientWidth, h = p ? innerHeight : host.clientHeight; if (!w || !h) return false;
    W = w; H = h; const tran = nhe ? 1.1e6 : 1.8e6; dpr = Math.min(nhe ? 1.7 : 1.75, devicePixelRatio || 1); const k = Math.min(1, Math.sqrt(tran / (w * h * dpr * dpr))) * chat;
    cv.style.width = w + "px"; cv.style.height = h + "px"; may.co(Math.max(2, Math.round(w * dpr * k)), Math.max(2, Math.round(h * dpr * k)));
    N0 = nen(w / h); const f = Math.atan(Math.tan(N0.fov / 2) * w / h); may.cayGan(f); if (!p) hf = f; return true;
  }
  new ResizeObserver(() => { if (!ov && doCo()) veTinh(); }).observe(host); addEventListener("resize", () => { if (ov) doCo(); });
  // hướng thật của mỗi vì sao trên trời, tính theo khung ở trang chính
  const huongSao = w => { const p = api.pos(w), n = nen(host.clientWidth / Math.max(1, host.clientHeight)), tan = Math.tan(n.fov / 2), y = (1 - 2 * lerp(.07, .60, (p.y - .1) / .5)) * tan, x = (p.x * 2 - 1) * .92 * Math.tan(hf); const f = huong(0, n.p), u = [0, Math.cos(n.p), Math.sin(n.p)]; return V.norm([x + f[0], u[1] * y + f[1], u[2] * y + f[2]]); };
  const mauCua = w => w.tt === "thanh" ? M_THANH : w.tt === "cho" && w.han - Date.now() < 864e5 ? M_GAP : M_CHO;

  // trạng thái mặc định của một khung hình
  function coSo(asp) {
    const n = nen(asp);
    return { t, T: 0, eye: [mx * .55, 1.72 + my * -.18, 0], f: huong(yawU + mx * .07, n.p - my * .045), roll: 0, fov: n.fov, th: LST + .10 * Math.sin(t / 95), lap: 0, lapS: 0, vu: false, mwA, ex: 1.32, fl: 0, flc: [1, 1, 1], ca: 0, vi: .34, may: 0, sk: [.115, .160, .270], qu: [], vong: [0, 0, 0, 0], vongC: [0, 0, 0], L: { p: [0, -50, 0, 0, 0, -50, 0, 0], c: [0, 0, 0, 0, 0, 0] }, gio: [0, 0, 0, .12 * Math.sin(t * .23)], tam: [0, 0, 0], hat: [], noi: [], duoi: [], tia: [], khoi: [], n };
  }
  const den = (R, i, p, c, k) => { for (let j = 0; j < 3; j++) { R.L.p[i * 4 + j] = p[j]; R.L.c[i * 3 + j] = c[j]; } R.L.p[i * 4 + 3] = k; };
  const hat = (R, p, w, c, a, size, kind, par, lop) => R.hat.push([p[0], p[1], p[2], w, c[0], c[1], c[2], a, size, kind, par, 0, lop]);
  function saoUoc(R, an, k = 1) {
    hostWs = []; const th = [];
    for (const w of api.wishes()) {
      if (w.id === an || giu.has(w.id) && w.id !== an || (w.tt === "roi" && !giu.has(w.id))) continue;
      const d = huongSao(w), ph = (w.id.charCodeAt(0) * 7 + w.id.length * 3) % 10, m = mauCua(w), xong = w.tt === "thanh", th_ = 1 + .10 * Math.sin(t * 1.7 + ph) + .05 * Math.sin(t * 4.3 + ph * 2);
      hat(R, d, 0, m, (xong ? .92 : 1.05) * th_ * k, (xong ? .21 : .25) * (hover && hover.id === w.id ? 1.4 : 1), 0, ph + t * .02, 0); hostWs.push({ w, d }); if (xong) th.push([w.luc, d]);
    }
    // những điều đã làm được nối với nhau thành chòm sao riêng
    th.sort((a, b) => a[0] - b[0]); for (let i = 1; i < th.length; i++) if (V.dot(th[i][1], th[i - 1][1]) > .5) R.noi.push([...th[i - 1][1], 0, ...th[i][1], 0, 1.3, .95, .45, .10 * k]);
  }
  function saoBang(R, dt) {
    bangT -= dt; if (bangT <= 0 && !bang) { const y = (Math.random() - .5) * 1.5 * hf, p = .35 + Math.random() * .4, a = Math.random() * TAU, r = (Math.random() < .5 ? -1 : 1); const p0 = V.mul(huong(y, p), 5000), v = [r * (1100 + 1400 * Math.random()), -(500 + 900 * Math.random()), 200]; const p2 = V.add(p0, v); bang = { t0: t, P: { p0, p1: V.mix(p0, p2, .5), p2, t0: 0, dur: .55 + Math.random() * .5, pow: .9 }, c: a < 2 ? [[1.4, 1.7, 1.6], [.35, 1.2, .75], [.6, .25, .7]] : [[1.7, 1.7, 1.8], [.5, .8, 1.4], [.4, .3, .8]], s: .5 + Math.random() * .6 }; }
    if (bang) { const x = t - bang.t0, d = bang.P.dur; if (x > d + 1) { bang = null; bangT = 5 + Math.random() * 9; } else { const a = Math.sin(Math.PI * clamp(x / d, 0, 1)); R.duoi.push({ P: bang.P, T: x, dai: .55, w: 3, no: .6, xoay: 0, min: 1.7, c: bang.c, a: (.25 + a) * bang.s * (1 - ss(d, d + .7, x)), xa: true }); if (x < d) hat(R, V.norm(duong(bang.P, x)), 0, bang.c[0], a * .8 * bang.s, .12, 0, 0, 0); } }
  }

  /* ----- tua nhanh bầu trời: sao kéo thành vệt dài như ảnh phơi sáng ----- */
  function tuaNhanh(R, x) { const k = ss(0, 1.6, x) * (1 - ss(7.2, 9.4, x)); R.lap = .60 * k * k; R.lapS = k; R.th += .92 * eIO(x / 6.4) - .92 * eIO((x - 6.6) / 3); R.gio[3] += .8 * k; R.ex *= 1 + .12 * k; }

  /* ----- PHÓNG SAO: gom năng lượng, nổ bệ phóng, xé trời, cắm vào bầu trời ----- */
  function phimPhong(w) {
    const D = huongSao(w), gD = gocCua(D), nt = 1.75, dur = 2.25, ta = nt + dur, total = ta + 4.3, p0 = [.45 + gD[0] * 1.6, .25, -7.6], c = mauCua(w), bm = c === M_GAP ? DO : LAM;
    const P = { p0, p1: V.add(p0, V.add(V.mul(D, 210), [0, 46, 0])), p2: V.mul(D, 3800), t0: nt, dur, pow: 2.25 }, sang = c === M_GAP ? [2.4, 1.05, .5] : [1.0, 1.55, 2.6];
    return {
      w, total, am: [[.05, "nap"], [nt, "phong"], [ta - .02, "toi"]], an: T => T < ta,
      cap: T => T > .25 && T < nt + .1 ? `“${escapeHtml(w.noiDung)}”` : T > ta + .7 && T < total - .5 ? `Vì sao của bạn đã ở trên trời.<small>Nó sẽ sáng ở đó cho tới khi bạn làm được.</small>` : "",
      ve(T, R) {
        const n = R.n, x = T - nt, ch = seg(T, .12, nt), y = T - ta, pb = duong(P, T);
        // máy quay: hạ thấp và lùi lại khi gom lực, giật mạnh rồi ngước đuổi theo
        R.eye = [0, 1.3 - .38 * eIO(ch) + .5 * ss(0, 1.4, x), 1.6 * eIO(ch) + 1.6 * ss(0, .22, x) * Math.exp(-Math.max(x, 0) * 1.2)];
        const g0 = gocCua(R.f), gA = gocCua(V.sub([p0[0], p0[1] + 1.15, p0[2]], R.eye)), gS = gocCua(V.sub(duong(P, T - .085), R.eye)), gC = [clamp(gD[0] * .55, -.5, .5), n.p + clamp(gD[1] - n.p, -.05, .5) * .25];
        let ya, pi; const m1 = eIO(T / 1.15); ya = lerp(g0[0], gA[0], m1); pi = lerp(g0[1], gA[1], m1);
        if (x > 0) { const k = ss(0, .30, x), pS = Math.min(gS[1], 1.22) - .05; ya = lerp(gA[0], gS[0], k); pi = lerp(gA[1], pS, k); }
        if (y > .75) { const k = eIO((y - .75) / 2.3); ya = lerp(ya, gC[0], k); pi = lerp(pi, gC[1], k); }
        const giat = .0022 * ch * ch * (x < 0 ? 1 : 0) + (x >= 0 ? .040 * Math.exp(-x * 2.4) + .004 * Math.exp(-Math.pow((x - 1.1) * 1.4, 2)) : 0) + (y >= 0 ? .010 * Math.exp(-y * 4) : 0);
        R.f = huong(ya + rung(T, 0) * giat, pi + rung(T, 5) * giat); R.roll = rung(T, 9) * giat * .9 + .05 * ss(0, .5, x) * (1 - ss(.7, 2.2, x)) * Math.sign(gD[0] || 1);
        const cu = ss(0, .20, x) * (1 - ss(.55, 2.3, x)); R.fov = n.fov * (lerp(1, .74, eIO(ch)) + (.26 * ss(0, .4, x)) + .36 * cu); R.fov = Math.min(R.fov, 100 * RAD);
        // ánh sáng
        const nhay = 1 + .22 * rung(T, 2);
        if (x < 0) { den(R, 0, [p0[0], p0[1] + .5, p0[2]], sang, 2.6 * ch * ch * nhay); R.ex *= 1 - .12 * ch; }
        else { den(R, 0, pb, sang, (30 * Math.exp(-x * .5) + 6) * nhay * (1 - ss(ta - nt, ta - nt + .8, x))); den(R, 1, [p0[0], 1.2, p0[2]], bm === LAM ? [1.1, 1.5, 2.3] : [2.4, 1.2, .6], 5 * Math.exp(-x * 2.6)); R.fl = 1.1 * Math.exp(-x * 15); R.flc = bm === LAM ? [.80, .92, 1.1] : [1.1, .9, .75]; R.ex *= 1 - .25 * ss(0, .1, x) * (1 - ss(.1, 1.2, x)); R.ca = .009 * Math.exp(-x * 4) + .003 * cu; }
        const dS = V.sub(pb, R.eye), xa = V.len(dS);
        if (x > 0 && y < .8) R.qu.push({ d: dS, k: 90, c: V.mul(sang, .16 * (1 - ss(0, .8, y)) * ss(0, .1, x)) });
        // sao trời kéo vệt khi vì sao vụt qua
        R.lap = .26 * ss(.35, 1.5, x) * (1 - ss(1.9, 4.6, x)); R.lapS = R.lap * 3.2; R.th += .34 * ss(.3, 2.3, x) - .34 * eIO((x - 2.2) / 3.2);
        // cỏ rạp, sóng xung kích trên mặt đất và mặt hồ
        R.tam = p0; const Rv = 34 * (1 - Math.exp(-Math.max(x, 0) * 1.5)); R.gio = [x > 0 ? 1.7 * Math.exp(-x * 1.15) : 0, Rv, .55 * ch * ch * (x < 0 ? 1 : 0), R.gio[3] + (x > 0 ? .9 * Math.exp(-x * .8) : .3 * ch)];
        if (x > 0) { R.vong = [p0[0], p0[2], Rv, 1.5 * Math.exp(-x * 1.7)]; R.vongC = V.mul(sang, .55); }
        // hạt hút vào lõi
        if (T < nt + .1) { R.tia.push({ m: 2, P: { p0: [p0[0], p0[1] + .35, p0[2]], t0: 0, dur: nt + .15 }, T, n: 1300, min: .8, a: 2.4 * Math.max(.25, ch), c: [bm[0], bm[1]] }); }
        const loi = x < 0 ? Math.pow(ch, 1.6) : 1, cs = clamp(10 / xa, .22, 1.5), dau = x < 0 ? [p0[0] + rung(T, 1) * .02 * ch, p0[1] + .35, p0[2]] : pb;
        if (y < 0) { hat(R, dau, 1, bm[0], (x < 0 ? .85 * loi : 1.35) * nhay, x < 0 ? .18 + .55 * loi : cs, 0, T * 2, 1); hat(R, dau, 1, bm[1], x < 0 ? .5 * loi : .9, x < 0 ? .5 * loi : cs * 1.5, 3, 0, 1); hat(R, dau, 1, bm[0], x < 0 ? .35 * loi * loi : .8, x < 0 ? .7 * loi : Math.min(2.4, cs * 2.6), 2, 0, 1); }
        if (x > 0) {
          R.duoi.push({ P, T, dai: 2.6, w: .34, no: 2.3, xoay: .07, min: 3.6, c: bm, a: 1.25 * (1 - ss(ta - nt + .3, ta - nt + 2, x)) });
          R.tia.push({ m: 0, P, T, n: 1500, min: 1.1, a: 2.6, c: [[2.2, 2.1, 2.0], bm === LAM ? [.4, .9, 1.9] : [1.9, .7, .2]] });
          R.tia.push({ m: 7, P: { p0: [p0[0], p0[1] + .2, p0[2]], t0: nt, dur: 1 }, T, n: 800, min: 1.1, a: 2.8, c: [[2.3, 2.0, 1.5], [1.4, .62, .25]] });
          R.khoi.push({ P, a: 1 });
          // quả cầu xung kích và hai vòng hơi khi xé không khí
          hat(R, [p0[0], p0[1] + .5, p0[2]], 1, bm[1], .85 * Math.exp(-x * 7.5), 2.3 * (1 - Math.exp(-x * 5)) + .05, 1, .022, 1);
          for (const [a, s] of [[.42, 1], [.66, .8], [.98, .6]]) if (x > a) { const q = x - a, v = duong(P, nt + a); hat(R, v, 1, [.6, .8, 1.2], .42 * s * Math.exp(-q * 6), (.05 + .62 * (1 - Math.exp(-q * 4.4))) * s, 1, .06, 1); }
        }
        // chạm trời: chớp, hai vòng sáng, mảnh sao tung ra
        if (y >= 0) {
          R.fl += .55 * Math.exp(-y * 7); const v = 1 + 2.6 * Math.exp(-y * 3.4) - .5 * Math.exp(-y * 1.1) * Math.sin(y * 5);
          hat(R, D, 0, c, 1.05 + 2.6 * Math.exp(-y * 2.6), .30 * v, 0, y * .5, 1); hat(R, D, 0, bm[0], 1.6 * Math.exp(-y * 1.9), 2.6 * Math.exp(-y * .7), 2, 0, 1);
          hat(R, D, 0, bm[1], 1.2 * Math.exp(-y * 2.2), 1.7 * (1 - Math.exp(-y * 2.1)) + .02, 1, .028, 1); hat(R, D, 0, bm[2], 1.0 * Math.exp(-y * 1.6), 1.05 * (1 - Math.exp(-y * 1.5)) + .02, 1, .05, 1);
          R.tia.push({ m: 1, P: { p0: P.p2, t0: ta, dur: 2.4 }, T, n: 420, min: 1.2, sp: 3000, k: 2, a: 2.6, c: [[2, 2, 2], bm[1]], xa: false }); R.qu.push({ d: D, k: 60, c: V.mul(sang, .30 * Math.exp(-y * 2)) });
        }
      }
    };
  }

  /* ----- SAO RƠI: chập chờn, lao xuống, vỡ thành nhiều mảnh, chạm đất sau dãy núi, tàn lửa bay ngược lên trời ----- */
  function phimRoi(w) {
    const D = huongSao(w), gD = gocCua(D), nt = 1.7, dur = 3.0, ta = nt + dur, total = ta + 7.6, yi = clamp(gD[0] > 0 ? gD[0] - .62 : gD[0] + .62, -.42, .42), I = V.mul(huong(yi, .012), 5200); I[1] = 130;
    const s0 = V.mul(D, 5600), P = { p0: s0, p1: V.add(V.mix(s0, I, .5), [0, 420, 0]), p2: I, t0: nt, dur, pow: 1.55 }, loi = pick(api.roi);
    return {
      w, total, am: [[ta - 3.3, "roi"], [ta, "va"]], an: () => true,
      cap: T => T > ta + 2.9 && T < total - .4 ? `“${escapeHtml(w.noiDung)}” chưa kịp thành hiện thực.<small>${escapeHtml(loi)}</small>` : "",
      ve(T, R) {
        const n = R.n, x = T - nt, y = T - ta, a0 = eIO(T / nt), g0 = gocCua(R.f), pb = duong(P, T);
        let ya = lerp(g0[0], gD[0], a0), pi = lerp(g0[1], gD[1], a0); R.fov = n.fov * lerp(1, .50, a0);
        if (x > 0) { const g = gocCua(duong(P, T - .14)), k = ss(0, .35, x), san = .02 + R.fov * .0; ya = lerp(gD[0], g[0], k); pi = lerp(gD[1], Math.max(g[1] - .03, .115), k); R.fov = n.fov * lerp(.50, .94, ss(0, 1.5, x)); }
        if (y > 0) { const k = eIO((y - 1.8) / 4.6); ya = lerp(ya, yi * .4, k); pi = lerp(pi, n.p + .16, k); R.fov = n.fov * lerp(.98, 1, k); }
        const tre = y - .32, giat = (x > 0 && y < 0 ? .0025 + .005 * ss(1.4, 3, x) : 0) + (tre > 0 ? .034 * Math.exp(-tre * 1.7) : 0); R.f = huong(ya + rung(T, 0) * giat, pi + rung(T, 4) * giat); R.roll = rung(T, 8) * giat + .05 * ss(0, 1, x) * (1 - ss(-.4, 1, y)) * -Math.sign(yi - gD[0] || 1);
        R.saoA = 1 - .5 * ss(.1, .8, x) * (1 - ss(-.3, 2, y)); R.lap = .11 * ss(.1, 1.3, x) * (1 - ss(0, 2.6, y)); R.lapS = R.lap * 2; R.th += .22 * ss(0, 3, x) * (1 - eIO((y - .5) / 4)); R.mwM = 1 - .45 * ss(.4, 2, x) * (1 - ss(1.5, 5, y));
        // các vì sao khác vẫn ở đó
        const nhay = 1 + .3 * rung(T, 3);
        if (x < 0) { const cc = V.mix(M_CHO, [1.9, .48, .22], ss(.35, 1.4, T)); hat(R, V.add(D, [rung(T, 1) * .0016 * a0, rung(T, 6) * .0016 * a0, 0]), 0, cc, (1.1 + .6 * a0) * (1 - .55 * ss(.55, 1.3, T) * (rung(T * .35, 2) > .1 ? 1 : 0)), .30 + .28 * a0, 0, T * .3, 1); if (T > nt - .16) R.fl = .35 * seg(T, nt - .16, nt); }
        else if (y < 0) {
          R.fl = .35 * Math.exp(-x * 7); const k = ss(0, 1.8, x), sz = lerp(.34, .62, k);
          R.duoi.push({ P, T, dai: 1.5, w: 95, no: .9, xoay: .8, min: 5, c: DO, a: 2.6 }); R.duoi.push({ P, T, dai: 3.4, w: 80, no: 1.6, xoay: 2.4, min: 5, c: [[.0, .0, .0], [.35, .12, .06], [.30, .10, .09]], a: .8 });
          R.tia.push({ m: 3, P, T, n: 150, min: 1.6, sp: 330, k: 20, a: 5, c: [[2.3, 2.0, 1.5], [2.0, .82, .25]] }); R.tia.push({ m: 0, P, T, n: 1500, min: 1.1, a: 2.0, c: [[2.2, 1.7, 1.1], [1.7, .5, .12]] });
          hat(R, pb, 1, [2.3, 1.75, 1.1], 1.45 * nhay, sz, 0, 0, 2); hat(R, pb, 1, [1.8, .8, .3], .9, sz * 1.5, 3, 0, 2); hat(R, pb, 1, [2, 1.3, .7], .7, sz * 2, 2, 0, 2); hat(R, pb, 1, [.35, 1.1, .7], .30, sz * 1.1, 3, 0, 2);
          den(R, 0, pb, [2.6, 1.35, .6], 15 * k * nhay); R.qu.push({ d: pb, k: 34, c: V.mul([1.5, .62, .24], .09 * k) }); R.ex *= 1 - .1 * k;
        }
        if (x > .2) R.tia.push({ m: 6, P: { p0: [I[0] * .4, 1500, -5200], p1: V.norm(V.sub(I, s0)), t0: 0, dur: 1 }, T, n: 70, min: 1.2, a: 1.5 * ss(.2, 1.4, x) * (1 - ss(-.2, 2.4, y)), c: [[1.7, 1.8, 2.1], [.7, .8, 1.5]], xa: true });
        if (y >= 0) {
          const c1 = Math.exp(-y * 3.2), c2 = Math.exp(-y * .75), dI = V.norm(I); R.fl = 1.0 * Math.exp(-y * 7.5); R.flc = [1.15, .92, .72]; R.ca = .010 * Math.exp(-Math.max(tre, 0) * 3) * (tre > 0 ? 1 : 0);
          R.qu.push({ d: dI, k: 26, c: V.mul([2.4, 1.05, .40], .95 * c1 + .30 * c2) }); R.qu.push({ d: V.add(dI, [0, .06, 0]), k: 7, c: V.mul([1.6, .55, .22], .42 * c1 + .16 * c2) });
          hat(R, dI, 0, [2.4, 1.5, .8], 2.4 * c1, 1.9, 3, 0, 0); hat(R, dI, 0, [2.2, 1.2, .6], 1.8 * c1 + .25 * c2, 2.6, 2, 0, 0); hat(R, dI, 0, [1.8, 1, .6], 1.0 * Math.exp(-y * 1.7), 1.9 * (1 - Math.exp(-y * 1.3)), 1, .035, 0);
          den(R, 0, [I[0], 1500, I[2] + 900], [2.6, 1.2, .5], 34 * c1 + 7 * c2 * nhay); den(R, 1, [I[0] * .02, 9, -60], [2.4, 1.1, .5], 5 * c1);
          R.tia.push({ m: 1, P: { p0: I, t0: ta, dur: 2.8 }, T, n: 700, min: 1.4, sp: 1500, k: 5, a: 3.0, c: [[2.4, 1.9, 1.2], [2.0, .7, .2]], xa: true });
          // tàn lửa bay ngược lên và hoà vào các vì sao
          R.tia.push({ m: 4, P: { p0: [I[0] * .010, -.6, -24], t0: ta + .7, dur: 1 }, T, n: 480, min: 1.3, sp: 16, k: .030, a: 2.0 * (1 - ss(5.6, 7.4, y)), c: [[2.4, 1.6, .8], [1.8, .55, .15]] });
          if (tre > 0) { R.gio[3] += 1.6 * Math.exp(-tre * .9); R.vong = [I[0] * .05, -190, 170 * (1 - Math.exp(-tre * .9)), 1.1 * Math.exp(-tre * .8)]; R.vongC = [.9, .4, .16]; }
        }
      }
    };
  }

  /* ----- THÀNH CÔNG: sao rực vàng, rời Trái Đất từ Việt Nam, qua Mặt Trăng, xuyên vành Sao Thổ, trở lại thành sao vàng ----- */
  function phimThanh(w) {
    const D = huongSao(w), gD = gocCua(D), a1 = 1.7, a2 = 3.7, b2 = 7.9, c2 = 10.6, d2 = 13.3, total = 18.6, loi = pick(api.thanh);
    const vt = (la, lo, r) => { la *= RAD; lo *= RAD; return [Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, -Math.cos(la) * Math.sin(lo) * r]; };
    const VN = vt(16, 107.5, 6.38), PB = { p0: VN, p1: V.add(vt(17, 108, 8.6), [0, .1, 0]), p2: vt(30, 134, 25), t0: a2 - .2, dur: 4.5, pow: 2.1 };
    const PC = { p0: [-9, -2.4, 7.5], p1: [-1.6, 1.0, 3.1], p2: [16, 6, -26], t0: b2 - .35, dur: 3.1, pow: 1.35 }, PD = { p0: [3.2, 1.9, 5.6], p1: [.9, .55, 1.5], p2: [-13, 3.4, -22], t0: c2 - .3, dur: 3.1, pow: 1.35 };
    const PA = { p0: V.mul(D, 3600), p1: V.add(V.mul(D, 5200), [0, 600, 0]), p2: V.add(V.mul(D, 15000), [0, 4000, 0]), t0: a1, dur: 2.0, pow: 2.4 };
    const sao = (R, p, s, a) => { hat(R, p, 1, [2.2, 1.7, .95], a, s, 0, R.T * .8, 1); hat(R, p, 1, VANG[1], a * .7, s * 1.5, 3, 0, 1); hat(R, p, 1, [2, 1.5, .8], a * .55, s * 2.1, 2, 0, 1); };
    return {
      w, total, am: [[.02, "nap"], [a1, "phong"], [a2, "bay"], [b2 - .1, "bay"], [c2 - .1, "bay"], [d2 + .05, "sang"]], an: T => T < d2 + .6, truoc: taiHTinh,
      cap: T => T > .3 && T < a1 ? `“${escapeHtml(w.noiDung)}”` : T > d2 + 1.5 && T < total - .4 ? `Bạn đã làm được: “${escapeHtml(w.noiDung)}”<small>${escapeHtml(loi)}</small>` : "",
      ve(T, R) {
        const n = R.n, cat = [a2, b2, c2, d2]; let loe = 0; for (const c of cat) loe += .95 * Math.exp(-Math.abs(T - c) * (T < c ? 9 : 5)); R.fl = loe; R.flc = [1.05, .95, .80];
        if (T < a2) {
          const k = eIO(T / 1.4), x = T - a1, g0 = gocCua(R.f), pb = duong(PA, T); R.f = huong(lerp(g0[0], gD[0], k) + rung(T, 0) * .006 * ss(0, .3, x), lerp(g0[1], gD[1], k) + rung(T, 3) * .006 * ss(0, .3, x)); R.fov = n.fov * (lerp(1, .52, k) + .75 * ss(0, 1.5, x));
          const v = .30 + .55 * k + .12 * Math.sin(T * 9) * k; R.ex *= 1 - .1 * k;
          if (x < 0) { hat(R, D, 0, V.mix(mauCua({ tt: "cho", han: w.han }), M_THANH, k), 1.1 + 1.2 * k, v, 0, T * .7, 1); hat(R, D, 0, VANG[1], .8 * k, v * 2.2, 3, 0, 1); hat(R, D, 0, VANG[0], .6 * k, v * 2.4, 2, 0, 1); for (const q of [.35, 1.05]) if (T > q) { const u = T - q; hat(R, D, 0, M_THANH, .5 * Math.exp(-u * 3.4), 1.5 * (1 - Math.exp(-u * 2.2)), 1, .025, 1); } }
          else {
            // máy quay bay lên theo, xuyên qua mây
            const cao = 5200 * Math.pow(seg(T, a1, a2), 2.6); R.eye = V.add(R.eye, V.mul(V.norm(V.add(D, [0, .35, 0])), cao)); R.may = 1.25 * Math.exp(-Math.pow((T - a2 + .62) * 3.2, 2)); R.lap = .10 * ss(.2, 1.4, x); R.ca = .005 * ss(.4, 1.8, x);
            R.duoi.push({ P: PA, T, dai: 1.6, w: 26, no: 1.5, xoay: 8, min: 3.2, c: VANG, a: 1.4 }); sao(R, pb, .75, 1.3); R.tia.push({ m: 5, P: { p0: [1.7, 0, 0], t0: 0, dur: 1 }, T, n: 420, min: 1.1, sp: 700, k: 90, a: 1.7 * ss(.3, 1.6, x), c: [[1.9, 1.8, 1.6], [1.2, .8, .5]] }); R.fl += 1.0 * Math.exp(-x * 8); den(R, 0, pb, [2.2, 1.5, .7], 12);
          }
          return;
        }
        if (T < d2) {
          R.vu = true; R.vi = .42; R.sk = [0, 0, 0]; R.roll = 0; R.saoA = .8; R.th = LST; R.ex = 1.25;
          if (T < b2) {
            const x = T - a2, k = eIO(x / 4.5), pb = duong(PB, T), C = vt(lerp(-4, 0, k), lerp(98, 100, k), 6.371 + lerp(2.6, 9.5, k)), nh = V.mix(vt(17, 109, 6.5), V.mix(vt(26, 128, 9.0), pb, .16), eIO((x - .5) / 3.4));
            R.eye = C; R.up = V.norm(V.add(V.norm(C), [-.12, .25, 0])); R.f = V.norm(V.sub(nh, C)); R.fov = lerp(50, 58, k) * RAD * (W < H ? 1.25 : 1);
            R.htinh = { k: 0, sun: vt(lerp(12, 10, k), lerp(207, 190, k), 1) }; den(R, 0, pb, [2.2, 1.45, .65], 1.6 * (1 - ss(1.4, 3, x)));
            R.duoi.push({ P: PB, T, dai: 4.8, w: .020, no: .35, xoay: .002, min: 2.4, c: VANG, a: 1.3 }); R.tia.push({ m: 1, P: { p0: VN, t0: a2 + .02, dur: 1.4 }, T, n: 260, min: 1.0, sp: .9, k: .003, a: 1.8, c: [VANG[0], VANG[1]] });
            sao(R, pb, clamp(2.2 / V.len(V.sub(pb, C)), .16, .9), 1.15);
          } else if (T < c2) {
            const x = T - b2, k = x / (c2 - b2), pb = duong(PC, T), C = [lerp(-3.4, -2.2, k), lerp(-.35, .15, k), lerp(3.4, 3.0, k)]; R.eye = C; R.f = V.norm(V.sub(V.mix([-.35, .05, 0], pb, .16 * ss(.35, 1, k)), C)); R.roll = lerp(-.10, .04, k); R.fov = 50 * RAD * (W < H ? 1.35 : 1);
            R.htinh = { k: 1, sun: [-.75, .42, -.18] }; den(R, 0, pb, [2.3, 1.5, .65], 4.2); R.duoi.push({ P: PC, T, dai: 1.7, w: .045, no: .7, xoay: .035, min: 2.4, c: VANG, a: 1.35 }); R.tia.push({ m: 0, P: PC, T, n: 1100, min: 1.0, sp: .09, a: 1.8, c: [VANG[0], VANG[1]] }); sao(R, pb, clamp(1.6 / V.len(V.sub(pb, C)), .14, 1.3), 1.25); R.ca = .0015;
          } else {
            const x = T - c2, k = x / (d2 - c2), pb = duong(PD, T), C = [lerp(2.7, 1.7, k), lerp(.62, .95, k), lerp(3.3, 2.7, k)]; R.eye = C; R.f = V.norm(V.sub(V.mix([.1, .06, 0], pb, .14 * ss(.35, 1, k)), C)); R.roll = lerp(.16, .02, k); R.fov = 48 * RAD * (W < H ? 1.4 : 1);
            R.htinh = { k: 2, sun: [.72, .46, .30] }; den(R, 0, pb, [2.3, 1.5, .65], 2.2); R.duoi.push({ P: PD, T, dai: 1.7, w: .032, no: .6, xoay: .02, min: 2.4, c: VANG, a: 1.35 }); R.tia.push({ m: 0, P: PD, T, n: 1100, min: 1.0, sp: .06, a: 1.8, c: [VANG[0], VANG[1]] }); sao(R, pb, clamp(1.1 / V.len(V.sub(pb, C)), .14, 1.2), 1.25); R.ca = .0015;
            const u = T - (d2 - 1.1); if (u > 0) R.tia.push({ m: 5, P: { p0: [2.2, 0, 0], t0: 0, dur: 1 }, T, n: 700, min: 1.2, sp: 60, k: 9, a: 2.2 * ss(0, .9, u), c: [[2, 1.9, 1.8], [.8, .9, 1.7]] });
          }
          return;
        }
        // về lại mặt đất: bầu trời quay chậm dần, vì sao cắm vào chỗ cũ, giờ màu vàng
        const x = T - d2, y = x - .6, k = eIO((x - 1.6) / 3.2), g = [clamp(gD[0] * .5, -.5, .5), n.p + .02]; R.f = huong(lerp(gD[0], g[0], k), lerp(gD[1] - .02, g[1], k)); R.fov = n.fov * lerp(.92, 1, k); R.lap = .55 * (1 - ss(.2, 3.4, x)); R.lapS = R.lap * 1.4; R.th += -.6 * (1 - eOut(x / 3.6));
        if (y < 0) { const p = V.mul(V.add(D, V.mul([-.5, .55, .2], 1 - eOut(x / .6))), 3800); hat(R, p, 1, VANG[0], 1.2, .5, 0, 0, 1); hat(R, p, 1, VANG[0], .8, 2.2, 2, 0, 1); }
        else {
          R.fl += .85 * Math.exp(-y * 6); const v = 1 + 3.2 * Math.exp(-y * 2.6); hat(R, D, 0, M_THANH, 1 + 3 * Math.exp(-y * 1.8), .27 * v, 0, y * .4, 1); hat(R, D, 0, VANG[0], 1.2 * Math.exp(-y * 1.9), 2.4 * Math.exp(-y * .6), 2, 0, 1);
          for (const [q, s] of [[0, 1], [.18, .8], [.42, .6]]) if (y > q) { const u = y - q; hat(R, D, 0, VANG[1], 1.1 * s * Math.exp(-u * 2.8), 2.3 * s * (1 - Math.exp(-u * 1.7)) + .02, 1, .03, 1); }
          R.tia.push({ m: 1, P: { p0: V.mul(D, 3800), t0: d2 + .6, dur: 3.4 }, T, n: 900, min: 1.3, sp: 3400, k: 3, a: 2.8, c: [[2.3, 2, 1.4], [1.8, .85, .22]] }); den(R, 0, V.mul(D, 260), [2.2, 1.5, .7], 5 * Math.exp(-y * .8) + .5); R.qu.push({ d: D, k: 40, c: V.mul([1.6, .95, .4], .42 * Math.exp(-y * 1.1) + .015) });
        }
      }
    };
  }

  /* ----- ĐIỀU ƯỚC VỠ TAN (khi xoá): cả trời sao tắt dần về phía nó, nó gắng ngoi lên lần cuối rồi nổ như pháo hoa; tàn cuối cùng chạm mặt hồ, sao mới dần sáng lại ----- */
  function phimTan(w) {
    const D = huongSao(w), gD = gocCua(D), tv = 6.5, tg = tv + 6.6, total = tg + 3.8, XA = 420, loi = pick(api.tan), c = mauCua(w);
    const gC = [clamp(gD[0] * .45, -.3, .3), clamp(gD[1], .37, .46)], Dc = huong(gC[0], gC[1]), P0 = V.add(V.mul(Dc, XA), [0, 1.7, 0]);
    const gN = [gC[0] * .6, 0], nuoc = [Math.sin(gN[0]) * 24, NUOC, -Math.cos(gN[0]) * 24], roi0 = V.add(V.mul(Dc, 62), [0, -4, 0]), TRANG = [2.1, 2.2, 2.5], HP = [2.3, 1.22, .40], THAN = [.80, .17, .035];
    return {
      w, total, am: [[.75, "tat"], [tv + .10, "vo"]], an: () => true,
      cap: T => T > tv + 3.3 && T < total - .7 ? `“${escapeHtml(w.noiDung)}” đã vỡ tan giữa trời.<small>${escapeHtml(loi)}</small>` : "",
      ve(T, R) {
        const n = R.n, asp = W / H, hx = Math.atan(Math.tan(n.fov / 2) * asp), Rn = Math.min(.43, hx * .98) * XA, x = T - tv, y = T - tg, g0 = gocCua(R.f), den1 = ss(1, 4.6, T), hoi = ss(.2, 3.1, y);
        // sao quanh trời tắt từ rìa vào
        const bk = lerp(1.5, -.35, Math.pow(seg(T, .8, 4.7), .85)); R.tat = [...D, bk]; R.hoi = hoi; R.dem = .985 * den1 * (1 - hoi); R.mwM = 1 - den1 * (1 - ss(.8, 3.4, y)); R.sk = V.mul(R.sk, 1 - .96 * den1 * (1 - hoi)); R.vi = .34 + .22 * den1 * (1 - hoi);
        for (const h of R.hat) if (h[12] === 0 && h[3] < .5) { const go = Math.acos(clamp(V.dot([h[0], h[1], h[2]], D), -1, 1)); h[7] *= Math.max(ss(-.02, .10, bk - go), hoi); }
        for (const l of R.noi) l[11] *= Math.max(1 - ss(1, 2.6, T), hoi);
        // máy quay: tiến lại gần khi chỉ còn một ngôi, bật rộng lúc nổ, rồi hạ dần theo tàn lửa xuống mặt hồ
        const a = eIO((T - .3) / 3), b = eIO((T - 3) / 3.2), k = eIO((x - 2.2) / 4), ra = ss(0, .55, x), ve = eIO((y - .7) / 2.8);
        let ya = lerp(g0[0], lerp(gD[0], gC[0], b), a), pi = lerp(g0[1], lerp(gD[1] - .10, gC[1] - .02, b), a); pi = lerp(pi, gC[1] - .10, ra); pi = lerp(pi, gC[1] - .17, k); pi = lerp(pi, .17, eIO((x - 4) / 3)); ya = lerp(ya, gC[0] * .8, k); ya = lerp(ya, g0[0], ve); pi = lerp(pi, g0[1], ve);
        R.fov = n.fov * lerp(lerp(lerp(1, .86, a), .52, b), 1.10, ra); R.fov = lerp(R.fov, n.fov, ve);
        const tre = x - .12, giat = tre > 0 ? .020 * Math.exp(-tre * 2.4) : .0016 * ss(5.6, 6.5, T) * (x < 0 ? 1 : 0); R.f = huong(ya + rung(T, 0) * giat, pi + rung(T, 4) * giat); R.roll = rung(T, 8) * giat * .6;
        // vì sao của điều ước: ngoi lên, đập yếu dần, co lại
        if (x < 0) {
          const m = eIO((T - 2.6) / 3.3), d = V.norm(V.mix(D, Dc, m)), nhip = Math.exp(-Math.pow((T - 4.95) * 6, 2)) + .75 * Math.exp(-Math.pow((T - 5.75) * 7, 2)), kiet = 1 - .62 * ss(4.2, 6.1, T), co_ = ss(tv - .34, tv - .03, T), dd = V.add(d, [rung(T, 1) * .0011 * ss(5.4, 6.4, T), rung(T, 6) * .0011 * ss(5.4, 6.4, T), 0]), chap = T > 3.9 && rung(T * .3, 2) > .45 ? .55 : 1;
          const s = (.27 + .10 * b + .20 * nhip) * (1 - .86 * co_), al = (1.1 + .3 * b + .9 * nhip) * kiet * chap + 2.4 * co_; hat(R, dd, 0, V.mix(c, TRANG, co_), al, s, 0, T * .15, 1); hat(R, dd, 0, c, (.30 + .30 * nhip) * kiet * (1 - co_), .50 * s / .3, 3, 0, 1);
          if (T > 3.6) R.qu.push({ d, k: 26, c: V.mul(c, .010 * (1 + 1.6 * nhip) * kiet * (1 - co_)) });
        } else {
          // chớp nổ và ánh sáng hắt xuống núi, mặt hồ, bãi cỏ
          const c1 = Math.exp(-x * 7), c2 = Math.exp(-x * 1.15), c3 = Math.exp(-x * .42) * (1 - ss(4.6, 6.4, x)), nh = 1 + .16 * rung(T * .6, 3), am = V.mix([1.5, 1.75, 2.3], [2.3, 1.15, .40], ss(.1, 1.5, x));
          R.fl = 1.05 * Math.exp(-x * 13); R.flc = [1, 1.02, 1.12]; R.ca = .008 * Math.exp(-x * 5);
          hat(R, P0, 1, TRANG, 3.2 * c1, .50, 0, .3, 1); hat(R, P0, 1, am, 1.5 * c1 + .16 * c2, 1.3, 3, 0, 1); hat(R, P0, 1, am, .8 * Math.exp(-x * 6), 2.4, 2, 0, 1);
          R.qu.push({ d: Dc, k: 9, c: V.mul(am, .15 * c1 + .034 * c2 + .008 * c3) }); den(R, 0, V.add(P0, [0, 0, 60]), am, (9 * c1 + 4.6 * c2 + 1.3 * c3) * nh); den(R, 1, [gC[0] * 10, 13, -15], am, (5.5 * c1 + 2.1 * c2 + .5 * c3) * nh);
          // khói thuốc trôi, chỉ thấy nhờ ánh tàn lửa
          for (let i = 0; i < 5; i++) { const q = i * 1.257 + .4, e = 1 - Math.exp(-x * 1.5), p = V.add(P0, [Math.cos(q) * Rn * .34 * e + x * 4, Math.sin(q) * Rn * .30 * e - x * 1.5, 0]); hat(R, p, 1, am, (.040 * c2 + .016 * c3) * ss(.05, .5, x), (.45 + .75 * e) * Rn / XA / .33, 4, i * .37, 1); }
          // cánh pháo: vòng ngoài buông rủ thật lâu, vòng trong màu của chính vì sao, rồi hạt li ti lách tách
          const Kc = 1.45, v0 = Rn * Kc, sg = .34 + .66 * ss(.15, 1.5, x); R.hoa = [
            { p: P0, T: x, n: 240, v: v0, k: Kc, g: 19, life: 6.0, duoi: 2.6, w: .60, min: 1.05, a: 1.75 * sg, c: [TRANG, HP, THAN] },
            { p: P0, T: x, n: 90, v: v0 * .62, k: Kc, g: 15, life: 3.1, duoi: .7, w: .75, min: 1.25, a: 2.2 * sg, goc: 1.3, c: [V.mix(TRANG, V.mul(c, 1.6), .5), V.mul(c, 1.7), [c[0] * .30, c[1] * .26, c[2] * .42]] },
            { p: P0, T: x, n: 46, v: v0 * .30, k: Kc * 1.1, g: 13, life: 2.2, duoi: .5, w: .8, min: 1.2, a: 1.4 * sg, goc: 2.1, c: [TRANG, [2.2, 1.6, 1.0], [.7, .22, .08]] },
            { p: P0, T: x, n: 1500, v: v0, k: Kc, g: 17, life: 5.0, w: .30, min: .85, a: 2.6, hat: true, c: [TRANG, [2.4, 1.55, .70], [1.5, .42, .10]] }];
          R.tia.push({ m: 1, P: { p0: P0, t0: tv, dur: 1.1 }, T, n: 420, min: .95, sp: Rn * 3.4, k: .5, a: 2.4, c: [TRANG, V.mul(c, 1.2)] });
          // mảnh cuối cùng rơi xuống hồ
          if (x > 2.6 && y < .05) { const u = seg(x, 2.6, 6.6), q = V.mix(roi0, nuoc, Math.pow(u, 1.35)); q[0] += Math.sin(u * 7) * .9 * (1 - u); const s = ss(2.6, 3.6, x) * (.75 + .25 * Math.sin(T * 21) * Math.sin(T * 13)); hat(R, q, 1, [2.2, .95, .30], 1.15 * s, .10, 0, T, 1); hat(R, q, 1, [1.9, .60, .16], .40 * s, .22, 3, 0, 1); if (u > .6) den(R, 1, V.add(q, [0, .5, 0]), [2.2, .9, .3], 1.1 * s * ss(.6, 1, u)); }
          if (y > 0) { R.vong = [nuoc[0], nuoc[2], .3 + 3.4 * y, .95 * Math.exp(-y * 1.05)]; R.vongC = [1.5, .72, .28]; }
        }
      }
    };
  }

  /* ----- khung hình ----- */
  function khungHinh(dt) {
    const asp = W / H, R = coSo(asp);
    if (coMw) mwA = Math.min(1, mwA + dt * 1.1); R.mwA = mwA;
    if (phim) { const T = phim.T; R.T = T; saoUoc(R, phim.an(T) ? phim.w.id : null, 1); if (!phim.an(T)) { R.hat = R.hat.filter(h => !(Math.abs(h[0] - phim.D[0]) < 1e-6 && Math.abs(h[1] - phim.D[1]) < 1e-6)); } phim.ve(T, R); }
    else { if (lapse != null) { lapse += buoc; if (lapse > 9.6) { lapse = null; host.classList.remove("dang-tua"); } else tuaNhanh(R, lapse); } saoBang(R, dt); saoUoc(R, null, 1); }
    // thỉnh thoảng cá đớp bóng: vòng nước loang trên mặt hồ
    R.giot = []; for (let i = 0; i < 4; i++) { const ky = 6.5 + 2.7 * i, u = t / ky + i * .37, n = Math.floor(u), a = (hashI(n, 60 + i) * 2 - 1) * .62, d = 13.5 + 20 * hashI(n, 70 + i) * hashI(n, 80 + i); R.giot.push(Math.sin(a) * d, -Math.cos(a) * d, (u - n) * ky, .5 + .6 * hashI(n, 90 + i)); }
    if (phim) R.ex *= (1 - ss(phim.total - .5, phim.total - .04, phim.T));
    if (R.vu) { R.hat = R.hat.filter(h => h[3] > .5 || h[12] === 1 && 0); R.noi = []; }
    C0 = may.ve(R); return R;
  }
  function veTinh() { if (!W && !doCo()) return; if (reduce || !running) khungHinh(1); }
  function nhanSao() { // tên điều ước hiện khi rê hoặc chạm vào sao
    if (hover && C0 && !phim) { const it = hostWs.find(x => x.w.id === hover.id); if (it) { const [X, Y, Z] = it.d, m = C0.R, w = m[3] * X + m[7] * Y + m[11] * Z, x = (m[0] * X + m[4] * Y + m[8] * Z) / w, y = (m[1] * X + m[5] * Y + m[9] * Z) / w; tip.textContent = hover.noiDung.length > 60 ? hover.noiDung.slice(0, 58) + "…" : hover.noiDung; tip.style.left = clamp((x * .5 + .5) * W, 90, W - 90) + "px"; tip.style.top = Math.max(44, (.5 - y * .5) * H - 16) + "px"; tip.classList.add("show"); return; } }
    tip.classList.remove("show");
  }
  function vong(now) {
    raf = 0; if (!running) return; if (!trongKhung && !ov && cho.length) choiTiep(); if (!trongKhung && !ov) { nghi = true; return; }
    const yen = nhe && !phim && !keo && lapse == null && Math.abs(vYaw) < .02; if (yen && now - last < 23) { raf = requestAnimationFrame(vong); return; }
    const that = (now - last) / 1000, dt = clamp(that, 0, .05); last = now; t += dt; mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);
    if (!keo) { yawU += vYaw * dt; vYaw *= Math.exp(-dt * 3); if (Math.abs(yawU) > .62) { yawU = clamp(yawU, -.62, .62); vYaw = 0; } }
    if (!W && !doCo()) { raf = requestAnimationFrame(vong); return; }
    buoc = Math.min(that, .25); if (phim && phim.san) phim.T += buoc; khungHinh(dt); nhanSao();
    if (phim) theoPhim(); else if (cho.length) choiTiep();
    // máy yếu: tự hạ độ phân giải, máy khoẻ giữ nguyên
    if (that > .001 && that < 2) { if (that > (yen ? 1 / 24 : 1 / 34)) cham += that > 1 / 8 ? 9 : that > 1 / 16 ? 4 : that > 1 / 24 ? 2 : 1; else nhanh++; if (cham > 26) { cham = nhanh = 0; if (chat > .5) { chat = Math.max(.5, chat * .82); doCo(); } else may.bot(); } if (nhanh > 200) cham = nhanh = 0; }
    raf = requestAnimationFrame(vong);
  }

  /* ----- rạp chiếu: phủ toàn màn hình, có khung đen, phụ đề và nút bỏ qua ----- */
  function choiTiep() {
    if (phim || !cho.length || !running || document.hidden) return; const j = cho.shift(), w = j.w;
    if (reduce) { giu.delete(w.id); if (j.kind !== "rise") api.caption && api.caption(pick(j.kind === "fail" ? api.roi : j.kind === "tan" ? api.tan : api.thanh)); if (j.kind !== "rise") api.done && api.done(w, j.kind); veTinh(); return; }
    lapse = null; host.classList.remove("dang-tua"); hover = null; tip.classList.remove("show"); giu.add(w.id);
    const p = (j.kind === "rise" ? phimPhong : j.kind === "fail" ? phimRoi : j.kind === "tan" ? phimTan : phimThanh)(w); p.kind = j.kind; p.T = 0; p.D = huongSao(w); p.k = 0; p.capShown = ""; p.san = !p.truoc; if (p.truoc) p.truoc().then(() => { p.san = true; }); moRap(p); phim = p;
  }
  function moRap(p) {
    const r = host.getBoundingClientRect(); ov = document.createElement("div"); ov.className = "sky-cine"; ov.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px`;
    const top = document.createElement("i"), bot = document.createElement("i"), cap = document.createElement("div"), skip = document.createElement("button"); top.className = "bar top"; bot.className = "bar bot"; cap.className = "cine-cap"; cap.setAttribute("role", "status"); skip.type = "button"; skip.className = "cine-skip"; skip.textContent = "Bỏ qua";
    ov.append(cv, top, bot, cap, skip); document.body.append(ov); document.documentElement.classList.add("cine-open"); ov._ = { top, bot, cap }; yawU *= .0; vYaw = 0; mx = my = tmx = tmy = 0; doCo();
    skip.onclick = () => { if (AC) tatAm(.35); if (phim) phim.T = Math.max(phim.T, phim.total - .8); }; ov.key = e => { if (e.key === "Escape") skip.onclick(); }; document.addEventListener("keydown", ov.key); const o = ov; o.offsetWidth; o.classList.add("full"); skip.focus({ preventScroll: true });
  }
  function theoPhim() {
    const T = phim.T, { top, bot, cap } = ov._, r = ov.getBoundingClientRect(); cv.style.transform = `translate(${-r.left}px,${-r.top}px)`;
    const lb = Math.min(1, T / .8) * (1 - seg(T, phim.total - .8, phim.total)); top.style.transform = bot.style.transform = `scaleY(${lb})`;
    while (phim.k < phim.am.length && T >= phim.am[phim.k][0]) { if (T - phim.am[phim.k][0] < .4) sfx(phim.am[phim.k][1]); phim.k++; }
    const c = phim.cap(T); if (c !== phim.capShown) { phim.capShown = c; cap.classList.remove("show"); const o = cap; if (c) setTimeout(() => { if (o.isConnected) { o.innerHTML = c; o.classList.add("show"); } }, 160); }
    if (T >= phim.total) dongRap();
  }
  function dongRap() {
    const p = phim, o = ov; phim = null; giu.delete(p.w.id); document.removeEventListener("keydown", o.key); const r = host.getBoundingClientRect(); ov = null; host.prepend(cv); cv.style.transform = ""; doCo(); khungHinh(0);
    // khung phim mờ dần để lộ cảnh chính ở đúng chỗ cũ
    const s = document.createElement("div"); s.className = "cine-tat"; o.append(s); o.classList.add("out"); setTimeout(() => { o.remove(); if (!ov) document.documentElement.classList.remove("cine-open"); }, 620);
    if (p.kind !== "rise") api.done && api.done(p.w, p.kind); if (r.bottom < 0 || r.top > innerHeight) host.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  /* ----- chạm, rê, kéo để nhìn quanh ----- */
  const timSao = e => { if (!C0) return; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let b = null, bd = e.pointerType === "touch" ? 34 : 24; for (const { w, d } of hostWs) { const m = C0.R, q = m[3] * d[0] + m[7] * d[1] + m[11] * d[2]; if (q <= 0) continue; const x = ((m[0] * d[0] + m[4] * d[1] + m[8] * d[2]) / q * .5 + .5) * r.width, y = (.5 - (m[1] * d[0] + m[5] * d[1] + m[9] * d[2]) / q * .5) * r.height, k = Math.hypot(x - px, y - py); if (k < bd) { bd = k; b = w; } } hover = b; };
  cv.addEventListener("pointerdown", e => { if (ov) return; keo = { x: e.clientX, y0: yawU, l: e.clientX, t: performance.now() }; vYaw = 0; timSao(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", e => { if (ov) return; const r = cv.getBoundingClientRect(); if (keo) { const k = 2 * hf / r.width, n = performance.now(); yawU = clamp(keo.y0 - (e.clientX - keo.x) * k, -.62, .62); vYaw = clamp(-(e.clientX - keo.l) * k / Math.max(.008, (n - keo.t) / 1000), -1.6, 1.6); keo.l = e.clientX; keo.t = n; if (Math.abs(e.clientX - keo.x) > 8) hover = null; return; } if (e.pointerType === "touch") return; tmx = (e.clientX - r.left) / r.width - .5; tmy = (e.clientY - r.top) / r.height - .5; timSao(e); cv.style.cursor = hover ? "pointer" : "grab"; if (reduce) veTinh(); });
  const tha = () => { keo = null; }; cv.addEventListener("pointerup", tha); cv.addEventListener("pointercancel", () => { keo = null; vYaw = 0; }); cv.addEventListener("pointerleave", () => { if (!keo) { tmx = tmy = 0; hover = null; } });
  if ("IntersectionObserver" in window) new IntersectionObserver(es => { trongKhung = es[es.length - 1].isIntersecting; if (trongKhung && nghi && running) { nghi = false; last = performance.now(); raf = requestAnimationFrame(vong); } }).observe(host);
  const danhThuc = () => { if (running && nghi) { nghi = false; last = performance.now(); raf = requestAnimationFrame(vong); } };
  const co = id => phim && phim.w.id === id || cho.some(j => j.w.id === id);

  const ctrl = {
    start() { if (running) return; running = true; taiAm(); if (reduce) { doCo(); setTimeout(veTinh, 60); choLenh(); return; } last = performance.now(); raf = requestAnimationFrame(vong); },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; tip.classList.remove("show"); },
    sync() { if (reduce) veTinh(); },
    rise(id) { const w = api.wishes().find(x => x.id === id); if (!w || co(id)) return; giu.add(id); cho.push({ kind: "rise", w }); danhThuc(); choLenh(); if (phim || cho.length) { nghi && danhThuc(); if (!trongKhung && running && !ov && !reduce) choiTiep(), raf || (last = performance.now(), raf = requestAnimationFrame(vong)); } },
    succeed(w) { if (!co(w.id)) { cho.push({ kind: "good", w }); giu.add(w.id); taiHTinh(); } goi(); },
    fail(w) { if (!co(w.id)) { giu.add(w.id); cho.push({ kind: "fail", w }); } goi(); },
    shatter(w) { if (!co(w.id)) { giu.add(w.id); cho.push({ kind: "tan", w }); } goi(); },
    lapse() { if (phim || reduce) return false; lapse = 0; host.classList.add("dang-tua"); sfx("tua"); danhThuc(); return true; },
    get busy() { return !!phim; },
    // dành cho kiểm thử: vẽ đúng một khung ở giây T của một đoạn phim
    _xem(kind, w, T, tt) { ctrl.stop(); if (tt != null) t = tt; if (coMw) mwA = 1; if (kind === "nen") { phim = null; khungHinh(0); return C0; } if (kind === "tua") { phim = null; lapse = T; khungHinh(0); lapse = null; return; } const p = (kind === "rise" ? phimPhong : kind === "fail" ? phimRoi : kind === "tan" ? phimTan : phimThanh)(w); p.T = T; p.D = huongSao(w); giu.add(w.id); phim = p; khungHinh(0); phim = null; giu.delete(w.id); }, _sanSang: () => coMw && coNui, _hTinh: taiHTinh, get _chat() { return chat; }
  };
  const choLenh = () => { if (reduce) while (cho.length) choiTiep(); };
  const goi = () => { if (reduce) return choLenh(); if (!running || document.hidden) return; danhThuc(); if (!phim && !trongKhung) { choiTiep(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(vong); } } };
  document.addEventListener("visibilitychange", () => { if (document.hidden && running) { ctrl.stop(); ctrl._p = true; } else if (!document.hidden && ctrl._p) { ctrl._p = false; ctrl.start(); } });
  return ctrl;
}

/* ================= CỬA VÀO: dựng 3D, nếu máy không hỗ trợ thì dùng bản 2D ================= */
B.skyScene = (host, api) => {
  const cv = document.createElement("canvas"); cv.className = "sky3d"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Bầu trời sao 3D: dải Ngân Hà mọc sau dãy núi, soi xuống mặt hồ. Mỗi điều ước là một vì sao."); host.prepend(cv); host.classList.add("dang-tai");
  let may3 = null; const hang = []; const goi = (k, a) => { if (may3) return may3[k](...a); hang.push([k, a]); };
  const nhe = matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
  const xong = c => { may3 = c; host.classList.remove("dang-tai"); hang.splice(0).forEach(([k, a]) => c[k](...a)); };
  const du = () => { cv.remove(); host.classList.add("ban-2d"); taiJs("bau-troi-2d.js").then(() => xong(Object.assign(B.skyScene(host, api), { lapse: () => false }))).catch(() => host.classList.remove("dang-tai")); };
  const thu = document.createElement("canvas").getContext("webgl2");
  if (!thu) du(); else taiJs("bau-troi-sao.js").catch(() => {}).then(() => new Promise(r => setTimeout(r, 30))).then(async () => { let m = null; try { m = await MayVe(cv, nhe); } catch (e) { console.error(e); } if (!m) return du(); xong(dungCanh(host, api, cv, m, nhe)); cv.addEventListener("webglcontextlost", e => { e.preventDefault(); const c = may3; if (c) c.stop(); du(); }); });
  return { start: () => goi("start", []), stop: () => goi("stop", []), sync: () => goi("sync", []), rise: i => goi("rise", [i]), succeed: w => goi("succeed", [w]), fail: w => goi("fail", [w]), shatter: w => goi("shatter", [w]), lapse: () => may3 ? may3.lapse() : false, get busy() { return !!(may3 && may3.busy); }, get _() { return may3; } };
};
})();
