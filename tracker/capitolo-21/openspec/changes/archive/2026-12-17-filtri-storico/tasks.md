## 1. Filtri e logica

- [x] 1.1 In `web/src/storico.ts`: tipo dei filtri (tipo, inizio, fine, stato), valore iniziale con tutto spento e funzione pura che filtra l'elenco con i tre criteri sommati, estremi del periodo inclusi; inizio dopo fine non è un errore e dà elenco vuoto
- [x] 1.2 Messaggio "Nessun allenamento con questi filtri" accanto a `MESSAGGIO_VUOTO`

## 2. Interfaccia

- [x] 2.1 Componente dei filtri sopra l'elenco: tipo (tutti e i cinque tipi), data di inizio, data di fine, stato (tutti, solo svolti, solo saltati); ogni filtro con etichetta visibile collegata al campo; nessun pulsante per azzerare tutto
- [x] 2.2 Stato dei filtri in memoria in `App.tsx`, spento a ogni caricamento e non azzerato da registrazione, correzione o cancellazione; `Storico.tsx` mostra l'elenco filtrato e il messaggio giusto per elenco vuoto; i filtri restano visibili sopra "Storico non disponibile"
- [x] 2.3 Verificare che `Statistiche.tsx` non riceva né usi i filtri

## 3. Test (`web/test/`)

- [x] 3.1 `storico.test.tsx`: scenari di "Ordine dello storico" (nuovo "Ordine con un filtro attivo"), "Storico aggiornato senza ricaricare" (nuovo "Registrazione con un filtro attivo che non la comprende"), "Filtri sopra lo storico", "Filtro per tipo", "Filtro per periodo", "Filtro per stato", "Filtri sommati", "Nessun allenamento con i filtri", "Filtri non salvati"
- [x] 3.2 `statistiche.test.tsx`: scenario "Filtro attivo sullo storico"
- [x] 3.3 `accessibilita.test.tsx`: scenario "Campi dei filtri"
- [x] 3.4 `npm run check` e riportare scenari coperti e non coperti

## 4. Revisione

- [x] 4.1 La prova nel browser la fa chi rivede, dopo l'implementazione: non va fatta dall'agente
