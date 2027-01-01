# Proposal

## Why

Oggi il tracker dice quanto mi sono allenato, ma non mi lascia dire quanto voglio allenarmi. Voglio darmi degli obiettivi, per esempio "a novembre 2026 voglio correre 50 km", e vedere a che punto sono. Il tracker ha una sola tabella e la crea con un `create table if not exists` scritto a mano accanto a `schema.ts`: gli obiettivi sono la seconda tabella, ed è il momento di sostituire quel meccanismo con le migrazioni.

## What Changes

Le decisioni sono già prese; qui c'è il motivo di ciascuna.

1. **Un obiettivo ha un mese, un tipo e una quantità in minuti oppure in km.** I km valgono solo per corsa, bici e nuoto, come la distanza. *Motivo*: il mese è il periodo con cui si ragiona di solito; un obiettivo per tipo non mescola sport diversi, come fanno le statistiche. La regola dei km segue quella della distanza, così chi ha una distanza non vede una regola nuova.
2. **Ogni obiettivo mostra il progresso**, per esempio "corsa, novembre 2026: 32,5 di 50 km" o "palestra, novembre 2026: 90 di 150 minuti", contando solo gli allenamenti svolti di quel tipo e di quel mese. Quando la quantità è raggiunta o superata compare "Obiettivo raggiunto". *Motivo*: un allenamento saltato non porta avanti niente.
3. **Al massimo un obiettivo per tipo, mese e misura**: uno nuovo con gli stessi tre valori sostituisce il vecchio. *Motivo*: uno sbaglio si corregge riscrivendo l'obiettivo, senza un'altra funzione per correggere e cancellare.
4. **Gli obiettivi stanno nella stessa pagina, sotto le statistiche**, con un loro piccolo modulo; il progresso si aggiorna dopo ogni registrazione, correzione o cancellazione di un allenamento. *Motivo*: come per storico e statistiche, per non aprire un'altra pagina né ricaricare.
5. **Gli obiettivi si salvano in una tabella nuova**, e per crearla il tracker passa dal `create table if not exists` alle migrazioni con `drizzle-kit`, dipendenza di sviluppo già approvata. *Motivo*: con due tabelle, e con le prossime, scrivere ogni tabella due volte (in `schema.ts` e nel `create table`) non regge più. Il come è in `design.md`.

6. **Valori ammessi.** Un obiettivo senza mese, tipo o misura è rifiutato; la quantità è un intero da 1 in su per i minuti e, per i km, nel formato della distanza e maggiore di zero, senza massimo; il mese è qualunque, passato o futuro. *Motivo*: le stesse regole degli allenamenti, e nessuna regola in più sul mese, perché un obiettivo per il mese prossimo è normale.
7. **Obiettivi ordinati, con elenco vuoto e lettura non riuscita.** Prima il mese più recente, poi i tipi in ordine alfabetico come nelle statistiche; "Nessun obiettivo" e "Obiettivi non disponibili" come per le statistiche.
8. **I dati personali e l'accessibilità valgono anche per gli obiettivi.** *Motivo*: gli obiettivi sono dati personali e il loro modulo ha campi come gli altri.

Gli obiettivi non hanno funzioni per essere corretti o cancellati (decisione 3). I testi del modulo e la scrittura del progresso sono in `design.md`.

## Capabilities

### New Capabilities
- `obiettivi`: impostare un obiettivo mensile per tipo e misura, i valori ammessi, la sua unicità e sostituzione, il progresso e "Obiettivo raggiunto", l'ordine, l'elenco vuoto e la lettura non riuscita, la posizione nella pagina, l'aggiornamento senza ricaricare.

### Modified Capabilities
- `dati-personali`: "Dati solo sul dispositivo" e "Dati conservati" valgono per gli allenamenti e gli obiettivi; "Dati conservati" ha uno scenario in più per un obiettivo.
- `accessibilita`: "Etichette dei campi" vale anche per il modulo degli obiettivi, con uno scenario in più.

**Perché una capability nuova e non una parte di `statistiche`.** `statistiche` deriva tutto dagli allenamenti e non salva niente; gli obiettivi hanno dati propri, salvati, e regole proprie (unicità, sostituzione, validità dei km per tipo) che nelle statistiche non c'entrano. Il progresso conta gli stessi allenamenti, ma per un tipo e un mese scelti da me, non per tutti i tipi su tutto il periodo: è un'altra domanda. Metterli in `statistiche` ne farebbe una capability che mischia "quanto mi sono allenato" e "quanto voglio allenarmi".

**Perché solo due requisiti esistenti cambiano.**
- `dati-personali`: "Dati solo sul dispositivo" e "Dati conservati" dicono "gli allenamenti"; con gli obiettivi diventano "gli allenamenti e gli obiettivi". La conservazione degli obiettivi sta solo lì, non in `obiettivi`: una regola in un posto solo.
- `accessibilita`: "Etichette dei campi" elenca i campi del modulo di registrazione e dei filtri; vale anche per il modulo degli obiettivi.
- `statistiche`, "Statistiche sotto lo storico": resta vera; la posizione degli obiettivi, sotto le statistiche, è un comportamento nuovo e sta in `obiettivi`.
- `allenamenti` e `storico`: non cambiano; gli obiettivi leggono gli allenamenti, non li modificano.

## Impact

- `api/src/db/`: nuova tabella `obiettivi` in `schema.ts`; `connessione.ts` applica le migrazioni invece del `create table`; nuova cartella delle migrazioni.
- `api/src/app.ts`: rotte per impostare e leggere gli obiettivi, con il progresso calcolato dall'API.
- `web/src/`: componente, modulo e lettura degli obiettivi; `App.tsx` li rilegge dopo ogni salvataggio o cancellazione di un allenamento.
- Dipendenze: `drizzle-kit` solo in `devDependencies`; nessuna richiesta verso altri indirizzi.
- Script e configurazione: un file di configurazione di `drizzle-kit` e uno script per generare le migrazioni.
- Database esistenti (`dati/tracker.sqlite`): devono continuare ad aprirsi senza perdere righe.
- `openspec/specs/`: nessuna modifica a mano; i delta di `obiettivi`, `dati-personali` e `accessibilita` entrano con l'archiviazione.
- Test: `api/test/obiettivi.test.ts`, `web/test/obiettivi.test.tsx`, e un test nuovo per le migrazioni in `api/test/connessione.test.ts`; per `dati-personali` e `accessibilita`, i test nuovi degli scenari aggiunti nei file delle rispettive capability.
