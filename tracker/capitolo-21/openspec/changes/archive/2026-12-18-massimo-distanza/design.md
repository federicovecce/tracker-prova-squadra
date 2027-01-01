# Design

## Context

Vedi `proposal.md` per il perché. Oggi `api/src/app.ts` valida la distanza di un allenamento in questo ordine: allenamento saltato, tipo che la ammette, formato (`FORMATO_DISTANZA = /^\d+([.,]\d{1,2})?$/`), valore maggiore di zero, con al massimo un errore per campo. La stessa costante valida i km degli obiettivi (`quantita`). Nessun limite sulle cifre: `Number("12345678901234567890")` perde precisione e lo storico scrive il numero con `String()`, da cui "1e+21".

La correzione (`PUT`) usa lo stesso schema della registrazione, quindi una regola nello schema vale per entrambe. La web mostra gli errori dell'API sotto il campo (`testoErrore("distanza")` in `web/src/Modulo.tsx`).

## Goals / Non-Goals

**Goals:**
- Rifiutare cinque o più cifre intere scritte nella distanza di un allenamento, per POST e PUT, con errore sul campo `distanza`.
- Lasciare invariato tutto quello che oggi è ammesso fino a 9999,99.

**Non-Goals:**
- Non cambiare i km degli obiettivi: la decisione E16 riguarda gli allenamenti e per gli obiettivi la specifica dice "Non c'è un massimo", regola non rivista. La lacuna è in `openspec/lacune.md`, sotto `obiettivi`.
- Non cambiare i dati già salvati né aggiungere migrazioni: cambiare o cancellare righe salvate sarebbe correggere un dato, che la specifica non vuole.
- Non toccare `web/src/` se non serve.

## Decisions

1. **Un controllo separato, dopo il formato.** In `app.ts`, nel ramo della distanza degli allenamenti, dopo `FORMATO_DISTANZA` e prima del controllo "maggiore di zero", un controllo sulla parte intera scritta (per esempio `/^\d{5,}/`). Alternativa scartata: mettere `\d{1,4}` dentro `FORMATO_DISTANZA`, che cambierebbe anche i km degli obiettivi, che la specifica `obiettivi` dice senza massimo.
   Il controllo conta le cifre intere scritte, quindi anche gli zeri iniziali: "0000012" è rifiutata. Motivo: "Formato della distanza" è una regola sulla scrittura, non sul valore; contare il valore vorrebbe dire correggere la scrittura prima di controllarla.
2. **Ordine dei controlli.** Tipo, formato, massimo, maggiore di zero: resta l'ordine "tipo, formato, valore", e il massimo è un controllo di valore. Un solo errore per campo, come oggi. Un allenamento saltato, o di un tipo che non ammette la distanza, è rifiutato per quel motivo, prima.
3. **Messaggio.** La specifica dice solo "indica il campo distanza"; propongo "La distanza non può avere più di quattro cifre intere (massimo 9999,99 km)". Il test controlla il campo, non il testo.
4. **Test.** Due test in `api/test/allenamenti.test.ts`, con titolo `Scenario: Distanza oltre il massimo` e `Scenario: Distanza al massimo`, accanto agli altri di "Formato della distanza". Quello sul massimo controlla anche che il valore salvato sia 9999.99. La correzione è già coperta dal requisito "Le regole valgono anche per la correzione"; in apply la si prova con un `PUT` e si riporta l'esito, senza scenario nuovo.
5. **Web.** Nessuna modifica prevista e nessuno scenario web nuovo; in apply si verifica che l'errore compaia sotto il campo distanza. Motivo: che l'errore compaia sotto il campo è già una regola di `accessibilita`, con i suoi test; una regola sta in un posto solo.
6. **Dati già salvati.** Lo storico mostra com'è un allenamento già salvato oltre il massimo; "Correggi" lo riapre e la correzione, che segue le regole della registrazione, è rifiutata finché la distanza non rientra nel massimo. Nessun codice in più: segue dallo schema condiviso da POST e PUT.
7. **Nome.** Costante nuova in italiano accanto a `FORMATO_DISTANZA`, per esempio `PIU_DI_QUATTRO_CIFRE_INTERE`.

## Risks / Trade-offs

- [Gli obiettivi restano senza massimo, mentre i km degli allenamenti ne hanno uno: un obiettivo da 20000 km non si raggiunge mai, e uno di venti cifre si salva arrotondato] → deciso: non si cambia; la riga in `openspec/lacune.md` lo segnala a chi lavora sugli obiettivi.
- [Zeri iniziali: "00012" è rifiutata] → deciso: contano le cifre scritte; il delta dice "cifre intere scritte".
- [Allenamenti già salvati oltre il massimo restano nel database e nello storico, e non si possono correggere senza rientrare nel massimo] → deciso: nessuna migrazione, i dati restano com'erano.
- [Lo scenario del massimo usa 600 minuti per la bici solo per avere un valore realistico] → lo scenario non dipende da altro.
