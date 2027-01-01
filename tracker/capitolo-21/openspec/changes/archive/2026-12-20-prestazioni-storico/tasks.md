# Tasks

L'autore ha risposto alle domande aperte (soglia 500 ms, mediana di cinque letture, codice di produzione intatto, `obiettivi`, interfaccia e byte fuori); resta una domanda sui perché, che non cambia i task. Le decisioni, con i motivi, sono in `proposal.md` e `design.md`. Se un test non regge la soglia: fermarsi, riportare i numeri, non toccare `api/src/`.

## 1. Aiuto per riempire e misurare, con la prima misura

- [x] 1.1 Creare `api/test/riempi-database.ts` con `riempi(db, quanti)`, `attesi(quanti)`, `misuraMediana(app, percorso)` e `SOGLIA_MS = 500`, come in `design.md` (decisioni 1 e 2); verifica: `npm run typecheck` passa e `npm test` non esegue il file come test.
- [x] 1.2 Con un database `:memory:` riempito con 10.000 allenamenti, misurare con `misuraMediana` le due letture e la dimensione del corpo (script usa e getta fuori dal repository, o un `console.log` tolto subito dopo); verifica: nella risposta i numeri sono messi accanto a quelli della tabella (23,1 / 14,2 ms; 1.205.395 byte) e la dimensione è entro il 20% di 1.205.395 byte. Se una mediana supera 250 ms, fermarsi e riportare i numeri senza toccare il codice.

## 2. Storico

- [x] 2.1 In `api/test/storico.test.ts` aggiungere `test("Scenario: Storico con 10.000 allenamenti", ...)` con timeout di 20 s, che riempie il database, confronta la mediana con `SOGLIA_MS` e controlla stato, 10.000 elementi e ordine (design, decisione 4); verifica: il test passa.
- [x] 2.2 Provare che il test rileva: abbassare per un momento `SOGLIA_MS` a 1 e vedere il test fallire con il messaggio sulla soglia, poi ripristinare 500; verifica: l'esito è riportato nella risposta e `git diff` non lascia la soglia a 1.

## 3. Statistiche

- [x] 3.1 In `api/test/statistiche.test.ts` aggiungere `test("Scenario: Statistiche con 10.000 allenamenti", ...)` con timeout di 20 s, che confronta la mediana con `SOGLIA_MS` e i totali per tipo con `attesi(10_000)`; verifica: il test passa.
- [x] 3.2 Provare che il test rileva sia il tempo sia il contenuto: con `SOGLIA_MS` a 1 fallisce sulla soglia; con un totale atteso alterato di una seduta fallisce sul confronto; poi ripristinare; verifica: i due esiti sono riportati nella risposta e `git diff` non lascia modifiche di prova.

## 4. Verifiche finali

- [x] 4.1 Eseguire `openspec validate prestazioni-storico --strict`; verifica: nessun errore né avviso.
- [x] 4.2 Eseguire `npm run check` e riportare comando e ultime righe; verifica: tipi e test passano, con 2 test in più e nessun codice di `api/src/` o `web/src/` cambiato (`git diff --stat` lo mostra).
- [x] 4.3 Eseguire `npm test` tre volte di fila, una con un altro carico in corso (per esempio `npm run typecheck` in parallelo), e riportare i tempi misurati; verifica: i due test passano ogni volta con la mediana ben sotto 500 ms.
- [x] 4.4 Elencare gli scenari di `storico` e di `statistiche` coperti da un test e quelli non coperti (con `verifica-scenari`); verifica: i due scenari nuovi sono coperti e il conteggio delle due capability è quello di oggi più uno ciascuna.
- [x] 4.5 Controllare `openspec/lacune.md`; verifica: contiene le due righe nuove (sotto `obiettivi` e sotto `storico`, scritte in fase di revisione) e nessuna riga è stata tolta; archiviando questa change non si tolgono, perché le lacune restano aperte.

## Workflow follow-up

- Revisione di questa change da parte dell'autore: fatta, con le risposte alle domande aperte già riportate.
- Implementazione solo su richiesta dell'autore.
- Archiviazione dopo l'implementazione e i task di verifica: aggiunge i due requisiti a `openspec/specs/storico/spec.md` e `openspec/specs/statistiche/spec.md`.
