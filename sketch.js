//CARESTIE NEL MONDO
// VARIABILI
let tabella;                 // il file CSV
let errore = "";             // messaggio se il file non si apre
let righe = [];              // tutte le righe, una per evento
let visibili = [];           // le righe del continente scelto
let minMorti, maxMorti;      // il numero di morti più piccolo e più grande
let piuGrave;                // la riga con più morti
let scelto;                  // pagina dettaglio: la riga da mostrare
let posto;                   // pagina dettaglio: posto in classifica
let cerchi = [];             // pagina insieme: dove sta ogni cerchio
let grandezzaMax = 10;       // dimensione massima dei cerchi
let sotto = null;            // il cerchio sotto il mouse

// Dal nome della pagina e dall'indirizzo
let pagina = document.body.dataset.pagina;
let parametri = new URLSearchParams(window.location.search);
let filtro = parametri.get("continente") || "tutti";
let numeroRiga = parseInt(parametri.get("riga")) || 1;

// Anni della traccia (dal 1846 al 2011)
let primoAnno = 1846;
let ultimoAnno = 2011;


//CARICO IL FILE
function preload() {
  tabella = loadTable("assets/famines.csv", "csv", "header")
}
// PREPARO TUTTO
function setup() {
  createCanvas(windowWidth, windowHeight);
  if (errore !== "") return;

  //Leggo ogni riga del file e la salvo come un insieme di dati
  for (let i = 0; i < tabella.getRowCount(); i++) {
    let r = tabella.getRow(i);
    righe.push({
      riga: i + 1,
      paese: r.getString("Country"),
      continente: r.getString("continent"),
      periodo: r.getString("Year"),
      inizio: Number(r.getString("start")),
      fine: Number(r.getString("end")),
      durata: Number(r.getString("duration")),
      morti: Number(r.getString("Excess Mortality midpoint")),
      minimo: Number(r.getString("Excess Mortality lower")),    // NaN se nel file c'è "-"
      massimo: Number(r.getString("Excess Mortality upper")),
      fonte: r.getString("Source")
    });
  }

  //Trovo il numero di morti più piccolo e più grande
  minMorti = righe[0].morti;
  maxMorti = righe[0].morti;
  piuGrave = righe[0];
  for (let i = 0; i < righe.length; i++) {
    if (righe[i].morti < minMorti) minMorti = righe[i].morti;
    if (righe[i].morti > maxMorti) {
      maxMorti = righe[i].morti;
      piuGrave = righe[i];
    }
  }

  // Scelgo le righe del continente indicato nell'indirizzo
  for (let i = 0; i < righe.length; i++) {
    if (filtro === "tutti" || righe[i].continente === filtro) {
      visibili.push(righe[i]);
    }
  }

  //Preparo la pagina che è aperta
  if (pagina === "insieme") {
    creaGriglia();
    let pulsante = document.querySelector('#filtri a[data-c="' + filtro + '"]');
    if (pulsante) pulsante.classList.add("attivo");
  } else {
    preparaDettaglio();
  }
}

// Metto i cerchi in una griglia, dal più grave al meno grave
function creaGriglia() {
  // Copio la lista e la ordino, così non cambio l'ordine originale
  let lista = visibili.slice();
  lista.sort(function (a, b) { return b.morti - a.morti; });

  let margine = 24;
  let inizioY = 190;
  let larghezza = width - 2 * margine;
  let altezza = height - inizioY - 70;

  let colonne = Math.ceil(Math.sqrt(lista.length * larghezza / altezza));
  let righeGriglia = Math.ceil(lista.length / colonne);
  let lato = Math.min(larghezza / colonne, altezza / righeGriglia, 170);
  let x0 = margine + (larghezza - colonne * lato) / 2;

  grandezzaMax = lato * 0.2;
  cerchi = [];
  for (let i = 0; i < lista.length; i++) {
    let colonna = i % colonne;
    let riga = Math.floor(i / colonne);
    cerchi.push({
      dati: lista[i],
      x: x0 + colonna * lato + lato / 2,
      y: inizioY + riga * lato + lato / 2
    });
  }
}

