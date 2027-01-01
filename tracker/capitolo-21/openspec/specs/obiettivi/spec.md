# obiettivi Specification

## Purpose

Darsi un obiettivo per un mese, per un tipo di allenamento, in minuti o in km, e vedere a che punto si è con gli allenamenti svolti.

## Requirements

### Requirement: Impostare un obiettivo mensile
Il sistema SHALL salvare un obiettivo con un mese, un tipo, una misura, minuti oppure km, e una quantità, e mostrarlo tra gli obiettivi.

#### Scenario: Obiettivo in km
- **GIVEN** nessun obiettivo impostato
- **WHEN** imposto per novembre 2026 un obiettivo di corsa di 50 km
- **THEN** tra gli obiettivi vedo un solo obiettivo, di corsa, per novembre 2026, di 50 km

#### Scenario: Obiettivo in minuti
- **GIVEN** nessun obiettivo impostato
- **WHEN** imposto per novembre 2026 un obiettivo di palestra di 300 minuti
- **THEN** tra gli obiettivi vedo un solo obiettivo, di palestra, per novembre 2026, di 300 minuti

### Requirement: Valori di un obiettivo
Il sistema MUST rifiutare, senza salvarlo, un obiettivo senza mese, senza tipo o senza misura, o con una quantità non valida, e il messaggio di errore MUST indicare il campo sbagliato. La quantità in minuti è un numero intero da 1 in su; la quantità in km segue il formato della distanza degli allenamenti (una o più cifre, entro il massimo del requisito "Massimo dei km di un obiettivo", seguite al massimo da una virgola o un punto e da una o due cifre) ed è maggiore di zero.

#### Scenario: Quantità zero
- **WHEN** provo a impostare per novembre 2026 un obiettivo di corsa di 0 km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo quantità

#### Scenario: Obiettivo senza mese
- **WHEN** provo a impostare, senza scegliere il mese, un obiettivo di corsa di 50 km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo mese

### Requirement: Km solo per corsa, bici e nuoto
Il sistema MUST rifiutare, senza salvarlo, un obiettivo in km per un tipo diverso da corsa, bici e nuoto. Gli obiettivi in minuti sono ammessi per tutti i tipi.

#### Scenario: Obiettivo in km per la palestra
- **WHEN** provo a impostare per novembre 2026 un obiettivo di palestra di 20 km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo misura

#### Scenario: Obiettivo in minuti per un tipo senza distanza
- **WHEN** imposto per novembre 2026 un obiettivo di altro di 120 minuti
- **THEN** l'obiettivo è salvato

### Requirement: Un obiettivo per tipo, mese e misura
Il sistema SHALL tenere al massimo un obiettivo per ogni combinazione di tipo, mese e misura: un obiettivo nuovo con gli stessi tre valori di uno esistente sostituisce quello vecchio, senza crearne un secondo.

#### Scenario: Obiettivo riscritto
- **GIVEN** un obiettivo di corsa per novembre 2026 di 500 km, scritto per sbaglio
- **WHEN** imposto per novembre 2026 un obiettivo di corsa di 50 km
- **THEN** tra gli obiettivi c'è un solo obiettivo di corsa per novembre 2026, di 50 km
- **AND** non esiste nessun obiettivo di 500 km

#### Scenario: Stessa misura, mese diverso
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km
- **WHEN** imposto per dicembre 2026 un obiettivo di corsa di 60 km
- **THEN** gli obiettivi sono due: novembre 2026 di 50 km e dicembre 2026 di 60 km

#### Scenario: Stesso mese, misura diversa
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km
- **WHEN** imposto per novembre 2026 un obiettivo di corsa di 300 minuti
- **THEN** gli obiettivi sono due: 50 km e 300 minuti, entrambi di corsa per novembre 2026

### Requirement: Che cosa conta per il progresso
Il sistema SHALL calcolare il progresso di un obiettivo sommando, tra gli allenamenti svolti del tipo e del mese dell'obiettivo, le durate per un obiettivo in minuti e le distanze per un obiettivo in km. Un allenamento saltato, di un altro tipo o di un altro mese non conta.

