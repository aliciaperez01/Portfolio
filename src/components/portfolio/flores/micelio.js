/* Micelio del portfolio: la red que conecta las secciones.
   Nace del tallo de la flor del Hero, recorre la página por los márgenes —cruzando de un lado a otro
   en los huecos entre secciones— y termina en la raíz del lirio de Contacto.
   Tres planos de profundidad (lejos, foco, cerca) con parallax real al hacer scroll.
   Nunca pasa por encima de textos, botones ni navegación: se desvanece antes (zonas de respeto).
   Crece a medida que se baja por la página y luego queda quieto. Canvas 2D, sin dependencias.
   Solo se instancia en el navegador (useEffect). */
import { readPaused } from "./motion";

function rng(seed) { let s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const DEPTH = 4.2;

/* Paleta Herbario de luz por plano: cerca (difuso), foco, lejos, nodo activo */
const THEME = {
  light: { near: [30, 42, 34], mid: [74, 90, 69], far: [68, 110, 130], node: [194, 86, 46] },
  dark: { near: [237, 232, 210], mid: [184, 188, 160], far: [140, 150, 200], node: [229, 138, 92] },
};
/* Elementos que el micelio respeta */
const KEEP_OUT = "header, main h1, main h2, main h3, main p, main li, main a, main button, main img, main article";
/* Recorrido: secciones en orden. El hilo cruza de margen en el hueco superior de cada una. */
const SECTIONS = ["#sobre-mi", "#proyectos", "#habilidades", "#trayectoria", "#contacto"];

export class Micelio {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext("2d");
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.paused = readPaused();
    this.dark = document.documentElement.classList.contains("dark");
    this.fils = []; this.nodes = []; this.layoutKey = ""; this.pageH = 0;
    this.grownY = 0; this.raf = 0; this.dirty = true; this.last = performance.now();
    this.request = () => { this.dirty = true; if (!this.raf) this.raf = requestAnimationFrame(this.loop); };
    this.loop = this.loop.bind(this);
    addEventListener("scroll", this.request, { passive: true });
    addEventListener("resize", this.request);
    this.ro = new ResizeObserver(this.request); this.ro.observe(document.body);
    // si el tamaño de las fuentes cambia la maquetación, se recalcula
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(this.request);
    this.request();
  }
  destroy() {
    cancelAnimationFrame(this.raf); this.raf = 0;
    removeEventListener("scroll", this.request); removeEventListener("resize", this.request); this.ro.disconnect();
  }
  setPaused(p) { this.paused = p; this.request(); }
  setDark(d) { this.dark = d; this.request(); }

  /* ---------------------------------------------------------- geometría (coordenadas de página) */
  layout() {
    const sy = scrollY, vw = innerWidth, mobile = vw < 760;
    const hero = document.querySelector("#inicio"), anchor = document.querySelector(".fv-anchor");
    const lily = document.querySelector(".fv-lily-anchor") || document.querySelector(".fv-lily");
    const secs = SECTIONS.map((s) => document.querySelector(s)).filter(Boolean);
    if (!hero || !secs.length) return false;
    const key = [vw, document.documentElement.scrollHeight, ...secs.map((s) => Math.round(s.getBoundingClientRect().top + sy))].join(",");
    if (key === this.layoutKey) return true;
    this.layoutKey = key; this.pageH = document.documentElement.scrollHeight;

    const hr = hero.getBoundingClientRect(), ar = anchor ? anchor.getBoundingClientRect() : hr;
    const margin = mobile ? 12 : clamp((vw - 1280) / 2 + 30, 26, 150);   // centro del margen libre
    const L = margin * 0.55, Rx = vw - margin * 0.55;
    // puntos de paso: tallo del Hero → márgenes alternos → raíz del lirio
    const wp = [[ar.left + ar.width / 2, hr.bottom + sy - 30]];
    let side = 0;
    for (let i = 0; i < secs.length; i++) {
      const r = secs[i].getBoundingClientRect(), top = r.top + sy, h = r.height, x = side ? Rx : L;
      const band = clamp(h * 0.05, 40, 70);
      wp.push([x, top + band]);                              // entra por el hueco superior
      wp.push([x + (side ? -1 : 1) * 8, top + h * 0.5]);     // baja por el margen
      if (i < secs.length - 1) wp.push([x, top + h - band]); // llega al hueco inferior y cruza al otro lado
      side = 1 - side;
    }
    // en Contacto baja por el hueco inferior antes de ir a la raíz del lirio (sin cruzar los enlaces)
    const lastR = secs[secs.length - 1].getBoundingClientRect();
    const lastX = wp[wp.length - 1][0];
    let end;
    if (lily) {
      const lr = lily.getBoundingClientRect(), K = Math.min(lr.width / 520, lr.height / 660);
      const b = ((lily.dataset && lily.dataset.base) || "330,610").split(",").map(Number);
      end = [lr.left + (lr.width - 520 * K) / 2 + b[0] * K, lr.top + sy + (lr.height - 660 * K) + b[1] * K];
    } else {
      const c = secs[secs.length - 1].getBoundingClientRect(); end = [Rx, c.bottom + sy - 60];
    }
    wp.push([lastX, Math.max(wp[wp.length - 1][1] + 40, lastR.bottom + sy - 70)]);
    wp.push([(lastX + end[0]) / 2, Math.max(end[1], lastR.bottom + sy - 70) + 20]);
    wp.push(end);
    this.minY = hr.bottom + sy - 60;
    this.end = end;

    const R = rng(23), fils = [], nodes = [];
    const step = 11;
    // grow: paseo aleatorio guiado hacia los puntos de paso
    const walk = (p, ang, targets, z, gen, maxLen, wander) => {
      const pts = [[p[0], p[1], z]]; let x = p[0], y = p[1], ti = 0, len = 0, tries = 0, budget = 0;
      while (ti < targets.length && len < maxLen) {
        const t = targets[ti], dx = t[0] - x, dy = t[1] - y, dist = Math.hypot(dx, dy);
        if (!budget) budget = dist / step * 3 + 60;
        if (dist < step * 2 || ++tries > budget) { ti++; tries = 0; budget = 0; continue; }
        const want = Math.atan2(dy, dx);
        let diff = ((want - ang + Math.PI) % TAU + TAU) % TAU - Math.PI;
        ang += diff * (dist < 160 ? 0.22 : 0.09) + (R() - 0.5) * wander;
        x += Math.cos(ang) * step; y += Math.sin(ang) * step; z += (R() - 0.5) * 0.02;
        pts.push([x, y, z]); len += step;
      }
      return pts;
    };
    const branch = (from, ang, length, z, gen) => {
      const pts = [[from[0], from[1], z]]; let x = from[0], y = from[1];
      const n = Math.max(4, Math.floor(length / step));
      for (let i = 0; i < n; i++) {
        ang += (R() - 0.5) * 0.34; x += Math.cos(ang) * step; y += Math.sin(ang) * step; z += (R() - 0.5) * 0.03;
        pts.push([x, y, z]);
        if (gen < 2 && i > 2 && i < n - 2 && R() < 0.09) {
          const s = R() < 0.5 ? -1 : 1;
          fils.push({ pts: branch([x, y], ang + s * (0.45 + R() * 0.5), length * (0.4 + R() * 0.25), z, gen + 1), gen: gen + 1 });
          nodes.push({ x, y, z, ring: true });
        }
      }
      if (gen >= 1 && R() < 0.45) nodes.push({ x, y, z, polen: gen === 1 && R() < 0.18 });
      return pts;
    };

    // 1 · hilo principal (plano de foco): conecta las dos flores atravesando todas las secciones
    const trunk = walk(wp[0], Math.PI / 2, wp.slice(1), 0, 0, 1e6, 0.28);
    fils.push({ pts: trunk, gen: 0, trunk: true });
    // nodos de polen donde el hilo entra en cada sección: puntos de conexión
    for (let i = 1; i < wp.length - 1; i += 3) nodes.push({ x: wp[i][0], y: wp[i][1], z: 0, polen: true, big: true });
    nodes.push({ x: end[0], y: end[1], z: 0, polen: true, big: true });

    // 2 · ramas que exploran alrededor del hilo (se apagan solas al acercarse al texto)
    const every = mobile ? 34 : 18;
    for (let i = 8; i < trunk.length - 8; i += every + Math.floor(R() * every)) {
      const p = trunk[i], q = trunk[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const s = p[0] < vw / 2 ? 1 : -1;                    // hacia el interior o hacia el borde
      const out = R() < 0.55 ? -s : s;
      fils.push({ pts: branch(p, a + out * (0.6 + R() * 0.6), (mobile ? 70 : 110) + R() * 120, 0, 1), gen: 1 });
      nodes.push({ x: p[0], y: p[1], z: 0, ring: true });
    }

    // 3 · red lejana: hilos tenues que cruzan secciones en el fondo (parallax lento)
    const farN = mobile ? 3 : 6, H = this.pageH;
    for (let k = 0; k < farN; k++) {
      const y0 = this.minY + (H - this.minY) * (k / farN) + R() * 200;
      const x0 = R() < 0.5 ? -20 : vw + 20, x1 = x0 < 0 ? vw * (0.55 + R() * 0.4) : vw * (0.05 + R() * 0.4);
      const z = -1.4 - R() * 1.2;
      const pts = walk([x0, y0], x0 < 0 ? 0.4 : Math.PI - 0.4, [[x1, y0 + 500 + R() * 500], [x0 < 0 ? vw + 40 : -40, y0 + 1100 + R() * 600]], z, 0, 2600, 0.36);
      fils.push({ pts, gen: 0, far: true });
      for (let i = 10; i < pts.length - 6; i += 40 + Math.floor(R() * 30))
        fils.push({ pts: branch(pts[i], (R() - 0.5) * TAU, 80 + R() * 90, z, 1), gen: 1, far: true });
    }
    // 4 · primer plano: pocos filamentos gruesos y difusos en los bordes (no en móvil)
    if (!mobile) {
      for (let k = 0; k < 4; k++) {
        const y0 = this.minY + (H - this.minY) * ((k + 0.5) / 4), left = k % 2 === 0;
        const x0 = left ? -30 : vw + 30, z = 1.1 + R() * 0.5;
        const pts = walk([x0, y0], left ? 0.5 : Math.PI - 0.5, [[left ? 90 + R() * 60 : vw - 90 - R() * 60, y0 + 260], [left ? -40 : vw + 40, y0 + 620]], z, 0, 1200, 0.3);
        fils.push({ pts, gen: 0, near: true });
      }
    }
    // revelado monótono a lo largo de cada filamento: crece hacia abajo con el scroll
    for (const f of fils) {
      let m = -1e9;
      f.rev = f.pts.map((p, i) => (m = Math.max(m, p[1] + i * 0.6)));
    }
    this.fils = fils; this.nodes = nodes;
    return true;
  }

  /* ---------------------------------------------------------- dibujo */
  loop(now) {
    this.raf = 0;
    const dt = clamp((now - this.last) / 1000, 0, 0.05); this.last = now;
    if (!this.layout()) return;
    const vh = innerHeight, sy = scrollY;
    const still = this.paused || this.reduced;
    const target = still ? this.pageH + 2000 : sy + vh * 0.9;
    let animating = false;
    if (target > this.grownY) {
      const speed = still ? 1e9 : 650 + (target - this.grownY) * 1.6;   // alcanza rápido si se baja deprisa
      this.grownY = Math.min(target, this.grownY + speed * dt);
      animating = this.grownY < target;
    }
    this.draw(sy, vh);
    if (animating) this.raf = requestAnimationFrame(this.loop);
  }
  draw(sy, vh) {
    const cv = this.cv, ctx = this.ctx, vw = innerWidth;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const T = this.dark ? THEME.dark : THEME.light;
    const flat = this.reduced;
    const cx = vw / 2, cy = vh / 2;
    const proj = (p) => {
      const s = DEPTH / (DEPTH - p[2]), x = p[0], y = p[1] - sy;
      return flat ? [x, y, s] : [cx + (x - cx) * s, cy + (y - cy) * s, s];
    };
    // zonas de respeto visibles
    const K = [];
    document.querySelectorAll(KEEP_OUT).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80 || r.width === 0) return;
      K.push([r.left - 18, r.top - 14, r.right + 18, r.bottom + 14]);
    });
    const heroTop = this.minY - sy;   // el Hero tiene su propio micelio: aquí solo desde su borde inferior
    const fade = (x, y) => {
      if (y < heroTop) return 0;
      let f = Math.min(1, (y - heroTop) / 50);
      for (let i = 0; i < K.length; i++) {
        const k = K[i], d = Math.hypot(Math.max(k[0] - x, 0, x - k[2]), Math.max(k[1] - y, 0, y - k[3]));
        if (d < 42) { f = Math.min(f, d / 42); if (f === 0) return 0; }
      }
      return f;
    };
    const col = (c, a) => "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")";
    ctx.lineCap = "round";
    const pass = (filter) => {
      for (const f of this.fils) {
        if (!filter(f)) continue;
        const W0 = [1.2, 0.75, 0.5][Math.min(f.gen, 2)];
        let prev = null;
        for (let i = 0; i < f.pts.length; i++) {
          if (f.rev[i] > this.grownY) break;
          const p = f.pts[i], c = proj(p);
          if (prev && !((prev[1] < -60 && c[1] < -60) || (prev[1] > vh + 60 && c[1] > vh + 60))) {
            const k = fade((prev[0] + c[0]) / 2, (prev[1] + c[1]) / 2);
            if (k > 0) {
              let a, w, cc;
              if (f.near) { cc = T.near; a = 0.06; w = 9 * c[2]; }
              else if (f.far) { cc = T.far; a = 0.32; w = W0 * 0.6 * c[2]; }
              else { cc = T.mid; a = f.trunk ? 0.78 : 0.6; w = W0 * c[2]; }
              ctx.strokeStyle = col(cc, a * k); ctx.lineWidth = w;
              ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
            }
          }
          prev = c;
        }
      }
    };
    pass((f) => f.far);
    pass((f) => !f.far && !f.near);
    // nodos: anillo = encuentro, punto = crecimiento, polen = punto de conexión
    for (const n of this.nodes) {
      if (n.y + 0 > this.grownY) continue;
      const c = proj([n.x, n.y, n.z]); if (c[1] < -20 || c[1] > vh + 20) continue;
      const k = fade(c[0], c[1]); if (k <= 0.05) continue;
      ctx.beginPath(); ctx.arc(c[0], c[1], (n.big ? 3.2 : n.ring ? 2.2 : 1.6) * c[2], 0, TAU);
      if (n.ring && !n.polen) { ctx.strokeStyle = col(T.mid, 0.7 * k); ctx.lineWidth = 0.7; ctx.stroke(); }
      else { ctx.fillStyle = col(n.polen ? T.node : T.mid, (n.polen ? 0.95 : 0.75) * k); ctx.fill(); }
    }
    pass((f) => f.near);
  }
}
