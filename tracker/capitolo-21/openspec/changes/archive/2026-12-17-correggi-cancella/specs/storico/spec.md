# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Storico aggiornato dopo una registrazione`
- TO: `### Requirement: Storico aggiornato senza ricaricare`

## MODIFIED Requirements

### Requirement: Storico aggiornato senza ricaricare
Il sistema SHALL aggiornare lo storico, senza che chi registra, corregge o cancella debba ricaricare la pagina, dopo ogni allenamento salvato, ogni correzione salvata e ogni cancellazione confermata, con ogni allenamento al posto che gli spetta nell'ordine dello storico.

#### Scenario: Registrazione con lo storico non vuoto
- **GIVEN** una corsa del 2026-11-02 già registrata e lo storico visibile
- **WHEN** registro dal modulo una palestra del 2026-11-04 di 60 minuti e l'allenamento è salvato
- **THEN** lo storico mostra la palestra del 2026-11-04 prima della corsa del 2026-11-02
- **AND** la pagina non è stata ricaricata

#### Scenario: Prima registrazione
- **GIVEN** nessun allenamento registrato e lo storico visibile con il messaggio "Nessun allenamento registrato"
- **WHEN** registro dal modulo una corsa del 2026-11-02 di 42 minuti e l'allenamento è salvato
- **THEN** lo storico mostra la riga della corsa del 2026-11-02
- **AND** il messaggio "Nessun allenamento registrato" non c'è più

#### Scenario: Allenamento con una data più vecchia
- **GIVEN** una palestra del 2026-11-04 già registrata e lo storico visibile
- **WHEN** registro dal modulo una corsa del 2026-11-02 di 42 minuti e l'allenamento è salvato
- **THEN** lo storico mostra la palestra del 2026-11-04 prima della corsa del 2026-11-02

#### Scenario: Allenamento non salvato
- **GIVEN** una corsa del 2026-11-02 già registrata e lo storico visibile
- **WHEN** invio dal modulo una corsa del 2026-11-03 di 0 minuti e l'allenamento è rifiutato
- **THEN** lo storico mostra ancora la sola corsa del 2026-11-02

#### Scenario: Correzione della data
- **GIVEN** una corsa del 2026-11-02 e una palestra del 2026-11-04, con lo storico visibile
- **WHEN** correggo la data della corsa in 2026-11-06 e l'allenamento è salvato
- **THEN** lo storico mostra la corsa del 2026-11-06 prima della palestra del 2026-11-04
- **AND** la pagina non è stata ricaricata

#### Scenario: Cancellazione dell'ultimo allenamento
- **GIVEN** una sola corsa del 2026-11-02, con lo storico visibile
- **WHEN** cancello la corsa e confermo
- **THEN** lo storico mostra il messaggio "Nessun allenamento registrato"

## ADDED Requirements

### Requirement: Pulsanti Correggi e Cancella in ogni riga
Il sistema SHALL mostrare in ogni riga dello storico, svolta o saltata, i pulsanti "Correggi" e "Cancella". Che cosa fanno è descritto in `allenamenti`.

#### Scenario: Riga di un allenamento svolto
- **GIVEN** una corsa del 2026-11-02 di 42 minuti
- **WHEN** apro lo storico
- **THEN** la riga della corsa ha i pulsanti "Correggi" e "Cancella"

#### Scenario: Riga di un allenamento saltato
- **GIVEN** un allenamento di palestra del 2026-11-11 registrato come saltato
- **WHEN** apro lo storico
- **THEN** la riga della palestra ha i pulsanti "Correggi" e "Cancella"
