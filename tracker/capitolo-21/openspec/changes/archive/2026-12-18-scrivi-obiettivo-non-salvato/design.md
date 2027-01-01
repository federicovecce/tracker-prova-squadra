## Context

Il modulo degli obiettivi (`web/src/Obiettivi.tsx`, stato in `web/src/obiettivi.ts`) mostra già, in un `<p role="status">`, "Obiettivo non salvato" per l'esito `non-salvato`, conserva i valori e disegna gli errori dei campi sotto i campi (`errori`, vuoto in caso di guasto). Il modulo degli allenamenti fa lo stesso con "Salvataggio non riuscito". La specifica `obiettivi` non lo diceva. Motivazioni e decisioni: vedi `proposal.md`.

## Goals / Non-Goals

**Goals:**
- Portare nella specifica ciò che il modulo fa già, con due scenari verificabili.
- Dare a ogni scenario un test che ne porta il titolo.

**Non-Goals:**
- Descrivere quando sparisce il messaggio e "Obiettivo salvato": sono regole nuove, fuori da questa change (vedi `proposal.md`, "Fuori da questa change").
- Cambiare codice di produzione (`web/src/`, `api/src/`).
- Toccare il design della change archiviata `obiettivi-mensili`.
- Modificare "Valori di un obiettivo": la sua frase, "il messaggio di errore MUST indicare il campo sbagliato", resta vera.

## Decisions

1. **Requisito ADDED, non MODIFIED.** Nessuna frase di un requisito esistente diventa falsa o incompleta: "Valori di un obiettivo" dice cosa è rifiutato e che l'errore indica il campo; il nuovo requisito dice cosa mostra il modulo quando il salvataggio non riesce. Un comportamento per requisito, e la regola dei valori rifiutati resta in un posto solo.
2. **Il requisito copre rifiuto e guasto insieme**, come quello degli allenamenti ("per qualunque motivo"), con uno scenario per ciascun caso. Motivo: vedi decisione 1 della proposta.
3. **Valori degli scenari presi dai test che ci sono.** Il rifiuto usa palestra, km, 0 (due campi sbagliati, misura e quantità) come l'attuale test del rifiuto; il guasto usa corsa 50 km come l'attuale test del guasto. Così i test si rinominano e non si riscrivono.
4. **Nessuna modifica al codice.** Il test del rifiuto non controlla oggi che compaia "Obiettivo non salvato": il codice lo mostra (`Obiettivi.tsx`, esito `non-salvato`), quindi si aggiunge solo l'asserzione.

## Risks / Trade-offs

- Il testo esatto "Obiettivo non salvato" nella specifica lega la specifica a quel testo; è voluto: la specifica `obiettivi` scrive già i suoi messaggi col testo esatto ("Obiettivi non disponibili") e un test lo controlla parola per parola (decisione 4 della proposta).
- Se in futuro specifica e codice divergessero di nuovo, ha ragione la specifica e i test lo mostrano, perché portano il titolo degli scenari.
