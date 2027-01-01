# Design

## Context

L'API ha `GET /api/stato`, `GET /api/allenamenti` (storico, già ordinato) e `POST /api/allenamenti`. La tabella `allenamenti` salva `durata` e `distanza` come numeri (`distanza` come `real`), `saltato` come booleano. `App.tsx` tiene lo stato dello storico, lo legge all'apertura e lo rilegge dopo ogni 201. Il motivo della change e le decisioni già prese (virgola e due decimali, ordine alfabetico, posizione e aggiornamento, statistiche non disponibili, nessun allenamento svolto, km senza distanza, nome del requisito dei km) sono in `proposal.md`, "Why"; le regole sono nel delta di `statistiche`.

## Goals / Non-Goals

**Goals:**
- Calcolare i totali in un solo punto e mostrarli sotto lo storico.
- Sommare le distanze senza errori di virgola mobile, perché i km totali si mostrano esatti.

**Non-Goals:**
- Filtri per periodo o tipo, grafici, modifica e cancellazione degli allenamenti.
- Un messaggio durante il caricamento.

## Decisions

### 1. I totali li calcola l'API, con una sola rotta

`GET /api/statistiche` risponde con i totali per tipo (solo i tipi con almeno un allenamento svolto, già in ordine alfabetico) e con il numero di allenamenti saltati. Motivo: il calcolo e l'ordine stanno in un posto solo, come per lo storico (design di `mostra-storico`, decisione 1), e il browser disegna ciò che riceve. Un tipo con solo allenamenti saltati non compare (requisito "Allenamenti saltati nelle statistiche"). Per i tipi senza distanza (palestra, altro) i km non ci sono; per corsa, bici e nuoto ci sono quando almeno un allenamento svolto ha una distanza, e sommano solo le distanze scritte; senza nessuna distanza il campo dei km manca e la riga non mostra i km, mai "0 km" (requisito "Totali per tipo"). Con nessun allenamento svolto l'elenco dei tipi è vuoto e l'API risponde comunque con il numero dei saltati.

Alternativa scartata: calcolare nel browser dall'elenco dello storico. Eviterebbe una rotta, ma obbligherebbe a duplicare in `web/` le regole di somma e di ordine, e a tenere statistiche e storico legati alla stessa lettura: se la lettura dello storico fallisce, le statistiche sparirebbero con essa.

### 2. Km sommati in centesimi

La somma delle distanze si fa in numeri interi di centesimi di km: ogni distanza è moltiplicata per 100 e arrotondata all'intero (è sempre esatta, perché ha al massimo due decimali), le somme si fanno tra interi, e il totale si divide per 100 solo alla fine. Motivo: con i numeri decimali 1,1 + 2,2 dà 3,3000000000000003, e il testo "3,3 km" non sarebbe più quello della somma. Così "0,25 km" e "3,3 km" escono esatti, senza arrotondare il risultato (decisione di `proposal.md`). Il requisito "Arrotondamento dei km" è rinominato "Km totali con la virgola" (sezione RENAMED del delta), perché il suo testo ora dice che non si arrotonda.

### 3. Scrittura dei km totali

La scrittura riusa la funzione che già scrive "7,5 km", "7,25 km", "32 km" nello storico (`scriviDistanza` in `web/src/storico.ts`): `String(numero)` con la virgola al posto del punto, più " km". Motivo: ogni regola in un posto solo, e il totale, diviso per 100 da un intero, ha la rappresentazione più corta, senza code. Alternativa scartata: `toFixed(2)` darebbe "35,00 km" e "3,30 km", contro "senza aggiungere zeri".

### 4. Ordine alfabetico fissato dall'API

L'API ordina i tipi in ordine alfabetico dei nomi (altro, bici, corsa, nuoto, palestra), con un confronto semplice tra stringhe in minuscolo senza accenti: l'ordine non dipende dai dati né dalla lingua del browser. Motivo: è il requisito "Ordine dei tipi" e non cambia con i dati.

### 5. Statistiche nella stessa pagina, aggiornate dopo ogni 201

`App` monta il componente delle statistiche sotto lo storico, nello stesso `main`. Lo stato è "non ancora letto", "letto" o "non disponibile", come per lo storico; dopo ogni 201 `App` rilegge anche le statistiche, insieme allo storico. Motivo: come per lo storico, il browser mostra ciò che è davvero nel database e non tiene una copia calcolata da sé. Dopo un invio rifiutato o fallito le statistiche non si toccano. Lo stato "non disponibile" è una regola (requisito "Statistiche non disponibili"): se la lettura non riesce, all'apertura o dopo un 201, compare "Statistiche non disponibili" al posto delle statistiche, perché dei totali vuoti farebbero credere che i dati siano persi.

### 6. Dettagli di scrittura

Non sono regole da provare a parte.

- **Titolo:** la sezione si intitola "Statistiche".
- **Riga:** tipo in minuscolo, "N sedute" (al singolare "1 seduta"), "N minuti" (al singolare "1 minuto", con la funzione che scrive già la durata nello storico) e, se ci sono, i km, separati da virgole: "corsa: 2 sedute, 97 minuti, 17,5 km". Senza km: "palestra: 1 seduta, 60 minuti".
- **Minuti:** sempre minuti, anche oltre 59 ("97 minuti", non "1 h 37"). Motivo: una sola unità, come negli scenari e nello storico, senza una regola di conversione da provare.
- **Saltati:** "Allenamenti saltati: N" è scritto come nella specifica.
- **Nessun allenamento svolto:** "Nessun allenamento svolto" al posto delle righe, con "Allenamenti saltati: N" invariato (requisito "Nessun allenamento svolto"). Motivo: una sezione senza righe sembra un errore.

## Risks / Trade-offs

- [Una rotta e una richiesta in più per ogni registrazione] → Accettato: l'API è sullo stesso computer e l'elenco è personale.
- [Un solo errore su `scriviDistanza` cambierebbe sia lo storico sia le statistiche] → Accettato e voluto: la scrittura è una sola; i test di `storico` e di `statistiche` la coprono entrambi.
- [Una distanza salvata con più di due decimali romperebbe la somma in centesimi] → Non può succedere: il requisito "Formato della distanza" di `allenamenti` rifiuta più di due decimali.
