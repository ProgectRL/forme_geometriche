// Elenco delle costruzioni. Ogni costruzione restituisce una lista di passi:
// { t: "testo del passo", ops: [operazioni di disegno] }
const { P, dist, ang, polar, mid, gradi, cc, lc, ll, vicino, lontano } = G;
const { punto, chiave, seg, retta, arco, arcoSu, cerchio, poligono, lati, etichetta, retto } = OP;
const PI = Math.PI;

const COSTRUZIONI = [
  // ---------------------------------------------------------------- BASE
  {
    id: "asse",
    gruppo: "Costruzioni di base",
    titolo: "Asse e punto medio di un segmento",
    intro: "Dato un segmento AB, troviamo la retta perpendicolare che passa per il suo punto medio.",
    perche:
      "I punti C e D sono stati trovati con la stessa apertura di compasso da A e da B, quindi sono equidistanti da A e da B. L'insieme di tutti i punti equidistanti da due punti è proprio l'asse del segmento: una retta perpendicolare ad AB che lo taglia a metà.",
    build() {
      const A = P(-3, 0), B = P(3, 0), r = 4.2;
      const [C, D] = cc(A, r, B, r).sort((a, b) => b.y - a.y);
      const M = mid(A, B);
      return [
        { t: "Disegna con la riga il segmento <b>AB</b>.", ops: [seg(A, B, "dati"), punto(A, "A"), punto(B, "B")] },
        { t: "Punta il compasso in <b>A</b> e aprilo <b>più della metà</b> di AB. Traccia un arco sopra e uno sotto il segmento.", ops: [arcoSu(A, r, C), arcoSu(A, r, D)] },
        { t: "<b>Senza cambiare apertura</b>, punta in <b>B</b> e traccia altri due archi che taglino i primi.", ops: [arcoSu(B, r, C), arcoSu(B, r, D)] },
        { t: "Chiama <b>C</b> e <b>D</b> i punti in cui gli archi si incrociano.", ops: [punto(C, "C"), punto(D, "D")] },
        { t: "Unisci C e D con la riga: questa retta è l'<b>asse</b> del segmento AB ed è perpendicolare ad AB.", ops: [retta(C, D, "ris", 1), retto(M, B, C)] },
        { t: "L'asse taglia AB nel suo <b>punto medio M</b>: AM = MB.", ops: [chiave(M, "M", { ld: -45 })] },
      ];
    },
  },
  {
    id: "perpendicolare-punto",
    gruppo: "Costruzioni di base",
    titolo: "Perpendicolare per un punto della retta",
    intro: "Data una retta r e un suo punto P, tracciamo la retta perpendicolare a r passante per P.",
    perche:
      "A e B sono alla stessa distanza da P, quindi P è il punto medio di AB. C è equidistante da A e da B, quindi sta sull'asse di AB. La retta PC è perciò l'asse del segmento AB, che è perpendicolare alla retta r.",
    build() {
      const L1 = P(-5.5, 0), L2 = P(5.5, 0), Pp = P(0, 0), a = 2.4, R = 4;
      const A = P(-a, 0), B = P(a, 0);
      const C = cc(A, R, B, R).sort((u, v) => v.y - u.y)[0];
      return [
        { t: "Abbiamo una retta <b>r</b> e un punto <b>P</b> su di essa.", ops: [seg(L1, L2, "dati"), etichetta(P(5.2, -0.45), "r"), punto(Pp, "P", { ld: -90 })] },
        { t: "Punta il compasso in <b>P</b> con un'apertura qualsiasi e traccia un arco che tagli la retta in due punti.", ops: [arco(Pp, a, -0.25, PI + 0.25)] },
        { t: "Chiama <b>A</b> e <b>B</b> i due punti trovati: sono alla stessa distanza da P.", ops: [punto(A, "A", { ld: -100 }), punto(B, "B", { ld: -80 })] },
        { t: "Apri di più il compasso. Punta in <b>A</b> e traccia un arco sopra P; con la <b>stessa apertura</b> punta in <b>B</b> e traccia un arco che tagli il primo.", ops: [arcoSu(A, R, C), arcoSu(B, R, C)] },
        { t: "Chiama <b>C</b> il punto di incrocio degli archi.", ops: [punto(C, "C")] },
        { t: "Unisci P e C: ecco la <b>perpendicolare</b> a r passante per P.", ops: [retta(Pp, C, "ris", 1.2), retto(Pp, B, C)] },
      ];
    },
  },
  {
    id: "perpendicolare-esterno",
    gruppo: "Costruzioni di base",
    titolo: "Perpendicolare da un punto esterno",
    intro: "Data una retta r e un punto P fuori da essa, tracciamo la perpendicolare a r che passa per P.",
    perche:
      "P e Q sono entrambi equidistanti da A e da B (P perché A e B stanno sullo stesso arco centrato in P; Q perché è stato trovato con la stessa apertura da A e da B). Quindi la retta PQ è l'asse del segmento AB, ed è perpendicolare alla retta r.",
    build() {
      const L1 = P(-5.5, 0), L2 = P(7, 0), Pp = P(0.8, 3.5), R = 4.5;
      const [A, B] = lc(L1, L2, Pp, R).sort((u, v) => u.x - v.x);
      const Q = cc(A, R, B, R).sort((u, v) => u.y - v.y)[0];
      const H = P(Pp.x, 0);
      return [
        { t: "Abbiamo una retta <b>r</b> e un punto <b>P</b> esterno.", ops: [seg(L1, L2, "dati"), etichetta(P(6.7, -0.45), "r"), punto(Pp, "P")] },
        { t: "Punta il compasso in <b>P</b> e aprilo abbastanza da superare la retta. Traccia un arco che tagli r in due punti.", ops: [arco(Pp, R, ang(Pp, A) - 0.15, ang(Pp, B) + 0.15)] },
        { t: "Chiama <b>A</b> e <b>B</b> i due punti trovati sulla retta.", ops: [punto(A, "A", { ld: 135 }), punto(B, "B", { ld: 45 })] },
        { t: "Con la <b>stessa apertura</b> punta prima in <b>A</b> e poi in <b>B</b>, e traccia due archi sotto la retta che si incrociano.", ops: [arcoSu(A, R, Q), arcoSu(B, R, Q)] },
        { t: "Chiama <b>Q</b> il punto di incrocio.", ops: [punto(Q, "Q")] },
        { t: "Unisci P e Q: la retta PQ è <b>perpendicolare</b> a r. Il punto <b>H</b> in cui la taglia è il piede della perpendicolare.", ops: [retta(Pp, Q, "ris", 0.8), retto(H, B, Pp), chiave(H, "H", { ld: 45 })] },
      ];
    },
  },
  {
    id: "parallela",
    gruppo: "Costruzioni di base",
    titolo: "Parallela per un punto esterno",
    intro: "Data una retta r e un punto P esterno, tracciamo la retta parallela a r che passa per P.",
    perche:
      "I quattro punti A, B, Q, P sono stati trovati tutti con la stessa apertura di compasso: AB = BQ = QP = PA. Un quadrilatero con i quattro lati uguali è un rombo, e in un rombo i lati opposti sono paralleli. Quindi PQ è parallelo ad AB, cioè alla retta r.",
    build() {
      const L1 = P(-5, 0), L2 = P(8, 0), Pp = P(1, 3), A = P(-2, 0);
      const R = dist(A, Pp), B = P(A.x + R, 0);
      const Q = lontano(cc(Pp, R, B, R), A);
      return [
        { t: "Abbiamo una retta <b>r</b> e un punto <b>P</b> esterno.", ops: [seg(L1, L2, "dati"), etichetta(P(7.7, -0.45), "r"), punto(Pp, "P")] },
        { t: "Scegli un punto <b>A</b> qualsiasi sulla retta r.", ops: [punto(A, "A", { ld: -100 })] },
        { t: "Punta il compasso in <b>A</b> e aprilo fino a <b>P</b>. Traccia un arco da P fino alla retta: la taglia in <b>B</b>.", ops: [arco(A, R, -0.12, ang(A, Pp) + 0.12), punto(B, "B", { ld: -80 })] },
        { t: "Con la <b>stessa apertura</b> punta in <b>P</b> e traccia un arco a destra; poi punta in <b>B</b> e traccia un arco che tagli il precedente.", ops: [arcoSu(Pp, R, Q), arcoSu(B, R, Q)] },
        { t: "Chiama <b>Q</b> il punto di incrocio.", ops: [punto(Q, "Q")] },
        { t: "Unisci P e Q: ecco la retta <b>parallela</b> a r passante per P. (APQB è un rombo.)", ops: [retta(Pp, Q, "ris", 3), seg(A, Pp, "mis"), seg(B, Q, "mis")] },
      ];
    },
  },
  {
    id: "bisettrice",
    gruppo: "Costruzioni di base",
    titolo: "Bisettrice di un angolo",
    intro: "Dato un angolo di vertice O, tracciamo la semiretta che lo divide in due angoli uguali.",
    perche:
      "OA = OB (stessa apertura dal vertice) e AC = BC (stessa apertura da A e da B). I triangoli OAC e OBC hanno quindi tre lati uguali (OC è in comune): sono congruenti, e perciò gli angoli AOC e COB sono uguali.",
    build() {
      const O = P(-3, -2), a = gradi(55), r = 3;
      const E1 = polar(O, 8, 0), E2 = polar(O, 8, a);
      const A = polar(O, r, 0), B = polar(O, r, a);
      const C = lontano(cc(A, r, B, r), O);
      return [
        { t: "Abbiamo un angolo di vertice <b>O</b>.", ops: [seg(O, E1, "dati"), seg(O, E2, "dati"), punto(O, "O", { ld: 200 })] },
        { t: "Punta il compasso in <b>O</b> e traccia un arco che tagli entrambi i lati dell'angolo.", ops: [arco(O, r, -0.15, a + 0.15)] },
        { t: "Chiama <b>A</b> e <b>B</b> i due punti trovati sui lati.", ops: [punto(A, "A", { ld: -80 }), punto(B, "B", { ld: 160 })] },
        { t: "Punta in <b>A</b> e traccia un arco all'interno dell'angolo; con la <b>stessa apertura</b> punta in <b>B</b> e traccia un arco che tagli il primo.", ops: [arcoSu(A, r, C), arcoSu(B, r, C)] },
        { t: "Chiama <b>C</b> il punto di incrocio.", ops: [punto(C, "C", { ld: 0 })] },
        { t: "Traccia la semiretta da O passante per C: è la <b>bisettrice</b>, divide l'angolo in due parti uguali.", ops: [seg(O, polar(O, 8.5, a / 2), "ris")] },
      ];
    },
  },
  {
    id: "trasporto-angolo",
    gruppo: "Costruzioni di base",
    titolo: "Copiare (trasportare) un angolo",
    intro: "Riproduciamo un angolo dato su una nuova semiretta di origine O'.",
    perche:
      "I triangoli OAB e O'A'B' hanno i tre lati uguali: OA = O'A' e OB = O'B' (stessa prima apertura), AB = A'B' (seconda apertura). Due triangoli con tre lati uguali sono congruenti, quindi anche gli angoli in O e in O' sono uguali.",
    build() {
      const a = gradi(40), r = 2.6;
      const O = P(-7, -1.5), O2 = P(0.5, -1.5);
      const A = polar(O, r, 0), B = polar(O, r, a);
      const A2 = polar(O2, r, 0), c = dist(A, B);
      const B2 = cc(O2, r, A2, c).sort((u, v) => v.y - u.y)[0];
      return [
        { t: "Abbiamo l'angolo di vertice <b>O</b> da copiare e una semiretta di origine <b>O'</b>.", ops: [seg(O, polar(O, 5.5, 0), "dati"), seg(O, polar(O, 5.5, a), "dati"), punto(O, "O", { ld: 200 }), seg(O2, polar(O2, 6.5, 0), "dati"), punto(O2, "O'", { ld: 200 })] },
        { t: "Punta il compasso in <b>O</b> e traccia un arco che tagli i due lati in <b>A</b> e <b>B</b>.", ops: [arco(O, r, -0.15, a + 0.2), punto(A, "A", { ld: -70 }), punto(B, "B", { ld: 110 })] },
        { t: "Con la <b>stessa apertura</b> punta in <b>O'</b> e traccia un arco ampio: taglia la semiretta in <b>A'</b>.", ops: [arco(O2, r, -0.15, a + 0.5), punto(A2, "A'", { ld: -70 })] },
        { t: "Ora misura con il compasso la distanza <b>AB</b>: punta in A e apri fino a B.", ops: [seg(A, B, "mis"), arcoSu(A, c, B, 1.2)] },
        { t: "Con questa apertura punta in <b>A'</b>: l'arco taglia il primo arco in <b>B'</b>.", ops: [arcoSu(A2, c, B2, 1.4), punto(B2, "B'", { ld: 110 })] },
        { t: "Traccia la semiretta da O' passante per B': l'angolo in <b>O'</b> è uguale all'angolo in <b>O</b>.", ops: [seg(O2, polar(O2, 6, ang(O2, B2)), "ris"), seg(A2, B2, "mis")] },
      ];
    },
  },
  {
    id: "centro",
    gruppo: "Costruzioni di base",
    titolo: "Trovare il centro di una circonferenza",
    intro: "È data una circonferenza ma non conosciamo il suo centro: troviamolo.",
    perche:
      "Il centro è alla stessa distanza da tutti i punti della circonferenza, quindi è equidistante da A e da B (sta sull'asse di AB) e da B e da C (sta sull'asse di BC). L'unico punto che sta su entrambi gli assi è il centro.",
    build() {
      const O = P(0.4, 0.2), R = 3.6;
      const A = polar(O, R, gradi(150)), B = polar(O, R, gradi(35)), C = polar(O, R, gradi(-80));
      const r1 = dist(A, B) * 0.7, r2 = dist(B, C) * 0.7;
      const [X1, X2] = cc(A, r1, B, r1);
      const [Y1, Y2] = cc(B, r2, C, r2);
      return [
        { t: "Abbiamo una circonferenza senza centro. Segna su di essa tre punti qualsiasi <b>A</b>, <b>B</b>, <b>C</b>.", ops: [cerchio(O, A, "dati"), punto(A, "A"), punto(B, "B"), punto(C, "C")] },
        { t: "Con la riga unisci A con B e B con C: sono due <b>corde</b>.", ops: [seg(A, B, "aux"), seg(B, C, "aux")] },
        { t: "Costruisci l'<b>asse della corda AB</b>: punta in A e in B con la stessa apertura (più di metà corda) e unisci gli incroci degli archi.", ops: [arcoSu(A, r1, X1), arcoSu(B, r1, X1), arcoSu(A, r1, X2), arcoSu(B, r1, X2), retta(X1, X2, "aux", 0.5)] },
        { t: "Allo stesso modo costruisci l'<b>asse della corda BC</b>.", ops: [arcoSu(B, r2, Y1), arcoSu(C, r2, Y1), arcoSu(B, r2, Y2), arcoSu(C, r2, Y2), retta(Y1, Y2, "aux", 0.5)] },
        { t: "I due assi si incontrano nel <b>centro O</b> della circonferenza.", ops: [chiave(O, "O", { ld: -60 }), seg(O, A, "mis")] },
      ];
    },
  },

  // ---------------------------------------------------------------- POLIGONI
  {
    id: "triangolo",
    gruppo: "Poligoni regolari",
    titolo: "Triangolo equilatero",
    intro: "Dato il lato AB, costruiamo un triangolo con i tre lati uguali. È la prima costruzione degli Elementi di Euclide.",
    perche:
      "C sta sulla circonferenza di centro A e raggio AB, quindi AC = AB. C sta anche sulla circonferenza di centro B e raggio BA, quindi BC = AB. I tre lati sono uguali: il triangolo è equilatero (e i suoi angoli misurano 60°).",
    build() {
      const A = P(-2, 0), B = P(2, 0);
      const C = cc(A, 4, B, 4).sort((u, v) => v.y - u.y)[0];
      return [
        { t: "Disegna con la riga il lato <b>AB</b>.", ops: [seg(A, B, "dati"), punto(A, "A", { ld: 200 }), punto(B, "B", { ld: -20 })] },
        { t: "Punta il compasso in <b>A</b> e aprilo fino a <b>B</b>. Traccia la circonferenza.", ops: [cerchio(A, B)] },
        { t: "Punta il compasso in <b>B</b> con apertura fino ad <b>A</b> e traccia l'altra circonferenza.", ops: [cerchio(B, A)] },
        { t: "Le due circonferenze si incontrano in <b>C</b> (sopra) e in un altro punto sotto.", ops: [punto(C, "C")] },
        { t: "Unisci C con A e con B: ecco il <b>triangolo equilatero</b> ABC.", ops: [poligono([A, B, C]), ...lati([A, B, C])] },
      ];
    },
  },
  {
    id: "quadrato",
    gruppo: "Poligoni regolari",
    titolo: "Quadrato dato il lato",
    intro: "Dato il lato AB, costruiamo un quadrato usando la perpendicolare e il riporto delle misure.",
    perche:
      "BC è perpendicolare ad AB e lunga quanto AB. D è a distanza AB sia da A sia da C. ABCD ha quindi quattro lati uguali e un angolo retto in B: un rombo con un angolo retto è un quadrato.",
    build() {
      const A = P(-2, -2), B = P(2, -2), s = 4, E = P(6, -2), R = 6;
      const F = cc(A, R, E, R).sort((u, v) => v.y - u.y)[0];
      const C = P(2, 2);
      const D = lontano(cc(A, s, C, s), B);
      return [
        { t: "Disegna il lato <b>AB</b>.", ops: [seg(A, B, "dati"), punto(A, "A", { ld: 200 }), punto(B, "B", { ld: -60 })] },
        { t: "Con la riga <b>prolunga</b> il lato oltre B.", ops: [seg(B, P(7.5, -2), "aux")] },
        { t: "Punta in <b>B</b> con apertura <b>AB</b>: l'arco taglia il prolungamento in <b>E</b>. Ora BE = AB.", ops: [arcoSu(B, s, E), punto(E, "E", { ld: -60 })] },
        { t: "Costruisci la perpendicolare in B: punta in <b>A</b> e in <b>E</b> con un'apertura più grande di AB e traccia due archi che si incontrano in <b>F</b>.", ops: [arcoSu(A, R, F), arcoSu(E, R, F), punto(F, "F", { ld: 20 })] },
        { t: "Unisci B e F: è la <b>perpendicolare</b> ad AB in B.", ops: [seg(B, F, "aux", [0, 1]), retto(B, A, F)] },
        { t: "Punta in <b>B</b> con apertura <b>AB</b>: l'arco taglia la perpendicolare in <b>C</b>.", ops: [arcoSu(B, s, C), punto(C, "C", { ld: 10 })] },
        { t: "Con la stessa apertura punta in <b>C</b> e poi in <b>A</b>: i due archi si incontrano in <b>D</b>.", ops: [arcoSu(C, s, D), arcoSu(A, s, D), punto(D, "D", { ld: 135 })] },
        { t: "Unisci i punti: ecco il <b>quadrato</b> ABCD.", ops: [poligono([A, B, C, D]), ...lati([A, B, C, D])] },
      ];
    },
  },
  {
    id: "pentagono",
    gruppo: "Poligoni regolari",
    titolo: "Pentagono regolare inscritto",
    intro: "Costruiamo un pentagono regolare dentro una circonferenza data (metodo classico di Tolomeo).",
    perche:
      "Con raggio 1, OM = 1/2 e MA = √5/2, quindi ON = (√5 − 1)/2: è il lato del decagono regolare inscritto, legato alla sezione aurea. Per il teorema di Pitagora AN² = 1 + ON², che è proprio il quadrato del lato del pentagono regolare inscritto (≈ 1,176 volte il raggio). Riportando AN cinque volte si divide la circonferenza in cinque archi uguali.",
    build() {
      const O = P(0, 0), R = 4, Pp = P(-R, 0), Q = P(R, 0);
      const [T1, T2] = cc(Pp, 6, Q, 6).sort((u, v) => v.y - u.y);
      const A = P(0, R);
      const [U, V] = cc(O, R, Q, R).sort((u, v) => v.y - u.y);
      const M = P(R / 2, 0), rMA = dist(M, A), N = P(M.x - rMA, 0), s = dist(A, N);
      const B = vicino(cc(O, R, A, s), polar(O, R, gradi(18)));
      const E = vicino(cc(O, R, A, s), polar(O, R, gradi(162)));
      const C = vicino(cc(O, R, B, s), polar(O, R, gradi(-54)));
      const D = vicino(cc(O, R, E, s), polar(O, R, gradi(-126)));
      return [
        { t: "Traccia una circonferenza di centro <b>O</b> e un suo diametro <b>PQ</b>.", ops: [cerchio(O, Q, "dati"), seg(Pp, Q, "dati"), punto(O, "O", { ld: -120 }), punto(Pp, "P", { ld: 180 }), punto(Q, "Q", { ld: 0 })] },
        { t: "Costruisci il diametro perpendicolare a PQ: archi da <b>P</b> e da <b>Q</b> con la stessa apertura, poi unisci gli incroci. In alto trovi <b>A</b>.", ops: [arcoSu(Pp, 6, T1), arcoSu(Q, 6, T1), arcoSu(Pp, 6, T2), arcoSu(Q, 6, T2), seg(T1, T2, "aux"), punto(A, "A", { ld: 120 })] },
        { t: "Trova il punto medio <b>M</b> del raggio OQ: punta in Q con apertura uguale al raggio, traccia l'arco e unisci i due punti in cui taglia la circonferenza.", ops: [arco(Q, R, ang(Q, U) - 0.15, ang(Q, V) + 2 * PI + 0.15), seg(U, V, "aux"), punto(M, "M", { ld: -60 })] },
        { t: "Punta in <b>M</b> con apertura <b>MA</b> e traccia un arco da A fino al diametro: lo taglia in <b>N</b>.", ops: [arco(M, rMA, ang(M, A) - 0.08, PI + 0.12), punto(N, "N", { ld: -100 })] },
        { t: "Il segmento <b>AN</b> è il <b>lato del pentagono</b>. Punta in A con apertura AN: l'arco taglia la circonferenza in <b>B</b> ed <b>E</b>.", ops: [seg(A, N, "mis"), arcoSu(A, s, B), arcoSu(A, s, E), punto(B, "B", { ld: 18 }), punto(E, "E", { ld: 162 })] },
        { t: "Con la stessa apertura punta in B per trovare <b>C</b> e in E per trovare <b>D</b>.", ops: [arcoSu(B, s, C), arcoSu(E, s, D), punto(C, "C", { ld: -54 }), punto(D, "D", { ld: -126 })] },
        { t: "Unisci i cinque punti: ecco il <b>pentagono regolare</b> ABCDE.", ops: [poligono([A, B, C, D, E]), ...lati([A, B, C, D, E])] },
      ];
    },
  },
  {
    id: "esagono",
    gruppo: "Poligoni regolari",
    titolo: "Esagono regolare inscritto",
    intro: "Il lato dell'esagono regolare inscritto è uguale al raggio: basta riportarlo sei volte sulla circonferenza.",
    perche:
      "Ogni lato, per esempio AB, forma con il centro un triangolo OAB con OA = OB = raggio e AB = raggio: è equilatero, quindi l'angolo in O è di 60°. Sei angoli da 60° fanno 360°, cioè il giro completo: per questo l'ultimo arco ricade esattamente su A.",
    build() {
      const O = P(0, 0), R = 3.5;
      const V = [0, 60, 120, 180, 240, 300].map((g) => polar(O, R, gradi(g)));
      const [A, B, C, D, E, F] = V;
      return [
        { t: "Traccia una circonferenza di centro <b>O</b> e segna su di essa un punto <b>A</b>.", ops: [cerchio(O, A, "dati"), punto(O, "O", { ld: -90 }), punto(A, "A", { ld: 0 })] },
        { t: "<b>Senza cambiare l'apertura</b> (uguale al raggio), punta in <b>A</b> e segna <b>B</b> sulla circonferenza.", ops: [arcoSu(A, R, B), punto(B, "B", { ld: 60 })] },
        { t: "Punta in B e segna <b>C</b>, poi punta in C e segna <b>D</b>.", ops: [arcoSu(B, R, C), punto(C, "C", { ld: 120 }), arcoSu(C, R, D), punto(D, "D", { ld: 180 })] },
        { t: "Continua: da D segna <b>E</b>, da E segna <b>F</b>. L'ultimo arco, da F, ricade <b>esattamente su A</b>!", ops: [arcoSu(D, R, E), punto(E, "E", { ld: 240 }), arcoSu(E, R, F), punto(F, "F", { ld: 300 }), arcoSu(F, R, A)] },
        { t: "Unisci i sei punti: ecco l'<b>esagono regolare</b> ABCDEF.", ops: [poligono(V), ...lati(V)] },
        { t: "Bonus: unendo un vertice sì e uno no (A, C, E) si ottiene un <b>triangolo equilatero inscritto</b>.", ops: lati([A, C, E], "mis") },
      ];
    },
  },
  {
    id: "ottagono",
    gruppo: "Poligoni regolari",
    titolo: "Ottagono regolare inscritto",
    intro: "Due diametri perpendicolari dividono la circonferenza in 4 parti; con le bisettrici la dividiamo in 8.",
    perche:
      "I due diametri perpendicolari formano quattro angoli retti al centro. Le bisettrici dividono ognuno a metà, ottenendo otto angoli al centro da 45°. Archi sottesi da angoli uguali sono uguali, e così anche le corde: gli otto lati sono uguali.",
    build() {
      const O = P(0, 0), R = 4, Pp = P(-R, 0), Q = P(R, 0);
      const [T1, T2] = cc(Pp, 6, Q, 6).sort((u, v) => v.y - u.y);
      const A = P(0, R);
      const K = lontano(cc(Q, R, A, R), O), L = lontano(cc(Pp, R, A, R), O);
      const V = [0, 45, 90, 135, 180, 225, 270, 315].map((g) => polar(O, R, gradi(g)));
      return [
        { t: "Traccia una circonferenza di centro <b>O</b> e un diametro <b>PQ</b>.", ops: [cerchio(O, Q, "dati"), seg(Pp, Q, "dati"), punto(O, "O", { ld: -100 }), punto(Pp, "P", { ld: 180 }), punto(Q, "Q", { ld: 0 })] },
        { t: "Costruisci il diametro perpendicolare (archi da P e da Q con la stessa apertura e unisci gli incroci). In alto trovi <b>A</b>.", ops: [arcoSu(Pp, 6, T1), arcoSu(Q, 6, T1), arcoSu(Pp, 6, T2), arcoSu(Q, 6, T2), seg(T1, T2, "aux"), punto(A, "A", { ld: 100 })] },
        { t: "Dividi a metà l'angolo retto QOA: punta in <b>Q</b> e in <b>A</b> con apertura uguale al raggio; gli archi si incontrano in <b>K</b>.", ops: [arcoSu(Q, R, K), arcoSu(A, R, K), punto(K, "K", { ld: 45 })] },
        { t: "Allo stesso modo, con archi da <b>P</b> e da <b>A</b>, trovi <b>L</b>.", ops: [arcoSu(Pp, R, L), arcoSu(A, R, L), punto(L, "L", { ld: 135 })] },
        { t: "Traccia le rette <b>OK</b> e <b>OL</b> prolungandole: tagliano la circonferenza in quattro nuovi punti.", ops: [seg(polar(O, R + 0.6, gradi(225)), K, "aux"), seg(polar(O, R + 0.6, gradi(315)), L, "aux")] },
        { t: "Ora la circonferenza è divisa in <b>8 archi uguali</b>.", ops: V.map((v) => chiave(v, "")) },
        { t: "Unisci gli otto punti: ecco l'<b>ottagono regolare</b>.", ops: [poligono(V), ...lati(V)] },
      ];
    },
  },
  {
    id: "dodecagono",
    gruppo: "Poligoni regolari",
    titolo: "Dodecagono regolare inscritto",
    intro: "Partendo dall'esagono e dal diametro perpendicolare otteniamo 12 lati uguali con pochi archi.",
    perche:
      "Gli archi di raggio uguale al raggio, centrati negli estremi di due diametri perpendicolari, segnano punti a 30°, 60°, 120°, 150° e così via da ciascun estremo. Insieme agli estremi dei diametri (0°, 90°, 180°, 270°) si ottengono tutti i multipli di 30°: dodici archi uguali.",
    build() {
      const O = P(0, 0), R = 4;
      const Pp = P(-R, 0), Q = P(R, 0), A = P(0, R), Bb = P(0, -R);
      const [T1, T2] = cc(Pp, 6, Q, 6).sort((u, v) => v.y - u.y);
      const V = Array.from({ length: 12 }, (_, i) => polar(O, R, gradi(30 * i)));
      const archiDa = (c) => arco(c, R, ang(c, O) - gradi(65), ang(c, O) + gradi(65));
      return [
        { t: "Traccia una circonferenza di centro <b>O</b> e un diametro <b>PQ</b>.", ops: [cerchio(O, Q, "dati"), seg(Pp, Q, "dati"), punto(O, "O", { ld: -110 }), punto(Pp, "P", { ld: 180 }), punto(Q, "Q", { ld: 0 })] },
        { t: "Costruisci il diametro perpendicolare <b>AB</b> (archi da P e da Q e unione degli incroci).", ops: [arcoSu(Pp, 6, T1), arcoSu(Q, 6, T1), arcoSu(Pp, 6, T2), arcoSu(Q, 6, T2), seg(T1, T2, "aux"), punto(A, "A", { ld: 90 }), punto(Bb, "B", { ld: -90 })] },
        { t: "Con apertura <b>uguale al raggio</b> punta in <b>P</b> e in <b>Q</b> e traccia archi che tagliano la circonferenza.", ops: [archiDa(Pp), archiDa(Q)] },
        { t: "Fai lo stesso puntando in <b>A</b> e in <b>B</b>.", ops: [archiDa(A), archiDa(Bb)] },
        { t: "Insieme a P, Q, A, B ora ci sono <b>12 punti</b> equidistanti sulla circonferenza.", ops: V.map((v) => chiave(v, "")) },
        { t: "Unisci i dodici punti: ecco il <b>dodecagono regolare</b>.", ops: [poligono(V), ...lati(V)] },
      ];
    },
  },
];
