# Proposal

## Why

Con qualche mese di allenamenti lo storico diventa un elenco lungo. Per rispondere a una domanda come "quante volte ho nuotato a novembre?" bisogna scorrerlo tutto e contare a mano. Servono filtri che restringano l'elenco a quello che interessa.

## What Changes

- Sopra l'elenco dello storico compaiono tre filtri: **tipo** (uno dei cinque tipi, oppure tutti), **periodo** (data di inizio e data di fine, comprese, ognuna facoltativa) e **stato** (tutti, solo svolti, solo saltati). Motivo: sono le tre domande che si fanno a uno storico, cioè che cosa, quando, fatto o no.
- All'apertura nessun filtro è attivo, quindi lo storico mostra tutto come oggi.
- I filtri si sommano: si vedono solo gli allenamenti che li rispettano tutti. Motivo: è quello che ci si aspetta da un insieme di filtri.
- Se nessun allenamento rispetta i filtri, al posto dell'elenco compare "Nessun allenamento con questi filtri", diverso da "Nessun allenamento registrato". Motivo: chi vede l'elenco vuoto deve capire se non ha dati o se ha filtrato troppo.
- I filtri valgono solo per lo storico: le statistiche restano sui totali di sempre. Motivo: una statistica filtrata è un'altra funzione, da decidere a parte.
- I filtri non si salvano: ricaricando la pagina tornano tutti spenti. Motivo: nessuno stato nascosto che cambia quello che si vede.
- I filtri restano attivi dopo una registrazione, una correzione o una cancellazione: l'allenamento compare nello storico solo se rispetta i filtri. Motivo: azzerarli a ogni registrazione costringerebbe a rimetterli, e la conferma "Allenamento registrato" dice già che il salvataggio è riuscito.
- Ogni filtro ha un'etichetta visibile, che è anche il suo nome per le tecnologie assistive, come i campi del modulo.
- Il requisito "Ordine dello storico" dice che lo storico mostra *tutti* gli allenamenti: con i filtri la frase diventa falsa, quindi si modifica. Si modificano anche "Storico aggiornato senza ricaricare" (i filtri restano attivi dopo le modifiche) ed "Etichette dei campi" di `accessibilita` (vale anche per i filtri). Gli altri requisiti esistenti restano invariati.

## Capabilities

### New Capabilities
<!-- Nessuna: il comportamento sta nelle capability esistenti. -->

### Modified Capabilities
- `storico`: si modificano "Ordine dello storico" (non mostra più sempre tutti gli allenamenti, ma quelli che rispettano i filtri attivi) e "Storico aggiornato senza ricaricare" (i filtri restano attivi dopo registrazione, correzione e cancellazione); si aggiungono i requisiti sui tre filtri, sulla loro somma, sul messaggio "Nessun allenamento con questi filtri" e sul fatto che non si salvano.
- `statistiche`: si aggiunge il requisito che le statistiche non cambiano con i filtri dello storico.
- `accessibilita`: si modifica "Etichette dei campi" perché valga anche per i filtri dello storico.

## Impact

- `web/src/`: i filtri e il loro stato in pagina, applicati all'elenco in `Storico.tsx` / `storico.ts`.
- `api/`: nessuna modifica prevista (vedi design).
- `web/test/`: scenari nuovi in `storico.test.tsx`, `statistiche.test.tsx` e `accessibilita.test.tsx`.
- Nessuna dipendenza nuova.
