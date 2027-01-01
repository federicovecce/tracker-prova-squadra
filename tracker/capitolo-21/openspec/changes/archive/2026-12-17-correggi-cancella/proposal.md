# Proposal

## Why

Oggi un allenamento registrato non si cambia più: uno sbaglio resta per sempre. 75 km al posto di 7,5 falsano i km totali delle statistiche, e un allenamento registrato due volte conta doppio nelle sedute e nei minuti. Chi usa il tracker vede lo sbaglio nello storico, quindi è lì che deve poterlo correggere o togliere.

## What Changes

Quattro decisioni già prese, ciascuna con il suo motivo:

1. **Due pulsanti per riga.** Ogni riga dello storico ha "Correggi" e "Cancella". Motivo: lo sbaglio si vede nello storico, quindi si corregge da lì.
2. **Correggere riusa le regole di una registrazione.** "Correggi" apre il modulo con i valori di quell'allenamento, con un pulsante "Annulla" per uscire senza salvare; il salvataggio sostituisce i valori vecchi e il modulo mostra "Allenamento corretto" e torna vuoto. Una correzione è rifiutata negli stessi casi e con gli stessi messaggi di una registrazione. Motivo: le regole su un allenamento valgono per come è salvato, non per come ci è arrivato. Per questo la specifica non le ripete: le regole restano nei requisiti esistenti di `allenamenti` e il nuovo requisito dice solo che valgono anche per la correzione. "Allenamento registrato" resta solo per un allenamento nuovo: per una correzione direbbe che ne è nato un altro.
3. **Cancellare chiede conferma ed è definitivo.** Motivo: la cancellazione non si annulla, e un clic sbagliato non deve costare un allenamento. Se la cancellazione non riesce, anche perché l'allenamento non c'è più, il sistema mostra "Allenamento non cancellato" e lascia storico e statistiche come sono.
4. **Storico e statistiche si aggiornano da soli** dopo una correzione o una cancellazione, come dopo una registrazione. Motivo: stesso di oggi per la registrazione; chi corregge vuole vedere subito l'effetto, in particolare sui totali falsati. È la stessa regola di oggi, quindi i due requisiti esistenti sono rinominati ("Storico aggiornato senza ricaricare", "Statistiche aggiornate senza ricaricare") e allargati, non affiancati da requisiti nuovi.

### In quale capability vanno i requisiti

Nessuna capability nuova: i requisiti si dividono tra tre capability esistenti, ognuna per ciò che già descrive.

- **`allenamenti`**: che cosa fanno "Correggi" e "Cancella" sull'allenamento, e le regole della correzione. Motivo: `allenamenti` possiede già le regole di validità e il modulo; una capability nuova (per esempio `correzioni`) le dovrebbe richiamare o ripetere, e la stessa regola vivrebbe in due posti.
- **`storico`**: la presenza dei pulsanti nelle righe e l'aggiornamento dell'elenco. Motivo: lo storico possiede già "cosa mostra una riga" e l'aggiornamento dopo una registrazione.
- **`statistiche`**: l'aggiornamento dei totali. Motivo: come sopra, possiede già l'aggiornamento dopo una registrazione.

### Requisiti nuovi, modificati e rinominati

Si aggiungono requisiti, uno per comportamento. Quelli esistenti che cambiano:

- **Modificato**: "Modulo vuoto all'apertura" di `allenamenti`. La frase "All'apertura il modulo SHALL avere tutti i campi vuoti" diventa falsa: aperto con "Correggi" il modulo ha i valori dell'allenamento. Il requisito resta valido per l'apertura normale.
- **Modificato**: "Conferma della registrazione" di `allenamenti`. Vale solo per un allenamento nuovo; la conferma di una correzione è un requisito a parte ("Conferma della correzione").
- **Rinominati e modificati**: "Storico aggiornato dopo una registrazione" diventa "Storico aggiornato senza ricaricare" e "Statistiche aggiornate dopo una registrazione" diventa "Statistiche aggiornate senza ricaricare"; valgono dopo una registrazione, una correzione e una cancellazione. Ognuno ha un solo scenario in più per la correzione e uno per la cancellazione.
- **Non modificati**, perché le frasi restano vere: "Valori ammessi", "Tipi di allenamento", "Registrare un allenamento saltato", "Formato della distanza", "Data valida", "Nota" e "Campi vuoti" parlano di "un allenamento" e non di "una registrazione" nel testo normativo; "Un invio alla volta" e "Salvataggio non riuscito" parlano del modulo e valgono per entrambi gli usi (una correzione non riuscita è coperta da quest'ultimo, che dice "per qualunque motivo"); "Contenuto di una riga" dice quali dati compaiono e non esclude i pulsanti; "Storico non disponibile" e "Statistiche non disponibili" dicono "per qualunque motivo".

Restano fuori: cancellare più allenamenti insieme, annullare una cancellazione, un registro delle modifiche, filtri e ricerca.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `allenamenti`: aggiunti i requisiti per correggere e cancellare, per la conferma della correzione e per la cancellazione non riuscita; modificati "Modulo vuoto all'apertura" e "Conferma della registrazione".
- `storico`: aggiunti i pulsanti "Correggi" e "Cancella" in ogni riga; "Storico aggiornato dopo una registrazione" rinominato "Storico aggiornato senza ricaricare" e valido anche per correzione e cancellazione.
- `statistiche`: "Statistiche aggiornate dopo una registrazione" rinominato "Statistiche aggiornate senza ricaricare" e valido anche per correzione e cancellazione.

## Impact

- `api/src/app.ts`: due rotte nuove in catena, per correggere e per cancellare un allenamento; la correzione usa lo stesso schema di validazione della registrazione.
- `web/src/`: pulsanti nella riga dello storico, modulo precompilato, conferma di cancellazione, rilettura di storico e statistiche.
- Test: `api/test/allenamenti.test.ts`, `api/test/storico.test.ts`, `api/test/statistiche.test.ts` e le coppie in `web/test/`; `api/test/stato.test.ts` per `/api/doc`.
- Nessuna nuova dipendenza, nessun cambio alla tabella `allenamenti`.

## Domande aperte

Nessuna. Le risposte alle domande della prima versione sono nei delta e in `design.md`; quella sulla posizione di "Allenamento non cancellato" e il caso della correzione cancellata sono in `design.md`, decisioni 9 e 10.
