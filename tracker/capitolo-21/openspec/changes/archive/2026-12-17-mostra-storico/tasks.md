# Tasks

## 1. API

- [x] 1.1 Aggiungere `GET /api/allenamenti` con `createRoute`, in catena su `creaApp`, risposta 200 con un array di `AllenamentoSalvato`, ordinato per `data` decrescente e a parità per `id` decrescente (design, decisioni 1). Verifica: in `api/test/storico.test.ts`, su un database `:memory:` e con `app.request()`, passano i test di "Allenamenti registrati in disordine", "Due allenamenti nella stessa data" e "Primo avvio" (array vuoto); `api/test/stato.test.ts` aggiornato con la nuova rotta in `/api/doc`

## 2. Scrittura di data e distanza

- [x] 2.1 Funzione pura in `web/src/` che scrive `AAAA-MM-GG` come "2 novembre 2026", senza `Date` né `Intl` (design, decisione 3). Verifica: test in `web/test/storico.test.tsx` per "Giorno a una cifra", "Giorno a due cifre" e "Mese scritto in minuscolo"
- [x] 2.2 Funzione pura in `web/src/` che scrive il numero salvato come "7,5 km", "7,25 km", "32 km" (design, decisione 4). Verifica: test in `web/test/storico.test.tsx` per "Un decimale", "Due decimali" e "Distanza intera"

## 3. Storico nell'interfaccia

- [x] 3.1 Componente dello storico che disegna l'elenco ricevuto: data, tipo, durata in minuti, distanza e nota quando ci sono, "saltato" al posto della durata, "Nessun allenamento registrato" se vuoto (design, decisione 5). Verifica: test in `web/test/storico.test.tsx` per "Corsa con distanza e nota", "Palestra senza distanza", "Un allenamento saltato" e "Primo avvio", disegnando il componente con un elenco, senza browser
- [x] 3.2 Leggere l'elenco con `api.api.allenamenti.$get` di `web/src/api.ts` all'apertura, montare lo storico in `App.tsx` sotto il modulo, e dopo ogni 201 rileggere l'elenco (design, decisione 2). Verifica: test in `web/test/storico.test.tsx` per "Pagina del tracker" (modulo prima, storico dopo nel documento), "Registrazione con lo storico non vuoto", "Prima registrazione", "Allenamento con una data più vecchia" e "Allenamento non salvato", con l'API simulata a livello di `fetch`
- [x] 3.3 Costruire il messaggio "Storico non disponibile": al posto dell'elenco quando la lettura non riesce, all'apertura o dopo un 201, senza messaggio durante il caricamento e senza cambiare il messaggio del modulo (design, decisione 6). Verifica: test in `web/test/storico.test.tsx` per "Lettura non riuscita all'apertura" e "Lettura non riuscita dopo un salvataggio riuscito", con l'API simulata a livello di `fetch`

## 4. Chiusura

- [x] 4.1 Prova a mano in un browser vero: la fa chi rivede, dopo l'implementazione; l'agente non la esegue. Da controllare: registrare una corsa del 2026-11-02 di 42 minuti e 7,5 km e una palestra del 2026-11-04, e vedere che le righe compaiano sotto il modulo senza ricaricare, nell'ordine giusto, con "2 novembre 2026" e "7,5 km". Verifica: l'esito lo riporta chi rivede
- [x] 4.2 Eseguire `npm run check`. Verifica: zero errori di tipo e tutti i test passati; riportare nella risposta il comando e le ultime righe dell'output
- [x] 4.3 Elencare gli scenari di `storico` coperti da un test e quelli non coperti. Verifica: l'elenco è nella risposta; ogni scenario non coperto ha un motivo scritto
