# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Arrotondamento dei km`
- TO: `### Requirement: Km totali con la virgola`

## ADDED Requirements

### Requirement: Ordine dei tipi
Il sistema SHALL mostrare le righe dei tipi delle statistiche in ordine alfabetico: altro, bici, corsa, nuoto, palestra, qualunque siano i dati e l'ordine di registrazione.

#### Scenario: Righe in ordine alfabetico
- **GIVEN** una palestra, una corsa, un nuoto, una bici e un allenamento di tipo altro, tutti svolti e registrati in questo ordine
- **WHEN** apro le statistiche
- **THEN** vedo le righe nell'ordine altro, bici, corsa, nuoto, palestra

#### Scenario: Ordine con alcuni tipi assenti
- **GIVEN** una palestra svolta, registrata prima di una bici svolta
- **WHEN** apro le statistiche
- **THEN** vedo la riga della bici prima di quella della palestra

### Requirement: Statistiche sotto lo storico
Il sistema SHALL mostrare le statistiche nella stessa pagina dello storico, sotto lo storico.

#### Scenario: Pagina del tracker
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 7,5 km registrata
- **WHEN** apro il tracker
- **THEN** vedo il modulo di registrazione, sotto il modulo lo storico e sotto lo storico le statistiche con la riga della corsa
- **AND** per vedere le statistiche non devo aprire un'altra pagina

### Requirement: Statistiche aggiornate dopo una registrazione
Il sistema SHALL aggiornare le statistiche, senza che chi registra debba ricaricare la pagina, dopo ogni allenamento salvato, svolto o saltato.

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

### Requirement: Nessun allenamento svolto
Il sistema SHALL mostrare "Nessun allenamento svolto" al posto delle righe dei tipi quando non c'è nessun allenamento svolto, e SHALL continuare a mostrare "Allenamenti saltati: N".

#### Scenario: Tracker vuoto
- **GIVEN** nessun allenamento registrato
- **WHEN** apro le statistiche
- **THEN** al posto delle righe dei tipi vedo "Nessun allenamento svolto"
- **AND** vedo "Allenamenti saltati: 0"

### Requirement: Statistiche non disponibili
Il sistema SHALL mostrare il messaggio "Statistiche non disponibili" al posto delle statistiche quando la lettura delle statistiche non riesce, per qualunque motivo, e non SHALL mostrare in quel caso totali vuoti o a zero né "Nessun allenamento svolto".

#### Scenario: Lettura non riuscita all'apertura
- **GIVEN** il tracker aperto mentre la lettura delle statistiche non riesce
- **WHEN** guardo la pagina
- **THEN** al posto delle statistiche vedo "Statistiche non disponibili"
- **AND** non vedo "Nessun allenamento svolto"

## MODIFIED Requirements

### Requirement: Totali per tipo
Il sistema SHALL mostrare, per ogni tipo con almeno un allenamento svolto, il numero di sedute e i minuti totali; per corsa, bici e nuoto anche i km totali. I km di un tipo sommano solo le distanze scritte: se nessun allenamento svolto di quel tipo ha una distanza, la riga non mostra i km, mai "0 km". Non mostra mai una distanza che somma tipi diversi.

#### Scenario: Tre tipi
- **GIVEN** due corse di 42 minuti e 7,5 km e di 55 minuti e 10 km
- **AND** una palestra di 60 minuti e un nuoto di 35 minuti e 1,5 km
- **WHEN** apro le statistiche
- **THEN** vedo corsa con 2 sedute, 97 minuti e 17,5 km
- **AND** palestra con 1 seduta e 60 minuti, senza km
- **AND** nuoto con 1 seduta, 35 minuti e 1,5 km
- **AND** non vedo nessun totale di km che somma corsa e nuoto

#### Scenario: Tipi senza allenamenti svolti
- **GIVEN** una sola corsa di 42 minuti e 7,5 km
- **WHEN** apro le statistiche
- **THEN** vedo solo la riga della corsa
- **AND** non vedo righe per bici, nuoto, palestra e altro

#### Scenario: Corse senza distanza
- **GIVEN** due corse svolte di 30 minuti e di 40 minuti, nessuna con la distanza
- **WHEN** apro le statistiche
- **THEN** vedo corsa con 2 sedute e 70 minuti
- **AND** la riga non mostra i km e non vedo "0 km"

### Requirement: Km totali con la virgola
Il sistema SHALL mostrare i km totali con la virgola e con al massimo due decimali, senza arrotondarli né aggiungere zeri, seguiti da "km".

#### Scenario: Somma con decimali
- **GIVEN** due nuotate di 1,1 km e di 2,2 km
- **WHEN** apro le statistiche
- **THEN** vedo nuoto con 3,3 km

#### Scenario: Somma intera
- **GIVEN** due bici di 20 km e di 15 km
- **WHEN** apro le statistiche
- **THEN** vedo bici con 35 km, senza decimali

#### Scenario: Somma con due decimali
- **GIVEN** una corsa di 0,1 km e una corsa di 0,15 km
- **WHEN** apro le statistiche
- **THEN** vedo corsa con 0,25 km, non 0,3 km
