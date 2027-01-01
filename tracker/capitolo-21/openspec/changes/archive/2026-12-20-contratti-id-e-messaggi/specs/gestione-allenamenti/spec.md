## ADDED Requirements

### Requirement: Identificativo di un allenamento
Il sistema MUST considerare valido l'identificativo di un allenamento, nel percorso di una correzione o di una cancellazione, solo se è un numero intero positivo scritto con le sole cifre decimali, fino a 9007199254740991. Ogni altro identificativo non indica nessun allenamento: la risposta è quella di un allenamento che non esiste, l'identificativo non è mai letto come un altro numero e nessun allenamento è corretto o cancellato.

#### Scenario: Identificativo scritto in esadecimale
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di cancellare l'allenamento "0x1"
- **THEN** la risposta è quella di un allenamento che non esiste
- **AND** la corsa esiste ancora con gli stessi valori di prima

#### Scenario: Identificativo con segno, esponente, zeri o decimali
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di correggere l'allenamento "1e0", poi "+1", poi "01", poi "1.0", ognuno con una durata di 50 minuti
- **THEN** ogni risposta è quella di un allenamento che non esiste
- **AND** la corsa ha ancora la durata di 42 minuti

#### Scenario: Identificativo non numerico
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di cancellare l'allenamento "abc"
- **THEN** la risposta è quella di un allenamento che non esiste
- **AND** la corsa esiste ancora con gli stessi valori di prima

#### Scenario: Identificativo zero o negativo
- **WHEN** chiedo di cancellare l'allenamento "0", poi l'allenamento "-1"
- **THEN** ogni risposta è quella di un allenamento che non esiste

#### Scenario: Identificativo troppo grande
- **WHEN** chiedo di cancellare l'allenamento "99999999999999999999"
- **THEN** la risposta è quella di un allenamento che non esiste

#### Scenario: Identificativo scritto con le sole cifre
- **GIVEN** una corsa del 2026-11-02 di 42 minuti, che è l'allenamento 1
- **WHEN** chiedo di cancellare l'allenamento "1"
- **THEN** la corsa non esiste più
