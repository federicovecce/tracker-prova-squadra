## 1. Data degli anni da 0001 a 0099

- [x] 1.1 In `api/src/app.ts` (`erroreData`) controllare l'esistenza della data senza il problema di `Date.UTC` sugli anni da 0 a 99, rifiutare l'anno 0000 come data che non esiste e non porre un limite superiore all'anno (design, decisione 1); verifica: la data 0099-01-01 è accettata e 0000-01-01 è rifiutata con "La data non esiste nel calendario"
- [x] 1.2 In `api/test/allenamenti.test.ts` aggiungere `test("Scenario: Data di un anno fra 0001 e 0099", ...)` (registra 0099-01-01, salvata con quella data); verifica: il test passa e fallisce sul codice di prima
- [x] 1.3 Nello stesso file aggiungere `test("Scenario: Anno zero", ...)` (0000-01-01 rifiutato, non salvato, errore sul campo data); verifica: il test passa. Controllare anche che "Scenario: Data inesistente" (2026-02-31) passi ancora

## 2. Un invio alla volta

- [x] 2.1 In `web/src/App.tsx` e `web/src/modulo.ts` tenere l'invio in corso fuori dallo stato che "Annulla", "Correggi" e `statoDopoCancellazione` sostituiscono, in modo che resti attivo finché l'invio non ha risposta (design, decisione 2); verifica: nessuna delle tre azioni riabilita il pulsante
- [x] 2.2 Aggiornare `Modulo.tsx` e i test che passano `invioInCorso` dentro lo stato; verifica: "Scenario: Doppio clic" passa ancora
- [x] 2.3 In `web/test/gestione-allenamenti.test.tsx` aggiungere `test("Scenario: Correggi durante una registrazione in attesa", ...)`: dopo un invio senza risposta, "Correggi" su una riga lascia il pulsante disabilitato e un clic non manda una seconda richiesta (si conta con `apiSimulata`); verifica: il test passa e fallisce sul codice di prima
- [x] 2.4 Nello stesso file aggiungere `test("Scenario: Annulla durante una correzione in attesa", ...)`: dopo "Correggi" e un salvataggio senza risposta, "Annulla" lascia il pulsante disabilitato e un clic non manda una seconda correzione; verifica: il test passa e fallisce sul codice di prima
- [x] 2.5 Nello stesso file aggiungere `test("Scenario: Cancellazione durante una correzione in attesa", ...)`: dopo "Correggi" e un salvataggio senza risposta, "Cancella" sulla stessa riga con conferma, e cancellazione riuscita, lascia il pulsante disabilitato e un clic non manda una seconda richiesta; verifica: il test passa e fallisce sul codice di prima
- [x] 2.6 Non cambiare che cosa mostra il modulo quando la risposta arriva dopo una di queste azioni (lacuna nota della proposta); verifica: nessuna modifica a `statoDopoRisposta` oltre al necessario per il flag

## 3. Verifica

- [x] 3.1 Eseguire `npm run check` e riportare comando e ultime righe dell'output; elencare gli scenari coperti da un test e quelli non coperti
- [x] 3.2 Eseguire la skill `verifica-scenari` su `allenamenti` e `gestione-allenamenti` e riportare l'esito
