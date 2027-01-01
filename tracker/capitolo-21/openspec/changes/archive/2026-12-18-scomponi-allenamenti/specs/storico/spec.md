# Spec Delta

## MODIFIED Requirements

### Requirement: Pulsanti Correggi e Cancella in ogni riga
Il sistema SHALL mostrare in ogni riga dello storico, svolta o saltata, i pulsanti "Correggi" e "Cancella". Che cosa fanno è descritto in `gestione-allenamenti`.

#### Scenario: Riga di un allenamento svolto
- **GIVEN** una corsa del 2026-11-02 di 42 minuti
- **WHEN** apro lo storico
- **THEN** la riga della corsa ha i pulsanti "Correggi" e "Cancella"

#### Scenario: Riga di un allenamento saltato
- **GIVEN** un allenamento di palestra del 2026-11-11 registrato come saltato
- **WHEN** apro lo storico
- **THEN** la riga della palestra ha i pulsanti "Correggi" e "Cancella"
