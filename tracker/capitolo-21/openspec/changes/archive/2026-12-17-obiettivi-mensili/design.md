# Design

## Context

Il perché e il cosa sono in `proposal.md`; i comportamenti negli scenari di `specs/obiettivi/spec.md`. Qui c'è il come.

Stato attuale, letto nel codice:
- `api/src/db/schema.ts` descrive la sola tabella `allenamenti` con Drizzle; `api/src/db/connessione.ts` la crea con un `client.exec("create table if not exists …")` che ripete le stesse colonne. Una colonna cambiata va scritta in due posti, e `create table if not exists` non modifica una tabella già esistente.
- `apriDatabase(percorso)` è chiamata dal server con `dati/tracker.sqlite` e dai test con `:memory:`. Node esegue i `.ts` senza compilarli: i percorsi dei file si ricavano da `import.meta`, non dalla cartella da cui parte il processo.
- Le statistiche sono calcolate dall'API (`GET /api/statistiche`) e il web le rilegge dopo ogni salvataggio o cancellazione, in `rileggi()` di `web/src/App.tsx`.
- I database già creati dal tracker hanno la tabella `allenamenti` e nessuna tabella delle migrazioni.

## Goals / Non-Goals

**Goals:**
- Una sola descrizione di ogni tabella, `schema.ts`; il SQL per crearla si genera.
- Un database già in uso si apre dopo il cambio senza perdere righe.
- Il progresso lo calcola l'API una volta sola; il web lo scrive.

**Non-Goals:**
- Funzioni per correggere o cancellare un obiettivo (decisione 3 della proposta).
- Migrazioni "all'indietro": le migrazioni vanno solo avanti.
- Cambiare la tabella `allenamenti`.
- Un limite al mese o un massimo alla quantità.

## Decisions

### 1. Migrazioni: `drizzle-kit generate` per scrivere, `migrate` di Drizzle per applicare

`drizzle-kit` (solo `devDependencies`) legge `schema.ts` e scrive i file SQL in una cartella `api/src/db/migrazioni/`, con il suo registro (`meta/`). Un file `drizzle.config.ts` nella radice dice dialetto, schema e cartella; uno script `npm run db:genera` lancia `drizzle-kit generate`. All'apertura, `apriDatabase` chiama `migrate()` di `drizzle-orm/better-sqlite3/migrator`, che fa già parte di `drizzle-orm`, dipendenza esistente: a runtime non serve `drizzle-kit`. Il percorso della cartella si ricava con `new URL("./migrazioni", import.meta.url)`, non dalla cartella corrente.

*Perché*: `schema.ts` resta l'unica descrizione di una tabella; il SQL è un prodotto, non un secondo testo da tenere allineato (motivo della decisione 5 della proposta). Le migrazioni applicate sono registrate dal database stesso nella tabella `__drizzle_migrations`, quindi riaprire un database non rifà niente.

*Alternative scartate:*
- **Tenere `create table if not exists` e aggiungerne un secondo per `obiettivi`**: è la soluzione che la proposta ha già scartato; ogni colonna resta scritta due volte, e `if not exists` non sa aggiungere una colonna a una tabella esistente.
- **`drizzle-kit push` all'avvio**: `push` confronta lo schema con il database e lo cambia direttamente; è pensato per lo sviluppo, è interattivo quando trova una modifica distruttiva e richiederebbe `drizzle-kit` anche a runtime. Un tracker che tiene dati personali non deve cambiare il database senza una migrazione scritta e rivedibile.
- **Migrazioni SQL scritte a mano con un nostro registro** (per esempio `pragma user_version`): è reinventare quello che `drizzle-kit` e il migratore di Drizzle già fanno, e il SQL scritto a mano può divergere da `schema.ts`.
- **Creare le tabelle direttamente con `drizzle-orm` dallo schema, senza SQL**: Drizzle non ha un'istruzione "crea le tabelle dallo schema" a runtime; solo `drizzle-kit` lo fa.

### 2. Il database già in uso: la prima migrazione è la base, con `if not exists`

