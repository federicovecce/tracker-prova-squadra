# Proposal

## Why

La specifica `obiettivi`, nel requisito "Valori di un obiettivo", dice che la quantità in km segue il formato della distanza degli allenamenti e che "Non c'è un massimo". Il codice però salva un obiettivo di 12345678901234567890 km arrotondato, come 12345678901234567000. È lo stesso drift che la change `massimo-distanza` ha chiuso per la distanza degli allenamenti, che da allora ha al massimo quattro cifre intere; per gli obiettivi era rimasto una riga in `openspec/lacune.md`. L'autore ha deciso (decisione E23) che i km di un obiettivo hanno lo stesso massimo della distanza, con una change breve e il suo scenario.

## What Changes

Chi ha deciso che cosa:

- **Decisione dell'autore (E23):** i km di un obiettivo hanno lo stesso massimo della distanza; il suo motivo (chiudere lo stesso drift, con la stessa regola); la change è breve e ha il suo scenario.
- **Decisioni del revisore, nella revisione di questa change:** il rifiuto come le altre regole sulla quantità; il conteggio delle cifre scritte (zeri iniziali); nessuna migrazione sugli obiettivi già salvati; nessuno scenario del bordo ammesso; il testo del messaggio; la modifica del test esistente (task 1.3).

Le regole, ognuna con il suo perché:

- **La quantità in km di un obiettivo ha al massimo quattro cifre intere, prima della virgola o del punto, come la distanza** (autore). Il valore più grande che si salva è 9999 km, con i decimali che il formato già ammette (quindi 9999,99 km). Una quantità in km con cinque o più cifre intere è rifiutata, non corretta né arrotondata. Perché: chiude lo stesso drift, un obiettivo di venti cifre che si salvava arrotondato, con lo stesso massimo della distanza.
- **Uno scenario nuovo in `obiettivi`, con il suo test** (autore): una quantità in km oltre il massimo è rifiutata. Perché: un bordo senza scenario è il punto da cui il codice può tornare ad andare per conto suo senza che un test se ne accorga.
- **Il rifiuto segue le altre regole sulla quantità** (revisore): l'obiettivo non viene salvato e il messaggio di errore indica il campo quantità. L'interfaccia mostra lo stesso errore dell'API, sotto il campo quantità, come per le altre regole sui km. Perché: una regola sul dato vale per ogni via da cui il dato arriva, come per la distanza.
- **Contano le cifre intere scritte, zeri iniziali compresi** (revisore): "0000012" km è rifiutata. Perché: l'autore ha deciso lo stesso massimo della distanza, e il massimo della distanza conta le cifre scritte (change `massimo-distanza`); contare il valore sarebbe una seconda regola per lo stesso formato. Basta il rimando del requisito, senza uno scenario in più.
- **Obiettivi già salvati oltre il massimo: nessuna migrazione e nessuna regola nuova** (revisore). Restano nell'elenco come sono; un obiettivo nuovo con lo stesso tipo, mese e misura li sostituisce solo se la sua quantità è ammessa. Perché: come per gli allenamenti, la decisione dice che cosa si può salvare da adesso; cambiare o cancellare righe già salvate sarebbe correggere un dato, e i dati restano sul computer di chi li ha scritti.
- **Nessuno scenario del bordo ammesso** (revisore): il bordo ammesso sta già nel testo del requisito, e lo prova il test esistente sui valori (task 1.3). Perché: la decisione chiede una change breve con il suo scenario, quello oltre il massimo.
- **Messaggio** (revisore): "La quantità non può avere più di quattro cifre intere (massimo 9999,99 km)", non scritto nella specifica. Perché: ha la stessa forma del messaggio della distanza, e i messaggi della quantità non sono nella specifica; lo scenario chiede solo il campo.

Come si scrive nella specifica (scelta di scrittura dell'agente, non una decisione dell'autore né una regola di comportamento):

- Il massimo sta in un requisito nuovo, "Massimo dei km di un obiettivo", con lo scenario: un comportamento per requisito. Il requisito rimanda a "Massimo della distanza" di `allenamenti` per il numero di cifre, invece di ripeterlo. Perché: "Valori di un obiettivo" rimanda già al formato della distanza degli allenamenti, e una regola sta in un posto solo. Conseguenza: se il massimo della distanza cambia, il rimando fa cambiare anche quello degli obiettivi; l'autore ha deciso lo stesso valore, non il legame, quindi chi cambia uno dei due deve rivedere l'altro.
- "Valori di un obiettivo" è modificato in due punti, perché due frasi diventano false: "Non c'è un massimo" e "una o più cifre" nel formato. Il resto del requisito e i suoi due scenari restano identici.
- "Impostare un obiettivo mensile" e "Salvataggio di un obiettivo non riuscito" non cambiano: il secondo copre già l'errore sotto il campo ("se il motivo è un campo sbagliato, [...] sotto quel campo"), quindi nessuno scenario web nuovo.
- Il drift è chiuso: la stessa change toglie da `openspec/lacune.md` la riga sui km degli obiettivi senza massimo.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `obiettivi`: nuovo requisito "Massimo dei km di un obiettivo" (1 scenario); "Valori di un obiettivo" modificato in due frasi (2 scenari identici a oggi).

## Impact

- Specifiche: `obiettivi` passa da 13 a 14 requisiti e da 26 a 27 scenari. Le altre non cambiano.
- Codice: `api/src/app.ts`, la validazione della quantità in km di un obiettivo (POST). Il controllo `PIU_DI_QUATTRO_CIFRE_INTERE` esiste già per la distanza; il commento sopra la costante ("Solo per gli allenamenti") diventa falso e va corretto. `web/src/` non dovrebbe cambiare: `Obiettivi.tsx` mostra già gli errori dell'API sotto il campo quantità (da confermare in apply).
- Test: un test nuovo in `api/test/obiettivi.test.ts`, con il titolo dello scenario; il test esistente "minuti: solo interi da 1 in su; km: formato della distanza, senza massimo" ammette oggi "99999.99" km e cambia (modifica autorizzata dal revisore): "99999.99" diventa un rifiuto, "9999.99" la quantità ammessa, e il titolo perde "senza massimo".
- `openspec/lacune.md`: tolta la riga sui km degli obiettivi senza massimo.
- Dipendenze, database, schema, migrazioni, rotte: nessuna.
