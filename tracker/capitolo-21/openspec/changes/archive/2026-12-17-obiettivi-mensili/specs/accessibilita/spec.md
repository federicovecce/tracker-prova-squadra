# Spec Delta

## MODIFIED Requirements

### Requirement: Etichette dei campi
Il sistema SHALL dare a ogni campo del modulo di registrazione, a ogni campo del modulo degli obiettivi e a ogni filtro dello storico un'etichetta testuale visibile, che è anche il nome del campo per le tecnologie assistive.

#### Scenario: Campi del modulo
- **WHEN** apro il modulo di registrazione
- **THEN** i campi data, tipo, durata, distanza, nota e saltato hanno ciascuno un'etichetta visibile
- **AND** il nome di ogni campo letto da un lettore di schermo coincide con la sua etichetta

#### Scenario: Campi dei filtri
- **WHEN** guardo i filtri sopra lo storico
- **THEN** i filtri tipo, data di inizio, data di fine e stato hanno ciascuno un'etichetta visibile
- **AND** il nome di ogni filtro letto da un lettore di schermo coincide con la sua etichetta

#### Scenario: Campi del modulo degli obiettivi
- **WHEN** apro il modulo degli obiettivi
- **THEN** i campi mese, tipo, misura e quantità hanno ciascuno un'etichetta visibile
- **AND** il nome di ogni campo letto da un lettore di schermo coincide con la sua etichetta
