# Tasks

## 1. API

- [x] 1.1 Aggiungere `GET /api/statistiche` con `createRoute`, in catena su `creaApp`: risposta 200 con i totali per tipo (solo tipi con almeno un allenamento svolto, in ordine alfabetico, con sedute, minuti e, per corsa, bici e nuoto, km) e il numero degli allenamenti saltati; i saltati sono esclusi dai totali (design, decisioni 1 e 4). Verifica: in `api/test/statistiche.test.ts`, su un database `:memory:` e con `app.request()`, passano i test di "Tre tipi", "Tipi senza allenamenti svolti", "Una palestra saltata", "Solo allenamenti saltati", "Nessun allenamento saltato", "Righe in ordine alfabetico", "Ordine con alcuni tipi assenti", "Corse senza distanza" (campo dei km assente, mai 0) e "Tracker vuoto" (elenco dei tipi vuoto e saltati a 0)
- [x] 1.2 Sommare le distanze in centesimi di km e dividere per 100 solo alla fine (design, decisione 2). Verifica: in `api/test/statistiche.test.ts` passano "Somma con decimali" (3,3 e non 3,3000000000000003), "Somma intera" e "Somma con due decimali"; `api/test/stato.test.ts` aggiornato con la nuova rotta in `/api/doc`

## 2. Scrittura dei km totali

- [x] 2.1 Scrivere i km totali con la funzione `scriviDistanza` già esistente, senza una seconda funzione (design, decisione 3). Verifica: in `web/test/statistiche.test.tsx` passano "Somma con decimali", "Somma intera" e "Somma con due decimali" sul testo mostrato ("3,3 km", "35 km", "0,25 km")

## 3. Statistiche nell'interfaccia

- [x] 3.1 Componente delle statistiche che disegna ciò che riceve: una riga per tipo nell'ordine ricevuto, con sedute, minuti e km quando ci sono, e "Allenamenti saltati: N" (design, decisione 6). Verifica: test in `web/test/statistiche.test.tsx` per "Tre tipi", "Tipi senza allenamenti svolti", "Una palestra saltata", "Solo allenamenti saltati", "Nessun allenamento saltato", "Corse senza distanza" (nessun "0 km") e "Tracker vuoto" ("Nessun allenamento svolto" e "Allenamenti saltati: 0"), disegnando il componente con dati, senza browser
- [x] 3.2 Leggere le statistiche con `api.api.statistiche.$get` di `web/src/api.ts` all'apertura, montarle in `App.tsx` sotto lo storico e rileggerle dopo ogni 201, insieme allo storico (design, decisione 5). Verifica: test in `web/test/statistiche.test.tsx` per "Pagina del tracker" (modulo, storico e statistiche in questo ordine nel documento), "Registrazione di un allenamento svolto", "Registrazione di un allenamento saltato" "Allenamento non salvato" e "Lettura non riuscita all'apertura" ("Statistiche non disponibili", senza "Nessun allenamento svolto" né totali a zero, con la lettura che fallisce sia per risposta non 2xx sia per errore di rete), con l'API simulata a livello di `fetch`

## 4. Chiusura

- [x] 4.1 Prova a mano in un browser vero: la fa chi rivede, dopo l'implementazione; l'agente non la esegue. Da controllare: registrare due nuotate di 1,1 e 2,2 km, una corsa di 0,1 e una di 0,15 km, e vedere "3,3 km" e "0,25 km", le righe in ordine alfabetico e i totali che cambiano senza ricaricare. Verifica: l'esito lo riporta chi rivede
- [x] 4.2 Eseguire `npm run check`. Verifica: zero errori di tipo e tutti i test passati; riportare nella risposta il comando e le ultime righe dell'output
- [x] 4.3 Elencare gli scenari di `statistiche` coperti da un test e quelli non coperti. Verifica: l'elenco è nella risposta; ogni scenario non coperto ha un motivo scritto
