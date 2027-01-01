## Why

La riga "Allenamenti saltati: N" è un numero di sempre, senza periodo. Da quando lo storico ha i filtri, la stessa informazione si trova meglio lì: con lo stato "solo saltati" e un periodo si vede quali allenamenti sono stati saltati, e quando. Il numero da solo non dice niente di utile, e tenerlo in due posti vuol dire due cose da tenere coerenti.

## What Changes

- Le statistiche non mostrano più "Allenamenti saltati: N", in nessun caso (con saltati, senza saltati, tracker vuoto).
- Il requisito "Allenamenti saltati nelle statistiche" è **rimosso** (sezione REMOVED, con Reason e Migration).
- La regola che deve restare, "gli allenamenti saltati sono esclusi dai totali per tipo", passa nel requisito "Totali per tipo" (MODIFIED), con gli scenari che la provano senza il conteggio.
- "Nessun allenamento svolto" (MODIFIED) non promette più di continuare a mostrare il conteggio.
- "Statistiche aggiornate senza ricaricare" (MODIFIED): lo scenario "Registrazione di un allenamento saltato" nominava il conteggio ed è riscritto sui totali.
- Non cambia: gli allenamenti saltati restano esclusi dai totali per tipo e restano nello storico com'erano (i requisiti di `storico` e `allenamenti` restano intatti).

Ricerca nelle specifiche: "Allenamenti saltati: N" compare solo in `statistiche`, in tre requisiti: quello rimosso, "Statistiche aggiornate senza ricaricare" e "Nessun allenamento svolto". `storico`, `allenamenti`, `obiettivi`, `accessibilita` e `dati-personali` non nominano il conteggio.

## Capabilities

### New Capabilities
Nessuna.

### Modified Capabilities
- `statistiche`: rimosso il conteggio dei saltati; l'esclusione dai totali passa in "Totali per tipo"; ritoccati "Nessun allenamento svolto" e "Statistiche aggiornate senza ricaricare".

## Impact

- `web/src/Statistiche.tsx` (la riga del conteggio) e `web/src/statistiche.ts` (il campo `saltati` letto dalla risposta).
- `api/src/app.ts`: `GET /api/statistiche` oggi risponde con `{ tipi, saltati }`; il campo `saltati` viene tolto (decisione 1).
- Test di `statistiche` in `api/test/` e `web/test/` che citano il conteggio.

## Decisioni

Risposte alle domande che erano aperte, date da chi ha rivisto e approvato la change.

1. **Campo `saltati` dell'API: va tolto.** `GET /api/statistiche` risponde solo con `{ tipi }`. Motivo: un campo che nessuno usa resta nel contratto e prima o poi qualcuno ci conta. Codice e test dell'API lo tolgono (task 2.1 e 3.1). La specifica non descrive l'API, quindi il delta non cambia.
2. **Tracker con soli saltati: basta "Nessun allenamento svolto", senza rimandi.** Motivo: il messaggio è già vero e completo; niente rimando allo storico.
3. **Testo della Migration: va bene così.** Chi usava il numero apre lo storico con lo stato "solo saltati" e, se serve, un periodo, e conta le righe.

La prova nel browser non la fa l'agente: la fa chi ha rivisto la change, dopo l'implementazione (task 5.1).
