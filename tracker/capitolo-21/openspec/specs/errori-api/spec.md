# errori-api Specification

## Purpose

Dare a chi usa l'API errori di validazione uniformi e comprensibili: sempre in italiano e nello stesso formato, anche quando nascono dalla libreria di validazione.

## Requirements

### Requirement: Errori di validazione in italiano e nello stesso formato
Il sistema MUST scrivere ogni errore di validazione del corpo, anche quando nasce dalla libreria di validazione, nel formato degli altri errori dell'API (elenco di errori con campo e messaggio) e in italiano. Un campo con il tipo JSON sbagliato non è mai convertito: la richiesta è rifiutata, con un errore per ogni campo sbagliato. Il messaggio è "Il valore di <campo> deve essere un testo", o "deve essere vero o falso" per `saltato`.

#### Scenario: Numero al posto del testo in un allenamento
- **WHEN** provo a registrare un allenamento con la data scritta come numero 5 invece che come testo
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** c'è un solo errore, sul campo data, con il messaggio "Il valore di data deve essere un testo"

#### Scenario: Testo al posto di vero o falso
- **WHEN** provo a registrare un allenamento con "saltato" scritto come testo "si" invece che vero o falso
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** c'è un solo errore, sul campo saltato, con il messaggio "Il valore di saltato deve essere vero o falso"

#### Scenario: Numero al posto del testo in un obiettivo
- **WHEN** provo a impostare un obiettivo con la quantità scritta come numero 10 invece che come testo
- **THEN** l'obiettivo è rifiutato e non viene salvato
- **AND** c'è un solo errore, sul campo quantita, con il messaggio "Il valore di quantita deve essere un testo"

#### Scenario: Più campi con il tipo sbagliato
- **WHEN** provo a registrare un allenamento con la data scritta come numero e la durata scritta come numero
- **THEN** l'allenamento è rifiutato e non viene salvato
- **AND** c'è un errore sul campo data, "Il valore di data deve essere un testo", e un errore sul campo durata, "Il valore di durata deve essere un testo"
- **AND** nessun messaggio è in inglese
