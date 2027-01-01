## Context

Il codice diverge dalla specifica in due punti (vedi proposta). Osservato nel codice:

- `api/src/app.ts`, `erroreData`: controlla l'esistenza con `new Date(Date.UTC(anno, mese - 1, giorno))` e confronta anno, mese e giorno riletti. `Date.UTC` con un anno da 0 a 99 usa 1900+anno, quindi `0099-01-01` torna come 1999 e il confronto fallisce.
- `web/src/modulo.ts` e `web/src/App.tsx`: durante l'invio il modulo è `{ invioInCorso: true, ... }`. "Annulla" fa `setModulo(statoIniziale)`, "Correggi" fa `setModulo(statoCorrezione(a))` e `statoDopoCancellazione` restituisce `statoIniziale`: tutti con `invioInCorso: false`. Il guard `if (modulo.invioInCorso) return` in `invia` si apre di nuovo.

## Decisions

1. **Data: un calendario con l'anno scritto per esteso.** Si controlla l'esistenza senza `Date.UTC` sugli anni da 0 a 99, ad esempio costruendo la data e fissando l'anno con `setUTCFullYear(anno, mese - 1, giorno)`, che non reinterpreta gli anni piccoli. Si tiene `anno >= 1`: l'anno 0000 resta rifiutato come data che non esiste, e ha lo scenario "Anno zero" (motivo nella proposta). Il messaggio resta "La data non esiste nel calendario". Nessun limite superiore: le date future le rifiuta già "Valori ammessi". Alternativa scartata: un conteggio dei giorni per mese scritto a mano, più codice per la stessa regola.
2. **Invio in corso fuori dal modulo.** `invioInCorso` smette di vivere dentro lo stato che "Annulla", "Correggi" e la cancellazione sostituiscono: diventa uno stato proprio di `App`, che si accende all'invio e si spegne solo alla risposta. `Modulo` riceve il flag e continua a disabilitare il pulsante; `invia` lo legge da lì. `StatoModulo` e `statoIniziale` perdono il campo, o ne restano come sono se si preferisce un cambio più piccolo, purché le tre azioni non lo tocchino. Motivo: la regola "disabilitato finché l'invio non ha risposta" non deve dipendere da quale altro stato del modulo viene scritto nel frattempo.
3. **Nessun cambio a che cosa mostra il modulo.** Le tre azioni cambiano i valori del modulo come oggi; cambia solo il pulsante. Che cosa deve mostrare il modulo quando poi arriva la risposta, e che valori restano scritti durante l'invio, è una lacuna nota (proposta): la specifica non lo dice, quindi sarebbe una regola nuova e per questo non si decide qui.
4. **Tre scenari per tre azioni, ciascuno eseguibile.** I test partono da stati diversi, perché "Annulla" e la cancellazione dell'allenamento in correzione esistono solo in correzione: "Correggi" parte da una registrazione in attesa; "Annulla" e la cancellazione partono da una correzione salvata e in attesa. In tutti e tre si conta con `apiSimulata` che dopo il clic non parta una seconda richiesta. Motivo: un comportamento per scenario, e uno scenario con un GIVEN impossibile non diventa un test che prova qualcosa.

## Risks / Trade-offs

- Se la risposta arriva dopo un "Correggi", oggi `setModulo(esito.modulo)` sostituisce il modulo (lacuna nota della proposta). Con la decisione 2 il pulsante si riabilita correttamente alla risposta, ma i valori mostrati dipendono ancora da quel comportamento.
- `Modulo.tsx` è usato anche dai test che passano `invioInCorso` dentro lo stato (es. "Doppio clic"): vanno aggiornati con il nuovo modo di passare il flag.
