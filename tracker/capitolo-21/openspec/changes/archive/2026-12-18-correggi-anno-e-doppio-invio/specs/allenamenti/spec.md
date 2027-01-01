## MODIFIED Requirements

### Requirement: Data valida
Il sistema MUST rifiutare, senza salvarlo, un allenamento senza data o con una data che non esiste nel calendario; l'errore indica il campo data.

#### Scenario: Data mancante
- **WHEN** provo a registrare una corsa senza data, di 40 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo data

#### Scenario: Data inesistente
- **WHEN** provo a registrare una corsa del 2026-02-31 di 40 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo data

#### Scenario: Data di un anno fra 0001 e 0099
- **WHEN** registro una corsa del 0099-01-01 di 40 minuti
- **THEN** l'allenamento è salvato con data 0099-01-01

#### Scenario: Anno zero
- **WHEN** provo a registrare una corsa del 0000-01-01 di 40 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo data
