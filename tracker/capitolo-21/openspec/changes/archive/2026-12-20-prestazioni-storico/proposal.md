# Proposal

## Why

Le specifiche non dicono nulla su quanto devono reggere lo storico e le statistiche quando gli allenamenti sono molti. L'autore ha misurato l'API vera (database SQLite su disco, richieste HTTP in locale, 30 richieste dopo 3 di riscaldamento, computer a 4 core) e vuole una soglia ricavata da quei numeri, non indovinata:

| allenamenti | `GET /api/allenamenti`: mediana / massimo | byte | `GET /api/statistiche`: mediana / massimo |
|---|---|---|---|
| 100 | 1,0 ms / 2,0 ms | 11.659 | 1,0 ms / 1,3 ms |
| 1.000 | 2,1 ms / 3,2 ms | 119.544 | 1,4 ms / 5,0 ms |
| 10.000 | 23,1 ms / 27,2 ms | 1.205.395 | 14,2 ms / 21,0 ms |

## What Changes

Regole decise dall'autore, ognuna con il suo perché:

- **Il limite di carico è 10.000 allenamenti.** Perché: il tracker è per una persona sola e 10.000 allenamenti sono quasi trent'anni di un allenamento al giorno, quindi oltre non serve garantire nulla.
- **Con 10.000 allenamenti registrati, lo storico e le statistiche rispondono entro una soglia scritta nella specifica, e un test la verifica.** Perché: oggi il comportamento con molti allenamenti non è scritto da nessuna parte, e la soglia deve venire dalle misure e non da un'impressione.
- **La soglia è 500 ms.** Perché: il requisito deve proteggere da un crollo, non da una perdita graduale, e un test instabile si disattiva dopo due settimane. Il ragionamento sulla tabella, proposto dall'agente e confermato dall'autore:
  - A 10.000 allenamenti il massimo misurato è 27,2 ms per lo storico e 21,0 ms per le statistiche. 500 ms è 18 volte il massimo peggiore (storico) e 24 volte quello delle statistiche; sulle mediane (23,1 e 14,2 ms) è 22 e 35 volte.
  - Il margine serve perché il test gira su computer diversi e anche carichi: un computer con un solo core condiviso, o con altri processi in corso, può essere parecchie volte più lento di un 4 core libero. Con 18 volte di margine un test su un computer cinque volte più lento passa ancora con ampio respiro; una soglia vicina ai massimi misurati (per esempio 50 ms) fallirebbe a caso.
  - Il costo cresce in modo lineare con gli allenamenti: da 1.000 a 10.000 il tempo dello storico passa da 2,1 a 23,1 ms (11 volte per 10 volte i dati) e quello delle statistiche da 1,4 a 14,2 ms (10 volte). Un'implementazione che peggiorasse in modo quadratico farebbe circa 100 volte tanto, cioè più di 2 secondi con 10.000 allenamenti: 500 ms la intercetta.
  - Limite dichiarato: 500 ms non intercetta un rallentamento sotto le 18 volte (per esempio il doppio o il triplo). È il prezzo della stabilità: il requisito protegge da un crollo, non da una perdita di prestazioni graduale.
  - La soglia è la stessa per lo storico e per le statistiche: i due numeri misurati sono dello stesso ordine di grandezza e una soglia sola è più facile da ricordare.
- **Come si misura "rispondere": la mediana di cinque letture consecutive, dopo una lettura di riscaldamento, non il massimo.** Nessun perché dato dall'autore: vedi la domanda 1.
- **Il codice di produzione non si tocca in questa change.** Se la soglia non regge, ci si ferma, si riportano i numeri e si decide in un'altra change. Se la soglia è già rispettata, la change aggiunge solo specifica e test. Nessun perché dato dall'autore: vedi la domanda 1.
- **`GET /api/obiettivi` e l'interfaccia con 10.000 righe sono fuori dal requisito.** Nessun perché dato dall'autore: vedi la domanda 1. Su richiesta dell'autore sono due lacune nuove in `openspec/lacune.md` (sotto `obiettivi` e sotto `storico`), scritte in questa change.
- **Nessun massimo sui byte della risposta.** Nessun perché dato dall'autore: vedi la domanda 1.

Scelte dell'agente (non sono regole di comportamento decise dall'autore):

- **Il test non apre porte né il disco:** chiama l'API con `app.request()` su un database `:memory:`, come tutti i test del progetto (CLAUDE.md). Rispetto alla misura dell'autore (HTTP in locale, SQLite su disco) il tempo dovrebbe essere uguale o minore, perché mancano la rete e le scritture; è un'ipotesi che il task 1.2 verifica e riporta.
- **Come il test riempie il database** (dettagli in `design.md`, decisione 1): 10.000 allenamenti scritti direttamente nella tabella `allenamenti` con Drizzle, a gruppi di 1.000 dentro una transazione, senza passare da 10.000 richieste `POST`. I dati sono deterministici, senza numeri casuali: una data diversa per ogni allenamento (dal 1999-01-01, un giorno dopo l'altro, quasi 27 anni e mezzo), i cinque tipi a rotazione, un allenamento ogni sette saltato, durata e distanza sempre scritte con i decimali che la specifica ammette, una nota ogni tre. Con questa forma ogni riga pesa circa 120 byte in JSON, come nella misura dell'autore (1.205.395 byte / 10.000 = 120,5).
- **Come il test misura** (dettagli in `design.md`, decisione 2): una lettura di riscaldamento, poi cinque letture; per ogni lettura il tempo va da prima di `app.request()` alla fine della lettura del corpo della risposta (`text()`), con `performance.now()`. Il test confronta la mediana con 500 ms. Poi, fuori dalla misura, controlla che la risposta sia giusta: un elenco veloce ma sbagliato non passa.
- **Due requisiti, uno per capability:** "Storico con molti allenamenti" in `storico` e "Statistiche con molti allenamenti" in `statistiche`, ognuno con un solo scenario. La soglia è scritta due volte nelle specifiche; nei test sta in un'unica costante.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `storico`: nuovo requisito "Storico con molti allenamenti" (1 scenario).
- `statistiche`: nuovo requisito "Statistiche con molti allenamenti" (1 scenario).

## Impact

- Specifiche: `storico` e `statistiche` guadagnano un requisito e uno scenario ciascuna. Le altre non cambiano.
- Codice di produzione: nessuno (`api/src/`, `web/src/`, schema e migrazioni non cambiano). Se il test non passa con la soglia, la change si ferma e si riportano i numeri.
- Test: un file di aiuto nuovo, `api/test/riempi-database.ts` (non è un file di test: Vitest esegue solo `*.test.ts`), e due test nuovi, uno in `api/test/storico.test.ts` e uno in `api/test/statistiche.test.ts`, con i titoli degli scenari.
- `openspec/lacune.md`: nessuna riga chiusa; due righe nuove, scritte su richiesta dell'autore: sotto `obiettivi` (la lettura degli obiettivi con molti allenamenti non ha un requisito di prestazioni) e sotto `storico` (l'interfaccia con 10.000 righe non ha un requisito di prestazioni; vale anche per le statistiche, che non hanno una sezione loro in quel file).
- Dipendenze, database, rotte: nessuna.

## Domande aperte

1. **Qual è il perché di quattro regole?** Hai deciso, senza dire perché: la mediana di cinque letture dopo una di riscaldamento (invece del massimo), il codice di produzione che non si tocca, `GET /api/obiettivi` e l'interfaccia fuori dal requisito, nessun massimo sui byte. Non li ricavo da altre frasi: se vuoi, scrivili e li metto accanto alle regole; se non c'è un perché, resta com'è.
