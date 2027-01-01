# Design

## Context

Lo storico legge l'elenco completo con `GET /api/allenamenti` (`leggiStorico` in `web/src/storico.ts`) e lo disegna `Storico.tsx`; le statistiche hanno una lettura propria (`Statistiche.tsx`). Le date sono stringhe `AAAA-MM-GG`. Motivazioni: vedi proposal.md - Why.

## Goals / Non-Goals

**Goals:**
- Restringere l'elenco con tipo, periodo e stato, sommati.
- Lasciare invariate le statistiche e l'API.

**Non-Goals:**
- Statistiche filtrate (da decidere a parte, come da proposta).
- Salvare i filtri tra un caricamento e l'altro.

## Decisions

1. **Filtri applicati in pagina, sull'elenco già letto.** L'API continua a restituire tutto; il filtro è una funzione pura in `web/src/storico.ts` che riceve l'elenco e i filtri. Motivo: nessuna modifica all'API, nessuna nuova richiesta a ogni cambio di filtro, e le statistiche (che hanno una lettura propria) restano sui totali per costruzione. Alternativa scartata: parametri di query su `GET /api/allenamenti`, che aggiungerebbe un contratto API e rischierebbe di filtrare anche le statistiche se condividessero la lettura.
2. **Stato dei filtri solo in memoria del componente** (stato React, non `localStorage`, non indirizzo della pagina). Motivo: la proposta vuole i filtri spenti a ogni ricaricamento, senza stato nascosto.
3. **Confronto delle date come stringhe `AAAA-MM-GG`.** Il formato ISO si ordina come le date, quindi `inizio <= data <= fine` è corretto con estremi inclusi, senza `Date` (come già fa `scriviData`).
4. **Il messaggio vuoto dipende dall'elenco letto, non da quello filtrato.** Elenco letto vuoto: "Nessun allenamento registrato"; elenco letto non vuoto e filtrato vuoto: "Nessun allenamento con questi filtri". Motivo: è la distinzione voluta dalla proposta.
5. **Il requisito "Ordine dello storico" è modificato, non duplicato.** La regola sull'ordine resta in un posto solo; i filtri ne cambiano solo l'insieme di partenza.
6. **I filtri sopravvivono a registrazione, correzione e cancellazione.** Lo stato dei filtri sta in `App.tsx`, fuori da modulo ed elenco, e il salvataggio rilegge l'elenco senza toccarlo; il filtro si riapplica al nuovo elenco. Un allenamento appena registrato che non rispetta i filtri non compare: la conferma "Allenamento registrato" dice già che è salvato.
7. **Inizio dopo la fine non è un errore.** Nessuna validazione: `inizio <= data <= fine` non è mai vero, l'elenco filtrato è vuoto e compare "Nessun allenamento con questi filtri" (decisione 4).
8. **Nessun pulsante "azzera filtri".** Ogni filtro si spegne da solo riportandolo al valore "tutti" o vuoto.
9. **Filtri e "Storico non disponibile".** Se la lettura non riesce, i filtri restano visibili sopra il messaggio; non c'è elenco su cui applicarli, quindi non cambia nulla finché la lettura non riesce di nuovo.
10. **Etichette dei filtri.** Ogni filtro (tipo, inizio, fine, stato) ha un'etichetta visibile collegata al campo, come nel modulo, così il suo nome per le tecnologie assistive coincide con l'etichetta (`accessibilita`, "Etichette dei campi").

## Risks / Trade-offs

- [Con molti allenamenti si filtra in pagina un elenco che arriva intero] → per un tracker personale il volume è piccolo; se crescesse, si passerebbe ai parametri di query con una nuova change.
