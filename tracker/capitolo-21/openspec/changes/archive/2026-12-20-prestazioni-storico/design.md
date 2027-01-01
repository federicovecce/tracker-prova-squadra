# Design

## Context

Vedi `proposal.md` (Why e What Changes) per la tabella delle misure e per la soglia di 500 ms. Stato del codice, letto e non modificato:

- `GET /api/allenamenti` fa una sola `select` con `orderBy(desc(data), desc(id))` e serializza tutte le righe (`api/src/app.ts`, `leggiAllenamenti`). Non c'è un indice su `data`: l'ordinamento è fatto da SQLite a ogni lettura.
- `GET /api/statistiche` legge tutte le righe, salta i saltati e somma per tipo in JavaScript, con le distanze in centesimi (`leggiStatistiche`). Anche qui un'unica lettura.
- I test dell'API usano `creaApp(apriDatabase(":memory:"))` e `app.request()` (CLAUDE.md); `apriDatabase` applica le migrazioni.
- Vitest esegue i file `*.test.ts` in processi paralleli; il timeout predefinito di un test è 5 s.

## Goals / Non-Goals

**Goals:**
- Un test per ognuno dei due scenari nuovi, che riempie il database con 10.000 allenamenti, misura e controlla la risposta.
- Un test che non diventa instabile su computer diversi o carichi.

**Non-Goals:**
- Cambiare il codice di produzione, aggiungere indici, paginare lo storico o mettere una cache. Se la soglia non regge, vedi il rischio 1.
- Misurare l'interfaccia, `GET /api/obiettivi` o la dimensione della risposta: l'autore li ha lasciati fuori (nessun massimo sui byte). Le prime due sono lacune in `openspec/lacune.md`.
- Riprodurre la misura dell'autore (HTTP, disco): il test è un controllo di regressione, non un benchmark.

## Decisions

### 1. Il database si riempie con Drizzle, in una transazione, con dati deterministici

Un aiuto nuovo, `api/test/riempi-database.ts` (non è un `*.test.ts`, quindi Vitest non lo esegue), esporta:

- `riempi(db, quanti)`: inserisce `quanti` righe in `allenamenti` con `db.insert(allenamenti).values(gruppo)`, a gruppi di 1.000 dentro `db.transaction`. Per la riga `i` (da 0):
  - `data`: 1999-01-01 più `i` giorni, calcolata con `Date.UTC` e scritta `AAAA-MM-GG`. L'ultima, la 9.999, è del 2026-05-18, mai nel futuro. Una data diversa per riga rende l'ordine dello storico univoco: il più recente è l'ultimo inserito.
  - `tipo`: `corsa`, `bici`, `nuoto`, `palestra`, `altro` a rotazione (`i % 5`).
  - `saltato`: vero quando `i % 7 === 6`; in quel caso `durata` e `distanza` sono nulle, come le salva l'API.
  - `durata` (svolti): `20 + (i % 90)` minuti.
  - `distanza` (svolti di corsa, bici e nuoto): `(500 + (i % 1500)) / 100`, cioè da 5,00 a 19,99 km, con due decimali. Gli altri tipi non hanno distanza.
  - `nota`: `nota ${i}` quando `i % 3 === 0`, altrimenti nulla.
- `attesi(quanti)`: ricalcola da zero, con un proprio ciclo e le distanze in centesimi interi, i totali per tipo attesi (sedute, minuti, centesimi) e l'elenco delle date in ordine decrescente. Il test confronta la risposta con questi valori e non con quelli che l'API stessa ha letto.

Perché con Drizzle diretto e non con 10.000 `POST`: un `POST` passa dalla validazione e dal controllo della data rispetto a oggi, costerebbe parecchi secondi per ogni file di test e non aggiunge nulla, perché ciò che si misura è la lettura. Perché deterministici: un test sulle prestazioni con dati casuali non è ripetibile e un fallimento non si riproduce. Perché questa forma: ogni riga pesa circa 120 byte in JSON, come nella misura dell'autore (120,5 byte per riga); il mix di saltati, note e tipi fa lavorare sia la serializzazione sia la somma per tipo.

Alternative scartate: SQL scritto a mano con una CTE ricorsiva (più veloce ma lega il test a SQLite e salta lo schema Drizzle); 10.000 `POST` (lento, tocca la validazione); un file `.sqlite` committato (un binario da 1 MB nel repository, e non si rigenera da `schema.ts`).

### 2. La misura è la mediana di cinque letture, con `performance.now()`

Lo stesso aiuto esporta `misuraMediana(app, percorso)`:

1. una lettura di riscaldamento, non contata (la prima prepara lo statement e riempie la cache);
2. cinque letture consecutive; per ognuna `const t0 = performance.now(); const risposta = await app.request(percorso); const testo = await risposta.text(); const t1 = performance.now()`: il tempo comprende l'esecuzione della rotta e la lettura del corpo, quindi la serializzazione; il parsing del JSON no, perché è un costo del cliente;
3. restituisce la mediana dei cinque tempi e l'ultimo corpo letto.

