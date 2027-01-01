# Proposal

## Why

La specifica di "Formato della distanza" dice che una distanza scritta male è rifiutata, "mai corretta né arrotondata". Il codice però salva una distanza di venti cifre arrotondata (12345678901234567890 diventa 12345678901234567000), e da 22 cifre lo storico la scrive come "1e+21 km". Finora era un drift tenuto per la decisione B6, "nessun massimo per la distanza", riga in `openspec/lacune.md`. L'autore ha rivisto B6 (decisione E16): la distanza di un allenamento ha un massimo. Questa change scrive la regola e chiude il drift.

## What Changes

Regole decise dall'autore, ognuna con il suo perché:

- **Una distanza ha al massimo quattro cifre intere, prima della virgola o del punto.** Il valore più grande che si salva è 9999 km, con i decimali che la specifica già ammette (quindi 9999,99 km). Una distanza con cinque o più cifre intere è rifiutata, non corretta né arrotondata. Perché: un massimo ragionevole chiude il drift delle venti cifre, perché ogni distanza ammessa si salva esatta e si scrive bene nello storico, e protegge le statistiche, dove una distanza assurda falserebbe i totali per tipo e il progresso degli obiettivi in km; quattro cifre intere bastano per qualunque allenamento vero, anche una lunga uscita in bici di più giorni.
- **Il rifiuto segue le altre regole del dato:** l'allenamento non viene salvato e il messaggio di errore indica il campo distanza, sia quando registro sia quando correggo. L'interfaccia mostra lo stesso errore dell'API, sotto il campo distanza. Perché: una regola sul dato vale per ogni via da cui il dato arriva, come la durata da 1 a 600 minuti.
- **Contano le cifre intere scritte, anche gli zeri iniziali:** "0000012" ha sette cifre intere ed è rifiutata, anche se vale 12. Perché: "Formato della distanza" è una regola sulla scrittura, non sul valore, e il massimo ne segue la logica; contare il valore vorrebbe dire correggere la scrittura prima di controllarla. Basta la frase del requisito, senza uno scenario in più.
- **Obiettivi: nessun cambio.** I km di un obiettivo restano senza massimo e questa change non tocca `obiettivi`. Perché: la decisione E16 riguarda la distanza di un allenamento; per gli obiettivi la specifica dice "Non c'è un massimo", una regola che nessuno ha rivisto. Poiché anche i km di un obiettivo di venti cifre si salverebbero arrotondati, è stata aggiunta una riga sotto `obiettivi` in `openspec/lacune.md`: è da decidere se i km degli obiettivi hanno un massimo, e lo chiede l'autore.
- **Allenamenti già salvati oltre il massimo: nessuna migrazione e nessuna regola nuova.** Lo storico li mostra come sono; una correzione di quella riga segue le regole della correzione, quindi è rifiutata finché la distanza non rientra nel massimo. Perché: la decisione dice che cosa si può salvare da adesso; cambiare o cancellare righe già salvate sarebbe correggere un dato, che la specifica non vuole, e i dati restano sul computer di chi li ha scritti.
- **Interfaccia: nessuno scenario web nuovo.** Basta la prova del task 2.2. Perché: che l'errore compaia sotto il campo è già una regola di `accessibilita`, con i suoi test; una regola sta in un posto solo.
- **Due scenari nuovi, ognuno con il suo test:** una distanza oltre il massimo rifiutata, e il massimo ammesso. Perché: un bordo senza scenario è il punto da cui il codice può tornare ad andare per conto suo senza che un test se ne accorga.

Come si scrive nella specifica (scelta dell'agente, non una regola di comportamento):

- Il massimo sta in un requisito nuovo, "Massimo della distanza", con i due scenari: un comportamento per requisito, la regola in un posto solo.
- "Formato della distanza" è modificato in una frase sola: dice "una o più cifre", e con il massimo diventa falso per cinque cifre o più. La frase rimanda al requisito nuovo invece di ripetere il numero. Scenari e resto del testo restano identici.
- "Valori ammessi" non cambia: elenca alcuni rifiuti (data, durata, distanza non maggiore di zero) e non il formato, quindi non diventa falso. "Le regole valgono anche per la correzione" copre già la correzione ("negli stessi casi e con gli stessi messaggi"): nessun delta su `gestione-allenamenti`. Che l'errore compaia sotto il campo lo dice già `accessibilita`.
- Il drift è chiuso: la stessa change toglie da `openspec/lacune.md` la riga su "Formato della distanza" nei drift tenuti per una decisione (e, se la sezione resta vuota, il suo titolo).

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `allenamenti`: nuovo requisito "Massimo della distanza" (2 scenari); "Formato della distanza" modificato in una frase (8 scenari identici a oggi).

## Impact

- Specifiche: `allenamenti` passa da 10 a 11 requisiti e da 41 a 43 scenari. Le altre non cambiano.
- Codice: `api/src/app.ts`, la validazione della distanza degli allenamenti (POST e PUT). La costante `FORMATO_DISTANZA` è condivisa con i km degli obiettivi e non va cambiata per gli obiettivi. `web/src/` non dovrebbe cambiare: mostra già gli errori dell'API sotto il campo (da confermare in apply).
- Test: due test nuovi in `api/test/allenamenti.test.ts`, con i titoli degli scenari.
- `openspec/lacune.md`: tolta la riga del drift; aggiunta sotto `obiettivi` la riga sul massimo dei km degli obiettivi (già scritta in revisione, su richiesta dell'autore).
- Dipendenze, database, schema, migrazioni, rotte: nessuna.
