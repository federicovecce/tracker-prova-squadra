## Why

Il tracker registra e mostra lo storico, ma non riassume: chi si allena non vede quanto e in cosa. La specifica `statistiche` descrive già i totali per tipo, gli allenamenti saltati e l'arrotondamento dei km, ma il tracker non la realizza.

Due regole di quella specifica sono state decise in un altro modo, e altre cose la specifica non le dice. Le decisioni, con il loro motivo:

- **I km totali si scrivono con la virgola, sempre, e con al massimo due decimali**: "3,3 km", "0,25 km", "35 km". Motivo: ogni distanza ha al massimo due decimali (requisito "Formato della distanza" di `allenamenti`), quindi anche la somma ne ha al massimo due e si mostra esatta, senza arrotondare. Con un decimale solo, 0,25 km diventerebbe 0,3 e servirebbe una regola per i valori a metà. La virgola perché è la scrittura italiana, come nello storico.
- **Le righe dei tipi sono in ordine alfabetico**: altro, bici, corsa, nuoto, palestra. Motivo: è un ordine che non dipende dai dati e che chi legge ritrova senza doverlo imparare.
- **Le statistiche stanno nella stessa pagina, sotto lo storico, e si aggiornano dopo ogni allenamento registrato.** Motivo: come per lo storico, chi registra vede subito il totale nuovo.
- **Se la lettura delle statistiche non riesce, compare "Statistiche non disponibili".** Motivo: come per lo storico, dei totali vuoti o a zero farebbero credere che i dati siano persi.
- **Se non c'è nessun allenamento svolto, al posto delle righe dei tipi compare "Nessun allenamento svolto"; "Allenamenti saltati: N" resta come ora.** Motivo: una sezione senza righe sembra un errore.
- **I km di un tipo sommano solo le distanze scritte; se nessun allenamento svolto di quel tipo ha una distanza, la riga non mostra i km, mai "0 km".** Motivo: "0 km" direbbe una cosa falsa, cioè che la distanza era zero.
- **Il requisito "Arrotondamento dei km" si rinomina "Km totali con la virgola".** Motivo: un titolo che dice "arrotondamento" per una regola che non arrotonda inganna chi legge.

## What Changes

- Le statistiche compaiono sotto lo storico, nella stessa pagina, e si aggiornano da sole dopo ogni allenamento salvato.
- I km totali si scrivono con la virgola e con al massimo due decimali, senza arrotondare né aggiungere zeri. Il requisito "Arrotondamento dei km", la cui frase "al massimo un decimale, arrotondando dopo aver sommato" diventa falsa, si rinomina "Km totali con la virgola" e cambia.
- "Totali per tipo" cambia: i km sommano solo le distanze scritte e, senza nessuna distanza, la riga non mostra i km.
- Le righe dei tipi seguono l'ordine alfabetico. "Totali per tipo" non dice l'ordine: l'ordine è un requisito nuovo.
- Requisiti nuovi per la posizione, per l'aggiornamento, per il tracker senza allenamenti svolti e per la lettura non riuscita, uno per comportamento.
- L'API espone i dati che servono alle statistiche (dettagli nel design).

Restano fuori:

- correggere o cancellare un allenamento;
- filtri per periodo o per tipo;
- grafici;
- un messaggio durante il caricamento.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `statistiche`:
  - rinominato "Arrotondamento dei km" in "Km totali con la virgola" e modificato (virgola, al massimo due decimali, nessun arrotondamento);
  - modificato "Totali per tipo" (km: solo le distanze scritte, mai "0 km"; scenario "Corse senza distanza");
  - aggiunti "Ordine dei tipi", "Statistiche sotto lo storico", "Statistiche aggiornate dopo una registrazione", "Nessun allenamento svolto" e "Statistiche non disponibili".
  - "Allenamenti saltati nelle statistiche" non cambia: le sue frasi restano vere e complete.

`storico`, `allenamenti` e `accessibilita` valgono anche per le statistiche, ma non cambiano. La scrittura delle distanze dello storico ("Distanza scritta all'italiana") resta com'è: lì non si somma, quindi vale il numero salvato.

## Impact

- `api/src/app.ts`: nuova rotta in sola lettura per le statistiche, in catena con le altre.
- `web/src/`: componente delle statistiche, funzione pura per scrivere i km totali, `App.tsx` che lo monta sotto lo storico e lo aggiorna dopo ogni 201.
- Test: `api/test/statistiche.test.ts` e `web/test/statistiche.test.tsx`; `api/test/stato.test.ts` aggiornato con la nuova rotta in `/api/doc`.
- Nessuna nuova dipendenza, nessun cambio alla tabella `allenamenti`.
