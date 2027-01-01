## MODIFIED Requirements

### Requirement: Ordine dello storico
Il sistema SHALL mostrare gli allenamenti registrati che rispettano i filtri attivi, ordinati per data, dal più recente al meno recente; senza filtri attivi li mostra tutti. A parità di data viene prima l'allenamento registrato per ultimo.

#### Scenario: Allenamenti registrati in disordine
- **GIVEN** registro nell'ordine un nuoto del 2026-11-09, una corsa del 2026-11-02 e una palestra del 2026-11-04
- **WHEN** apro lo storico
- **THEN** vedo nell'ordine il nuoto del 2026-11-09, la palestra del 2026-11-04 e la corsa del 2026-11-02

#### Scenario: Due allenamenti nella stessa data
- **GIVEN** registro una corsa del 2026-11-02 e poi una palestra del 2026-11-02
- **WHEN** apro lo storico
- **THEN** la palestra compare prima della corsa

#### Scenario: Ordine con un filtro attivo
- **GIVEN** registro nell'ordine un nuoto del 2026-11-02, una corsa del 2026-11-05 e un nuoto del 2026-11-09
- **WHEN** apro lo storico e scelgo il tipo nuoto
- **THEN** vedo nell'ordine il nuoto del 2026-11-09 e il nuoto del 2026-11-02

### Requirement: Storico aggiornato senza ricaricare
Il sistema SHALL aggiornare lo storico, senza che chi registra, corregge o cancella debba ricaricare la pagina, dopo ogni allenamento salvato, ogni correzione salvata e ogni cancellazione confermata, con ogni allenamento al posto che gli spetta nell'ordine dello storico. I filtri attivi SHALL restare attivi dopo ognuna di queste azioni, e un allenamento compare nello storico solo se rispetta i filtri attivi.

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

#### Scenario: Registrazione con un filtro attivo che non la comprende
- **GIVEN** un nuoto del 2026-11-02 già registrato, lo storico visibile e il tipo nuoto scelto
- **WHEN** registro dal modulo una palestra del 2026-11-04 di 60 minuti e l'allenamento è salvato
- **THEN** il modulo mostra la conferma "Allenamento registrato"
- **AND** lo storico mostra ancora il solo nuoto del 2026-11-02 e non la palestra
- **AND** il tipo scelto è ancora nuoto

## ADDED Requirements

### Requirement: Filtri sopra lo storico
Il sistema SHALL mostrare sopra l'elenco dello storico tre filtri, tipo, periodo e stato, e all'apertura SHALL averli tutti spenti.

#### Scenario: Apertura del tracker
- **GIVEN** una corsa del 2026-11-02 e un nuoto del 2026-11-09 registrati
- **WHEN** apro il tracker
- **THEN** sopra l'elenco vedo i filtri tipo, periodo e stato
- **AND** il tipo è "tutti", le date di inizio e di fine sono vuote e lo stato è "tutti"
- **AND** l'elenco mostra la corsa e il nuoto

### Requirement: Filtro per tipo
Il sistema SHALL permettere di scegliere uno dei cinque tipi, corsa, bici, nuoto, palestra e altro, oppure "tutti", e con un tipo scelto SHALL mostrare nello storico solo gli allenamenti di quel tipo, svolti e saltati.

#### Scenario: Solo nuoto
- **GIVEN** un nuoto del 2026-11-09, una corsa del 2026-11-02 e un nuoto del 2026-11-04 registrato come saltato
- **WHEN** scelgo il tipo nuoto
- **THEN** vedo il nuoto del 2026-11-09 e il nuoto saltato del 2026-11-04
- **AND** non vedo la corsa

### Requirement: Filtro per periodo
Il sistema SHALL permettere di indicare una data di inizio e una data di fine, ognuna facoltativa, e SHALL mostrare nello storico solo gli allenamenti con data compresa tra le due, estremi inclusi. Senza data di inizio non c'è limite verso il passato, senza data di fine non c'è limite verso il futuro.

