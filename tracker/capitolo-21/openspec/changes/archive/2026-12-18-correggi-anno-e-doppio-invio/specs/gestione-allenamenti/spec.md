## MODIFIED Requirements

### Requirement: Un invio alla volta
Finché un invio non ha avuto risposta il pulsante di invio del modulo SHALL restare disabilitato.

#### Scenario: Doppio clic
- **WHEN** invio dal modulo una corsa del 2026-11-02 di 42 minuti e il tracker non ha ancora risposto
- **THEN** il pulsante di invio è disabilitato
- **AND** un secondo clic non registra un secondo allenamento

#### Scenario: Correggi durante una registrazione in attesa
- **GIVEN** ho inviato dal modulo una corsa del 2026-11-02 di 42 minuti e il tracker non ha ancora risposto
- **WHEN** premo "Correggi" su una riga dello storico
- **THEN** il pulsante di invio è disabilitato
- **AND** un clic sul pulsante non registra un secondo allenamento

#### Scenario: Annulla durante una correzione in attesa
- **GIVEN** ho premuto "Correggi" su una riga dello storico, ho salvato la correzione e il tracker non ha ancora risposto
- **WHEN** premo "Annulla"
- **THEN** il pulsante di invio è disabilitato
- **AND** un clic sul pulsante non manda una seconda correzione

#### Scenario: Cancellazione durante una correzione in attesa
- **GIVEN** ho premuto "Correggi" su una riga dello storico, ho salvato la correzione e il tracker non ha ancora risposto
- **WHEN** premo "Cancella" sulla stessa riga e confermo, e l'allenamento è cancellato
- **THEN** il pulsante di invio è disabilitato
- **AND** un clic sul pulsante non manda una seconda richiesta
