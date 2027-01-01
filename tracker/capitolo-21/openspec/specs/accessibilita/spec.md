# accessibilita Specification

## Purpose

Rendere il tracker usabile con la tastiera e con un lettore di schermo, e leggibile senza affidarsi ai colori.

## Requirements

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

### Requirement: Uso da tastiera
Il sistema SHALL permettere di registrare un allenamento e di aprire lo storico e le statistiche usando solo la tastiera.

#### Scenario: Registrazione senza mouse
- **GIVEN** nessun allenamento registrato
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti usando solo la tastiera, senza mouse
- **THEN** l'allenamento è salvato e compare nello storico

### Requirement: Errori non affidati al colore
Il sistema MUST mostrare ogni errore di registrazione come testo collegato al campo sbagliato, e non solo con un colore.

#### Scenario: Durata zero
- **WHEN** provo a registrare una corsa del 2026-11-02 di 0 minuti
- **THEN** accanto al campo durata compare un messaggio di errore scritto
- **AND** un lettore di schermo, sul campo durata, legge il messaggio di errore
