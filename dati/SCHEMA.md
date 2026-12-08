# Scheda dati — Segnale

Dati del festival Segnale (12–13 giugno, Torino), conservati in due tabelle di un database **Supabase**:

- tabella `eventi`: gli appuntamenti del programma
- tabella `sedi`: i luoghi in cui si svolgono

Resta invece nel foglio Google la scheda `notizie` (le ultime notizie dal feed di ANSA Piemonte, vedi sezione 8), letta da `notizie.js`.

Le tabelle sono lette da due file:

- `programma.js`: eventi e sedi, per la pagina Programma;
- `galleria.js`: sedi ed eventi, per la pagina Info e luoghi (galleria, mappa e schede delle sedi).

Entrambi usano `supabase-js` da CDN e leggono con `SUPABASE_URL` e `SUPABASE_KEY` (chiave **publishable/anon**), scritti in cima al file. Gli indirizzi dei fogli CSV di eventi e sedi, e gli eventuali file JSON o CSV nella cartella `dati/`, non sono più letti dal sito.

## 1. Entità

- **Evento**: un appuntamento del festival (incontro, laboratorio o mostra).
- **Sede**: un luogo che ospita gli appuntamenti.

## 2. Campi e tipi

Ogni tabella ha una riga per record. A differenza del CSV, in Supabase ogni colonna ha un tipo: `id`, `sede_id`, `latitudine` e `longitudine` arrivano alla pagina già come **numeri**, senza conversioni.

### Evento (tabella `eventi`)

| Campo | Tipo Supabase | Note | Esempio |
|---|---|---|---|
| `id` | `int8` | chiave primaria | `1` |
| `titolo` | `text` | | `Lettere in movimento` |
| `data` | `text` | formato `AAAA-MM-GG` | `2026-06-12` |
| `orario` | `text` | formato `HH:MM` | `10:00` |
| `categoria` | `text` | `Incontro`, `Laboratorio` o `Mostra` | `Incontro` |
| `descrizione` | `text` | | `Come cambia un messaggio quando cambiano le lettere? ...` |
| `immagine` | `text` | percorso del file | `assets/lettere-in-movimento.svg` |
| `immagine_alt` | `text` | descrizione alternativa dell'immagine | `Lettere geometriche disposte su una griglia` |
| `sede_id` | `int8` | **chiave esterna** verso `sedi.id` | `1` |

### Sede (tabella `sedi`)

| Campo | Tipo Supabase | Note | Esempio |
|---|---|---|---|
| `id` | `int8` | chiave primaria | `1` |
| `nome` | `text` | nome nel festival | `Officina Nord — Sede centrale` |
| `indirizzo` | `text` | | `Corso Duca degli Abruzzi 24, Torino` |
| `luogo` | `text` | luogo reale, usato in didascalie e schede | `Politecnico, sede centrale` |
| `immagine` | `text` | percorso della fotografia della sede | `assets/luoghi/sede-centrale.jpg` |
| `immagine_alt` | `text` | descrizione alternativa della fotografia | `Facciata della sede centrale del Politecnico…` |
| `latitudine` | `float8` | gradi decimali, per la mappa | `45.0619` |
| `longitudine` | `float8` | gradi decimali, per la mappa | `7.6607` |

Non esiste una colonna per il collegamento alle indicazioni: lo costruisce `galleria.js` a partire da `indirizzo`.

## 3. Chiave primaria

In entrambe le tabelle la chiave primaria è `id` (`int8`): è **univoca** e **stabile** nel tempo (una volta assegnato non cambia e non viene riutilizzato). Supabase rifiuta due righe con lo stesso `id`. Gli id non devono essere necessariamente consecutivi.

## 4. Relazione e chiave esterna

Una sede può ospitare **più** eventi; ogni evento si svolge in **una sola** sede (relazione uno-a-molti).

