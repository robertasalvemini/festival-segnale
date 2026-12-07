# Scheda dati — Segnale

Dati del festival Segnale (12–13 giugno, Torino), conservati in un foglio Google pubblicato sul web in formato CSV. Il sito legge direttamente gli indirizzi pubblicati:

- scheda `eventi`: gli appuntamenti del programma
- scheda `sedi`: i luoghi in cui si svolgono
- scheda `notizie`: le ultime notizie dal feed di ANSA Piemonte (generata dal foglio, vedi sezione 8)

Indirizzi pubblicati (CSV):

- eventi: `https://docs.google.com/spreadsheets/d/e/2PACX-1vQl-eXNwpkGoayKWOUdShAAGx7G616O4Ca7ZBARRHLxZX7C6aVIQhHmYs5ekgWothuVic0DgjXCnBZk/pub?gid=1086017126&single=true&output=csv`
- sedi: `https://docs.google.com/spreadsheets/d/e/2PACX-1vQl-eXNwpkGoayKWOUdShAAGx7G616O4Ca7ZBARRHLxZX7C6aVIQhHmYs5ekgWothuVic0DgjXCnBZk/pub?gid=952498642&single=true&output=csv`
- notizie: l'indirizzo pubblicato della scheda `notizie`, scritto in `notizie.js` (costante `URL_NOTIZIE`)

Gli indirizzi sono usati in `programma.js` (eventi e sedi) e in `notizie.js` (notizie). Eventuali file JSON o CSV nella cartella `dati/` non sono più letti dal sito.

## 1. Entità

- **Evento**: un appuntamento del festival (incontro, laboratorio o mostra).
- **Sede**: un luogo che ospita gli appuntamenti.

## 2. Campi

Ogni scheda ha i nomi dei campi nella prima riga e un record per riga. Nel CSV ogni valore è testo: la pagina converte in numero solo `id` e `sede_id`.

### Evento (scheda `eventi`)

| Campo | Tipo | Esempio |
|---|---|---|
| `id` | numero intero | `1` |
| `titolo` | testo | `Lettere in movimento` |
| `data` | testo, formato `AAAA-MM-GG` | `2026-06-12` |
| `orario` | testo, formato `HH:MM` | `10:00` |
| `categoria` | testo (`Incontro`, `Laboratorio` o `Mostra`) | `Incontro` |
| `descrizione` | testo | `Come cambia un messaggio quando cambiano le lettere? ...` |
| `immagine` | testo (percorso del file) | `assets/lettere-in-movimento.svg` |
| `immagine_alt` | testo (descrizione alternativa dell'immagine) | `Lettere geometriche disposte su una griglia` |
| `sede_id` | numero intero (riferimento a `Sede.id`) | `1` |

### Sede (scheda `sedi`)

| Campo | Tipo | Esempio |
|---|---|---|
| `id` | numero intero | `1` |
| `nome` | testo | `Officina Nord — Sede centrale` |
| `indirizzo` | testo | `Corso Duca degli Abruzzi 24, Torino` |

## 3. Chiave primaria

Per entrambe le entità la chiave primaria è `id`: un numero intero, **univoco** all'interno dell'entità e **stabile** nel tempo (una volta assegnato non cambia e non viene riutilizzato). Gli id non devono essere necessariamente consecutivi.

## 4. Relazione

Una sede può ospitare **più** eventi; ogni evento si svolge in **una sola** sede (relazione uno-a-molti).

`Evento.sede_id` fa riferimento a `Sede.id`. Nome e indirizzo della sede sono scritti solo nella scheda `sedi`: gli eventi li richiamano tramite `sede_id`, senza ripeterli.

## 5. Quantità

Alla data di questa scheda:

- **6 eventi** (id 1, 2, 3, 4, 5, 6)
- **3 sedi** (id 1, 2, 3)

| Sede | Eventi ospitati |
|---|---|
| 1 — Officina Nord | 1, 4 |
| 2 — Spazio Forma | 2, 5 |
| 3 — Cortile Comune | 3, 6 |

## 6. Chi aggiorna i dati e come

I dati vengono aggiornati da chi ha accesso in modifica al foglio Google, direttamente dalle schede `eventi` e `sedi`. **Non serve nessun commit e nessuna pubblicazione del sito**: il sito legge il foglio pubblicato a ogni visita. Le modifiche compaiono sul sito dopo un breve ritardo, perché Google aggiorna la versione pubblicata a intervalli. Non esiste un'interfaccia di amministrazione.

Regole da rispettare quando si modifica il foglio:

1. Lasciare nella prima riga di ogni scheda i nomi dei campi, scritti esattamente come nelle tabelle della sezione 2. Se si rinomina o si sposta una colonna, la pagina non trova più il dato.
2. Scrivere un record per riga, senza righe vuote in mezzo e senza altri dati accanto alla tabella.
3. Assegnare ai nuovi record un `id` mai usato prima.
4. Controllare che ogni `sede_id` corrisponda a un `id` esistente nella scheda `sedi`. Se non corrisponde, la scheda mostra «Sede da definire».
5. Non cambiare gli `id` già in uso, perché altri record vi fanno riferimento.
6. Impostare le colonne `data` e `orario` come testo normale (Formato → Numero → Testo normale), così Google non le converte in date e orari con un altro formato (per esempio `12/06/2026` o `10:00:00`).
7. Non eliminare e ricreare una scheda: l'indirizzo pubblicato cambierebbe e andrebbe aggiornato in `programma.js`. Se serve, ripubblicare la scheda da File → Condividi → Pubblica sul web, scegliendo il formato CSV.
8. Se il foglio non è raggiungibile o non è più pubblicato, la pagina mostra un messaggio d'errore al posto delle schede.

## 7. Che cosa mostra la pagina

- **Programma**: per ogni evento una scheda con immagine (e relativo testo alternativo), data, orario, categoria, titolo, descrizione e nome della sede. Il nome della sede si ricava dalla scheda `sedi` tramite `sede_id`.
- **Info e luoghi**: le tre sedi con nome e indirizzo, in galleria fotografica, su mappa e in elenco con i link per le indicazioni, più il meteo di oggi a Torino.
- **Home**: la sezione «Notizie da Torino» con al massimo cinque notizie, ciascuna con data e titolo collegato all'articolo originale.

## 8. Scheda `notizie`

La scheda `notizie` ha le colonne `titolo`, `link` e `data`. Non si modifica a mano: la cella A2 contiene una formula `IMPORTFEED` che prende le ultime cinque notizie del feed RSS di ANSA Piemonte e riempie da sola le colonne A, B e C. Per questo:

- non scrivere nelle celle B2 e C2 e non cancellare la formula in A2;
- le notizie si aggiornano a intervalli e a volte restano uguali per giorni: la data indica quanto è recente ogni notizia;
- i contenuti appartengono ad ANSA, che la Home cita come fonte.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : "ospita"

    SEDE {
        int id PK
        string nome
        string indirizzo
    }

    EVENTO {
        int id PK
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        int sede_id FK
    }
```

Lettura: una **Sede** ospita zero o più **Eventi** (`||--o{`); ogni **Evento** appartiene a una e una sola **Sede** tramite `sede_id`.
