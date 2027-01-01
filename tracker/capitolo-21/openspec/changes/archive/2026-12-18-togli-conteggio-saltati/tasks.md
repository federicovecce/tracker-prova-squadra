## 1. Interfaccia

- [x] 1.1 Togliere da `web/src/Statistiche.tsx` la riga "Allenamenti saltati: N"
- [x] 1.2 Togliere da `web/src/statistiche.ts` la lettura di `saltati`, senza che la sua presenza o assenza faccia mostrare "Statistiche non disponibili"

## 2. API

- [x] 2.1 Togliere il campo `saltati` dalla risposta di `GET /api/statistiche` in `api/src/app.ts` (schema Zod della rotta e calcolo): la risposta è solo `{ tipi }`; i saltati restano esclusi dai totali per tipo

## 3. Test

- [x] 3.1 In `api/test/statistiche.test.ts`: togliere dalle asserzioni il campo `saltati` e provare che la risposta non lo contiene
- [x] 3.2 In `statistiche.test.ts` e `statistiche.test.tsx`: riscrivere gli scenari "Una palestra saltata", "Solo allenamenti saltati", "Registrazione di un allenamento saltato" e "Tracker vuoto" come nel delta; eliminare lo scenario "Nessun allenamento saltato"
- [x] 3.3 Provare che nessuna schermata mostra "Allenamenti saltati"

## 4. Verifica

- [x] 4.1 Eseguire `npm run check` e riportare comando e ultime righe; elencare gli scenari coperti e quelli non coperti

## 5. Prova nel browser (a carico di chi ha rivisto la change)

- [x] 5.1 Dopo l'implementazione, provare nel browser le statistiche con saltati, con soli saltati e a tracker vuoto. Lo fa la persona che ha rivisto la change, non l'agente: l'agente non segna questo task come fatto
