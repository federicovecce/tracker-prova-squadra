## Context

L'API (`api/src/app.ts`) ha solo `GET /api/stato`; `api/src/db/schema.ts` è vuoto, e niente nel progetto crea tabelle. L'interfaccia chiama l'API solo con il client tipizzato di `web/src/api.ts`. `server.ts` ascolta su `127.0.0.1`: browser e API girano sempre sullo stesso computer.

Il perché è in `proposal.md`, le regole sono nel delta. Qui c'è solo come realizzarle.

## Goals / Non-Goals

**Goals:**
- Una rotta, una tabella, un modulo.
- Ogni regola controllata in un punto solo del codice.

**Non-Goals:**
- Una rotta che legge gli allenamenti: arriva con lo storico.
- Aggiornare una tabella che esiste già: oggi non ce n'è nessuna.

## Decisions

### 1. Durata e distanza arrivano all'API come testo

`POST /api/allenamenti` riceve `data` (`AAAA-MM-GG`), `tipo`, `durata`, `distanza` e `nota` come testo, e `saltato` come booleano. L'API controlla durata e distanza così come sono state scritte, poi le converte in numeri. Una data scritta in un'altra forma (`17/12/2026`) è rifiutata, con il messaggio della data mancante. Regola provvisoria: dal modulo non può arrivare, perché la scrive il campo data del browser; da rivedere quando l'API avrà altri clienti.

**Perché:** il formato della distanza è una regola su come è scritta. In JSON il numero `1.000` arriva come `1`, e non si può più rifiutare.

**Alternativa scartata:** accettare anche numeri. Servirebbero due controlli per la stessa regola.

### 2. Tutte le regole in un controllo solo, nell'API

Lo schema Zod dichiara i campi come testo facoltativo, e `saltato` come booleano che vale falso se manca. Le regole stanno insieme in un `superRefine`, con al massimo un errore per campo. Se su un campo valgono più regole vince la prima di questo ordine: saltato, tipo, formato, valore. Se il tipo manca o non è ammesso, l'errore sul tipo va solo sul campo tipo, e la distanza si controlla per formato e valore. Un `hook` di `@hono/zod-openapi` trasforma gli errori in una risposta 400, `{ errori: [{ campo, messaggio }] }`, dichiarata nella rotta. Se l'allenamento è salvato la risposta è 201, con la riga salvata.

**Perché:** con i tipi ammessi scritti sul campo (`z.enum`), un tipo sbagliato ferma i controlli che incrociano i campi, e l'utente scopre il secondo errore solo al secondo tentativo. `accessibilita` chiede di mostrare ogni errore.

**Alternativa scartata:** una regola per campo più `superRefine`. È più corta, ma perde degli errori.

### 3. "Oggi" lo calcola l'API, a ogni richiesta

`creaApp(db, adesso = () => new Date())` riceve l'orologio. La data di oggi si ricava da lì con i metodi locali (`getFullYear`, `getMonth`, `getDate`), mai con `toISOString`, che è in UTC. Le date si confrontano come testo.

**Perché:** un posto solo, lo stesso delle altre regole. Browser e API sono sullo stesso computer, quindi è il dispositivo di cui parla "Data di oggi". Il test passa un orologio, non una data già pronta: così prova anche il calcolo dopo mezzanotte.

**Alternativa scartata:** la data inviata dal browser. Sarebbe un dato in più da controllare.

### 4. La tabella nasce all'apertura del database

`apriDatabase` esegue `create table if not exists allenamenti`. Colonne: `id` (intero, `autoincrement`), `data` (testo), `tipo` (testo), `saltato` (booleano), `durata` (intero, può mancare), `distanza` (reale, in km, può mancare), `nota` (testo, può mancare). Nessun vincolo di unicità.

**Perché:** funziona allo stesso modo su file e su `:memory:`, senza dipendenze nuove. `id` cresce sempre: allo storico servirà per l'ordine a parità di data.

**Alternativa scartata:** le migrazioni con `drizzle-kit`. Servono quando una tabella con dei dati deve cambiare; oggi aggiungerebbero una dipendenza e una cartella per una tabella sola.

### 5. Il modulo non controlla, invia e mostra

- Durata e distanza sono campi di testo (`inputMode` `numeric` e `decimal`), non `type="number"`. La data è `type="date"`: se è incompleta o impossibile il browser la manda vuota, e l'API la rifiuta lo stesso. Il tipo è un elenco.
- `noValidate`: gli errori sono quelli dell'API, scritti sotto il campo e collegati con `aria-describedby` e `aria-invalid`.
- Spuntare "saltato" non disabilita né svuota gli altri campi.
- Ogni invio sostituisce i messaggi dell'invio precedente. Conferma e messaggio di salvataggio non riuscito stanno in un elemento con `role="status"`. Ogni esito diverso da 201, compresa nessuna risposta, è un salvataggio non riuscito.

**Perché:** un campo numerico può togliere all'API il testo scritto dall'utente, e i messaggi del browser non sono testo della pagina.

**Alternativa scartata:** ripetere i controlli nel browser. La risposta sarebbe più rapida, ma ogni regola avrebbe due copie.

### 6. Come si verifica senza lo storico

- I test dell'API leggono la tabella con Drizzle dopo la richiesta.
- Il modulo è diviso in due: una funzione pura che dalla risposta dell'API ricava lo stato successivo, e un componente che disegna uno stato. Si provano senza un browser, come `StatoApi`.
- Nel browser si provano a mano, una volta, la registrazione con la sola tastiera partendo da un database vuoto, il doppio clic con la risposta in ritardo, e l'invio con il tracker chiuso. La prova la fa l'agente, guidando un browser vero con il Playwright installato fuori dal progetto: nessuna dipendenza nuova. Il risultato si scrive nella risposta e si salva insieme allo script.

**Alternativa scartata:** aggiungere `jsdom` e Testing Library. Sono due dipendenze, e simulano la tastiera invece di usarla.

## Risks / Trade-offs

- `create table if not exists` non aggiunge colonne a una tabella che esiste → la prima change che modifica `allenamenti` decide come migrare i dati.
- Con il tipo dichiarato come testo, il documento OpenAPI non elenca i tipi ammessi → l'API li rifiuta comunque con l'elenco nel messaggio.
- Cinque scenari nominano lo storico, che non c'è. Tre si verificano in parte: per "Corsa con distanza" e "Registrazione senza mouse" si controlla la riga nella tabella, per "Riapertura del tracker" si riapre il file del database. Due restano scoperti: "Registrazione senza rete" e "Una sessione d'uso completa" → li completano le change dello storico e delle statistiche.
- "Campi del modulo" e "Durata zero" di `accessibilita` parlano di un lettore di schermo → i test controllano gli attributi che il lettore usa, non il lettore: anche questi due si verificano in parte.
- "Primo avvio senza account" si prova solo a mano. "Doppio clic" ha un test sul pulsante disabilitato; che un secondo clic non registri due allenamenti si prova a mano. "Salvataggio non riuscito per un guasto" ha un test sulla funzione pura, e a mano la prova con il tracker chiuso → vanno ripetute a mano se il modulo cambia.
