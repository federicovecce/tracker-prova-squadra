## Why

Il tracker si apre, ma non permette di annotare niente: storico e statistiche non avranno dati finché non si può registrare un allenamento. La specifica `allenamenti` descrive la registrazione, ma tace su casi che capitano subito usando un modulo: una data impossibile, una distanza con tre decimali, un salvataggio che non riesce. Se non li decidiamo qui, li decide il codice.

## What Changes

- Un modulo per registrare un allenamento, svolto o saltato, e l'API che lo salva sul computer.
- Regole più precise su ciò che il tracker accetta: formato della distanza, data, nota, campi lasciati vuoti, allenamenti saltati. Nel dubbio rifiuta con un messaggio, non corregge da solo.
- Chi registra sa sempre com'è andata: una conferma, oppure un messaggio che dice che l'allenamento non è stato salvato, senza perdere i valori scritti.
- Un allenamento senza tipo è rifiutato come uno con un tipo sconosciuto; il modulo si apre vuoto; finché un invio non ha avuto risposta il pulsante è disabilitato, così un doppio clic non registra due allenamenti.

Restano fuori:

- lo storico e le statistiche;
- correggere o cancellare un allenamento già registrato;
- segnalare valori ammessi ma improbabili, come una corsa di 75 km al posto di 7,5.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `allenamenti`: cambiano "Tipi di allenamento", "Valori ammessi" e "Registrare un allenamento saltato"; si aggiungono "Formato della distanza", "Campi vuoti", "Data valida", "Nota", "Allenamenti con la stessa data e lo stesso tipo", "Modulo vuoto all'apertura", "Un invio alla volta", "Conferma della registrazione" e "Salvataggio non riuscito".

`accessibilita` e `dati-personali` valgono anche per il modulo, ma non cambiano.

## Impact

- `api/src/app.ts`: nuova rotta `POST /api/allenamenti`.
- `api/src/db/schema.ts` e `api/src/db/connessione.ts`: la tabella `allenamenti`, creata all'apertura del database.
- `web/src/`: il modulo di registrazione, montato in `App.tsx`.
- Test: `allenamenti.test.ts`, `connessione.test.ts` e `stato.test.ts` in `api/test/`; `allenamenti.test.tsx` e `accessibilita.test.tsx` in `web/test/`.
- Nessuna nuova dipendenza.
