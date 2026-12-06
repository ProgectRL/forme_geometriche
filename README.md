# Riga e compasso

App web che mostra, **passo passo e con animazioni**, come si costruiscono con riga (non graduata) e compasso le principali figure geometriche.

👉 **Apri l'app:** https://progectrl.github.io/forme_geometriche/

## Costruzioni disponibili

**Costruzioni di base**
- Asse e punto medio di un segmento
- Perpendicolare per un punto della retta
- Perpendicolare da un punto esterno
- Parallela per un punto esterno
- Bisettrice di un angolo
- Copiare (trasportare) un angolo
- Trovare il centro di una circonferenza

**Poligoni regolari**
- Triangolo equilatero
- Quadrato dato il lato
- Pentagono regolare inscritto
- Esagono regolare inscritto (con triangolo inscritto)
- Ottagono regolare inscritto
- Dodecagono regolare inscritto

Ogni costruzione ha la spiegazione di ogni passo e una sezione **"Perché funziona?"**.

## Comandi
- **Avanti / Indietro** (frecce ← →) per scorrere i passi
- **Riproduci tutto** (barra spaziatrice) per l'animazione automatica
- Cursore della velocità e opzione per mostrare/nascondere compasso e riga

## Struttura
- `index.html`, `style.css`: pagina e stile
- `js/geometria.js`: calcoli (intersezioni tra rette e circonferenze) e operazioni di disegno
- `js/costruzioni.js`: elenco delle costruzioni e dei passi (per aggiungerne una basta aggiungere un elemento all'array `COSTRUZIONI`)
- `js/app.js`: animazione su canvas e interfaccia

È un sito statico: nessuna installazione, basta aprire `index.html` nel browser.
