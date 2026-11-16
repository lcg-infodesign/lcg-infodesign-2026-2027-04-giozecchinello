# Carestie nel mondo

Due pagine (`index.html` insieme, `dettaglio.html` dettaglio) con un solo file JavaScript (`js/app.js`).
I dati sono nel CSV `assets/famines.csv` e vengono caricati con `loadTable` dentro `preload()`.

## Come avviare (importante)

Il browser non permette a una pagina aperta dal disco di leggere un file CSV. Per questo il progetto va avviato da un server locale.

Dalla cartella del progetto, nel terminale:

    python3 -m http.server 8000

poi apri nel browser: http://localhost:8000/index.html

Se apri `index.html` con doppio clic, la pagina mostra il messaggio "Non riesco a leggere assets/famines.csv".

## Struttura

    index.html        pagina di insieme (data-pagina="insieme")
    dettaglio.html    pagina di dettaglio (data-pagina="dettaglio")
    style.css
    assets/famines.csv
    js/app.js         tutto il codice, con sezioni numerate
    libraries/p5.min.js

## Ordine di esecuzione (p5)

1. `preload()`: carica il CSV con `loadTable`. p5 aspetta che il file sia letto.
2. `setup()`: converte le righe in oggetti, calcola estremi e scale, filtra per continente, prepara il layout.
3. `draw()`: disegna a ogni frame.
4. `mousePressed()`, `mouseMoved()`: interazione.

## Parametri

- `index.html?continente=africa|asia|europe|america|tutti`
- `dettaglio.html?riga=N&continente=...` (N da 1 a 78, posizione nel CSV)
