(() => {
  const tela = document.getElementById("tela");
  const ctx = tela.getContext("2d");
  const $ = (id) => document.getElementById(id);

  const COLORI = {
    dati: { c: "#1e293b", w: 2.4 },
    aux: { c: "#64748b", w: 1.5 },
    arco: { c: "#ea580c", w: 1.6 },
    ris: { c: "#2563eb", w: 3.2 },
    mis: { c: "#dc2626", w: 2, dash: [7, 5] },
  };

  let costr = null, passi = [], idx = 0, t = 0, animando = false;
  let auto = false, pausaAuto = 0, velocita = 1, mostraStrumenti = true;
  let vista = null, W = 0, H = 0, ultimo = 0;

  // ---------- durate
  function durata(op) {
    switch (op.k) {
      case "seg": return 0.45 + 0.09 * lunghezzaSeg(op);
      case "arc": return Math.min(3, 0.45 + 0.11 * op.r * Math.abs(op.a1 - op.a0));
      case "pt": return 0.3;
      case "poly": return 0.8;
      default: return 0.25;
    }
  }
  const PAUSA = 0.15;
  function estremiSeg(op) {
    const L = G.dist(op.p, op.q) || 1;
    const ux = (op.q.x - op.p.x) / L, uy = (op.q.y - op.p.y) / L;
    return [
      { x: op.p.x - ux * op.ext[0], y: op.p.y - uy * op.ext[0] },
      { x: op.q.x + ux * op.ext[1], y: op.q.y + uy * op.ext[1] },
    ];
  }
  function lunghezzaSeg(op) { const [s, e] = estremiSeg(op); return G.dist(s, e); }
  function durataPasso(p) { return p.ops.reduce((s, op) => s + durata(op) + PAUSA, 0); }

  // ---------- vista (adatta il disegno alla tela)
  function calcolaBox() {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const add = (p) => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); };
    for (const p of passi) for (const op of p.ops) {
      if (op.k === "seg") estremiSeg(op).forEach(add);
      else if (op.k === "arc") for (let i = 0; i <= 24; i++) add(G.polar(op.c, op.r, op.a0 + ((op.a1 - op.a0) * i) / 24));
      else if (op.p) add(op.p);
    }
    return { x0, x1, y0, y1 };
  }
  function aggiornaVista() {
    const r = tela.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    W = r.width; H = r.height;
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const b = calcolaBox(), m = 34;
    const s = Math.min((W - 2 * m) / (b.x1 - b.x0 || 1), (H - 2 * m) / (b.y1 - b.y0 || 1));
    vista = { s, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2 };
  }
  const S = (p) => ({ x: W / 2 + (p.x - vista.cx) * vista.s, y: H / 2 - (p.y - vista.cy) * vista.s });

  // ---------- disegno
  function stile(st, corrente) {
    const c = COLORI[st] || COLORI.aux;
    ctx.strokeStyle = c.c;
    ctx.lineWidth = c.w + (corrente && st !== "ris" ? 0.5 : 0);
    ctx.setLineDash(c.dash || []);
    ctx.globalAlpha = corrente || st === "ris" || st === "dati" ? 1 : 0.6;
  }

  function disegnaOp(op, f, corrente, strato) {
    if (f <= 0) return null;
    if (op.k === "poly" && strato === 0) {
      ctx.globalAlpha = 0.18 * f;
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath();
      op.pts.forEach((p, i) => { const q = S(p); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); });
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      return null;
    }
    if (op.k === "seg" && strato === 1) {
      const [a, b] = estremiSeg(op);
      const fine = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      stile(op.st, corrente);
      const sa = S(a), sf = S(fine);
      ctx.beginPath(); ctx.moveTo(sa.x, sa.y); ctx.lineTo(sf.x, sf.y); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      return { tipo: "riga", a: sa, b: S(b), punta: sf };
    }
    if (op.k === "arc" && strato === 1) {
      const a1 = op.a0 + (op.a1 - op.a0) * f;
      stile(op.st, corrente);
      const n = Math.max(8, Math.ceil(Math.abs(a1 - op.a0) * op.r * vista.s / 3));
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const q = S(G.polar(op.c, op.r, op.a0 + ((a1 - op.a0) * i) / n));
        i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
      }
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      return { tipo: "compasso", c: S(op.c), punta: S(G.polar(op.c, op.r, a1)) };
    }
    if (op.k === "retto" && strato === 1) {
      const v = S(op.v), u1 = dir(v, S(op.a)), u2 = dir(v, S(op.b)), l = 13;
      ctx.globalAlpha = f; ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 1.5; ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(v.x + u1.x * l, v.y + u1.y * l);
      ctx.lineTo(v.x + (u1.x + u2.x) * l, v.y + (u1.y + u2.y) * l);
      ctx.lineTo(v.x + u2.x * l, v.y + u2.y * l);
      ctx.stroke(); ctx.globalAlpha = 1;
      return null;
    }
    if (op.k === "pt" && strato === 2) {
      const q = S(op.p), key = op.st === "key";
      ctx.globalAlpha = Math.min(1, f * 1.5);
      ctx.fillStyle = key ? "#dc2626" : "#111827";
      ctx.beginPath(); ctx.arc(q.x, q.y, (key ? 4.5 : 3.6) * (0.6 + 0.4 * f), 0, 2 * Math.PI); ctx.fill();
      if (op.nome) {
        let d;
        if (op.ld !== undefined) d = { x: Math.cos((op.ld * Math.PI) / 180), y: -Math.sin((op.ld * Math.PI) / 180) };
        else { const c = S({ x: vista.cx, y: vista.cy }); d = dir(c, q); if (!isFinite(d.x)) d = { x: 0.7, y: -0.7 }; }
        ctx.font = "600 16px system-ui, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineWidth = 4; ctx.strokeStyle = "#fffdf8"; ctx.setLineDash([]);
        const x = q.x + d.x * 15, y = q.y + d.y * 15;
        ctx.strokeText(op.nome, x, y);
        ctx.fillText(op.nome, x, y);
      }
      ctx.globalAlpha = 1;
      return null;
    }
    if (op.k === "lbl" && strato === 2) {
      const q = S(op.p);
      ctx.globalAlpha = f; ctx.fillStyle = "#1e293b";
      ctx.font = "italic 600 17px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(op.testo, q.x, q.y); ctx.globalAlpha = 1;
    }
    return null;
  }
  function dir(a, b) { const d = Math.hypot(b.x - a.x, b.y - a.y); return { x: (b.x - a.x) / d, y: (b.y - a.y) / d }; }

  function disegnaRiga(s) {
    const u = dir(s.a, s.b);
    let n = { x: -u.y, y: u.x }; if (n.y > 0 || (n.y === 0 && n.x > 0)) n = { x: -n.x, y: -n.y };
    const e = 22, larg = 26, g = 3;
    const p1 = { x: s.a.x - u.x * e + n.x * g, y: s.a.y - u.y * e + n.y * g };
    const p2 = { x: s.b.x + u.x * e + n.x * g, y: s.b.y + u.y * e + n.y * g };
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#e9d8a6"; ctx.strokeStyle = "#a68a4a"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p2.x + n.x * larg, p2.y + n.y * larg); ctx.lineTo(p1.x + n.x * larg, p1.y + n.y * larg);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    matita(s.punta, n);
  }
  function matita(p, n) {
    ctx.save();
    const ang = Math.atan2(n.y, n.x) + 0.5;
    ctx.translate(p.x, p.y); ctx.rotate(ang);
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -4); ctx.lineTo(48, -4); ctx.lineTo(48, 4); ctx.lineTo(9, 4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, -1.8); ctx.lineTo(4, 1.8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function disegnaCompasso(s) {
    const c = s.c, p = s.punta, d = Math.hypot(p.x - c.x, p.y - c.y);
    const L = Math.max(d * 0.75, 70);
    const m = { x: (c.x + p.x) / 2, y: (c.y + p.y) / 2 };
    let n = d > 0.5 ? { x: -(p.y - c.y) / d, y: (p.x - c.x) / d } : { x: 0, y: -1 };
    if (n.y > 0) n = { x: -n.x, y: -n.y };
    const h = Math.sqrt(Math.max(0, L * L - (d / 2) * (d / 2)));
    const H = { x: m.x + n.x * h, y: m.y + n.y * h };
    ctx.save();
    ctx.lineCap = "round"; ctx.setLineDash([]);
    ctx.globalAlpha = 0.9;
    // gamba con la punta
    ctx.strokeStyle = "#475569"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(H.x, H.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(c.x, c.y, 2.5, 0, 2 * Math.PI); ctx.fill();
    // gamba con la mina
    ctx.strokeStyle = "#64748b";
    ctx.beginPath(); ctx.moveTo(H.x, H.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 2 * Math.PI); ctx.fill();
    // cerniera e impugnatura
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(H.x, H.y); ctx.lineTo(H.x + n.x * 16, H.y + n.y * 16); ctx.stroke();
    ctx.fillStyle = "#cbd5e1"; ctx.strokeStyle = "#334155"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(H.x, H.y, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function disegna() {
    if (!vista) return;
    ctx.clearRect(0, 0, W, H);
    // griglia leggera
    ctx.strokeStyle = "rgba(100,116,139,0.07)"; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    let strumento = null;
    for (let strato = 0; strato < 3; strato++) {
      for (let i = 0; i <= idx && i < passi.length; i++) {
        let tt = i < idx ? Infinity : t;
        for (const op of passi[i].ops) {
          const d = durata(op);
          const f = Math.max(0, Math.min(1, tt / d));
          const s = disegnaOp(op, f, i === idx, strato);
          if (s && i === idx && f > 0 && f < 1) strumento = s;
          tt -= d + PAUSA;
        }
      }
    }
    if (strumento && mostraStrumenti && animando) {
      if (strumento.tipo === "riga") disegnaRiga(strumento);
      else disegnaCompasso(strumento);
    }
  }

  // ---------- interfaccia
  function aggiornaTesti() {
    $("contatore").textContent = `Passo ${idx + 1} di ${passi.length}`;
    $("testo").innerHTML = passi[idx].t;
    $("bIndietro").disabled = idx === 0;
    $("bAvanti").disabled = idx === passi.length - 1 && !animando;
    $("bPlay").textContent = auto ? "⏸ Pausa" : "⏵ Riproduci";
    [...$("puntini").children].forEach((b, i) => {
      b.className = i < idx ? "fatto" : i === idx ? "ora" : "";
    });
  }

  function vaiA(i, anima = true) {
    idx = Math.max(0, Math.min(passi.length - 1, i));
    t = anima ? 0 : durataPasso(passi[idx]);
    animando = anima;
    aggiornaTesti();
    disegna();
  }

  function avanti() {
    if (animando) { t = durataPasso(passi[idx]); animando = false; aggiornaTesti(); disegna(); return; }
    if (idx < passi.length - 1) vaiA(idx + 1);
  }

  function carica(hash) {
    const [id, n] = hash.split(":");
    costr = COSTRUZIONI.find((c) => c.id === id) || COSTRUZIONI[0];
    passi = costr.build();
    $("titolo").textContent = costr.titolo;
    $("intro").textContent = costr.intro;
    $("perche").textContent = costr.perche;
    document.querySelectorAll("nav a").forEach((a) => a.classList.toggle("attivo", a.dataset.id === costr.id));
    $("menuMobile").value = costr.id;
    document.title = `${costr.titolo} · Riga e compasso`;
    const pz = $("puntini"); pz.innerHTML = "";
    passi.forEach((_, i) => {
      const b = document.createElement("button");
      b.title = `Vai al passo ${i + 1}`;
      b.onclick = () => { auto = false; vaiA(i, false); };
      pz.appendChild(b);
    });
    auto = false;
    aggiornaVista();
    if (n) vaiA(+n - 1, false); else vaiA(0);
  }

  function costruisciMenu() {
    const nav = $("menu"), sel = $("menuMobile");
    let gruppo = null, og = null;
    for (const c of COSTRUZIONI) {
      if (c.gruppo !== gruppo) {
        gruppo = c.gruppo;
        const h = document.createElement("h3"); h.textContent = gruppo; nav.appendChild(h);
        og = document.createElement("optgroup"); og.label = gruppo; sel.appendChild(og);
      }
      const a = document.createElement("a");
      a.href = "#" + c.id; a.textContent = c.titolo; a.dataset.id = c.id;
      nav.appendChild(a);
      const o = document.createElement("option"); o.value = c.id; o.textContent = c.titolo; og.appendChild(o);
    }
    sel.onchange = () => { location.hash = sel.value; };
  }

  function ciclo(ora) {
    const dt = Math.min(0.05, (ora - ultimo) / 1000 || 0);
    ultimo = ora;
    if (animando) {
      t += dt * velocita;
      if (t >= durataPasso(passi[idx])) { t = durataPasso(passi[idx]); animando = false; pausaAuto = 0; aggiornaTesti(); }
      disegna();
    } else if (auto) {
      pausaAuto += dt * velocita;
      if (pausaAuto > 1.2) {
        if (idx < passi.length - 1) vaiA(idx + 1);
        else { auto = false; aggiornaTesti(); }
      }
    }
    requestAnimationFrame(ciclo);
  }

  // ---------- eventi
  $("bAvanti").onclick = () => { auto = false; avanti(); };
  $("bIndietro").onclick = () => { auto = false; vaiA(idx - 1, false); };
  $("bRicomincia").onclick = () => { auto = false; vaiA(0); };
  $("bPlay").onclick = () => {
    auto = !auto;
    if (auto && idx === passi.length - 1 && !animando) vaiA(0);
    pausaAuto = 0;
    aggiornaTesti();
  };
  $("velocita").oninput = (e) => { velocita = +e.target.value; };
  $("strumenti").onchange = (e) => { mostraStrumenti = e.target.checked; disegna(); };
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "INPUT") return;
    if (e.key === "ArrowRight") { auto = false; avanti(); }
    else if (e.key === "ArrowLeft") { auto = false; vaiA(idx - 1, false); }
    else if (e.key === "Home") { auto = false; vaiA(0); }
    else if (e.key === " ") { e.preventDefault(); $("bPlay").click(); }
  });
  // tocco sul disegno: tap = avanti, scorrimento orizzontale = cambia passo
  let tocco = null;
  tela.addEventListener("touchstart", (e) => { const p = e.touches[0]; tocco = { x: p.clientX, y: p.clientY }; }, { passive: true });
  tela.addEventListener("touchend", (e) => {
    if (!tocco) return;
    const p = e.changedTouches[0], dx = p.clientX - tocco.x, dy = p.clientY - tocco.y;
    tocco = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { auto = false; dx < 0 ? avanti() : vaiA(idx - 1, false); }
    else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { auto = false; avanti(); }
  });
  window.addEventListener("hashchange", () => carica(location.hash.slice(1)));
  new ResizeObserver(() => { if (passi.length) { aggiornaVista(); disegna(); } }).observe(tela);

  costruisciMenu();
  carica(location.hash.slice(1));
  requestAnimationFrame(ciclo);

  // service worker: necessario per installare l'app sul telefono
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
