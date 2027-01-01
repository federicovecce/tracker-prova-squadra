# Tasks

## 1. Regola nell'API, con il suo test

- [x] 1.1 In `api/src/app.ts`, nel ramo `km` della quantità di un obiettivo, aggiungere il controllo `PIU_DI_QUATTRO_CIFRE_INTERE` dopo il formato e prima del "maggiore di zero", con errore sul campo `quantita`, e correggere il commento della costante; verifica: i test 1.2 e gli altri test di `obiettivi` e `allenamenti` passano.
- [x] 1.2 In `api/test/obiettivi.test.ts` aggiungere `test("Scenario: Quantità in km oltre il massimo", ...)` con "12345678901234567890": l'obiettivo è rifiutato, non salvato (nessun obiettivo in elenco), con errore sul campo `quantita`; verifica: il test fallisce senza 1.1 e passa con 1.1.
- [x] 1.3 In `api/test/obiettivi.test.ts` cambiare il test "minuti: solo interi da 1 in su; km: formato della distanza, senza massimo" (modifica autorizzata dal revisore): "99999.99" km passa tra i rifiuti (errore sul campo `quantita`), "9999.99" km è la quantità ammessa (status 200), il titolo perde "senza massimo", gli obiettivi salvati restano 3; verifica: il test passa e nessun test di `obiettivi` afferma più "senza massimo".

## 2. Interfaccia

- [x] 2.1 Provare nell'interfaccia (o con il test web esistente sugli errori degli obiettivi) che l'errore della quantità oltre il massimo compare sotto il campo quantità e che il modulo conserva i valori; verifica: l'esito è riportato nella risposta. Se serve una modifica a `web/src/`, scriverlo nella risposta prima di farla.

## 3. Documenti e verifiche finali

- [x] 3.1 Togliere da `openspec/lacune.md`, sotto `obiettivi`, la riga sui km degli obiettivi senza massimo; verifica: `openspec/lacune.md` non nomina più quella riga e le altre righe di `obiettivi` restano.
- [x] 3.2 Eseguire `openspec validate massimo-km-obiettivi --strict`; verifica: nessun errore né avviso.
- [x] 3.3 Eseguire `npm run check` e riportare comando e ultime righe; verifica: tipi e test passano, con un test in più.
- [x] 3.4 Elencare gli scenari di `obiettivi` coperti da un test e quelli non coperti (con `verifica-scenari`); verifica: i 27 scenari (26 di oggi più il nuovo) sono elencati e il nuovo è coperto.

## Workflow follow-up

- Revisione di questa change fatta dal revisore, che ha deciso: il rifiuto come le altre regole sulla quantità, le cifre scritte (zeri iniziali), nessuna migrazione, nessuno scenario del bordo ammesso, il messaggio, la modifica del test del task 1.3. L'autore (E23) ha deciso il massimo, il suo motivo e lo scenario della change.
- Implementazione solo su richiesta dell'autore.
- Archiviazione dopo l'implementazione e i task di verifica: aggiunge il requisito e aggiorna "Valori di un obiettivo" in `openspec/specs/obiettivi/spec.md`.
