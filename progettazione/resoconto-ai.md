## Sessione N.1

## Che cosa ho chiesto

- Capire perché `sedi.json` dava errore e come correggerlo.
- Completare `eventi.json` con i quattro eventi mancanti, ricavandoli da `programma.html` e `info.html`.
- Scrivere `dati/SCHEMA.md`: entità, campi, chiavi, relazione Evento–Sede, quantità, aggiornamento dei dati, contenuto della pagina e schema Mermaid.
- Far costruire le schede di `programma.html` da `eventi.json` e `sedi.json` con `fetch`, con messaggi per caricamento, nessun evento ed errore, e «Sede da definire» per un `sede_id` sbagliato.
- Aggiungere una sezione «Meteo a Torino adesso» con i dati di Open-Meteo, e portarla dentro `programma.html` e il suo stile in `style.css`.
- Domande di chiarimento: unire i file JavaScript, aprire il sito con una live preview, capire perché il meteo restava fermo.

## Che cosa ho usato, modificato o scartato

- **Usato:** i JSON completati, `SCHEMA.md`, `programma.js` (schede dai JSON), `meteo.js` (meteo attuale con fonte e licenza), gli stili dei messaggi e della card meteo ricavati dalle regole di `.event-card` in `style.css`.
- **Modificato:**
  - Ho spostato gli stili dal blocco `<style>` di `programma.html` a `style.css`.
  - Ho fatto diventare le etichette del meteo (Temperatura, Vento, Dato rilevato) del colore primario del sito.
  - Ho chiesto di ricevere solo le modifiche da fare nei file, senza che l'AI rigenerasse tutto.
- **Scartato:**
  - L'idea di unire tutti gli script in `script.js`: l'AI l'ha sconsigliata perché ogni pagina usa script diversi e un errore ne fermerebbe altri.

## Come ho verificato

- L'AI non poteva aprire il sito in un browser. Ha controllato il codice confrontandolo con i file che ho incollato (HTML, CSS, JSON): ad esempio ha ricavato i `sede_id` dai nomi delle sedi e ha verificato quali classi CSS esistevano già.
- Le prove sul funzionamento le ho fatte io in locale, con live preview ds VS Code, guardando le schede, il meteo e gli errori.

## Problemi e soluzioni

- **Errore in `sedi.json`:** c'erano tre array separati, e un file JSON può avere un solo valore radice. Soluzione: un solo array con gli oggetti separati da virgole.
- **Cambiando un `id` in `eventi.json` il luogo non cambiava:** la sede dipende da `sede_id`, non da `id`. Se cambia l'`id` di una sede, gli eventi collegati mostrano «Sede da definire».
- **`fetch` non funziona con il doppio clic sul file:** serve un server locale (Live Preview o Live Server, oppure `python -m http.server`).
- **Meteo fermo alle 18:15:** Open-Meteo aggiorna il dato ogni 15 minuti e la pagina lo chiedeva una sola volta. Soluzione: richiesta ripetuta ogni 15 minuti con `setInterval` e `cache: 'no-store'`, tenendo i dati precedenti se un aggiornamento fallisce.
- **Contrasto del colore primario:** l'AI ha segnalato che `#C65C36` su bianco è poco sotto il rapporto consigliato per il testo piccolo e ha proposto `--colore-primario-scuro` come alternativa.

## Sessione N.2

## Che cosa ho chiesto

- Spostare la sezione «Meteo a Torino adesso» da `programma.html` a `info.html`, chiarendo che è il meteo di oggi e non la previsione per il festival.
- Convertire `eventi.json` e `sedi.json` in due file CSV con i nomi dei campi nella prima riga.
- Far leggere a `programma.js` eventi e sedi dai due fogli Google pubblicati in CSV, con Papa Parse, tenendo uguali schede, stile e messaggi.
- Aggiungere nella Home la sezione «Notizie da Torino» (scheda `notizie` con `IMPORTFEED`, CSV pubblicato, `notizie.js`, stile del sito).
- Aggiornare `SCHEMA.md` perché i dati stanno nel foglio e si modificano senza commit.
- Capire perché le notizie non cambiavano, dopo aver aggiunto uno script Apps Script a tempo.

## Che cosa ho usato, modificato o scartato