La prima migrazione, generata dallo schema com'è oggi, crea `allenamenti`. Un database esistente ha già quella tabella e nessun registro, quindi il migratore la applicherebbe e fallirebbe. Si corregge a mano, una volta, il file generato: `create table` diventa `create table if not exists`. La seconda migrazione, generata dopo l'aggiunta di `obiettivi` a `schema.ts`, crea la nuova tabella. Un database vecchio applica la prima (non fa niente: la tabella c'è già, con le stesse colonne) e la seconda; un database nuovo le applica entrambe.

*Perché*: il `create table` di oggi e quello generato descrivono le stesse colonne (si verifica con un test, vedi i task). Una modifica a mano del file è accettabile perché la migrazione non è ancora stata applicata da nessun database: da quel momento nessuna migrazione applicata si modifica più.

*Alternative scartate:*
- **Scrivere nel registro del database vecchio che la prima migrazione è già applicata**: richiede di calcolare a mano l'impronta del file e di scrivere in una tabella interna di Drizzle; fragile e legato ai dettagli interni della versione.
- **Rilevare "database vecchio" nel codice e saltare la prima migrazione**: aggiunge un ramo che si prova solo con un database vecchio e resta nel codice per sempre.
- **Ricreare la tabella e copiare le righe**: rischia dati personali per un problema che `if not exists` risolve.

### 3. La tabella `obiettivi`

Colonne: `id` (autoincrement), `mese` (testo `AAAA-MM`), `tipo` (testo), `misura` (testo, "minuti" o "km"), `quantita` (reale, come `distanza`, perché i km hanno fino a due decimali). Un indice univoco su `(mese, tipo, misura)`.

*Perché*: il mese come `AAAA-MM` si confronta con i primi sette caratteri di `allenamenti.data`, che è già testo `AAAA-MM-GG`: nessuna conversione di date, nessun fuso orario. L'indice univoco fa rispettare "al massimo un obiettivo" al database, non solo al codice.

*Alternative scartate:* due colonne `anno` e `mese` (più campi da tenere coerenti, nessun vantaggio nel confronto); una colonna per i minuti e una per i km (due colonne esclusive tra loro, quando `misura` più `quantita` dicono la stessa cosa senza uno stato impossibile).

### 4. Sostituire un obiettivo: un solo comando `insert … on conflict do update`

Impostare un obiettivo è un `insert` sulla chiave `(mese, tipo, misura)` che, in conflitto, aggiorna la quantità.

*Perché*: è una sola istruzione, quindi atomica, e funziona anche con due richieste ravvicinate. *Alternative scartate:* leggere e poi inserire o aggiornare (due istruzioni: due richieste insieme possono rompere l'indice univoco); cancellare e reinserire (cambia l'`id` e, senza transazione, può lasciare un momento senza obiettivo).

### 5. Il progresso lo calcola l'API, in centesimi

`GET /api/obiettivi` risponde con gli obiettivi e, per ognuno, progresso e se è raggiunto. Il progresso è una somma in SQL su `allenamenti` (`saltato = 0`, stesso tipo, `data` che inizia con il mese). Per decidere "raggiunto" progresso e quantità si confrontano in centesimi (interi arrotondati), non come numeri reali.

*Perché*: la regola di cosa conta sta in un posto solo, come per le statistiche, e il web non la duplica. In virgola mobile 0,1 + 0,2 vale 0,30000000000000004 e non raggiungerebbe 0,3 (scenario "Somma con decimali"); in centesimi sì. Anche i km scritti seguono la regola già esistente delle statistiche (virgola, al massimo due decimali): se ne riusa la funzione di `web/src/`, non se ne scrive una seconda. *Alternativa scartata:* sommare nel web a partire dallo storico: duplicherebbe la regola e dipenderebbe dai filtri dello storico.

### 6. Rotte e interfaccia

Due rotte scritte con `createRoute` nella stessa catena delle altre, così `AppType` le contiene: `POST /api/obiettivi` imposta (o sostituisce) un obiettivo, `GET /api/obiettivi` li legge. Nel web: un componente degli obiettivi sotto `Statistiche` in `App.tsx`, con il suo modulo, la lettura con il client di `web/src/api.ts`, e `rileggi()` che rilegge anche gli obiettivi dopo registrazione, correzione e cancellazione riuscite, come per le statistiche. Valori, ordine e testi sono nelle decisioni 7 e 8.

*Perché `POST` che sostituisce e non `PUT`*: l'obiettivo non ha un indirizzo proprio da correggere o cancellare (decisione 3 della proposta): si imposta la combinazione e basta.

### 7. Valori di un obiettivo

La quantità arriva come testo, come durata e distanza. Per i minuti si accettano solo cifre, con valore da 1 in su; per i km vale la stessa regola della distanza (`/^\d+([.,]\d{1,2})?$/`, maggiore di zero), scritta in un posto solo e usata da allenamenti e obiettivi. Nessun massimo. Ogni errore è collegato a un campo (`mese`, `tipo`, `misura`, `quantita`), come per gli allenamenti: un obiettivo senza mese, tipo o misura dà un errore sul campo mancante; i km per palestra e altro un errore sul campo `misura`.

L'API rifiuta anche i valori che dal modulo non possono arrivare, sempre con un errore sul campo sbagliato: un `mese` che non è nella forma `AAAA-MM` o che non esiste (per esempio `2026-13`) è un errore sul campo `mese`; un `tipo` fuori da altro, bici, corsa, nuoto, palestra, o una `misura` diversa da "minuti" e "km", è un errore sul campo `tipo` o `misura`. Li prova un solo test dell'API in `api/test/obiettivi.test.ts`, senza uno scenario nella specifica.

Il mese è qualunque, passato o futuro: nessun confronto con la data di oggi. Nel modulo si sceglie con un campo mese del browser (`<input type="month">`), che dà `AAAA-MM`, lo stesso formato della colonna.

*Perché*: riusare la regola della distanza evita due definizioni di "km scritti bene"; un obiettivo per il mese prossimo è il caso normale, quindi limitare il mese al passato o al futuro lo renderebbe inutile.

### 8. Ordine e testi

- **Ordine**: prima il mese più recente, poi il tipo in ordine alfabetico (altro, bici, corsa, nuoto, palestra), come nelle statistiche. L'ordine lo applica l'API, nella lettura.
- **Progresso**: in km "tipo, mese anno: progresso di quantità km", con i km come nelle statistiche (virgola, al massimo due decimali, senza zeri aggiunti), per esempio "corsa, novembre 2026: 32,5 di 50 km". In minuti allo stesso modo, con numeri interi: "palestra, novembre 2026: 90 di 150 minuti".
- **Obiettivo raggiunto**: il progresso resta scritto anche quando la quantità è superata, e "Obiettivo raggiunto" compare accanto: "corsa, novembre 2026: 55 di 50 km" e "Obiettivo raggiunto".
- **Stesso mese e tipo, misure diverse**: dopo mese e tipo, l'obiettivo in km viene prima di quello in minuti (ordine alfabetico della misura). L'ordine completo è quindi mese più recente, tipo, misura.
- **Elenco**: "Nessun obiettivo" quando non ce ne sono; "Obiettivi non disponibili" quando la lettura non riesce, al posto dell'elenco e senza "Nessun obiettivo", come "Statistiche non disponibili".
- **Modulo**: dopo il salvataggio mostra "Obiettivo salvato", anche quando sostituisce un obiettivo; un rifiuto mostra gli errori come testo accanto ai campi sbagliati; un guasto mostra "Obiettivo non salvato"; dopo un salvataggio riuscito il modulo torna vuoto, come quello degli allenamenti; con un rifiuto o un guasto i valori scritti restano nel modulo. Sono testi del modulo: li prova un test in `web/test/obiettivi.test.tsx`, senza uno scenario ciascuno.

*Perché*: stessi testi e stesso ordine delle statistiche, così chi le legge non trova convenzioni diverse.

## Risks / Trade-offs

- **Si dimentica di generare la migrazione dopo aver cambiato `schema.ts`** → un test apre un database `:memory:` e inserisce e rilegge una riga di ogni tabella con Drizzle: se lo schema e le migrazioni non coincidono, il test fallisce.
- **Il file della prima migrazione, modificato a mano, viene rigenerato per errore** → un commento nel file lo dice, e il test sul database vecchio (un database creato con il vecchio `create table`, riaperto) fallirebbe.
- **`drizzle-kit` è una dipendenza nuova** → approvata dalla richiesta, solo di sviluppo, versione esatta come le altre; deve essere compatibile con `drizzle-orm` 0.45.4.
- **Una migrazione che fallisce a metà su un database con dati** → il migratore applica ogni migrazione in una transazione; il tracker non parte se fallisce, e il database resta com'era. Prima di una migrazione che cambia una tabella con dati si copia `dati/tracker.sqlite`; per questa change, che aggiunge solo una tabella, basta il test.
- **Confronto in centesimi** → vale perché la distanza ha al massimo due decimali; se un giorno ne ammettesse di più, va rivisto.
