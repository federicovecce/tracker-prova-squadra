# Proposal

## Why

Due voci di `openspec/lacune.md`, marcate "Rinviata (contratti dell'API)", descrivono comportamenti che nessuna specifica ha deciso e che il codice ha scelto da sé:

- Un identificativo che non è un numero intero positivo viene letto come un altro numero. Oggi `DELETE /api/allenamenti/0x1` cancella l'allenamento 1, perché `0x1` per JavaScript vale 1; lo stesso accade con `1e0`, `+1`, `01` e `1.0`. Un identificativo come `abc` riceve invece un 400 con un errore di Zod in inglese e un formato diverso dagli altri errori dell'API.
- I messaggi di errore che arrivano da Zod sono in inglese e hanno un altro formato quando un campo del corpo ha il tipo JSON sbagliato (per esempio un numero al posto del testo).

L'autore le chiude ora, in questa change, con una regola scritta nella specifica.

## What Changes

Regole decise dall'autore, ognuna con il suo perché:

- **Un identificativo di allenamento indica un allenamento solo se è un numero intero positivo scritto con le sole cifre decimali e abbastanza piccolo da essere un intero sicuro di JavaScript (al massimo 9007199254740991). Ogni altro identificativo (`0x1`, `1e0`, `+1`, `01`, `1.0`, `abc`, `0`, `-1`, `99999999999999999999`) non indica nessun allenamento: riceve 404, come un allenamento che non esiste, e non tocca nessun allenamento.** Il 400 resta solo per un corpo non valido. Perché: un `DELETE` o un `PUT` non deve mai toccare un allenamento diverso da quello scritto nell'indirizzo (oggi `0x1` cancella l'allenamento 1). Vale per `PUT` e `DELETE /api/allenamenti/{id}`.
- **Gli errori di validazione che arrivano da Zod sono in italiano e nello stesso formato degli altri errori dell'API** (`{ errori: [{ campo, messaggio }] }`), anche quando un campo del corpo ha il tipo JSON sbagliato. Un valore del tipo sbagliato è rifiutato, mai convertito (`durata: 42` è un errore, serve `"42"`), con un errore per ogni campo sbagliato. Perché: chi usa l'API deve poter leggere ogni errore nello stesso formato e capirlo senza conoscere Zod.
- Testi dei messaggi, scelti dall'autore o dall'agente e scritti negli scenari: "Il valore di <campo> deve essere un testo" per i campi di testo (`data`, `tipo`, `durata`, `distanza`, `nota`, `mese`, `misura`, `quantita`; anche quelli che contengono un numero, che nel corpo si scrive come testo); "Il valore di saltato deve essere vero o falso" per `saltato`. `<campo>` è il nome del campo come nel corpo.

Scelte dell'agente, da confermare in revisione:

- Le regole stanno in due posti: l'identificativo nella capability esistente `gestione-allenamenti` (sono le rotte `PUT` e `DELETE`), con un requisito nuovo; il formato e la lingua degli errori nella capability nuova `errori-api`, perché riguardano più capability (allenamenti e obiettivi).
- Le lacune chiuse sono tolte da `openspec/lacune.md` nella stessa change (due righe: sotto `gestione-allenamenti` e sotto "Più capability", con il titolo, che resta vuoto).

Non cambia: il comportamento di un identificativo valido (204 o 404 per `DELETE`; 200 o 404 per `PUT`), il corpo (vuoto) del 404, le regole sui valori dei campi, l'interfaccia web.

Fuori da questa change (deciso dall'autore, non va in `lacune.md`): un corpo che non è un oggetto o JSON rotto.

## Capabilities

### New Capabilities

- `errori-api`: come l'API scrive gli errori di validazione di una richiesta (formato e lingua).

### Modified Capabilities

- `gestione-allenamenti`: nuovo requisito sull'identificativo di un allenamento nel percorso di `PUT` e `DELETE`.

## Impact

- Specifiche: `gestione-allenamenti` con 1 requisito nuovo e 6 scenari; nuova `errori-api` con 1 requisito e 4 scenari.
- Codice: `api/src/app.ts` (schema dell'identificativo `IdAllenamento`, un 404 per ogni identificativo non valido, messaggi di Zod in italiano, una sola gestione degli errori di validazione per tutte le rotte). `web/src/` non dovrebbe cambiare (da confermare con `npm run check`, perché il tipo del client dipende dal contratto).
- Test: nuovo `api/test/errori-api.test.ts` (4 scenari) e nuovi test in `api/test/gestione-allenamenti.test.ts` (6 scenari), con i titoli degli scenari.
- `openspec/lacune.md`: tolte le due righe "Rinviata (contratti dell'API)" e il titolo "Più capability".
- Dipendenze, database, schema, migrazioni: nessuna.