- **Usato**: la funzione `caricaCsv` in `programma.js` al posto di `caricaJson`, con `id` e `sede_id` convertiti in numeri; `notizie.js`; Papa Parse da CDN; il resto di `programma.js` è rimasto uguale.
- **Scartato**: la soluzione con un file `dati-csv.js` che dirottava la `fetch`. L'AI l'aveva proposta perché non vedeva `programma.js`. Quando le ho mandato il file, ho scelto di modificarlo direttamente.
- **Modificato**: la funzione `formattaData` di `notizie.js`, riscritta due volte (prima per il formato data del feed RSS, poi per aggiungere l'ora). Lo stile delle notizie è stato cambiato da una card per notizia a un unico riquadro, riusando classi e colori già presenti in `style.css`.
- **Aggiornato**: `SCHEMA.md`, con gli indirizzi dei fogli, le regole per chi modifica il foglio (nomi dei campi, `id` nuovi, `data` e `orario` come testo) e la scheda `notizie`.

## Come è stato verificato

- Aprendo gli indirizzi dei due fogli pubblicati e confrontando intestazioni, numero di righe e valori con i dati originali.
- Leggendo il feed ANSA per creare `notizie.csv` e, più avanti, per confrontarlo con la scheda e con il sito.
- Controllando i miei screenshot (sezione bloccata su «Caricamento…», date in inglese, riquadro vuoto, elenco delle esecuzioni, formula con `?v=`).
- Convertendo il numero `v=1795675350761` della formula: corrisponde al 26 novembre 2026, ore 07:42:30, cioè all'ultima esecuzione dello script. Lo script quindi riscrive la formula a ogni giro.
- Limite: l'AI non ha potuto provare il codice nel mio browser, né vedere il foglio Google o lo script. Ogni modifica l'ho provata io.

## Problemi avuti e come li ho risolti

- **Sezione bloccata su «Caricamento delle notizie…»**: mancavano `notizie.js` e l'indirizzo CSV della scheda. Ho creato il file, pubblicato la scheda e inserito l'indirizzo.
- **Data in inglese** («Sun, 22 Nov 2026…»): `formattaData` non riconosceva il formato RSS. Ho sostituito la funzione, poi aggiunto l'ora.
- **Riquadro vuoto sotto le notizie**: era la lista ancora senza voci. Si risolve nascondendola finché è vuota (`.notizie:empty`).
- **Attivatore senza «ultima esecuzione»**: non era ancora partito. Dopo un'ora le esecuzioni risultavano «Completata».
- **Notizie che non cambiavano**: lo script funziona e foglio e sito mostrano le stesse cinque notizie del feed. Il feed però non ha voci più recenti del 25 novembre alle 18:56 e non è in ordine cronologico, quindi `IMPORTFEED` prende le prime cinque del feed e non le più recenti. 

Per l'aggiornamento delle notizie ogni ora, ho seguito le istruzioni sul file "guida-script-notizie.pdf" senza chiedere il procedimento all'AI, usata successivamente per chiedere delle delucidazioni su come verificare l'effettivo funzionamento dello script.

## Sessione N.3

## Che cosa ho chiesto

La prima parte dell'esercizio l'ho eseguita seguendo le indicazioni della consegna con solo piccole delucidazioni chieste all'AI.
- Come impostare le tabelle `eventi` e `sedi` su Supabase: chiave primaria su `id` (`int8`), come correggere una tabella con la spunta Primary su tutte le colonne, come creare la chiave esterna `eventi.sede_id` → `sedi.id`.

Successivamente ho chiesto:
- Come far leggere a `programma.html` eventi e sedi da Supabase (con `supabase-js` da CDN) al posto dei fogli CSV di Google.
- Come far generare a `info.html` galleria Swiper, schede delle sedi e (parte facoltativa) mappa Leaflet leggendo `sedi` ed `eventi`.
- Piccoli aiuti sul CSS (spazio tra la mappa e il titolo «Le sedi e i loro appuntamenti») e su due errori comparsi durante le prove.

## Che cosa ho usato, modificato o eliminato

- **Usato:** la libreria `supabase-js` da CDN con un client `db`; la funzione `leggiTabella` al posto di `caricaCsv`; un unico `galleria.js` che legge `sedi` ed `eventi` una volta sola e poi crea galleria, mappa e schede; Leaflet con tile di OpenStreetMap e attribuzione; la regola `[hidden] { display: none; }` per gli elementi nascosti.
- **Eliminato:** PapaParse e i link ai fogli CSV; la conversione manuale di `id` e `sede_id` in numero (Supabase li restituisce già come numeri); le schede e le slide scritte a mano in `info.html`; la mappa uMap (iframe) e il link «Visualizza la mappa a schermo intero».
- **Modificato da me:** URL e chiave publishable di Supabase al posto dei segnaposto; il margine sotto la mappa con `margin-bottom`.
- **Invariato:** schede, stile, ordinamento, messaggi di caricamento, di nessun evento e d'errore, «Sede da definire», `meteo.js`.

## Come è stato verificato

- L'AI non ha potuto eseguire il codice né aprire il mio progetto Supabase: ha controllato la coerenza con i file che ho incollato (`programma.js`, `info.html`, `style.css`) e con le colonne visibili negli screenshot della tabella `sedi`.
- La verifica pratica l'ho fatta io: apertura della pagina in Live Preview, controllo della console del browser (F12) per gli errori, controllo che la mappa mostrasse l'attribuzione a OpenStreetMap e i marcatori nelle posizioni giuste.

## Problemi avuti e come li ho risolti

- **Chiave primaria spuntata su tutte le colonne:** togliere la spunta da tutte le colonne tranne `id` da Edit table; in alternativa, rimuovere il vincolo e ricrearlo con SQL.
- **Avviso «Non è stato possibile leggere le tabelle eventi e sedi»:** nel codice c'erano ancora i segnaposto di `SUPABASE_URL` e `SUPABASE_KEY`proposti dall'AI; la soluzione indicata è copiare Project URL e chiave publishable da Project Settings → API. Per il caso di pagina vuota senza errori, vanno create le policy di lettura (RLS) su entrambe le tabelle.
- **Errore 404 su «Visualizza la mappa a schermo intero»:** era un link rimasto dalla vecchia mappa uMap; con Leaflet non serve, quindi va eliminato (oppure sostituito con un link a OpenStreetMap).
- **Poco spazio tra la mappa e il titolo:** ho provato a mettere `margin-bottom` dentro la regola `[hidden]`, ma così non aveva effetto; la correzione è stata tenere due regole separate, una per `#mappa-sedi` (con il margine) e una solo con `display: none` per gli elementi nascosti.