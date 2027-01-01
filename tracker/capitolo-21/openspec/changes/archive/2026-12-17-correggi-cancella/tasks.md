# Tasks

## 1. API: correggere

- [x] 1.1 Portare le regole di `nuovoAllenamento` in uno schema usato sia dalla `POST` sia dalla nuova `PUT /api/allenamenti/{id}` (design, decisione 1), con `createRoute` e in catena su `creaApp`; risposte 200, 400 come la `POST`, 404 per un `id` inesistente; la riga conserva il suo `id` (design, decisione 2). Verifica: in `api/test/allenamenti.test.ts`, con `app.request()` su `:memory:`, passano "Distanza sbagliata" (resta un solo allenamento), "Da svolto a saltato", "Durata zero in una correzione", "Distanza a un tipo che non la ammette" e "Saltato con la durata ancora scritta" (in quest'ultimo la riga resta com'era dopo il rifiuto); i test della `POST` esistenti passano senza modifiche

## 2. API: cancellare

- [x] 2.1 Aggiungere `DELETE /api/allenamenti/{id}` con `createRoute`, in catena: 204 se la riga c'era, 404 se no (design, decisione 3). Verifica: in `api/test/allenamenti.test.ts` passano "Cancellazione confermata" (l'altra riga non cambia) e "Allenamento registrato due volte" (resta una riga); una `DELETE` su un `id` inesistente risponde 404
- [x] 2.2 Aggiornare `api/test/stato.test.ts` con le due rotte nuove in `/api/doc`. Verifica: il test passa

## 3. Interfaccia: storico e modulo di correzione

- [x] 3.1 Aggiungere "Correggi" e "Cancella" a ogni riga di `Storico.tsx`, svolta o saltata, con l'`id` della riga e il nome accessibile con data e tipo (design, decisioni 4 e 8). Verifica: in `web/test/storico.test.tsx` passano "Riga di un allenamento svolto" e "Riga di un allenamento saltato"; il nome accessibile, per esempio "Correggi la corsa del 2 novembre 2026", è provato nello stesso test (non è uno scenario della specifica)
- [x] 3.2 Dare al modulo il modo "correzione" con i valori della riga, la distanza scritta "7,5" con la virgola, e il salvataggio che chiama `PUT` nel modo correzione; "Correggi" su un'altra riga sostituisce i valori senza chiedere (design, decisioni 4 e 6). Verifica: in `web/test/allenamenti.test.tsx` passano "Correggi su una corsa", "Correggi su un allenamento saltato" e "Apertura del modulo" (aggiornato), con l'API simulata a livello di `fetch`
- [x] 3.3 Dopo una correzione salvata il modulo mostra "Allenamento corretto", torna vuoto e rientra nel modo registrazione; il pulsante "Annulla" compare solo nel modo correzione e riporta il modulo vuoto senza inviare (design, decisione 6). Verifica: in `web/test/allenamenti.test.tsx` passano "Correzione salvata", "Annulla una correzione" e "Allenamento salvato" (invariato: mostra ancora "Allenamento registrato")
- [x] 3.4 Rilettura di storico e statistiche dopo un 200 (design, decisione 5). Verifica: in `web/test/storico.test.tsx` passa "Correzione della data"; in `web/test/statistiche.test.tsx` passa "Distanza sbagliata corretta"

## 4. Interfaccia: cancellare

- [x] 4.1 "Cancella" chiama `window.confirm` con il testo "Cancellare l'allenamento del 2 novembre 2026?" (data della riga) e la `DELETE` parte solo dopo il sì (design, decisione 7). Verifica: in `web/test/allenamenti.test.tsx` passa "Cancellazione non confermata" (nessuna `DELETE` partita, la corsa ha gli stessi valori); il testo della domanda è provato nello stesso test
- [x] 4.2 Rilettura di storico e statistiche dopo un 204 (design, decisione 5). Verifica: in `web/test/storico.test.tsx` passa "Cancellazione dell'ultimo allenamento"; in `web/test/statistiche.test.tsx` passa "Allenamento registrato due volte"
- [x] 4.3 Dopo una cancellazione non riuscita, anche con 404, il sistema mostra "Allenamento non cancellato" e non rilegge né cambia storico e statistiche (design, decisione 5). Il messaggio sta nella sezione dello storico, sopra l'elenco, e sparisce alla prossima registrazione, correzione o cancellazione salvata (design, decisione 9). Verifica: in `web/test/allenamenti.test.tsx` passa "Allenamento già cancellato"; nello stesso test si prova che il messaggio è sopra l'elenco e che sparisce dopo un'azione riuscita (non sono scenari della specifica)

- [x] 4.4 Se la cancellazione riuscita riguarda l'allenamento aperto in correzione, il modulo torna vuoto nel modo registrazione, come con "Annulla"; cancellando un'altra riga la correzione resta (design, decisione 10). Verifica: un test in `web/test/allenamenti.test.tsx`, non legato a uno scenario della specifica (decisione solo di design): dopo "Correggi" e "Cancella" sulla stessa riga con conferma, il modulo è vuoto e non c'è "Annulla"

## 5. Chiusura

- [x] 5.1 Prova a mano in un browser vero: la fa chi rivede, dopo l'implementazione; l'agente non la esegue. Da controllare: correggere 75 km in 7,5 e vedere cambiare storico e statistiche; cancellare un doppione dopo la conferma. Verifica: l'esito lo riporta chi rivede
- [x] 5.2 Eseguire `npm run check`. Verifica: zero errori di tipo e tutti i test passati; riportare nella risposta il comando e le ultime righe dell'output
- [x] 5.3 Elencare gli scenari di `allenamenti`, `storico` e `statistiche` di questa change coperti da un test e quelli non coperti. Verifica: l'elenco è nella risposta; ogni scenario non coperto ha un motivo scritto