#### Scenario: Periodo con inizio e fine
- **GIVEN** allenamenti del 2026-10-31, 2026-11-01, 2026-11-15, 2026-11-30 e 2026-12-01
- **WHEN** indico inizio 2026-11-01 e fine 2026-11-30
- **THEN** vedo gli allenamenti del 2026-11-30, del 2026-11-15 e del 2026-11-01
- **AND** non vedo quelli del 2026-10-31 e del 2026-12-01

#### Scenario: Solo la data di inizio
- **GIVEN** allenamenti del 2026-10-31, 2026-11-01 e 2026-12-01
- **WHEN** indico inizio 2026-11-01 e lascio vuota la fine
- **THEN** vedo gli allenamenti del 2026-12-01 e del 2026-11-01
- **AND** non vedo quello del 2026-10-31

### Requirement: Filtro per stato
Il sistema SHALL permettere di scegliere tra "tutti", "solo svolti" e "solo saltati", e SHALL mostrare nello storico solo gli allenamenti dello stato scelto.

#### Scenario: Solo saltati
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e una palestra del 2026-11-11 registrata come saltata
- **WHEN** scelgo lo stato "solo saltati"
- **THEN** vedo la palestra del 2026-11-11
- **AND** non vedo la corsa

#### Scenario: Solo svolti
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e una palestra del 2026-11-11 registrata come saltata
- **WHEN** scelgo lo stato "solo svolti"
- **THEN** vedo la corsa del 2026-11-02
- **AND** non vedo la palestra

### Requirement: Filtri sommati
Il sistema SHALL mostrare nello storico solo gli allenamenti che rispettano tutti i filtri attivi insieme.

#### Scenario: Nuoto di novembre
- **GIVEN** un nuoto del 2026-10-28, un nuoto del 2026-11-09, un nuoto del 2026-11-20 e una corsa del 2026-11-12
- **WHEN** scelgo il tipo nuoto e il periodo dal 2026-11-01 al 2026-11-30
- **THEN** vedo il nuoto del 2026-11-20 e il nuoto del 2026-11-09
- **AND** non vedo il nuoto del 2026-10-28 né la corsa del 2026-11-12

### Requirement: Nessun allenamento con i filtri
Il sistema SHALL mostrare il messaggio "Nessun allenamento con questi filtri" al posto dell'elenco quando ci sono allenamenti registrati ma nessuno rispetta i filtri attivi, e in quel caso non SHALL mostrare "Nessun allenamento registrato". Quando non ci sono allenamenti registrati vale "Storico vuoto".

#### Scenario: Filtri che escludono tutto
- **GIVEN** una corsa del 2026-11-02 e una palestra del 2026-11-04 registrate
- **WHEN** scelgo il tipo nuoto
- **THEN** al posto dell'elenco vedo "Nessun allenamento con questi filtri"
- **AND** non vedo "Nessun allenamento registrato"

#### Scenario: Nessun allenamento registrato con i filtri attivi
- **GIVEN** nessun allenamento registrato
- **WHEN** scelgo il tipo nuoto
- **THEN** vedo "Nessun allenamento registrato"
- **AND** non vedo "Nessun allenamento con questi filtri"

### Requirement: Filtri non salvati
Il sistema SHALL spegnere tutti i filtri ogni volta che la pagina viene ricaricata, e non SHALL conservarli in alcun modo tra un caricamento e l'altro.

#### Scenario: Ricaricamento della pagina
- **GIVEN** una corsa del 2026-11-02 e un nuoto del 2026-11-09 registrati e il tipo nuoto scelto
- **WHEN** ricarico la pagina
- **THEN** il tipo è "tutti", le date di inizio e di fine sono vuote e lo stato è "tutti"
- **AND** lo storico mostra la corsa e il nuoto