Il test poi controlla `risposta.status === 200` e, solo dopo la misura, `JSON.parse(testo)` per le verifiche sul contenuto. La costante `SOGLIA_MS = 500` è in un solo posto, l'aiuto, e il messaggio di errore riporta la mediana e la soglia.

Perché cinque letture e la mediana: sono abbastanza da scartare un picco o due di carico (la mediana di cinque ne tollera due) e abbastanza poche da tenere il test sotto un paio di secondi anche al limite (cinque letture da 500 ms sono 2,5 s). Perché `performance.now()` e non l'orologio: è monotono. Niente tentativi ripetuti sul fallimento: ripetere finché passa nasconde il problema e rende il test inutile.

Il timeout del test è alzato a 20 s (`test(nome, fn, 20_000)`), così su un computer molto lento il fallimento è il messaggio sulla soglia e non un generico "timeout di 5 s".

### 3. Un requisito per capability, la soglia scritta due volte

La scelta della richiesta è "storico e statistiche come credi". Due requisiti, uno in `storico` e uno in `statistiche`, perché ognuna descrive la propria lettura e ha il suo scenario testato nel proprio `<capability>.test.ts` (CLAUDE.md). La soglia sta quindi due volte nelle specifiche: se cambia, si cambiano insieme (e la costante del test). Alternativa scartata: una capability nuova `prestazioni` con un requisito solo, che terrebbe il numero in un posto ma separerebbe il requisito dalla lettura a cui si riferisce e non rispetta la regola "gli scenari di una capability si provano in `<capability>.test.ts`" come le altre capability.

### 4. Che cosa verifica ogni test oltre al tempo

- Storico: stato 200, 10.000 elementi, le date nell'ordine decrescente atteso e `id` decrescente (coincide con l'ordine di inserimento), qualche riga controllata per intero (la più recente, una saltata, una con nota).
- Statistiche: stato 200, esattamente i cinque tipi in ordine alfabetico, e per ognuno sedute, minuti e km uguali a quelli di `attesi(10_000)`; `km` assente per `palestra` e `altro`.

Perché: una risposta veloce ma sbagliata (per esempio una lettura troncata a 1.000 righe) non deve passare. I due test non ripetono gli scenari già coperti sull'ordine e sui totali con pochi allenamenti: controllano solo che con tanti non cambino.

### 5. Perché 500 ms: un controllo che regge, non uno che si spegne

Il motivo, deciso dall'autore: il requisito deve proteggere da un crollo, non da una perdita graduale, e un test instabile si disattiva dopo due settimane. Per questo la soglia sta 18 volte sopra il massimo misurato e non vicino ai numeri della tabella: una soglia stretta intercetterebbe anche rallentamenti piccoli, ma fallirebbe a caso su un computer carico e finirebbe disattivata, e allora non proteggerebbe da nulla. Conseguenze volute:

- la soglia è larga, e il costo accettato è nel rischio 3;
- la misura è una mediana di cinque letture, senza nuovi tentativi (decisione 2);
- se il test fallisce, il fallimento va preso sul serio e non aggirato: si riportano i numeri e si decide in un'altra change.

Alternativa scartata: una soglia a 2-3 volte il massimo misurato (50-100 ms), che vedrebbe una perdita graduale ma è esattamente il test che si spegne.

## Risks / Trade-offs

1. **La soglia non regge su questo computer** → è la ragione per cui il task 1.2 misura prima di scrivere il test: se la mediana supera 250 ms (metà soglia, margine sotto 2 volte, troppo poco per essere stabile), ci si ferma, si riportano i numeri e non si cambia `api/src/app.ts` dentro questa change; che cosa fare lo decide l'autore in un'altra change. Lo stesso vale se il test, una volta scritto, non passa con 500 ms.
2. **Il test fallisce a caso su un computer carico** → il margine è di 18 volte sul massimo misurato, la misura è una mediana, non ci sono nuovi tentativi. Se capita comunque, si riportano i numeri e si decide in un'altra change: non si aggiungono tentativi e non si disattiva il test (vedi la decisione 5).
3. **Il test non vede un rallentamento sotto le 18 volte** → accettato dall'autore (decisione 5): protegge da un crollo, non da una perdita graduale. Per un controllo più fine servirebbe un benchmark confrontato con una base storica, fuori da questa change.
4. **Il test gira in memoria, la misura dell'autore su disco** → nella lettura il disco pesa poco (le pagine sono in cache dopo la prima), ma è un'ipotesi: il task 1.2 riporta il confronto con la tabella.
5. **Due test pesanti in parallelo con gli altri file di Vitest** → ognuno riempie il proprio database in memoria; il riempimento di 10.000 righe è di decine di millisecondi. La concorrenza fra i processi di Vitest è proprio il carico per cui il margine è stato scelto.

## Open Questions

Nessuna. L'unica domanda aperta della proposta riguarda i perché di alcune regole e non cambia specifiche né piano.
