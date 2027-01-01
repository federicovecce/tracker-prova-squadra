# Tasks

Le specifiche e il design decidono i comportamenti; se per implementare serve un comportamento che non decidono, non sceglierlo: elencalo nella risposta.

## 1. Migrazioni con drizzle-kit

- [x] 1.1 Aggiungere `drizzle-kit` alle `devDependencies` (versione esatta, compatibile con `drizzle-orm` 0.45.4), `drizzle.config.ts` nella radice e lo script `db:genera`; verificare che `npm run db:genera` parta e che `drizzle-kit` non compaia in `dependencies`.
- [x] 1.2 Generare la prima migrazione dallo schema attuale in `api/src/db/migrazioni/` e cambiare a mano `create table` in `create table if not exists`, con un commento che dice di non rigenerarla; verificare che il file crei le stesse sette colonne di `allenamenti`.
- [x] 1.3 In `connessione.ts` sostituire il `create table if not exists` con `migrate()` e il percorso della cartella ricavato da `import.meta.url`; verificare che i due test esistenti di `api/test/connessione.test.ts` passino.
- [x] 1.4 Aggiungere in `api/test/connessione.test.ts` un test con un database su file creato con il vecchio `create table` e con una riga dentro: dopo `apriDatabase` la riga c'è e il database accetta una nuova riga; verificare che il test passi.

## 2. Tabella e API degli obiettivi

- [x] 2.1 Aggiungere `obiettivi` a `schema.ts` (colonne e indice univoco come nel design, decisione 3), generare la seconda migrazione con `npm run db:genera` e aggiungere in `connessione.test.ts` un test che inserisce e rilegge una riga di `obiettivi`; verificare che il test passi su `:memory:`.
- [x] 2.2 Rotta `POST /api/obiettivi` con `createRoute` e schemi Zod, nella stessa catena delle altre: salva o sostituisce con `insert … on conflict do update`; valida mese, tipo, misura e quantità come nel design (decisione 7), con la regola del formato della distanza condivisa con gli allenamenti, e rifiuta i km per i tipi diversi da corsa, bici e nuoto con l'errore sul campo misura; verificare con gli scenari di "Impostare un obiettivo mensile", "Valori di un obiettivo", "Km solo per corsa, bici e nuoto" e "Un obiettivo per tipo, mese e misura" in `api/test/obiettivi.test.ts` (nome del test = titolo dello scenario).
- [x] 2.3 Rotta `GET /api/obiettivi` con progresso e "raggiunto" calcolati dall'API in centesimi e gli obiettivi nell'ordine del design (decisione 8); verificare con gli scenari di "Che cosa conta per il progresso", "Obiettivo raggiunto" e "Ordine degli obiettivi" in `api/test/obiettivi.test.ts`, compresi "Somma con decimali" e "Primo e ultimo giorno del mese".
- [x] 2.4 Verificare lo scenario "Riapertura del tracker con un obiettivo" di `dati-personali` in `api/test/dati-personali.test.ts` (file nuovo: oggi non esiste un test per `dati-personali`) con un database su file chiuso e riaperto.

## 3. Interfaccia degli obiettivi

- [x] 3.1 Lettura degli obiettivi con il client di `web/src/api.ts` e scrittura del progresso con la funzione dei km già esistente, in km e in minuti ("90 di 150 minuti", "55 di 50 km" con "Obiettivo raggiunto"); verificare "Corsa a metà" e "Quantità superata" in `web/test/obiettivi.test.tsx`.
- [x] 3.2 Componente degli obiettivi sotto `Statistiche` in `App.tsx`, con "Nessun obiettivo" e "Obiettivi non disponibili"; verificare "Pagina del tracker", "Nessun obiettivo impostato", "Lettura non riuscita" e la comparsa di "Obiettivo raggiunto" in `web/test/obiettivi.test.tsx`.
- [x] 3.3 Modulo degli obiettivi con campo mese del browser, tipo, misura e quantità, ciascuno con etichetta visibile, e i testi del design (decisione 8): "Obiettivo salvato" anche quando sostituisce un obiettivo, errori in testo accanto ai campi, "Obiettivo non salvato" in caso di guasto, valori che restano in caso di rifiuto o guasto; verificare con "Campi del modulo degli obiettivi" in `web/test/accessibilita.test.tsx` e con test del modulo, uno per ogni testo, in `web/test/obiettivi.test.tsx`.
- [x] 3.4 `rileggi()` rilegge anche gli obiettivi dopo registrazione, correzione e cancellazione riuscite, e non dopo un rifiuto; verificare "Registrazione di una corsa" e "Cancellazione di una corsa" in `web/test/obiettivi.test.tsx`.
- [x] 3.5 Il modulo e il tracker non fanno richieste verso altri indirizzi; controllare nell'elenco finale degli scenari se "Una sessione d'uso completa" di `dati-personali` ha un test e, se non ce l'ha, segnalarlo senza scriverlo.

## 4. Chiusura

- [x] 4.1 Eseguire `npm run check` e riportare comando e ultime righe dell'output.
- [x] 4.2 Eseguire `openspec validate obiettivi-mensili --strict` e la skill `verifica-scenari`; elencare gli scenari coperti da un test e quelli non coperti.

## Workflow follow-up

- La prova nel browser (modulo, campo mese, testi, aggiornamento senza ricaricare) la fa chi rivede la change, dopo l'implementazione.
- Revisione della change implementata da parte dell'autore.
- Archiviare la change dopo la revisione; l'archiviazione crea `openspec/specs/obiettivi/spec.md` e aggiorna `dati-personali` e `accessibilita`.
