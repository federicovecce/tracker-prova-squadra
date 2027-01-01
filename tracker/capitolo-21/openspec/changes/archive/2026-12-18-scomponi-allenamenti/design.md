# Design

## Context

Motivo e confine sono nella proposta (vedi proposal.md). Qui il come, per i soli test e il controllo dello spostamento: il codice di `api/src/` e `web/src/` non cambia.

Stato di partenza, contato sul repository (specifiche in `openspec/specs/`, test con `test(...)` a inizio riga):

| Capability | Requisiti | Scenari |
|---|---|---|
| accessibilita | 3 | 5 |
| allenamenti | 21 | 57 |
| dati-personali | 3 | 5 |
| obiettivi | 12 | 24 |
| statistiche | 8 | 19 |
| storico | 17 | 35 |
| **Totale** | **64** | **145** |

| File di test | Test |
|---|---|
| `api/test/allenamenti.test.ts` | 52 |
| `api/test/connessione.test.ts` | 4 |
| `api/test/dati-personali.test.ts` | 1 |
| `api/test/obiettivi.test.ts` | 24 |
| `api/test/statistiche.test.ts` | 11 |
| `api/test/stato.test.ts` | 2 |
| `api/test/storico.test.ts` | 3 |
| `web/test/StatoApi.test.tsx` | 2 |
| `web/test/accessibilita.test.tsx` | 5 |
| `web/test/allenamenti.test.tsx` | 18 |
| `web/test/obiettivi.test.tsx` | 19 |
| `web/test/statistiche.test.tsx` | 21 |
| `web/test/storico.test.tsx` | 36 |
| **Totale** | **198 in 13 file** |

## Goals / Non-Goals

**Goals:**
- Spostare 11 requisiti e 18 scenari in `gestione-allenamenti` con testo identico, e 9 test dell'API più tutti i 18 test web nei file della capability nuova.
- Rendere lo spostamento controllabile con conti e confronti di testo, non a occhio.

**Non-Goals:**
- Aggiungere scenari o requisiti per i comportamenti che i test provano e la specifica non descrive (elencati nella proposta).
- Rinominare i test, riscriverli o riordinarli oltre quanto serve per spostarli.

## Decisions

**Lo spostamento è un ADDED più un REMOVED.** `gestione-allenamenti` riceve i requisiti con ADDED, in blocco e nell'ordine di oggi (perché: chi conosce il file vecchio ritrova i requisiti nello stesso posto, e il confronto del testo del task 4.1 si fa in sequenza); `allenamenti` li perde con REMOVED, con motivo e migrazione che puntano alla capability nuova. Alternativa scartata: MODIFIED, che vale solo per un requisito che resta nella stessa capability. In questo modo il testo del requisito sta in un posto solo (il REMOVED non lo ripete).

**Si sposta la parte più piccola.** Escono 11 requisiti e 18 scenari invece di 10 e 39: meno testo da copiare e da controllare.

**Il confine è fra regole sul dato e interfaccia.** Perché: ogni rimando fra capability è una regola da leggere in due file; i due rimandi che restano vanno tutti da `gestione-allenamenti` a `allenamenti`, e chi cambia le regole sul dato non deve guardare l'interfaccia. Il nome `gestione-allenamenti` è confermato dall'autore.

**I blocchi ADDED sono una copia, non una riscrittura.** Il controllo (vedi sotto) confronta il testo di ogni requisito spostato, dal titolo all'ultimo scenario, con quello di `allenamenti` prima dell'archiviazione.

**La frase di `storico` si modifica, non si aggiunge un requisito.** Una frase del requisito "Pulsanti Correggi e Cancella in ogni riga" diventa falsa ("descritto in `allenamenti`"); il resto del requisito e i due scenari restano uguali. Nessun nuovo requisito: il comportamento è lo stesso.

**Test: i test dell'API di correzione e cancellazione vanno in `api/test/gestione-allenamenti.test.ts`; il file web si rinomina.**
- Dal primo file `api/test/allenamenti.test.ts` escono, dal commento "Correggere e cancellare" in poi, il helper `conCorrezioni` e 9 test: i 5 scenari di correzione (Distanza sbagliata, Da svolto a saltato, Durata zero in una correzione, Distanza a un tipo che non la ammette, Saltato con la durata ancora scritta), "Una correzione di un id inesistente risponde 404", i 2 scenari di cancellazione (Cancellazione confermata, Allenamento registrato due volte) e "Una cancellazione di un id inesistente risponde 404". Restano 43 test.
- Il file nuovo ha bisogno di `nuovoTracker`, che sta in cima al file attuale. Si copia identico (11 righe) nel file nuovo; alternativa scartata: un file di appoggio in `api/test/`, che sarebbe un file in più, e il file vecchio non si può importare perché rieseguirebbe i suoi test. Il costo è una duplicazione di 11 righe.
- `web/test/allenamenti.test.tsx` si rinomina in `web/test/gestione-allenamenti.test.tsx` con `git mv`, senza cambiare il contenuto: tutti i suoi 18 test provano il modulo, la correzione o la cancellazione. `allenamenti` non ha scenari web, quindi non ha un file `.test.tsx`.
- I nomi dei test non cambiano (`Scenario: <titolo>`), né il loro contenuto. Cambiano solo gli `import` all'inizio del file, e solo per togliere quelli non più usati.

Dopo lo spostamento i conti attesi sono:

| Capability | Requisiti | Scenari |
|---|---|---|
| allenamenti | 10 | 39 |
| gestione-allenamenti | 11 | 18 |
| storico | 17 | 35 |
| accessibilita | 3 | 5 |
| dati-personali | 3 | 5 |
| obiettivi | 12 | 24 |
| statistiche | 8 | 19 |
| **Totale** | **64** | **145** |

| File di test | Test |
|---|---|
| `api/test/allenamenti.test.ts` | 43 |
| `api/test/gestione-allenamenti.test.ts` | 9 |
| `web/test/gestione-allenamenti.test.tsx` | 18 |
| gli altri 11 file, invariati | 128 |
| **Totale** | **198 in 14 file** |

Gli altri 11 file sono quelli della tabella di partenza meno i due `allenamenti`: 45 test nell'API (4+1+24+11+2+3) e 83 nel web (2+5+19+21+36). Il numero atteso dei file è 14, non 13: nasce un file di test dell'API per la capability nuova, come chiede CLAUDE.md. I totali che non cambiano sono requisiti, scenari e test, non i file (confermato dall'autore).

## Risks / Trade-offs

- [Una parola cambia nella copia] → confronto del testo dei 11 requisiti con `git show HEAD:openspec/specs/allenamenti/spec.md` prima dell'archiviazione; ogni differenza è un errore da correggere.
- [Un test o uno scenario si perde nello spostamento] → i conti prima e dopo, per capability e per file, e l'elenco dei nomi dei test prima e dopo, ordinati.
- [`noUnusedLocals` o un import in meno rompe il typecheck dei file spostati] → `npm run check` dopo lo spostamento; si tolgono solo gli import non usati.
- [Il file nuovo dell'API duplica `nuovoTracker`] → 11 righe duplicate, accettate per tenere i test identici e non aggiungere un file di appoggio.
- [`obiettivi`, `statistiche` e `storico` hanno scenari che dicono "registro dal modulo"] → non nominano la capability, quindi non cambiano; si controlla con una ricerca di `` `allenamenti` `` nelle specifiche.
