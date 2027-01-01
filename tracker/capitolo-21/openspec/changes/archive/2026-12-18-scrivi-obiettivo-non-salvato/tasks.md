## 1. Test degli scenari

- [x] 1.1 In `web/test/obiettivi.test.tsx`, rinominare il test "un rifiuto mostra gli errori in testo accanto ai campi sbagliati e lascia i valori" in `Scenario: Obiettivo non salvato per un rifiuto` e aggiungere l'asserzione che il modulo mostra "Obiettivo non salvato" (esito `non-salvato`); verifica: il test passa col nuovo titolo
- [x] 1.2 In `web/test/obiettivi.test.tsx`, rinominare il test `un guasto mostra "Obiettivo non salvato" e lascia i valori` in `Scenario: Obiettivo non salvato per un guasto` e aggiungere l'asserzione che nel modulo non c'è nessun messaggio di errore sotto i campi (nessun `aria-invalid`, nessun `id="errore-obiettivo-…"`); verifica: il test passa col nuovo titolo

## 2. Verifica

- [x] 2.1 Eseguire `npm run check` e riportare nella risposta comando e ultime righe dell'output; verifica: tipi e test passano
- [x] 2.2 Eseguire `git diff --stat` e riportare l'output; verifica: il diff tocca solo `web/test/obiettivi.test.tsx` (nessun file in `web/src/` o `api/src/`)
- [x] 2.3 Elencare gli scenari della specifica `obiettivi` coperti da un test e quelli non coperti, e riportare l'elenco nella risposta; verifica: i due scenari nuovi risultano coperti; il messaggio che sparisce e "Obiettivo salvato" non sono nella specifica (lacune note, fuori da questa change) e non vanno né contati né aggiunti
