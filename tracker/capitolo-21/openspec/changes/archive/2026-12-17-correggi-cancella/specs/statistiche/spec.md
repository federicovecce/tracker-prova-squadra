# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Statistiche aggiornate dopo una registrazione`
- TO: `### Requirement: Statistiche aggiornate senza ricaricare`

## MODIFIED Requirements

### Requirement: Statistiche aggiornate senza ricaricare
Il sistema SHALL aggiornare le statistiche, senza che chi registra, corregge o cancella debba ricaricare la pagina, dopo ogni allenamento salvato, ogni correzione salvata e ogni cancellazione confermata, di un allenamento svolto o saltato.

#### Scenario: Registrazione di un allenamento svolto
- **GIVEN** una corsa di 42 minuti e 7,5 km già registrata e le statistiche visibili
- **WHEN** registro dal modulo una corsa di 30 minuti e 5 km e l'allenamento è salvato
- **THEN** le statistiche mostrano corsa con 2 sedute, 72 minuti e 12,5 km
- **AND** la pagina non è stata ricaricata

#### Scenario: Registrazione di un allenamento saltato
- **GIVEN** le statistiche visibili con "Allenamenti saltati: 0"
- **WHEN** registro dal modulo una palestra come saltata e l'allenamento è salvato
- **THEN** le statistiche mostrano "Allenamenti saltati: 1"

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
