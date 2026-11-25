(function () {
  'use strict';

  var URL_NOTIZIE = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQl-eXNwpkGoayKWOUdShAAGx7G616O4Ca7ZBARRHLxZX7C6aVIQhHmYs5ekgWothuVic0DgjXCnBZk/pub?gid=1333548948&single=true&output=csv';
  var MAX_NOTIZIE = 5;

  var lista = document.getElementById('elenco-notizie');
  var stato = document.getElementById('stato-notizie');
  if (!lista || !stato) { return; }

  var formatoData = new Intl.DateTimeFormat('it-IT', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });

  function mostraStato(testo, isErrore) {
    stato.textContent = testo;
    stato.setAttribute('role', isErrore ? 'alert' : 'status');
    stato.hidden = false;
    lista.replaceChildren();
  }

  // Accetta "2026-11-25 10:30:00", "25/11/2026 10:30:00"
  // e "Sun, 22 Nov 2026 22:30:28 +0100" (formato RSS).
  // Restituisce "22 novembre 2026, ore 22:30".
  // Se manca l'ora mostra solo la data; se il formato non è riconosciuto, il testo così com'è.
  var MESI = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
               jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

  function formattaData(testo) {
    var t = String(testo || '').trim();
    var anno, mese, giorno;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t);

    if (m) {
      anno = +m[1]; mese = +m[2]; giorno = +m[3];
    } else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t))) {
      giorno = +m[1]; mese = +m[2]; anno = +m[3];
    } else if ((m = /^[A-Za-z]{3},\s*(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/.exec(t)) &&
               MESI[m[2].toLowerCase()]) {
      giorno = +m[1]; mese = MESI[m[2].toLowerCase()]; anno = +m[3];
    } else {
      return t;
    }

    var data = new Date(Date.UTC(anno, mese - 1, giorno));
    if (isNaN(data.getTime())) { return t; }

    var testoData = formatoData.format(data);

    // Cerca l'ora (HH:MM) nel testo, ignorando secondi e fuso orario.
    var ora = /(\d{1,2}):(\d{2})/.exec(t);
    if (ora) {
      testoData += ', ore ' + ('0' + ora[1]).slice(-2) + ':' + ora[2];
    }
    return testoData;
  }

  // Collega solo indirizzi http/https.
  function linkValido(testo) {
    return /^https?:\/\//i.test(String(testo || '').trim());
  }

  function creaVoce(riga) {
    var li = document.createElement('li');

    var data = document.createElement('p');
    data.className = 'event-meta';
    data.textContent = formattaData(riga.data);

    var titolo = document.createElement('p');
    titolo.className = 'notizia-titolo';
    if (linkValido(riga.link)) {
      var a = document.createElement('a');
      a.href = riga.link.trim();
      a.textContent = riga.titolo;
      titolo.appendChild(a);
    } else {
      titolo.textContent = riga.titolo;
    }

    li.appendChild(data);
    li.appendChild(titolo);
    return li;
  }

  function avvia() {
    mostraStato('Caricamento delle notizie…', false);

    Papa.parse(URL_NOTIZIE, {
      download: true,
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: function (h) { return h.trim(); },
      complete: function (risultato) {
        var righe = risultato.data.filter(function (r) {
          return r.titolo && String(r.titolo).trim() !== '';
        }).slice(0, MAX_NOTIZIE);

        if (righe.length === 0) {
          mostraStato('Al momento non ci sono notizie disponibili.', false);
          return;
        }
        lista.replaceChildren.apply(lista, righe.map(creaVoce));
        stato.hidden = true;
        stato.textContent = '';
      },
      error: function (errore) {
        console.error(errore);
        mostraStato('Le notizie non sono disponibili in questo momento. Riprova più tardi.', true);
      }
    });
  }

  avvia();
})();
