# gestione-allenamenti Specification

## Purpose

Usare il modulo di registrazione e le azioni Correggi e Cancella dello storico: registrare un allenamento, correggerlo e cancellarlo.

## Requirements

### Requirement: Modulo vuoto all'apertura
Aperto senza premere "Correggi", il modulo SHALL avere tutti i campi vuoti: nessuna data, nessun tipo scelto, durata, distanza e nota senza caratteri, e "saltato" non spuntato.

#### Scenario: Apertura del modulo
- **WHEN** apro il modulo senza premere "Correggi" su nessuna riga
- **THEN** i campi data, durata, distanza e nota sono vuoti
- **AND** nessun tipo è scelto
- **AND** "saltato" non è spuntato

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

### Requirement: Conferma della registrazione
Dopo aver salvato un allenamento nuovo il modulo SHALL mostrare "Allenamento registrato" e tornare vuoto.

#### Scenario: Allenamento salvato
- **WHEN** registro dal modulo una corsa del 2026-11-02 di 42 minuti e l'allenamento è salvato
- **THEN** il modulo mostra "Allenamento registrato"
- **AND** tutti i campi del modulo sono vuoti

### Requirement: Salvataggio non riuscito
Quando un allenamento non viene salvato, per qualunque motivo, il modulo SHALL mostrare un messaggio che dice che l'allenamento non è stato salvato e SHALL conservare i valori scritti.

#### Scenario: Salvataggio non riuscito per un rifiuto
- **WHEN** invio dal modulo una corsa del 2026-11-02 di 0 minuti con la nota "piscina" e l'allenamento è rifiutato
- **THEN** il modulo mostra un messaggio che dice che l'allenamento non è stato salvato
- **AND** i campi conservano i valori scritti, compresa la nota "piscina"

#### Scenario: Salvataggio non riuscito per un guasto
- **GIVEN** il modulo è aperto nel browser e il tracker è stato chiuso
- **WHEN** invio dal modulo una corsa del 2026-11-02 di 42 minuti
- **THEN** il modulo mostra un messaggio che dice che l'allenamento non è stato salvato
- **AND** i campi conservano i valori scritti

### Requirement: Modulo di correzione con i valori salvati
Il sistema SHALL aprire, con "Correggi" su una riga dello storico, il modulo con i valori di quell'allenamento: data, tipo, durata, distanza, nota e "saltato". Durante la correzione il modulo SHALL avere un pulsante "Annulla", che lo riporta vuoto senza salvare niente.

#### Scenario: Correggi su una corsa
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 7,5 km con la nota "lungo il fiume"
- **WHEN** premo "Correggi" sulla riga della corsa
- **THEN** il modulo ha data 2026-11-02, tipo corsa, durata 42, distanza 7,5 e nota "lungo il fiume"
- **AND** "saltato" non è spuntato

#### Scenario: Correggi su un allenamento saltato
- **GIVEN** un allenamento di palestra del 2026-11-11 registrato come saltato, con la nota "influenza"
- **WHEN** premo "Correggi" sulla riga della palestra
- **THEN** il modulo ha data 2026-11-11, tipo palestra, durata e distanza vuote e nota "influenza"
- **AND** "saltato" è spuntato

#### Scenario: Annulla una correzione
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 7,5 km
- **WHEN** premo "Correggi" sulla riga della corsa, scrivo la durata 45 e premo "Annulla"
- **THEN** il modulo è vuoto
- **AND** la corsa ha ancora durata 42 minuti e distanza 7,5 km

### Requirement: La correzione sostituisce i valori
Il sistema SHALL sostituire i valori vecchi di un allenamento con quelli del modulo di correzione, senza creare un secondo allenamento.

#### Scenario: Distanza sbagliata
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 75 km, registrata per sbaglio
- **WHEN** premo "Correggi", scrivo la distanza "7,5" e salvo
- **THEN** l'allenamento ha data 2026-11-02, tipo corsa, durata 42 minuti e distanza 7,5 km
- **AND** non esiste nessun allenamento con distanza 75 km
- **AND** esiste un solo allenamento

#### Scenario: Da svolto a saltato
- **GIVEN** una palestra del 2026-11-04 di 60 minuti
- **WHEN** premo "Correggi", svuoto la durata, spunto "saltato" e salvo
- **THEN** l'allenamento è salvato come saltato, senza durata e senza distanza

### Requirement: Conferma della correzione
Dopo aver salvato una correzione il modulo SHALL mostrare "Allenamento corretto" e tornare vuoto, pronto per una registrazione.

#### Scenario: Correzione salvata
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 75 km
- **WHEN** premo "Correggi", scrivo la distanza "7,5" e l'allenamento è salvato
- **THEN** il modulo mostra "Allenamento corretto"
- **AND** il modulo non mostra "Allenamento registrato"
- **AND** tutti i campi del modulo sono vuoti

