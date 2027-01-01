# Proposal

## Why

La specifica `allenamenti` ha 21 requisiti e 57 scenari e mescola quattro cose: le regole sui valori di un allenamento, il modulo di registrazione, la correzione e la cancellazione. Si scompone perché è una scelta dell'autore del progetto: vuole vedere il costo vero di una change di scomposizione invece di quello stimato. Una sessione explore l'aveva sconsigliata (il confine non è netto, il guadagno è un file più corto); la scelta è presa e non si rimette in discussione.

## What Changes

Regole decise dall'autore, ognuna con il suo perché:

- **Nessun comportamento cambia.** Ogni requisito spostato tiene titolo, frase e scenari identici, parola per parola. Perché: lo spostamento si deve poter controllare confrontando il testo; se cambia anche una parola, non si capisce più che cosa è spostato e che cosa è modificato.
- **Nessun codice in `api/src/` e `web/src/` cambia.** Cambiano solo i file di test: i test degli scenari spostati vanno in `<capability>.test.ts` e `<capability>.test.tsx`, come chiede CLAUDE.md, con lo stesso nome e lo stesso contenuto. Perché: i test che passano prima e dopo sono la prova che il comportamento è rimasto lo stesso.
- **Prima e dopo si contano requisiti, scenari e test, per capability e per file.** Perché: è il primo controllo che nessuno scenario e nessun test si è perso per strada. Il conto è nel design.
- **Il confine lo decide l'agente, con il perché qui sotto**, scegliendo quello che lascia meno rimandi fra capability. Perché: ogni rimando fra capability è una regola che si legge in due file, e chi cambia uno dei due deve ricordarsi dell'altro; è la regola "ogni regola in un posto solo" applicata al confine. Un rimando in un senso solo pesa meno di uno in due sensi: chi cambia le regole sul dato non deve guardare l'interfaccia.
- **Nella capability nuova i requisiti stanno nello stesso ordine in cui sono oggi in `allenamenti`.** Perché: chi conosce il file vecchio ritrova i requisiti nello stesso ordine, e il confronto del testo si può fare anche in sequenza.
- **Il nome della capability nuova è `gestione-allenamenti`**, confermato dall'autore.

Il confine scelto: 11 requisiti (18 scenari) escono da `allenamenti` e vanno nella capability nuova `gestione-allenamenti`; 10 requisiti (39 scenari) restano in `allenamenti`.

- Restano in `allenamenti`, le **regole sul dato**: Registrare un allenamento svolto, Tipi di allenamento, Valori ammessi, Data di oggi, Registrare un allenamento saltato, Formato della distanza, Campi vuoti, Data valida, Nota, Allenamenti con la stessa data e lo stesso tipo.
- Vanno in `gestione-allenamenti`, **che cosa si fa con gli allenamenti dall'interfaccia**: il modulo di registrazione (Modulo vuoto all'apertura, Un invio alla volta, Conferma della registrazione, Salvataggio non riuscito), la correzione (Modulo di correzione con i valori salvati, La correzione sostituisce i valori, Conferma della correzione, Le regole valgono anche per la correzione) e la cancellazione (Conferma prima di cancellare, Cancellazione definitiva, Cancellazione non riuscita).

### Perché questo confine e non i quattro gruppi dell'explore

Ho contato i rimandi che attraversano il confine per due ipotesi.

- **Quattro capability** (dato, modulo di registrazione, correzione, cancellazione): il modulo è lo stesso per registrare e per correggere, quindi i gruppi si rimandano in due sensi: il modulo vuoto "senza premere Correggi" rimanda alla correzione; la correzione usa "Annulla", il ritorno al modulo vuoto e "pronto per una registrazione" del modulo; "Salvataggio non riuscito" vale per qualunque salvataggio, anche una correzione; "Le regole valgono anche per la correzione" rimanda al dato. Almeno quattro rimandi, in due direzioni.
- **Due capability, dato e interfaccia** (scelta): le regole sul dato non rimandano a niente, nessuno dei loro requisiti nomina il modulo, la correzione o la cancellazione. Il modulo, la correzione e la cancellazione restano insieme, quindi i rimandi fra loro sono interni. Fuori dal confine passano due rimandi, tutti in un senso solo (da `gestione-allenamenti` a `allenamenti`).

