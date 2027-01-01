## MODIFIED Requirements

### Requirement: Totali per tipo
Il sistema SHALL mostrare, per ogni tipo con almeno un allenamento svolto, il numero di sedute e i minuti totali; per corsa, bici e nuoto anche i km totali. I km di un tipo sommano solo le distanze scritte: se nessun allenamento svolto di quel tipo ha una distanza, la riga non mostra i km, mai "0 km". Non mostra mai una distanza che somma tipi diversi. Il sistema MUST escludere gli allenamenti saltati dai totali per tipo: un tipo con soli allenamenti saltati non ha una riga.

#### Scenario: Tre tipi
- **GIVEN** due corse di 42 minuti e 7,5 km e di 55 minuti e 10 km
- **AND** una palestra di 60 minuti e un nuoto di 35 minuti e 1,5 km
- **WHEN** apro le statistiche
- **THEN** vedo corsa con 2 sedute, 97 minuti e 17,5 km
- **AND** palestra con 1 seduta e 60 minuti, senza km
- **AND** nuoto con 1 seduta, 35 minuti e 1,5 km
- **AND** non vedo nessun totale di km che somma corsa e nuoto

#### Scenario: Tipi senza allenamenti svolti
- **GIVEN** una sola corsa di 42 minuti e 7,5 km
- **WHEN** apro le statistiche
- **THEN** vedo solo la riga della corsa
- **AND** non vedo righe per bici, nuoto, palestra e altro

#### Scenario: Corse senza distanza
- **GIVEN** due corse svolte di 30 minuti e di 40 minuti, nessuna con la distanza
- **WHEN** apro le statistiche
- **THEN** vedo corsa con 2 sedute e 70 minuti
- **AND** la riga non mostra i km e non vedo "0 km"

#### Scenario: Una palestra saltata
- **GIVEN** una palestra di 60 minuti e una palestra registrata come saltata
- **WHEN** apro le statistiche
- **THEN** vedo palestra con 1 seduta e 60 minuti
- **AND** non vedo nessun conteggio degli allenamenti saltati

#### Scenario: Solo allenamenti saltati
- **GIVEN** una sola palestra, registrata come saltata
- **WHEN** apro le statistiche
- **THEN** non vedo nessun totale per tipo
- **AND** non vedo nessun conteggio degli allenamenti saltati

### Requirement: Statistiche aggiornate senza ricaricare
Il sistema SHALL aggiornare le statistiche, senza che chi registra, corregge o cancella debba ricaricare la pagina, dopo ogni allenamento salvato, ogni correzione salvata e ogni cancellazione confermata, di un allenamento svolto o saltato.

#### Scenario: Registrazione di un allenamento svolto
- **GIVEN** una corsa di 42 minuti e 7,5 km già registrata e le statistiche visibili
- **WHEN** registro dal modulo una corsa di 30 minuti e 5 km e l'allenamento è salvato
- **THEN** le statistiche mostrano corsa con 2 sedute, 72 minuti e 12,5 km
- **AND** la pagina non è stata ricaricata

#### Scenario: Registrazione di un allenamento saltato
- **GIVEN** una corsa di 42 minuti e 7,5 km già registrata e le statistiche visibili
- **WHEN** registro dal modulo una palestra come saltata e l'allenamento è salvato
- **THEN** le statistiche mostrano ancora solo corsa con 1 seduta, 42 minuti e 7,5 km
- **AND** non vedo nessuna riga per la palestra

#### Scenario: Allenamento non salvato
- **GIVEN** una corsa di 42 minuti e 7,5 km già registrata e le statistiche visibili
- **WHEN** invio dal modulo una corsa di 0 minuti e l'allenamento è rifiutato
- **THEN** le statistiche mostrano ancora corsa con 1 seduta, 42 minuti e 7,5 km

#### Scenario: Distanza sbagliata corretta
- **GIVEN** una corsa di 42 minuti e 75 km registrata per sbaglio, con le statistiche visibili che mostrano corsa con 1 seduta, 42 minuti e 75 km
- **WHEN** correggo la distanza in "7,5" e l'allenamento è salvato
- **THEN** le statistiche mostrano corsa con 1 seduta, 42 minuti e 7,5 km
- **AND** la pagina non è stata ricaricata

#### Scenario: Allenamento registrato due volte
- **GIVEN** due corse uguali di 42 minuti e 7,5 km, con le statistiche visibili che mostrano corsa con 2 sedute, 84 minuti e 15 km
- **WHEN** cancello una delle due corse e confermo
- **THEN** le statistiche mostrano corsa con 1 seduta, 42 minuti e 7,5 km

### Requirement: Nessun allenamento svolto
Il sistema SHALL mostrare "Nessun allenamento svolto" al posto delle righe dei tipi quando non c'è nessun allenamento svolto.

#### Scenario: Tracker vuoto
- **GIVEN** nessun allenamento registrato
- **WHEN** apro le statistiche
- **THEN** al posto delle righe dei tipi vedo "Nessun allenamento svolto"

## REMOVED Requirements

### Requirement: Allenamenti saltati nelle statistiche
**Reason**: Il conteggio "Allenamenti saltati: N" è un numero di sempre, senza periodo. Da quando lo storico ha i filtri la stessa informazione si trova meglio lì, e tenerla in due posti vuol dire due cose da tenere coerenti. La parte del requisito che deve restare, l'esclusione dei saltati dai totali per tipo, passa in "Totali per tipo".
**Migration**: Chi usava il numero apre lo storico, sceglie lo stato "solo saltati" e, se serve, un periodo: vede quali allenamenti ha saltato e quando, e il numero è quello delle righe mostrate.
