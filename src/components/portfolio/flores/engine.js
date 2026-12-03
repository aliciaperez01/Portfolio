/* Motor de las flores del portfolio (canvas 2D, sin dependencias).
   - Flower: flor viva del Hero, viento de letras y hojas, frase «everything is possible», tallo → micelio.
   - Lirio: lirio de los valles de «Sobre mí», integrado con el texto.
   Portado tal cual del prototipo aprobado (fase 2e y 2f). Solo se instancia en el navegador (useEffect).
   JavaScript a propósito (tipos en engine.d.ts): es código numérico de dibujo y así coincide línea a línea con el prototipo. */
import { readPaused, stableVH, widthOnly } from "./motion";

/* Prototipo «Flor viva» — Hero (flor + viento) y Sobre mí (lirio de los valles).
   Sin dependencias: canvas 2D. */
/* ---------- utilidades ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + Math.max(0, a).toFixed(3) + ')';
const TAU = Math.PI * 2;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- lirio v3 + vida: respiración de cada tépalo ---------- */
function makeLily(seed) {
  const R = rng(seed);
  const tilt = -0.62;
  const A = norm([0, Math.sin(-tilt), Math.cos(tilt)]);
  const X = [1, 0, 0];
  const Y = norm(cross(A, X));
  const petals = [];
  for (let k = 0; k < 6; k++) {
    const outer = k % 2 === 0;
    petals.push({
      theta: k * Math.PI / 3 + (R() - 0.5) * 0.16 + 0.12,
      L: (outer ? 1.0 : 0.93) * (0.95 + R() * 0.08),
      W: outer ? 0.27 : 0.34,
      curl: (outer ? 1.05 : 0.85) + R() * 0.2,
      twist: (R() - 0.5) * 0.35, ph: R() * 6.28, tint: R(),
      delay: outer ? k * 0.05 : 0.12 + k * 0.05,
      bF: 0.85 + R() * 0.5,                      // frecuencia propia de respiración
    });
  }
  const samples = [];
  petals.forEach((pt, pi) => {
    for (let i = 0; i < 1100; i++) {
      let u = Math.pow(R(), 0.8), v = R() * 2 - 1; const r = R(); let kind = 0;
      if (r < 0.2) { v = (v < 0 ? -1 : 1) * (0.94 + R() * 0.06); kind = 1; }
      else if (r < 0.29) { v = (R() - 0.5) * 0.06; kind = 2; }
      else if (r < 0.37) { const lane = [-0.62, -0.32, 0.32, 0.62][Math.floor(R() * 4)]; v = lane * (0.6 + 0.4 * u) + (R() - 0.5) * 0.03; kind = 5; }
      samples.push({ pi, u, v, kind, glyph: Math.floor(R() * 3), j: R() });
    }
  });
  const stamens = [];
  for (let k = 0; k < 7; k++) {
    const pist = k === 6;
    stamens.push({ theta: k * Math.PI / 3 + 0.4 + (R() - 0.5) * 0.3, phi: pist ? 0.12 : 0.34 + R() * 0.12, L: pist ? 0.82 : 0.7 + R() * 0.14, pist, ph: R() * 6.28 });
  }
  // tallo: curva desde la base de la flor hacia abajo y un poco hacia atrás
  /* SL: largo del tallo. Lo ajusta el motor para que el tallo llegue hasta el borde del Hero,
     donde lo continúa el micelio de la página (un solo tallo que se convierte en micelio). */
  let SL = 1;
  function stemPt(t) { return [Math.sin(t * 2.2) * 0.1 * t, -t * 2.05 * SL, -t * 0.5 + Math.sin(t * 3) * 0.05 * t]; }
  function stemDir(t) { const a = stemPt(Math.max(0, t - 0.01)), b = stemPt(Math.min(1, t + 0.01)); return norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); }
  const stemMarks = [], myc = [];
  let RS = R;
  function shapeStem() {
    RS = rng(101);                                                        // misma forma en cada ajuste
    stemMarks.length = 0; myc.length = 0;
    for (let i = 0; i < 700; i++) {
      const t = i < 90 ? RS() * 0.07 : Math.pow(RS(), 1.2) * 0.9;           // cáliz más denso en la unión; marcas casi hasta la raíz
      const ang = RS() * TAU, rad = (t < 0.07 ? 0.075 * (1 - t / 0.07) + 0.035 : 0.035 * (1 - 0.45 * t)) * (0.55 + 0.45 * RS());
      const c = stemPt(t), n = [Math.cos(ang), 0, Math.sin(ang)];
      stemMarks.push({ p: [c[0] + n[0] * rad, c[1], c[2] + n[2] * rad], n, dir: stemDir(t), kind: 8, u: t, j: RS(), glyph: RS() < 0.55 ? 2 : Math.floor(RS() * 2) });
    }
    // sin micelio dentro del Hero: el tallo entero baja hasta el borde y allí sigue como micelio de la página
    for (let i = 0; i < stemCore.length; i++) stemCore[i].p = stemPt(i / 60);
  }
  function setStem(L) { if (Math.abs(L - SL) < 0.015) return false; SL = L; shapeStem(); return true; }
  /* Rendimiento: la línea media de cada tépalo se integra una vez por fotograma en una rejilla
     (49 puntos) y cada marca la interpola; antes se integraba 14 pasos por marca (≈ 92.000 pasos).
     Las marcas reutilizan sus objetos: no se crea memoria nueva en cada fotograma. */
  const KG = 48, GC = new Float64Array((KG + 1) * 3), GD = new Float64Array((KG + 1) * 3);
  const entries = samples.map(s => ({ p: [0, 0, 0], n: [0, 0, 0], dir: [0, 0, 0], kind: s.kind, glyph: s.glyph, u: s.u, j: s.j, tint: petals[s.pi].tint }));
  const byPetal = petals.map((_, pi) => samples.map((s, i) => i).filter(i => samples[i].pi === pi));
  const stamenPool = stamens.map(() => ({ fil: Array.from({ length: 27 }, () => ({ p: [0, 0, 0], n: A, kind: 3, u: 0, j: 0.5 })), tip: { p: [0, 0, 0], n: A, dir: [0, 0, 0], kind: 4, u: 1, j: 0 } }));
  const stemCore = Array.from({ length: 61 }, (_, i) => ({ p: stemPt(i / 60), n: [1, 0, 0], kind: 6, u: i / 60, j: 0.5 }));
  shapeStem();
  const out = [];
  function build(open, t, fl, tf) {
    fl = fl || 0; tf = tf || 0;
    out.length = 0;
    const Ax = A[0], Ay = A[1], Az = A[2];
    for (let pi = 0; pi < 6; pi++) {
      const pt = petals[pi];
      const o = ease((open - pt.delay) / (1 - pt.delay * 1.2));
      // vida: cada tépalo respira a su ritmo (se abre y se cierra unos grados y se ensancha un poco)
      const br = Math.sin(t * pt.bF * 1.15 + pt.ph), br2 = Math.sin(t * pt.bF * 0.8 + pt.ph * 1.7);
      // ondeo al paso de la corriente
      const flapA = fl * 0.05 * Math.sin(tf * (2.2 + pt.bF * 0.8) + pt.ph);
      const phiB = lerp(0.1, 0.98, o) + 0.055 * br * o;
      const curl = lerp(0.04, pt.curl, o) + 0.06 * br2 * o;
      const wScale = lerp(0.55, 1, o) * (1 + 0.035 * br2);
      const theta = pt.theta + 0.025 * Math.sin(t * 0.7 + pt.ph);
      const ct = Math.cos(theta), st = Math.sin(theta);
      const rx = X[0] * ct + Y[0] * st, ry = X[1] * ct + Y[1] * st, rz = X[2] * ct + Y[2] * st;
      const tx = -X[0] * st + Y[0] * ct, ty = -X[1] * st + Y[1] * ct, tz = -X[2] * st + Y[2] * ct;
      // rejilla de la línea media (misma integración que antes, en 49 puntos)
      for (let k = 0; k <= KG; k++) {
        const u = k / KG, phi0 = phiB + flapA * (0.4 + u);
        let cx = 0, cy = 0, cz = 0, dx = Ax, dy = Ay, dz = Az; const step = pt.L * u / 14;
        for (let s2 = 0; s2 < 14; s2++) {
          const uu = (s2 + 0.5) / 14 * u, ph = phi0 + curl * Math.pow(uu, 1.7), cph = Math.cos(ph), sph = Math.sin(ph);
          dx = Ax * cph + rx * sph; dy = Ay * cph + ry * sph; dz = Az * cph + rz * sph;
          cx += dx * step; cy += dy * step; cz += dz * step;
        }
        GC[k * 3] = cx; GC[k * 3 + 1] = cy; GC[k * 3 + 2] = cz; GD[k * 3] = dx; GD[k * 3 + 1] = dy; GD[k * 3 + 2] = dz;
      }
      const idx = byPetal[pi];
      for (let m = 0; m < idx.length; m++) {
        const i = idx[m], sm = samples[i], q = entries[i], u = sm.u, v = sm.v;
        const f = u * KG, k0 = Math.min(KG - 1, f | 0), fr = f - k0, a3 = k0 * 3, b3 = a3 + 3;
        const cx = GC[a3] + (GC[b3] - GC[a3]) * fr, cy = GC[a3 + 1] + (GC[b3 + 1] - GC[a3 + 1]) * fr, cz = GC[a3 + 2] + (GC[b3 + 2] - GC[a3 + 2]) * fr;
        let dx = GD[a3] + (GD[b3] - GD[a3]) * fr, dy = GD[a3 + 1] + (GD[b3 + 1] - GD[a3 + 1]) * fr, dz = GD[a3 + 2] + (GD[b3 + 2] - GD[a3 + 2]) * fr;
        let l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        const edgeN = 1 + 0.07 * Math.sin(u * 23 + pt.ph) + 0.035 * Math.sin(u * 61 + pt.ph * 2) * (v > 0 ? 1 : -0.8);
        const w = pt.W * wScale * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * (1 - 0.25 * u) * edgeN;
        let twx = tx + dx * pt.twist * u, twy = ty + dy * pt.twist * u, twz = tz + dz * pt.twist * u;
        l = Math.hypot(twx, twy, twz) || 1; twx /= l; twy /= l; twz /= l;
        let nx = dy * twz - dz * twy, ny = dz * twx - dx * twz, nz = dx * twy - dy * twx;
        l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        // ondas que recorren la superficie (el aire)
        const wave = 0.018 * Math.sin(u * 17 + v * 3 + pt.ph - t * 1.6) * u + 0.03 * v * v * Math.sin(u * 9 + pt.ph - t * 1.1) * o
          + fl * 0.025 * Math.sin(u * 11 + v * 2 + pt.ph - tf * 3.2) * u;
        const trough = -0.22 * pt.W * (1 - v * v) * Math.sin(Math.PI * u) + wave, vw2 = v * w;
        q.p[0] = cx + twx * vw2 + nx * trough + Ax * 0.02; q.p[1] = cy + twy * vw2 + ny * trough + Ay * 0.02; q.p[2] = cz + twz * vw2 + nz * trough + Az * 0.02;
        q.n[0] = nx; q.n[1] = ny; q.n[2] = nz; q.dir[0] = dx; q.dir[1] = dy; q.dir[2] = dz;
      }
    }
    for (let i = 0; i < entries.length; i++) out.push(entries[i]);
    const so = ease((open - 0.45) / 0.55);
    if (so > 0) stamens.forEach((st, si) => {
      const pool = stamenPool[si];
      const th = st.theta + 0.04 * Math.sin(t * 1.3 + st.ph) + fl * 0.06 * Math.sin(tf * 2.6 + st.ph);
      const ct = Math.cos(th), sn = Math.sin(th);
      const rx = X[0] * ct + Y[0] * sn, ry = X[1] * ct + Y[1] * sn, rz = X[2] * ct + Y[2] * sn;
      const phi = st.phi * (1 + 0.08 * Math.sin(t * 1.1 + st.ph));
      for (let i = 0; i <= 26; i++) {
        const u = i / 26 * so, ph = phi * u * 1.4, k1 = st.L * u, k2 = Math.sin(ph) * st.L * u * 0.9, q = pool.fil[i];
        q.p[0] = Ax * k1 + rx * k2; q.p[1] = Ay * k1 + ry * k2; q.p[2] = Az * k1 + rz * k2; q.u = u; out.push(q);
      }
      if (so > 0.6) {
        const k1 = st.L * so, k2 = Math.sin(phi * so * 1.4) * st.L * so * 0.9, q = pool.tip;
        q.p[0] = Ax * k1 + rx * k2; q.p[1] = Ay * k1 + ry * k2; q.p[2] = Az * k1 + rz * k2;
        const d = norm([Ax * 0.4 + rx, Ay * 0.4 + ry, Az * 0.4 + rz]); q.dir[0] = d[0]; q.dir[1] = d[1]; q.dir[2] = d[2];
        q.kind = st.pist ? 7 : 4; q.j = (so - 0.6) / 0.4; out.push(q);
      }
    });
    // tallo: nace en la base de los tépalos (sin hueco); arriba es de la misma materia que la flor
    for (let i = 0; i < stemCore.length; i++) out.push(stemCore[i]);
    for (let i = 0; i < stemMarks.length; i++) out.push(stemMarks[i]);
    return out;
  }
  return { build, myc, setStem, get stemLen() { return SL; } };
}

