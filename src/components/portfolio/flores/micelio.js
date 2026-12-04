/* Micelio del portfolio: la red que conecta las secciones (como en la propuesta «Recorrido v3»).
   Cada sección tiene un ancla de la que brota micelio en un volumen 3D: filamentos que crecen
   con ramas de hasta tres generaciones, en tres planos de profundidad (lejos, foco, cerca)
   con perspectiva real al hacer scroll, y luces difusas de fondo. Los filamentos largos bajan
   hasta la sección siguiente, desde el tallo de la flor del Hero hasta la raíz del lirio.
   Junto a un texto no se corta: retrocede (más fino, más tenue, más frío) y sigue por detrás.
   Crece con el scroll y luego queda quieto. Canvas 2D, sin dependencias. Solo en el navegador. */
import { readPaused, stableVH, widthOnly } from "./motion";

function rng(seed) { let s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const DEPTH = 4.2;

const THEME = {
  // nodes: colores de los puntos finales (polen, lima/oliva, iris/pizarra, rubor)
  light: { near: [30, 42, 34], mid: [74, 90, 69], far: [68, 110, 130], node: [194, 86, 46], night: 0,
    nodes: [[194, 86, 46], [140, 132, 80], [68, 110, 130], [201, 154, 151]] },
  dark: { near: [237, 232, 210], mid: [184, 188, 160], far: [140, 150, 200], node: [229, 138, 92], night: 1,
    nodes: [[229, 138, 92], [214, 219, 140], [140, 150, 200], [201, 154, 151]] },
};
const KEEP_OUT = "header, main h1, main h2, main h3, main p, main li, main a, main button, main img, main article, main input, main textarea, main label";

/* Anclas: dónde brota el micelio en cada sección (x en fracción del ancho, y relativa a la sección).
   Fuentes en unidades U (≈ 160 px en escritorio), y hacia abajo; z > 0 hacia quien mira. */
const ANCHORS = [
  /* continuación de la flor: sus filamentos (los dibuja la flor) llegan al borde del Hero y aquí siguen,
     desde los mismos puntos, hacia «Sobre mí». Las fuentes se crean en layout() con el relevo. */
  { key: "stem", stem: true, src: [] },   // el micelio nace aquí, en el centro, bajo el tallo (ya no en el margen de «Sobre mí»)
  { key: "journey", sel: "#trayectoria", fx: 0.06, dy: 60, src: [
    { p: [-0.5, -1.2, -0.9], d: [1, 0.35, 0.1], len: 6, b: 0.0 },
    { p: [8.5, 0.5, -2.2], d: [-0.6, 1, 0.2], len: 5, b: 0.1 },
    { p: [9.6, 2.5, 1.4], d: [-0.3, 1, 0], len: 3.4, b: 0.25 },
  ], light: [[7.5, -0.8, -3.0, 2.2, [201, 154, 151]], [1.0, 3.0, -3.4, 2.0, [68, 110, 130]]] },
  { key: "projects", sel: "#proyectos", fx: 0.08, dy: 160, src: [
    { p: [-0.5, -1.5, -2.4], d: [1, 0.6, 0.2], len: 7, b: 0.0 },
    { p: [9.5, 0, -1.2], d: [-1, 0.5, 0.3], len: 5, b: 0.1 },
  ], light: [[2.0, 0.5, -3.2, 2.6, [140, 150, 200]], [8.4, 1.6, -2.4, 1.2, [229, 138, 92]]] },
  { key: "projects2", sel: "#proyectos", fx: 0.86, dy: 1300, src: [
    { p: [0, -1.0, -1.0], d: [-0.6, 1, 0.15], len: 5.5, b: 0.0 },
    { p: [-0.4, -0.6, 1.3], d: [-0.2, 1, 0], len: 3.2, b: 0.2 },
    { p: [-6, 1.5, -2.2], d: [0.5, 1, 0], len: 4, b: 0.15 },
  ] },
  { key: "contact", root: true, src: [   // raíz del lirio de Contacto
    { p: [-0.3, -3.2, -0.6], d: [0.15, 1, 0.1], len: 3.3, b: 0.0 },
    { p: [0, 0.05, -0.3], d: [-0.9, 0.35, 0], len: 3.6, b: 0.1 },
    { p: [0, 0.05, -0.6], d: [0.8, 0.4, -0.1], len: 2.6, b: 0.15 },
    { p: [0.4, 0.6, 1.0], d: [1, 0.2, 0], len: 2.2, b: 0.2 },
  ], light: [[-2.5, -1.5, -3.0, 2.2, [214, 219, 140]]] },
];

/* Filamentos en 3D: paseo con giro aleatorio y ramas de hasta tres generaciones (como en la propuesta) */
function makeMycelium(seed, sources, branchK = 1) {   // branchK: menos ramas con valores < 1
  const R = rng(seed), fils = []; let noiseK = 1;   // noiseK: lo que se tuerce el nervio principal de cada fuente (1 = normal)
  function grow(p, d, len, gen, birth, recede, op) {   // recede: se aleja y se apaga; op: opacidad propia (lo heredan sus ramas)
    const pts = [p], steps = Math.max(6, Math.floor(len / 0.05));
    for (let i = 0; i < steps; i++) {
      const nk = gen === 0 ? noiseK : 1; d = norm(add(d, [(R() - 0.5) * 0.32 * nk, (R() - 0.5) * 0.32 * nk, (R() - 0.5) * 0.22 * nk]));
      p = add(p, mul(d, 0.05)); pts.push(p);
      if (gen < 3 && i > 3 && i < steps - 3 && R() < [0.06, 0.05, 0.03][gen] * branchK) {
        const side = norm(add(d, [(R() - 0.5) * 1.6, (R() - 0.5) * 1.6, (R() - 0.5) * 1.2]));
        grow(p, side, len * (0.35 + R() * 0.25), gen + 1, birth + (i / steps) * 0.04, recede, op);
      }
    }
    fils.push({ pts, gen, birth, recede, op });
  }
  for (const s of sources) { noiseK = s.noise ?? 1; grow(s.p, norm(s.d), s.len, 0, s.b, !!s.recede, s.op ?? 1); }
  return fils;
}

/* Nervio de fondo que fluye entre secciones: camina hacia cada punto de paso (en el plano lejano) con algo
   de azar, deja ramitas cortas que acaban en un nodo de color y marca un nodo en cada punto de paso. */
function makeConnector(seed, start, waypoints) {
  const R = rng(seed), pts = [start], nodes = [], twigs = [];
  const main = { pts, gen: 0, birth: 0, guided: true, nodes, n: 2 };
  let p = start, d = [0, 1, 0], wi = 0;
  for (let guard = 0; guard < 5000 && wi < waypoints.length; guard++) {
    const w = waypoints[wi], to = [w[0] - p[0], w[1] - p[1], w[2] - p[2]];
    if (Math.hypot(to[0], to[1], to[2]) < 0.25) { nodes.push({ i: pts.length - 1, c: (wi + seed) % 4 }); wi++; continue; }
    d = norm(add(mul(d, 0.86), add(mul(norm(to), 0.14), [(R() - 0.5) * 0.18, (R() - 0.5) * 0.12, (R() - 0.5) * 0.08])));
    p = add(p, mul(d, 0.05)); pts.push(p);
    if (pts.length % 40 === 0 && R() < 0.3) {
      let q = p, e = norm(add(d, [(R() - 0.5) * 2, (R() - 0.5) * 1.2, (R() - 0.5) * 0.6]));
      const tp = [q], steps = 8 + Math.floor(R() * 14);
      for (let k = 0; k < steps; k++) { e = norm(add(e, [(R() - 0.5) * 0.4, (R() - 0.5) * 0.4, (R() - 0.5) * 0.2])); q = add(q, mul(e, 0.05)); tp.push(q); }
      twigs.push({ pts: tp, gen: 1, birth: 0, twigOf: main, from: pts.length - 1, c: Math.floor(R() * 4) });
    }
  }
  return [main, ...twigs];
}

export class Micelio {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext("2d");
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.paused = readPaused();
    this.dark = document.documentElement.classList.contains("dark");
    let seed = 11;
    this.groups = ANCHORS.map((a) => ({ a, fils: makeMycelium(seed++, a.src), shown: 0, at: null }));
    this.stale = true; this.K = []; this.kAt = -1e9; this.raf = 0; this.last = performance.now();
    /* Pantallas táctiles: «franja». El lienzo no va fijo a la pantalla (redibujado en cada scroll, que en móvil
       siempre llega tarde respecto al scroll del sistema y hacía saltar la red), sino dentro de la página: una franja
       de 3 pantallas que el navegador desplaza con el texto sin JavaScript. Solo se repinta al crecer el micelio o al
       recolocar la franja cuando el scroll se acerca a su borde. Sin la perspectiva ligada al scroll (skill
       «animation-performance»: el movimiento ligado al scroll fuera del hilo principal). */
    this.band = matchMedia("(hover: none) and (pointer: coarse)").matches || /[?&]franja\b/.test(location.search);   // ?franja: probarla en el ordenador
    this.bandTop = -1; this.bandH = 0; this.dirty = true;
    /* Profundidad en la franja: tres lienzos, uno por plano (fondo, foco, cerca). El de foco va con la página; el de
       fondo y el de cerca se desplazan con una animación CSS ligada al scroll (animation-timeline), que el navegador
       mueve en el compositor, al ritmo exacto del dedo: el paralaje de la perspectiva de escritorio sin redibujar
       en cada scroll (skill «animation-performance»: transform, fuera del hilo principal). Sin soporte, plano. */
    this.layers = [{ name: "mid", cv: canvas, ctx: this.ctx, sL: 1 }];
    if (this.band) {
      const par = !this.reduced && typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");
      const mk = (name, z, before) => {
        const c = canvas.cloneNode(false); canvas.parentNode.insertBefore(c, before ? canvas : canvas.nextSibling);
        if (par) c.classList.add("myc-par");
        return { name, cv: c, ctx: c.getContext("2d"), sL: par ? DEPTH / (DEPTH - z) : 1 };
      };
      this.layers = [mk("far", -1.6, true), this.layers[0], mk("near", 1, false)];
      for (const L of this.layers) Object.assign(L.cv.style, { position: "absolute", inset: "auto", left: "0", top: "0", width: "100%" });
    }
    this.request = () => { if (!this.raf) this.raf = requestAnimationFrame(this.loop); };
    this.relayout = () => { this.stale = true; this.kAt = -1e9; this.bandTop = -1; this.dirty = true; this.request(); };
    this.loop = this.loop.bind(this);
    addEventListener("scroll", this.request, { passive: true });
    this.onWinResize = widthOnly(this.relayout); addEventListener("resize", this.onWinResize);
    addEventListener("fv-root", this.relayout);
    this.ro = new ResizeObserver(this.relayout); this.ro.observe(document.body);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(this.relayout);
    this.request();
  }
  destroy() {
    cancelAnimationFrame(this.raf); this.raf = 0;
    removeEventListener("scroll", this.request); removeEventListener("resize", this.onWinResize); removeEventListener("fv-root", this.relayout); this.ro.disconnect();
    for (const L of this.layers) if (L.cv !== this.cv) L.cv.remove();
  }
  setPaused(p) { this.paused = p; this.dirty = true; this.request(); }
  setDark(d) { this.dark = d; this.dirty = true; this.request(); }

  /* posición de cada ancla en coordenadas de página */
  layout() {
    if (!this.stale) return;
    this.stale = false;
    /* alto estable del lienzo (CSS 100lvh): en móvil innerHeight cambia al esconderse la barra del navegador y, con él,
       el tamaño del lienzo y el centro de la perspectiva, así que toda la red saltaba al hacer scroll */
    this.vh = this.band ? stableVH() : this.cv.clientHeight || stableVH();   // en la franja, el lienzo mide 3 pantallas
    const sy = scrollY, vw = innerWidth;
    const hero = document.querySelector("#inicio");
    this.top = hero ? hero.getBoundingClientRect().bottom + sy : 0;   // el Hero es de la flor: aquí no se dibuja
    for (const g of this.groups) {
      const a = g.a; g.at = null;
      if (a.root) {
        const lily = document.querySelector(".fv-lily-anchor");
        if (!lily) continue;
        const [bw, bh] = ((lily.dataset && lily.dataset.box) || "520,660").split(",").map(Number);   // caja de diseño del lirio
        const lr = lily.getBoundingClientRect(), K = Math.min(lr.width / bw, lr.height / bh);
        if (!K) continue;
        const b = ((lily.dataset && lily.dataset.base) || "330,610").split(",").map(Number);
        g.at = [lr.left + (lr.width - bw * K) / 2 + b[0] * K, lr.top + sy + (lr.height - bh * K) + b[1] * K];
        continue;
      }
      if (a.stem) {
        /* Relevo con la flor: cada filamento del Hero termina en un punto (x, y, dirección) que publica
           la flor; aquí nace un filamento desde ese mismo punto y en esa dirección (z = 0: sin salto de
           perspectiva). Solo se regenera cuando aparece un filamento nuevo, para que no dé saltos. */
        const fa = document.querySelector(".fv-anchor"), hero = document.querySelector("#inicio");
        const hand = fa && fa._handoff;
        if (!hand || !hand.length || !hero) continue;
        const hr = hero.getBoundingClientRect(), vh = stableVH();
        const U = clamp(Math.min(vw * 0.11, Math.min(vh, 1000) * 0.2), 64, 180);
        g.at = [hr.left, hr.top + sy];
        // el orden de las secciones cambia en móvil (Proyectos primero): entra en la clave para rehacer los nervios de fondo
        const order = ["#sobre-mi", "#trayectoria", "#proyectos", "#contacto"].map((s) => { const e = document.querySelector(s); return e ? Math.round((e.getBoundingClientRect().top + sy) / 50) : 0; }).join(",");
        const docH = Math.round(document.documentElement.scrollHeight / 400), key = `${Math.round(U)}|${vw}|${docH}|${order}`;   // sin la x del tallo: su balanceo no rehace la red (solo el tamaño de la página)
        if (key !== g.key) {
          /* Desde el final del tallo, en tres planos de profundidad:
             - la continuación del tallo y dos nervios en el plano del foco (con ramas);
             - dos nervios que vienen hacia delante (z > 0,7: gruesos y desenfocados, por encima de todo);
             - dos nervios de fondo (z < 0): bajan por toda la página uniendo puntos de cada sección,
               con ramitas y nodos de colores. Crecen a medida que se hace scroll. */
          const h = hand[0], p0 = [h[0] / U, h[1] / U, 0];
          const fils = makeMycelium(77, [
            // primer ramo: se abre hacia los lados y se aleja en profundidad (z < 0), apagándose
            // continuación del tallo: en escritorio baja larga y casi recta antes de abrirse (la flor está a la derecha)
            vw >= 1024 ? { p: p0, d: [h[2], h[3], 0], len: 5.2, b: 0, noise: 0.35 } : { p: p0, d: [h[2], h[3], 0], len: 2.2, b: 0 },
            // nervios laterales: el inicio de la red, sutiles y cada uno con su transparencia; se alejan y se apagan
            { p: p0, d: [1, 0.35, -0.7], len: 4.6, b: 0.04, recede: true, op: 0.8 },
            { p: p0, d: [0.8, 0.6, -1.1], len: 3.8, b: 0.07, recede: true, op: 0.4 },
            { p: p0, d: [0.6, 1, -0.15], len: 3.0, b: 0.06, recede: true, op: 0.55 },
            { p: p0, d: [-1, 0.35, -0.7], len: 4.6, b: 0.05, recede: true, op: 0.65 },
            { p: p0, d: [-0.8, 0.55, -1.1], len: 3.8, b: 0.08, recede: true, op: 0.35 },
            { p: p0, d: [-0.65, 1, 0.1], len: 2.8, b: 0.09, recede: true, op: 0.5 },
            // los gruesos que vienen hacia delante, como antes pero más cortos
            { p: p0, d: [0.35, 0.8, 1.1], len: 1.4, b: 0.1 },
            { p: p0, d: [-0.3, 0.9, 1.0], len: 1.2, b: 0.12 },
          ], 0.5);   // la mitad de ramas: menos nervios
          const secs = ["#sobre-mi", "#trayectoria", "#proyectos", "#contacto"].map((s) => document.querySelector(s));
          if (secs.every(Boolean)) {
            // por posición en la página: los nervios bajan sección a sección, sea cual sea el orden
            const S = secs.map((e) => { const r = e.getBoundingClientRect(); return [r.top + sy, r.height]; }).sort((a, b) => a[0] - b[0]);
            const W = (fx, si, fy, z) => [(vw * fx - g.at[0]) / U, (S[si][0] + S[si][1] * fy - g.at[1]) / U, z];
            fils.push(...makeConnector(5, p0, [W(0.84, 0, 0.45, -1.3), W(0.1, 1, 0.5, -1.4), W(0.9, 2, 0.25, -1.3), W(0.1, 2, 0.6, -1.5), W(0.82, 3, 0.35, -1.3)]));
            fils.push(...makeConnector(6, p0, [W(0.12, 0, 0.7, -1.9), W(0.92, 1, 0.35, -2.0), W(0.12, 2, 0.4, -1.9), W(0.88, 2, 0.8, -2.0), W(0.18, 3, 0.5, -1.9)]));
          }
          for (const f of fils) f.free = true;   // nace en el relevo, dentro del Hero: fundido leve (join)
          // se conserva lo ya crecido: si la página cambia de alto (imágenes, acordeones), la red se rehace sin volver a empezar
          g.fils = fils; g.key = key;
          g.light = [[h[0] / U + 2.4, h[1] / U + 2.6, -3.0, 2.2, [140, 150, 200]]];   // luz difusa bajo el tallo
        }
        continue;
      }
      const el = document.querySelector(a.sel); if (!el) continue;
      const r = el.getBoundingClientRect();
      g.at = a.center ? [r.left + r.width / 2, r.top + sy + r.height / 2] : [vw * a.fx, r.top + sy + a.dy];
    }
  }
  keepouts(now, sy) {
    if (now - this.kAt < 500) return this.K;
    this.kAt = now; const K = [];
    /* posición final de cada texto: si está entrando (.fv-reveal desplazado desde un lado), se le resta el
       desplazamiento de ese momento; si no, los filamentos se ocultaban y reaparecían a saltos */
    const shift = new Map();
    const off = (el) => {
      const rv = el.closest(".fv-reveal"); if (!rv) return [0, 0];
      if (!shift.has(rv)) { const m = new DOMMatrixReadOnly(getComputedStyle(rv).transform === "none" ? undefined : getComputedStyle(rv).transform); shift.set(rv, [m.m41, m.m42]); }
      return shift.get(rv);
    };
    document.querySelectorAll(KEEP_OUT).forEach((el) => {
      const r = el.getBoundingClientRect(); if (r.width === 0) return;
      const [dx, dy] = off(el);
      K.push([r.left - dx - 16, r.top - dy + sy - 12, r.right - dx + 16, r.bottom - dy + sy + 12]);
    });
    return (this.K = K);
  }

  loop(now) {
    this.raf = 0;
    const dt = clamp((now - this.last) / 1000, 0, 0.1); this.last = now;   // tope 0,1 s: en móvil lento no va a cámara lenta
    this.layout();
    const vh = this.vh || stableVH(), sy = scrollY, still = this.paused || this.reduced;
    let animating = false;
    for (const g of this.groups) {
      if (!g.at) continue;
      // avance de cada grupo según su ancla en pantalla; nunca retrocede
      const target = still ? 1 : clamp((vh * 0.95 - (g.at[1] - sy)) / (vh * 0.9), 0, 1);
      const goal = Math.max(g.shown, target);
      if (still) g.shown = goal;
      else if (goal > g.shown) { g.shown = Math.min(goal, g.shown + Math.max(0.002, (goal - g.shown) * Math.min(1, dt * 2.6))); if (g.shown < goal - 0.001) animating = true; else g.shown = goal; }
    }
    const U = clamp(Math.min(innerWidth * 0.11, Math.min(vh, 1000) * 0.2), 64, 180);
    if (this.advance(U, sy, vh, still)) this.dirty = true;
    if (!this.band) { try { this.draw(now, sy, vh); } catch (e) { /* el fondo nunca rompe la página */ } }
    else {
      // franja: 3 pantallas (una por encima y dos por debajo), recolocada al acercarse a uno de sus bordes
      // (margen 0,45 pantallas: los planos de fondo y de cerca se desplazan respecto a la página)
      const docH = document.documentElement.scrollHeight, H = Math.min(docH, Math.round(vh * 3));
      const edge = vh * 0.45, low = this.bandTop, high = this.bandTop + this.bandH;
      if (this.bandTop < 0 || this.bandH !== H || (sy < low + edge && low > 0) || (sy + vh > high - edge && high < docH)) {
        this.bandH = H; this.bandTop = Math.round(clamp(sy - vh, 0, Math.max(0, docH - H)));
        for (const L of this.layers) { L.cv.style.top = this.bandTop + "px"; L.cv.style.height = H + "px"; }
        this.dirty = true;
      }
      // cada plano se repinta solo si ha cambiado lo suyo (crecimiento) o la franja
      const sig = this.signatures();
      for (const L of this.layers) {
        if (!this.dirty && sig[L.name] === L.sig) continue;
        L.sig = sig[L.name];
        try { this.draw(now, sy, vh, L); } catch (e) { /* el fondo nunca rompe la página */ }
      }
      this.dirty = false;
    }
    if (animating) this.raf = requestAnimationFrame(this.loop);
  }

  /* plano de cada filamento en la franja: los nervios de fondo (y sus ramitas) atrás, los gruesos que vienen hacia
     delante encima, el resto con la página */
  layerOf(f) {
    if (f.ly) return f.ly;
    return (f.ly = f.guided || f.twigOf ? "far" : f.pts[f.pts.length >> 1][2] > 0.7 ? "near" : "mid");
  }
  /* cuántos puntos de un filamento se ven ahora */
  nOf(g, f) {
    if (f.guided) return f.n;   // nervio de fondo: su avance con el scroll se calcula en advance()
    if (f.twigOf) return Math.floor(f.pts.length * clamp((f.twigOf.n - f.from) / 25, 0, 1));
    return Math.floor(f.pts.length * clamp((g.shown - f.birth - f.gen * 0.08) / 0.55, 0, 1));
  }
  /* huella de lo que se ve en cada plano: si no cambia, ese lienzo no se repinta */
  signatures() {
    const s = { far: 0, mid: 0, near: 0 };
    for (const g of this.groups) {
      if (!g.at || g.shown <= 0) continue;
      if (g.light || g.a.light) s.far += Math.round(g.shown * 400) * 7919;   // las luces del fondo se encienden con el grupo
      for (const f of g.fils) s[this.layerOf(f)] += this.nOf(g, f);
    }
    return s;
  }

  /* avance de los nervios de fondo según la pantalla real (no la franja); devuelve si ha cambiado algo */
  advance(U, sy, vh, still) {
    let changed = false;
    for (const g of this.groups) {
      if (!g.at || g.shown <= 0) continue;
      const gy = g.at[1] - sy; if (!g.a.stem && (gy < -12 * U || gy > vh + 5 * U)) continue;
      for (const f of g.fils) {
        if (!f.guided) continue;
        const lim = still ? Infinity : sy + vh * 0.92;
        let m = f.n; while (m < f.pts.length && g.at[1] + f.pts[m][1] * U <= lim) m++;
        const n = Math.max(f.n, Math.min(m, Math.floor(f.pts.length * clamp(g.shown / 0.3, 0, 1)) || 2));
        if (n !== f.n) { f.n = n; changed = true; }
      }
    }
    return changed;
  }

  /* Todo se calcula en coordenadas de pantalla con el scroll sy. Escritorio: el lienzo es la pantalla (y0..y1 = 0..vh).
     Franja (L = plano): el lienzo cubre la franja, y0..y1 en esas mismas coordenadas; la y de cada punto usa la escala
     del plano (sL) y no la suya, y el plano se desplaza (1 − sL) px por cada px de scroll (variables --myc-p0/--myc-p1,
     animación en styles.css). Así su posición en pantalla es la de la perspectiva para cualquier scroll, también el
     del compositor, que va por delante del de JavaScript: no hay que redibujar al hacer scroll. */
  draw(now, sy, vh, L) {
    const cv = L ? L.cv : this.cv, ctx = L ? L.ctx : this.ctx, vw = innerWidth;
    const y0 = L ? this.bandTop - sy : 0, y1 = L ? y0 + this.bandH : vh;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const W = Math.round(vw * dpr), H = Math.round((y1 - y0) * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(dpr, 0, 0, dpr, 0, -y0 * dpr);
    if (L && L.sL !== 1) { const k = 1 - L.sL; cv.style.setProperty("--myc-p0", (k * -sy).toFixed(2) + "px"); cv.style.setProperty("--myc-p1", (k * (100000 - sy)).toFixed(2) + "px"); }
    const T = this.dark ? THEME.dark : THEME.light;
    const U = clamp(Math.min(vw * 0.11, Math.min(vh, 1000) * 0.2), 64, 180);
    const flat = this.reduced, cx = vw / 2, cy = vh / 2, sL = L ? L.sL : 0;
    const proj = (at, p) => {
      const s = DEPTH / (DEPTH - p[2]), ax = at[0] + p[0] * U, ay = at[1] - sy + p[1] * U;
      return flat ? [ax, ay, s] : [cx + (ax - cx) * s, cy + (ay - cy) * (sL || s), s];
    };
    const all = this.keepouts(now, sy), K = [];
    for (const k of all) if (k[3] - sy > y0 - 60 && k[1] - sy < y1 + 60) K.push([k[0], k[1] - sy, k[2], k[3] - sy]);
    const behind = (x, y) => {
      let b = 0;
      for (let i = 0; i < K.length; i++) {
        const k = K[i], d = Math.hypot(Math.max(k[0] - x, 0, x - k[2]), Math.max(k[1] - y, 0, y - k[3]));
        if (d < 60) { b = Math.max(b, 1 - d / 60); if (b === 1) return 1; }
      }
      return b;
    };
    // aparece justo en el borde del Hero, donde se desvanece el micelio del tallo
    /* En el Hero solo está la flor: el micelio de la página empieza en su borde inferior (enter). La única
       excepción es la continuación del tallo (f.free): nace en el relevo, en la línea del tallo, pero solo se ve
       a partir del borde del Hero (join), así no pisa el final del tallo, que se difumina antes. */
    // móvil: el micelio asoma ya bajo la lista de áreas del Hero (50 px antes del borde) con un fundido largo,
    // sin bloque oscuro ni corte; escritorio y tablet, como estaban
    const mob = vw <= 760, topY = this.top - sy, t0 = mob ? topY - 50 : topY;
    const enter = (y) => smooth(t0, t0 + (mob ? 170 : 120), y);
    const join = mob ? (y) => smooth(t0, t0 + 110, y) : (y) => smooth(topY - 45, topY + 25, y);
    if (Math.min(t0, topY - 45) > y1) return;          // todavía en el Hero: no hay nada que dibujar
    const clipTop = Math.max(y0, mob ? t0 - 2 : topY - 45);
    ctx.save(); ctx.beginPath(); ctx.rect(0, clipTop, vw, y1 - clipTop); ctx.clip();   // nada por encima del arranque (en móvil, bajo la lista)
    const col = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a.toFixed(3) + ")";
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

    // luces difusas del fondo (bokeh): dan la profundidad de la propuesta
    for (const g of this.groups) {
      const lights = g.light || g.a.light;
      if (!g.at || !lights || (L && L.name !== "far")) continue;   // franja: las luces van en el plano de fondo
      for (const [x, y, z, r, c] of lights) {
        const [sx, sy2, s] = proj(g.at, [x, y, z]), rad = r * U * s;
        if (sy2 + rad < y0 || sy2 - rad > y1) continue;
        const gr = ctx.createRadialGradient(sx, sy2, 0, sx, sy2, rad);
        gr.addColorStop(0, col(c, (0.11 + T.night * 0.06) * g.shown * enter(sy2))); gr.addColorStop(1, col(c, 0));
        ctx.fillStyle = gr; ctx.fillRect(sx - rad, sy2 - rad, rad * 2, rad * 2);
      }
    }

    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const near = [];
    const drawFil = (at, f, n) => {
      const W0 = [1.15, 0.8, 0.55, 0.42][Math.min(f.gen, 3)], genK = 0.8 + 0.2 * (1 - f.gen / 3);
      let prev = proj(at, f.pts[0]), key = "", open = false, bLast = -1;
      const flush = () => { if (open) { ctx.stroke(); open = false; } key = ""; };
      for (let i = 1; i < n; i++) {
        const cur = proj(at, f.pts[i]);
        if ((prev[1] < y0 - 40 && cur[1] < y0 - 40) || (prev[1] > y1 + 40 && cur[1] > y1 + 40)) { flush(); prev = cur; continue; }
        const z = f.pts[i][2];
        let c, a, w;
        if (z > 0.7) { c = T.near; a = 0.07; w = W0 * 7 * cur[2]; }                     // cerca: grueso y difuso
        else {
          if (i % 2 === 1 || bLast < 0) bLast = behind((prev[0] + cur[0]) / 2, (prev[1] + cur[1]) / 2);   // cada dos tramos basta
          const b = bLast;
          if (z < -0.6) { c = T.far; a = 0.2; w = W0 * 0.6 * cur[2]; }                  // lejos: fino y frío
          else { c = T.mid; a = 0.42; w = W0 * cur[2]; }                                // foco (menos contraste)
          if (b > 0) { c = mix(c, T.far, 0.6 * b); a *= 1 - 0.72 * b; w *= 1 - 0.45 * b; }  // junto al texto: se va al fondo
        }
        a *= genK * (f.free ? join(cur[1]) : enter(cur[1]));
        if (f.recede) a *= 1 - 0.85 * smooth(0.25, 1, i / f.pts.length);   // el primer ramo se difumina al alejarse
        if (f.op !== undefined) a *= f.op;                                    // cada nervio con su transparencia
        if (a < 0.004) { flush(); prev = cur; continue; }
        const nk = col(c, Math.round(a * 60) / 60) + "|" + Math.round(w * 8) / 8;
        if (nk !== key) { flush(); key = nk; const j = nk.lastIndexOf("|"); ctx.strokeStyle = nk.slice(0, j); ctx.lineWidth = +nk.slice(j + 1); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); open = true; }
        ctx.lineTo(cur[0], cur[1]);
        prev = cur;
      }
      flush();
      // punta: nodo de crecimiento o de polen
      const last = f.pts[f.pts.length - 1];
      if (n === f.pts.length && f.gen >= 1 && (f.twigOf || (last[2] > -0.6 && last[2] < 0.7))) {
        const tip = proj(at, last); if (tip[1] < y0 - 10 || tip[1] > y1 + 10) return;
        const k = (1 - 0.7 * behind(tip[0], tip[1])) * (f.free ? join(tip[1]) : enter(tip[1])) * (f.recede ? 0.3 : 1); if (k < 0.05) return;
        // puntos finales de varios colores: polen, lima, iris y rubor
        const c = f.twigOf ? T.nodes[f.c] : f.gen === 1 && f.pts.length % 5 === 0 ? T.nodes[f.pts.length % 4] : null;
        ctx.fillStyle = c ? col(c, 0.7 * k) : col(T.mid, 0.55 * k);
        ctx.beginPath(); ctx.arc(tip[0], tip[1], (c ? 2.8 : 1.8) * tip[2], 0, TAU); ctx.fill();
      }
      // nodos en los puntos de paso de los nervios de fondo (con un halo suave)
      if (f.nodes) for (const nd of f.nodes) {
        if (nd.i >= n) break;
        const q = proj(at, f.pts[nd.i]); if (q[1] < y0 - 20 || q[1] > y1 + 20) continue;
        const k = (1 - 0.6 * behind(q[0], q[1])) * join(q[1]), c = T.nodes[nd.c];
        ctx.fillStyle = col(c, 0.14 * k); ctx.beginPath(); ctx.arc(q[0], q[1], 8 * q[2], 0, TAU); ctx.fill();
        ctx.fillStyle = col(c, 0.65 * k); ctx.beginPath(); ctx.arc(q[0], q[1], 3.4 * q[2], 0, TAU); ctx.fill();
      }
    };
    for (const g of this.groups) {
      if (!g.at || g.shown <= 0) continue;
      // grupo lejos de la pantalla: nada que dibujar
      // (el grupo del tallo no se descarta: sus nervios de fondo recorren toda la página)
      const gy = g.at[1] - sy; if (!g.a.stem && (gy < y0 - 12 * U || gy > y1 + 5 * U)) continue;
      for (const f of g.fils) {
        if (L && this.layerOf(f) !== L.name) continue;   // franja: cada plano en su lienzo
        const n = this.nOf(g, f);
        if (n < 2) continue;
        if (!L && f.pts[n >> 1][2] > 0.7) { near.push([g.at, f, n]); continue; }
        drawFil(g.at, f, n);
      }
    }
    for (const [at, f, n] of near) drawFil(at, f, n);   // el plano cercano, encima de todo
    ctx.restore();
  }
}
