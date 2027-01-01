# Proposal

## Why

Quando un obiettivo non viene salvato, il modulo degli obiettivi mostra "Obiettivo non salvato", conserva i valori scritti e, se il motivo è un campo sbagliato, mostra il messaggio di errore sotto quel campo. La specifica `obiettivi` descrive solo il messaggio sotto il campo, e il design della change `obiettivi-mensili` prevedeva solo quello. Il codice ha fatto un'altra scelta e, per decisione di chi ha chiesto la change, ha ragione il codice: la specifica va allineata, il codice non cambia.

## What Changes

- Nuovo requisito in `obiettivi`: quando un obiettivo non viene salvato, per qualunque motivo, il modulo SHALL mostrare "Obiettivo non salvato" e conservare i valori scritti; se il motivo è un campo sbagliato, SHALL mostrare anche il messaggio sotto quel campo.
- Due scenari: uno per il rifiuto (messaggio generale, messaggi sotto i campi, valori conservati) e uno per il guasto (messaggio generale, nessun messaggio sotto i campi, valori conservati).
- Nessun requisito esistente cambia: "Valori di un obiettivo" resta vero (il messaggio indica il campo sbagliato) e il nuovo requisito non ripete la regola; aggiunge solo ciò che il modulo mostra in più.
- Nessun codice di produzione cambia. Il design della change archiviata `obiettivi-mensili` non si tocca.
- Test: ogni scenario nuovo ha un test con il suo titolo; si rinominano i due test già presenti in `web/test/obiettivi.test.tsx` (vedi `tasks.md`).

## Capabilities

### New Capabilities
Nessuna.

### Modified Capabilities
- `obiettivi`: aggiunto il requisito "Salvataggio di un obiettivo non riuscito" (ADDED, nessun requisito esistente modificato).

## Impact

- `openspec/specs/obiettivi/spec.md`, aggiornata dall'archiviazione tramite il delta di questa change.
- `web/test/obiettivi.test.tsx`: due test rinominati con il titolo degli scenari, più qualche asserzione in più. Nessun file in `web/src/` o `api/src/`.

## Decisioni

Date da chi ha chiesto la change.

1. **Il modulo mostra "Obiettivo non salvato" in ogni caso di mancato salvataggio e conserva i valori; con un campo sbagliato mostra anche il messaggio sotto il campo.** Motivo: è ciò che fa già il modulo degli allenamenti con "Salvataggio non riuscito"; due moduli dello stesso programma che rispondono in modo diverso allo stesso errore confondono, e con il solo messaggio sotto il campo un guasto del tracker, che non ha un campo, non avrebbe nessun messaggio.
2. **Il design di `obiettivi-mensili`, già archiviata, non si tocca.** Motivo: l'archivio è la storia delle decisioni; la decisione nuova sta in questa change.
3. **Nessun codice di produzione cambia; se manca un test col titolo di uno scenario nuovo, si aggiunge o si rinomina un test che c'è.** Motivo: il comportamento c'è già e ha ragione il codice; manca solo che specifica e test lo dicano.

4. **Il testo esatto "Obiettivo non salvato" sta nella specifica.** Motivo: la specifica `obiettivi` scrive già i suoi messaggi con il testo esatto, come "Obiettivi non disponibili", e un test lo può controllare parola per parola.

## Fuori da questa change

Due comportamenti del modulo che la specifica `obiettivi` non descrive e che questa change non aggiunge. Vanno scritti tra le lacune note del tracker, a parte; quando serviranno, passeranno da una change propria.

- **Quando sparisce il messaggio.** Motivo: non lo dice neanche la specifica degli allenamenti; è una regola nuova, non l'allineamento di una regola che esiste già.
- **"Obiettivo salvato" dopo un salvataggio riuscito.** Il modulo lo mostra e c'è un test, ma la specifica non lo richiede. Motivo: come sopra, è una regola nuova e non rientra in questa richiesta.