const THEMES = {
  light: { lit: [47, 90, 59], shadow: [30, 42, 34], glow: [150, 160, 70], tip: [68, 110, 130], body: [214, 219, 140], bodyA: 0.16, rim: [140, 132, 80], anther: [156, 68, 34], filament: [74, 90, 69] },
  dark:  { lit: [240, 236, 214], shadow: [140, 132, 80], glow: [214, 219, 140], tip: [140, 150, 200], body: [237, 232, 210], bodyA: 0.10, rim: [255, 250, 225], anther: [229, 138, 92], filament: [200, 204, 160] },
};

/* Sombreado v3 + trama viva: las marcas cambian de tipo y de intensidad con el tiempo (ref. 1)
   Rendimiento: salida en búferes planos reutilizados (sin crear arrays por marca) y caja que
   delimita la flor para desenfocar solo esa zona. */
const MK = 9, BD = 7;   // campos por marca: x, y, ang, tamaño, glifo, r, g, b, a · por cuerpo: x, y, radio, r, g, b, a
function makeBuf(n, k) { return { d: new Float32Array(n * k), n: 0, k }; }
const SH = {
  layers: [makeBuf(9000, MK), makeBuf(9000, MK), makeBuf(9000, MK)],
  body: [makeBuf(3500, BD), makeBuf(3500, BD), makeBuf(3500, BD)],
  stamens: [], anthers: [], stem: [], myc: [], bb: [0, 0, 0, 0],
};
function shadeFlower(cache, o) {
  const T = o.dark ? THEMES.dark : THEMES.light;
  const cyw = Math.cos(o.yaw), syw = Math.sin(o.yaw), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch);
  // la luz también se mueve un poco, como entre hojas
  const Ld = norm([-0.5 + 0.12 * Math.sin(o.t * 0.45), 0.7, 0.6 + 0.1 * Math.cos(o.t * 0.38)]);
  const Lx = Ld[0], Ly = Ld[1], Lz = Ld[2];
  const res = SH; res.theme = T;
  for (const L of res.layers) L.n = 0; for (const B of res.body) B.n = 0;
  res.stamens.length = 0; res.anthers.length = 0; res.stem.length = 0;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const t = o.t, fade = o.fade, P = o.projectTo;
  const pushMark = (L, x, y, ang, size, gl, r, g, b, a) => { const d = L.d, i = L.n * MK; if (i + MK > d.length) return;
    d[i] = x; d[i + 1] = y; d[i + 2] = ang; d[i + 3] = size; d[i + 4] = gl; d[i + 5] = r; d[i + 6] = g; d[i + 7] = b; d[i + 8] = a; L.n++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  const pushBody = (B, x, y, rad, r, g, b, a) => { const d = B.d, i = B.n * BD; if (i + BD > d.length) return;
    d[i] = x; d[i + 1] = y; d[i + 2] = rad; d[i + 3] = r; d[i + 4] = g; d[i + 5] = b; d[i + 6] = a; B.n++; };
  const Ts = T.shadow, Tl = T.lit, Tg = T.glow, Tt = T.tip, Tr = T.rim, Tb = T.body;
  for (let qi = 0; qi < cache.length; qi++) {
    const q = cache[qi], qp = q.p;
    // giro (guiñada y cabeceo) en línea, sin arrays intermedios
    const xa = qp[0] * cyw + qp[2] * syw, za = -qp[0] * syw + qp[2] * cyw;
    const px = xa, py = qp[1] * cp - za * sp, pz = qp[1] * sp + za * cp;
    const pr = P(px, py, pz), sx = pr[0], sy = pr[1], ss = pr[2];
    const kind = q.kind;
    if (kind === 3) { res.stamens.push(sx, sy); continue; }
    let ang = 0;
    if (q.dir) {
      const qd = q.dir, xd = qd[0] * cyw + qd[2] * syw, zd = -qd[0] * syw + qd[2] * cyw;
      const dxr = xd, dyr = qd[1] * cp - zd * sp, dzr = qd[1] * sp + zd * cp;
      const p2 = P(px + dxr * 0.05, py + dyr * 0.05, pz + dzr * 0.05);
      ang = Math.atan2(p2[1] - sy, p2[0] - sx);
    }
    if (kind === 4 || kind === 7) { res.anthers.push([sx, sy, ss, ang, kind === 7 ? 0.6 : 1, q.j]); continue; }
    if (kind === 6) { res.stem.push(sx, sy, q.u); continue; }
    const qn = q.n, xn = qn[0] * cyw + qn[2] * syw, zn = -qn[0] * syw + qn[2] * cyw;
    const nx = xn, ny = qn[1] * cp - zn * sp, nz = qn[1] * sp + zn * cp;
    const lam = nx * Lx + ny * Ly + nz * Lz;
    if (kind === 8) {
      const lit8 = 0.2 + 0.8 * Math.abs(lam) * (lam < 0 ? 0.7 : 1);
      const gk = Math.exp(-q.u * 14) * 0.5;                                    // la luz del corazón baja por el cáliz
      let r = Ts[0] + (Tl[0] - Ts[0]) * lit8, g = Ts[1] + (Tl[1] - Ts[1]) * lit8, b = Ts[2] + (Tl[2] - Ts[2]) * lit8;
      r += (Tg[0] - r) * gk; g += (Tg[1] - g) * gk; b += (Tg[2] - b) * gk;
      const fadeOut = 1 - 0.55 * smooth(0.12, 0.5, q.u) - 0.45 * smooth(0.7, 0.92, q.u);   // se aclara a lo largo del tallo y se deshace en la raíz
      const a8 = (0.35 + 0.6 * lit8) * (0.45 + 0.55 * q.j) * fadeOut * (0.85 + 0.15 * Math.sin(t * 2.4 + q.j * 47)) * fade
        * (o.cutY ? 1 - smooth(o.cutY - o.cutSpan, o.cutY, sy) : 1);   // las marcas del tallo se apagan donde acaba el tallo visible
      if (a8 <= 0.01) continue;
      const gl8 = q.glyph === 2 ? 2 : (q.glyph + Math.floor(t * 0.9 + q.j * 13)) % 2;
      pushMark(res.layers[1], sx, sy, ang, ss * (0.6 + 0.5 * q.j), gl8, r, g, b, a8);
      if (q.j < 0.25 && q.u < 0.4) pushBody(res.body[1], sx, sy, 4.5 * ss, Tb[0] + (r - Tb[0]) * 0.3, Tb[1] + (g - Tb[1]) * 0.3, Tb[2] + (b - Tb[2]) * 0.3, T.bodyA * fadeOut * fade);
      continue;
    }
    const lit = 0.16 + 0.84 * Math.pow(Math.abs(lam), 1.25) * (lam < 0 ? 0.72 : 1);
    const rim = Math.pow(1 - Math.abs(nz), 3);
    const glow = Math.exp(-q.u * 3.4);
    const layer = pz < -0.22 ? 0 : (pz > 0.32 ? 2 : 1);
    const ao = 1 - 0.42 * Math.exp(-q.u * 3.5) * (layer === 0 ? 1 : 0.5);
    const la = lit * ao, gk = glow * 0.55, tk = Math.pow(q.u, 3) * (0.25 + 0.2 * (q.tint || 0)), rk = rim * 0.5;
    let r = Ts[0] + (Tl[0] - Ts[0]) * la, g = Ts[1] + (Tl[1] - Ts[1]) * la, b = Ts[2] + (Tl[2] - Ts[2]) * la;
    r += (Tg[0] - r) * gk; g += (Tg[1] - g) * gk; b += (Tg[2] - b) * gk;
    r += (Tt[0] - r) * tk; g += (Tt[1] - g) * tk; b += (Tt[2] - b) * tk;
    r += (Tr[0] - r) * rk; g += (Tr[1] - g) * rk; b += (Tr[2] - b) * rk;
    const veins = kind === 2 || kind === 5;
    let a = (0.3 + 0.7 * lit) * (0.5 + 0.5 * q.j) + glow * 0.35 + rim * 0.25;
    if (veins) a *= 1.15;
    if (kind === 1) a *= 1.1;
    if (layer === 0) a *= 0.8;
    // centelleo: cada marca late con su propia fase
    a *= 0.8 + 0.2 * Math.sin(t * 2.4 + q.j * 47);
    a = Math.min(1, a) * fade;
    const size = ss * (0.75 + 0.65 * q.j) * (veins ? 1.25 : 1) * (kind === 1 ? 0.8 : 1);
    // la trama "hierve": en la superficie, cruz → punto → guion, cada marca a su ritmo
    const glyph = veins ? 2 : (kind === 0 ? (q.glyph + Math.floor(t * 0.9 + q.j * 13)) % 3 : q.glyph);
    pushMark(res.layers[layer], sx, sy, ang, size, glyph, r, g, b, a);
    if (q.j < 0.34) pushBody(res.body[layer], sx, sy, 7.5 * ss * (0.7 + q.u * 0.6), Tb[0] + (r - Tb[0]) * 0.3, Tb[1] + (g - Tb[1]) * 0.3, Tb[2] + (b - Tb[2]) * 0.3, T.bodyA * fade * (0.6 + glow));
  }
  const m = 40; res.bb[0] = x0 - m; res.bb[1] = y0 - m; res.bb[2] = x1 + m; res.bb[3] = y1 + m;
  if (o.myc) {
    res.myc.length = 0;
    for (const f of o.myc) {
      const pts = f._p || (f._p = new Float32Array(f.pts.length * 2));
      for (let i = 0; i < f.pts.length; i++) {
        const v = f.pts[i], xa = v[0] * cyw + v[2] * syw, za = -v[0] * syw + v[2] * cyw;
        const pr = P(xa, v[1] * cp - za * sp, v[1] * sp + za * cp); pts[i * 2] = pr[0]; pts[i * 2 + 1] = pr[1];
      }
      res.myc.push(f);
    }
  }
  return res;
}

/* Caché de colores: el mismo color+opacidad (cuantizado a 1/64) reutiliza su cadena rgba(). */
const COLS = new Map();
function colorStr(r, g, b, a) {
  const R5 = (r < 0 ? 0 : r > 255 ? 255 : r) >> 2, G5 = (g < 0 ? 0 : g > 255 ? 255 : g) >> 2, B5 = (b < 0 ? 0 : b > 255 ? 255 : b) >> 2;
  const A6 = Math.round((a < 0 ? 0 : a > 1 ? 1 : a) * 127);
  const key = ((R5 * 64 + G5) * 64 + B5) * 128 + A6;
  let s = COLS.get(key);
  if (!s) { s = 'rgba(' + (R5 * 4 + 2) + ',' + (G5 * 4 + 2) + ',' + (B5 * 4 + 2) + ',' + (A6 / 127).toFixed(3) + ')'; if (COLS.size > 60000) COLS.clear(); COLS.set(key, s); }
  return s;
}