#### Scenario: Obiettivo in km
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km
- **AND** due corse svolte di novembre 2026 di 20 km e di 12,5 km
- **AND** una corsa del 2026-10-31 di 8 km, una bici del 2026-11-05 di 30 km e una corsa del 2026-11-20 registrata come saltata
- **WHEN** guardo gli obiettivi
- **THEN** il progresso dell'obiettivo è 32,5 km su 50

#### Scenario: Obiettivo in minuti
- **GIVEN** un obiettivo di palestra per novembre 2026 di 150 minuti
- **AND** due palestre svolte di novembre 2026 di 60 minuti e di 30 minuti
- **AND** una palestra del 2026-12-01 di 60 minuti
- **WHEN** guardo gli obiettivi
- **THEN** il progresso dell'obiettivo è 90 minuti su 150

#### Scenario: Corse senza distanza
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km
- **AND** una corsa svolta di novembre 2026 di 40 minuti, senza distanza
- **WHEN** guardo gli obiettivi
- **THEN** il progresso dell'obiettivo è 0 km su 50

#### Scenario: Primo e ultimo giorno del mese
- **GIVEN** un obiettivo di bici per novembre 2026 di 100 km
- **AND** bici svolte del 2026-10-31 di 10 km, del 2026-11-01 di 20 km, del 2026-11-30 di 30 km e del 2026-12-01 di 40 km
- **WHEN** guardo gli obiettivi
- **THEN** il progresso dell'obiettivo è 50 km su 100

### Requirement: Progresso scritto in km
Il sistema SHALL scrivere il progresso di un obiettivo in km come "tipo, mese anno: progresso di quantità km", con i km scritti come nelle statistiche, e il mese in lettere minuscole.

#### Scenario: Corsa a metà
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km e corse svolte di novembre 2026 per 32,5 km
- **WHEN** guardo gli obiettivi
- **THEN** vedo "corsa, novembre 2026: 32,5 di 50 km"

### Requirement: Obiettivo raggiunto
Il sistema SHALL mostrare "Obiettivo raggiunto" per un obiettivo il cui progresso è uguale o maggiore della quantità, e non SHALL mostrarlo negli altri casi.

#### Scenario: Quantità raggiunta
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km e corse svolte di novembre 2026 per 50 km
- **WHEN** guardo gli obiettivi
- **THEN** per quell'obiettivo vedo "Obiettivo raggiunto"

#### Scenario: Quantità superata
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km e corse svolte di novembre 2026 per 55 km
- **WHEN** guardo gli obiettivi
- **THEN** per quell'obiettivo vedo "Obiettivo raggiunto"

#### Scenario: Somma con decimali
- **GIVEN** un obiettivo di nuoto per novembre 2026 di 0,3 km e due nuotate svolte di novembre 2026 di 0,1 km e di 0,2 km
- **WHEN** guardo gli obiettivi
- **THEN** per quell'obiettivo vedo "Obiettivo raggiunto"

#### Scenario: Un allenamento saltato non porta avanti
- **GIVEN** un obiettivo di palestra per novembre 2026 di 60 minuti, una palestra svolta di novembre 2026 di 30 minuti e una palestra di novembre 2026 registrata come saltata
- **WHEN** guardo gli obiettivi
- **THEN** per quell'obiettivo non vedo "Obiettivo raggiunto"

### Requirement: Ordine degli obiettivi
Il sistema SHALL mostrare gli obiettivi prima per mese, dal più recente, e poi per tipo in ordine alfabetico, qualunque sia l'ordine in cui sono stati impostati.

#### Scenario: Obiettivi in ordine
- **GIVEN** obiettivi impostati in quest'ordine: corsa di novembre 2026, nuoto di dicembre 2026, bici di novembre 2026
- **WHEN** guardo gli obiettivi
- **THEN** vedo in quest'ordine: nuoto di dicembre 2026, bici di novembre 2026, corsa di novembre 2026

### Requirement: Nessun obiettivo
Il sistema SHALL mostrare "Nessun obiettivo" al posto dell'elenco quando non c'è nessun obiettivo impostato.

