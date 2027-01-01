## MODIFIED Requirements

### Requirement: Tipi di allenamento
Il sistema MUST accettare solo i tipi corsa, bici, nuoto, palestra e altro, e rifiutare un allenamento senza tipo. Solo corsa, bici e nuoto ammettono una distanza.

#### Scenario: Tipo sconosciuto
- **WHEN** provo a registrare un allenamento di tipo "yoga" del 2026-11-02 di 40 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo tipo ed elenca i tipi ammessi

#### Scenario: Tipo mancante
- **WHEN** provo a registrare un allenamento senza tipo del 2026-11-02 di 40 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo tipo ed elenca i tipi ammessi

#### Scenario: Distanza per un tipo che non la ammette
- **WHEN** provo a registrare un allenamento di palestra del 2026-11-04 di 60 minuti con distanza 5 km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Bici con distanza
- **WHEN** registro una bici del 2026-11-14 di 90 minuti e 32 km
- **THEN** l'allenamento è salvato con tipo bici e distanza 32 km

### Requirement: Valori ammessi
Il sistema MUST rifiutare, senza salvarlo, un allenamento, svolto o saltato, con una data successiva a oggi, e un allenamento svolto con una durata che non è scritta solo con cifre o che non va da 1 a 600 minuti, o con una distanza non maggiore di zero.

#### Scenario: Durata zero
- **WHEN** provo a registrare una corsa del 2026-11-02 di 0 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo durata

#### Scenario: Durata al limite superiore
- **WHEN** registro un allenamento di tipo altro del 2026-11-21 di 600 minuti
- **THEN** l'allenamento è salvato con durata 600 minuti

#### Scenario: Durata oltre il limite
- **WHEN** provo a registrare una corsa del 2026-11-02 di 601 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo durata

#### Scenario: Durata non intera
- **WHEN** provo a registrare una corsa del 2026-11-02 di 42,5 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo durata

#### Scenario: Durata con spazi
- **WHEN** provo a registrare una corsa del 2026-11-02 di " 42 " minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo durata

#### Scenario: Durata mancante
- **WHEN** provo a registrare una corsa del 2026-11-02 senza durata e senza segnarla come saltata
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo durata

#### Scenario: Distanza zero
- **WHEN** provo a registrare una corsa del 2026-11-02 di 30 minuti e 0 km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo distanza

#### Scenario: Data di oggi
- **GIVEN** oggi è il 2026-12-17
- **WHEN** registro una corsa del 2026-12-17 di 40 minuti
- **THEN** l'allenamento è salvato

#### Scenario: Data futura
- **GIVEN** oggi è il 2026-12-17
- **WHEN** provo a registrare una corsa del 2026-12-18 di 40 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo data

#### Scenario: Allenamento saltato con una data futura
- **GIVEN** oggi è il 2026-12-17
- **WHEN** provo a registrare una corsa del 2026-12-18 come saltata
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica il campo data

### Requirement: Registrare un allenamento saltato
Il sistema SHALL salvare un allenamento previsto e non svolto come saltato, con data, tipo e una nota facoltativa, senza durata né distanza. Il sistema MUST rifiutare un allenamento saltato con una durata o con una distanza, qualunque siano il tipo e il valore scritto.

#### Scenario: Palestra saltata
- **WHEN** registro un allenamento di palestra del 2026-11-11 come saltato, con la nota "influenza"
- **THEN** l'allenamento è salvato come saltato, senza durata e senza distanza

#### Scenario: Allenamento saltato con una durata
- **WHEN** provo a registrare un allenamento di palestra del 2026-11-11 come saltato, con durata 30 minuti
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica che un allenamento saltato non ha durata

#### Scenario: Allenamento saltato con una distanza
- **WHEN** provo a registrare una corsa del 2026-11-11 come saltata, con distanza 5 km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica che un allenamento saltato non ha distanza

#### Scenario: Palestra saltata con una distanza
- **WHEN** provo a registrare un allenamento di palestra del 2026-11-11 come saltato, con distanza 5 km
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica che un allenamento saltato non ha distanza

#### Scenario: Allenamento saltato con una distanza non valida
- **WHEN** provo a registrare una corsa del 2026-11-11 come saltata, con distanza "sette"
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** il messaggio di errore indica che un allenamento saltato non ha distanza

## ADDED Requirements

### Requirement: Formato della distanza
Il sistema MUST accettare una distanza scritta con una o più cifre, seguite al massimo da una virgola o un punto e da una o due cifre, senza spazi né altri segni. Ogni altra scrittura è rifiutata, mai corretta né arrotondata.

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

### Requirement: Campi vuoti
Il sistema SHALL trattare come assente una durata o una distanza vuota, cioè senza nessun carattere.

#### Scenario: Distanza vuota
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti con la distanza ""
- **THEN** l'allenamento è salvato senza distanza

#### Scenario: Saltato con durata e distanza vuote
- **WHEN** registro una corsa del 2026-11-11 come saltata, con durata "" e distanza ""
- **THEN** l'allenamento è salvato come saltato, senza durata e senza distanza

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

### Requirement: Nota
Il sistema SHALL trattare una nota vuota o di soli spazi come assente e SHALL salvare ogni altra nota com'è scritta, senza limite di lunghezza.

#### Scenario: Nota vuota
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti con la nota ""
- **THEN** l'allenamento è salvato senza nota

#### Scenario: Nota di soli spazi
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti con la nota "   "
- **THEN** l'allenamento è salvato senza nota

#### Scenario: Nota lunga
- **WHEN** registro una corsa del 2026-11-02 di 42 minuti con una nota di 5000 caratteri
- **THEN** l'allenamento è salvato con la nota identica a quella scritta

### Requirement: Allenamenti con la stessa data e lo stesso tipo
Il sistema SHALL salvare tutti gli allenamenti registrati, anche con la stessa data e lo stesso tipo.

#### Scenario: Due corse nello stesso giorno
- **GIVEN** una corsa del 2026-11-02 di 42 minuti già registrata
- **WHEN** registro un'altra corsa del 2026-11-02 di 30 minuti
- **THEN** sono salvati due allenamenti, entrambi con data 2026-11-02 e tipo corsa

### Requirement: Modulo vuoto all'apertura
All'apertura il modulo SHALL avere tutti i campi vuoti: nessuna data, nessun tipo scelto, durata, distanza e nota senza caratteri, e "saltato" non spuntato.

#### Scenario: Apertura del modulo
- **WHEN** apro il modulo
- **THEN** i campi data, durata, distanza e nota sono vuoti
- **AND** nessun tipo è scelto
- **AND** "saltato" non è spuntato

### Requirement: Un invio alla volta
Finché un invio non ha avuto risposta il pulsante di invio del modulo SHALL restare disabilitato.

#### Scenario: Doppio clic
- **WHEN** invio dal modulo una corsa del 2026-11-02 di 42 minuti e il tracker non ha ancora risposto
- **THEN** il pulsante di invio è disabilitato
- **AND** un secondo clic non registra un secondo allenamento

### Requirement: Conferma della registrazione
Dopo aver salvato un allenamento il modulo SHALL mostrare "Allenamento registrato" e tornare vuoto.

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
