## ADDED Requirements

### Requirement: Massimo della distanza
Il sistema MUST rifiutare, senza salvarlo, un allenamento con una distanza che ha cinque o più cifre intere scritte, cioè cifre prima della virgola o del punto; la distanza non è mai corretta né arrotondata. Il valore più grande che si salva è 9999 km, con i decimali ammessi dal formato (9999,99 km). L'errore indica il campo distanza.

#### Scenario: Distanza oltre il massimo
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42 minuti e "12345678901234567890" km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Distanza al massimo
- **WHEN** registro una bici del 2026-11-14 di 600 minuti e "9999,99" km
- **THEN** l'allenamento è salvato con distanza 9999,99 km

## MODIFIED Requirements

### Requirement: Formato della distanza
Il sistema MUST accettare una distanza scritta con almeno una cifra, entro il massimo di cifre intere del requisito "Massimo della distanza", seguite al massimo da una virgola o un punto e da una o due cifre, senza spazi né altri segni. Ogni altra scrittura è rifiutata, mai corretta né arrotondata.

#### Scenario: Distanza con la virgola
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti e "7,5" km
- **THEN** l'allenamento è salvato con distanza 7,5 km

#### Scenario: Distanza con il punto
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti e "7.5" km
- **THEN** l'allenamento è salvato con distanza 7,5 km

#### Scenario: Distanza con due decimali
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti e "7,25" km
- **THEN** l'allenamento è salvato con distanza 7,25 km

#### Scenario: Distanza con più di due decimali
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42 minuti e "7,256" km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Distanza con separatore delle migliaia
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42 minuti e "1.000" km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Distanza non numerica
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42 minuti e "sette" km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Distanza senza cifre prima della virgola
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42 minuti e ",5" km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Distanza con spazi
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42 minuti e " 7,5 " km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza
