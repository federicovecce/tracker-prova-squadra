# Design

## Context

Vedi `proposal.md` per il perché e le regole decise dall'autore.

Stato di `api/src/app.ts` (letto, non provato):

- `IdAllenamento` è `z.coerce.number().int()`: `Number("0x1")` vale 1, e così `1e0`, `+1`, `01`, `1.0`. `abc` dà `NaN`, rifiutato da Zod con il suo messaggio inglese.
- Oggi `PUT` e `DELETE` rispondono 404 con corpo vuoto (`c.body(null, 404)`) quando l'allenamento non esiste.
- Il corpo di `POST`/`PUT` degli allenamenti e di `POST` degli obiettivi è uno `z.object` con campi `z.string().optional()` e `saltato: z.boolean().default(false)`. Un tipo JSON sbagliato è rifiutato da Zod con il suo messaggio inglese (`invalid_type`), non da una regola nostra.
- Le regole nostre scrivono già `{ errori: [{ campo, messaggio }] }` in italiano, tramite l'hook di rotta che chiama `comeErrori`. Solo `POST /api/allenamenti`, `PUT /api/allenamenti/{id}` e `POST /api/obiettivi` hanno quell'hook; `DELETE /api/allenamenti/{id}` no.
- Nessuna rotta legge parametri di query: l'unico identificativo da leggere è quello nel percorso.
- Zod è alla 4.6.7, `@hono/zod-openapi` alla 1.6.4, Hono 5.0.3: le API citate sotto (`z.config`, `customError`, `defaultHook`, il campo `target` del risultato) vanno controllate in apply su quelle versioni.

## Goals / Non-Goals

**Goals:**
- Un identificativo non scritto con le sole cifre decimali, o non sicuro, non è mai letto come un altro numero e riceve il 404 di un allenamento che non esiste.
- Ogni errore di validazione del corpo ha lo stesso formato e il testo in italiano, da una sola parte del codice e non rotta per rotta.

**Non-Goals:**
- Non cambiare le regole sui valori dei campi, i loro messaggi, né i codici di stato delle richieste valide.
- Non cambiare `web/src/`.
- Non cambiare le risposte a un identificativo valido, né il corpo (vuoto) del 404.
- Corpo che non è un oggetto o JSON rotto: fuori da questa change, per decisione dell'autore.

## Decisions

1. **Identificativo come testo con regola esplicita.** `IdAllenamento` diventa uno `z.string()` con `/^[1-9]\d*$/` e un controllo che `Number(testo)` sia un intero sicuro (`Number.isSafeInteger`), poi `transform(Number)`; il parametro resta documentato come `integer` nel contratto OpenAPI con `.openapi({ param, ... })`. Alternativa scartata: tenere `z.coerce.number()` e aggiungere controlli dopo, perché la coercizione ha già letto `0x1` come 1 prima che il controllo veda il testo. Zero, negativi, `abc` e numeri oltre il limite sono non validi con la stessa regola.
2. **Identificativo non valido: 404, non 400.** Quando la validazione fallisce sul percorso (`target` `param` nel risultato di Hono), la risposta è `c.body(null, 404)`, uguale a quella di un allenamento che non esiste; il formato `{ errori }` non si usa. Il 400 resta per il corpo. Alternativa scartata: far leggere l'identificativo al gestore con una regola a mano; il corpo sarebbe validato prima e un `PUT` con identificativo e corpo sbagliati riceverebbe 400.
3. **Una sola gestione degli errori di validazione.** Un `defaultHook` su `new OpenAPIHono({ defaultHook })` che, quando la validazione fallisce, risponde 404 se l'errore è del percorso (decisione 2) e altrimenti `c.json(comeErrori(issues), 400)`. Gli hook di rotta di `POST`/`PUT` degli allenamenti e di `POST` degli obiettivi si tolgono, perché fanno la stessa cosa. Così anche `DELETE` e ogni rotta futura hanno il formato giusto senza ricordarselo. Alternativa scartata: un quarto hook uguale agli altri tre, che lascerebbe il formato dipendere da chi scrive la rotta.
4. **Messaggi di Zod in italiano da un solo punto.** Una funzione `customError` globale (`z.config`) che per `invalid_type` scrive "Il valore di <campo> deve essere un testo" (o "Il valore di saltato deve essere vero o falso" per `saltato`) e per ogni altro tipo di problema di Zod un testo italiano generico; il nome del campo viene dal percorso del problema. Un numero al posto del testo è rifiutato, mai convertito (nessun `z.coerce` sui campi del corpo). Alternativa scartata: messaggio per ogni campo con `z.string({ error })`, che non coprirebbe `saltato` né le rotte future. Il testo per `durata`, `distanza` e `quantita` è lo stesso degli altri campi di testo, perché nel corpo sono testo (`"42"`).
5. **Contratto e web.** Il `createRoute` di `DELETE` e quello di `PUT` dichiarano già il 404; per il 400 di `DELETE` (che non c'è più per l'identificativo) non si aggiunge nulla. Se `PUT` non dichiara il 400 con lo schema `Errori` lo ha già per il corpo: da controllare in apply. `npm run check` deve passare senza modificare `web/src/`; se non passa lo si scrive nella risposta prima di toccare la web.
6. **Identificativo prima del corpo.** Hono valida prima il percorso e poi il corpo: un `PUT` con identificativo non valido e corpo sbagliato risponde 404, senza errori del corpo. È già l'ordine di oggi; le specifiche non lo dicono e non lo si cambia (da verificare con un test in apply, ma non è uno scenario).
7. **Test.** `api/test/errori-api.test.ts` con un test per scenario di `errori-api` (4) e i 6 test degli scenari "Identificativo di un allenamento" in `api/test/gestione-allenamenti.test.ts`, titolo `Scenario: <titolo>`. Gli scenari con identificativo non valido controllano, sul database `:memory:`, che l'allenamento 1 sia rimasto com'era. Gli scenari sul tipo JSON sbagliato controllano il testo esatto, il campo, il numero di errori e che non ci siano testi inglesi di Zod (per esempio "Invalid").

## Risks / Trade-offs

- [`z.config` globale cambia i messaggi di Zod ovunque nell'API] → è voluto; i messaggi delle regole nostre sono già in italiano e non passano da lì.
- [Il testo di `customError` e il `target` del risultato non sono provati su Zod 4.6.7 / Hono 5.0.3] → i primi test (rossi senza il codice, verdi con) lo provano in apply.
- [Tipo di ritorno del client web che cambia] → `npm run check` lo mostra; la web non dovrebbe cambiare.
- [Gli identificativi che oggi funzionano scritti male (`01`, `1.0`) smettono di funzionare] → è la regola decisa; l'interfaccia web scrive l'identificativo con `String(id)`, che dà solo cifre (da confermare in apply guardando `web/src/`).
- [Un chiamante che oggi riceve 400 per `abc` riceve 404] → è la regola decisa; l'interfaccia web non scrive identificativi non validi.

## Migration Plan

Nessuna: nessun dato, schema o migrazione cambia. Per tornare indietro basta ripristinare `api/src/app.ts`.
