## Why

Una sessione explore ha confrontato le specifiche con il codice e ha trovato due punti in cui il codice fa una cosa diversa da quella che la specifica chiede. In tutti e due ha ragione la specifica: la change corregge il codice. Il codice è andato per conto suo perché nessuno scenario descriveva questi casi, quindi nessun test li provava.

## What Changes

- **Anni da 0001 a 0099.** Una data come 0099-01-01 è valida e si salva come le altre. Motivo: "Data valida" rifiuta solo le date mancanti o che non esistono nel calendario, e 0099-01-01 esiste. Oggi l'API la rifiuta con "La data non esiste nel calendario" solo perché `Date.UTC` tratta gli anni da 0 a 99 come 1900-1999, non per una regola decisa da qualcuno.
- **Anno 0000.** Resta rifiutato come data che non esiste: il comportamento non cambia, ma ora ha uno scenario ("Anno zero") e un test. Motivo della regola: il campo data del browser segue lo standard HTML, che vuole un anno maggiore di zero, quindi nel calendario che il tracker usa l'anno 0000 non c'è. Motivo dello scenario: la regola è stata decisa adesso, con il suo perché; una regola senza scenario è il caso in cui il codice può andare per conto suo senza che un test se ne accorga (è già successo con gli anni 0001-0099).
- **Nessun limite superiore per l'anno.** Il codice accetta qualunque anno di quattro cifre e resta così. Motivo: le date future sono già rifiutate da "Valori ammessi", quindi un tetto sull'anno non aggiungerebbe niente.
- **Un invio alla volta.** Mentre un invio aspetta la risposta, il pulsante di invio resta disabilitato anche se nel frattempo premo "Annulla", premo "Correggi" su una riga o cancello l'allenamento in correzione. Motivo: "Un invio alla volta" dice che il pulsante resta disabilitato finché l'invio non ha avuto risposta; oggi quelle tre azioni lo riabilitano e si possono mandare due registrazioni.
- **Scenari.** Si aggiungono due scenari a "Data valida" (anni da 0001 a 0099; "Anno zero") e tre a "Un invio alla volta", uno per azione: "Correggi durante una registrazione in attesa", "Annulla durante una correzione in attesa", "Cancellazione durante una correzione in attesa". Ciascuno ha un test. Motivo dei tre scenari separati: un comportamento per scenario, e ognuno parte da un GIVEN in cui l'azione si può fare davvero ("Annulla" non c'è durante una registrazione, compare solo in correzione); uno scenario che non si può eseguire non diventa un test che prova qualcosa. I due requisiti sono MODIFIED solo perché un delta, per aggiungere scenari, riporta il requisito intero: il testo delle regole non cambia, nessuna frase diventa falsa o incompleta.

## Capabilities

### New Capabilities
Nessuna.

### Modified Capabilities
- `allenamenti`: "Data valida" ottiene gli scenari "Data di un anno fra 0001 e 0099" e "Anno zero".
- `gestione-allenamenti`: "Un invio alla volta" ottiene gli scenari "Correggi durante una registrazione in attesa", "Annulla durante una correzione in attesa" e "Cancellazione durante una correzione in attesa".

## Impact

- `api/src/app.ts`: `erroreData`, il controllo di esistenza della data (`Date.UTC`).
- `web/src/App.tsx` e `web/src/modulo.ts`: "Annulla", "Correggi" e `statoDopoCancellazione` oggi riportano il modulo a uno stato con `invioInCorso: false`.
- Test: `api/test/allenamenti.test.ts` e `web/test/gestione-allenamenti.test.tsx`.
- Nessuna nuova dipendenza, nessuna migrazione.

## Lacune note del tracker

Comportamenti che la specifica non decide e che questa change non sceglie. Vanno scritti tra le lacune note del tracker; nel progetto non ho trovato un file che le raccolga, quindi per ora stanno qui.

- **Che cosa mostra il modulo quando la risposta arriva dopo un "Annulla", un "Correggi" o una cancellazione, e che valori restano scritti durante l'invio.** Oggi la risposta sostituisce il modulo com'è in quel momento: dopo un invio riuscito il modulo torna vuoto e cancella la correzione appena aperta; dopo un rifiuto rimette i valori vecchi. Motivo per cui resta fuori: la specifica non lo dice, quindi decidere è una regola nuova, non un errore del codice da correggere. Il codice di questo caso resta com'è; sarà una change a parte.
