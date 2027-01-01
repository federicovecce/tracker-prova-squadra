## Why

Oggi il tracker sa solo registrare: gli allenamenti finiscono nel database, ma chi li registra non li rivede. La specifica `storico` descrive già ordine, contenuto delle righe, allenamenti saltati e storico vuoto, ma il tracker non la realizza.

La specifica però tace su tre scelte che chi scrive il codice deve fare per forza, e che qui sono prese in anticipo:

- **Come si scrive la data.** Si scrive "2 novembre 2026", con il mese in lettere. Motivo: "02/11/2026" si legge in due modi (2 novembre o 11 febbraio); la forma con il mese in lettere ne ha uno solo. Gli scenari di `storico` usano già questa forma, ma nessun requisito la impone.
- **Come si scrive la distanza.** Con la virgola e con i decimali con cui è stata salvata: "7,5 km", "7,25 km", "32 km". Motivo: è la scrittura italiana, e il tracker accetta al massimo due decimali (requisito "Formato della distanza" di `allenamenti`), quindi non serve arrotondare e ciò che si vede coincide con ciò che si è scritto. Gli arrotondamenti restano solo nelle statistiche, dove le distanze si sommano.
- **Dove sta lo storico.** Nella stessa pagina del modulo, sotto, e si aggiorna da solo dopo ogni allenamento registrato. Motivo: chi registra vuole vedere subito la riga nuova, senza cambiare pagina né ricaricare.

## What Changes

- Lo storico compare sotto il modulo, nella stessa pagina, con tutti gli allenamenti nell'ordine già descritto da `storico`.
- Una nuova rotta dell'API restituisce gli allenamenti registrati, già ordinati.
- Dopo ogni allenamento salvato lo storico si aggiorna da solo.
- Se la lettura dello storico non riesce, al posto dell'elenco compare "Storico non disponibile" (un elenco vuoto farebbe credere che i dati siano persi).
- Cinque regole nuove nella specifica `storico`: scrittura della data, scrittura della distanza, posizione e aggiornamento dello storico, storico non disponibile.

Restano fuori:

- le statistiche;
- correggere o cancellare un allenamento;
- filtri, ricerca e paginazione dello storico;
- un messaggio durante il caricamento.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `storico`: si aggiungono i requisiti "Data scritta con il mese in lettere", "Distanza scritta all'italiana", "Storico sotto il modulo", "Storico aggiornato dopo una registrazione" e "Storico non disponibile". Nessun requisito esistente cambia: le loro frasi restano vere e complete. "Contenuto di una riga" dice quali dati compaiono, i nuovi dicono come si scrivono.

`allenamenti`, `accessibilita` e `dati-personali` valgono anche per lo storico, ma non cambiano.

## Impact

- `api/src/app.ts`: nuova rotta `GET /api/allenamenti`, in catena con le altre.
- `web/src/`: componente dello storico, funzioni pure per scrivere data e distanza, `App.tsx` che lo monta sotto il modulo e lo aggiorna dopo ogni 201.
- Test: `api/test/storico.test.ts` e `web/test/storico.test.tsx`; `api/test/stato.test.ts` aggiornato con la nuova rotta in `/api/doc`.
- Nessuna nuova dipendenza, nessun cambio alla tabella `allenamenti`.