Una terza capability per la cancellazione non aggiungerebbe rimandi nella specifica, ma farebbe un file di test in più per tre requisiti, e un test web (quello sulla cancellazione dell'allenamento in correzione) toccherebbe due capability. Non la propongo.

### Rimandi che restano fra capability

1. `gestione-allenamenti` → `allenamenti`: il requisito "Le regole valgono anche per la correzione" dice che una correzione si rifiuta negli stessi casi e con gli stessi messaggi di una registrazione; i casi e i messaggi sono in `allenamenti`.
2. `gestione-allenamenti` → `allenamenti`: lo scenario "Salvataggio non riuscito per un rifiuto" usa una durata di 0 minuti, rifiutata per una regola che sta in `allenamenti` ("Valori ammessi").
3. `storico` → `gestione-allenamenti`: il requisito "Pulsanti Correggi e Cancella in ogni riga" dice "Che cosa fanno è descritto in `allenamenti`". Dopo lo spostamento la frase è falsa, quindi il requisito è modificato: cambia solo il nome della capability.

Nessun rimando va da `allenamenti` a `gestione-allenamenti`.

### Lo scopo (Purpose) di `allenamenti` diventa falso

Il Purpose attuale è: "Registrare, correggere e cancellare gli allenamenti svolti e quelli saltati, con i dati che servono allo storico e alle statistiche." Dopo lo spostamento `allenamenti` non descrive più né la correzione né la cancellazione. Un delta non può cambiarlo: lo cambia una persona dopo l'archiviazione. Una proposta di testo, da rivedere: "Registrare gli allenamenti svolti e quelli saltati, con le regole sui loro valori e i dati che servono allo storico e alle statistiche."

Lo scopo di `gestione-allenamenti` è nel delta (sezione `Purpose`) e viene copiato all'archiviazione.

## Capabilities

### New Capabilities
- `gestione-allenamenti`: il modulo di registrazione (vuoto all'apertura, un invio alla volta, conferma, salvataggio non riuscito), la correzione di un allenamento e la cancellazione con conferma. Riceve 11 requisiti e 18 scenari da `allenamenti`, senza cambiare una parola.

### Modified Capabilities
- `allenamenti`: gli 11 requisiti spostati sono rimossi (REMOVED, con motivo e migrazione). Restano 10 requisiti e 39 scenari, identici a oggi.
- `storico`: il requisito "Pulsanti Correggi e Cancella in ogni riga" rimanda a `gestione-allenamenti` invece che a `allenamenti`. Il comportamento non cambia.

## Impact

- Specifiche: `allenamenti` (rimozioni), `gestione-allenamenti` (nuova), `storico` (una frase). Totali invariati: 64 requisiti, 145 scenari.
- Codice: nessuno in `api/src/` e `web/src/`.
- Test: `api/test/allenamenti.test.ts` perde i 9 test di correzione e cancellazione, che vanno in `api/test/gestione-allenamenti.test.ts`; `web/test/allenamenti.test.tsx` diventa `web/test/gestione-allenamenti.test.tsx` per intero (tutti i suoi 18 test provano il modulo, la correzione o la cancellazione). Totale invariato: 198 test.
- **I file di test passano da 13 a 14**: nasce `api/test/gestione-allenamenti.test.ts`, come chiede CLAUDE.md (`<capability>.test.ts`). I totali che non cambiano sono requisiti, scenari e test; i file no (confermato dall'autore).
- Dipendenze, database, rotte: nessuna.

## Fuori da questa change

Comportamenti che i test provano e la specifica non descrive. Non li tocco e nessuno scenario è aggiunto: l'autore li riprende in una change a parte.
- la correzione di un allenamento che non esiste risponde 404 (API);
- una correzione non riuscita resta nel modo correzione, con i valori scritti (web);
- "Correggi" su un'altra riga sostituisce i valori senza chiedere (web);
- cancellare l'allenamento in correzione svuota il modulo, cancellarne un altro lo lascia com'è (web).