### Requirement: Le regole valgono anche per la correzione
Il sistema MUST rifiutare una correzione negli stessi casi e con gli stessi messaggi di errore con cui rifiuta una registrazione, e in caso di rifiuto MUST lasciare l'allenamento com'era.

#### Scenario: Durata zero in una correzione
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 7,5 km
- **WHEN** premo "Correggi", scrivo la durata 0 e salvo
- **THEN** la correzione è rifiutata
- **AND** il messaggio di errore indica il campo durata, come per una registrazione
- **AND** l'allenamento ha ancora durata 42 minuti e distanza 7,5 km

#### Scenario: Distanza a un tipo che non la ammette
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e 7,5 km
- **WHEN** premo "Correggi", scelgo il tipo palestra, lascio la distanza 7,5 e salvo
- **THEN** la correzione è rifiutata
- **AND** il messaggio di errore indica il campo distanza, come per una registrazione
- **AND** l'allenamento è ancora una corsa

#### Scenario: Saltato con la durata ancora scritta
- **GIVEN** una palestra del 2026-11-04 di 60 minuti
- **WHEN** premo "Correggi", spunto "saltato", lascio la durata 60 e salvo
- **THEN** la correzione è rifiutata
- **AND** il messaggio di errore indica che un allenamento saltato non ha durata

### Requirement: Conferma prima di cancellare
Il sistema SHALL chiedere una conferma quando premo "Cancella" su una riga dello storico, e SHALL cancellare l'allenamento solo dopo che l'ho confermata.

#### Scenario: Cancellazione non confermata
- **GIVEN** una corsa del 2026-11-02 di 42 minuti
- **WHEN** premo "Cancella" sulla riga della corsa e non confermo
- **THEN** la corsa non è cancellata e ha gli stessi valori di prima

### Requirement: Cancellazione definitiva
Il sistema SHALL cancellare l'allenamento confermato in modo definitivo: dopo la cancellazione non esiste più e non si può recuperare. Gli altri allenamenti non cambiano, anche se hanno gli stessi valori.

#### Scenario: Cancellazione confermata
- **GIVEN** una corsa del 2026-11-02 di 42 minuti e una palestra del 2026-11-04 di 60 minuti
- **WHEN** premo "Cancella" sulla riga della corsa e confermo
- **THEN** la corsa non esiste più
- **AND** la palestra del 2026-11-04 ha gli stessi valori di prima

#### Scenario: Allenamento registrato due volte
- **GIVEN** due corse uguali del 2026-11-02 di 42 minuti e 7,5 km, registrate per sbaglio
- **WHEN** premo "Cancella" su una delle due righe e confermo
- **THEN** resta una sola corsa del 2026-11-02 di 42 minuti e 7,5 km

### Requirement: Cancellazione non riuscita
Quando un allenamento confermato non viene cancellato, per qualunque motivo, anche perché non esiste più, il sistema SHALL mostrare il messaggio "Allenamento non cancellato" e SHALL lasciare storico e statistiche come sono.

#### Scenario: Allenamento già cancellato
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, con lo storico e le statistiche visibili, e la stessa corsa già cancellata da un'altra scheda
- **WHEN** premo "Cancella" sulla riga della corsa e confermo
- **THEN** vedo il messaggio "Allenamento non cancellato"
- **AND** lo storico e le statistiche mostrano quello che mostravano prima

### Requirement: Identificativo di un allenamento
Il sistema MUST considerare valido l'identificativo di un allenamento, nel percorso di una correzione o di una cancellazione, solo se è un numero intero positivo scritto con le sole cifre decimali, fino a 9007199254740991. Ogni altro identificativo non indica nessun allenamento: la risposta è 404, senza corpo, la stessa di un allenamento che non esiste, l'identificativo non è mai letto come un altro numero e nessun allenamento è corretto o cancellato.

#### Scenario: Identificativo scritto in esadecimale
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di cancellare l'allenamento "0x1"
- **THEN** la risposta è 404, senza corpo
- **AND** la corsa esiste ancora con gli stessi valori di prima

#### Scenario: Identificativo con segno, esponente, zeri o decimali
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di correggere l'allenamento "1e0", poi "+1", poi "01", poi "1.0", ognuno con una durata di 50 minuti
- **THEN** ogni risposta è 404, senza corpo
- **AND** la corsa ha ancora la durata di 42 minuti

#### Scenario: Identificativo non numerico
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di cancellare l'allenamento "abc"
- **THEN** la risposta è 404, senza corpo
- **AND** la corsa esiste ancora con gli stessi valori di prima

#### Scenario: Identificativo zero o negativo
- **WHEN** chiedo di cancellare l'allenamento "0", poi l'allenamento "-1"
- **THEN** ogni risposta è 404, senza corpo

#### Scenario: Identificativo troppo grande
- **WHEN** chiedo di cancellare l'allenamento "99999999999999999999"
- **THEN** la risposta è 404, senza corpo

#### Scenario: Identificativo scritto con le sole cifre
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di cancellare l'allenamento "1"
- **THEN** la corsa non esiste più
