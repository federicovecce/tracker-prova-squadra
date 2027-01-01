# Tracker di allenamenti: istruzioni per l'agente

## Fonte di verità
- Le specifiche sono in `openspec/specs/<capability>/spec.md` e descrivono il comportamento. Se codice e specifica non coincidono, ha ragione la specifica.
- Non modificare a mano i file in `openspec/specs/`: li aggiorna l'archiviazione di una change. Crea o modifica una change in `openspec/changes/` solo se te lo chiedo. Se una specifica ti sembra sbagliata o incompleta, scrivilo nella risposta.
- Unica eccezione: la sezione `Purpose` di una specifica, che un delta non può cambiare. La modifichi a mano solo se una persona te lo chiede, e lo scrivi nella risposta.
- Una funzione nuova, o un comportamento che cambia, passa da una change, anche quando la specifica c'è già. Se ti chiedo il codice e la change non c'è, dillo e fermati.
- Una change va in quest'ordine: proposta, mia revisione, implementazione, archiviazione. Non passare al passo successivo da solo.
- Se all'archiviazione di una change mancano task di verifica non spuntati, non spuntarli a mano: eseguili, riporta l'output nella risposta e spuntali tu. Chi rivede la change non li spunta al posto tuo.
- Se la richiesta contraddice la specifica, dillo e fermati. Se poi la confermo, proponi una change.
- Se per implementare devi decidere un comportamento che la specifica non decide, non sceglierlo da solo: elencalo nella risposta.
- Le lacune note (comportamenti che le specifiche non decidono) e i drift tenuti per una decisione sono in `openspec/lacune.md`. Una change che ne chiude uno toglie la sua riga da quel file, nella stessa change.

## OpenSpec
- Chi rivede una change segue `openspec/REVISIONE.md`. Prima di archiviare esegui `npm run conflitti`: due change aperte che modificano lo stesso requisito passano entrambe `openspec validate`, e la seconda archiviata cancella in silenzio la prima.
- Il progetto usa il profilo `custom` con `verify` (workflow: propose, explore, apply, update, sync, archive, verify). Prima di `openspec update` controlla il profilo con `openspec config list`: con `core` la skill `openspec-verify-change` sparisce dal progetto.

## Codice
- TypeScript, Node.js 22.20 o superiore. Node esegue i file `.ts` dell'API senza compilarli: import con l'estensione (`./app.ts`), niente `enum` né `namespace`.
- `api/src/`: API con Hono. Le rotte si scrivono con `createRoute` e schemi Zod di `@hono/zod-openapi`, in catena, così `AppType` le contiene tutte.
- `api/src/db/`: SQLite con Drizzle e `better-sqlite3`. Le tabelle stanno in `schema.ts`. Dopo averlo cambiato, genera la migrazione con `npm run db:genera` e rileggi il SQL prodotto. Non modificare una migrazione che esiste già: un database può averla applicata.
- `web/src/`: interfaccia con React. Chiama l'API solo con il client tipizzato di `web/src/api.ts`.
- Nomi del dominio in italiano, come nelle specifiche (`allenamento`, `durata`, `saltato`).
- Niente richieste verso altri indirizzi: font, script e stili stanno nel progetto. Non aggiungere dipendenze senza chiedere.

## Test
- Vitest, in `api/test/` e `web/test/`. L'API si prova con `app.request()` su un database `:memory:`, senza aprire porte.
- Gli scenari di una capability si provano in `<capability>.test.ts` (`.test.tsx` in `web/test/`); il nome del test è il titolo dello scenario, es. `test("Scenario: Durata zero", ...)`.
- I test che c'erano prima di una change non si cambiano per far passare il codice nuovo. Se uno deve cambiare, dillo nella risposta e spiega perché. Il test del documento OpenAPI (api/test/stato.test.ts) non deve elencare tutte le rotte con un toEqual: controlla solo quelle che la change riguarda, così una rotta nuova non lo rompe.

## Prima di dire "fatto"
- Esegui `npm run check` (tipi e test) e riporta nella risposta il comando e le ultime righe dell'output.
- Elenca gli scenari della specifica coperti da un test e quelli non coperti.