/* ---------- motor ---------- */
const DEPTH = 4.2;
const IDLE_SWAY = 0.4, IDLE_PETAL = 0.6;   // ritmo sin ratón encima (1 = ritmo con ratón encima)
const STREAM_DUR = 6;
const PHRASE = 'everything is possible';                     // segundos que tarda la corriente en cruzar
export class Flower {
  constructor(hero, back, front, anchor, avoid) {
    this.hero = hero; this.anchor = anchor; this.avoid = avoid || [];
    this.cv = back; this.ctx = back.getContext('2d'); this.fcv = front; this.fctx = front.getContext('2d');
    this.off = document.createElement('canvas'); this.offc = this.off.getContext('2d'); this.hasFilter = 'filter' in this.offc;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.paused = readPaused();
    this.dark = document.documentElement.classList.contains('dark'); this.lily = makeLily(7);
    // relojes: ts = balanceo y luz, tp = pétalos y trama, tr = tiempo real (corriente y ondeo)
    this.ts = 0; this.tp = 0; this.tr = 0;
    this.spd = 0; this.hover = false;
    this.mx = 0; this.my = 0; this.yaw = 0.38; this.pitch = 0.12; this.roll = 0;
    this.stream = null; this.gustT0 = -99; this.fl = 0; this.mycT0 = this.paused ? -99 : null;
    this.makeParticles();
    if (this.paused) { this.open = 1; this.target = 1; }
    else { this.open = 0.02; this.target = 0.02; this.introAt = 0.35; }   // capullo: la corriente lo abrirá
    this.visible = true; this.raf = 0; this.last = performance.now();
    // red de seguridad: si un equipo no llega, se baja un poco la resolución del lienzo (nunca por debajo de 1,25 en pantallas retina)
    this.dprCap = 2; this.ema = 8; this.slow = 0; this.geoDirty = true;
    this.loop = this.loop.bind(this);
    this.onMove = (e) => { this.mx = (e.clientX / innerWidth) * 2 - 1; this.my = (e.clientY / innerHeight) * 2 - 1; };
    this.onResize = () => { this.geoDirty = true; this.redraw(); };
    this.onVis = () => this.sync();
    this.scrollAt = -1e9; this.tick = 0;
    /* Medidas del Hero, del ancla y del texto: relativas al Hero, así que no cambian al hacer scroll.
       Se leen una vez y solo se vuelven a medir si cambia el tamaño (antes, varias lecturas por fotograma). */
    this.geoDirty = true;
    this.ro = new ResizeObserver(this.onResize); this.ro.observe(hero);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(this.onResize);
    // equipos modestos: 30 fps siempre y resolución algo menor; en el resto, 30 fps solo en reposo
    this.lowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    if (this.lowEnd) this.dprCap = 1.5;
    this.onScroll = () => { this.scrollAt = performance.now(); };
    addEventListener('scroll', this.onScroll, { passive: true });
    addEventListener('pointermove', this.onMove, { passive: true });
    this.onWinResize = widthOnly(this.onResize); addEventListener('resize', this.onWinResize);
    document.addEventListener('visibilitychange', this.onVis);
    this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; this.sync(); });
    this.io.observe(hero);
    this.cache = this.lily.build(this.open, 0);
    this.sync(); this.redraw();
  }
  makeParticles() {
    // corriente según el dibujo de referencia: pocas líneas finas y curvas (algunas acaban en espiral) y hojitas que giran
    const R = rng(23);
    this.lines = [];
    for (let i = 0; i < 7; i++) {
      this.lines.push({ l: lerp(-1, 1, i / 6) + (R() - 0.5) * 0.25, curl: i % 3 !== 0 && R() < 0.75, end: R(),
        delay: R() * 0.9, amp: 0.5 + R() * 0.8, ph: R() * TAU, serif: R() < 0.5, fs: 9 + R() * 3, gap: 1.05 + R() * 0.5, a: 0.3 + R() * 0.2, seed: Math.floor(R() * 997) });
    }
    // el hilo central (sin espiral) lleva la frase entre sus caracteres
    Object.assign(this.lines[3], { curl: false, phrase: true, serif: true, fs: 11, gap: 1.1, a: 0.5 });
    this.leaves = [];
    for (let i = 0; i < 13; i++) {
      this.leaves.push({ line: Math.floor(R() * 7), lag: 0.02 + R() * 0.95, off: (R() - 0.5) * 90, fall: 0.0003 + R() * 0.0014, dy: (R() - 0.5) * 0.7, spread: 0.6 + R() * 1.6, size: 6 + R() * 8,
        spin: (R() - 0.5) * 1.2, flip: 0.5 + R() * 1.1, ph: R() * TAU, front: R() < 0.3, hatch: 2 + Math.floor(R() * 3),
        a: 0.32 + R() * 0.22, curve: (R() - 0.5) * 0.5 });
    }
  }
  buildLine(L, vw, ax, ay, U, g) {
    const pts = [], x0 = -0.06 * vw;
    const xEnd = g ? vw * 1.1 : L.curl ? ax + U * (0.15 + L.end * 1.1) : vw * (0.6 + 0.45 * L.end);
    const N = 90;
    for (let k = 0; k <= N; k++) {
      const x = lerp(x0, xEnd, k / N), xn = x / vw;
      const band = U * (0.22 + 0.5 * Math.min(1, Math.abs(x - ax) / (vw * 0.35)));     // las líneas convergen hacia la flor
      const yc = ay - U * 0.6 + U * 0.45 * Math.sin(xn * 5.2 + 2.2) - (xn - 0.25) * U * 0.35;
      let y = yc + L.l * band + L.amp * U * 0.12 * Math.sin(xn * 9 + L.ph);
      if (g) {
        // el hilo de la frase sube hacia su altura y ondula como el resto del viento (la onda avanza despacio)
        const k2 = smooth(ax + U * 0.6, g.ex0 - 40, x);
        y += (g.ey - y) * k2;
        y += k2 * (9 * Math.sin(x * TAU / 250 - this.tr * 0.9 + 0.8) + 4 * Math.sin(x * TAU / 97 - this.tr * 1.4 + 2.1));
      }
      pts.push([x, y]);
    }
    if (L.curl) {
      const E = pts[pts.length - 1], R0 = U * (0.16 + 0.16 * L.end), cxs = E[0], cys = E[1] - R0, turns = 1.55 * Math.PI;
      for (let k = 1; k <= 40; k++) {
        const f = k / 40, th = Math.PI / 2 - f * turns, r = R0 * (1 - 0.62 * f);
        pts.push([cxs + r * Math.cos(th), cys + r * Math.sin(th)]);
      }
    }
    const straight = N;
    const cum = [0];
    for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    return { pts, cum, len: cum[cum.length - 1], base: cum[straight] };
  }
  pointAt(P, s) {
    const { pts, cum, len } = P;
    if (s >= len) { const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), d = s - len;
      return [b[0] + Math.cos(ang) * d, b[1] + Math.sin(ang) * d + d * d * 0.0006, ang]; }
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    const f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1), a = pts[lo], b = pts[hi];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  running() { return !this.dead && !this.paused && this.visible && !document.hidden; }
  sync() { if (this.running() && !this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  destroy() {
    this.dead = true; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
    removeEventListener('pointermove', this.onMove); removeEventListener('resize', this.onWinResize); removeEventListener('scroll', this.onScroll);
    document.removeEventListener('visibilitychange', this.onVis); this.io.disconnect(); this.ro.disconnect();
  }
  geo() {
    if (!this.geoDirty && this._geo) return this._geo;
    this.geoDirty = false; this.fixLeft = 4;   // nuevo tamaño: se permite volver a ajustar el largo del tallo (unos pocos pasos)
    const hr = this.hero.getBoundingClientRect(), fa = this.anchor.getBoundingClientRect();
    const rel = (r, mx, my) => [r.left - hr.left - mx, r.top - hr.top - my, r.right - hr.left + mx, r.bottom - hr.top + my];
    const ph = this.phraseAt ? this.phraseAt.getBoundingClientRect() : null;
    // base del apellido: lo que la flor dibuje por encima de esta línea queda detrás del nombre
    const nm = this.hero.querySelector('.fv-name'), nr = nm ? nm.getBoundingClientRect() : null;
    // tamaño de la flor en píxeles (el mismo en escritorio, tablet y móvil: la textura de las marcas no se aprieta)
    const cs = getComputedStyle(this.anchor), size = parseFloat(cs.getPropertyValue('--flower-size')) || 210;
    // escala del modelo entero (posiciones, tamaño de cada marca, grosores y desenfoques): misma textura, más pequeña
    const scale = parseFloat(cs.getPropertyValue('--flower-scale')) || 1;
    return (this._geo = {
      size, scale, cut: nr ? nr.bottom - hr.top - nr.height * 0.06 : 0,
      vw: hr.width, vh: hr.height, ax: fa.left - hr.left + fa.width / 2, ay: fa.top - hr.top + fa.height / 2,
      K: this.avoid.map(el => rel(el.getBoundingClientRect(), 22, 18)),
      // lo que se ve del texto (frase y botones), sin el hueco de la caja: el micelio retrocede solo ahí
      KT: this.avoid.flatMap(el => [...el.querySelectorAll("p, a, button, li")]).map(el => rel(el.getBoundingClientRect(), 10, 8)),
      ph: ph ? { x: ph.left - hr.left, y: ph.top - hr.top, h: ph.height } : null,
    });
  }
  // en móvil el viento cruza antes (4 s en vez de 6): la pantalla es estrecha y la apertura no se hace esperar
  launchStream() { this.stream = { t0: this.tr, fired: false, dur: this.hero.clientWidth <= 760 ? 4 : STREAM_DUR }; }
  setHover(h) { this.hover = h; }
  setPaused(p) {
    this.paused = p;
    if (p) {
      // al pausar en mitad de la entrada, la flor queda abierta y quieta
      if (this.stream || this.introAt !== undefined) { this.target = 1; this.stream = null; this.introAt = undefined; }
      if (this.mycT0 === null) this.mycT0 = -99;
      this.open = this.target; this.fl = 0;
    }
    this.sync(); this.redraw();
  }
  toggleOpen() {
    const opening = this.target < 0.5;
    if (!opening) { this.target = 0.04; this.stream = null; }
    else if (this.running()) this.launchStream();           // la corriente vuelve a abrirla
    else this.target = 1;
    if (!this.running()) { this.open = this.target; this.redraw(); }
    return opening;
  }
  setDark(d) { this.dark = d; this.redraw(); }
  redraw() { this.cache = this.lily.build(this.open, this.tp, this.fl, this.tr); try { this.draw(); } catch (e) {} }
  loop(now) {
    this.raf = 0;
    if (!this.running()) return;
    /* Fluidez del scroll: el lienzo se desplaza con la página, así que mientras se hace scroll
       la flor se queda quieta (sin redibujar) y sigue al parar, sin saltos: el reloj se detiene con ella. */
    /* salvo mientras se abre: en móvil hay eventos de scroll casi siempre (barra del navegador, inercia, restauración
       del scroll al cargar) y el viento de la apertura se quedaba parado a trozos */
    const opening = this.stream || this.introAt !== undefined || Math.abs(this.target - this.open) > 0.005;
    if (!opening && now - this.scrollAt < 180) { this.last = now; this.raf = requestAnimationFrame(this.loop); return; }
    /* En reposo (sin ratón encima, sin viento ni ondeo y sin abrirse o cerrarse) el balanceo es muy lento:
       basta con 30 fps. Con interacción vuelve a 60. En equipos modestos, 30 fps siempre. */
    const calm = this.lowEnd || (!this.hover && this.spd < 0.02 && !this.stream && this.fl === 0 && Math.abs(this.target - this.open) < 0.005);
    if (calm && (++this.tick & 1)) { this.raf = requestAnimationFrame(this.loop); return; }
    /* tope de 0,1 s por fotograma (antes 0,05): en móviles que dibujan a menos de 20 fps el reloj de la animación
       se quedaba atrás del real y el viento de la apertura iba a cámara lenta */
    const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    this.tr += dt;
    if (this.introAt !== undefined && this.tr >= this.introAt) { this.introAt = undefined; this.launchStream(); }
    // ritmo: lento sin ratón encima, el de antes con él
    this.spd += ((this.hover ? 1 : 0) - this.spd) * Math.min(1, dt * 1.4);
    this.ts += dt * lerp(IDLE_SWAY, 1, this.spd);
    this.tp += dt * lerp(IDLE_PETAL, 1, this.spd);
    // ondeo tras el paso de la corriente
    const ge = this.tr - this.gustT0;
    this.fl = smooth(0, 1.2, ge) * Math.exp(-Math.max(0, ge - 1.2) / 3.2);
    if (this.fl < 0.002) this.fl = 0;
    this.open += (this.target - this.open) * Math.min(1, dt * (this.target > this.open ? 0.7 : 1.8));
    const t = this.ts, tr = this.tr, fl = this.fl;
    const swayYaw = 0.11 * Math.sin(t * TAU / 5.4) + 0.035 * Math.sin(t * TAU / 2.3 + 1.2) + fl * 0.06 * Math.sin(tr * 1.5);
    const swayPitch = 0.05 * Math.sin(t * TAU / 7.1 + 0.8) + fl * 0.025 * Math.sin(tr * 1.9 + 1);
    this.yaw += (0.38 + this.mx * 0.14 + swayYaw - this.yaw) * Math.min(1, dt * 2.2);
    this.pitch += (0.12 + this.my * 0.08 + swayPitch - this.pitch) * Math.min(1, dt * 2.2);
    // la corriente empuja hacia la derecha: el balanceo arranca inclinado y vuelve oscilando
    this.roll = 0.04 * Math.sin(t * TAU / 5.4 + 0.7) + 0.012 * Math.sin(t * TAU / 1.9)
      - fl * (0.035 * Math.cos(tr * 1.6) + 0.025);
    const f0 = performance.now();
    this.cache = this.lily.build(this.open, this.tp, fl, tr);
    try { this.draw(); } catch (e) {}
    this.ema += (performance.now() - f0 - this.ema) * 0.05;
    if (this.ema > 14) { if (++this.slow > 90 && this.dprCap > 1.25 && (devicePixelRatio || 1) > 1.25) { this.dprCap = Math.max(1.25, Math.min(this.dprCap, devicePixelRatio) - 0.25); this.slow = 0; this.ema = 8; } }
    else this.slow = 0;
    this.raf = requestAnimationFrame(this.loop);
  }
  size(cv, w, h, dpr) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } }
  drawStream(ctx, F, vw, vh, ax, ay, U, T, G) {
    const st = this.stream; if (!st) return;
    const tr = this.tr, e = tr - st.t0, tail = vw * 0.42;
    const D = st.dur || STREAM_DUR, speed = (vw * 1.25 + tail) / D;
    if (!st.fired && -0.06 * vw + (e - 0.15) * speed >= ax - U * 0.4) { st.fired = true; this.target = 1; this.gustT0 = tr; if (this.mycT0 === null) this.mycT0 = tr; }
    if (e > D + 1.2) { this.stream = null; return; }
    const env = smooth(0, 0.4, e) * (1 - smooth(D - 0.2, D + 1.2, e));
    const K = G.K;
    const keep = (x, y) => { let f = 1; for (const k of K) { const d = Math.hypot(Math.max(k[0] - x, 0, x - k[2]), Math.max(k[1] - y, 0, y - k[3])); if (d < 46) f = Math.min(f, d / 46); } return f; };
    const col = this.dark ? T.lit : T.shadow, leafCol = this.dark ? T.lit : T.lit;
    let g = null;
    if (G.ph) { const r = G.ph; g = { ex0: r.x, ey: r.y - Math.max(70, r.h * 6) }; /* «Desarrollo web» solo como referencia: la frase pasa bastante más arriba */ if (g.ex0 < ax + U || g.ey < 0) g = null; }
    const paths = this.lines.map(L => this.buildLine(L, vw, ax, ay, U, L.phrase ? g : null));
    // líneas: letras y símbolos en fila que siguen la curva del viento (pizarra / iris: no se confunden con la flor)
    const windCol = this.dark ? [140, 150, 200] : [68, 110, 130];
    const LETTERS = 'aeiosnrlvtuwmcf', SYMBOLS = '~∘·°’,()∿⌒/˜:;';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this.lines.forEach((L, i) => {
      const P = paths[i], head = (e - L.delay) * speed; if (head <= 0) return;
      const alphaAt = (s) => { const d = head - s; if (d < 0 || d > tail) return 0; return L.a * Math.pow(1 - d / tail, 1.4) * smooth(0, 30, d + 8) * env; };
      ctx.font = L.serif ? 'italic 300 ' + L.fs.toFixed(1) + 'px Fraunces, Georgia, serif' : '400 ' + (L.fs - 1).toFixed(1) + 'px "Space Grotesk", system-ui, sans-serif';
      const step = L.fs * 0.62 * L.gap;
      // tramo de la frase: empieza donde el hilo llega al borde izquierdo de «Desarrollo web»
      let kA = -1;
      if (L.phrase && g) {
        // se fija al empezar cada corriente: así la onda no hace saltar la frase de un carácter a otro
        if (st.kA === undefined) { for (let k = 1; k < P.pts.length; k++) if (P.pts[k][0] >= g.ex0) { st.kA = Math.ceil((P.cum[k - 1] + g.ex0 - P.pts[k - 1][0]) / step); break; } }
        kA = st.kA === undefined ? -1 : st.kA;
      }
      for (let k = 0, s0 = 0; s0 < Math.min(head, P.len); k++, s0 += step) {
        if (head - s0 > tail) continue;
        const inPhrase = kA >= 0 && k >= kA && k < kA + PHRASE.length;
        const [x, y, ang] = this.pointAt(P, s0);
        // la frase va por encima del bloque de texto, así que no se apaga al acercarse a él
        const a = (inPhrase ? alphaAt(head - (head - s0) * 0.5) : alphaAt(s0) * keep(x, y)); if (a < 0.01) continue;   // la frase tarda el doble en borrarse
        let ch;
        if (inPhrase) { ch = PHRASE[k - kA]; if (ch === ' ') continue; }
        else {
          // cada carácter cambia despacio, como si el viento lo reescribiera
          const h = (k * 7919 + L.seed * 31 + Math.floor(tr * 0.35 + ((k * 13 + L.seed) % 10) / 10)) >>> 0;
          const set = (h % 5 < 2) ? SYMBOLS : LETTERS;
          ch = set[h % set.length];
        }
        ctx.fillStyle = rgba(windCol, a);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillText(ch, 0, 0); ctx.restore();
      }
    });
    // hojitas: viajan detrás de la cabeza de su línea, giran y se dan la vuelta
    for (const lf of this.leaves) {
      const L = this.lines[lf.line], P = paths[lf.line];
      const s = (e - L.delay) * speed - lf.lag * tail; if (s <= 0) continue;
      // las hojas no se enroscan con las espirales: se sueltan y caen cada una a su manera
      const sb = Math.min(s, P.base), beyond = Math.max(0, s - P.base);
      let [px, py] = this.pointAt(P, sb);
      /* dirección promediada a lo largo de ±50 px de la línea: las líneas hacen un pico junto a la flor y, con la
         dirección de un solo tramo, el desplazamiento lateral de la hoja (off) giraba de golpe y la hoja saltaba */
      const pa = this.pointAt(P, Math.max(0, sb - 50)), pb = this.pointAt(P, Math.min(P.base, sb + 50));
      let ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
      px += Math.cos(ang) * beyond; py += Math.sin(ang) * beyond + beyond * lf.dy + beyond * beyond * lf.fall;
      ang += Math.atan(lf.dy + 2 * beyond * lf.fall) * 0.6;
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const off = lf.off * (1 + lf.spread * s / vw) + 12 * Math.sin(tr * 0.9 + lf.ph);   // se separan a medida que viajan
      const x = px + nx * off, y = py + ny * off;
      if (x < -30 || x > vw + 30 || y > vh + 30) continue;
      const a = lf.a * env * smooth(0, 40, s) * (1 - smooth(vw * 0.35, vw * 0.6, beyond)) * keep(x, y);
      if (a < 0.01) continue;
      const c = lf.front ? F : ctx, sz = lf.size;
      c.save(); c.translate(x, y);
      c.rotate(ang + lf.spin * e + 0.6 * Math.sin(tr * 0.8 + lf.ph));
      c.scale(1, Math.max(0.12, Math.abs(Math.cos(tr * lf.flip + lf.ph))));
      c.strokeStyle = rgba(leafCol, a); c.fillStyle = rgba(leafCol, a * 0.14); c.lineWidth = 0.75;
      const cv = lf.curve * sz;
      c.beginPath(); c.moveTo(-sz, 0);
      c.quadraticCurveTo(0, -sz * 0.6 + cv, sz, 0); c.quadraticCurveTo(0, sz * 0.5 + cv, -sz, 0);
      c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-sz * 0.85, 0); c.quadraticCurveTo(0, cv * 0.5, sz * 1.4, -sz * 0.25);   // nervio y rabillo
      for (let h = 1; h <= lf.hatch; h++) {                                                            // nervaduras rayadas en una mitad
        const hx = -sz + 2 * sz * h / (lf.hatch + 1), w = 1 - Math.abs(hx / sz);
        c.moveTo(hx, 0); c.lineTo(hx + sz * 0.28, -sz * 0.42 * w + cv * 0.4 * w);
      }
      c.stroke(); c.restore();
    }
  }
  draw() {
    const G = this.geo();
    const vw = G.vw, vh = G.vh, dpr = Math.min(this.dprCap, devicePixelRatio || 1);
    [this.cv, this.fcv, this.off].forEach(c => this.size(c, vw, vh, dpr));
    const ctx = this.ctx, F = this.fctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); F.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh); F.clearRect(0, 0, vw, vh);
    const U = clamp(Math.min(vw * 0.11, Math.min(stableVH(), 1000) * 0.2), 64, 180);   // alto estable: la barra del navegador en móvil no cambia la flor
    /* SU: píxeles por unidad de la flor (fijo, de --flower-size). S: solo para la perspectiva, la misma que en
       escritorio en todos los tamaños (si dependiera de SU, en móvil la flor se deformaría). */
    const FS = G.scale, SU = G.size * FS, S = 1.33, t = this.ts, dark = this.dark, fl = this.fl;   // FS: escala del modelo
    const cx = vw / 2, cy = vh / 2;
    const ax = G.ax, ay = G.ay;
    // largo del tallo: la raíz queda a ~130 px del borde inferior del Hero (perspectiva de la raíz: z = -0,5)
    const sRoot = DEPTH / (DEPTH + 0.5 * S), yRoot = vh - 55;   // la geometría del tallo llega al borde (relevo); lo visible acaba antes (yCut)
    // escritorio y tablet: el tallo llega hasta el relevo con un fundido corto (sin hueco con el micelio); móvil: 80 % y fundido largo
    this._yCut = vw > 760 ? vh - 65 : ay + (vh - 65 - ay) * 0.8; this._cutSpan = vw > 760 ? 70 : 110;   // el tallo se ve hasta aquí y se desvanece: no pisa el micelio, que empieza bajo el Hero
    // el giro y la inclinación de la flor acortan algo el tallo en pantalla: stemFix lo corrige con lo medido en el fotograma anterior
    if (this.lily.setStem(clamp(((yRoot - cy) / sRoot + cy - ay) / (2.05 * SU) * (this.stemFix || 1), 0.2, 4))) this.cache = this.lily.build(this.open, this.tp, fl, this.tr);
    // cerrada, la flor se ladea a la izquierda para no pisar «Pérez»
    const closed = 1 - smooth(0.15, 0.85, this.open);
    const roll = (this.roll + 0.22 * closed) / Math.max(1, this.lily.stemLen);   // con el tallo largo, el mismo vaivén en la cabeza
    const pivotY = -2.05 * this.lily.stemLen, cr = Math.cos(roll), sr = Math.sin(roll);   // se mece desde la raíz
    const project = (x, y, z) => {
      const yy = y - pivotY; const x2 = x * cr - yy * sr, y2 = x * sr + yy * cr + pivotY;
      const s = DEPTH / (DEPTH - z * S);
      const px = ax + x2 * SU, py = ay - y2 * SU;
      return [cx + (px - cx) * s, cy + (py - cy) * s, s];
    };
    const PJ = this._pj || (this._pj = [0, 0, 0]);
    const projectTo = (x, y, z) => {
      const yy = y - pivotY; const x2 = x * cr - yy * sr, y2 = x * sr + yy * cr + pivotY;
      const s = DEPTH / (DEPTH - z * S);
      const px = ax + x2 * SU, py = ay - y2 * SU;
      PJ[0] = cx + (px - cx) * s; PJ[1] = cy + (py - cy) * s; PJ[2] = s * FS; return PJ;   // PJ[2] da el tamaño de marcas y cuerpos: escalan con el modelo
    };
    const lights = [[-1.6, -1.6, 2.6, [214, 219, 140], 0.0], [2.8, 1.8, 1.8, [140, 150, 200], 2.1], [0.6, 2.6, 1.4, [201, 154, 151], 4.0]];
    for (const [x, y, r, c, ph] of lights) {
      const lx = ax + (x + 0.25 * Math.sin(t * 0.31 + ph)) * U, ly = ay + (y + 0.2 * Math.cos(t * 0.27 + ph)) * U;
      const rad = r * U * (1 + 0.08 * Math.sin(t * 0.5 + ph));
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
      g.addColorStop(0, rgba(c, dark ? 0.16 : 0.13)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.fillRect(lx - rad, ly - rad, rad * 2, rad * 2);
    }
    const R = shadeFlower(this.cache, { yaw: this.yaw, pitch: this.pitch, projectTo, dark, fade: 1, t: this.tp, myc: this.lily.myc, cutY: this._yCut, cutSpan: this._cutSpan });
    const T = R.theme;
    const [hx, hy, hs] = project(0, 0.3, -0.3);
    const hrad = SU * 1.4 * hs * (1 + 0.07 * Math.sin(t * 0.8) + 0.08 * fl);
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, hrad);
    g.addColorStop(0, rgba([214, 219, 140], Math.min(0.6, (dark ? 0.26 : 0.34) * (0.88 + 0.12 * Math.sin(t * 0.6 + 1)) * (1 + 0.3 * fl)))); g.addColorStop(1, rgba([214, 219, 140], 0));
    ctx.fillStyle = g; ctx.fillRect(hx - hrad, hy - hrad, hrad * 2, hrad * 2);
    /* Rendimiento: las marcas se agrupan por color (ya cuantizado en colorStr) y grosor (a 0,1 px):
       un solo trazo o relleno por grupo en vez de uno por marca (de ~7.000 llamadas a ~200). */
    const groups = this._groups || (this._groups = new Map());
    const marks = (c, L) => {
      const d = L.d; groups.clear();
      for (let i = 0, e = L.n * MK; i < e; i += MK) {
        const a = d[i + 8]; if (a <= 0.01) continue;
        const x = d[i], y = d[i + 1], ang = d[i + 2], s = d[i + 3], gl = d[i + 4];
        const ck = (((d[i + 5] >> 4) * 16 + (d[i + 6] >> 4)) * 16 + (d[i + 7] >> 4)) * 32 + Math.round(a * 15);
        if (gl === 1) {
          const k = ck * 2; let G = groups.get(k); if (!G) groups.set(k, G = { p: new Path2D(), col: colorStr(d[i + 5], d[i + 6], d[i + 7], a), w: 0 });
          G.p.rect(x - 0.8 * s, y - 0.8 * s, 1.6 * s, 1.6 * s); continue;
        }
        const wq = Math.max(1, Math.round(3.4 * s)), w = wq / 4, k = (ck * 16 + wq) * 2 + 1; let G = groups.get(k); if (!G) groups.set(k, G = { p: new Path2D(), col: colorStr(d[i + 5], d[i + 6], d[i + 7], a), w });
        const ca = Math.cos(ang), sa = Math.sin(ang), p = G.p;
        if (gl === 2) { p.moveTo(x - ca * 2.2 * s, y - sa * 2.2 * s); p.lineTo(x + ca * 2.2 * s, y + sa * 2.2 * s); }
        else { const r1 = 1.4 * s; p.moveTo(x - ca * r1, y - sa * r1); p.lineTo(x + ca * r1, y + sa * r1); p.moveTo(x + sa * r1, y - ca * r1); p.lineTo(x - sa * r1, y + ca * r1); }
      }
      for (const G of groups.values()) {
        if (G.w) { c.strokeStyle = G.col; c.lineWidth = G.w; c.stroke(G.p); } else { c.fillStyle = G.col; c.fill(G.p); }
      }
    };
    /* soft = true en las capas que luego se desenfocan mucho (6–7 px a baja resolución): ahí un cuadrado
       de la misma área queda igual que un círculo tras el desenfoque y cuesta una sola llamada (fillRect). */
    const body = (c, B, soft) => {
      const d = B.d;
      for (let i = 0, e = B.n * BD; i < e; i += BD) {
        c.fillStyle = colorStr(d[i + 3], d[i + 4], d[i + 5], d[i + 6]);
        if (soft) { const h = d[i + 2] * 0.886; c.fillRect(d[i] - h, d[i + 1] - h, h * 2, h * 2); }
        else { c.beginPath(); c.arc(d[i], d[i + 1], d[i + 2], 0, TAU); c.fill(); }
      }
    };
    /* Desenfoque eficiente: se dibuja solo la caja de la flor, a media resolución, se desenfoca ahí
       y se amplía con suavizado. Mismo aspecto, una fracción del coste (antes: lienzo entero a resolución completa).
       Sin soporte de ctx.filter (Safari antiguo), la propia reducción hace de desenfoque suave. */
    const bb = R.bb, bx0 = Math.max(0, bb[0]), by0 = Math.max(0, bb[1]), bx1 = Math.min(vw, bb[2]), by1 = Math.min(vh, bb[3]);
    const blurred = (fn, px, tgt) => {
      if (bx1 <= bx0 || by1 <= by0) return;
      const pad = Math.ceil(px * 3), x0 = Math.max(0, bx0 - pad), y0 = Math.max(0, by0 - pad), x1 = Math.min(vw, bx1 + pad), y1 = Math.min(vh, by1 + pad);
      const pxc = px / dpr;   // el radio original estaba en píxeles de dispositivo
      const ls = this.hasFilter ? clamp(1.6 / pxc, 0.3, 1) : clamp(0.9 / pxc, 0.12, 0.6);
      const w = Math.ceil((x1 - x0) * ls), h = Math.ceil((y1 - y0) * ls);
      const A = this.off, B = this.off2 || (this.off2 = document.createElement('canvas')), oc = this.offc, oc2 = this.offc2 || (this.offc2 = B.getContext('2d'));
      if (A.width < w || A.height < h) { A.width = Math.max(A.width, w); A.height = Math.max(A.height, h); }
      if (B.width < w || B.height < h) { B.width = Math.max(B.width, w); B.height = Math.max(B.height, h); }
      oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, w + 2, h + 2);
      oc.setTransform(ls, 0, 0, ls, -x0 * ls, -y0 * ls); fn(oc);
      let src = A;
      if (this.hasFilter) {
        oc2.setTransform(1, 0, 0, 1, 0, 0); oc2.clearRect(0, 0, w + 2, h + 2);
        oc2.filter = 'blur(' + (pxc * ls).toFixed(2) + 'px)';
        oc2.drawImage(A, 0, 0, w, h, 0, 0, w, h); oc2.filter = 'none'; src = B;
      }
      // la imagen ya está desenfocada: el suavizado bilineal ('low') queda igual que 'high' y cuesta bastante menos
      tgt.save(); tgt.imageSmoothingEnabled = true; tgt.imageSmoothingQuality = 'low';
      tgt.drawImage(src, 0, 0, w, h, x0, y0, w / ls, h / ls); tgt.restore();
    };
    /* Tallo: un solo hilo que baja desde la flor hasta la línea de relevo (yH, justo antes del fundido del
       borde del Hero). Ahí lo continúa el micelio de la página desde el mismo punto y en la misma dirección:
       un tallo que se convierte en micelio. Junto a la frase y los botones retrocede (más fino y tenue). */
    const yH = vh - 65, KT = G.KT;
    const keepT = (x, y) => { let f = 1; for (const q of KT) { const d = Math.hypot(Math.max(q[0] - x, 0, x - q[2]), Math.max(q[1] - y, 0, y - q[3])); if (d < 40) f = Math.min(f, d / 40); } return f; };
    const SM = R.stem;
    let hand = null;
    { const n3 = SM.length, yEnd = n3 >= 3 ? SM[n3 - 2] : 0, y0s = SM[1];   // corrección del largo (converge en uno o dos fotogramas)
      /* solo con la flor quieta (ni abriéndose, ni cerrándose, ni ondeando) y unos pocos pasos por tamaño de pantalla:
         cambiar el largo mueve el punto desde el que se mece la flor, y en plena animación se veía como un tirón */
      const still = Math.abs(this.target - this.open) < 0.005 && this.fl === 0;
      if (still && this.fixLeft > 0 && n3 >= 6 && yEnd > y0s + 10) { const want = vh - 55, fix = clamp((this.stemFix || 1) * (want - y0s) / (yEnd - y0s), 0.6, 1.8); if (Math.abs(fix - (this.stemFix || 1)) <= 0.01) this.fixLeft = 0; else { this.fixLeft--; this.stemFix = fix; if (!this.running() && !this._fixQ) this._fixQ = requestAnimationFrame(() => { this._fixQ = 0; this.redraw(); }); }   /* en pausa no hay bucle: un redibujado más */ } }
    ctx.lineCap = 'round';
    for (let i = 3; i < SM.length; i += 3) {
      const u = SM[i + 2]; let x0 = SM[i - 3], y0 = SM[i - 2], x1 = SM[i], y1 = SM[i + 1];
      if (y0 >= yH) break;
      const last = y1 >= yH;
      if (last) { const t2 = (yH - y0) / ((y1 - y0) || 1); x1 = x0 + (x1 - x0) * t2; y1 = yH; }
      const kf = keepT((x0 + x1) / 2, (y0 + y1) / 2);
      // al acercarse al relevo el tallo se atenúa un poco: se funde con el micelio de la página que lo continúa
      ctx.strokeStyle = rgba(T.filament, (0.18 + 0.5 * smooth(0.12, 0.4, u)) * (0.25 + 0.75 * kf) * (1 - smooth(this._yCut - this._cutSpan, this._yCut, (y0 + y1) / 2))); ctx.lineWidth = (1.5 - 0.4 * u) * (0.6 + 0.4 * kf) * FS;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (last) { const l = Math.hypot(x1 - x0, y1 - y0) || 1; hand = [Math.round(x1), Math.round(yH), +((x1 - x0) / l).toFixed(2), +((y1 - y0) / l).toFixed(2)]; break; }
    }
    // relevo (coordenadas del Hero): solo se publica si se mueve de verdad, para que el micelio no dé saltos
    if (hand && (!this._hand || Math.abs(hand[0] - this._hand[0]) > 4 || Math.abs(hand[1] - this._hand[1]) > 4)) {
      this._hand = hand; this.anchor._handoff = [hand]; dispatchEvent(new Event('fv-root'));
    }
    blurred(c => { body(c, R.body[0]); marks(c, R.layers[0]); }, 2.4 * FS, ctx);
    blurred(c => body(c, R.body[1], true), 7 * FS, ctx);
    marks(ctx, R.layers[1]);
    // capa delantera: por delante del nombre solo con la flor abierta; al cerrarse pasa detrás del apellido
    const wF = smooth(0.4, 0.9, this.open);
    const front = (c, m) => {
      c.save(); c.globalAlpha = m;
      c.strokeStyle = rgba(T.filament, 0.75); c.lineWidth = 0.9 * FS; c.beginPath();
      const ST = R.stamens;
      for (let i = 2; i < ST.length; i += 2) { const ax0 = ST[i - 2], ay0 = ST[i - 1], bx = ST[i], by = ST[i + 1]; if (Math.abs(ax0 - bx) > 18 || Math.abs(ay0 - by) > 18) continue; c.moveTo(ax0, ay0); c.lineTo(bx, by); }
      c.stroke();
      for (const [x, y, s2, ang, k, j] of R.anthers) {
        c.save(); c.translate(x, y); c.rotate(ang + Math.PI / 2);
        c.fillStyle = rgba(T.anther, Math.min(1, j + 0.2)); c.beginPath(); c.ellipse(0, 0, 2.6 * s2 * k, 6.5 * s2 * k, 0, 0, TAU); c.fill();
        c.fillStyle = rgba(T.anther.map(v => v * 0.68), 0.8 * Math.min(1, j + 0.2)); c.beginPath(); c.ellipse(-0.4 * s2, -0.8 * s2, 1.1 * s2 * k, 4 * s2 * k, 0, 0, TAU); c.fill();
        c.restore();
      }
      c.restore();
      c.save(); c.globalAlpha = m; blurred(cc => body(cc, R.body[2], true), 6 * FS, c); c.restore();
      c.save(); c.globalAlpha = m; marks(c, R.layers[2]); c.restore();
    };
    if (wF < 0.999) front(ctx, 1 - wF);
    if (wF > 0.001) {
      front(F, wF);
      /* Por encima de la base del apellido la capa delantera pasa detrás de las letras: se copia esa franja
         al lienzo de atrás y se borra del de delante (una copia, sin volver a dibujar la capa). */
      const cy0 = Math.round(G.cut * dpr), fw = this.fcv.width;
      if (cy0 > 0) {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(this.fcv, 0, 0, fw, cy0, 0, 0, fw, cy0); ctx.restore();
        F.save(); F.setTransform(1, 0, 0, 1, 0, 0); F.clearRect(0, 0, fw, cy0); F.restore();
      }
    }
    // la corriente: líneas detrás del nombre; algunas hojitas por delante
    this.drawStream(ctx, F, vw, vh, ax, ay, U, T, G);
    // el borde inferior se funde con la página (dentro del lienzo: una máscara CSS frenaba el scroll)
    const fh = 60, fg = ctx.createLinearGradient(0, vh - fh, 0, vh);
    fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)');
    for (const c of [ctx, F]) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = fg; c.fillRect(0, vh - fh, vw, fh); c.restore(); }
  }
}