#### Scenario: Nessun obiettivo impostato
- **GIVEN** nessun obiettivo impostato
- **WHEN** guardo gli obiettivi
- **THEN** vedo "Nessun obiettivo"

### Requirement: Obiettivi non disponibili
Il sistema SHALL mostrare il messaggio "Obiettivi non disponibili" al posto dell'elenco quando la lettura degli obiettivi non riesce, per qualunque motivo, e non SHALL mostrare in quel caso un elenco vuoto né "Nessun obiettivo".

#### Scenario: Lettura non riuscita
- **GIVEN** la lettura degli obiettivi non riesce
- **WHEN** apro il tracker
- **THEN** al posto dell'elenco vedo "Obiettivi non disponibili"
- **AND** non vedo "Nessun obiettivo"

### Requirement: Obiettivi sotto le statistiche
Il sistema SHALL mostrare gli obiettivi nella stessa pagina del modulo di registrazione, dello storico e delle statistiche, sotto le statistiche, con un modulo proprio per impostarli.

#### Scenario: Pagina del tracker
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km
- **WHEN** apro il tracker
- **THEN** vedo il modulo di registrazione, sotto il modulo lo storico, sotto lo storico le statistiche e sotto le statistiche gli obiettivi con il modulo per impostarli
- **AND** per vedere gli obiettivi non devo aprire un'altra pagina

### Requirement: Obiettivi aggiornati senza ricaricare
Il sistema SHALL aggiornare il progresso degli obiettivi, senza che chi registra, corregge o cancella debba ricaricare la pagina, dopo ogni allenamento salvato, ogni correzione salvata e ogni cancellazione confermata.

#### Scenario: Registrazione di una corsa
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km, con una corsa di novembre 2026 di 10 km e gli obiettivi visibili
- **WHEN** registro dal modulo una corsa del 2026-11-12 di 40 minuti e 7,5 km e l'allenamento è salvato
- **THEN** il progresso dell'obiettivo è 17,5 km su 50
- **AND** la pagina non è stata ricaricata

#### Scenario: Cancellazione di una corsa
- **GIVEN** un obiettivo di corsa per novembre 2026 di 50 km, una corsa del 2026-11-12 di 7,5 km e gli obiettivi visibili
- **WHEN** cancello la corsa e confermo
- **THEN** il progresso dell'obiettivo è 0 km su 50

### Requirement: Salvataggio di un obiettivo non riuscito
Quando un obiettivo non viene salvato, per qualunque motivo, il modulo degli obiettivi SHALL mostrare il messaggio "Obiettivo non salvato" e SHALL conservare i valori scritti. Se il motivo è un campo sbagliato, il modulo SHALL mostrare anche, sotto quel campo, il messaggio di errore.

#### Scenario: Obiettivo non salvato per un rifiuto
- **WHEN** invio dal modulo, per novembre 2026, un obiettivo di palestra di 0 km e l'obiettivo è rifiutato
- **THEN** il modulo mostra "Obiettivo non salvato"
- **AND** sotto il campo misura e sotto il campo quantità c'è il messaggio di errore di quel campo
- **AND** i campi conservano i valori scritti: novembre 2026, palestra, km e 0

#### Scenario: Obiettivo non salvato per un guasto
- **GIVEN** il modulo è aperto nel browser e il tracker è stato chiuso
- **WHEN** invio dal modulo, per novembre 2026, un obiettivo di corsa di 50 km
- **THEN** il modulo mostra "Obiettivo non salvato"
- **AND** sotto nessun campo c'è un messaggio di errore
- **AND** i campi conservano i valori scritti: novembre 2026, corsa, km e 50

### Requirement: Massimo dei km di un obiettivo
Il sistema MUST rifiutare, senza salvarlo, un obiettivo in km con una quantità che ha più cifre intere di quante ne ammette il requisito "Massimo della distanza" della capability `allenamenti`: è la stessa regola, che sta solo là. La quantità non è mai corretta né arrotondata. Il messaggio di errore indica il campo quantità.

#### Scenario: Quantità in km oltre il massimo
- **WHEN** provo a impostare per novembre 2026 un obiettivo di corsa di "12345678901234567890" km
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo quantità
