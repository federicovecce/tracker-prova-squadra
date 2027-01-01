## ADDED Requirements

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
