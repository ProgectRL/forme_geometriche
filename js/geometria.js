// Funzioni di geometria analitica usate per calcolare le costruzioni.
// Coordinate "matematiche": l'asse y punta verso l'alto.
const G = {
  P: (x, y) => ({ x, y }),
  dist: (a, b) => Math.hypot(b.x - a.x, b.y - a.y),
  ang: (c, p) => Math.atan2(p.y - c.y, p.x - c.x),
  polar: (c, r, a) => ({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) }),
  mid: (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }),
  gradi: (g) => (g * Math.PI) / 180,

  // Intersezione di due circonferenze (centro c1 raggio r1, centro c2 raggio r2)
  cc(c1, r1, c2, r2) {
    const d = G.dist(c1, c2);
    if (d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9 || d === 0) {
      throw new Error("Le circonferenze non si intersecano");
    }
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const ux = (c2.x - c1.x) / d, uy = (c2.y - c1.y) / d;
    const mx = c1.x + a * ux, my = c1.y + a * uy;
    return [
      { x: mx - h * uy, y: my + h * ux },
      { x: mx + h * uy, y: my - h * ux },
    ];
  },

  // Intersezione tra la retta per p e q e la circonferenza (c, r)
  lc(p, q, c, r) {
    const dx = q.x - p.x, dy = q.y - p.y;
    const fx = p.x - c.x, fy = p.y - c.y;
    const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - r * r;
    const D = B * B - 4 * A * C;
    if (D < 0) throw new Error("La retta non taglia la circonferenza");
    const s = Math.sqrt(D);
    return [(-B - s) / (2 * A), (-B + s) / (2 * A)].map((t) => ({ x: p.x + t * dx, y: p.y + t * dy }));
  },

  // Intersezione di due rette (p1p2 e p3p4)
  ll(p1, p2, p3, p4) {
    const d = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
    const a = p1.x * p2.y - p1.y * p2.x, b = p3.x * p4.y - p3.y * p4.x;
    return { x: (a * (p3.x - p4.x) - (p1.x - p2.x) * b) / d, y: (a * (p3.y - p4.y) - (p1.y - p2.y) * b) / d };
  },

  // Tra più punti, quello più vicino a "obiettivo"
  vicino(punti, obiettivo) {
    return punti.reduce((m, p) => (G.dist(p, obiettivo) < G.dist(m, obiettivo) ? p : m));
  },
  lontano(punti, da) {
    return punti.reduce((m, p) => (G.dist(p, da) > G.dist(m, da) ? p : m));
  },
};

// ---- Operazioni di disegno (ognuna viene animata) ----
// st: "dati" | "aux" | "ris" | "mis"
const OP = {
  punto: (p, nome, o = {}) => ({ k: "pt", p, nome, st: o.st || "pt", ld: o.ld }),
  chiave: (p, nome, o = {}) => ({ k: "pt", p, nome, st: "key", ld: o.ld }),
  seg: (p, q, st = "aux", ext = [0, 0]) => ({ k: "seg", p, q, st, ext }),
  retta: (p, q, st = "aux", e = 1.5) => ({ k: "seg", p, q, st, ext: [e, e] }),
  arco: (c, r, a0, a1, st = "arco") => ({ k: "arc", c, r, a0, a1, st }),
  // Piccolo arco di circonferenza (c, r) centrato sul punto X
  arcoSu(c, r, X, lung = 1.8, st = "arco") {
    const a = G.ang(c, X), s = Math.min(lung / r, 1.4);
    return OP.arco(c, r, a - s / 2, a + s / 2, st);
  },
  // Circonferenza completa di centro c che parte dal punto "da"
  cerchio(c, da, st = "arco", r) {
    const rr = r || G.dist(c, da), a = G.ang(c, da);
    return OP.arco(c, rr, a, a + 2 * Math.PI, st);
  },
  poligono: (pts) => ({ k: "poly", pts }),
  lati(pts, st = "ris") {
    return pts.map((p, i) => OP.seg(p, pts[(i + 1) % pts.length], st));
  },
  etichetta: (p, testo) => ({ k: "lbl", p, testo }),
  retto: (v, a, b) => ({ k: "retto", v, a, b }),
};