/* ---------- lirio de los valles (Sobre mí) ----------
   Misma materia que la flor del Hero: marcas (cruz, punto, guion) que cambian solas, cuerpo translúcido,
   luz de la paleta y raíz de micelio. Composición de la referencia: tallo arqueado con dos racimos de
   campanitas colgantes y hojas largas con nervios paralelos. Diseño en una caja de 520 × 660. */
const BW = 520, BH = 660, BASE = [330, 610];
const bez = (P, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]; };
const bezT = (P, t) => { const u = 1 - t;
  const x = 3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]);
  const y = 3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
  const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const LTH = {
  light: { bell: [253, 252, 244], bellA: 0.92, ink: [74, 90, 69], ink2: [68, 110, 130], rim: [201, 154, 151], glow: [214, 219, 140],
           leafLit: [70, 110, 70], leafDark: [30, 52, 36], leafGlow: [150, 160, 70], stem: [60, 84, 58], spark: [140, 132, 80], myc: [74, 90, 69] },
  dark:  { bell: [237, 232, 210], bellA: 0.34, ink: [240, 236, 214], ink2: [140, 150, 200], rim: [229, 160, 150], glow: [214, 219, 140],
           leafLit: [200, 204, 160], leafDark: [110, 118, 84], leafGlow: [214, 219, 140], stem: [184, 188, 160], spark: [214, 219, 140], myc: [184, 188, 160] },
};
export class Lirio {
  constructor(sec, cv, anchor, hoverEl, shape, opts) {
    // forma «arch»: base a la derecha y tallo que se arquea hacia la izquierda, ancho y bajo (Contacto en móvil)
    // forma «tall»: el mismo lirio con el tallo largo: campanas arriba (junto al texto), raíz y setas abajo (junto a Enviar)
    // forma «setas»: solo las setas con su raíz (móvil, junto al botón de enviar)
    this.arch = shape === 'arch'; this.tall = shape === 'tall'; this.onlySetas = shape === 'setas';
    this.BW = this.tall ? 520 : this.onlySetas ? 240 : BW; this.BH = this.tall ? 1100 : this.onlySetas ? 170 : BH;
    this.base = this.arch ? [440, 600] : this.tall ? [400, 1080] : this.onlySetas ? [112, 150] : BASE;
    this.swayL = this.tall ? 900 : 520; this.pad = this.onlySetas ? 110 : (this.arch || this.tall) ? 36 : 70;
    if (anchor && anchor.dataset) { anchor.dataset.base = this.base.join(','); anchor.dataset.box = this.BW + ',' + this.BH; }
    // apertura (0 = brote cerrado, 1 = abierto): con «progress» la marca el scroll; si no, abierto
    this.open = this.target = opts && opts.progress ? 0 : 1; this.en = 0; this.spores = []; this.fr = 0;
    this.sec = sec; this.cv = cv; this.ctx = cv.getContext('2d'); this.anchor = anchor;
    this.textEls = Array.from(sec.querySelectorAll('[data-veil]'));
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.paused = readPaused();
    this.dark = document.documentElement.classList.contains('dark'); this.ts = 0; this.tp = 0; this.tr = 0; this.spd = 0; this.hover = false;
    this.breezeT0 = this.paused ? -99 : null; this.dprCap = (this.arch || this.tall || this.onlySetas) ? 1.5 : 2; this.ema = 6; this.slow = 0;
    const dens = (this.arch || this.tall || this.onlySetas) ? 0.6 : 1;   // en el arco la planta es pequeña: menos marcas, el mismo aspecto
    const R = rng(41);
    // tallo principal (dos tramos) y segundo racimo
    this.stem = [[this.base, [348, 440], [340, 220], [270, 120]], [[270, 120], [205, 28], [80, 36], [18, 178]]];
    this.rac2 = [null, [292, 262], [175, 218], [92, 318]];
    this.leaves = [
      { C: [[332, 610], [230, 640], [96, 600], [18, 440]], W: 44, back: false, ph: 0.3, fold: 1.1 },
      { C: [[338, 610], [372, 520], [452, 380], [478, 150]], W: 36, back: true, ph: 2.1, fold: -0.9 },
      { C: [[330, 612], [300, 640], [238, 650], [170, 628]], W: 17, back: false, ph: 4.0, fold: 0.6 },
    ];
    if (this.arch) {
      this.stem = [[this.base, [452, 470], [440, 330], [372, 262]], [[372, 262], [280, 172], [120, 184], [40, 292]]];
      this.rac2 = [null, [352, 350], [262, 322], [196, 398]];
      this.leaves = [
        { C: [[438, 602], [470, 520], [490, 420], [486, 300]], W: 26, back: true, ph: 2.1, fold: -0.9 },
        { C: [[436, 606], [380, 632], [300, 630], [236, 598]], W: 18, back: false, ph: 0.3, fold: 1.1 },
        { C: [[442, 604], [470, 614], [496, 604], [512, 574]], W: 13, back: false, ph: 4.0, fold: 0.6 },
      ];
    }
    if (this.tall) {
      this.stem = [[this.base, [430, 820], [440, 420], [380, 260]], [[380, 260], [320, 150], [180, 140], [90, 250]]];
      this.rac2 = [null, [372, 350], [290, 330], [226, 400]]; this.branchT = 0.78;
      this.leaves = [
        { C: [[398, 1076], [440, 960], [470, 820], [462, 640]], W: 34, back: true, ph: 2.1, fold: -0.9 },
        { C: [[396, 1078], [366, 1010], [356, 930], [374, 820]], W: 20, back: false, ph: 0.3, fold: 1.1 },
        { C: [[402, 1078], [440, 1074], [470, 1058], [490, 1022]], W: 12, back: false, ph: 4.0, fold: 0.6 },
      ];
    }
    if (this.onlySetas) { this.stem = null; this.leaves = []; }
    // setas (Amanita muscaria): pie con anillo, sombrero con verrugas; sueltan esporas al enviar
    this.setas = this.tall ? [{ x: 300, y: 1082, R: 46, ph: 0.4 }, { x: 352, y: 1086, R: 26, ph: 1.7 }, { x: 256, y: 1088, R: 15, bud: true, ph: 2.9 }]
      : this.onlySetas ? [{ x: 92, y: 152, R: 40, ph: 0.4 }, { x: 142, y: 156, R: 24, ph: 1.7 }, { x: 52, y: 158, R: 13, bud: true, ph: 2.9 }] : [];
    if (opts && opts.setas === false) this.setas = [];   // tablet: las setas van aparte, sobre el botón de enviar
    for (const st of this.setas) {
      st.w = []; st.m = [];
      for (let i = 0, n = st.bud ? 4 : Math.round(st.R * 0.32); i < n; i++) st.w.push({ u: (R() * 2 - 1) * 0.78, v: 0.3 + R() * 0.62, r: 0.6 + R() * 0.8 });
      for (let i = 0, n = Math.round(st.R * 2.4); i < n; i++) st.m.push({ u: R() * 2 - 1, v: R(), j: R(), glyph: Math.floor(R() * 3) });
    }
    // marcas de las hojas: guiones a lo largo de nervios paralelos, puntos y cruces
    for (const L of this.leaves) {
      L.s = [];
      const n = Math.round(L.W * 26 * dens);
      for (let i = 0; i < n; i++) {
        const u = Math.pow(R(), 0.9), r = R(); let v = R() * 2 - 1, kind = 0;
        if (r < 0.42) { const lanes = [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78]; v = lanes[Math.floor(R() * 7)] + (R() - 0.5) * 0.05; kind = 2; }
        else if (r < 0.56) { v = (v < 0 ? -1 : 1) * (0.93 + R() * 0.07); kind = 1; }
        L.s.push({ u, v, kind, glyph: Math.floor(R() * 3), j: R() });
      }
    }
    // campanitas: posición en su racimo, tamaño (las de la punta son capullos), péndulo propio
    this.bells = [];
    const addRac = (rac, n, size0, size1) => { for (let i = 0; i < n; i++) {
      const t = 0.1 + 0.88 * Math.pow(i / (n - 1), 0.92), sz = lerp(size0, size1, i / (n - 1));
      this.bells.push({ rac, t, sz, bud: i >= n - 2, ord: i / (n - 1), pl: lerp(46, 26, i / (n - 1)) * (0.9 + R() * 0.2), side: i % 2 ? 1 : -1,
        w: 0.9 + R() * 0.5, ph: R() * TAU, s: [] }); } };
    if (this.stem) { addRac(1, 8, 44, 20); addRac(2, 6, 38, 18); }
    for (const b of this.bells) for (let i = 0; i < Math.round((b.bud ? 45 : 120) * dens); i++) {
      const r = R(), sgn = R() < 0.5 ? -1 : 1;
      const rim = !b.bud && r < 0.2, edge = r >= 0.2 && r < 0.62;
      const xr = rim ? R() * 2 - 1 : edge ? sgn * (0.7 + 0.3 * Math.pow(R(), 0.6)) : sgn * Math.pow(R(), 1.6) * 0.8;
      b.s.push({ h: rim ? 0.97 + R() * 0.03 : 0.06 + R() * 0.88, xr, rim, j: R(), glyph: Math.floor(R() * 3) });
    }
    // raíz de micelio
    this.myc = [];
    const grow = (p, d, len, gen) => { const pts = [p.slice()]; const steps = Math.floor(len / 9);
      for (let i = 0; i < steps; i++) { d = [d[0] + (R() - 0.5) * 0.5, d[1] + (R() - 0.5) * 0.3 + 0.04]; const l = Math.hypot(d[0], d[1]); d = [d[0] / l, d[1] / l];
        p = [p[0] + d[0] * 9, p[1] + d[1] * 9]; pts.push(p);
        if (gen < 2 && i > 2 && R() < 0.12) grow(p, [d[0] + (R() - 0.5) * 1.6, d[1]], len * 0.45, gen + 1); }
      this.myc.push({ pts, gen, polen: gen === 1 && R() < 0.4 }); };
    [[-0.9, 0.45, 95], [0.9, 0.5, 85], [-0.25, 1, 55], [0.4, 0.95, 50]].forEach(([x, y, l]) => grow(this.base, [x, y * (this.onlySetas ? 0.4 : 1)], l * (this.onlySetas ? 0.6 : 1), 0));
    this.visible = false; this.raf = 0; this.last = performance.now(); this.loop = this.loop.bind(this);
    this.hoverEl = hoverEl;
    this.onEnter = () => { this.hover = true; }; this.onLeave = () => { this.hover = false; };
    if (hoverEl) { hoverEl.addEventListener('pointerenter', this.onEnter); hoverEl.addEventListener('pointerleave', this.onLeave); }
    this.onResize = () => this.redraw(); this.onVis = () => this.sync();
    this.onWinResize = widthOnly(this.onResize); addEventListener('resize', this.onWinResize);
    document.addEventListener('visibilitychange', this.onVis);
    this.io = new IntersectionObserver((es) => {
      this.visible = es[0].isIntersecting;
      // brisa de bienvenida: la primera vez que «Sobre mí» entra en pantalla, las campanitas se mecen en cascada
      if (this.visible && es[0].intersectionRatio > 0.2 && this.breezeT0 === null && !this.paused) this.breezeT0 = this.tr + 0.2;
      this.sync(); if (this.visible) this.redraw();
    }, { threshold: [0, 0.25] });
    this.io.observe(anchor);
  }
  running() { return !this.dead && !this.paused && this.visible && !document.hidden; }
  destroy() {
    this.dead = true; if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0;
    if (this.hoverEl) { this.hoverEl.removeEventListener('pointerenter', this.onEnter); this.hoverEl.removeEventListener('pointerleave', this.onLeave); }
    removeEventListener('resize', this.onWinResize); document.removeEventListener('visibilitychange', this.onVis); this.io.disconnect();
  }
  sync() { if (this.running() && !this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } }
  setPaused(p) { this.paused = p; if (p && this.breezeT0 === null) this.breezeT0 = -99; this.sync(); this.redraw(); }
  setDark(d) { this.dark = d; this.redraw(); }
  /** Apertura según el scroll (0–1). En marcha se suaviza en el bucle; parada, se aplica al momento. */
  setProgress(p) { this.target = clamp(p, 0, 1); if (!this.running()) { this.open = this.target; this.redraw(); } }
  /** Escritura en el formulario: un poco de energía que mece el lirio y se disipa sola. */
  nudge() { if (this.paused) return; this.en = Math.min(1, this.en + 0.12); this.sync(); }
  /** Esporas: «puff» (al intentar enviar, pocas y cayendo) o «full» (envío correcto, suben con la brisa). */
  release(kind) {
    if (this.paused || !this.visible || !this.setas.length) return;
    const full = kind === 'full', rnd = Math.random;
    for (const st of this.setas) {
      if (st.bud) continue;
      const Hs = st.R * 1.15, n = Math.round((full ? 32 : 11) * st.R / 46) + 3;
      for (let i = 0; i < n && this.spores.length < 72; i++) this.spores.push({
        x: st.x + (rnd() * 2 - 1) * st.R * 1.1, y: st.y - Hs + st.R * 0.1, vx: (rnd() - 0.5) * (full ? 46 : 32),
        vy: full ? -(30 + rnd() * 58) : -(12 + rnd() * 20), life: full ? 2.4 + rnd() * 1.4 : 1.4 + rnd() * 0.8, t: -rnd() * (full ? 0.6 : 0.2),
        ph: rnd() * TAU, glyph: rnd() < 0.55 ? 1 : 0, warm: rnd() < 0.6, s: 0.9 + rnd() * 0.8, full });
    }
    this.sync();
  }
  redraw() { if (this.visible) try { this.draw(); } catch (e) {} }
  loop(now) {
    this.raf = 0; if (!this.running()) return;
    // en reposo (sin hover, sin escritura, sin esporas y ya abierto) basta con la mitad de fotogramas
    const calm = this.spd < 0.02 && this.en < 0.02 && !this.spores.length && Math.abs(this.target - this.open) < 0.003;
    if (calm && (++this.fr & 1)) { this.raf = requestAnimationFrame(this.loop); return; }
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    this.tr += dt;
    this.spd += ((this.hover ? 1 : 0) - this.spd) * Math.min(1, dt * 1.4);
    this.en *= Math.exp(-dt / 1.4);
    this.open += (this.target - this.open) * Math.min(1, dt * 3.2);
    for (const p of this.spores) { p.t += dt; if (p.t < 0) continue;
      p.x += (p.vx + 14 * Math.sin(p.t * 2.2 + p.ph)) * dt; p.y += p.vy * dt; if (p.full) p.vy *= 1 - dt * 0.35; else p.vy += 16 * dt; }
    if (this.spores.length) this.spores = this.spores.filter((p) => p.t < p.life);
    // «Sobre mí» es la sección en pausa: más lenta aún que la flor del Hero
    this.ts += dt * lerp(0.32, 0.8, Math.max(this.spd, this.en * 0.5)); this.tp += dt * lerp(0.5, 0.9, this.spd);
    const f0 = performance.now();
    try { this.draw(); } catch (e) {}
    this.ema += (performance.now() - f0 - this.ema) * 0.05;
    if (this.ema > 14 && ++this.slow > 90 && this.dprCap > 1.25 && (devicePixelRatio || 1) > 1.25) { this.dprCap = Math.max(1.25, this.dprCap - 0.25); this.slow = 0; this.ema = 6; }
    else if (this.ema <= 14) this.slow = 0;
    this.raf = requestAnimationFrame(this.loop);
  }
  draw() {
    const sr = this.sec.getBoundingClientRect(), ar = this.anchor.getBoundingClientRect();
    const pad = this.pad, cw = ar.width + pad * 2, ch = ar.height + pad * 2;
    const left = ar.left - sr.left - pad, top = ar.top - sr.top - pad;
    const cv = this.cv, ctx = this.ctx, dpr = Math.min(this.dprCap, devicePixelRatio || 1);
    if (cv.style.left !== left + 'px') { cv.style.left = left + 'px'; cv.style.top = top + 'px'; }
    if (cv.style.width !== cw + 'px') { cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; }
    const W = Math.round(cw * dpr), H = Math.round(ch * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const BW = this.BW, BH = this.BH, K = Math.min(ar.width / BW, ar.height / BH), ox = pad + (ar.width - BW * K) / 2, oy = pad + (ar.height - BH * K);
    const O = this.paused ? 1 : this.open, en = this.en;   // en pausa o con movimiento reducido: abierto y quieto
    const T = this.dark ? LTH.dark : LTH.light, ts = this.ts, tp = this.tp, tr = this.tr;
    // brisa: un empujón suave que viaja de izquierda a derecha y se apaga
    const bz = (delay) => { if (this.breezeT0 === null) return 0; const t = tr - this.breezeT0 - delay; return t <= 0 ? 0 : Math.exp(-t / 1.9) * Math.sin(t * 2.4) * smooth(0, 0.4, t); };
    const sway = 0.035 * Math.sin(ts * TAU / 7.5) + 0.012 * Math.sin(ts * TAU / 3.1 + 1) + 0.06 * bz(0.25);
    const cS = (x, y, extra) => {   // balanceo sobre la base: lo alto se mueve más
      const f = Math.pow(clamp((this.base[1] - y) / this.swayL, 0, 1.2), 1.3), a = sway * f + (extra || 0) * f;
      const c = Math.cos(a), s = Math.sin(a), dx = x - this.base[0], dy = y - this.base[1];
      return [ox + (this.base[0] + dx * c - dy * s) * K, oy + (this.base[1] + dx * s + dy * c) * K];
    };
    const sh = (r, g, b, a) => colorStr(r, g, b, a);
    ctx.lineCap = 'round';
    // raíz de micelio (enlaza con el tallo de la flor del Hero)
    for (const f of this.myc) {
      ctx.strokeStyle = sh(T.myc[0], T.myc[1], T.myc[2], [0.55, 0.42, 0.32][f.gen]); ctx.lineWidth = [1, 0.7, 0.45][f.gen];
      ctx.beginPath(); f.pts.forEach((p, i) => { const q = [ox + p[0] * K, oy + p[1] * K]; i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke();
      if (f.gen) { const e = f.pts[f.pts.length - 1]; ctx.fillStyle = f.polen ? sh(194, 86, 46, 0.9) : sh(T.myc[0], T.myc[1], T.myc[2], 0.7); ctx.beginPath(); ctx.arc(ox + e[0] * K, oy + e[1] * K, f.polen ? 2 : 1.4, 0, TAU); ctx.fill(); }
    }
    // zonas de texto (en coordenadas del lienzo): bajo las letras la planta baja al 30 % para que se lea
    const cr = cv.getBoundingClientRect();
    const KO = this.textEls.map(el => { const r = el.getBoundingClientRect(); return [r.left - cr.left - 6, r.top - cr.top - 4, r.right - cr.left + 6, r.bottom - cr.top + 4]; });
    const veil = (x, y) => { let f = 1; for (const k of KO) { const d = Math.hypot(Math.max(k[0] - x, 0, x - k[2]), Math.max(k[1] - y, 0, y - k[3])); if (d < 26) f = Math.min(f, 0.3 + 0.7 * d / 26); } return f; };
    const glyph0 = (x, y, ang, s, gl, col) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      if (gl === 1) { ctx.fillStyle = col; ctx.fillRect(x - 0.8 * s, y - 0.8 * s, 1.6 * s, 1.6 * s); return; }
      ctx.strokeStyle = col; ctx.lineWidth = 0.85 * s; ctx.beginPath();
      if (gl === 2) { ctx.moveTo(x - ca * 2.2 * s, y - sa * 2.2 * s); ctx.lineTo(x + ca * 2.2 * s, y + sa * 2.2 * s); }
      else { const r1 = 1.4 * s; ctx.moveTo(x - ca * r1, y - sa * r1); ctx.lineTo(x + ca * r1, y + sa * r1); ctx.moveTo(x + sa * r1, y - ca * r1); ctx.lineTo(x - sa * r1, y + ca * r1); }
      ctx.stroke();
    };
    const glyph = (x, y, ang, s, gl, r, g, b, a) => { const f = veil(x, y); glyph0(x, y, ang, s, gl, sh(r, g, b, a * f)); };
    const mS = Math.min(K, 1.15) * 1.15;   // tamaño de marca: igual que en el Hero aunque la planta crezca
    // hojas: cuerpo translúcido + nervios paralelos; una mitad más iluminada (pliegue), como en la referencia
    const drawLeaf = (L) => {
      const flut = 0.025 * Math.sin(tp * 0.9 + L.ph) + 0.05 * bz(0.1 + L.ph * 0.05);
      const C = L.C, pts = [], lw = lerp(0.55, 1, smooth(0, 0.6, O));
      for (let i = 0; i <= 24; i++) { const u = i / 24, c = bez(C, u), tg = bezT(C, u), w = L.W * lw * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.8) * (1 - 0.2 * u);
        pts.push([c, tg, w]); }
      const edge = (side) => pts.map(([c, tg, w], i) => cS(c[0] - tg[1] * w * side, c[1] + tg[0] * w * side, flut * (i / 24)));
      const e1 = edge(1), e2 = edge(-1).reverse();
      ctx.save();
      if (this.arch) { ctx.lineJoin = 'round'; ctx.strokeStyle = sh(T.leafGlow[0], T.leafGlow[1], T.leafGlow[2], 0.07); ctx.lineWidth = 12 * K; }
      else { ctx.shadowColor = sh(T.leafGlow[0], T.leafGlow[1], T.leafGlow[2], 0.5); ctx.shadowBlur = 14 * K; }
      ctx.fillStyle = sh(T.leafLit[0], T.leafLit[1], T.leafLit[2], this.dark ? 0.08 : 0.13);
      ctx.beginPath(); e1.concat(e2).forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      if (this.arch) ctx.stroke();
      ctx.fill(); ctx.restore();
      for (const m of L.s) {
        const i = m.u * 24, k0 = Math.min(23, i | 0), fr = i - k0, A = pts[k0], B = pts[k0 + 1];
        const cx = lerp(A[0][0], B[0][0], fr), cy = lerp(A[0][1], B[0][1], fr), tx = lerp(A[1][0], B[1][0], fr), ty = lerp(A[1][1], B[1][1], fr), w = lerp(A[2], B[2], fr);
        const [x, y] = cS(cx - ty * w * m.v, cy + tx * w * m.v, flut * m.u);
        const fold = Math.sin(m.v * 1.6 + L.fold * Math.sin(m.u * 2.4 + L.ph) + 0.3 * Math.sin(tp * 0.6 + L.ph));
        const lit = 0.5 + 0.5 * fold, gk = 0.35 * Math.exp(-Math.pow((m.u - 0.35) * 3, 2)) * lit;
        let r = lerp(T.leafDark[0], T.leafLit[0], lit), g = lerp(T.leafDark[1], T.leafLit[1], lit), b = lerp(T.leafDark[2], T.leafLit[2], lit);
        r += (T.leafGlow[0] - r) * gk; g += (T.leafGlow[1] - g) * gk; b += (T.leafGlow[2] - b) * gk;
        let a = (0.45 + 0.45 * (m.kind === 2 ? 1 : lit)) * (0.55 + 0.45 * m.j) * (0.82 + 0.18 * Math.sin(tp * 2.2 + m.j * 47));
        const gl = m.kind === 2 ? 2 : (m.kind === 0 ? (m.glyph + Math.floor(tp * 0.8 + m.j * 13)) % 3 : m.glyph);
        glyph(x, y, Math.atan2(ty, tx) + sway, mS * (0.7 + 0.5 * m.j) * (m.kind === 2 ? 1.15 : 1), gl, r, g, b, Math.min(1, a));
      }
    };
    for (const L of this.leaves) if (L.back) drawLeaf(L);
    // tallos: hilo continuo + marcas
    const stemPath = (P, n) => { const out = []; for (let i = 0; i <= n; i++) { const p = bez(P, i / n); out.push(cS(p[0], p[1])); } return out; };
    if (!this.stem) { this.drawSetas(ctx, K, ox, oy, T, mS, glyph0, sh); return; }
    // al principio los racimos están recogidos y caídos (brote); se estiran con la apertura
    const ue = smooth(0, 0.75, O), curl = (P) => P.map((p, k) => k ? [P[0][0] + (p[0] - P[0][0]) * lerp(0.45, 1, ue), P[0][1] + (p[1] - P[0][1]) * lerp(0.45, 1, ue) + (1 - ue) * k * 12] : p);
    const branch = bez(this.stem[0], this.branchT || 0.52); this.rac2[0] = branch;
    const ST1 = curl(this.stem[1]), RC2 = curl(this.rac2);
    const s1 = stemPath(this.stem[0], 30), s2 = stemPath(ST1, 30);
    const s3 = stemPath(RC2, 24);
    ctx.strokeStyle = sh(T.stem[0], T.stem[1], T.stem[2], 0.85);
    [[s1, 2.2], [s2, 1.6], [s3, 1.4]].forEach(([pp, w]) => { ctx.lineWidth = w * K; ctx.beginPath(); pp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
    for (const L of this.leaves) if (!L.back) drawLeaf(L);
    this.drawSetas(ctx, K, ox, oy, T, mS, glyph0, sh);
    // campanitas: pedúnculo arqueado + campana que cuelga y se mece como un péndulo
    for (const b of this.bells) {
      const P = b.rac === 1 ? ST1 : RC2, a0 = bez(P, b.t), tg = bezT(P, b.t);
      const A = cS(a0[0], a0[1]);
      // el pedúnculo sale hacia el lado de abajo del racimo, se arquea y deja la campana colgando
      let out = [-tg[1], tg[0]]; if (out[1] < 0) out = [-out[0], -out[1]];
      const delay = 0.3 + (a0[0] / BW) * 1.1;
      const ob = b.bud ? 0 : smooth(b.ord * 0.5, b.ord * 0.5 + 0.5, O);
      const swing = 0.07 * Math.sin(ts * b.w * 1.3 + b.ph) + 0.035 * Math.sin(tp * b.w * 2.1 + b.ph * 2) + 0.42 * bz(delay) + sway * 1.6
        + 0.05 * en * Math.sin(tr * 2.6 + b.ph);
      const pl = b.pl * K * (b.bud ? 1 : lerp(0.55, 1, ob));
      const Cp = [A[0] + (out[0] * 0.8 + tg[0] * 0.25 * b.side) * pl, A[1] + out[1] * 0.5 * pl - 0.2 * pl];
      const E = [Cp[0] + Math.sin(swing) * 0.45 * pl, Cp[1] + 0.62 * pl];
      ctx.strokeStyle = sh(T.stem[0], T.stem[1], T.stem[2], 0.8); ctx.lineWidth = 0.9 * K;
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(Cp[0], Cp[1], E[0], E[1]); ctx.stroke();
      const sz = b.sz * K * (b.bud ? 1 : lerp(0.5, 1, ob)), ca = Math.cos(swing), sa = Math.sin(swing);
      const loc = (lx, ly) => [E[0] + lx * ca - ly * sa, E[1] + lx * sa + ly * ca];
      // perfil de campana: cúpula redonda, cuerpo lleno y boca que se abre en 5 lóbulos
      const hb = sz * lerp(0.78, 0.92, ob);
      const rBud = (h) => sz * 0.4 * Math.pow(Math.sin(Math.PI * clamp(h, 0, 1)), 0.7) + 0.5;
      const rBell = (h) => sz * (0.12 + 0.4 * Math.pow(Math.sin(Math.min(h, 0.72) / 0.72 * Math.PI / 2), 0.55) + 0.16 * Math.pow(Math.max(0, h - 0.72) / 0.28, 2));
      const rAt = ob <= 0 ? rBud : ob >= 1 ? rBell : (h) => lerp(rBud(h), rBell(h), ob);
      const lobe = (xr) => ob <= 0 ? 0 : Math.pow(Math.abs(Math.sin((xr + 1) * Math.PI * 2.5)), 0.6) * sz * 0.12 * ob;
      ctx.save();
      if (this.arch) {   // halo con degradado radial: el shadowBlur por campana era lo que hacía ir a saltos
        const gx = E[0], gy = E[1] + hb * 0.5, gr = sz * 0.95, gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        gg.addColorStop(0, sh(T.glow[0], T.glow[1], T.glow[2], this.dark ? 0.22 : 0.3)); gg.addColorStop(1, sh(T.glow[0], T.glow[1], T.glow[2], 0));
        ctx.fillStyle = gg; ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
      } else { ctx.shadowColor = sh(T.glow[0], T.glow[1], T.glow[2], this.dark ? 0.45 : 0.7); ctx.shadowBlur = 12 * K; }
      const bv = veil(E[0], E[1] + hb * 0.5); ctx.fillStyle = sh(T.bell[0], T.bell[1], T.bell[2], T.bellA * (0.35 + 0.65 * bv)); ctx.beginPath();
      const N = 18;
      for (let i = 0; i <= N; i++) { const h = i / N, p = loc(-rAt(h), h * hb); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
      for (let i = 0; i <= 30; i++) { const xr = -1 + 2 * i / 30, p = loc(xr * rAt(1), hb + lobe(xr)); ctx.lineTo(p[0], p[1]); }
      for (let i = N; i >= 0; i--) { const h = i / N, p = loc(rAt(h), h * hb); ctx.lineTo(p[0], p[1]); }
      ctx.closePath(); ctx.fill(); ctx.restore();
      // contorno finísimo para que la campana se lea sobre el papel
      ctx.strokeStyle = sh(T.ink[0], T.ink[1], T.ink[2], this.dark ? 0.35 : 0.28); ctx.lineWidth = 0.6; ctx.stroke();
      // marcas: sombreado de grabado hacia los bordes, borde festoneado en rubor
      for (const m of b.s) {
        if (m.rim && ob < 0.5) continue;
        const r = rAt(m.h), lx = m.xr * r * (m.rim ? 1 : 0.96), ly = m.h * hb + (m.rim ? lobe(m.xr) * 0.9 : 0);
        const [x, y] = loc(lx, ly);
        const lit = (1 - Math.pow(Math.abs(m.xr), 2)) * (0.75 + 0.25 * (1 - m.h)) + 0.15 * (-m.xr);
        let col, a;
        if (m.rim) { col = T.rim; a = 0.75 * (0.6 + 0.4 * m.j) * ob; }
        else if (this.dark) { const k = clamp(lit, 0, 1); col = [lerp(T.ink2[0], T.ink[0], k), lerp(T.ink2[1], T.ink[1], k), lerp(T.ink2[2], T.ink[2], k)]; a = (0.35 + 0.6 * k) * (0.55 + 0.45 * m.j); }
        else { const k = clamp(1 - lit, 0, 1); col = [lerp(T.ink[0], T.ink2[0], m.h * 0.6), lerp(T.ink[1], T.ink2[1], m.h * 0.6), lerp(T.ink[2], T.ink2[2], m.h * 0.6)]; a = (0.12 + 0.75 * Math.pow(k, 1.2)) * (0.55 + 0.45 * m.j); }
        a *= 0.82 + 0.18 * Math.sin(tp * 2.2 + m.j * 47);
        const gl = m.rim ? 1 : (m.glyph + Math.floor(tp * 0.8 + m.j * 13)) % 3;
        // las marcas siguen el contorno de la campana, como un grabado
        const slope = (rAt(Math.min(1, m.h + 0.03)) - rAt(Math.max(0, m.h - 0.03))) / (0.06 * hb) * m.xr;
        glyph(x, y, swing + Math.PI / 2 - Math.atan(slope), mS * (0.55 + 0.4 * m.j), gl, col[0], col[1], col[2], Math.min(1, a));
      }
    }
  }
  /* Setas Amanita muscaria con la misma materia que el lirio: cuerpo translúcido, contorno fino
     y marcas de grabado; verrugas como puntos crema. Las esporas son marcas que flotan y se apagan. */
  drawSetas(ctx, K, ox, oy, T, mS, glyph0, sh) {
    if (!this.setas.length) return;
    const dk = this.dark, CAP = dk ? [224, 122, 92] : [181, 70, 42], CAPD = dk ? [255, 206, 180] : [110, 36, 20];
    const CREAM = dk ? [236, 228, 206] : [244, 236, 220], WART = [251, 243, 228];
    const B = this.base, M = T.myc;
    ctx.lineCap = 'round';
    for (const st of this.setas) {
      // hilo principal hasta la raíz: baja un poco bajo tierra y ondula; dos raicillas bajo el pie
      const x0 = st.x, y0g = st.y + 2, dx = B[0] - x0, sag = 10 + Math.abs(dx) * 0.08;
      ctx.strokeStyle = sh(M[0], M[1], M[2], 0.55); ctx.lineWidth = st.bud ? 0.6 : 0.85; ctx.beginPath();
      for (let i = 0; i <= 16; i++) { const t = i / 16, x = x0 + dx * t, y = lerp(y0g, B[1] + 2, t) + Math.sin(Math.PI * t) * sag + Math.sin(t * 9 + st.ph) * 1.6;
        i ? ctx.lineTo(ox + x * K, oy + y * K) : ctx.moveTo(ox + x * K, oy + y * K); }
      ctx.stroke();
      ctx.strokeStyle = sh(M[0], M[1], M[2], 0.38); ctx.lineWidth = 0.5; ctx.beginPath();
      for (const sd of [-1, 1]) { const L = st.R * 0.55; ctx.moveTo(ox + x0 * K, oy + y0g * K);
        ctx.quadraticCurveTo(ox + (x0 + sd * L * 0.4) * K, oy + (y0g + L * 0.25) * K, ox + (x0 + sd * L) * K, oy + (y0g + L * 0.45 + Math.sin(st.ph) * 3) * K); }
      ctx.stroke();
      ctx.fillStyle = sh(M[0], M[1], M[2], 0.7); ctx.beginPath(); ctx.arc(ox + x0 * K, oy + y0g * K, 1.4, 0, TAU); ctx.fill();
    }
    for (const st of this.setas) {
      const R = st.R, Hs = R * (st.bud ? 0.62 : 1.15), capH = R * (st.bud ? 0.95 : 0.6), RW = st.bud ? R * 0.7 : R;
      const a = 0.025 * Math.sin(this.ts * TAU / 6 + st.ph) + 0.03 * this.en * Math.sin(this.tr * 2.4 + st.ph);
      const ca = Math.cos(a), sa = Math.sin(a);
      const P = (lx, ly) => [ox + (st.x + lx * ca - ly * sa) * K, oy + (st.y + lx * sa + ly * ca) * K];
      const path = (pts) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
      // pie con volva (bulbo) en la base
      const sw = R * 0.13, foot = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10, w = sw * (1 + 0.55 * Math.pow(1 - t, 3)); foot.push(P(-w, -t * Hs)); }
      for (let i = 10; i >= 0; i--) { const t = i / 10, w = sw * (1 + 0.55 * Math.pow(1 - t, 3)); foot.push(P(w, -t * Hs)); }
      path(foot); ctx.closePath(); ctx.fillStyle = sh(CREAM[0], CREAM[1], CREAM[2], dk ? 0.42 : 0.92); ctx.fill();
      ctx.strokeStyle = sh(T.ink[0], T.ink[1], T.ink[2], dk ? 0.35 : 0.3); ctx.lineWidth = 0.6; ctx.stroke();
      // anillo: falda festoneada bajo el sombrero
      if (!st.bud) {
        const ry = -Hs * 0.74, ring = [];
        for (let i = 0; i <= 16; i++) { const u = -1 + 2 * i / 16; ring.push(P(u * sw * 1.9, ry + Math.abs(Math.sin((u + 1) * Math.PI * 2)) * R * 0.05 + R * 0.06)); }
        ring.push(P(sw, ry - R * 0.02)); ring.push(P(-sw, ry - R * 0.02));
        path(ring); ctx.closePath(); ctx.fillStyle = sh(CREAM[0], CREAM[1], CREAM[2], dk ? 0.5 : 0.95); ctx.fill(); ctx.stroke();
      }
      // láminas bajo el sombrero
      const y0 = -Hs;
      if (!st.bud) {
        ctx.strokeStyle = sh(T.ink[0], T.ink[1], T.ink[2], dk ? 0.3 : 0.22); ctx.lineWidth = 0.5; ctx.beginPath();
        for (let i = 0; i <= 12; i++) { const u = -0.95 + 1.9 * i / 12, A = P(u * sw * 1.2, y0 + R * 0.02), B = P(u * RW * 0.96, y0 + capH * 0.12); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); }
        ctx.stroke();
      }
      // sombrero: cúpula (en el botón, casi un huevo)
      const top = (u) => y0 + capH * 0.12 - capH * 1.12 * Math.pow(Math.max(0, 1 - u * u), st.bud ? 0.55 : 0.7);
      const cap = [];
      for (let i = 0; i <= 28; i++) { const u = -1 + 2 * i / 28; cap.push(P(u * RW, top(u))); }
      path(cap); ctx.closePath();
      ctx.fillStyle = sh(CAP[0], CAP[1], CAP[2], dk ? 0.72 : 0.9); ctx.fill();
      ctx.strokeStyle = sh(CAPD[0], CAPD[1], CAPD[2], dk ? 0.4 : 0.45); ctx.lineWidth = 0.6; ctx.stroke();
      // grabado: más denso hacia los bordes, siguiendo la curva
      for (const m of st.m) {
        const lit = 1 - Math.pow(Math.abs(m.u), 2); if (m.j < lit * 0.55) continue;
        const yy = lerp(y0 + capH * 0.1, top(m.u), 0.15 + m.v * 0.8), [x, y] = P(m.u * RW * 0.94, yy);
        const gl = (m.glyph + Math.floor(this.tp * 0.8 + m.j * 13)) % 3;
        glyph0(x, y, a + m.u * 0.9, mS * (0.5 + 0.35 * m.j), gl === 1 ? 2 : gl, sh(CAPD[0], CAPD[1], CAPD[2], (0.25 + 0.45 * (1 - lit)) * (0.82 + 0.18 * Math.sin(this.tp * 2.2 + m.j * 47))));
      }
      // verrugas
      for (const w of st.w) { const [x, y] = P(w.u * RW, lerp(y0 + capH * 0.12, top(w.u), w.v)); glyph0(x, y, 0, mS * w.r * (R / 46 + 0.6), 1, sh(WART[0], WART[1], WART[2], 0.95)); }
    }
    // esporas
    for (const p of this.spores) {
      if (p.t < 0) continue;
      const k = clamp(p.t / p.life, 0, 1), al = Math.pow(Math.sin(Math.PI * k), 0.7) * (p.full ? 0.9 : 0.75);
      const col = p.warm ? (dk ? [240, 150, 110] : [194, 86, 46]) : (dk ? WART : [150, 120, 80]);
      glyph0(ox + p.x * K, oy + p.y * K, p.ph, mS * p.s, p.glyph, sh(col[0], col[1], col[2], al));
    }
  }
}
