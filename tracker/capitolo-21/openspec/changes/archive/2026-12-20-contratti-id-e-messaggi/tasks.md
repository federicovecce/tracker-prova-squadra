# Tasks

## 1. Identificativo

- [x] 1.1 In `api/test/gestione-allenamenti.test.ts` scrivere i 6 test degli scenari di "Identificativo di un allenamento" (`Scenario: Identificativo scritto in esadecimale`, `... con segno, esponente, zeri o decimali`, `... non numerico`, `... zero o negativo`, `... troppo grande`, `... scritto con le sole cifre`); verifica: i primi cinque falliscono prima di 1.2, il sesto passa già.
- [x] 1.2 In `api/src/app.ts` sostituire `z.coerce.number().int()` di `IdAllenamento` con la regola a sole cifre e intero sicuro (decisione 1) e far rispondere 404 senza corpo a ogni identificativo non valido (decisione 2), mantenendo il parametro nel contratto; verifica: i 6 test passano e `0x1` non cancella l'allenamento 1.

## 2. Errori in italiano e nello stesso formato

- [x] 2.1 In `api/test/errori-api.test.ts` scrivere i 4 test degli scenari di "Errori di validazione in italiano e nello stesso formato"; verifica: falliscono prima di 2.2.
- [x] 2.2 In `api/src/app.ts` aggiungere il `defaultHook` e togliere i tre hook di rotta duplicati (decisione 3), poi i messaggi italiani di Zod (decisione 4); verifica: i 4 test passano e i test esistenti di `allenamenti`, `gestione-allenamenti` e `obiettivi` non cambiano.
- [x] 2.3 Controllare i contratti `createRoute` di `PUT` e `DELETE` (decisione 5) e che l'interfaccia web scriva l'identificativo con le sole cifre; verifica: `npm run check` passa senza modifiche a `web/src/`, altrimenti scrivere nella risposta che cosa serve prima di toccarla.

## 3. Documenti e verifiche finali

- [x] 3.1 Togliere da `openspec/lacune.md` le due righe "Rinviata (contratti dell'API)" (sotto `gestione-allenamenti` e sotto "Più capability", con il titolo che resta vuoto); verifica: `openspec/lacune.md` non contiene più "contratti dell'API".
- [x] 3.2 Eseguire `openspec validate contratti-id-e-messaggi --strict`; verifica: nessun errore né avviso.
- [x] 3.3 Eseguire `npm run check` e riportare comando e ultime righe; verifica: tipi e test passano, con 10 test in più.
- [x] 3.4 Elencare gli scenari di `errori-api` e del requisito "Identificativo di un allenamento" coperti da un test e quelli non coperti (con `verifica-scenari`); verifica: i 10 scenari sono elencati e tutti coperti.

## Workflow follow-up

- Revisione di questa change da parte dell'autore.
- Implementazione solo su richiesta dell'autore.
- Archiviazione dopo l'implementazione e i task di verifica: crea `openspec/specs/errori-api/spec.md` e aggiunge il requisito a `openspec/specs/gestione-allenamenti/spec.md`.
