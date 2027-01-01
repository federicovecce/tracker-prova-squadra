# storico Specification

## Purpose

Mostrare tutti gli allenamenti registrati, svolti e saltati, dal più recente al meno recente.

## Requirements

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

### Requirement: Contenuto di una riga
Il sistema SHALL mostrare in ogni riga dello storico la data, il tipo e la durata in minuti, più la distanza in km e la nota quando ci sono.

#### Scenario: Corsa con distanza e nota
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 7,5 km con la nota "lungo il fiume"
- **WHEN** apro lo storico
- **THEN** la riga della corsa mostra la data 2 novembre 2026, il tipo corsa, 42 minuti, 7,5 km e la nota "lungo il fiume"

#### Scenario: Palestra senza distanza
- **GIVEN** una palestra del 2026-11-04 di 60 minuti
- **WHEN** apro lo storico
- **THEN** la riga della palestra mostra 60 minuti e nessuna distanza

### Requirement: Allenamenti saltati nello storico
Il sistema SHALL mostrare gli allenamenti saltati nello storico, con la scritta "saltato" al posto della durata.

#### Scenario: Un allenamento saltato
- **GIVEN** un allenamento di palestra del 2026-11-11 registrato come saltato
- **WHEN** apro lo storico
- **THEN** la riga del 2026-11-11 mostra il tipo palestra e la scritta "saltato" al posto della durata

### Requirement: Storico vuoto
Il sistema SHALL mostrare il messaggio "Nessun allenamento registrato" quando non ci sono allenamenti.

#### Scenario: Primo avvio
- **GIVEN** nessun allenamento registrato
- **WHEN** apro lo storico
- **THEN** vedo il messaggio "Nessun allenamento registrato"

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

### Requirement: Storico con molti allenamenti
Il sistema SHALL leggere lo storico con 10.000 allenamenti registrati, senza filtri attivi, in meno di 500 ms, e SHALL restituirli tutti, nello stesso ordine di "Ordine dello storico". Il tempo di una lettura è quello dell'API, senza rete, dalla richiesta alla fine della risposta; il limite vale per la mediana di cinque letture consecutive, dopo una lettura di riscaldamento.

#### Scenario: Storico con 10.000 allenamenti
- **GIVEN** 10.000 allenamenti registrati, svolti e saltati, di tutti i tipi, con una data diversa per ognuno
- **WHEN** leggo lo storico senza filtri
- **THEN** la mediana di cinque letture è sotto i 500 ms
- **AND** la risposta contiene tutti i 10.000 allenamenti, dalla data più recente alla meno recente
