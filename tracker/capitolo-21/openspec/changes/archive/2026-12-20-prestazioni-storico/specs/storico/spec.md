## ADDED Requirements

### Requirement: Storico con molti allenamenti
Il sistema SHALL leggere lo storico con 10.000 allenamenti registrati, senza filtri attivi, in meno di 500 ms, e SHALL restituirli tutti, nello stesso ordine di "Ordine dello storico". Il tempo di una lettura è quello dell'API, senza rete, dalla richiesta alla fine della risposta; il limite vale per la mediana di cinque letture consecutive, dopo una lettura di riscaldamento.

#### Scenario: Storico con 10.000 allenamenti
- **GIVEN** 10.000 allenamenti registrati, svolti e saltati, di tutti i tipi, con una data diversa per ognuno
- **WHEN** leggo lo storico senza filtri
- **THEN** la mediana di cinque letture è sotto i 500 ms
- **AND** la risposta contiene tutti i 10.000 allenamenti, dalla data più recente alla meno recente
