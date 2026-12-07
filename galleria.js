(function () {
  'use strict';

  var SUPABASE_URL = 'https://jifwlgquuifzkcfamzob.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_fPI15kmN0hHbiTSAhE4tzA_0_J_O_CB';
  var db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  var statoGalleria = document.getElementById('stato-galleria');
  var galleria = document.getElementById('galleria-sedi');
  var slide = document.getElementById('galleria-slide');
  var mappaEl = document.getElementById('mappa-sedi');
  var statoSedi = document.getElementById('stato-sedi');
  var schede = document.getElementById('schede-sedi');

  var formatoData = new Intl.DateTimeFormat('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC'
  });

  function mostraStato(el, testo, isErrore) {
    el.textContent = testo;
    el.setAttribute('role', isErrore ? 'alert' : 'status');
    el.hidden = false;
  }

  function nascondiStato(el) {
    el.hidden = true;
    el.textContent = '';
  }

  // Messaggio per tutta la pagina: galleria, mappa e schede restano nascoste.
  function mostraMessaggio(testo, isErrore) {
    mostraStato(statoGalleria, testo, isErrore);
    mostraStato(statoSedi, testo, isErrore);
    galleria.hidden = true;
    mappaEl.hidden = true;
    schede.replaceChildren();
  }

  function leggiTabella(nome) {
    return db.from(nome).select('*').order('id').then(function (risposta) {
      if (risposta.error) {
        throw risposta.error;
      }
      return risposta.data || [];
    });
  }

  function creaElemento(tag, classe, testo) {
    var el = document.createElement(tag);
    if (classe) { el.className = classe; }
    if (testo !== undefined) { el.textContent = testo; }
    return el;
  }

  function formattaData(isoData) {
    var data = new Date(isoData + 'T00:00:00Z');
    if (isNaN(data.getTime())) {
      return isoData || '';
    }
    var testo = formatoData.format(data);
    return testo.charAt(0).toUpperCase() + testo.slice(1);
  }

  function urlIndicazioni(indirizzo) {
    return 'https://www.google.com/maps/dir/?api=1&destination=' +
      encodeURIComponent(indirizzo || '');
  }

  // ---- Galleria: Swiper parte solo dopo che le slide sono nel DOM ----
  function creaGalleria(sedi) {
    sedi.forEach(function (sede) {
      var figura = creaElemento('figure', 'swiper-slide');

      var img = document.createElement('img');
      img.src = sede.immagine || '';
      img.alt = sede.immagine_alt || '';
      img.width = 1200;
      img.height = 675;
      figura.appendChild(img);

      var didascalia = creaElemento('figcaption');
      didascalia.appendChild(creaElemento('strong', '', sede.luogo || sede.nome || ''));
      didascalia.appendChild(document.createTextNode(' - ' + (sede.indirizzo || '')));
      figura.appendChild(didascalia);

      slide.appendChild(figura);
    });

    nascondiStato(statoGalleria);
    galleria.hidden = false; // prima di Swiper, altrimenti misura 0

    new Swiper('.luoghi-swiper', {
      slidesPerView: 1,
      keyboard: { enabled: true },
      a11y: { enabled: true },
      navigation: {
        prevEl: '.luoghi-swiper .swiper-button-prev',
        nextEl: '.luoghi-swiper .swiper-button-next'
      }
    });
  }

  // ---- Mappa Leaflet: creata dopo l'arrivo dei dati ----
  function creaMappa(sedi) {
    mappaEl.hidden = false; // il contenitore deve essere visibile e con altezza

    var mappa = L.map('mappa-sedi', { scrollWheelZoom: false });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(mappa);

    var punti = [];
    sedi.forEach(function (sede) {
      if (typeof sede.latitudine !== 'number' || typeof sede.longitudine !== 'number') {
        return;
      }
      var punto = [sede.latitudine, sede.longitudine]; // prima latitudine, poi longitudine
      punti.push(punto);

      var popup = document.createElement('div');
      popup.appendChild(creaElemento('strong', '', sede.nome || ''));
      popup.appendChild(document.createElement('br'));
      popup.appendChild(document.createTextNode(sede.indirizzo || ''));

      L.marker(punto, { title: sede.nome || '', alt: sede.nome || 'Sede' })
        .addTo(mappa)
        .bindPopup(popup);
    });

    if (punti.length > 0) {
      mappa.fitBounds(punti, { padding: [30, 30] });
    } else {
      mappa.setView([45.0703, 7.6869], 12); // centro di Torino
    }
  }

  // ---- Schede delle sedi con gli eventi ospitati ----
  function creaSchede(sedi, eventi) {
    var perSede = new Map();
    (eventi || []).forEach(function (e) {
      if (!perSede.has(e.sede_id)) { perSede.set(e.sede_id, []); }
      perSede.get(e.sede_id).push(e);
    });

    schede.replaceChildren.apply(schede, sedi.map(function (sede) {
      var scheda = creaElemento('article', 'event-card');
      var corpo = creaElemento('div', 'event-body');

      corpo.appendChild(creaElemento('p', 'event-meta', sede.luogo || ''));
      corpo.appendChild(creaElemento('h3', '', sede.nome || ''));
      corpo.appendChild(creaElemento('p', '', sede.indirizzo || ''));

      var pLink = document.createElement('p');
      var link = creaElemento('a', '', 'Indicazioni per ' + (sede.luogo || sede.nome || 'la sede'));
      link.href = urlIndicazioni(sede.indirizzo);
      pLink.appendChild(link);
      corpo.appendChild(pLink);

      var pTitolo = document.createElement('p');
      pTitolo.appendChild(creaElemento('strong', '', 'Ospita:'));
      corpo.appendChild(pTitolo);

      if (eventi === null) {
        corpo.appendChild(creaElemento('p', 'event-place', 'Gli appuntamenti non sono disponibili al momento.'));
      } else {
        var elenco = (perSede.get(sede.id) || []).slice().sort(function (a, b) {
          return ((a.data || '') + ' ' + (a.orario || ''))
            .localeCompare((b.data || '') + ' ' + (b.orario || ''));
        });

        if (elenco.length === 0) {
          corpo.appendChild(creaElemento('p', 'event-place', 'Questa sede non ospita appuntamenti.'));
        } else {
          var ul = creaElemento('ul', 'sedi-eventi');
          elenco.forEach(function (e) {
            var quando = [formattaData(e.data), e.orario].filter(Boolean).join(', ');
            ul.appendChild(creaElemento('li', '', (e.titolo || '') + (quando ? ' (' + quando + ')' : '')));
          });
          corpo.appendChild(ul);
        }
      }

      scheda.appendChild(corpo);
      return scheda;
    }));

    nascondiStato(statoSedi);
  }

  // Se una parte fallisce, le altre continuano.
  function esegui(fn) {
    try { fn(); } catch (errore) { console.error(errore); }
  }

  function avvia() {
    Promise.allSettled([leggiTabella('sedi'), leggiTabella('eventi')])
      .then(function (esiti) {
        if (esiti[0].status === 'rejected') {
          console.error(esiti[0].reason);
          mostraMessaggio('Non è stato possibile leggere le sedi. Riprova più tardi.', true);
          return;
        }

        var sedi = esiti[0].value;
        var eventi = null; // null = eventi non leggibili
        if (esiti[1].status === 'rejected') {
          console.error(esiti[1].reason);
        } else {
          eventi = esiti[1].value;
        }

        if (sedi.length === 0) {
          mostraMessaggio('Al momento non ci sono sedi da mostrare.', false);
          return;
        }

        esegui(function () { creaGalleria(sedi); });
        esegui(function () { creaMappa(sedi); });
        esegui(function () { creaSchede(sedi, eventi); });
      })
      .catch(function (errore) {
        console.error(errore);
        mostraMessaggio('Si è verificato un errore nella visualizzazione delle sedi.', true);
      });
  }

  avvia();
})();