`eventi.sede_id` è una **chiave esterna** verso `sedi.id`: Supabase rifiuta un evento con una `sede_id` che non esiste in `sedi`, e (con l'azione predefinita *No action*) rifiuta di eliminare una sede che ha ancora eventi collegati. Nome, indirizzo e posizione della sede sono scritti solo nella tabella `sedi`: gli eventi li richiamano tramite `sede_id`, senza ripeterli.

## 5. Quantità

- **6 eventi** (id 1, 2, 3, 4, 5, 6)
- **3 sedi** (id 1, 2, 3)

| Sede | Eventi ospitati |
|---|---|
| 1 — Officina Nord | 1, 4 |
| 2 — Spazio Forma | 2, 5 |
| 3 — Cortile Comune | 3, 6 |

## 6. Accesso ai dati: sola lettura

Il sito è pubblico e usa la chiave **publishable/anon**, quindi può **solo leggere**.

- Su `eventi` e `sedi` è attivo il **Row Level Security (RLS)**.
- Esiste una sola policy per tabella, di lettura pubblica (`for select using (true)`): `lettura pubblica eventi` e `lettura pubblica sedi`.
- **Non esistono policy di inserimento, modifica o cancellazione**: chi visita il sito non può scrivere nelle tabelle.
- Se manca la policy di lettura, Supabase risponde senza errori ma con zero righe: la pagina mostra allora «Al momento non ci sono appuntamenti in programma» (o «nessuna sede»).
- La chiave `service_role` non va mai scritta nel codice del sito.

## 7. Chi aggiorna i dati e come

I dati vengono aggiornati da chi ha accesso al progetto Supabase, dal **pannello** (Table Editor) o dall'SQL Editor. **Non serve nessun commit e nessuna pubblicazione del sito**: il sito legge le tabelle a ogni visita e le modifiche compaiono subito, senza il ritardo che c'era con il foglio pubblicato. Non esiste un'interfaccia di amministrazione propria.

Regole da rispettare quando si modificano le tabelle:

1. Non rinominare né eliminare le colonne indicate nella sezione 2: il codice le cerca con quel nome esatto e, se mancano, la pagina non trova più il dato.
2. Assegnare ai nuovi record un `id` mai usato prima.
3. Scegliere per ogni evento una `sede_id` esistente: la chiave esterna impedisce valori inesistenti. Se `sede_id` è vuota, la scheda mostra «Sede da definire».
4. Non cambiare gli `id` già in uso, perché altri record vi fanno riferimento.
5. Scrivere `data` come `AAAA-MM-GG` e `orario` come `HH:MM`: sono colonne di testo e la pagina le ordina e le formatta partendo da questo formato.
6. Per ogni sede compilare `luogo`, `immagine`, `immagine_alt`, `latitudine` e `longitudine`: senza coordinate la sede non compare sulla mappa; senza fotografia la galleria mostra una slide vuota.
7. I percorsi in `immagine` (per esempio `assets/luoghi/sede-centrale.jpg`) devono corrispondere a file presenti nella cartella del sito.
8. Se Supabase non è raggiungibile o le policy di lettura mancano, le pagine mostrano un messaggio d'errore (o di nessun risultato) al posto delle schede.

## 8. Che cosa mostra la pagina

- **Programma**: per ogni evento una scheda con immagine (e relativo testo alternativo), data, orario, categoria, titolo, descrizione e nome della sede. Il nome della sede si ricava dalla tabella `sedi` tramite `sede_id`; se manca, compare «Sede da definire».
- **Info e luoghi**, tutto generato dal codice:
  - **galleria** Swiper con una fotografia per sede, testo alternativo e didascalia con luogo e indirizzo (Swiper parte solo dopo l'arrivo delle fotografie);
  - **mappa** Leaflet con un indicatore per sede, preso da `latitudine` e `longitudine`, con attribuzione a OpenStreetMap;
  - **schede delle sedi** con luogo, nome, indirizzo, collegamento alle indicazioni ed elenco degli eventi ospitati (o un messaggio se non ne ospita);
  - messaggi di caricamento, di nessuna sede e d'errore, senza bloccare il resto della pagina (per esempio il meteo di oggi a Torino).
- **Home**: la sezione «Notizie da Torino» con al massimo cinque notizie, ciascuna con data e titolo collegato all'articolo originale.

## 9. Scheda `notizie` (ancora nel foglio Google)

La scheda `notizie` non è passata a Supabase: resta nel foglio Google pubblicato in formato CSV, e l'indirizzo è scritto in `notizie.js` (costante `URL_NOTIZIE`). Ha le colonne `titolo`, `link` e `data`. Non si modifica a mano: la cella A2 contiene una formula `IMPORTFEED` che prende le ultime cinque notizie del feed RSS di ANSA Piemonte e riempie da sola le colonne A, B e C. Per questo:

- non scrivere nelle celle B2 e C2 e non cancellare la formula in A2;
- le notizie si aggiornano a intervalli e a volte restano uguali per giorni: la data indica quanto è recente ogni notizia;
- i contenuti appartengono ad ANSA, che la Home cita come fonte.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"

    SEDE {
        int8 id PK
        text nome
        text indirizzo
        text luogo
        text immagine
        text immagine_alt
        float8 latitudine
        float8 longitudine
    }

    EVENTO {
        int8 id PK
        text titolo
        text data
        text orario
        text categoria
        text descrizione
        text immagine
        text immagine_alt
        int8 sede_id FK
    }
```

Lettura: una **Sede** ospita zero o più **Eventi** (`||--o{`); ogni **Evento** appartiene a una e una sola **Sede** tramite `sede_id`, chiave esterna verso `sedi.id`.
