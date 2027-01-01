# Tasks

Le domande aperte della proposta hanno avuto risposta dall'autore; le decisioni, con i motivi, sono in `proposal.md` e `design.md`.

## 1. Regola nell'API, con i suoi test

- [x] 1.1 In `api/src/app.ts` aggiungere il controllo delle cifre intere (cinque o più rifiutate, errore sul campo `distanza`) nella validazione degli allenamenti, dopo il formato e prima del controllo "maggiore di zero", senza toccare i km degli obiettivi; verifica: i test 1.2 e 1.3 e i test esistenti degli obiettivi passano.
- [x] 1.2 In `api/test/allenamenti.test.ts` aggiungere `test("Scenario: Distanza oltre il massimo", ...)` con "12345678901234567890": l'allenamento è rifiutato, non salvato, con errore sul campo distanza; verifica: il test fallisce senza 1.1 e passa con 1.1.
- [x] 1.3 Aggiungere `test("Scenario: Distanza al massimo", ...)` con una bici di 600 minuti e "9999,99": salvata con distanza 9999.99; verifica: il test passa e lo storico restituisce lo stesso valore.

## 2. Correzione e interfaccia

- [x] 2.1 Provare con `PUT` che una correzione con "12345" km è rifiutata con errore sul campo distanza e lascia l'allenamento com'era; verifica: l'esito della prova è riportato nella risposta.
- [x] 2.2 Provare nell'interfaccia (o con il test web esistente sugli errori) che l'errore compare sotto il campo distanza, in registrazione e in correzione; verifica: l'esito è riportato nella risposta. Se serve una modifica a `web/src/`, scriverlo nella risposta prima di farla.

## 3. Documenti e verifiche finali

- [x] 3.1 Togliere da `openspec/lacune.md` la riga del drift su "Formato della distanza" (e il titolo "Drift tenuti per una decisione" se resta vuoto); lasciare la riga sui km degli obiettivi sotto `obiettivi`; verifica: `openspec/lacune.md` non nomina più la decisione B6 e nomina ancora i km degli obiettivi.
- [x] 3.2 Eseguire `openspec validate massimo-distanza --strict`; verifica: nessun errore né avviso.
- [x] 3.3 Eseguire `npm run check` e riportare comando e ultime righe; verifica: tipi e test passano, con 2 test in più.
- [x] 3.4 Elencare gli scenari di `allenamenti` coperti da un test e quelli non coperti (con `verifica-scenari`); verifica: i 43 scenari (41 di oggi più i due nuovi) sono elencati e i due nuovi sono coperti.

## Workflow follow-up

- Revisione di questa change da parte dell'autore: fatta, con le risposte alle domande aperte già riportate.
- Implementazione solo su richiesta dell'autore.
- Archiviazione dopo l'implementazione e i task di verifica: aggiunge il requisito e aggiorna "Formato della distanza" in `openspec/specs/allenamenti/spec.md`.