// Preparo i valori del pannello e i pulsanti della pagina dettaglio
function preparaDettaglio() {
  scelto = righe[numeroRiga - 1];

  // Posto in classifica: 1 + quanti hanno più morti
  posto = 1;
  for (let i = 0; i < righe.length; i++) {
    if (righe[i].morti > scelto.morti) posto = posto + 1;
  }

  // Scrivo ogni valore nel suo spazio del pannello (dettaglio.html)
  let nomi = { africa: "Africa", asia: "Asia", europe: "Europa", america: "America" };
  document.getElementById("d-riga").textContent = scelto.riga;
  document.getElementById("d-totale").textContent = righe.length;
  document.getElementById("d-posto").textContent = posto;
  document.getElementById("d-paese").textContent = scelto.paese;
  document.getElementById("d-periodo").textContent = scelto.periodo;
  document.getElementById("d-continente").textContent = nomi[scelto.continente] || scelto.continente;
  document.getElementById("d-morti").textContent = scelto.morti.toLocaleString("it-IT");
  document.getElementById("d-intervallo").textContent =
    (isNaN(scelto.minimo) ? "n.d." : scelto.minimo.toLocaleString("it-IT")) + " – " +
    (isNaN(scelto.massimo) ? "n.d." : scelto.massimo.toLocaleString("it-IT"));
  document.getElementById("d-inizio").textContent = scelto.inizio;
  document.getElementById("d-durata").textContent = scelto.durata + " anni";
  document.getElementById("d-fonte").textContent = scelto.fonte;

  // Pulsanti: torna all'insieme, riga prima e riga dopo nel filtro
  document.getElementById("link-indietro").href = "index.html?continente=" + filtro;
  let posFiltro = visibili.indexOf(scelto);
  let prima = visibili[posFiltro - 1];
  let dopo = visibili[posFiltro + 1];
  if (prima) document.getElementById("link-prec").href = "dettaglio.html?riga=" + prima.riga + "&continente=" + filtro;
  else document.getElementById("link-prec").style.display = "none";
  if (dopo) document.getElementById("link-succ").href = "dettaglio.html?riga=" + dopo.riga + "&continente=" + filtro;
  else document.getElementById("link-succ").style.display = "none";
}


//CALCOLI DI COLORE E GRANDEZZA
// Da 0 (pochi morti) a 1 (tanti morti). Uso la radice quadrata,
// così l'AREA del cerchio cresce come il numero di morti.
function grandezza(morti) {
  let t = (Math.sqrt(morti) - Math.sqrt(minMorti)) / (Math.sqrt(maxMorti) - Math.sqrt(minMorti));
  return constrain(t, 0, 1);
}

// Colore: dal giallo al rosso, secondo la grandezza
function coloreDi(morti) {
  let t = grandezza(morti);
  return [lerp(255, 178, t), lerp(214, 24, t), lerp(102, 43, t)];
}

