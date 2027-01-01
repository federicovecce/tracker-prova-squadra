# Tasks

Ordine dei requisiti, criterio del confine, 14 file di test e nome della capability sono decisi dall'autore (motivi in proposta e design). Nessun task tocca `api/src/` o `web/src/`.

## 1. Conti di partenza

- [x] 1.1 Su un albero pulito, eseguire `npm run check` e riportare comando e ultime righe: attesi 198 test passati in 13 file; verifica: l'output.
- [x] 1.2 Salvare l'elenco ordinato dei nomi dei test dei due file `allenamenti` (`api/test/allenamenti.test.ts`, 52; `web/test/allenamenti.test.tsx`, 18) e contare requisiti e scenari di ogni specifica; verifica: i conti coincidono con le tabelle di partenza del design (64 requisiti, 145 scenari, 198 test in 13 file).

## 2. Test dell'API

- [x] 2.1 Creare `api/test/gestione-allenamenti.test.ts` con una copia identica di `nuovoTracker`, di `conCorrezioni` e dei 9 test di correzione e cancellazione, e toglierli da `api/test/allenamenti.test.ts`; verifica: il file nuovo ha 9 test, quello vecchio 43, e `npx vitest run api/test` passa.
- [x] 2.2 Togliere da entrambi i file gli `import` non più usati, senza altre modifiche; verifica: `npm run typecheck` senza errori.

## 3. Test del web

- [x] 3.1 Rinominare `web/test/allenamenti.test.tsx` in `web/test/gestione-allenamenti.test.tsx` con `git mv`, senza cambiare il contenuto; verifica: `git diff --stat -M` mostra un rinomino senza righe cambiate, 18 test, e `npx vitest run web/test` passa.

## 4. Controllo dello spostamento

- [x] 4.1 Confrontare il testo dei 11 requisiti nel delta `specs/gestione-allenamenti/spec.md` con quello in `openspec/specs/allenamenti/spec.md` (stesso titolo, stessa frase, stessi scenari, stesso ordine); verifica: nessuna differenza, e l'output del confronto è riportato nella risposta.
- [x] 4.2 Confrontare i nomi dei test prima e dopo (unione dei tre file contro l'elenco del punto 1.2); verifica: stesso elenco ordinato, 70 nomi.
- [x] 4.3 Eseguire `openspec validate scomponi-allenamenti --strict`; verifica: nessun errore né avviso.
- [x] 4.4 Cercare `allenamenti` fra apici inversi in `openspec/specs/` e in `openspec/changes/scomponi-allenamenti/specs/` e verificare che nessun rimando a `allenamenti` descriva correzione, cancellazione o modulo; verifica: l'elenco delle occorrenze è riportato nella risposta.
- [x] 4.5 Eseguire `npm run check` e riportare comando e ultime righe; verifica: 198 test passati in 14 file, nessun errore di tipi.
- [x] 4.6 Contare di nuovo requisiti e scenari per capability dopo l'archiviazione e confrontarli con le tabelle finali del design; verifica: allenamenti 10 e 39, gestione-allenamenti 11 e 18, storico 17 e 35, totali 64 e 145.
- [x] 4.7 Elencare gli scenari della specifica coperti da un test e quelli non coperti, per `allenamenti`, `gestione-allenamenti` e `storico` (con `verifica-scenari`); verifica: l'elenco è riportato nella risposta e non ci sono scenari scoperti nuovi rispetto a prima.

## Workflow follow-up

- Revisione di questa change da parte dell'autore: fatta, con le risposte alle domande aperte incorporate. Si passa all'implementazione solo su richiesta dell'autore.
- Archiviazione dopo l'implementazione e i task di verifica: l'archiviazione toglie 11 requisiti da `allenamenti`, crea `gestione-allenamenti` e aggiorna `storico`.
- Dopo l'archiviazione, l'autore aggiorna a mano il Purpose di `allenamenti` (testo proposto nella proposta) e controlla quello di `gestione-allenamenti`.
