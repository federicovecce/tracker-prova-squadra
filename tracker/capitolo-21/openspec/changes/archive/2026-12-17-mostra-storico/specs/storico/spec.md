# Spec Delta

## ADDED Requirements

### Requirement: Data scritta con il mese in lettere
Il sistema SHALL scrivere la data di una riga dello storico con il giorno senza zero davanti, il mese in lettere minuscole e l'anno, come "2 novembre 2026".

#### Scenario: Giorno a una cifra
- **GIVEN** una corsa del 2026-11-02
- **WHEN** apro lo storico
- **THEN** la riga mostra la data "2 novembre 2026"
- **AND** non mostra "02/11/2026" né "02 novembre 2026"

#### Scenario: Giorno a due cifre
- **GIVEN** una bici del 2026-11-14
- **WHEN** apro lo storico
- **THEN** la riga mostra la data "14 novembre 2026"

#### Scenario: Mese scritto in minuscolo
- **GIVEN** una palestra del 2026-12-01
- **WHEN** apro lo storico
- **THEN** la riga mostra la data "1 dicembre 2026"

### Requirement: Distanza scritta all'italiana
Il sistema SHALL scrivere la distanza di una riga dello storico con la virgola e con i decimali con cui è stata salvata, seguita da "km", senza arrotondarla né aggiungere zeri.

#### Scenario: Un decimale
- **GIVEN** una corsa con distanza 7,5 km
- **WHEN** apro lo storico
- **THEN** la riga mostra "7,5 km"

#### Scenario: Due decimali
- **GIVEN** una corsa con distanza 7,25 km
- **WHEN** apro lo storico
- **THEN** la riga mostra "7,25 km", non "7,3 km"

#### Scenario: Distanza intera
- **GIVEN** una bici con distanza 32 km
- **WHEN** apro lo storico
- **THEN** la riga mostra "32 km", non "32,0 km"

### Requirement: Storico sotto il modulo
Il sistema SHALL mostrare lo storico nella stessa pagina del modulo di registrazione, sotto il modulo.

#### Scenario: Pagina del tracker
- **GIVEN** una corsa del 2026-11-02 registrata
- **WHEN** apro il tracker
- **THEN** vedo il modulo di registrazione e, sotto, lo storico con la corsa del 2026-11-02
- **AND** per vedere lo storico non devo aprire un'altra pagina

### Requirement: Storico aggiornato dopo una registrazione
Il sistema SHALL aggiungere allo storico, senza che chi registra debba ricaricare la pagina, ogni allenamento appena salvato, al posto che gli spetta nell'ordine dello storico.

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

### Requirement: Storico non disponibile
Il sistema SHALL mostrare il messaggio "Storico non disponibile" al posto dell'elenco quando la lettura dello storico non riesce, per qualunque motivo, e non SHALL mostrare in quel caso l'elenco vuoto né il messaggio "Nessun allenamento registrato". Il messaggio del modulo di registrazione non cambia per questo.

#### Scenario: Lettura non riuscita all'apertura
- **GIVEN** il tracker aperto mentre la lettura dello storico non riesce
- **WHEN** guardo la pagina
- **THEN** al posto dell'elenco vedo "Storico non disponibile"
- **AND** non vedo "Nessun allenamento registrato"

#### Scenario: Lettura non riuscita dopo un salvataggio riuscito
- **GIVEN** lo storico visibile e la lettura che, da ora, non riesce
- **WHEN** registro dal modulo una corsa del 2026-11-02 di 42 minuti e l'allenamento è salvato
- **THEN** il modulo mostra il messaggio del salvataggio riuscito
- **AND** al posto dell'elenco vedo "Storico non disponibile"