// DISEGNO DI UN CERCHIO
// d = i dati, (x, y) = centro, grande = dimensione massima
// evidenza = bordo bianco, scriviAnni = scrive gli anni (solo dettaglio)
function disegnaCerchio(d, x, y, grande, evidenza, scriviAnni) {
  let raggioTraccia = grande * 1.3 + 4;

  // 1. Cerchio grigio: il tempo
  noFill();
  stroke(55, 55, 70);
  strokeWeight(1);
  circle(x, y, raggioTraccia * 2);

  // 2. Arco arancio: parte dall'anno di inizio, lungo quanto la durata
  let partenza = -PI / 2 + (d.inizio - primoAnno) / (ultimoAnno - primoAnno) * TWO_PI;
  let lunghezza = d.durata / (ultimoAnno - primoAnno) * TWO_PI;
  stroke(255, 122, 69);
  strokeWeight(max(2, grande * 0.12));
  arc(x, y, raggioTraccia * 2, raggioTraccia * 2, partenza, partenza + lunghezza);

  // 3. Disco pieno: i morti (colore e grandezza)
  let colore = coloreDi(d.morti);
  let raggioDisco = grande * (0.15 + 0.85 * grandezza(d.morti));
  fill(colore[0], colore[1], colore[2]);
  stroke(evidenza ? 255 : 30);
  strokeWeight(evidenza ? 2 : 1);
  circle(x, y, raggioDisco * 2);

  // 4. Anelli sottili: minimo e massimo (se ci sono)
  noFill();
  stroke(150, 150, 170);
  strokeWeight(1);
  if (!isNaN(d.minimo)) {
    circle(x, y, grande * (0.15 + 0.85 * grandezza(d.minimo)) * 2);
  }
  if (!isNaN(d.massimo)) {
    circle(x, y, grande * (0.15 + 0.85 * grandezza(d.massimo)) * 2);
  }

  // 5. Anni scritti attorno al cerchio (solo nel dettaglio)
  if (scriviAnni) {
    noStroke();
    fill(120);
    textSize(10);
    textAlign(CENTER, CENTER);
    let anni = [1850, 1900, 1950, 2000];
    for (let i = 0; i < anni.length; i++) {
      let a = -PI / 2 + (anni[i] - primoAnno) / (ultimoAnno - primoAnno) * TWO_PI;
      text(anni[i], x + cos(a) * (raggioTraccia + 12), y + sin(a) * (raggioTraccia + 12));
    }
  }
}
//DISEGNO
function draw() {
  background(16, 16, 20);

  // Se il file non si è aperto, mostro solo l'errore
  if (errore !== "") {
    fill(255, 150, 120);
    textSize(16);
    textAlign(CENTER, CENTER);
    text(errore, width / 2, height / 2);
    return;
  }

  if (pagina === "insieme") {
    // --- Titolo e spiegazione ---
    noStroke();
    textAlign(LEFT, TOP);
    fill(255);
    textSize(20);
    textStyle(BOLD);
    text("CARESTIE NEL MONDO · visione d'insieme", 24, 18);

    textStyle(NORMAL);
    fill(170);
    textSize(12);
    text(cerchi.length + " eventi · clic su un glifo per il dettaglio", 24, 46);

    fill(210);
    text("Disco e colore: morti stimati, stessa scala per tutti i glifi", 24, 80);
    text("Anelli sottili: minimo e massimo della stima", 24, 98);
    fill(255, 122, 69);
    text("Arco arancio: inizio (angolo) e durata (lunghezza) sulla traccia 1846–2011", 24, 116);

    // --- Barra dei colori in alto a destra ---
    let barraX = width - 300;
    let barraY = 40;
    for (let i = 0; i < 252; i++) {
      let t = i / 251;
      let morti = sq(sqrt(minMorti) + t * (sqrt(maxMorti) - sqrt(minMorti)));
      let colore = coloreDi(morti);
      fill(colore[0], colore[1], colore[2]);
      rect(barraX + i, barraY, 1, 12);
    }
    fill(180);
    textSize(10);
    textAlign(LEFT, TOP);
    text(minMorti.toLocaleString("it-IT"), barraX, barraY + 18);
    textAlign(RIGHT, TOP);
    text(maxMorti.toLocaleString("it-IT"), barraX + 252, barraY + 18);
    textAlign(LEFT, TOP);
    text("morti stimati (scala radice quadrata)", barraX, barraY - 16);

    // --- Tutti i cerchi, con il nome sotto ---
    for (let i = 0; i < cerchi.length; i++) {
      let c = cerchi[i];
      let evidenziato = (c === sotto);
      disegnaCerchio(c.dati, c.x, c.y, grandezzaMax, evidenziato, false);

      let nome = c.dati.paese;
      if (nome.length > 15) nome = nome.slice(0, 14) + "…";
      noStroke();
      fill(evidenziato ? 255 : 150);
      textSize(10);
      textAlign(CENTER, TOP);
      text(c.dati.riga + ". " + nome, c.x, c.y + grandezzaMax * 1.3 + 12);
    }
  } else {
    // --- Due cerchi con la stessa grandezza, uno accanto all'altro ---
    let area = width - 380;   // lo spazio a sinistra del pannello
    let grande = min((area / 2) / 2.9, height * 0.28);
    let cy = height / 2 - 10;
    let xA = area * 0.25 + 40;
    let xB = area * 0.75 + 40;
    disegnaCerchio(scelto, xA, cy, grande, true, true);
    disegnaCerchio(piuGrave, xB, cy, grande, false, true);

    // --- Scritte sotto i cerchi ---
    let yScritte = cy + grande * 1.3 + 38;
    noStroke();
    textAlign(CENTER, TOP);
    fill(255);
    textSize(16);
    textStyle(BOLD);
    text(scelto.paese, xA, yScritte);

    textStyle(NORMAL);
    fill(160);
    textSize(12);
    text(scelto.periodo + " · " + scelto.morti.toLocaleString("it-IT") + " morti stimati", xA, yScritte + 22);

    fill(150);
    text("Riferimento: evento più grave del dataset", xB, yScritte);
    fill(120);
    textSize(11);
    text(piuGrave.paese + " · " + piuGrave.periodo, xB, yScritte + 20);

    fill(110);
    textAlign(CENTER, BOTTOM);
    text("I due glifi usano la stessa scala: si confrontano direttamente.", width / 2 - 190, height - 24);
  }
}


// ---------- 7. MOUSE ----------
// Il mouse passa sopra un cerchio: compare il nome (solo pagina insieme)
function mouseMoved() {
  if (pagina !== "insieme") return;

  sotto = null;
  for (let i = 0; i < cerchi.length; i++) {
    let distanza = dist(mouseX, mouseY, cerchi[i].x, cerchi[i].y);
    if (distanza < grandezzaMax * 1.3 + 6) {
      sotto = cerchi[i];
      break;
    }
  }

  let tooltip = document.getElementById("tooltip");
  if (sotto) {
    cursor("pointer");
    tooltip.style.display = "block";
    tooltip.style.left = (mouseX + 14) + "px";
    tooltip.style.top = (mouseY - 20) + "px";
    tooltip.textContent = sotto.dati.paese + "\n" + sotto.dati.periodo + " · " +
      sotto.dati.morti.toLocaleString("it-IT") + " morti stimati";
  } else {
    cursor("default");
    tooltip.style.display = "none";
  }
}

// Clic su un cerchio: apro la pagina di dettaglio di quella riga
function mousePressed(event) {
  if (pagina !== "insieme" || sotto === null) return;
  if (event.target.tagName !== "CANVAS") return;   // clic su un pulsante: non faccio nulla
  window.location.href = "dettaglio.html?riga=" + sotto.dati.riga + "&continente=" + filtro;
}


// ---------- 8. FINESTRA ----------
// Se cambio la dimensione della finestra, ricalcolo la griglia
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (errore === "" && pagina === "insieme") creaGriglia();
}